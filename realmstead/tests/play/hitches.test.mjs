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
  // the places below were found in worlds of version 25 (carved land and grass half made under a road at 600,648 on seed
  // 2024, an army between two capitals of 4242): version 26 wore the land smooth and moved them, so the test makes worlds of version 25
  await ctx.addInitScript(() => { window.__gen = 25; });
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
    const R = realmstead; let worst = 0, at = null, nf = 0, diff = null;
    for (let pass = 0; pass < 2; pass++) for (const [cx, cz] of [[12, 8], [13, 8]]) {
      const c = R.chunkAt(cx, cz); let TT = null;
      const g = (function* () { const T = yield* R.terrainGen(c); TT = T; yield; yield* R.colorGen(c, T); })();
      for (;;) { const t = performance.now(), s = g.next(), d = performance.now() - t; if (pass && d > worst) { worst = d; at = [cx, cz]; } if (s.done) break; }
      nf = Math.max(nf, TT.nf);
      // (edits98) its light, worked out a slice at a time, is what three.js's computeVertexNormals makes of the same points,
      // to the bit (each corner's normal compared as its 32 bits)
      if (pass) {
        const P = TT.terrain.geometry.attributes.position.array, mk = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); return g; };
        const A = mk(); A.computeVertexNormals();
        if (!R.vnormGen) diff = -1; else { const B = mk(), g = R.vnormGen(B); while (!g.next().done); const a = new Uint32Array(A.attributes.normal.array.buffer), b = new Uint32Array(B.attributes.normal.array.buffer); diff = Math.max(0, diff); if (a.length !== b.length) diff = 1e9; else for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++; }
      }
    }
    return { worst: Math.round(worst * 10) / 10, at, nf, diff };
  });
  assert.ok(r.nf > 20000, 'that land is no longer carved: ' + JSON.stringify(r));
  assert.equal(r.diff, 0, 'the light worked out a slice at a time differs from three.js\'s (-1: none worked out so): ' + JSON.stringify(r));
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
    // the rules as they were, trying every footprint in the town (but those high over a gateway, marked `over`: the street runs on under them)
    const ref = (x, z) => { const t = R.cityOf(x, z, 12); if (!t) return null;
      if (t.foot && t.foot.some(w => !w.door && R.colHit(w, x, z, 0.01))) return '#a0563c';
      const L = R.cityColsAt(x, z); if (L) for (const w of L) if (!w.over && R.colHit(w, x, z, 0.01)) return w.house ? '#a0563c' : '#8f8a80';
      if (t.castle && Math.abs(x - t.x) < t.castle + 1 && Math.abs(z - t.z) < t.castle + 1) return '#8f8a80';
      const pv = R.paveOne(t, x, z); if (pv) return pv === 2 ? '#b3a996' : '#9a9285';
      return null; };
    const refD = (x, z) => { const t = R.cityOf(x, z, 12); if (!t) return false;
      if (R.paveOne(t, x, z)) return true;
      if (t.K.wallH && Math.abs(Math.hypot(x - t.x, z - t.z) - t.R) < 1.6) return true;
      if (t.castle && Math.abs(x - t.x) < t.castle + 1.5 && Math.abs(z - t.z) < t.castle + 1.5) return true;
      const L = R.cityColsAt(x, z); if (L) for (const w of L) if (!w.over && R.colHit(w, x, z, 0.3)) return true;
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

// A chunk's grass, flowers and bushes were made all at once as it came within 120 m: about 10 ms in one frame, a frame in
// forty on a run through new land. They are made a few rows a frame now, and come out the same.
test('grass round you is made a few rows a frame as you walk into new land, and comes out as made at once', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, C = 48;
    if (typeof R.buildDecorGen !== 'function') return { sliced: false };
    const c = R.chunkAt(Math.floor(P.x / C), Math.floor(P.z / C));
    const snap = () => JSON.stringify(Object.keys(c.decorList).map(k => [k, c.decorList[k].length, Array.from(c.decorM[k]), Array.from(c.decorC[k]), c.decorN[k]]));
    R.disposeDecor(c); R.buildDecor(c); const once = snap();
    R.disposeDecor(c); const g = R.buildDecorGen(c); let steps = 0; while (!g.next().done) steps++;
    return { sliced: true, same: snap() === once, steps, kinds: Object.keys(c.decorList).length };
  });
  assert.ok(r.sliced, 'a chunk\'s grass can only be made all at once');
  assert.ok(r.kinds >= 2 && r.steps >= 8, 'too little made, or in too few steps: ' + JSON.stringify(r));
  assert.ok(r.same, 'grass made a row at a time differs from grass made at once');
  const w = await page.evaluate(() => {
    const R = realmstead, P = R.player, PR = R.prof, C = 48, a = 2.2, sp = 12 / 60, key = (x, z) => (x + 32768) * 65536 + (z + 32768);
    PR.decorN = 0; const x0 = P.x, z0 = P.z;
    for (let f = 0; f < 900; f++) { P.x += Math.cos(a) * sp; P.z += Math.sin(a) * sp; P.y = R.groundAt(P.x, P.z); __pump(1, 1000 / 60); }
    const atOnce = PR.decorN;
    for (let f = 0; f < 300; f++) __pump(1, 1000 / 60);   // standing still: the grass round you is finished
    const pcx = Math.floor(P.x / C), pcz = Math.floor(P.z / C); let bare = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const c = R.chunks.get(key(pcx + dx, pcz + dz)); if (!c || !c.decor) bare++; }
    const walked = Math.round(Math.hypot(P.x - x0, P.z - z0)); P.x = x0; P.z = z0; P.y = R.groundAt(x0, z0); __pump(5, 1000 / 60);
    return { atOnce, bare, walked };
  });
  assert.equal(w.atOnce, 0, 'chunks whose grass was made all at once on the walk: ' + JSON.stringify(w));
  assert.equal(w.bare, 0, 'chunks round you left without grass: ' + JSON.stringify(w));
});

// A chunk's grass is made over a few frames now, so a road laid across it (or a house set down, or a town's ground cleared)
// while it is half made must have it made again: the rows already made stood on the ground as it was.
test('grass half made when a road is laid across it is made again: none is left on the road', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, C = 48;
    // open country well away from the towns and their roads
    let at = null;
    for (let d = 160; d <= 480 && !at; d += 40) for (let a = 0; a < 6.283 && !at; a += 0.4) {
      const x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d, cx = Math.floor(x / C), cz = Math.floor(z / C);
      let ok = !R.cityOf(cx * C + C / 2, cz * C + C / 2, 120);
      for (let gx = 0; gx <= C && ok; gx += 8) for (let gz = 0; gz <= C && ok; gz += 8) ok = R.groundAt(cx * C + gx, cz * C + gz) > 3 && !R.onRoad(cx * C + gx, cz * C + gz, 4);
      if (ok) at = { x: cx * C + C / 2, z: cz * C + C / 2, cx, cz };
    }
    if (!at) return { at };
    P.x = at.x; P.z = at.z; P.y = R.groundAt(at.x, at.z);
    for (let f = 0; f < 400; f++) __pump(1, 1000 / 60);   // the land and the grass round there, all made
    const c = R.chunkAt(at.cx, at.cz);
    R.disposeDecor(c); __pump(1, 1000 / 60);
    const begun = !!(R.dJob && R.dJob.c === c && !c.decor);
    // a road across the rows already made (they run from the chunk's low edge)
    const z = at.cz * C + 3, pts = []; for (let x = at.cx * C - 12; x <= at.cx * C + C + 12; x += 4) pts.push([x, z]);
    R.addRoad(pts, null);
    let f = 0; for (; f < 600 && !c.decor; f++) __pump(1, 1000 / 60);
    let n = 0, on = 0; for (const k in c.decorList || {}) for (const it of c.decorList[k]) { n++; if (R.onRoad(it.x, it.z, 0.6)) on++; }
    return { at, begun, frames: f, done: !!c.decor, n, on };
  });
  assert.ok(r.at, 'no open country found to lay a road in');
  assert.ok(r.begun, 'the grass was not being made a few rows a frame: ' + JSON.stringify(r));
  assert.ok(r.done && r.n > 50, 'the grass was never finished: ' + JSON.stringify(r));
  assert.equal(r.on, 0, 'grass left standing on the new road: ' + JSON.stringify(r));
});

// Laying a road's ground went over each cell once for every segment whose box held it (about ten times), looking the
// cell up in the road map each time: up to 11 ms for a long road, in one go, and as much again inside a foot road's trial.
// It now takes each cell once, with the same answers in the same order, in under half the time. The old rule is kept here
// to check it against.
test('a road\'s ground is laid cell by cell: the same road map in the same order, the same squares touched, in far less time', { timeout: 600000 }, async () => {
  // the roads between the towns are laid in the world's first minute or so: all of them, first
  for (let k = 0; k < 40 && await page.evaluate(() => realmstead.roadQ > 0 || realmstead.roads.length < 20); k++) await page.evaluate(() => __pump(100, 1000 / 60));
  const r = await page.evaluate(() => {
    const R = realmstead, H = R.roadH, CELL = 2, CHUNK = 48, GEN = R.GEN, CITIES = R.cities, cityOf = R.cityOf;
    if (typeof R.flattenRoad !== 'function' || !R.roads) return { none: true };
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, r2 = v => Math.round(v * 100) / 100;
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const gk = (i, j) => (i + 50000) * 100003 + (j + 50000), ck = (cx, cz) => (cx + 32768) * 65536 + (cz + 32768);
    function refFlatten(pts, touched, mtn, hsIn, force) {   // segment by segment, as it was
      if (pts.length < 2) return;
      const HW = mtn ? 2.7 : 3.2, SH = mtn ? 6.2 : 6.8, W = mtn ? 1 : GEN >= 8 ? 6 : 3;
      const raw = pts.map(p => mtn ? R.heightAt(p[0], p[1]) : R.groundAt(p[0], p[1]));
      const hs = hsIn && hsIn.length === pts.length ? hsIn : raw.map((_, k) => { if (CITIES.length && cityOf(pts[k][0], pts[k][1], 36)) return Math.max(0.3, raw[k]); let s = 0, n = 0; for (let q = -W; q <= W; q++) { s += raw[clamp(k + q, 0, raw.length - 1)]; n++; } return Math.max(0.3, s / n); });
      for (let k = 0; k < pts.length - 1; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
        const i0 = Math.floor((Math.min(ax, bx) - SH) / CELL), i1 = Math.ceil((Math.max(ax, bx) + SH) / CELL), j0 = Math.floor((Math.min(az, bz) - SH) / CELL), j1 = Math.ceil((Math.max(az, bz) + SH) / CELL);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
          const x = i * CELL, z = j * CELL, tc = CITIES.length ? cityOf(x, z, force ? 3 : 10) : null;
          if (tc && !(GEN >= 18 && tc.grid && tc.gS && Math.max(Math.abs(x - tc.x), Math.abs(z - tc.z)) > tc.gS + 3)) continue;
          const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = Math.hypot(x - (ax + dx * t), z - (az + dz * t)); if (d > SH) continue;
          const w = d <= HW ? 1 : 1 - smooth(HW, SH, d), h = lerp(hs[k], hs[k + 1], t), key = gk(i, j), old = H.get(key);
          if (old && old[3] && !mtn && old[1] > 0.25) continue;
          if (old && !mtn && !force && old[1] >= 0.95) continue;
          if (force || !old || (mtn && !old[3] && w >= 0.4) || w > old[1] + 1e-3 || (Math.abs(w - old[1]) <= 1e-3 && d < old[2])) H.set(key, mtn ? [r2(h), w, d, 1] : [r2(h), Math.max(w, force && old ? old[1] : 0), d]);
          if (touched) touched.add(ck(Math.floor(x / CHUNK), Math.floor(z / CHUNK)));
        }
      }
      if (mtn) {
        const E = pts[pts.length - 1], top = hs[hs.length - 1], RR = 5, RS2 = 8;
        for (let i = Math.floor((E[0] - RS2) / CELL); i <= Math.ceil((E[0] + RS2) / CELL); i++) for (let j = Math.floor((E[1] - RS2) / CELL); j <= Math.ceil((E[1] + RS2) / CELL); j++) {
          const d = Math.hypot(i * CELL - E[0], j * CELL - E[1]); if (d > RS2) continue;
          const w = d <= RR ? 1 : 1 - smooth(RR, RS2, d), key = gk(i, j), old = H.get(key);
          if (!old || w > old[1] || !old[3]) H.set(key, [r2(top), w, d, 1]);
          if (touched) touched.add(ck(Math.floor(i * CELL / CHUNK), Math.floor(j * CELL / CHUNK)));
        }
      }
    }
    const S = Array.from(H.entries()), restore = () => { H.clear(); for (const [k, v] of S) H.set(k, v); };
    const same = (A, B) => { if (A.length !== B.length) return 'size ' + A.length + ' vs ' + B.length;
      for (let n = 0; n < A.length; n++) { const [ka, va] = A[n], [kb, vb] = B[n]; if (ka !== kb) return 'order at ' + n;
        if (va !== vb && (va.length !== vb.length || va.some((x, q) => x !== vb[q]))) return 'value at ' + ka + ': ' + JSON.stringify(va) + ' vs ' + JSON.stringify(vb); }
      return ''; };
    const cases = [];
    for (const rd of R.roads) cases.push([rd.pts, !!rd.mtn, rd.hs, false]);
    for (const rd of R.roads.slice(0, 16)) cases.push([rd.pts.map(p => [r2(p[0] + 37), r2(p[1] + 23)]), !!rd.mtn, rd.hs, false]);
    for (const rd of R.roads.filter(x => !x.mtn).slice(0, 6)) cases.push([rd.pts, false, undefined, true]);
    let bad = null, added = 0;
    for (const [pts, mtn, hs, force] of cases) {
      const tA = new Set(); refFlatten(pts, tA, mtn, hs, force); const A = Array.from(H.entries()); restore();
      const tB = new Set(); R.flattenRoad(pts, tB, mtn, hs, force); const B = Array.from(H.entries()); restore();
      added += A.length - S.length;
      const e = same(A, B) || (JSON.stringify([...tA]) !== JSON.stringify([...tB]) ? 'squares touched differ' : '');
      if (e && !bad) bad = { n: pts.length, mtn, force, e };
    }
    // the time, over the world's own roads: the best of five rounds each, so that a pause for the garbage collector in
    // one round does not count (putting the road map back between roads is not timed)
    const real = R.roads.map(rd => [rd.pts, !!rd.mtn, rd.hs]);
    const run = f => { let T = 0; for (const [pts, mtn, hs] of real) { const t = performance.now(); f(pts, new Set(), mtn, hs, false); T += performance.now() - t; restore(); } return T; };
    let tRef = Infinity, tNew = Infinity; for (let k = 0; k < 5; k++) { tRef = Math.min(tRef, run(refFlatten)); tNew = Math.min(tNew, run(R.flattenRoad)); }
    return { cases: cases.length, added, bad, roads: real.length, tRef: +tRef.toFixed(1), tNew: +tNew.toFixed(1) };
  });
  assert.ok(!r.none, 'the road layer is not reachable from the test');
  assert.ok(r.cases > 40 && r.added > 10000, 'too little laid to compare: ' + JSON.stringify(r));
  assert.equal(r.bad, null, 'laid differently from the old rule: ' + JSON.stringify(r));
  // (about 0.45 of the old rule's time on this world; asked for under two thirds, to leave room for a busy machine)
  assert.ok(r.tNew < 0.66 * r.tRef, 'laying took ' + r.tNew + ' ms against ' + r.tRef + ' ms by the old rule: ' + JSON.stringify(r));
});

// A new world's roads are searched for and laid in play, the road job given 4 ms a frame (processRoads(4)). The searches
// for a way gave the frame back only every 128 steps (between towns) or 150 (up a mountain, the most of the work), each
// step weighing up to sixteen neighbours, so a slice ran on 4 to 8 ms past the job's time (seed 25: the road job 5.4 ms a
// frame at the median, 7.6 at the 90th in a hundred, over the half minute its roads took; the bots' perf test in its
// biggest city: "drawing 52 ms a frame"). The searches now give the frame back more often. What is left over the job's
// time is laying a road once found, and the land's heights first worked out where a search first goes (timed apart, or
// rare: not asked of here)
test('a road is searched for a slice at a time: the road job keeps close to its time while no road is being laid', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.newWorld(25);
    const search = [], lay = []; let n = 0;
    for (let k = 0; k < 40000 && R.roadQ > 0; k++) { const r0 = R.roads.length, t = performance.now(); R.processRoads(4); const d = performance.now() - t; (R.roads.length > r0 ? lay : search).push(d); n++; }
    search.sort((a, b) => a - b); const q = p => Math.round(search[Math.floor(p * (search.length - 1))] * 10) / 10;
    return { calls: n, left: R.roadQ, med: q(0.5), p90: q(0.9), p99: q(0.99), worst: q(1), laid: lay.length, layWorst: Math.round(Math.max(0, ...lay) * 10) / 10 };
  });
  assert.equal(r.left, 0, 'the roads were not all laid: ' + JSON.stringify(r));
  assert.ok(r.med < 4.8, 'the road job took ' + r.med + ' ms a frame at the median (its time is 4): ' + JSON.stringify(r));
  assert.ok(r.p90 < 5.5, 'the road job took ' + r.p90 + ' ms a frame at the 90th in a hundred (its time is 4): ' + JSON.stringify(r));
});

// (late in a world, 18 Dec) A realm raising an army had its way searched for all at once, in the frame the army was
// raised: by road, and failing that across the land, up to 45,000 steps of the path finder (seed 4242 aged 21 days: a
// frame of 200 ms, the profile raiseArmy → astar; in a new world 4242, any capital's army on a fire away from the towns
// took 100 to 190 ms). The same when an army turned for home, when a war ended, and for every army in the field when a
// new host took over. An army's way is now searched for a few ms a frame (`armyJobs`); until it is found the army stands
// where it was raised, then it marches by the way found, the same way as searched for at once
test('an army\'s way is searched for a few ms a frame: raising one takes no long frame', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.newWorld(4242);
    for (let k = 0; k < 4000 && R.roadQ > 0; k++) R.processRoads(50);
    // the capital and the enemy fire away from the towns whose way takes longest to search for at once
    let best = null;
    for (const a of R.towers.filter(t => t.isCapital && t.fac)) for (const t of R.towers) {
      if (!t.fac || t.fac === a.fac || t.isCapital || R.cityOf(t.x, t.z, 4)) continue;
      const t0 = performance.now(); R.astar(a.x, a.z, t.x, t.z, 'caravan', 45000); const ms = performance.now() - t0;
      if (!best || ms > best.ms) best = { a, t, ms };
    }
    const t1 = performance.now(); const army = R.raiseArmy(best.a.fac, best.a, best.t, 12); const tRaise = performance.now() - t1;
    window.__armyT = { army, from: best.a, to: best.t };
    return { tWhole: Math.round(best.ms), tRaise: +tRaise.toFixed(1) };
  });
  assert.ok(r.tWhole > 40, 'no way here takes long enough to search for to show it: ' + JSON.stringify(r));
  assert.ok(r.tRaise < 8, 'raising the army took ' + r.tRaise + ' ms in one frame (its way searched for at once: ' + r.tWhole + ' ms): ' + JSON.stringify(r));
  const j = await page.evaluate(() => {
    const R = realmstead, { army, from, to } = window.__armyT, at0 = [army.x, army.z];
    const sl = []; let left = true;
    for (let k = 0; k < 20000 && left; k++) { const t = performance.now(); left = R.armyJobs(2); sl.push(performance.now() - t); }
    sl.sort((p, q) => p - q); const q = p => Math.round(sl[Math.floor(p * (sl.length - 1))] * 10) / 10;
    const ref = R.armyPath(from.x, from.z, to.x, to.z); army.gone = true;
    return { slices: sl.length, left, med: q(0.5), p90: q(0.9), worst: q(1), len: army.route.length, refLen: ref ? ref.length : 0,
      same: JSON.stringify(army.route) === JSON.stringify(ref), moved: +Math.hypot(army.x - at0[0], army.z - at0[1]).toFixed(1) };
  });
  assert.ok(!j.left, 'the army\'s way was never found: ' + JSON.stringify(j));
  assert.ok(j.med < 3 && j.p90 < 4, 'the army\'s way took ' + j.med + ' ms a frame at the median, ' + j.p90 + ' at the 90th in a hundred (its time is 2): ' + JSON.stringify(j));
  assert.ok(j.same, 'the way found a few ms a frame is not the way searched for at once: ' + JSON.stringify(j));
});

// An army marching on a fire away from the towns had its way searched for from the road up to the fire. The climb to a
// fire on high ground costs more than any stretch of level land, so the search spent its 9,000 steps on the low ground
// round the road and never climbed; the way across the land was then searched for (45,000 steps) and failed as well, and
// the army walked straight there from its capital, 1.7 to 2.8 km over rivers and hills (seed 4242: 14 of the 17 fires
// away from the towns). The way is now searched for from the fire down as well; failing both, the army goes by road as
// far as the roads go and from there by a way searched for more boldly (from the fire down, heading for the road more
// than weighing the climb), straight on only where no way is found. (A way found leaves under 20 m between its points.)
test('an army marching on a fire away from the towns comes by the roads, not straight across the land', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.newWorld(4242);
    for (let k = 0; k < 4000 && R.roadQ > 0; k++) R.processRoads(50);
    const out = [];
    for (const a of R.towers.filter(t => t.isCapital && t.fac)) for (const t of R.towers) {
      if (!t.fac || t.fac === a.fac || t.isCapital || R.cityOf(t.x, t.z, 4)) continue;
      out.push({ army: R.raiseArmy(a.fac, a, t, 12), t });
    }
    for (let k = 0; k < 200000 && R.armyJobs?.(20); k++);
    const res = out.map(({ army, t }) => { const W = army.route; let mg = 0; for (let k = 1; k < W.length; k++) mg = Math.max(mg, Math.hypot(W[k][0] - W[k - 1][0], W[k][1] - W[k - 1][1])); const e = W[W.length - 1]; army.gone = true;
      // the last stretch walked straight to the fire, where a way from the fire to the road there can be found
      const f = W[W.length - 2], tail = f ? Math.hypot(e[0] - f[0], e[1] - f[1]) : 0, could = tail >= 25 && !!R.astar(t.x, t.z, f[0], f[1], 'near', 20000, 2.5);
      return { id: t.id, len: W.length, stretch: Math.round(mg), tail: Math.round(tail), could, toFire: Math.round(Math.hypot(e[0] - t.x, e[1] - t.z)) }; });
    return { n: res.length, longest: Math.max(...res.map(o => o.stretch)), searched: res.filter(o => o.stretch < 25).length, far: res.filter(o => o.toFire >= 28), missed: res.filter(o => o.could), worst: res.sort((p, q) => q.stretch - p.stretch).slice(0, 5) };
  });
  assert.ok(r.n >= 10, 'too few fires away from the towns here to show it: ' + JSON.stringify(r));
  assert.deepEqual(r.far, [], 'an army\'s way stops short of the fire it marches on: ' + JSON.stringify(r));
  assert.ok(r.longest < 650, 'an army walks ' + r.longest + ' m straight across the land: ' + JSON.stringify(r));
  assert.ok(r.searched >= r.n * 0.4, 'only ' + r.searched + ' of ' + r.n + ' armies come by a way found the whole way: ' + JSON.stringify(r));
  assert.deepEqual(r.missed, [], 'an army walks its last stretch to a fire straight where a way to it can be found: ' + JSON.stringify(r));
});

// An army moved while its way is searched for (set down elsewhere, as the online tests do, or pressed back in a fight)
// goes on from the point of its way nearest where it stands, not back from where it was raised
test('an army moved while its way is searched for goes on from where it stands', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.newWorld(4242);
    for (let k = 0; k < 4000 && R.roadQ > 0; k++) R.processRoads(50);
    const a = R.towers.find(t => t.isCapital && t.fac), t = R.towers.find(o => o.fac && o.fac !== a.fac && o.isCapital);
    const army = R.raiseArmy(a.fac, a, t, 12);
    army.x = t.x + 40; army.z = t.z;
    for (let k = 0; k < 20000 && R.armyJobs(5); k++);
    const p = army.route[army.idx]; army.gone = true;
    return { len: army.route.length, idx: army.idx, gap: Math.round(Math.hypot(p[0] - army.x, p[1] - army.z)), d: Math.round(Math.hypot(t.x - a.x, t.z - a.z)) };
  });
  assert.ok(r.len > 10, 'no way was found to show it: ' + JSON.stringify(r));
  assert.ok(r.gap < 60, 'the army goes back ' + r.gap + ' m to the start of its way: ' + JSON.stringify(r));
});

test('no page errors', () => { assert.deepEqual(errors, []); });
