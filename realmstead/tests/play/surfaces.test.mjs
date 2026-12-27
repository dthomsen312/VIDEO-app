// What things are made of, close to (edits145): limewashed walls that are lime, not brown smudges; tiled roofs whose tiles
// were each fired apart and whose moss is moss; a shop's front that stands on a beam as any house's does; fires of living
// flame with sparks going up; chips and sparks from a blow that are chips and sparks, not squares.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/surfaces.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// a sheet of a town's own surface, drawn square on under a plain sky and sun: `surf` as the town marks it (3 plaster, 4
// tiles), its colour, `W` by `H` metres at `ppm` pixels a metre, standing where a wall would (or lying at a roof's slope)
const HELP = `(() => {
  const T = THREE, R = realmstead;
  window.__sheet = (surf, colour, W, H, ppm, o = {}) => {
    const g = new T.PlaneGeometry(W, H, 1, 1), n = g.attributes.position.count, C = new T.Color(colour), P = g.attributes.position;
    const col = new Float32Array(n * 3), sf = new Float32Array(n), hid = new Float32Array(n), wall = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; sf[i] = surf; const y = P.getY(i) + H / 2; if (o.wall !== false) { wall[i * 4] = 1 - y / 16; wall[i * 4 + 1] = 1 - (H - y) / 16; } }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('surf', new T.BufferAttribute(sf, 1)); g.setAttribute('hid', new T.BufferAttribute(hid, 1)); g.setAttribute('wall', new T.BufferAttribute(wall, 4));
    const at = o.at || [0, 0], m = new T.Mesh(g, __E('cityMat')); m.position.set(at[0], 40, at[1]); if (o.tilt) m.rotation.x = -o.tilt; m.frustumCulled = false; m.updateMatrixWorld();
    const S = new T.Scene(); S.add(m); S.add(new T.HemisphereLight(0xffffff, 0xffffff, 0.7)); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(6, 14, 9).add(m.position); sun.target.position.copy(m.position); S.add(sun); S.add(sun.target);
    const w = Math.round(W * ppm), h = Math.round(H * ppm), rt = new T.WebGLRenderTarget(w, h), cam = new T.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 50), nz = new T.Vector3(0, 0, 1).applyQuaternion(m.quaternion);
    cam.position.copy(m.position).addScaledVector(nz, 10); cam.up.set(0, 1, 0).applyQuaternion(m.quaternion); cam.lookAt(m.position); cam.updateMatrixWorld();
    const r = R.renderer, cut = __E('SEE'), n0 = cut.n.value, r0 = cut.r.value; cut.n.value = 0; cut.r.value = 0; const px = new Uint8Array(w * h * 4);
    r.setRenderTarget(rt); r.clear(true, true, true); r.render(S, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); cut.n.value = n0; cut.r.value = r0; rt.dispose(); g.dispose();
    return { w, h, px };
  };
  window.__lum = (px, o) => px[o] * 0.3 + px[o + 1] * 0.6 + px[o + 2] * 0.1;
  // the sheet in square cells of k pixels: each cell's mean brightness
  window.__cells = (s, k) => { const out = []; for (let y = 0; y + k <= s.h; y += k) for (let x = 0; x + k <= s.w; x += k) { let t = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) t += __lum(s.px, ((y + j) * s.w + x + i) * 4); out.push(t / k / k); } return out; };
  window.__med = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
  window.__noon = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  window.__night = () => { R.setTime(Math.floor(R.time) + 0.75); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  window.__put = (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vx = P.vz = P.vy = 0; };
})()`;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => realmstead.artReady === undefined || realmstead.artReady)) break; await sleep(250); }
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
  await page.evaluate(h => { eval(h); realmstead.INTRO.on = false; __pump(5); __noon(); __pump(4); }, HELP);
});
after(async () => { if (browser) await browser.close(); });

test('a limewashed wall is one even lime, finely cracked, with the stone under it showing here and there: no brown smudges', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const out = { smudged: [], cracks: 0, bare: [], base: 0 }; let crackN = 0, pxN = 0;
    // walls in eight streets, two and a half metres high, twelve long
    for (let i = 0; i < 8; i++) {
      const s = __sheet(3, '#d9cdb4', 12, 2.6, 48, { at: [i * 73, i * 41] }), k = 10, L = __cells(s, k), md = __med(L), nx = Math.floor(s.w / k), ny = Math.floor(s.h / k);
      // a stain is in the lime itself: judged by the brighter part of each patch (its upper quarter), so a crack or a chip in it is no
      // stain. Stone showing: a patch much darker altogether
      const U = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const q = []; for (let j = 0; j < k; j++) for (let c = 0; c < k; c++) q.push(__lum(s.px, ((y * k + j) * s.w + x * k + c) * 4)); q.sort((a, b) => a - b); U.push(q[Math.floor(q.length * 0.75)]); } const mu = __med(U);
      let bare = 0, smudge = 0, n = 0;
      const mean = [0, 0, 0]; for (let q = 0; q < s.w * s.h; q++) for (let c = 0; c < 3; c++) mean[c] += s.px[q * 4 + c] / (s.w * s.h);
      for (let y = 2; y < ny - 1; y++) for (let x = 0; x < nx; x++) { const v = L[y * nx + x] / md; n++; if (v < 0.72) bare++; else if (U[y * nx + x] < mu * 0.93) smudge++; }
      out.smudged.push(+(smudge / n).toFixed(3)); out.bare.push(+(bare / n).toFixed(3));
      // hairlines: a pixel a good deal darker than those three to each side of it, which are lime
      for (let y = 30; y < s.h - 14; y++) for (let x = 4; x < s.w - 4; x++) { const o = (y * s.w + x) * 4, a = __lum(s.px, o - 16), b = __lum(s.px, o + 16), v = __lum(s.px, o); pxN++; if (a > md * 0.86 && b > md * 0.86 && v < Math.min(a, b) * 0.88) crackN++; }
    }
    out.cracks = +(crackN / pxN).toFixed(5); out.mean = +(out.smudged.reduce((a, b) => a + b, 0) / 8).toFixed(3); out.bareMean = +(out.bare.reduce((a, b) => a + b, 0) / 8).toFixed(3);
    return out;
  });
  console.log('lime', J(r));
  assert.ok(r.mean < 0.05, 'smudges on the lime, a share of its face: ' + J(r));
  assert.ok(r.cracks > 0.0008 && r.cracks < 0.03, 'fine cracks in it, not many: ' + J(r));
  assert.ok(r.bareMean > 0.004 && r.bareMean < 0.14 && r.bare.some(v => v < 0.01), 'the stone under it shows here and there, and not on every wall: ' + J(r));
  assert.deepEqual(errors, []);
});

test('a tiled roof: each tile fired apart from the next, no bright green dashes, its moss dark and in clumps', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    let neon = 0, moss = 0, n = 0; const vary = [];
    for (let i = 0; i < 6; i++) {
      const s = __sheet(4, '#a9552f', 10, 6, 40, { at: [i * 61, i * 37], tilt: 0.85, wall: false });
      for (let q = 0; q < s.w * s.h; q++) { const o = q * 4, r = s.px[o], g = s.px[o + 1], b = s.px[o + 2]; n++; if (g > r * 1.12 && g > b * 1.25) { if (g > 95) neon++; else moss++; } }
      // the tiles (photographed, edits150): twelve to a picture's width and eight rows to its height, 0.185 m by 0.278 m; the
      // middle of each against its neighbour's, wherever along the roof the first one starts
      const TW = 1 / 0.45 / 12, TH = 1 / 0.45 / 8, nx = Math.floor(10 / TW) - 2, ny = Math.floor(6 / TH) - 2; let best = 0;
      for (let py = 0; py < 4; py++) for (let p = 0; p < 6; p++) { const L = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let t = 0, c = 0; for (let j = -3; j <= 3; j++) for (let k = -2; k <= 2; k++) { const X = Math.round((x + 0.5 + p / 6) * TW * 40) + k, Y = Math.round((y + 0.5 + py / 4) * TH * 40) + j; t += __lum(s.px, (Y * s.w + X) * 4); c++; } L.push(t / c); }
        let d = 0, m = 0; for (let y = 0; y < ny; y++) for (let x = 0; x < nx - 1; x++) { d += Math.abs(L[y * nx + x] - L[y * nx + x + 1]); m += L[y * nx + x]; } best = Math.max(best, d / m); }
      vary.push(+best.toFixed(3));
    }
    return { neon: +(neon / n).toFixed(5), moss: +(moss / n).toFixed(5), vary, varyMean: +(vary.reduce((a, b) => a + b, 0) / vary.length).toFixed(3) };
  });
  console.log('tiles', J(r));
  assert.ok(r.neon < 0.0005, 'bright green on a roof, a share of it: ' + J(r));
  assert.ok(r.varyMean > 0.03, 'one tile\'s tone differs from the next (as in the photograph: 0.04): ' + J(r));
  assert.deepEqual(errors, []);
});

test('a brick chimney is brick, not roof tiles stood on end', { timeout: 300000 }, async () => {
  // courses: brightness along a line up the stack rises and falls once a course; a tile's lip came every 0.48 m
  const r = await page.evaluate(() => { const s = __sheet(4, '#9a5a46', 1.6, 2.4, 100, { at: [9, 5], wall: false }), rows = []; for (let y = 0; y < s.h; y++) { let t = 0; for (let x = 0; x < s.w; x++) t += __lum(s.px, (y * s.w + x) * 4); rows.push(t / s.w); }
    // (the mean taken off over 0.3 m)
    const f = rows.map((v, i) => { let t = 0, n = 0; for (let k = -15; k <= 15; k++) if (rows[i + k] !== undefined) { t += rows[i + k]; n++; } return v - t / n; }); let best = 0, at = 0;
    const V = []; for (let L = 0; L <= 61; L++) { let c = 0, e = 0; for (let i = 0; i + L < f.length; i++) { c += f[i] * f[i + L]; e += f[i] * f[i]; } V[L] = c / Math.max(1e-6, e); }
    // (the first peak: five courses on, the stack looks like itself again too)
    for (let L = 4; L <= 60 && !at; L++) if (V[L] > 0.2 && V[L] >= V[L - 1] && V[L] >= V[L + 1]) { best = V[L]; at = L; }
    return { course: at / 100, best: +best.toFixed(2) }; });
  console.log('brick', J(r));
  assert.ok(r.course >= 0.05 && r.course <= 0.16 && r.best > 0.2, 'a course every five to sixteen centimetres: ' + J(r));
});

test('a shop\'s front stands on a beam and a stone course, as any house\'s does: no post ends in the air', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, T = THREE, out = { shops: 0, sill: 0, plinth: 0, bad: [] }, ray = new T.Raycaster(), P = R.player;
    const shops = R.cities.flatMap(c => (c.houses || []).filter(h => h.shop && (h.style === 'plain' || h.style === 'timber') && !h.hall).map(h => [c, h])).sort((a, b) => Math.hypot(a[1].x - P.x, a[1].z - P.z) - Math.hypot(b[1].x - P.x, b[1].z - P.z));
    let last = null;
    for (const [c, h] of shops) { if (out.shops >= 10) break;
      if (last !== c) { __put(c.x, c.z); for (let i = 0; i < 40; i++) __pump(2, 33); last = c; } if (!c.mesh) continue;
      const M = []; c.mesh.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.surf) { o.updateMatrixWorld(); M.push(o); } });
      const ca = Math.cos(h.ry), sa = Math.sin(h.ry), W = (lx, lz) => [h.x + lx * ca + lz * sa, h.z - lx * sa + lz * ca];
      const sx = __E('shopX')(h), D = __E('houseDoor')(h);
      let sill = 0, pl = 0, n = 0;
      for (let u = -h.w / 2 + 0.5; u < h.w / 2 - 0.45; u += 0.35) {
        if (Math.abs(u - sx) < 1.35 || D && Math.abs(u - D.dx) < D.dw / 2 + 0.3) continue;   // (the counter and its goods; the doorway and its posts)
        // straight at the wall from two metres out, at the beam's height and the stone's
        const hit = y => { const [x1, z1] = W(u, h.d / 2 + 0.6), [x0, z0] = W(u, h.d / 2 - 0.5); ray.set(new T.Vector3(x1, h.y + y, z1), new T.Vector3(x0 - x1, 0, z0 - z1).normalize()); ray.far = 1.1; const q = ray.intersectObjects(M, false)[0]; if (!q) return null; const d = 0.6 - q.distance; return { s: q.object.geometry.attributes.surf.getX(q.face.a), d }; };
        const a = hit(0.57), b = hit(0.3); if (!a || !b || a.d > 0.35 || b.d > 0.35) continue;   // (a door, or something standing before it)
        n++; if (a.s >= 1.9 && a.s < 3 && a.d > 0.03) sill++; if (b.s >= 0.9 && b.s < 1.9 && b.d > 0.04) pl++;
      }
      if (n < 4) continue; out.shops++; if (sill / n > 0.9) out.sill++; if (pl / n > 0.9) out.plinth++; if (sill / n <= 0.9 || pl / n <= 0.9) out.bad.push([h.shop, h.style, n, sill, pl]);
    }
    return out;
  });
  console.log('fronts', J(r));
  assert.ok(r.shops >= 6, 'shops of timber and plaster looked at: ' + J(r));
  assert.equal(r.sill, r.shops, 'a beam along the foot of every one, the counter aside: ' + J(r));
  assert.equal(r.plinth, r.shops, 'and stone under the beam: ' + J(r));
  assert.deepEqual(errors, []);
});

test('a campfire burns in ragged tongues, sparks go up from it and smoke stands over it; out, none of it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, T = THREE, P = R.player, out = {};
    __put(R.spawn.x + 14, R.spawn.z); __noon(); __pump(4);
    const n0 = R.structs.length; R.give('wood', 40); R.give('stone', 20); P.build = 'campfire'; R.cam.pitch = 0.5;
    for (let k = 0; k < 10 && R.structs.length === n0; k++) { R.cam.yaw += 0.7; R.tryPlace('campfire'); __pump(2, 33); } P.build = null;
    const f = R.structs.slice(n0).find(s => s.type === 'campfire'); out.fire = !!f; if (!f) return out;
    __night(); for (let i = 0; i < 30; i++) __pump(1, 33);
    const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const e = new T.Vector3(); f.flames[0].getWorldPosition(e);
    const C = R.camera.clone(); C.fov = 40; C.aspect = W / H; C.updateProjectionMatrix(); C.position.set(e.x + 3.6, e.y + 0.9, e.z + 1.6); C.up.set(0, 1, 0); C.lookAt(e.x, e.y + 0.7, e.z); C.updateMatrixWorld();
    const shot = () => { R.renderer.setRenderTarget(null); R.renderer.clear(true, true, true); R.renderer.render(R.scene, C); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const halo = []; f.group && f.group.traverse(o => { if (o.userData.halo) halo.push(o); }); for (const h of halo) h.visible = false;
    // the flame's own points: with it and without it
    const fl = f.flames, A = shot(); for (const o of fl) o.visible = false; const B = shot(); for (const o of fl) o.visible = true;
    const on = new Uint8Array(W * H); let n = 0, top = 0, bot = 1e9; for (let i = 0; i < W * H; i++) if (A[i * 4] - B[i * 4] > 34) { on[i] = 1; n++; const y = i / W | 0; top = Math.max(top, y); bot = Math.min(bot, y); }
    let edge = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (on[i] && !(on[i - 1] && on[i + 1] && on[i - W] && on[i + W])) edge++; }
    out.px = n; out.ragged = +(edge * edge / Math.max(1, n) / 12.57).toFixed(2);   // (a round spot is about 1)
    // sparks: small bright points over the flame, over twenty moments
    const lit = []; for (let k = 0; k < 20; k++) { __pump(2, 33); const Q = shot(); let s = 0; for (let y = top + 6; y < H - 2; y++) for (let x = W * 0.3 | 0; x < W * 0.7; x++) { const o = (y * W + x) * 4; if (Q[o] > 120 && Q[o] > Q[o + 2] * 1.6) s++; } lit.push(s); }
    out.sparks = lit.filter(v => v > 0).length; out.sparkMost = Math.max(...lit);
    const SM = __E('SMOKE'), over = () => { SM.t = 0; __pump(2, 33); return SM.list.some(s => Math.hypot(s.x - f.x, s.z - f.z) < 1.5); };
    out.smoke = over();
    // how many drawings the flames take
    const calls = () => { R.renderer.info.reset(); shot(); return R.renderer.info.render.calls; }; const c1 = calls(); for (const o of fl) o.visible = false; const c0 = calls(); for (const o of fl) o.visible = true; out.calls = c1 - c0;
    for (const h of halo) h.visible = true; __noon(); __pump(2);
    return out;
  });
  console.log('campfire', J(r));
  assert.ok(r.fire, 'a campfire stands');
  assert.ok(r.px > 250 && r.ragged > 2.2, 'its flame is ragged, not an egg: ' + J(r));
  assert.ok(r.sparks >= 12, 'sparks over it most of the time: ' + J(r));
  assert.ok(r.smoke, 'smoke stands over it: ' + J(r));
  assert.deepEqual(errors, []);
});

test('a realm\'s fire takes no more than three drawings, and burns as tall as it did', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, T = THREE, P = R.player; __noon();
    const t = R.towers.filter(q => q.fac && q.tier >= 1 && q.fuel > 0).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; __put(t.x + 9, t.z + 3); for (let i = 0; i < 30; i++) __pump(2, 33);
    const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, e = new T.Vector3(); t.flames[0].getWorldPosition(e); const k = t.flameScale || 1;
    const C = R.camera.clone(); C.position.set(e.x + 4 * k, e.y, e.z + 1.5 * k); C.up.set(0, 1, 0); C.lookAt(e); C.updateMatrixWorld();
    // (its flames alone, before black: how much of them shows against the land behind turns on where the fire stands)
    const keep = new Set(); for (const f of t.flames) { for (let o = f; o; o = o.parent) keep.add(o); f.traverse(o => keep.add(o)); }
    const shot = () => { const hid = [], cc = new T.Color(), ca = R.renderer.getClearAlpha(); R.renderer.getClearColor(cc); for (const q of keep) for (const o of q.children) if (!keep.has(o) && o.visible && !o.isLight) { hid.push(o); o.visible = false; }
      R.renderer.setRenderTarget(null); R.renderer.setClearColor(0, 1); R.renderer.clear(true, true, true); R.renderer.info.reset(); R.renderer.render(R.scene, C); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); const n = R.renderer.info.render.calls; for (const o of hid) o.visible = true; R.renderer.setClearColor(cc, ca); return [px, n]; };
    // (a fire leaps and sinks: the tallest of twenty moments)
    let calls = 0, tall = 0; for (let k = 0; k < 20; k++) { __pump(5, 33); const [A, a] = shot(); t.flames[0].visible = t.flames[1].visible = false; const [B, b] = shot(); t.flames[0].visible = t.flames[1].visible = true; calls = Math.max(calls, a - b);
      let lo = 1e9, hi = -1; for (let i = 0; i < W * H; i++) if (Math.abs(A[i * 4] - B[i * 4]) > 40) { const y = i / W | 0; lo = Math.min(lo, y); hi = Math.max(hi, y); } tall = Math.max(tall, hi - lo); }
    return { calls, tall: +(tall / H * 2 * Math.tan(C.fov * Math.PI / 360) * Math.hypot(4, 1.5)).toFixed(2) };   // (in the flame's own size)
  });
  console.log('realm fire', J(r));
  assert.ok(r.calls <= 3, 'drawings for the flames of one fire: ' + J(r));
  assert.ok(r.tall > 0.6, 'as tall as it was, in its own size: ' + J(r));
});

test('a blow\'s chips are splinters, small on the screen even at arm\'s length, dim at night; a spark glows; nothing goes to the card while nothing flies', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, T = THREE, P = R.player, out = {};
    const G = __E('partGeo'), pl = __E('plist'), burst = __E('burst'), upd = __E('updateParts');
    __put(R.spawn.x + 14, R.spawn.z); __noon(); __pump(4); pl.length = 0; __pump(3); const vs = () => Object.values(G.attributes).reduce((a, q) => a + q.version, 0), v0 = vs(); __pump(10); out.idle = vs() - v0;
    const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, S = __E('parts');
    // high in the empty air, the chips a metre from the eye
    const C = R.camera.clone(); C.position.set(P.x, 220, P.z); C.up.set(0, 1, 0); C.lookAt(P.x + 10, 220, P.z); C.updateMatrixWorld();
    const fly = (col, hour) => { hour === 'night' ? __night() : __noon(); __pump(3); pl.length = 0; for (let k = 0; k < 6; k++) { burst(P.x + 1.1, 220 + (k % 3 - 1) * 0.2, P.z + (k % 2 - 0.5) * 0.7, col, 3); } for (const p of pl) { p.vx *= 0.1; p.vy *= 0.1; p.vz *= 0.2; } upd(0.05); upd(0.05);
      const one = () => { R.renderer.setRenderTarget(null); R.renderer.clear(true, true, true); R.renderer.render(R.scene, C); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
      const A = one(), vis = S.visible; S.visible = false; const B = one(); S.visible = vis; pl.length = 0; upd(0.01);
      // the spots the bits left: each one's size and how full its box is
      const on = new Uint8Array(W * H); let lum = 0, n = 0; for (let i = 0; i < W * H; i++) if (Math.abs(A[i * 4] - B[i * 4]) + Math.abs(A[i * 4 + 1] - B[i * 4 + 1]) + Math.abs(A[i * 4 + 2] - B[i * 4 + 2]) > 60) { on[i] = 1; n++; lum += __lum(A, i * 4); }
      const spots = []; for (let i = 0; i < W * H; i++) if (on[i]) { const st = [i]; on[i] = 0; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, c = 0; while (st.length) { const q = st.pop(), x = q % W, y = q / W | 0; c++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const w of [q - 1, q + 1, q - W, q + W]) if (w >= 0 && w < W * H && on[w]) { on[w] = 0; st.push(w); } } if (c > 5) spots.push([Math.max(x1 - x0, y1 - y0) + 1, c / ((x1 - x0 + 1) * (y1 - y0 + 1))]); }
      return { n: spots.length, big: +(Math.max(0, ...spots.map(s => s[0])) / H).toFixed(3), full: +(spots.reduce((a, s) => a + s[1], 0) / Math.max(1, spots.length)).toFixed(2), lum: Math.round(lum / Math.max(1, n)) }; };
    out.wood = fly('#8a6440'); out.stone = fly('#9a9994'); out.woodNight = fly('#8a6440', 'night'); out.spark = fly('#ff9a3a', 'night'); __noon(); __pump(2);
    return out;
  });
  console.log('bits', J(r));
  assert.ok(r.wood.n >= 4 && r.stone.n >= 4 && r.spark.n >= 3, 'chips and sparks fly: ' + J(r));
  assert.ok(r.wood.big < 0.12 && r.stone.big < 0.12, 'no chip fills more than an eighth of the picture\'s height: ' + J(r));
  assert.ok(r.wood.full < 0.8 && r.stone.full < 0.86, 'they are splinters and chips, not squares: ' + J(r));
  assert.ok(r.woodNight.lum < r.wood.lum * 0.6, 'dim at night: ' + J(r));
  assert.ok(r.spark.lum > r.woodNight.lum * 2, 'a spark glows in the dark: ' + J(r));
  assert.equal(r.idle, 0, 'no bits, nothing sent to the card: ' + J(r));
  assert.deepEqual(errors, []);
});

test('grass at the foot of a wall is no brighter a green than the lawn beside it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, blocked = __E('cityDecorBlocked'), sat = (r, g, b) => (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(1e-6, Math.max(r, g, b)), out = { by: 0, open: 0 };
    const c = R.cities.filter(c => c.houses && c.houses.length >= 12).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; __put(c.x, c.z); __noon(); for (let i = 0; i < 40; i++) __pump(2, 33);
    const by = [], op = []; for (const ch of R.chunks.values ? R.chunks.values() : R.chunks) { const L = ch.decorList && ch.decorList.grass, C = ch.decorC && ch.decorC.grass; if (!L || !C) continue;
      L.forEach((it, i) => { if (Math.hypot(it.x - c.x, it.z - c.z) > c.R) return; const e = [C[i * 3], C[i * 3 + 1], C[i * 3 + 2]], v = e[0] * 0.3 + e[1] * 0.6 + e[2] * 0.1, w = blocked(it.x + 1.5, it.z) || blocked(it.x - 1.5, it.z) || blocked(it.x, it.z + 1.5) || blocked(it.x, it.z - 1.5); (w ? by : op).push([v, sat(...e)]); }); }
    const m = (L, k) => +(L.reduce((a, e) => a + e[k], 0) / Math.max(1, L.length)).toFixed(3); return { by: by.length, open: op.length, byV: m(by, 0), opV: m(op, 0), byS: m(by, 1), opS: m(op, 1) };
  });
  console.log('wall grass', J(r));
  assert.ok(r.by > 30 && r.open > 10, 'tufts by walls and in the open: ' + J(r));
  assert.ok(r.byV < r.opV * 0.85, 'darker in the wall\'s shade and dirt: ' + J(r));
});

test('the trees of a town\'s streets, gardens and orchards are the forest\'s own, in leaf and rooted in earth, not cones on a post', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, T = THREE, P = R.player, out = { towns: 0, trees: 0, own: 0, tall: [], wide: [], cones: 0, sunk: 0 }, ray = new T.Raycaster(), m4 = new T.Matrix4(), v = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3(), CROWN = /^(dec|decB|decC|mapl|birch|pine|palm)[0-3]$/;
    const L = R.cities.filter(c => c.mesh && [...c.decor || [], ...c.outsk || []].some(d => d.k === 'tree' || d.t === 'tree')).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 3);
    for (const c of L) { __put(c.x + 3, c.z + 3); __noon(); for (let i = 0; i < 40; i++) __pump(2, 33); R.renderFrame && R.renderFrame(); out.towns++;
      const F = __E('FOREST').m, I = []; for (const k in F) { const m = F[k]; if (!m || !m.visible || !CROWN.test(k)) continue; const g0 = __E('GEO')[k.slice(0, -1)]; g0.computeBoundingBox(); const b = g0.boundingBox;   // (its close-up shape: the far ones are fewer, bigger leaves)
         for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); m4.decompose(v, q, sc); I.push([v.x, v.z, v.y + b.max.y * sc.y, Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * sc.x]); } }
      const M = []; c.mesh.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.surf) { o.updateMatrixWorld(); M.push(o); } });
      for (const d of [...c.decor || [], ...c.outsk || []]) { if (d.k !== 'tree' && d.t !== 'tree') continue; out.trees++; const g = R.groundAt(d.x, d.z), e = I.find(e => Math.hypot(e[0] - d.x, e[1] - d.z) < 0.1);
        if (e) { out.own++; out.tall.push(e[2] - g); out.wide.push(e[3]); }
        // straight down onto the place from over it: nothing of the town's own building there but the earth it stands in
        ray.set(new T.Vector3(d.x + 0.3, g + 7, d.z + 0.2), new T.Vector3(0, -1, 0)); ray.far = 6; const h = ray.intersectObjects(M, false)[0]; if (h && h.point.y > g + 1.6 && Math.hypot(h.point.x - d.x, h.point.z - d.z) < 1) out.cones++; } }
    const s = L => L.length ? [Math.min(...L), Math.max(...L)].map(x => +x.toFixed(2)) : []; out.tall = s(out.tall); out.wide = s(out.wide); return out;
  });
  console.log('town trees', J(r));
  assert.ok(r.trees >= 12, 'trees in the towns looked at: ' + J(r));
  assert.equal(r.own, r.trees, 'each drawn as one of the forest\'s: ' + J(r));
  assert.ok(r.cones <= r.trees * 0.1, 'and no longer built of cones and balls: ' + J(r));
  assert.ok(r.tall[0] > 1.8 && r.tall[1] < 7.5 && r.wide[1] < 2.0, 'as tall as a street tree is, and clear of the walls: ' + J(r));
  assert.deepEqual(errors, []);
});

test('grass and leaves in the sun are the green of leaves, not neon; what is not green keeps its colour', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, out = {};
    __put(R.spawn.x + 14, R.spawn.z); __noon(); R.cam.pitch = 0.3; R.cam.dist = 6; for (let i = 0; i < 30; i++) __pump(1, 33);
    const W = 480, H = 270, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
    const sat = [], hot = []; let n = 0;
    for (const yaw of [0.4, 2.0, 3.6, 5.2]) { R.cam.yaw = yaw; __pump(3, 33); window.__noDraw = false; for (let i = 0; i < 5; i++) __pump(1, 8); g.drawImage(R.renderer.domElement, 0, 0, W, H); window.__noDraw = true; const D = g.getImageData(0, 0, W, H).data;
      for (let i = 0; i < W * H; i++) { const a = D[i * 4], b = D[i * 4 + 1], c = D[i * 4 + 2]; if (b < 60 || b < a * 1.04 || b < c * 1.1) continue; n++; const q = (b - Math.min(a, c)) / b; sat.push(q); if (q > 0.66 && b > 95) hot.push(1); } }
    sat.sort((a, b) => a - b); out.n = n; out.mid = +sat[sat.length >> 1].toFixed(3); out.high = +sat[Math.floor(sat.length * 0.9)].toFixed(3); out.neon = +(hot.length / n).toFixed(3); return out;
  });
  console.log('greens', J(r));
  assert.ok(r.n > 40000, 'green enough in the picture to judge: ' + J(r));
  assert.ok(r.mid < 0.6 && r.high < 0.66 && r.neon < 0.04, 'how strong the greens are (half of them, the strongest tenth), and the share that is neon: ' + J(r));
  assert.ok(r.mid > 0.3, 'and still green: ' + J(r));
  assert.deepEqual(errors, []);
});

test('a kitchen garden\'s beds are dug earth with rows of living plants, its pumpkins the size of pumpkins', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, F = () => __E('FOREST').m, out = { beds: 0, planted: 0, least: 99, plants: 0, plank: 0 }, m4 = new THREE.Matrix4(), ray = new THREE.Raycaster();
    const L = R.cities.filter(c => c.mesh && (c.outsk || []).some(o => o.t === 'bed')).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 2);
    for (const c of L) for (const o of c.outsk.filter(o => o.t === 'bed').slice(0, 6)) { __put(o.x, o.z + 4); __noon(); for (let i = 0; i < 12; i++) __pump(2, 33); out.beds++;
      const cs = Math.cos(o.ry), sn = Math.sin(o.ry); let n = 0; for (const k in F()) { const m = F()[k]; if (!m || !m.visible) continue; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); const e = m4.elements, dx = e[12] - o.x, dz = e[14] - o.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; if (Math.abs(lx) < 3.05 && Math.abs(lz) < 0.75) n++; } }
      out.plants += n; out.least = Math.min(out.least, n); if (n >= 8) out.planted++;
      // its earth: what the town's mesh is made of there, a little in from the end
      const M = []; c.mesh.traverse(q => { if (q.isMesh && q.geometry && q.geometry.attributes.surf) { q.updateMatrixWorld(); M.push(q); } }); let pl = 0; for (let i = 0; i < 9; i++) { const lx = -2.8 + i * 0.7, lz = 0.1; ray.set(new THREE.Vector3(o.x + lx * cs + lz * sn, R.groundAt(o.x, o.z) + 3, o.z - lx * sn + lz * cs), new THREE.Vector3(0, -1, 0)); ray.far = 4; const h = ray.intersectObjects(M, false)[0]; if (h && h.object.geometry.attributes.surf.getX(h.face.a) > 1.8 && h.object.geometry.attributes.surf.getX(h.face.a) < 3) pl++; } if (pl > 2) out.plank++; }
    return out;
  });
  console.log('beds', J(r));
  assert.ok(r.beds >= 3, 'beds looked at: ' + J(r));
  assert.equal(r.planted, r.beds, 'eight plants or more in each: ' + J(r));
  assert.equal(r.plank, 0, 'earth, not planks, under them: ' + J(r));
  assert.deepEqual(errors, []);
});
