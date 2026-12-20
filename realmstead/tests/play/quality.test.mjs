// The game's own drawing-size steps (QUAL) on machines of every speed (the owner, 20 December: "It's literally
// unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). The tests here draw with
// software graphics, so a machine is played by the frames' times: each frame takes as long as a graphics card limited by
// the number of pixels would take at the drawing size the game has chosen (`ms(pr)`), and the game must find a size its
// frames come quickly at, remember it for the next visit, and climb back when the machine has room to spare.
// On a screen that shows a picture 60 times a second, a frame not ready in time is shown a sixtieth late and the one before it
// twice: a stutter. The steps watched only the average frame (over 22 ms, under about 45 a second, was slow): a machine missing one
// frame in four came at 21 ms on average, stuttered 15 times a second and was left so. The last two tests play a machine by frames as
// such a screen shows them (`play60`): each frame's work (`work(pr)`, varying from frame to frame) rounded up to the next sixtieth.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = readFileSync(new URL_('../init.js', import.meta.url), 'utf8');
function URL_(p, b) { return new globalThis.URL(p, b); }
let browser;
before(async () => { browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] }); });
after(async () => { await browser?.close(); });

async function world(ctx, { draw = false } = {}) {
  const page = await ctx.newPage(); page.errs = [];
  page.on('pageerror', e => page.errs.push(String(e).slice(0, 300)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(window.realmstead && (!realmstead.ART || realmstead.ART.ready)))) break; await new Promise(r => setTimeout(r, 500)); }
  await page.evaluate(() => { document.getElementById('seed').value = '4242'; });
  await page.evaluate(d => { window.__noDraw = !d; document.getElementById('start').click(); }, draw);
  for (let k = 0; k < 60; k++) { await page.evaluate(() => window.__pump(20, 33)); if (await page.evaluate(() => !document.getElementById('hud').hidden && !!realmstead.player)) break; }
  return page;
}
// play n seconds of frames, each as long as ms(pixel ratio) says; returns the levels seen
const play = (page, secs, f) => page.evaluate(([secs, f]) => {
  const ms = new Function('pr', 'return ' + f), Q = realmstead.QUAL, seen = new Set([Q.lvl]); let t = 0;
  while (t < secs * 1000) { const d = ms(realmstead.renderer.getPixelRatio()); window.__pump(1, d); t += d; seen.add(Q.lvl); }
  return { lvl: Q.lvl, seen: [...seen].sort((a, b) => a - b), pr: realmstead.renderer.getPixelRatio(), ema: Q.ema };
}, [secs, f]);

test('a machine drawing 1 frame a second steps down to a size it can draw (frames over 250 ms count when they keep coming)', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // 900 ms a frame at full size, 280 at 0.55 of it: every frame over a quarter of a second
  const r = await play(page, 150, '30+900*pr*pr');
  assert.ok(r.lvl >= 5, 'steps down to the small sizes: ' + JSON.stringify(r));
  assert.ok(r.pr <= 0.45, 'draws at under half size: ' + JSON.stringify(r));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('a machine drawing 28 frames a second steps down until frames come in about 20 ms, and remembers it next time', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  let page = await world(ctx);
  // 36 ms at full size, 27.7 at 0.85, 20.7 at 0.7
  const r = await play(page, 90, '6+30*pr*pr');
  assert.ok(r.lvl >= 2 && r.lvl <= 3, 'settles where frames are quick: ' + JSON.stringify(r));
  const saved = await page.evaluate(() => localStorage.getItem('realmstead.qual'));
  assert.equal(saved, String(r.lvl), 'the level is remembered');
  await page.close();
  page = await world(ctx);
  const at = await page.evaluate(() => ({ lvl: realmstead.QUAL.lvl, pr: realmstead.renderer.getPixelRatio() }));
  assert.equal(at.lvl, r.lvl, 'the next visit starts where the last one settled');
  assert.ok(Math.abs(at.pr - r.pr) < 1e-6, 'at that drawing size: ' + JSON.stringify(at));
  await ctx.close();
});

test('a machine with room to spare climbs back to full size from a remembered small one', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  await ctx.addInitScript(() => { try { localStorage.setItem('realmstead.qual', '4'); } catch (e) { } });
  const page = await world(ctx);
  assert.equal(await page.evaluate(() => realmstead.QUAL.lvl), 4);
  const r = await play(page, 120, '16.7');
  assert.equal(r.lvl, 0, 'back to full size: ' + JSON.stringify(r));
  await ctx.close();
});

test('the smallest size draws a whole picture', async () => {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx, { draw: true });
  const n = await page.evaluate(() => { const Q = realmstead.QUAL; Q.lvl = Q.steps.length - 1; realmstead.applyQuality(); Q.block = 1e9; window.__pump(6, 33); return Q.lvl; });
  assert.ok(n >= 6, 'a smallest level past 0.55: ' + n);
  const png = await page.screenshot();
  // the picture is neither black nor one flat colour: many distinct colours across it
  const px = await page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, set = new Set(); let lum = 0;
    for (let i = 0; i < d.length; i += 4 * 97) { set.add((d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3)); lum += d[i] + d[i + 1] + d[i + 2]; }
    return { colours: set.size, lum: lum / (d.length / (4 * 97)) / 3 };
  }, png.toString('base64'));
  assert.ok(px.colours > 60 && px.lum > 25, 'a drawn picture: ' + JSON.stringify(px));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

// play `secs` seconds on a 60 Hz screen: each frame's work is work(pixel ratio) times (1 + spread*u), u even in -1..1 from a fixed
// sequence, shown at the next sixtieth; returns the level and the share of frames missed, over the whole run past `from` seconds
// and over its last 30 s, and the share of the time spent at each level
const play60 = (page, secs, work, spread, from = 20) => page.evaluate(([secs, work, spread, from]) => {
  const W = new Function('pr', 'return ' + work), Q = realmstead.QUAL, V = 1000 / 60; let t = 0, s = 2463534242, n = 0, m = 0, nL = 0, mL = 0; const at = {};
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967295 * 2 - 1; };
  while (t < secs * 1000) {
    const w = W(realmstead.renderer.getPixelRatio()) * (1 + spread * u()), d = Math.ceil(w / V - 1e-9) * V;
    window.__pump(1, d); t += d; at[Q.lvl] = (at[Q.lvl] || 0) + d;
    if (t > from * 1000) { n++; if (d > 1.5 * V) m++; }
    if (t > (secs - 30) * 1000) { nL++; if (d > 1.5 * V) mL++; }
  }
  for (const k in at) at[k] = +(at[k] / t).toFixed(3);
  return { lvl: Q.lvl, missed: +(m / n).toFixed(4), missedLast: +(mL / nL).toFixed(4), at, pr: realmstead.renderer.getPixelRatio(), ema: +Q.ema.toFixed(1) };
}, [secs, work, spread, from]);

test('a machine missing one frame in four steps down until its frames fit the screen, and no further', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // 15 ms on average at full size (11 to 19, a frame in four over 16.7: 21 ms on average as shown), 12.5 at 0.85 (never over 15.6)
  const r = await play60(page, 100, '6+9*pr*pr', 0.25);
  console.log(JSON.stringify(r));
  assert.ok(r.missed < 0.06, 'few frames missed once settled: ' + JSON.stringify(r));
  assert.ok(r.missedLast < 0.05, 'few frames missed in the last 30 s: ' + JSON.stringify(r));
  assert.ok(r.lvl >= 1 && r.lvl <= 2, 'one or two steps down: ' + JSON.stringify(r));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('frames that miss whatever the drawing size do not keep it down', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // the frames' work does not shrink with the drawing size (the game's own work, not the graphics card's): a frame in four missed
  const r = await play60(page, 100, '15', 0.25);
  console.log(JSON.stringify(r));
  assert.ok(r.at[0] >= 0.8, 'at full size most of the time: ' + JSON.stringify(r));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});
