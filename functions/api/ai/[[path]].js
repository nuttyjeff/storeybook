/* StoreyBook AI proxy: a Cloudflare Pages Function, served by the StoreyBook site itself at /api/ai/..., that lets people use the
   AI assistant on the owner's Claude API credits without ever seeing the key. Setup: proxy/README.md.

   In the Pages project's settings:  secrets ANTHROPIC_API_KEY (the owner's key) and APP_PASS (the passcode people type),
   and a KV namespace bound as LIMITS for the per-IP daily counts.

   POST /api/ai/check        the passcode is right: lists the models and what is left today. Not counted.
   POST /api/ai/v1/messages  a quick request (chat, edits, the self-check rounds): relayed to Anthropic, streamed back.
                      Counted against QUICK_PER_DAY.
   POST /api/ai/import  a drawing to build from (the picture itself as the body; w, h, floors and notes in the address).
                      Starts a drawing-reader agent session on Opus 5.5 and answers {job} at once; counted against IMPORTS_PER_DAY.
   POST /api/ai/import/status  {job}: running, or the result {geometry, scale_source, confidence, issues}.
   POST /api/ai/import/stop    {job}: stops the agent (any agent job).
   POST /api/ai/upload  one requirements file as the body (?name=): stored for the agent, answers {file}. Not counted.
   POST /api/ai/design  {files:[{file,name}], text, rules}: the agent reads the requirements and designs the building; answers {job}.
                        Counted against IMPORTS_PER_DAY (agent jobs).
   POST /api/ai/design/status  {job}: running, or the agent's answer: questions for the user, or the design.
   POST /api/ai/design/reply   {job, text}: the user's answers (or StoreyBook's check results) go back to the agent.
   Anything else      404. Only POST (and its CORS preflight) from ALLOWED_ORIGINS. */

/* the StoreyBook website addresses allowed to call this proxy. Copies of the HTML file opened from disk
   (Origin "null") are not allowed: they use Ollama, Copy and paste, or a person's own key */
const ALLOWED_ORIGINS = ['https://storeybook.pages.dev'];
/* and the site's preview addresses (main.storeybook.pages.dev, and one per deployment), so a change can be tried before release */
const ALLOW_PREVIEWS = /^https:\/\/[a-z0-9-]+\.storeybook\.pages\.dev$/;

const MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-5'];
const FALLBACK_MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 16000;
const QUICK_PER_DAY = 50;
const IMPORTS_PER_DAY = 5;
const MAX_BODY = 24 * 1024 * 1024;
const ANTHROPIC = 'https://api.anthropic.com/v1/messages';

/* thinking is off: it counts against max_tokens and doubles the cost of a simple edit. Each model has its own way to say so */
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
   KV is not locked between requests, so two requests at the same moment can both take the last one: the limit can be passed by one or two */
async function counter(env, request, op, kind) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = new Date().toISOString().slice(0, 10) + ':' + ip;
  const c = Object.assign({ quick: 0, import: 0 }, (await env.LIMITS.get(key, 'json')) || {});
  const left = () => ({ quick: Math.max(0, QUICK_PER_DAY - c.quick), import: Math.max(0, IMPORTS_PER_DAY - c.import) });
  if (op === 'peek') return left();
  const max = kind === 'import' ? IMPORTS_PER_DAY : QUICK_PER_DAY;
  if (op === 'take' && c[kind] >= max) return { ok: false, left: 0 };
  c[kind] = op === 'take' ? c[kind] + 1 : Math.max(0, c[kind] - 1);
  /* a write KV refuses (the free plan's daily write cap) lets the request through uncounted rather than stopping the AI for everyone */
  try {
    await env.LIMITS.put(key, JSON.stringify(c), { expirationTtl: 172800 });
  } catch (e) {}
  return { ok: true, left: max - c[kind] };
}

const limitText = kind =>
  kind === 'import'
    ? `You have used today's ${IMPORTS_PER_DAY} agent jobs (drawing imports and designs from requirements). They reset at 8am Singapore time (midnight UTC).`
    : `You have used today's ${QUICK_PER_DAY} AI requests. They reset at 8am Singapore time (midnight UTC).`;

/* only what StoreyBook sends: the model must be one of MODELS, the answer at most MAX_TOKENS, thinking off */
function cleanBody(b) {
  const model = MODELS.includes(b.model) ? b.model : FALLBACK_MODEL;
  const out = {
    model,
    max_tokens: Math.min(MAX_TOKENS, Math.max(1, Number(b.max_tokens) || MAX_TOKENS)),
    messages: b.messages,
    stream: b.stream === true,
    thinking: THINKING_OFF[model],
  };
  if (typeof b.system === 'string' || Array.isArray(b.system)) out.system = b.system;
  if (Array.isArray(b.tools)) out.tools = b.tools;
  if (b.tool_choice && typeof b.tool_choice === 'object' && ['auto', 'none'].includes(b.tool_choice.type)) out.tool_choice = b.tool_choice;
  return out;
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

export async function onRequest({ request, env }) {
  const origin = request.headers.get('Origin') || '';
  const allowed = ALLOWED_ORIGINS.includes(origin) || ALLOW_PREVIEWS.test(origin);
  const path = new URL(request.url).pathname.replace(/^\/api\/ai/, '').replace(/\/+$/, '');

  if (request.method === 'OPTIONS')
    return allowed ? new Response(null, { status: 204, headers: cors(origin) }) : new Response(null, { status: 403 });
  if (!allowed) return fail('', 403, 'forbidden', 'This copy of StoreyBook cannot use the shared AI. Open StoreyBook from its website.');
  if (request.method !== 'POST') return fail(origin, 405, 'method_not_allowed', 'Only POST is accepted.');

  /* which settings this deployment cannot see, by name only, so the owner can tell which one to add (and to which environment) */
  const missing = ['ANTHROPIC_API_KEY', 'APP_PASS', 'LIMITS'].filter(k => !env[k]);
  if (missing.length)
    return fail(origin, 503, 'not_configured', `The shared AI is not set up yet on this deployment: missing ${missing.join(', ')}. Add ${missing.length > 1 ? 'them' : 'it'} in the Pages project's settings for this environment (Production or Preview), then redeploy.`);
  const given = request.headers.get('X-App-Pass') || '';
  if (!given || !(await samePass(given, env.APP_PASS)))
    return fail(origin, 401, 'authentication_error', 'Wrong passcode.');

  if (path === '/check') {
    const left = await counter(env, request, 'peek');
    return ok(origin, { ok: true, models: MODELS, left });
  }

  if (path === '/v1/messages') {
    const { body, err } = await readJson(request, origin);
    if (err) return err;
    if (!body || !Array.isArray(body.messages) || !body.messages.length)
      return fail(origin, 400, 'invalid_request_error', 'The request has no messages.');
    const c = await counter(env, request, 'take', 'quick');
    if (!c.ok) return fail(origin, 429, 'daily_limit', limitText('quick'), { 'x-limit-remaining': '0' });
    const r = await anthropic(env, cleanBody(body));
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
    const job = importJob(request);
    if (job.error) return fail(origin, 400, 'invalid_request_error', job.error);
    const size = Number(request.headers.get('content-length') || 0);
    if (size > MAX_BODY) return fail(origin, 413, 'request_too_large', 'The drawing is too large. Try a smaller picture.');
    const c = await counter(env, request, 'take', 'import');
    if (!c.ok) return fail(origin, 429, 'daily_limit', limitText('import'), { 'x-limit-remaining': '0' });
    try {
      const pic = await request.arrayBuffer();
      if (pic.byteLength < 100 || pic.byteLength > MAX_BODY) throw importError('No drawing was sent.', 400, 'invalid_request_error');
      job.file = await uploadFile(env, pic, job.media);
      /* the agent reads the drawing in the background; the direct reader (IMPORT_MODE=messages) answers now */
      const out = importMode(env) === 'agent' ? await startAgentImport(env, job) : await importDrawing(env, job);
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
    if (!files.length) return fail(origin, 400, 'invalid_request_error', 'No requirements were sent.');
    const c = await counter(env, request, 'take', 'import');
    if (!c.ok) return fail(origin, 429, 'daily_limit', limitText('import'), { 'x-limit-remaining': '0' });
    try {
      const out = await startAgentDesign(env, files, String(body.text || '').slice(0, 4000), String(body.rules || '').slice(0, 200000));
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
        await agentApi(env, `/v1/sessions/${id}/events`, { events: [{ type: 'user.message', content: [{ type: 'text', text }] }] });
        return jsonOk(origin, { status: 'running' });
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

  return fail(origin, 404, 'not_found_error', 'Not found.');
}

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
/* one import may cost at most this much, at list price, in US cents (agent sessions only) */
const IMPORT_BUDGET_CENTS = '300';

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
  return { geometry: g.geometry, scale_source: g.geometry.scale.source, confidence: g.confidence, issues: issues.concat(found).slice(0, 20) };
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

JOB 1: READ A DRAWING. Report a floor plan drawing's structure precisely. You do not design or tidy anything in this job.

You have a sandbox with bash and Python. Install what you need first, for example: pip install -q opencv-python-headless numpy pillow
The drawing is the one file under /mnt/session/uploads/. Its size in pixels is given in the request.

How to work:
1. Look at the whole sheet. It may hold several drawings (elevations, sections, details, a title block). Find the floor plan to build; if there are several floor plans, take the one the user names, else the ground floor or the largest. Note its box in pixels.
2. Find the scale. Read one dimension written on the plan, preferably the longest (an overall size or a grid spacing), or a scale bar. Measure the two ends of that dimension line in pixels precisely: crop and zoom in, and locate the extension lines or ticks. Never estimate a scale from typical room or door sizes. If none can be read, give null.
3. Trace the walls as straight centre-line segments, in pixels of the original picture. Use image tools (thresholding, line detection, morphology) for exact positions and check them against zoomed crops; do not guess positions from the overview. Walls that meet share their end point exactly, and the outside walls form a closed loop. Mark outside walls.
4. Find columns (centres), doors and windows (centres, and widths where written), structural grid lines with their bubble labels, and room names.
5. Check your trace: the outside walls close; inside walls reach the walls they meet; room sizes are plausible for their names; the overall size, worked out from your scale, matches any overall dimension written on the drawing. Fix what you can; list what you cannot as issues.

Answer with one JSON object as your final message, and no other text in that message:
{"plan_box":[x0,y0,x1,y1],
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
 "issues":["one short sentence per problem you could not fix"]}
All coordinates are in pixels of the original picture: x from its left edge, y from its top edge. metres: 8400 or 8,400 on a plan in millimetres is 8.4. overall: only sizes written on the drawing. grid: axis "x" for a vertical line (give its x), "y" for a horizontal line (give its y).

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

/* the agent and environment ids: from KV; else found by name in the account; else created. An agent whose config has
   changed since is updated in place (a new version), never created again */
async function agentIds(env) {
  const want = await hashOf([AGENT_CONFIG, AGENT_ENV]);
  let cfg = null;
  try { cfg = await env.LIMITS.get('cfg:import-agent', 'json'); } catch (e) {}
  if (cfg && cfg.agent && cfg.env && cfg.hash === want) return cfg;
  const live = a => a && !a.archived_at;
  let agent = cfg && cfg.agent;
  if (!agent) {
    const list = await agentApi(env, '/v1/agents?limit=100');
    const found = (list.data || []).find(a => live(a) && (a.name === AGENT_NAME || AGENT_OLD_NAMES.includes(a.name)));
    agent = found ? found.id : null;
  }
  if (agent) await agentApi(env, `/v1/agents/${agent}`, AGENT_CONFIG);
  else agent = (await agentApi(env, '/v1/agents', AGENT_CONFIG)).id;
  let envId = cfg && cfg.env;
  if (!envId) {
    const list = await agentApi(env, '/v1/environments?limit=100');
    const found = (list.data || []).find(e => live(e) && e.name === AGENT_ENV.name);
    envId = found ? found.id : (await agentApi(env, '/v1/environments', AGENT_ENV)).id;
  }
  const out = { agent, env: envId, hash: want };
  try { await env.LIMITS.put('cfg:import-agent', JSON.stringify(out)); } catch (e) {}
  return out;
}

async function startAgentImport(env, job) {
  const ids = await agentIds(env);
  const ext = (job.media.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
  const text = `JOB 1: read a drawing.\nRead the floor plan drawing /mnt/session/uploads/drawing.${ext} (${job.w} x ${job.h} pixels). The user wants ${job.floors} floor${job.floors > 1 ? 's' : ''} built from it.` + (job.notes ? `\nThe user says: ${job.notes}` : '');
  const s = await agentApi(env, '/v1/sessions', {
    agent: ids.agent,
    environment_id: ids.env,
    title: 'StoreyBook drawing import',
    resources: [{ type: 'file', file_id: job.file, mount_path: '/drawing.' + ext }],
    budget: { type: 'limit', max_list_cost: { amount: IMPORT_BUDGET_CENTS, currency: 'USD' } },
    metadata: { app: 'storeybook', kind: 'import', w: String(job.w), h: String(job.h), floors: String(job.floors) },
    initial_events: [{ type: 'user.message', content: [{ type: 'text', text }] }],
  });
  if (!s.id) throw importError('The drawing reader did not start. Try again.', 502, 'agent_error');
  return { job: s.id, status: 'running', mode: 'agent' };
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
    if (why === 'budget_reached') throw importError('The drawing reader reached the cost cap for one import before finishing. Crop the drawing to one floor plan and try again.', 422, 'budget_reached');
    if (why === 'requires_action') throw importError('The drawing reader stopped to ask for permission. Try again.', 502, 'agent_error');
    if (!msg) throw importError('The drawing reader stopped without an answer' + (err && err.error && err.error.message ? ': ' + err.error.message : '.') + ' Try again.', 502, 'agent_error');
    const text = (msg.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    const raw = parseJsonText(text, 'reading the drawing');
    const job = { w: Number(meta.w) || 1000, h: Number(meta.h) || 1000 };
    const g = toGeometry(pixelsToThousandths(raw, job), job);
    if (!g.geometry.walls.length) throw importError('No walls were found on the drawing. Try a clearer picture of one floor plan.', 422, 'no_walls');
    const issues = checkGeometry(g, raw).concat((Array.isArray(raw.issues) ? raw.issues : []).map(x => String(x).slice(0, 300)));
    out = { status: 'done', geometry: g.geometry, scale_source: g.geometry.scale.source, confidence: g.confidence, issues: issues.slice(0, 20) };
  } catch (e) {
    await counter(env, request, 'give', 'import');
    out = { status: 'failed', message: e.message || 'The drawing could not be read.' };
  }
  try { await env.LIMITS.put('job:' + id, JSON.stringify(out), { expirationTtl: 86400 }); } catch (e) {}
  return out;
}

/* a design job: the requirements files mounted, StoreyBook's command language and the current plan in the first message, a $5 cap */
const DESIGN_BUDGET_CENTS = '500';
async function startAgentDesign(env, files, text, rules) {
  const ids = await agentIds(env);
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
  return { status: 'answer', answer: ans, seconds: secs };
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
