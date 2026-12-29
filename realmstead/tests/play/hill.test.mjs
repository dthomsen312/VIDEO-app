// Hillside villages (world version 25): some villages stand on the side of a hill instead of on levelled ground. The
// village keeps the hill's slope, its square is levelled, and each home stands at its own door's height, so the homes
// step up the hill; nothing of the hill comes up through a floor, and every door is at most a step up from its street.
// Older worlds load exactly as they were.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/hill.test.mjs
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
const SEEDS = [2024, 909, 4242];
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

// the pieces of a yard that stand flat on the ground, and their half sizes (as the town lays them out)
const FLAT = { bed: [3.1, 0.8], shed: [1.7, 1.4], trough: [1.05, 0.4], sacks: [0.9, 0.5], cart: [1.5, 0.9], bench: [1, 0.35] };

// every hillside village of a new world, measured on the page
const survey = seed => page.evaluate(([seed, FLAT]) => {
  const R = realmstead; R.newWorld(seed);
  const out = { gen: R.GEN, villages: 0, towns: [] };
  const G = (x, z) => R.groundAt(x, z), slope = (x, z) => Math.hypot(G(x + 0.6, z) - G(x - 0.6, z), G(x, z + 0.6) - G(x, z - 0.6)) / 1.2;
  // a point in a thing's own frame (x across its front, z out of its front)
  const L = (o, ry, lx, lz) => { const cs = Math.cos(ry), sn = Math.sin(ry); return [o.x + lx * cs + lz * sn, o.z - lx * sn + lz * cs]; };
  for (const c of R.cities) {
    if (c.kind === 'village') out.villages++;
    const g = c.hl25; if (!g) continue;
    const s = Math.hypot(g.gx, g.gz), ux = g.gx / s, uz = g.gz / s;
    const t = { kind: c.kind, slope: +s.toFixed(3), x: Math.round(c.x), z: Math.round(c.z) };
    // the rise from the foot of the village to its top, along the hill
    t.rise = +(G(c.x + ux * (c.R - 8), c.z + uz * (c.R - 8)) - G(c.x - ux * (c.R - 8), c.z - uz * (c.R - 8))).toFixed(2);
    // the square is level
    let lo = 1e9, hi = -1e9;
    for (let x = -c.ring; x <= c.ring; x += 1.5) for (let z = -c.ring; z <= c.ring; z += 1.5) { if (Math.hypot(x, z) > c.ring - 1.5) continue; const v = G(c.x + x, c.z + z); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    t.square = +(hi - lo).toFixed(2);
    // the homes: how far apart their floors stand, top to bottom
    const ys = c.houses.map(h => h.y); t.houses = ys.length; t.floors = ys.length ? +(Math.max(...ys) - Math.min(...ys)).toFixed(2) : 0;
    t.poke = []; t.step = []; t.footing = [];
    for (const h of c.houses) {
      const top = h.y + 0.13; let m = -1e9;
      // the ground inside the walls, against the floor one stands on
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const [x, z] = L(h, h.ry, -h.w / 2 + 0.3 + (h.w - 0.6) * i / 8, -h.d / 2 + 0.3 + (h.d - 0.6) * j / 8); m = Math.max(m, G(x, z) - top); }
      if (m > 0.01) t.poke.push([h.kind, Math.round(h.x), Math.round(h.z), +m.toFixed(2)]);
      // the step up from the street at the door
      const [dx, dz] = L(h, h.ry, h.doorX || 0, h.d / 2 + 0.8), st = top - G(dx, dz);
      if (st < -0.05 || st > 0.45) t.step.push([h.kind, Math.round(h.x), Math.round(h.z), +st.toFixed(2)]);
      // the stone footing under the floor (2.9 m deep) reaches the ground at every corner
      let low = 1e9; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [x, z] = L(h, h.ry, sx * h.w / 2, sz * h.d / 2); low = Math.min(low, G(x, z)); }
      if (low < h.y - 2.8) t.footing.push([h.kind, Math.round(h.x), Math.round(h.z), +(h.y - low).toFixed(2)]);
    }
    // the streets and the square: easy to walk
    t.steepNodes = c.nodes.filter(n => slope(n.x, n.z) > 0.5).map(n => [Math.round(n.x), Math.round(n.z), +slope(n.x, n.z).toFixed(2)]);
    // a yard piece that stands flat sits on its ground, neither buried at one end nor standing off it at the other
    t.tilted = [];
    for (const o of c.outsk || []) { const f = FLAT[o.t]; if (!f || o.fd) continue; let a = 1e9, b = -1e9;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [x, z] = L(o, o.ry, sx * f[0], sz * f[1]); const v = G(x, z); a = Math.min(a, v); b = Math.max(b, v); }
      if (b - a > 0.3) t.tilted.push([o.t, Math.round(o.x), Math.round(o.z), +(b - a).toFixed(2)]); }
    out.towns.push(t);
  }
  return out;
}, [seed, FLAT]);

test('new worlds are of version 25 or later, and some of their villages stand on hillsides', { timeout: 600000 }, async () => {
  let n = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    assert.ok(r.gen >= 25, 'seed ' + seed + ' made a world of version ' + r.gen);
    assert.ok(r.towns.every(t => t.kind === 'village'), 'seed ' + seed + ': only villages stand on hillsides');
    assert.ok(r.towns.length <= 2, 'seed ' + seed + ': ' + r.towns.length + ' hillside villages (no more than two: most stand on level ground)');
    n += r.towns.length;
  }
  assert.ok(n >= 2, 'only ' + n + ' hillside villages in ' + SEEDS.length + ' worlds');
  assert.deepEqual(errors, []);
});

test('a hillside village climbs its hill: the square is level and the homes step up', { timeout: 600000 }, async () => {
  let n = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    for (const t of r.towns) { n++;
      const who = 'seed ' + seed + ' village at ' + t.x + ',' + t.z;
      assert.ok(t.slope >= 0.08, who + ': its slope is only ' + t.slope);
      assert.ok(t.rise >= 6, who + ': it rises only ' + t.rise + ' m from foot to top');
      assert.ok(t.square <= 0.3, who + ': its square is not level (' + t.square + ' m)');
      assert.ok(t.houses >= 6, who + ': only ' + t.houses + ' homes');
      assert.ok(t.floors >= 3, who + ': its homes stand within ' + t.floors + ' m of each other, top to bottom');
    }
  }
  assert.ok(n >= 1, 'no hillside village to check');
});

test('on a hillside nothing of the hill comes up through a floor, and every door is at most a step from its street', { timeout: 600000 }, async () => {
  let n = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    for (const t of r.towns) { n++;
      const who = 'seed ' + seed + ' village at ' + t.x + ',' + t.z;
      assert.deepEqual(t.poke, [], who + ': the ground comes up through the floor of ' + JSON.stringify(t.poke.slice(0, 6)));
      assert.deepEqual(t.step, [], who + ': the door is no step from the street at ' + JSON.stringify(t.step.slice(0, 6)));
      assert.deepEqual(t.footing, [], who + ': the footing stops short of the ground at ' + JSON.stringify(t.footing.slice(0, 6)));
    }
  }
  assert.ok(n >= 1, 'no hillside village to check');
});

test('a hillside village\'s streets are easy to walk, and its yard pieces sit on their ground', { timeout: 600000 }, async () => {
  let n = 0;
  for (const seed of SEEDS) {
    const r = await survey(seed);
    for (const t of r.towns) { n++;
      const who = 'seed ' + seed + ' village at ' + t.x + ',' + t.z;
      assert.deepEqual(t.steepNodes, [], who + ': steep ground on its streets at ' + JSON.stringify(t.steepNodes.slice(0, 6)));
      assert.deepEqual(t.tilted, [], who + ': yard pieces off their ground: ' + JSON.stringify(t.tilted.slice(0, 6)));
    }
  }
  assert.ok(n >= 1, 'no hillside village to check');
});

test('a hillside village loads back the same', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seeds => {
    const R = realmstead;
    const sig = () => R.cities.filter(c => c.hl25).map(c => {
      let h = 0; const add = q => { h = (h * 31 + Math.round(q * 100)) | 0; };
      for (const q of c.houses) { add(q.x); add(q.z); add(q.ry); add(q.y); } for (const n of c.nodes) { add(n.x); add(n.z); }
      for (let i = 0; i < 400; i++) { const a = i * 2.4, d = Math.sqrt(i / 400) * (c.R + 40); add(R.groundAt(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d)); }
      return [c.kind, Math.round(c.x), Math.round(c.z), c.hl25.gx, c.hl25.gz, c.houses.length, c.outsk.length, h];
    });
    for (const seed of seeds) {
      R.newWorld(seed); const a = sig(); if (!a.length) continue;
      const SV = JSON.parse(JSON.stringify(R.serialize())); R.newWorld(5); R.loadGame(SV); const b = sig();
      return { seed, a: JSON.stringify(a), b: JSON.stringify(b), n: a.length };
    }
    return { n: 0 };
  }, SEEDS);
  assert.ok(r.n >= 1, 'no hillside village in seeds ' + SEEDS.join(', '));
  assert.equal(r.b, r.a, 'seed ' + r.seed);
  assert.deepEqual(errors, []);
});

// a world made before hillside villages (version 24), saved, loads exactly as it was: the same towns, houses, gates,
// roads, caves, and the same ground round spawn and in and round every town (to 5 cm)
test('a world of version 24 loads exactly as it was', { timeout: 900000 }, async () => {
  const F = JSON.parse(gunzipSync(readFileSync(join(HERE, 'fixtures', 'world24-seed2024.json.gz'))).toString());
  const r = await page.evaluate(save => {
    const R = realmstead;
    const roadsDone = () => { const t = performance.now(); while (performance.now() - t < 120000 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); };
    R.newWorld(5); R.loadGame(save); roadsDone();
    let h = 0; const add = v => { h = (h * 31 + Math.round(v * 100)) | 0; }; const out = { gen: R.GEN };
    // (18 Dec: a river town's bridge became a bridge, the river running on under it: the two arch faces that kept a
    // swimmer out became its piers and ends, marked under. Counted as the two they were; nothing saved moved)
    out.cities = R.cities.map(c => [c.kind, c.houses.length, c.gates.length, c.cols.length - c.cols.filter(w => w.under || w.fx).length + (c.rv24 ? 2 : 0), c.nodes.length, c.outsk.length]);
    h = 0; for (const c of R.cities) for (const q of c.houses) { add(q.x); add(q.z); add(q.ry); add(q.w); add(q.shop === 'tavern' ? 1 : q.fl); } out.houses = h;   // (a tavern has since been given its upper floor: edits169)
    h = 0; for (const c of R.cities) for (const q of c.gates) { add(q.x); add(q.z); } out.gates = h;
    out.roads = [R.roads.length, R.roads.reduce((s, r) => s + r.pts.length, 0)];
    const G = []; for (let i = 0; i < 9000; i++) { const x = R.spawn.x + Math.cos(i * 2.4) * (i * .17), z = R.spawn.z + Math.sin(i * 2.4) * (i * .17); G.push(Math.round(R.groundAt(x, z) * 100) / 100); }
    // (the ground under a bridge's deck, where its causeway stood until 18 Dec, is the river's bed now: left out. The
    // deck's footprint in the river's own frame: p across it from the river's middle, t along it from the bridge)
    const underDeck = (x, z) => R.cities.some(c => { const v = c.rv24; if (!v) return false; const dx = x - c.x, dz = z - c.z; return Math.abs(dx * v.nx + dz * v.nz - v.p0) < v.S && Math.abs(dx * v.ux + dz * v.uz) < v.F; });
    const T = []; for (const c of R.cities) for (let i = 0; i < 400; i++) { const a = i * 2.4, d = Math.sqrt(i / 400) * (c.R + 60), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; T.push(underDeck(x, z) ? null : Math.round(R.groundAt(x, z) * 100) / 100); }
    for (let x = -1200; x <= 1200; x += 190) for (let z = -1200; z <= 1200; z += 190) R.ensureReg(R.spawn.x + x, R.spawn.z + z);
    const Fe = R.features.filter(f => f.deep && Math.hypot(f.mouth.x - R.spawn.x, f.mouth.z - R.spawn.z) < 1200).map(f => f.id + ':' + f.S.length + ':' + f.ores.length).sort();
    out.caves = [Fe.length, Fe.join(' ').length];
    return { sig: out, G, T, hills: R.cities.filter(c => c.hl25).length };
  }, F.save);
  assert.equal(r.sig.gen, 24);
  assert.equal(r.hills, 0, 'a version-24 world grew hillside villages');
  assert.deepEqual(r.sig, F.sig);
  const off = (A, B) => { let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== null && Math.abs(A[i] - B[i]) > 0.05) n++; return n; };
  const under = r.T.filter(v => v === null).length;
  assert.ok(under > 0 && under < r.T.length * 0.01, under + ' samples of the ground left out as under a bridge');
  assert.equal(off(r.G, F.G), 0, 'the ground round spawn moved');
  assert.equal(off(r.T, F.T), 0, 'the ground in and round the towns moved');
  assert.deepEqual(errors, []);
});

// ---- on foot, in a world being played ----
async function startWorld() {
  const seed = await page.evaluate(seeds => { for (const s of seeds) { realmstead.newWorld(s); if (realmstead.cities.some(c => c.hl25)) return s; } return null; }, SEEDS);
  assert.ok(seed, 'no hillside village in seeds ' + SEEDS.join(', '));
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, seed);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.some(c => c.hl25)))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  for (let i = 0; i < 60; i++) {
    const left = await page.evaluate(() => { const R = realmstead, t = performance.now(); while (performance.now() - t < 2500 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); return R.roadQueue.length || !R.roadsSmoothed; });
    if (!left) break;
  }
}

test('a player walks up through a hillside village, from its lowest street to its highest', { timeout: 600000 }, async () => {
  await startWorld();
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, c = R.cities.find(c => c.hl25), N = c.nodes, G = (x, z) => R.groundAt(x, z);
    // the lowest and highest walking points in the village, and the way between them along its streets
    const inV = N.map((n, i) => i).filter(i => Math.hypot(N[i].x - c.x, N[i].z - c.z) < c.R - 4);
    const lo = inV.reduce((a, i) => G(N[i].x, N[i].z) < G(N[a].x, N[a].z) ? i : a, inV[0]), hi = inV.reduce((a, i) => G(N[i].x, N[i].z) > G(N[a].x, N[a].z) ? i : a, inV[0]);
    const D = new Map([[lo, 0]]), C = new Map(), Q = [lo];
    while (Q.length) { Q.sort((a, b) => D.get(b) - D.get(a)); const i = Q.pop(); if (i === hi) break; for (const [j, l] of N[i].adj) { const d = D.get(i) + l; if (!D.has(j) || d < D.get(j)) { D.set(j, d); C.set(j, i); Q.push(j); } } }
    if (!D.has(hi)) return { err: 'no way along the streets from the lowest point to the highest' };
    const W = []; for (let k = hi; k !== undefined; k = C.get(k)) W.push(N[k]); W.reverse();
    P.x = W[0].x; P.z = W[0].z; P.y = G(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; R.step(3, 1 / 30);
    let k = 1, best = 1e9, still = 0, minDy = 99, steps = 0; R.keys.KeyW = true;
    for (; steps < 2400 && k < W.length; steps++) {
      const w = W[k], d = Math.hypot(w.x - P.x, w.z - P.z);
      if (d < 1.6) { k++; best = 1e9; still = 0; continue; }
      if (d < best - 0.05) { best = d; still = 0; } else if (++still > 150) break;
      R.cam.yaw = Math.atan2(w.x - P.x, w.z - P.z); R.step(1, 1 / 30); minDy = Math.min(minDy, P.y - G(P.x, P.z));
    }
    R.keys.KeyW = false;
    const end = W[W.length - 1];
    return { points: W.length, reached: k, rise: +(G(end.x, end.z) - G(W[0].x, W[0].z)).toFixed(2), left: +Math.hypot(end.x - P.x, end.z - P.z).toFixed(2), at: [Math.round(P.x), Math.round(P.z)], minDy: +minDy.toFixed(2), secs: +(steps / 30).toFixed(1) };
  });
  assert.ok(!r.err, r.err);
  assert.ok(r.rise >= 4, 'the walk climbs only ' + r.rise + ' m');
  assert.ok(r.reached >= r.points, `stuck at ${JSON.stringify(r.at)} after ${r.secs} s: reached ${r.reached} of ${r.points} points, ${r.left} m short`);
  assert.ok(r.minDy > -0.3, 'sank ' + r.minDy + ' m into the ground on the way');
  assert.deepEqual(errors, []);
});

test('a player walks in at the door of a home on the hill and stands on its floor', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, c = R.cities.find(c => c.hl25), out = [];
    const L = (h, lx, lz) => { const cs = Math.cos(h.ry), sn = Math.sin(h.ry); return [h.x + lx * cs + lz * sn, h.z - lx * sn + lz * cs]; };
    const loc = h => { const dx = P.x - h.x, dz = P.z - h.z, cs = Math.cos(h.ry), sn = Math.sin(h.ry); return [dx * cs - dz * sn, dx * sn + dz * cs]; };
    // the homes standing furthest above or below their street, where a door is hardest to get in at
    const H = c.houses.filter(h => h.kind === 'house').map(h => { const [x, z] = L(h, h.doorX || 0, h.d / 2 + 0.8); return [Math.abs(h.y + 0.13 - R.groundAt(x, z)), h]; }).sort((a, b) => b[0] - a[0]).slice(0, 8).map(q => q[1]);
    for (const h of H) {
      const [x, z] = L(h, h.doorX || 0, h.d / 2 + 1.8); P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.1; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; R.step(3, 1 / 30);
      const [ix, iz] = L(h, h.doorX || 0, h.d / 2 - 1.6); R.keys.KeyW = true;
      for (let i = 0; i < 120; i++) { R.cam.yaw = Math.atan2(ix - P.x, iz - P.z); R.step(1, 1 / 30); if (loc(h)[1] < h.d / 2 - 1.2) break; }
      R.keys.KeyW = false; R.step(10, 1 / 30);
      const [lx, lz] = loc(h);
      out.push({ at: [Math.round(h.x), Math.round(h.z)], inside: lz < h.d / 2 - 0.6 && Math.abs(lx) < h.w / 2, dy: +(P.y - (h.y + 0.13)).toFixed(2), lz: +lz.toFixed(2) });
    }
    return out;
  });
  assert.ok(r.length >= 4, 'only ' + r.length + ' homes to try');
  for (const q of r) {
    assert.ok(q.inside, `the home at ${q.at}: did not get in (${q.lz} m from its middle)`);
    assert.ok(Math.abs(q.dy) < 0.15, `the home at ${q.at}: stood ${q.dy} m off its floor`);
  }
  assert.deepEqual(errors, []);
});
