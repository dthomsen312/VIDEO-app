// The clouds are heaps of real depth (edits146): light and shade on them that goes round with the sun, shapes that change
// slowly as they go by, no frame that pays for it, and the light following when the hour jumps.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/sky.test.mjs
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
  const T = THREE, R = realmstead, E = __E, has = E('typeof CLD!=="undefined"');
  // the sky alone, in light as it is (not yet the screen's): w by h values of brightness, and of red, green and blue
  const BL = new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat); BL.needsUpdate = true;
  window.__sky = (yaw, pitch, w, h, bare) => {
    const sky = E('sky'), U = sky.material.uniforms, keep = {}; if (bare) for (const k of ['tC', 'tC2']) if (U[k]) { keep[k] = U[k].value; U[k].value = BL; }
    const S = new T.Scene(), par = sky.parent, v = sky.visible, cam = new T.PerspectiveCamera(60, w / h, 0.1, 2000), rt = new T.WebGLRenderTarget(w, h, { type: T.FloatType }), r = R.renderer, px = new Float32Array(w * h * 4);
    S.add(sky); sky.visible = true; cam.position.copy(sky.position); cam.rotation.set(pitch, yaw, 0, 'YXZ'); cam.updateMatrixWorld();
    r.setRenderTarget(rt); r.clear(true, true, true); r.render(S, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); rt.dispose(); par.add(sky); sky.visible = v; for (const k in keep) U[k].value = keep[k];
    for (let i = 0; i < px.length; i++) px[i] *= px[i]; return px; };
  window.__lum = (px, o) => px[o] * 0.3 + px[o + 1] * 0.6 + px[o + 2] * 0.1;
  window.__hour = h => { R.setTime(Math.floor(R.time) + 1 + R.time % 1 + (h - E('hourNow')()) / 24); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; __pump(2); };
  // the clouds' map drawn as play draws it, a strip a frame, until it has been round n times
  window.__clouds = n => { if (!has) return 0; const C = E('CLD'), t = E('cloudTick'), n0 = C.n; let k = 0; while (C.n < n0 + n && k < 6000) { t(1 / 60); k++; } while (C.k < 1 && k < 6000) { t(1 / 60); k++; } return k; };
  // the pixels that are cloud, seen from one place at one hour: brightness of each (0: clear sky)
  window.__cloudy = (yaw, pitch, w, h) => { const a = __sky(yaw, pitch, w, h), b = __sky(yaw, pitch, w, h, true), out = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const o = i * 4, d = Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]); if (d > 0.15) out[i] = Math.max(1e-4, __lum(a, o)); } return out; };
  window.__pct = (L, p) => { const s = L.slice().sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; };
})()`;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error' || /THREE\.WebGL|shader/i.test(m.text())) errors.push(m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
  await page.evaluate(h => { eval(h); realmstead.INTRO.on = false; __pump(5); }, HELP);
});
after(async () => { if (browser) await browser.close(); });

test('clouds stand over the land by day, with sky between them, bright where the sun meets them and dark underneath', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { __hour(10); __clouds(1); const out = [];
    for (let i = 0; i < 6; i++) { const L = __cloudy(i * 1.047, 0.22, 240, 135), c = []; let up = 0; for (let y = 34; y < 135; y++) for (let x = 0; x < 240; x++) { up++; const v = L[y * 240 + x]; if (v) c.push(v); } out.push({ cover: +(c.length / up).toFixed(2), dark: +__pct(c, 0.1).toFixed(3), light: +__pct(c, 0.9).toFixed(3), lit: +(__pct(c, 0.9) / __pct(c, 0.1)).toFixed(2) }); }
    return out; });
  console.log('clouds by day', J(r));
  const cover = r.reduce((a, q) => a + q.cover, 0) / r.length; assert.ok(cover > 0.15 && cover < 0.7, 'clouds, and sky between them, all round: ' + cover.toFixed(2));
  assert.ok(r.filter(q => q.cover > 0.1).every(q => q.lit > 2), 'the lit side at least twice the shaded one, whichever way you look: ' + J(r));
  assert.deepEqual(errors, []);
});

test('their light comes from the sun: morning lights one side of them, evening the other', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const at = h => { __hour(h); const U = __E('skyU'); __clouds(2); const t0 = U.uTime.value; U.uTime.value = 100; const L = []; for (let i = 0; i < 6; i++) L.push(__cloudy(i * 1.047, 0.22, 160, 90)); U.uTime.value = t0; return L; };
    const A = at(8), B = at(16), C = at(16); const cor = (P, Q) => { let n = 0, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0; for (let v = 0; v < 6; v++) { const a = P[v], b = Q[v]; for (let i = 160 * 24; i < a.length; i++) if (a[i] && b[i]) { const x = Math.log(a[i]), y = Math.log(b[i]); n++; sa += x; sb += y; aa += x * x; bb += y * y; ab += x * y; } } const d = Math.sqrt((aa - sa * sa / n) * (bb - sb * sb / n)); return { n, r: +((ab - sa * sb / n) / d).toFixed(3) }; };
    return { day: cor(A, B), same: cor(B, C) }; });
  console.log('morning against evening', J(r));
  assert.ok(r.day.n > 4000, 'enough cloud in both to compare: ' + J(r));
  assert.ok(r.same.r > 0.9, 'the same hour twice gives the same light: ' + J(r));
  assert.ok(r.day.r < 0.6, 'morning and evening do not light the same places: ' + J(r));
});

test('they change slowly as they go by, never by a jump', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { __hour(10); __clouds(2); const U = __E('skyU'), snap = () => { const t0 = U.uTime.value; U.uTime.value = 100; const p = __sky(0.6, 0.22, 200, 112); U.uTime.value = t0; return p; }, dif = (a, b) => { let s = 0, n = 0; for (let i = 200 * 28; i < 200 * 112; i++) { s += Math.abs(Math.sqrt(__lum(a, i * 4)) - Math.sqrt(__lum(b, i * 4))); n++; } return s / n; };
    const a = snap(); let worst = 0, prev = a; const has = __E('typeof CLD!=="undefined"');
    for (let i = 0; i < 40; i++) { if (has) for (let k = 0; k < 15; k++) __E('cloudTick')(1 / 60); const b = snap(); worst = Math.max(worst, dif(prev, b)); prev = b; }
    // eight minutes on (the clouds' own clock)
    if (has) { __E('CLD').t += 480; __clouds(2); } const far = dif(a, snap()); return { quarterSecond: +worst.toFixed(4), eightMinutes: +far.toFixed(4) }; });
  console.log('change', J(r));
  assert.ok(r.quarterSecond < 0.004, 'nothing jumps from one moment to the next: ' + J(r));
  assert.ok(r.eightMinutes > 0.02, 'and in some minutes they have become other clouds: ' + J(r));
});

test('no star is seen through a cloud', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { __hour(0.5); __clouds(2); const has = __E('typeof CLD!=="undefined"'); if (!has) return { none: true };
    const T = THREE, R = realmstead, C = __E('CLD'), sky = __E('sky'), st = __E('stars'), U = __E('skyU'), W = 640, H = 360, V = new T.Vector3(), out = { clear: 0, clearN: 0, behind: 0, behindN: 0 }, rd = R.renderer; const o0 = __E('starMat').opacity; __E('starMat').opacity = 0.9;
    // the cover of each place of the map now shown (it has turned over: the newer of the two)
    const m = C.q, mw = m.width, mh = m.height, px = new Uint8Array(mw * mh * 4); rd.readRenderTargetPixels(m, 0, 0, mw, mh, px);
    const cover = d => { let u = Math.atan2(d.z, d.x) / (2 * Math.PI) + U.uTime.value * 0.00035; u -= Math.floor(u); const x = Math.floor(u * mw) % mw, y = Math.min(mh - 1, Math.floor(Math.pow(Math.max(d.y, 0), 0.7) * mh)); let lo = 1, hi = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const a = px[(Math.min(mh - 1, Math.max(0, y + j)) * mw + (x + i + mw) % mw) * 4 + 3] / 255; lo = Math.min(lo, a); hi = Math.max(hi, a); } return { lo, hi }; };
    const S = new T.Scene(), p1 = sky.parent, p2 = st.parent, rt = new T.WebGLRenderTarget(W, H, { type: T.FloatType }), P = st.geometry.attributes.position, shot = () => { const q = new Float32Array(W * H * 4); rd.setRenderTarget(rt); rd.clear(true, true, true); rd.render(S, cam); rd.readRenderTargetPixels(rt, 0, 0, W, H, q); rd.setRenderTarget(null); return q; }; let cam;
    S.add(sky); S.add(st); st.position.copy(sky.position); st.updateMatrixWorld(); sky.visible = true;
    for (let v = 0; v < 6; v++) { cam = new T.PerspectiveCamera(60, W / H, 0.1, 2000); cam.position.copy(sky.position); cam.rotation.set(0.5, v * 1.047, 0, 'YXZ'); cam.updateMatrixWorld(); st.visible = true; const a = shot(); st.visible = false; const b = shot();
      for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i); const d = V.clone().normalize(); if (d.y < 0.12) continue; V.add(sky.position).project(cam); if (Math.abs(V.x) > 0.97 || Math.abs(V.y) > 0.97 || V.z > 1) continue; const c = cover(d), X = Math.floor((V.x * 0.5 + 0.5) * W), Y = Math.floor((V.y * 0.5 + 0.5) * H); let k = 0; for (let y = Y - 1; y <= Y + 1; y++) for (let x = X - 1; x <= X + 1; x++) k = Math.max(k, a[(y * W + x) * 4 + 1] - b[(y * W + x) * 4 + 1]);
        if (c.hi < 0.02) { out.clear += k; out.clearN++; } else if (c.lo > 0.97) { out.behind += k; out.behindN++; } } }
    p1.add(sky); p2.add(st); st.visible = true; rt.dispose(); __E('starMat').opacity = o0; out.clear = +(out.clear / Math.max(1, out.clearN)).toFixed(3); out.behind = +(out.behind / Math.max(1, out.behindN)).toFixed(3); return out; });
  console.log('stars', J(r));
  assert.ok(!r.none && r.clearN > 20 && r.behindN > 20, 'stars in clear sky and behind clouds to look at: ' + J(r));
  assert.ok(r.clear > 0.2, 'stars shine in a clear sky: ' + J(r)); assert.ok(r.behind < r.clear * 0.1, 'and none through a cloud: ' + J(r));
});

test('a storm\'s sky is heavy cloud with depth to it, not one flat grey', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { __hour(13); const w = realmstead.weather; w.kind = 'rain'; w.until = realmstead.time + 9; w.amt = 1; __pump(2); w.amt = 1; __pump(1); __clouds(2); const out = []; for (let i = 0; i < 6; i++) { const p = __sky(i * 1.047, 0.35, 160, 90), L = []; for (let y = 16; y < 88; y += 2) for (let x = 0; x < 160; x += 2) { let t = 0; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) t += __lum(p, ((y + b) * 160 + x + a) * 4); L.push(t / 4); } out.push(+(__pct(L, 0.9) / __pct(L, 0.1)).toFixed(2)); } w.kind = 'clear'; w.amt = 0; __pump(2); return out; });
  console.log('storm', J(r));
  assert.ok(r.every(q => q > 1.3), 'its light parts well brighter than its dark, all round: ' + J(r));
});

test('no frame pays for them: a narrow strip a frame, the whole sky afresh in half a minute, and soon after the hour jumps', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { if (!__E('typeof CLD!=="undefined"')) return { none: true }; const C = __E('CLD'), tick = __E('cloudTick'), R = realmstead; __hour(10); __clouds(2);
    let wide = 0; const ms = []; let k = 0; { const n = C.n; while (C.n === n) tick(1 / 60); } const n0 = C.n; while (C.n < n0 + 1 && k < 4000) { const t = performance.now(); tick(1 / 60); ms.push(performance.now() - t); wide = Math.max(wide, C.did); k++; }
    // what a strip takes of the time a frame takes to draw, both waited for
    const gl = R.renderer.getContext(), one = new Uint8Array(4), wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); window.__noDraw = false; __pump(3); R.renderer.setRenderTarget(null); wait(); const f = __E('renderFrame'), A = __E('RFA'); let t = performance.now(); for (let i = 0; i < 6; i++) f(A.dl, A.dusk); R.renderer.setRenderTarget(null); wait(); const pic = (performance.now() - t) / 6; t = performance.now(); for (let i = 0; i < 60; i++) tick(1 / 60); R.renderer.setRenderTarget(null); wait(); const strip = (performance.now() - t) / 60; window.__noDraw = true;
    // eight hours on, as after a night's sleep
    __hour(17); const L = new THREE.Vector3(), want = () => __E('CLD').want; let n = 0; while (n < 1200) { tick(1 / 60); n++; if (C.shown.dot(want()) > 0.985 && C.k >= 1) break; }
    return { wide, frames: k, ms: +__pct(ms, 0.5).toFixed(3), after: n, pic: +pic.toFixed(1), strip: +strip.toFixed(1) }; });
  console.log('cost', J(r));
  assert.ok(!r.none, 'the clouds are drawn as play goes on');
  assert.ok(r.wide <= 4096, 'at most 4096 points of the map in a frame: ' + J(r)); assert.ok(r.ms < 0.5, 'and the game\'s own part of it next to nothing: ' + J(r));
  assert.ok(r.strip < r.pic * 0.05, 'a strip takes less than a twentieth of what the frame itself takes (a small picture of 640 by 360 here): ' + J(r));
  assert.ok(r.frames <= 1800, 'the whole of it within half a minute at 60 frames a second: ' + J(r));
  assert.ok(r.after <= 420, 'the light follows a jump of the hour within seven seconds: ' + J(r));
  assert.deepEqual(errors, []);
});
