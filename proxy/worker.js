/* StoreyBook AI proxy: a Cloudflare Worker that lets people use the AI assistant on the owner's Claude API credits
   without ever seeing the key. Setup: proxy/README.md.

   Secrets (wrangler secret put ...):  ANTHROPIC_API_KEY  the owner's key     APP_PASS  the passcode people type
   Durable Object binding LIMITS (class DailyCounter): per-IP daily counters, exact under concurrent requests.

   POST /check        the passcode is right: lists the models and what is left today. Not counted.
   POST /v1/messages  a quick request (chat, edits, the self-check rounds): relayed to Anthropic, streamed back.
                      Counted against QUICK_PER_DAY.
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

    return fail(origin, 404, 'not_found_error', 'Not found.');
  },
};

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
