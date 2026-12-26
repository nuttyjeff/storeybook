/* AI Connector: everything a Pages Function answers for it, on the site's own address. For any AI that takes a remote MCP server; nothing here is one vendor's.

     POST /api/ai-connector/mcp[/<agent>]   the address a person gives to their AI (Model Context Protocol, streamable HTTP). One for each of their agents
     GET  /api/ai-connector/live            the StoreyBook tab's WebSocket
     GET  /api/ai-connector/authorize       the sign-in page;  POST /approve  its Connect button
     POST /api/ai-connector/token, /register, /revoke
     GET  /.well-known/oauth-protected-resource[/api/ai-connector/mcp[/<agent>]]  and  /.well-known/oauth-authorization-server

   Off unless the Pages project has the binding LINK (the Worker in this folder): without it every address above answers 404. So does the live site, binding or not, while
   LIVE_SITE is false (common.js).
   It needs no key, passcode or setting, never reads any, and never calls an AI. The person's own AI calls it, on the person's own plan */
import { LIMITS, LIVE_SITE, sha, json, readBody, readToken, readRefresh, isLink, isKey, isCode, cleanCode, random, networks, keyOf } from './common.js';
import { answer, SAY } from './mcp.js';
import { isAgent, agentOf } from './agents.js';
import { identify, register } from './identity.js';
import { linkPage, stopPage } from './page.js';

const BASE = '/api/ai-connector', MCP = BASE + '/mcp', PRM = '/.well-known/oauth-protected-resource';
const notFound = () => json({ error: 'not_found' }, 404);
/* the live site, told as functions/api/ai does it: the setting SB_DEPLOYMENT first, then the branch Cloudflare built from, then the address the request reached */
const isLive = (env, u) => { const set = String(env.SB_DEPLOYMENT || '').trim().toLowerCase(); return set ? set !== 'preview' : env.CF_PAGES_BRANCH === 'release' || u.hostname === 'storeybook.pages.dev'; };
/* the agent an address is for, or '' when it is not one of ours */
const agentAt = path => path === MCP ? 'main' : path.startsWith(MCP + '/') && isAgent(path.slice(MCP.length + 1)) && path !== MCP + '/main' ? path.slice(MCP.length + 1) : '';
const agentUrl = (site, a) => site + MCP + (a === 'main' ? '' : '/' + a);
const agentOfUrl = (site, r) => typeof r === 'string' && r.startsWith(site + '/') ? agentAt(r.slice(site.length)) : '';

const link = (env, name) => env.LINK.get(env.LINK.idFromName(name));
const ask = (env, name, op, body) => link(env, name).fetch('https://link/' + op, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json());
/* how many of one kind came from this network address. The address itself is never stored, only its hash, for an hour */
const from = async request => sha(networks(request.headers.get('cf-connecting-ip'))[0][0]);
/* {ok, m, h}: may it, and how full the fullest of its networks is in this minute and hour, as a share of one address */
async function few(env, request, kind) {
  let m = 0, h = 0;
  for (const [n, by] of networks(request.headers.get('cf-connecting-ip'), kind === 'code')) {
    const r = await ask(env, 'rate:' + (await sha(n)), 'few', { kind, by });
    if (!r.ok) return { ok: false };
    m = Math.max(m, r.m / by); h = Math.max(h, r.h / by);
  }
  return { ok: true, m, h };
}

const who = (request, env, u, id, back) => identify(env, u, id, back, async () => (await few(env, request, 'identity')).ok);
const back = (to, site, q) => { const r = new URL(to); for (const k in q) if (q[k]) r.searchParams.set(k, q[k]); r.searchParams.set('iss', site); return r.href; };

async function authorize(request, env, u, site) {
  const nonce = random(), q = k => u.searchParams.get(k) || '', to = q('redirect_uri'), w = await who(request, env, u, q('client_id'), to);
  /* until the return address is known to be good, nothing is sent anywhere */
  if (w.error) return stopPage(w.error, nonce);
  const agent = agentOfUrl(site, q('resource')), wrong = q('response_type') !== 'code' ? 'unsupported_response_type' : q('code_challenge_method') !== 'S256' || !/^[\w-]{43}$/.test(q('code_challenge')) ? 'invalid_request' : !agent ? 'invalid_target' : q('state').length > 2000 ? 'invalid_request' : '';
  if (wrong && w.kind === 'unknown') return stopPage('The AI asked in a way StoreyBook does not take.', nonce);
  if (wrong) return new Response(null, { status: 302, headers: { location: back(to, site, { error: wrong, state: q('state').slice(0, 2000) }), 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
  return linkPage({ who: w, agent: agentOf(agent), to: BASE + '/approve', no: back(to, site, { error: 'access_denied', state: q('state') }), ask: { client_id: q('client_id'), redirect_uri: to, challenge: q('code_challenge'), state: q('state'), resource: q('resource') }, nonce });
}
const SHUT = 'StoreyBook is not waiting for an AI. In StoreyBook open the assistant, press Connection, choose your AI and press Show me the steps, then come back and press Connect.';
const NOT = {
  shut: SHUT, key: SHUT,
  other: 'StoreyBook does not know this AI. In StoreyBook, in the assistant under Connection, choose Another app, then Another AI, and type the letters it shows.',
  full: `${LIMITS.apps} AIs are connected already. In StoreyBook, in the assistant under Connection, end one of them first, then link this one again.`,
  agents: `You have ${LIMITS.agents} agents already. In StoreyBook, in the assistant under Consultants, remove one first, then link this one again.`,
};
async function approve(request, env, u, site) {
  if (request.headers.get('origin') !== site || !/^application\/json\b/.test(request.headers.get('content-type') || '')) return json({ say: 'Not allowed.' }, 403);
  const t = await readBody(request, LIMITS.form), no = () => json({ say: 'That did not work. Start again from your AI.' }, 400);
  let b;
  try { b = JSON.parse(t); } catch (e) { return no(); }
  const a = (b && b.ask) || {}, agent = agentOfUrl(site, a.resource);
  if (!agent || typeof a.client_id !== 'string' || !/^[\w-]{43}$/.test(String(a.challenge))) return no();
  /* looked at again: what the page sends back is not taken on trust */
  const w = await who(request, env, u, a.client_id, a.redirect_uri);
  if (w.error) return json({ say: w.error }, 400);
  let name = '', key = null;
  if (b.key != null) {
    if (w.kind === 'unknown') return json({ say: NOT.other }, 400);
    if (!isKey(b.key)) return json({ say: SHUT }, 400);
    key = b.key;
    name = await sha(key);
  } else {
    const code = cleanCode(b.code);
    if (!isCode(code)) return json({ say: 'That is not a StoreyBook code. It has 8 letters and no vowels.' }, 400);
    /* the letters are short, so guessing must stay slow. The whole site's figure shuts nobody out: past it each address may only try less often, so somebody who has the right
       letters still gets in while a guesser needs ever more addresses */
    const f = await few(env, request, 'code'), all = f.ok && (await ask(env, 'rate:codes', 'few', { kind: 'codes' }));
    if (!f.ok || (all.tight && (f.m > LIMITS.codeTight[0] || f.h > LIMITS.codeTight[1]))) return json({ say: 'Too many tries. Wait a few minutes, then try again.' }, 429);
    name = (await ask(env, 'code:' + (await sha(code)), 'take', {})).link || '';
    if (!name) return json({ say: 'That code is wrong, used or older than 10 minutes. Press Show me the steps in StoreyBook for a new one.' }, 400);
  }
  const r = await ask(env, name, 'approve', { key, link: name, client: a.client_id, redirect: a.redirect_uri, challenge: a.challenge, resource: a.resource, site, app: w.app, kind: w.kind, agent });
  if (!r.code) return json({ say: NOT[r.error] || SHUT }, 400);
  return json({ to: back(a.redirect_uri, site, { code: r.code, state: String(a.state || '').slice(0, 2000) }) });
}
async function token(request, env, u, site) {
  if (!/^application\/x-www-form-urlencoded\b/.test(request.headers.get('content-type') || '')) return json({ error: 'invalid_request' }, 400);
  const t = await readBody(request, LIMITS.form);
  if (t == null) return json({ error: 'invalid_request' }, 413);
  const f = new URLSearchParams(t), g = f.get('grant_type'), res = f.get('resource');
  if (res && !agentOfUrl(site, res)) return json({ error: 'invalid_target' }, 400);
  if (g !== 'authorization_code' && g !== 'refresh_token') return json({ error: 'unsupported_grant_type' }, 400);
  const k = g === 'authorization_code' ? readToken(f.get('code'), 'c') : readRefresh(f.get('refresh_token'));
  if (!k) return json({ error: 'invalid_grant' }, 400);
  const r = await ask(env, k.link, 'token', { grant: g, code: f.get('code'), refresh: f.get('refresh_token'), verifier: f.get('code_verifier') || '', client: f.get('client_id') || '', redirect: f.get('redirect_uri') || '', resource: res || '', site });
  if (r.slow) return json({ error: r.error }, 429, { 'retry-after': String(r.slow) });
  return json(r, r.error ? 400 : 200, { pragma: 'no-cache' });
}
/* sign-ins that were no good, in this copy of the site's code only: the same one sent again is refused without waking the link object. By the sign-in and never by the
   network address, since one AI's servers send for all its people from few addresses. New wrong ones each time are for a rate limit on the site */
const wrong = new Set();
const wait = s => json({ error: 'too_many_requests' }, 429, { 'retry-after': String(s || 60) });
/* the same to an AI, in the form it reads, so that it can say why it stopped */
const waitAI = (s, id) => json({ jsonrpc: '2.0', id: typeof id === 'string' || typeof id === 'number' ? id : null, error: { code: -32000, message: s >= 3600 ? SAY.day : SAY.minute } }, 429, { 'retry-after': String(s) });
async function mcp(request, env, u, site, agent) {
  const o = request.headers.get('origin');
  if (o !== null && o !== site) return json({ error: 'wrong origin' }, 403);
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405, { allow: 'POST' });
  const no = () => json({ error: 'invalid_token' }, 401, { 'www-authenticate': `Bearer resource_metadata="${site}${PRM}${u.pathname}", scope="plan"` });
  const m = /^Bearer +(\S+)$/i.exec(request.headers.get('authorization') || ''), k = m && readToken(m[1], 'a');
  if (!k) return no();
  const was = m[1] + ' ' + agent + ' ' + site;
  if (wrong.has(was)) return no();
  const t = await readBody(request, LIMITS.body);
  if (t == null) return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'The request is over 256 KB' } }, 413);
  let b;
  try { b = JSON.parse(t); } catch (e) { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Not JSON' } }, 400); }
  /* who this is and what they may do now, before anything is answered. The link object looks again at the call itself, and so does the tab */
  const w = await ask(env, k.link, 'auth', { token: m[1], site, agent });
  if (w.slow) return waitAI(w.slow, b && b.id);
  if (!w.ok) { if (wrong.size >= LIMITS.wrong) wrong.clear(); wrong.add(was); return no(); }
  const r = await answer(b, request.headers, w.who, (tool, args) => ask(env, k.link, 'call', { token: m[1], site, agent, tool, args }));
  if (r.status === 401) return no();
  return r.body ? json(r.body, r.status) : new Response(null, { status: r.status });
}

export async function onRequest({ request, env }) {
  if (!env || !env.LINK) return notFound();
  const u = new URL(request.url), site = u.origin, p = u.pathname, is = (m, x) => p === x && request.method === m;
  if (!LIVE_SITE && isLive(env, u)) return notFound();
  try {
    const agent = agentAt(p);
    if (agent) return await mcp(request, env, u, site, agent);
    if (is('GET', BASE + '/live')) {
      const l = u.searchParams.get('l');
      if (request.headers.get('origin') !== site) return json({ error: 'wrong origin' }, 403);
      if (!isLink(l)) return json({ error: 'no link' }, 400);
      if ((request.headers.get('upgrade') || '').toLowerCase() !== 'websocket') return json({ error: 'a WebSocket is needed' }, 426);
      /* only the browser that holds the link's key gets a line, so nobody else can crowd it out */
      const key = keyOf(request);
      if (!isKey(key) || (await sha(key)) !== l) return json({ error: 'wrong key' }, 403);
      /* the address first: a made-up key makes a new link each time, and one that is refused by its address must not write anything for it */
      if (!(await few(env, request, 'line')).ok || !(await ask(env, 'rate:' + (await sha('link:' + l)), 'few', { kind: 'lineOf' })).ok) return wait();
      const h = new Headers(request.headers);
      h.set('x-link', l);
      h.set('x-from', await from(request));
      return await link(env, l).fetch(new Request('https://link/live', { headers: h }));
    }
    if (is('GET', BASE + '/authorize')) return await authorize(request, env, u, site);
    if (is('POST', BASE + '/approve')) return await approve(request, env, u, site);
    if (is('POST', BASE + '/token')) return await token(request, env, u, site);
    if (is('POST', BASE + '/register')) {
      let d = null;
      try { d = JSON.parse(await readBody(request, LIMITS.form)); } catch (e) {}
      const r = d && typeof d === 'object' ? register(d) : { error: 'invalid_client_metadata' };
      return json(r, r.error ? 400 : 201);
    }
    if (is('POST', BASE + '/revoke')) {
      const t = new URLSearchParams((await readBody(request, LIMITS.form)) || '').get('token'), k = readRefresh(t) || readToken(t, 'a');
      if (k) await ask(env, k.link, 'revoke', { token: t });
      return json({});
    }
    if (request.method === 'GET' && (p === PRM || p.startsWith(PRM + '/'))) {
      const a = p === PRM ? 'main' : agentAt(p.slice(PRM.length));
      return a ? json({ resource: agentUrl(site, a), authorization_servers: [site], scopes_supported: ['plan'], bearer_methods_supported: ['header'], resource_name: a === 'main' ? 'StoreyBook' : 'StoreyBook, ' + agentOf(a).name }) : notFound();
    }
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
