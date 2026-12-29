// opens a build, prints its first errors and whether it came to the title: node boot.mjs <url> [seconds]
import { createRequire } from 'node:module'; const require = createRequire('/home/user/VIDEO-app/realmstead/tests/run.mjs');
const { launch } = await import('/home/user/VIDEO-app/realmstead/tests/online/harness.mjs');
const b = await launch(), c = await b.newContext({ viewport: { width: 480, height: 270 } }); await c.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' }); await c.addInitScript(() => { window.__noDraw = true; });
const p = await c.newPage(), E = []; p.on('pageerror', e => E.push(String(e.stack || e).slice(0, 500))); p.on('console', m => { if (m.type() === 'error') E.push('console: ' + m.text().slice(0, 700)); });
await p.goto(process.argv[2], { waitUntil: 'load', timeout: 60000 }); const t0 = Date.now(), T = (+process.argv[3] || 40) * 1000; let ok = false;
while (Date.now() - t0 < T && !ok && !E.length) { ok = await p.evaluate(() => !!(window.realmstead && realmstead.ART && realmstead.ART.ready)); await new Promise(r => setTimeout(r, 300)); }
console.log(ok ? 'ready' : 'not ready', Math.round((Date.now() - t0) / 1000) + ' s'); for (const e of E.slice(0, 6)) console.log(e); await b.close();
