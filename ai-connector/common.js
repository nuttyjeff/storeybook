/* AI Connector: the numbers and small helpers the Functions (service.js) and the link object (link.js) share. No secret is kept here or needed anywhere:
   every token is random and only its SHA-256 is stored. One thing is stored as it is: each sign-in's own seal secret (link.js), which signs nobody in by itself */
/* the connector on the live site: on since 5.2.0 (owner). It still answers 404 there until the binding LINK is under Production. Set to false, a live deployment answers 404
   to every address of it whatever is bound (service.js): one of the ways to take it away (README.md) */
export const LIVE_SITE = true;
export const LIMITS = {
  body: 256 * 1024,          /* bytes a request to the connector may hold */
  form: 16 * 1024,           /* and one to the sign-in endpoints */
  out: 120000,               /* characters a tool answer may hold */
  open: 10 * 60e3,           /* how long "Connect an AI" stays open, and its 8-letter code */
  authCode: 60e3,            /* the authorization code */
  access: 3600e3,            /* the access token */
  refresh: 30 * 86400e3,     /* the refresh token, since its last use */
  oldest: 90 * 86400e3,      /* and a sign-in altogether, however much it is used: then the person connects that AI again */
  hello: 5000,               /* a socket that has not said whose it is by then is closed */
  ack: 20000,                /* the tab has this long to say it has the call */
  work: 45000,               /* and this long to finish it before the AI is told that it is still at work */
  back: 6000,                /* a tab that dropped its line just now is waited for this long */
  /* what one AI may do; each is counted by itself, so that one cannot use up another's */
  perMinute: 60, perDay: 2000,   /* calls that reach the tab */
  looks: 120, looksDay: 4000,    /* requests of any kind, the list of tools among them. Below linkDay, so that an AI in a loop meets its own figure first and is disconnected */
  holdDay: 60, holdDeaf: 300,    /* and one the person has not allowed yet: requests a day, and refusals before it is disconnected */
  deaf: 2000,                    /* an AI that goes on after this many refusals of its own in a day is disconnected, and no other */
  linkDay: 6000,                 /* all the AIs of one link together, in a day: past it they are slowed, and one refused twice as often as `deaf` is disconnected. The sum is in README.md, "What it costs" */
  waiting: 3, waitingAll: 8, sockets: 3,
  renew: [6, 100],               /* renewals of one sign-in, a minute and a day */
  twins: 4,                      /* answers one renewal may have, its repeats among them */
  soon: 5,                       /* seconds to wait, for one that asked past that: a wait that ends while its token is still good */
  told: 5 * 60e3,                /* a renewal that was told to wait, and does, is no thief for this long after the wait */
  says: 60, saysHour: 300,   /* what one line of the tab may say in a minute and in an hour, its answers to calls left out */
  agents: 8,                 /* agents a person may have, the general assistant among them */
  apps: 8,                   /* AIs connected at once. A ninth is refused, never let in at another's expense */
  returns: 8, client: 1500,  /* return addresses a registration may hold, and the characters of a client id */
  identity: 5 * 1024, identityKeep: 3600e3,
  /* [a minute, an hour]. Of one link (its key was shown): what one person needs. From one network address: far more, since a class, an office or a mobile network
     may share one. Counted in storage, so that a pause does not start them again */
  few: { lineOf: [20, 200], openOf: [10, 20], line: [400, 3000], open: [60, 400], identity: [30, 200], code: [20, 100] },
  codes: [2000, 20000],      /* letters tried on the whole site. Past it nobody is refused for that alone, but one address may try only this often: */
  codeTight: [3, 10],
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
/* sbc.<kind>.<link>.<grant>.<random>: kind a access, c authorization code. The link is the hash of the browser's key: a name, not a secret.
   A refresh token is sbc.r.<link>.<grant>.<step>.<random>.<seal>: the step counts the renewals of that sign-in, and the seal is made with a secret only the sign-in's
   record holds. So a token that was really given out is known as such however old it is, and one that somebody made up is not */
export const makeToken = (kind, link, grant) => `sbc.${kind}.${link}.${grant}.${random()}`;
export function readToken(t, kind) {
  const m = /^sbc\.([ac])\.([0-9a-f]{64})\.([0-9a-f]{16})\.([\w-]{43})$/.exec(String(t || ''));
  return m && m[1] === kind ? { link: m[2], grant: m[3] } : null;
}
export const seal = async (secret, body) => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64url(await crypto.subtle.sign('HMAC', k, e.encode(body))); };
export async function makeRefresh(link, grant, step, secret) { const b = `sbc.r.${link}.${grant}.${step}.${random()}`; return b + '.' + (await seal(secret, b)); }
export function readRefresh(t) {
  const m = /^(sbc\.r\.([0-9a-f]{64})\.([0-9a-f]{16})\.(\d{1,7})\.[\w-]{43})\.([\w-]{43})$/.exec(String(t || ''));
  return m ? { body: m[1], link: m[2], grant: m[3], step: +m[4], seal: m[5] } : null;
}
/* what a network address is counted under: [name, how many times the figure for one]. An IPv6 home may hold one /64, a /56 or a /48, so letters are counted at each, a
   wider one with a higher figure; the rest at the /56 only */
export function networks(ip, letters) {
  const s = String(ip || '').trim().toLowerCase().split('%')[0], v4 = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);
  if (v4) return [[v4[1], 1]];
  if (!s.includes(':')) return [[s || 'here', 1]];
  const [a, b] = s.split('::'), A = a ? a.split(':') : [], B = b ? b.split(':') : [], all = b === undefined ? A : [...A, ...Array(Math.max(0, 8 - A.length - B.length)).fill('0'), ...B];
  const h = all.slice(0, 4).map(x => (parseInt(x, 16) || 0).toString(16)), p56 = [...h.slice(0, 3), (parseInt(h[3], 16) >> 8).toString(16)].join(':') + '/56';
  return letters ? [[h.join(':') + '/64', 1], [p56, 3], [h.slice(0, 3).join(':') + '/48', 10]] : [[p56, 1]];
}
/* the tab shows its link key when it opens its line, as the second of two WebSocket protocols: a page can set no other header, and an address would be logged */
export const PROTO = 'storeybook';
export const keyOf = request => { const p = (request.headers.get('sec-websocket-protocol') || '').split(',').map(s => s.trim()); return p.length === 2 && p[0] === PROTO ? p[1] : ''; };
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
