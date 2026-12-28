// From the title into a world. The title builds the world of the seed in its box to stand behind it; Start used to
// build that same world again behind the loading card (about four seconds). Start now plays the title's own world when
// its seed is the one in the box and nothing has been played on it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/boot.test.mjs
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
});
after(async () => { if (browser) await browser.close(); });

// clicks Start and waits until the world is being played; what the world was made of, and how long it took
const START = `async () => {
  const R = realmstead, t0 = performance.now();
  document.getElementById('start').click();
  for (let i = 0; i < 600 && (document.getElementById('loading').hidden === false || !document.getElementById('title').hidden); i++) await new Promise(r => setTimeout(r, 50));
  const ms = performance.now() - t0, P = R.player;
  return { ms: Math.round(ms), seed: R.mp.SEED, same: R.cities[0] === window.__c0, time: R.time, at: [Math.round(P.x), Math.round(P.z)], spawn: [Math.round(R.spawn.x), Math.round(R.spawn.z)], titleHidden: document.getElementById('title').hidden };
}`;

test("Start plays the title's own world at once", { timeout: 180000 }, async () => {
  const seed = await page.evaluate(() => { window.__c0 = realmstead.cities[0]; return +document.getElementById('seed').value; });
  const r = await page.evaluate(`(${START})()`);
  assert.equal(r.titleHidden, true, 'in the world');
  assert.equal(r.seed, seed, 'the seed in the box');
  assert.equal(r.same, true, 'the very world the title stood in front of (it was built a second time)');
  assert.ok(r.ms < 1500, 'into the world in ' + r.ms + ' ms');
  assert.deepEqual(r.at, r.spawn, 'the player starts at the spawn');
  assert.ok(r.time < 0.11, 'at the start of the first day: ' + r.time);
  await sleep(500); await page.evaluate(() => __pump(10));
  assert.deepEqual(errors, []);
});

test('back at the title, Start gives the same seed a fresh world, not the one played on', { timeout: 180000 }, async () => {
  const seed = await page.evaluate(() => {
    const R = realmstead; R.player.x += 30; R.give('wood', 7);   // play a little
    document.getElementById('totitle').click();
    window.__c0 = R.cities[0]; return +document.getElementById('seed').value;
  });
  const r = await page.evaluate(`(${START})()`);
  assert.equal(r.seed, seed, 'the same seed');
  assert.equal(r.same, false, 'a world built afresh');
  assert.deepEqual(r.at, r.spawn, 'back at the spawn');
});

test('a seed typed into the box is the world Start makes', { timeout: 180000 }, async () => {
  await page.evaluate(() => { document.getElementById('totitle').click(); window.__c0 = realmstead.cities[0]; document.getElementById('seed').value = '4242'; });
  const r = await page.evaluate(`(${START})()`);
  assert.equal(r.seed, 4242);
  assert.equal(r.same, false, 'a world built for that seed');
  assert.deepEqual(errors, []);
});

// The opening descends from the air over the start (about three seconds). The thick grass round you, 36 m across, was
// drawn from its first moment, and from 50 m up it showed as a dark disc on the paler land: the first thing a new player
// saw (seed 777: the ground round the start at 0.57 of the brightness of the land beyond the grass). The grass now
// grows in as the camera comes down.
// (read from the drawn frame: the ground 8-14 m from you and 44-52 m out, each the median of many points' brightness)
const DISC = `(at) => {
  const R = realmstead, I = R.INTRO, P = R.player; let k = 0;
  while (I.on && I.t < at - 0.017 && k++ < 400) __pump(1, 16.7);
  window.__noDraw = false; __pump(1, 16.7); window.__noDraw = true;
  const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const cam = R.camera, v = new THREE.Vector3();
  const lum = (sx, sy) => { let s = 0, n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= W || y >= H) continue; const o = (y * W + x) * 4; s += 0.2126 * px[o] + 0.7152 * px[o + 1] + 0.0722 * px[o + 2]; n++; } return n ? s / n : null; };
  const ring = (r0, r1) => { const out = []; for (let a = 0; a < 48; a++) for (const rr of [r0, (r0 + r1) / 2, r1]) { const ang = a / 48 * 6.2832, x = P.x + Math.cos(ang) * rr, z = P.z + Math.sin(ang) * rr; v.set(x, R.groundAt(x, z) + 0.1, z).project(cam); if (v.z > 1 || Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.96) continue; const L = lum(Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H)); if (L !== null) out.push(L); } out.sort((a, b) => a - b); return { n: out.length, med: out.length ? +out[out.length >> 1].toFixed(1) : null }; };
  return { on: I.on, t: +I.t.toFixed(2), camH: +(cam.position.y - P.y).toFixed(1), inside: ring(8, 14), beyond: ring(44, 52) };
}`;

test('from the air at the opening, the grass round you is no dark disc on the land', { timeout: 300000 }, async () => {
  await page.evaluate(() => { document.getElementById('totitle').click(); window.__c0 = realmstead.cities[0]; document.getElementById('seed').value = '777'; });
  const s = await page.evaluate(`(${START})()`);
  assert.equal(s.seed, 777);
  for (const at of [0.3, 1.5]) {
    const r = await page.evaluate(`(${DISC})(${at})`);
    assert.ok(r.on, 'still in the opening at ' + at + ' s');
    assert.ok(r.inside.n >= 40 && r.beyond.n >= 40, 'ground in view round you and beyond the grass: ' + JSON.stringify(r));
    const k = r.inside.med / r.beyond.med;
    assert.ok(k > 0.85, at + ' s into the opening, ' + r.camH + ' m up: the ground round you at ' + k.toFixed(2) + ' of the brightness of the land beyond the grass (' + r.inside.med + ' / ' + r.beyond.med + ')');
  }
  // once down, and in play however the camera is turned, the grass is all there
  const e = await page.evaluate(() => { const R = realmstead, I = R.INTRO; let k = 0; while (I.on && k++ < 600) __pump(1, 16.7);
    const a = () => R.MDW.U.uA ? R.MDW.U.uA.value : 1, end = a(); R.cam.dist = 16; R.cam.pitch = 1.25; __pump(3, 16.7); return { on: I.on, end, wide: a() }; });
  assert.equal(e.on, false, 'the opening is over');
  assert.deepEqual([e.end, e.wide], [1, 1], 'the grass at full size');
  assert.deepEqual(errors, []);
});

// in play: the ground ahead (6-24 m) with the thick grass drawn, against the bare land under it. The land past the 36 m
// of blades is bare land, so where the two differ a band shows where the blades end (it was a paler, yellower strip)
const BAND = `async (day, yaw) => {
  const R = realmstead, M = R.MDW, P = R.player;
  R.setTime(Math.floor(R.time) + day); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
  // the clouds' shadows held off: they drift by the real clock, and one crossing the ground between the two pictures would be measured as grass
  const cloud = R.PAINTU.cloud.value; Object.defineProperty(cloud, 'z', { get: () => 0, set() {}, configurable: true });
  R.cam.dist = 8; R.cam.pitch = 0.32; if (yaw !== undefined) R.cam.yaw = yaw;
  for (let i = 0; i < (yaw ? 90 : 240); i++) { __pump(1, 16.7); if (i % 30 === 0) await new Promise(r => setTimeout(r, 0)); }
  const shot = () => { window.__noDraw = false; for (let i = 0; i < 4; i++) __pump(1, 16.7); window.__noDraw = true;
    const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
  const cam = R.camera, v = new THREE.Vector3(), f = new THREE.Vector3(); cam.getWorldDirection(f); const fa = Math.atan2(f.z, f.x), pts = [];
  for (let d = 6; d <= 24; d += 2) for (let a = -14; a <= 14; a++) { const ang = fa + a * 0.035, x = P.x + Math.cos(ang) * d, z = P.z + Math.sin(ang) * d; v.set(x, R.groundAt(x, z) + 0.05, z).project(cam); if (v.z > 1 || Math.abs(v.x) > 0.97 || Math.abs(v.y) > 0.97) continue; pts.push([(v.x + 1) / 2, (v.y + 1) / 2]); }
  const lum = (S, p) => { const sx = Math.round(p[0] * S.W), sy = Math.round(p[1] * S.H); let s = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= S.W || y >= S.H) continue; const o = (y * S.W + x) * 4; s += 0.2126 * S.px[o] + 0.7152 * S.px[o + 1] + 0.0722 * S.px[o + 2]; n++; } return s / n; };
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const A = shot(); M.on = false; const B = shot(); M.on = true;
  Object.defineProperty(cloud, 'z', { value: 0, writable: true, configurable: true, enumerable: true });
  return { hour: +(((R.time % 1) * 24 + 6) % 24).toFixed(1), n: pts.length, grass: +med(pts.map(p => lum(A, p))).toFixed(1), bare: +med(pts.map(p => lum(B, p))).toFixed(1) };
}`;

test('in play the land past the thick grass is the grass\'s own colour: no paler band where the blades end', { timeout: 300000 }, async () => {
  await page.evaluate(() => { document.getElementById('totitle').click(); document.getElementById('seed').value = '777'; });
  const tint = () => page.evaluate(() => { __pump(1, 16.7); const g = realmstead.MDW.U.uGF; return g ? g.value.toArray().map(v => +v.toFixed(2)) : [1, 1, 1, 0]; });
  assert.deepEqual(await tint(), [1, 1, 1, 0], 'the title\'s land as it was');
  const s = await page.evaluate(`(${START})()`);
  assert.equal(s.seed, 777);
  assert.deepEqual(await tint(), [1, 1, 1, 0], 'from the air at the opening\'s start, the land as it was');
  await page.evaluate(() => { const I = realmstead.INTRO; let k = 0; while (I.on && k++ < 600) __pump(1, 16.7); });
  for (const day of [0.25, 0.45]) {
    // (edits167) looked at in four directions: single patches of land and tufts are paler or darker than others by a tenth and more
    const L = []; for (const yaw of [0, 1.57, 3.14, 4.71]) { const r = await page.evaluate(`(${BAND})(${day},${yaw})`); assert.ok(r.n >= 100, 'ground in view ahead: ' + JSON.stringify(r)); L.push(r); }
    const k = L.reduce((t, r) => t + r.grass / r.bare, 0) / L.length;
    assert.ok(k > 0.88 && k < 1.12, 'at ' + L[0].hour + ' h the grass round you is ' + k.toFixed(2) + ' of the brightness of the bare land (' + L.map(r => r.grass + ' / ' + r.bare).join(', ') + ')');
    console.log('at ' + L[0].hour + ' h the grass is ' + k.toFixed(3) + ' of the bare land (' + L.map(r => (r.grass / r.bare).toFixed(2)).join(' ') + ')');
  }
  // deep winter: no blades, and the land as it was
  const wt = await page.evaluate(() => { const R = realmstead; R.setTime(Math.floor(R.time / 12) * 12 + 9.5); for (let i = 0; i < 3; i++) __pump(1, 16.7); const g = R.MDW.U.uGF; return { blades: R.MDW.mesh.visible, tint: g ? g.value.toArray().map(v => +v.toFixed(2)) : [1, 1, 1, 0] }; });
  assert.deepEqual(wt, { blades: false, tint: [1, 1, 1, 0] });
  assert.deepEqual(errors, []);
});

// a corn plot round you through the year, read from the drawn frame: the plot nearest the start (of the three nearest
// towns' fields) whose ripening crop (wheat and barley; the peas stay green) lies all round a point 8 m in, the camera
// turned to the most of that ground; and how many tufts of the thick grass stand on its ripening rows, on its peas and on
// the whole plot
const CORN = `async (when) => {
  const R = realmstead, P = R.player, M = R.MDW;
  R.setTime(Math.floor(R.time / 12) * 12 + when); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
  const band = fl => { const B = fl.B, q = B.along ? fl.v : fl.u; return (Math.floor(q / 16) + B.crop) % 3; };
  const ripe = (x, z) => { const fl = R.fieldAt(x, z); return !!fl && fl.B.kind === 2 && fl.m > 3.8 && band(fl) !== 2; };
  if (!window.__corn) { let best = null; const sx = P.x, sz = P.z;
    for (const c of R.cities.filter(c => !c.site).sort((a, b) => Math.hypot(a.x - sx, a.z - sz) - Math.hypot(b.x - sx, b.z - sz)).slice(0, 3))
      for (let r = c.R + 14; r < c.R + 140; r += 3) for (let a = 0; a < 6.283; a += 3 / r) { const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, fl = R.fieldAt(x, z); if (!fl || fl.m < 8 || !ripe(x, z)) continue;
        let k = 0; for (let d = 4; d <= 20; d += 4) for (let b = 0; b < 6.283; b += 0.5) if (ripe(x + Math.cos(b) * d, z + Math.sin(b) * d)) k++;
        const sc = k - Math.hypot(x - sx, z - sz) / 400; if (!best || sc > best.sc) best = { sc, x, z }; }
    window.__corn = best; }
  const C = window.__corn; if (!C) return { none: true };
  P.x = C.x; P.z = C.z; P.y = R.groundAt(C.x, C.z) + 0.1; P.vy = 0; R.cam.dist = 8; R.cam.pitch = 0.32;
  for (let i = 0; i < 500; i++) { __pump(1, 16.7); if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
  P.x = C.x; P.z = C.z; P.y = R.groundAt(C.x, C.z) + 0.1;
  const cam = R.camera, v = new THREE.Vector3(), f = new THREE.Vector3();
  const fan = () => { cam.getWorldDirection(f); const fa = Math.atan2(f.z, f.x), pts = []; for (let d = 4; d <= 22; d += 1.5) for (let a = -16; a <= 16; a++) { const ang = fa + a * 0.035, x = P.x + Math.cos(ang) * d, z = P.z + Math.sin(ang) * d; if (!ripe(x, z)) continue; v.set(x, R.groundAt(x, z) + 0.05, z).project(cam); if (v.z > 1 || Math.abs(v.x) > 0.97 || Math.abs(v.y) > 0.97) continue; pts.push([(v.x + 1) / 2, (v.y + 1) / 2]); } return pts; };
  let by = 0, bn = -1; for (let y = 0; y < 6.283; y += 0.3927) { R.cam.yaw = y; for (let i = 0; i < 3; i++) __pump(1, 16.7); const n = fan().length; if (n > bn) { bn = n; by = y; } }
  R.cam.yaw = by; for (let i = 0; i < 60; i++) __pump(1, 16.7);
  const pts = fan();
  const shot = () => { window.__noDraw = false; for (let i = 0; i < 4; i++) __pump(1, 16.7); window.__noDraw = true; const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
  const rgb = (S, p) => { const sx = Math.round(p[0] * S.W), sy = Math.round(p[1] * S.H); let r = 0, g = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= S.W || y >= S.H) continue; const o = (y * S.W + x) * 4; r += S.px[o]; g += S.px[o + 1]; b += S.px[o + 2]; n++; } return [r / n, g / n, b / n]; };
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const stat = S => { const c = pts.map(p => rgb(S, p)); return { lum: +med(c.map(q => 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2])).toFixed(1), gr: +med(c.map(q => q[1] / Math.max(q[0], 1))).toFixed(3) }; };
  const A = shot(); M.on = false; const B = shot(); M.on = true; __pump(1, 16.7);
  let ripeT = 0, peasT = 0, plotT = 0; for (let i = 0; i < M.n; i++) { const o = i * 4; if (!(M.p4[o + 3] > 0)) continue; const fl = R.fieldAt(M.p4[o], M.p4[o + 2]); if (!fl || fl.B.kind !== 2 || fl.m < 3.8) continue; plotT++; if (band(fl) === 2) peasT++; else ripeT++; }
  return { season: Math.floor(R.time / 3) % 4, grass: M.mesh.visible, hour: +(((R.time % 1) * 24 + 6) % 24).toFixed(1), at: [Math.round(C.x), Math.round(C.z)], n: pts.length, crop: stat(A), bare: stat(B), ripeT, peasT, plotT };
}`;

// the world of seed 777: the test before's, or made here when a test runs alone
async function world777() {
  if (await page.evaluate(() => document.getElementById('title').hidden && realmstead.mp.SEED === 777)) return;
  await page.evaluate(() => { if (document.getElementById('title').hidden) document.getElementById('totitle').click(); document.getElementById('seed').value = '777'; });
  assert.equal((await page.evaluate(`(${START})()`)).seed, 777);
  await page.evaluate(() => { const I = realmstead.INTRO; let k = 0; while (I.on && k++ < 600) __pump(1, 16.7); });
}

test('a corn plot\'s crop round you is the plot\'s own colour: no green tufts on ripe summer wheat', { timeout: 300000 }, async () => {
  await world777();
  const su = await page.evaluate(`(${CORN})(4.25)`);
  assert.ok(!su.none, 'a corn plot near the start');
  assert.ok(su.season === 1 && su.n >= 60, 'summer, the ripening crop in view: ' + JSON.stringify(su));
  assert.ok(su.ripeT >= 300, 'the crop stands on the ripening rows round you: ' + JSON.stringify(su));
  const k = su.crop.lum / su.bare.lum, g = su.crop.gr / su.bare.gr;
  assert.ok(g > 0.93 && g < 1.07, 'at summer noon the crop round you is the plot\'s own hue: green against red ' + g.toFixed(2) + ' of the plot\'s (' + JSON.stringify(su) + ')');
  assert.ok(k > 0.85 && k < 1.15, 'at summer noon the crop round you is ' + k.toFixed(2) + ' of the brightness of the plot (' + JSON.stringify(su) + ')');
  assert.deepEqual(errors, []);
});

test('a corn plot in autumn: stubble where the wheat and barley stood, nothing on the lifted peas', { timeout: 300000 }, async () => {
  await world777();
  const au = await page.evaluate(`(${CORN})(7.25)`);
  assert.ok(!au.none && au.season === 2 && au.grass, 'autumn, the thick grass drawn: ' + JSON.stringify(au));
  assert.ok(au.ripeT >= 100, 'stubble on the harvested rows: ' + JSON.stringify(au));
  assert.equal(au.peasT, 0, 'no tufts on the lifted peas: ' + JSON.stringify(au));
  assert.deepEqual(errors, []);
});

test('a corn plot at the end of winter is bare earth: the thick grass back, none on the plot', { timeout: 300000 }, async () => {
  await world777();
  const wi = await page.evaluate(`(${CORN})(11.5)`);
  assert.ok(!wi.none && wi.season === 3 && wi.grass, 'the end of winter, the thick grass drawn: ' + JSON.stringify(wi));
  assert.equal(wi.plotT, 0, 'no tufts on a corn plot: ' + JSON.stringify(wi));
  assert.deepEqual(errors, []);
});
