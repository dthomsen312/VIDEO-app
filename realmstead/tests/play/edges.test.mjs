// Edges without teeth (the owner's pictures of 28 December: window frames, doors and beams with saw-toothed edges, by night in a town). Each frame's small picture is
// laid on what was gathered before, moved as the view moved. How it moved was worked out from places in the world in single numbers: a mile from the world's middle
// those are half a dot of the canvas out, every frame, even for one who stands still, and so the picture crept, blurred and frayed. It is measured from the eye now.
// The places within a dot at which the frames are drawn never come round again, and while one stands still a strong edge is gathered for longer.
// About three minutes. Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/edges.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify, W = 640, H = 360, DPR = 1.8;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(async () => { window.__noDraw = true; __pump(5); const R = realmstead, E = __E, Q = R.QUAL, w = R.weather, rd = R.renderer, gl = rd.getContext(), P = R.player, PO = R.POST; R.INTRO.on = false; E('CAMV').always = true; R.cam.dist = 0.01; document.getElementById('hud').style.display = 'none';
    Q.block = 1e9; Q.wait = 1e9; Q.lvl = 5; Q.easy = Q.slow = Q.chk = 0; R.applyQuality(); w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; E('streetTick=()=>{}'); { const c = R.PAINTU.cloud.value; Object.defineProperty(c, 'z', { get: () => 0, set() {}, configurable: true }); }
    const depth = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: E('PV'), depthTest: false, depthWrite: false, glslVersion: THREE.GLSL3, fragmentShader: 'uniform highp sampler2D t; out highp vec4 o; void main(){ o=vec4(texelFetch(t,ivec2(gl_FragCoord.xy),0).x); }' });
    const half = h => { const e = h >> 10 & 31, m = h & 1023; return (h & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24); }, g = 1.32471795724474602596;
    const N = window.__N = { t: 0.3, at: null,
      stand: () => { const [x, z, y, p] = N.at; P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vx = P.vz = P.vy = 0; P.peakY = P.y; P.lpx = undefined; R.cam.yaw = P.face = y; R.cam.pitch = p; R.setTime(Math.floor(R.time) + N.t); },
      run: (n, draw, step) => { window.__noDraw = !draw; for (let i = 0; i < n; i++) { if (step) { N.at[0] += step[0]; N.at[1] += step[1]; N.at[2] += step[2] || 0; } N.stand(); __pump(1, 16.7); } window.__noDraw = true; },
      // d metres before a shop's plate, s to its side, looking at it
      before: (o, d, s, up) => { const a = o.h.ry, nx = Math.sin(a), nz = Math.cos(a), [px, pz, py] = o.pl, x = px + nx * d + nz * s, z = pz + nz * d - nx * s, y = R.groundAt(x, z) + 1.72; N.at = [x, z, Math.atan2(px - x, pz - z), -Math.atan2(py + (up || 0) - y, Math.hypot(px - x, pz - z))]; },
      // how the last frame took each drawn dot to have moved, in dots of the canvas, and how it did, worked out in doubles from its depth: the still things only
      moved: prev => { const W = PO.W, H = PO.H, a = new Uint32Array(W * H * 4), F = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), z = new Float32Array(W * H * 4), out = [], j = E('fxTAA').uniforms.jit.value, C = R.camera;
        rd.setRenderTarget(PO.s); gl.readPixels(0, 0, W, H, gl.RGBA_INTEGER, gl.UNSIGNED_INT, a); depth.uniforms.t.value = PO.rt.depthTexture; E('fxPass')(depth, F); rd.readRenderTargetPixels(F, 0, 0, W, H, z); rd.setRenderTarget(null); F.dispose();
        const Pj = C.projectionMatrix.clone(); Pj.elements[8] += j.x * 2 / W; Pj.elements[9] += j.y * 2 / H; const inv = new THREE.Matrix4().multiplyMatrices(Pj, C.matrixWorldInverse).invert().elements, pv = prev.elements;
        for (let y = 2; y < H - 2; y += 3) for (let x = 2; x < W - 2; x += 3) { const q = (y * W + x) * 4, k = a[q] >>> 26 & 3; if (k) continue; const mx = half((a[q] & 0x1fff) << 3), my = half((a[q] >>> 13 & 0x1fff) << 3); let zb = 2, bx = x, by = y; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const d = z[((y + v) * W + x + u) * 4]; if (d < zb) { zb = d; bx = x + u; by = y + v; } }
          if (zb > 0.99999) continue; const nx = (bx + 0.5) / W * 2 - 1, ny = (by + 0.5) / H * 2 - 1, nz = zb * 2 - 1, w = inv[3] * nx + inv[7] * ny + inv[11] * nz + inv[15], X = (inv[0] * nx + inv[4] * ny + inv[8] * nz + inv[12]) / w, Y = (inv[1] * nx + inv[5] * ny + inv[9] * nz + inv[13]) / w, Z = (inv[2] * nx + inv[6] * ny + inv[10] * nz + inv[14]) / w;
          const c = pv[3] * X + pv[7] * Y + pv[11] * Z + pv[15], px = (pv[0] * X + pv[4] * Y + pv[8] * Z + pv[12]) / c, py = (pv[1] * X + pv[5] * Y + pv[9] * Z + pv[13]) / c, ex = (px * 0.5 + 0.5 - (bx + 0.5 + j.x) / W) * PO.gW, ey = (py * 0.5 + 0.5 - (by + 0.5 + j.y) / H) * PO.gH; out.push([Math.hypot(mx - ex, my - ey), Math.hypot(ex, ey)]); }
        out.sort((p, q) => p[0] - q[0]); const n = out.length; return { n, half: +out[n >> 1][0].toFixed(3), most: +out[Math.floor(n * 0.98)][0].toFixed(3), by: +(out.reduce((s, o) => s + o[1], 0) / n).toFixed(2) }; },
      // the picture as it was gathered, and what it should be: sixty-four pictures drawn at the canvas's own size, each a part of a dot beside the last, and their mean
      byte: t => { const q = new THREE.WebGLRenderTarget(t.width, t.height, { depthBuffer: false }), F = E('fxCopy'), b = new Uint8Array(t.width * t.height * 4); F.uniforms.t.value = t.texture; E('fxPass')(F, q); rd.readRenderTargetPixels(q, 0, 0, t.width, t.height, b); q.dispose(); rd.setRenderTarget(null); return b; },
      // which dots of the canvas show something near that stands still, and nothing else round them
      near: () => { const W = PO.W, H = PO.H, w = PO.gW, h = PO.gH, a = new Uint32Array(W * H * 4), F = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), z = new Float32Array(W * H * 4), o = new Uint8Array(w * h); rd.setRenderTarget(PO.s); gl.readPixels(0, 0, W, H, gl.RGBA_INTEGER, gl.UNSIGNED_INT, a); depth.uniforms.t.value = PO.rt.depthTexture; E('fxPass')(depth, F); rd.readRenderTargetPixels(F, 0, 0, W, H, z); rd.setRenderTarget(null); F.dispose();
        const f = R.camera.far, n = R.camera.near, ok = (x, y) => { const q = (y * W + x) * 4, d = 2 * z[q] - 1; return !(a[q] >>> 26 & 3) && 2 * f * n / (f + n - d * (f - n)) < 40; }, m = new Uint8Array(W * H); for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { let g = 1; for (let v = -2; v < 3 && g; v++) for (let u = -2; u < 3 && g; u++) if (!ok(x + u, y + v)) g = 0; m[y * W + x] = g; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = m[Math.min(H - 1, Math.floor((y + 0.5) / h * H)) * W + Math.min(W - 1, Math.floor((x + 0.5) / w * W))]; return o; },
      grey: b => { const o = new Float32Array(b.length / 4); for (let i = 0; i < o.length; i++) o[i] = 0.3 * b[i * 4] + 0.59 * b[i * 4 + 1] + 0.11 * b[i * 4 + 2]; return o; },
      truth: n => { const w = PO.gW, h = PO.gH, pr = PO.pr, s = new Float32Array(w * h), C = R.camera, u = C.projectionMatrix, y = E('fxTAA'), G = PO.gather; N.run(1, true); PO.pr = rd.domElement.width / innerWidth; N.run(2, true); if (PO.W !== w || PO.H !== h) throw new Error('size ' + [PO.W, PO.H, w, h]);
        // (the frame's own place within a dot is laid over with one of ours)
        const cu = C.updateMatrixWorld; for (let i = 1; i <= n; i++) { const a = (0.5 + i / g) % 1 - 0.5, b = (0.5 + i / g / g) % 1 - 0.5, J0 = y.uniforms.jit.value, set = J0.set; J0.set = function (p, q) { u.elements[8] += (a - p) * 2 / PO.W; u.elements[9] += (b - q) * 2 / PO.H; return set.call(this, a, b); }; N.run(1, true); delete J0.set; const d = new Uint8Array(w * h * 4); rd.readRenderTargetPixels(PO.ldr, 0, 0, w, h, d); const e = N.grey(d); for (let k = 0; k < e.length; k++) s[k] += e[k] / n; }
        PO.pr = pr; N.run(1, true); rd.setRenderTarget(null); return s; },
      // the straight edges of the true picture, twenty-four dots long, near and still; in the other picture the same ones: how far each strays from a line (ragged) and from its place (beside), in dots
      lines: (A, T, M) => { const w = PO.gW, h = PO.gH, L = 24, out = [];
        const fit = x => { let a = 0, b = 0, c = 0; const n = x.length; for (let k = 0; k < n; k++) { a += x[k]; b += k * x[k]; c += k * k; } const m = (n - 1) / 2, s = (b - m * a) / (c - n * m * m), o = a / n - s * m; let e = 0; for (let k = 0; k < n; k++) e += (x[k] - o - s * k) ** 2; return Math.sqrt(e / n); };
        for (const level of [false, true]) { const U = level ? h : w, V = level ? w : h, at = (I, u, v) => level ? I[u * w + v] : I[v * w + u];
          const cross = (I, u0, v, mid, sg, r) => { let x = null, d = 1e9; for (let u = Math.max(1, Math.floor(u0 - r)); u <= Math.min(U - 3, u0 + r); u++) { const p = at(I, u, v), q = at(I, u + 1, v); if ((p - mid) * (q - mid) <= 0 && Math.sign(q - p) === sg) { const y = u + (mid - p) / (q - p); if (Math.abs(y - u0) < d) { d = Math.abs(y - u0); x = y; } } } return x; };
          for (let v0 = 4; v0 < V - L - 4; v0 += L) for (let u = 8; u < U - 8; u++) { const c = at(T, u + 4, v0) - at(T, u - 4, v0), g = (at(T, u + 4, v0) + at(T, u - 4, v0)) / 2; if (Math.abs(c) < 40 || (at(T, u, v0) - g) * (at(T, u + 1, v0) - g) > 0) continue; const sg = Math.sign(c), xs = [], ms = []; let x = u + 0.5;
            for (let k = 0; k < L; k++) { const q = Math.round(x), v = v0 + k; if (q < 8 || q > U - 8 || !(level ? M[q * w + v] : M[v * w + q])) break; const l = at(T, q - 4, v), n = at(T, q + 4, v); if ((n - l) * sg < 40) break; const y = cross(T, x, v, (l + n) / 2, sg, 1.6); if (y === null) break; xs.push(y); ms.push((l + n) / 2); x = k ? 2 * y - xs[k - 1] : y; if (Math.abs(x - y) > 1.2) break; }
            if (xs.length < L || fit(xs) > 0.12) continue; const xa = xs.map((y, k) => cross(A, y, v0 + k, ms[k], sg, 4)), lost = xa.filter(y => y === null).length; u += 5; if (lost > 6) { out.push([2, 2]); continue; } xa.forEach((y, k) => { if (y === null) xa[k] = xs[k] + 2; }); out.push([fit(xa), Math.abs(xa.reduce((s, y, k) => s + y - xs[k], 0) / L)]); } }
        const a = out.map(o => o[0]).sort((p, q) => p - q), b = out.map(o => o[1]).sort((p, q) => p - q), n = a.length; return { lines: n, ragged: +a[n >> 1].toFixed(3), worst: +a[Math.floor(n * 0.9)].toFixed(3), beside: +b[n >> 1].toFixed(3) }; },
      // and over all that is near: how far the one is from the other, how alike their fine detail is, how strong it is
      grade: (A, T, M) => { const w = PO.gW, h = PO.gH; let n = 0, e = 0, f = 0, ff = 0, gg = 0; for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) { const i = y * w + x; if (!M[i]) continue; n++; e += (A[i] - T[i]) ** 2; const a = 4 * A[i] - A[i - 1] - A[i + 1] - A[i - w] - A[i + w], b = 4 * T[i] - T[i - 1] - T[i + 1] - T[i - w] - T[i + w]; f += a * b; ff += a * a; gg += b * b; } return { near: +(n / w / h).toFixed(2), ...N.lines(A, T, M), off: +Math.sqrt(e / n).toFixed(2), like: +(f / Math.sqrt(ff * gg)).toFixed(3), fine: +Math.sqrt(ff / gg).toFixed(2) }; } };
    // a shop of the second town, a mile from the world's middle, whose plate hangs free before its front
    const c = R.cities[1]; N.at = [c.x, c.z, 0, 0]; for (let i = 0; i < 900 && !(i > 60 && c.mesh && !c.bare); i++) { N.run(1); if (i % 10 === 0) await new Promise(r => setTimeout(r, 5)); }
    const L = E('cityStations')(c).filter(s => s.kind === 'shop' && s.pl).map(s => ({ ...s, h: c.houses.filter(h => h.shop === s.shop).sort((p, q) => Math.hypot(p.x - s.x, p.z - s.z) - Math.hypot(q.x - s.x, q.z - s.z))[0] })).filter(s => s.h); N.pick = null;
    for (const o of L) { N.before(o, 7, 0); const [x, z] = N.at; if (c.houses.some(h => { const cs = Math.cos(h.ry), sn = Math.sin(h.ry), dx = x - h.x, dz = z - h.z; return Math.abs(dx * cs - dz * sn) < h.w / 2 + 1 && Math.abs(dx * sn + dz * cs) < h.d / 2 + 1; })) continue; N.run(30); if (R.plates().some(p => p.a === (o.name || E('SHOP_NAME')[o.shop]))) { N.pick = o; break; } } N.run(40); });
  });
after(async () => { if (browser) await browser.close(); });

test('a mile from the world’s middle the picture knows what stood still and how the rest moved, to a fraction of a dot', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, E = __E, R = realmstead, o = {}, one = st => { const v = E('_prevVP').clone(); N.run(1, true, st); return N.moved(v); }; if (!N.pick) return null; N.before(N.pick, 6.5, 1.5, 1.2); N.run(20); N.run(6, true); o.at = [Math.round(R.player.x), Math.round(R.player.z)]; o.size = [R.POST.W, R.POST.H, R.POST.gW, R.POST.gH]; o.still = one(); const a = N.at[2], st = [Math.cos(a) * 0.05, -Math.sin(a) * 0.05]; N.run(3, true, st); o.walk = one(st); o.turn = one([0, 0, 0.01]); return o; });
  console.log(J(r)); assert.ok(r && Math.abs(r.at[1]) > 1500, 'a shop far out: ' + J(r)); assert.ok(r.still.n > 2000 && r.still.most < 0.01, 'one who stands still: ' + J(r.still)); assert.ok(r.walk.by > 1 && r.walk.half < 0.02 && r.walk.most < 0.05, 'walking: ' + J(r.walk)); assert.ok(r.turn.by > 2 && r.turn.half < 0.05 && r.turn.most < 0.12, 'turning: ' + J(r.turn));
});

test('the edges of a house front are clean lines at a laptop’s picture size, standing and walking', { timeout: 500000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, PO = realmstead.POST, o = {}; if (!N.pick) return null; N.before(N.pick, 5, 1.5, -0.9); N.run(20); N.run(80, true); const a = N.grey(N.byte(PO.h0)), M = N.near(); N.run(7, true); const b = N.grey(N.byte(PO.h0)); const T = N.truth(64); o.still = N.grade(a, T, M); let q = 0, n = 0; for (let i = 0; i < a.length; i++) if (M[i]) { q += Math.abs(a[i] - b[i]); n++; } o.still.boil = +(q / n).toFixed(3);
    N.run(30, true); const y = N.at[2]; N.run(24, true, [Math.cos(y) * 0.05, -Math.sin(y) * 0.05]); const c = N.grey(N.byte(PO.h0)), K = N.near(); o.walk = N.grade(c, N.truth(48), K); return o; });
  console.log(J(r)); assert.ok(r && r.still.lines > 25 && r.walk.lines > 25, J(r)); assert.ok(r.still.ragged < 0.15 && r.still.worst < 0.35 && r.still.beside < 0.2, 'standing: ' + J(r.still)); assert.ok(r.still.off < 6 && r.still.like > 0.7, 'the picture it should be: ' + J(r.still)); assert.ok(r.walk.ragged < 0.25 && r.walk.worst < 0.5 && r.walk.off < 9, 'walking: ' + J(r.walk));
});

test('and what changes is seen at once: when the light goes down no old edge stands on', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, PO = R.POST, LK = R.LOOK, pic = () => N.grey(N.byte(PO.h0)); N.before(N.pick, 5, 1.5, -0.9); N.run(20); N.run(60, true); const M = N.near(), A = pic(), S = {}; const s = LK.sun, h = LK.hemi; LK.sun *= 0.6; LK.hemi *= 0.6; let k = 0; for (const n of [8, 32]) { N.run(n - k, true); k = n; S[n] = pic(); } PO.reset = true; N.run(60, true); const Z = pic(), out = {}; LK.sun = s; LK.hemi = h;
    for (const n of [8, 32]) { const v = []; for (let i = 0; i < Z.length; i++) if (M[i] && Math.abs(A[i] - Z[i]) > 25) v.push(Math.abs(S[n][i] - Z[i]) / Math.abs(A[i] - Z[i])); v.sort((a, b) => a - b); out[n] = [v.length, +v[v.length >> 1].toFixed(3), +v[Math.floor(v.length * 0.95)].toFixed(3)]; } return out; });
  console.log(J(r)); assert.ok(r[8][0] > 20000 && r[8][1] < 0.15, 'after eight frames: ' + J(r)); assert.ok(r[32][1] < 0.04 && r[32][2] < 0.2, 'after thirty-two: ' + J(r));
});

test('no error on the page', () => { assert.deepEqual(errors.filter(e => !/favicon|GL Driver|ERR_/.test(e)), []); });
