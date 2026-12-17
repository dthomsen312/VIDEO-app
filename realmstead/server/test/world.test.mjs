// The world server: relay, presence, saves and names for one shared world per code.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startDev, client, code, ask } from './helpers.mjs';

let dev;
before(async () => { dev = await startDev(8790); });
after(() => dev && dev.stop());

test('welcome lists earlier peers', async () => {
  const w = code();
  const A = client(dev.url, w, 'uA', 'Ann'); await A.ready;
  const B = client(dev.url, w, 'uB', 'Bea'); const wb = await B.ready;
  const a = wb.peers.find(p => p.by === 'uA');
  assert.ok(a, 'B is told about A');
  assert.equal(a.name, 'Ann');
  assert.equal(a.peer, A.peer);
  const j = await A.next(m => m.t === 'join');
  assert.equal(j.by, 'uB'); assert.equal(j.peer, B.peer); assert.equal(j.name, 'Bea');
  await A.close(); await B.close();
});

test('emit relays with server-stamped by', async () => {
  const w = code();
  const A = client(dev.url, w, 'uA', 'Ann'); await A.ready;
  const B = client(dev.url, w, 'uB', 'Bea'); await B.ready;
  A.send({ t: 'emit', topic: 'w', data: { x: 1, by: 'spoof' } });
  const e = await B.next(m => m.t === 'ev');
  assert.equal(e.topic, 'w'); assert.deepEqual(e.data, { x: 1, by: 'spoof' });
  assert.equal(e.by, 'uA'); assert.equal(e.peer, A.peer);
  assert.ok(await A.none(m => m.t === 'ev'), 'the sender does not get its own event back');
  await A.close(); await B.close();
});

test('p goes only to its target', async () => {
  const w = code();
  const A = client(dev.url, w, 'uA', 'Ann'); await A.ready;
  const B = client(dev.url, w, 'uB', 'Bea'); await B.ready;
  const C = client(dev.url, w, 'uC', 'Cal'); await C.ready;
  A.send({ t: 'emit', topic: 'p', data: { to: 'uB', t: 'note', text: 'hi' } });
  const e = await B.next(m => m.t === 'ev' && m.topic === 'p');
  assert.equal(e.data.text, 'hi');
  assert.ok(await C.none(m => m.t === 'ev' && m.topic === 'p'), 'C does not hear a message for B');
  await A.close(); await B.close(); await C.close();
});

test('presence relays and is in late welcome', async () => {
  const w = code();
  const A = client(dev.url, w, 'uA', 'Ann'); await A.ready;
  const B = client(dev.url, w, 'uB', 'Bea'); await B.ready;
  A.send({ t: 'pres', p: { x: 5, w: 'main' } });
  const pr = await B.next(m => m.t === 'pres');
  assert.equal(pr.peer, A.peer); assert.equal(pr.p.x, 5);
  const C = client(dev.url, w, 'uC', 'Cal'); const wc = await C.ready;
  assert.equal(wc.peers.find(p => p.by === 'uA').p.x, 5);
  await A.close(); await B.close(); await C.close();
});

test('docs persist across reconnects', async () => {
  const w = code();
  const A = client(dev.url, w, 'uA', 'Ann'); await A.ready;
  const r = await ask(A, { t: 'set', path: 'world/meta', data: { seed: 7, parts: 1 } });
  assert.equal(r.ok, true);
  await A.close();
  const D = client(dev.url, w, 'uD', 'Dan'); await D.ready;
  const g = await ask(D, { t: 'get', path: 'world/meta' });
  assert.equal(g.ok, true); assert.equal(g.exists, true); assert.equal(g.data.seed, 7);
  const g2 = await ask(D, { t: 'get', path: 'world/p9' });
  assert.equal(g2.ok, true); assert.equal(g2.exists, false);
  await D.close();
});

test('bad path refused', async () => {
  const A = client(dev.url, code(), 'uA', 'Ann'); await A.ready;
  const r = await ask(A, { t: 'set', path: 'data/x', data: { a: 1 } });
  assert.equal(r.ok, false); assert.equal(r.code, 'path');
  await A.close();
});

test('names remembered after leaving', async () => {
  const w = code();
  const A = client(dev.url, w, 'uA', '<b>Ann</b>'); await A.ready;
  await A.close();
  const B = client(dev.url, w, 'uB', 'Bea'); await B.ready;
  const r = await ask(B, { t: 'names', uids: ['uA', 'uZ'] });
  assert.equal(r.ok, true);
  assert.ok(r.names.uA.includes('Ann'));
  assert.ok(!/[<>]/.test(r.names.uA), 'no markup survives');
  assert.equal(r.names.uZ, undefined);
  await B.close();
});

test('leave on close', async () => {
  const w = code();
  const A = client(dev.url, w, 'uA', 'Ann'); await A.ready;
  const B = client(dev.url, w, 'uB', 'Bea'); await B.ready;
  const peerA = A.peer;
  await A.close();
  const l = await B.next(m => m.t === 'leave');
  assert.equal(l.peer, peerA);
  await B.close();
});

test('bad world code', async () => {
  const r = await fetch(dev.url + '/ws?w=AB');
  assert.equal(r.status, 400);
});

test('assets served', async () => {
  const r = await fetch(dev.url + '/');
  assert.equal(r.status, 200);
  assert.ok((await r.text()).includes('Realmstead'));
});

test('ping answered with pong', async () => {
  const A = client(dev.url, code(), 'uA', 'Ann'); await A.ready;
  A.ws.send('ping');
  const m = await A.next(m => m.raw === 'pong');
  assert.equal(m.raw, 'pong');
  await A.close();
});

// a connection that died without closing (wifi gone, laptop asleep) is replaced when the same tab comes back
test('same tab rejoining replaces its ghost', async () => {
  const w = code();
  const A1 = client(dev.url, w, 'uA', 'Ann', { tab: 't1' }); await A1.ready;
  const B = client(dev.url, w, 'uB', 'Bea'); await B.ready;
  const A2 = client(dev.url, w, 'uA', 'Ann', { tab: 't1' }); const wa = await A2.ready;
  assert.ok(!wa.peers.some(p => p.peer === A1.peer), 'the ghost is not listed to the tab that replaced it');
  const l = await B.next(m => m.t === 'leave');
  assert.equal(l.peer, A1.peer);
  await A1.closed;
  const j = await B.next(m => m.t === 'join');
  assert.equal(j.peer, A2.peer);
  // another tab of the same player is not a ghost
  const A3 = client(dev.url, w, 'uA', 'Ann', { tab: 't2' }); const w3 = await A3.ready;
  assert.ok(w3.peers.some(p => p.peer === A2.peer));
  assert.ok(await A2.none(m => m.t === 'bye', 300));
  await A2.close(); await A3.close(); await B.close();
});
