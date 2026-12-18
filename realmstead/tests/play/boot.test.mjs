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
