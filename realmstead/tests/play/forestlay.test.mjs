// The forest laid out again only when it must (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy"). Every plant and stone of the land in view is drawn by kind and level of detail, all of them laid out afresh into one
// drawing per kind and level whenever the land in view changes (`forestSync`): about 1 ms of the game's work and about 1 MB sent
// to the graphics card each time. Timing every frame of a new world's first 20 s on seed 4242, walking with the camera turning
// slowly, the forest was laid out in a quarter of all frames, mostly every second frame: each time a square of land crossed the
// edge of the view, and each time a square near by had its own trees made though its far trees already stood in their places.
// Each test here pins down what the frame does, not how long it takes (a test of milliseconds passes or fails with the machine).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/forestlay.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
  await page.evaluate(() => __pump(120, 33));   // the first seconds of play: the land round the start still being made
  // what the page needs to say which squares of land are in the camera's view (the same rule as the game's: a square's
  // own trees while its sphere and 30 m more touch the view or it is within 50 m, a square's far trees while a sphere of
  // 0.8 of a square and 22 m more does), and whether a square's plants are in the forest's drawings
  await page.evaluate(() => {
    const T = THREE, fr = new T.Frustum(), pm = new T.Matrix4(), sp = new T.Sphere(), BARE = new Set(['dec', 'decB', 'decC', 'mapl', 'birch']);
    window.__inView = () => {
      const R = realmstead, cam = R.camera, out = [];
      pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
      for (const c of R.chunks.values()) {
        if (c.group) { sp.center.copy(c.center); sp.radius = c.radius + 30; const d = Math.hypot(c.center.x - cam.position.x, c.center.z - cam.position.z) - c.radius; if (fr.intersectsSphere(sp) || d < 50) out.push([c, 1]); }
        else if (c.farM && !c.farM.pend && c.center0) { sp.center.copy(c.center0); sp.radius = 48 * 0.8 + 22; if (fr.intersectsSphere(sp)) out.push([c, 2]); }
      }
      return out;
    };
    // each square in view: how many of the plants it would have drawn are in the forest's drawings (by where they stand)
    window.__drawnInView = () => {
      const R = realmstead, F = R.FOREST, bare = R.TEXU.uWin.value >= 0.5, have = new Set();
      for (const kk in F.m) { const m = F.m[kk]; if (!m || !m.visible) continue; const A = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) have.add(A[i * 16 + 12] + ',' + A[i * 16 + 14]); }
      const rows = [];
      for (const [c, how] of __inView()) {
        let want = 0, got = 0;
        if (how === 2) { const f = c.farM; for (let i = 0; i < f.n; i++) { const [a, b] = f.K[i]; if (!((a && !(bare && BARE.has(a))) || b)) continue; want++; if (have.has(f.M[i * 16 + 12] + ',' + f.M[i * 16 + 14])) got++; } }
        else for (const k in c.objCnt) { if (bare && BARE.has(k)) continue; const v = c.meshes[k], M = c.objM[k]; if (!v || !v.visible) continue;
          for (let i = 0; i < c.objCnt[k]; i++) { const o = i * 16; if (M[o + 5] === 0 && M[o] === 0 && M[o + 2] === 0) continue; want++; if (have.has(M[o + 12] + ',' + M[o + 14])) got++; } }
        rows.push({ cx: c.cx, cz: c.cz, how, want, got });
      }
      return rows;
    };
  });
});
after(async () => { if (browser) await browser.close(); });

// one frame at a time at 60 a second, walking at 4.5 m/s, the camera turning slowly with a sharp turn every 5 s; what each frame
// did, and every tenth frame (that was free to lay the forest out) whether each square in view had its plants drawn
async function walkTurn(frames) {
  const rows = [];
  for (let i = 0; i < frames; i += 60) {
    rows.push(...await page.evaluate(([i0, n]) => {
      const R = realmstead, P = R.player, F = R.FOREST, out = [];
      for (let j = 0; j < n; j++) {
        const fi = i0 + j;
        P.x += Math.cos(0.35) * 4.5 / 60; P.z += Math.sin(0.35) * 4.5 / 60; P.y = R.groundAt(P.x, P.z); P.vy = 0;
        R.cam.yaw += fi % 300 === 150 ? 1.2 : 0.002;
        const free = F.lastFr !== R.FARM.fr;   // the frame before did not lay the forest out, so this one may
        __pump(1, 16.7);
        const row = { fs: R.CHW.fs || '' };
        if (fi % 10 === 5 && free) { const sq = __drawnInView(); row.sq = sq.length; row.short = sq.filter(s => s.want >= 3 && s.got < s.want * 0.5); row.want = sq.reduce((s, q) => s + q.want, 0); row.got = sq.reduce((s, q) => s + q.got, 0); }
        out.push(row);
      }
      return out;
    }, [i, Math.min(60, frames - i)]));
  }
  return rows;
}

test('walking with the camera turning, the forest is laid out again in at most one frame in twelve, and every square in view is drawn', { timeout: 900000 }, async () => {
  const rows = await walkTurn(1200);
  const lay = rows.filter(r => r.fs), why = {}; for (const r of lay) why[r.fs] = (why[r.fs] || 0) + 1;
  let run = 0, longest = 0; for (const r of rows) { run = r.fs ? run + 1 : 0; longest = Math.max(longest, run); }
  const checked = rows.filter(r => r.sq !== undefined), short = checked.flatMap(r => r.short);
  const info = { frames: rows.length, layouts: lay.length, why, longest, checked: checked.length,
    squares: checked.reduce((s, r) => s + r.sq, 0), plants: checked.reduce((s, r) => s + r.want, 0), drawn: checked.reduce((s, r) => s + r.got, 0) };
  console.log('walk and turn', JSON.stringify(info));
  assert.ok(checked.length >= 60 && info.squares >= checked.length * 10, 'too few squares in view were checked: ' + JSON.stringify(info));
  assert.deepEqual(short.slice(0, 5), [], short.length + ' squares in view had under half their plants drawn: ' + JSON.stringify(info));
  assert.ok(longest <= 2, 'the forest was laid out ' + longest + ' frames running: ' + JSON.stringify(info));
  assert.ok(lay.length <= rows.length / 12, 'the forest was laid out again in ' + lay.length + ' of ' + rows.length + ' frames: ' + JSON.stringify(info));
  assert.deepEqual(errors, []);
});

// the land laid out past the edges of the view is drawn for nothing (the graphics card shades every triangle of it): looking
// eight ways, what is laid out is at most a third more triangles than the plants of the squares in view
test('looking eight ways, the forest laid out is at most a third more triangles than the plants in view', { timeout: 600000 }, async () => {
  const looks = await page.evaluate(() => {
    const R = realmstead, F = R.FOREST, out = [], bare = R.TEXU.uWin.value >= 0.5, BARE = new Set(['dec', 'decB', 'decC', 'mapl', 'birch']);
    const tri = kk => { const m = F.m[kk]; if (!m) return 0; const g = m.geometry; return (g.index ? g.index.count : g.attributes.position.count) / 3; };
    for (let k = 0; k < 8; k++) {
      R.cam.yaw = k * Math.PI / 4; __pump(3, 16.7); F.dirty = true; __pump(2, 16.7);
      let laid = 0; for (const kk in F.m) { const m = F.m[kk]; if (m && m.visible) laid += m.count * tri(kk); }
      let seen = 0;
      for (const [c, how] of __inView()) {
        if (how === 2) { const f = c.farM; for (let i = 0; i < f.n; i++) { const [a, b] = f.K[i]; if (a && !(bare && BARE.has(a))) seen += tri(a + 3); if (b) seen += tri(b + 3); } continue; }
        for (const kd in c.objCnt) { if (bare && BARE.has(kd)) continue; const v = c.meshes[kd], lv = c.lod && c.lod[kd]; if (!v || !v.visible || !lv) continue;
          const G = R.FLORA[kd] || R.GLOD[kd], nl = G ? G.length : 1; for (let i = 0; i < lv.length; i++) if (lv[i] >= 0) seen += tri(kd + Math.min(lv[i], nl - 1)); }
      }
      out.push({ yaw: +(k * 45).toFixed(0), laid: Math.round(laid), seen: Math.round(seen) });
    }
    return out;
  });
  const laid = looks.reduce((s, l) => s + l.laid, 0), seen = looks.reduce((s, l) => s + l.seen, 0);
  console.log('eight looks', JSON.stringify({ laid, seen, ratio: +(laid / seen).toFixed(3) }), JSON.stringify(looks));
  assert.ok(seen > 200000, 'too few plants in view: ' + JSON.stringify(looks));
  assert.ok(laid >= seen * 0.999, 'fewer triangles laid out than the plants in view have: ' + JSON.stringify(looks));
  assert.ok(laid <= seen * 4 / 3, 'the forest laid out ' + laid + ' triangles for ' + seen + ' in view: ' + JSON.stringify(looks));
  assert.deepEqual(errors, []);
});
