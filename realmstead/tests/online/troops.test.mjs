// Every player commands troops: a guest's realm keeps its own pool on the host, its troops follow the guest,
// take the guest's orders, stand guard at its fires, march on its enemies and are missed when they fall.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/troops.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid, go } from './harness.mjs';

let srv, browser, A, B, W;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
let RA, RB;          // the two realms
let fireB, fireA;    // a fire of each

before(async () => {
  srv = await startServer(8793); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  // both found a realm; the guest's arrives on the host, and its avatar wears it
  RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const m = realmstead.mp, F = m.facById[rb]; const a = [...m.MP.avatars.values()].find(a => a.uid === u); return F && F.ruler === u && a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  // B stands on open ground beside A, with a barracks of its own (built for it on the host) and a fire
  const spot = await ev(A, () => { const P = realmstead.player; return { x: P.x, z: P.z }; });
  await go(B, s => { const P = realmstead.player; P.x = s.x + 6; P.z = s.z + 2; P.y = realmstead.groundAt(P.x, P.z); }, spot);
  await until(A, u => { const a = [...realmstead.mp.MP.avatars.values()].find(a => a.uid === u), P = realmstead.player; return a && Math.hypot(a.x - P.x, a.z - P.z) < 12; }, { arg: uB, timeout: 30000 });
  await go(A, ([rb, s]) => realmstead.mp.addStruct('barracks', s.x + 20, s.z + 20, { fac: rb }), [RB, spot]);
  // two unlit fires: B relights one by asking the host, A the other
  [fireB, fireA] = await ev(A, s => realmstead.towers.filter(t => !t.fac).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z)).slice(0, 2).map(t => t.id), spot);
  assert.ok(fireA && fireB, 'two unlit fires in this world');
  await until(B, id => realmstead.structById.has(id), { arg: fireB, timeout: 30000 });
  await go(B, id => realmstead.mp.net.req({ op: 'relight', id }), fireB);
  await go(A, id => realmstead.mp.hostReq({ op: 'relight', id }, realmstead.mp.MY_ID), fireA);
  await until(A, ([id, rb]) => realmstead.structById.get(id).fac === rb, { arg: [fireB, RB], timeout: 20000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

const poolOn = (p, fid) => ev(p, f => { const t = realmstead.mp.troopsOf(f); return { army: Math.floor(t.army || 0), archers: Math.floor(t.archers || 0) }; }, fid);

test("a guest's recruits join its realm's pool on the host", T, async () => {
  await go(B, () => realmstead.mp.recruit(10, false, {}));
  await until(A, f => Math.floor(realmstead.mp.troopsOf(f).army) === 10, { arg: RB, timeout: 20000 });
  await until(B, f => Math.floor(realmstead.mp.troopsOf(f).army) === 10, { arg: RB, timeout: 20000 });
  await until(B, () => /(^|\D)10 troops/.test(document.getElementById('where').textContent), { timeout: 20000 });   // (the line follows a <br>: no space before it)
  assert.equal((await poolOn(A, RA)).army, 0, "the host's own pool is untouched");
});

test("a guest's troops follow the guest", T, async () => {
  await until(A, u => { const a = [...realmstead.mp.MP.avatars.values()].find(a => a.uid === u); return a && realmstead.mobs.filter(m => m.lord === u && !m.dead && Math.hypot(m.x - a.x, m.z - a.z) < 12).length >= 8; }, { arg: uB, timeout: 60000 });
  // on the guest's own screen they are its troops
  await until(B, () => realmstead.mobs.filter(m => m.pup && m.myTroop && !m.dead).length >= 8, { timeout: 30000 });
  // and their badge is on its screen without its having given an order yet
  await until(B, () => { const c = document.getElementById('sqchip'); return c && !c.hidden; }, { timeout: 15000 });
  assert.equal(await ev(A, () => realmstead.mobs.filter(m => m.myTroop && !m.dead).length), 0, "none of them count as the host's");
});

test("a guest's orders reach its troops", T, async () => {
  await go(B, () => realmstead.issueOrder('hold', 'all'));
  await until(A, u => { const L = realmstead.mobs.filter(m => m.lord === u && !m.dead); return L.length >= 8 && L.every(m => m.order === 'hold'); }, { arg: uB, timeout: 20000 });
  await go(B, () => realmstead.issueOrder('follow', 'all'));
  await until(A, u => realmstead.mobs.filter(m => m.lord === u && !m.dead).every(m => m.order === 'follow'), { arg: uB, timeout: 20000 });
});

test('a guest stations guards at its own fire', T, async () => {
  const g0 = await ev(A, id => realmstead.structById.get(id).guard || 0, fireB);
  await go(B, id => realmstead.mp.stationTroops(id, 5), fireB);
  await until(A, ([id, g]) => (realmstead.structById.get(id).guard || 0) === g + 5, { arg: [fireB, g0], timeout: 20000 });
  assert.equal((await poolOn(A, RB)).army, 5);
  // and the guest sees it
  await until(B, ([id, g]) => (realmstead.structById.get(id).guard || 0) === g + 5, { arg: [fireB, g0], timeout: 20000 });
});

test('a guest marches on an enemy, and the survivors come home to the pool', T, async () => {
  await go(B, () => realmstead.mp.recruit(10, false, {}));
  await until(A, f => Math.floor(realmstead.mp.troopsOf(f).army) === 15, { arg: RB, timeout: 20000 });
  await go(B, ([a, b]) => realmstead.mp.net.req({ op: 'war', a, b, on: true }), [RB, RA]);
  await until(B, ([a, b]) => realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 20000 });
  await go(B, ([from, to]) => realmstead.mp.marchOn(from, to, 8), [fireB, fireA]);
  await until(A, f => realmstead.armies.some(a => a.fac === f && !a.gone && a.n === 8), { arg: RB, timeout: 20000 });
  assert.equal((await poolOn(A, RB)).army, 7);
  // its way is searched for a few ms a frame: once it has it, it turns for home and gets there (set home while the way
  // was still being searched for, the way came after and it walked the whole march before it counted as home); the host
  // page here draws a few frames a second, so the search can take past 20 s
  await until(A, f => { const a = realmstead.armies.find(a => a.fac === f && !a.gone); return a && !a._rj && a.route.length > 1; }, { arg: RB, timeout: 60000 });
  await go(A, f => { const a = realmstead.armies.find(a => a.fac === f && !a.gone); a.n = 6; a.state = 'home'; a.idx = a.route.length; }, RB);
  await until(A, f => Math.floor(realmstead.mp.troopsOf(f).army) === 13, { arg: RB, timeout: 20000 });
});

test('a fallen troop is one fewer in the pool', T, async () => {
  const before = (await poolOn(A, RB)).army;
  await until(A, u => realmstead.mobs.some(m => m.lord === u && !m.dead), { arg: uB, timeout: 30000 });
  await go(A, u => { const m = realmstead.mobs.find(m => m.lord === u && !m.dead); realmstead.hurtMob(m, 9999, false); }, uB);
  await until(A, ([f, n]) => Math.floor(realmstead.mp.troopsOf(f).army) === n - 1, { arg: [RB, before], timeout: 20000 });
  assert.deepEqual(A.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e)), []);
  assert.deepEqual(B.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e)), []);
});

test("men levied at a guest's court join its realm's pool on the host", T, async () => {
  const before = (await poolOn(A, RB)).army;
  const n = await ev(B, () => realmstead.courtState().houses[0].power);
  await go(B, () => realmstead.courtDo('levy', 0));
  await until(A, ([f, k]) => Math.floor(realmstead.mp.troopsOf(f).army) === k, { arg: [RB, before + n], timeout: 20000 });
  await sleep(2500);   // a state message or two later, the guest still has them
  assert.equal((await poolOn(B, RB)).army, before + n);
});

test('the pools are saved with the world', T, async () => {
  const n = (await poolOn(A, RB)).army;
  const saved = await ev(A, async f => { await realmstead.mp.saveWorld(); const d = await realmstead.mp.loadWorld(); return d.factions.find(x => x.id === f).tp; }, RB);
  assert.ok(saved && Math.floor(saved.army) === n, 'saved pool ' + JSON.stringify(saved) + ' vs ' + n);
});

// (edits107) a guest's realm at the Hearth draws settlers: its page asks the host, which sends them to its fire at its pace
test("settlers come to a guest's Hearth: its page asks, and the host sends them at its pace", T, async () => {
  const vil = (p, f) => ev(p, f => realmstead.mobs.filter(m => !m.dead && m.kind === 'villager' && m.fac === f).length, f);
  // B raises its fire to the Hearth, each step asked of the host, once B's page has the fire as its own
  await until(B, ([id, rb]) => { const t = realmstead.structById.get(id); return !!t && t.fac === rb; }, { arg: [fireB, RB], timeout: 30000 });
  for (let k = 0; k < 3; k++) {
    const tier = await ev(B, id => realmstead.structById.get(id).tier, fireB);
    if (tier >= 2) break;
    await go(B, id => { const R = realmstead, t = R.structById.get(id), N = R.TIERS[t.tier + 1]; for (const c in N.cost) R.give(c, N.cost[c]); R.upgradeTower(t); }, fireB);
    await until(A, ([id, n]) => realmstead.structById.get(id).tier >= n, { arg: [fireB, tier + 1], timeout: 20000 });
    await until(B, ([id, n]) => realmstead.structById.get(id).tier >= n, { arg: [fireB, tier + 1], timeout: 20000 });
  }
  // a settler may have come, or been asked for, while B's fire stood at the Hearth (the levy's test): B's page would not
  // ask again for 0.15 of a day (NEWC) and the host would hold the next one for 0.12 (F.ncT), about 90 and 72 s, so both
  // are put back as if long ago, the host's first; newcomers are counted from here, by who is new on the host's page
  const had = await ev(A, f => { delete realmstead.mp.facById[f].ncT; window.__had = new Set(realmstead.mobs.filter(m => !m.dead && m.kind === 'villager' && m.fac === f)); return window.__had.size; }, RB);
  assert.ok(had < 2, 'room at B\'s Hearth for one more: ' + had);
  const fresh = f => realmstead.mobs.filter(m => !m.dead && m.kind === 'villager' && m.fac === f && !window.__had.has(m)).length;
  // fed and at the Hearth, B's colony asks for a newcomer, and one of B's realm comes to B's fire on both pages
  await go(B, () => { realmstead.NEWC.t = -9; realmstead.colony.foodDebt = 0; realmstead.colonyTick(); });
  await until(A, fresh, { arg: RB, timeout: 20000 });
  const nA = await vil(A, RB);
  await until(B, ([f, n]) => realmstead.mobs.filter(m => !m.dead && m.kind === 'villager' && m.fac === f).length === n, { arg: [RB, nA], timeout: 20000 });
  const at = await ev(A, ([f, id]) => { const t = realmstead.structById.get(id), m = realmstead.mobs.find(m => !m.dead && m.kind === 'villager' && m.fac === f && !window.__had.has(m)); return Math.hypot(m.x - t.x, m.z - t.z); }, [RB, fireB]);
  assert.ok(at < 12, 'the newcomer at B\'s fire: ' + at);
  // asked again at once: the host keeps to its pace
  await go(B, f => { realmstead.mp.net.req({ op: 'newcomer', fac: f, h: 2 }); realmstead.mp.net.req({ op: 'newcomer', fac: f, h: 2 }); }, RB);
  await sleep(3000);
  assert.equal(await ev(A, fresh, RB), 1, 'one newcomer, not three');
});
