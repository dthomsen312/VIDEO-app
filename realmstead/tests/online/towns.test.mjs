// Towns in online play (edits133). Only the host founds towns, and nothing sent a town made in play to a friend's page:
// a friend's page had the fire alone, the host's townsfolk walking streets it did not have, and no walls to stop the
// friend. A friend's own fire raised to a Town Square grew no town anywhere. And a far realm was raised by whichever page
// came near it (the critic's survey A9): a friend near one raised it on their own page alone, with buildings of their own
// numbering, and the host never did until the host came near.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/towns.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, go } from './harness.mjs';

let srv, browser, A, B;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
// a town as a page has it, once it has done growing: where, its kind and gates, its fire, its streets, walls and homes
const townAt = async (p, at) => {
  await until(p, () => !realmstead.growJob && !realmstead.growQ.length, { timeout: 30000 }).catch(() => {});
  return ev(p, at => { const c = realmstead.cities.find(c => Math.hypot(c.x - at.x, c.z - at.z) < 0.01); if (!c) return null;
    return { x: c.x, z: c.z, kind: c.kind, an: c.angles ? c.angles.slice() : null, tid: c.t ? c.t.id : null, nodes: c.nodes.length, segs: c.segs.length, gates: c.gates.length, houses: (c.houses || []).length }; }, at);
};

before(async () => {
  srv = await startServer(8802); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test("a friend's fire raised to a Town Square grows a town on the host's page, and the same town on the friend's", T, async () => {
  const RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb]; return !!F && F.ruler === u; }, { arg: [uB, RB], timeout: 60000 });
  // open, level ground near the host, clear of every town and fire, where a village can stand round a fire
  const spot = await ev(A, () => {
    const R = realmstead, P = R.player, K = R.cityK('village').R, KT = R.cityK('town').R;
    for (let k = 0; k < 600; k++) {
      const a = k * 2.399, d = 140 + k * 2, x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d, g0 = R.groundAt(x, z);
      if (g0 <= 2 || R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + KT + 40) || R.towers.some(t => Math.hypot(t.x - x, t.z - z) < 100)) continue;
      let ok = true, low = 0;
      for (const rr of [K * 0.5, K, KT]) for (let i = 0; i < 12 && ok; i++) { const b = i / 12 * 6.283, h = R.groundAt(x + Math.cos(b) * rr, z + Math.sin(b) * rr); if (h < 1) low++; if (low > 4 || Math.abs(h - g0) > 8) ok = false; }
      if (ok) return { x, z };
    }
    return null;
  });
  assert.ok(spot, 'open, level ground for a village');
  const fire = await ev(A, ([rb, s]) => realmstead.mp.addStruct('tower', s.x, s.z, { fac: rb, tier: 2 }).id, [RB, spot]);
  await until(B, ([id, rb]) => { const t = realmstead.structById.get(id); return !!t && t.fac === rb && t.tier === 2; }, { arg: [fire, RB], timeout: 30000 });
  // the friend raises it a step, asking the host: a Town Square
  await go(B, id => { const R = realmstead, t = R.structById.get(id), N = R.TIERS[t.tier + 1]; for (const c in N.cost) R.give(c, N.cost[c]); R.upgradeTower(t); }, fire);
  await until(A, id => { const t = realmstead.structById.get(id); return t.tier === 3 && !!t.city; }, { arg: fire, timeout: 30000 }).catch(() => {});
  const at = await ev(A, id => { const t = realmstead.structById.get(id); return { tier: t.tier, city: t.city ? { x: t.city.x, z: t.city.z } : null }; }, fire);
  assert.equal(at.tier, 3, 'the host raised the fire to a Town Square');
  assert.ok(at.city, "the host raises a town round the friend's fire");
  const a = await townAt(A, at.city);
  await until(B, c => realmstead.cities.some(q => Math.hypot(q.x - c.x, q.z - c.z) < 0.01), { arg: at.city, timeout: 60000 }).catch(() => {});
  const b = await townAt(B, at.city);
  assert.ok(a.nodes > 0 && a.houses > 0 && a.tid === fire, `a town with streets and homes round the friend's fire: ${JSON.stringify(a)}`);
  assert.ok(b, `the friend has the town round their fire: ${JSON.stringify(a)}`);
  assert.deepEqual(b, a, 'the same town round the same fire: gates, streets, walls and homes');
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("a town a realm founds while a friend plays reaches the friend: the same streets, gates and fire", T, async () => {
  const made = await ev(A, () => {
    const R = realmstead, caps = R.towers.filter(t => t.isCapital && t.city && t.fac && R.mp.facById[t.fac] && !R.mp.facById[t.fac].fallen && R.mp.facById[t.fac].ruler === 'ai');
    for (const cap of caps) { const f = R.mp.facById[cap.fac]; for (let k = 0; k < 6; k++) if (R.foundTown(f, cap)) { const c = R.cities[R.cities.length - 1]; return { x: c.x, z: c.z }; } }
    return null;
  });
  assert.ok(made, 'the host founds a town');
  const a = await townAt(A, made);
  await until(B, at => realmstead.cities.some(c => Math.hypot(c.x - at.x, c.z - at.z) < 0.01), { arg: made, timeout: 60000 }).catch(() => {});
  const b = await townAt(B, made);
  assert.ok(a.nodes > 0 && a.houses > 0, `a town with streets and homes: ${JSON.stringify(a)}`);
  assert.ok(b, `the friend has the town: ${JSON.stringify(a)}`);
  assert.deepEqual(b, a, 'the same town round the same fire, with the same gates, streets, walls and homes');
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test('a far realm a friend comes near is raised by the host, and reaches the friend as the host raised it', T, async () => {
  // the nearest far realm not yet raised; the friend goes 1000 m from it, the host stays where it is
  const fr = await ev(B, () => { const P = realmstead.player, L = realmstead.FAR.filter(f => !f.built).sort((p, q) => Math.hypot(p.x - P.x, p.z - P.z) - Math.hypot(q.x - P.x, q.z - P.z)); return L[0] && { id: L[0].id, x: L[0].x, z: L[0].z }; });
  assert.ok(fr, 'a far realm not yet raised');
  const hostAway = await ev(A, f => Math.hypot(realmstead.player.x - f.x, realmstead.player.z - f.z), fr);
  assert.ok(hostAway > 1150, `the host is far from it: ${hostAway}`);
  await go(B, f => { const R = realmstead, P = R.player, a0 = Math.atan2(P.x - f.x, P.z - f.z);
    for (let k = 0; k < 24; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.13, x = f.x + Math.sin(a) * 1000, z = f.z + Math.cos(a) * 1000; if (R.groundAt(x, z) > 1) { P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.1; P.vx = P.vz = P.vy = 0; return; } } }, fr);
  // the host raises it, and the friend gets it from the host
  await until(A, id => realmstead.towers.some(t => t.fac === id && t.isCapital), { arg: fr.id, timeout: 60000 }).catch(() => {});
  const capA = await ev(A, id => { const t = realmstead.towers.find(t => t.fac === id && t.isCapital); return t ? { id: t.id, x: +t.x.toFixed(2), z: +t.z.toFixed(2), city: t.city ? { x: t.city.x, z: t.city.z } : null } : null; }, fr.id);
  const builtA = await ev(A, id => !!(realmstead.FAR.find(f => f.id === id) || {}).built, fr.id);
  assert.ok(capA && builtA, `the host raised the far realm a friend came near: ${JSON.stringify({ capA, builtA })}`);
  await until(B, c => realmstead.towers.some(t => t.id === c.id && t.city), { arg: capA, timeout: 60000 }).catch(() => {});
  const capsB = await ev(B, id => realmstead.towers.filter(t => t.fac === id && t.isCapital).map(t => ({ id: t.id, x: +t.x.toFixed(2), z: +t.z.toFixed(2), city: t.city ? { x: t.city.x, z: t.city.z } : null })), fr.id);
  assert.deepEqual(capsB, [capA], 'the friend has the host\'s capital, round the host\'s city, and none of its own');
  if (capA.city) { const a = await townAt(A, capA.city), b = await townAt(B, capA.city); assert.deepEqual(b, a, 'the same city on both pages'); }
  assert.ok(await ev(B, id => !!(realmstead.FAR.find(f => f.id === id) || {}).built, fr.id), 'the friend knows it is raised (were they to host, it is not raised again)');
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});
