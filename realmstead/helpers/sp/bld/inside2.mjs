// inside homes of several kinds near the start: a plan from over the walls (the roof is cut while you are inside) and an
// eye-height view from the door.  URL=<shots build> node inside2.mjs <out dir> <seed>
import { createRequire } from 'node:module';
const require = createRequire('/home/user/VIDEO-app/realmstead/tests/online/harness.mjs');
const { chromium } = require('playwright');
const URL = process.env.URL, OUT = process.argv[2], SEED = +(process.argv[3] || 31337);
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
await p.evaluate(() => { const R = realmstead, d0 = Math.floor(R.time); let best = 0.5, bn = 99; for (let k = 0; k < 288; k++) { const f = k / 288; R.setTime(d0 + f); const h = __hourNow(); if (Math.abs(h - 12) < bn) { bn = Math.abs(h - 12); best = f; } } R.setTime(d0 + best); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; });
const picks = await p.evaluate(() => {
  const R = realmstead, P = R.player, H = [];
  for (const c of R.cities) if (Math.hypot(c.x - P.x, c.z - P.z) < 1500) for (const h of c.houses) if (h.kind === 'house' && !h.ostair) H.push(h);
  H.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
  const want = [['one-rooms', h => h.fl === 1 && h.rooms && !h.shop], ['one-plain', h => h.fl === 1 && !h.rooms && !h.shop], ['one-bench', h => h.fl === 1 && h.bench && !h.shop],
    ['two-rooms', h => h.fl === 2 && h.rooms && !h.shop], ['two-plain', h => h.fl === 2 && !h.rooms && !h.shop], ['shop', h => !!h.shop && h.fl === 1], ['tall', h => h.fl >= 3]];
  const out = [];
  for (const [n, f] of want) { const h = H.find(h => f(h) && !out.some(o => o.h === h)); if (h) out.push({ n, h }); }
  return out.map(({ n, h }) => ({ n, x: h.x, z: h.z, y: h.y, ry: h.ry, w: h.w, d: h.d, fl: h.fl, rooms: !!h.rooms, bench: !!h.bench, shop: h.shop || '', walls: R.houseWalls(h) }));
});
for (const o of picks.filter(o => !process.env.ONLY || process.env.ONLY.split(',').includes(o.n))) {
  for (const [v, F, T, fov] of [['hA', [o.w / 2 - 0.35, 2.55, o.d / 2 - 0.35], [-o.w / 4, 0, -o.d / 4], 92], ['hB', [-o.w / 2 + 0.35, 2.55, -o.d / 2 + 0.35], [o.w / 4, 0, o.d / 4], 92]]) {
    await p.evaluate(([o, F, T, fov]) => { const R = realmstead, P = R.player, cs = Math.cos(o.ry), sn = Math.sin(o.ry), W = (lx, lz) => [o.x + lx * cs + lz * sn, o.z - lx * sn + lz * cs];
      const [px, pz] = W(0.3, o.d / 2 - 1.0); P.x = px; P.z = pz; P.y = o.y + 0.13; P.vx = P.vz = P.vy = 0;
      const [fx, fz] = W(F[0], F[2]), [tx, tz] = W(T[0], T[2]); window.__cam = { f: [fx, o.y + F[1], fz], t: [tx, o.y + T[1], tz] }; R.camera.fov = fov; R.camera.updateProjectionMatrix(); }, [o, F, T, fov]);
    for (let i = 0; i < 25; i++) await p.evaluate(() => __pump(2, 33));
    await p.evaluate(() => { window.__noDraw = false; }); await p.evaluate(() => __pump(2, 33));
    await p.screenshot({ path: `${OUT}/${o.n}-${v}.jpg`, type: 'jpeg', quality: 82 });
    await p.evaluate(() => { window.__noDraw = true; });
  }
}
for (const o of picks) console.log(o.n, JSON.stringify({ w: +o.w.toFixed(2), d: +o.d.toFixed(2), fl: o.fl, rooms: o.rooms, bench: o.bench, shop: o.shop }));
console.log('errors', errs.length, errs.slice(0, 3).join(' | '));
await b.close();
