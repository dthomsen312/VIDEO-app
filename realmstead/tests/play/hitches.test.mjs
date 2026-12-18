// What holds up a frame in a new world's first minutes, found by timing every part of each frame on a sprint through two
// towns (the smooth test's way) and fixed one by one. Each test here pins one of them down by what it does, not by how
// long it takes (a test of milliseconds would pass or fail with the machine).
// A dragon's nest: when the path up one of the four highest peaks was cut, the nest set at its top cleared the ground round
// it, and to do that made the trees and rocks of the land there, far off and unseen (a frame of 20 to 32 ms, with the
// path's own laying). Land not yet made leaves a cleared place bare when it is made, so only land already made is cleared.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/hitches.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 2024);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
});
after(async () => { if (browser) await browser.close(); });

test('a nest set on a far peak makes no land there, and the land made later is clear round it', { timeout: 600000 }, async () => {
  // every road and mountain path of the new world laid, as play would lay them a few ms a frame
  const laid = await page.evaluate(() => { const R = realmstead; let n = 0; while ((R.roadQueue.length || R.smoothJob) && n++ < 200000) R.processRoads(40); return { left: R.roadQueue.length, n }; });
  assert.equal(laid.left, 0, 'roads still waiting after ' + laid.n + ' slices');
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, C = 48, nests = R.structs.filter(s => s.type === 'nest'), made = [];
    const far = nests.filter(s => Math.hypot(s.x - P.x, s.z - P.z) > 400);
    for (const s of far) for (const c of R.chunks.values()) if (c.objs && c.cx === Math.floor(s.x / C) && c.cz === Math.floor(s.z / C)) made.push([Math.round(s.x), Math.round(s.z)]);
    // then the land round each is made, as it is when someone comes near: nothing stands within a metre of the nest
    const standing = [];
    for (const s of far) { const c = R.chunkAt(Math.floor(s.x / C), Math.floor(s.z / C)); for (const o of c.objs) if (o.alive && Math.hypot(o.x - s.x, o.z - s.z) < 1) standing.push([Math.round(s.x), Math.round(s.z), o.t]); }
    return { nests: nests.length, far: far.length, made, standing };
  });
  assert.ok(r.far >= 2, 'far nests in this world: ' + JSON.stringify(r));
  assert.deepEqual(r.made, [], 'the land round these far nests was made when they were set: ' + JSON.stringify(r));
  assert.deepEqual(r.standing, [], 'something stands in a nest: ' + JSON.stringify(r));
});

// The ground of a piece of land (a chunk, 48 m square) is worked out a slice at a time while you play, a few ms a frame.
// Where the rock is carved (caves, arches, overhangs) a chunk's ground is tens of thousands of triangles, and three of its
// slices were whole passes over every corner of it: the colours softened from triangle to triangle, the light's slope
// (normals) softened the same way, and the paving softened at its edges. On world 2024's carved land at 600,400 (two chunks
// of over 30,000 triangles, on the smooth test's sprint) each took 11 to 20 ms in one go. Timed here, as nothing else shows
// it: the longest slice of those two chunks, worked out twice (the second time, when the page has warmed to it).
test('carved land is worked out in short slices: none takes long', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; let worst = 0, at = null, nf = 0;
    for (let pass = 0; pass < 2; pass++) for (const [cx, cz] of [[12, 8], [13, 8]]) {
      const c = R.chunkAt(cx, cz); let TT = null;
      const g = (function* () { const T = yield* R.terrainGen(c); TT = T; yield; yield* R.colorGen(c, T); })();
      for (;;) { const t = performance.now(), s = g.next(), d = performance.now() - t; if (pass && d > worst) { worst = d; at = [cx, cz]; } if (s.done) break; }
      nf = Math.max(nf, TT.nf);
    }
    return { worst: Math.round(worst * 10) / 10, at, nf };
  });
  assert.ok(r.nf > 20000, 'that land is no longer carved: ' + JSON.stringify(r));
  assert.ok(r.worst < 6, 'a slice of the land took ' + r.worst + ' ms: ' + JSON.stringify(r));
});

// The round map (176 rows) is drawn again a few rows a frame whenever you have gone far enough from where it was last drawn.
// It drew ten rows a frame whatever they cost: over carved land or a town, 9 to 18 ms. A frame now draws rows only while it
// has the time (one at least), and the map comes out as drawn at once.
test('the round map is drawn a few rows a frame, as time allows, and comes out as drawn at once', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, M = R.minimap, P = R.player, x = P.x, z = P.z;
    P.x = 600; P.z = 400;   // (over world 2024's carved land)
    const fresh = () => { M.row = M.size; M.ready = false; M.key = ''; };
    fresh(); R.stepMap(M, 10, 0.0001); const first = M.row;
    let calls = 1; while (M.row < M.size && calls < 1000) { R.stepMap(M, 10, 0.0001); calls++; }
    const sliced = Array.from(M.buf.data);
    fresh(); R.stepMap(M, M.size); const once = Array.from(M.buf.data);
    let diff = 0; for (let i = 0; i < once.length; i++) if (once[i] !== sliced[i]) diff++;
    P.x = x; P.z = z;
    return { first, calls, diff, size: M.size };
  });
  assert.equal(r.first, 1, 'a frame with no time left drew ' + r.first + ' rows: ' + JSON.stringify(r));
  assert.equal(r.diff, 0, 'the map drawn a row at a time differs from the map drawn at once: ' + JSON.stringify(r));
});

// Over a great city the map took 3.4 ms a row against 0.5 over open land: every point of it tried each of the city's
// thousand-odd footprints (homes, stairs, doorways) in turn, as did the trees and grass looking for room there. The
// footprints are kept by grid square (footHit); a point tries only those of its own square, with the same answer.
test('the map and the grass over a city try only the footprints near each point, with the same answers', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, M = R.minimap, P = R.player, x0 = P.x, z0 = P.z;
    // the rules as they were, trying every footprint in the town
    const ref = (x, z) => { const t = R.cityOf(x, z, 12); if (!t) return null;
      if (t.foot && t.foot.some(w => !w.door && R.colHit(w, x, z, 0.01))) return '#a0563c';
      const L = R.cityColsAt(x, z); if (L) for (const w of L) if (R.colHit(w, x, z, 0.01)) return w.house ? '#a0563c' : '#8f8a80';
      if (t.castle && Math.abs(x - t.x) < t.castle + 1 && Math.abs(z - t.z) < t.castle + 1) return '#8f8a80';
      const pv = R.paveOne(t, x, z); if (pv) return pv === 2 ? '#b3a996' : '#9a9285';
      return null; };
    const refD = (x, z) => { const t = R.cityOf(x, z, 12); if (!t) return false;
      if (R.paveOne(t, x, z)) return true;
      if (t.K.wallH && Math.abs(Math.hypot(x - t.x, z - t.z) - t.R) < 1.6) return true;
      if (t.castle && Math.abs(x - t.x) < t.castle + 1.5 && Math.abs(z - t.z) < t.castle + 1.5) return true;
      const L = R.cityColsAt(x, z); if (L) for (const w of L) if (R.colHit(w, x, z, 0.3)) return true;
      return !!(t.foot && t.foot.some(w => R.colHit(w, x, z, 0.3))); };
    const towns = ['empire', 'city', 'town'].map(k => R.cities.find(c => c.kind === k)).filter(Boolean);
    let n = 0, homes = 0, bad = [];
    for (const t of towns) { const E = t.R + 14;
      for (let x = t.x - E; x <= t.x + E; x += 1.7) for (let z = t.z - E; z <= t.z + E; z += 1.7) { n++;
        const a = R.cityMapColor(x, z), b = ref(x, z); if (a === '#a0563c') homes++;
        if (a !== b && bad.length < 5) bad.push(['map', t.kind, +x.toFixed(1), +z.toFixed(1), a, b]);
        const d = R.cityDecorBlocked(x, z), e = refD(x, z);
        if (d !== e && bad.length < 5) bad.push(['grass', t.kind, +x.toFixed(1), +z.toFixed(1), d, e]); } }
    // a whole map drawn (the heights already known) over the great city and over open land
    const row = (x, z) => { P.x = x; P.z = z; let ms = 0;
      for (let pass = 0; pass < 2; pass++) { M.row = M.size; M.ready = false; M.key = ''; const t = performance.now(); R.stepMap(M, M.size); ms = performance.now() - t; }
      return ms / M.size; };
    const e = towns[0], city = row(e.x, e.z), open = row(-800, 900);
    P.x = x0; P.z = z0;
    return { towns: towns.map(t => t.kind), n, homes, bad, city: +city.toFixed(2), open: +open.toFixed(2) };
  });
  assert.equal(r.towns[0], 'empire', JSON.stringify(r));
  assert.ok(r.n > 50000 && r.homes > 1000, 'too few points tried: ' + JSON.stringify(r));
  assert.deepEqual(r.bad, [], 'answers differ from trying every footprint: ' + JSON.stringify(r.bad));
  assert.ok(r.city < 3 * r.open, 'a row of the map over a great city took ' + r.city + ' ms, over open land ' + r.open + ' ms');
});

// A realm looking for a place for a lumber camp or a mine, or for its next fire, counted the trees and rocks round up to
// twenty-four spots, and so made the land there, far off and unseen: 5 to 41 ms in one frame, every 48 s or so. It now
// looks only at land already made; land it would look at that is not made yet is made after, a piece a frame, for its
// next look.
test('a realm planning camps and new fires far off makes none of the land it looks at; that land is made a piece a frame after', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player;
    const made = () => { let n = 0; for (const c of R.chunks.values()) if (c.objs) n++; return n; };
    const far = R.factions.filter(f => f.ruler === 'ai' && !f.fallen && R.facTowers(f.id).some(t => t.r > 0 && Math.hypot(t.x - P.x, t.z - P.z) > 500));
    const n0 = made();
    for (const f of far) for (let k = 0; k < 6; k++) { R.aiSite(f, 'lumber'); R.aiSite(f, 'mine'); }
    const n1 = made();
    for (const f of far.slice(0, 2)) R.expand(f, R.facTowers(f.id));
    const n2 = made();
    return { far: far.length, n0, n1, n2, want: R.objWant ? R.objWant.size : -1 };
  });
  assert.ok(r.far >= 2, 'too few realms far off: ' + JSON.stringify(r));
  assert.equal(r.n1, r.n0, 'looking for places for camps made land: ' + JSON.stringify(r));
  assert.equal(r.n2, r.n1, 'looking for places for new fires made land: ' + JSON.stringify(r));
  assert.ok(r.want > 0, 'no land was left to be made after: ' + JSON.stringify(r));
  const after = await page.evaluate(() => { const R = realmstead; let worst = 0, k = 0;
    for (; k < 3000 && R.objWant.size; k++) { const t = performance.now(); __pump(1, 1000 / 60); worst = Math.max(worst, performance.now() - t); }
    let n = 0; for (const c of R.chunks.values()) if (c.objs) n++; return { left: R.objWant.size, frames: k, made: n }; });
  assert.equal(after.left, 0, 'land still waiting to be made: ' + JSON.stringify(after));
  assert.ok(after.made > r.n2, 'nothing made after: ' + JSON.stringify([r, after]));
});

test('no page errors', () => { assert.deepEqual(errors, []); });
