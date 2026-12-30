// Far things drawn softer (the owner, 19 December: "a distance-based blur when objects are far away, like NPCs or houses
// ... They shouldn't be super blurry, just what is natural to the human eye"). The same view is drawn with the blur off
// and on; the local contrast of the drawn frame (a pixel against its four neighbours, over a few pixels round it) is
// read where the camera's ray meets the land near (under 40 m) and far (400 m to 2.5 km): near it stays as it was, far
// it is softer, and never smeared away (edits148: a little, as an eye at rest sees it; it had been a watercolour).
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/blur.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady, sleep } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.length))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  await page.evaluate(() => { if (realmstead.INTRO) realmstead.INTRO.on = false; });
});
after(async () => { if (browser) await browser.close(); });

// in the page: where the camera's ray through a point of the frame meets the land, the pictures with the blur off,
// on and off again, and the local contrast round a point
const HELP = () => {
  const R = realmstead, cam = R.camera, o = new THREE.Vector3(), v = new THREE.Vector3();
  const hit = (nx, ny) => { cam.updateMatrixWorld(); o.copy(cam.position); v.set(nx, ny, 0.5).unproject(cam).sub(o).normalize();
    for (let t = 1; t < 2500; t += t < 60 ? 0.5 : t < 400 ? 2 : 8) { const x = o.x + v.x * t, y = o.y + v.y * t, z = o.z + v.z * t; if (y < R.groundAt(x, z)) return t; } return null; };
  const grid = () => { const S = []; for (let j = 0; j < 24; j++) for (let i = 0; i < 40; i++) { const nx = -0.95 + 1.9 * (i + 0.5) / 40, ny = -0.95 + 1.9 * (j + 0.5) / 24, d = hit(nx, ny); if (d !== null) S.push({ nx, ny, d }); } return S; };
  // the frame is blended with the ones before it (anti-aliasing), so each picture is begun afresh and taken after the same 32
  // drawn frames (edits142: gathered over frames, a still picture goes on growing sharper for a second or more). The meadow's
  // grass is blown to the same places in each of them: how fine it reads goes up and down by a tenth as it sways
  const shot = () => { if (R.MDW) R.MDW.U.uT.value = 20; R.POST.reset = true; window.__noDraw = false; for (let i = 0; i < 32; i++) __pump(1, 16.7); window.__noDraw = true; const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
  const lum = (F, x, y) => { const o = (y * F.W + x) * 4; return 0.2126 * F.px[o] + 0.7152 * F.px[o + 1] + 0.0722 * F.px[o + 2]; };
  // local contrast: |4c - n - s - e - w| over the 5x5 pixels round a point
  const lap = (F, s) => { const cx = Math.round((s.nx * 0.5 + 0.5) * F.W), cy = Math.round((s.ny * 0.5 + 0.5) * F.H); let a = 0, n = 0;
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) { if (x < 1 || y < 1 || x >= F.W - 1 || y >= F.H - 1) continue; a += Math.abs(4 * lum(F, x, y) - lum(F, x - 1, y) - lum(F, x + 1, y) - lum(F, x, y - 1) - lum(F, x, y + 1)); n++; } return a / Math.max(1, n); };
  // without the blur, with it, and without it again (the control: two pictures without it read alike)
  const three = () => { const was = R.LOOK.dof; R.LOOK.dof = 0; shot(); const A = shot(); R.LOOK.dof = 1; const B = shot(); R.LOOK.dof = 0; const C = shot(); R.LOOK.dof = was; return { A, B, C }; };
  const ratio = (list, X, Y, Z) => { const q = list.map(s => (lap(X, s) + 0.5) / ((lap(Y, s) + (Z ? lap(Z, s) : lap(Y, s))) / 2 + 0.5)).sort((a, b) => a - b); return { n: q.length, med: q.length ? +q[q.length >> 1].toFixed(3) : null }; };
  window.__blur = { hit, grid, shot, lap, three, ratio };
};

test('far land is drawn softer than near land, near land as sharp as without the blur', { timeout: 600000 }, async () => {
  await page.evaluate(HELP);
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, cam = R.camera, { grid, three, ratio } = window.__blur;
    if (!R.LOOK) return { noLook: true };
    // midday, clear
    const d0 = Math.floor(R.time); R.setTime(d0 + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
    R.cam.dist = 8; R.cam.pitch = 0.1;
    for (let i = 0; i < 200; i++) { __pump(1, 16.7); if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
    // the way with the most far land in sight
    let best = null; for (let y = 0; y < 6.283; y += 0.785) { R.cam.yaw = y; for (let i = 0; i < 3; i++) __pump(1, 16.7); const S = grid(), far = S.filter(s => s.d > 400).length, near = S.filter(s => s.d < 40).length; if (!best || far + near * 0.2 > best.sc) best = { y, sc: far + near * 0.2 }; }
    R.cam.yaw = best.y; for (let i = 0; i < 60; i++) __pump(1, 16.7);
    const S = grid();
    const { A, B, C } = three();
    const N = S.filter(s => s.d < 40), F = S.filter(s => s.d > 400);
    return { yaw: best.y, near: ratio(N, B, A, C), far: ratio(F, B, A, C), ctlNear: ratio(N, C, A), ctlFar: ratio(F, C, A) };
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.noLook, 'the look settings are not open to tests');
  assert.ok(r.near.n >= 30 && r.far.n >= 30, 'too little near and far land in sight: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.ctlNear.med - 1) <= 0.05 && Math.abs(r.ctlFar.med - 1) <= 0.05, 'two pictures without the blur should read alike: ' + JSON.stringify([r.ctlNear, r.ctlFar]));
  assert.ok(r.near.med >= 0.92 && r.near.med <= 1.08, 'near land should be drawn as sharp as without the blur: ' + JSON.stringify(r.near));
  assert.ok(r.far.med <= 0.8, 'far land should be drawn softer: ' + JSON.stringify(r.far));
  assert.ok(r.far.med >= 0.45, 'far land should not be smeared away: ' + JSON.stringify(r.far));
  assert.deepEqual(errors, []);
});

// From the battle map (95 m over the field, looking down) the field is 100 to 250 m from the camera: what the camera
// looks at is drawn sharp, so the blur counts from there, not from the camera.
test('from the battle map the field looked down on is as sharp as without the blur', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, B = R.BM, { grid, three, ratio } = window.__blur;
    B.open = true; B.cx = P.x; B.cz = P.z; for (let i = 0; i < 60; i++) __pump(1, 16.7);
    const S = grid().filter(s => s.d > 100 && s.d < 250);
    const { A, B: Bl, C } = three();
    B.open = false; for (let i = 0; i < 5; i++) __pump(1, 16.7);
    return { field: ratio(S, Bl, A, C), ctl: ratio(S, C, A) };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.field.n >= 100, 'too little of the field in sight: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.ctl.med - 1) <= 0.05, 'two pictures without the blur should read alike: ' + JSON.stringify(r.ctl));
  assert.ok(r.field.med >= 0.92 && r.field.med <= 1.08, 'the field under the battle map should be as sharp as without the blur: ' + JSON.stringify(r.field));
  assert.deepEqual(errors, []);
});
