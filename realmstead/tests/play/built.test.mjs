// What you build yourself (edits162, parts/build.js; the owner on 27 December: "a lot of these things look very fake and plastic", "the side of
// a log should look like a tree that got chopped down", "nothing really clips"). It is made of what the towns are made of: real homes with
// glass, roofs and furniture, jointed timber, logs with their bark on, goods on the stalls. Nothing in it is a bare drum, ball, cone or
// block; nothing cuts through anything else; you walk in where the door is and reach what stands inside; on a slope every post stands in
// the ground; and it is made in a few milliseconds and drawn in a few pieces.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/built.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openBuilt } from './builthelp.mjs';

const J = v => JSON.stringify(v);
let browser, page, errors = [];
const LIST = [['campfire', 'campfire'], ['hut', 'hut'], ['woodstore', 'woodstore'], ['farm', 'farm', { field: true }], ['pasture', 'pasture', { lvl: 3 }], ['lumber', 'lumber'], ['shaft', 'mine', { ores: { iron: true } }], ['cavemine', 'cavemine', { ores: { iron: true } }], ['market', 'market'], ['bakery', 'bakery']];
before(async () => { ({ page, browser, errors } = await openBuilt({ list: LIST, adit: true })); }, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

test('nothing you build is a bare drum, ball, cone, lump or block', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => __B.plain());
  assert.ok(Object.keys(r.n).length >= 11 && Object.values(r.n).every(v => v > 0), 'every building was made and its parts seen: ' + J(r.n));
  assert.deepEqual(r.out, {}, 'plain shapes');
});

test('firewood, the fuel store and the lumber camp are logs with their bark on and sawn ends', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const out = {}; for (const k of ['campfire', 'woodstore', 'lumber']) { let bark = 0, ends = 0; __B.tris(__B.s[k], (v, i, A) => { if (!A.surf) return; const q = i.reduce((a, j) => a + A.surf.getX(j), 0) / 3; if (q >= 2.25 && q < 2.375) bark++; else if (q >= 2.375 && q < 2.5) ends++; }); out[k] = { bark, ends }; } return out; });
  assert.ok(r.campfire.bark > 30 && r.campfire.ends > 20, 'the campfire\'s logs ' + J(r)); assert.ok(r.woodstore.bark > 150 && r.woodstore.ends > 100, 'the fuel store\'s ' + J(r)); assert.ok(r.lumber.bark > 150 && r.lumber.ends > 100, 'the lumber camp\'s ' + J(r));
});

test('a hut is a home like the towns\' homes: glass in its windows, the room seen through them, and it is yours', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, s = B.s.hut, h = B.home(s); if (!h) return { house: false };
    const W = E('homeWins')(h), f = W.front.filter(o => !o.door), panes = B.cap.hut.filter(p => p.pn).length; if (!f.length) return { house: true, front: 0 };
    B.stand(s, f[0].c, h.d / 2 + 2.4, Math.PI); const out = { house: true, front: f.length, others: W.left.length + W.right.length + W.back.length, panes, glass: E('WINS').n, seen: 0, inside: !!realmstead.player.inHouse };
    const L = new Set(E('homeFurn')(h)); for (const k of E('FURN').ids) for (const p of E('FURN').q[k]) if (L.has(p)) out.seen++;
    B.stand(s, h.doorX, 0.6, Math.PI); out.mine = E('homeMine')(); out.in = realmstead.player.inHouse === h; return out; });
  assert.ok(r.house, 'the hut is a house of the towns\' kind'); assert.ok(r.front >= 1 && r.others >= 1 && r.panes >= 2, 'its windows ' + J(r)); assert.ok(r.glass >= 1, 'glass to see through ' + J(r)); assert.ok(!r.inside && r.seen >= 1, 'what is in the room is seen from outside ' + J(r)); assert.ok(r.in && r.mine, 'inside, it is your own home ' + J(r));
});

test('in the hut stand a real hearth, bed, table and chest, and each can be used', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, R = realmstead, s = B.s.hut, h = B.home(s); if (!h) return null; E('inv').meat = 3;
    B.stand(s, h.doorX, 0.6, Math.PI); const F = E('FURN'), out = { cut: E('SEE').cut.value, drawn: {}, acts: {}, st: (s.stations || []).map(q => q.kind) }; for (const k of F.ids) if (F.n[k]) out.drawn[k] = F.n[k];
    const c = Math.cos(h.ry), n = Math.sin(h.ry), W = E('houseWalls')(h), free = (x, z) => Math.abs(x) < h.w / 2 - 0.72 && Math.abs(z) < h.d / 2 - 0.72 && !W.some(b => (b[4] === undefined || b[4] < 1.7) && (b[5] === undefined || b[5] > 0.3) && Math.abs(x - b[0]) < b[2] + 0.43 && Math.abs(z - b[1]) < b[3] + 0.43);
    for (const q of s.stations || []) { const dx = q.x - h.x, dz = q.z - h.z, lx = dx * c - dz * n, lz = dx * n + dz * c; let b = null; for (let x = -h.w / 2; x < h.w / 2; x += 0.1) for (let z = -h.d / 2; z < h.d / 2; z += 0.1) if (free(x, z)) { const d = Math.hypot(x - lx, z - lz); if (!b || d < b[2]) b = [x, z, d]; }
      if (!b) { out.acts[q.kind] = 'no place to stand'; continue; } B.stand(s, b[0], b[1], 0, undefined, 4); out.acts[q.kind] = [+b[2].toFixed(2), ...R.getActionsX().map(a => a.label)]; }
    return out; });
  assert.ok(r, 'the hut is a house of the towns\' kind'); assert.ok(r.cut > 0, 'you are in it ' + J(r)); for (const k of ['bed', 'chest', 'lid', 'candle']) assert.ok(r.drawn[k] >= 1, k + ' drawn: ' + J(r.drawn)); assert.ok(r.drawn.table || r.drawn.round, 'a table: ' + J(r.drawn));
  const has = (k, re) => assert.ok(Array.isArray(r.acts[k]) && r.acts[k][0] < 1.6 && r.acts[k].slice(1).some(l => re.test(l)), k + ': ' + J(r.acts)); has('hearth', /Cook at the hearth/); has('bench', /Work at the workbench/); has('bed', /rest|Sleep/); has('chest', /[Cc]hest|away/);
});

test('in what you build nothing cuts through anything else', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __B.cuts());
  assert.ok(r.n.homes >= 4 && r.n.pieces > 40 && r.n.things > 30, 'looked at ' + J(r.n)); assert.deepEqual(r.out, [], 'cuts (' + r.out.length + ')');
});

test('you walk in at the door and reach what stands inside; those who work there find a place outside', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, out = { far: [], inside: [], n: 0 }, from = { hut: [0, 4.6], bakery: [0, 4.6], lumber: [0, 1.4], pasture: [0, 12], farm: [0, 10], shaft: [-4.2, 3.2] };
    for (const k in from) { const s = B.s[k], w = B.walk(s, from[k], k === 'pasture' || k === 'farm' ? 15 : 9); for (const q of s.stations || []) { const c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0), dx = q.x - s.x, dz = q.z - s.z, d = w.to(dx * c - dz * n, dx * n + dz * c); out.n++; if (d > (q.kind === 'seat' ? 0.9 : 0.75)) out.far.push(k + ' ' + q.kind + ' ' + d); }
      // the farm's barn, the pasture's house and the shaft's shed can be gone into
      for (const h of s.mini && s.mini.houses || []) { const l = __CW.loc({ x: s.x, z: s.z, ry: s.ry || 0 }, h.x, h.z), d = w.to(l[0], l[1] + 0.3); out.n++; if (d > 0.9) out.far.push(k + ' the middle of its house ' + d); } }
    const V = E('spawnUnit')('villager', realmstead.player.fac, B.s.hut.x + 9, B.s.hut.z); for (const k in B.s) { if (!['farm', 'pasture', 'lumber', 'shaft', 'adit', 'cavemine', 'market', 'bakery'].includes(k)) continue; const s = B.s[k]; for (let i = 0; i < 3; i++) { const p = E('workSpot')(s, i, V), e = { x: p.x, z: p.z, r: 0.42, y0: s.y, fac: s.fac }; E('pushOut')(e, 2); if (Math.hypot(e.x - p.x, e.z - p.z) > 0.1) out.inside.push(k + ' ' + i); for (const h of s.mini && s.mini.houses || []) if (E('insideBox')(p.x, p.z, h.x, h.z, h.ry, h.w / 2, h.d / 2)) out.inside.push(k + ' ' + i + ' in the house'); } }
    E('killMob')(V, false); return out; });
  assert.ok(r.n >= 9, 'places looked at ' + J(r)); assert.deepEqual(r.far, [], 'cannot be reached'); assert.deepEqual(r.inside, [], 'workers stuck');
});

test('on a slope each post stands in the ground, no floor is under the grass, and the door can be stepped into', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __B.slope(['campfire', 'hut', 'woodstore', 'farm', 'pasture', 'lumber', 'shaft', 'cavemine', 'market', 'bakery']));
  assert.ok(r.slopes.length && r.posts > 40 && r.stones >= 18, 'a slope, and posts and stones on it ' + J([r.slopes, r.posts, r.stones])); assert.deepEqual(r.air, [], 'posts in the air'); assert.deepEqual(r.under, [], 'floors under the ground'); assert.deepEqual(r.step, [], 'doors one cannot step into');
});

test('a field has furrows, and grass grows where it is not ploughed', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, s = B.s.farm, H = new Map(), C = new THREE.Color(); let green = 0, n = 0; const g = realmstead.groundAt;
    B.tris(s, (v, k, A) => { if (!A.color) return; for (let j = 0; j < 3; j++) { const p = v[j]; if (Math.abs(p.x) > 6.05 || p.z < -3.05 || p.z > 7.55 || p.y > 0.6) continue; const w = B.at(s, p.x, p.z), y = s.y + p.y - g(w[0], w[1]); if (y < -0.25 || y > 0.4) continue; n++; C.fromBufferAttribute(A.color, k[j]); if (C.g > C.r * 1.03) green++; if (p.z > 1.5 && p.z < 3.5) { const q = Math.round(p.x * 10); const b = H.get(q) || [9, -9]; b[0] = Math.min(b[0], y); b[1] = Math.max(b[1], y); H.set(q, b); } } });
    // ridge and furrow across the strip: how often the top of the soil rises and falls by a hand's breadth
    const L = [...H].filter(([q]) => q >= -57 && q <= -33).sort((a, b) => a[0] - b[0]).map(e => e[1][1]); let turns = 0, dir = 0, last = L[0]; for (const y of L) { if (y > last + 0.05 && dir !== 1) { dir = 1; turns++; last = y; } else if (y < last - 0.05 && dir !== -1) { dir = -1; turns++; last = y; } else if (dir === 1 && y > last || dir === -1 && y < last) last = y; }
    return { n, green, turns, wheat: s.crops ? s.crops.reduce((a, m) => a + m.count, 0) : 0 }; });
  assert.ok(r.n > 100, 'the soil was seen ' + J(r)); assert.equal(r.green, 0, 'painted grass in the field ' + J(r)); assert.ok(r.turns >= 6, 'furrows across a strip ' + J(r)); assert.ok(r.wheat > 80, 'wheat ' + J(r));
});

test('there are goods on the market\'s stalls and bread in the bakery, drawn as you come near', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, F = E('FURN'), n = () => { const o = {}; for (const k of F.ids) if (F.n[k]) o[k] = F.n[k]; return o; }, out = {}; B.stand(B.s.market, 0, 3.4, Math.PI); out.market = n(); out.stalls = B.s.market.mini && B.s.market.mini.stalls ? B.s.market.mini.stalls.length : 0; B.stand(B.s.market, 0, 60, Math.PI, B.s.market.y + 4); out.far = n(); const b = B.s.bakery; B.stand(b, 0, 0.9, Math.PI); out.bakery = n(); return out; });
  assert.equal(r.stalls, 3, 'three stalls ' + J(r)); assert.ok(Object.keys(r.market).length >= 4 && Object.values(r.market).reduce((a, b) => a + b, 0) > 25, 'goods on them ' + J(r.market)); assert.ok((r.bakery.loaf || 0) + (r.bakery.long || 0) >= 4 && (r.bakery.sack || 0) >= 2, 'bread and flour ' + J(r.bakery));
});

test('in it and under its roof you never look through the back of anything', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __B.behind(Object.keys(__B.s))); console.log(J(r.n)); assert.deepEqual(r.out, []);
});

test('each is made in a few milliseconds, drawn in a few pieces, and gives its shapes back when it is taken down', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => __B.cost());
  console.log(J(r.cost)); assert.deepEqual([r.slow, r.heavy, r.calls], [[], [], []], 'ms, triangles, pieces drawn, the corn: ' + J(r.cost)); assert.deepEqual(r.kept, [], 'shapes left on the card');
});

test('a saved world gives the same buildings back', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, R = realmstead, key = s => { let n = 0, v = 0; s.group.traverse(m => { if (m.isMesh && m.geometry) { n++; v += m.geometry.attributes.position.count; } }); return [s.type, n, v, (s.stations || []).length, (s.cols || []).length].join(); }, was = {}; for (const k in B.s) was[B.s[k].id] = key(B.s[k]); const d = JSON.parse(JSON.stringify(R.serialize())); const bad = d.structs.filter(q => q.mini || q.homes || typeof q.h === 'object').length; R.loadGame(d); const out = { bad, diff: [], n: 0 }; for (const s of E('structs')) if (was[s.id]) { out.n++; if (was[s.id] !== key(s)) out.diff.push([was[s.id], key(s)]); } return out; });
  assert.equal(r.bad, 0, 'a built house is worked out again, not saved'); assert.ok(r.n >= 11, 'loaded ' + J(r)); assert.deepEqual(r.diff, []);
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
