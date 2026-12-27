/* AI Connector: the link object (a Durable Object, one for each linked browser), where a request from a person's AI and the StoreyBook tab they have
   open meet. It passes messages on and keeps no plan: what goes through is held in memory while it passes and is never written.
   What it stores: hashes of codes and tokens with their expiry, for each sign-in the secret its refresh tokens are sealed with (as it is; it signs nobody in, since the
   token's own hash must fit too), the AI's client id and return address, the name of each connected AI, when it was last used and how much it asked today, and the
   person's agents (name, what each may do, its disciplines). Nothing of a plan. What an agent may do is read here at every call, so a change in StoreyBook counts at once.

   The same class has two small jobs under other names, so that one binding is enough:
     code:<hash of the 8 letters>   which link those letters belong to, for 10 minutes
     rate:<hash of an address>      how many codes, identity documents, lines and openings came from there in the last minute and hour (numbers only); rate:codes for the
                                    whole site, rate:<hash of a link's name> for one link

   Requests come from service.js through the binding, never from outside:
     POST /auth /call /approve /token /revoke /put /take /drop /few    JSON in, JSON out
     GET  /live   the tab's WebSocket. It must show the browser's link key, whose hash is this object's name, in the request that opens it (as a WebSocket protocol,
                  the one header a page can set), so nobody else gets a line at all

   Messages to the tab:   state, code, linked, ended, cut {app}, call {id, tool, args, who}, refused
   Messages from the tab: hello {tab, share, agents}, open {other, agents}, shut, share {on, take}, end, ack {id}, result {id, text, err},
                          agents {list}, unagent {slug}, unlink {conn}, cap {conn, on}, allow {conn} */
import { LIMITS, sha, json, newCode, makeToken, readToken, makeRefresh, readRefresh, seal, random, s256, isKey, keyOf, PROTO } from './common.js';
import { isAgent, agentOf, cleanAgent, mayTool, lower } from './agents.js';

const EMPTY = () => ({ open: 0, other: false, code: '', grants: {}, codes: {}, agents: {} });
const hexId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');

export class Link {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.wait = new Map();   /* calls handed to a tab and not answered yet */
    this.dropped = 0;        /* when a sharing tab last lost its line */
    this.lately = new Map();   /* each AI's requests and calls in the last minute */
    this.due = 0;            /* when the alarm is set for */
    this.backers = new Set();
    this.said = new Set();   /* whose daily limit the tab was told of, since this object woke */
    ctx.blockConcurrencyWhile(async () => {
      this.rec = (await ctx.storage.get('link')) || null;
      this.small = (await ctx.storage.get('small')) || null;
      this.times = (await ctx.storage.get('times')) || null;
      this.due = (await ctx.storage.getAlarm()) || 0;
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
      /* one at a time: two renewals of one token at once must see each other */
      case 'token': return json(await (this.turn = (this.turn || Promise.resolve()).catch(() => {}).then(() => this.token(b))));
      case 'revoke': return json(await this.revoke(b));
      case 'put': this.small = { link: b.link, until: b.until }; await this.ctx.storage.put('small', this.small); this.due = 0; await this.wake(b.until); return json({ ok: true });
      case 'take': { const s = this.small; if (!s) return json({}); this.small = null; await this.ctx.storage.deleteAll(); return json(s.until > this.now() ? { link: s.link } : {}); }
      case 'drop': if (this.small) { this.small = null; await this.ctx.storage.deleteAll(); } return json({ ok: true });
      case 'few': return json(await this.few(b.kind, b.by));
      default: return json({ error: 'no such request' }, 404);
    }
  }

  /* ---- one more of a kind? {ok, tight, m, h}: tight, that the whole site's figure is passed; m and h, how many in this minute and hour. by: how many times the figure.
     Two numbers and when each began, kept in storage: this object is dropped when idle, and a count in memory would start again after each pause ---- */
  async few(kind, by) {
    const lim = kind === 'codes' ? LIMITS.codes : Object.prototype.hasOwnProperty.call(LIMITS.few, kind) ? LIMITS.few[kind] : null, t = this.now(), x = by > 1 ? by : 1;
    if (!lim) return { ok: false };
    const all = this.times = this.times || {}, c = all[kind] = all[kind] || { m: t, mn: 0, h: t, hn: 0 };
    if (t - c.m >= 60e3) { c.m = t; c.mn = 0; }
    if (t - c.h >= 3600e3) { c.h = t; c.hn = 0; }
    const over = c.mn >= lim[0] * x || c.hn >= lim[1] * x;
    if (over && kind !== 'codes') return { ok: false };
    c.mn++; c.hn++;
    /* every try of letters is written. Lines are many and worth less: the first, then once they pause for a moment */
    if (kind !== 'line' && kind !== 'lineOf') await this.ctx.storage.put('times', all);
    else if (c.hn === 1) await this.ctx.storage.put('times', all);
    else if (!this.later) { this.later = true; this.ctx.waitUntil(new Promise(res => setTimeout(() => { this.later = false; res(this.times && this.ctx.storage.put('times', this.times)); }, 1500))); }
    await this.wake(t + 3600e3);
    return { ok: true, tight: over, m: c.mn, h: c.hn };
  }

  /* the alarm costs a write, so it is only set when it must ring sooner than it will: one that rings too early looks again and sets the next */
  async wake(at) { if (this.due && this.due <= at) return; this.due = at; await this.ctx.storage.setAlarm(at); }

  /* ---- what is stored ---- */
  async save() {
    const r = this.rec, t = this.now();
    if (!r) return;
    for (const h in r.codes) if (r.codes[h].forget < t) delete r.codes[h];
    for (const g in r.grants) if (r.grants[g].until < t) delete r.grants[g];
    if (r.open && r.open <= t) { r.open = 0; r.other = false; r.code = ''; }
    const ends = [r.open, ...Object.values(r.codes).map(c => c.forget), ...Object.values(r.grants).map(g => g.until)].filter(Boolean);
    if (!ends.length) { this.rec = null; this.due = 0; await this.ctx.storage.deleteAll(); try { await this.ctx.storage.deleteAlarm(); } catch (e) {} return; }
    await this.ctx.storage.put('link', r);
    await this.wake(Math.min(...ends) + 1000);
  }
  async alarm() {
    this.due = 0;
    if (this.times) {
      const t = this.now(), last = Math.max(0, ...Object.values(this.times).map(c => c.h + 3600e3));
      if (last <= t) { this.times = null; await this.ctx.storage.deleteAll(); } else await this.wake(last);
      return;
    }
    if (this.small) { if (this.small.until <= this.now()) { this.small = null; await this.ctx.storage.deleteAll(); } return; }
    const t = this.now(), G = this.rec ? Object.values(this.rec.grants) : [];
    await this.save();
    if (G.length && !this.apps().length) this.tell({ t: 'ended', why: G.some(g => t - g.at >= LIMITS.oldest) ? 'old' : 'unused' });
    this.state();
  }
  apps() { const t = this.now(); return this.rec ? Object.values(this.rec.grants).filter(g => g.until > t).map(g => ({ conn: g.conn, name: g.app, kind: g.kind, agent: g.agent, cap: g.cap, typed: !!g.typed, hold: !!g.hold, at: g.at, used: g.used, ...(this.full(g) ? { full: this.tally().day } : {}) })) : []; }
  /* has it, or its link, had all it may ask today? The tab tells the person so, by name and with the hour it starts again */
  full(g) { const L = this.tally(), n = L.a[g.conn] || [0, 0, 0]; return !g.hold && (L.all >= LIMITS.linkDay || n[0] >= LIMITS.looksDay || n[2] >= LIMITS.perDay); }
  fullSaid(conn) { const k = this.tally().day + conn; if (this.said.has(k)) return; if (this.said.size > 60) this.said.clear(); this.said.add(k); this.state(); }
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
  async live(request) {
    if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return json({ error: 'a WebSocket is needed' }, 426);
    /* the name of a link is no secret, since it is in every token. The key is: only the person's own browser gets a line */
    const link = request.headers.get('x-link'), key = keyOf(request), t = this.now();
    if (!isKey(key) || (await sha(key)) !== link) return json({ error: 'wrong key' }, 403);
    for (const s of this.socks()) if (!s.a.ok && t - (s.a.at || 0) > LIMITS.hello) this.close(s.ws, 4002, 'said nothing');
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ ok: false, at: t, link, from: request.headers.get('x-from') || '' });
    /* the wait is handed to the runtime, or it may put this object to sleep with the line still open */
    this.ctx.waitUntil(new Promise(res => setTimeout(() => { const a = server.deserializeAttachment() || {}; if (!a.ok && !a.gone) this.close(server, 4002, 'said nothing'); res(); }, LIMITS.hello)));
    return new Response(null, { status: 101, webSocket: client, headers: { 'sec-websocket-protocol': PROTO } });
  }
  close(ws, code, why) { try { ws.close(code, why); } catch (e) {} }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 2 * LIMITS.out) return this.close(ws, 1009, 'too long');
    let m;
    try { m = JSON.parse(raw); } catch (e) { return this.close(ws, 1003, 'not JSON'); }
    if (!m || typeof m !== 'object') return this.close(ws, 1003, 'not JSON');
    let a = ws.deserializeAttachment() || {};
    if (a.ok && (m.t === 'ack' || m.t === 'result') && (this.wait.get(m.id) || {}).ws === ws) { const w = this.wait.get(m.id); if (m.t === 'ack') w.ack(); else w.done({ text: String(m.text || '').slice(0, LIMITS.out), err: !!m.err, ...(Array.isArray(m.took) ? { took: m.took.filter(x => typeof x === 'string').slice(0, 20).map(x => x.slice(0, 40)) } : {}) }); return; }
    if (a.gone) return;
    /* everything else is counted, on the line itself, which outlives a sleep of this object */
    const t = this.now(), c = a.c || { m: t, n: 0, h: t, k: 0 };
    if (t - c.m >= 60e3) { c.m = t; c.n = 0; }
    if (t - c.h >= 3600e3) { c.h = t; c.k = 0; }
    c.n++; c.k++;
    ws.serializeAttachment(a = { ...a, c });
    if (c.n > LIMITS.says || c.k > LIMITS.saysHour) { this.gone(ws); ws.serializeAttachment({ ...a, ok: false, share: false, gone: true }); return this.close(ws, 4008, 'too many messages'); }
    if (!a.ok) {
      if (m.t !== 'hello') return this.close(ws, 4002, 'no hello');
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
    if (m.t === 'allow') { for (const [k, g] of G) if (g.conn === m.conn && g.hold) { g.hold = false; this.fresh(g.conn); for (const [j, o] of G) if (j !== k && o.typed && this.alike(o, g)) delete r.grants[j]; } } else if (m.t === 'cap') { for (const [, g] of G) if (g.conn === m.conn) g.cap = m.on ? 'change' : 'read'; } else {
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
    ws.serializeAttachment({ ok: true, link: a.link, from: a.from, c: a.c, look: this.lk || (old && old.a.look), tab, share });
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
    ws.serializeAttachment({ ...a, share: on });
    if (!on) for (const w of [...this.wait.values()]) if (w.ws === ws) w.done({ code: 'stopped' });
    this.state();
    if (on) for (const f of [...this.backers]) f();
  }
  /* "Connect an AI" was pressed: for 10 minutes a sign-in page may link to this browser. other: the person said it is an AI that is not on the list, the only time an
     address StoreyBook does not know may ask */
  async open(ws, a, m) {
    /* each writes, so only so many: from this link, and, a much higher figure, from one address, which many people may share. The address's hash came with the line */
    if (!(await this.dir('rate:' + (await sha('link:' + a.link)), 'few', { kind: 'openOf' })).ok) return this.send(ws, { t: 'refused', why: 'opens' });
    if (!(await this.dir('rate:' + (a.from || 'here'), 'few', { kind: 'open' })).ok) return this.send(ws, { t: 'refused', why: 'many' });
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
    this.due = 0;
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
    if (a.ok) {
      ws.serializeAttachment({ ...a, ok: false, gone: true, share: false });
      /* the day's counts rode on this line: the next one takes them on, or they are written */
      if (a.look && this.rec) { this.tally(a.look); this.keep(); }
      this.state();
    }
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
      const h = await sha(b.code), proof = await s256(b.verifier), secret = random(), pair = await this.pair(k.link, k.grant, 1, secret), r = this.rec, c = r && r.codes[h];
      if (!c) return bad;
      /* a code used twice: whoever has it, nothing given out for it may live on */
      if (c.used) { const had = !!r.grants[c.grant]; delete r.grants[c.grant]; await this.save(); if (had) this.lost(); return bad; }
      if (c.until < t || c.client !== b.client || c.redirect !== b.redirect || c.challenge !== proof || c.site !== b.site || b.resource && b.resource !== c.resource || !r.agents[c.agent]) { c.used = true; await this.save(); return bad; }
      c.used = true;
      const was = c.typed ? null : this.same(c);
      if (!was && this.apps().length >= LIMITS.apps) { await this.save(); return bad; }
      if (was) delete r.grants[was[0]];
      r.grants[k.grant] = { conn: was ? was[1].conn : hexId(), app: c.app, kind: c.kind, agent: c.agent, cap: was ? was[1].cap : c.kind === 'unknown' || c.typed ? 'read' : 'change', typed: c.typed, hold: c.typed, client: c.client, redirect: c.redirect, resource: c.resource, site: c.site, at: t, used: t, secret, step: 1, until: t + LIMITS.refresh, turned: 0, rh: [pair.rh], acc: [pair.acc], rn: [t, 0, t, 0] };
      await this.save();
      this.tell({ t: 'linked', app: c.app, agent: c.agent, kind: c.kind, hold: c.typed });
      this.state();
      return pair.give;
    }
    if (b.grant === 'refresh_token') {
      const k = readRefresh(b.refresh);
      if (!k) return bad;
      const h = await sha(b.refresh), r = this.rec, g = r && r.grants[k.grant];
      if (!g || g.client !== b.client || g.site !== b.site || (b.resource && b.resource !== g.resource)) return bad;
      /* never given out by this sign-in. Its name is in every token and code, so a right name proves nothing, and what is made up ends nothing */
      if ((await seal(g.secret, k.body)) !== k.seal || r.grants[k.grant] !== g) return bad;
      /* one of the step before, for a moment more: the app never got its answer, or asked twice at once. It gets another answer of the same step */
      const again = k.step === g.step - 1 && t - g.turned < LIMITS.leeway;
      /* told to wait here, and it did: that is no copy. It gets nothing, and the sign-in lives on */
      if (k.step < g.step && !again && g.told && g.told[h] > t) return bad;
      /* given out, and replaced since: a copy is about, so this app's link ends, however long ago it was */
      if (k.step < g.step && !again) { delete r.grants[k.grant]; await this.save(); this.lost(); return bad; }
      if (g.until < t || (!again && !g.rh.includes(h))) return bad;
      /* each costs a write, and a thief would use them to stay ahead */
      const n = g.rn;
      if (t - n[0] >= 60e3) { n[0] = t; n[1] = 0; }
      if (t - n[2] >= 86400e3) { n[2] = t; n[3] = 0; }
      if (n[3] >= LIMITS.renew[1]) return this.later(g, h, 3600);
      /* never longer than it takes: a token of the step before is good for a moment only */
      if (again && (n[1] >= LIMITS.renew[0] || g.rh.length >= LIMITS.twins)) return this.later(g, h, LIMITS.soon);
      if (n[1] >= LIMITS.renew[0]) return this.later(g, h, Math.max(1, Math.ceil((n[0] + 60e3 - t) / 1000)));
      n[1]++; n[3]++;
      const step = again ? g.step : g.step + 1, pair = await this.pair(k.link, k.grant, step, g.secret);
      /* the person ended it meanwhile */
      if (this.rec !== r || r.grants[k.grant] !== g) return bad;
      /* a new step: what was given out for the one before is good for a moment more. A second answer of the same step: either may be used, until one of them is */
      if (!again) { g.step = step; g.turned = t; g.rh = []; g.acc = g.acc.map(x => [x[0], Math.min(x[1], t + LIMITS.leeway)]); }
      g.rh.push(pair.rh);
      g.acc = g.acc.filter(x => x[1] >= t).concat([pair.acc]).slice(-2 * LIMITS.twins);
      g.until = Math.min(t + LIMITS.refresh, g.at + LIMITS.oldest);
      g.used = t;
      await this.save();
      return pair.give;
    }
    return { error: 'unsupported_grant_type' };
  }
  /* told to wait. It is remembered which token was told, since by the time it comes again another may have been renewed in its place */
  async later(g, h, slow) {
    const t = this.now(), T = g.told = g.told || {}, need = t + slow * 1000;
    for (const x in T) if (T[x] <= t) delete T[x];
    if (!(T[h] > need + LIMITS.told / 2)) { T[h] = need + LIMITS.told; const L = Object.keys(T); if (L.length > 12) delete T[L[0]]; await this.save(); }
    return { error: 'slow_down', slow };
  }
  async pair(link, grant, step, secret) {
    const access = makeToken('a', link, grant), refresh = await makeRefresh(link, grant, step, secret), t = this.now();
    return { give: { access_token: access, token_type: 'Bearer', expires_in: LIMITS.access / 1000, refresh_token: refresh, scope: 'plan' }, rh: await sha(refresh), acc: [await sha(access), t + LIMITS.access] };
  }
  lost(why) { if (!this.apps().length) this.tell({ t: 'ended', why: why || 'safety' }); this.state(); }
  async revoke({ token }) {
    const f = readRefresh(token), k = f || readToken(token, 'a');
    if (!k) return { ok: true };
    const h = await sha(token), r = this.rec, g = r && r.grants[k.grant];
    /* any token this sign-in gave out: an app that lost the last answer and then disconnects holds an earlier one */
    if (g && (f ? (await seal(g.secret, f.body)) === f.seal : g.acc.some(x => x[0] === h))) { delete r.grants[k.grant]; await this.save(); if (!this.apps().length) this.tell({ t: 'ended', why: 'app' }); this.state(); }
    return { ok: true };
  }

  /* ---- the AI app's side ---- */
  /* whose token it is, and what they may do now. The token is good for one agent's address: at another it is worth nothing */
  async auth({ token, site, agent }, inner) {
    const k = readToken(token, 'a');
    if (!k) return { ok: false };
    const h = await sha(token), g = this.rec && this.rec.grants[k.grant], t = this.now();
    if (!g || !g.acc.some(x => x[0] === h && x[1] >= t) || g.until < t || g.site !== site || g.agent !== agent) return { ok: false };
    if (!inner) {
      const no = this.look(g);
      if (no) {
        /* an AI in a loop: refusing it still costs the site a request each time, so after enough refusals of its own it is disconnected. Never for what the others did */
        if (no.cut) { delete this.rec.grants[k.grant]; await this.save(); this.tell({ t: 'cut', app: g.app }); this.lost('busy'); return { ok: false }; }
        if (no.write) await this.save();
        return { ok: false, slow: no.slow };
      }
      if (this.mine(g.conn)[0] % 50 === 0 || (g.hold && !this.socks().some(s => s.a.ok))) await this.save();
    }
    const a = this.rec.agents[g.agent];
    if (!a) return { ok: false };
    if (t - g.used > 3600e3) { g.used = t; await this.save(); }
    return { ok: true, who: { agent: a.slug, name: a.name, perm: lower(a.perm, g.cap), disc: a.disc, app: g.app, conn: g.conn, hold: !!g.hold } };
  }
  /* ---- the day's counts: {day, all, a: {connection: [requests, refused, calls]}}. Each AI has its own, so none can use up another's or get it disconnected; all is the link's
     together. While a tab is open they ride on its line, which outlives a sleep of this object and costs no write; every fiftieth is written too. With no tab open they are
     written: at once for an AI that waits for Allow, for the others a moment after the first request of a burst, which is before this object can sleep ---- */
  tally(more) {
    const day = new Date(this.now()).toISOString().slice(0, 10);
    if (this.lk && this.lk.day === day) return this.lk;
    const L = this.lk = { day, all: 0, a: {} };
    for (const x of [more, this.rec && this.rec.look, ...this.socks().map(s => s.a.look)]) if (x && x.day === day) { L.all = Math.max(L.all, x.all); for (const c in x.a) L.a[c] = (L.a[c] || [0, 0, 0]).map((n, i) => Math.max(n, x.a[c][i])); }
    return L;
  }
  mine(conn) {
    const L = this.tally();
    if (!L.a[conn]) { const on = new Set(this.rec ? Object.values(this.rec.grants).map(g => g.conn) : []); for (const c in L.a) if (!on.has(c)) delete L.a[c]; L.a[conn] = [0, 0, 0]; }
    return L.a[conn];
  }
  keep(every) {
    const L = this.lk;
    let n = 0;
    if (this.rec) this.rec.look = L;
    for (const s of this.socks()) if (s.a.ok) { n++; s.ws.serializeAttachment({ ...s.a, look: L }); if (!every) break; }
    if (!n) this.soon();
    return n > 0;
  }
  /* one write for all that comes in the next moment. The wait is handed to the runtime, so this object does not sleep before it is done */
  soon() {
    if (this.noting) return;
    this.noting = true;
    this.ctx.waitUntil(new Promise(res => setTimeout(() => { this.noting = false; res(this.rec && this.ctx.storage.put('link', this.rec)); }, 1500)));
  }
  /* the person allowed it: what it asked while it waited is not held against it */
  fresh(conn) { this.mine(conn).fill(0); this.keep(true); }
  minute(conn, what) { const t = this.now(), k = what + conn, L = (this.lately.get(k) || []).filter(x => t - x < 60e3); this.lately.set(k, L); if (this.lately.size > 60) for (const [q, v] of this.lately) if (!v.length && q !== k) this.lately.delete(q); return L; }
  /* one more request of any kind from this AI: null when it is within its own day and minute, or {slow: seconds, cut} */
  look(g) {
    const n = this.mine(g.conn), L = this.lk, M = this.minute(g.conn, 'l'), day = n[0] >= (g.hold ? LIMITS.holdDay : LIMITS.looksDay);
    if (day || M.length >= LIMITS.looks) { n[1]++; this.keep(); if (day && !g.hold) this.fullSaid(g.conn); return { cut: n[1] >= (g.hold ? LIMITS.holdDeaf : LIMITS.deaf), slow: day ? 3600 : 60, write: n[1] % 50 === 0 }; }
    /* the link's own limit is nobody's in particular, so it slows. Only one that goes on all the same, twice as long as past a limit of its own, is taken for a loop and disconnected:
       each refusal costs the site a request. One that is not allowed yet is not counted in it */
    if (!g.hold) { if (L.all >= LIMITS.linkDay) { n[1]++; this.keep(); this.fullSaid(g.conn); return { cut: n[1] >= 2 * LIMITS.deaf, slow: 3600, write: n[1] % 50 === 0 }; } L.all++; }
    M.push(this.now());
    n[0]++;
    this.keep();
    return null;
  }
  /* and one more call to the tab */
  count(conn) {
    const n = this.mine(conn), M = this.minute(conn, 'c');
    if (M.length >= LIMITS.perMinute) return 'minute';
    if (n[2] >= LIMITS.perDay) { this.fullSaid(conn); return 'day'; }
    M.push(this.now());
    n[2]++;
    this.keep();
    return '';
  }
  async call({ token, site, agent, tool, args }) {
    const { ok, who } = await this.auth({ token, site, agent }, true);
    if (!ok) return { code: 'token' };
    if (!mayTool(who, tool)) return { code: 'perm' };
    if (who.hold) return { code: 'hold' };
    const over = this.count(who.conn);
    if (over) return { code: over };
    if (this.wait.size + this.backers.size >= LIMITS.waitingAll || [...this.wait.values()].filter(w => w.conn === who.conn).length >= LIMITS.waiting) return { code: 'busy' };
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
