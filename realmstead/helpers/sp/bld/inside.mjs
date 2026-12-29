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
// inside two homes with an upper floor near the start, one with a workbench: from the front corner by the door toward the
// back corner by the stair's head, at eye height
const picks = await p.evaluate(() => {
  const R = realmstead, P = R.player, H = [];
  for (const c of R.cities) if (Math.hypot(c.x - P.x, c.z - P.z) < 1500) for (const h of c.houses) if (h.kind === 'house' && h.fl === 2 && !h.shop && !h.ostair) H.push(h);
  H.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
  return [H.find(h => h.bench), H.find(h => !h.bench)].filter(Boolean).map(h => ({ x: h.x, z: h.z, y: h.y, ry: h.ry, w: h.w, d: h.d, bench: !!h.bench }));
});
let k = 0;
for (const o of picks) {
  for (const [v, F, T] of [['a', [o.w / 2 - 0.7, 1.65, o.d / 2 - 0.6], [-o.w / 2 + 1.2, 1.1, -o.d / 2 + 0.8]], ['b', [o.w / 2 - 0.6, 1.65, -o.d / 2 + 2.6], [-o.w / 2 + 0.7, 0.9, o.d / 2 - 0.9]]]) {
    await p.evaluate(([o, F, T]) => { const R = realmstead, P = R.player, cs = Math.cos(o.ry), sn = Math.sin(o.ry), W = (lx, lz) => [o.x + lx * cs + lz * sn, o.z - lx * sn + lz * cs];
      const [px, pz] = W(F[0] - 0.3, F[2] - 0.3); P.x = px; P.z = pz; P.y = o.y + 0.13; P.vx = P.vz = P.vy = 0;
      const [fx, fz] = W(F[0], F[2]), [tx, tz] = W(T[0], T[2]); window.__cam = { f: [fx, o.y + F[1], fz], t: [tx, o.y + T[1], tz] }; }, [o, F, T]);
    for (let i = 0; i < 30; i++) await p.evaluate(() => __pump(2, 33));
    await p.evaluate(() => { window.__noDraw = false; }); await p.evaluate(() => __pump(2, 33));
    await p.screenshot({ path: `${OUT}/${TAG}-${o.bench ? 'bench' : 'plain'}-${v}.jpg`, type: 'jpeg', quality: 82 });
    await p.evaluate(() => { window.__noDraw = true; });
  }
}
console.log(TAG, JSON.stringify(picks), 'errors', errs.length, errs.slice(0, 3).join(' | '));
await b.close();
