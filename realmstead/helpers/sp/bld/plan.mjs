// print a home's furniture boxes by floor: URL=<build> node plan.mjs <seed> <filter js>
import { createRequire } from 'node:module';
const require = createRequire('/home/user/VIDEO-app/realmstead/tests/online/harness.mjs');
const { chromium } = require('playwright');
const URL = process.env.URL, SEED = +(process.argv[2] || 909), F = process.argv[3] || 'h=>h.fl===2&&h.rooms';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 480, height: 270 } }); p.setDefaultTimeout(0);
await p.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' }); await p.addInitScript(() => { window.__noDraw = true; });
await p.goto(URL, { waitUntil: 'load', timeout: 180000 });
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => window.realmstead && (!realmstead.ART || realmstead.ART.ready))) break; await p.waitForTimeout(500); }
await p.evaluate(S => { document.getElementById('seed').value = S; document.getElementById('start').click(); }, SEED);
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.length))) break; await p.waitForTimeout(500); }
const r = await p.evaluate(F => { const R = realmstead, f = eval(F); for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house' && f(h)) {
  const S = R.stairOf ? R.stairOf(h) : null; return { w: h.w, d: h.d, fl: h.fl, rooms: !!h.rooms, bench: !!h.bench, benchX: h.benchX, doorX: h.doorX, shop: h.shop, craft: h._craft, S, G: R.HOUSE_G, walls: R.houseWalls(h).map(b => b.map(v => v === undefined ? null : +(+v).toFixed(2))) }; } return null; }, F);
console.log(JSON.stringify(r, null, 0).replace(/\],\[/g, '],\n['));
await b.close();
