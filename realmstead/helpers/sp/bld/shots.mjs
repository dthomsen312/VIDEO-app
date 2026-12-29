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
// one building of each kind from the biggest town within 1.5 km of the start
const picks = await p.evaluate(() => {
  const R = realmstead, P = R.player;
  const C = R.cities.filter(c => Math.hypot(c.x - P.x, c.z - P.z) < 1500).sort((a, b) => b.houses.length - a.houses.length);
  const out = [];
  for (const c of C) {
    const want = [['cottage', h => h.kind === 'house' && h.fl === 1 && !h.shop], ['two-storey', h => h.kind === 'house' && h.fl === 2 && !h.shop], ['tall', h => h.kind === 'house' && h.fl >= 3],
      ['shop', h => !!h.shop], ['chapel', h => h.kind === 'chapel'], ['smithy', h => h.kind === 'smithy'], ['guild', h => h.kind === 'guild'], ['market', h => h.kind === 'markethall'], ['cathedral', h => h.kind === 'cathedral'], ['wing', h => h.kind === 'house' && !!h.wing], ['jetty', h => h.kind === 'house' && h.style === 'jetty'], ['stone', h => h.kind === 'house' && h.style === 'stone' && h.fl === 2], ['timber', h => h.kind === 'house' && h.style === 'timber']];
    if (c.K && c.K.castle && !out.some(o => o.name === 'castle')) out.push({ name: 'castle', x: c.x, z: c.z, ry: 0, w: 60, d: 60, fl: 6, city: c.name, kind: c.kind });
    for (const [name, f] of want) { if (out.some(o => o.name === name)) continue; const h = c.houses.find(f); if (h) out.push({ name, x: h.x, z: h.z, ry: h.ry || 0, w: h.w, d: h.d, fl: h.fl, city: c.name, kind: c.kind }); }
  }
  return out;
});
console.log(TAG, 'picks', JSON.stringify(picks.map(o => [o.name, o.city, Math.round(o.x), Math.round(o.z), o.w, o.d, o.fl])));
for (const o of picks.filter(o => !ONLY || ONLY.split(',').includes(o.name))) {
  o.ty = TY ? +TY : (o.fl || 1) * 1.6;
  const fx = Math.sin(o.ry), fz = Math.cos(o.ry), sx = fz, sz = -fx, back = (o.d / 2 + Math.max(7, o.w * 1.1)) * FAR, side = Math.max(3, o.w * 0.45) * FAR;
  for (const [v, up] of [['eye', 1.7], ['high', 6]]) {
    await p.evaluate(([o, fx, fz, sx, sz, back, side, up]) => { const R = realmstead, P = R.player, ex = o.x + fx * back + sx * side, ez = o.z + fz * back + sz * side;
      P.x = ex; P.z = ez; P.y = R.groundAt(ex, ez) + 0.05; P.vx = P.vz = P.vy = 0;
      const gy = R.groundAt(o.x, o.z); window.__cam = { f: [ex, R.groundAt(ex, ez) + up, ez], t: [o.x, gy + o.ty, o.z] }; }, [o, fx, fz, sx, sz, back, side, up]);
    for (let i = 0; i < 40; i++) await p.evaluate(() => __pump(2, 33));
    await p.evaluate(() => { window.__noDraw = false; }); await p.evaluate(() => __pump(2, 33));
    await p.screenshot({ path: `${OUT}/${TAG}-${o.name}-${v}.jpg`, type: 'jpeg', quality: 85 });
    await p.evaluate(() => { window.__noDraw = true; });
  }
}
console.log(TAG, 'errors', errs.length, errs.slice(0, 3).join(' | '));
await b.close();
