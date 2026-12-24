/* AI Connector: who is asking to be connected. Any AI may ask, in either of the two standard ways:
     an identity document   the client id is the address of a page the AI's maker publishes, naming itself and its return addresses
     registration           the client id is what /register gave. It IS the list of return addresses, written out, so no record is kept and there is no secret in it:
                            making one up gains nothing, since anyone may register
   What StoreyBook then knows decides how the person is asked:
     known     the return address, or the identity document, is on the list in known.js: one press
     local     the answer goes to a program on the person's own computer: one press, with a warning, since nothing proves its name
     unknown   only the web address is certain: the person types the 8 letters, and it starts as read only */
import { LIMITS, b64url, readBody } from './common.js';
import { KNOWN } from './known.js';

const LOOP = ['localhost', '127.0.0.1', '[::1]'];
const parse = s => { try { return new URL(s); } catch (e) { return null; } };
export const isLocal = u => LOOP.includes(u.hostname);
/* a name on the public internet: not a number, not this computer, not a private network's ending */
export function publicHost(h) {
  h = String(h || '').toLowerCase();
  return /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/.test(h) && !/\.(localhost|local|internal|intranet|lan|home|corp|private|test|invalid|onion|arpa)$/.test(h);
}
const name = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u034f\u061c\u115f\u1160\u180b-\u180f\u200b-\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufe00-\ufe0f\ufeff\uffa0]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
/* a return address StoreyBook will send anyone to: https on a public host, or a program on this computer. Never an app's own scheme */
export function goodReturn(s) {
  const u = typeof s === 'string' && s.length <= 300 ? parse(s) : null;
  if (!u || u.username || u.password || s.includes('#')) return null;
  if (isLocal(u)) return u.protocol === 'http:' || u.protocol === 'https:' ? u : null;
  return u.protocol === 'https:' && publicHost(u.hostname) ? u : null;
}
/* the same address, whole; on this computer the port is left out, since a program takes whichever is free (RFC 8252, 7.3) */
function sameReturn(a, b) {
  if (a === b) return true;
  const x = goodReturn(a), y = goodReturn(b);
  if (!x || !y || !isLocal(x) || !isLocal(y)) return false;
  x.port = y.port = '';
  return x.href === y.href;
}
/* ---- registration ---- */
export function register(d) {
  const all = d && Array.isArray(d.redirect_uris) ? d.redirect_uris.slice(0, 30) : [], good = [...new Set(all.filter(goodReturn))];
  if (!good.length) return { error: 'invalid_redirect_uri', error_description: 'StoreyBook returns only to https addresses, or to this computer (localhost)' };
  if (good.length > LIMITS.returns) return { error: 'invalid_redirect_uri', error_description: `${LIMITS.returns} return addresses at most` };
  const id = 'r1.' + b64url(new TextEncoder().encode(JSON.stringify([name(d.client_name), good])));
  if (id.length > LIMITS.client) return { error: 'invalid_client_metadata', error_description: 'The return addresses are too long' };
  return { client_id: id, client_name: name(d.client_name) || 'App', redirect_uris: good, grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' };
}
function registered(id) {
  try {
    const [n, R] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(id.slice(3).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    return Array.isArray(R) && R.length <= LIMITS.returns && R.every(x => typeof x === 'string') ? { name: name(n), returns: R } : null;
  } catch (e) { return null; }
}
/* ---- the identity document: a public https address, no redirect followed, 5 seconds, 5 KB. A good one is remembered for an hour, a bad one never ---- */
const seen = new Map();
async function document(c, id, T, mayFetch) {
  const was = seen.get(id), t = Date.now();
  if (was && was.until > t) return was.doc;
  if (!(await mayFetch())) return { error: 'Too many tries. Wait a minute, then try again.' };
  let d;
  try {
    const r = await fetch(T.docs[id] || c.href, { redirect: 'manual', signal: AbortSignal.timeout(5000), headers: { accept: 'application/json' } });
    if (r.status !== 200) return { error: 'The AI could not be recognised: its identity page did not answer. Try again in a minute.' };
    const s = await readBody(r, LIMITS.identity);
    if (s == null) return { error: 'The AI could not be recognised: its identity page is too long.' };
    d = JSON.parse(s);
  } catch (e) { return { error: 'The AI could not be recognised: its identity page did not answer. Try again in a minute.' }; }
  if (!d || d.client_id !== id || !Array.isArray(d.redirect_uris)) return { error: 'The AI\'s identity page is not about the address it came from. Nothing was connected.' };
  const doc = { name: name(d.client_name), returns: d.redirect_uris.filter(x => typeof x === 'string').slice(0, 30) };
  if (seen.size > 200) seen.clear();
  seen.set(id, { doc, until: t + LIMITS.identityKeep });
  return doc;
}
/* on this computer only, for checks: a stand-in may be put on the known list, and an identity document read from here. Ignored on any real address */
function testing(env, site) { try { const t = isLocal(site) && env.AI_CONNECTOR_TEST ? JSON.parse(env.AI_CONNECTOR_TEST) : {}; return { known: t.known || [], docs: t.docs || {} }; } catch (e) { return { known: [], docs: {} }; } }

/* {kind, app, host} or {error}. Nothing is sent to the return address until this has said it is good */
export async function identify(env, site, id, back, mayFetch) {
  const T = testing(env, site), r = goodReturn(back), list = KNOWN.concat(T.known);
  id = String(id || '');
  if (!r) return { error: 'The AI asked to return to an address StoreyBook does not allow. It must be an https address, or a program on this computer.' };
  if (r.host === site.host) return { error: 'The AI asked to return to StoreyBook itself. Nothing was connected.' };
  if (!id || id.length > LIMITS.client) return { error: 'The AI did not say who it is in a way StoreyBook knows.' };
  let who, c = null;
  if (id.startsWith('r1.')) { who = registered(id); if (!who) return { error: 'The AI\'s registration cannot be read. Remove StoreyBook from the AI and add it again.' }; } else {
    c = parse(id);
    if (!c || c.protocol !== 'https:' || c.port || c.username || c.password || c.hash || c.pathname === '/' || c.href !== id || !publicHost(c.hostname) || c.host === site.host) return { error: 'The AI did not say who it is in a way StoreyBook knows.' };
    who = await document(c, id, T, mayFetch);
    if (who.error) return who;
  }
  if (!who.returns.some(x => sameReturn(x, back))) return { error: 'The AI asked to return to an address it did not name before. Nothing was connected.' };
  const k = list.find(x => x.returns.includes(back)) || (c && !isLocal(r) && list.find(x => x.identity.includes(id)));
  if (k && k.program) return { kind: 'local', app: who.name || k.name, host: r.host + ', which passes you on to a program on this computer' };
  if (k) return { kind: 'known', app: k.name, host: r.host };
  if (isLocal(r)) return { kind: 'local', app: who.name || 'App', host: 'this computer' };
  if (c && c.hostname !== r.hostname) return { error: 'The AI\'s identity page and its return address are on different sites. Nothing was connected.' };
  /* the site is the only thing that is certain, so it is the name: what the AI calls itself is said as a claim */
  return { kind: 'unknown', app: r.hostname, claims: who.name, host: r.host };
}
