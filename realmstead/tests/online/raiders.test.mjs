// Raiders in a shared world (the owner, 24 December: settlements held "so long as they can upkeep them and defend them
// from other players and random crusaders and attackers"). The host sends the outlaws' warbands against a friend's realm
// of two fires as against its own: the friend is told, the friend's war bar counts the warband down, and an unguarded fire
// taken shows on the friend's page as the outlaws', with word of it.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/raiders.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, go } from './harness.mjs';

let srv, browser, A, B;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
let BF, FIRES;

before(async () => {
  srv = await startServer(8795); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  // the friend founds a realm; the host lays down two of its fires, well apart, on open ground near the start
  await go(B, () => realmstead.mp.foundRealm());
  await until(A, u => { const a = realmstead.mp.avByUid(u), F = a && a.fac && realmstead.mp.facById[a.fac]; return !!F && F.ruler === u; }, { arg: uB, timeout: 30000 });
  BF = await ev(A, u => realmstead.mp.avByUid(u).fac, uB);
  FIRES = await ev(A, ([fac, u]) => {
    const R = realmstead, S = R.spawn, out = [];
    for (let k = 0; k < 600 && out.length < 2; k++) {
      const a = k * 2.39996, r = 40 + k * 2, x = S.x + Math.sin(a) * r, z = S.z + Math.cos(a) * r;
      if (R.groundAt(x, z) < 1 || R.cityOf(x, z, 30)) continue;
      if (R.towers.some(t => Math.hypot(t.x - x, t.z - z) < 170)) continue;
      out.push(R.mp.addStruct('tower', x, z, { fac, tier: 2, owner: u }).id);
    }
    return out;
  }, [BF, uB]);
  assert.equal(FIRES.length, 2, 'room for two fires');
  await until(B, ids => ids.every(id => realmstead.structById.has(id)), { arg: FIRES, timeout: 30000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test("the host sends a warband against a friend's realm of two fires: the friend is told and the war bar counts it down", T, async () => {
  const raid = await ev(A, () => {
    const mr = Math.random; Math.random = () => 0.001; try { realmstead.raidDay(6); } finally { Math.random = mr; }
    const a = realmstead.RAID.live[0]; return a ? { id: a.id, fire: a.raid.fire, fac: a.raid.fac, n: a.n } : null;
  });
  assert.ok(raid, 'a raid set out');
  assert.equal(raid.fac, BF, "against the friend's realm");
  assert.ok(FIRES.includes(raid.fire), "on one of the friend's fires");
  await until(B, () => realmstead.notes.some(t => /warband of \d+ outlaws marches on your/.test(t)), { timeout: 20000 });
  await until(B, id => realmstead.armies.some(a => a.id === id && a.fac === 'outlaws'), { arg: raid.id, timeout: 20000 });
  const bar = await ev(B, id => { realmstead.warBar(); return realmstead.WAR.list.some(o => o.a.id === id) && /Outlaws/.test(document.getElementById('warbar').innerHTML); }, raid.id);
  assert.ok(bar, "the friend's war bar shows the warband");
});

test("an unguarded fire of the friend's falls: the friend's page shows it as the outlaws', with word of it", T, async () => {
  const fire = await ev(A, () => realmstead.RAID.live[0].raid.fire);
  // everyone well away (the siege is reckoned unseen)
  for (const p of [A, B]) await go(p, () => { const P = realmstead.player; P.x += 700; P.z += 700; P.y = realmstead.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; });
  await until(A, ([u, id]) => { const a = realmstead.mp.avByUid(u), t = realmstead.structById.get(id); return a && Math.hypot(a.x - t.x, a.z - t.z) > 400; }, { arg: [uB, fire], timeout: 30000 });
  const took = await ev(A, id => { const R = realmstead, t = R.structById.get(id);
    for (let i = 0; i < 600; i++) { R.armyJobs(50); R.armyTick(1); R.raidTick(); if (t.fac === 'outlaws') return i + 1; }
    return -1; }, fire);
  assert.ok(took > 0, 'the warband took the fire on the host');
  await until(B, id => (realmstead.structById.get(id) || {}).fac === 'outlaws', { arg: fire, timeout: 20000 });
  await until(B, () => realmstead.notes.some(t => /Outlaws have taken your/.test(t)), { timeout: 20000 });
});
