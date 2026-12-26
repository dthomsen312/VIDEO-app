// The drawing size a machine starts at (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy"; the owner's friends join by link, each of them on a first visit). The drawing-size steps (QUAL) began a first visit
// at full size, left a world's first twelve seconds alone and then stepped down a step or two every six seconds: on a laptop
// whose graphics take 60 ms over a full-size picture, the first half minute of a first visit came at about 15 frames a second.
// With no level remembered, the game now times the opening's picture behind the loading card at the drawing sizes (each picture
// drawn and waited for) and starts at the sharpest whose picture takes at most 13 ms; a remembered level is taken as it is.
// tests/init.js turns this timing off for the other tests (written for full size); here it is on.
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

async function world(ctx, { draw = true } = {}) {
  const page = await ctx.newPage(); page.errs = [];
  page.on('pageerror', e => page.errs.push(String(e).slice(0, 300)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(window.realmstead && (!realmstead.ART || realmstead.ART.ready)))) break; await new Promise(r => setTimeout(r, 500)); }
  await page.evaluate(() => { document.getElementById('seed').value = '4242'; });
  await page.evaluate(d => { window.__noDraw = !d; document.getElementById('start').click(); }, draw);
  for (let k = 0; k < 60; k++) { await page.evaluate(() => window.__pump(20, 33)); if (await page.evaluate(() => !document.getElementById('hud').hidden && !!realmstead.player)) break; }
  return page;
}
const timed = async ctx => { await ctx.addInitScript(INIT); await ctx.addInitScript(() => { delete window.__noBench; }); };

test('with no level remembered, a machine whose full-size picture takes long starts play at a size its picture fits', { timeout: 300000 }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } }); await timed(ctx);
  // (edits141) a level kept by an older build does not count: those builds sank it for late frames that were not the picture's
  await ctx.addInitScript(() => { try { localStorage.setItem('realmstead.qual', '6'); } catch (e) { } });
  const page = await world(ctx);
  const r = await page.evaluate(() => { const Q = realmstead.QUAL; return { lvl: Q.lvl, bench: Q.bench || null, pr: realmstead.POST.pr, max: Q.benchMax }; });
  console.log(JSON.stringify(r));
  const b = r.bench;
  assert.ok(b, 'the picture was timed behind the loading card');
  assert.ok(b.t0 > 13, 'a full-size picture takes long with software graphics: ' + JSON.stringify(b));
  assert.ok(r.lvl >= 3, 'play begins at a smaller drawing size: ' + JSON.stringify(r));
  if (b.ms[r.lvl] !== undefined) assert.ok(b.ms[r.lvl] < b.t0, 'whose picture is quicker: ' + JSON.stringify(b));
  else assert.ok(b.cut && r.lvl === 6, 'or, the timing cut short, the smallest: ' + JSON.stringify(b));
  assert.ok(Object.keys(b.ms).length <= 4, 'timed at four sizes at most: ' + JSON.stringify(b));
  assert.ok(b.took < r.max + Math.max(b.t0, 450) + 500, 'and the timing is cut short past its time: ' + JSON.stringify(b));
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('a remembered level is taken as it is, unmeasured', { timeout: 300000 }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await timed(ctx);
  await ctx.addInitScript(() => { try { localStorage.setItem('realmstead.qual2', '2,1'); } catch (e) { } });
  const page = await world(ctx);
  const r = await page.evaluate(() => ({ lvl: realmstead.QUAL.lvl, base: realmstead.QUAL.base, bench: realmstead.QUAL.bench || null }));
  assert.equal(r.lvl, 2, 'the remembered level'); assert.equal(r.base, 1, 'and the level the card was timed at');
  assert.equal(r.bench, null, 'nothing timed');
  assert.deepEqual(page.errs, []);
  await ctx.close();
});

test('the pick: the sharpest drawing size whose picture takes at most 13 ms, timed at four sizes at most', { timeout: 300000 }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await timed(ctx);
  const page = await world(ctx, { draw: false });
  // a machine played by its pictures' times at the drawing size each is timed at (the screen's pixel ratio here is 1)
  const r = await page.evaluate(() => { const R = realmstead;
    const run = f => { const fn = new Function('pr', 'return ' + f); let n = 0; const lvl = R.qualBench(() => { n++; return fn(R.POST.pr); });
      return { lvl, n, now: R.QUAL.lvl, pr: R.POST.pr }; };
    return { quick: run('4+4*pr*pr'), edge: run('13'), mid: run('6+30*pr*pr'), slow: run('200') }; });
  console.log(JSON.stringify(r));
  assert.deepEqual([r.quick.lvl, r.quick.n], [0, 1], 'a quick machine stays at full size, timed once: ' + JSON.stringify(r.quick));
  assert.equal(r.edge.lvl, 0, '13 ms fits: ' + JSON.stringify(r.edge));
  // 36 ms at full size, 15.1 at 0.55, 12.6 at 0.47, 10.8 at 0.4
  assert.equal(r.mid.lvl, 4, 'the first size under 13 ms: ' + JSON.stringify(r.mid));
  assert.ok(Math.abs(r.mid.pr - 0.47) < 1e-6 && r.mid.now === 4, 'and the game draws at it: ' + JSON.stringify(r.mid));
  assert.equal(r.slow.lvl, 6, 'a machine slow at every size takes the smallest: ' + JSON.stringify(r.slow));
  for (const k of ['quick', 'edge', 'mid', 'slow']) assert.ok(r[k].n <= 4, k + ' timed at four sizes at most: ' + r[k].n);
  assert.deepEqual(page.errs, []);
  await ctx.close();
});
