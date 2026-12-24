// A friend's siege ladder in a shared world (the owner, 20 December: "the siege ladder looks fucking terrible and it
// doesn't even work. I need you to fix that."): a friend at war with a walled city sets a ladder against its wall
// through the host. The host and the friend's page both have it on that stretch of wall, worked out the same, and the
// friend climbs it, over the top.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/ladder.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid, go } from './harness.mjs';

let srv, browser, A, B, RB, PICK;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);

// a stretch of an AI realm's city wall with level dry open ground a few steps out from it and in from it, away from gates,
// towers and stairs (as tests/play/siegeladder.test.mjs chooses one)
const FIND = (not) => {
  const R = realmstead, g = (x, z) => R.groundAt(x, z), F = id => R.mp.facById[id];
  let best = null;
  R.cities.forEach((c, ci) => {
    if (best || !c.K || !c.K.wallH || !c.t || !c.t.fac || not.includes(c.t.fac) || !F(c.t.fac) || F(c.t.fac).ruler !== 'ai') return;
    c.segs.forEach((sg, si) => {
      if (best || sg.broken || !sg.par || sg.ring === 'inner') return;
      const nx = Math.sin(sg.ry), nz = Math.cos(sg.ry), tx = Math.cos(sg.ry), tz = -Math.sin(sg.ry), at = (u, v) => [sg.x + nx * u + tx * v, sg.z + nz * u + tz * v];
      if (c.gates.some(q => Math.hypot(q.x - sg.x, q.z - sg.z) < 26) || c.wtowers.some(q => Math.hypot(q.x - sg.x, q.z - sg.z) < 7)) return;
      if ((c.ramps || []).some(q => Math.hypot(q.x - sg.x, q.z - sg.z) < q.hx + 8)) return;
      const gO = g(...at(4, 0)), gI = g(...at(-3.5, 0));
      if (sg.top - gO < c.K.wallH - 1.2 || sg.top - gO > c.K.wallH + 1.5 || sg.top - gI > c.K.wallH + 1.5) return;
      for (const u of [1.4, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, -1.6, -2.4, -3.2, -4, -4.8]) for (const v of [-0.7, 0, 0.7]) {
        const p = at(u, v), h = g(...p); if (h < 0.5 || R.slopeAt(...p) > 0.35 || Math.abs(h - (u > 0 ? gO : gI)) > 0.9 || !R.navStep(p[0], p[1], h)) return; }
      best = { ci, si, fac: c.t.fac, top: sg.top, x: sg.x, z: sg.z, ry: sg.ry };
    });
  });
  return best;
};

before(async () => {
  srv = await startServer(8801); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  // the friend rules a realm (it arrives on the host); a city wall of an AI realm to climb, at war with the friend's
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, rb => !!realmstead.mp.facById[rb], { arg: RB, timeout: 30000 });
  const RA = await ev(A, () => realmstead.player.fac || null);
  PICK = await ev(A, FIND, [RB, RA, 'outlaws'].filter(Boolean));
  assert.ok(PICK, 'a stretch of an AI city wall with open ground on both sides, in this world');
  await go(A, ([rb, f]) => realmstead.setWar(rb, f, true, true), [RB, PICK.fac]);
  await until(B, ([rb, f]) => realmstead.mp.atWar(rb, f), { arg: [RB, PICK.fac], timeout: 30000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

// the ladder on a page: its stretch of wall, and the climber's way it lays on that city's wall
const ladderOn = p => { const R = realmstead, s = R.structs.find(s => s.type === 'ladder' && s.fac === p.rb); if (!s) return null;
  const L = R.LADS.find(L => L.c === R.cities[p.ci]); return { seg: s.seg, lads: R.LADS.length, on: !!L, top: L ? +L.HT.toFixed(2) : null, A: L ? L.A.map(v => +v.toFixed(2)) : null, mark: !!R.cities[p.ci].segs[p.si].ladder }; };

test("a friend's ladder, set through the host, stands on the same stretch of wall on both pages", T, async () => {
  // the friend stands before the wall with a ladder in hand and wood in the pack, and sets it
  await go(B, p => { const R = realmstead, P = R.player, nx = Math.sin(p.ry), nz = Math.cos(p.ry);
    if (!P.alive) R.respawn(); P.hp = 100; P.food = 90;
    P.x = p.x + nx * 3; P.z = p.z + nz * 3; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; R.cam.yaw = Math.atan2(-nx, -nz); R.step(3, 1 / 60);
    R.give('wood', 30); P.build = 'ladder'; R.tryPlace('ladder'); P.build = null; }, PICK);
  const arg = { ...PICK, rb: RB };
  const host = await until(A, ladderOn, { arg, timeout: 30000 });
  const mine = await until(B, ladderOn, { arg, timeout: 30000 });
  assert.deepEqual(host.seg, [PICK.ci, PICK.si], 'the host set it on that stretch: ' + JSON.stringify(host));
  assert.ok(host.on && host.lads === 1 && host.mark, 'the host has its way over that wall: ' + JSON.stringify(host));
  assert.deepEqual(mine.seg, [PICK.ci, PICK.si], "on the friend's page, on that stretch: " + JSON.stringify(mine));
  assert.ok(mine.on && mine.lads === 1 && mine.mark, "the friend's page has its way over that wall: " + JSON.stringify(mine));
  assert.deepEqual([mine.top, mine.A], [host.top, host.A], 'worked out the same on both pages');
});

test('the friend climbs it, up to the top of the wall', T, async () => {
  // walking at the wall from 8 m out, facing it
  await go(B, p => { const R = realmstead, P = R.player, L = R.LADS[0], [x, z] = L.at(8, 0);
    P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; P.hp = 100; R.step(10, 1 / 60); }, PICK);
  const r = await ev(B, () => { const R = realmstead, P = R.player, L = R.LADS[0], K = R.keys, yaw = Math.atan2(-L.n[0], -L.n[1]);
    let yMax = -1e9, through = null, climbed = 0; K.KeyW = true;
    for (let i = 0; i < 1800 && yMax < L.T - 0.05; i++) { R.cam.yaw = yaw; R.step(1, 1 / 60);
      const u = (P.x - L.W[0]) * L.n[0] + (P.z - L.W[1]) * L.n[1]; yMax = Math.max(yMax, P.y); if (P.climbing) climbed++;
      if (Math.abs(u) < 0.9 && P.y < L.T - 0.2 && !through) through = [+u.toFixed(2), +P.y.toFixed(2)]; }
    K.KeyW = false; R.step(5, 1 / 60); return { yMax: +yMax.toFixed(2), top: +L.T.toFixed(2), through, climbed }; });
  assert.ok(r.yMax >= r.top - 0.05, 'up to the top: ' + JSON.stringify(r));
  assert.ok(!r.through && r.climbed > 30, 'climbing, never through the wall: ' + JSON.stringify(r));
  // the host sees the friend up there
  await until(A, ([u, top]) => { const a = realmstead.mp.avByUid(u); return a && a.y > top - 1.5; }, { arg: [uB, r.top], timeout: 20000 });
});

test('no errors on either page', () => { for (const p of [A, B]) assert.deepEqual(p.errors.filter(e => !/favicon|404/.test(e)), [], 'page errors'); });
