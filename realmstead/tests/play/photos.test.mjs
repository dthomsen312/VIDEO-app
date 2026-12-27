// Things look like what they are made of (edits150; the owner, 27 December: "the side of a log should look like a tree that got
// chopped down, not just a random texture plastered on the side of it ... the black outlines on all the textures when you're standing
// in the nature biomes"): photographs in place of drawings; a beam's grain runs along the beam and its sawn end shows rings; boards
// that fit the thing they cover; leaves without a dark rim.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/photos.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// `parts` joined as a town joins them, seen square on from `dir` (a unit vector from the thing to the eye) by a camera `W` by `H`
// metres round `at`, at `ppm` pixels a metre, under a plain sky and a sun behind the eye's shoulder. `o.merge`: joined as a building of your own is
const HELP = `(() => {
  const T = THREE, R = realmstead;
  window.__shot = (obj, dir, up, W, H, ppm) => {
    const S = new T.Scene(), D = new T.Vector3(...dir), U = new T.Vector3(...up); S.add(obj); obj.frustumCulled = false; obj.updateMatrixWorld(true);
    S.add(new T.HemisphereLight(0xffffff, 0xffffff, 0.7)); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.copy(D).multiplyScalar(12).addScaledVector(U, 5); S.add(sun); S.add(sun.target);
    const w = Math.round(W * ppm), h = Math.round(H * ppm), rt = new T.WebGLRenderTarget(w, h), cam = new T.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 60);
    cam.position.copy(D).multiplyScalar(20); cam.up.copy(U); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    const r = R.renderer, cut = __E('SEE'), n0 = cut.n.value, r0 = cut.r.value; cut.n.value = 0; cut.r.value = 0; const px = new Uint8Array(w * h * 4);
    r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(true, true, true); r.render(S, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); cut.n.value = n0; cut.r.value = r0; rt.dispose();
    return { w, h, px };
  };
  window.__thing = (parts, dir, up, W, H, ppm, o = {}) => {
    const P = parts.map(p => ({ g: p.g, c: p.c, surf: p.surf, m: new T.Matrix4().multiplyMatrices(p.r || new T.Matrix4(), new T.Matrix4().makeScale(...p.s)).setPosition(...(p.at || [0, 0, 0])) }));
    const g = o.merge ? __E('merge')(P) : __E('mergeIdx')(P), m = new T.Mesh(g, o.merge ? __E('toonMat')({ vertexColors: true }) : __E('cityMat')), s = __shot(m, dir, up, W, H, ppm); g.dispose(); return s;
  };
  window.__lum = (px, o) => px[o] * 0.3 + px[o + 1] * 0.6 + px[o + 2] * 0.1;
  // the brightness of a middle window of a shot (a by b of it), and how much it changes from one place to the next across and up it
  window.__grain = (s, a, b, d = 3) => { const x0 = Math.round(s.w * (1 - a) / 2), x1 = s.w - x0 - d, y0 = Math.round(s.h * (1 - b) / 2), y1 = s.h - y0 - d; let u = 0, v = 0, n = 0, m = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * s.w + x) * 4, l = __lum(s.px, o); u += Math.abs(__lum(s.px, o + d * 4) - l); v += Math.abs(__lum(s.px, o + d * s.w * 4) - l); m += l; n++; }
    return { across: u / n, up: v / n, mean: m / n }; };
  window.__cols = s => { const L = []; for (let x = 0; x < s.w; x++) { let t = 0; for (let y = 0; y < s.h; y++) t += __lum(s.px, (y * s.w + x) * 4); L.push(t / s.h); } return L; };
  window.__rows = s => { const L = []; for (let y = 0; y < s.h; y++) { let t = 0; for (let x = 0; x < s.w; x++) t += __lum(s.px, (y * s.w + x) * 4); L.push(t / s.w); } return L; };
  // lines darker than what stands on either side of them, w pixels off
  window.__lines = (L, w, k) => { const out = []; for (let i = w; i < L.length - w; i++) { const a = L[i - w], b = L[i + w]; if (L[i] < Math.min(a, b) * k && L[i] <= L[i - 1] && L[i] < L[i + 1]) { if (!out.length || i - out[out.length - 1] > w) out.push(i); } } return out; };
  window.__med = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
  window.__pic = async (u) => { const b = await createImageBitmap(await (await fetch('art/' + u)).blob()), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); return { w: b.width, h: b.height, d: g.getImageData(0, 0, b.width, b.height).data }; };
  __real.setTimeout; const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
})()`;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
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
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
  await page.evaluate(h => { eval(h); }, HELP);
});
after(async () => { if (browser) await browser.close(); });

test('no leaf has a dark rim: its colour runs out past its edge in every picture', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => {
    const C = await __pic('leaf.jpg'), A = await __pic('leafa.jpg'), S = C.w, n = Math.round(C.h / S), out = [];
    // seen from a little way off a leaf is drawn from a smaller picture, eight places in one: there its rim takes in what lies outside it
    for (let k = 0; k < n; k++) { let q = 0, m = 0; const o = k * S * S;
      for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x += 8) { let c = 0, ca = 0, al = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const p = (o + (y + j) * S + x + i) * 4, a = A.d[p] / 255, l = __lum(C.d, p); c += l; ca += l * a; al += a; }
        if (al < 16 || al > 48) continue; q += Math.min(1.25, (c / 64) / Math.max(4, ca / al)); m++; }
      out.push(m > 20 ? +(q / m).toFixed(2) : null); }
    return out;
  });
  console.log('rim against leaf', J(r));
  assert.ok(r.length >= 13 && r.filter(v => v !== null).length >= 10, 'the leaf pictures were read: ' + J(r));
  assert.ok(r.every(v => v === null || v > 0.88), 'a leaf\'s rim is as bright as the leaf: ' + J(r));
});

test('seventeen surfaces, each picture\'s mean as the shader is told it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => {
    const T = __E('TEXU'), mean = T.tMean.value.map(v => v.toArray()), out = { deep: T.tA.value.image.depth, deepN: T.tN.value.image.depth, n: mean.length, off: [] }, lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; let k = 0;
    for (const f of ['ground0.webp', 'ground1.webp', 'ground2.webp']) { let P; try { P = await __pic(f); } catch (e) { out.off.push([f, 'none']); continue; } const n = Math.round(P.h / P.w);
      for (let i = 0; i < n; i++, k++) { const s = [0, 0, 0]; let c = 0; for (let y = 0; y < P.w; y += 3) for (let x = 0; x < P.w; x += 3) { const o = ((i * P.w + y) * P.w + x) * 4; for (let q = 0; q < 3; q++) s[q] += lin(P.d[o + q]); c++; } if (!mean[k]) continue; const lm = a => a[0] * 0.28 + a[1] * 0.62 + a[2] * 0.1, d = lm(s.map(v => v / c)) / lm(mean[k]); if (Math.abs(d - 1) > 0.1) out.off.push([k, +d.toFixed(2)]); } }
    return out;
  });
  console.log('surfaces', J(r));
  assert.deepEqual([r.deep, r.deepN, r.n], [17, 17, 17], 'seventeen pictures, their bumps and their means: ' + J(r));
  assert.deepEqual(r.off, [], 'each mean is its picture\'s, to a tenth: ' + J(r));
});

test('a beam\'s grain runs along the beam, whichever way it lies, and rings show where it was sawn', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const T = THREE, box = __E('CGEO').box, out = { side: [], end: [], own: [] };
    for (const merge of [false, true]) for (const a of [0, 0.6, 1.571, 2.4]) {
      const d = [Math.cos(a), 0, -Math.sin(a)], p = { g: box, c: '#8a6a48', surf: 2, r: new T.Matrix4().makeRotationY(a), s: [2.2, 0.22, 0.22], at: [0, 0, 0] };
      // from above, the picture turned so the beam lies across it
      const top = __grain(__thing([p], [0, 1, 0], [-d[2], 0, d[0]], 1.6, 0.18, 260, { merge }), 0.98, 0.9), end = __grain(__thing([p], d, [0, 1, 0], 0.2, 0.2, 700, { merge }), 0.94, 0.94, 6);
      out.side.push(+(top.up / top.across).toFixed(2)); out.end.push(+(end.up / end.across).toFixed(2));
    }
    // two beams side by side are two pieces of wood: their grain differs
    const two = [-1, 1].map(s => ({ g: box, c: '#8a6a48', surf: 2, s: [2.2, 0.2, 0.2], at: [0, 0, s * 0.1] })), S = [-0.1, 0.1].map(z => { const s = __thing(two, [0, 1, 0], [0, 0, -1], 2, 0.4, 200), L = []; const y = Math.round((0.2 - z) * 200); for (let x = 0; x < s.w; x++) L.push(__lum(s.px, ((s.h - y) * s.w + x) * 4)); return L; });
    const mean = L => L.reduce((a, b) => a + b, 0) / L.length, [A, B] = S, ma = mean(A), mb = mean(B); let ab = 0, aa = 0, bb = 0; for (let i = 0; i < A.length; i++) { ab += (A[i] - ma) * (B[i] - mb); aa += (A[i] - ma) ** 2; bb += (B[i] - mb) ** 2; } out.same = +(ab / Math.sqrt(aa * bb + 1e-9)).toFixed(2);
    return out;
  });
  console.log('beams', J(r));
  assert.ok(r.side.every(v => v > 1.5), 'the grain runs along it (change across the beam against change along it): ' + J(r));
  assert.ok(r.end.every(v => v > 0.6 && v < 1.67), 'a sawn end shows rings, not stripes: ' + J(r));
  assert.ok(Math.abs(r.same) < 0.6, 'two beams are two pieces of wood: ' + J(r));
  assert.deepEqual(errors, []);
});

test('boards fit what they cover: a whole number of them to a floor, none across a post; a barrel has its staves', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const box = __E('CGEO').box, cyl = __E('CGEO').cyl, out = { post: [], floors: [] };
    for (let i = 0; i < 6; i++) { const s = __thing([{ g: box, c: '#8a6a48', surf: 2, s: [0.15, 2.4, 0.15], at: [i * 0.047, 0, 0] }], [0, 0, 1], [0, 1, 0], 0.8, 1.6, 200), L = []; // (its own columns)
      const C = __cols(s), on = C.map((v, k) => [v, k]).filter(q => q[0] > 25).map(q => q[1]), M = C.slice(on[0] + 3, on[on.length - 1] - 2); out.post.push(+(Math.min(...M) / __med(M)).toFixed(2)); }
    for (const [w, d] of [[5.3, 3.1], [4.1, 1.7], [1.9, 0.62]]) { const s = __thing([{ g: box, c: '#a8865a', surf: 2, s: [w, 0.12, d], at: [0.31, 0, 0] }], [0, 1, 0], [0, 0, -1], 1.2, d - 0.004, 260), L = __rows(s), ln = __lines(L, 5, 0.93).map(v => v / 260), n = ln.length + 1, b = d / n;
      out.floors.push({ d, n, board: +b.toFixed(3), off: +Math.max(...ln.map((v, i) => Math.abs(v - (i + 1) * b)), 0).toFixed(3) }); }
    const s = __thing([{ g: cyl, c: '#8a6040', surf: 2, s: [0.36, 0.9, 0.36] }], [0, 0, 1], [0, 1, 0], 0.7, 0.7, 400); out.staves = __lines(__cols(s), 4, 0.94).length;
    const q = __thing([{ g: cyl, c: '#8a6040', surf: 2, s: [0.07, 0.9, 0.07] }], [0, 0, 1], [0, 1, 0], 0.12, 0.7, 700); out.leg = __lines(__cols(q), 6, 0.9).length;
    return out;
  });
  console.log('boards', J(r));
  assert.ok(r.post.every(v => v > 0.72), 'no gap between boards runs down a post: ' + J(r));
  for (const f of r.floors) { assert.ok(f.board > 0.15 && f.board < 0.36, 'boards a hand and a half wide: ' + J(f)); assert.ok(f.off < 0.02, 'whole boards, edge to edge: ' + J(f)); }
  assert.ok(r.staves >= 5, 'a barrel\'s staves: ' + r.staves); assert.equal(r.leg, 0, 'a table leg is one piece');
  assert.deepEqual(errors, []);
});

test('a log is a tree cut down: bark round it, pale rings at its ends', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const T = THREE, cyl = __E('CGEO').cyl, lie = new T.Matrix4().makeRotationZ(Math.PI / 2), out = {};
    const p = { g: cyl, c: '#7a5f45', surf: 2.25, r: lie, s: [0.2, 1.6, 0.2] }, side = __grain(__thing([p], [0, 0, 1], [0, 1, 0], 1.4, 0.24, 260), 0.96, 0.9), end = __grain(__thing([p], [1, 0, 0], [0, 1, 0], 0.27, 0.27, 700), 0.9, 0.9, 6);
    out.cut = +(end.mean / side.mean).toFixed(2); out.ring = +(end.up / end.across).toFixed(2);
    // the fallen log in the wild: the points of its ends lie on a ring picture
    const G = __E('GEO').log, F = G.attributes.fl, U = G.attributes.uv; let n = 0, far = 0; if (F) for (let i = 0; i < F.count; i++) if (F.getX(i) > 22.5 && F.getX(i) < 23.5) { n++; far = Math.max(far, Math.hypot(U.getX(i) - 0.5, U.getY(i) - 0.5)); } out.ends = n; out.far = +far.toFixed(2);
    return out;
  });
  console.log('log', J(r));
  assert.ok(r.cut > 1.25, 'its cut end is paler than its bark: ' + J(r));
  assert.ok(r.ring > 0.6 && r.ring < 1.67, 'and shows rings: ' + J(r));
  assert.ok(r.ends >= 16 && r.far > 0.4 && r.far <= 0.5, 'the fallen log in the wild has its cut ends: ' + J(r));
  assert.deepEqual(errors, []);
});

test('leaves deep in a bush are in shade, not black', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const T = THREE, out = {}; const mat = __E('floraMat');
    // a card of broad leaves, out in the open and deep in the crown
    const card = y => { const g = new T.PlaneGeometry(1, 1), n = 4, f = new Float32Array(16); for (let i = 0; i < n; i++) { f[i * 4] = 0; f[i * 4 + 1] = y; f[i * 4 + 2] = 1; } g.setAttribute('fl', new T.BufferAttribute(f, 4)); const m = new T.Mesh(g, mat.clone()); m.material.onBeforeCompile = mat.onBeforeCompile; m.material.customProgramCacheKey = mat.customProgramCacheKey; m.material.color.set('#5f8a3a');
      const s = __shot(m, [0, 0, 1], [0, 1, 0], 1, 1, 200), L = []; for (let i = 0; i < s.w * s.h; i++) if (s.px[i * 4 + 3] > 200) L.push(__lum(s.px, i * 4)); return { n: L.length, m: L.length ? __med(L) : 0 }; };
    const a = card(1), b = card(0.15); out.n = [a.n, b.n]; out.k = +(b.m / a.m).toFixed(2); return out;
  });
  console.log('leaves', J(r));
  assert.ok(r.n[0] > 4000 && r.n[1] > 4000, 'the leaves were drawn: ' + J(r));
  assert.ok(r.k > 0.6, 'deep leaves against open ones: ' + J(r));
  assert.deepEqual(errors, []);
});
