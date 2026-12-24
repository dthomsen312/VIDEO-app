// A line that drops for a moment loses nothing: what a guest asks the host for while it is down (a building it has
// already paid for), what it changes in the world (a block laid) and what it sends one player (a note) all arrive when
// the line is back. A blow struck while it is down does not land seconds later.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/blip.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, go } from './harness.mjs';

let srv, browser, A, B, W, RB, fireB;
const uA = newUid(), uB = newUid();
const T = { timeout: 240000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
// the page keeps running, but no line gets through: the open one closes and no new one can be made
const offline = p => go(p, () => { window.__WS = window.WebSocket; window.WebSocket = function () { throw new Error('offline'); }; realmstead.mp.MP.room._sock().close(); });
const online = p => go(p, () => { window.WebSocket = window.__WS; });

before(async () => {
  srv = await startServer(8796); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb], a = realmstead.mp.avByUid(u); return F && F.ruler === u && a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  // B lights an unlit fire: land of its own to build on
  const spot = await ev(B, () => ({ x: realmstead.player.x, z: realmstead.player.z }));
  fireB = await ev(A, s => realmstead.towers.filter(t => !t.fac).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0].id, spot);
  await until(B, id => realmstead.structById.has(id), { arg: fireB, timeout: 30000 });
  await go(B, id => realmstead.mp.net.req({ op: 'relight', id }), fireB);
  await until(B, ([id, rb]) => realmstead.structById.get(id).fac === rb, { arg: [fireB, RB], timeout: 20000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

// (the same building asked for with the line up: so the one below is lost only to the drop)
test('a building a guest asks for goes up', T, async () => {
  const at = await ev(B, id => { const t = realmstead.structById.get(id); return { x: Math.round(t.x - 7), z: Math.round(t.z + 5) }; }, fireB);
  await go(B, s => realmstead.mp.net.req({ op: 'build', type: 'campfire', x: s.x, z: s.z, rot: 0 }), at);
  await until(A, s => realmstead.structs.some(t => t.type === 'campfire' && Math.hypot(t.x - s.x, t.z - s.z) < 1), { arg: at, timeout: 20000 });
});

// (edits123: a row or wall drawn at once goes to the others as one message, each block with the piece it was built in)
test('a wall a friend builds at once reaches the others, block by block, with its piece', T, async () => {
  const at = await ev(B, id => { const t = realmstead.structById.get(id); return { x: Math.round(t.x - 6), z: Math.round(t.z - 6) }; }, fireB);
  const wall = await ev(B, ([s, u]) => { const L = [];
    for (let j = 0; j < 3; j++) { const k0 = Math.round(realmstead.groundAt(s.x + 0.5, s.z + j + 0.5)); for (let k = 0; k < 2; k++) L.push([s.x, k0 + k, s.z + j, 'stone', u, 777001]); }
    realmstead.mp.net.ev({ t: 'blk', aa: L }); return L; }, [at, uB]);
  await until(A, L => { const has = realmstead.serialize().blocks; return L.every(w => has.some(b => b[0] === w[0] && b[1] === w[1] && b[2] === w[2] && b[3] === 0 && b[5] === 777001)); }, { arg: wall, timeout: 20000 });
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test('what a guest does while its line is down reaches the others when it is back', T, async () => {
  const at = await ev(B, id => { const t = realmstead.structById.get(id); return { x: Math.round(t.x + 7), z: Math.round(t.z + 5) }; }, fireB);
  const hp = await ev(A, () => realmstead.player.hp);
  // (the critic's survey A10) a villager of the host's world and B's own fire, and how hurt each is on the host
  const vil = await ev(A, () => { const m = realmstead.mobs.find(m => m.kind === 'villager' && !m.dead && m.fac && m.id && m.hp > 10); return m && { id: m.id, hp: m.hp }; });
  const fireHp = await ev(A, id => realmstead.structById.get(id).hp, fireB);
  await offline(B);
  await until(B, () => !realmstead.mp.MP.room.connected(), { timeout: 10000 });
  // as tryPlace and placeBlock send them (the materials are already paid for), and a note and a blow for A
  await go(B, ([s, u, a, v, f]) => {
    const m = realmstead.mp;
    // blows on a villager and on B's own fire, struck while the line is down (asked before the building, so the building
    // arriving shows what was kept has all been handled)
    if (v) m.net.req({ op: 'hit', id: v.id, dmg: 5 });
    m.net.req({ op: 'shit', id: f, dmg: 30 });
    m.net.req({ op: 'build', type: 'campfire', x: s.x, z: s.z, rot: 0 });
    m.net.ev({ t: 'blk', a: [s.x + 3, Math.floor(realmstead.groundAt(s.x + 3.5, s.z + 0.5)), s.z, 'wood', u] });
    m.net.toPeer(a, { t: 'note', text: 'Sent from the road', color: '#ffffff', big: 0 });
    m.net.toPeer(a, { t: 'hurt', dmg: 30, cause: 'test' });
  }, [at, uB, uA, vil, fireB]);
  await new Promise(r => setTimeout(r, 2000));
  await online(B);
  await until(A, s => realmstead.structs.some(t => t.type === 'campfire' && Math.hypot(t.x - s.x, t.z - s.z) < 1), { arg: at, timeout: 20000 });
  await until(A, s => realmstead.serialize().blocks.some(b => b[0] === s.x + 3 && b[2] === s.z), { arg: at, timeout: 20000 });
  await until(A, () => /Sent from the road/.test(document.getElementById('notes').textContent), { timeout: 20000 });
  // and B sees its building too, raised by the host
  await until(B, s => realmstead.structs.some(t => t.type === 'campfire' && Math.hypot(t.x - s.x, t.z - s.z) < 1), { arg: at, timeout: 20000 });
  assert.ok(await ev(A, () => realmstead.player.hp) >= hp, 'the blow struck while the line was down did not land');
  assert.ok(vil, 'a villager to strike');
  const vilAfter = await ev(A, id => { const m = realmstead.mobs.find(m => m.id === id); return m ? m.hp : null; }, vil.id);
  assert.ok(vilAfter === null || vilAfter >= vil.hp, `the blow on the villager struck while the line was down did not land: ${vil.hp} -> ${vilAfter}`);
  assert.ok(await ev(A, id => realmstead.structById.get(id).hp, fireB) >= fireHp, 'nor the blow on the fire');
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

// (from play: every wifi hiccup told the others "Bea has left the world." and then "Bea has entered the world.")
// the notes A is shown from now on, as they appear
const listen = p => go(p, () => { window.__said = new Set(); const el = document.getElementById('notes'); window.__obs = new MutationObserver(() => { for (const d of el.querySelectorAll('div.new')) window.__said.add(d.textContent); }); window.__obs.observe(el, { childList: true, subtree: true }); });
const said = p => ev(p, () => [...window.__said].join(' | '));

test("a moment's drop is not told to the others", T, async () => {
  await listen(A);
  await offline(B);
  await until(A, u => !realmstead.mp.avByUid(u), { arg: uB, timeout: 15000 });
  await new Promise(r => setTimeout(r, 2000));
  await online(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 30000 });
  // past the ten seconds after which someone gone is said to have left
  await new Promise(r => setTimeout(r, 12000));
  const s = await said(A);
  assert.ok(!/Bea has (left|entered) the world/.test(s), 'A was told: ' + s);
});

// (last: B goes for good)
test('leaving for good is told, once the ten seconds are over', T, async () => {
  await listen(A);
  await closePlayer(B); B = null;
  await until(A, u => !realmstead.mp.avByUid(u), { arg: uB, timeout: 30000 });
  assert.ok(!/Bea has left the world/.test(await said(A)), 'not at once');
  await until(A, () => [...window.__said].some(t => /Bea has left the world/.test(t)), { timeout: 20000 });
});
