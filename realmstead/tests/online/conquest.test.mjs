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

// A friend's blow on one of a realm's townsfolk, through the host (the owner, 20 December: "harming a civilian would not
// put you at war. Only killing a civilian will put you at war ... they won't chase you past the gates. But then after 2
// minutes, you're able to walk back in"). The host's watch turns on the friend, the friend's page has the town's gate shut
// on them, and two minutes on it opens again; a townsperson felled by the friend's blow is war (the friend rules a realm
// now) or a grudge.
test("a friend's blow on a townsperson: no war, the host's watch turns on them and the town's gate shuts on them for two minutes; one felled is war", T, async () => {
  const RB = await ev(B, () => realmstead.player.fac);
  // on the host: a walled town of a realm the AI rules, at peace with the friend's; the gate farthest out from its middle
  const t = await ev(A, rb => {
    const R = realmstead, F = id => R.mp.facById[id], S = R.spawn;
    const all = R.cities.map((c, i) => ({ c, i })).filter(({ c }) => c.t && c.t.fac && c.anchor && F(c.t.fac) && F(c.t.fac).ruler === 'ai' && !F(c.t.fac).fallen
      && c.t.fac !== rb && !(rb && R.atWar(rb, c.t.fac)) && (c.gates || []).some(g => g.ring !== 'inner'))
      .sort((a, b) => Math.hypot(a.c.x - S.x, a.c.z - S.z) - Math.hypot(b.c.x - S.x, b.c.z - S.z));
    if (!all.length) return null;
    const { c, i } = all[0];
    const outer = c.gates.map((g, gi) => ({ g, gi, d: Math.hypot(g.x - c.x, g.z - c.z) })).filter(o => o.g.ring !== 'inner').sort((a, b) => b.d - a.d)[0];
    const k = (outer.d + 14) / outer.d;
    return { i, fac: c.t.fac, gi: outer.gi, r: outer.d + 3, cx: c.x, cz: c.z, a: { x: c.anchor.x, z: c.anchor.z }, out: { x: c.x + (outer.g.x - c.x) * k, z: c.z + (outer.g.z - c.z) * k } };
  }, RB);
  assert.ok(t, "a walled town of a realm at peace with the friend's");
  // the host's player in the town too (its townsfolk come out near the host), and the friend by its middle
  await go(A, a => { const R = realmstead, P = R.player; if (!P.alive) R.respawn(); P.hp = 100; P.x = a.x + 3; P.z = a.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; }, t.a);
  await go(B, a => { const R = realmstead, P = R.player; if (!P.alive) R.respawn(); P.hp = 100; P.food = 90; P.x = a.x; P.z = a.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; }, t.a);
  await until(A, ([u, a]) => { const v = realmstead.mp.avByUid(u); return v && v.alive && Math.hypot(v.x - a.x, v.z - a.z) < 4; }, { arg: [uB, t.a], timeout: 30000 });
  // one of its townsfolk near the middle, standing
  const civ = `(t) => { const R = realmstead; return R.mobs.filter(m => !m.dead && m.fac === t.fac && (m.kind === 'villager' || (m.kind === 'citizen' && m.job !== 'guard' && m.job !== 'noble')) && !m.hidden && Math.hypot(m.x - t.cx, m.z - t.cz) < t.r - 9)
    .sort((a, b) => Math.hypot(a.x - t.a.x, a.z - t.a.z) - Math.hypot(b.x - t.a.x, b.z - t.a.z)).map(m => m.id)[0] || null; }`;
  // (by day: at night they sleep in their homes, so on through the day an eighth at a time until they are about)
  const findCiv = async () => { for (let k = 0; k < 9; k++) {
    const id = await until(A, `(${civ})(${JSON.stringify(t)})`, { timeout: 8000 }).catch(() => null); if (id) return id;
    await go(A, () => realmstead.setTime(realmstead.time + 0.125)); } return null; };
  const mid = await findCiv();
  assert.ok(mid, 'one of its townsfolk about');
  // (and another, kept for the felling blow at the end)
  const other = await ev(A, ([t, id]) => { const R = realmstead; return R.mobs.filter(m => !m.dead && m.id !== id && m.fac === t.fac && (m.kind === 'villager' || (m.kind === 'citizen' && m.job !== 'guard' && m.job !== 'noble'))).map(m => m.id)[0] || null; }, [t, mid]);
  await go(A, id => { const m = realmstead.mobs.find(m => m.id === id); m.hp = m.maxHp = 400; }, mid);
  await go(B, id => { realmstead.player.hp = 100; realmstead.mp.net.req({ op: 'hit', id, dmg: 20 }); }, mid);
  const host = await until(A, ([u, t, rb, id]) => {
    const R = realmstead, F = R.mp.facById[t.fac], a = F.affronts && F.affronts[u], v = R.mp.avByUid(u);
    if (!a || !(a.t > R.time)) return null;
    return { left: +(a.t - R.time).toFixed(3), war: !!(rb && R.atWar(rb, t.fac)), grudge: !!(F.grudges && F.grudges[u] > R.time),
      standing: R.mobs.some(m => m.id === id && !m.dead), roused: R.mobs.filter(o => !o.dead && o.fac === t.fac && o.kind === 'soldier' && o.enemy === v).length };
  }, { arg: [uB, t, RB, mid], timeout: 20000 });
  assert.ok(host.left > 0.19 && host.left <= 0.2, 'two minutes on the host: ' + JSON.stringify(host));
  assert.equal(host.war, false, 'no war: ' + JSON.stringify(host));
  assert.equal(host.grudge, false, 'no grudge: ' + JSON.stringify(host));
  assert.equal(host.standing, true, 'the townsperson stands');
  assert.ok(host.roused >= 1, "the host's watch turns on the friend: " + JSON.stringify(host));
  // the friend steps out past the gate: the watch lets them go, and the friend's page shuts the gate on them
  await go(B, o => { const R = realmstead, P = R.player; P.hp = 100; P.x = o.x; P.z = o.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; }, t.out);
  await until(A, ([u, o]) => { const v = realmstead.mp.avByUid(u); return v && Math.hypot(v.x - o.x, v.z - o.z) < 4; }, { arg: [uB, t.out], timeout: 30000 });
  await until(A, ([u, f]) => { const v = realmstead.mp.avByUid(u); return !realmstead.mobs.some(o => !o.dead && o.fac === f && o.kind === 'soldier' && o.enemy === v); }, { arg: [uB, t.fac], timeout: 20000 });
  await until(B, ([i, gi]) => { realmstead.player.hp = 100; return (realmstead.cities[i].gates[gi].drop || 0) > 0.9; }, { arg: [t.i, t.gi], timeout: 20000 });
  // two minutes on, on the host's clock: the friend's page opens the gate
  await go(A, () => realmstead.setTime(realmstead.time + 0.21));
  await until(B, ([i, gi]) => { realmstead.player.hp = 100; return (realmstead.cities[i].gates[gi].drop || 0) < 0.05; }, { arg: [t.i, t.gi], timeout: 20000 });
  // a townsperson felled by the friend's blow: war, for a friend who rules a realm; a grudge for one who does not
  await go(B, a => { const R = realmstead, P = R.player; P.hp = 100; P.x = a.x; P.z = a.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; }, t.a);
  await until(A, ([u, a]) => { const v = realmstead.mp.avByUid(u); return v && Math.hypot(v.x - a.x, v.z - a.z) < 4; }, { arg: [uB, t.a], timeout: 30000 });
  const mid2 = (other && await ev(A, id => realmstead.mobs.some(m => m.id === id && !m.dead), other)) ? other : await findCiv();
  const why = mid2 ? null : await ev(A, t => { let tried; try { tried = (0, eval)('(' + t.civ + ')')(t); } catch (e) { tried = 'threw: ' + String(e).slice(0, 160); } const R = realmstead, P = R.player, F = m => !m.dead && m.fac === t.fac && (m.kind === 'villager' || m.kind === 'citizen');
    const all = R.mobs.filter(F); return { time: +R.time.toFixed(3), host: [Math.round(P.x), Math.round(P.z), P.alive], n: all.length, hidden: all.filter(m => m.hidden).length,
      near: all.filter(m => !m.hidden).map(m => Math.round(Math.hypot(m.x - t.cx, m.z - t.cz))).sort((a, b) => a - b).slice(0, 8), r: t.r,
      kinds: [...new Set(all.map(m => m.kind + ':' + (m.job || '')))].slice(0, 8), vis: document.visibilityState, tried }; }, { ...t, civ });
  assert.ok(mid2, 'one of its townsfolk about, two minutes on: ' + JSON.stringify(why));
  await go(A, id => { const m = realmstead.mobs.find(m => m.id === id); m.hp = m.maxHp = 1; }, mid2);
  await go(B, id => { realmstead.mp.net.req({ op: 'hit', id, dmg: 20 }); }, mid2);
  const felled = await until(A, ([u, t, rb, id]) => { const R = realmstead, F = R.mp.facById[t.fac];
    if (R.mobs.some(m => m.id === id && !m.dead)) return null;
    const r = { war: !!(rb && R.atWar(rb, t.fac)), grudge: !!(F.grudges && F.grudges[u] > R.time) }; return r.war || r.grudge ? r : null; }, { arg: [uB, t, RB, mid2], timeout: 20000 });
  assert.ok(RB ? felled.war : felled.grudge, (RB ? 'war, for a friend who rules a realm: ' : 'a grudge: ') + JSON.stringify(felled));
  if (RB) await go(A, ([rb, f]) => realmstead.setWar(rb, f, false, true), [RB, t.fac]);
});

// (edits120) the friend gives up the realm they founded at the fire: P asks once and P again gives it up. The host puts
// out its fires and the realm falls; the friend belongs to no realm, on the host and on their own page, where its fires
// show out too
test('a friend abandons their realm: the host puts out its fires and it falls; the friend belongs to no realm', T, async () => {
  const RB = await ev(B, () => realmstead.player.fac);
  assert.ok(RB, 'the friend rules a realm');
  await until(A, ([rb]) => realmstead.towers.some(t => t.fac === rb), { arg: [RB], timeout: 20000 });
  await B.keyboard.press('KeyP');
  await sleep(300);
  assert.equal(await ev(B, () => realmstead.player.fac), RB, 'one press gives up nothing');
  assert.ok(await ev(B, () => realmstead.notes.some(t => /Abandon/.test(t))), 'asked');
  await sleep(500); await B.keyboard.press('KeyP');
  await until(B, () => realmstead.player.fac == null, { timeout: 10000 });
  const host = await until(A, ([rb, u, id]) => { const R = realmstead, F = R.mp.facById[rb], v = R.mp.avByUid(u);
    if (!F || !F.fallen || R.towers.some(t => t.fac === rb) || !v || v.fac) return null;
    return { fire: R.structById.get(id).fac || null, people: R.mobs.filter(m => !m.dead && m.fac === rb).length }; }, { arg: [RB, uB, FIRE], timeout: 20000 });
  assert.equal(host.fire, null, 'the fire the friend took is out');
  assert.equal(host.people, 0, 'the realm\'s soldiers and people are gone');
  await until(B, ([rb, id]) => !realmstead.towers.some(t => t.fac === rb) && !realmstead.structById.get(id).fac, { arg: [RB, FIRE], timeout: 20000 });
  assert.ok(await ev(B, () => realmstead.notes.some(t => /You abandoned/.test(t)) && !realmstead.notes.some(t => /Light a new torch/.test(t))), 'told, with no word to begin again');
});
