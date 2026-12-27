// The shadow picture is the same work every frame (the owner, 20 December: "It's literally unplayable because it's so choppy and
// so laggy"). It was 4096 texels square, drawn afresh every second frame: those frames took about twice the graphics card's time
// of the frames between, so frames came long, short, long, short, a judder even where the frames a second look fine. edits60
// made it 2048 square and drawn every frame at the top level; the levels below kept theirs, drawn every second frame (every third
// at the lowest), and the frames there came long, short, long, short as before (at the capital on seed 4242, 3 ms more in a frame
// with the shadow than in one without, at every level). Now it is drawn every frame at every level: 2048 square at the top three,
// 1024 at the next three, 512 at the lowest.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/shadow.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 160, height: 90 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; __pump(120, 33); });
});
after(async () => { if (browser) await browser.close(); });

test('the shadow picture drawn every frame at every level: 2048 square at the top three, 1024 at the next three, 512 at the lowest', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => {
    window.__noDraw = false; const R = realmstead, Q = R.QUAL, SM = R.renderer.shadowMap, s0 = SM.render.bind(SM); let n = 0;
    // (a picture without a light, the water's own and the clouds', asks for shadows too and draws none: only one with the sun in it counts)
    SM.render = function (l, s, c) { if (l.length && SM.enabled && (SM.autoUpdate || SM.needsUpdate)) n++; return s0(l, s, c); };
    const at = lvl => { Q.lvl = lvl; R.applyQuality(); Q.block = 1e9; __pump(2, 16.7); n = 0; __pump(12, 16.7); return { lvl, drawn: n, size: R.sun.shadow.mapSize.x }; };
    const out = [at(0), at(1), at(2), at(3), at(4), at(5), at(6), at(0)]; SM.render = s0; return out; });
  console.log(JSON.stringify(r));
  assert.deepEqual(r.map(x => [x.lvl, x.drawn, x.size]), [[0, 12, 2048], [1, 12, 2048], [2, 12, 2048], [3, 12, 1024], [4, 12, 1024], [5, 12, 1024], [6, 12, 512], [0, 12, 2048]]);
  assert.deepEqual(errors, []);
});
