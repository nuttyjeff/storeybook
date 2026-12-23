/* StoreyBook connector: everything a Pages Function answers for it, on the site's own address.

     POST /api/connector/mcp        the address a person gives to Claude (Model Context Protocol, streamable HTTP)
     GET  /api/connector/live       the StoreyBook tab's WebSocket
     GET  /api/connector/authorize  the sign-in page;  POST /approve  its Link button
     POST /api/connector/token, /register, /revoke
     GET  /.well-known/oauth-protected-resource[/api/connector/mcp]  and  /.well-known/oauth-authorization-server

   Off unless the Pages project has the binding LINK (the Worker in this folder): without it every address above answers 404.
   It needs no key, passcode or setting, never reads any, and never calls an AI. The person's Claude calls it, on the person's own plan */
import { LIMITS, sha, json, readBody, readToken, isLink, isKey, isCode, cleanCode, random } from './common.js';
import { answer } from './mcp.js';
import { linkPage, stopPage } from './page.js';

const BASE = '/api/connector', MCP = BASE + '/mcp';
/* where a sign-in may return to: a fixed list, never what the caller says */
const CALLBACKS = { 'https://claude.ai/api/mcp/auth_callback': 'Claude' };
/* the only sites an app's identity document is fetched from */
const CLIENT_HOSTS = ['claude.ai'];
const REGISTERED = 'storeybook-connector';
const notFound = () => json({ error: 'not_found' }, 404);
/* on this computer only, a stand-in for Claude may be named in the settings, for the checks. Both are ignored on any real address */
const local = u => ['localhost', '127.0.0.1'].includes(u.hostname);
const callbackApp = (env, u, to) => CALLBACKS[to] || (local(u) && env.CONNECTOR_TEST_CALLBACK && to === env.CONNECTOR_TEST_CALLBACK ? 'Test app' : '');
const clientHost = (env, u, c) => (c.protocol === 'https:' && !c.port && CLIENT_HOSTS.includes(c.hostname)) || (local(u) && !!env.CONNECTOR_TEST_CLIENT && c.href === env.CONNECTOR_TEST_CLIENT);

const link = (env, name) => env.LINK.get(env.LINK.idFromName(name));
const ask = (env, name, op, body) => link(env, name).fetch('https://link/' + op, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json());

/* the app's identity: the one registration gives (no records are kept), or the address of a document that says who it is */
async function client(env, u, id, redirect) {
  if (id === REGISTERED) return '';
  let c;
  try { c = new URL(id); } catch (e) { return 'This app is not known to StoreyBook.'; }
  if (id.length > 300 || !clientHost(env, u, c)) return 'This app is not known to StoreyBook. Only Claude can be linked for now.';
  try {
    const r = await fetch(c.href, { redirect: 'manual', signal: AbortSignal.timeout(5000), headers: { accept: 'application/json' } });
    if (r.status !== 200) return 'The app could not be recognised. Try again in a minute.';
    const t = await readBody(r, 10 * 1024), d = t && JSON.parse(t);
    if (!d || d.client_id !== id || !Array.isArray(d.redirect_uris) || !d.redirect_uris.includes(redirect)) return 'The app\'s identity does not match. Nothing was linked.';
  } catch (e) { return 'The app could not be recognised. Try again in a minute.'; }
  return '';
}
const back = (to, site, q) => { const r = new URL(to); for (const k in q) if (q[k]) r.searchParams.set(k, q[k]); r.searchParams.set('iss', site); return r.href; };

async function authorize(request, env, u, site) {
  const nonce = random(), q = k => u.searchParams.get(k) || '', to = q('redirect_uri'), app = callbackApp(env, u, to);
  /* until the return address is known to be good, nothing is sent anywhere */
  if (!app) return stopPage('The app asked to return to an address StoreyBook does not allow. Only Claude can be linked for now.', nonce);
  const no = await client(env, u, q('client_id'), to);
  if (no) return stopPage(no, nonce);
  const wrong = q('response_type') !== 'code' ? 'unsupported_response_type' : q('code_challenge_method') !== 'S256' || !/^[\w-]{43}$/.test(q('code_challenge')) ? 'invalid_request' : q('resource') !== site + MCP ? 'invalid_target' : q('state').length > 2000 ? 'invalid_request' : '';
  if (wrong) return new Response(null, { status: 302, headers: { location: back(to, site, { error: wrong, state: q('state').slice(0, 2000) }), 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
  return linkPage({ app, host: new URL(to).host, to: BASE + '/approve', no: back(to, site, { error: 'access_denied', state: q('state') }), ask: { client_id: q('client_id'), redirect_uri: to, challenge: q('code_challenge'), state: q('state') }, page: random(), nonce });
}
const SHUT = 'StoreyBook is not waiting for a link. In StoreyBook open the assistant, pick Your Claude, press Link Claude, then come back and press Link.';
async function approve(request, env, u, site) {
  if (request.headers.get('origin') !== site || !/^application\/json\b/.test(request.headers.get('content-type') || '')) return json({ say: 'Not allowed.' }, 403);
  const t = await readBody(request, LIMITS.form);
  let b;
  try { b = JSON.parse(t); } catch (e) { return json({ say: 'That did not work. Start again from Claude.' }, 400); }
  const a = (b && b.ask) || {}, app = callbackApp(env, u, a.redirect_uri);
  if (!app || typeof a.client_id !== 'string' || a.client_id.length > 300 || !/^[\w-]{43}$/.test(String(a.challenge))) return json({ say: 'That did not work. Start again from Claude.' }, 400);
  let name = '', key = null;
  if (b.key != null) {
    if (!isKey(b.key)) return json({ say: SHUT }, 400);
    key = b.key;
    name = await sha(key);
  } else {
    const code = cleanCode(b.code);
    if (!isCode(code)) return json({ say: 'That is not a StoreyBook code. It has 8 letters and no vowels.' }, 400);
    const h = await ask(env, 'rate:' + (await sha(request.headers.get('cf-connecting-ip') || 'here')), 'hit', { page: String(b.page || '').slice(0, 60) });
    if (!h.ok) return json({ say: h.page ? 'Too many tries. Start again from Claude.' : 'Too many tries. Wait a minute, then try again.' }, 429);
    name = (await ask(env, 'code:' + (await sha(code)), 'take', {})).link || '';
    if (!name) return json({ say: 'That code is wrong, used or older than 10 minutes. Press Link Claude in StoreyBook for a new one.' }, 400);
  }
  const r = await ask(env, name, 'approve', { key, link: name, client: a.client_id, redirect: a.redirect_uri, challenge: a.challenge, resource: site + MCP, site, app });
  if (!r.code) return json({ say: SHUT }, 400);
  return json({ to: back(a.redirect_uri, site, { code: r.code, state: String(a.state || '').slice(0, 2000) }) });
}
async function token(request, env, u, site) {
  if (!/^application\/x-www-form-urlencoded\b/.test(request.headers.get('content-type') || '')) return json({ error: 'invalid_request' }, 400);
  const t = await readBody(request, LIMITS.form);
  if (t == null) return json({ error: 'invalid_request' }, 413);
  const f = new URLSearchParams(t), g = f.get('grant_type'), res = f.get('resource');
  if (res && res !== site + MCP) return json({ error: 'invalid_target' }, 400);
  if (g !== 'authorization_code' && g !== 'refresh_token') return json({ error: 'unsupported_grant_type' }, 400);
  const k = g === 'authorization_code' ? readToken(f.get('code'), 'c') : readToken(f.get('refresh_token'), 'r');
  if (!k) return json({ error: 'invalid_grant' }, 400);
  const r = await ask(env, k.link, 'token', { grant: g, code: f.get('code'), refresh: f.get('refresh_token'), verifier: f.get('code_verifier') || '', client: f.get('client_id') || '', redirect: f.get('redirect_uri') || '', resource: res || '', site });
  return json(r, r.error ? 400 : 200, { pragma: 'no-cache' });
}
async function register(request, env, u) {
  const t = await readBody(request, LIMITS.form);
  let d;
  try { d = JSON.parse(t); } catch (e) { return json({ error: 'invalid_client_metadata' }, 400); }
  const R = d && d.redirect_uris;
  if (!Array.isArray(R) || !R.length || R.length > 10 || !R.every(x => callbackApp(env, u, x))) return json({ error: 'invalid_redirect_uri', error_description: 'Only Claude can be linked for now.' }, 400);
  return json({ client_id: REGISTERED, client_name: String(d.client_name || 'App').slice(0, 80), redirect_uris: R, grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' }, 201);
}
async function mcp(request, env, u, site) {
  const o = request.headers.get('origin');
  if (o !== null && o !== site) return json({ error: 'wrong origin' }, 403);
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405, { allow: 'POST' });
  const no = () => json({ error: 'invalid_token' }, 401, { 'www-authenticate': `Bearer resource_metadata="${site}/.well-known/oauth-protected-resource${MCP}", scope="plan"` });
  const m = /^Bearer +(\S+)$/i.exec(request.headers.get('authorization') || ''), k = m && readToken(m[1], 'a');
  if (!k) return no();
  const t = await readBody(request, LIMITS.body);
  if (t == null) return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'The request is over 256 KB' } }, 413);
  let b;
  try { b = JSON.parse(t); } catch (e) { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Not JSON' } }, 400); }
  const call = !!b && b.method === 'tools/call';
  if (!call && !(await ask(env, k.link, 'auth', { token: m[1], site })).ok) return no();
  let asked = false;
  const r = await answer(b, request.headers, (tool, args) => { asked = true; return ask(env, k.link, 'call', { token: m[1], site, tool, args }); });
  if (r.status === 401) return no();
  /* a tool call that was refused before it reached the link still needs a good token to be told why */
  if (call && !asked && !(await ask(env, k.link, 'auth', { token: m[1], site })).ok) return no();
  return r.body ? json(r.body, r.status) : new Response(null, { status: r.status });
}

export async function onRequest({ request, env }) {
  if (!env || !env.LINK) return notFound();
  const u = new URL(request.url), site = u.origin, p = u.pathname, is = (m, x) => p === x && request.method === m;
  try {
    if (p === MCP) return await mcp(request, env, u, site);
    if (is('GET', BASE + '/live')) {
      const l = u.searchParams.get('l');
      if (request.headers.get('origin') !== site) return json({ error: 'wrong origin' }, 403);
      if (!isLink(l)) return json({ error: 'no link' }, 400);
      const h = new Headers(request.headers);
      h.set('x-link', l);
      return await link(env, l).fetch(new Request('https://link/live', { headers: h }));
    }
    if (is('GET', BASE + '/authorize')) return await authorize(request, env, u, site);
    if (is('POST', BASE + '/approve')) return await approve(request, env, u, site);
    if (is('POST', BASE + '/token')) return await token(request, env, u, site);
    if (is('POST', BASE + '/register')) return await register(request, env, u);
    if (is('POST', BASE + '/revoke')) {
      const t = new URLSearchParams((await readBody(request, LIMITS.form)) || '').get('token'), k = readToken(t, 'r') || readToken(t, 'a');
      if (k) await ask(env, k.link, 'revoke', { token: t });
      return json({});
    }
    if (is('GET', '/.well-known/oauth-protected-resource') || is('GET', '/.well-known/oauth-protected-resource' + MCP))
      return json({ resource: site + MCP, authorization_servers: [site], scopes_supported: ['plan'], bearer_methods_supported: ['header'], resource_name: 'StoreyBook' });
    if (is('GET', '/.well-known/oauth-authorization-server'))
      return json({
        issuer: site, authorization_endpoint: site + BASE + '/authorize', token_endpoint: site + BASE + '/token', registration_endpoint: site + BASE + '/register', revocation_endpoint: site + BASE + '/revoke',
        response_types_supported: ['code'], response_modes_supported: ['query'], grant_types_supported: ['authorization_code', 'refresh_token'], code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['none'], revocation_endpoint_auth_methods_supported: ['none'],
        scopes_supported: ['plan'], client_id_metadata_document_supported: true, authorization_response_iss_parameter_supported: true,
      });
    return notFound();
  } catch (e) {
    /* a code, never what was in the request */
    return json({ error: 'server_error' }, 500);
  }
}
