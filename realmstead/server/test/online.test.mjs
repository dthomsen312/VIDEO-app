// The page's stand-in for claude.ai's room, db and user (parts/online.js), run in Node against the dev server.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { startDev, code, SERVER_DIR } from './helpers.mjs';

const SRC = readFileSync(join(SERVER_DIR, '..', 'parts', 'online.js'), 'utf8');
function load() {
  const module = { exports: {} };
  vm.runInThisContext('(function(module){' + SRC + '\n})', { filename: 'online.js' })(module);
  return module.exports;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 6000, what = 'condition') {
  const t0 = Date.now();
  for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > ms) throw new Error('timed out waiting for ' + what); await sleep(50); }
}

let dev, ONLINE;
const open = [];
before(async () => { dev = await startDev(8791); ONLINE = load(); });
after(() => { for (const c of open) c.room._close(); dev && dev.stop(); });
const url = w => dev.url.replace(/^http/, 'ws') + '/ws?w=' + w;
async function enter(w, uid, name, tab) { const c = await ONLINE.connect({ url: url(w), uid, name, tab }); open.push(c); return c; }

test('newCode and wsUrl', () => {
  const c = ONLINE.newCode();
  assert.match(c, /^[abcdefghjkmnpqrstuvwxyz23456789]{6}$/);
  assert.equal(ONLINE.wsUrl('abc123', { protocol: 'https:', host: 'x.dev' }), 'wss://x.dev/ws?w=abc123');
  assert.equal(ONLINE.wsUrl('abc123', { protocol: 'http:', host: 'localhost:8790' }), 'ws://localhost:8790/ws?w=abc123');
});

test('unreachable server rejects', async () => {
  await assert.rejects(ONLINE.connect({ url: 'ws://127.0.0.1:9/ws?w=abcd', uid: 'uX', name: 'X', timeout: 1500 }), e => e.code === 'unreachable');
});

test('own emit echoes with sameTab', async () => {
  const A = await enter(code(), 'uA', 'Ann');
  const got = [];
  A.room.on('chat', m => got.push(m));
  await A.room.emit('chat', { text: 'hi' });
  await until(() => got.length, 2000, 'echo');
  assert.equal(got[0].sameTab, true);
  assert.deepEqual(got[0].data, { text: 'hi' });
  assert.equal(got[0].by, 'uA');
});

test('emit reaches the other player', async () => {
  const w = code();
  const A = await enter(w, 'uA', 'Ann'), B = await enter(w, 'uB', 'Bea');
  const got = [];
  B.room.on('w', m => got.push(m));
  await A.room.emit('w', { k: 1 });
  await until(() => got.length, 3000, 'relay');
  assert.equal(got[0].sameTab, false); assert.equal(got[0].by, 'uA'); assert.deepEqual(got[0].data, { k: 1 });
});

test('peers includes self and others', async () => {
  const w = code();
  const A = await enter(w, 'uA', 'Ann'), B = await enter(w, 'uB', 'Bea');
  let fired = 0; A.room.onPeers(() => fired++);
  await until(() => A.room.peers().length === 2 && B.room.peers().length === 2, 3000, 'two peers each');
  for (const [c, other] of [[A, 'uB'], [B, 'uA']]) {
    const ps = c.room.peers();
    assert.equal(ps.filter(p => p.sameTab).length, 1);
    assert.equal(ps.find(p => !p.sameTab).by, other);
    assert.equal(ps.find(p => !p.sameTab).isMe, false);
    assert.equal(ps[0].kind, 'viewer');
  }
  await until(() => fired > 0, 2000, 'onPeers');
});

test('presence patch merges and clears', async () => {
  const w = code();
  const A = await enter(w, 'uA', 'Ann'), B = await enter(w, 'uB', 'Bea');
  await A.room.presence({ x: 1, y: 2 });
  await A.room.presence({ y: null });
  const seen = () => { const p = B.room.peers().find(p => p.by === 'uA'); return p && p.presence; };
  await until(() => { const p = seen(); return p && p.x === 1 && !('y' in p); }, 3000, 'merged presence');
  assert.deepEqual(seen(), { x: 1 });
  assert.deepEqual(A.room.peers().find(p => p.sameTab).presence, { x: 1 });
});

test('db round trip', async () => {
  const A = await enter(code(), 'uA', 'Ann');
  await A.db.doc('world/meta').set({ v: 5 });
  const d = await A.db.doc('world/meta').get();
  assert.equal(d.exists, true); assert.equal(d.data().v, 5);
  const e = await A.db.doc('world/p3').get();
  assert.equal(e.exists, false);
  await assert.rejects(A.db.doc('data/x').set({ a: 1 }), err => err.code === 'path');
});

test('profiles', async () => {
  const w = code();
  const A = await enter(w, 'uA', 'Ann'), B = await enter(w, 'uB', 'Bea');
  assert.equal(await A.user.id(), 'uA');
  const ps = await A.user.profiles(['uB', 'uA', 'uNobody']);
  assert.deepEqual(ps.uB, { name: 'Bea' });
  assert.deepEqual(ps.uA, { name: 'Ann' });
  assert.equal(ps.uNobody, undefined);
});

test('reconnects after drop', async () => {
  const w = code();
  const A = await enter(w, 'uA', 'Ann'), B = await enter(w, 'uB', 'Bea');
  await B.room.presence({ x: 9 });
  await until(() => A.room.peers().some(p => p.by === 'uB' && p.presence.x === 9), 3000, 'presence before drop');
  const states = []; B.room.onConnection(c => states.push(c));
  B.room._sock().close();           // the line drops
  await until(() => states.includes(false), 3000, 'disconnect noticed');
  await until(() => B.room.connected(), 6000, 'reconnected');
  await until(() => { const ps = A.room.peers().filter(p => p.by === 'uB'); return ps.length === 1 && ps[0].presence.x === 9; }, 6000, 'one B with presence restored');
  assert.equal(A.room.peers().filter(p => p.by === 'uB').length, 1);
  assert.equal(states.at(-1), true);
  // it still works afterwards
  const got = []; A.room.on('chat', m => got.push(m));
  await B.room.emit('chat', { text: 'back' });
  await until(() => got.some(m => m.data.text === 'back'), 3000, 'chat after reconnect');
});

test('same uid two tabs', async () => {
  const w = code();
  const T1 = await enter(w, 'uS', 'Sam', 'tab1'), T2 = await enter(w, 'uS', 'Sam', 'tab2');
  await until(() => T1.room.peers().length === 2 && T2.room.peers().length === 2, 3000, 'both tabs listed');
  for (const c of [T1, T2]) {
    const o = c.room.peers().find(p => !p.sameTab);
    assert.equal(o.isMe, true); assert.equal(o.by, 'uS');
  }
});
