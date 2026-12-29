import { createRequire } from 'node:module';
const require = createRequire('/home/user/VIDEO-app/realmstead/tests/online/harness.mjs');
const { chromium } = require('playwright');
const URL = process.env.URL, SEED = +(process.argv[2] || 909);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 480, height: 270 } }); p.setDefaultTimeout(0);
await p.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' }); await p.addInitScript(() => { window.__noDraw = true; });
await p.goto(URL, { waitUntil: 'load', timeout: 180000 });
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => window.realmstead && (!realmstead.ART || realmstead.ART.ready))) break; await p.waitForTimeout(500); }
await p.evaluate(S => { document.getElementById('seed').value = S; document.getElementById('start').click(); }, SEED);
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.length))) break; await p.waitForTimeout(500); }
const r = await p.evaluate(() => { const R = realmstead, n = {}; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === "house" && (true ? (h.fl === 1 && !h.shop && !h.hall && (h.doorX || 0) > -0.3) : true)) { R.houseWalls(h); const C = h._craft; const k = h.fl + ':' + (C ? (C.y > 1 ? 'up' : 'down') + (C.s > 0 ? 'R' : 'L') : 'none'); n[k] = (n[k] || 0) + 1; } return n; });
console.log(JSON.stringify(r)); await b.close();
