// a page kept open, with the game's own names at hand: POST code to /eval, it runs as an async function's body in the page
// usage: node bench.mjs <url> <port> [width] [height]
import http from 'node:http'; import fs from 'node:fs';
import { launch, waitReady, sleep } from '/home/user/VIDEO-app/realmstead/tests/online/harness.mjs';
const [,, U='http://127.0.0.1:8560/', PORT='8599', W='960', H='540'] = process.argv;
const browser = await launch(); const ctx = await browser.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +(process.env.DSF || 1) });
await ctx.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' });
await ctx.addInitScript(() => { window.__noDraw = true; });
await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
  const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
  body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
  await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
});
const page = await ctx.newPage(); const errs = [];
page.on('pageerror', e => errs.push(String(e && e.stack || e).slice(0, 600))); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 1500)); });
await page.goto(U, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
for (let i = 0; i < 80; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
http.createServer(async (q, s) => { let b = ''; for await (const c of q) b += c; const u = new URL(q.url, 'http://x');
  if (u.pathname === '/quit') { s.end('bye'); await browser.close(); process.exit(0); }
  if (u.pathname === '/shot') { errs.length = 0; let r; try { r = await page.evaluate(src => (new (Object.getPrototypeOf(async function () {}).constructor)(src))(), b); const n = +(u.searchParams.get('n') || 9); await page.evaluate(async ([n, dt]) => { window.__noDraw = false; for (let i = 0; i < n; i++) { if (realmstead.pplArrBuild) realmstead.pplArrBuild(); __pump(1, dt); await new Promise(r => setTimeout(r, 30)); } window.__noDraw = true; const q = __E('BN'); q.q.length = 0; document.getElementById('banner').classList.remove('in'); }, [n, +(u.searchParams.get('dt') || 8)]); await page.screenshot({ path: u.searchParams.get('out') }); } catch (e) { r = { error: String(e).slice(0, 1500) }; } s.end(JSON.stringify({ r, errs }) + '\n'); return; }
  errs.length = 0; let r; try { r = await page.evaluate(src => (new (Object.getPrototypeOf(async function () {}).constructor)(src))(), b); } catch (e) { r = { error: String(e).slice(0, 1500) }; }
  if (r && r.png) { fs.writeFileSync(u.searchParams.get('out') || 'out.png', Buffer.from(r.png.split(',')[1], 'base64')); delete r.png; }
  s.end(JSON.stringify({ r, errs }) + '\n');
}).listen(+PORT, '127.0.0.1', () => console.log('ready'));
