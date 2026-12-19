// Houses read as one built whole (the owner, 19 December: "sometimes the walls of parts of buildings dont fit together
// seamlessly or as a larger totality. they feel like shapes put into the form of a house"). A home's gable, the
// triangle of wall under each end of its roof, is wall: in the wall's own plane and colour, not a roof-coloured end of
// the roof standing out past the wall beneath it.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/houses.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady, sleep } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
const SEED = 909;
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.length))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  await page.evaluate(() => { if (realmstead.INTRO) realmstead.INTRO.on = false; realmstead.cam.dist = 8; });
});
after(async () => { if (browser) await browser.close(); });

test('a home\'s gable is wall: in the plane and colour of the wall beneath it, not the roof\'s', { timeout: 600000 }, async () => {
  // Rays along each home's ridge, from 8 m out, at its gable (just above the top of its walls) and at the wall just
  // below: the gable is met where the wall is met, in a wall's colour and surface. The roof's own surfaces are tiled (4)
  // and thatch (5). A ray that meets something well short of the wall (a chimney, a neighbour) reads nothing.
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, out = [], d0 = c => Math.hypot(c.x - P.x, c.z - P.z);
    const towns = R.cities.filter(c => c.houses.some(h => h.kind === 'house' && !h.hall)).sort((a, b) => d0(a) - d0(b)).slice(0, 3);
    for (const c of towns) {
      P.x = c.x + 3; P.z = c.z + 3; P.y = R.groundAt(P.x, P.z) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30); R.scene.updateMatrixWorld(true);
      const town = []; R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid) town.push(o); });
      const ray = new THREE.Raycaster();
      for (const h of c.houses.filter(h => h.kind === 'house' && !h.hall).slice(0, 14)) {
        const jet = h.fl >= 2 && h.style === 'jetty', ow = jet ? h.w + 0.5 : h.w, od = jet ? h.d + 0.5 : h.d;
        const wh = h.fl >= 4 ? 11.4 : h.fl === 3 ? 8.6 : h.fl === 2 ? 5.8 : 3.0, rh = od * 0.55 + 0.4, cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0);
        for (const s of [-1, 1]) {
          // (local x across the front, z out of it; the ridge runs along x)
          const cast = (a, y) => { const lx = s * (ow / 2 + 8), o = new THREE.Vector3(h.x + lx * cs + a * sn, h.y + y, h.z - lx * sn + a * cs), d = new THREE.Vector3(-s * cs, 0, s * sn);
            ray.set(o, d); ray.far = 12; const k = ray.intersectObjects(town, false)[0]; if (!k) return null;
            const g = k.object.geometry, i = k.face.a, C = g.attributes.color, S = g.attributes.surf;
            return { d: +k.distance.toFixed(3), c: [C.getX(i), C.getY(i), C.getZ(i)].map(v => +v.toFixed(3)), s: S ? +S.getX(i).toFixed(1) : null }; };
          const wall = [-0.3, -0.2, 0, 0.2, 0.3].map(f => cast(f * od, wh - 0.45)).filter(k => k && Math.abs(k.d - 8) < 0.45);
          if (wall.length < 3) continue;
          const wd = wall.map(k => k.d).sort((a, b) => a - b)[wall.length >> 1];
          const key = k => k.c.join(','), n = {}; for (const k of wall) n[key(k)] = (n[key(k)] || 0) + 1;
          const wc = Object.keys(n).sort((a, b) => n[b] - n[a])[0].split(',').map(Number);
          const gab = [-0.22, -0.11, 0, 0.11, 0.22].map(f => cast(f * od, wh + rh * 0.22)).filter(k => k && k.d > wd - 0.5 && k.d < wd + 0.3);
          if (gab.length < 3) continue;
          out.push({ town: c.name, h: [Math.round(h.x), Math.round(h.z)], fl: h.fl, style: h.style, side: s, wd, wc, gab });
        }
      }
    }
    return out;
  });
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.02);
  const bad = r.filter(o => o.gab.some(k => Math.abs(k.d - o.wd) > 0.1 || k.s === 4 || k.s === 5 || !near(k.c, o.wc)));
  console.log('gables read', r.length, 'wrong', bad.length, JSON.stringify(bad.slice(0, 3)));
  assert.ok(r.length >= 8, 'too few gables seen clearly to judge: ' + r.length);
  assert.deepEqual(bad.map(o => [o.town, o.h, o.side, o.gab.map(k => [k.d - o.wd, k.s])]), [], 'gables that are not the wall beneath them');
  assert.deepEqual(errors, []);
});
