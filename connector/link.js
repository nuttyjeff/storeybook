/* StoreyBook connector: the link object (a Durable Object, one for each linked browser), where a request from the person's Claude and the StoreyBook tab they have
   open meet. It passes messages on and keeps no plan: what goes through is held in memory while it passes and is never written.
   What it stores: hashes of codes and tokens with their expiry, the name of the linked app and when it was last used. Nothing else.

   The same class has two small jobs under other names, so that one binding is enough:
     code:<hash of the 8 letters>   which link those letters belong to, for 10 minutes
     rate:<hash of an address>      how many codes were tried from there in the last minute (memory only)

   Requests come from service.js through the binding, never from outside:
     POST /auth /call /approve /token /revoke /put /take /drop /hit    JSON in, JSON out
     GET  /live   the tab's WebSocket. Its first message must be the browser's link key, whose hash is this object's name

   Messages to the tab:   state, code, linked, ended, call {id, tool, args}, refused
   Messages from the tab: hello {key, tab, share}, open, shut, share {on, take}, end, ack {id}, result {id, text, err} */
import { LIMITS, sha, json, newCode, makeToken, readToken, s256, isKey } from './common.js';

const EMPTY = () => ({ open: 0, code: '', grants: {}, codes: {}, day: '', n: 0 });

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
      case 'hit': return json(this.hit(b));
      default: return json({ error: 'no such request' }, 404);
    }
  }

  /* ---- codes tried from one address, and from one sign-in page ---- */
  hit({ page }) {
    const t = this.now();
    this.tries = (this.tries || []).filter(x => t - x.t < LIMITS.open);
    const last = this.tries.filter(x => t - x.t < 60e3).length, same = this.tries.filter(x => x.page === page).length;
    if (last >= LIMITS.triesPerMinute || same >= LIMITS.triesPerPage) return { ok: false, page: same >= LIMITS.triesPerPage };
    this.tries.push({ t, page });
    return { ok: true };
  }

  /* ---- what is stored ---- */
  async save() {
    const r = this.rec, t = this.now();
    if (!r) return;
    for (const h in r.codes) if (r.codes[h].forget < t) delete r.codes[h];
    for (const g in r.grants) if (r.grants[g].until < t) delete r.grants[g];
    if (r.open && r.open <= t) { r.open = 0; r.code = ''; }
    const ends = [r.open, ...Object.values(r.codes).map(c => c.forget), ...Object.values(r.grants).map(g => g.until)].filter(Boolean);
    if (!ends.length) { this.rec = null; await this.ctx.storage.deleteAll(); try { await this.ctx.storage.deleteAlarm(); } catch (e) {} return; }
    await this.ctx.storage.put('link', r);
    await this.ctx.storage.setAlarm(Math.min(...ends) + 1000);
  }
  async alarm() {
    if (this.small) { if (this.small.until <= this.now()) { this.small = null; await this.ctx.storage.deleteAll(); } return; }
    const had = this.apps().length;
    await this.save();
    if (had && !this.apps().length) this.tell({ t: 'ended', why: 'unused' });
    this.state();
  }
  apps() { const t = this.now(); return this.rec ? Object.values(this.rec.grants).filter(g => g.until > t).map(g => ({ name: g.app, at: g.at, used: g.used })) : []; }

  /* ---- the tab's side ---- */
  socks() { return this.ctx.getWebSockets().map(ws => ({ ws, a: ws.deserializeAttachment() || {} })); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
  sharing() { return this.socks().find(s => s.a.ok && s.a.share) || null; }
  tell(m) { for (const s of this.socks()) if (s.a.ok) this.send(s.ws, m); }
  state(only) {
    const S = this.socks().filter(s => s.a.ok), on = S.find(s => s.a.share), t = this.now();
    for (const s of S) if (!only || s.ws === only) this.send(s.ws, { t: 'state', apps: this.apps(), open: this.rec && this.rec.open > t ? this.rec.open : 0, share: !on ? 'none' : on.ws === s.ws ? 'you' : 'other' });
  }
  live(request) {
    if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return json({ error: 'a WebSocket is needed' }, 426);
    const link = request.headers.get('x-link'), t = this.now();
    for (const s of this.socks()) if (!s.a.ok && t - (s.a.at || 0) > LIMITS.hello) this.close(s.ws, 4002, 'no key');
    const S = this.socks();
    if (S.filter(s => !s.a.ok).length >= LIMITS.sockets + 1) return json({ error: 'busy' }, 429);
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ ok: false, at: t, link });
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
    const a = ws.deserializeAttachment() || {};
    if (!a.ok) {
      if (m.t !== 'hello' || !isKey(m.key) || (await sha(m.key)) !== a.link) return this.close(ws, 4003, 'wrong key');
      return this.hello(ws, a, m);
    }
    if (m.t === 'ack') { const w = this.wait.get(m.id); if (w && w.ws === ws) w.ack(); return; }
    if (m.t === 'result') { const w = this.wait.get(m.id); if (w && w.ws === ws) w.done({ text: String(m.text || '').slice(0, LIMITS.out), err: !!m.err }); return; }
    if (m.t === 'open') return this.open(ws, a);
    if (m.t === 'shut') return this.shut();
    if (m.t === 'share') return this.share(ws, a, !!m.on, !!m.take);
    if (m.t === 'end') return this.end('you');
  }
  hello(ws, a, m) {
    const tab = String(m.tab || '').slice(0, 40), S = this.socks().filter(s => s.a.ok && s.ws !== ws);
    /* the same tab again (a reload, or its line came back): the old line goes, and what it was sharing carries on here */
    const old = S.find(s => s.a.tab === tab);
    if (old) { old.ws.serializeAttachment({ ...old.a, share: false, ok: false, gone: true }); this.close(old.ws, 4001, 'opened again'); }
    const rest = S.filter(s => s !== old);
    if (rest.length >= LIMITS.sockets) { this.send(ws, { t: 'refused', why: 'tabs' }); return this.close(ws, 4004, 'too many tabs'); }
    const share = !!m.share && !rest.some(s => s.a.share);
    ws.serializeAttachment({ ok: true, link: a.link, tab, share, n: (old && old.a.n) || 0, day: (old && old.a.day) || '' });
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
  /* "Link Claude" was pressed: for 10 minutes a sign-in page may link to this browser */
  async open(ws, a) {
    const code = newCode(), h = await sha(code), until = this.now() + LIMITS.open;
    const r = this.rec = this.rec || EMPTY(), was = r.code;
    r.open = until; r.code = h;
    await this.save();
    if (was) await this.dir('code:' + was, 'drop', {});
    await this.dir('code:' + h, 'put', { link: a.link, until });
    this.send(ws, { t: 'code', code, until });
    this.state();
  }
  /* the person stopped waiting: the opening and its letters go */
  async shut() {
    const r = this.rec, was = r && r.code;
    if (r) { r.open = 0; r.code = ''; await this.save(); }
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
  async approve({ key, link, client, redirect, challenge, resource, site, app }) {
    if (key != null && (!isKey(key) || (await sha(key)) !== link)) return { error: 'key' };
    const grant = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join(''), code = makeToken('c', link, grant), h = await sha(code), t = this.now();
    const r = this.rec;
    if (!r || r.open <= t) return { error: 'shut' };
    const was = r.code;
    r.open = 0; r.code = '';
    r.codes[h] = { grant, client, redirect, challenge, resource, site, app, until: t + LIMITS.authCode, forget: t + LIMITS.open };
    await this.save();
    if (was) await this.dir('code:' + was, 'drop', {});
    this.state();
    return { code };
  }
  async token(b) {
    const t = this.now(), bad = { error: 'invalid_grant' };
    if (b.grant === 'authorization_code') {
      const k = readToken(b.code, 'c');
      if (!k) return bad;
      const h = await sha(b.code), proof = await s256(b.verifier), pair = await this.pair(k.link, k.grant), r = this.rec, c = r && r.codes[h];
      if (!c) return bad;
      /* a code used twice: whoever has it, nothing given out for it may live on */
      if (c.used) { const had = !!r.grants[c.grant]; delete r.grants[c.grant]; await this.save(); if (had) this.lost(); return bad; }
      if (c.until < t || c.client !== b.client || c.redirect !== b.redirect || c.challenge !== proof || c.site !== b.site || (b.resource && b.resource !== c.resource)) { c.used = true; await this.save(); return bad; }
      c.used = true;
      /* five apps at most: the one unused the longest makes room */
      const G = Object.entries(r.grants).sort((x, y) => x[1].used - y[1].used);
      while (G.length >= LIMITS.apps) delete r.grants[G.shift()[0]];
      r.grants[k.grant] = { app: c.app, client: c.client, site: c.site, at: t, used: t, ...pair.keep, old: [] };
      await this.save();
      this.tell({ t: 'linked', app: c.app });
      this.state();
      return pair.give;
    }
    if (b.grant === 'refresh_token') {
      const k = readToken(b.refresh, 'r');
      if (!k) return bad;
      const h = await sha(b.refresh), pair = await this.pair(k.link, k.grant), r = this.rec, g = r && r.grants[k.grant];
      if (!g || g.client !== b.client || g.site !== b.site) return bad;
      /* a refresh token used before: a copy is about, so this app's link ends */
      if (g.old.includes(h)) { delete r.grants[k.grant]; await this.save(); this.lost(); return bad; }
      if (g.rh !== h || g.until < t) return bad;
      Object.assign(g, pair.keep, { old: [g.rh, ...g.old].slice(0, 40), used: t });
      await this.save();
      return pair.give;
    }
    return { error: 'unsupported_grant_type' };
  }
  async pair(link, grant) {
    const access = makeToken('a', link, grant), refresh = makeToken('r', link, grant), t = this.now();
    return { give: { access_token: access, token_type: 'Bearer', expires_in: LIMITS.access / 1000, refresh_token: refresh, scope: 'plan' }, keep: { ah: await sha(access), au: t + LIMITS.access, rh: await sha(refresh), until: t + LIMITS.refresh } };
  }
  lost() { if (!this.apps().length) this.tell({ t: 'ended', why: 'safety' }); this.state(); }
  async revoke({ token }) {
    const k = readToken(token, 'r') || readToken(token, 'a');
    if (!k) return { ok: true };
    const h = await sha(token), r = this.rec, g = r && r.grants[k.grant];
    if (g && (g.ah === h || g.rh === h)) { delete r.grants[k.grant]; await this.save(); if (!this.apps().length) this.tell({ t: 'ended', why: 'app' }); this.state(); }
    return { ok: true };
  }

  /* ---- the AI app's side ---- */
  async auth({ token, site }) {
    const k = readToken(token, 'a');
    if (!k) return { ok: false };
    const h = await sha(token), g = this.rec && this.rec.grants[k.grant], t = this.now();
    if (!g || g.ah !== h || g.au < t || g.until < t || g.site !== site) return { ok: false };
    if (t - g.used > 3600e3) { g.used = t; await this.save(); }
    return { ok: true };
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
  async call({ token, site, tool, args }) {
    if (!(await this.auth({ token, site })).ok) return { code: 'token' };
    const over = this.count();
    if (over) return { code: over };
    if (this.wait.size + this.backers.size >= LIMITS.waiting) return { code: 'busy' };
    let s = this.sharing();
    if (!s && this.now() - this.dropped < 60e3) { await this.back(); s = this.sharing(); }
    if (!s) return { code: this.socks().some(x => x.a.ok) ? 'paused' : 'closed' };
    return this.ask(s, tool, args);
  }
  back() {
    return new Promise(res => { const f = () => { clearTimeout(t); this.backers.delete(f); res(); }, t = setTimeout(f, LIMITS.back); this.backers.add(f); });
  }
  ask(s, tool, args) {
    return new Promise(res => {
      const id = crypto.randomUUID(), w = { ws: s.ws, tab: s.a.tab, msg: { t: 'call', id, tool, args } };
      let t = setTimeout(() => w.done({ code: 'asleep' }), LIMITS.ack), had = false;
      w.ack = () => { if (had) return; had = true; clearTimeout(t); t = setTimeout(() => w.done({ code: 'late' }), LIMITS.work); };
      w.done = r => { clearTimeout(t); this.wait.delete(id); res(r); };
      this.wait.set(id, w);
      this.send(s.ws, w.msg);
    });
  }
}
