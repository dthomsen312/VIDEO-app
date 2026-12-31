// The woods' shadows, a little of them in every frame (edits213, parts/woods.js; the owner, 20 December: "It needs to play smooth as possible").
// On the owner's laptop, in the woods a new life begins in, one frame of every four drew the shadows of all the trees at once: 690 thousand
// triangles in it, 60 in the three others, and a frame late again and again. Now each frame draws a quarter of them, each tree's shadow by a
// plainer shape than you see it in, and all the trees about you have theirs, whichever way you look.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/woods.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = x => JSON.stringify(x), SEED = 2024;   // (this world's first steps are in thick woods)
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(async () => {
    const R = realmstead, E = __E, P = R.player, W = window.__W = {}, wait = ms => new Promise(r => setTimeout(r, ms)), Q = R.QUAL; R.INTRO.on = false; W.at = [P.x, P.z, R.cam.yaw];
    W.pin = (l = 5) => { if (Q.lvl !== l) { Q.lvl = l; R.applyQuality(); } Q.easy = Q.slow = Q.chk = 0; Q.block = Q.wait = 1e9; };
    // noon, a clear sky, no wind (so that what is compared stands still)
    W.hold = () => { const [x, z, yaw] = W.at, y = R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02; Object.assign(P, { x, z, y, vy: 0, peakY: y, lpx: undefined, hp: 100, food: 90, warm: 100, face: yaw }); R.cam.yaw = yaw; R.cam.pitch = 0.08; R.cam.dist = 5; R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; };
    { const w = E('windU'); Object.defineProperty(w.strength, 'value', { get: () => 0, set() {}, configurable: true }); }
    W.run = (n, f) => { window.__noDraw = false; for (let i = 0; i < n; i++) { W.hold(); __pump(1, 16.7); if (f && f(i) === true) break; } window.__noDraw = true; };
    W.pin(); for (let i = 0; i < 60; i++) { W.hold(); __pump(12, 16.7); await wait(4); } for (let i = 0; i < 12; i++) { W.run(1); await wait(160); }
    // the triangles each of the next n frames draws for the shadows, thousands
    W.tri = (n, step) => { const rd = R.renderer, o = rd.renderBufferDirect, F = []; let s = 0; rd.renderBufferDirect = function (cam, sc, g, mat, ob, gr) { if (mat.isMeshDepthMaterial) { const I = g.index; s += Math.min(gr ? gr.count : Infinity, g.drawRange.count, I ? I.count : g.attributes.position.count) / 3 * (ob.isInstancedMesh ? ob.count : 1); } return o.apply(this, arguments); };
      try { for (let i = 0; i < n; i++) { if (step) step(i); W.run(1); F.push(Math.round(s / 1000)); s = 0; } } finally { rd.renderBufferDirect = o; } return F; };
    // nine frames of ten draw no more than this (a realm's wall just built again is drawn with what moves until the next picture has it)
    W.nine = F => F.slice().sort((a, b) => a - b)[Math.floor(F.length * 0.9)];
    // of the trees that stand within r of you (and before you, if so asked): how many there are, and which throw no shadow. A trunk that is in the
    // light's picture lies in its own shade: the light meets something before it comes to the middle of the trunk
    W.bare = (r, before) => { const rd = R.renderer, sh = R.sun.shadow, S = E('SHC'), q = S.ready, w = sh.mapSize.x, px = new Uint8Array(w * w * 4); rd.readRenderTargetPixels(q.map, 0, 0, w, w, px);
      const T = new THREE.OrthographicCamera(-q.sb, q.sb, q.sb, -q.sb, sh.camera.near, q.far); T.position.copy(q.p); T.lookAt(q.t); T.updateMatrixWorld(); T.updateProjectionMatrix(); const V = new THREE.Vector3(), f = R.camera.getWorldDirection(new THREE.Vector3()), cp = R.camera.position, out = []; let n = 0;
      for (const c of R.chunks.values()) { if (!c.group || !c.objCnt) continue; for (const k in c.objCnt) { if (!/^trunk[A-Z]?$/.test(k)) continue; const M = c.objM[k]; for (let i = 0; i < c.objCnt[k]; i++) { const o = i * 16; if (M[o + 5] === 0) continue; const x = M[o + 12], z = M[o + 14]; if (Math.hypot(x - P.x, z - P.z) > r) continue; if (before && (x - cp.x) * f.x + (z - cp.z) * f.z < 2) continue; n++;
        // (up its stem, a third of the way: trunks lean and taper)
        let lit = true; for (const h of [0.5, 0.9, 1.3]) { V.set(x + M[o + 4] * h, M[o + 13] + M[o + 5] * h, z + M[o + 6] * h).project(T); const u = Math.floor((V.x * 0.5 + 0.5) * w), v = Math.floor((V.y * 0.5 + 0.5) * w); if (u < 0 || v < 0 || u >= w || v >= w) { lit = false; break; } const j = (v * w + u) * 4, d = (px[j] / 256 + px[j + 1] / 65536 + px[j + 2] / 16777216) * 256 / 255; if (d < V.z * 0.5 + 0.5) { lit = false; break; } } if (lit) out.push([+x.toFixed(1), +z.toFixed(1)]); } } }
      return { n, bare: out.length, L: out.slice(0, 4) }; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('in thick woods every frame draws about as much for the shadows as the next, and little of it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const W = __W; W.run(12); const F = W.tri(40), k = F.reduce((a, b) => a + b, 0) / F.length; return { mean: Math.round(k), nine: W.nine(F), most: Math.max(...F), F: F.slice(0, 12), trees: W.bare(45).n }; });
  console.log(J(r)); assert.ok(r.trees > 150, 'thick woods: ' + r.trees); assert.ok(r.nine < 120, 'nine frames of ten, thousands: ' + r.nine); assert.ok(r.most < 230, 'the most in a frame, thousands: ' + r.most); assert.ok(r.nine < 1.5 * r.mean, 'one frame like the next: ' + J([r.nine, r.mean]));
});

test('every tree near you throws its shadow, before you and behind, and however quickly you turn round', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const W = __W, a = W.at.slice(), out = { stand: W.bare(30) }; W.run(8); W.at = [a[0], a[1], a[2] + Math.PI]; W.run(1); out.turned = W.bare(30, true); W.run(3); out.after = W.bare(30, true); W.at = a; W.run(12); return out; });
  console.log(J(r)); assert.ok(r.stand.n > 60 && r.turned.n > 20, 'trees enough: ' + J([r.stand.n, r.turned.n])); assert.ok(r.stand.bare <= r.stand.n * 0.02, 'none without: ' + J(r.stand)); assert.ok(r.turned.bare <= r.turned.n * 0.03, 'the frame after you turned round: ' + J(r.turned)); assert.ok(r.after.bare <= r.after.n * 0.03, J(r.after));
});

test('nor does one lose it while you walk through them', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const W = __W, R = realmstead, a = W.at.slice(), out = { n: 0, bare: 0, F: null }; let x = a[0], z = a[1]; const L = [];
    out.F = W.tri(150, i => { const b = a[2] + 0.5 * Math.sin(i / 20); x += Math.sin(b) * 0.19; z += Math.cos(b) * 0.19; W.at = [x, z, b]; if (i % 6 === 5) { const q = W.bare(25); out.n += q.n; out.bare += q.bare; if (q.bare) L.push([i, ...q.L]); } }); out.L = L.slice(0, 5); out.most = Math.max(...out.F); out.nine = W.nine(out.F); out.mean = Math.round(out.F.reduce((p, q) => p + q, 0) / out.F.length); out.F = undefined; out.gone = +Math.hypot(x - a[0], z - a[1]).toFixed(0); W.at = a; W.run(12); return out; });
  console.log(J(r)); assert.ok(r.gone > 20 && r.n > 800, J([r.gone, r.n])); assert.ok(r.bare <= r.n * 0.02, 'trees without a shadow: ' + J([r.bare, r.n, r.L])); assert.ok(r.nine < 130 && r.most < 250, 'nine frames of ten and the most in one as you walk, thousands: ' + J([r.nine, r.most]));
});

test('the light in the woods is as it was with the trees’ own shapes', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const W = __W, R = realmstead, E = __E; let S; try { S = E('WSH'); } catch (e) { return { none: true }; } const cv = R.renderer.domElement, w = cv.width, h = cv.height, g = document.createElement('canvas'); g.width = w; g.height = h; const c = g.getContext('2d', { willReadFrequently: true });
    const take = () => { W.run(40); window.__noDraw = false; R.renderFrame(1, 0); window.__noDraw = true; c.drawImage(cv, 0, 0); return c.getImageData(0, Math.round(h * 0.35), w, Math.round(h * 0.6)).data; };
    const out = []; for (const lvl of [3, 5]) { W.pin(lvl); S.on = true; const a = take(); S.on = false; const b = take(); S.on = true; const e = take(); let d = 0, d0 = 0, la = 0, lb = 0; const n = a.length / 4; for (let i = 0; i < a.length; i += 4) { const p = (a[i] + a[i + 1] + a[i + 2]) / 3, q = (b[i] + b[i + 1] + b[i + 2]) / 3, s = (e[i] + e[i + 1] + e[i + 2]) / 3; d += Math.abs(p - q); d0 += Math.abs(p - s); la += p; lb += q; } out.push({ lvl, now: +(la / n).toFixed(1), own: +(lb / n).toFixed(1), apart: +(d / n).toFixed(2), twice: +(d0 / n).toFixed(2) }); } W.pin(5); W.run(12); return { out }; });
  console.log(J(r)); assert.ok(!r.none, 'an older build'); for (const q of r.out) { assert.ok(Math.abs(q.now - q.own) < 5, 'as bright: ' + J(q)); assert.ok(q.apart < 9, 'and alike: ' + J(q)); }
});

test('what it costs: a list of them made every fourth frame, a fraction of a millisecond', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const W = __W, E = __E; let f; try { f = E('wshLay'); } catch (e) { return { none: true }; } W.run(4); const T = []; for (let i = 0; i < 60; i++) { const t = performance.now(); for (let k = 0; k < 5; k++) f(E('SHC.ready')); T.push((performance.now() - t) / 5); } T.sort((a, b) => a - b); W.run(8); return { ms: +T[30].toFixed(3), most: +T[56].toFixed(3) }; });
  console.log(J(r)); assert.ok(!r.none, 'an older build'); assert.ok(r.ms < 0.8, J(r)); assert.deepEqual(errors, []);
});
