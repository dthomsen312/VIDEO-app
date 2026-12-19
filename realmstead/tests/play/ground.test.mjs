// The ground's look. The land is built in pieces 48 m across, and each piece's slopes were smoothed over its own
// triangles only: on the edge between two pieces each side took only its own half of the slope, so the light stepped
// along every edge, a straight seam every 48 m. Grass hides it; on sand, snow and bare rock it showed (seed 2468's
// desert: a lighter patch with a straight edge in every picture). Normals on either side of an edge differed by 4 to 6
// degrees on average, up to 70. Open ground only: the walls of caves and arches, rare and dark, are left as they were.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/ground.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 2468);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
});
after(async () => { if (browser) await browser.close(); });

test('the light runs on across the edge of one piece of the land and the next: no seam (seed 2468, the start and the desert)', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player;
    // the desert nearest the start, a spot with desert all round it
    const x0 = P.x, z0 = P.z, S = 75, N = 40; let best = null, bd = 1e9;
    const town = (x, z) => R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 60);
    const bAt = (x, z) => R.biomeAt(x, z, R.groundAt(x, z), R.moistAt(x, z), R.slopeAt(x, z));
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const x = x0 + i * S, z = z0 + j * S; if (bAt(x, z) !== 3 || R.groundAt(x, z) < 1 || town(x, z)) continue;
      let same = 0; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (bAt(x + di * S, z + dj * S) === 3) same++;
      if (same < 9) continue; const d = Math.hypot(x - x0, z - z0); if (d < bd) { bd = d; best = { x, z }; } }
    const spots = { start: { x: x0, z: z0 } }; if (best) spots.desert = best;
    const out = {};
    for (const [name, sp] of Object.entries(spots)) {
      P.x = sp.x; P.z = sp.z; P.y = R.groundAt(sp.x, sp.z) + 0.05; for (let k = 0; k < 40; k++) __pump(2, 33);
      const CH = 48, cx = Math.floor(sp.x / CH), cz = Math.floor(sp.z / CH), ds = [];
      const geo = (i, j) => { const c = R.chunkAt(i, j); return c && c.terrain ? c.terrain.geometry : null; };
      // the normals of the vertices of two pieces on the line between them, matched by place
      const cmp = (gA, gB, axis, v) => { if (!gA || !gB) return;
        const key = (p, i) => Math.round(p[i * 3] * 16) + ',' + Math.round(p[i * 3 + 1] * 16) + ',' + Math.round(p[i * 3 + 2] * 16);
        const PA = gA.attributes.position.array, NA = gA.attributes.normal.array, PB = gB.attributes.position.array, NB = gB.attributes.normal.array, m = new Map();
        for (let i = 0; i < PA.length / 3; i++) if (Math.abs(PA[i * 3 + axis] - v) < 0.01) m.set(key(PA, i), [NA[i * 3], NA[i * 3 + 1], NA[i * 3 + 2]]);
        for (let i = 0; i < PB.length / 3; i++) { if (Math.abs(PB[i * 3 + axis] - v) > 0.01) continue; const a = m.get(key(PB, i)); if (!a) continue;
          if (R.featAt(PB[i * 3], PB[i * 3 + 2])) continue;   // (open ground: a cave's or an arch's cells are left out)
          ds.push(Math.acos(Math.max(-1, Math.min(1, a[0] * NB[i * 3] + a[1] * NB[i * 3 + 1] + a[2] * NB[i * 3 + 2]))) * 180 / Math.PI); } };
      for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) { cmp(geo(i, j), geo(i + 1, j), 0, (i + 1) * CH); cmp(geo(i, j), geo(i, j + 1), 2, (j + 1) * CH); }
      ds.sort((a, b) => a - b);
      out[name] = { at: [Math.round(sp.x), Math.round(sp.z)], n: ds.length, mean: +(ds.reduce((s, d) => s + d, 0) / Math.max(1, ds.length)).toFixed(2), p95: +(ds[Math.floor(ds.length * 0.95)] || 0).toFixed(2), max: +(ds[ds.length - 1] || 0).toFixed(1) };
    }
    return out;
  });
  assert.ok(r.start && r.desert, 'both places found: ' + JSON.stringify(r));
  for (const k of ['start', 'desert']) {
    assert.ok(r[k].n > 500, k + ': vertices compared on the edges: ' + JSON.stringify(r[k]));
    assert.ok(r[k].mean < 0.2, k + ': on average the light turns ' + r[k].mean + '° from one piece to the next: ' + JSON.stringify(r));
    assert.ok(r[k].p95 < 0.5, k + ': ' + JSON.stringify(r));
  }
  assert.deepEqual(errors, []);
});

// Seed 2468's jungle at spring noon: the thick grass on its floor drawn as near pure green under black trunks, the
// ground in view at saturation 0.98 against the temperate forest's 0.61. The jungle's ground colour was the one green the
// critic's "a fifth less saturated" never reached, the grass draws the ground's colour squared, and a jungle's floor is
// nearly all shade, lit by the blue sky alone
const LOUD = `async (biome) => {
  const R = realmstead, P = R.player, x0 = R.spawn.x, z0 = R.spawn.z, S = 75, N = 40; let best = null, bd = 1e9;
  const town = (x, z) => R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 60);
  const bAt = (x, z) => R.biomeAt(x, z, R.groundAt(x, z), R.moistAt(x, z), R.slopeAt(x, z));
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const x = x0 + i * S, z = z0 + j * S; if (bAt(x, z) !== biome || R.groundAt(x, z) < 2 || R.slopeAt(x, z) > 0.3 || town(x, z)) continue;
    let same = 0; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (bAt(x + di * S, z + dj * S) === biome) same++;
    if (same < 9) continue; const d = Math.hypot(x - x0, z - z0); if (d < bd) { bd = d; best = { x, z }; } }
  if (!best) return { none: true };
  R.setTime(Math.floor(R.time / 3) * 3 + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
  // (looking ahead, the camera low behind you, as a player walking through sees the grass)
  P.x = best.x; P.z = best.z; P.y = R.groundAt(best.x, best.z) + 0.1; P.vy = 0; R.cam.dist = 6; R.cam.pitch = 0.05;
  for (let i = 0; i < 300; i++) { __pump(1, 16.7); if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
  P.x = best.x; P.z = best.z; P.y = R.groundAt(best.x, best.z) + 0.1;
  const M = R.MDW, px0 = [], gl = R.renderer.getContext(); let of = 0;
  // turned four ways round, the ground seen in the lower part of the picture: all of it, in sun and in the trees' shade
  // (a jungle's floor is nearly all shade)
  for (let k = 0; k < 4; k++) { R.cam.yaw = k * Math.PI / 2; for (let i = 0; i < 8; i++) __pump(1, 16.7); await new Promise(r => setTimeout(r, 0));
    // (drawn and read in one go: let the page breathe between the two and the picture is cleared; and each view drawn
    // afresh, for the frames before it, of another view, would otherwise be blended in)
    window.__noDraw = false; R.POST.reset = true; for (let i = 0; i < 2; i++) __pump(1, 16.7); window.__noDraw = true;
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let y = 0; y < Math.floor(H * 0.4); y += 2) for (let x = 0; x < W; x += 2) { const o = (y * W + x) * 4, r = px[o] / 255, g = px[o + 1] / 255, b = px[o + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; of++;
      if (g < r || g < b || l < 0.03) continue;   // (a trunk, a rock, the player; black)
      px0.push([mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)), l]); } }
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  return { at: [Math.round(best.x), Math.round(best.z)], grass: M.mesh.visible, season: Math.floor(R.time / 3) % 4, n: px0.length, of, sat: +med(px0.map(q => q[0])).toFixed(2), lum: +med(px0.map(q => q[1])).toFixed(2) };
}`;

test("the jungle's grass is no louder than the temperate forest's (seed 2468, spring noon)", { timeout: 600000 }, async () => {
  const fo = await page.evaluate(`(${LOUD})(0)`), ju = await page.evaluate(`(${LOUD})(4)`);
  assert.ok(!fo.none && !ju.none, 'a forest and a jungle near the start: ' + JSON.stringify({ fo, ju }));
  assert.ok(fo.grass && ju.grass && fo.season === 0 && ju.season === 0 && fo.n >= 0.4 * fo.of && ju.n >= 0.4 * ju.of, 'spring, the thick grass drawn and in view: ' + JSON.stringify({ fo, ju }));
  assert.ok(fo.lum > 0.05 && ju.lum > 0.05 && fo.sat > 0.1, 'the grass read from a drawn frame: ' + JSON.stringify({ fo, ju }));
  assert.ok(ju.sat <= fo.sat * 1.25, "the jungle's grass is " + ju.sat + " saturated against the forest's " + fo.sat + ': ' + JSON.stringify({ fo, ju }));
  assert.deepEqual(errors, []);
});

// Every land grew the one berry bush in the temperate wilds' fresh lime green: bright on the taiga's snow under its dark
// pines, and on the tundra's pale grass among the dead trees (pictures of every land at noon). Now each land's own: in
// the taiga a dark, blue juniper green, on the tundra an olive
test("the berry bushes take their land's colour: the taiga's a darker, bluer green, the tundra's an olive (seed 2468)", { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, x0 = R.spawn.x, z0 = R.spawn.z, S = 75, N = 40;
    const town = (x, z) => R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 60);
    const bAt = (x, z) => R.biomeAt(x, z, R.groundAt(x, z), R.moistAt(x, z), R.slopeAt(x, z));
    const LEAF = new THREE.Color('#5f9a46'), col = new THREE.Color(), hsl = {}, out = {};
    const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
    for (const [name, biome] of [['wilds', 0], ['taiga', 7], ['tundra', 8]]) {
      let best = null, bd = 1e9;
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const x = x0 + i * S, z = z0 + j * S; if (bAt(x, z) !== biome || R.groundAt(x, z) < 2 || R.slopeAt(x, z) > 0.3 || town(x, z)) continue;
        let same = 0; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (bAt(x + di * S, z + dj * S) === biome) same++;
        if (same < 9) continue; const d = Math.hypot(x - x0, z - z0); if (d < bd) { bd = d; best = { x, z }; } }
      if (!best) { out[name] = null; continue; }
      P.x = best.x; P.z = best.z; P.y = R.groundAt(best.x, best.z) + 0.1; P.vy = 0;
      for (let k = 0; k < 60; k++) { __pump(2, 33); if (k % 10 === 0) await new Promise(r => setTimeout(r, 0)); }
      // the land's own bushes round about, each in the colour it is drawn in: its leaves' colour times its own
      const hs = [], ls = [], cx = Math.floor(best.x / 48), cz = Math.floor(best.z / 48);
      for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) { const c = R.chunkAt(i, j), A = c && c.objC && c.objC.bush; if (!A) continue;   // (the colours the far and near plants are drawn from)
        for (const o of c.objs) { if (o.t !== 5 || !o.alive || o.mi === undefined || bAt(o.x, o.z) !== biome) continue;
          col.setRGB(A[o.mi * 3], A[o.mi * 3 + 1], A[o.mi * 3 + 2]).multiply(LEAF).getHSL(hsl); hs.push(hsl.h * 360); ls.push(hsl.l); } }
      out[name] = { at: [Math.round(best.x), Math.round(best.z)], n: hs.length, hue: hs.length ? Math.round(med(hs)) : null, l: ls.length ? +med(ls).toFixed(3) : null };
    }
    return out;
  });
  assert.ok(r.wilds && r.taiga && r.tundra && r.wilds.n >= 5 && r.taiga.n >= 5 && r.tundra.n >= 5, 'bushes in the wilds, the taiga and the tundra: ' + JSON.stringify(r));
  assert.ok(r.taiga.hue >= r.wilds.hue + 15 && r.taiga.l <= r.wilds.l, "the taiga's bushes a darker, bluer green than the wilds': " + JSON.stringify(r));
  assert.ok(r.tundra.hue <= r.wilds.hue - 15, "the tundra's bushes an olive, yellower than the wilds': " + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// The undergrowth's shrubs, the big-leafed bushes round you, were one fresh green in every land: lush on the desert's
// sand, bright on the taiga's snow and the tundra's pale grass (pictures of every land at noon). Now each land's own: a
// dusty sage in the desert, a dark blue juniper green in the taiga, an olive on the tundra
test("the undergrowth's shrubs take their land's colour: the desert's a dusty sage, the taiga's a darker, bluer green, the tundra's an olive (seed 2468)", { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, x0 = R.spawn.x, z0 = R.spawn.z, S = 75, N = 40;
    const town = (x, z) => R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 60);
    const bAt = (x, z) => R.biomeAt(x, z, R.groundAt(x, z), R.moistAt(x, z), R.slopeAt(x, z));
    const col = new THREE.Color(), hsl = {}, out = {};
    const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
    for (const [name, biome] of [['wilds', 0], ['desert', 3], ['taiga', 7], ['tundra', 8]]) {
      let best = null, bd = 1e9;
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const x = x0 + i * S, z = z0 + j * S; if (bAt(x, z) !== biome || R.groundAt(x, z) < 2 || R.slopeAt(x, z) > 0.3 || town(x, z)) continue;
        let same = 0; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (bAt(x + di * S, z + dj * S) === biome) same++;
        if (same < 9) continue; const d = Math.hypot(x - x0, z - z0); if (d < bd) { bd = d; best = { x, z }; } }
      if (!best) { out[name] = null; continue; }
      P.x = best.x; P.z = best.z; P.y = R.groundAt(best.x, best.z) + 0.1; P.vy = 0;
      for (let k = 0; k < 120; k++) { __pump(2, 33); if (k % 10 === 0) await new Promise(r => setTimeout(r, 0)); }
      // the land's own shrubs in the chunk under you and those round it, each by its colour
      const hs = [], ss = [], ls = [], cx = Math.floor(best.x / 48), cz = Math.floor(best.z / 48);
      for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) { const c = R.chunkAt(i, j), L = c && c.decorList && c.decorList.shrub, C = c && c.decorC && c.decorC.shrub; if (!L || !C) continue;
        L.forEach((it, k) => { if (it.rg !== biome) return; col.setRGB(C[k * 3], C[k * 3 + 1], C[k * 3 + 2]).getHSL(hsl); hs.push(hsl.h * 360); ss.push(hsl.s); ls.push(hsl.l); }); }
      out[name] = { at: [Math.round(best.x), Math.round(best.z)], n: hs.length, hue: hs.length ? Math.round(med(hs)) : null, s: ss.length ? +med(ss).toFixed(2) : null, l: ls.length ? +med(ls).toFixed(3) : null };
    }
    return out;
  });
  for (const k of ['wilds', 'desert', 'taiga', 'tundra']) assert.ok(r[k] && r[k].n >= 5, 'shrubs in the ' + k + ': ' + JSON.stringify(r));
  assert.ok(r.desert.hue <= r.wilds.hue - 15 && r.desert.s <= r.wilds.s * 0.7, "the desert's shrubs a dusty sage, yellower and duller than the wilds': " + JSON.stringify(r));
  assert.ok(r.taiga.hue >= r.wilds.hue + 15 && r.taiga.l <= r.wilds.l, "the taiga's shrubs a darker, bluer green than the wilds': " + JSON.stringify(r));
  assert.ok(r.tundra.hue <= r.wilds.hue - 15, "the tundra's shrubs an olive, yellower than the wilds': " + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
