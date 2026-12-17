// Realms defend themselves while their ruler is away: an absent ruler's troops stand guard at its first fire, beat off
// a small army, fall to a big one, go back to the ruler when it returns, and are posted again in a reloaded world.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/away.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, go } from './harness.mjs';

let srv, browser, A, B, C, W;   // C: a third player, here while B is away
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const POOL = 20;
const ev = (p, fn, arg) => p.evaluate(fn, arg);
let RA, RB;          // the two realms
let fireA, fireB;    // the one fire of each

const openB = () => openPlayer(browser, srv.url, B ? { context: B.ctx, path: '/?w=' + W } : { uid: uB, name: 'Bea', path: '/?w=' + W });
const capOf = (p, f) => ev(p, f => { const m = realmstead.mp, t = m.capitalOf(f); return t ? { id: t.id, fac: t.fac, guard: Math.round(t.guard || 0), reserve: t.reserve || 0, held: m.towerHeld(t) } : null; }, f);
const poolOn = (p, f) => ev(p, f => Math.floor(realmstead.mp.troopsOf(f).army || 0), f);
const left = (p, u) => until(p, u => ![...realmstead.mp.MP.avatars.values()].some(a => a.uid === u) && !realmstead.mp.MP.online.has(u), { arg: u, timeout: 30000 });
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
// A stands by the fire farthest from both realms, so a siege there is reckoned rather than fought in front of anyone
const farAway = p => go(p, ([a, b]) => {
  const R = realmstead, P = R.player, F1 = R.structById.get(a), F2 = R.structById.get(b), d = t => Math.min(Math.hypot(t.x - F1.x, t.z - F1.z), Math.hypot(t.x - F2.x, t.z - F2.z));
  const t = R.towers.filter(t => t !== F1 && t !== F2).sort((x, y) => d(y) - d(x))[0];
  P.x = t.x + 8; P.z = t.z + 8; P.y = R.groundAt(P.x, P.z) + 0.5;
}, [fireA, fireB]);
// A's realm marches n on B's fire; the march itself is not what is tested, so the army is set down outside it
async function attack(n) {
  await go(A, ([f, k]) => { realmstead.mp.troopsOf(f).army = k; }, [RA, n]);
  await go(A, ([from, to, k]) => realmstead.mp.marchOn(from, to, k), [fireA, fireB, n]);
  await until(A, ([f, k]) => realmstead.armies.some(a => a.fac === f && !a.gone && a.n === k), { arg: [RA, n], timeout: 10000 });
  await go(A, ([f, to]) => { const a = realmstead.armies.find(a => a.fac === f && !a.gone), t = realmstead.structById.get(to); a.x = t.x + 18; a.z = t.z; a.idx = a.route.length; }, [RA, fireB]);
  await until(A, f => realmstead.armies.some(a => a.fac === f && !a.gone && a.state === 'siege'), { arg: RA, timeout: 20000 });
}

before(async () => {
  srv = await startServer(8794); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openB();
  await playWithFriends(B); await inWorld(B);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb]; return F && F.ruler === u; }, { arg: [uB, RB], timeout: 60000 });
  // each relights one unlit fire near where they stand
  const spot = await ev(A, () => ({ x: realmstead.player.x, z: realmstead.player.z }));
  [fireB, fireA] = await ev(A, s => realmstead.towers.filter(t => !t.fac).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z)).slice(0, 2).map(t => t.id), spot);
  assert.ok(fireA && fireB, 'two unlit fires in this world');
  await until(B, id => realmstead.structById.has(id), { arg: fireB, timeout: 30000 });
  await go(B, id => realmstead.mp.net.req({ op: 'relight', id }), fireB);
  await go(A, id => realmstead.mp.hostReq({ op: 'relight', id }, realmstead.mp.MY_ID), fireA);
  await until(A, ([id, rb]) => realmstead.structById.get(id).fac === rb, { arg: [fireB, RB], timeout: 20000 });
  // B's realm has a host of its own (kept on the host, where the pools live), and the two realms are at war
  await go(A, ([f, n]) => { realmstead.mp.troopsOf(f).army = n; }, [RB, POOL]);
  await go(A, ([a, b]) => realmstead.mp.hostReq({ op: 'war', a, b, on: true }, realmstead.mp.MY_ID), [RA, RB]);
  await until(B, ([a, b]) => realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 20000 });
  C = await openPlayer(browser, srv.url, { name: 'Cal', path: '/?w=' + W });
  await playWithFriends(C); await inWorld(C);
});
after(async () => { for (const p of [A, B, C]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

// the page keeps running, but no line gets through: the open one closes and no new one can be made
const offline = p => go(p, () => { window.__WS = window.WebSocket; window.WebSocket = function () { throw new Error('offline'); }; realmstead.mp.MP.room._sock().close(); });
const online = p => go(p, () => { window.WebSocket = window.__WS; });

// (from play: a ruler on patchy wifi was told "While you were away…" after every two-second drop)
test("a ruler's line dropping for a moment sends no troops out, and says nothing", T, async () => {
  assert.equal(await poolOn(A, RB), POOL);
  await go(A, u => { window.__sawGone = false; window.__goneWatch = setInterval(() => { if (!realmstead.mp.MP.online.has(u)) window.__sawGone = true; }, 50); }, uB);
  await offline(B);
  await until(A, () => window.__sawGone, { timeout: 10000 });
  await new Promise(r => setTimeout(r, 2000));
  await online(B);
  await until(A, u => realmstead.mp.MP.online.has(u) && !!realmstead.mp.avByUid(u), { arg: uB, timeout: 30000 });
  await new Promise(r => setTimeout(r, 4000));
  await go(A, () => clearInterval(window.__goneWatch));
  const c = await capOf(A, RB);
  assert.equal(c.reserve, 0, 'no reserves were posted');
  assert.equal(await poolOn(A, RB), POOL, 'the troops stayed with the ruler');
  assert.equal(await ev(B, () => /while you were away/i.test(document.getElementById('notes').textContent)), false, 'no "while you were away" note');
  assert.deepEqual(errs(A), []);
});

test('reserves posted when the ruler leaves', T, async () => {
  assert.equal(await poolOn(A, RB), POOL);
  await closePlayer(B); await left(A, uB);
  // (after ten seconds without them: a moment's drop is not leaving)
  await until(A, ([f, n]) => { const t = realmstead.mp.capitalOf(f); return !!t && t.reserve === n && (t.guard || 0) >= n && Math.floor(realmstead.mp.troopsOf(f).army || 0) === 0; }, { arg: [RB, POOL], timeout: 16000 });
  const c = await capOf(A, RB);
  assert.equal(c.id, fireB);
  assert.equal(c.held, true, 'the fire is held');
});

test('a player who is here sees the reserves (so a new host could give them back)', T, async () => {
  try {
    await until(C, ([id, n]) => { const t = realmstead.structById.get(id); return !!t && t.reserve === n && (t.guard || 0) >= n; }, { arg: [fireB, POOL], timeout: 20000 });
  } finally { await closePlayer(C); C = null; }
});

test('an absent realm fights back', T, async () => {
  await farAway(A);
  await attack(6);
  // beaten off: the army is gone or running home, and the fire is still B's
  await until(A, f => !realmstead.armies.some(a => a.fac === f && !a.gone && a.state !== 'home'), { arg: RA, timeout: 60000 });
  const c = await capOf(A, RB);
  assert.equal(c.fac, RB);
  assert.ok(c.guard > 0 && c.guard < POOL, 'guards left ' + c.guard);
  assert.equal(c.held, true);
});

test('an absent realm fights back in front of a player', T, async () => {
  const before = (await capOf(A, RB)).guard;
  // the army sets down outside the fire unseen, then A walks up and watches from 80 m (inside the 110 m at which a
  // fire's guards walk out, and the 170 m at which an army is fought)
  await farAway(A);
  await attack(6);
  // A fell at the start (B's host stood beside it when the war began), so it rises again first, as a player would
  await go(A, () => { if (!realmstead.player.alive) document.getElementById('respawn').click(); });
  await until(A, () => realmstead.player.alive, { timeout: 5000 });
  await go(A, id => { const t = realmstead.structById.get(id), P = realmstead.player; P.x = t.x - 80; P.z = t.z; P.y = realmstead.groundAt(P.x, P.z) + 0.5; }, fireB);
  // both sides are on the field as soldiers, not reckoned
  await until(A, ([f, id, rb]) => realmstead.armies.some(a => a.fac === f && !a.gone && a.vis.length > 0) && realmstead.mobs.some(m => !m.dead && m.kind === 'soldier' && m.fac === rb && m.guardOf === id), { arg: [RA, fireB, RB], timeout: 20000 });
  await until(A, f => !realmstead.armies.some(a => a.fac === f && !a.gone && a.state !== 'home'), { arg: RA, timeout: 120000 });
  const c = await capOf(A, RB);
  assert.equal(c.fac, RB, 'the fire is still B\'s');
  assert.equal(c.held, true);
  assert.ok(c.guard <= before, 'guards ' + before + ' -> ' + c.guard);
  assert.equal(await ev(A, () => realmstead.player.alive), true, 'the watcher was left alone');
  await farAway(A);
});

test('the ruler returns to their troops', T, async () => {
  const g = (await capOf(A, RB)).guard;
  // on another computer: nothing of B's is kept there but who B is
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(B, f => realmstead.player.fac === f, { arg: RB, timeout: 20000 });
  // B hears how its realm fared
  await until(B, () => /while you were away/i.test(document.getElementById('notes').textContent), { timeout: 20000 });
  await until(A, ([f, n]) => Math.floor(realmstead.mp.troopsOf(f).army || 0) === n && !realmstead.mp.capitalOf(f).reserve, { arg: [RB, Math.min(POOL, g)], timeout: 20000 });
  assert.equal((await capOf(A, RB)).guard, Math.max(0, g - POOL));
  // and B sees its host back
  await until(B, ([f, n]) => Math.floor(realmstead.mp.troopsOf(f).army || 0) === n, { arg: [RB, Math.min(POOL, g)], timeout: 20000 });
});

test('a world reloaded with its ruler away posts the reserves again', T, async () => {
  const n = await poolOn(A, RB);
  assert.ok(n > 0);
  await closePlayer(B); await left(A, uB);
  // (the host posts them ten seconds after the ruler goes; 5 s past that was too tight on a loaded machine)
  await until(A, ([f, n]) => realmstead.mp.capitalOf(f).reserve === n, { arg: [RB, n], timeout: 30000 });
  await ev(A, async () => { await realmstead.mp.saveWorld(); });
  await closePlayer(A);
  A = await openPlayer(browser, srv.url, { context: A.ctx, path: '/?w=' + W });
  await playWithFriends(A); await inWorld(A);
  await until(A, ([f, n]) => { const t = realmstead.mp.capitalOf(f); return !!t && t.reserve === n && (t.guard || 0) >= n && Math.floor(realmstead.mp.troopsOf(f).army || 0) === 0; }, { arg: [RB, n], timeout: 10000 });
  assert.equal(await ev(A, () => realmstead.player.fac), RA, 'A rules its realm again');
});

test('an absent realm can fall to a stronger force', T, async () => {
  await farAway(A);
  await attack(80);
  await until(A, ([id, f]) => realmstead.structById.get(id).fac === f, { arg: [fireB, RA], timeout: 60000 });
  assert.equal(await ev(A, f => !!realmstead.mp.facById[f].fallen, RB), true, "B's realm has fallen");
  assert.deepEqual(errs(A), []);
});
