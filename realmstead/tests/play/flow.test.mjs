// Rivers flow (the owner, 20 December, the rendering list: "Flow map distortion ... Some of them are for water, some of
// them are for the way that water interacts once it meets still water"): a river's ripples run downstream with its
// current, at its pace, and where it runs out into still water its current runs on into it and dies away.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/flow.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, SPOT;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(800); await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
  // a wide, deep river near the start, running at 1.5 m/s or more
  SPOT = await page.evaluate(() => {
    const R = realmstead, s = R.spawn;
    for (let r = 20; r < 900; r += 6) for (let a = 0; a < Math.max(12, r / 3); a++) {
      const ang = a / Math.max(12, r / 3) * 6.283, x = s.x + Math.cos(ang) * r, z = s.z + Math.sin(ang) * r, f = R.riverFlow(x, z);
      if (!f || f.speed < 1.5 || R.groundAt(x, z) > -1.2) continue;
      let ok = true; for (let k = 0; k < 8 && ok; k++) { const b = k / 8 * 6.283; for (const d of [5, 9]) if (R.groundAt(x + Math.cos(b) * d, z + Math.sin(b) * d) > -0.6) ok = false; }
      if (ok) return { x, z, f };
    }
    return null;
  });
});
after(async () => { if (browser) await browser.close(); });

test("a river's ripples run downstream with its current, at its pace", { timeout: 600000 }, async () => {
  assert.ok(SPOT, 'a wide river near the start');
  const r = await page.evaluate(async sp => {
    const R = realmstead, P = R.player, gl = R.renderer.getContext(), M = R.WATR.mat;
    // the water drawn as its ripples alone (the slope of its surface as colour: no bed, bank or shade in the picture), by
    // its own last line swapped for that view while the test looks
    // (its fourth channel, how much of the water counts as moving by itself, left as the game has it: edits142)
    const END = /gl_FragColor=vec4\(sqrt\(max\(col,0\.0\)\),([0-9.]+)\); \}/, fs = M.fragmentShader;
    if (!END.test(fs)) return { noend: true };
    M.fragmentShader = fs.replace(END, 'gl_FragColor=vec4(N.x*1.6+0.5,N.z*1.6+0.5,0.5,$1); }'); M.needsUpdate = true;
    // you on the bank, the battle map's camera 10 m over the river
    let bx = sp.x, bz = sp.z; for (let d = 8; d < 80; d += 2) { const x = sp.x - sp.f.dz * d, z = sp.z + sp.f.dx * d; if (R.groundAt(x, z) > 0.5) { bx = x; bz = z; break; } }
    P.x = bx; P.z = bz; P.y = R.groundAt(bx, bz) + 0.05; P.vy = 0;
    for (let i = 0; i < 200; i++) { __pump(1, 16.7); if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
    Object.assign(R.BM, { open: true, cx: sp.x, cz: sp.z, h: 10 });
    // (the water's own clock set for each picture)
    const orig = R.renderer.render.bind(R.renderer);
    R.renderer.render = (sc, cam) => { if (sc === R.WATR.scene && window.__wt !== undefined) R.WATR.U.uT.value = window.__wt; return orig(sc, cam); };
    for (let i = 0; i < 30; i++) __pump(1, 16.7);
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const shot = t => { P.x = bx; P.z = bz; window.__wt = t; window.__noDraw = false; R.POST.reset = true; for (let i = 0; i < 2; i++) __pump(1, 16.7); window.__noDraw = true;
      const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    // the current as it shows on screen in 0.2 s, at the middle of the picture
    const T = THREE, cam = R.camera, ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(0, 0), cam);
    const tt = -ray.ray.origin.y / ray.ray.direction.y, p0 = ray.ray.origin.clone().addScaledVector(ray.ray.direction, tt);
    const p1 = p0.clone().add(new T.Vector3(sp.f.dx * sp.f.speed * 0.2, 0, sp.f.dz * sp.f.speed * 0.2)), s0 = p0.clone().project(cam), s1 = p1.clone().project(cam);
    const ex = (s1.x - s0.x) / 2 * W, ey = (s1.y - s0.y) / 2 * H;
    // for pictures 0.2 s apart (at four moments), the shift that best lays the second on the first, over the middle
    const x0 = Math.floor(W * 0.3), x1 = Math.floor(W * 0.7), y0 = Math.floor(H * 0.3), y1 = Math.floor(H * 0.7), out = [];
    for (const t of [100, 100.45, 101.1, 101.7]) {
      const A = shot(t), B = shot(t + 0.2); let best = null;
      for (let sy = -14; sy <= 14; sy++) for (let sx = -14; sx <= 14; sx++) { let e = 0, n = 0;
        for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const o = (y * W + x) * 4, o2 = ((y - sy) * W + x - sx) * 4; e += Math.abs(B[o] - A[o2]) + Math.abs(B[o + 1] - A[o2 + 1]); n++; }
        e /= n; if (!best || e < best.e) best = { sx, sy, e: +e.toFixed(2) }; }
      out.push(best);
    }
    R.renderer.render = orig; delete window.__wt; R.BM.open = false; M.fragmentShader = fs; M.needsUpdate = true;
    return { expect: [+ex.toFixed(1), +ey.toFixed(1)], best: out, speed: +sp.f.speed.toFixed(2) };
  }, SPOT);
  console.log(JSON.stringify(r));
  assert.ok(!r.noend, "the water shader's last line, to draw its ripples alone");
  const L = Math.hypot(r.expect[0], r.expect[1]);
  assert.ok(L >= 4, 'the current moves the water a few pixels in 0.2 s: ' + JSON.stringify(r));
  // (each pair: the ripples laid on themselves moved by the current's own step, give or take a third of it)
  const good = r.best.filter(b => Math.hypot(b.sx - r.expect[0], b.sy - r.expect[1]) <= Math.max(2, L / 3)).length;
  assert.ok(good >= 3, `the ripples move with the current (${good} of 4 pictures): ` + JSON.stringify(r));
});

// (edits142: the picture is gathered over frames, each frame laid on the ones before it; what moves by itself would be smoothed away)
test("a running river's ripples are as clear as with its water held still", { timeout: 600000 }, async () => {
  assert.ok(SPOT, 'a wide river near the start');
  const r = await page.evaluate(async sp => {
    const R = realmstead, P = R.player, gl = R.renderer.getContext(), Q = R.QUAL;
    let bx = sp.x, bz = sp.z; for (let d = 8; d < 80; d += 2) { const x = sp.x - sp.f.dz * d, z = sp.z + sp.f.dx * d; if (R.groundAt(x, z) > 0.5) { bx = x; bz = z; break; } }
    const orig = R.renderer.render.bind(R.renderer);
    R.renderer.render = (sc, cam) => { if (sc === R.WATR.scene && window.__wt !== undefined) R.WATR.U.uT.value = window.__wt; return orig(sc, cam); };
    Object.assign(R.BM, { open: true, cx: sp.x, cz: sp.z, h: 10 }); Q.lvl = 0; Q.block = 1e9; Q.clock = 0; R.applyQuality();
    R.setTime(Math.floor(R.time) + 0.3); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
    const hold = () => { P.x = bx; P.z = bz; P.y = R.groundAt(bx, bz) + 0.05; P.vy = 0; };
    for (let i = 0; i < 60; i++) { hold(); __pump(1, 16.7); }
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, x0 = Math.floor(W * 0.3), x1 = Math.floor(W * 0.7), y0 = Math.floor(H * 0.3), y1 = Math.floor(H * 0.7);
    const shot = at => { R.POST.reset = true; window.__noDraw = false; for (let i = 39; i >= 0; i--) { hold(); window.__wt = at(i); __pump(1, 16.7); } window.__noDraw = true;
      const px = new Uint8Array(W * H * 4), L = new Float32Array(W * H); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let i = 0; i < W * H; i++) L[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]; return L; };
    // how much the light changes from each pixel to the next, over the middle, and how far two pictures are apart
    const edge = L => { let e = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x; e += Math.abs(L[i] - L[i + 1]) + Math.abs(L[i] - L[i + W]); n++; } return e / n; };
    const diff = (A, B) => { let e = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x; e += Math.abs(A[i] - B[i]); n++; } return e / n; };
    const out = []; for (const t of [100, 101.1]) { const run = shot(i => t - i / 60), still = shot(() => t); out.push({ run: +edge(run).toFixed(2), still: +edge(still).toFixed(2), share: +(edge(run) / edge(still)).toFixed(3), apart: +diff(run, still).toFixed(2) }); }
    R.renderer.render = orig; delete window.__wt; R.BM.open = false; return out;
  }, SPOT);
  console.log(JSON.stringify(r));
  for (const o of r) assert.ok(o.still > 1 && o.share > 0.8, 'the running ripples keep their edges: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('where a river runs out into still water its current runs on into it and dies away; open still water has none', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, s = R.spawn, F = R.riverFlow, wet = (x, z) => R.heightAt(x, z) < -0.4;
    if (!R.FLOWM) return { none: true };
    // a river's mouth near the start: a river cell beside still water (water with no current)
    let m = null;
    for (let r = 30; r < 1500 && !m; r += 6) for (let a = 0; a < Math.max(12, r / 3) && !m; a++) {
      const ang = a / Math.max(12, r / 3) * 6.283, i = Math.floor((s.x + Math.cos(ang) * r) / 6), j = Math.floor((s.z + Math.sin(ang) * r) / 6), X = i * 6 + 3, Z = j * 6 + 3;
      if (!F(X, Z)) continue;
      for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X2 = X + a2 * 6, Z2 = Z + b2 * 6; if (wet(X2, Z2) && !F(X2, Z2)) { m = { i, j, i2: i + a2, j2: j + b2 }; break; } }
    }
    if (!m) return { nomouth: true };
    // open still water: water with no river within five cells
    let o = null;
    for (let r = 30; r < 2500 && !o; r += 12) for (let a = 0; a < Math.max(12, r / 6) && !o; a++) {
      const ang = a / Math.max(12, r / 6) * 6.283, i = Math.floor((s.x + Math.cos(ang) * r) / 6), j = Math.floor((s.z + Math.sin(ang) * r) / 6);
      let ok = true; for (let a2 = -5; a2 <= 5 && ok; a2++) for (let b2 = -5; b2 <= 5 && ok; b2++) { const X = (i + a2) * 6 + 3, Z = (j + b2) * 6 + 3; if (!wet(X, Z) || F(X, Z)) ok = false; }
      if (ok) o = { i, j };
    }
    const look = async c => { P.x = c.i * 6 + 3; P.z = c.j * 6 + 3 + 20; P.y = Math.max(R.groundAt(P.x, P.z), 0) + 0.05; P.vy = 0;
      for (let k = 0; k < 40; k++) { __pump(1, 16.7); if (k % 10 === 0) await new Promise(r => setTimeout(r, 0)); } };
    await look(m);
    const fr = F(m.i * 6 + 3, m.j * 6 + 3), riv = R.FLOWM.read(m.i, m.j), out = R.FLOWM.read(m.i2, m.j2);
    let open = null; if (o) { await look(o); open = R.FLOWM.read(o.i, o.j); }
    const r2 = v => Math.round(v * 100) / 100;
    return { mouth: [m.i, m.j], flow: [r2(fr.dx * fr.speed), r2(fr.dz * fr.speed)], riv, out, open };
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'the water knows the rivers\' flow round the camera (no flow map)');
  assert.ok(!r.nomouth, 'a river runs out into still water near the start');
  const near = (a, b, t) => Math.abs(a - b) <= t;
  assert.ok(r.riv && near(r.riv.vx, r.flow[0], 0.08) && near(r.riv.vz, r.flow[1], 0.08) && r.riv.river === 1, "the river's own cell carries its current: " + JSON.stringify(r));
  assert.ok(r.out && r.out.river > 0.3 && r.out.river < 0.7 && Math.hypot(r.out.vx, r.out.vz) > 0.1 && Math.hypot(r.out.vx, r.out.vz) < Math.hypot(r.flow[0], r.flow[1]) * 0.8 && r.out.water === 1,
    'the still water at its mouth carries the current on, weaker: ' + JSON.stringify(r));
  if (r.open) assert.ok(Math.hypot(r.open.vx, r.open.vz) < 0.05 && r.open.river === 0 && r.open.water === 1, 'open still water has no current: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
