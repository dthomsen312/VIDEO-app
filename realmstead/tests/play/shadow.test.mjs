// The shadow picture is the same work every frame (the owner, 20 December: "It's literally unplayable because it's so choppy and
// so laggy"). It was 4096 texels square, drawn afresh every second frame: those frames took about twice the graphics card's time
// of the frames between, so frames came long, short, long, short, a judder even where the frames a second look fine. edits60
// made it 2048 square and drawn every frame at the top level; the levels below kept theirs, drawn every second frame (every third
// at the lowest), and the frames there came long, short, long, short as before (at the capital on seed 4242, 3 ms more in a frame
// with the shadow than in one without, at every level). Now it is drawn every frame at every level: 2048 square at the top three,
// 1024 at the next three, 512 at the lowest.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/shadow.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = x => JSON.stringify(x);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 160, height: 90 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => { const res = await route.fetch(); let b = await res.text(); const i = b.lastIndexOf('requestAnimationFrame(frame);'); b = b.slice(0, i) + '\n;window.__E=s=>eval(s);\n' + b.slice(i);
    await route.fulfill({ status: 200, headers: { ...res.headers(), 'content-length': String(Buffer.byteLength(b)) }, body: b }); });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; __pump(120, 33); });
});
after(async () => { if (browser) await browser.close(); });

test('the shadow picture drawn every frame at every level: 2048 square at the top three, 1024 at the next three, 512 at the lowest', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => {
    window.__noDraw = false; const R = realmstead, Q = R.QUAL, SM = R.renderer.shadowMap, s0 = SM.render.bind(SM); let n = 0;
    // (a picture without a light, the water's own and the clouds', asks for shadows too and draws none: only one with the sun in it counts)
    SM.render = function (l, s, c) { if (l.length && SM.enabled && (SM.autoUpdate || SM.needsUpdate)) n++; return s0(l, s, c); };
    const at = lvl => { Q.lvl = lvl; R.applyQuality(); Q.block = 1e9; __pump(2, 16.7); n = 0; __pump(12, 16.7); return { lvl, drawn: n, size: R.sun.shadow.mapSize.x }; };
    const out = [at(0), at(1), at(2), at(3), at(4), at(5), at(6), at(0)]; SM.render = s0; return out; });
  console.log(JSON.stringify(r));
  assert.deepEqual(r.map(x => [x.lvl, x.drawn, x.size]), [[0, 12, 2048], [1, 12, 2048], [2, 12, 2048], [3, 12, 1024], [4, 12, 1024], [5, 12, 1024], [6, 12, 512], [0, 12, 2048]]);
  assert.deepEqual(errors, []);
});

// In a room with plain walls the shade of the corner was a dark smudge a hand wide, a quarter of the light left in it, and beside it the wall
// showed upright stripes, eight points apart: the shade is worked out in a pattern four dots square and evened out over as many, but on
// a wall seen at a slant the dots further along it counted for less (their depth differs), so the pattern stayed.
test('the shade where two walls meet is as light as a real corner, and even along a wall seen at a slant', { timeout: 300000 }, async () => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const r = await page.evaluate(() => { const E = __E, R = realmstead, Q = R.QUAL; window.__noDraw = false; Q.lvl = 0; R.applyQuality(); Q.block = 1e9; __pump(3, 16.7); window.__noDraw = true;
    const POST = R.POST, rn = R.renderer, cam = E('camera').clone(), s = new THREE.Scene(), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), out = {};
    // two walls 8 m long and a floor and a ceiling 3 m apart; seen from 1.6 m up, looking down the one wall at a slant toward the other
    const box = (sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxBufferGeometry(sx, sy, sz), mat); m.position.set(x, y, z); s.add(m); }; box(0.1, 3, 16, 0.05, 1.5, -2); box(16, 3, 0.1, -4, 1.5, -0.05); box(16, 0.1, 16, -4, -0.05, 4); box(16, 0.1, 16, -4, 3.05, 4);
    cam.position.set(-1.5, 1.6, 4.6); cam.near = E('camera').near; cam.far = E('camera').far; cam.updateProjectionMatrix(); cam.rotation.set(0, -0.35, 0, 'YXZ'); cam.updateMatrixWorld(true);
    const w1 = s.children[0]; w1.position.set(0.05, 1.5, 4); w1.updateMatrixWorld(true);
    rn.setRenderTarget(POST.rt); rn.clear(); rn.render(s, cam); const A = E('fxAO'), B = E('fxAOB'); E('PU').value.set(cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5], cam.near, cam.far);
    A.uniforms.tD.value = POST.rt.depthTexture; A.uniforms.res.value.set(POST.ao.width, POST.ao.height); if (A.uniforms.full) A.uniforms.full.value.set(POST.rt.width, POST.rt.height); E('fxPass')(A, POST.ao0); B.uniforms.t.value = POST.ao0.texture; B.uniforms.tD.value = POST.rt.depthTexture; B.uniforms.res.value.set(POST.ao.width, POST.ao.height); E('fxPass')(B, POST.ao);
    const W = POST.ao.width, H = POST.ao.height, px = new Uint8Array(W * H * 4); rn.readRenderTargetPixels(POST.ao, 0, 0, W, H, px); rn.setRenderTarget(null); const at = (x, y) => px[(y * W + x) * 4] / 255;
    // where a point of the world is in the shade's picture
    const V = new THREE.Vector3(), pt = (x, y, z) => { V.set(x, y, z).project(cam); return [Math.round((V.x * 0.5 + 0.5) * W - 0.5), Math.round((V.y * 0.5 + 0.5) * H - 0.5)]; };
    const c = pt(0, 1.6, 0), a = pt(0, 1.6, 3.2), y = c[1]; out.corner = Math.min(...[-2, -1, 0, 1, 2].map(i => at(c[0] + i, y))); const open = pt(-2.2, 1.6, 0); out.open = at(open[0], y);
    // along the slanted wall, from 0.3 m to 3.2 m off the corner: how far each dot stands off the middle of its two neighbours
    const near = pt(0, 1.6, 0.3), row = []; let ripple = 0; for (let x = near[0]; x <= Math.min(a[0], W - 3); x++) { row.push(+at(x, y).toFixed(3)); ripple = Math.max(ripple, Math.abs(at(x, y) - (at(x - 1, y) + at(x + 1, y)) / 2)); }
    out.ripple = +ripple.toFixed(4); out.row = row.slice(0, 60); out.n = row.length; return out; });
  await page.setViewportSize({ width: 160, height: 90 });
  assert.ok(r.n > 12, 'the slanted wall is in the picture: ' + J(r)); assert.ok(r.open > 0.9, 'a wall away from the corner is in full light: ' + J(r));
  assert.ok(r.corner > 0.4 && r.corner < 0.8, 'the corner is shaded, and no smudge: ' + J(r)); assert.ok(r.ripple < 0.02, 'no stripes along the slanted wall: ' + J(r));
  assert.deepEqual(errors, []);
});
