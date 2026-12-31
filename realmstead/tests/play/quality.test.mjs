// The game's own drawing-size steps (QUAL) on machines of every speed (the owner, 20 December: "It's literally
// unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). The tests here draw with
// software graphics, so a machine is played by the frames' times: each frame takes as long as a graphics card limited by
// the number of pixels would take at the drawing size the game has chosen (`ms(pr)`), and the game must find a size its
// frames come quickly at, remember it for the next visit, and climb back when the machine has room to spare.
// On a screen that shows a picture 60 times a second, a frame not ready in time is shown a sixtieth late and the one before it
// twice: a stutter. The steps watched only the average frame (over 22 ms, under about 45 a second, was slow): a machine missing one
// frame in four came at 21 ms on average, stuttered 15 times a second and was left so. `play60` plays a machine by frames as such a
// screen shows them: each frame's picture and work, varying from frame to frame, rounded up to the next sixtieth.
// (edits141) The size follows the picture alone: a frame late because the game's own work took too long says nothing about it.
// (edits173) Nor does a hold-up: a road laid, a town's shapes sent to the card, the browser tidying its memory. The card's clock tells a picture's time in all, and
// whether its shadows were drawn anew with it (before, the shadows, the scene and what is laid over it apart): `__tell(ms)` tells it to either kind of build.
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
  // (edits218) while the game asks whether the browser or the card is the limit it draws nothing (`QUAL.hush`): then a frame costs these machines the game's own work and no more
  await page.evaluate(() => { const R = realmstead, T = R.qualityTick, V = 1000 / 60; R.QUAL.asks = 1; R.qualityTick = (d, own = 0, pic = 0) => { if (R.QUAL.hush) { d = Math.min(d, Math.max(1, Math.ceil((own - pic + 1.5) / V)) * V); pic = 0; } return T(d, own, pic); }; });
  await page.evaluate(() => { let sh = false; window.__tell = ms => { const R = realmstead; if (R.clkTake.length > 2) return R.clkTake(ms * 0.7, ms * 0.2, ms * 0.2); sh = !sh; R.clkTake(ms * (sh ? 1.1 : 0.9), sh); }; });
  return page;
}
// play n seconds of frames, each as long as ms(pixel ratio) says, `own` ms of it the game's own work and `pic` of that its drawing
// calls, through the chooser itself (`qualityTick`, once a frame in play); returns the levels seen
const play = (page, secs, f, own = 6, pic = 3) => page.evaluate(([secs, f, own, pic]) => {
  const ms = new Function('pr', 'return ' + f), Q = realmstead.QUAL, seen = new Set([Q.lvl]); let t = 0;
  while (t < secs * 1000) { const d = ms(realmstead.POST.pr); realmstead.qualityTick(d, own, pic); t += d; seen.add(Q.lvl); }
  return { lvl: Q.lvl, seen: [...seen].sort((a, b) => a - b), pr: realmstead.POST.pr, ema: Q.ema };
}, [secs, f, own, pic]);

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
  const saved = await page.evaluate(() => localStorage.getItem('realmstead.qual7'));
  assert.equal(parseInt(saved), r.lvl, 'the level is remembered: ' + saved);
  await page.close();
  page = await world(ctx);
  const at = await page.evaluate(() => ({ lvl: realmstead.QUAL.lvl, pr: realmstead.POST.pr }));
  assert.equal(at.lvl, r.lvl, 'the next visit starts where the last one settled');
  assert.ok(Math.abs(at.pr - r.pr) < 1e-6, 'at that drawing size: ' + JSON.stringify(at));
  await ctx.close();
});

test('a machine with room to spare climbs back to full size from a remembered small one', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  await ctx.addInitScript(() => { try { localStorage.setItem('realmstead.qual7', '4,-1'); } catch (e) { } });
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

// play `secs` seconds on a 60 Hz screen: each frame's picture takes pic(pixel ratio) ms and the game's own work own() ms, side by side
// as on a real machine (each times 1 + spread*u, u even in -1..1 from a fixed sequence), and the frame is shown at the first sixtieth
// after both. Returns the level and the share of frames missed, over the whole run past `from` seconds and over its last 30 s, and the
// share of the time spent at each level. `own` may use t (ms since the start)
const play60 = (page, secs, pic, own, spread, from = 20) => page.evaluate(([secs, pic, own, spread, from]) => {
  const P = new Function('pr', 'return ' + pic), O = new Function('t', 'return ' + own), Q = realmstead.QUAL, V = 1000 / 60; let t = 0, s = 2463534242, n = 0, m = 0, nL = 0, mL = 0; const at = {};
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967295 * 2 - 1; };
  while (t < secs * 1000) {
    const g = P(realmstead.POST.pr) * (1 + spread * u()), o = O(t) * (1 + spread * u()), d = Math.ceil(Math.max(g, o + 1.5) / V - 1e-9) * V;
    realmstead.qualityTick(d, o, Math.min(o, 4)); t += d; at[Q.lvl] = (at[Q.lvl] || 0) + d;
    if (t > from * 1000) { n++; if (d > 1.5 * V) m++; }
    if (t > (secs - 30) * 1000) { nL++; if (d > 1.5 * V) mL++; }
  }
  for (const k in at) at[k] = +(at[k] / t).toFixed(3);
  return { lvl: Q.lvl, missed: +(m / n).toFixed(4), missedLast: +(mL / nL).toFixed(4), at, pr: realmstead.POST.pr, ema: +Q.ema.toFixed(1) };
}, [secs, pic, own, spread, from]);

test('a machine missing one frame in four steps down until its frames fit the screen, and no further', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // 15 ms on average at full size (11 to 19, a frame in four over 16.7: 21 ms on average as shown), 12.5 at 0.85 (never over 15.6)
  const r = await play60(page, 100, '6+9*pr*pr', '6', 0.25);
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
  // what the frames wait for does not shrink with the drawing size, nor is it the game's own work: a frame in four missed
  const r = await play60(page, 100, '15', '6', 0.25);
  console.log(JSON.stringify(r));
  assert.ok(r.at[0] >= 0.8, 'at full size most of the time: ' + JSON.stringify(r));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

// (edits141) The owner's own laptop (an Apple M1, 1600x902 at 1.8 pixels to one, playing on 22 December; the live page's frame
// reports, a line every 30 s of play): the median and the slowest tenth of the game's own work each half minute, in ms. Its card
// drew the opening in under 13 ms at 1.05 pixels to one (level 2), yet the late frames of the game's own work were taken for the
// card's: over that session the picture sank to 0.5 of a pixel, 800x451 stretched over the screen, and stayed there, and the late
// frames went on, for they were never the picture's.
const M1 = [[9.7, 12.5], [7.4, 10], [8.9, 12.9], [7.9, 10.6], [7.3, 12.1], [9.8, 13.7], [9.6, 14.8], [8.2, 11.2], [7.1, 9.8], [7.7, 11.2], [9.9, 13.4], [10.7, 15.3],
  [11.6, 14], [12.6, 14.4], [12.4, 15.4], [11.1, 13.7], [10.6, 15], [12.5, 15.6], [13.3, 16.5], [13.5, 16.4], [12.9, 15.6], [9.7, 14.9], [13.3, 15.9], [8.3, 13], [8.1, 10.7],
  [10.8, 13.7], [11.5, 15.1], [11.3, 14.1], [12.1, 16.4], [9.1, 12.1], [9.4, 13.7], [11.2, 14.5], [13.7, 17.2], [14.9, 17.9], [15.3, 18.1], [16.7, 19.6], [13.7, 18.3],
  [8.7, 12.6], [12.8, 17.4], [15, 18.7], [16.5, 19.9], [14.7, 19.3], [11.2, 16.1], [15.3, 18.7], [15.7, 18.2], [16.9, 20.1]];
// played back: the picture takes 5+6*pr*pr ms (11.6 at 1.05, 14.8 at 1.28), a tenth more or less; the game's own work comes in spells, as
// it did there (3 s in 15 at the slowest tenth: a town coming into view; else at the median), each frame a seventh more or less
const replay = (page, R, half) => page.evaluate(([R, half]) => {
  const Q = realmstead.QUAL, V = 1000 / 60, at = {}; let t = 0, s = 2463534242, n = 0, late = 0, worst = 0;
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967295 * 2 - 1; };
  while (t < R.length * half) {
    const [c, c9] = R[Math.min(R.length - 1, Math.floor(t / half))], own = (t % 15000 < 3000 ? c9 : c) * (1 + 0.14 * u()), pr = realmstead.POST.pr;
    const g = (5 + 6 * pr * pr) * (1 + 0.1 * u()), d = Math.ceil(Math.max(g, own + 1.5) / V - 1e-9) * V;
    realmstead.qualityTick(d, own, Math.min(own, 4.5)); t += d; n++; if (d > 1.5 * V) late++; at[Q.lvl] = (at[Q.lvl] || 0) + d; worst = Math.max(worst, Q.lvl);
  }
  for (const k in at) at[k] = +(at[k] / t).toFixed(3);
  return { lvl: Q.lvl, at, worst, late: +(late / n).toFixed(3), pr: +realmstead.POST.pr.toFixed(3) };
}, [R, half]);

test('a laptop whose late frames are the game’s own work keeps the picture its card can draw (the owner’s session, played back)', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 902 }, deviceScaleFactor: 1.8 }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // timed behind the loading card as on that laptop: level 2
  const b = await page.evaluate(() => realmstead.qualBench(l => { const pr = 1.5 * realmstead.QUAL.steps[l][0]; return 5 + 6 * pr * pr; }));
  assert.equal(b, 2, 'the laptop starts at level 2');
  const r = await replay(page, M1, 30000);
  console.log(JSON.stringify(r));
  const sharp = [0, 1, 2].reduce((a, k) => a + (r.at[k] || 0), 0);
  assert.ok(r.late > 0.1, 'the game’s own work makes frames late, as it did there: ' + JSON.stringify(r));
  assert.ok(sharp > 0.9, 'as sharp as its card can draw nearly all of the time: ' + JSON.stringify(r));
  assert.ok(r.worst <= 3, 'never far under it: ' + JSON.stringify(r));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('a picture too heavy for the card is still made smaller while the game’s own work is long too', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // 25 ms at full size, 16.5 at 0.7; the game's own work 12, over 13.7 in one frame of five
  const r = await play60(page, 100, '9+16*pr*pr', '12', 0.2);
  console.log(JSON.stringify(r));
  assert.ok(r.lvl >= 2 && r.lvl <= 4, 'steps down until the picture fits: ' + JSON.stringify(r));
  assert.ok(r.missedLast < 0.06, 'and its frames come in time: ' + JSON.stringify(r));
  await ctx.close();
});

test('a page kept waiting in its drawing calls is waiting for the card: the picture is made smaller', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // the card's time is spent inside the page's own frame: 5 ms of work and 26 ms of drawing at full size, 10.7 at 0.55
  const r = await page.evaluate(() => { const Q = realmstead.QUAL, V = 1000 / 60; let t = 0, n = 0, late = 0, small = 0;
    while (t < 90000) { const pr = realmstead.POST.pr, pic = 4 + 22 * pr * pr, d = Math.ceil((5 + pic) / V) * V; realmstead.qualityTick(d, 5 + pic, pic); t += d; if (t > 30000) { n++; if (d > 1.5 * V) late++; if (Q.lvl >= 3) small++; } }
    return { small: +(small / n).toFixed(3), late: +(late / n).toFixed(3) }; });   // (edits170: over the last minute, not at its last frame: a larger size is tried now and then)
  assert.ok(r.small > 0.96 && r.late < 0.04, 'steps down until its frames come in time: ' + JSON.stringify(r));
  await ctx.close();
});

test('every frame tells the chooser its own work and its drawing time', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  const r = await page.evaluate(() => { const Q = realmstead.QUAL, burn = ms => { const t = performance.now(); while (performance.now() - t < ms); }, out = {};
    window.__pump(4, 16.7); out.own0 = Q.own; out.pic0 = Q.pic;
    // 40 ms of the game's own work outside the drawing, once a frame
    const o = document.getElementById; let k = true; document.getElementById = function (i) { if (k) { k = false; burn(40); } return o.call(this, i); };
    window.__pump(1, 16.7); out.own1 = Q.own; out.pic1 = Q.pic; document.getElementById = o;
    // 40 ms inside the drawing
    const rr = realmstead.renderer.render; window.__noDraw = false; k = true; realmstead.renderer.render = function () { if (k) { k = false; burn(40); } }; window.__pump(1, 16.7); out.own2 = Q.own; out.pic2 = Q.pic; realmstead.renderer.render = rr; window.__noDraw = true;
    return out; });
  console.log(JSON.stringify(r));
  assert.ok(r.own1 > 39 && r.pic1 < 20, 'work outside the drawing is the game’s own: ' + JSON.stringify(r));
  assert.ok(r.own2 > 39 && r.pic2 > 39, 'time in the drawing is told apart: ' + JSON.stringify(r));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

// (edits167) A machine whose card tells its own time (the owner, 28 December: the reports of their play showed the picture at half size in towns, where the
// late frames were the game's own work). Each frame the game works `own` ms and the card G(pixel ratio, time) ms for the picture, a tenth more or less, and
// one picture in twenty tells its time as the browser does: the shadows apart (drawn with every second picture), then the scene and what is laid over it.
const card = (page, secs, G, own, from) => page.evaluate(([secs, G, own, from]) => {
  const R = realmstead, Q = R.QUAL, C = R.CLK, V = 1000 / 60, g = new Function('pr', 't', 'return ' + G), o = new Function('t', 'return ' + own); C.on = true; C.seen = 6; C.shK = 0.5; Q.lvl = from; Q.wait = 12; R.applyQuality();
  let t = 0, n = 0, s = 2463534242, was = Q.lvl, late = 0; const at = {}, steps = [], heavy = { n: 0, ms: 0 }; const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967295 * 2 - 1; };
  while (t < secs * 1000) { const x = g(R.POST.pr, t / 1000) * (1 + 0.1 * u()), w = o(t / 1000) * (1 + 0.2 * u()), d = Math.ceil(Math.max(x, w + 1.5) / V - 1e-9) * V; if (++n % 20 === 0) __tell(x);
    R.qualityTick(d, w, Math.min(w, 4)); t += d; at[Q.lvl] = (at[Q.lvl] || 0) + d; if (d > 1.5 * V) late++; if (x > V) heavy.ms += d; if (Q.lvl !== was) { steps.push([Math.round(t / 1000), was, Q.lvl]); was = Q.lvl; } }
  for (const k in at) at[k] = +(at[k] / t).toFixed(3); return { lvl: Q.lvl, at, steps, late: +(late / n).toFixed(3), heavy: +(heavy.ms / t).toFixed(3), kept: localStorage.getItem('realmstead.qual7') };
}, [secs, G, own, from]);
const M1_SCREEN = { viewport: { width: 1600, height: 902 }, deviceScaleFactor: 1.8 };

test('where the card tells its own time the picture grows as sharp as the card can draw it, however many frames the game’s own work makes late', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // 4 ms at the smallest size, 6.9 at 0.55, 9.7 at 0.7, 13.1 at 0.85, 17.1 in full; the game works 14 ms and more in a town
  const r = await card(page, 110, '2.5+6.5*pr*pr', '14+3*Math.sin(t)', 6);   // (long enough to hold the size it finds for the half minute after which it is remembered)
  console.log(JSON.stringify(r));
  assert.ok(r.late > 0.2, 'many frames late: ' + JSON.stringify(r)); assert.ok(r.lvl <= 2, 'as sharp as it can be: ' + JSON.stringify(r));
  assert.ok(r.steps.filter(q => q[2] <= 3)[0][0] <= 25, 'and soon: ' + JSON.stringify(r.steps)); assert.ok(r.steps.every((q, i) => q[2] < q[1] || q[1] === 0 && q[0] - r.steps[i - 1][0] <= 3), 'back only from a size too heavy for it, at once: ' + JSON.stringify(r.steps));
  assert.equal(r.kept, r.lvl + ',-1', 'and remembered');
  await ctx.close();
});

test('a picture grown too heavy for the card is made smaller within three seconds, as far as it takes', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // out of the town into a jungle after 60 s: 30 ms where the picture took 13, 12 at 0.47 of full size
  const r = await card(page, 100, 't<60?2.5+6.5*pr*pr:4+16*pr*pr', '8', 3);
  console.log(JSON.stringify(r));
  const d = r.steps.filter(q => q[0] >= 60 && q[0] <= 63 && q[2] > q[1]); assert.ok(d.length >= 1 && d[d.length - 1][2] >= 3, 'down to a size it can draw within three seconds: ' + JSON.stringify(r.steps));
  assert.ok(r.lvl >= 3 && r.lvl <= 5, 'to a size it can draw: ' + JSON.stringify(r)); assert.ok(r.heavy < 0.07, 'a few seconds too heavy: ' + JSON.stringify(r));
  await ctx.close();
});

test('between two sizes, one easy and the next too heavy, it tries the larger ever less often', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  const r = await card(page, 900, '1+9.5*pr*pr', '6', 3);   // 7.5 ms at 0.55, 11.5 at 0.7, 16.4 at 0.85
  console.log(JSON.stringify(r)); assert.ok(r.steps.filter(q => q[2] < q[1] && q[2] === 1).length <= 7, 'seven tries in a quarter of an hour at most: ' + JSON.stringify(r.steps));
  assert.ok((r.at[2] || 0) > 0.9, 'at the size that fits: ' + JSON.stringify(r.at)); assert.ok(r.heavy < 0.02, 'hardly ever over its time: ' + JSON.stringify(r));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

// (edits170) A card that slows itself down when it has little to do. The owner's reports of 29 December (an Apple M1, a small screenful of 800x451): the card
// told 15 to 18 ms a picture, with every frame on time and the game's own work at 5 ms of 16.7. Such a card runs at the slowest speed that still does the work
// in time (its clock goes from 0.31 of full speed to full), so what it tells is nearly a whole frame at any size. The chooser of edits167 took that for the
// card's limit and left the picture at its smallest for good. X(pixel ratio, time): what the picture takes at full speed; the speed is looked at every tenth
// of a second; one picture's end overlaps the next one's start, so it tells a sixth more than it takes (`over`). `hit`: hold-ups a second, each a long frame and up to six
// more of which three in five come a sixtieth late, for nothing the game's own work or the picture did.
const apple = (page, secs, X, own, from, o = {}) => page.evaluate(([secs, X, own, from, o]) => {
  const R = realmstead, Q = R.QUAL, C = R.CLK, V = 1000 / 60, S = [0.31, 0.41, 0.56, 0.72, 0.88, 1], g = new Function('pr', 't', 'return ' + X), w0 = new Function('t', 'return ' + own), hit = o.hit && new Function('t', 'return ' + o.hit); C.on = o.clock !== false; C.seen = 6; C.shK = 0.5;
  Q.lvl = from; Q.base = o.base === undefined ? -1 : o.base; Q.clock = Q.block = Q.fail = Q.easy = Q.chk = Q.okG = 0; Q.wait = 6; Q.no = []; R.applyQuality();   // (nothing left of a run before)
  let t = 0, n = 0, s = o.seed || 2463534242, was = Q.lvl, sp = 0, top = 0, late = 0, lateN = 0, nN = 0, next = 1000, after = 0; const at = {}, steps = []; const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967295 * 2 - 1; };
  while (t < secs * 1000) { const x = g(R.POST.pr, t / 1000) * (1 + 0.1 * u()), y = x / S[sp], w = w0(t / 1000) * (1 + 0.2 * u()); let d = Math.ceil(Math.max(y, w + 1.5) / V - 1e-9) * V;
    if (hit && t > next) { next = t - Math.log(0.5 - 0.5 * u()) * 1000 / hit(t / 1000); d = Math.ceil((30 + 15 * (1 + u()) ** 2) / V) * V; after = Math.floor((1 + u()) * 3.5); } else if (after > 0) { after--; if (u() < 0.2) d = Math.max(d, 2 * V); }
    top = Math.max(top, x); if (++n % 6 === 0) { while (sp < 5 && top / S[sp] > 0.95 * V) sp++; while (sp > 0 && top / S[sp - 1] < 0.85 * V) sp--; top = 0; }
    if (n % 20 === 0 && C.on) __tell(y * (o.over || 1.16));
    R.qualityTick(d, w, Math.min(w, 2)); t += d; at[Q.lvl] = (at[Q.lvl] || 0) + d; if (d > 1.5 * V) late++; if (t > (o.after || 60) * 1000) { nN++; if (d > 1.5 * V) lateN++; }
    if (Q.lvl !== was) { steps.push([Math.round(t / 1000), was, Q.lvl]); was = Q.lvl; } }
  for (const k in at) at[k] = +(at[k] / t).toFixed(3); return { lvl: Q.lvl, at, steps, late: +(late / n).toFixed(4), lateThen: +(lateN / nN).toFixed(4), told: +C.ms.toFixed(1), base: Q.base };
}, [secs, X, own, from, o]);
// at 0.495 of a dot 5.7 ms at full speed, 7.3 at 0.6, 9.2 at 0.705, 11.7 at 0.825, 17.4 at 1.05
const M1_WILD = '2+14*pr*pr';

test('a card that slows down when it has little to do always tells nearly a full frame: the picture still grows as sharp as it can draw in time', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  const r = await apple(page, 300, M1_WILD, '5', 6, { base: 6 });
  console.log(JSON.stringify(r));
  const first = r.steps.find(q => q[2] === 3);
  assert.ok(first && first[0] <= 40, 'as sharp as it can be within forty seconds: ' + JSON.stringify(r.steps));
  assert.ok((r.at[3] || 0) > 0.8, 'and it stays there: ' + JSON.stringify(r));
  assert.ok(r.lateThen < 0.012, 'hardly a frame late: ' + JSON.stringify(r));
  assert.ok(r.steps.filter(q => q[2] === 2).length <= 5, 'the next size, too heavy, is tried ever less often: ' + JSON.stringify(r.steps));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('so it does in a town, where the game’s own work makes frames late', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  const r = await apple(page, 240, '3+13*pr*pr', '13+3*Math.sin(t)', 6, { base: 6 });   // 11.8 ms at 0.825, 17.3 at 1.05
  console.log(JSON.stringify(r));
  assert.ok(r.late > 0.1, 'many frames late: ' + JSON.stringify(r));
  const first = r.steps.find(q => q[2] === 3); assert.ok(first && first[0] <= 60, 'as sharp as it can be within a minute: ' + JSON.stringify(r.steps));
  assert.ok((r.at[3] || 0) + (r.at[2] || 0) > 0.7, 'and it stays sharp: ' + JSON.stringify(r));
  await ctx.close();
});

// (edits210) The owner's evening of 30 December, half a minute a line: the median of the game's own work, ms, as their page told it. It grew from 12 to 34 ms and fell again to 15. The
// card, which told 17 to 21 ms at 0.7 of a dot, drew 1.27 dots by the fourth minute and told 34 to 50 there: every frame was put down to the game's own work, first to
// make the picture larger, then to leave it so for three minutes more, at 28 frames a second, when that work was short again.
const EVE = [12.2, 12.8, 17.8, 21.5, 23.5, 24.2, 25.6, 29.3, 29.2, 34.1, 29.6, 27.4, 17.3, 17.1, 15.8, 15.1, 16.3, 14.2];
test('a long spell of the game’s own work makes the picture no larger than the card can draw in time, and its end is felt at once (the owner’s evening, played back)', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  const own = '[' + EVE.join(',') + '][Math.min(' + (EVE.length - 1) + ',t/30|0)]', X = '(1.5+13.5*pr*pr)*(t>345?1.35:1)';   // 8.2 ms at 0.705, 10.7 at 0.825, 16.4 at 1.05, 23.4 at 1.275 at full speed; a third slower once it was hot
  const o = { base: 6, over: 1.37, hit: '0.05' }, r = await apple(page, EVE.length * 30, X, own, 5, o), late = await apple(page, EVE.length * 30, X, own, 5, { ...o, after: 375 });
  console.log(JSON.stringify(r)); console.log(JSON.stringify({ steps: late.steps, lateThen: late.lateThen }));
  assert.ok((r.at[0] || 0) + (r.at[1] || 0) + (r.at[2] || 0) < 0.03, 'never larger than its time allows: ' + JSON.stringify(r.at));
  assert.ok((r.at[6] || 0) < 0.15, 'nor small because of the work: ' + JSON.stringify(r.at));
  assert.ok(r.steps.length <= 12, 'and it does not go to and fro: ' + JSON.stringify(r.steps));
  assert.ok(late.lateThen < 0.62, 'when the work is short again, frames come in time as far as it lets them: ' + late.lateThen);
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('a picture that is too large when the game’s own work is long gives way within four seconds of that work growing short', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  const r = await apple(page, 60, '(1.5+13.5*pr*pr)*1.35', '16.5', 1, { base: 1, over: 1.37, after: 5 });   // drawn at 1.275 dots, told 43: 31 ms of the card's, 16.5 of the game's own
  console.log(JSON.stringify(r));
  const d = r.steps.find(q => q[2] >= 3); assert.ok(d && d[0] <= 10, 'smaller at once: ' + JSON.stringify(r.steps)); assert.ok(r.lvl >= 3 && r.lvl <= 5, 'to a size it has time for: ' + JSON.stringify(r));
  await ctx.close();
});

test('a machine that tells no time finds the same size, and one timed too low behind the loading card is not held down by it', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  const r = await apple(page, 300, M1_WILD, '5', 6, { base: 6, clock: false });
  console.log(JSON.stringify(r));
  const first = r.steps.find(q => q[2] === 3); assert.ok(first && first[0] <= 60, 'within a minute: ' + JSON.stringify(r.steps));
  assert.ok((r.at[3] || 0) > 0.75 && r.lateThen < 0.012, 'and it stays there, hardly a frame late: ' + JSON.stringify(r));
  await ctx.close();
});

test('late frames while the card tells of time to spare are not the picture’s', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // the card takes 5 ms a picture and tells it truly; one frame in ten is late for something else (another page, the system)
  const r = await page.evaluate(() => { const R = realmstead, Q = R.QUAL, C = R.CLK, V = 1000 / 60; C.on = true; C.seen = 6; C.shK = 0.5; Q.lvl = 1; Q.base = 1; Q.clock = 0; R.applyQuality(); let t = 0, n = 0, worst = 1;
    while (t < 120000) { const d = ++n % 10 === 0 ? 2 * V : V; if (n % 20 === 0) __tell(5); R.qualityTick(d, 5, 2); t += d; worst = Math.max(worst, Q.lvl); } return { lvl: Q.lvl, worst }; });
  assert.ok(r.worst <= 1 && r.lvl <= 1, 'never smaller: ' + JSON.stringify(r));
  await ctx.close();
});

test('from a light place into a heavy one the picture gives way within three seconds, and grows again in the open', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // the wild; from 60 to 120 s a forest that takes half as much again; then the open, with far fewer triangles in view
  const r = await page.evaluate(() => { const R = realmstead, Q = R.QUAL, C = R.CLK, V = 1000 / 60, S = [0.31, 0.41, 0.56, 0.72, 0.88, 1]; C.on = true; C.seen = 6; C.shK = 0.5; Q.lvl = 3; Q.base = 3; Q.clock = 0; R.applyQuality();
    let t = 0, n = 0, sp = 5, top = 0, was = 3; const steps = [], late = [0, 0, 0], N = [0, 0, 0];
    while (t < 260000) { const k = t < 60000 ? 0 : t < 120000 ? 1 : 2, pr = R.POST.pr, x = (2 + 14 * pr * pr) * (k === 1 ? 1.6 : 1), y = x / S[sp], d = Math.ceil(Math.max(y, 6) / V - 1e-9) * V; R.POST.tri = k === 1 ? 1.6e6 : 9e5;
      top = Math.max(top, x); if (++n % 6 === 0) { while (sp < 5 && top / S[sp] > 0.95 * V) sp++; while (sp > 0 && top / S[sp - 1] < 0.85 * V) sp--; top = 0; } if (n % 20 === 0) __tell(y * 1.15);
      R.qualityTick(d, 5, 2); t += d; N[k]++; if (d > 1.5 * V) late[k]++; if (Q.lvl !== was) { steps.push([+(t / 1000).toFixed(1), was, Q.lvl]); was = Q.lvl; } }
    R.POST.tri = 0; return { steps, late: late.map((v, i) => +(v / N[i]).toFixed(3)), lvl: Q.lvl }; });
  console.log(JSON.stringify(r));
  const d = r.steps.filter(q => q[0] >= 60 && q[0] < 120 && q[2] > q[1]); assert.ok(d.length && d[0][0] <= 63, 'smaller within three seconds: ' + JSON.stringify(r.steps));
  assert.ok(r.late[1] < 0.08, 'few frames late in the forest: ' + JSON.stringify(r)); const up = r.steps.find(q => q[0] >= 120 && q[2] === 3); assert.ok(up && up[0] <= 185, 'and back within a minute in the open: ' + JSON.stringify(r.steps)); assert.equal(r.lvl, 3);
  await ctx.close();
});

test('a card whose clock tells nonsense is not believed while its frames come late', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx);
  // it tells 1 ms whatever it draws; in truth 36 ms in full, 17 at 0.825, 13 at 0.705
  const r = await page.evaluate(() => { const R = realmstead, Q = R.QUAL, C = R.CLK, V = 1000 / 60; C.on = true; C.seen = 6; C.shK = 0.5; Q.lvl = 1; Q.base = 1; Q.clock = 0; R.applyQuality(); let t = 0, n = 0, was = 1; const steps = [];
    while (t < 90000) { const pr = R.POST.pr, d = Math.ceil((5 + 14 * pr * pr) / V) * V; if (++n % 20 === 0) __tell(1); R.qualityTick(d, 5, 2); t += d; if (Q.lvl !== was) { steps.push([+(t / 1000).toFixed(1), was, Q.lvl]); was = Q.lvl; } }
    return { lvl: Q.lvl, steps, ema: +Q.ema.toFixed(1), on: C.on }; });
  console.log(JSON.stringify(r));
  assert.ok(r.lvl >= 3 && r.ema < 17.5, 'made smaller until its frames come in time: ' + JSON.stringify(r)); assert.ok(r.steps[0] && r.steps[0][0] <= 20, 'within twenty seconds: ' + JSON.stringify(r.steps));
  await ctx.close();
});

// (edits173) The owner's laptop later that night (a new world): at the fourth size not one frame was late for the picture, and the card told 19.7 ms for it; yet the
// picture went down to the sixth size again and again and came back a size every 45 seconds, so three quarters of the play were drawn at 960x541. What had made frames
// late were hold-ups: six late frames within two seconds were enough, whatever made them so.
const SEEDS = [2463534242, 88172645, 521288629];
test('hold-ups do not make the picture smaller: a size the card has in time is kept while a new world is built and after', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx), out = [];
  for (const seed of SEEDS) out.push(await apple(page, 300, M1_WILD, '7', 3, { base: 3, over: 1.5, hit: 't<30?0.5:0.12', seed }));
  console.log(JSON.stringify(out));
  for (const r of out) { assert.ok(r.late > 0.004, 'there were some: ' + JSON.stringify(r)); assert.ok((r.at[2] || 0) + (r.at[3] || 0) > 0.93, 'as sharp as the card can: ' + JSON.stringify(r)); assert.ok(r.steps.every(q => q[2] <= 4), 'never far under it: ' + JSON.stringify(r.steps)); }
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('and from a small size it is back at that one within a minute, in spite of them', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT);
  const page = await world(ctx), out = [];
  for (const seed of SEEDS) { const r = await apple(page, 120, M1_WILD, '7', 6, { base: 3, over: 1.5, hit: '0.12', seed }), f = r.steps.find(q => q[2] === 3); out.push([f ? f[0] : 999, r.at, r.steps]); }
  console.log(JSON.stringify(out)); for (const [t] of out) assert.ok(t <= 60, 'within a minute: ' + JSON.stringify(out));
  await ctx.close();
});

test('a smaller size is remembered for the next visit only once the next larger was tried and was too heavy', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT); await ctx.addInitScript(() => { try { localStorage.setItem('realmstead.qual7', '3,3'); } catch (e) { } });
  const page = await world(ctx);
  // sunk a size for whatever reason, forty seconds there with every frame on time, the larger not tried yet; then a card that is late at the larger one
  const r = await page.evaluate(() => { const R = realmstead, Q = R.QUAL, V = 1000 / 60, kept = () => localStorage.getItem('realmstead.qual7'), out = { first: Q.lvl, was: kept() }; Q.lvl = 4; Q.base = 3; Q.kept = 3; R.applyQuality(); Q.wait = 200; Q.easy = 0; Q.clock = 40;
    const go = secs => { for (let t = 0; t < secs * 1000;) { const d = R.POST.pr > 0.8 ? 2 * V : V; R.qualityTick(d, 5, 2); t += d; } }; go(40); out.then = kept(); out.lvl = Q.lvl; Q.wait = 2; go(50); out.last = kept(); out.lvlLast = Q.lvl; return out; });
  console.log(JSON.stringify(r)); assert.equal(r.first, 3); assert.equal(r.lvl, 4); assert.equal(r.then, r.was, 'nothing learned of the larger size, nothing remembered: ' + JSON.stringify(r));
  assert.equal(r.lvlLast, 4); assert.equal(r.last, '4,3', 'the larger was too heavy: now it is');
  await ctx.close();
});

test('sizes sunk for hold-ups or a battery saver, or grown on the game’s own long work, by the choosers before this one are forgotten', async () => {
  const ctx = await browser.newContext(M1_SCREEN); await ctx.addInitScript(INIT); await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); localStorage.setItem('realmstead.qual4', '5,3'); localStorage.setItem('realmstead.qual5', '1,1'); localStorage.setItem('realmstead.qual6', '6,3'); } } catch (e) { } });
  const page = await world(ctx);
  const r = await page.evaluate(() => ({ lvl: realmstead.QUAL.lvl, old: localStorage.getItem('realmstead.qual4') || localStorage.getItem('realmstead.qual5') || localStorage.getItem('realmstead.qual6') }));
  assert.deepEqual(r, { lvl: 0, old: null }); await ctx.close();
});
