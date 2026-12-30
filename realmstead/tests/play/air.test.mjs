// The air (edits151, the owner on 27 December: "atmosphereic haze", "volumetric clouds and lighting"): a far thing fades into the very colour
// of the sky beside it, at every hour, over land and over water, and a near one stays as it is; the sun's light shows in the air
// where it falls between shadows, at every drawing size, with no grain in it, and lays no veil over open country; beams stand round the
// sun at the small sizes too.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/air.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

const HELP = `(() => {
  const T = THREE, R = realmstead, S = __E('scene'), cam = R.camera, rd = R.renderer, gl = rd.getContext(), P = R.player;
  const keep = new Set([__E('sky'), __E('stars'), __E('hemi'), __E('sun'), __E('sun').target]);
  // the world as the test asks for it: nothing in it but the sky, its light and what is put there
  window.__bare = d => { R.setTime(Math.floor(R.time) + d); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; R.INTRO.on = false; window.__noDraw = true; window.__pump(3, 16.7); window.__noDraw = false;
    if (window.__put) for (const o of __put) S.remove(o); window.__put = []; const none = new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat); none.needsUpdate = true; const X = R.TEXU; X.tC.value = X.tC2.value = none; };
  const hide = () => { for (const o of S.children) if (!keep.has(o) && !o.isLight && !__put.includes(o)) o.visible = false; };   // (land that arrives between two pictures too)
  window.__box = (sx, sy, sz, x, y, z, ry, c) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), __E('toonMat')({ color: c || 0x24221c })); m.position.set(x, y, z); m.rotation.y = ry || 0; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; S.add(m); __put.push(m); return m; };
  window.__look = (from, to) => { cam.position.set(...from); cam.up.set(0, 1, 0); cam.lookAt(...to); cam.updateMatrixWorld(); };
  // the picture as shown, gathered over n frames of a view that stays: 640 by 360, whatever the canvas is
  const c1 = document.createElement('canvas'); c1.width = 640; c1.height = 360; const g1 = c1.getContext('2d', { willReadFrequently: true });
  window.__shot = (n = 24) => { const h = R.RFA || { dl: 1, dusk: 0 }; for (let i = 0; i < n; i++) { hide(); rd.shadowMap.needsUpdate = i === 0; R.renderFrame(h.dl, h.dusk); } const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const c0 = document.createElement('canvas'); c0.width = W; c0.height = H; c0.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), W, H), 0, 0); g1.setTransform(1, 0, 0, -1, 0, 360); g1.drawImage(c0, 0, 0, 640, 360); return g1.getImageData(0, 0, 640, 360).data; };
  window.__lvl = l => { R.QUAL.block = 1e9; R.QUAL.lvl = l; R.applyQuality(); };
  // where a direction (degrees round and up from where the camera looks) falls on that picture, and the mean of the picture there
  window.__at = (d, az, el, r = 2) => { const f = 180 / Math.tan(cam.fov * Math.PI / 360), a = az * Math.PI / 180, e = el * Math.PI / 180, x = Math.round(320 + f * Math.tan(a)), y = Math.round(180 - f * Math.tan(e) / Math.cos(a)), t = [0, 0, 0]; let n = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const o = ((y + j) * 640 + x + i) * 4; for (let k = 0; k < 3; k++) t[k] += d[o + k]; n++; } return t.map(v => v / n); };
  window.__dif = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 3;
})()`;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
  await page.evaluate(h => { eval(h); }, HELP);
});
after(async () => { if (browser) await browser.close(); });

test('a far thing fades into the colour of the sky beside it, at every hour; a near one stays as it is', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = {}, D = [40, 300, 800, 1600, 3000];
    for (const [name, d] of [['morning', 0.04], ['noon', 0.27], ['evening', 0.47]]) { __bare(d); __lvl(2); const C = [realmstead.player.x, 22, realmstead.player.z];
      // five dark walls across the view, each as large to the eye as the next, the sky between them; north, away from the sun
      __look(C, [C[0], C[1], C[2] - 10]); D.forEach((q, i) => { const a = (i * 16 - 32) * Math.PI / 180; __box(q * 0.13, q * 0.12, 1, C[0] + Math.sin(a) * q, C[1] + q * 0.02, C[2] - Math.cos(a) * q, -a); });
      // how each stands out from the sky beside it, with the air and with none: what the air leaves of it, whatever stains the wall has just there (edits167)
      const out_ = s => D.map((q, i) => { const az = i * 16 - 32, sk = [az - 8, az + 8].filter(z => Math.abs(z) < 41).map(z => __at(s, z, 0.7)); return sk.reduce((t, k) => t + __dif(__at(s, az, 0.7), k), 0) / sk.length; });
      const s = __shot(), v = out_(s), hz = realmstead.TEXU.uHaze.value, w = hz.w; hz.w = 0; const s0 = __shot(), v0 = out_(s0), n0 = __at(s0, -32, 0.7); hz.w = w; out[name] = { by: v.map((q, i) => +(q / v0[i]).toFixed(3)), was: +v[0].toFixed(1), near: +__dif(__at(s, -32, 0.7), n0).toFixed(2) }; }
    return out; });
  console.log(J(r));
  for (const [k, v] of Object.entries(r)) {
    assert.ok(v.was > 40, k + ': a dark wall close by stands out from the sky: ' + J(v)); assert.ok(v.near < 0.03 * v.was + 1, k + ': the near wall is as clear as with no air at all: ' + J(v));
    for (let i = 1; i < 5; i++) assert.ok(v.by[i] < v.by[i - 1], k + ': fainter the farther: ' + J(v));
    assert.ok(v.by[1] > 0.57 && v.by[1] < 0.96, k + ': a little at 300 m: ' + J(v)); assert.ok(v.by[2] < 0.82, k + ': more at 800 m: ' + J(v)); assert.ok(v.by[3] < 0.55, k + ': half gone and more at 1600 m: ' + J(v));
    assert.ok(v.by[4] < 0.06, k + ': at the land’s end it is the sky’s own colour: ' + J(v)); }
});

test('the sea fades into the sky where they meet', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = {}; for (const [name, d] of [['morning', 0.04], ['noon', 0.27]]) { __bare(d); __lvl(2); const C = [realmstead.player.x, 45, realmstead.player.z]; __look(C, [C[0], C[1], C[2] - 10]); const s = __shot(8); out[name] = +([-24, -8, 8, 24].reduce((t, a) => t + __dif(__at(s, a, 0.8, 1), __at(s, a, -1.0, 0)), 0) / 4).toFixed(1); } return out; });
  console.log(J(r)); for (const [k, v] of Object.entries(r)) assert.ok(v < 9, k + ': no line between them: ' + J(r));
});

// a roof of planks with gaps between them, a dark wall behind: what the sun's light in the air adds to the picture of it
const BEAMS = `(l, open) => { const R = realmstead, L = R.LOOK, P = R.player, C = [P.x, 21.7, P.z]; __bare(0.13); __lvl(l); const sd = R.TEXU.uSunD.value, az = Math.atan2(sd.x, sd.z), at = (u, v) => [C[0] + Math.sin(az) * u + Math.cos(az) * v, C[2] + Math.cos(az) * u - Math.sin(az) * v];
  if (!open) for (let i = -9; i <= 9; i++) { const [x, z] = at(i * 3 + 4, 14); __box(44, 0.3, 2.2, x, 28, z, az + Math.PI, 0x24221c); }
  if (!open) { const [x, z] = at(0, 26); __box(0.5, 24, 80, x, 24, z, az, 0x100f0c); } { const [x, z] = at(0, 14); __box(80, 0.4, 44, x, 19.8, z, az + Math.PI / 2, 0x100f0c); }
  const [tx, tz] = at(0, 10); __look(C, [tx, C[1] + 1.2, tz]); const b = L.beam; const on = __shot(); L.beam = 0; const off = __shot(); if (b === undefined) delete L.beam; else L.beam = b;
  const W = 640, v = new Float32Array(W * 360); for (let i = 0; i < v.length; i++) v[i] = (on[i * 4] + on[i * 4 + 1] + on[i * 4 + 2] - off[i * 4] - off[i * 4 + 1] - off[i * 4 + 2]) / 3;
  let lo = 1e9, hi = -1e9, sum = 0, n = 0, rough = 0; const cell = []; for (let y = 60; y < 240; y += 6) for (let x = 120; x < 520; x += 6) { let t = 0; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) t += v[(y + j) * W + x + i]; t /= 36; cell.push(t); lo = Math.min(lo, t); hi = Math.max(hi, t); sum += t; n++; for (let j = 1; j < 5; j++) for (let i = 1; i < 5; i++) { const o = (y + j) * W + x + i; rough += Math.abs(v[o] - (v[o - 1] + v[o + 1] + v[o - W] + v[o + W]) / 4); } }
  cell.sort((a, b) => a - b); return { lvl: l, dark: +cell[Math.floor(cell.length * 0.1)].toFixed(1), light: +cell[Math.floor(cell.length * 0.9)].toFixed(1), mean: +(sum / n).toFixed(2), grain: +(rough / n / 16).toFixed(2) }; }`;

test('sunlight falling between shadows shows in the air, at every drawing size, with no grain in it', { timeout: 400000 }, async () => {
  const r = []; for (const l of [1, 3, 4, 5, 6]) r.push(await page.evaluate(`(${BEAMS})(${l},false)`));
  console.log(J(r));
  for (const v of r) { assert.ok(v.light - v.dark > 8, 'beams with dark between them: ' + J(v)); assert.ok(v.grain < 1, 'smooth, no grain: less than one step of 255 from dot to dot (two pictures’ own dither alone gives 0.5 to 0.7): ' + J(v)); }
});

test('open country has no veil over it', { timeout: 200000 }, async () => {
  const r = []; for (const l of [1, 5]) r.push(await page.evaluate(`(${BEAMS})(${l},true)`)); console.log(J(r));
  for (const v of r) assert.ok(v.mean < 1.5 && v.light < 2.5, 'the near things as they were: ' + J(v));
});

test('beams stand round the sun at the small drawing sizes too', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, L = R.LOOK, P = R.player, out = []; for (const l of [1, 5]) { __bare(0.45); __lvl(l); const C = [P.x, 24, P.z], s = R.TEXU.uSunD.value, k = 60; const to = [C[0] + s.x * k, C[1] + s.y * k, C[2] + s.z * k]; const m = __box(9, 60, 1, to[0] + 5 * s.z, to[1], to[2] - 5 * s.x, Math.atan2(s.x, s.z)); __look(C, to);
      const q = L.rays, on = __shot(); L.rays = 0; const off = __shot(); L.rays = q; let t = 0, n = 0, d = 0; for (let y = 90; y < 270; y++) for (let x = 200; x < 440; x++) { const o = (y * 640 + x) * 4; t += on[o] - off[o]; d += off[o]; n++; } out.push({ l, add: +(t / n).toFixed(2), was: +(d / n).toFixed(1) }); } return out; });
  console.log(J(r)); for (const v of r) assert.ok(v.add > 1, 'light added round the sun: ' + J(r));
});

test('the shade where a wall meets the floor is even along the wall, no blotches', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, rd = R.renderer, C = [P.x, 21.7, P.z]; __bare(0.27); __lvl(1); __box(60, 0.4, 60, C[0], 19.8, C[2] - 10, 0, 0xb0a890); __box(60, 9, 0.6, C[0], 24.4, C[2] - 9, 0, 0xb0a890); __look(C, [C[0], C[1] - 1.1, C[2] - 9]); __shot(2);
    // the half-size picture of the shade: along each line of dots just above and below the corner, how much a dot differs from those beside it
    const t = R.POST.ao, W = t.width, H = t.height, px = new Uint8Array(W * H * 4); rd.readRenderTargetPixels(t, 0, 0, W, H, px); let worst = 0, low = 255; for (let y = Math.round(H * 0.3); y < H * 0.75; y++) { let d = 0, n = 0, m = 0; for (let x = Math.round(W * 0.3); x < W * 0.7; x++) { const v = px[(y * W + x) * 4]; d += Math.abs(v - (px[(y * W + x - 2) * 4] + px[(y * W + x + 2) * 4]) / 2); m += v; n++; } worst = Math.max(worst, d / n); low = Math.min(low, m / n); } return { worst: +worst.toFixed(2), low: +low.toFixed(0) }; });
  console.log(J(r)); assert.ok(r.low < 200, 'there is shade in the corner: ' + J(r)); assert.ok(r.worst < 1.2, 'even along it: ' + J(r));
});

test('no errors', { timeout: 60000 }, async () => { assert.deepEqual(errors, []); });
