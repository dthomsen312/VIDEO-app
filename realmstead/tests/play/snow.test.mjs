// Snow and the grass. In cold country (taiga, tundra) the ground turns white from a lower snow line than elsewhere
// (`terrainColor`: 0.45 of the season's line), but the thick grass's tufts were cut only at the season's own line, so
// tufts grew on the snow, and took its white: white weeds on white ground. A great town's open ground is green however
// high it stands, but its corner in cold country showed snow (mixed with the town's dust, a pale pink) beside green
// lawns, its roofs bare (seed 31337, the capital at 35 m in spring: a pale field of white weeds before its west gate).
// A town's open ground and its tufts are its own country's (the commonest under it), so it reads as one place; it is snowy
// when its roofs are (its middle over that country's line: `snowTick`), all of it, else none of it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/snow.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 31337);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000);
  // the first morning of spring: the season's snow line 58 m, in cold country 26 m
  await page.evaluate(() => { const R = realmstead; R.INTRO.on = false; R.setTime(0.1); const w = R.weather; w.kind = 'clear'; w.until = R.time + 5; w.amt = 0; __pump(5); });
});
after(async () => { if (browser) await browser.close(); });

// stand at a place and let the land and the thick grass round it be made
const standAt = (x, z) => page.evaluate(([x, z]) => { const R = realmstead, P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vx = P.vy = P.vz = 0;
  for (let k = 0; k < 60; k++) __pump(2, 33); }, [x, z]);

test('a town\'s open ground is its own country\'s, green while its roofs are bare: no snow, no pale thaw and no white tufts in its corner in cold country (seed 31337, the capital in spring)', { timeout: 300000 }, async () => {
  const spot = await page.evaluate(() => {
    const R = realmstead, LINE = 58, COLD = LINE * 0.45, cold = b => b === 7 || b === 8;
    const bAt = (x, z) => R.biomeAt(x, z, R.groundAt(x, z), R.moistAt(x, z), 0);
    for (const c of R.cities) {
      const hm = R.groundAt(c.x, c.z), bm = bAt(c.x, c.z);
      if (hm > (cold(bm) ? COLD : LINE) - 2) continue;   // a town under snow: its roofs white, its ground rightly snowy
      // a town of green country (its middle and the most of it) with a corner in cold country
      const n = {}, st = Math.max(10, c.R / 6); for (let dx = -c.R; dx <= c.R; dx += st) for (let dz = -c.R; dz <= c.R; dz += st) { if (dx * dx + dz * dz > c.R * c.R) continue; const x = c.x + dx, z = c.z + dz; if (R.groundAt(x, z) < 1.5) continue; const k = bAt(x, z); n[k] = (n[k] || 0) + 1; }
      const most = +Object.keys(n).sort((p, q) => n[q] - n[p])[0];
      if (cold(bm) || cold(most)) continue;
      for (let dx = -c.R; dx <= c.R; dx += 6) for (let dz = -c.R; dz <= c.R; dz += 6) {
        if (dx * dx + dz * dz > (c.R - 10) * (c.R - 10)) continue;
        const x = c.x + dx, z = c.z + dz, h = R.groundAt(x, z);
        if (h > COLD + 8 && h < 44 && cold(bAt(x, z)) && R.slopeAt(x, z) < 0.3 && !R.paveOne(c, x, z)) return { x, z, h, town: c.name || c.kind, cx: c.x, cz: c.z, R: c.R };
      }
    }
    return null;
  });
  assert.ok(spot, 'a town not under snow with a corner in cold country above its snow line');
  await standAt(spot.x, spot.z);
  const r = await page.evaluate(sp => {
    const R = realmstead, M = R.MDW, out = { tufts: 0, white: 0, wl: [], ground: 0, pale: 0, pl: [] };
    for (let k = 0; k < M.n; k++) { const o = k * 4; if (!(M.p4[o + 3] > 0)) continue; const x = M.p4[o], z = M.p4[o + 2]; if (Math.hypot(x - sp.x, z - sp.z) > 30) continue;
      out.tufts++; const c = [M.c4[o], M.c4[o + 1], M.c4[o + 2]]; if (Math.min(...c) > 0.8) { out.white++; if (out.wl.length < 4) out.wl.push({ at: [Math.round(x), Math.round(z)], c: c.map(v => +v.toFixed(2)) }); } }
    // the land's own colours on open ground (not the paving) within 30 m
    for (let i = Math.floor((sp.x - 30) / 48); i <= Math.floor((sp.x + 30) / 48); i++) for (let j = Math.floor((sp.z - 30) / 48); j <= Math.floor((sp.z + 30) / 48); j++) {
      const ch = R.chunkAt(i, j); if (!ch || !ch.terrain) continue; const g = ch.terrain.geometry, P = g.attributes.position.array, C = g.attributes.color.array, V = g.attributes.pave ? g.attributes.pave.array : null;
      for (let v = 0; v < P.length / 3; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; if (Math.hypot(x - sp.x, z - sp.z) > 30 || y < 1 || (V && (V[v] > 0 || V[v] < -0.7))) continue;   // (paving and roads left out; the trodden earth of yards, −0.16 to −0.58, is open ground)
        if ((x - sp.cx) ** 2 + (z - sp.cz) ** 2 > (sp.R - 4) ** 2) continue;
        out.ground++; const c = [C[v * 3], C[v * 3 + 1], C[v * 3 + 2]]; if (Math.min(...c) > 0.6) { out.pale++; if (out.pl.length < 4) out.pl.push({ at: [Math.round(x), Math.round(z)], c: c.map(q => +q.toFixed(2)) }); } } }
    return out;
  }, spot);
  console.log('town spot', JSON.stringify(spot), JSON.stringify(r));
  assert.ok(r.ground > 200, 'the town\'s open ground was read (' + r.ground + ' points)');
  assert.equal(r.pale, 0, 'snow or the pale thaw of cold country on the open ground of a town of green country whose roofs are bare: ' + JSON.stringify(r.pl));
  assert.equal(r.white, 0, 'tufts of grass as white as snow: ' + JSON.stringify(r.wl));
  assert.deepEqual(errors, []);
});

test('no tuft of grass grows on snow in cold country (seed 31337, the taiga round the capital in spring)', { timeout: 300000 }, async () => {
  const spot = await page.evaluate(() => {
    const R = realmstead, LINE = 58, COLD = LINE * 0.45, c0 = R.cities.slice().sort((a, b) => b.R - a.R)[0];
    for (let r = 60; r < 1500; r += 30) for (let a = 0; a < 6.283; a += 0.2) {
      const x = c0.x + Math.cos(a) * (c0.R + r), z = c0.z + Math.sin(a) * (c0.R + r);
      if (R.cityOf(x, z, 30)) continue;
      // snow for sure all round: over the cold line by more than the 7 m its edge wanders, under the season's own line
      let ok = true; for (let dx = -10; dx <= 10 && ok; dx += 5) for (let dz = -10; dz <= 10 && ok; dz += 5) {
        const h = R.groundAt(x + dx, z + dz), b = R.biomeAt(x + dx, z + dz, h, R.moistAt(x + dx, z + dz), 0);
        ok = (b === 7 || b === 8) && h > COLD + 9 && h < LINE - 6 && R.slopeAt(x + dx, z + dz) < 0.25; }
      if (ok) return { x, z, h: R.groundAt(x, z) };
    }
    return null;
  });
  assert.ok(spot, 'snowy taiga or tundra under the season\'s snow line near the capital');
  await standAt(spot.x, spot.z);
  const r = await page.evaluate(sp => {
    const R = realmstead, M = R.MDW, out = { cells: 0, tufts: 0, tl: [] };
    for (let k = 0; k < M.n; k++) { const o = k * 4; const x = M.p4[o], z = M.p4[o + 2]; if (Math.hypot(x - sp.x, z - sp.z) > 8) continue;
      out.cells++; if (M.p4[o + 3] > 0) { out.tufts++; if (out.tl.length < 4) out.tl.push({ at: [+x.toFixed(1), +z.toFixed(1)], c: [M.c4[o], M.c4[o + 1], M.c4[o + 2]].map(v => +v.toFixed(2)) }); } }
    return out;
  }, spot);
  console.log('wild spot', JSON.stringify(spot), JSON.stringify(r));
  assert.ok(r.cells > 150, 'the thick grass round the spot was worked out (' + r.cells + ' cells)');
  assert.equal(r.tufts, 0, 'tufts of grass on the snow: ' + JSON.stringify(r.tl));
  assert.deepEqual(errors, []);
});

// The taiga's ground in spring was a pale grey-green (#d1ded3), nearly the snow's own colour; the thick grass's shader
// squares a colour and lets light through it, so the taiga's tufts drew nearly white over the whole forest floor: the
// first season of every world that begins in cold country (seed 31337's start) looked frosted.
test('the taiga\'s grass in spring is drawn green, not frosted white (seed 31337, the forest round the start)', { timeout: 300000 }, async () => {
  const spot = await page.evaluate(() => {
    const R = realmstead, COLD = 58 * 0.45, P = R.player, x0 = R.spawn.x, z0 = R.spawn.z;
    for (let r = 0; r < 900; r += 15) for (let a = 0; a < 6.283; a += 0.3) {
      const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (R.cityOf(x, z, 30)) continue;
      let ok = true; for (let dx = -8; dx <= 8 && ok; dx += 4) for (let dz = -8; dz <= 8 && ok; dz += 4) {
        const h = R.groundAt(x + dx, z + dz); ok = R.biomeAt(x + dx, z + dz, h, R.moistAt(x + dx, z + dz), 0) === 7 && h > 3 && h < COLD - 8 && R.slopeAt(x + dx, z + dz) < 0.3; }
      if (ok) return { x, z, h: R.groundAt(x, z) };
    }
    return null;
  });
  assert.ok(spot, 'taiga under the snow line near the start');
  await standAt(spot.x, spot.z);
  const r = await page.evaluate(sp => {
    const R = realmstead, M = R.MDW, out = { tufts: 0, pale: 0, pl: [] };
    // (since edits217 a tuft carries how light its ground is and how grassy; the colour it is drawn in comes with the grass's tint, as its shader lays it)
    const T = M.tint, LM = [0.2126, 0.7152, 0.0722], dot = v => v[0] * LM[0] + v[1] * LM[1] + v[2] * LM[2], drawn = (c, w) => { const g = Math.floor(w / 1000), a0 = c.map((v, i) => v * v * [0.87, 0.91, 0.66][i] * 0.86), a1 = a0.map((v, i) => v * T[i] * (1 + T[3] * 0.25)), f = 0.08 + 0.45 * (1 - g / 15), q = dot(a1) / dot(a0); return a1.map((v, i) => Math.sqrt(v * (1 - f) + a0[i] * q * f)); };
    for (let k = 0; k < M.n; k++) { const o = k * 4; if (!(M.p4[o + 3] > 0)) continue; const x = M.p4[o], z = M.p4[o + 2]; if (Math.hypot(x - sp.x, z - sp.z) > 10) continue;
      out.tufts++; const c = drawn([M.c4[o], M.c4[o + 1], M.c4[o + 2]], M.c4[o + 3]); if (Math.min(...c) > 0.5 || Math.min(...c) > 0.7 * Math.max(...c)) { out.pale++; if (out.pl.length < 4) out.pl.push(c.map(v => +v.toFixed(2))); } }
    return out;
  }, spot);
  console.log('taiga spot', JSON.stringify(spot), JSON.stringify(r));
  assert.ok(r.tufts > 40, 'the taiga has grass round the spot (' + r.tufts + ' tufts)');
  assert.equal(r.pale, 0, 'tufts of the taiga\'s spring grass nearly white: ' + JSON.stringify(r.pl));
  assert.deepEqual(errors, []);
});
