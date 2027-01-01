// A realm's fire as it is drawn. Its flames were cones of one flat colour each, paper triangles (seed 31337, the fire
// at -191,1022), and its flags flat boards swinging stiffly on their poles.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/fire.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 31337);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000);
  // late morning, clear; beside the lit fire of a realm nearest the start (tier 1 or more: its flags on poles)
  await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false; __pump(5);
    R.setTime(Math.floor(R.time) + 5 / 24); const w = R.weather;   // 11 in the morning (the hour is the day's share times 24, plus 6) w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
    const t = R.towers.filter(q => q.fac && q.tier >= 1 && q.fuel > 0).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    window.__fire = t; P.x = t.x + 9; P.z = t.z + 3; P.y = R.groundAt(P.x, P.z) + 0.05; P.vx = P.vz = P.vy = 0;
    for (let i = 0; i < 40; i++) __pump(2, 33);
  });
});
after(async () => { if (browser) await browser.close(); });

// draw the scene from a camera of our own, twice: as it is, and with `hide` hidden; the points that differ are the hidden
// thing's own, soft edges and all
const SHOOT = `(C, hide, show) => {
  const R = realmstead, gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
  const one = () => { R.renderer.setRenderTarget(null); R.renderer.clear(true, true, true); R.renderer.render(R.scene, C); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  const A = one(); for (const o of hide) o.visible = false; const B = one(); for (const o of hide) o.visible = true;
  return { W, H, A, B };
}`;

test('a realm\'s fire burns as fire, not paper cones: its flames not drawn in a few flat colours', { timeout: 300000 }, async () => {
  const r = await page.evaluate(SH => {
    const shoot = eval(SH), R = realmstead, T = THREE, t = window.__fire, f1 = t.flames[0], f2 = t.flames[1];
    if (!f1.visible) return { unlit: true };
    // the glow round the flames is not the flames: left out of both pictures
    const halo = f1.children.filter(c => c.userData.halo); for (const h of halo) h.visible = false;
    const c = new T.Vector3(); f1.getWorldPosition(c); const k = t.flameScale || 1;
    const C = R.camera.clone(); C.up.set(0, 1, 0);
    // (looked at from four sides, the one that shows the most of them: a post, a tent or rising ground may stand before the eye)
    let bins = new Map(), n = 0;
    for (const [u, v] of [[3.2, 1.2], [-3.2, 1.2], [1.2, -3.2], [-1.2, 3.2]]) { C.position.set(c.x + u * k, c.y + 0.1, c.z + v * k); C.lookAt(c); C.updateMatrixWorld(); const { W, H, A, B } = shoot(C, [f1, f2], []), m = new Map(); let q = 0;
      for (let i = 0; i < W * H; i++) { const o = i * 4; if (Math.abs(A[o] - B[o]) + Math.abs(A[o + 1] - B[o + 1]) + Math.abs(A[o + 2] - B[o + 2]) < 24) continue;
        q++; const key = (A[o] >> 4) * 256 + (A[o + 1] >> 4) * 16 + (A[o + 2] >> 4); m.set(key, (m.get(key) || 0) + 1); }
      if (q > n) { n = q; bins = m; } } for (const h of halo) h.visible = true;
    const top = [...bins.values()].sort((a, b) => b - a), top3 = (top[0] || 0) + (top[1] || 0) + (top[2] || 0);
    return { tier: t.tier, at: [Math.round(t.x), Math.round(t.z)], n, colours: bins.size, flat: +(top3 / Math.max(1, n)).toFixed(3) };
  }, SHOOT);
  console.log('flames', JSON.stringify(r));
  // (which realm's fire burns nearest the start is chance: a campfire's flames cover about 230 points of this small picture, a Hearth's about 410)
  assert.ok(!r.unlit && r.n > 150, 'a lit fire\'s flames were drawn (' + JSON.stringify(r) + ')');
  assert.ok(r.flat < 0.45, 'the flames drawn in a few flat colours: ' + Math.round(r.flat * 100) + '% of their points in their three commonest');
  assert.deepEqual(errors, []);
});

test('a realm\'s flag folds as cloth along its length, not a flat board (lit across its length, light and shade run along it)', { timeout: 300000 }, async () => {
  // (the cloth waves on the real clock and now and then hangs nearly flat for a moment, 11.5% against the 12% asked: looked at three times,
  // half a second apart. A board is flat every time)
  const look = () => page.evaluate(SH => {
    const shoot = eval(SH), R = realmstead, T = THREE, t = window.__fire;
    const fim = R.scene.children.find(o => o.isInstancedMesh && o.instanceMatrix && o.instanceMatrix.count === 3000 && o.count > 0);
    const sun = R.scene.children.find(o => o.isDirectionalLight && o.castShadow) || R.scene.children.find(o => o.isDirectionalLight);
    if (!fim || !sun || !t.flagDefs || !t.flagDefs.length) return { none: true, fim: !!fim, sun: !!sun };
    const d = t.flagDefs[0], want = new T.Vector3(t.x + d.x, t.y + d.y, t.z + d.z), M = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
    let bi = -1, bd = 1e9; for (let i = 0; i < fim.count; i++) { fim.getMatrixAt(i, M); p.setFromMatrixPosition(M); const dd = p.distanceTo(want); if (dd < bd) { bd = dd; bi = i; } }
    fim.getMatrixAt(bi, M); M.decompose(p, q, s);
    // the flag's middle (the cloth runs 1.6 m along x from the pole at scale 1), looked at square on from 3.2 m (at its
    // scale), the sun put low across it from its far end: a flat board takes one light all over, folds light and shade
    const ax = new T.Vector3(1, 0, 0).applyQuaternion(q), nz = new T.Vector3(0, 0, 1).applyQuaternion(q), mid = ax.clone().multiplyScalar(0.8 * s.x).add(p);
    const L = ax.clone().multiplyScalar(Math.cos(0.55)).addScaledVector(nz, Math.sin(0.55)).normalize();
    const sp = sun.position.clone(); sun.position.copy(sun.target.position).addScaledVector(L, 100); sun.updateMatrixWorld();
    const C = R.camera.clone(); C.position.copy(mid).addScaledVector(nz, 3.2 * s.x); C.up.set(0, 1, 0); C.lookAt(mid); C.updateMatrixWorld();
    let shot; try { shot = shoot(C, [fim], []); } finally { sun.position.copy(sp); sun.updateMatrixWorld(); }
    const { W, H, A, B } = shot; let n = 0, sm = 0, s2 = 0;
    for (let i = 0; i < W * H; i++) { const o = i * 4; if (Math.abs(A[o] - B[o]) + Math.abs(A[o + 1] - B[o + 1]) + Math.abs(A[o + 2] - B[o + 2]) < 24) continue; const l = A[o] + A[o + 1] + A[o + 2]; n++; sm += l; s2 += l * l; }
    const mean = sm / Math.max(1, n), sd = Math.sqrt(Math.max(0, s2 / Math.max(1, n) - mean * mean));
    return { off: +bd.toFixed(2), n, mean: Math.round(mean), cv: +(sd / Math.max(1, mean)).toFixed(3) };
  }, SHOOT);
  let r = null; for (let i = 0; i < 3; i++) { const q = await look(); if (!r || q.none || q.cv > r.cv) r = q; if (r.none || r.cv >= 0.12) break; await sleep(500); await page.evaluate(() => __pump(1)); }
  console.log('flag', JSON.stringify(r));
  assert.ok(!r.none && r.off < 0.3 && r.n > 2000, 'a flag of the fire was found and drawn (' + JSON.stringify(r) + ')');
  assert.ok(r.cv >= 0.12, 'lit across its length the flag takes one light all over (a flat board): its light varies by ' + Math.round(r.cv * 100) + '%');
  assert.deepEqual(errors, []);
});
