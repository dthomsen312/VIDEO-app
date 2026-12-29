// opens a build in a page of its own with __E, seed 4242, without drawing: const {page,browser}=await openGame(url,{seed,draw})
import { chromium, ARGS, waitReady, sleep } from '/home/user/VIDEO-app/realmstead/tests/online/harness.mjs';
export { sleep };
export async function openGame(url, o = {}) {
  const browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: o.w || 480, height: o.h || 270 } });
  await ctx.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' });
  if (o.init) await ctx.addInitScript(o.init);
  if (!o.draw) await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', String(e.stack || e).slice(0, 300)));
  if (o.log) page.on('console', m => console.log('#', m.text().slice(0, 400)));
  await page.goto(url, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, o.seed || 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
  return { page, browser };
}
