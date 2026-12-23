/* AI Connector: the numbers and small helpers the Functions (service.js) and the link object (link.js) share. No secret is kept here or needed anywhere:
   every token is random and only its SHA-256 is stored */
export const LIMITS = {
  body: 256 * 1024,          /* bytes a request to the connector may hold */
  form: 16 * 1024,           /* and one to the sign-in endpoints */
  out: 120000,               /* characters a tool answer may hold */
  open: 10 * 60e3,           /* how long "Connect an AI" stays open, and its 8-letter code */
  authCode: 60e3,            /* the authorization code */
  access: 3600e3,            /* the access token */
  refresh: 30 * 86400e3,     /* the refresh token, since its last use */
  hello: 5000,               /* a socket that has not said whose it is by then is closed */
  ack: 20000,                /* the tab has this long to say it has the call */
  work: 45000,               /* and this long to finish it before the AI is told that it is still at work */
  back: 6000,                /* a tab that dropped its line just now is waited for this long */
  perMinute: 60, perDay: 2000, waiting: 4, sockets: 3,
  agents: 8,                 /* agents a person may have, the general assistant among them */
  apps: 8,                   /* AIs connected at once. A ninth is refused, never let in at another's expense */
  returns: 8, client: 1500,  /* return addresses a registration may hold, and the characters of a client id */
  identity: 5 * 1024, identityKeep: 3600e3, identityPerMinute: 10,
  triesPerPage: 5, triesPerMinute: 10,
  looks: 240,                /* requests of any kind one link answers in a minute, the list of tools among them */
  wrong: 5000,               /* sign-ins that were no good, kept to be refused at once */
  leeway: 30e3,              /* a refresh token just replaced still counts this long: its answer may have been lost on the way */
};
/* 20 letters with no vowels, so a code never spells a word (RFC 8628, section 6.1) */
export const CODE_LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
export const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '');
export const isCode = s => s.length === 8 && [...s].every(c => CODE_LETTERS.includes(c));
export function newCode() {
  let s = '';
  while (s.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 240 && s.length < 8) s += CODE_LETTERS[b % 20];
  return s;
}
export const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
export const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const s256 = async s => b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
export const random = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
/* sbc.<kind>.<link>.<grant>.<random>: kind a access, r refresh, c authorization code. The link is the hash of the browser's key: a name, not a secret */
export const makeToken = (kind, link, grant) => `sbc.${kind}.${link}.${grant}.${random()}`;
export function readToken(t, kind) {
  const m = /^sbc\.([arc])\.([0-9a-f]{64})\.([0-9a-f]{16})\.([\w-]{43})$/.exec(String(t || ''));
  return m && m[1] === kind ? { link: m[2], grant: m[3] } : null;
}
export const isLink = s => /^[0-9a-f]{64}$/.test(String(s || ''));
export const isKey = s => /^[\w-]{43}$/.test(String(s || ''));
/* reads a body, counting as it goes: the length header is never trusted. null when it is too long */
export async function readBody(request, max) {
  if (!request.body) return '';
  const r = request.body.getReader(), parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) { try { await r.cancel(); } catch (e) {} return null; }
    parts.push(value);
  }
  const all = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.byteLength; }
  return new TextDecoder().decode(all);
}
export const json = (o, status = 200, extra) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', ...(extra || {}) } });
