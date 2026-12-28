// Smoke from the chimneys. In a town where people live, some homes have their fire lit: smoke goes up from the pots
// and leans with the wind, high enough to be seen from far off. It answers the critic's tenth point, "the first village
// as a landmark from spawn: raise its smoke above the horizon".
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/smoke.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, SPAWN;
const errors = [];

// the town nearest a point
const NEAREST = `(R, x, z) => R.cities.slice().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]`;
// Draws the scene twice from an eye looking at a point, without the smoke and with it, and measures what the smoke
// changed in a column round a chimney: the lowest and highest heights over the chimney where pixels changed, and how
// many changed. Only the smoke differs between the two pictures (nothing moves between them).
const LOOK = `([eye, src, aimUp, halfW]) => { const R = realmstead, r = R.renderer, gl = r.getContext(), cam = R.camera, sm = R.smoke.mesh;
  cam.position.set(eye.x, eye.y, eye.z); cam.lookAt(src.x, src.y + aimUp, src.z); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const W = r.domElement.width, H = r.domElement.height, grab = () => { r.setRenderTarget(null); r.render(R.scene, cam); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
  const was = sm.visible; sm.visible = false; const a = grab(); sm.visible = true; const b = grab(); sm.visible = was;
  const D = Math.hypot(src.x - eye.x, src.z - eye.z), mpp = 2 * D * Math.tan(cam.fov * Math.PI / 360) / H;
  const p0 = new THREE.Vector3(src.x, src.y, src.z).project(cam), sx = (p0.x + 1) / 2 * W, sy = (p0.y + 1) / 2 * H, hw = halfW / mpp;
  let n = 0, lo = 1e9, hi = -1e9, mx = 0; const big = [];
  for (let y = 0; y < H; y++) for (let x = Math.max(0, Math.floor(sx - hw)); x < Math.min(W, Math.ceil(sx + hw)); x++) { const o = (y * W + x) * 4, d = Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]);
    if (d >= 6) { n++; const h = (y - sy) * mpp; lo = Math.min(lo, h); hi = Math.max(hi, h); } mx = Math.max(mx, d); big.push(d); }
  big.sort((p, q) => q - p);
  // how strongly the smoke shows: the change at the twentieth most changed pixel (summed over red, green and blue)
  return { n, lo: +lo.toFixed(1), hi: +hi.toFixed(1), D: Math.round(D), mpp: +mpp.toFixed(2), mx, k10: big[9] || 0, k20: big[19] || 0 }; }`;
// LOOK at each plume of a town drawn alone (every other plume in the world put out for the moment, the realm fires' and
// campfires' own too), from one eye
const EACH = `([cx, cz, eye]) => { const R = realmstead, S = R.smoke, c = (${NEAREST})(R, cx, cz), keep = R.cities.map(t => t.smoke), out = [];
  const F = R.structs.filter(s => s.flames), fp = F.map(s => s.firePl); for (const s of F) s.firePl = { x: 1e7, y: 0, z: 1e7, s: 0, h: null, k: 1, g: 1, of: s.flames };
  const W = R.structs.filter(s => s.plume), wp = W.map(s => s.plume); for (const s of W) s.plume = { ...s.plume, x: 1e7, z: 1e7 };   // (and the workshops' and huts', which smoke since edits162)
  for (const s of keep[R.cities.indexOf(c)]) { for (const t of R.cities) if (t.smoke) t.smoke = []; c.smoke = [s]; S.dirty = true; __pump(1); S.U.uT.value = 100; S.U.uW.value.set(0.765, 0.644, 0); R.PAINTU.cloud.value.z = 0;   // (the wind and the plume's own shape held still, and no cloud's shade on the land behind: each run's was another)
    const r = (${LOOK})([eye, { x: s.x, y: s.y, z: s.z }, 8, 16]); r.drawn = S.n; out.push(r); }
  R.cities.forEach((t, i) => t.smoke = keep[i]); F.forEach((s, i) => { s.firePl = fp[i]; }); W.forEach((s, i) => { s.plume = wp[i]; }); S.dirty = true; __pump(1); return out; }`;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { __pump(5); __townsAll(); });   // (edits147: a town has its shape, and its smoke, only near you: every town's made here)
  SPAWN = await page.evaluate(() => { const P = realmstead.player; return { x: P.x, z: P.z }; });
  // a clear day: the hour alone is not enough, for moving the clock on rolls the weather again, and rain or snow
  // rightly lays the smoke low and hides it in the haze (from 400 m it would no longer show clearly)
  await page.evaluate(() => { const R = realmstead; R.setTime(Math.floor(R.time) + 0.45); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; __pump(3); });
});
after(async () => { if (browser) await browser.close(); });

test('some homes of a town send up smoke from their chimney pots', { timeout: 60000 }, async () => {
  const r = await page.evaluate(`(() => { const R = realmstead, c = (${NEAREST})(R, ${SPAWN.x}, ${SPAWN.z});
    const homes = c.houses.filter(h => !h.hall && (h.kind || 'house') === 'house'), S = c.smoke || [];
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
    const hits = S.map(s => { ray.set(new THREE.Vector3(s.x, s.y + 0.3, s.z), down); const h = ray.intersectObject(c.mesh, true)[0];
      return h ? { gap: +(h.distance - 0.3).toFixed(2), up: +(h.point.y - R.groundAt(s.x, s.z)).toFixed(1) } : null; });
    return { homes: homes.length, n: S.length, hits }; })()`);
  assert.ok(r.n >= 2, 'at least two hearths lit in the first village: ' + JSON.stringify(r));
  assert.ok(r.n < r.homes, 'but not every one: ' + r.n + ' of ' + r.homes);
  for (const h of r.hits) {
    assert.ok(h, 'there is something under the smoke: ' + JSON.stringify(r.hits));
    assert.ok(h.gap > -0.05 && h.gap < 0.8, 'the chimney pots are right under it: ' + JSON.stringify(r.hits));
    assert.ok(h.up > 3.5, 'up on a roof, not on the ground: ' + JSON.stringify(r.hits));
  }
});

test('the smoke is drawn, from the pots to well above the roofs', { timeout: 120000 }, async () => {
  // 40 m from a smoking chimney of the first village, the eye just over its pots, with nothing between
  const at = await page.evaluate(`(() => { const R = realmstead, P = R.player, c = (${NEAREST})(R, ${SPAWN.x}, ${SPAWN.z}), ray = new THREE.Raycaster();
    for (const s of c.smoke) for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, x = s.x + Math.cos(a) * 40, z = s.z + Math.sin(a) * 40, g = R.groundAt(x, z); if (g < 1) continue;
      const eye = new THREE.Vector3(x, Math.max(g + 1.7, s.y + 1.5), z), to = new THREE.Vector3(s.x, s.y + 0.1, s.z), dir = to.clone().sub(eye), L = dir.length(); dir.normalize();
      let open = true; for (let f = 0.05; f < 0.97 && open; f += 0.02) open = R.groundAt(x + (s.x - x) * f, z + (s.z - z) * f) < eye.y + (to.y - eye.y) * f - 0.5;
      ray.set(eye, dir); ray.far = L - 0.3; if (!open || ray.intersectObject(c.mesh, true).length) continue;
      P.x = x; P.z = z; P.y = g + 0.1; return { eye: { x: eye.x, y: eye.y, z: eye.z }, src: { x: s.x, y: s.y, z: s.z } }; }
    return null; })()`);
  assert.ok(at, 'somewhere with a clear view of a smoking chimney');
  await page.evaluate(() => __pump(20));
  const low = await page.evaluate(`(${LOOK})([${JSON.stringify(at.eye)}, ${JSON.stringify(at.src)}, 7, 2])`);
  const all = await page.evaluate(`(${LOOK})([${JSON.stringify(at.eye)}, ${JSON.stringify(at.src)}, 7, 12])`);
  assert.ok(all.n > 150, 'the smoke shows: ' + JSON.stringify(all));
  assert.ok(low.lo < 0.8, 'it starts at the pots: ' + JSON.stringify(low));
  assert.ok(all.hi > 12, 'and climbs more than 12 m above them: ' + JSON.stringify(all));
});

test('the first village\'s smoke can be seen from 400 m off', { timeout: 120000 }, async (t) => {
  // from about as far as the start is from the first village (424 m on this world), on the side towards the start,
  // high enough over the land that trees do not stand in the way: its smoke must still show over the roofs
  const at = await page.evaluate(`(() => { const R = realmstead, P = R.player, c = (${NEAREST})(R, ${SPAWN.x}, ${SPAWN.z});
    const s = c.smoke.slice().sort((a, b) => Math.hypot(a.x - ${SPAWN.x}, a.z - ${SPAWN.z}) - Math.hypot(b.x - ${SPAWN.x}, b.z - ${SPAWN.z}))[0], a0 = Math.atan2(${SPAWN.z} - s.z, ${SPAWN.x} - s.x);
    for (let k = 0; k < 24; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.13, x = s.x + Math.cos(a) * 400, z = s.z + Math.sin(a) * 400, g = R.groundAt(x, z); if (g < 1) continue;
      const ey = Math.max(g, 0) + 30; let open = true; for (let f = 0.03; f < 0.98 && open; f += 0.01) open = R.groundAt(x + (s.x - x) * f, z + (s.z - z) * f) < ey + (s.y + 4 - ey) * f - 2;
      if (!open) continue; P.x = x; P.z = z; P.y = g + 0.1; return { eye: { x, y: ey, z }, src: { x: s.x, y: s.y, z: s.z } }; }
    return null; })()`);
  assert.ok(at, 'an open view of the village from 400 m');
  await page.evaluate(() => { const R = realmstead; R.setTime(Math.floor(R.time) + 0.3); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; __pump(20); });
  const r = await page.evaluate(`(${LOOK})([${JSON.stringify(at.eye)}, ${JSON.stringify(at.src)}, 8, 16])`);
  assert.ok(r.D > 380, 'a good way off: ' + r.D + ' m');
  assert.ok(r.n >= 25, 'its smoke shows: ' + JSON.stringify(r));
  assert.ok(r.hi > 10, 'standing well above the village: ' + JSON.stringify(r));
  // clearly: each of the village's plumes drawn alone, for how many of them stand in one line of sight from here is
  // chance (which homes are lit), and two in line read twice as strong as one. Drawn at a quarter of its strength a
  // plume changes its tenth pixel by 31 to 45 in the morning sun; as it is, by 97 to 143, by what stands behind it
  const each = await page.evaluate(`(${EACH})([${SPAWN.x}, ${SPAWN.z}, ${JSON.stringify(at.eye)}])`);
  t.diagnostic('each plume alone ' + JSON.stringify(each.map(e => [e.k10, e.k20, e.n, e.drawn])));
  assert.ok(each.length >= 2 && each.every(e => e.drawn === 1), 'each plume drawn alone: ' + JSON.stringify(each));
  assert.ok(Math.max(...each.map(e => e.k10)) >= 70, 'clearly, not as a faint smudge: ' + JSON.stringify(each));
  assert.deepEqual(errors, []);
});
