// close pictures of a town's buildings, one of each kind, three-quarter view from the street at eye height and a
// little higher.  URL=<shots build> node shots.mjs <out dir> <seed> <tag>
import { createRequire } from 'node:module';
const require = createRequire('/home/user/VIDEO-app/realmstead/tests/online/harness.mjs');
const { chromium } = require('playwright');
const ONLY = process.env.ONLY, FAR = +(process.env.FAR || 1), TY = process.env.TY;
const URL = process.env.URL, OUT = process.argv[2], SEED = +(process.argv[3] || 2468), TAG = process.argv[4] || 'b';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--js-flags=--max-old-space-size=2500'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', e => errs.push('ERR ' + String(e.stack || e).slice(0, 300)));
p.setDefaultTimeout(0);
await p.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' });
await p.goto(URL, { waitUntil: 'load', timeout: 180000 });
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => window.realmstead && (!realmstead.ART || realmstead.ART.ready))) break; await p.waitForTimeout(500); }
await p.evaluate(S => { document.getElementById('seed').value = S; document.getElementById('start').click(); }, SEED);
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await p.waitForTimeout(500); }
await p.waitForTimeout(1000); await p.evaluate(() => { __pump(5); realmstead.INTRO && (realmstead.INTRO.on = false); window.__noDraw = true; });
for (let i = 0; i < 40; i++) { const left = await p.evaluate(() => { const R = realmstead, t = performance.now(); while (performance.now() - t < 2500 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); return R.roadQueue.length || !R.roadsSmoothed; }); if (!left) break; }
await p.evaluate(() => { const R = realmstead, d0 = Math.floor(R.time); let best = 0.5, bn = 99; for (let k = 0; k < 288; k++) { const f = k / 288; R.setTime(d0 + f); const h = __hourNow(); if (Math.abs(h - 10.5) < bn) { bn = Math.abs(h - 10.5); best = f; } } R.setTime(d0 + best); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; });
// street-level views with the play camera: in front of homes in the biggest town and in a village, four ways each
const spots = await p.evaluate(() => {
  const R = realmstead, P = R.player, out = [];
  const C = R.cities.filter(c => Math.hypot(c.x - P.x, c.z - P.z) < 1500).sort((a, b) => b.houses.length - a.houses.length);
  for (const c of [C[0], C[C.length - 1]]) { if (!c) continue; const hs = c.houses.filter(h => h.kind === 'house');
    for (const h of [hs[3], hs[Math.floor(hs.length / 2)]]) { if (!h) continue; const fx = Math.sin(h.ry || 0), fz = Math.cos(h.ry || 0), back = h.d / 2 + 4.5; out.push({ town: c.name, n: c.houses.length, x: h.x + fx * back, z: h.z + fz * back, yaw: Math.atan2(fx, fz) }); } }
  return out;
});
console.log(TAG, 'spots', JSON.stringify(spots));
let k = 0;
for (const o of spots) {
  for (const [j, dy] of [[0, Math.PI], [1, Math.PI / 2], [2, -Math.PI / 2]]) {
    await p.evaluate(([o, dy]) => { const R = realmstead, P = R.player; window.__cam = null; P.x = o.x; P.z = o.z; P.y = R.groundAt(o.x, o.z) + 0.05; P.vx = P.vz = P.vy = 0; R.cam.yaw = o.yaw + dy; R.cam.dist = 5.5; R.cam.pitch = 0.18; }, [o, dy]);
    for (let i = 0; i < 40; i++) await p.evaluate(() => __pump(2, 33));
    await p.evaluate(() => { window.__noDraw = false; }); await p.evaluate(() => __pump(2, 33));
    await p.screenshot({ path: `${OUT}/${TAG}-s${k}-${j}.jpg`, type: 'jpeg', quality: 85 });
    await p.evaluate(() => { window.__noDraw = true; });
  }
  k++;
}
console.log(TAG, 'errors', errs.length, errs.slice(0, 3).join(' | '));
await b.close();
