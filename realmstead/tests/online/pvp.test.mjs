// War, duels and a change of host, end to end, between real players (and protocol-only fake ones where noted).
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/pvp.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid, go, fakeClient } from './harness.mjs';

let srv, browser, A, B, W;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
let RA, RB;          // the two realms
let fireA, fireB;    // a fire of each
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
const atWar = p => ev(p, ([a, b]) => realmstead.mp.atWar(a, b), [RA, RB]);
const req = (p, d) => go(p, d => realmstead.mp.net.req(d), d);
const strikable = p => ev(p, u => realmstead.mp.canStrike(realmstead.mp.avByUid(u)), p === A ? uB : uA);
// B stands beside A (and A sees it there)
async function besideA() {
  const s = await ev(A, () => ({ x: realmstead.player.x, z: realmstead.player.z }));
  await go(B, s => { const P = realmstead.player; P.x = s.x + 3; P.z = s.z + 1; P.y = realmstead.groundAt(P.x, P.z); }, s);
  await until(A, ([u, s]) => { const a = realmstead.mp.avByUid(u); return a && Math.hypot(a.x - s.x - 3, a.z - s.z - 1) < 2; }, { arg: [uB, s], timeout: 15000 });
}
async function makePeace() {
  await req(B, { op: 'peace', a: RB, b: RA });
  await until(A, ([a, b]) => realmstead.mp.MP.offers.includes(b + '>' + a), { arg: [RA, RB], timeout: 5000 });
  await req(A, { op: 'peace', a: RA, b: RB });
  await until(A, ([a, b]) => !realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 5000 });
  await until(B, ([a, b]) => !realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 5000 });
}
async function declareWar() {
  await req(A, { op: 'war', a: RA, b: RB, on: true });
  await until(A, ([a, b]) => realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 5000 });
  await until(B, ([a, b]) => realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 5000 });
}

before(async () => {
  srv = await startServer(8796); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb], a = realmstead.mp.avByUid(u); return F && F.ruler === u && a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  await until(B, ([u, ra]) => { const a = realmstead.mp.avByUid(u); return a && a.fac === ra; }, { arg: [uA, RA], timeout: 60000 });
  // a fire each
  const spot = await ev(A, () => ({ x: realmstead.player.x, z: realmstead.player.z }));
  [fireB, fireA] = await ev(A, s => realmstead.towers.filter(t => !t.fac).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z)).slice(0, 2).map(t => t.id), spot);
  await until(B, id => realmstead.structById.has(id), { arg: fireB, timeout: 30000 });
  await req(B, { op: 'relight', id: fireB });
  await go(A, id => realmstead.mp.hostReq({ op: 'relight', id }, realmstead.mp.MY_ID), fireA);
  await until(A, ([id, rb]) => realmstead.structById.get(id).fac === rb, { arg: [fireB, RB], timeout: 20000 });
  await besideA();
});
after(async () => { for (const p of [A, B]) await closePlayer(p).catch(() => {}); if (browser) await browser.close(); if (srv) srv.stop(); });

test('war shows on both sides; peace ends it', T, async () => {
  await declareWar();
  await makePeace();
});

test("at war, hits land; at peace, they don't", T, async () => {
  await declareWar();
  assert.equal(await strikable(A), true);
  const hp0 = await ev(B, () => realmstead.player.hp);
  await go(A, u => realmstead.mp.strikePlayer(realmstead.mp.avByUid(u)), uB);
  await until(B, h => realmstead.player.hp < h - 0.5, { arg: hp0, timeout: 10000 });
  // a killing blow: B falls, and rises again
  for (let i = 0; i < 6 && await ev(B, () => realmstead.player.alive); i++) {
    await go(A, u => realmstead.mp.net.toPeer(u, { t: 'hurt', dmg: 60, pvp: 1 }), uB);
    await sleep(500);
  }
  await until(B, () => !realmstead.player.alive, { timeout: 10000 });
  await until(A, u => !realmstead.mp.avByUid(u).alive, { arg: uB, timeout: 10000 });
  await go(B, () => document.getElementById('respawn').click());
  await until(B, () => realmstead.player.alive && realmstead.player.hp > 90, { timeout: 10000 });
  // at peace a blow does nothing, even one sent anyway
  await makePeace();
  await besideA();
  assert.equal(await strikable(A), false);
  const hp1 = await ev(B, () => realmstead.player.hp);
  await go(A, u => realmstead.mp.net.toPeer(u, { t: 'hurt', dmg: 30, pvp: 1 }), uB);
  await sleep(2000);
  assert.ok(await ev(B, () => realmstead.player.hp) > hp1 - 1, 'no damage at peace');
});

test('duel between allies', T, async () => {
  assert.equal(await atWar(A), false);
  const pack = await ev(B, () => JSON.stringify(realmstead.inv));
  await go(A, u => realmstead.mp.duelAsk(realmstead.mp.avByUid(u)), uB);
  await until(B, () => { const d = realmstead.mp.pvpDuel; return !!d && d.state === 'invited'; }, { timeout: 10000 });
  await go(B, () => realmstead.mp.duelAccept());
  await until(A, () => { const d = realmstead.mp.pvpDuel; return !!d && d.state === 'on'; }, { timeout: 10000 });
  assert.equal(await strikable(A), true);
  // blows land until B is beaten down to a quarter of its health and yields: alive, nothing taken from it
  for (let i = 0; i < 60 && await ev(A, () => !!realmstead.mp.pvpDuel); i++) {
    await go(A, u => realmstead.mp.strikePlayer(realmstead.mp.avByUid(u)), uB);
    await sleep(250);
  }
  await until(A, () => !realmstead.mp.pvpDuel, { timeout: 10000 });
  await until(B, () => !realmstead.mp.pvpDuel, { timeout: 10000 });
  assert.equal(await ev(B, () => realmstead.player.alive), true);
  assert.ok(await ev(B, () => realmstead.player.hp) <= 25.5, 'beaten down to a quarter');
  assert.equal(await ev(B, () => JSON.stringify(realmstead.inv)), pack, 'nothing taken from its pack');
});

test('the host closes mid-war: another player hosts, and the war and the army go on', T, async () => {
  await declareWar();
  // B's realm has troops (kept on the host) and sends an army against A
  await go(A, ([f, n]) => { realmstead.mp.troopsOf(f).army = n; }, [RB, 30]);
  await until(B, f => Math.floor(realmstead.mp.troopsOf(f).army || 0) === 30, { arg: RB, timeout: 10000 });
  await go(B, ([from, to]) => realmstead.mp.marchOn(from, to, 20), [fireB, fireA]);
  await until(A, f => realmstead.armies.some(a => a.fac === f && !a.gone && a.n === 20), { arg: RB, timeout: 10000 });
  // B rides with its army, so it is on the field in front of everyone (A runs its soldiers, B sees them)
  const at = await ev(A, f => { const a = realmstead.armies.find(a => a.fac === f && !a.gone); return { x: a.x, z: a.z }; }, RB);
  await go(B, s => { const P = realmstead.player; P.x = s.x + 12; P.z = s.z; P.y = realmstead.groundAt(P.x, P.z); }, at);
  await until(A, f => realmstead.armies.some(a => a.fac === f && !a.gone && a.vis.length > 0), { arg: RB, timeout: 15000 });
  await until(B, f => realmstead.armies.some(a => a.fac === f && !a.gone) && realmstead.mobs.some(m => m.pup && m.fac === f && m.kind === 'soldier' && !m.troop), { arg: RB, timeout: 15000 });
  // A's tab dies without a word (no save on the way out)
  const cdp = await A.context().newCDPSession(A);
  await Promise.race([cdp.send('Page.crash').catch(() => {}), sleep(3000)]);   // (a crashed page never answers)
  await until(B, () => realmstead.mp.net.isHost, { timeout: 10000 });
  assert.equal(await atWar(B), true, 'the war still stands');
  await until(B, f => realmstead.armies.some(a => a.fac === f && !a.gone), { arg: RB, timeout: 5000 });
  // and its soldiers are on the field once, not twice (the old host's, now B's to run, and fresh ones)
  await until(B, f => realmstead.armies.some(a => a.fac === f && !a.gone && a.vis.length > 0), { arg: RB, timeout: 10000 });
  const field = await ev(B, f => ({ n: Math.ceil(realmstead.armies.find(a => a.fac === f && !a.gone).n), on: realmstead.mobs.filter(m => !m.dead && m.kind === 'soldier' && m.fac === f && !m.troop).length }), RB);
  assert.ok(field.on <= field.n, field.on + ' soldiers on the field for an army of ' + field.n);
  // someone arriving now finds B hosting
  const F = fakeClient(srv.url, W, newUid(), 'Fay');
  const w = await F.ready;
  const hostSeen = (w.peers || []).some(p => p.by === uB && p.p && p.p.h === 1) || await F.next(m => m.t === 'pres' && m.p && m.p.h === 1 && m.p.u === uB, 10000).then(() => true, () => false);
  await F.close();
  assert.ok(hostSeen, 'a newcomer sees B as host');
  await closePlayer(A).catch(() => {});
});

test('everyone leaves and returns', T, async () => {
  // what B (hosting) has when it saves and leaves
  const sig = p => ev(p, ([ra, rb, fa, fb]) => {
    const m = realmstead.mp, S = realmstead.structById, tp = m.troopsOf(rb);
    const res = realmstead.towers.filter(t => t.fac === rb).reduce((s, t) => s + (t.reserve || 0), 0);
    const field = realmstead.armies.filter(a => a.fac === rb && !a.gone).reduce((s, a) => s + Math.floor(a.n), 0);
    return { war: m.atWar(ra, rb), fa: S.get(fa).fac, fb: S.get(fb).fac, rulers: [m.facById[ra].ruler, m.facById[rb].ruler], troopsB: Math.floor(tp.army || 0) + res + field };
  }, [RA, RB, fireA, fireB]);
  const before = await sig(B);
  await ev(B, async () => { await realmstead.mp.saveWorld(); });
  await closePlayer(B);
  A = await openPlayer(browser, srv.url, { context: A.ctx, path: '/?w=' + W });
  await playWithFriends(A); await inWorld(A);
  assert.equal(await ev(A, () => realmstead.mp.net.isHost), true);
  assert.equal(await ev(A, () => realmstead.player.fac), RA, 'A rules its realm again');
  assert.deepEqual(await sig(A), before);
});

test('four in one world', T, async () => {
  B = await openPlayer(browser, srv.url, { context: B.ctx, path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  const pos = await ev(A, () => { const p = realmstead.player; return { x: Math.round(p.x), py: Math.round(p.y), z: Math.round(p.z) }; });
  const fakes = [];
  for (const name of ['Fen', 'Gil']) { const uid = newUid(), c = fakeClient(srv.url, W, uid, name); await c.ready; fakes.push({ c, uid }); }
  const t0 = await Promise.all([A, B].map(p => ev(p, () => realmstead.time)));
  const end = Date.now() + 60000;
  while (Date.now() < end) {
    for (const { c, uid } of fakes) c.send({ t: 'pres', p: { w: W, s: Date.now(), h: 0, yd: 0, u: uid, ...pos, x: pos.x + Math.random() * 4, f: 0, a: 1, fc: '', hp: 100, rd: 0, tl: '' } });
    await sleep(100);
  }
  for (const p of [A, B]) await until(p, () => realmstead.mp.MP.avatars.size === 3, { timeout: 10000 });
  const t1 = await Promise.all([A, B].map(p => ev(p, () => realmstead.time)));
  for (let i = 0; i < 2; i++) assert.ok(t1[i] - t0[i] > 0.04, 'the game kept running on page ' + 'AB'[i] + ': ' + (t1[i] - t0[i]).toFixed(3) + ' days');
  for (const { c } of fakes) await c.close();
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});
