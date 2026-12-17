// One shared world: everyone connected to it, what each of them looks like right now (presence), and its saves.
// It only passes messages along and keeps documents; the game itself runs in a player's browser.
import { DurableObject } from 'cloudflare:workers';

const TOPICS = new Set(['h', 'q', 'w', 'p', 'chat']);
const DOC = /^world\/(meta|p\d{1,3})$/;
const MAX_FRAME = 2 * 1024 * 1024;
const MAX_PRES = 1500;
export const cleanName = s => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 28) || 'A traveller';
const cleanUid = s => (typeof s === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(s) ? s : null);
const cleanTab = s => (typeof s === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(s) ? s : null);
const presOf = p => (p && typeof p === 'object' && !Array.isArray(p) && JSON.stringify(p).length <= MAX_PRES ? p : null);
const newPeer = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join('');

export class World extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // keep-alive pings are answered without waking the world
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch() {
    const [cli, srv] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(srv);
    srv.serializeAttachment({ peer: null });
    return new Response(null, { status: 101, webSocket: cli });
  }

  // everyone who has said hello and is still connected
  conns() {
    const out = [];
    for (const ws of this.ctx.getWebSockets()) {
      if (ws.readyState !== 1) continue;
      const a = ws.deserializeAttachment() || {};
      if (a.peer && !a.left) out.push({ ws, a });
    }
    return out;
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string') return;
    if (msg.length > MAX_FRAME) { this.send(ws, { t: 'bye', code: 'too-big' }); ws.close(1009, 'too-big'); return; }
    let m; try { m = JSON.parse(msg); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const a = ws.deserializeAttachment() || {};

    if (!a.peer) {
      if (m.t !== 'hello') return;
      const uid = cleanUid(m.uid);
      if (!uid) { this.send(ws, { t: 'bye', code: 'hello' }); ws.close(1008, 'hello'); return; }
      const tab = cleanTab(m.tab);
      let others = this.conns();
      // the same tab coming back after its line died silently: the old connection is a ghost, so it goes
      if (tab) for (const c of others) if (c.a.uid === uid && c.a.tab === tab) {
        this.gone(c.ws);
        this.send(c.ws, { t: 'bye', code: 'replaced' });
        try { c.ws.close(1000, 'replaced'); } catch {}
      }
      others = others.filter(c => !(tab && c.a.uid === uid && c.a.tab === tab));
      const me = { peer: newPeer(), uid, tab, name: cleanName(m.name), p: presOf(m.p) };
      ws.serializeAttachment(me);
      await this.ctx.storage.put('name:' + uid, me.name);
      this.send(ws, { t: 'welcome', peer: me.peer, peers: others.map(c => ({ peer: c.a.peer, by: c.a.uid, name: c.a.name, p: c.a.p })) });
      const j = JSON.stringify({ t: 'join', peer: me.peer, by: uid, name: me.name, p: me.p });
      for (const c of others) try { c.ws.send(j); } catch {}
      return;
    }

    switch (m.t) {
      case 'emit': {
        if (!TOPICS.has(m.topic)) return;
        const to = m.topic === 'p' && m.data && typeof m.data.to === 'string' ? m.data.to : null;
        const out = JSON.stringify({ t: 'ev', topic: m.topic, data: m.data, peer: a.peer, by: a.uid });
        for (const c of this.conns()) if (c.ws !== ws && (!to || c.a.uid === to)) try { c.ws.send(out); } catch {}
        return;
      }
      case 'pres': {
        if (m.p && !presOf(m.p)) return;
        const p = presOf(m.p);
        a.p = p; ws.serializeAttachment(a);
        const out = JSON.stringify({ t: 'pres', peer: a.peer, p });
        for (const c of this.conns()) if (c.ws !== ws) try { c.ws.send(out); } catch {}
        return;
      }
      case 'get': {
        if (typeof m.path !== 'string' || !DOC.test(m.path)) return this.send(ws, { t: 'res', id: m.id, ok: false, code: 'path' });
        const v = await this.ctx.storage.get('doc:' + m.path);
        return this.send(ws, { t: 'res', id: m.id, ok: true, exists: v !== undefined, data: v === undefined ? null : v });
      }
      case 'set': {
        if (typeof m.path !== 'string' || !DOC.test(m.path)) return this.send(ws, { t: 'res', id: m.id, ok: false, code: 'path' });
        if (!m.data || typeof m.data !== 'object') return this.send(ws, { t: 'res', id: m.id, ok: false, code: 'data' });
        try { await this.ctx.storage.put('doc:' + m.path, m.data); }
        catch { return this.send(ws, { t: 'res', id: m.id, ok: false, code: 'store' }); }
        return this.send(ws, { t: 'res', id: m.id, ok: true });
      }
      case 'names': {
        const uids = Array.isArray(m.uids) ? m.uids.filter(u => typeof u === 'string').slice(0, 200) : [];
        const got = uids.length ? await this.ctx.storage.get(uids.map(u => 'name:' + u)) : new Map();
        const names = {};
        for (const [k, v] of got) names[k.slice(5)] = v;
        return this.send(ws, { t: 'res', id: m.id, ok: true, names });
      }
    }
  }

  gone(ws) {
    const a = ws.deserializeAttachment() || {};
    if (!a.peer || a.left) return;
    a.left = true;
    try { ws.serializeAttachment(a); } catch {}
    const out = JSON.stringify({ t: 'leave', peer: a.peer });
    for (const c of this.conns()) if (c.ws !== ws) try { c.ws.send(out); } catch {}
  }

  async webSocketClose(ws, code) { this.gone(ws); try { ws.close(code === 1005 ? 1000 : code, 'bye'); } catch {} }
  async webSocketError(ws) { this.gone(ws); }
}
