// A war won in one life, in a shared world (the owner, 24 December): a friend fights for a realm's fire through the host.
// The guards the friend cuts down stay down while the friend lives; the friend dies and they all stand again, and the
// friend is told; cut down to the last in one life, the fire is the friend's to take, and taking it founds the friend a
// realm. A friend's page is sent each realm's garrison, so it knows whether a capital is still held.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/conquest.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid, go } from './harness.mjs';

let srv, browser, A, B, W;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
let FIRE, FULL, FAC;

before(async () => {
  srv = await startServer(8794); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  // on the host: an AI realm's fire that is not its capital, nearest the start, fully manned, its realm fed
  const pick = await ev(A, () => {
    const R = realmstead, F = id => R.mp.facById[id], S = R.spawn;
    const t = R.towers.filter(t => t.fac && !t.isCapital && F(t.fac) && F(t.fac).ruler === 'ai' && !F(t.fac).fallen && t.tier >= 1)
      .sort((a, b) => Math.hypot(a.x - S.x, a.z - S.z) - Math.hypot(b.x - S.x, b.z - S.z))[0];
    if (!t) return null;
    const f = F(t.fac); t.guard = 3 + t.tier * 2; f.garrison = 60; f.hungry = false;
    return { id: t.id, full: t.guard, fac: t.fac, x: t.x, z: t.z };
  });
  assert.ok(pick, 'an AI realm\'s fire in this world');
  FIRE = pick.id; FULL = pick.full; FAC = pick.fac;
  await until(B, id => realmstead.structById.has(id), { arg: FIRE, timeout: 30000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

// the friend set down d m from the fire, alive and whole; the host sees their figure there
async function friendAt(d) {
  await go(B, ([id, d]) => { const R = realmstead, t = R.structById.get(id), P = R.player; if (!P.alive) R.respawn(); P.hp = 100; P.food = 90;
    P.x = t.x + d; P.z = t.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; }, [FIRE, d]);
  await until(A, ([u, id, d]) => { const a = realmstead.mp.avByUid(u), t = realmstead.structById.get(id); return a && a.alive && Math.abs(Math.hypot(a.x - t.x, a.z - t.z) - d) < 3; }, { arg: [uB, FIRE, d], timeout: 30000 });
}
// the guards the host shows at the fire
const guardsOnHost = () => ev(A, id => { const t = realmstead.structById.get(id); return (t.gv || []).filter(m => !m.dead && m.fac === t.fac).map(m => m.id); }, FIRE);
// the friend's blows on a guard, through the host, until it falls
async function friendStrikes(gid) {
  for (let k = 0; k < 12; k++) {
    if (await ev(A, gid => !realmstead.mobs.some(m => m.id === gid && !m.dead), gid)) return true;
    await go(B, gid => { realmstead.player.hp = 100; realmstead.mp.net.req({ op: 'hit', id: gid, dmg: 60 }); }, gid);
    await sleep(250);
  }
  return ev(A, gid => !realmstead.mobs.some(m => m.id === gid && !m.dead), gid);
}
const guardOnHost = () => ev(A, id => realmstead.structById.get(id).guard || 0, FIRE);

test("a friend's guards cut down stay down while the friend lives, and stand again at the friend's death", T, async () => {
  await friendAt(5);
  await until(A, id => { const t = realmstead.structById.get(id); return (t.gv || []).filter(m => !m.dead).length >= 3; }, { arg: FIRE, timeout: 30000 });
  const g = await guardsOnHost();
  assert.ok(await friendStrikes(g[0]), 'the first guard falls to the friend');
  assert.ok(await friendStrikes(g[1]), 'the second guard falls to the friend');
  assert.equal(await guardOnHost(), FULL - 2, 'two guards down on the host');
  const fight = await ev(A, id => { const A = realmstead.ASL.get(id); return A ? [...A.by.keys()] : null; }, FIRE);
  assert.deepEqual(fight, [uB], "the fight is the friend's");
  // the realm's economy ticks on: no guard joins the fire while the friend lives
  await go(A, () => { for (let i = 0; i < 40; i++) realmstead.econTick(); });
  assert.equal(await guardOnHost(), FULL - 2, 'none joined the fire');
  // the friend dies: every guard stands again, and the friend is told
  await go(B, () => realmstead.die('Cut down at the fire.'));
  await until(A, ([id, n]) => (realmstead.structById.get(id).guard || 0) === n, { arg: [FIRE, FULL], timeout: 20000 });
  await until(B, () => realmstead.notes.some(t => /soldiers stand again/.test(t)), { timeout: 20000 });
  await until(B, ([id, n]) => (realmstead.structById.get(id).guard || 0) === n, { arg: [FIRE, FULL], timeout: 20000 });
});

test('every guard cut down in one life: the friend takes the fire, founding a realm of their own', T, async () => {
  await friendAt(4);
  for (let round = 0; round < 12 && (await guardOnHost()) > 0; round++) {
    const g = await guardsOnHost();
    for (const id of g) await friendStrikes(id);
    await sleep(1600);   // (more come out with the host's next look at its fires' guards)
  }
  assert.equal(await guardOnHost(), 0, 'every guard down on the host');
  await until(B, () => realmstead.notes.some(t => /yours to take/.test(t)), { timeout: 20000 });
  // at the fire the friend is offered to take it, with E, and takes it
  await friendAt(2.2);
  await until(B, id => (realmstead.structById.get(id).guard || 0) === 0, { arg: FIRE, timeout: 20000 });
  const take = await ev(B, () => { const a = realmstead.getActionsX().find(a => /^Take this /.test(a.label)); return a ? { key: a.key, label: a.label } : null; });
  assert.ok(take, "the friend is offered to take the fire");
  assert.equal(take.key, 'E');
  assert.match(take.label, /as your own$/, 'as the first fire of a realm of their own: ' + take.label);
  await go(B, () => realmstead.getActionsX().find(a => /^Take this /.test(a.label)).run());
  const RB = await ev(B, () => realmstead.player.fac);
  assert.ok(RB, 'taking it founded the friend a realm');
  await until(A, ([id, rb]) => realmstead.structById.get(id).fac === rb, { arg: [FIRE, RB], timeout: 20000 });
  await until(B, ([id, rb]) => realmstead.structById.get(id).fac === rb, { arg: [FIRE, RB], timeout: 20000 });
  assert.equal(await ev(A, id => !!realmstead.ASL.get(id), FIRE), false, 'the fight is over');
});

test("a friend's page is sent each realm's garrison", T, async () => {
  // (the host's own realm can change its garrison in the meantime: refilling the ruler's knights from it, or growing it
  // from stock; so the host holds the value until the friend's page shows it)
  const shows = async v => { const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      await go(A, ([f, v]) => { realmstead.mp.facById[f].garrison = v; }, [FAC, v]);
      if (await ev(B, ([f, v]) => { const F = realmstead.mp.facById[f]; return !!F && F.garrison === v; }, [FAC, v])) return true;
      await sleep(250); }
    return false; };
  assert.ok(await shows(17), 'the friend sees a garrison of 17');
  assert.ok(await shows(0), 'and then of none');
});
