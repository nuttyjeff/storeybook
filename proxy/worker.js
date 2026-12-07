/* StoreyBook AI proxy: a Cloudflare Worker that lets people use the AI assistant on the owner's Claude API credits
   without ever seeing the key. Setup: proxy/README.md.

   Secrets (wrangler secret put ...):  ANTHROPIC_API_KEY  the owner's key     APP_PASS  the passcode people type
   Durable Object binding LIMITS (class DailyCounter): per-IP daily counters, exact under concurrent requests.

   POST /check        the passcode is right: lists the models and what is left today. Not counted.
   POST /v1/messages  a quick request (chat, edits, the self-check rounds): relayed to Anthropic, streamed back.
                      Counted against QUICK_PER_DAY.
   POST /import       a drawing to build from: read into walls, columns, openings and grid lines in metres, with the
                      scale taken from a dimension written on the drawing, then checked. Counted against IMPORTS_PER_DAY.
   Anything else      404. Only POST (and its CORS preflight) from ALLOWED_ORIGINS. */

/* the StoreyBook website addresses allowed to call this proxy. Copies of the HTML file opened from disk
   (Origin "null") are not allowed: they use Ollama, Copy and paste, or a person's own key */
const ALLOWED_ORIGINS = ['https://storeybook.pages.dev'];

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

/* the counter for this person's IP address: one Durable Object per IP, one day at a time (UTC) */
async function counter(env, request, op, kind) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const stub = env.LIMITS.get(env.LIMITS.idFromName(ip));
  const r = await stub.fetch('https://limits/' + op, {
    method: 'POST',
    body: JSON.stringify({ kind, max: kind === 'import' ? IMPORTS_PER_DAY : QUICK_PER_DAY }),
  });
  return r.json();
}

const limitText = kind =>
  kind === 'import'
    ? `You have used today's ${IMPORTS_PER_DAY} drawing imports. They reset at 8am Singapore time (midnight UTC).`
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

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = ALLOWED_ORIGINS.includes(origin);
    const path = new URL(request.url).pathname.replace(/\/+$/, '');

    if (request.method === 'OPTIONS')
      return allowed ? new Response(null, { status: 204, headers: cors(origin) }) : new Response(null, { status: 403 });
    if (!allowed) return fail('', 403, 'forbidden', 'This copy of StoreyBook cannot use the shared AI. Open StoreyBook from its website.');
    if (request.method !== 'POST') return fail(origin, 405, 'method_not_allowed', 'Only POST is accepted.');

    if (!env.ANTHROPIC_API_KEY || !env.APP_PASS || !env.LIMITS)
      return fail(origin, 503, 'not_configured', 'The shared AI is not set up yet.');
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
      const { body, err } = await readJson(request, origin);
      if (err) return err;
      const job = importJob(body);
      if (job.error) return fail(origin, 400, 'invalid_request_error', job.error);
      const c = await counter(env, request, 'take', 'import');
      if (!c.ok) return fail(origin, 429, 'daily_limit', limitText('import'), { 'x-limit-remaining': '0' });
      try {
        const out = await importDrawing(env, job);
        return new Response(JSON.stringify(out), {
          headers: { ...cors(origin), 'content-type': 'application/json', 'cache-control': 'no-store', 'x-limit-remaining': String(c.left) },
        });
      } catch (e) {
        /* an import that did not produce a result is not counted */
        await counter(env, request, 'give', 'import');
        const status = e.status || 502;
        return fail(origin, status, e.type || 'import_failed', e.message || 'The drawing could not be read.');
      }
    }

    return fail(origin, 404, 'not_found_error', 'Not found.');
  },
};

/* ---- POST /import: a drawing in, structure geometry out -------------------------------------------------------------------
   Request:  { image: base64 JPEG or PNG, media_type, w, h (the picture's size in pixels), floors, notes }
   Response: { geometry, scale_source, confidence, issues }   geometry follows docs/geometry-schema.md

   Three steps:
   1. extract: the drawing is read into walls, columns, openings, grid lines and ONE labelled dimension, all in picture
      coordinates. Which extractor runs is set by config (IMPORT_EXTRACTORS), so it can move to a Claude Managed Agent
      session later without any change to StoreyBook itself.
   2. the scale is worked out here, in code, from that labelled dimension (never guessed by a model), and the picture
      coordinates become metres. Plain geometry checks follow: wall ends that meet nothing, overall size against the
      written one.
   3. validate: a second model call compares the traced result with the drawing and lists problems. */

const IMPORT_MODEL = 'claude-sonnet-5-5';

function importJob(b) {
  if (!b || typeof b.image !== 'string' || b.image.length < 100) return { error: 'No drawing was sent.' };
  const w = Number(b.w), h = Number(b.h);
  if (!(w > 0 && h > 0)) return { error: 'The size of the drawing was not sent.' };
  const media = /^image\/(png|jpeg|webp|gif)$/.test(b.media_type || '') ? b.media_type : 'image/jpeg';
  return {
    image: b.image,
    media,
    w,
    h,
    floors: Math.max(1, Math.min(60, Number(b.floors) | 0 || 1)),
    notes: String(b.notes || '').slice(0, 2000),
  };
}

const importError = (message, status, type) => Object.assign(new Error(message), { status: status || 502, type });

/* which extractor runs: a Managed Agent once IMPORT_AGENT_ID and IMPORT_ENVIRONMENT_ID are set, else the Messages API */
const IMPORT_EXTRACTORS = {
  messages: extractWithMessages,
  managed_agent: extractWithManagedAgent,
};
const importMode = env => (env.IMPORT_AGENT_ID && env.IMPORT_ENVIRONMENT_ID ? 'managed_agent' : 'messages');

async function importDrawing(env, job) {
  const raw = await IMPORT_EXTRACTORS[importMode(env)](env, job);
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
    { type: 'image', source: { type: 'base64', media_type: job.media, data: job.image } },
    { type: 'text', text: 'Read this floor plan.' + (job.notes ? `\nThe user says: ${job.notes}` : '') },
  ];
  return askJson(env, EXTRACT_SYSTEM, content, 'reading the drawing');
}

/* the later extractor: a Claude Managed Agent session (agent IMPORT_AGENT_ID, environment IMPORT_ENVIRONMENT_ID) given the same
   picture and EXTRACT_SYSTEM's instructions. It must resolve to the same object extractWithMessages returns; nothing after
   it changes. Not wired up yet */
async function extractWithManagedAgent(env, job) {
  throw importError('Drawing import through a Managed Agent is not set up yet. Remove IMPORT_AGENT_ID to use the standard reader.', 501, 'not_implemented');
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
    { type: 'image', source: { type: 'base64', media_type: job.media, data: job.image } },
    { type: 'text', text: 'The traced plan, in metres:\n' + JSON.stringify(plan) },
  ];
  const j = await askJson(env, VALIDATE_SYSTEM, content, 'checking the trace');
  return (Array.isArray(j.issues) ? j.issues : []).map(s => String(s).slice(0, 300)).filter(Boolean).slice(0, 10);
}

/* one non-streaming call that must answer with a JSON object */
async function askJson(env, system, content, what) {
  const r = await anthropic(env, {
    model: IMPORT_MODEL,
    max_tokens: MAX_TOKENS,
    thinking: THINKING_OFF[IMPORT_MODEL],
    system,
    messages: [{ role: 'user', content }],
  });
  if (r.status === 401 || r.status === 403) throw importError('Anthropic rejected the shared key. It may have expired or run out of credit.', 502, 'shared_key_rejected');
  const j = await r.json().catch(() => null);
  if (!r.ok) throw importError(`Claude could not finish ${what}${j && j.error && j.error.message ? ': ' + j.error.message : ''}.`, r.status === 429 || r.status === 529 ? 503 : 502);
  if (j.stop_reason === 'max_tokens') throw importError(`The drawing has too much on it to read in one go (${what}). Crop it to one floor and try again.`, 422, 'too_large');
  const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const a = text.indexOf('{'), z = text.lastIndexOf('}');
  try {
    return JSON.parse(text.slice(a, z + 1));
  } catch (e) {
    throw importError(`Claude's answer could not be read (${what}). Try again.`, 502, 'bad_answer');
  }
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

/* the daily counts for one IP address. A Durable Object handles one request at a time, so two requests at the same moment
   cannot both take the last one */
export class DailyCounter {
  constructor(state) {
    this.state = state;
  }
  async fetch(request) {
    const op = new URL(request.url).pathname.slice(1);
    const { kind, max } = await request.json().catch(() => ({}));
    const day = new Date().toISOString().slice(0, 10);
    let c = (await this.state.storage.get('c')) || null;
    if (!c || c.day !== day) c = { day, quick: 0, import: 0 };
    const left = () => ({ quick: Math.max(0, QUICK_PER_DAY - c.quick), import: Math.max(0, IMPORTS_PER_DAY - c.import) });
    if (op === 'peek') return Response.json(left());
    if (kind !== 'quick' && kind !== 'import') return Response.json({ ok: false, error: 'kind' }, { status: 400 });
    if (op === 'take') {
      if (c[kind] >= max) return Response.json({ ok: false, left: 0 });
      c[kind]++;
      await this.state.storage.put('c', c);
      return Response.json({ ok: true, left: max - c[kind] });
    }
    if (op === 'give') {
      c[kind] = Math.max(0, c[kind] - 1);
      await this.state.storage.put('c', c);
      return Response.json({ ok: true, left: max - c[kind] });
    }
    return Response.json({ ok: false, error: 'op' }, { status: 400 });
  }
}
