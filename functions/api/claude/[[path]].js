/* StoreyBook shared Claude relay: a Cloudflare Pages Function served at /api/claude/...
   It lets everyone use the team's Anthropic API key without ever seeing it.

   Set up once in the Cloudflare dashboard (Workers & Pages > storeybook > Settings > Variables and Secrets),
   for Production, both as type Secret, then redeploy:
     ANTHROPIC_API_KEY   the team's key from console.anthropic.com
     SB_PASSCODE         the passcode people type in StoreyBook's AI settings

   What it allows: Claude Sonnet 5.5 only, at most 64,000 tokens per answer, and only the request fields
   StoreyBook sends. Everything else is dropped before the request goes on to Anthropic.
   GET  /api/claude/v1/models    checks the passcode and lists the one model
   POST /api/claude/v1/messages  checks the passcode and relays the request, streaming the answer back */

const MODEL = 'claude-sonnet-5-5';
const MAX_TOKENS = 64000;
const MAX_BODY = 24 * 1024 * 1024; // a plan with a few drawings attached fits well inside this
const ANTHROPIC = 'https://api.anthropic.com/v1/messages';

/* any page may call it (the website, and the single HTML file opened from disk, whose origin is "null"):
   the passcode is what keeps strangers out */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, x-sb-passcode',
  'Access-Control-Max-Age': '86400',
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

/* errors in Anthropic's own shape, so the app shows them the same way */
const fail = (status, type, message) => json({ type: 'error', error: { type, message } }, status);

/* compare the passcode without leaking how much of it matched */
async function samePasscode(given, wanted) {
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

export async function onRequest({ request, env, params }) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  if (!env.ANTHROPIC_API_KEY || !env.SB_PASSCODE)
    return fail(503, 'not_configured', 'The shared Claude key is not set up on the StoreyBook site yet.');

  const given = request.headers.get('x-sb-passcode') || '';
  if (!given || !(await samePasscode(given, env.SB_PASSCODE)))
    return fail(401, 'authentication_error', 'Wrong passcode.');

  const path = [].concat(params.path || []).join('/');

  if (path === 'v1/models' && request.method === 'GET')
    return json({
      data: [{ type: 'model', id: MODEL, display_name: 'Claude Sonnet 5.5', max_tokens: MAX_TOKENS }],
      has_more: false,
    });

  if (path === 'v1/messages' && request.method === 'POST') {
    const size = Number(request.headers.get('content-length') || 0);
    if (size > MAX_BODY) return fail(413, 'request_too_large', 'The request is too large. Attach fewer or smaller files.');
    let body;
    try {
      const text = await request.text();
      if (text.length > MAX_BODY) return fail(413, 'request_too_large', 'The request is too large. Attach fewer or smaller files.');
      body = JSON.parse(text);
    } catch (e) {
      return fail(400, 'invalid_request_error', 'The request was not valid JSON.');
    }
    if (!body || !Array.isArray(body.messages) || !body.messages.length)
      return fail(400, 'invalid_request_error', 'The request has no messages.');

    /* only what StoreyBook sends; the model and the answer size are fixed here, whatever the page asked for */
    const out = {
      model: MODEL,
      max_tokens: Math.min(MAX_TOKENS, Math.max(1, Number(body.max_tokens) || MAX_TOKENS)),
      messages: body.messages,
      stream: body.stream === true,
    };
    if (typeof body.system === 'string' || Array.isArray(body.system)) out.system = body.system;
    if (Array.isArray(body.tools)) out.tools = body.tools;
    if (body.tool_choice && typeof body.tool_choice === 'object') out.tool_choice = body.tool_choice;

    const r = await fetch(ANTHROPIC, {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify(out),
    });
    /* the team key itself refused: not the user's fault, and not "wrong passcode" either */
    if (r.status === 401 || r.status === 403)
      return fail(502, 'shared_key_rejected', 'Anthropic rejected the shared key. It may have expired or run out of credit.');
    /* the answer streams straight through; Anthropic's other errors (rate limits, overload) pass through as they are */
    return new Response(r.body, {
      status: r.status,
      headers: {
        ...CORS,
        'content-type': r.headers.get('content-type') || 'application/json',
        'cache-control': 'no-store',
      },
    });
  }

  return fail(404, 'not_found_error', 'Not found.');
}
