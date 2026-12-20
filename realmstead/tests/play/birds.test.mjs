// Birds drawn in two drawings, however many fly (the owner, 20 December: "It's literally unplayable because it's so choppy
// and so laggy ... It needs to play smooth as possible"). Each bird was three meshes (its body and two wings), so the two
// flocks that circle overhead most of the day, three to six birds each, were up to 36 draws a frame for a few pixels each.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/birds.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  // (the birds' own state is the game's, inside its block: a door to it for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && !(realmstead.INTRO && realmstead.INTRO.on)))) break; await sleep(500); }
  await page.evaluate(() => { window.__noDraw = true; __pump(120, 16.7); window.__noDraw = false; __pump(3, 16.7); });
});
after(async () => { if (browser) await browser.close(); });

// two flocks of six circling a little way before the camera, at noon in clear air
const FLOCKS = `(() => {
  const R = realmstead; R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 5; w.amt = 0;
  R.cam.yaw = 0.7; R.cam.pitch = 0.05; R.cam.dist = 6;
  window.__noDraw = true; __pump(3, 16.7);
  __E('flocks.length=0');
  const r0 = Math.random; Math.random = () => 0.99; try { __E('spawnFlock()'); __E('spawnFlock()'); } finally { Math.random = r0; }
  // (each flock's ring round a point on the camera's line of sight, 16 and 22 m off)
  const C = R.camera.position, f = new THREE.Vector3(); R.camera.getWorldDirection(f);
  __E('flocks').forEach((fl, i) => { const d = 16 + i * 6; fl.cx = C.x + f.x * d; fl.cz = C.z + f.z * d; fl.alt = C.y + f.y * d - fl.birds[0].h; fl.R = 3; fl.spd = 0.3; });
  __pump(2, 16.7); window.__noDraw = false;
  return __E('flocks').reduce((s, fl) => s + fl.birds.length, 0);
})()`;

test('every bird is drawn, in at most two draws however many fly', { timeout: 300000 }, async () => {
  const r = await page.evaluate(`(() => {
    const n = ${FLOCKS}, R = realmstead, rd = R.renderer, body = __E('birdBody'), wing = __E('wingGeo');
    let draws = 0, bodies = 0, wings = 0; const o = rd.renderBufferDirect;
    rd.renderBufferDirect = function (cam, scn, geo, mat, obj, grp) { if (geo === body || geo === wing) { draws++; const k = obj.isInstancedMesh ? obj.count : 1; if (geo === body) bodies += k; else wings += k; } return o.apply(this, arguments); };
    try { rd.render(R.scene, R.camera); } finally { rd.renderBufferDirect = o; }
    // (and they fly on: where the first bird's body is drawn moves from frame to frame)
    const at = () => { const fl = __E('flocks')[0], b = fl.birds[0]; return [b.g.position.x, b.g.position.y, b.g.position.z]; };
    const a = at(); window.__noDraw = true; __pump(10, 16.7); window.__noDraw = false; const b = at();
    return { n, draws, bodies, wings, moved: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) };
  })()`);
  assert.equal(r.n, 12, 'two flocks of six: ' + JSON.stringify(r));
  assert.equal(r.bodies, r.n, 'each bird\'s body drawn once: ' + JSON.stringify(r));
  assert.equal(r.wings, 2 * r.n, 'each bird\'s two wings drawn: ' + JSON.stringify(r));
  assert.ok(r.draws <= 2, 'the birds in at most two draws: ' + JSON.stringify(r));
  assert.ok(r.moved > 0.05, 'the birds fly on: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('the birds look as they did: each a body with two wings where it flies, the picture the same', { timeout: 300000 }, async () => {
  const r = await page.evaluate(`(() => {
    const n = ${FLOCKS}, R = realmstead, rd = R.renderer, S = R.scene, gl = rd.getContext();
    const shot = () => { rd.setRenderTarget(null); rd.render(S, R.camera); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
    // (the birds as the game drew them before: a group in each bird's frame, its body and a mesh for each wing, turned as the
    // bird's wings are)
    const birds = [].concat(...__E('flocks').map(fl => fl.birds)), refs = [];
    for (const b of birds) { const g = new THREE.Group(); g.position.copy(b.g.position); g.rotation.copy(b.g.rotation); g.add(new THREE.Mesh(__E('birdBody'), __E('birdMat')));
      for (const w of [b.wl, b.wr]) { const m = new THREE.Mesh(__E('wingGeo'), __E('wingMat')); m.rotation.copy(w.rotation); g.add(m); } refs.push(g); }
    // (the game's own birds, whichever way it draws them)
    const own = S.children.filter(o => o.isInstancedMesh && (o.geometry === __E('birdBody') || o.geometry === __E('wingGeo')));
    for (const b of birds) if (b.g.parent === S) own.push(b.g);
    const A = shot();
    for (const o of own) o.userData.__v = o.visible, o.visible = false;
    const E = shot();
    for (const g of refs) S.add(g);
    const B = shot();
    for (const g of refs) S.remove(g); for (const o of own) o.visible = o.userData.__v;
    let diff = 0, birdPx = 0; for (let i = 0; i < A.px.length; i += 4) { const d = Math.abs(A.px[i] - B.px[i]) + Math.abs(A.px[i + 1] - B.px[i + 1]) + Math.abs(A.px[i + 2] - B.px[i + 2]); if (d > 24) diff++;
      if (Math.abs(B.px[i] - E.px[i]) + Math.abs(B.px[i + 1] - E.px[i + 1]) + Math.abs(B.px[i + 2] - E.px[i + 2]) > 24) birdPx++; }
    return { n, diff, birdPx };
  })()`);
  assert.ok(r.birdPx > 200, 'the birds cover the picture enough to compare: ' + JSON.stringify(r));
  assert.ok(r.diff <= Math.max(4, r.birdPx * 0.01), 'drawn where and as they were: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
