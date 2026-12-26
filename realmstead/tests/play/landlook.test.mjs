// How the land looks, near and far (edits148): sand combed into ripples, not a cream sheet; dry grass the colour of straw, not
// neon; leaves a hand's width in a leaf's green; the thick grass and the lawn past it one meadow; a rock face at a distance with
// gullies on it, snow where it is high, woods past the last of the far trees; the far shore where the shore is; clear air that turns
// far hills blue, not milky; a cactus with dark grooves.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/landlook.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// a sheet of ground, `W` by `H` metres, in one of the game's own materials, seen square on from `far` metres off, `ppm` pixels a
// metre, by a low sun: `tilt` how far it stands up from flat, `a` the attributes every point of it carries, [size, values...]
const HELP = `(() => {
  const T = THREE, R = realmstead;
  window.__ground = (mat, o) => {
    const { W, H, ppm, at = [0, 10, 0], tilt = 0, far = 20, a = {}, geo } = o;
    const g = geo || new T.PlaneGeometry(W, H, 1, 1), n = g.attributes.position.count;
    for (const k in a) { const [s, ...v] = a[k], F = new Float32Array(n * s); for (let i = 0; i < n * s; i++) F[i] = v[i % s]; g.setAttribute(k, new T.BufferAttribute(F, s)); }
    const m = new T.Mesh(g, mat); m.position.set(...at); m.rotation.x = -Math.PI / 2 + tilt; m.frustumCulled = false; m.updateMatrixWorld();
    const S = new T.Scene(); S.fog = __E('scene').fog; S.add(m); S.add(new T.HemisphereLight(0xffffff, 0xffffff, 0.6)); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(9, 7, 5).add(m.position); sun.target.position.copy(m.position); S.add(sun); S.add(sun.target);
    const w = Math.round(W * ppm), h = Math.round(H * ppm), rt = new T.WebGLRenderTarget(w, h), nz = new T.Vector3(0, 0, 1).applyQuaternion(m.quaternion);
    const cam = new T.PerspectiveCamera(2 * Math.atan(H / 2 / far) * 180 / Math.PI, W / H, far * 0.5, far * 2);
    cam.position.copy(m.position).addScaledVector(nz, far); cam.up.set(0, 1, 0).applyQuaternion(m.quaternion); cam.lookAt(m.position); cam.updateMatrixWorld();
    const r = R.renderer, cut = __E('SEE'), n0 = cut.n.value, r0 = cut.r.value; cut.n.value = 0; cut.r.value = 0; const px = new Uint8Array(w * h * 4), cc = new T.Color(); r.getClearColor(cc); const ca = r.getClearAlpha();
    r.setRenderTarget(rt); r.setClearColor(0xff00ff, 0); r.clear(true, true, true); r.render(S, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); r.setClearColor(cc, ca); cut.n.value = n0; cut.r.value = r0; rt.dispose(); g.dispose();
    return { w, h, px };
  };
  window.__rgb = c => { const q = new T.Color(c); return [3, q.r, q.g, q.b]; };
  // (surface colours are kept as square roots: these are how bright a thing is, 0 to 1)
  window.__mean = s => { const t = [0, 0, 0]; for (let i = 0; i < s.px.length; i += 4) for (let k = 0; k < 3; k++) t[k] += (s.px[i + k] / 255) ** 2; return t.map(v => +(v / (s.px.length / 4)).toFixed(4)); };
  // how much its brightness varies between square patches of k pixels, as a share of the whole's
  window.__vary = (s, k) => { const L = []; for (let y = 0; y + k <= s.h; y += k) for (let x = 0; x + k <= s.w; x += k) { let t = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const o = ((y + j) * s.w + x + i) * 4; t += 0.28 * (s.px[o] / 255) ** 2 + 0.62 * (s.px[o + 1] / 255) ** 2 + 0.1 * (s.px[o + 2] / 255) ** 2; } L.push(t / k / k); } const m = L.reduce((a, b) => a + b, 0) / L.length; return +(Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length) / m).toFixed(3); };
  window.__noon = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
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
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => realmstead.artReady === undefined || realmstead.artReady)) break; await sleep(250); }
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
  await page.evaluate(h => { eval(h); realmstead.INTRO.on = false; __pump(5); __noon(); __pump(4); }, HELP);
});
after(async () => { if (browser) await browser.close(); });

test('sand is combed into ripples and the colour of sand, not one cream sheet', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => [0, 1, 2, 3, 4, 5].map(i => { const s = __ground(__E('terrainMat'), { W: 6, H: 4, ppm: 60, at: [i * 61, 10, i * 47], a: { color: __rgb('#f2d48e'), pave: [1, 0], grow: [1, 0] } }); return { mean: __mean(s), hand: __vary(s, 4), pace: __vary(s, 40) }; }));
  console.log(J(r));
  const hand = r.map(v => v.hand).sort((a, b) => a - b), lum = r.map(v => 0.28 * v.mean[0] + 0.62 * v.mean[1] + 0.1 * v.mean[2]);
  assert.ok(hand[3] >= 0.12, `ripples a hand wide on most sand: ${hand}`);
  assert.ok(Math.max(...lum) / Math.min(...lum) >= 1.08, `redder here, bleached there: ${lum.map(v => v.toFixed(3))}`);
  for (const v of r) assert.ok(v.mean[2] / v.mean[0] >= 0.2 && v.mean[2] / v.mean[0] <= 0.55 && v.mean[0] <= 0.7, `the colour of sand, no paler than dry sand: ${J(v.mean)}`);
});

test('dry grass is the colour of straw, a meadow still green', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const of = c => { const t = [0, 0, 0]; for (let i = 0; i < 4; i++) __mean(__ground(__E('terrainMat'), { W: 8, H: 8, ppm: 20, at: [i * 83, 10, i * 59], a: { color: __rgb(c), pave: [1, 0], grow: [1, 1] } })).forEach((v, k) => { t[k] += v / 4; }); return t; }; return { dry: of('#e2c656'), green: of('#577743') }; });
  console.log(J(r));
  const sat = c => (Math.max(...c) - Math.min(...c)) / Math.max(...c);
  assert.ok(r.dry[0] >= r.dry[1] * 1.02, `straw is more red than green: ${J(r.dry)}`);
  assert.ok(sat(r.dry) <= 0.82, `and greyer than paint: ${sat(r.dry).toFixed(2)}`);
  assert.ok(r.green[1] >= r.green[0] * 1.15, `green grass is green: ${J(r.green)}`);
});

test("a leaf is a hand's width and a leaf's green", { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    // one card of leaves as the models carry it, square on: its leaves counted, and their colour
    const s = __ground(__E('floraMat'), { W: 0.8, H: 0.8, ppm: 400, at: [0, 10, 0], a: { fl: [4, 0, 1, 1, 0] }, far: 3 }), { w, h, px } = s, seen = new Uint8Array(w * h), on = i => px[i * 4 + 3] > 127; let n = 0; const Q = [];
    for (let i = 0; i < w * h; i++) { if (seen[i] || !on(i)) continue; let c = 0; Q.push(i); seen[i] = 1; while (Q.length) { const k = Q.pop(), x = k % w; c++; for (const m of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (m >= 0 && m < w * h && !seen[m] && on(m)) { seen[m] = 1; Q.push(m); } } if (c > 60) n++; }
    const C = c => { const M = __E('floraMat'), was = M.color.getHex(); M.color.set(c); const s = __ground(M, { W: 0.8, H: 0.8, ppm: 100, at: [0, 10, 0], a: { fl: [4, 0, 1, 1, 0] }, far: 3 }); M.color.setHex(was); const t = [0, 0, 0]; let m = 0; for (let i = 0; i < s.px.length; i += 4) if (s.px[i + 3] > 127) { for (let k = 0; k < 3; k++) t[k] += (s.px[i + k] / 255) ** 2; m++; } return t.map(v => +(v / m).toFixed(4)); };
    return { leaves: n, summer: C('#4f8e3c'), pine: C('#3d7246'), pink: C('#e88fb0') };
  });
  console.log(J(r));
  assert.ok(r.leaves >= 40, `many small leaves on a card 0.8 m across, not a few plates: ${r.leaves}`);
  const paint = c => c[1] / ((c[0] + c[2]) / 2);
  assert.ok(paint(r.summer) <= 2.6 && paint(r.summer) >= 1.3, `summer leaves a leaf's green: ${J(r.summer)} ${paint(r.summer).toFixed(2)}`);
  assert.ok(paint(r.pine) <= 2.6 && r.pine[2] <= r.pine[0] * 1.15, `a pine is not teal: ${J(r.pine)}`);
  assert.ok(r.pink[0] > r.pink[1] * 1.3, `blossom stays pink: ${J(r.pink)}`);
});

test('a far rock face has gullies on it, snow where it is high, and woods stand past the last of the far trees', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const mat = __E('FARL').mat, base = { grow: [1, 0], over: [1, -1], wood: [4, 0, 0, 0, 0] };
    const face = (o, a) => __ground(mat, { W: 240, H: 140, ppm: 1.5, at: [9000, 120, 9000], ...o, a: { ...base, ...a } });
    const rock = face({ tilt: 0.95, far: 600 }, { color: __rgb('#a08a74') }), high = face({ tilt: 0.45, far: 900 }, { color: __rgb('#a08a74'), over: [1, 0.6] }), low = face({ tilt: 0.45, far: 900 }, { color: __rgb('#a08a74'), over: [1, -0.6] });
    const lawn = face({ far: 700, at: [9000, 12, 9000] }, { color: __rgb('#577743') }), wood = face({ far: 700, at: [9000, 12, 9000] }, { color: __rgb('#577743'), wood: [4, 0.4, 0.6, 0.27, 0.9] });
    return { rock: { mean: __mean(rock), vary: __vary(rock, 12) }, high: __mean(high), low: __mean(low), lawn: __mean(lawn), wood: __mean(wood), lawnV: __vary(lawn, 6), woodV: __vary(wood, 6) };
  });
  console.log(J(r));
  assert.ok(r.rock.vary >= 0.16, `light and dark run down a far rock face: ${r.rock.vary}`);
  assert.ok(r.high[2] >= r.low[2] * 1.5, `snow by height: ${J(r.high)} against ${J(r.low)}`);
  assert.ok(r.wood[1] <= r.lawn[1] * 0.8, `woods stand darker than open grass: ${J(r.wood)} against ${J(r.lawn)}`);
  assert.ok(r.woodV >= r.lawnV * 1.2, `and rougher, crown by crown: ${r.woodV} against ${r.lawnV}`);
});

test('the far land lies where the land lies: its shore on the shore, its woods where trees grow', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    if (!__E('!!FARL.mesh')) __E('farLandNow()');
    const m = __E('FARL.mesh'), g = m.geometry, P = g.attributes.position, I = g.index.array, hAt = __E('heightAt'), cx = m.position.x, cz = m.position.z, wet = { n: 0, bad: 0 }, off = []; let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], d = Math.hypot(P.getX(a), P.getZ(a)); if (d < 260 || d > 1000) continue; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, x = P.getX(a) * w + P.getX(b) * u + P.getX(c) * v, y = P.getY(a) * w + P.getY(b) * u + P.getY(c) * v, z = P.getZ(a) * w + P.getZ(b) * u + P.getZ(c) * v, h = hAt(cx + x, cz + z);
      if (Math.abs(h) > 0.3 && Math.abs(h) < 5) { wet.n++; if ((y > 0) !== (h > 0)) wet.bad++; } if (h > 2) off.push(Math.abs(y - h)); }
    off.sort((a, b) => a - b);
    // the woods against the trees the land is sown with, square by square
    const W = g.attributes.wood, S = {}, gen = __E('genObjs'), CH = 48, woody = __E('isWoody'); let trees = null;
    if (W) { for (let i = 0; i < P.count; i++) { const d = Math.hypot(P.getX(i), P.getZ(i)); if (d < 300 || d > 800) continue; const k = Math.floor((cx + P.getX(i)) / CH) + ',' + Math.floor((cz + P.getZ(i)) / CH); (S[k] = S[k] || []).push(W.getW ? W.getW(i) / 255 : 0); } }
    return { wet, share: +(wet.bad / Math.max(1, wet.n)).toFixed(3), off: +off[off.length >> 1].toFixed(2), off9: +off[Math.floor(off.length * 0.9)].toFixed(2), wood: !!W, squares: Object.keys(S).length, cover: Object.entries(S).filter(e => e[1].length >= 3).map(([k, v]) => [k, +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2)]) };
  });
  console.log(J({ ...r, cover: r.cover.length }));
  assert.ok(r.wet.n > 200, `enough shore to judge: ${r.wet.n}`);
  assert.ok(r.share <= 0.12, `by the water the far land is wet where the land is wet and dry where it is dry: ${r.share} of it is not`);
  assert.ok(r.off <= 1.6, `it keeps to the land's shape: half of it within ${r.off} m`);
  assert.ok(r.wood, 'it knows where the woods are');
  const pick = f => r.cover.filter(e => f(e[1])).slice(0, 40).map(e => e[0]), hi = pick(c => c >= 0.45), lo = pick(c => c <= 0.02);
  const T = await page.evaluate(L => L.map(q => { let n = 0; for (const k of q) { const [x, z] = k.split(',').map(Number); n += __E('objReady')(x, z, 1e9).objs.filter(o => __E('isWoody')(o.t)).length; } return n / Math.max(1, q.length); }), [hi, lo]);
  console.log('trees a square: under woods', T[0].toFixed(1), 'in', hi.length, 'squares; open', T[1].toFixed(1), 'in', lo.length);
  assert.ok(hi.length >= 5 && lo.length >= 5 && T[0] >= T[1] * 4 + 8, `woods where trees grow, open land where they do not: ${T}`);
});

test('clear air turns far hills blue, not milky, and hides where the land ends', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    // how much of a thing's own light comes through the air from so far off, in red, green and blue
    const thru = far => { const s = c => __mean(__ground(__E('vcMat'), { W: far * 0.02, H: far * 0.02, ppm: 40 / (far * 0.02), at: [9000, 8, 9000], far, tilt: 1.45, a: { color: [3, c, c, c] } })), w = s(1), b = s(0), n = (x => __mean(__ground(__E('vcMat'), { W: 1, H: 1, ppm: 40, at: [9000, 8, 9000], far: 20, tilt: 1.45, a: { color: [3, x, x, x] } }))); const w0 = n(1), b0 = n(0); return [0, 1, 2].map(k => +((w[k] - b[k]) / (w0[k] - b0[k])).toFixed(3)); };
    return { near: thru(300), far: thru(900), edge: thru(3280) };
  });
  console.log(J(r));
  assert.ok(r.near[1] >= 0.88, `nothing milky at 300 m: ${J(r.near)}`);
  assert.ok(r.far[1] >= 0.68, `a hill at 900 m keeps two thirds of its own light: ${J(r.far)}`);
  assert.ok(r.far[0] >= r.far[2] + 0.06, `the blue of it goes first, the air's own blue in its place: ${J(r.far)}`);
  assert.ok(Math.max(...r.edge) <= 0.03, `the land's end is lost in the air: ${J(r.edge)}`);
});

test('the thick grass and the lawn past its reach are one meadow', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, gl = R.renderer.getContext(), M = __E('MDW'), put = (x, z) => { P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vx = P.vz = P.vy = 0; };
    // open grass near the start: the spot with the most of it in front
    let best = null; const dens = __E('mdwDensity'), bio = (x, z) => { const h = R.groundAt(x, z); return [__E('biomeAt')(x, z, h, __E('moistAt')(x, z), 0), h]; };
    for (let a = 0; a < 24; a++) for (const d of [40, 90, 150, 220]) { const x = P.x + Math.cos(a / 24 * 6.283) * d, z = P.z + Math.sin(a / 24 * 6.283) * d; let s = 0; for (let j = 0; j < 40; j++) { const u = (j % 8 - 3.5) * 3, v = (j >> 3) * 4 + 2, [b, h] = bio(x + u, z + v); s += dens(b, h) * (Math.abs(h - R.groundAt(x, z)) < 3 ? 1 : 0); } if (R.cities.some(c => Math.hypot(c.x - x, c.z - z) < 90)) s = 0; if (!best || s > best.s) best = { s, x, z }; }
    put(best.x, best.z); for (let i = 0; i < 60; i++) { put(best.x, best.z); __pump(1, 16.7); if (i % 10 === 0) await new Promise(q => setTimeout(q, 0)); }
    __noon(); R.cam.pitch = 0.18; R.cam.dist = 8; const t = [0, 0], by = []; let n = 0;
    const shot = on => { M.on = on; R.POST.reset = true; window.__noDraw = false; for (let i = 0; i < 12; i++) __pump(1, 16.7); window.__noDraw = true; const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
    // four ways round (with the sun, against it, across it); where the thick grass stands: what changes when it goes
    for (let y = 0; y < 4; y++) { R.cam.yaw = y * 1.5708; for (let i = 0; i < 30; i++) { put(best.x, best.z); __pump(1, 16.7); } const A = shot(true), B = shot(false), C = shot(true), q0 = [0, 0]; let m = 0;
     for (let i = 0; i < A.px.length; i += 4) { const x = (i / 4) % A.W, l = q => 0.28 * q.px[i] + 0.62 * q.px[i + 1] + 0.1 * q.px[i + 2]; if (Math.abs(x / A.W - 0.5) < 0.16 || Math.abs(l(A) - l(C)) > 12 || Math.abs(l(A) - l(B)) < 1) continue; q0[0] += l(A); q0[1] += l(B); m++; }
     n += m; t[0] += q0[0]; t[1] += q0[1]; by.push(+(q0[0] / q0[1]).toFixed(2)); }
    return { grass: best.s, n, by, blades: +(t[0] / n).toFixed(1), lawn: +(t[1] / n).toFixed(1) };
  });
  console.log(J(r));
  assert.ok(r.grass >= 12 && r.n > 5000, `a meadow to look at: ${J(r)}`);
  assert.ok(Math.abs(r.blades / r.lawn - 1) <= 0.12, `blades and lawn as light as each other: ${r.blades} and ${r.lawn}`);
});

test('a cactus is darker down its grooves, and the same green near and far', () => page.evaluate(() => {
  const L = __E('GLOD').cactus, green = g => { const C = g.attributes.color, l = []; for (let i = 0; i < C.count; i++) if (C.getX(i) < 0.75 && C.getY(i) > C.getZ(i)) l.push([C.getX(i), C.getY(i), C.getZ(i)]); return l; };
  return L.map(g => { const l = green(g), s = l.map(c => c[1]).sort((a, b) => a - b), m = [0, 1, 2].map(k => +(l.reduce((t, c) => t + c[k], 0) / l.length).toFixed(3)); return { m, lo: +s[Math.floor(s.length * 0.1)].toFixed(3), hi: +s[Math.floor(s.length * 0.9)].toFixed(3) }; });
}).then(r => {
  console.log(J(r));
  assert.ok(r[0].hi >= r[0].lo * 1.4, `grooves and ribs: ${J(r[0])}`);
  for (const l of r.slice(1)) assert.ok(Math.abs(l.m[1] / r[0].m[1] - 1) <= 0.15, `the same green at each distance: ${J(r.map(v => v.m))}`);
  assert.deepEqual(errors, []);
}));
