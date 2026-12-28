// The land worn smooth (world version 26; the owner, 19 December: "things are very pointy and like jagged right now and
// kind of like very geometric in a sense, which kind of makes it hard to traverse naturally"). A new world's wild land
// is mostly walkable, without needles, spikes or cliff rings, and it still has its mountains. Older worlds load
// exactly as they were.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/land.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
const SEEDS = [2468, 4242, 31337];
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

// the wild land in a 2.4 km square round a new world's start, every 6 m, as nature made it (no towns, no water):
// the share too steep to walk up (a slope over 1, the steepest a walker climbs), the share that is cliff (over 1.6),
// how jagged it is (how far a point stands off the ground 3 m round it: 95 in 100 points closer), and its highest point
const measure = seed => page.evaluate(seed => {
  const R = realmstead; R.newWorld(seed);
  const H = R.rawH, x0 = R.spawn.x, z0 = R.spawn.z, S = 6, N = 200;
  const town = (x, z) => R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 30);
  let land = 0, steep = 0, cliff = 0, hi = -1e9; const jag = [];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x = x0 + i * S, z = z0 + j * S, h = H(x, z); if (h < 0.5 || town(x, z)) continue;
    const s = Math.hypot(H(x + 1, z) - H(x - 1, z), H(x, z + 1) - H(x, z - 1)) / 2;
    let m = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; m += H(x + Math.cos(a) * 3, z + Math.sin(a) * 3); }
    land++; if (s > 1) steep++; if (s > 1.6) cliff++; jag.push(Math.abs(h - m / 8)); hi = Math.max(hi, h);
  }
  jag.sort((a, b) => a - b);
  return { seed, gen: R.GEN, land, steep: +(steep / land).toFixed(4), cliff: +(cliff / land).toFixed(4), jag95: +jag[Math.floor(jag.length * 0.95)].toFixed(3), hi: Math.round(hi) };
}, seed);

test('a new world\'s wild land is mostly walkable, without needles or spikes, and still has its mountains', { timeout: 900000 }, async () => {
  const M = []; for (const s of SEEDS) M.push(await measure(s));
  console.log(JSON.stringify(M));
  for (const m of M) {
    assert.equal(m.gen, 26, 'seed ' + m.seed);
    assert.ok(m.land > 30000, 'seed ' + m.seed + ': too little land to judge (' + m.land + ')');
    assert.ok(m.steep < 0.15, 'seed ' + m.seed + ': ' + (m.steep * 100).toFixed(1) + '% of the wild land too steep to walk');
    assert.ok(m.cliff < 0.07, 'seed ' + m.seed + ': ' + (m.cliff * 100).toFixed(1) + '% of it cliff');
    assert.ok(m.jag95 < 0.8, 'seed ' + m.seed + ': jagged, 1 point in 20 stands ' + m.jag95 + ' m off the ground round it');
  }
  const mean = M.reduce((s, m) => s + m.steep, 0) / M.length;
  assert.ok(mean < 0.11, (mean * 100).toFixed(1) + '% of the wild land too steep to walk, over the three worlds');
  assert.ok(M.filter(m => m.hi >= 150).length >= 2, 'the mountains are gone: highest points ' + M.map(m => m.hi).join(', ') + ' m');
  assert.deepEqual(errors, []);
});

// a world made before the land was worn smooth (version 25), saved, loads exactly as it was: the same towns, houses,
// gates, roads, caves, and the same ground round spawn and in and round every town (to 5 cm)
test('a world of version 25 loads exactly as it was', { timeout: 900000 }, async () => {
  const F = JSON.parse(gunzipSync(readFileSync(join(HERE, 'fixtures', 'world25-seed2024.json.gz'))).toString());
  const r = await page.evaluate(save => {
    const R = realmstead;
    const roadsDone = () => { const t = performance.now(); while (performance.now() - t < 120000 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); };
    R.newWorld(5); R.loadGame(save); roadsDone();
    let h = 0; const add = v => { h = (h * 31 + Math.round(v * 100)) | 0; }; const out = { gen: R.GEN };
    out.cities = R.cities.map(c => [c.kind, c.houses.length, c.gates.length, c.cols.length - c.cols.filter(w => w.fx).length, c.nodes.length, c.outsk.length]);
    h = 0; for (const c of R.cities) for (const q of c.houses) { add(q.x); add(q.z); add(q.ry); add(q.w); add(q.shop === 'tavern' ? 1 : q.fl); } out.houses = h;   // (a tavern has since been given its upper floor: edits169)
    h = 0; for (const c of R.cities) for (const q of c.gates) { add(q.x); add(q.z); } out.gates = h;
    out.roads = [R.roads.length, R.roads.reduce((s, r) => s + r.pts.length, 0)];
    const G = []; for (let i = 0; i < 9000; i++) { const x = R.spawn.x + Math.cos(i * 2.4) * (i * .17), z = R.spawn.z + Math.sin(i * 2.4) * (i * .17); G.push(Math.round(R.groundAt(x, z) * 100) / 100); }
    const T = []; for (const c of R.cities) for (let i = 0; i < 400; i++) { const a = i * 2.4, d = Math.sqrt(i / 400) * (c.R + 60); T.push(Math.round(R.groundAt(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d) * 100) / 100); }
    for (let x = -1200; x <= 1200; x += 190) for (let z = -1200; z <= 1200; z += 190) R.ensureReg(R.spawn.x + x, R.spawn.z + z);
    const Fe = R.features.filter(f => f.deep && Math.hypot(f.mouth.x - R.spawn.x, f.mouth.z - R.spawn.z) < 1200).map(f => f.id + ':' + f.S.length + ':' + f.ores.length).sort();
    out.caves = [Fe.length, Fe.join(' ').length];
    return { sig: out, G, T };
  }, F.save);
  assert.equal(r.sig.gen, 25);
  assert.deepEqual(r.sig, F.sig);
  const off = (A, B) => { let n = 0; for (let i = 0; i < A.length; i++) if (Math.abs(A[i] - B[i]) > 0.05) n++; return n; };
  assert.equal(off(r.G, F.G), 0, 'the ground round spawn moved');
  assert.equal(off(r.T, F.T), 0, 'the ground in and round the towns moved');
  assert.deepEqual(errors, []);
});
