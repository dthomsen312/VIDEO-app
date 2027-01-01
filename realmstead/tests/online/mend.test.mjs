// The repair hammer in a shared world (edits247, parts/mend.js). A house of a friend's own realm is damaged: on both pages the same pieces are gone. The friend
// hammers; the host owns its health, the goods go out of the friend's stores, and on both pages the pieces come back. Nobody mends a realm's house that is not his.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/mend.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B, ID;
// that building as a page has it: its health and everything drawn of it as one number
const look = (p, id) => ev(p, id => { const s = __E('structById').get(id); if (!s) return null; s.group.updateMatrixWorld(true); const I = new THREE.Matrix4().copy(s.group.matrixWorld).invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), c = [0, 0, 0]; let h = 0, n = 0; s.group.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.visible || m === s.small || m.material.transparent || !m.geometry.attributes.surf) return; M.multiplyMatrices(I, m.matrixWorld); const G = m.geometry, P = G.attributes.position, ix = G.index, r = G.drawRange, e = Math.min(ix ? ix.count : P.count, r.start + r.count); for (let i = r.start; i + 2 < e; i += 3) { const k = [0, 1, 2].map(j => ix ? ix.getX(i + j) : i + j); if (k[0] === k[1]) continue; for (const j of k) { v.fromBufferAttribute(P, j).applyMatrix4(M); c[0] += Math.abs(v.x); c[1] += Math.abs(v.y); c[2] += Math.abs(v.z); } n++; } }); return { hp: s.hp / s.maxHp, n, c: c.map(q => Math.round(q)) }; }, id);
// the same on both pages: as many triangles, as healthy, and the sums of where they are within a few units of some twenty thousand (a place is sent in centimetres)
const same = (a, b) => !!a && !!b && a.n === b.n && Math.abs(a.hp - b.hp) < 0.01 && a.c.every((v, i) => Math.abs(v - b.c[i]) <= 4);
// both stand before it, and wait until nothing more changes
const stand = (p, id, d) => ev(p, ([id, d]) => { const s = __E('structById').get(id), B = __E('BSIZE')[s.type], a = s.ry || 0, r = B[1] / 2 + d, P = realmstead.player; __S.put(s.x + Math.sin(a) * r, s.z + Math.cos(a) * r); realmstead.cam.yaw = a + Math.PI; realmstead.cam.pitch = 0.45; P.face = realmstead.cam.yaw; }, [id, d]);
const settle = async id => { let q = ''; for (let i = 0; i < 40; i++) { await sleep(700); const r = J([await look(A, id), await look(B, id)]); if (r === q) return JSON.parse(r); q = r; } return JSON.parse(q); };

// (no villagers at it meanwhile: RSE.none)
before(async () => { P = await openPair(+(process.env.MEND_PORT || 8842)); ({ A, B } = P); for (const p of [A, B]) await ev(p, () => { __E('RSE').none = true; }); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a house of the friend’s, damaged: the same pieces are gone on both pages', T, async () => {
  const L = await ev(B, () => { const f = window.__fire; __S.put(f.x, f.z + 6); const q = [9, 8, 7].flatMap(h => __S.lots(h, 4, 22))[0]; return q ? [q.x, q.z] : null; }); assert.ok(L, 'open land');
  ID = await ev(A, ([[x, z], fac, uid]) => { const s = __E('buildFor')(uid, fac, { type: 'hut', x, z, face: 0.4 }); return s && s.id; }, [L, P.RB, P.uB]); assert.ok(ID, 'a hut'); await until(B, id => !!__E('structById').get(id), { arg: ID, timeout: 30000 });
  for (const p of [A, B]) { await ev(p, () => __S.fp(true)); await stand(p, ID, p === A ? 9 : 7); } const [a0, b0] = await settle(ID); assert.ok(same(a0, b0), 'one house on both ' + J([a0, b0])); await ev(A, id => { const s = __E('structById').get(id); s.hp = s.maxHp * 0.4; }, ID); await until(B, id => { const s = __E('structById').get(id); return s.hp < s.maxHp * 0.45; }, { arg: ID, timeout: 30000 });
  for (const p of [A, B]) await until(p, id => !!__E('structById').get(id).mnd, { arg: ID, timeout: 120000 });   // (its damaged shape is made a little each frame: on a busy machine that takes its time)
  const [a, b] = await settle(ID); console.log(J([a0, a, b])); assert.ok(a.n !== a0.n, 'pieces gone'); assert.ok(same(a, b), 'the same on both ' + J([a, b]));
});

test('the friend hammers it back for goods of his own; the host sees hammer and pieces; whole on both', T, async () => {
  await ev(B, () => { const E = __E; if (!E('TOOLS').includes('hammer')) return; __S.rich(); E('inv').hammer = 1; realmstead.player.build = null; realmstead.player.sel = E('TOOLS').indexOf('hammer'); }); const g0 = await ev(B, () => [__E('inv').wood, __E('inv').stone]), gA = await ev(A, () => [__E('inv').wood, __E('inv').stone]); let n = 0, hand = 0, seen = []; await stand(B, ID, 1.6); await sleep(800);
  for (; n < 30; n++) { const t = await ev(B, id => { const s = __E('structById').get(id); if (s.hp >= s.maxHp) return null; realmstead.player.cd = 0; __E('primary')(); return __E('simT'); }, ID); if (t === null) break; await until(B, t => __E('simT') > t + 0.65, { arg: t, timeout: 30000 });   // (a blow takes its time in the game’s own seconds)
    if (n === 3) { await sleep(1200); seen = [await look(A, ID), await look(B, ID)]; hand = await ev(A, u => { const a = realmstead.mp.avByUid(u); return a && a.tool; }, P.uB); } }
  const [a, b] = await settle(ID), g1 = await ev(B, () => [__E('inv').wood, __E('inv').stone]), gB = await ev(A, () => [__E('inv').wood, __E('inv').stone]); console.log(J({ n, hand, seen, a, b, took: [g0[0] - g1[0], g0[1] - g1[1]] })); assert.ok(a.hp === 1 && b.hp === 1, 'whole on both ' + J([a.hp, b.hp])); assert.ok(n >= 8 && n <= 13, 'in about ten blows ' + n); assert.equal(hand, 'hammer', 'the host sees the hammer'); assert.ok(Math.abs(seen[0].hp - seen[1].hp) < 0.02 && Math.abs(seen[0].n - seen[1].n) <= 0.03 * seen[0].n, 'half-way the same on both, but for a piece that is just coming back ' + J(seen));   // (each page knows its health to a few thousandths: a single piece can be there on one and not yet on the other) assert.ok(same(a, b), 'the same when whole ' + J([a, b])); assert.deepEqual([g0[0] - g1[0], g0[1] - g1[1]], [11, 4], 'his goods'); assert.deepEqual(gA, gB, 'not the host’s');
});

test('the host’s own house is not the friend’s to mend', T, async () => {
  const L = await ev(A, () => { const f = window.__fire; __S.put(f.x, f.z + 6); const q = [9, 8, 7].flatMap(h => __S.lots(h, 4, 22))[0]; return [q.x, q.z]; }); const id = await ev(A, ([[x, z], fac, uid]) => { const s = __E('buildFor')(uid, fac, { type: 'hut', x, z, face: 0 }); s.hp = s.maxHp * 0.5; return s.id; }, [L, P.RA, P.uA]); await until(B, id => !!__E('structById').get(id), { arg: id, timeout: 30000 }); await stand(B, id, 1.6); await sleep(900);
  const h0 = (await look(A, id)).hp; for (let i = 0; i < 3; i++) { await ev(B, id => { realmstead.player.cd = 0; __E('primary')(); __E('net').req({ op: 'mnd', id }); }, id); await sleep(600); } await sleep(900); const h1 = (await look(A, id)).hp; assert.ok(Math.abs(h1 - h0) < 0.001, 'as it was ' + J([h0, h1])); assert.ok(await ev(B, () => __E('TOOLS').includes('hammer')), 'with a hammer in hand');
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
