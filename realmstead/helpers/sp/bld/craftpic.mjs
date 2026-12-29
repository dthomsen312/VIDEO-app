// two-storey homes whose craft now stands downstairs at the front right, and upstairs beside the stairwell
import { createRequire } from 'node:module';
const require = createRequire('/home/user/VIDEO-app/realmstead/tests/online/harness.mjs');
const { chromium } = require('playwright');
const URL = process.env.URL, OUT = process.argv[2], SEED = +(process.argv[3] || 909);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--js-flags=--max-old-space-size=2500'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.setDefaultTimeout(0);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
await p.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' });
await p.goto(URL, { waitUntil: 'load', timeout: 180000 });
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => window.realmstead && (!realmstead.ART || realmstead.ART.ready))) break; await p.waitForTimeout(500); }
await p.evaluate(S => { document.getElementById('seed').value = S; document.getElementById('start').click(); }, SEED);
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await p.waitForTimeout(500); }
await p.waitForTimeout(1000); await p.evaluate(() => { __pump(5); realmstead.INTRO && (realmstead.INTRO.on = false); window.__noDraw = true; });
await p.evaluate(() => { const R = realmstead, d0 = Math.floor(R.time); let best = 0.5, bn = 99; for (let k = 0; k < 288; k++) { const f = k / 288; R.setTime(d0 + f); const h = __hourNow(); if (Math.abs(h - 12) < bn) { bn = Math.abs(h - 12); best = f; } } R.setTime(d0 + best); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; });
const picks = await p.evaluate(() => { const R = realmstead, P = R.player, H = [];
  for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house' && h.fl === 2) { R.houseWalls(h); if (h._craft) H.push(h); }
  H.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
  return [H.find(h => h._craft.y < 1), H.find(h => h._craft.y > 1)].filter(Boolean).map(h => ({ x: h.x, z: h.z, y: h.y, ry: h.ry, w: h.w, d: h.d, c: h._craft, G: R.HOUSE_G })); });
let n = 0;
for (const o of picks) { n++;
  await p.evaluate(o => { const R = realmstead, P = R.player, cs = Math.cos(o.ry), sn = Math.sin(o.ry), W = (lx, lz) => [o.x + lx * cs + lz * sn, o.z - lx * sn + lz * cs], c = o.c, Y = c.y;
    const [px, pz] = W(c.x - c.s * 1.0, c.z); P.x = px; P.z = pz; P.y = o.y + Y + 0.13; P.vx = P.vz = P.vy = 0;
    const [fx, fz] = Y > 1 ? W(o.w / 2 - 0.6, o.d / 2 - 0.5) : W(-Math.sign(c.x) * (o.w / 2 - 0.5) * 0.5, -o.d / 2 + 1.6), [tx, tz] = W(c.x, c.z);
    window.__cam = { f: [fx, o.y + Y + 2.3, fz], t: [tx, o.y + Y + 0.4, tz] }; R.camera.fov = 80; R.camera.updateProjectionMatrix(); }, o);
  for (let i = 0; i < 25; i++) await p.evaluate(() => __pump(2, 33));
  await p.evaluate(() => { window.__noDraw = false; }); await p.evaluate(() => __pump(2, 33));
  await p.screenshot({ path: `${OUT}/craft${n}.jpg`, type: 'jpeg', quality: 82 }); await p.evaluate(() => { window.__noDraw = true; });
}
console.log(JSON.stringify(picks.map(o => o.c)), 'errors', errs.length, errs.slice(0, 2));
await b.close();
