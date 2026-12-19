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

// (the owner, 19 December: "the staircases usually start at the wall with no space for the user to walk in the front of
// the staircase and then walk up it ... make sure it's not the case that the fireplace sits right behind the
// staircase") A home's stair has room before its foot to stand in and walk straight up from, and its hearth is not
// behind it (in line with it at the back wall, where the stair's top end stood before the fire).
test('a home\'s stair has room before its foot to walk straight up it, and no hearth behind it', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, G = R.HOUSE_G, HT = R.HT || 0.28, drew = window.__noDraw, out = [], hearths = new Map();
    window.__noDraw = true;
    const homes = []; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house' && h.fl >= 2 && !h.hall) homes.push([c, h]);
    // every home with a workbench, then the others, up to 24
    homes.sort((a, b) => !!b[1].bench - !!a[1].bench);
    for (const [c, h] of homes.slice(0, 24)) {
      const cs = Math.cos(h.ry), sn = Math.sin(h.ry), w = (lx, lz) => ({ x: h.x + lx * cs + lz * sn, z: h.z - lx * sn + lz * cs });
      const loc = (x, z) => { const dx = x - h.x, dz = z - h.z; return [dx * cs - dz * sn, dx * sn + dz * cs]; };
      const S = R.stairOf(h), mid = (S.x0 + S.x1) / 2;
      // the hearth, by the place one stands at it (its station, just before it), and the stair's foot
      if (!hearths.has(c)) hearths.set(c, R.cityStations(c).filter(s => s.kind === 'hearth'));
      const hs = hearths.get(c).map(s => loc(s.x, s.z)).find(([x, z]) => Math.abs(x) < h.w / 2 && Math.abs(z) < h.d / 2);
      const behind = !!hs && hs[0] + 0.72 > S.x0 && hs[0] - 0.72 < S.x1;
      // nothing else on the floor stands in the hearth or the workbench (boxes: [x, z, half-width, half-depth, bottom, top])
      const HB = R.houseWalls(h).filter(b => b.length >= 5 && b[4] === undefined), hit = (a, b) => Math.abs(a[0] - b[0]) < a[2] + b[2] - 0.01 && Math.abs(a[1] - b[1]) < a[3] + b[3] - 0.01;
      const hb = HB.find(b => Math.abs(b[1] + h.d / 2 - 0.62) < 0.01 && Math.abs(b[2] - 0.72) < 0.01), bb = h.bench ? HB.find(b => b[0] === h.benchX && Math.abs(b[2] - 0.75) < 0.01) : null;
      const clash = [hb, bb].filter(Boolean).flatMap(a => HB.filter(b => b !== a && hit(a, b)).map(b => b.slice(0, 4).map(v => +v.toFixed(2))));
      const A = w(mid, S.zb + 0.45), e = { x: A.x, z: A.z, y: h.y + 0.13, r: P.r || 0.4 }; R.pushOut(e, true);
      // stand before the foot and walk straight up
      P.x = A.x; P.z = A.z; P.y = h.y + 0.13; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; R.step(3, 1 / 30);
      const T = w(mid, S.zt + 0.4); R.keys.KeyW = true;
      for (let i = 0; i < 180 && P.y < h.y + G - 0.3; i++) { R.cam.yaw = Math.atan2(T.x - P.x, T.z - P.z); R.step(1, 1 / 30); }
      R.keys.KeyW = false;
      out.push({ at: [Math.round(h.x), Math.round(h.z)], fl: h.fl, d: +h.d.toFixed(2), room: +(h.d / 2 - HT - S.zb).toFixed(2), pushed: +Math.hypot(e.x - A.x, e.z - A.z).toFixed(2),
        up: P.y >= h.y + G - 0.3, stair: [S.x0, S.x1, S.zb, S.zt].map(v => +v.toFixed(2)), hearth: hs ? hs.map(v => +v.toFixed(2)) : null, behind, clash, bench: h.bench ? +h.benchX.toFixed(2) : null });
    }
    window.__noDraw = drew;
    return { n: homes.length, out };
  });
  console.log(JSON.stringify(r.out.slice(0, 3)));
  assert.ok(r.n >= 4, 'homes with an upper floor in this world: ' + r.n);
  const bad = r.out.filter(o => o.room < 0.85 || o.pushed > 0.05 || !o.up || !o.hearth || o.behind || o.clash.length);
  assert.deepEqual(bad, [], 'homes whose stair has no room before it, cannot be walked straight up, or has the hearth behind it: ' + JSON.stringify(bad.slice(0, 5)));
  assert.deepEqual(errors, []);
});
