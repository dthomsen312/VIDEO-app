// The rest of what you build (edits163, parts/build2.js): the healer's, the school, the library, the flower shop, the barracks, the mint, the
// chapel, the mills and the workshops, the statue. Asked of them what built.test.mjs asks of the first ones: no bare drums, balls or blocks,
// nothing through anything else, a way in at the door, posts in their own ground on a slope, few triangles and pieces. And their own: a mill
// wheel stands in the river and turns with it, clear of the bank and the wall; a windmill's sails clear its tower; a forge and a kiln smoke;
// a school has desks, a library books, the healer beds. The towns' smithies and chapels are built the same way, so they are looked at too.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/works.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openBuilt } from './builthelp.mjs';

const J = v => JSON.stringify(v);
let browser, page, errors = [];
const KINDS = ['healer', 'school', 'library', 'florist', 'barracks', 'mint', 'chapel', 'kiln', 'claypit', 'icecut', 'sawmill', 'forge', 'yard', 'statue', 'windmill', 'gaswell'];
before(async () => {
  ({ page, browser, errors } = await openBuilt({ list: KINDS.map(k => [k, k]), lot: 24, nx: 4, nz: 4 }));
  // the three that stand by a river, each at two places on its bank: where you could build them
  await page.evaluate(() => { const B = __B, E = __E, R = realmstead, g = R.groundAt, near = E('waterNear'); B.river = [];
    const o = B.s.healer, at = []; for (let r = 40; r < 2600 && at.length < 6; r += 14) for (let a = 0; a < 6.28 && at.length < 6; a += 20 / r) { const x = Math.round((o.x + Math.cos(a) * r) / 2) * 2, z = Math.round((o.z + Math.sin(a) * r) / 2) * 2, y = g(x, z);
      if (y < 0.6 || y > 4 || E('cityOf')(x, z, 30) || R.slopeAt(x, z) > 0.75 || E('featAt')(x, z) || at.some(p => Math.hypot(p.x - x, p.z - z) < 40)) continue; const w = near(x, z); if (w) at.push({ x, z, w }); }
    at.forEach((p, i) => { const type = ['watermill', 'sawmill', 'forge'][i % 3], { s, cap } = B.make(type, p.x, p.z, { face: Math.atan2(p.w.x - p.x, p.w.z - p.z), current: p.w.f.speed }); s._flow = p.w.f; B.river.push(s); B.s[type + '~' + i] = s; B.cap[type + '~' + i] = cap; }); });
}, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

test('none of it is a bare drum, ball, cone, lump or block', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => __B.plain());
  assert.ok(Object.keys(r.n).length === KINDS.length + 6 && Object.values(r.n).every(v => v > 0), 'every building was made and its parts seen: ' + J(r.n));
  assert.deepEqual(r.out, {}, 'plain shapes');
});

test('nothing cuts through anything else: furniture, walls, what stands side by side', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __B.cuts());
  assert.ok(r.n.homes >= 7 && r.n.pieces > 150 && r.n.things > 40, 'looked at ' + J(r.n)); assert.deepEqual(r.out, [], 'cuts (' + r.out.length + ')');
});

test('each is furnished for what it is', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, out = {}; for (const k in B.s) { const n = out[k] = {}; for (const h of B.s[k].mini && B.s[k].mini.houses || []) for (const p of E('homeFurn')(h).concat(h._go ? h._go.L : [])) n[p.k] = (n[p.k] || 0) + 1; for (const o of B.s[k].mini && B.s[k].mini.outsk || []) for (const p of (o._go || { L: [] }).L) n[p.k] = (n[p.k] || 0) + 1; } return out; });
  const n = (k, ...f) => f.reduce((a, q) => a + ((r[k] || {})[q] || 0), 0);
  assert.ok(n('healer', 'bed') >= 2 && n('healer', 'jar', 'jug') >= 8 && n('healer', 'herbs') >= 3, 'the healer ' + J(r.healer)); assert.ok(n('school', 'table', 'desk') >= 9 && n('school', 'books') >= 6, 'the school ' + J(r.school));
  assert.ok(n('library', 'books') >= 60 && n('library', 'shelves') >= 5 && n('library', 'chair') >= 2, 'the library ' + J(r.library)); assert.ok(n('florist', 'fpot') >= 5 && n('florist', 'bucket') >= 2, 'the flower shop ' + J(r.florist));
  assert.ok(n('barracks', 'bed') >= 3 && n('barracks', 'anvil') === 1, 'the barracks ' + J(r.barracks)); assert.ok(n('mint', 'chest') >= 2, 'the mint ' + J(r.mint)); assert.ok(n('chapel', 'candle') >= 2, 'the chapel ' + J(r.chapel));
  for (const k of ['forge', 'forge~2', 'forge~5']) assert.ok(n(k, 'anvil') === 1 && n(k, 'hammer') >= 1, k + ' ' + J(r[k])); for (const k of ['watermill~0', 'watermill~3']) assert.ok(n(k, 'sack') >= 3, k + ' ' + J(r[k]));
});

test('you walk in at the door and reach what stands inside; those who work there find a place outside', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, out = { far: [], inside: [], n: 0, st: {} }, from = { healer: [0, 5], school: [0, 5], library: [0, 5], florist: [1.4, 4.5], barracks: [0, 6.2], mint: [0, 4.6], chapel: [0, 5.6], kiln: [0, 4], sawmill: [0, 4.6], forge: [0, 4.6], icecut: [0, 4.2] };
    for (const i of [0, 3]) from['watermill~' + i] = [0, -4.6];
    for (const k in from) { const s = B.s[k], w = B.walk(s, from[k], 9); out.st[k] = (s.stations || []).map(q => q.kind).join(); for (const q of s.stations || []) { const c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0), dx = q.x - s.x, dz = q.z - s.z, d = w.to(dx * c - dz * n, dx * n + dz * c); out.n++; if (d > (q.kind === 'seat' ? 0.9 : 0.75)) out.far.push(k + ' ' + q.kind + ' ' + d); }
      for (const h of s.mini && s.mini.houses || []) { const D = E('houseDoor')(h) || { dx: 0 }, l = __CW.loc({ x: s.x, z: s.z, ry: s.ry || 0 }, ...__CW.wor(h, D.dx, 0, h.d / 2 - 1.2).filter((_, i) => i !== 1)), d = w.to(l[0], l[1]); out.n++; if (d > 0.5) out.far.push(k + ' inside its door ' + d); } }
    const V = E('spawnUnit')('villager', realmstead.player.fac, B.s.healer.x + 9, B.s.healer.z); for (const k in B.s) { const s = B.s[k]; for (let i = 0; i < 2; i++) { const p = E('workSpot')(s, i, V), e = { x: p.x, z: p.z, r: 0.42, y0: s.y, fac: s.fac }; E('pushOut')(e, 2); if (Math.hypot(e.x - p.x, e.z - p.z) > 0.1) out.inside.push(k + ' ' + i); for (const h of s.mini && s.mini.houses || []) if (E('insideBox')(p.x, p.z, h.x, h.z, h.ry, h.w / 2, h.d / 2)) out.inside.push(k + ' ' + i + ' in the house'); } }
    E('killMob')(V, false); return out; });
  assert.match(r.st.barracks, /bench/); assert.match(r.st.barracks, /anvil/); assert.match(r.st.forge, /anvil/); assert.match(r.st.forge, /furnace/); assert.match(r.st.kiln, /furnace/);
  assert.ok(r.n >= 18, 'places looked at ' + J(r)); assert.deepEqual(r.far, [], 'cannot be reached'); assert.deepEqual(r.inside, [], 'workers stuck');
});

test('a mill wheel stands in the river: its paddles in the water and off its bed, clear of the bank and the wall, turning as the river runs', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, R = realmstead, g = R.groundAt, out = { bad: [], seen: [] };
    for (const s of B.river) { const k = s.type + ' at ' + s.x + ',' + s.z; if (!s.wheel) { out.bad.push(k + ': no wheel'); continue; } s.group.updateMatrixWorld(true); const c = new THREE.Vector3().setFromMatrixPosition(s.wheel.matrixWorld), ax = new THREE.Vector3(1, 0, 0).transformDirection(s.wheel.matrixWorld);
      // the wheel's own points: how far from its axle, how far along it
      let rad = 0, a0 = 9, a1 = -9; const v = new THREE.Vector3(), all = []; s.wheel.traverse(m => { if (!m.isMesh) return; const A = m.geometry.attributes.position; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld).sub(c); const l = v.dot(ax), q = Math.sqrt(Math.max(0, v.lengthSq() - l * l)); all.push([l, q]); rad = Math.max(rad, q); } }); for (const [l, q] of all) if (q > 0.5) { a0 = Math.min(a0, l); a1 = Math.max(a1, l); }
      const h = new THREE.Vector3(ax.z, 0, -ax.x), low = c.y - rad, seen = { wheel: +rad.toFixed(2), wide: +(a1 - a0).toFixed(2), low: +low.toFixed(2), bank: +s.y.toFixed(1), out: +Math.hypot(c.x - s.x, c.z - s.z).toFixed(1) }; out.seen.push(seen);
      if (Math.abs(ax.y) > 0.01) out.bad.push(k + ': its axle is not level'); if (low > -0.12 || low < -0.6) out.bad.push(k + ': its lowest paddle at ' + low.toFixed(2)); if (rad < 1.2) out.bad.push(k + ': a small wheel ' + rad.toFixed(2));
      // over its whole sweep, the ground under it
      let dig = 0, wet = 0; for (let i = -10; i <= 10; i++) for (const l of [a0, (a0 + a1) / 2, a1]) { const u = i / 10 * rad * 0.995, x = c.x + h.x * u + ax.x * l, z = c.z + h.z * u + ax.z * l, y = c.y - Math.sqrt(Math.max(0, rad * rad - u * u)), G = g(x, z); dig = Math.max(dig, G - y); if (i === 0 && G < -0.15) wet++; } if (dig > 0) out.bad.push(k + ': it digs ' + dig.toFixed(2) + ' m into the ground'); if (wet < 3) out.bad.push(k + ': no water under it');
      // nothing of the building in its way but what carries its axle
      const M = new THREE.Matrix4().copy(s.group.matrixWorld); let hit = 0, at = null; const has = o => { for (let p = o; p; p = p.parent) if (p === s.wheel) return true; return false; }; s.group.traverse(m => { if (!m.isMesh || has(m) || m.isInstancedMesh || !m.geometry.attributes.position) return; const A = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : A.count, p = [0, 1, 2].map(() => new THREE.Vector3()), w = new THREE.Vector3(); for (let i = 0; i < n; i += 3) { for (let j = 0; j < 3; j++) p[j].fromBufferAttribute(A, I ? I.getX(i + j) : i + j).applyMatrix4(m.matrixWorld); for (const [a, b, e] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.33, 0.33, 0.34], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) { w.set(0, 0, 0).addScaledVector(p[0], a).addScaledVector(p[1], b).addScaledVector(p[2], e).sub(c); const l = w.dot(ax), q = Math.sqrt(Math.max(0, w.lengthSq() - l * l)); if (l > a0 - 0.02 && l < a1 + 0.02 && q < rad + 0.03 && q > 0.02) { hit++; at = at || [l.toFixed(2), q.toFixed(2)]; } } } }); if (hit) out.bad.push(k + ': ' + hit + ' points of the building in its way, one at ' + at);
      // nothing in the room in the way of the axle, nor of what it drives, over a whole turn
      for (const h of s.mini && s.mini.houses || []) { const F = __F, E = __E, inv = new THREE.Matrix4().makeRotationY(h.ry).setPosition(h.x, h.y, h.z).invert(), room = E('homeFurn')(h).concat(h._go ? h._go.L : []).map(p => [p.k, F.shape(p)]), S = h._ws || h._go; for (const b of S ? S.B : []) if (b[0].type !== 'BoxGeometry' && !b[10]) room.push(['a part of ' + b[8], F.tri(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7])]);
        const moves = new Set(); for (let q = 0; q < 8; q++) { s.wheel.rotation.x = -q * 0.7854; if (s.beat) s.beat(q * 0.7854); s.group.updateMatrixWorld(true); for (const o of [s.wheel, s.helve]) if (o) o.traverse(m => { if (!m.isMesh) return; const A = m.geometry.attributes.position, X = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), t = new Float32Array(A.count * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(X); [v.x, v.y, v.z].forEach((k, j) => { t[i * 3 + j] = k; lo[j] = Math.min(lo[j], k); hi[j] = Math.max(hi[j], k); }); } const sh = { v: t, ix: Uint32Array.from({ length: A.count }, (_, i) => i), lo, hi }; for (const [n, r] of room) if (F.cross(sh, r)) moves.add(n); }); } if (moves.size) out.bad.push(k + ': what turns cuts ' + [...moves].join(', ')); }
      // the axle over the ground all the way to the house
      const d = new THREE.Vector3(s.x - c.x, 0, s.z - c.z), L = d.length(); d.normalize(); for (let t = 0; t < L - 2.2; t += 0.2) { const G = g(c.x + d.x * t, c.z + d.z * t); if (G > c.y - 0.1) { out.bad.push(k + ': its axle runs under the bank ' + t.toFixed(1) + ' m from the wheel'); break; } }
      // its foot goes the river's way
      const low0 = new THREE.Vector3(c.x, c.y - 1, c.z), loc = s.wheel.worldToLocal(low0.clone()); R.step(6, 1 / 60); s.group.updateMatrixWorld(true); const now = s.wheel.localToWorld(loc), f = (now.x - low0.x) * s._flow.dx + (now.z - low0.z) * s._flow.dz, move = now.distanceTo(low0); if (move < 0.01) out.bad.push(k + ': it stands still'); else if (f < 0) out.bad.push(k + ': it turns against the river'); }
    return out; });
  console.log(J(r.seen)); assert.equal(r.seen.length + r.bad.filter(b => /no wheel/.test(b)).length, 6, 'six by the river'); assert.deepEqual(r.bad, []);
});

test('a windmill\'s sails clear its tower and the ground as they turn, and it is hung on a real cap', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const s = __B.s.windmill, R = realmstead; if (!s.spin) return { none: 1 }; s.group.updateMatrixWorld(true); const c = new THREE.Vector3().setFromMatrixPosition(s.spin.matrixWorld), ax = new THREE.Vector3(0, 0, 1).transformDirection(s.spin.matrixWorld), v = new THREE.Vector3(); let rad = 0, a0 = 9, tri = 0; s.spin.traverse(m => { if (!m.isMesh) return; const A = m.geometry.attributes.position; tri += A.count / 3; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld).sub(c); const l = v.dot(ax), q = Math.sqrt(Math.max(0, v.lengthSq() - l * l)); rad = Math.max(rad, q); if (q > 0.7) a0 = Math.min(a0, l); } });
    let near = 9; const has = o => { for (let p = o; p; p = p.parent) if (p === s.spin) return true; return false; }; s.group.traverse(m => { if (!m.isMesh || has(m)) return; const A = m.geometry.attributes.position; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld).sub(c); const l = v.dot(ax), q = Math.sqrt(Math.max(0, v.lengthSq() - l * l)); if (q > 0.7 && q < rad) near = Math.min(near, a0 - l); } });
    const a = s.spin.rotation.z; R.step(6, 1 / 60); return { rad: +rad.toFixed(2), low: +(c.y - rad - R.groundAt(c.x, c.z)).toFixed(2), near: +near.toFixed(2), tri: Math.round(tri), turns: s.spin.rotation.z !== a }; });
  assert.ok(r.rad > 2 && r.low > 0.5 && r.near > 0.05 && r.tri > 200 && r.turns, J(r));
});

test('a statue stands on its plinth, and one put up before the art has come gets its figure when it is there', { timeout: 100000 }, async () => {
  const r = await page.evaluate(async () => { const B = __B, E = __E, R = realmstead, n = s => { let t = 0; s.group.traverse(m => { if (m.isMesh) t += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return Math.round(t); };
    for (let i = 0; i < 200 && !(E('CROWD').ok && E('BEASTS').ready); i++) await new Promise(f => setTimeout(f, 100)); const C = E('CROWD'), K = E('BEASTS'), s0 = B.s.statue, out = {}; R.step(180, 1 / 60); out.now = n(s0);
    const a = C.ok, b = K.ready; let s = null; try { C.ok = false; K.ready = false; s = E('addStruct')('statue', s0.x + 4, s0.z + 4, { face: 0, noClear: true }); out.before = n(s); } finally { C.ok = a; K.ready = b; } R.step(180, 1 / 60); out.after = n(s); let top = 0; s.group.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); top = Math.max(top, m.geometry.boundingBox.max.y); } }); out.top = +top.toFixed(1); E('removeStruct')(s); return out; });
  assert.ok(r.before < 900 && r.after > r.before + 900 && r.now > 900 && r.top > 2.4 && r.top < 5.5, J(r));
});

test('a forge and a kiln burn, and smoke rises from their chimneys', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, out = {}; for (const k of ['forge', 'forge~2', 'kiln']) { const s = B.s[k]; let top = -9; for (const p of B.cap[k]) { if (!p.g.boundingBox) p.g.computeBoundingBox(); top = Math.max(top, p.g.boundingBox.clone().applyMatrix4(p.m).max.y); } out[k] = { fire: (s.flames || []).length, smoke: s.plume ? +(s.plume.y - s.y - top).toFixed(2) : null }; } return out; });
  for (const k in r) assert.ok(r[k].fire >= 1 && r[k].smoke !== null && Math.abs(r[k].smoke) < 0.6, k + ' ' + J(r[k]));
});

test('on a slope each post stands in the ground, no floor is under the grass, and the door can be stepped into', { timeout: 300000 }, async () => {
  const r = await page.evaluate(L => __B.slope(L), KINDS.filter(k => k !== 'claypit'));
  assert.ok(r.slopes.length && r.posts > 30, 'a slope, and posts on it ' + J([r.slopes, r.posts])); assert.deepEqual(r.air, [], 'posts in the air'); assert.deepEqual(r.under, [], 'floors under the ground'); assert.deepEqual(r.step, [], 'doors one cannot step into');
});

test('in it and under its roof you never look through the back of anything', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __B.behind(Object.keys(__B.s))); console.log(J(r.n)); assert.deepEqual(r.out, []);
});

test('worn earth round a workshop lies on the land, in a clay pit\'s hollow too', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => __B.soil(Object.keys(__B.s))); console.log(J(r)); assert.ok(Object.keys(r).length >= 7, 'with worn earth ' + J(r)); assert.deepEqual(Object.entries(r).filter(([, q]) => q.under > 0.03).map(([k, q]) => k + ' ' + q.under), []);
});

test('each is made in a few milliseconds, drawn in a few pieces, and gives its shapes back when it is taken down', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => __B.cost());
  console.log(J(r.cost)); assert.deepEqual([r.slow, r.heavy, r.calls], [[], [], []], 'ms, triangles, pieces drawn: ' + J(r.cost)); assert.deepEqual(r.kept, [], 'shapes left on the card');
});

test('a town\'s smithy and chapel are made the same way: no bare drum, ball or cone in them', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, out = { smithy: null, chapel: null }; for (const c of realmstead.cities) for (const h of c.houses) if (h.kind in out && !out[h.kind]) { const bad = {}; let n = 0; E('houseParts')(h, null, (B, g, x, y, z, r, sx, sy, sz, col) => { n++; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, s = [(b.max.x - b.min.x) * Math.abs(sx), (b.max.y - b.min.y) * Math.abs(sy), (b.max.z - b.min.z) * Math.abs(sz)], hi = Math.max(...s), lo = Math.min(...s); if (!g.userData.log && /^(Cylinder|Sphere|Cone|Icosahedron)Geometry$/.test(g.type) && hi > 0.3 && lo > 0.02 && !E('PANE')) { const q = g.type.replace('Geometry', '') + ' ' + col; bad[q] = (bad[q] || 0) + 1; } return {}; }, '#aa3333'); out[h.kind] = { n, bad }; } return out; });
  for (const k of ['smithy', 'chapel']) { assert.ok(r[k] && r[k].n > 20, k + ' found ' + J(r[k])); assert.deepEqual(r[k].bad, {}, k); }
});

test('in a wood, no crown reaches into what you build, now or when you come back', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, B = __B, TALL = E('TALL'), woody = E('isWoody'), C = E('CHUNK'), out = [], n = {}, h0 = B.s[B.LIST[0][0]], cx = Math.floor(h0.x / C), cz = Math.floor(h0.z / C), W = [];
    for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const x = (cx + i + 0.5) * C, z = (cz + j + 0.5) * C; if (R.groundAt(x, z) < 1.5 || R.slopeAt(x, z) > 0.3 || E('cityOf')(x, z, 60) || Math.hypot(x - h0.x, z - h0.z) < 130) continue; const L = E('chunkAt')(cx + i, cz + j).objs.filter(o => o.alive && woody(o.t) && TALL[o.t] && Math.hypot(o.x - x, o.z - z) < 9); W.push({ x, z, n: L.length }); }
    W.sort((a, b) => b.n - a.n);
    // (a giant's crown stands far above a roof)
    const near = s => { const L = [], z = E('BSIZE')[s.type]; let trees = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of E('chunkAt')(Math.floor(s.x / C) + i, Math.floor(s.z / C) + j).objs) { if (!o.alive || !woody(o.t) || !TALL[o.t]) continue; trees++; if (o.giant) continue; const dx = o.x - s.x, dz = o.z - s.z, c = Math.cos(s.ry), q = Math.sin(s.ry), u = Math.abs(dx * c - dz * q) - z[0] / 2, v = Math.abs(dx * q + dz * c) - z[1] / 2, gap = Math.hypot(Math.max(u, 0), Math.max(v, 0)) - TALL[o.t][1] * o.s * 0.7; if (gap < 0) L.push(s.type + ': ' + E('OBJ')[o.t].name + ' ' + (-gap).toFixed(1) + ' m in'); } return { L, trees }; };
    ['chapel', 'hut', 'library'].forEach((k, i) => { const w = W[i * 2], { s } = B.make(k, w.x, w.z, { face: 0.5 }), a = near(s); n[k] = [w.n, a.trees]; out.push(...a.L);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) E('chunkAt')(Math.floor(s.x / C) + i, Math.floor(s.z / C) + j).objs = null;
      out.push(...near(s).L.map(l => l + ' (made again)')); });
    return { out, n }; });
  console.log(JSON.stringify(r.n)); assert.ok(Object.values(r.n).every(v => v[0] > 4), 'in a wood'); assert.deepEqual(r.out, []);
});
test('a chapel\'s windows are coloured glass from outside too, dark by day', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => { const L = __B.cap.chapel, G = __E('GLASS'), at = L.filter(p => p.pn && G.includes(p.c)); const out = at.filter(p => p.surf > 9.5), pale = L.filter(p => p.pn && p.surf > 6.5 && p.surf < 7.5).length; return { out: new Set(out.map(p => p.c)).size, pale }; });
  assert.deepEqual(r, { out: 4, pale: 0 });
});
test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
