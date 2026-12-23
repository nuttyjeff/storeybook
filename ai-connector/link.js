/* AI Connector: the link object (a Durable Object, one for each linked browser), where a request from a person's AI and the StoreyBook tab they have
   open meet. It passes messages on and keeps no plan: what goes through is held in memory while it passes and is never written.
   What it stores: hashes of codes and tokens with their expiry, the name of each connected AI and when it was last used, and the person's agents (name, what each may do,
   its disciplines). Nothing else. What an agent may do is read here at every call, so a change in StoreyBook counts at once.

   The same class has two small jobs under other names, so that one binding is enough:
     code:<hash of the 8 letters>   which link those letters belong to, for 10 minutes
     rate:<hash of an address>      how many codes, identity documents, lines and openings came from there in the last hour (times only); rate:codes for the whole site

   Requests come from service.js through the binding, never from outside:
     POST /auth /call /approve /token /revoke /put /take /drop /few    JSON in, JSON out
     GET  /live   the tab's WebSocket. Its first message must be the browser's link key, whose hash is this object's name

   Messages to the tab:   state, code, linked, ended, cut {app}, call {id, tool, args, who}, refused
   Messages from the tab: hello {key, tab, share, agents}, open {other, agents}, shut, share {on, take}, end, ack {id}, result {id, text, err},
                          agents {list}, unagent {slug}, unlink {conn}, cap {conn, on}, allow {conn} */
import { LIMITS, sha, json, newCode, makeToken, readToken, s256, isKey } from './common.js';
import { isAgent, agentOf, cleanAgent, mayTool, lower } from './agents.js';

const EMPTY = () => ({ open: 0, other: false, code: '', grants: {}, codes: {}, agents: {}, day: '', n: 0 });
const hexId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');

export class Link {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.wait = new Map();   /* calls handed to a tab and not answered yet */
    this.dropped = 0;        /* when a sharing tab last lost its line */
    this.minute = [];
    this.backers = new Set();
    ctx.blockConcurrencyWhile(async () => {
      this.rec = (await ctx.storage.get('link')) || null;
      this.small = (await ctx.storage.get('small')) || null;
      this.times = (await ctx.storage.get('times')) || null;
    });
    /* answers the tab's keep-alive without waking the object */
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch (e) {}
  }

  now() { return Date.now(); }

  async fetch(request) {
    const op = new URL(request.url).pathname.slice(1);
    if (op === 'live') return this.live(request);
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
    switch (op) {
      case 'auth': return json(await this.auth(b));
      case 'call': return json(await this.call(b));
      case 'approve': return json(await this.approve(b));
      case 'token': return json(await this.token(b));
      case 'revoke': return json(await this.revoke(b));
      case 'put': this.small = { link: b.link, until: b.until }; await this.ctx.storage.put('small', this.small); await this.ctx.storage.setAlarm(b.until); return json({ ok: true });
      case 'take': { const s = this.small; if (!s) return json({}); this.small = null; await this.ctx.storage.deleteAll(); return json(s.until > this.now() ? { link: s.link } : {}); }
      case 'drop': if (this.small) { this.small = null; await this.ctx.storage.deleteAll(); } return json({ ok: true });
      case 'few': return json(await this.few(b.kind));
      default: return json({ error: 'no such request' }, 404);
    }
  }

  /* ---- one more of a kind from an address? Kept in storage: this object is dropped when idle, and a count in memory would start again after each pause ---- */
  async few(kind) {
    const lim = kind === 'codes' ? LIMITS.codes : Object.prototype.hasOwnProperty.call(LIMITS.from, kind) ? LIMITS.from[kind] : null, t = this.now();
    if (!lim) return { ok: false };
    const all = this.times = this.times || {}, was = Object.keys(all).length, L = all[kind] = (all[kind] || []).filter(x => t - x < 3600e3);
    if (L.length >= lim[1] || L.filter(x => t - x < 60e3).length >= lim[0]) return { ok: false };
    L.push(t);
    /* the count of the whole site is written at every tenth, to spare the day's allowance of writes */
    this.wrote = (this.wrote || 0) + 1;
    if (kind !== 'codes' || this.wrote % 10 === 1) await this.ctx.storage.put('times', all);
    if (!was) await this.ctx.storage.setAlarm(t + 3600e3);
    return { ok: true };
  }

  /* ---- what is stored ---- */
  async save() {
    const r = this.rec, t = this.now();
    if (!r) return;
    for (const h in r.codes) if (r.codes[h].forget < t) delete r.codes[h];
    for (const g in r.grants) if (r.grants[g].until < t) delete r.grants[g];
    if (r.open && r.open <= t) { r.open = 0; r.other = false; r.code = ''; }
    const ends = [r.open, ...Object.values(r.codes).map(c => c.forget), ...Object.values(r.grants).map(g => g.until)].filter(Boolean);
    if (!ends.length) { this.rec = null; await this.ctx.storage.deleteAll(); try { await this.ctx.storage.deleteAlarm(); } catch (e) {} return; }
    await this.ctx.storage.put('link', r);
    await this.ctx.storage.setAlarm(Math.min(...ends) + 1000);
  }
  async alarm() {
    if (this.times) {
      const t = this.now(), last = Math.max(0, ...Object.values(this.times).flat());
      if (last + 3600e3 <= t) { this.times = null; await this.ctx.storage.deleteAll(); } else await this.ctx.storage.setAlarm(last + 3600e3);
      return;
    }
    if (this.small) { if (this.small.until <= this.now()) { this.small = null; await this.ctx.storage.deleteAll(); } return; }
    const t = this.now(), G = this.rec ? Object.values(this.rec.grants) : [];
    await this.save();
    if (G.length && !this.apps().length) this.tell({ t: 'ended', why: G.some(g => t - g.at >= LIMITS.oldest) ? 'old' : 'unused' });
    this.state();
  }
  apps() { const t = this.now(); return this.rec ? Object.values(this.rec.grants).filter(g => g.until > t).map(g => ({ conn: g.conn, name: g.app, kind: g.kind, agent: g.agent, cap: g.cap, typed: !!g.typed, hold: !!g.hold, at: g.at, used: g.used })) : []; }
  /* the person's agents, as the tab last said they are. One an AI is connected to stays until the person removes it */
  /* rev: when the person last changed them. An older tab that comes back must not give an agent back what was taken from it since */
  /* true when something is different */
  agents(list, rev) {
    const r = this.rec, A = {};
    if (!r || !Array.isArray(list)) return false;
    rev = Math.min(Number(rev) || 0, this.now() + 60e3);
    if (rev < (r.rev || 0)) return false;
    const was = JSON.stringify([r.rev || 0, r.agents]);
    r.rev = rev;
    const used = new Set([...Object.values(r.grants), ...Object.values(r.codes).filter(c => !c.used)].map(g => g.agent));
    for (const x of list.slice(0, 40)) { const a = cleanAgent(x); if (a && Object.keys(A).length < LIMITS.agents) A[a.slug] = a; }
    for (const s in r.agents) if (!A[s] && used.has(s)) A[s] = r.agents[s];
    r.agents = A;
    return JSON.stringify([rev, A]) !== was;
  }
  /* the list as the tab sends it. Before any AI is connected it is only remembered, not written: "Connect an AI" and a finished sign-in each bring it again */
  async agentsSaid(m) { if (this.agents(m.list, m.rev) && this.apps().length) await this.save(); }

  /* ---- the tab's side ---- */
  socks() { return this.ctx.getWebSockets().map(ws => ({ ws, a: ws.deserializeAttachment() || {} })); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
  sharing() { return this.socks().find(s => s.a.ok && s.a.share) || null; }
  tell(m) { for (const s of this.socks()) if (s.a.ok) this.send(s.ws, m); }
  state(only) {
    const S = this.socks().filter(s => s.a.ok), on = S.find(s => s.a.share), t = this.now();
    for (const s of S) if (!only || s.ws === only) this.send(s.ws, { t: 'state', apps: this.apps(), agents: this.rec ? Object.values(this.rec.agents) : null, other: !!(this.rec && this.rec.other), open: this.rec && this.rec.open > t ? this.rec.open : 0, share: !on ? 'none' : on.ws === s.ws ? 'you' : 'other' });
  }
  live(request) {
    if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return json({ error: 'a WebSocket is needed' }, 426);
    const link = request.headers.get('x-link'), t = this.now();
    for (const s of this.socks()) if (!s.a.ok && t - (s.a.at || 0) > LIMITS.hello) this.close(s.ws, 4002, 'no key');
    /* the name of a link is no secret, so anyone who has seen it may open lines and say nothing. The oldest of those makes room for the person's own tab, and service.js
       takes only so many lines a minute from one address. A flood from very many addresses at once could still keep the tab out while it lasts */
    const mute = this.socks().filter(s => !s.a.ok && !s.a.gone).sort((x, y) => (x.a.at || 0) - (y.a.at || 0));
    for (const s of mute.slice(0, Math.max(0, mute.length - LIMITS.mute))) { s.ws.serializeAttachment({ ...s.a, gone: true }); this.close(s.ws, 4002, 'no key'); }
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ ok: false, at: t, link, from: request.headers.get('x-from') || '' });
    /* the wait is handed to the runtime, or it may put this object to sleep with the line still open */
    this.ctx.waitUntil(new Promise(res => setTimeout(() => { const a = server.deserializeAttachment() || {}; if (!a.ok && !a.gone) this.close(server, 4002, 'no key'); res(); }, LIMITS.hello)));
    return new Response(null, { status: 101, webSocket: client });
  }
  close(ws, code, why) { try { ws.close(code, why); } catch (e) {} }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 2 * LIMITS.out) return this.close(ws, 1009, 'too long');
    let m;
    try { m = JSON.parse(raw); } catch (e) { return this.close(ws, 1003, 'not JSON'); }
    if (!m || typeof m !== 'object') return this.close(ws, 1003, 'not JSON');
    let a = ws.deserializeAttachment() || {};
    if (a.ok && (m.t === 'ack' || m.t === 'result') && (this.wait.get(m.id) || {}).ws === ws) { const w = this.wait.get(m.id); if (m.t === 'ack') w.ack(); else w.done({ text: String(m.text || '').slice(0, LIMITS.out), err: !!m.err }); return; }
    if (a.gone) return;
    /* everything else is counted, on the line itself, which outlives a sleep of this object */
    const t = this.now(), c = a.c || { m: t, n: 0, h: t, k: 0 };
    if (t - c.m >= 60e3) { c.m = t; c.n = 0; }
    if (t - c.h >= 3600e3) { c.h = t; c.k = 0; }
    c.n++; c.k++;
    ws.serializeAttachment(a = { ...a, c });
    if (c.n > LIMITS.says || c.k > LIMITS.saysHour) { this.gone(ws); ws.serializeAttachment({ ...a, ok: false, share: false, gone: true }); return this.close(ws, 4008, 'too many messages'); }
    if (!a.ok) {
      if (m.t !== 'hello' || !isKey(m.key) || (await sha(m.key)) !== a.link) return this.close(ws, 4003, 'wrong key');
      return this.hello(ws, a, m);
    }
    if (m.t === 'open') return this.open(ws, a, m);
    if (m.t === 'agents' && this.rec) { await this.agentsSaid(m); return this.state(); }
    if (m.t === 'unagent' || m.t === 'unlink' || m.t === 'cap' || m.t === 'allow') return this.change(m);
    if (m.t === 'shut') return this.shut();
    if (m.t === 'share') return this.share(ws, a, !!m.on, !!m.take);
    if (m.t === 'end') return this.end('you');
  }
  /* the person removed an agent, ended one AI's connection, or let an AI StoreyBook cannot vouch for do more than read */
  async change(m) {
    const r = this.rec;
    if (!r) return;
    const G = Object.entries(r.grants), was = JSON.stringify([r.grants, r.agents, r.codes]);
    /* an AI that was connected with the letters may now be answered. One of the same kind that came that way before makes room */
    if (m.t === 'allow') { for (const [k, g] of G) if (g.conn === m.conn && g.hold) { g.hold = false; for (const [j, o] of G) if (j !== k && o.typed && this.alike(o, g)) delete r.grants[j]; } } else if (m.t === 'cap') { for (const [, g] of G) if (g.conn === m.conn) g.cap = m.on ? 'change' : 'read'; } else {
      for (const [k, g] of G) if (m.t === 'unlink' ? g.conn === m.conn : g.agent === m.slug) { delete r.grants[k]; for (const w of [...this.wait.values()]) if (w.conn === g.conn) w.done({ code: 'stopped' }); }
      if (m.t === 'unagent') { delete r.agents[m.slug]; for (const h in r.codes) if (r.codes[h].agent === m.slug) delete r.codes[h]; }
    }
    if (JSON.stringify([r.grants, r.agents, r.codes]) !== was) await this.save();
    if (G.length && !this.apps().length) this.tell({ t: 'ended', why: 'you' });
    this.state();
  }
  async hello(ws, a, m) {
    const tab = String(m.tab || '').slice(0, 40), S = this.socks().filter(s => s.a.ok && s.ws !== ws);
    /* the same tab again (a reload, or its line came back): the old line goes, and what it was sharing carries on here */
    const old = S.find(s => s.a.tab === tab);
    if (old) { old.ws.serializeAttachment({ ...old.a, share: false, ok: false, gone: true }); this.close(old.ws, 4001, 'opened again'); }
    const rest = S.filter(s => s !== old);
    if (rest.length >= LIMITS.sockets) { this.send(ws, { t: 'refused', why: 'tabs' }); return this.close(ws, 4004, 'too many tabs'); }
    const share = !!m.share && !rest.some(s => s.a.share);
    ws.serializeAttachment({ ok: true, link: a.link, from: a.from, c: a.c, look: old && old.a.look, tab, share, n: (old && old.a.n) || 0, day: (old && old.a.day) || '' });
    if (this.rec && Array.isArray(m.agents)) await this.agentsSaid({ list: m.agents, rev: m.rev });
    this.state();
    if (share) {
      this.dropped = 0;
      /* calls this tab had when its line dropped are sent again: it answers a call it has already done from memory, never by doing it twice */
      for (const w of this.wait.values()) if (w.tab === tab && w.ws !== ws) { w.ws = ws; this.send(ws, w.msg); }
      for (const f of [...this.backers]) f();
    }
  }
  share(ws, a, on, take) {
    const other = this.socks().find(s => s.a.ok && s.a.share && s.ws !== ws);
    if (on && other && !take) return this.state(ws);
    if (on && other) other.ws.serializeAttachment({ ...other.a, share: false });
    ws.serializeAttachment({ ...a, share: on, n: a.n || (other && other.a.n) || 0, day: a.day || (other && other.a.day) || '' });
    if (!on) for (const w of [...this.wait.values()]) if (w.ws === ws) w.done({ code: 'stopped' });
    this.state();
    if (on) for (const f of [...this.backers]) f();
  }
  /* "Connect an AI" was pressed: for 10 minutes a sign-in page may link to this browser. other: the person said it is an AI that is not on the list, the only time an
     address StoreyBook does not know may ask */
  async open(ws, a, m) {
    /* each writes, so only so many from one address. The address's hash came with the line */
    if (!(await this.dir('rate:' + (a.from || 'here'), 'few', { kind: 'open' })).ok) return this.send(ws, { t: 'refused', why: 'opens' });
    const code = newCode(), h = await sha(code), until = this.now() + LIMITS.open;
    const r = this.rec = this.rec || EMPTY(), was = r.code;
    r.open = until; r.code = h; r.other = !!m.other;
    this.agents(m.agents, m.rev);
    await this.save();
    if (was) await this.dir('code:' + was, 'drop', {});
    await this.dir('code:' + h, 'put', { link: a.link, until });
    this.send(ws, { t: 'code', code, until });
    this.state();
  }
  /* the person stopped waiting: the opening and its letters go */
  async shut() {
    const r = this.rec, was = r && r.code;
    if (r && (r.open || was)) { r.open = 0; r.other = false; r.code = ''; await this.save(); }
    if (was) await this.dir('code:' + was, 'drop', {});
    this.state();
  }
  dir(name, op, body) { return this.env.LINK.get(this.env.LINK.idFromName(name)).fetch('https://link/' + op, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json()); }
  async end(why) {
    const code = this.rec && this.rec.code;
    this.rec = null;
    for (const w of [...this.wait.values()]) w.done({ code: 'stopped' });
    await this.ctx.storage.deleteAll();
    try { await this.ctx.storage.deleteAlarm(); } catch (e) {}
    if (code) await this.dir('code:' + code, 'drop', {});
    this.tell({ t: 'ended', why });
    for (const s of this.socks()) { if (s.a.ok) s.ws.serializeAttachment({ ...s.a, ok: false, share: false, gone: true }); this.close(s.ws, 4000, 'ended'); }
  }
  gone(ws) {
    const a = ws.deserializeAttachment() || {};
    if (a.ok && a.share) this.dropped = this.now();
    if (a.ok) { ws.serializeAttachment({ ...a, ok: false, gone: true, share: false }); this.state(); }
  }
  webSocketClose(ws, code, why) { this.gone(ws); try { ws.close(code === 1005 || code === 1006 ? 1000 : code, why); } catch (e) {} }
  webSocketError(ws) { this.gone(ws); }

  /* ---- the sign-in ---- */
  async approve({ key, link, client, redirect, challenge, resource, site, app, kind, agent }) {
    if (key != null && (!isKey(key) || (await sha(key)) !== link)) return { error: 'key' };
    const grant = hexId(), code = makeToken('c', link, grant), h = await sha(code), t = this.now(), r = this.rec;
    if (!r || r.open <= t) return { error: 'shut' };
    if (!isAgent(agent)) return { error: 'key' };
    /* an address StoreyBook does not know: only when the person chose Another AI, and only with the letters typed */
    if (kind === 'unknown' && (key != null || !r.other)) return { error: 'other' };
    /* the letters were typed instead of this browser showing its key: whoever has them may be anywhere, so it takes no other connection's place and waits for the person */
    const typed = key == null, same = !typed && this.same({ agent, kind, app, client, redirect });
    if (!same && this.apps().length >= LIMITS.apps) return { error: 'full' };
    if (!r.agents[agent] && Object.keys(r.agents).length >= LIMITS.agents) return { error: 'agents' };
    if (!r.agents[agent]) r.agents[agent] = agentOf(agent);
    const was = r.code;
    r.open = 0; r.other = false; r.code = '';
    r.codes[h] = { grant, client, redirect, challenge, resource, site, app, kind, agent, typed, until: t + LIMITS.authCode, forget: t + LIMITS.open };
    await this.save();
    if (was) await this.dir('code:' + was, 'drop', {});
    this.state();
    return { code };
  }
  /* the connection the same AI already has at the same agent: signing in again takes its place. A program on this computer comes back with another port and another client id */
  alike(g, c) { return g.agent === c.agent && g.kind === c.kind && (c.kind === 'local' ? g.app === c.app : g.client === c.client && g.redirect === c.redirect); }
  same(c) { return Object.entries(this.rec.grants).find(([, g]) => !g.typed && this.alike(g, c)) || null; }
  async token(b) {
    const t = this.now(), bad = { error: 'invalid_grant' };
    if (b.grant === 'authorization_code') {
      const k = readToken(b.code, 'c');
      if (!k) return bad;
      const h = await sha(b.code), proof = await s256(b.verifier), pair = await this.pair(k.link, k.grant), r = this.rec, c = r && r.codes[h];
      if (!c) return bad;
      /* a code used twice: whoever has it, nothing given out for it may live on */
      if (c.used) { const had = !!r.grants[c.grant]; delete r.grants[c.grant]; await this.save(); if (had) this.lost(); return bad; }
      if (c.until < t || c.client !== b.client || c.redirect !== b.redirect || c.challenge !== proof || c.site !== b.site || b.resource && b.resource !== c.resource || !r.agents[c.agent]) { c.used = true; await this.save(); return bad; }
      c.used = true;
      const was = c.typed ? null : this.same(c);
      if (!was && this.apps().length >= LIMITS.apps) { await this.save(); return bad; }
      if (was) delete r.grants[was[0]];
      r.grants[k.grant] = { conn: was ? was[1].conn : hexId(), app: c.app, kind: c.kind, agent: c.agent, cap: was ? was[1].cap : c.kind === 'unknown' || c.typed ? 'read' : 'change', typed: c.typed, hold: c.typed, client: c.client, redirect: c.redirect, resource: c.resource, site: c.site, at: t, used: t, ...pair.keep, old: [] };
      await this.save();
      this.tell({ t: 'linked', app: c.app, agent: c.agent, kind: c.kind, hold: c.typed });
      this.state();
      return pair.give;
    }
    if (b.grant === 'refresh_token') {
      const k = readToken(b.refresh, 'r');
      if (!k) return bad;
      const h = await sha(b.refresh), pair = await this.pair(k.link, k.grant), r = this.rec, g = r && r.grants[k.grant];
      if (!g || g.client !== b.client || g.site !== b.site || (b.resource && b.resource !== g.resource)) return bad;
      /* a refresh token used before: a copy is about, so this app's link ends */
      if (g.old.includes(h) && !(g.old[0] === h && t - (g.turned || 0) < LIMITS.leeway && !g.again)) { delete r.grants[k.grant]; await this.save(); this.lost(); return bad; }
      /* never given out by this grant, or older than those it remembers. Its name is in every token and code, so a right name proves nothing */
      if (g.until < t || (g.rh !== h && !g.old.includes(h))) return bad;
      pair.keep.until = Math.min(pair.keep.until, g.at + LIMITS.oldest);
      /* the one just replaced, once, within the leeway: the app never got its answer, or asked twice at once */
      if (g.rh !== h) { Object.assign(g, { pah: g.ah, pau: Math.min(g.au, t + LIMITS.leeway) }, pair.keep, { old: [h, g.rh, ...g.old.slice(1)].slice(0, 40), again: true, used: t }); await this.save(); return pair.give; }
      g.again = false;
      Object.assign(g, { pah: g.ah, pau: Math.min(g.au, t + LIMITS.leeway) }, pair.keep, { old: [g.rh, ...g.old].slice(0, 40), turned: t, used: t });
      await this.save();
      return pair.give;
    }
    return { error: 'unsupported_grant_type' };
  }
  async pair(link, grant) {
    const access = makeToken('a', link, grant), refresh = makeToken('r', link, grant), t = this.now();
    return { give: { access_token: access, token_type: 'Bearer', expires_in: LIMITS.access / 1000, refresh_token: refresh, scope: 'plan' }, keep: { ah: await sha(access), au: t + LIMITS.access, rh: await sha(refresh), until: t + LIMITS.refresh } };
  }
  lost(why) { if (!this.apps().length) this.tell({ t: 'ended', why: why || 'safety' }); this.state(); }
  async revoke({ token }) {
    const k = readToken(token, 'r') || readToken(token, 'a');
    if (!k) return { ok: true };
    const h = await sha(token), r = this.rec, g = r && r.grants[k.grant];
    /* any token this grant gave out: an app that lost the last answer and then disconnects holds an earlier one */
    if (g && (g.ah === h || g.rh === h || g.pah === h || g.old.includes(h))) { delete r.grants[k.grant]; await this.save(); if (!this.apps().length) this.tell({ t: 'ended', why: 'app' }); this.state(); }
    return { ok: true };
  }

  /* ---- the AI app's side ---- */
  /* whose token it is, and what they may do now. The token is good for one agent's address: at another it is worth nothing */
  async auth({ token, site, agent }, inner) {
    const k = readToken(token, 'a');
    if (!k) return { ok: false };
    const h = await sha(token), g = this.rec && this.rec.grants[k.grant], t = this.now();
    if (!g || !(g.ah === h && g.au >= t || g.pah === h && g.pau >= t) || g.until < t || g.site !== site || g.agent !== agent) return { ok: false };
    this.looks = (this.looks || []).filter(x => t - x < 60e3);
    if (!inner) {
      const D = this.look(), over = D.n >= LIMITS.looksDay;
      if (over || this.looks.length >= LIMITS.looks) {
        /* an AI in a loop: refusing it still costs the site a request each time, so after enough of them it is disconnected */
        if (++D.no >= LIMITS.deaf) { delete this.rec.grants[k.grant]; D.no = 0; await this.save(); this.tell({ t: 'cut', app: g.app }); this.lost('busy'); return { ok: false }; }
        return { ok: false, slow: over ? 3600 : 60 };
      }
      this.looks.push(t);
      D.n++;
      const s = this.socks().find(x => x.a.ok);
      if (s) s.ws.serializeAttachment({ ...s.a, look: D });
      if (D.n % 50 === 0) { this.rec.look = D; await this.save(); }
    }
    const a = this.rec.agents[g.agent];
    if (!a) return { ok: false };
    if (t - g.used > 3600e3) { g.used = t; await this.save(); }
    return { ok: true, who: { agent: a.slug, name: a.name, perm: lower(a.perm, g.cap), disc: a.disc, app: g.app, conn: g.conn, hold: !!g.hold } };
  }
  /* the day's requests of any kind: {day, n, no}, no being those refused. On the tab's line while there is one, and written at every fiftieth */
  look() {
    const day = new Date(this.now()).toISOString().slice(0, 10);
    if (!this.lk || this.lk.day !== day) this.lk = { day, n: 0, no: 0 };
    for (const x of [this.rec && this.rec.look, ...this.socks().map(s => s.a.look)]) if (x && x.day === day && x.n > this.lk.n) this.lk.n = x.n;
    return this.lk;
  }
  /* counted exactly here. While a tab is open the day's count rides on its socket, which outlives a sleep of this object and costs no write */
  count() {
    const t = this.now(), day = new Date(t).toISOString().slice(0, 10), s = this.sharing(), a = s && s.a;
    this.minute = this.minute.filter(x => t - x < 60e3);
    if (this.minute.length >= LIMITS.perMinute) return 'minute';
    if (this.today !== day) { this.today = day; this.dayN = 0; }
    this.dayN = Math.max(this.dayN || 0, a && a.day === day ? a.n || 0 : 0, this.rec && this.rec.day === day ? this.rec.n || 0 : 0);
    if (this.dayN >= LIMITS.perDay) return 'day';
    this.minute.push(t);
    this.dayN++;
    if (s) s.ws.serializeAttachment({ ...a, day, n: this.dayN });
    if (this.rec && this.dayN % 20 === 0) { this.rec.day = day; this.rec.n = this.dayN; this.ctx.waitUntil(this.save()); }
    return '';
  }
  async call({ token, site, agent, tool, args }) {
    const { ok, who } = await this.auth({ token, site, agent }, true);
    if (!ok) return { code: 'token' };
    if (!mayTool(who, tool)) return { code: 'perm' };
    if (who.hold) return { code: 'hold' };
    const over = this.count();
    if (over) return { code: over };
    if (this.wait.size + this.backers.size >= LIMITS.waiting) return { code: 'busy' };
    let s = this.sharing();
    if (!s && this.now() - this.dropped < 60e3) { await this.back(); s = this.sharing(); }
    if (!s) return { code: this.socks().some(x => x.a.ok) ? 'paused' : 'closed' };
    return this.ask(s, tool, args, who);
  }
  back() {
    return new Promise(res => { const f = () => { clearTimeout(t); this.backers.delete(f); res(); }, t = setTimeout(f, LIMITS.back); this.backers.add(f); });
  }
  ask(s, tool, args, who) {
    return new Promise(res => {
      const id = crypto.randomUUID(), w = { ws: s.ws, tab: s.a.tab, conn: who.conn, msg: { t: 'call', id, tool, args, who } };
      let t = setTimeout(() => w.done({ code: 'asleep' }), LIMITS.ack), had = false;
      w.ack = () => { if (had) return; had = true; clearTimeout(t); t = setTimeout(() => w.done({ code: 'late' }), LIMITS.work); };
      w.done = r => { clearTimeout(t); this.wait.delete(id); res(r); };
      this.wait.set(id, w);
      this.send(s.ws, w.msg);
    });
  }
}
