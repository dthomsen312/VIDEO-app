// Frame reports (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy"). The tests here
// draw with software graphics and cannot see the owner's laptop, so while playing on the live site the page sends its
// own server a short report every 30 s: how its frames came (median, slow ones, hitches), the game's own work, the
// drawing size it settled at, the graphics card's name and the screen, and whether it plays alone, hosts or joins. No
// name, no id, no world code. The Worker writes each to its log (`perf ...`), read back from Cloudflare's logs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = readFileSync(new globalThis.URL('../init.js', import.meta.url), 'utf8');
let browser;
before(async () => { browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] }); });
after(async () => { await browser?.close(); });

async function world(ctx) {
  const page = await ctx.newPage(); page.errs = []; page.posts = [];
  page.on('pageerror', e => page.errs.push(String(e).slice(0, 300)));
  await page.route('**/perf', async r => { page.posts.push({ method: r.request().method(), body: r.request().postData() }); await r.fulfill({ status: 204, body: '' }); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(window.realmstead && (!realmstead.ART || realmstead.ART.ready)))) break; await new Promise(r => setTimeout(r, 500)); }
  await page.evaluate(() => { document.getElementById('seed').value = '4242'; window.__noDraw = true; document.getElementById('start').click(); });
  for (let k = 0; k < 60; k++) { await page.evaluate(() => window.__pump(20, 33)); if (await page.evaluate(() => !document.getElementById('hud').hidden && !!realmstead.player)) break; }
  return page;
}

test('on the live site a report of the last 30 s of frames goes to the server every 30 s, with no name in it', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  await ctx.addInitScript(() => { try { localStorage.setItem('realmstead.me', JSON.stringify({ uid: 'u_testreportname01', name: 'Zebedee' })); } catch (e) { } });
  const page = await world(ctx);
  assert.ok(await page.evaluate(() => !!realmstead.PERF), 'the page has its reports');
  // the tests' own page (http on this machine) sends none
  await page.evaluate(() => window.__pump(1000, 33));
  await new Promise(r => setTimeout(r, 300));
  assert.equal(page.posts.length, 0, 'no report from a page that is not the live site');
  await page.evaluate(() => { realmstead.PERF.on = true; });
  // 65 s of frames at 25 ms, with one of 120 ms
  await page.evaluate(() => { window.__pump(1300, 25); window.__pump(1, 120); window.__pump(1300, 25); });
  await new Promise(r => setTimeout(r, 500));
  assert.ok(page.posts.length >= 2 && page.posts.length <= 3, 'a report each 30 s: ' + page.posts.length);
  const o = JSON.parse(page.posts[page.posts.length - 1].body);
  assert.equal(page.posts[0].method, 'POST');
  assert.equal(o.k, 'perf');
  assert.ok(Math.abs(o.p50 - 25) < 1.5, 'median frame: ' + o.p50);
  assert.ok(o.n > 1000 && o.n < 1300, 'frames in the last 30 s: ' + o.n);
  assert.ok(typeof o.cpu === 'number' && o.cpu >= 0, 'the game\u2019s own work');
  assert.ok(typeof o.gpu === 'string' && o.gpu.length > 0, 'the graphics card: ' + o.gpu);
  for (const k of ['lvl', 'pr', 'w', 'h', 'dpr', 'mp', 'hitch', 'max', 'p90', 'bl', 'bt', 'min', 'p10']) assert.ok(k in o, 'has ' + k);
  // (edits141) which build it is, the time the drawing calls took, the late frames the game's own work explains and the rest, the size first
  // timed, what a picture was drawn with and the frame's parts; (edits142) the drawing size and the canvas's own, told apart
  for (const k of ['b', 'pic', 'pic90', 'nw', 'np', 'base', 'dc', 'tri', 'seg', 'out', 'gp', 'pa', 'ups', 'bm', 'tr', 'wa']) assert.ok(k in o, 'has ' + k);   // (edits167, edits170: the card's own time and its parts, the larger sizes tried and undone, the sizes timed; edits173: the late frames of each half second and every change of size, and whether water was in view)
  assert.ok(/^[0-9a-z.|]*$/.test(o.tr) && o.tr.length > 40 && o.tr.length < 260, 'half a minute told in few letters: ' + o.tr); assert.ok(o.b >= 141, 'the build: ' + o.b); assert.ok(o.out >= o.pr, 'the canvas is no smaller than the drawing: ' + o.out + ' ' + o.pr);
  // (edits88) the first visit's timing, none here (tests/init.js turns it off), and the quickest frames: about the screen's own rate
  assert.equal(o.bl, -1); assert.ok(Math.abs(o.min - 25) < 1.5 && Math.abs(o.p10 - 25) < 1.5, 'quickest frames: ' + o.min + ' ' + o.p10);
  assert.equal(o.mp, 'solo');
  const all = page.posts.map(p => p.body).join(' ');
  assert.ok(!/Zebedee|u_testreportname01/.test(all), 'no name or id in a report');
  assert.ok(all.length / page.posts.length < 1500, 'a short report');
  assert.deepEqual(page.errs, []);
  await ctx.close();
});
