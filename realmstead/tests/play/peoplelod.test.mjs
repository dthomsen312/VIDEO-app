// The artist's people drawn with fewer triangles where the eye cannot tell (the owner, 20 December: "It's literally
// unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). A body (18,800 to 31,600
// triangles) was drawn whole at every distance: in the nearest town of seed 4242 the people were 141,000 of the picture's
// 712,000 triangles, a townsperson 15 m off some 50 pixels tall. Each body has two simpler levels, over its own corners, and a
// model is drawn at the simplest whose error comes to at most a pixel at its distance; the shadow picture takes the simplest
// under three quarters of its texel.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/peoplelod.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript({ path: INIT });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
});
after(async () => { if (browser) await browser.close(); });

test('each body has two simpler levels over its own corners, its parts in order, at most about a quarter and a fifth of its triangles, within their errors', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, out = {};
    // the people pack is unpacked at the first model; on the title it may not be yet
    if (!R.PEOPLE || !window.PEOPLE_PACK) return { none: 'no pack' };
    if (R.pplInit) R.pplInit();
    const bodies = R.PEOPLE; if (!bodies.ready) return { none: 'the people pack not unpacked' };
    for (const [k, B] of Object.entries(bodies.bodies)) {
      if (!B.lod) { out[k] = { none: true }; continue; }
      const G0 = B.geo, P = G0.attributes.position.array, nv = G0.attributes.position.count, I0 = G0.index.array;
      const lv = B.lod.map((G, l) => {
        const I = G.index.array; let max = 0; for (let i = 0; i < I.length; i++) if (I[i] > max) max = I[i];
        const same = G.attributes.position === G0.attributes.position && G.attributes.skinIndex === G0.attributes.skinIndex && G.attributes.skinWeight === G0.attributes.skinWeight && G.attributes.uv === G0.attributes.uv;
        const parts = G.groups.map((g, i) => ({ s: g.start, c: g.count, mi: g.materialIndex, ok: g.materialIndex === i && (i === 0 ? g.start === 0 : g.start === G.groups[i - 1].start + G.groups[i - 1].count) }));
        // how far the body as made strays from this level: every third corner of each part, to the nearest triangle of the
        // same part at this level (point to triangle, exact)
        let worst = 0, n = 0; const ds = [];
        if (l > 0) for (let gi = 0; gi < G0.groups.length; gi++) {
          const g0 = G0.groups[gi], g = G.groups[gi], tri = I.subarray(g.start, g.start + g.count);
          const seen = new Set();
          for (let q = g0.start; q < g0.start + g0.count; q++) { const v = I0[q]; if (seen.has(v)) continue; seen.add(v); if (seen.size % 3) continue;
            const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2]; let best = Infinity;
            for (let t = 0; t < tri.length; t += 3) {
              const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3;
              const ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b] - ax, by = P[b + 1] - ay, bz = P[b + 2] - az, cx = P[c] - ax, cy = P[c + 1] - ay, cz = P[c + 2] - az, qx = px - ax, qy = py - ay, qz = pz - az;
              // closest point on the triangle (Ericson's)
              const d1 = bx * qx + by * qy + bz * qz, d2 = cx * qx + cy * qy + cz * qz; let u, w;
              if (d1 <= 0 && d2 <= 0) { u = 0; w = 0; } else {
                const bpx = qx - bx, bpy = qy - by, bpz = qz - bz, d3 = bx * bpx + by * bpy + bz * bpz, d4 = cx * bpx + cy * bpy + cz * bpz;
                if (d3 >= 0 && d4 <= d3) { u = 1; w = 0; } else {
                  const vc = d1 * d4 - d3 * d2;
                  if (vc <= 0 && d1 >= 0 && d3 <= 0) { u = d1 / (d1 - d3); w = 0; } else {
                    const cpx = qx - cx, cpy = qy - cy, cpz = qz - cz, d5 = bx * cpx + by * cpy + bz * cpz, d6 = cx * cpx + cy * cpy + cz * cpz;
                    if (d6 >= 0 && d5 <= d6) { u = 0; w = 1; } else {
                      const vb = d5 * d2 - d1 * d6;
                      if (vb <= 0 && d2 >= 0 && d6 <= 0) { u = 0; w = d2 / (d2 - d6); } else {
                        const va = d3 * d6 - d5 * d4;
                        if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); u = 1 - w; } else { const dn = 1 / (va + vb + vc); u = vb * dn; w = vc * dn; }
                      } } } } }
              const ex = qx - u * bx - w * cx, ey = qy - u * by - w * cy, ez = qz - u * bz - w * cz, d = ex * ex + ey * ey + ez * ez; if (d < best) best = d;
            }
            best = Math.sqrt(best); ds.push(best); n++; if (best > worst) worst = best; }
        }
        ds.sort((a, b) => a - b);
        return { tris: I.length / 3, max, same, parts: parts.every(p => p.ok) && parts.length === G0.groups.length, e: B.lodE[l], worst: +worst.toFixed(4), p99: ds.length ? +ds[Math.floor(ds.length * 0.99)].toFixed(4) : 0, n };
      });
      out[k] = { nv, lv };
    }
    return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, String(r.none));
  for (const [k, b] of Object.entries(r)) {
    assert.ok(!b.none && b.lv.length === 3, k + ': two simpler levels');
    const [L0, L1, L2] = b.lv;
    for (const L of [L1, L2]) {
      assert.ok(L.same, k + ': the body\'s own corners, skin and pictures');
      assert.ok(L.max < b.nv, k + ': indices within its corners');
      assert.ok(L.parts, k + ': its parts in the body\'s order, one after another');
    }
    // (the ranger's coat, 25,000 triangles of folds, goes no lower than a fifth within 3 cm; the others to an eighth)
    assert.ok(L1.tris <= L0.tris * 0.32 && L2.tris <= L0.tris * 0.2 && L2.tris < L1.tris * 0.7, k + ': at most about a quarter and a fifth of the triangles: ' + JSON.stringify(b.lv.map(l => l.tris)));
    assert.ok(L1.e <= 0.008 && L2.e <= 0.031, k + ': within 0.8 and 3.1 cm: ' + JSON.stringify([L1.e, L2.e]));
    // the body as made strays from each level by no more than about its error (the simplifier's measure is not the
    // distance itself: a corner may stray a little more, the bulk well inside it)
    assert.ok(L1.p99 <= L1.e && L2.p99 <= L2.e, k + ': 99% of the corners within the error: ' + JSON.stringify([L1, L2].map(l => [l.p99, l.e])));
    assert.ok(L1.worst <= L1.e * 2.5 && L2.worst <= L2.e * 2.5, k + ': no corner past two and a half times it: ' + JSON.stringify([L1, L2].map(l => [l.worst, l.e])));
  }
  assert.deepEqual(errors, []);
});

test('in a town each model is drawn at the simplest level within a pixel at its distance, the picture the same but for a few pixels', { timeout: 900000 }, async () => {
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await page.evaluate(() => { const R = realmstead, P = R.player; window.__noDraw = true; __pump(5); R.INTRO.on = false;
    let best = null, bd = 1e9; for (const c of R.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 6; P.z = best.z + 6; Object.assign(R.cam, { dist: 8, pitch: 0.32 }); __pump(240, 16.7); });
  let drawn = 0, whole = 0, persons = 0;
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(yaw => {
      const R = realmstead, T = THREE, rd = R.renderer, gl = rd.getContext(), cam = R.camera, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      R.setTime(Math.floor(R.time) + 0.2); const wt = R.weather; wt.kind = 'clear'; wt.until = R.time + 1; wt.amt = 0; R.cam.yaw = yaw; window.__noDraw = true; __pump(3, 16.7); window.__noDraw = false;
      if (!R.PLOD) return { none: true };
      // the picture's triangles for each model, and the picture itself
      const shot = on => { R.PLOD.on = on; R.pplLodTick(); const tr = new Map(), ob = rd.renderBufferDirect; let inSh = false; const SM = rd.shadowMap, so = SM.render;
        SM.render = function (...a) { inSh = true; try { return so.apply(this, a); } finally { inSh = false; } };
        rd.renderBufferDirect = function (c, s, geo, mat, obj, grp) { if (!inSh && obj.isSkinnedMesh) tr.set(obj, (tr.get(obj) || 0) + Math.round(Math.min(geo.index.count, grp ? grp.count : Infinity) / 3)); return ob.apply(this, arguments); };
        try { SM.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, cam); } finally { rd.renderBufferDirect = ob; SM.render = so; }
        const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return { b, tr }; };
      const A = shot(true), B = shot(false); R.PLOD.on = true; R.pplLodTick();
      const k = h * cam.zoom / (2 * Math.tan(cam.fov * Math.PI / 360)), v = new T.Vector3();
      const models = R.PPL_POOL.filter(f => f.m && f.g.visible && f.mesh.visible).map(f => {
        const M = f.mesh, Bd = f.model.B, s = M.scale.x, c = new T.Vector3(f.g.position.x, f.g.position.y + 0.9 * s, f.g.position.z), d = Math.max(0.1, c.distanceTo(cam.position) - 0.5);
        // the simplest level within a pixel here (or one finer, by the margin that keeps it from switching to and fro)
        let want = 0; for (let l = Bd.lod.length - 1; l > 0; l--) if (Bd.lodE[l] * s * k / d <= 1) { want = l; break; }
        // its box on the screen, and the pixels in it that differ between the two pictures (by over 48 of 255)
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const [dx, dy, dz] of [[-0.5, -0.95, -0.5], [0.5, -0.95, -0.5], [-0.5, 0.95, -0.5], [0.5, 0.95, -0.5], [-0.5, -0.95, 0.5], [0.5, -0.95, 0.5], [-0.5, 0.95, 0.5], [0.5, 0.95, 0.5]]) {
          v.set(c.x + dx * s, c.y + dy * s, c.z + dz * s).project(cam); if (v.z > 1) continue; const px = (v.x * 0.5 + 0.5) * w, py = (v.y * 0.5 + 0.5) * h; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
        x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w - 1, Math.ceil(x1)); y1 = Math.min(h - 1, Math.ceil(y1));
        let area = 0, diff = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * w + x) * 4; area++; if (Math.abs(A.b[i] - B.b[i]) > 48 || Math.abs(A.b[i + 1] - B.b[i + 1]) > 48 || Math.abs(A.b[i + 2] - B.b[i + 2]) > 48) diff++; }
        return { key: f.key, d: +d.toFixed(1), level: f.lodL, want, tris: A.tr.get(M) || 0, whole: B.tr.get(M) || 0, area: x1 >= x0 && y1 >= y0 ? area : 0, diff };
      });
      let all = 0; for (let i = 0; i < A.b.length; i += 4) if (Math.abs(A.b[i] - B.b[i]) > 48 || Math.abs(A.b[i + 1] - B.b[i + 1]) > 48 || Math.abs(A.b[i + 2] - B.b[i + 2]) > 48) all++;
      return { w, h, all, models };
    }, yaw);
    console.log(JSON.stringify({ yaw, ...r }));
    assert.ok(!r.none, 'the simpler levels (realmstead.PLOD)');
    for (const m of r.models) {
      assert.ok(m.level === m.want || m.level === m.want - 1, 'drawn at the simplest level within a pixel: ' + JSON.stringify(m));
      if (m.whole) { drawn += m.tris; whole += m.whole; }
      if (m.area >= 200) { persons++; assert.ok(m.diff <= Math.max(6, m.area * 0.05), 'a person drawn simpler differs in at most 5% of its box (3 before edits204: skirts and aprons have longer edges): ' + JSON.stringify(m)); }
    }
    assert.ok(r.all <= r.w * r.h * 0.002, 'the picture differs in at most 0.2% of its pixels: ' + r.all);
  }
  console.log(JSON.stringify({ drawn, whole, share: +(drawn / whole).toFixed(2), persons }));
  assert.ok(whole > 0 && drawn <= whole * 0.5, `people in the picture: ${drawn} triangles where whole they are ${whole}`);
  assert.deepEqual(errors, []);
});
