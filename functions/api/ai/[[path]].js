/* StoreyBook AI proxy: a Cloudflare Pages Function, served by the StoreyBook site itself at /api/ai/..., that lets people use the
   AI assistant on the owner's Claude API credits without ever seeing the key. Setup: proxy/README.md.

   In the Pages project's settings:  secrets ANTHROPIC_API_KEY (the owner's key) and APP_PASS (the passcode people type),
   and a KV namespace bound as LIMITS for the per-IP daily counts. Optional: SB_DEPLOYMENT = live (Production) or preview (Preview), see deployment() below.

   POST /api/ai/check        the passcode is right: lists the models, the discipline specialists that are on (four on the live site, all five on previews) and what is left today. Not counted.
   POST /api/ai/v1/messages  a quick request (chat, edits, the self-check rounds): relayed to Anthropic, streamed back.
                      Counted against QUICK_PER_DAY.
   POST /api/ai/import  a drawing to build from (the picture itself as the body; w, h, floors and notes in the address).
                      Starts a drawing-reader agent session on Opus 5.5 and answers {job} at once; counted against IMPORTS_PER_DAY.
   POST /api/ai/import/status  {job}: running, or the result {geometry, scale_source, confidence, issues}.
   POST /api/ai/import/stop    {job}: stops the agent (any agent job).
   POST /api/ai/upload  one requirements file as the body (?name=): stored for the agent, answers {file}. Not counted.
   POST /api/ai/design  {files:[{file,name}], text, rules}: the agent reads the requirements and designs the building; answers {job}.
                        Counted against IMPORTS_PER_DAY (agent jobs).
                        On previews also {brief, text, rules} with no files: a design from the brief agreed in the chat.
   POST /api/ai/design/status  {job}: running, or the agent's answer: questions for the user, or the design.
   POST /api/ai/design/reply   {job, text}: the user's answers (or StoreyBook's check results) go back to the agent.
                        Each reply is counted against QUICK_PER_DAY (owner, 31 Dec 2026).
   POST /api/ai/photos  {name}: photos of a named real building from pages on the open web, for a reference build that Wikipedia and
                        Commons had nothing for. One small Haiku web search, then the pages are read here; answers {photos, pages}.
                        Counted against QUICK_PER_DAY.
   Anything else      404. Only POST (and its CORS preflight) from ALLOWED_ORIGINS. */

/* the StoreyBook website addresses allowed to call this proxy. Copies of the HTML file opened from disk
   (Origin "null") are not allowed: they use Ollama, Copy and paste, or a person's own key */
const ALLOWED_ORIGINS = ['https://storeybook.pages.dev'];
/* and the site's preview addresses (main.storeybook.pages.dev, and one per deployment), so a change can be tried before release */
const ALLOW_PREVIEWS = /^https:\/\/[a-z0-9-]+\.storeybook\.pages\.dev$/;

const MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-5'];
const FALLBACK_MODEL = 'claude-haiku-5-5';
/* offered on preview sites only, never on the live site: for scoring a dearer model against Sonnet before the owner decides (11 Dec 2026) */
const PREVIEW_MODELS = ['claude-opus-5-5'];
/* which deployment is answering: 'live' or 'preview'. It decides the models, the specialists and the daily allowance, and comes from the deployment, never from
   the request's Origin header: a caller writes that header itself, so a script could ask the live site for the preview's models and allowance (security review,
   21 Dec 2026). In this order: the setting SB_DEPLOYMENT ('live' or 'preview') of the Pages environment; a deployment Cloudflare says was built from the release
   branch is live; otherwise the address the request reached, because Cloudflare picks the deployment by that address, so it cannot name another one. Anything else is live, the tighter of the two */
const deployment = (env, request) => {
  const set = String((env && env.SB_DEPLOYMENT) || '').trim().toLowerCase();
  if (set) return set === 'preview' ? 'preview' : 'live';
  if (env && env.CF_PAGES_BRANCH === 'release') return 'live';
  let host = '';
  try { host = new URL(request.url).hostname; } catch (e) {}
  return ALLOW_PREVIEWS.test('https://' + host) ? 'preview' : 'live';
};
const modelsFor = where => (where === 'preview' ? MODELS.concat(PREVIEW_MODELS) : MODELS);
/* the in-app discipline specialists that are on, by the app's router labels (arch, elec, mech, cns, qs): preview sites only, none on the live site,
   until the owner has scored them on a preview (plan steps A4 and A5; all five on previews, owner 12 Dec 2026). The app adds a specialist's rules only when it is listed here */
const PREVIEW_SPECIALISTS = ['arch', 'elec', 'mech', 'cns', 'qs'];
/* on the live site (owner, 15 Dec 2026): the four that scored well on a preview (architecture 88, electrical and security 88, mechanical 92, C&S 89 against the plain
   assistant's 22 to 34). QS (55) stays on previews until it is fixed (backlog A6b) */
const LIVE_SPECIALISTS = ['arch', 'elec', 'mech', 'cns'];
const specialistsFor = where => (where === 'preview' ? PREVIEW_SPECIALISTS.slice() : LIVE_SPECIALISTS.slice());
/* a building modelled on a real one is built by this model on every site (owner's decision, 11 Dec 2026: Opus scored about 7 points above Sonnet against photos, at about US$0.34 a build against US$0.12). The app asks for it by itself for such builds; it is not in the list the user picks from on the live site. */
const REF_MODEL = 'claude-opus-5-5';
const REF_MARK = /REFERENCE BUILD\. The user wants a building modelled on a real building/;
const MAX_TOKENS = 16000;
const QUICK_PER_DAY = 50;
/* preview sites only: a higher allowance, so the reference buildings and the discipline specialists can be scored in a day or two (owner's decision, 12 Dec 2026).
   The live site keeps QUICK_PER_DAY */
const PREVIEW_QUICK_PER_DAY = 300;
const quickPerDay = where => (where === 'preview' ? PREVIEW_QUICK_PER_DAY : QUICK_PER_DAY);
const IMPORTS_PER_DAY = 5;
/* preview sites only: 20 agent jobs a day, so the architect's interview can be scored in one night (owner's decision, 22 Dec 2026).
   The live site keeps IMPORTS_PER_DAY */
const PREVIEW_IMPORTS_PER_DAY = 20;
const importsPerDay = where => (where === 'preview' ? PREVIEW_IMPORTS_PER_DAY : IMPORTS_PER_DAY);
const MAX_BODY = 24 * 1024 * 1024;
const ANTHROPIC = 'https://api.anthropic.com/v1/messages';

/* thinking is off: it counts against max_tokens and doubles the cost of a simple edit. Each model has its own way to say so */
/* web searches one quick request may make (Anthropic bills each search on top of tokens) */
const WEB_SEARCHES = 4;
const THINKING_OFF = { 'claude-haiku-5-5': { type: 'disabled' }, 'claude-sonnet-5-5': { type: 'between_tools' } };

const cors = origin => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, x-app-pass',
  'Access-Control-Expose-Headers': 'x-limit-remaining',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
});

/* errors in Anthropic's own shape, so the app shows every error the same way */
const fail = (origin, status, type, message, extra) =>
  new Response(JSON.stringify({ type: 'error', error: { type, message } }), {
    status,
    headers: { ...(origin ? cors(origin) : {}), 'content-type': 'application/json', 'cache-control': 'no-store', ...(extra || {}) },
  });

const ok = (origin, obj) =>
  new Response(JSON.stringify(obj), {
    headers: { ...cors(origin), 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

/* compare the passcode without leaking how much of it matched */
async function samePass(given, wanted) {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(given))),
    crypto.subtle.digest('SHA-256', enc.encode(String(wanted))),
  ]);
  if (typeof crypto.subtle.timingSafeEqual === 'function') return crypto.subtle.timingSafeEqual(a, b);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

/* this person's counts for today (UTC), kept in KV under the day and their IP address and dropped after two days.
   KV is not locked between requests and takes one write a second for a key, and one person's specialists ask side by side. So this copy of the service also
   keeps the counts it has seen in memory: a request is counted against whichever is higher, and one good write carries every count taken so far. Two copies
   of the service at the same moment can still pass the limit by one or two.
   A count that cannot be written stops the request (security review, 21 Dec 2026). Before, it went through uncounted, so with KV refusing writes (a flood of
   requests, or the free plan's daily write cap) there was no limit on what the shared key could spend. */
const SEEN = new WeakMap();
const SAVE_TRIES = 4;
const pause = ms => new Promise(r => setTimeout(r, ms));
function seenCounts(env, key, day) {
  let all = SEEN.get(env.LIMITS);
  if (!all || all.day !== day) SEEN.set(env.LIMITS, (all = { day, m: new Map() }));
  if (!all.m.has(key)) {
    if (all.m.size > 5000) all.m.clear();
    all.m.set(key, { quick: 0, import: 0, ver: 0, saved: 0 });
  }
  return all.m.get(key);
}
async function counter(env, request, op, kind) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const day = new Date().toISOString().slice(0, 10), key = day + ':' + ip;
  const kept = (await env.LIMITS.get(key, 'json')) || {};
  const c = seenCounts(env, key, day);
  for (const k of ['quick', 'import']) c[k] = Math.max(c[k], Number(kept[k]) || 0);
  const where = deployment(env, request), quickMax = quickPerDay(where), importMax = importsPerDay(where);
  if (op === 'peek') return { quick: Math.max(0, quickMax - c.quick), import: Math.max(0, importMax - c.import) };
  const max = kind === 'import' ? importMax : quickMax;
  if (op === 'take' && c[kind] >= max) return { ok: false, left: 0 };
  c[kind] = op === 'take' ? c[kind] + 1 : Math.max(0, c[kind] - 1);
  const mine = ++c.ver, left = Math.max(0, max - c[kind]);
  for (let i = 0; i < (op === 'take' ? SAVE_TRIES : 1); i++) {
    /* a later write by another request of this person already holds this count */
    if (c.saved >= mine) return { ok: true, left };
    const ver = c.ver;
    try {
      await env.LIMITS.put(key, JSON.stringify({ quick: c.quick, import: c.import }), { expirationTtl: 172800 });
      c.saved = Math.max(c.saved, ver);
      return { ok: true, left };
    } catch (e) {}
    if (op === 'take' && i < SAVE_TRIES - 1) await pause(700 + Math.random() * 700);
  }
  if (op === 'take') {
    if (c.saved >= mine) return { ok: true, left };
    c[kind] = Math.max(0, c[kind] - 1);
    return { ok: false, left: max - c[kind], unsaved: true };
  }
  return { ok: true, left };
}
/* the answer to a request that was not counted: the day's allowance is used up, or the count could not be written */
const refused = (origin, c, text) =>
  c.unsaved
    ? fail(origin, 503, 'limit_unavailable', 'The AI service could not record this request against the daily limit, so it was not sent and nothing was used. Try again in a minute. If it keeps happening, the limit store may be full for the day: it resets at 8am Singapore time.')
    : fail(origin, 429, 'daily_limit', text, { 'x-limit-remaining': '0' });

const limitText = (kind, quickMax = QUICK_PER_DAY, importMax = IMPORTS_PER_DAY) =>
  kind === 'import'
    ? `You have used today's ${importMax} agent jobs (drawing imports and designs from requirements). They reset at 8am Singapore time (midnight UTC).`
    : `You have used today's ${quickMax} AI requests. They reset at 8am Singapore time (midnight UTC).`;

/* only what StoreyBook sends: the model must be one of MODELS, the answer at most MAX_TOKENS, thinking off */
function cleanBody(b, where) {
  /* the reference model is for reference builds only (owner's decision, 11 Dec 2026): the request must carry the app's reference-build instructions. A request
     that names it without them gets Sonnet. This raises the bar for a hand-made request; it is not proof, because the app writes its own instructions */
  const sysText = typeof b.system === 'string' ? b.system : Array.isArray(b.system) ? b.system.map(x => (x && typeof x.text === 'string' ? x.text : '')).join('\n') : '';
  const model = modelsFor(where).includes(b.model) ? b.model : b.model === REF_MODEL ? (REF_MARK.test(sysText) ? REF_MODEL : 'claude-sonnet-5-5') : FALLBACK_MODEL;
  const out = {
    model,
    max_tokens: Math.min(MAX_TOKENS, Math.max(1, Number(b.max_tokens) || MAX_TOKENS)),
    messages: b.messages,
    stream: b.stream === true,
    thinking: THINKING_OFF[model],
  };
  /* the instructions are the same on every request of a build and of a chat, so they are marked for Anthropic's prompt cache: the second and later requests
     within five minutes read them at a fraction of the input price (11 Dec 2026: 30 measured requests had no cache reads at all) */
  /* The app (from 11 Dec 2026) sends the instructions as two text blocks, each marked: first the part that is the same on every request (the core instructions and the
     item catalogue), then the part that depends on the kind of request. The cache is a prefix match over tools, then system, then messages, so the first block is read
     from the cache by every request with the same model and tools, across builds and people. An older copy of the app sends one text: it is marked as one block, as before.
     Only plain text blocks pass, and a mark is always the five-minute kind (a one-hour mark costs twice as much to write) */
  if (typeof b.system === 'string' && b.system) out.system = [{ type: 'text', text: b.system, cache_control: { type: 'ephemeral' } }];
  else if (Array.isArray(b.system) && b.system.length) {
    const blocks = b.system
      .filter(x => x && typeof x === 'object' && x.type === 'text' && typeof x.text === 'string' && x.text)
      .map(x => (x.cache_control ? { type: 'text', text: x.text, cache_control: { type: 'ephemeral' } } : { type: 'text', text: x.text }));
    const last = blocks[blocks.length - 1];
    if (last && !blocks.some(x => x.cache_control)) last.cache_control = { type: 'ephemeral' };
    if (blocks.length) out.system = blocks;
  }
  /* the app's own tools pass through, in the order sent. Of Anthropic's server tools only web search is allowed, as this function sets it: a few searches for a reference
     build (owner's decision, 11 Dec 2026). It always goes last, so the tools that every request shares come first in the cached prefix */
  if (Array.isArray(b.tools)) {
    const tools = [];
    let web = null;
    b.tools.slice(0, 8).forEach(t => {
      if (!t || typeof t !== 'object') return;
      if (typeof t.type === 'string' && /^web_search/.test(t.type)) /* called directly: without Anthropic's dynamic filtering, which runs the search through code execution and rules out some request settings */ web = { type: 'web_search_20260318', name: 'web_search', max_uses: WEB_SEARCHES, allowed_callers: ['direct'] };
      else if (!t.type && typeof t.name === 'string' && t.input_schema) tools.push(t);
    });
    if (web) tools.push(web);
    if (tools.length) out.tools = tools;
  }
  /* Anthropic allows four cache marks in one request: any beyond the first four (tools, then system, then messages) are taken off rather than refused */
  capMarks(out, 4);
  if (b.tool_choice && typeof b.tool_choice === 'object' && ['auto', 'none'].includes(b.tool_choice.type)) out.tool_choice = b.tool_choice;
  /* Anthropic rejects disable_parallel_tool_use together with its web search (it runs through programmatic tool calling): with web search on, the choice is plain auto, whatever the app sent */
  if (out.tool_choice && (out.tools || []).some(t => t.name === 'web_search' && t.type)) out.tool_choice = { type: out.tool_choice.type };
  return out;
}

/* keeps the first n cache_control marks in prompt order (tools, system, then the content blocks of each message) and drops the rest. Objects that carry a mark are copied, not changed */
function capMarks(out, n) {
  let seen = 0;
  const keep = x => {
    if (!x || typeof x !== 'object' || !x.cache_control) return x;
    if (++seen <= n) return x;
    const { cache_control, ...rest } = x;
    return rest;
  };
  if (out.tools) out.tools = out.tools.map(keep);
  if (out.system) out.system = out.system.map(keep);
  if (Array.isArray(out.messages))
    out.messages = out.messages.map(m => (m && Array.isArray(m.content) ? { ...m, content: m.content.map(keep) } : m));
}

async function readJson(request, origin) {
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY)
    return { err: fail(origin, 413, 'request_too_large', 'The request is too large. Attach fewer or smaller files.') };
  try {
    const t = await request.text();
    if (t.length > MAX_BODY) return { err: fail(origin, 413, 'request_too_large', 'The request is too large. Attach fewer or smaller files.') };
    return { body: JSON.parse(t) };
  } catch (e) {
    return { err: fail(origin, 400, 'invalid_request_error', 'The request was not valid JSON.') };
  }
}

/* one call to Anthropic with the owner's key */
function anthropic(env, body) {
  return fetch(ANTHROPIC, {
    method: 'POST',
    headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/* anything that goes wrong inside is answered as an error the app can show. Left uncaught, Cloudflare's own error page has no
   cross-origin headers, and the app could only say that the service could not be reached (seen live, 11 Dec 2026) */
export async function onRequest(ctx) {
  try {
    return await serve(ctx);
  } catch (e) {
    const origin = ctx.request.headers.get('Origin') || '';
    const ok = ALLOWED_ORIGINS.includes(origin) || ALLOW_PREVIEWS.test(origin);
    return fail(ok ? origin : '', 502, 'service_error', 'The AI service hit a problem of its own: ' + String((e && e.message) || e).slice(0, 300));
  }
}

async function serve({ request, env }) {
  const origin = request.headers.get('Origin') || '';
  const allowed = ALLOWED_ORIGINS.includes(origin) || ALLOW_PREVIEWS.test(origin);
  const where = deployment(env, request);
  const path = new URL(request.url).pathname.replace(/^\/api\/ai/, '').replace(/\/+$/, '');

  if (request.method === 'OPTIONS')
    return allowed ? new Response(null, { status: 204, headers: cors(origin) }) : new Response(null, { status: 403 });
  if (!allowed) return fail('', 403, 'forbidden', 'This copy of StoreyBook cannot use the shared AI. Open StoreyBook from its website.');
  if (request.method !== 'POST') return fail(origin, 405, 'method_not_allowed', 'Only POST is accepted.');

  /* which settings this deployment cannot see, by name only, so the owner can tell which one to add (and to which environment) */
  const missing = ['ANTHROPIC_API_KEY', 'APP_PASS', 'LIMITS'].filter(k => !env[k]);
  if (missing.length)
    return fail(origin, 503, 'not_configured', `The shared AI is not set up yet on this deployment: missing ${missing.join(', ')}. Add ${missing.length > 1 ? 'them' : 'it'} in the Pages project's settings for this environment (Production or Preview), then redeploy.`);
  /* the passcode: the app sends X-App-Pass. A script that tests the service may send it as Authorization: Bearer instead (11 Dec 2026) */
  const given = request.headers.get('X-App-Pass') || '', bearer = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');

  /* either one right is enough: a test that drives the app itself sends both, the app's own field holding a placeholder */
  if (!((given && (await samePass(given, env.APP_PASS))) || (bearer && (await samePass(bearer, env.APP_PASS)))))
    return fail(origin, 401, 'authentication_error', 'Wrong passcode.');

  if (path === '/check') {
    const left = await counter(env, request, 'peek');
    return ok(origin, { ok: true, models: modelsFor(where), ref_model: REF_MODEL, specialists: specialistsFor(where), ...(where === 'live' ? {} : { chat_design: true }), left });
  }

  if (path === '/v1/messages') {
    const { body, err } = await readJson(request, origin);
    if (err) return err;
    if (!body || !Array.isArray(body.messages) || !body.messages.length)
      return fail(origin, 400, 'invalid_request_error', 'The request has no messages.');
    const c = await counter(env, request, 'take', 'quick');
    if (!c.ok) return refused(origin, c, limitText('quick', quickPerDay(where)));
    const r = await anthropic(env, cleanBody(body, where));
    /* a request Anthropic did not answer is not counted */
    if (!r.ok) await counter(env, request, 'give', 'quick');
    if (r.status === 401 || r.status === 403)
      return fail(origin, 502, 'shared_key_rejected', 'Anthropic rejected the shared key. It may have expired or run out of credit.');
    /* the answer streams straight through; Anthropic's other errors (rate limits, overload) pass through as they are */
    return new Response(r.body, {
      status: r.status,
      headers: {
        ...cors(origin),
        'content-type': r.headers.get('content-type') || 'application/json',
        'cache-control': 'no-store',
        'x-limit-remaining': String(c.left),
      },
    });
  }

  if (path === '/import') {
    /* several sheets (the pages of a PDF, or several files), each already stored with /upload: a JSON body. One picture: the picture itself as the body, as before */
    const many = /^application\/json/.test(request.headers.get('content-type') || '');
    let job;
    if (many) {
      const { body, err } = await readJson(request, origin);
      if (err) return err;
      job = sheetsJob(body);
    } else job = importJob(request);
    if (job.error) return fail(origin, 400, 'invalid_request_error', job.error);
    const size = Number(request.headers.get('content-length') || 0);
    if (size > MAX_BODY) return fail(origin, 413, 'request_too_large', 'The drawing is too large. Try a smaller picture.');
    const c = await counter(env, request, 'take', 'import');
    if (!c.ok) return refused(origin, c, limitText('import', undefined, importsPerDay(deployment(env, request))));
    try {
      if (!many) {
        const pic = await request.arrayBuffer();
        if (pic.byteLength < 100 || pic.byteLength > MAX_BODY) throw importError('No drawing was sent.', 400, 'invalid_request_error');
        job.file = await uploadFile(env, pic, job.media);
        job.sheets = [{ file: job.file, w: job.w, h: job.h, media: job.media, name: 'drawing' }];
      }
      /* the agent reads the drawing in the background; the direct reader (IMPORT_MODE=messages) answers now */
      const out = importMode(env) === 'agent' ? await startAgentImport(env, job, where) : await importDrawing(env, job);
      return jsonOk(origin, out, { 'x-limit-remaining': String(c.left) });
    } catch (e) {
      /* an import that did not start, or did not produce a result, is not counted */
      await counter(env, request, 'give', 'import');
      return fail(origin, e.status || 502, e.type || 'import_failed', e.message || 'The drawing could not be read.');
    }
  }

  if (path === '/upload') {
    const q = new URL(request.url).searchParams;
    const name = String(q.get('name') || 'requirements').replace(/[^\w .()-]+/g, '_').slice(0, 120) || 'requirements';
    if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return fail(origin, 413, 'request_too_large', 'That file is too large.');
    try {
      const buf = await request.arrayBuffer();
      if (!buf.byteLength || buf.byteLength > MAX_BODY) return fail(origin, 400, 'invalid_request_error', 'That file is empty or too large.');
      const ct = (request.headers.get('content-type') || 'application/octet-stream').split(';')[0].trim();
      return jsonOk(origin, { file: await uploadFile(env, buf, ct, name), name });
    } catch (e) {
      return fail(origin, e.status || 502, e.type || 'upload_failed', e.message || 'The file could not be stored.');
    }
  }

  if (path === '/design') {
    const { body, err } = await readJson(request, origin);
    if (err) return err;
    const files = (Array.isArray(body && body.files) ? body.files : []).filter(f => f && /^file_[A-Za-z0-9_-]+$/.test(f.file)).slice(0, 10);
    /* previews only, until it is scored: a design from the brief agreed in the chat, with no file */
    const chat = where !== 'live' && !files.length && String((body && body.brief) || '').trim().slice(0, 20000);
    if (!files.length && !chat) return fail(origin, 400, 'invalid_request_error', 'No requirements were sent.');
    const c = await counter(env, request, 'take', 'import');
    if (!c.ok) return refused(origin, c, limitText('import', undefined, importsPerDay(deployment(env, request))));
    try {
      const text = String(body.text || '').slice(0, 4000), rules = String(body.rules || '').slice(0, 200000);
      const out = await (chat ? startAgentChatDesign(env, chat, text, rules, where) : startAgentDesign(env, files, text, rules, where));
      return jsonOk(origin, out, { 'x-limit-remaining': String(c.left) });
    } catch (e) {
      await counter(env, request, 'give', 'import');
      return fail(origin, e.status || 502, e.type || 'agent_error', e.message || 'The design agent could not start.');
    }
  }

  if (path === '/design/status' || path === '/design/reply') {
    const { body, err } = await readJson(request, origin);
    if (err) return err;
    const id = String((body && body.job) || '');
    if (!/^sesn_[A-Za-z0-9_-]{6,}$/.test(id)) return fail(origin, 400, 'invalid_request_error', 'No design job was given.');
    try {
      if (path === '/design/reply') {
        const text = String(body.text || '').trim().slice(0, 20000);
        if (!text) return fail(origin, 400, 'invalid_request_error', 'The answer is empty.');
        const sess = await agentApi(env, `/v1/sessions/${id}`);
        if ((sess.metadata || {}).kind !== 'design') throw importError('No such design job.', 404, 'not_found_error');
        const c = await counter(env, request, 'take', 'quick');
        if (!c.ok) return refused(origin, c, limitText('quick', quickPerDay(where)));
        try {
          await agentApi(env, `/v1/sessions/${id}/events`, { events: [{ type: 'user.message', content: [{ type: 'text', text }] }] });
        } catch (e) {
          /* a reply that did not reach the agent is not counted */
          await counter(env, request, 'give', 'quick');
          throw e;
        }
        return jsonOk(origin, { status: 'running' }, { 'x-limit-remaining': String(c.left) });
      }
      return jsonOk(origin, await agentDesignStatus(env, id));
    } catch (e) {
      return fail(origin, e.status || 502, e.type || 'agent_error', e.message || 'The design job could not be checked.');
    }
  }

  if (path === '/import/status' || path === '/import/stop') {
    const { body, err } = await readJson(request, origin);
    if (err) return err;
    const id = String((body && body.job) || '');
    if (!/^sesn_[A-Za-z0-9_-]{6,}$/.test(id)) return fail(origin, 400, 'invalid_request_error', 'No import job was given.');
    try {
      if (path === '/import/stop') {
        await agentApi(env, `/v1/sessions/${id}/events`, { events: [{ type: 'user.interrupt' }] });
        return jsonOk(origin, { status: 'stopped' });
      }
      const st = await agentImportStatus(env, id, request);
      return jsonOk(origin, st);
    } catch (e) {
      return fail(origin, e.status || 502, e.type || 'import_failed', e.message || 'The import job could not be checked.');
    }
  }

  if (path === '/photos') {
    const { body, err } = await readJson(request, origin);
    if (err) return err;
    const name = String((body && body.name) || '').replace(/\s+/g, ' ').trim().slice(0, 90);
    if (name.length < 2) return fail(origin, 400, 'invalid_request_error', 'No building was named.');
    const c = await counter(env, request, 'take', 'quick');
    if (!c.ok) return refused(origin, c, limitText('quick', quickPerDay(where)));
    try {
      const out = await webPhotos(env, name);
      return jsonOk(origin, out, { 'x-limit-remaining': String(c.left) });
    } catch (e) {
      /* a search Anthropic did not answer is not counted */
      await counter(env, request, 'give', 'quick');
      return fail(origin, e.status || 502, e.type || 'photo_search_failed', e.message || 'The web search for photos did not work.');
    }
  }

  return fail(origin, 404, 'not_found_error', 'Not found.');
}

/* ---- POST /photos: reference photos of a named building from the open web (owner, 15 Dec 2026: "it should search the web for photos of the building") ----
   The app looks on Wikipedia and Wikimedia Commons first, from the user's own browser. When nothing there names the building (the new CMPB building in Singapore
   has neither an article nor a Commons photo), it asks here:
   1. one small web search on Haiku, the cheapest model, for pages about that one building that show photos of it (the architect's project page, the owner's
      site, news, award pages). At most PHOTO_SEARCHES searches; Haiku reads only the search results. The pages are then put in order by kind (owner's
      request, 15 Dec 2026, after a lookup for the new CMPB building came back with four photos of a minister at its opening, all from one news page):
      architecture and design sites and award pages first, then the architect's own site, then other pages, news and event pages last.
   2. up to PHOTO_PAGES of those pages are read here, four at a time and best first, until there are enough pictures to choose from (http and https only,
      public host names only, robots.txt obeyed, time and size capped), and the pictures on them listed: the page's share picture (og:image, twitter:image)
      and the pictures in its body, the largest of each srcset.
   3. only pictures the page names the building for are kept: the page's title, heading or share title, or the picture's own alt text or caption, must name
      it (the same test as the app's: every distinctive word, or for a word in capitals such as CMPB the words it stands for). Logos, icons, maps and portraits
      are dropped where the address, alt text or size gives them away, and so are pictures of people or an event (a minister, a ceremony, a plaque, guests)
      and of the inside (a lobby, a hall, a room) where the alt text, caption or file name says so.
   4. the pictures are fetched (JPEG, PNG or WebP, at least PHOTO_MIN_W pixels wide, under PHOTO_MAX_BYTES), at most PHOTO_PER_PAGE from one page, until
      PHOTO_CHECK are in hand.
   5. one call to Haiku looks at all of them together: does each show the OUTSIDE of a building (not an interior, not mainly people, not a map, plan or logo),
      is it plausibly this building, and how much of it does it show. Up to PHOTO_MAX outside views go back as base64, most of the building first, each with
      the page it came from; every picture left out is listed with the reason, for the log. If the check does not answer, the pictures that passed steps 3
      and 4 go back as before.
   Cost: the searches are about two US cents (US$10 for 1,000 searches); the tokens of the search on Haiku 5.5 (US$0.10 a million in) and the check (up to
   eight photos, which Anthropic scales down to about 1,600 tokens each, so about 13,000 tokens) are a fraction of a cent more. One AI request from the
   user's daily allowance covers the lookup and the check. The photos cannot be made smaller here first: a Cloudflare Function has no picture library and
   Cloudflare's image resizing is a paid setting.
   Copyright and privacy: the photos are fetched for this one request and passed to the model only as reference input for it. Nothing is stored here or
   anywhere else (no cache, no KV, no log of them), and nothing is published: the user sees only a small thumbnail and a link to the source page in their own
   chat. Only the building's name is searched for and the pages are fetched with a StoreyBook User-Agent; nothing about the user goes to any site. */
const PHOTO_MODEL = 'claude-haiku-5-5';
const PHOTO_SEARCHES = 2;
const PHOTO_PAGES = 8;
const PHOTO_MAX = 4;
/* pictures from one page at most, pictures given to the check at most, pictures fetched at most, and the most bytes the check is sent */
const PHOTO_PER_PAGE = 2;
const PHOTO_CHECK = 8;
const PHOTO_TRIES = 12;
const PHOTO_CHECK_BYTES = 10 * 1024 * 1024;
const PHOTO_MIN_W = 700;
const PHOTO_MAX_BYTES = 3 * 1024 * 1024;
const PAGE_MAX_BYTES = 800 * 1024;
const PHOTO_UA = 'StoreyBook-reference-photos/1.0 (building planner; looks up photos of a named building for one AI request; +https://storeybook.pages.dev)';
/* sites that are never read for photos: Wikipedia and Commons (the app has looked there already), social sites (log-in walls), stock photo libraries
   (watermarked, and licensed per use), and maps */
const PHOTO_SKIP_HOSTS = /(^|\.)(wikipedia\.org|wikimedia\.org|facebook\.com|instagram\.com|x\.com|twitter\.com|tiktok\.com|youtube\.com|linkedin\.com|pinterest\.[a-z.]+|reddit\.com|shutterstock\.com|gettyimages\.[a-z.]+|alamy\.com|istockphoto\.com|dreamstime\.com|123rf\.com|depositphotos\.com|stock\.adobe\.com|maps\.google\.[a-z.]+|google\.[a-z.]+)$/i;
const PHOTO_SEARCH_SYSTEM = `You find web pages that show photographs of one specific real building, for an architect who wants to model its outside.
Search the web (at most ${PHOTO_SEARCHES} searches). Then reply with only this JSON and no other text:
{"pages":[{"url":"https://...","title":"the page's title"}]}
List up to 8 pages, best first, that are about this exact building and are likely to show photographs of its OUTSIDE (its facades and massing, not its interior or an event held in it). Best: architecture and design sites (for example ArchDaily, Dezeen, designboom, e-architect, Architizer, World-Architects), award pages (for example Good Design Award, World Architecture Festival, BCA, URA), and the architect's or designer's own project page. Then the owner's or official site and the government agency's page. News articles last, and only if they show the building itself.
Never list pages about a different building with a similar name, the building's old or previous site unless the user asks for it, maps, social media, image search results, stock photo libraries, PDF files, or Wikipedia. If you find no such page, reply {"pages":[]}.`;

async function webPhotos(env, name) {
  const pages = await photoSearch(env, name);
  const robots = new Map(), read = [], dropped = [];
  const drop = (url, page, why) => { if (dropped.length < 80) dropped.push({ url, page, why }); };
  /* step 2: the pages, best first, four at a time, until there are enough pictures for the check (at most PHOTO_PER_PAGE counted from a page) */
  let enough = 0;
  for (let i = 0; i < Math.min(pages.length, PHOTO_PAGES) && enough < PHOTO_CHECK; i += 4) {
    const got = await Promise.all(pages.slice(i, Math.min(i + 4, PHOTO_PAGES)).map(p => photoPage(p, name, robots).catch(() => null)));
    got.forEach((r, k) => { read[i + k] = r; if (r) enough += Math.min(PHOTO_PER_PAGE, r.keep.length); });
  }
  /* the candidates of every page read, best first: the page's kind first (an architecture site or award page before the architect's own page, before news),
     then a picture whose own alt text names the building, then a page's share picture, then the rest; at most four tried from a page */
  const cands = [];
  read.forEach((r, i) => {
    if (!r) return;
    r.dropped.forEach(d => drop(d.url, pages[i].url, d.why));
    r.keep.forEach((c, k) => {
      if (k >= 4) return drop(c.url, pages[i].url, 'more pictures on this page than are tried');
      cands.push(Object.assign({ page: pages[i].url, pageTitle: r.title || pages[i].title, rank: pages[i].tier * 20 + c.score * 10 - k - i * 0.5 }, c));
    });
  });
  cands.sort((a, b) => b.rank - a.rank);
  /* step 4: the pictures fetched, at most PHOTO_TRIES tried (with the search, robots.txt and the pages that keeps a lookup under fifty fetches, Cloudflare's
     limit on the free plan), until PHOTO_CHECK are in hand; at most PHOTO_PER_PAGE from one page, so one page cannot fill all four */
  const seen = new Set(), got = [], per = new Map();
  let tried = 0, bytes = 0, q = 0;
  while (q < cands.length && tried < PHOTO_TRIES && got.length < PHOTO_CHECK) {
    const batch = [], busy = new Map();
    while (q < cands.length && batch.length < 4 && tried + batch.length < PHOTO_TRIES) {
      const c = cands[q++];
      if (seen.has(c.url)) { drop(c.url, c.page, 'the same picture again'); continue; }
      const n = (per.get(c.page) || 0) + (busy.get(c.page) || 0);
      if (n >= PHOTO_PER_PAGE) { drop(c.url, c.page, `${PHOTO_PER_PAGE} photos from this page already`); continue; }
      seen.add(c.url);
      busy.set(c.page, (busy.get(c.page) || 0) + 1);
      batch.push(c);
    }
    if (!batch.length) break;
    tried += batch.length;
    const res = await Promise.all(batch.map(c => photoFetch(c.url).catch(() => null)));
    res.forEach((g, k) => {
      const c = batch[k];
      if (!g) return drop(c.url, c.page, `could not be fetched, or not a JPEG, PNG or WebP photo at least ${PHOTO_MIN_W} px wide`);
      if (got.length >= PHOTO_CHECK) return drop(c.url, c.page, 'enough photos for the check already');
      /* the same picture under two addresses (a page's share picture is often one of its own) is sent once: a fingerprint of its bytes */
      let fp = 2166136261;
      for (let i = 0, st = Math.max(1, Math.floor(g.bytes.length / 4096)); i < g.bytes.length; i += st) fp = Math.imul(fp ^ g.bytes[i], 16777619) >>> 0;
      const key = g.bytes.length + ':' + fp;
      if (seen.has(key)) return drop(c.url, c.page, 'the same picture again');
      if (bytes + g.bytes.length > PHOTO_CHECK_BYTES) return drop(c.url, c.page, 'too large to check with the others');
      seen.add(key);
      bytes += g.bytes.length;
      per.set(c.page, (per.get(c.page) || 0) + 1);
      got.push(Object.assign({ g, data: b64(g.bytes) }, c));
    });
  }
  /* step 5: one look at all of them on Haiku: outside or not, this building or not, how much of it shows. Kept: the outside views, most of the building first */
  let check = { checked: false, photos: got.length }, order = got.map((c, i) => i);
  if (got.length) {
    try {
      const v = await photoVision(env, name, got);
      check = { checked: true, photos: got.length, model: PHOTO_MODEL };
      order = [];
      got.forEach((c, i) => {
        const x = v[i];
        c.view = x ? x.why : '';
        if (!x) return drop(c.url, c.page, 'the check gave no answer for it');
        if (!x.outside) return drop(c.url, c.page, 'not an outside view' + (x.why ? ': ' + x.why : ''));
        if (x.building === 'no') return drop(c.url, c.page, 'not this building' + (x.why ? ': ' + x.why : ''));
        order.push(i);
      });
      order.sort((a, b) => v[b].shows - v[a].shows || (v[b].building === 'yes') - (v[a].building === 'yes') || a - b);
    } catch (e) {
      /* the check did not answer: the pictures that passed the text checks go back as before, in their order */
      check = { checked: false, photos: got.length, why: String((e && e.message) || e).slice(0, 200) };
    }
  }
  const photos = [];
  order.forEach(i => {
    const c = got[i];
    if (photos.length >= PHOTO_MAX) return drop(c.url, c.page, `only ${PHOTO_MAX} photos are sent`);
    photos.push({ data: c.data, media: c.g.media, w: c.g.w, h: c.g.h, url: c.url, alt: c.alt || '', page: c.page, page_title: c.pageTitle || '', view: c.view || '' });
  });
  return {
    name,
    photos,
    pages: pages.map((p, i) => ({ url: p.url, title: (read[i] && read[i].title) || p.title, kind: p.kind, read: !!read[i], names: !!(read[i] && read[i].names) })),
    dropped,
    check,
  };
}

/* step 1: the web search, on Haiku. The pages it lists come first, then any search result whose title names the building */
async function photoSearch(env, name) {
  const r = await anthropic(env, {
    model: PHOTO_MODEL,
    max_tokens: 1024,
    thinking: THINKING_OFF[PHOTO_MODEL],
    system: PHOTO_SEARCH_SYSTEM,
    messages: [{ role: 'user', content: `The building: ${name}` }],
    tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: PHOTO_SEARCHES, allowed_callers: ['direct'] }],
  });
  if (r.status === 401 || r.status === 403) throw importError('Anthropic rejected the shared key. It may have expired or run out of credit.', 502, 'shared_key_rejected');
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw importError('The web search for photos did not work' + (j && j.error && j.error.message ? ': ' + j.error.message : '.'), r.status === 429 || r.status === 529 ? 503 : 502, 'photo_search_failed');
  return photoPagesFrom(j, name);
}

/* the pages to read, from Anthropic's answer: what the model listed, then search results whose title names the building. Never the same page twice */
function photoPagesFrom(j, name) {
  const blocks = Array.isArray(j && j.content) ? j.content : [];
  const text = blocks.filter(b => b && b.type === 'text').map(b => b.text || '').join('');
  let listed = [];
  try {
    const a = text.indexOf('{'), z = text.lastIndexOf('}');
    if (a >= 0 && z > a) listed = (JSON.parse(text.slice(a, z + 1)).pages || []).filter(p => p && typeof p.url === 'string');
  } catch (e) {}
  const results = [];
  blocks.forEach(b => {
    if (b && b.type === 'web_search_tool_result' && Array.isArray(b.content))
      b.content.forEach(x => { if (x && x.type === 'web_search_result' && typeof x.url === 'string' && refMatch(name, x.title)) results.push({ url: x.url, title: x.title }); });
  });
  const out = [], seen = new Set();
  listed.concat(results).forEach(p => {
    const u = safeUrl(p.url);
    if (!u || /\.pdf($|\?)/i.test(u.pathname) || PHOTO_SKIP_HOSTS.test(u.hostname)) return;
    const k = u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '');
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ url: u.href, title: String(p.title || '').slice(0, 200) });
  });
  /* best kind first; the model's own order within a kind */
  out.forEach((p, i) => Object.assign(p, pageKind(p), { at: i }));
  out.sort((a, b) => b.tier - a.tier || a.at - b.at);
  return out.slice(0, PHOTO_PAGES).map(({ at, ...p }) => p);
}

/* what kind of page it is, from its address and title, for the order pages are read in: 3 an architecture or design site or an award page, 2 the
   architect's or designer's own site, 1 any other page (the owner's, an engineer's, a directory), 0 a news, magazine or event page */
const PAGE_ARCH_HOSTS = /(^|\.)(e-architect\.com|architizer\.com|archdaily\.[a-z.]+|dezeen\.com|designboom\.com|world-architects\.com|gooddesignawards\.org|worldarchitecturefestival\.com|archello\.com|divisare\.com|architectandinteriorsindia\.com|architecturaldigest\.com|architectmagazine\.com|architecturalrecord\.com|architectureau\.com|worldarchitecture\.org|amazingarchitecture\.com|arch2o\.com|aasarchitecture\.com|archinect\.com|metalocus\.es|afasiaarchzine\.com|architectural-review\.com|wallpaper\.com|leafawards\.com|g-mark\.org|ifdesign\.com|red-dot\.org|dsg\.gov\.sg|designsingapore\.org|president-design-award\.sg|sia\.org\.sg|skyscrapercenter\.com|emporis\.com)$/i;
const PAGE_AWARD = /(^|\.)(bca\.gov\.sg|ura\.gov\.sg)$/i;
const PAGE_ARCHITECT = /architect|archi|arkitek|atelier|studio|design|partnership/i;
const PAGE_NEWS_HOSTS = /(^|\.)(straitstimes\.com|channelnewsasia\.com|cna\.asia|todayonline\.com|mothership\.sg|asiaone\.com|zaobao\.com\.sg|businesstimes\.com\.sg|theindependent\.sg|yahoo\.com|msn\.com|bbc\.(com|co\.uk)|cnn\.com|reuters\.com|apnews\.com|theguardian\.com|nytimes\.com|defencepioneer\.sg|pioneer\.mindef\.gov\.sg|stomp\.sg|8world\.com|tnp\.sg|edgeprop\.sg|theedgesingapore\.com|medium\.com)$/i;
const PAGE_NEWS_PATH = /(^|\/)(news|newsroom|press|press-?releases?|media-?releases?|media|events?|speeches|speech|stories|story|articles?|blogs?|forum|what-?s-?on|happenings)(\/|$|-)/i;
function pageKind(p) {
  let u;
  try { u = new URL(p.url); } catch (e) { return { tier: 1, kind: 'other' }; }
  const h = u.hostname.toLowerCase().replace(/^www\./, ''), path = u.pathname.toLowerCase(), t = String(p.title || '');
  if (PAGE_ARCH_HOSTS.test(h)) return { tier: 3, kind: 'architecture site' };
  if (PAGE_AWARD.test(h) && /award|winner|gallery|project/.test(path)) return { tier: 3, kind: 'award page' };
  if (PAGE_NEWS_HOSTS.test(h) || /(^|\.)(news|times|post|herald|press|magazine|pioneer)[.-]|news\./.test(h) || PAGE_NEWS_PATH.test(path) || /what you need to know|officially opens|opens? (its|the|a) new|unveil|ceremony|minister/i.test(t)) return { tier: 0, kind: 'news or event' };
  if (PAGE_ARCHITECT.test(h.split('.').slice(0, -1).join('.')) || /\b(architects?|architecture|designers?)\b/i.test(t)) return { tier: 2, kind: "architect's site" };
  return { tier: 1, kind: 'other' };
}

/* step 2: one page read, and its pictures listed and judged (step 3). Null when it could not be read or robots.txt asks us not to */
async function photoPage(p, name, robots) {
  if (!(await robotsAllow(p.url, robots))) return null;
  const r = await capFetch(p.url, PAGE_MAX_BYTES, 8000, 'text/html,application/xhtml+xml', true);
  if (!r || !/html|xml/i.test(r.type)) return null;
  const html = new TextDecoder('utf-8', { fatal: false }).decode(r.bytes);
  return photoPick(name, html, r.url);
}

/* the pictures on a page that are worth fetching, best first: { title, names, keep:[{url, alt, how, score}], dropped } */
function photoPick(name, html, base) {
  const P = pageImages(html, base);
  const names = [P.title, P.ogTitle].concat(P.headings).some(t => t && refMatch(name, t));
  const keep = [], dropped = [], seen = new Set();
  P.images.forEach(c => {
    if (seen.has(c.url)) return;
    seen.add(c.url);
    const why = photoJunk(c) || photoPeople(c, name);
    if (why) return dropped.push({ url: c.url, why });
    const own = !!(c.alt && refMatch(name, c.alt));
    if (!own && !names) return dropped.push({ url: c.url, why: 'neither the page nor the picture names the building' });
    keep.push({ url: c.url, alt: c.alt, how: c.how, score: (own ? 3 : 0) + (c.how === 'share' ? 2 : 0) + (names ? 1 : 0) + (c.big ? 1 : 0) });
  });
  keep.sort((a, b) => b.score - a.score);
  return { title: P.title || P.ogTitle, names, keep, dropped };
}

/* what a page holds: its title, share title, headings, and its pictures: the share picture (og:image, twitter:image, image_src) and each <img> or <source>
   in the body (header, navigation, footer and side bars left out), with alt text or the figure's caption, and the largest picture of a srcset */
function pageImages(html, base) {
  html = String(html || '').slice(0, PAGE_MAX_BYTES);
  const bm = /<base\s[^>]*href\s*=\s*["']([^"']+)["']/i.exec(html);
  const abs = u => { try { const x = new URL(ent(u).trim(), bm ? new URL(ent(bm[1]), base) : base); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
  const text = s => ent(String(s || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  const title = text((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1]).slice(0, 200);
  const headings = [];
  html.replace(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi, (m, t) => { if (headings.length < 4) headings.push(text(t).slice(0, 200)); return m; });
  const metas = [];
  html.replace(/<meta\s[^>]*>/gi, m => { metas.push(attrs(m)); return m; });
  const meta = k => { const x = metas.find(a => (a.property || a.name || '').toLowerCase() === k); return x ? x.content || '' : ''; };
  const ogTitle = text(meta('og:title') || meta('twitter:title')).slice(0, 200);
  const images = [];
  const shareAlt = text(meta('og:image:alt') || meta('twitter:image:alt'));
  ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src'].forEach(k => {
    metas.filter(a => (a.property || a.name || '').toLowerCase() === k && a.content).forEach(a => {
      const u = abs(a.content);
      if (u) images.push({ url: u, alt: shareAlt, how: 'share', w: +meta('og:image:width') || 0, h: +meta('og:image:height') || 0, cls: '' });
    });
  });
  html.replace(/<link\s[^>]*>/gi, m => { const a = attrs(m); if (/\bimage_src\b/i.test(a.rel || '') && a.href) { const u = abs(a.href); if (u) images.push({ url: u, alt: shareAlt, how: 'share', w: 0, h: 0, cls: '' }); } return m; });
  /* the body without its header, navigation, footer, side bars, scripts and styles */
  let body = (/<body[^>]*>([\s\S]*)<\/body>/i.exec(html) || [0, html])[1];
  body = body.replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<(header|nav|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ');
  /* a figure's caption names the pictures in it */
  const caps = new Map();
  body.replace(/<figure\b[\s\S]*?<\/figure>/gi, f => {
    const cap = text((/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i.exec(f) || [])[1]);
    if (cap) f.replace(/<(img|source)\s[^>]*>/gi, t => { caps.set(t, cap); return t; });
    return f;
  });
  body.replace(/<(img|source)\s[^>]*>/gi, t => {
    const a = attrs(t);
    const best = srcsetBest(a.srcset || a['data-srcset'] || a['data-lazy-srcset'] || '');
    const src = best.url || a['data-src'] || a['data-lazy-src'] || a['data-original'] || a.src || '';
    const u = src && !/^data:/i.test(src) ? abs(src) : null;
    if (!u) return t;
    const alt = text([a.alt, a.title, caps.get(t)].filter(Boolean).join(' — ')).slice(0, 300);
    images.push({ url: u, alt, how: 'img', w: +a.width || best.w || 0, h: +a.height || 0, cls: (a.class || '') + ' ' + (a.id || ''), big: best.w >= 1000 });
    return t;
  });
  return { title, ogTitle, headings, images };
}

/* the attributes of one tag, lower-case names */
function attrs(tag) {
  const out = {};
  String(tag).replace(/([a-zA-Z_:][-\w:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g, (m, k, v, a, b, c) => { out[k.toLowerCase()] = a != null ? a : b != null ? b : c; return m; });
  return out;
}

/* the largest picture of a srcset: by width (1200w), else by density (2x) */
function srcsetBest(s) {
  let best = { url: '', w: 0, d: 0 };
  ent(String(s || '')).split(/,\s+(?=\S)/).forEach(part => {
    const [u, d] = part.trim().split(/\s+/);
    if (!u || /^data:/i.test(u)) return;
    const mw = /^(\d+)w$/i.exec(d || ''), mx = /^([\d.]+)x$/i.exec(d || ''), w = mw ? +mw[1] : 0, x = mx ? +mx[1] : !d ? 1 : 0;
    if (w > best.w || (!best.w && x > best.d)) best = { url: u, w, d: x };
  });
  return best;
}

const ent = s => String(s || '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|#39);/gi, (m, e) => {
  const k = e.toLowerCase();
  if (k[0] === '#') { const n = k[1] === 'x' ? parseInt(k.slice(2), 16) : +k.slice(1); try { return String.fromCodePoint(n); } catch (x) { return ' '; } }
  return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }[k] || m;
});

/* a picture that is not a photo of a building, where its address, alt text, class or size gives it away: a logo, an icon, a map, a portrait, an advert, a drawing */
const PHOTO_JUNK = /(^|[^a-z])(logos?|icons?|favicons?|sprites?|avatars?|badges?|emoji|flags?|qr|placeholder|spinner|loader|loading|pixel|tracking|ads?|advert\w*|banner-?ads?|maps?|location|directions|profiles?|portraits?|headshots?|team|staff|people|person|author|signature|buttons?|arrows?|social|share|facebook|twitter|instagram|linkedin|youtube|whatsapp|plans?|sections?|diagrams?|charts?)([^a-z]|$)/i;
function photoJunk(c) {
  let path = '';
  try { path = decodeURIComponent(new URL(c.url).pathname); } catch (e) { path = c.url; }
  if (/\.(svg|gif|ico|bmp|tiff?)$/i.test(path)) return 'not a photo format';
  const file = path.split('/').pop() || '';
  if (PHOTO_JUNK.test(file) || PHOTO_JUNK.test(c.cls || '')) return 'a logo, icon, map or portrait by its name';
  if (c.alt && PHOTO_JUNK.test(c.alt) && !/\b(view|facade|façade|exterior|building|aerial|elevation)\b/i.test(c.alt)) return 'a logo, icon, map or portrait by its alt text';
  if (c.w && c.w < 300) return 'too small';
  if (c.h && c.h < 200) return 'too small';
  if (c.w && c.h && (c.w / c.h > 3.2 || c.w / c.h < 0.45)) return 'a strip or a portrait by its shape';
  return '';
}

/* a picture of people or an event, or of the inside, by its alt text, caption or file name (owner, 15 Dec 2026: the lookup for the new CMPB building sent four
   photos of a minister unveiling a plaque and of the inside). The building's own name is taken out first, so "Zed Hall" is not taken for a hall inside */
const PHOTO_EVENT = /\b(mr|mrs|ms|mdm|minister\w*|unveil\w*|ceremon\w*|officiat\w*|opening|guests?|guest of honou?r|speech\w*|plaque\w*|award presentation|group photo|groupphoto|students?|staff|enlistees?|attendees?|participants?|dignitar\w*|ribbon cutting|handshake)\b/i;
const PHOTO_INSIDE = /\b(lobby|lobbies|halls?|interiors?|rooms?|inside|indoors?|counters?|corridors?|foyer|auditorium|canteen|classrooms?|reception)\b/i;
const PHOTO_OUTSIDE = /\b(facade|façade|exterior|aerial|elevation|street view)\b/i;
function photoPeople(c, name) {
  let file = '';
  try { file = decodeURIComponent(new URL(c.url).pathname.split('/').pop() || ''); } catch (e) {}
  const own = new Set(refWords(name));
  const text = refWords([c.alt, file.replace(/\.[a-z0-9]+$/i, '')].join(' ')).filter(w => !own.has(w)).join(' ');
  const ev = PHOTO_EVENT.exec(text);
  if (ev) return `people or an event, by its alt text, caption or file name ("${ev[1]}")`;
  const ins = PHOTO_INSIDE.exec(text);
  if (ins && !PHOTO_OUTSIDE.test(text)) return `the inside, by its alt text, caption or file name ("${ins[1]}")`;
  return '';
}

/* step 5: one look at the pictures on Haiku, all in one call: for each, is it the outside of a building, is it plausibly this one, how much of it shows.
   The answer, one entry for each picture in the order given: { outside, building: 'yes'|'unsure'|'no', shows: 0-10, why } */
const PHOTO_VISION_SYSTEM = `You check photos for an architect who wants to model the OUTSIDE of one real building. For each numbered photo decide:
- outside: true only if the photo shows the outside of a building, with its facades or its massing clearly visible (from the street, from the air, or from a courtyard or garden). false if it is an interior, if it is mainly of people (an event, a ceremony, a speech, a plaque, a portrait, a group), or if it is a map, plan, section, drawing, diagram, logo, poster or document.
- building: "yes" if it is plausibly the named building (it fits the page and caption given with it), "no" if it is clearly a different building, "unsure" otherwise.
- shows: 0 to 10, how much of the building's outside it shows: 10 the whole building from outside, 6 one whole facade or most of it, 3 an entrance or a corner, 1 a detail; 0 if outside is false.
- why: at most 12 words on what the photo shows.
Reply with only this JSON and no other text, one entry for every photo in order:
{"photos":[{"n":1,"outside":true,"building":"yes","shows":8,"why":"..."}]}`;
async function photoVision(env, name, got) {
  const content = [];
  got.forEach((c, i) => {
    let host = '', file = '';
    try { const u = new URL(c.page); host = u.hostname.replace(/^www\./, ''); file = decodeURIComponent(new URL(c.url).pathname.split('/').pop() || ''); } catch (e) {}
    const said = String(c.alt || '').replace(/\s+/g, ' ').slice(0, 160);
    content.push({ type: 'text', text: `Photo ${i + 1}: from ${host}, page "${String(c.pageTitle || '').slice(0, 120)}", file ${file.slice(0, 80)}${said ? `, caption "${said}"` : ''}` });
    content.push({ type: 'image', source: { type: 'base64', media_type: c.g.media, data: c.data } });
  });
  content.push({ type: 'text', text: `The building: ${name}. Judge each of the ${got.length} photos.` });
  const r = await anthropic(env, { model: PHOTO_MODEL, max_tokens: 1500, thinking: THINKING_OFF[PHOTO_MODEL], system: PHOTO_VISION_SYSTEM, messages: [{ role: 'user', content }] });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw new Error('the photo check did not answer' + (j && j.error && j.error.message ? ': ' + j.error.message : ` (${r.status})`));
  return photoVerdicts(j, got.length);
}
/* the check's answer read leniently: one verdict a picture, by its number; null for a picture it did not answer for */
function photoVerdicts(j, n) {
  const text = (Array.isArray(j && j.content) ? j.content : []).filter(b => b && b.type === 'text').map(b => b.text || '').join('');
  const a = text.indexOf('{'), z = text.lastIndexOf('}');
  if (a < 0 || z <= a) throw new Error('the photo check gave no answer');
  const list = JSON.parse(text.slice(a, z + 1)).photos;
  if (!Array.isArray(list)) throw new Error('the photo check gave no answer');
  const out = new Array(n).fill(null);
  list.forEach((x, k) => {
    const i = x && Number.isInteger(+x.n) && +x.n >= 1 && +x.n <= n ? +x.n - 1 : k;
    if (!x || i >= n || out[i]) return;
    const b = String(x.building || '').toLowerCase();
    out[i] = { outside: x.outside === true, building: b === 'yes' || b === 'no' ? b : 'unsure', shows: Math.max(0, Math.min(10, +x.shows || 0)), why: String(x.why || '').replace(/\s+/g, ' ').slice(0, 120) };
  });
  return out;
}

/* step 4: one picture, fetched and checked by its own bytes: JPEG, PNG or WebP, wide enough, not a strip or a tall portrait */
async function photoFetch(url) {
  const r = await capFetch(url, PHOTO_MAX_BYTES, 8000, 'image/jpeg,image/png,image/webp', false);
  if (!r) return null;
  const s = imageSize(r.bytes);
  if (!s || s.w < PHOTO_MIN_W || s.w > 8000 || s.h > 8000 || s.w / s.h > 2.8 || s.w / s.h < 0.5) return null;
  return { bytes: r.bytes, media: s.media, w: s.w, h: s.h };
}

/* the type and size of a picture from its first bytes */
function imageSize(b) {
  if (!b || b.length < 30) return null;
  const be16 = i => (b[i] << 8) | b[i + 1], le16 = i => b[i] | (b[i + 1] << 8), le24 = i => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { media: 'image/png', w: ((b[16] << 24) | (b[17] << 16) | be16(18)) >>> 0, h: ((b[20] << 24) | (b[21] << 16) | be16(22)) >>> 0 };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xff) { i++; continue; }
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      if ((m >= 0xc0 && m <= 0xc3) || (m >= 0xc5 && m <= 0xc7) || (m >= 0xc9 && m <= 0xcb) || (m >= 0xcd && m <= 0xcf)) return { media: 'image/jpeg', h: be16(i + 5), w: be16(i + 7) };
      i += 2 + be16(i + 2);
    }
    return null;
  }
  const tag = (i, n) => String.fromCharCode(...b.slice(i, i + n));
  if (tag(0, 4) === 'RIFF' && tag(8, 4) === 'WEBP') {
    const k = tag(12, 4);
    if (k === 'VP8 ') return { media: 'image/webp', w: le16(26) & 0x3fff, h: le16(28) & 0x3fff };
    if (k === 'VP8L') { const v = (b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24)) >>> 0; return { media: 'image/webp', w: (v & 0x3fff) + 1, h: ((v >>> 14) & 0x3fff) + 1 }; }
    if (k === 'VP8X') return { media: 'image/webp', w: le24(24) + 1, h: le24(27) + 1 };
  }
  return null;
}

/* an address that may be fetched: http or https, the usual ports, a public host name (no IP address on a private network, no localhost or internal name) */
function safeUrl(s) {
  let u;
  try { u = new URL(String(s || '')); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && u.port !== '80' && u.port !== '443')) return null;
  const h = u.hostname.toLowerCase().replace(/\.$/, '');
  if (!h.includes('.') || /^\[|:/.test(h) || /(^|\.)(localhost|local|internal|intranet|lan|home|corp|arpa)$/.test(h)) return null;
  const ip = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (ip) {
    const [a, b2] = [+ip[1], +ip[2]];
    if (a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b2 === 254) || (a === 172 && b2 >= 16 && b2 <= 31) || (a === 192 && b2 === 168) || (a === 100 && b2 >= 64 && b2 <= 127)) return null;
  }
  if (/^\d+$/.test(h) || /^0x/i.test(h)) return null;
  return u;
}

/* a GET with a time limit, a size limit and a StoreyBook User-Agent. Redirects are followed by hand, at most three, each to a safe address.
   cut: true keeps the first `max` bytes of a longer answer (a page); false gives up on it (a picture) */
async function capFetch(url, max, ms, accept, cut) {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms);
  try {
    let u = safeUrl(url);
    for (let hop = 0; u && hop < 4; hop++) {
      const r = await fetch(u.href, { method: 'GET', redirect: 'manual', signal: ctl.signal, headers: { 'user-agent': PHOTO_UA, accept, 'accept-language': 'en' } });
      if (r.status >= 300 && r.status < 400) {
        const to = r.headers.get('location');
        try { if (r.body) await r.body.cancel(); } catch (e) {}
        u = to ? safeUrl(new URL(to, u).href) : null;
        continue;
      }
      if (!r.ok || !r.body) return null;
      if (Number(r.headers.get('content-length') || 0) > max && !cut) { try { await r.body.cancel(); } catch (e) {} return null; }
      const rd = r.body.getReader(), parts = [];
      let n = 0;
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        parts.push(value);
        n += value.length;
        if (n > max) { try { await rd.cancel(); } catch (e) {} if (!cut) return null; break; }
      }
      const bytes = new Uint8Array(Math.min(n, max));
      let o = 0;
      for (const p of parts) { if (o >= bytes.length) break; bytes.set(p.subarray(0, bytes.length - o), o); o += p.length; }
      return { bytes, type: (r.headers.get('content-type') || '').toLowerCase(), url: u.href };
    }
    return null;
  } finally {
    clearTimeout(tm);
  }
}

/* robots.txt, read once a request for each site: a page it disallows for StoreyBook (or for every robot) is not read. One that cannot be read allows all */
async function robotsAllow(url, cache) {
  const u = safeUrl(url);
  if (!u) return false;
  if (!cache.has(u.origin)) cache.set(u.origin, capFetch(u.origin + '/robots.txt', 100 * 1024, 3000, 'text/plain', true).then(r => (r && !/html/i.test(r.type) ? robotsRules(new TextDecoder().decode(r.bytes)) : [])).catch(() => []));
  const rules = await cache.get(u.origin), p = u.pathname + u.search;
  let best = null;
  rules.forEach(x => { if (x.re.test(p) && (!best || x.len > best.len || (x.len === best.len && x.allow))) best = x; });
  return !best || best.allow;
}
function robotsRules(txt) {
  const groups = [];
  let g = null, lastUa = false;
  String(txt).split(/\r?\n/).forEach(line => {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*(#.*)?$/i.exec(line);
    if (!m) return;
    const k = m[1].toLowerCase(), v = m[2];
    if (k === 'user-agent') { if (!lastUa || !g) groups.push((g = { ua: [], rules: [] })); g.ua.push(v.toLowerCase()); lastUa = true; return; }
    lastUa = false;
    if (g && (k === 'allow' || k === 'disallow') && v) g.rules.push({ allow: k === 'allow', len: v.length, re: new RegExp('^' + v.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')) });
  });
  const mine = groups.filter(x => x.ua.some(a => a && a !== '*' && 'storeybook-reference-photos'.includes(a.replace(/\/.*$/, ''))));
  return (mine.length ? mine : groups.filter(x => x.ua.includes('*'))).flatMap(x => x.rules);
}

/* base64 of a picture, in pieces (a whole picture at once is too long an argument list) */
function b64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/* does a text name the building? The same test as the app's own (src/app/570-ai-import.js, aiRefMatch): every distinctive word of the name (the place after
   "in", and words such as "building", left aside), or for a word in capitals such as CMPB the words it stands for (Central ManPower Base). Keep the two alike */
const REF_STOP = new Set('the a an of in at on and for to by de la le du building buildings block blocks complex structure site photo photos image picture view old new former'.split(' '));
const refWords = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/<[^>]*>/g, ' ').replace(/['’]s\b/gi, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const refTokens = name => {
  const core = String(name || '').split(/\s+(?:in|at|near)\s+|,/i)[0], raw = core.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const all = raw.map(w => ({ w: w.toLowerCase(), acr: /^[A-Z]{2,6}$/.test(w) })), d = all.filter(t => !REF_STOP.has(t.w));
  return d.length ? d : all;
};
const refAcr = (a, words) => {
  const W = words.filter(w => !/^(of|the|and|de|for)$/.test(w));
  const f = (ai, wi, n) => {
    if (ai === a.length) return n > 0;
    if (wi >= W.length || W[wi][0] !== a[ai]) return false;
    const w = W[wi];
    let pos = 1;
    if (f(ai + 1, wi + 1, n + 1)) return true;
    for (let j = ai + 1; j < a.length; j++) { const k = w.indexOf(a[j], pos); if (k < 0) break; pos = k + 1; if (f(j + 1, wi + 1, n + 1)) return true; }
    return false;
  };
  for (let i = 0; i < W.length; i++) if (f(0, i, 0)) return true;
  return false;
};
const refMatch = (name, text) => {
  const T = refTokens(name), W = refWords(text);
  return T.length > 0 && T.every(t => W.some(w => w === t.w || w === t.w + 's' || w + 's' === t.w) || (t.acr && refAcr(t.w, W)));
};

/* the parts of the photo lookup, for the release checks (test/release/checks/smoke/ai-webphotos.mjs): no network, saved pages */
export const webPhotoParts = { pageImages, photoPick, photoJunk, photoPeople, photoPagesFrom, pageKind, photoVerdicts, imageSize, safeUrl, robotsRules, refMatch, srcsetBest };

/* ---- POST /import: a drawing in, structure geometry out -------------------------------------------------------------------
   Request:  the picture as the body (image/jpeg or image/png); ?w=&h= its size in pixels, &floors=, &notes=
   Response: { job } for the agent, then from /import/status { status: "done", geometry, scale_source, confidence, issues }
             (the direct reader answers { geometry, scale_source, confidence, issues } at once). geometry: docs/geometry-schema.md

   1. read: the drawing-reader agent (or, with IMPORT_MODE=messages, one direct call) reads walls, columns, openings, grid
      lines and ONE written dimension, in picture coordinates.
   2. the scale is worked out here, in code, from that dimension (never guessed by a model), and the picture coordinates
      become metres. Plain geometry checks follow: wall ends that meet nothing, overall size against the written one.
   3. check: the agent checks its own trace as it works; the direct reader makes a second call that compares the trace with
      the drawing. */

/* the import is the step that matters most, so it runs on Opus 5.5 with thinking on at high effort (owner's decision, 7 Dec 2026) */
const IMPORT_MODEL = 'claude-opus-5-5';
const IMPORT_EFFORT = 'high';
const IMPORT_MAX_TOKENS = 32000;
/* one import may cost at most this much for each sheet it is given, at list price, in US cents (agent sessions only).
   At the cap the job still answers with the trace it had, marked as not fully checked (owner's decision, 9 Dec 2026) */
const IMPORT_BUDGET_CENTS = 500;
/* sheets (pictures) one import may read: the pages of a PDF and several files count alike */
const MAX_SHEETS = 8;

/* an import of several sheets: { sheets: [{ file, w, h, name }], floors, notes } */
function sheetsJob(body) {
  const sheets = (Array.isArray(body && body.sheets) ? body.sheets : [])
    .filter(x => x && /^file_[A-Za-z0-9_-]+$/.test(x.file) && +x.w > 0 && +x.h > 0)
    .slice(0, MAX_SHEETS)
    .map(x => ({ file: x.file, w: Math.round(+x.w), h: Math.round(+x.h), media: 'image/jpeg', name: String(x.name || 'drawing').replace(/[^\w .()-]+/g, '_').slice(0, 80) }));
  if (!sheets.length) return { error: 'No drawing was sent.' };
  return {
    sheets,
    file: sheets[0].file,
    media: 'image/jpeg',
    w: sheets[0].w,
    h: sheets[0].h,
    floors: Math.max(1, Math.min(60, Number(body.floors) | 0 || 1)),
    notes: String(body.notes || '').slice(0, 2000),
  };
}

function importJob(request) {
  const q = new URL(request.url).searchParams;
  const w = Number(q.get('w')), h = Number(q.get('h'));
  if (!(w > 0 && h > 0)) return { error: 'The size of the drawing was not sent.' };
  const ct = (request.headers.get('content-type') || '').split(';')[0].trim();
  return {
    media: /^image\/(png|jpeg|webp|gif)$/.test(ct) ? ct : 'image/jpeg',
    w,
    h,
    floors: Math.max(1, Math.min(60, Number(q.get('floors')) | 0 || 1)),
    notes: String(q.get('notes') || '').slice(0, 2000),
  };
}

const jsonOk = (origin, obj, extra) =>
  new Response(JSON.stringify(obj), { headers: { ...cors(origin), 'content-type': 'application/json', 'cache-control': 'no-store', ...(extra || {}) } });

const importError = (message, status, type) => Object.assign(new Error(message), { status: status || 502, type });

/* which reader runs: the drawing-reader agent (a Claude Managed Agent session with a Python sandbox), unless the Pages
   variable IMPORT_MODE is "messages", which reads the drawing with one direct Opus call instead */
const importMode = env => (String(env.IMPORT_MODE || '').toLowerCase() === 'messages' ? 'messages' : 'agent');

async function importDrawing(env, job) {
  const raw = await extractWithMessages(env, job);
  const g = toGeometry(raw, job);
  if (!g.geometry.walls.length) throw importError('No walls were found on the drawing. Try a clearer picture of one floor plan.', 422, 'no_walls');
  const issues = checkGeometry(g, raw);
  let found = [];
  try {
    found = await validateWithMessages(env, job, g.geometry);
  } catch (e) {
    issues.push('The second check of the traced plan could not run: ' + (e.message || 'no answer') + '.');
  }
  const all = issues.concat(found).slice(0, 20);
  if ((job.sheets || []).length > 1) all.unshift('Only the first sheet was read: this reader takes one drawing at a time.');
  const level = { name: 'L1', title: '', sheet: 1, count: 1, geometry: g.geometry, scale_source: g.geometry.scale.source, confidence: g.confidence, issues: all };
  return { geometry: g.geometry, scale_source: level.scale_source, confidence: g.confidence, issues: all, checked: true, levels: [level] };
}

const EXTRACT_SYSTEM = `You read architectural floor plan drawings and report what is drawn on them. You do not design or tidy anything.
Reply with one JSON object and no other text:
{"dimension":{"a":[x,y],"b":[x,y],"text":"as written","metres":number} or null,
 "scale_bar":{"a":[x,y],"b":[x,y],"metres":number} or null,
 "overall":{"width_m":number or null,"depth_m":number or null},
 "walls":[{"a":[x,y],"b":[x,y],"exterior":true|false,"thickness_m":number or null}],
 "columns":[{"at":[x,y],"round":false}],
 "openings":[{"type":"door"|"window","at":[x,y],"width_m":number or null}],
 "grid":[{"label":"A","axis":"x"|"y","at":number}],
 "rooms":[{"name":"as written","at":[x,y]}],
 "confidence":"high"|"medium"|"low",
 "scale_note":"one sentence naming the dimension or scale bar you used, or why there is none"}
Coordinates are whole numbers from 0 to 1000: x is the fraction of the picture's width from its left edge, y the fraction of its height from its top edge.
dimension: find one dimension line whose value is written on the drawing, preferably the longest one (an overall size, or a grid spacing). Give the two ends of that dimension line where they are on the picture, the text exactly as written, and its value in metres (8400 or 8,400 on a plan in millimetres is 8.4). Do not choose a dimension you cannot read clearly.
scale_bar: if the drawing has a scale bar, its two ends and the length it stands for.
If there is no written dimension and no scale bar, give null for both. Never work out or guess a scale yourself.
overall: the building's overall width (left to right) and depth (top to bottom) in metres, only where they are written on the drawing.
walls: every wall as straight centre-line segments. A wall that turns is two segments that share the corner point exactly. Walls that meet share the point where they meet, so the outside walls form a closed loop. exterior is true for outside walls. thickness_m only where written.
columns: the centre of each structural column. openings: the centre of each door and window, with the width only where written.
grid: structural grid lines with their bubble label: axis "x" for a vertical line (give its x), "y" for a horizontal line (give its y).
rooms: the name written in each room and where it is written.
confidence: high when the dimension or scale bar is clear and the walls are clear; medium when either is unclear; low when the picture is a sketch or photo you cannot read well.`;

async function extractWithMessages(env, job) {
  const content = [
    { type: 'image', source: { type: 'file', file_id: job.file } },
    { type: 'text', text: 'Read this floor plan.' + (job.notes ? `\nThe user says: ${job.notes}` : '') },
  ];
  return askJson(env, EXTRACT_SYSTEM, content, 'reading the drawing');
}

const VALIDATE_SYSTEM = `You check a floor plan that was traced from a drawing, against that drawing.
You get the drawing and the traced plan in metres: walls (centre lines from a to b), columns, openings, and the scale that was used.
Check three things and report only real problems:
1. The walls close: the outside walls form a closed outline, and inside walls reach the walls they should meet.
2. The room sizes are plausible for what the rooms are (an office of 2 square metres, or a toilet of 300, is wrong).
3. The overall size matches the dimensions written on the drawing.
Reply with one JSON object and no other text: {"issues":["one short sentence per problem, with where it is"]}. Give an empty list if the trace is right.`;

async function validateWithMessages(env, job, geometry) {
  const plan = { walls: geometry.walls, columns: geometry.columns, openings: geometry.openings, scale: geometry.scale };
  const content = [
    { type: 'image', source: { type: 'file', file_id: job.file } },
    { type: 'text', text: 'The traced plan, in metres:\n' + JSON.stringify(plan) },
  ];
  const j = await askJson(env, VALIDATE_SYSTEM, content, 'checking the trace');
  return (Array.isArray(j.issues) ? j.issues : []).map(s => String(s).slice(0, 300)).filter(Boolean).slice(0, 10);
}

/* one Opus call that must answer with a JSON object. Streamed, because thinking at high effort can take minutes; a refusal on
   Opus falls back to another model the server picks (server-side fallbacks) */
async function askJson(env, system, content, what) {
  const r = await fetch(ANTHROPIC, {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'server-side-fallback-2026-07-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: IMPORT_MODEL,
      max_tokens: IMPORT_MAX_TOKENS,
      thinking: { type: 'adaptive' },
      output_config: { effort: IMPORT_EFFORT },
      fallbacks: 'default',
      stream: true,
      system,
      messages: [{ role: 'user', content }],
    }),
  });
  if (r.status === 401 || r.status === 403) throw importError('Anthropic rejected the shared key. It may have expired or run out of credit.', 502, 'shared_key_rejected');
  if (!r.ok) {
    const j = await r.json().catch(() => null);
    throw importError(`Claude could not finish ${what}${j && j.error && j.error.message ? ': ' + j.error.message : ''}.`, r.status === 429 || r.status === 529 ? 503 : 502);
  }
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '', text = '', stop = '';
  for (;;) {
    const { value, done } = await rd.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let k;
    while ((k = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, k).trim();
      buf = buf.slice(k + 1);
      if (!line.startsWith('data:')) continue;
      let j;
      try { j = JSON.parse(line.slice(5)); } catch (e) { continue; }
      if (j.type === 'error') throw importError(`Claude stopped while ${what}: ${(j.error && j.error.message) || 'error'}.`, 502);
      if (j.type === 'content_block_delta' && j.delta && j.delta.type === 'text_delta') text += j.delta.text || '';
      if (j.type === 'message_delta' && j.delta && j.delta.stop_reason) stop = j.delta.stop_reason;
    }
  }
  if (stop === 'refusal') throw importError(`Claude declined ${what}. Try a different picture.`, 422, 'refused');
  if (stop === 'max_tokens') throw importError(`The drawing has too much on it to read in one go (${what}). Crop it to one floor and try again.`, 422, 'too_large');
  return parseJsonText(text, what);
}

function parseJsonText(text, what) {
  const a = text.indexOf('{'), z = text.lastIndexOf('}');
  try {
    return JSON.parse(text.slice(a, z + 1));
  } catch (e) {
    throw importError(`Claude's answer could not be read (${what}). Try again.`, 502, 'bad_answer');
  }
}

/* the picture goes to the Files API once; both readers use it by its id */
async function uploadFile(env, pic, media, name) {
  const fd = new FormData();
  fd.append('file', new Blob([pic], { type: media }), name || 'drawing.' + (media.split('/')[1] || 'jpg').replace('jpeg', 'jpg'));
  const r = await fetch('https://api.anthropic.com/v1/files', {
    method: 'POST',
    headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': AGENT_API_VERSION },
    body: fd,
  });
  if (r.status === 401 || r.status === 403) throw importError('Anthropic rejected the shared key. It may have expired or run out of credit.', 502, 'shared_key_rejected');
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || !j.id) throw importError('The drawing could not be uploaded to Claude' + (j && j.error && j.error.message ? ': ' + j.error.message : '.'), 502);
  return j.id;
}

/* ---- the drawing-reader agent --------------------------------------------------------------------------------------------
   A Claude Managed Agent on Opus 5.5 with a Python sandbox. It crops and zooms into the drawing, finds the floor plan on the
   sheet, measures wall lines and the written dimension in pixels with image tools, checks its own trace, and answers with
   the same JSON as the direct reader, in the picture's pixels. The agent and its environment are created on first use and
   their ids kept in KV (updated in place when AGENT_CONFIG changes), so there is nothing to set up by hand. */
const AGENT_API_VERSION = '2026-10-21';
const AGENT_NAME = 'StoreyBook design agent';
const AGENT_OLD_NAMES = ['StoreyBook drawing reader'];
const AGENT_SYSTEM = `You are the design agent of StoreyBook, a building planner used by architects and project managers. You do two kinds of job, and each request says which.

JOB 1: READ DRAWINGS. Report the structure of every floor plan in a set of drawings, precisely. You do not design or tidy anything in this job, and you never add something that is not drawn.

You have a sandbox with bash and Python. Install what you need first, for example: pip install -q opencv-python-headless numpy pillow
The drawings are the sheets under /mnt/session/uploads/ (sheet-1.jpg, sheet-2.jpg and so on: the pages of a PDF, or separate files). The request gives each sheet's size in pixels.

How to work:
1. Look at every sheet. A sheet may hold several drawings (floor plans, elevations, sections, details, schedules, a title block). Find every FLOOR PLAN in the set. Read each plan's title to learn its level (for example "BASEMENT", "1ST STOREY", "LEVEL 2", "TYPICAL FLOOR 3RD TO 10TH", "ROOF PLAN"). Leave out elevations, sections, details, site plans, reflected ceiling plans, and a second drawing of a level you already have (keep the architectural layout). Leave out roof plans unless they show rooms. If no plan has a title, put them in the order of the sheets. Note each plan's sheet and its box in pixels.
2. For each plan, find its scale. Read one dimension written on that plan, preferably the longest (an overall size or a grid spacing), or a scale bar. Measure the two ends of that dimension line in pixels precisely: crop and zoom in, and locate the extension lines or ticks. Never estimate a scale from typical room or door sizes. If none can be read for a plan, give null for it.
3. Trace each plan's walls ONCE, over the whole plan, as straight centre-line segments in pixels of its sheet. Use image tools (thresholding, line detection, morphology) for exact positions. Do not trace a plan in separate tiles and join the pieces: that makes doubled and overlapping walls. Every wall appears once. Walls that meet share their end point exactly, and the outside walls form a closed loop. Mark outside walls. Trace thin partitions and short walls too (toilets, stores, wash areas, risers, yards): small enclosed spaces matter as much as large ones.
4. Find columns (centres), doors and windows, structural grid lines with their bubble labels, and room names. Report a door or a window ONLY where its symbol is drawn: a door is a leaf with a swing arc or a gap with a door tag; a window is the thin glazing lines drawn inside a wall. A plain stretch of wall has none. Give each one's centre, and its width measured along the wall.
5. Send a DRAFT now: one message with the JSON below and "stage":"draft". Then carry on working in the same turn.
6. CHECK every plan against its drawing. Draw your trace over the sheet (walls in red, doors blue, windows green, columns dark) and save the picture. Then go over the plan region by region with zoomed crops of that overlay (the crops are for checking only; fix the one trace, do not start another). In each region look for: a wall on the drawing with no red line (add it); a red line where the drawing has no wall (remove it); a wall end that stops short of the wall it meets (extend it); a doubled or overlapping wall (keep one); a door or window marked where no symbol is drawn (remove it), or drawn but not marked (add it).
7. CHECK the room names, where the drawing has them: each name should sit inside a space closed by your walls. A name with no closed space round it means a wall is missing: find it on the drawing and add it. Two different names in one closed space usually mean a missing wall between them. A drawing with no room names skips this check.
8. CHECK the size: the outside walls close, and the overall size worked out from your scale matches any overall dimension written on the drawing.
9. Send the FINAL answer: the same JSON with "stage":"checked", every fix made, and one short issue for each problem you could not fix.

Both the draft and the final answer are one JSON object, with no other text in that message:
{"stage":"draft"|"checked",
 "plans":[{"level":"L1","title":"the plan's title as written, or empty","sheet":1,"count":1,
  "plan_box":[x0,y0,x1,y1],
  "dimension":{"a":[x,y],"b":[x,y],"text":"as written","metres":number} or null,
  "scale_bar":{"a":[x,y],"b":[x,y],"metres":number} or null,
  "overall":{"width_m":number or null,"depth_m":number or null},
  "walls":[{"a":[x,y],"b":[x,y],"exterior":true|false,"thickness_m":number or null}],
  "columns":[{"at":[x,y],"round":false}],
  "openings":[{"type":"door"|"window","at":[x,y],"width_m":number or null}],
  "grid":[{"label":"A","axis":"x"|"y","at":number}],
  "rooms":[{"name":"as written","at":[x,y]}],
  "confidence":"high"|"medium"|"low",
  "scale_note":"one sentence naming the dimension or scale bar you used, or why there is none",
  "issues":["one short sentence per problem on this plan you could not fix"]}],
 "issues":["problems with the set as a whole, for example a level that is missing"]}
plans: one entry for each floor plan, from the lowest level to the highest. level: B2, B1 for basements, then L1 (the ground or 1st storey), L2 and so on, numbered by position in the building. count: how many floors in a row this one plan stands for (a typical floor drawn once for the 3rd to 10th storey has count 8), else 1. sheet: the number of the sheet the plan is on.
All coordinates are in pixels of that plan's sheet: x from its left edge, y from its top edge. metres: 8400 or 8,400 on a plan in millimetres is 8.4. overall: only sizes written on the drawing. grid: axis "x" for a vertical line (give its x), "y" for a horizontal line (give its y).

JOB 2: DESIGN FROM REQUIREMENTS. The user's requirements are the files under /mnt/session/uploads/ (Excel, Word, PDF, text, CSV, pictures, in any layout). Turn them into a building in StoreyBook.
1. Read every file completely with Python: openpyxl or pandas for Excel (every sheet, merged cells and notes included), python-docx for Word, pdfplumber or pypdf for PDF; look at pictures and drawings. Install what you need with pip.
2. Work out the brief: each kind of space with its quantity, area per space in square metres, seats or people, security zone, floor, and notes; the number of floors; site or footprint limits; adjacencies; anything else that shapes the layout. Derive areas from headcounts and space standards in the documents when they are not given directly, and say how.
3. If something that changes the design is missing or contradictory (for example the number of floors, the site or footprint size, a headcount, which spaces must be next to each other), ask the user before designing: at most five short, specific questions, each with the assumption you would make otherwise. Do not ask about things you can decide sensibly yourself. Ask only once; after the user answers, or tells you to use your assumptions, design.
4. Design: a sensible, buildable layout. Work it out with Python before you answer: structural grid, core (lifts, stairs, toilets, risers) placed centrally or at the ends, corridors at least 1.5 m wide, rooms on the grid, areas within about 10% of the brief, related spaces together, every room reachable by a door, exits apart. Furnish rooms with the library items given. Then check your own result (overlaps, rooms off the floor plate, missing rooms, areas) and fix it.
5. Answer in StoreyBook's command language, given in the request, in millimetres.

Answer every turn of JOB 2 with one JSON object as your final message, and no other text in that message. Either questions:
{"kind":"questions","summary":"two or three sentences on what you understood","questions":["..."],"assumptions":["what you will assume for each question if not told"]}
or the design:
{"kind":"design","reply":"two to four sentences for the user: what you built and the main decisions","brief":{"title":"...","floors":n,"notes":"...","rooms":[{"name":"...","qty":n,"area":m2 each,"seats":n or null,"zone":"white|green|red|black" or null,"floor":"L1" or null,"notes":"..."}]},"commands":[...]}
When StoreyBook later sends you problems it found after running your commands, answer with {"kind":"design","reply":"...","commands":[...]} holding only the commands that fix them.`;
const AGENT_CONFIG = {
  name: AGENT_NAME,
  description: 'Reads floor plan drawings, and turns requirements documents into building designs, for StoreyBook.',
  model: { id: IMPORT_MODEL, effort: IMPORT_EFFORT },
  system: AGENT_SYSTEM,
  tools: [
    {
      type: 'agent_toolset_20260401',
      default_config: { enabled: true, permission_policy: { type: 'always_allow' } },
      configs: [
        { name: 'web_fetch', enabled: false },
        { name: 'web_search', enabled: false },
      ],
    },
  ],
  metadata: { app: 'storeybook' },
};
const AGENT_ENV = {
  name: 'storeybook-drawing-reader',
  description: 'Python sandbox for the StoreyBook design agent: package installs only, no other network.',
  config: { type: 'cloud', networking: { type: 'limited', allow_package_managers: true } },
  metadata: { app: 'storeybook' },
};

/* the instructions being tried on previews (owner, 22 Dec 2026: the architect should interview the user and design from the chat). The live site keeps
   AGENT_SYSTEM as it is until the owner has seen these scored. Two changes to JOB 2: its questions come in the shape the app's own interview uses, so one
   screen shows both. And a JOB 3: a design from a brief agreed in the chat, planned with StoreyBook's floor planner */
const AGENT_QUESTIONS = '{"kind":"questions","summary":"two or three sentences on what you understood","understood":["one short fact each"],"questions":[{"id":"short-name","ask":"one question","why":"what the answer changes in the plan","options":[{"label":"a short answer","value":"a short answer","assumed":true},{"label":"another answer","value":"another answer","assumed":false}],"free":true}]}';
const AGENT_SYSTEM_NEXT = AGENT_SYSTEM.replace(
  'You do two kinds of job, and each request says which.',
  'You do three kinds of job, and each request says which.'
).replace(
  /\{"kind":"questions","summary":[^\n]*\n/,
  () => AGENT_QUESTIONS + '\nEach question has two to four options, exactly one of them "assumed": the answer you will use if the user does not say.\n'
) + `

JOB 3: DESIGN FROM A CONVERSATION. You are the architect. The user said in StoreyBook's chat what they need, and StoreyBook interviewed them. There are no files. The request gives the user's own words, the brief they agreed to with each assumption marked, the plan that is open, the approved architecture rules, and the commands you may use.
1. The brief is agreed, so design to it. Ask again only when two things in it contradict each other in a way that changes the plan, in the "questions" form of JOB 2, three questions at most, and never what the brief or the user's words already answer.
2. Plan with StoreyBook's floor planner. {"do":"plan_floor",...} places the core, the corridors, the rooms, the doors and the furniture. Your work is the decisions it takes: the list of rooms with quantity, area and seats, how many desks, which side the front is, what to leave out. Do not place rooms, corridors, stairs, lifts, toilets or desks by coordinates.
3. An existing space keeps its outline, stairs, lifts and toilets. Do not add a new building core to a tenant's floor unless the brief asks for one.
4. Do the arithmetic before you answer: the areas asked for, circulation, and what is left for desks. Simple sums need no sandbox. If the numbers are tight, say so as arithmetic (area divided by people). Compare them only with a rule given in the request, by its ID. Never quote a space standard or a code figure that is not in the request.
5. Answer with one JSON object and no other text: {"kind":"design","reply":"two to four sentences: what you planned and the main decisions, each assumption named as one","commands":[...],"alternatives":[{"label":"a few words","why":"what the user gains and gives up","commands":[...]}]}. At most two alternatives, each a real choice such as desk sharing or smaller rooms, and none when there is nothing to trade.
6. StoreyBook runs your commands on a copy of the plan and tells you what was drawn against what was asked, and what did not fit. Answer in the same form with the whole set of commands again, changed to do better, or with the same commands and a reply that says plainly what does not fit and why.
The design is advisory and needs a qualified person's check. Never say it complies.`;

/* each site has its own agent on the platform (22 Dec 2026). They share one account, and an agent is found by its name and updated in place, so a preview
   trying new instructions used to change the agent the live site was using. The live site keeps the name, the saved id and the text it has always had; every
   other site has its own agent, its own sandbox and its own saved ids, and never looks for the live ones */
const LIVE_AGENT = { key: 'cfg:import-agent', names: [AGENT_NAME, ...AGENT_OLD_NAMES], config: AGENT_CONFIG, sandbox: AGENT_ENV };
const agentFor = where => {
  if (where === 'live') return LIVE_AGENT;
  const name = `${AGENT_NAME} (${where})`, metadata = { app: 'storeybook', site: where };
  return { key: `${LIVE_AGENT.key}:${where}`, names: [name], config: { ...AGENT_CONFIG, name, system: AGENT_SYSTEM_NEXT, metadata }, sandbox: { ...AGENT_ENV, name: `${AGENT_ENV.name}-${where}`, metadata } };
};

async function agentApi(env, path, body, method) {
  const r = await fetch('https://api.anthropic.com' + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': AGENT_API_VERSION,
      'anthropic-beta': 'managed-agents-2026-04-01',
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 401 || r.status === 403) throw importError('Anthropic rejected the shared key. It may have expired, run out of credit, or not have Managed Agents enabled.', 502, 'shared_key_rejected');
  const j = await r.json().catch(() => null);
  if (!r.ok) throw importError('The drawing reader could not start' + (j && j.error && j.error.message ? ': ' + j.error.message : ` (${r.status}).`), r.status === 429 || r.status === 529 ? 503 : 502, 'agent_error');
  return j || {};
}

async function hashOf(obj) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(obj)));
  return [...new Uint8Array(d)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}

/* the agent and environment ids of the site that is answering: from KV; else found by name in the account; else created. An agent whose config has
   changed since is updated in place (a new version), never created again */
async function agentIds(env, where) {
  const A = agentFor(where), want = await hashOf([A.config, A.sandbox]);
  let cfg = null;
  try { cfg = await env.LIMITS.get(A.key, 'json'); } catch (e) {}
  if (cfg && cfg.agent && cfg.env && cfg.hash === want) return cfg;
  const live = a => a && !a.archived_at;
  let agent = cfg && cfg.agent;
  if (!agent) {
    const list = await agentApi(env, '/v1/agents?limit=100');
    const found = (list.data || []).find(a => live(a) && A.names.includes(a.name));
    agent = found ? found.id : null;
  }
  if (agent) await agentApi(env, `/v1/agents/${agent}`, A.config);
  else agent = (await agentApi(env, '/v1/agents', A.config)).id;
  let envId = cfg && cfg.env;
  if (!envId) {
    const list = await agentApi(env, '/v1/environments?limit=100');
    const found = (list.data || []).find(e => live(e) && e.name === A.sandbox.name);
    envId = found ? found.id : (await agentApi(env, '/v1/environments', A.sandbox)).id;
  }
  const out = { agent, env: envId, hash: want };
  try { await env.LIMITS.put(A.key, JSON.stringify(out)); } catch (e) {}
  return out;
}

async function startAgentImport(env, job, where) {
  const ids = await agentIds(env, where);
  const sheets = job.sheets;
  const list = sheets.map((x, i) => `sheet-${i + 1}.jpg (${x.w} x ${x.h} pixels${x.name && x.name !== 'drawing' ? ', from ' + x.name : ''})`).join('; ');
  const text = `JOB 1: read drawings.\nRead the floor plans on ${sheets.length === 1 ? 'the sheet' : 'these ' + sheets.length + ' sheets'} under /mnt/session/uploads/: ${list}.` +
    (sheets.length === 1 && job.floors > 1 ? `\nThe user wants ${job.floors} floors built from it.` : '') + (job.notes ? `\nThe user says: ${job.notes}` : '');
  const s = await agentApi(env, '/v1/sessions', {
    agent: ids.agent,
    environment_id: ids.env,
    title: 'StoreyBook drawing import',
    resources: sheets.map((x, i) => ({ type: 'file', file_id: x.file, mount_path: `/sheet-${i + 1}.jpg` })),
    budget: { type: 'limit', max_list_cost: { amount: String(IMPORT_BUDGET_CENTS * sheets.length), currency: 'USD' } },
    metadata: { app: 'storeybook', kind: 'import', w: String(job.w), h: String(job.h), floors: String(job.floors), sizes: sheets.map(x => x.w + 'x' + x.h).join(',') },
    initial_events: [{ type: 'user.message', content: [{ type: 'text', text }] }],
  });
  if (!s.id) throw importError('The drawing reader did not start. Try again.', 502, 'agent_error');
  return { job: s.id, status: 'running', mode: 'agent' };
}

/* the agent's answer as levels: each plan's pixels become metres with its own scale, walls drawn twice are merged, and the
   plain checks run. A plan with no scale of its own takes the scale of another plan on a sheet of the same size, and says so */
function plansToLevels(raw, sizes) {
  const plans = (Array.isArray(raw && raw.plans) ? raw.plans : raw && Array.isArray(raw.walls) ? [raw] : []).filter(p => p && Array.isArray(p.walls)).slice(0, 24);
  const levels = [];
  plans.forEach((pl, i) => {
    const sheet = Math.max(1, Math.min(sizes.length, Number(pl.sheet) | 0 || 1)), job = sizes[sheet - 1];
    const g = toGeometry(pixelsToThousandths(pl, job), job);
    if (!g.geometry.walls.length) return;
    const merged = mergeWalls(g.geometry);
    const issues = checkGeometry(g, pl).concat((Array.isArray(pl.issues) ? pl.issues : []).map(x => String(x).slice(0, 300)));
    if (merged) issues.push(`${merged} wall${merged > 1 ? 's were' : ' was'} traced twice and merged into one.`);
    levels.push({
      name: /^[BL]\d{1,2}$/i.test(String(pl.level || '')) ? String(pl.level).toUpperCase() : 'L' + (i + 1),
      title: String(pl.title || '').slice(0, 80),
      sheet,
      count: Math.max(1, Math.min(60, Number(pl.count) | 0 || 1)),
      geometry: g.geometry,
      scale_source: g.geometry.scale.source,
      confidence: g.confidence,
      issues: issues.slice(0, 20),
    });
  });
  /* a plan with no scale of its own: the scale of a plan that has one, on a sheet of the same size (a set is drawn at one scale) */
  levels.forEach(l => {
    if (l.scale_source !== 'assumed') return;
    const im = l.geometry.image, from = levels.find(o => o.scale_source !== 'assumed' && o.geometry.image.w === im.w && o.geometry.image.h === im.h);
    if (!from) return;
    const f = from.geometry.image.m_per_px / im.m_per_px, P = p => [r2(p[0] * f), r2(p[1] * f)], G = l.geometry;
    G.walls.forEach(w => { w.a = P(w.a); w.b = P(w.b); });
    G.columns.forEach(c => { c.at = P(c.at); });
    G.openings.forEach(o => { o.at = P(o.at); });
    G.rooms.forEach(r => { r.at = P(r.at); });
    G.grid.forEach(x => { x.at = r2(x.at * f); });
    im.m_per_px = from.geometry.image.m_per_px;
    G.scale = { source: 'borrowed', note: `No dimension was found on this plan, so it uses the scale of ${from.name}.`, value_m: null };
    l.scale_source = 'borrowed';
    l.confidence = 'medium';
    l.issues = l.issues.filter(t => !/placeholder/i.test(t)).concat([G.scale.note]);
  });
  return levels;
}

/* walls traced twice: a wall lying along another (same line, overlapping lengths) is folded into it. Returns how many went */
function mergeWalls(G) {
  const W = G.walls, tolOf = (a, b) => Math.max(0.12, (a.thickness + b.thickness) / 2);
  let gone = 0;
  for (let again = true; again; ) {
    again = false;
    outer: for (let i = 0; i < W.length; i++) {
      for (let j = i + 1; j < W.length; j++) {
        const a = W[i], b = W[j], dx = a.b[0] - a.a[0], dy = a.b[1] - a.a[1], L = Math.hypot(dx, dy);
        if (L < 0.05) continue;
        const ux = dx / L, uy = dy / L, tol = tolOf(a, b);
        const off = p => Math.abs(-(p[0] - a.a[0]) * uy + (p[1] - a.a[1]) * ux), al = p => (p[0] - a.a[0]) * ux + (p[1] - a.a[1]) * uy;
        if (off(b.a) > tol || off(b.b) > tol) continue;
        const t0 = Math.min(al(b.a), al(b.b)), t1 = Math.max(al(b.a), al(b.b));
        /* they must share some length: walls that only touch end to end are two walls of one line, and stay */
        if (Math.min(L, t1) - Math.max(0, t0) < 0.2) continue;
        const lo = Math.min(0, t0), hi = Math.max(L, t1);
        W[i] = Object.assign({}, a, { a: [r2(a.a[0] + ux * lo), r2(a.a[1] + uy * lo)], b: [r2(a.a[0] + ux * hi), r2(a.a[1] + uy * hi)], exterior: a.exterior || b.exterior, thickness: Math.max(a.thickness, b.thickness) });
        W.splice(j, 1);
        gone++;
        again = true;
        break outer;
      }
    }
  }
  return gone;
}

/* where the job is. A finished job's result is kept in KV for a day, so asking again gives the same answer and a failed
   import is given back to the daily count only once */
async function agentImportStatus(env, id, request) {
  let kept = null;
  try { kept = await env.LIMITS.get('job:' + id, 'json'); } catch (e) {}
  if (kept) return kept;
  const s = await agentApi(env, `/v1/sessions/${id}`);
  const meta = s.metadata || {};
  if (meta.app !== 'storeybook') throw importError('No such import job.', 404, 'not_found_error');
  const secs = s.stats && s.stats.active_seconds ? Math.round(s.stats.active_seconds) : null;
  if (s.status === 'running' || s.status === 'rescheduling') return { status: 'running', seconds: secs };
  const evs = (await agentApi(env, `/v1/sessions/${id}/events?limit=1000`)).data || [];
  const last = t => { for (let i = evs.length - 1; i >= 0; i--) if (evs[i].type === t) return evs[i]; return null; };
  const idle = last('session.status_idle'), err = last('session.error'), msg = last('agent.message');
  const why = idle && idle.stop_reason && idle.stop_reason.type;
  if (s.status === 'idle' && !msg && !why) return { status: 'running', seconds: secs };
  let out;
  try {
    if (why === 'requires_action') throw importError('The drawing reader stopped to ask for permission. Try again.', 502, 'agent_error');
    /* the answers it sent, newest first: the checked one, else the draft it sent before checking */
    const sent = [];
    for (let i = evs.length - 1; i >= 0; i--) {
      if (evs[i].type !== 'agent.message') continue;
      const text = (evs[i].content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      if (!/"walls"/.test(text)) continue;
      try { sent.push(parseJsonText(text, 'reading the drawing')); } catch (e) {}
    }
    const capped = why === 'budget_reached';
    const raw = sent[0];
    /* it ended its turn on the draft: told once to carry on with the checking pass, which is never skipped (owner's decision, 9 Dec 2026) */
    if (raw && raw.stage === 'draft' && why === 'end_turn' && evs.filter(e => e.type === 'user.message').length < 2) {
      await agentApi(env, `/v1/sessions/${id}/events`, { events: [{ type: 'user.message', content: [{ type: 'text', text: 'That was the draft. Now carry on with steps 6 to 9: check every plan against its drawing, fix the trace, and send the final answer with "stage":"checked".' }] }] });
      return { status: 'running', seconds: secs, stage: 'checking' };
    }
    if (!raw) {
      if (capped) throw importError('The drawing reader reached the cost cap for one import before it had a draft. Send fewer sheets, or crop the drawing to the floor plans, and try again.', 422, 'budget_reached');
      if (!msg) throw importError('The drawing reader stopped without an answer' + (err && err.error && err.error.message ? ': ' + err.error.message : '.') + ' Try again.', 502, 'agent_error');
      const text = (msg.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      parseJsonText(text, 'reading the drawing');
      throw importError('The drawing reader answered without a plan. Try again.', 502, 'agent_error');
    }
    const sizes = String(meta.sizes || '').split(',').map(t => t.split('x').map(Number)).filter(t => t[0] > 0 && t[1] > 0).map(t => ({ w: t[0], h: t[1] }));
    if (!sizes.length) sizes.push({ w: Number(meta.w) || 1000, h: Number(meta.h) || 1000 });
    const levels = plansToLevels(raw, sizes);
    if (!levels.length) throw importError('No walls were found on the drawing. Try a clearer picture of a floor plan.', 422, 'no_walls');
    /* checked: the agent finished its checking pass. A draft (the cap was reached, or it stopped early) says so on every level */
    const checked = raw.stage !== 'draft' && !capped;
    const general = (Array.isArray(raw.issues) ? raw.issues : []).map(x => String(x).slice(0, 300)).slice(0, 10);
    if (!checked) general.unshift(capped ? 'The cost cap for one import was reached before the trace was fully checked against the drawing. Check it closely.' : 'The reader stopped before the trace was fully checked against the drawing. Check it closely.');
    const first = levels[0];
    out = { status: 'done', checked, levels, notes: general, geometry: first.geometry, scale_source: first.scale_source, confidence: first.confidence, issues: general.concat(first.issues).slice(0, 20) };
  } catch (e) {
    await counter(env, request, 'give', 'import');
    out = { status: 'failed', message: e.message || 'The drawing could not be read.' };
  }
  try { await env.LIMITS.put('job:' + id, JSON.stringify(out), { expirationTtl: 86400 }); } catch (e) {}
  return out;
}

/* a design job: the requirements files mounted, StoreyBook's command language and the current plan in the first message, a $5 cap */
const DESIGN_BUDGET_CENTS = '500';
async function startAgentDesign(env, files, text, rules, where) {
  const ids = await agentIds(env, where);
  const used = new Set();
  const res = files.map(f => {
    let n = String(f.name || 'requirements').replace(/[^\w .()-]+/g, '_').slice(0, 100) || 'requirements';
    while (used.has(n)) n = '1_' + n;
    used.add(n);
    return { type: 'file', file_id: f.file, mount_path: '/requirements/' + n };
  });
  const msg = `JOB 2: design from requirements.
The requirements are these files: ${res.map(r => '/mnt/session/uploads' + r.mount_path).join(', ')}.
The user says: ${text || '(nothing more: design the building these requirements describe)'}

StoreyBook's command language and the current plan:
${rules}`;
  const s = await agentApi(env, '/v1/sessions', {
    agent: ids.agent,
    environment_id: ids.env,
    title: 'StoreyBook design from requirements',
    resources: res,
    budget: { type: 'limit', max_list_cost: { amount: DESIGN_BUDGET_CENTS, currency: 'USD' } },
    metadata: { app: 'storeybook', kind: 'design' },
    initial_events: [{ type: 'user.message', content: [{ type: 'text', text: msg }] }],
  });
  if (!s.id) throw importError('The design agent did not start. Try again.', 502, 'agent_error');
  return { job: s.id, status: 'running' };
}

/* a design from the chat: the user's words, the brief agreed in the interview, the approved rules and the planner's commands, in one message. The planner does the
   drawing, so there is far less to work out than from files: a lower cap (a starting value) */
const CHAT_DESIGN_BUDGET_CENTS = '150';
async function startAgentChatDesign(env, brief, text, rules, where) {
  const ids = await agentIds(env, where);
  const msg = `JOB 3: design from a conversation.\nThe user's own words: ${text || '(none)'}\n\nThe brief agreed with the user:\n${brief}\n\n${rules}`;
  const s = await agentApi(env, '/v1/sessions', {
    agent: ids.agent,
    environment_id: ids.env,
    title: 'StoreyBook design from the chat',
    budget: { type: 'limit', max_list_cost: { amount: CHAT_DESIGN_BUDGET_CENTS, currency: 'USD' } },
    metadata: { app: 'storeybook', kind: 'design', from: 'chat' },
    initial_events: [{ type: 'user.message', content: [{ type: 'text', text: msg }] }],
  });
  if (!s.id) throw importError('The design agent did not start. Try again.', 502, 'agent_error');
  return { job: s.id, status: 'running' };
}

/* where a design job is: running, or the answer to the latest message sent to it */
async function agentDesignStatus(env, id) {
  const s = await agentApi(env, `/v1/sessions/${id}`);
  if ((s.metadata || {}).kind !== 'design') throw importError('No such design job.', 404, 'not_found_error');
  const secs = s.stats && s.stats.active_seconds ? Math.round(s.stats.active_seconds) : null;
  if (s.status === 'running' || s.status === 'rescheduling') return { status: 'running', seconds: secs };
  const evs = (await agentApi(env, `/v1/sessions/${id}/events?limit=1000`)).data || [];
  const lastAt = t => { for (let i = evs.length - 1; i >= 0; i--) if (evs[i].type === t) return i; return -1; };
  const iu = lastAt('user.message'), im = lastAt('agent.message'), ii = lastAt('session.status_idle');
  const why = ii >= 0 && evs[ii].stop_reason && evs[ii].stop_reason.type;
  if (why === 'budget_reached') return { status: 'failed', message: 'The design agent reached the cost cap for one design before finishing. Try a smaller brief, or split it by floor.' };
  if (im < iu || ii < iu) return s.status === 'terminated' ? { status: 'failed', message: 'The design agent stopped without an answer. Try again.' } : { status: 'running', seconds: secs };
  const text = (evs[im].content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  let ans;
  try { ans = parseJsonText(text, 'designing'); } catch (e) { return { status: 'answer', answer: { kind: 'note', reply: text.slice(0, 4000) } }; }
  /* what the session has cost so far at list price, as the platform reports it: only for a design from the chat, which previews alone can start */
  const cost = (s.metadata || {}).from === 'chat' && s.usage && s.usage.list_cost ? { cost: s.usage.list_cost } : {};
  return { status: 'answer', answer: ans, seconds: secs, ...cost };
}

/* the agent answers in the picture's pixels; the shared conversion takes 0-1000 */
function pixelsToThousandths(raw, job) {
  const P = p => (Array.isArray(p) && p.length >= 2 ? [(+p[0] / job.w) * 1000, (+p[1] / job.h) * 1000] : p);
  const r = Object.assign({}, raw);
  ['dimension', 'scale_bar'].forEach(k => { if (r[k]) r[k] = Object.assign({}, r[k], { a: P(r[k].a), b: P(r[k].b) }); });
  r.walls = (raw.walls || []).map(w => Object.assign({}, w, { a: P(w && w.a), b: P(w && w.b) }));
  r.columns = (raw.columns || []).map(c => Object.assign({}, c, { at: P(c && c.at) }));
  r.openings = (raw.openings || []).map(o => Object.assign({}, o, { at: P(o && o.at) }));
  r.rooms = (raw.rooms || []).map(o => Object.assign({}, o, { at: P(o && o.at) }));
  r.grid = (raw.grid || []).map(g => Object.assign({}, g, { at: g && isFinite(+g.at) ? (+g.at / (g.axis === 'x' ? job.w : job.h)) * 1000 : g && g.at }));
  return r;
}

/* ---- picture coordinates (0-1000) to metres, with the scale worked out from the drawing's own dimension ---- */
const P2 = v => Array.isArray(v) && v.length >= 2 && isFinite(+v[0]) && isFinite(+v[1]) ? [Math.max(0, Math.min(1000, +v[0])), Math.max(0, Math.min(1000, +v[1]))] : null;
const r2 = v => Math.round(v * 100) / 100;

function toGeometry(raw, job) {
  const { w, h } = job;
  const px = p => [(p[0] / 1000) * w, (p[1] / 1000) * h];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const walls = (Array.isArray(raw.walls) ? raw.walls : [])
    .map(s => ({ a: P2(s && s.a), b: P2(s && s.b), exterior: !!(s && s.exterior), t: s && +s.thickness_m > 0 && +s.thickness_m < 2 ? +s.thickness_m : null }))
    .filter(s => s.a && s.b && dist(px(s.a), px(s.b)) > 2)
    .slice(0, 400);

  /* the scale: a written dimension, else a scale bar, else a written overall width, else a standard door; the last is a guess and says so */
  let mpp = null, source = 'assumed', note = String(raw.scale_note || '').slice(0, 200), value = null;
  const span = (o, m) => {
    const a = P2(o && o.a), b = P2(o && o.b), d = a && b ? dist(px(a), px(b)) : 0;
    return d > 10 && +m > 0 && +m < 2000 ? +m / d : null;
  };
  const wx = walls.length ? [Math.min(...walls.flatMap(s => [s.a[0], s.b[0]])), Math.max(...walls.flatMap(s => [s.a[0], s.b[0]]))] : null;
  if ((mpp = span(raw.dimension, raw.dimension && raw.dimension.metres))) {
    source = 'dimension';
    value = +raw.dimension.metres;
    note = note || `The dimension "${raw.dimension.text || value + ' m'}".`;
  } else if ((mpp = span(raw.scale_bar, raw.scale_bar && raw.scale_bar.metres))) {
    source = 'scale_bar';
    value = +raw.scale_bar.metres;
  } else if (raw.overall && +raw.overall.width_m > 0 && wx && wx[1] - wx[0] > 10) {
    mpp = +raw.overall.width_m / (((wx[1] - wx[0]) / 1000) * w);
    source = 'overall';
    value = +raw.overall.width_m;
    note = note || `The overall width written on the drawing, ${value} m.`;
  } else {
    const doors = (Array.isArray(raw.openings) ? raw.openings : []).filter(o => o && o.type === 'door' && +o.width_m > 0);
    mpp = wx && wx[1] - wx[0] > 10 ? 30 / (((wx[1] - wx[0]) / 1000) * w) : 0.02;
    note = doors.length
      ? 'No dimension or scale bar was found. The size is a placeholder: use Fix scale with a distance you know.'
      : 'No dimension or scale bar was found, so the building is drawn 30 m wide as a placeholder. Use Fix scale with a distance you know.';
  }

  /* metres from the top-left wall end, so the building starts at 0,0 */
  const all = walls.flatMap(s => [px(s.a), px(s.b)]);
  const ox = all.length ? Math.min(...all.map(p => p[0])) : 0, oy = all.length ? Math.min(...all.map(p => p[1])) : 0;
  const M = p => { const q = px(p); return [r2((q[0] - ox) * mpp), r2((q[1] - oy) * mpp)]; };
  const geometry = {
    version: 1,
    units: 'm',
    walls: walls.map(s => ({ a: M(s.a), b: M(s.b), thickness: s.t || (s.exterior ? 0.25 : 0.15), exterior: s.exterior })),
    columns: (Array.isArray(raw.columns) ? raw.columns : [])
      .map(c => ({ p: P2(c && c.at), round: !!(c && c.round) }))
      .filter(c => c.p)
      .slice(0, 400)
      .map(c => ({ at: M(c.p), size: 0.6, round: c.round })),
    openings: (Array.isArray(raw.openings) ? raw.openings : [])
      .filter(o => o && (o.type === 'door' || o.type === 'window') && P2(o.at))
      .slice(0, 400)
      .map(o => ({ type: o.type, at: M(P2(o.at)), width: +o.width_m > 0.3 && +o.width_m < 10 ? +o.width_m : o.type === 'door' ? 0.9 : 1.5 })),
    grid: (Array.isArray(raw.grid) ? raw.grid : [])
      .filter(g => g && (g.axis === 'x' || g.axis === 'y') && isFinite(+g.at))
      .slice(0, 60)
      .map(g => ({ label: String(g.label || '').slice(0, 6), axis: g.axis, at: r2((((g.axis === 'x' ? (+g.at / 1000) * w - ox : (+g.at / 1000) * h - oy)) * mpp)) })),
    rooms: (Array.isArray(raw.rooms) ? raw.rooms : []).filter(r => r && P2(r.at)).slice(0, 200).map(r => ({ name: String(r.name || 'Room').slice(0, 60), at: M(P2(r.at)) })),
    scale: { source, note, value_m: value },
    image: { w, h, m_per_px: mpp, origin_px: [Math.round(ox * 10) / 10, Math.round(oy * 10) / 10] },
  };
  const conf = ['high', 'medium', 'low'].includes(raw.confidence) ? raw.confidence : 'medium';
  return { geometry, confidence: source === 'assumed' ? 'low' : conf, overall: raw.overall };
}

/* plain geometry checks that need no model: wall ends that meet nothing, and the overall size against the written one */
function checkGeometry(g, raw) {
  const out = [], W = g.geometry.walls;
  const segDist = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  };
  const loose = [];
  W.forEach((s, i) => [s.a, s.b].forEach(p => {
    const tol = Math.max(0.3, s.thickness);
    if (!W.some((o, j) => j !== i && segDist(p, o.a, o.b) <= tol)) loose.push(p);
  }));
  if (loose.length)
    out.push(`${loose.length} wall end${loose.length > 1 ? 's do' : ' does'} not meet another wall, for example at ${loose[0][0]} m, ${loose[0][1]} m from the top-left corner.`);
  if (g.geometry.scale.source === 'assumed') out.push(g.geometry.scale.note);
  const xs = W.flatMap(s => [s.a[0], s.b[0]]), ys = W.flatMap(s => [s.a[1], s.b[1]]);
  const bw = Math.max(...xs) - Math.min(...xs), bd = Math.max(...ys) - Math.min(...ys), ov = raw.overall || {};
  const off = (got, want) => want > 0 && Math.abs(got - want) / want > 0.03;
  if (g.geometry.scale.source !== 'overall' && off(bw, +ov.width_m)) out.push(`The traced width is ${r2(bw)} m but the drawing says ${+ov.width_m} m.`);
  if (off(bd, +ov.depth_m)) out.push(`The traced depth is ${r2(bd)} m but the drawing says ${+ov.depth_m} m.`);
  return out;
}
