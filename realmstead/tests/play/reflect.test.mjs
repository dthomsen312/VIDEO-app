// Reflections in calm water (the owner, 20 December: "I also want you to add reflective layers on water so it looks
// more realistic"; the rendering list's "Planar reflection"): the clouds overhead show in the water, and what stands far
// across the water shows in it too, not only what stands within a hundred metres of where you look.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/reflect.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, SPOT;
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(800); await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
  // a shore with open water ahead of it for 650 m
  SPOT = await page.evaluate(() => {
    const R = realmstead, s = R.spawn;
    for (let r = 20; r < 1600; r += 10) for (let a = 0; a < Math.max(12, r / 4); a++) {
      const ang = a / Math.max(12, r / 4) * 6.283, x = s.x + Math.cos(ang) * r, z = s.z + Math.sin(ang) * r, g = R.groundAt(x, z);
      if (g < 0.3 || g > 3) continue;
      for (let k = 0; k < 16; k++) { const b = k / 16 * 6.283, dx = Math.cos(b), dz = Math.sin(b); let ok = true;
        for (let d = 10; d <= 650 && ok; d += 15) if (R.groundAt(x + dx * d, z + dz * d) > -0.8) ok = false;
        if (ok) return { x, z, dx, dz }; }
    }
    return null;
  });
});
after(async () => { if (browser) await browser.close(); });

// the view across the water, the water's own clock and the quality held while it looks, and the sky's clouds taken out
// of it while __bare is set (the maps of them that the sky reads: the water reads the same ones);
// shot() draws a picture and gives its pixels (rows from the bottom)
const VIEW = sp => {
  const R = realmstead, P = R.player, gl = R.renderer.getContext();
  R.QUAL.lvl = 0;
  R.setTime(Math.floor(R.time / 3) * 3 + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
  P.x = sp.x; P.z = sp.z; P.y = R.groundAt(sp.x, sp.z) + 0.05; P.vy = 0;
  R.cam.yaw = Math.atan2(sp.dx, sp.dz); R.cam.pitch = 0.22; R.cam.dist = 4;
  const sky = R.scene.children.find(o => o.material && o.material.uniforms && o.material.uniforms.cloudAmt);
  const orig = R.renderer.render.bind(R.renderer), had = {}, none = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat); none.needsUpdate = true;
  R.renderer.render = (sc, cam) => { if (sc === R.WATR.scene) R.WATR.U.uT.value = 100; for (const k of sky ? ['tC', 'tC2'] : []) { const u = sky.material.uniforms[k]; if (!u) continue; if (window.__bare) { if (u.value !== none) had[k] = u.value; u.value = none; } else if (u.value === none) u.value = had[k]; } return orig(sc, cam); };
  const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
  window.__V = { orig, sky, W, H, shot: () => { P.x = sp.x; P.z = sp.z; R.cam.yaw = Math.atan2(sp.dx, sp.dz); R.cam.pitch = 0.22; R.QUAL.lvl = 0; window.__noDraw = false; R.POST.reset = true; for (let i = 0; i < 2; i++) __pump(1, 16.7); window.__noDraw = true;
    const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; } };
};
const UNVIEW = () => { const R = realmstead; R.renderer.render = window.__V.orig; delete window.__bare; delete window.__V; };

test('the clouds overhead show in calm water', { timeout: 600000 }, async () => {
  assert.ok(SPOT, 'a shore with open water ahead near the start');
  await page.evaluate(VIEW, SPOT);
  for (let i = 0; i < 10; i++) await page.evaluate(() => { for (let k = 0; k < 20; k++) __pump(1, 16.7); });
  const r = await page.evaluate(sp => {
    const R = realmstead, V = window.__V, { W, H } = V, T = THREE, cam = R.camera;
    if (!V.sky) return { nosky: true };
    // the horizon's row: a point far out on the water, on screen
    const hz = new T.Vector3(sp.x + sp.dx * 3000, 0, sp.z + sp.dz * 3000).project(cam), hy = Math.round((hz.y + 1) / 2 * H);
    // the water: from a tenth of the picture under the horizon down to two fifths up from the bottom (over your head);
    // the sky: from a tenth over the horizon up
    // (the drawn frames are jittered a little between pictures, so a region is judged by its mean colour)
    const mean = (A, y0, y1) => { const m = [0, 0, 0]; let n = 0; for (let y = y0; y < y1; y++) for (let x = Math.floor(W * 0.05); x < W * 0.95; x++) { const o = (y * W + x) * 4; m[0] += A[o]; m[1] += A[o + 1]; m[2] += A[o + 2]; n++; } return m.map(v => v / n); };
    const dm = (a, b) => +(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])).toFixed(2);
    const wy0 = Math.floor(H * 0.4), wy1 = hy - Math.round(H * 0.1), sy0 = Math.min(H - 2, hy + Math.round(H * 0.1));
    window.__bare = true; const A = V.shot(), A2 = V.shot();
    window.__bare = false; const B = V.shot();
    const wa = mean(A, wy0, wy1), wa2 = mean(A2, wy0, wy1), wb = mean(B, wy0, wy1);
    return { hy, H, rows: wy1 - wy0, noise: dm(wa, wa2), water: dm(wa, wb), sky: dm(mean(A, sy0, H), mean(B, sy0, H)), clear: wa.map(Math.round), cloudy: wb.map(Math.round), ssr: R.WATR.U.ssr.value };
  }, SPOT);
  await page.evaluate(UNVIEW);
  console.log(JSON.stringify(r));
  assert.ok(!r.nosky, 'the sky dome in the scene');
  assert.ok(r.rows >= 20, 'a band of water under the horizon to look at: ' + JSON.stringify(r));
  assert.ok(r.sky > 8, 'there are clouds in the sky: ' + JSON.stringify(r));
  assert.ok(r.water > 2 + 4 * r.noise, 'and in the water under it: ' + JSON.stringify(r));
});

test('what stands far across the water shows in it', { timeout: 600000 }, async () => {
  assert.ok(SPOT, 'a shore with open water ahead near the start');
  await page.evaluate(VIEW, SPOT);
  for (let i = 0; i < 4; i++) await page.evaluate(() => { for (let k = 0; k < 20; k++) __pump(1, 16.7); });
  const r = await page.evaluate(sp => {
    const R = realmstead, V = window.__V, { W, H } = V, T = THREE, cam = R.camera;
    // a tall bright block standing in the water 550 m out, broadside on
    const D = 550, bx = sp.x + sp.dx * D, bz = sp.z + sp.dz * D;
    const box = new T.Mesh(new T.BoxGeometry(110, 150, 20), new T.MeshBasicMaterial({ color: 0xff00ff }));
    box.position.set(bx, 70, bz); box.rotation.y = Math.atan2(sp.dx, sp.dz); R.scene.add(box);
    // where its foot and top and sides come on screen
    const px = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (p.y + 1) / 2 * H]; };
    const sx = -sp.dz, sz = sp.dx, foot = px(new T.Vector3(bx, 0, bz)), top = px(new T.Vector3(bx, 145, bz)),
      lf = px(new T.Vector3(bx - sx * 55, 0, bz - sz * 55)), rt = px(new T.Vector3(bx + sx * 55, 0, bz + sz * 55));
    const x0 = Math.round(Math.min(lf[0], rt[0]) * 0.8 + Math.max(lf[0], rt[0]) * 0.2), x1 = Math.round(Math.min(lf[0], rt[0]) * 0.2 + Math.max(lf[0], rt[0]) * 0.8);
    const tall = top[1] - foot[1];
    // its mirror image: under its foot, down by most of its height on screen
    const my1 = Math.round(foot[1]) - 2, my0 = Math.max(Math.floor(H * 0.35), Math.round(foot[1] - tall * 0.8));
    const by0 = Math.round(foot[1] + tall * 0.2), by1 = Math.round(foot[1] + tall * 0.8);
    // (judged by the region's mean colour, the frames being jittered a little between pictures: how far it leans to the
    // block's magenta, red and blue over green)
    const mag = (A, y0, y1) => { let r = 0, g = 0, b = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) { const o = (y * W + x) * 4; r += A[o]; g += A[o + 1]; b += A[o + 2]; n++; } return n ? (r + b) / 2 / n - g / n : 0; };
    const diff = (A, B, y0, y1) => +(mag(B, y0, y1) - mag(A, y0, y1)).toFixed(2);
    box.visible = false; const A = V.shot(), A2 = V.shot();
    box.visible = true; const B = V.shot();
    R.scene.remove(box); box.geometry.dispose(); box.material.dispose();
    return { foot: foot.map(Math.round), tall: Math.round(tall), cols: [x0, x1], rows: [my0, my1], noise: Math.abs(diff(A, A2, my0, my1)), mirror: diff(A, B, my0, my1), block: diff(A, B, by0, by1), ssr: R.WATR.U.ssr.value };
  }, SPOT);
  await page.evaluate(UNVIEW);
  console.log(JSON.stringify(r));
  assert.ok(r.tall >= 20 && r.cols[1] - r.cols[0] >= 10 && r.rows[1] - r.rows[0] >= 8, 'the block well in view, its mirror image on the water: ' + JSON.stringify(r));
  assert.ok(r.block > 20, 'the block itself drawn: ' + JSON.stringify(r));
  assert.ok(r.mirror > 3 + 4 * r.noise, 'its mirror image in the water: ' + JSON.stringify(r));
  assert.deepEqual(errors, [], 'no page errors');
});
