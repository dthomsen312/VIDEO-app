// River towns (world version 24): some villages and towns stand astride a river. The river runs through between stone
// quays, a bridge carries a street from the square to the far bank, and where a town wall crosses the river it stands
// on arched water gates. Older worlds load exactly as they were.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/river.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady, sleep } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
const SEEDS = [2024, 2, 4242];   // (seed 2: two walled river towns; 909 had one until new worlds began where a village can grow)
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
});
after(async () => { if (browser) await browser.close(); });

// every river town of a new world, measured on the page: where its river runs and what stands round it
const survey = seed => page.evaluate(seed => {
  const R = realmstead; R.newWorld(seed);
  const out = { gen: R.GEN, towns: [] };
  for (const c of R.cities) {
    const v = c.rv24; if (!v) continue;
    // p: metres from the river's middle line toward the far bank; t: metres along it from the bridge
    const P = (x, z) => (x - c.x) * v.nx + (z - c.z) * v.nz - v.p0, T = (x, z) => (x - c.x) * v.ux + (z - c.z) * v.uz;
    const at = (p, t) => [c.x + v.nx * (v.p0 + p) + v.ux * t, c.z + v.nz * (v.p0 + p) + v.uz * t];
    const inTown = (x, z) => Math.hypot(x - c.x, z - c.z) < (c.Rf ? c.Rf(Math.atan2(z - c.z, x - c.x)) : c.R) - 3;
    const nearWall = (x, z) => c.K.wallH && Math.abs(Math.hypot(x - c.x, z - c.z) - (c.Rf ? c.Rf(Math.atan2(z - c.z, x - c.x)) : c.R)) < 6.5;
    // where one stands: the ground, or a stair or deck, or the top of stone one can walk on (a quay); stair: on a stair
    const local = (q, x, z) => { const dx = x - q.x, dz = z - q.z, cs = Math.cos(q.rot), sn = Math.sin(q.rot); return [dx * cs - dz * sn, dx * sn + dz * cs]; };
    const onStair = (x, z) => (c.ramps || []).some(r => r.qs && (([lx, lz]) => Math.abs(lx) <= r.hx && Math.abs(lz) <= r.hz)(local(r, x, z)));
    const stand = (x, z) => { let y = R.groundAt(x, z);
      for (const r of c.ramps || []) { const [lx, lz] = local(r, x, z); if (Math.abs(lx) <= r.hx && Math.abs(lz) <= r.hz) y = Math.max(y, r.y0 + (r.y1 - r.y0) * (lx + r.hx) / (2 * r.hx)); }
      for (const k of c.cols) { if (!k.walk || k.post || k.hi === undefined) continue; const [lx, lz] = local(k, x, z); if (Math.abs(lx) <= k.hx && Math.abs(lz) <= k.hz) y = Math.max(y, k.hi); }
      return y; };
    const t = { kind: c.kind, W: v.W, S: v.S, B: v.B, p0: v.p0, walled: !!c.K.wallH, dry: [], shallow: [], lowQuay: [], deck: [], inRiver: [], crossings: [] };
    // the channel: deep enough to swim all along, except at the bridge and under the wall
    for (let s = -c.R; s <= c.R; s += 3) for (const p of [0, -(v.W - 1.5), v.W - 1.5]) {
      const [x, z] = at(p, s); if (!inTown(x, z) || Math.abs(s) < v.B + 2.5 || nearWall(x, z)) continue;
      const g = R.groundAt(x, z); if (g > -1.3) t.shallow.push([Math.round(p), Math.round(s), +g.toFixed(2)]);
    }
    // the quays: the town's level right up to the water on both banks, wherever the town reaches across the whole quay
    for (let s = -c.R; s <= c.R; s += 4) for (const sd of [-1, 1]) {
      const [x, z] = at(sd * (v.W + 1.2), s), [x0, z0] = at(sd * v.W, s), [x1, z1] = at(sd * v.S, s);
      if (![[x0, z0], [x1, z1]].every(([a, b]) => inTown(a, b) && !nearWall(a, b)) || onStair(x, z)) continue;
      const g = stand(x, z); if (g < c.h - 0.5) t.lowQuay.push([Math.round(sd * (v.W + 1.2)), Math.round(s), +g.toFixed(2)]);
    }
    // the bridge: level with the town from one bank to the other
    for (let p = -v.W; p <= v.W; p += 1) for (const s of [-(v.B - 1), 0, v.B - 1]) { const [x, z] = at(p, s), g = stand(x, z); if (Math.abs(g - c.h) > 0.3) t.deck.push([p, s, +g.toFixed(2)]); }
    // nothing stands in the river or on its quays (out to their back edge, S)
    const corners = q => { const cs = Math.cos(q.ry), sn = Math.sin(q.ry), L = []; for (const lx of [-q.w / 2, q.w / 2]) for (const lz of [-q.d / 2, q.d / 2]) L.push([q.x + lx * cs + lz * sn, q.z - lx * sn + lz * cs]); return L; };
    const onQuay = (x, z) => Math.abs(P(x, z)) < v.S - 0.2 && inTown(x, z);
    for (const h of c.houses) if (corners(h).some(([x, z]) => onQuay(x, z))) t.inRiver.push('house ' + h.kind);
    for (const s of c.stalls) if (onQuay(s.x, s.z)) t.inRiver.push('stall');
    if (c.well && onQuay(c.well.x, c.well.z)) t.inRiver.push('well');
    for (const d of c.decor || []) if (onQuay(d.x, d.z)) t.inRiver.push(d.k);
    for (const o of c.outsk || []) if (!/^(quay|bridge|wgate)$/.test(o.t) && onQuay(o.x, o.z)) t.inRiver.push(o.t);
    // the walking network: on the bridge, never in the water, crossing only by the bridge, and the far bank reached
    const N = c.nodes;
    t.bridgeNodes = N.filter(n => Math.abs(P(n.x, n.z)) < v.W - 1 && Math.abs(T(n.x, n.z)) < v.B).length;
    t.wetNodes = N.filter(n => Math.abs(P(n.x, n.z)) < v.W - 0.5 && Math.abs(T(n.x, n.z)) > v.B + 0.5).length;
    N.forEach((a, i) => { for (const [j] of a.adj) { if (j < i) continue; const b = N[j], pa = P(a.x, a.z), pb = P(b.x, b.z); if (pa * pb < 0 && Math.abs(T((a.x + b.x) / 2, (a.z + b.z) / 2)) > v.B) t.crossings.push([Math.round(a.x), Math.round(a.z)]); } });
    let s0 = -1, sd = 1e9; N.forEach((n, i) => { const d = Math.hypot(n.x - c.anchor.x, n.z - c.anchor.z); if (d < sd) { sd = d; s0 = i; } });
    const seen = new Set([s0]), q = [s0]; while (q.length) { const i = q.pop(); for (const [j] of N[i].adj) if (!seen.has(j)) { seen.add(j); q.push(j); } }
    const far = N.map((n, i) => i).filter(i => P(N[i].x, N[i].z) > v.W + 0.5);
    t.far = far.length; t.farReached = far.filter(i => seen.has(i)).length;
    t.housesFar = c.houses.filter(h => P(h.x, h.z) > v.W).length;
    // gates on both banks; where a wall crosses the river, a water gate, and the wall carried on over it
    // (a village has no gatehouses: its ways in are where its streets leave it)
    const G = c.gates.length ? c.gates : c.angles.map(a => ({ x: c.x + Math.cos(a) * (c.R - 4), z: c.z + Math.sin(a) * (c.R - 4) }));
    t.gatesNear = G.filter(g => P(g.x, g.z) < -v.W).length; t.gatesFar = G.filter(g => P(g.x, g.z) > v.W).length;
    t.wgates = (c.outsk || []).filter(o => o.t === 'wgate').length; t.bridges = (c.outsk || []).filter(o => o.t === 'bridge').length; t.quays = (c.outsk || []).filter(o => o.t === 'quay').length;
    if (c.K.wallH) { t.wallOver = 0; for (const s of [-1, 1]) { const tw = Math.sqrt(Math.max(0, c.R * c.R - v.p0 * v.p0)) * s; if (c.segs.some(g => Math.abs(P(g.x, g.z)) < v.W - 1 && Math.sign(T(g.x, g.z)) === s)) t.wallOver++; } }
    out.towns.push(t);
  }
  return out;
}, seed);

test('new worlds (version 24 and on) have river towns', { timeout: 600000 }, async () => {
  let n = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    assert.ok(r.gen >= 24, 'seed ' + seed + ' made a world of version ' + r.gen);
    n += r.towns.length;
  }
  assert.ok(n >= SEEDS.length, 'only ' + n + ' river towns in ' + SEEDS.length + ' worlds');
  assert.deepEqual(errors, []);
});

test('a river town has its river between quays, a level bridge, and nothing built in the water', { timeout: 600000 }, async () => {
  let n = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    for (const t of r.towns) { n++;
      const who = 'seed ' + seed + ' ' + t.kind + ' (p0 ' + t.p0 + ')';
      assert.deepEqual(t.shallow, [], who + ': the channel is too shallow to swim at ' + JSON.stringify(t.shallow.slice(0, 6)));
      assert.deepEqual(t.lowQuay, [], who + ': the quay falls short of the town level at ' + JSON.stringify(t.lowQuay.slice(0, 6)));
      assert.deepEqual(t.deck, [], who + ': the bridge is not level at ' + JSON.stringify(t.deck.slice(0, 6)));
      assert.deepEqual(t.inRiver, [], who + ': built in the river: ' + t.inRiver.join(', '));
      assert.ok(t.quays >= 4 && t.bridges >= 1, who + ': quays ' + t.quays + ', bridges ' + t.bridges);
      assert.ok(t.housesFar >= 1, who + ': no homes on the far bank');
    }
  }
  assert.ok(n >= 1, 'no river town to check');
  assert.deepEqual(errors, []);
});

test('people cross a river town only by its bridge, and reach the far bank', { timeout: 600000 }, async () => {
  let n = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    for (const t of r.towns) { n++;
      const who = 'seed ' + seed + ' ' + t.kind;
      assert.ok(t.bridgeNodes >= 2, who + ': ' + t.bridgeNodes + ' walking points on the bridge');
      assert.equal(t.wetNodes, 0, who + ': walking points in the water');
      assert.deepEqual(t.crossings, [], who + ': the way crosses the river off the bridge at ' + JSON.stringify(t.crossings.slice(0, 5)));
      assert.ok(t.far >= 4 && t.farReached >= t.far * 0.9, who + ': far bank reached at ' + t.farReached + ' of ' + t.far + ' points');
    }
  }
  assert.ok(n >= 1, 'no river town to check');
});

test('a walled river town has gates on both banks, and its wall crosses the river on water gates', { timeout: 600000 }, async () => {
  let walled = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    for (const t of r.towns) {
      const who = 'seed ' + seed + ' ' + t.kind;
      assert.ok(t.gatesFar >= 1, who + ': no gate on the far bank');
      if (!t.walled) continue; walled++;
      assert.ok(t.gatesNear >= 1, who + ': no gate on the near bank');
      assert.equal(t.wgates, 2, who + ': ' + t.wgates + ' water gates');
      assert.equal(t.wallOver, 2, who + ': the wall is carried over the river at ' + t.wallOver + ' of 2 places');
    }
  }
  assert.ok(walled >= 1, 'no walled river town in these worlds to check');
});

test('a river town loads back the same', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => {
    const R = realmstead;
    const sig = () => R.cities.filter(c => c.rv24).map(c => {
      const v = c.rv24; let h = 0; const add = q => { h = (h * 31 + Math.round(q * 100)) | 0; };
      for (const q of c.houses) { add(q.x); add(q.z); add(q.ry); } for (const n of c.nodes) { add(n.x); add(n.z); }
      for (let i = 0; i < 300; i++) { const a = i * 2.4, d = Math.sqrt(i / 300) * (c.R + 40); add(R.groundAt(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d)); }
      return [c.kind, Math.round(c.x), Math.round(c.z), v.p0, v.W, +v.nx.toFixed(4), +v.nz.toFixed(4), c.houses.length, c.outsk.length, h];
    });
    R.newWorld(seed); const a = sig();
    const SV = JSON.parse(JSON.stringify(R.serialize())); R.newWorld(5); R.loadGame(SV); const b = sig();
    return { a: JSON.stringify(a), b: JSON.stringify(b), n: a.length };
  }, SEEDS[0]);
  assert.ok(r.n >= 1, 'no river town in seed ' + SEEDS[0]);
  assert.equal(r.b, r.a);
  assert.deepEqual(errors, []);
});

// a world made before river towns (version 23), saved, loads exactly as it was: the same towns, houses, gates, roads,
// caves, and the same ground round spawn and in and round every town (to 5 cm)
test('a world of version 23 loads exactly as it was', { timeout: 900000 }, async () => {
  const F = JSON.parse(gunzipSync(readFileSync(join(HERE, 'fixtures', 'world23-seed2024.json.gz'))).toString());
  const r = await page.evaluate(save => {
    const R = realmstead;
    const roadsDone = () => { const t = performance.now(); while (performance.now() - t < 120000 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); };
    R.newWorld(5); R.loadGame(save); roadsDone();
    let h = 0; const add = v => { h = (h * 31 + Math.round(v * 100)) | 0; }; const out = { gen: R.GEN };
    out.cities = R.cities.map(c => [c.kind, c.houses.length, c.gates.length, c.cols.length - c.cols.filter(w => w.fx).length, c.nodes.length, c.outsk.length]);
    h = 0; for (const c of R.cities) for (const q of c.houses) { add(q.x); add(q.z); add(q.ry); add(q.w); add(q.fl); } out.houses = h;
    h = 0; for (const c of R.cities) for (const q of c.gates) { add(q.x); add(q.z); } out.gates = h;
    out.roads = [R.roads.length, R.roads.reduce((s, r) => s + r.pts.length, 0)];
    const G = []; for (let i = 0; i < 9000; i++) { const x = R.spawn.x + Math.cos(i * 2.4) * (i * .17), z = R.spawn.z + Math.sin(i * 2.4) * (i * .17); G.push(Math.round(R.groundAt(x, z) * 100) / 100); }
    const T = []; for (const c of R.cities) for (let i = 0; i < 400; i++) { const a = i * 2.4, d = Math.sqrt(i / 400) * (c.R + 60); T.push(Math.round(R.groundAt(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d) * 100) / 100); }
    for (let x = -1200; x <= 1200; x += 190) for (let z = -1200; z <= 1200; z += 190) R.ensureReg(R.spawn.x + x, R.spawn.z + z);
    const Fe = R.features.filter(f => f.deep && Math.hypot(f.mouth.x - R.spawn.x, f.mouth.z - R.spawn.z) < 1200).map(f => f.id + ':' + f.S.length + ':' + f.ores.length).sort();
    out.caves = [Fe.length, Fe.join(' ').length];
    return { sig: out, G, T, rivers: R.cities.filter(c => c.rv24).length };
  }, F.save);
  assert.equal(r.sig.gen, 23);
  assert.equal(r.rivers, 0, 'a version-23 world grew river towns');
  assert.deepEqual(r.sig, F.sig);
  const off = (A, B) => { let n = 0; for (let i = 0; i < A.length; i++) if (Math.abs(A[i] - B[i]) > 0.05) n++; return n; };
  assert.equal(off(r.G, F.G), 0, 'the ground round spawn moved');
  assert.equal(off(r.T, F.T), 0, 'the ground in and round the towns moved');
  assert.deepEqual(errors, []);
});

// ---- on foot, in a world being played (seed 2: a walled river town) ----
async function startWorld(seed) {
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, seed);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.some(c => c.rv24)))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  for (let i = 0; i < 60; i++) {
    const left = await page.evaluate(() => { const R = realmstead, t = performance.now(); while (performance.now() - t < 2500 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); return R.roadQueue.length || !R.roadsSmoothed; });
    if (!left) break;
  }
}

test('a player walks across a river town\'s bridge, middle or edge, without dropping off it', { timeout: 600000 }, async () => {
  await startWorld(SEEDS[1]);
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, c = R.cities.find(c => c.rv24), v = c.rv24, out = [];
    const at = (p, t) => [c.x + v.nx * (v.p0 + p) + v.ux * t, c.z + v.nz * (v.p0 + p) + v.uz * t];
    const PP = (x, z) => (x - c.x) * v.nx + (z - c.z) * v.nz - v.p0, T = (x, z) => (x - c.x) * v.ux + (z - c.z) * v.uz;
    for (const t0 of [0, v.F - 1.1, -(v.F - 1.1)]) {
      const [x, z] = at(-(v.S + 1.5), t0); P.x = x; P.z = z; P.y = c.h + 0.1; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100;
      const yaw = Math.atan2(v.nx, v.nz); R.step(3, 1 / 30); R.keys.KeyW = true;
      let minY = 99, maxT = 0;
      for (let i = 0; i < 240 && PP(P.x, P.z) < v.S + 1.5; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); if (Math.abs(PP(P.x, P.z)) < v.S) { minY = Math.min(minY, P.y); maxT = Math.max(maxT, Math.abs(T(P.x, P.z) - t0)); } }
      R.keys.KeyW = false;
      out.push({ t0: +t0.toFixed(2), end: +PP(P.x, P.z).toFixed(2), minY: +(minY - c.h).toFixed(2), drift: +maxT.toFixed(2) });
    }
    return { S: v.S, out };
  });
  for (const q of r.out) {
    assert.ok(q.end > r.S + 0.5, `from ${q.t0} m off the bridge's middle: stopped ${q.end} m across (the far quay's back edge is at ${r.S})`);
    assert.ok(q.minY > -0.3, `from ${q.t0} m off the bridge's middle: dropped ${q.minY} m below the town on the way`);
  }
  assert.deepEqual(errors, []);
});

test('a swimmer climbs out of the river by the stairs in the quay', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, c = R.cities.find(c => c.rv24), out = [];
    for (const q of c.ramps.filter(q => q.qs)) {
      const up = Math.sign(q.y1 - q.y0), cs = Math.cos(q.rot), sn = Math.sin(q.rot), lx = -up * (q.hx - 0.7);
      P.x = q.x + lx * cs; P.z = q.z - lx * sn; P.y = -0.2; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100;
      const yaw = Math.atan2(up * cs, -up * sn); R.step(2, 1 / 30); R.keys.KeyW = true;
      for (let i = 0; i < 150 && P.y < c.h - 0.2; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); }
      for (let i = 0; i < 15; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); }
      R.keys.KeyW = false; R.step(10, 1 / 30);
      out.push(+(P.y - c.h).toFixed(2));
    }
    return out;
  });
  assert.ok(r.length >= 2, 'only ' + r.length + ' river stairs to try');
  r.forEach((dy, i) => assert.ok(dy > -0.3, `stair ${i}: the swimmer ended ${dy} m below the quay`));
  assert.deepEqual(errors, []);
});


// (the owner, 18 Dec: "the steps in the rivers don't work") a swimmer meets a river stair from the open water: they
// cannot swim into its stone, and where its steps go down under the water they can get onto it and climb out
const stairSide = (c, v, q) => { const PP = (x, z) => (x - c.x) * v.nx + (z - c.z) * v.nz - v.p0, sn = Math.sin(q.rot), cs = Math.cos(q.rot); return Math.abs(PP(q.x + sn, q.z + cs)) < Math.abs(PP(q.x, q.z)) ? 1 : -1; };
test('a swimmer cannot swim into a river stair\'s stone, and climbs out where its steps go under the water', { timeout: 600000 }, async () => {
  const r = await page.evaluate(src => {
    const stairSide = eval(src), R = realmstead, P = R.player, c = R.cities.find(c => c.rv24), v = c.rv24, out = [], climb = [];
    for (const q of c.ramps.filter(q => q.qs)) {
      const cs = Math.cos(q.rot), sn = Math.sin(q.rot), ws = stairSide(c, v, q), up = Math.sign(q.y1 - q.y0);
      const hAt = X => q.y0 + (q.y1 - q.y0) * (X + q.hx) / (2 * q.hx), put = (lx, lz) => { P.x = q.x + lx * cs + lz * sn; P.z = q.z - lx * sn + lz * cs; };
      const inStone = () => { const dx = P.x - q.x, dz = P.z - q.z, X = dx * cs - dz * sn, Z = dx * sn + dz * cs; return Math.abs(X) < q.hx - 0.05 && Math.abs(Z) < q.hz - 0.05 && P.y < hAt(X) - 0.3; };
      // straight at it, opposite five points along it
      for (const f of [-0.8, -0.4, 0, 0.4, 0.8]) {
        put(f * q.hx, ws * (q.hz + 4)); P.y = -1.05; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; P.warm = 100;
        const yaw = Math.atan2(-ws * sn, -ws * cs); R.step(2, 1 / 30); R.keys.KeyW = true; let n = 0;
        for (let i = 0; i < 120; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); if (inStone()) n++; }
        R.keys.KeyW = false; out.push(n);
      }
      // to its low end, then up it: a swimmer who makes for the lowest steps walks out at the top
      const lowX = -up * q.hx;
      put(lowX + up * 1.1, ws * (q.hz + 3)); P.y = -1.05; P.vx = P.vz = P.vy = 0; R.step(2, 1 / 30);
      const yawIn = Math.atan2(-ws * sn, -ws * cs), yawUp = Math.atan2(up * cs, -up * sn); R.keys.KeyW = true;
      for (let i = 0; i < 60; i++) { R.cam.yaw = yawIn; R.step(1, 1 / 30); }
      for (let i = 0; i < 240 && P.y < c.h - 0.2; i++) { R.cam.yaw = yawUp; R.step(1, 1 / 30); }
      for (let i = 0; i < 20; i++) { R.cam.yaw = yawUp; R.step(1, 1 / 30); }
      R.keys.KeyW = false; R.step(10, 1 / 30); climb.push(+(P.y - c.h).toFixed(2));
    }
    return { out, climb };
  }, stairSide.toString());
  assert.ok(r.climb.length >= 2, 'only ' + r.climb.length + ' river stairs to try');
  r.out.forEach((n, i) => assert.equal(n, 0, `stair ${Math.floor(i / 5)}, approach ${i % 5}: the swimmer was inside the stair's stone for ${n} frames`));
  r.climb.forEach((dy, i) => assert.ok(dy > -0.3, `stair ${i}: a swimmer making for its lowest steps ended ${dy} m below the quay`));
  assert.deepEqual(errors, []);
});

// (the owner, 18 Dec: "the bridges are more like blocks rather than bridges that actually go over the water ... I want
// to be able to swim under the bridges and then walk over them") the river runs on under a bridge's arches: a swimmer
// passes through from one side to the other, and then, up the stairs, walks over it; the town's people cross on it
test('a swimmer passes under a river town\'s bridge, and walks over it after', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, c = R.cities.find(c => c.rv24), v = c.rv24, out = [];
    const at = (p, t) => [c.x + v.nx * (v.p0 + p) + v.ux * t, c.z + v.nz * (v.p0 + p) + v.uz * t];
    const PP = (x, z) => (x - c.x) * v.nx + (z - c.z) * v.nz - v.p0, T = (x, z) => (x - c.x) * v.ux + (z - c.z) * v.uz;
    // under it: the river is deep there, and a swimmer goes through in the middle of each arch, either way
    const aw = 2 * v.W / v.n, deep = [];
    for (let i = 0; i < v.n; i++) for (const p of [-0.15, 0, 0.15]) { const [x, z] = at(-v.W + aw * (i + 0.5 + p), 0); deep.push(+R.groundAt(x, z).toFixed(2)); }
    for (let i = 0; i < v.n; i++) for (const dir of [1, -1]) {
      const pc = -v.W + aw * (i + 0.5), [x, z] = at(pc, -dir * (v.F + 5)); P.x = x; P.z = z; P.y = -1.05; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; P.warm = 100;
      const yaw = Math.atan2(dir * v.ux, dir * v.uz); R.step(2, 1 / 30); R.keys.KeyW = true; let maxY = -9, minT = 99;
      for (let k = 0; k < 150 && dir * T(P.x, P.z) < v.F + 3; k++) { R.cam.yaw = yaw; R.step(1, 1 / 30); maxY = Math.max(maxY, P.y); }
      R.keys.KeyW = false; out.push({ arch: i, dir, end: +(dir * T(P.x, P.z)).toFixed(2), maxY: +maxY.toFixed(2), swim: P.swimming });
    }
    // over it: from the street on one bank to the far one, on the deck the whole way
    const [x0, z0] = at(-(v.S + 2), 0); P.x = x0; P.z = z0; P.y = c.h + 0.05; P.vx = P.vz = P.vy = 0; R.step(3, 1 / 30);
    const yaw = Math.atan2(v.nx, v.nz); R.keys.KeyW = true; let minY = 99, slow = 0;
    for (let k = 0; k < 200 && PP(P.x, P.z) < v.S + 2; k++) { const px = P.x, pz = P.z; R.cam.yaw = yaw; R.step(1, 1 / 30); if (Math.abs(PP(P.x, P.z)) < v.S) { minY = Math.min(minY, P.y); if (Math.hypot(P.x - px, P.z - pz) < 0.15) slow++; } }
    R.keys.KeyW = false;
    // the town's people: one sent across from the near bank to the far walks on the deck and gets there
    // (one of this town's, stood up first: someone sitting at a table keeps the seat's height until they rise)
    const m = R.mobs.find(m => m.kind === 'citizen' && !m.dead && m.city === c) || R.mobs.find(m => m.kind === 'citizen' && !m.dead) || null; let walker = null;
    if (m && R.walkMob) { const [ax, az] = at(-(v.S + 3), 0), [bx, bz] = at(v.S + 3, 0); m.pose = m.lift = m.perch = undefined; m.x = ax; m.z = az; m.y = c.h; m.stuck = 0; m.nav = null; m.via = null; let minM = 99, k = 0;
      for (; k < 700 && PP(m.x, m.z) < v.S + 1; k++) { R.walkMob(m, bx, bz, 1 / 30); if (Math.abs(PP(m.x, m.z)) < v.S - 1) minM = Math.min(minM, m.y); }
      walker = { end: +PP(m.x, m.z).toFixed(2), minY: +(minM - c.h).toFixed(2), k }; }
    return { deep, out, S: v.S, F: v.F, over: { end: +PP(P.x, P.z).toFixed(2), minY: +(minY - c.h).toFixed(2), slow }, walker };
  });
  r.deep.forEach((g, i) => assert.ok(g < -1.3, `under the bridge, arch ${Math.floor(i / 3)}: the river is only ${g} deep there (a causeway?)`));
  for (const q of r.out) assert.ok(q.end > r.F + 2 && q.maxY < 0, `arch ${q.arch}, swimming ${q.dir > 0 ? 'down' : 'up'} the river: stopped ${q.end} m along (the far face is at ${r.F}), highest ${q.maxY}`);
  assert.ok(r.over.end > r.S + 1 && r.over.minY > -0.3, `over the bridge: got ${r.over.end} m across (far quay's back at ${r.S}), lowest ${r.over.minY} below the town`);
  assert.ok(r.over.slow < 10, `over the bridge: held back ${r.over.slow} frames (wading, or the current?)`);
  assert.ok(r.walker && r.walker.end > r.S && r.walker.minY > -0.3, `a townsman crossing: ${JSON.stringify(r.walker)}`);
  assert.deepEqual(errors, []);
});

// (the owner, 18 Dec, of what they saw by the water: "walk into the water sometimes, or the way that they're kind of on
// an angle at times if they're headed into the water") a beast keeps to dry land, ambling or running from you, and
// stands level with what it stands on: the ground, or a bridge's deck, never tilted to the river's bed under it
test('a deer by a river keeps out of the water, wandering or running from you, and stands level on a bridge', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, c = R.cities.find(c => c.rv24), v = c.rv24;
    // a river bank out past the town: a deep point, and dry ground a few metres off it
    let spot = null;
    for (let d = c.R + 40; d < c.R + 160 && !spot; d += 8) for (let k = 0; k < 72 && !spot; k++) {
      const a = k / 72 * 6.283, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (R.groundAt(x, z) > -1.6) continue;
      for (let j = 0; j < 8 && !spot; j++) { const b = j / 8 * 6.283; for (let s = 1; s < 14; s += 0.5) { const px = x + Math.cos(b) * s, pz = z + Math.sin(b) * s; if (R.groundAt(px, pz) > 0.6) { spot = { x: px + Math.cos(b) * 2, z: pz + Math.sin(b) * 2, bx: Math.cos(b), bz: Math.sin(b) }; break; } } }
    }
    if (!spot) return { spot: null };
    const deer = R.spawnAnimal('deer', spot.x, spot.z); deer.y = R.groundAt(spot.x, spot.z);
    // left alone for two minutes, the player a little way off inland
    P.x = spot.x + spot.bx * 30; P.z = spot.z + spot.bz * 30; P.y = R.groundAt(P.x, P.z);
    let wet = 9, n = 0; const low = () => { const g = R.groundAt(deer.x, deer.z); if (g < wet) wet = g; };
    for (let i = 0; i < 120 && !deer.dead; i++) { R.step(30, 1 / 30); low(); n++; }
    // then the player walks up on it from inland, and it runs (the water behind it)
    const fled = []; let wet2 = 9;
    for (let k = 0; k < 4 && !deer.dead; k++) { deer.x = spot.x; deer.z = spot.z; deer.y = R.groundAt(spot.x, spot.z); deer.goal = null;
      P.x = spot.x + spot.bx * 5; P.z = spot.z + spot.bz * 5; P.y = R.groundAt(P.x, P.z);
      for (let i = 0; i < 90; i++) { R.step(1, 1 / 30); const g = R.groundAt(deer.x, deer.z); if (g < wet2) wet2 = g; } }
    // over a bridge: walked across its deck it stands level, the river's bed below or not
    const at = (p, t) => [c.x + v.nx * (v.p0 + p) + v.ux * t, c.z + v.nz * (v.p0 + p) + v.uz * t];
    const [ax, az] = at(-(v.S + 3), 0), [bx, bz] = at(v.S + 3, 0); P.x = ax - v.nx * 14; P.z = az - v.nz * 14; P.y = c.h;
    deer.x = ax; deer.z = az; deer.y = c.h; deer.stuck = 0; deer.nav = null; deer.via = null; let tilt = 0, onIt = 0, beast = false;
    for (let i = 0; i < 500; i++) { deer.goal = { x: bx, z: bz }; deer.think = 1e9; deer.flee = 0; R.walkMob(deer, bx, bz, 1 / 30); R.step(1, 1 / 30);
      const B = deer.rig && deer.rig.beast, pp = (deer.x - c.x) * v.nx + (deer.z - c.z) * v.nz - v.p0; if (B) beast = true;
      if (B && Math.abs(pp) < v.W) { onIt++; tilt = Math.max(tilt, Math.abs(B.pitch)); } }
    return { spot: [Math.round(spot.x), Math.round(spot.z)], wet: +wet.toFixed(2), n, wet2: +wet2.toFixed(2), tilt: +tilt.toFixed(3), onIt, beast, ready: !!(R.BEASTS && R.BEASTS.ready) };
  });
  assert.ok(r.spot, 'no river bank found to try');
  assert.ok(r.wet > -0.4, `a deer wandering by the river walked into water ${-r.wet} m deep (${JSON.stringify(r)})`);
  assert.ok(r.wet2 > -0.4, `a deer running from the player went into water ${-r.wet2} m deep`);
  if (r.ready) { assert.ok(r.beast && r.onIt > 10, `the deer on the bridge: ${JSON.stringify(r)}`); assert.ok(r.tilt < 0.12, `a deer on a bridge's deck leans ${r.tilt} rad (to the river's bed below)`); }
  assert.deepEqual(errors, []);
});
