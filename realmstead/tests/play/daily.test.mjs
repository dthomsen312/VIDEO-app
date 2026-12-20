// A new day without a freeze (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy").
// Once a game day (every 10 minutes of play) the realms grow: a capital rises a tier and its city spreads, envoys ride
// between capitals. On seed 4242 the frame the day turned on took 223 to 721 ms: a second city growing finished the first
// one's layout at once, each capital's keep was built again in one go (and once more when its city was laid out), an
// envoy's road was searched for whole, and the grown city's mesh came in slices of up to 115 ms.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/daily.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; __pump(300, 33); });
});
after(async () => { if (browser) await browser.close(); });

test('the realms grow at the turn of each day without holding a frame, and every grown keep is built', { timeout: 1200000 }, async () => {
  const days = [];
  const tiers = () => page.evaluate(() => realmstead.towers.filter(t => t.isCapital).map(t => t.tier));
  const t0 = await tiers();
  for (let d = 0; d < 6; d++) {
    // a second of game time before the day turns, then frame by frame until it does
    const day0 = await page.evaluate(() => { const T = realmstead.time; realmstead.setTime(Math.floor(T) + 1 - 0.0004); __pump(3, 16.7); return Math.floor(realmstead.time); });
    const turn = await page.evaluate(day0 => { for (let k = 0; k < 200; k++) { const t = performance.now(); __pump(1, 16.7); const ms = performance.now() - t; if (Math.floor(realmstead.time) !== day0) return ms; } return -1; }, day0);
    // the 3 s after it: the growth, the keep and the city's mesh, a few ms a frame
    const after = await page.evaluate(() => { let worst = 0; for (let k = 0; k < 180; k++) { const t = performance.now(); __pump(1, 16.7); worst = Math.max(worst, performance.now() - t); } return worst; });
    days.push({ turn: Math.round(turn), after: Math.round(after) });
  }
  const t1 = await tiers(), grew = t1.reduce((n, v, i) => n + (v - t0[i]), 0);
  // let whatever is still being made finish, then each capital's keep stands as its tier is
  const built = await page.evaluate(() => { const R = realmstead;
    for (let k = 0; k < 3000; k++) { if (!R.growJob && !(R.growQ || []).length && !(R.towerJobs && R.towerJobs.size)) break; __pump(1, 16.7); }
    return R.towers.filter(t => t.isCapital).map(t => ({ tier: t.tier, built: t.builtTier, keep: !!(t.city && t.city.castle && t.tier >= 4), cols: !!t.cols, wait: !!R.growJob || !!(R.growQ || []).length || !!(R.towerJobs && R.towerJobs.size) })); });
  const info = JSON.stringify({ days, tiers: [t0, t1], built });
  console.log(info);
  assert.ok(grew >= 2, 'the capitals grew at least twice in six days: ' + info);
  assert.ok(days.every(d => d.turn > 0), 'each day turned: ' + info);
  assert.ok(days.every(d => d.turn < 80), 'no frame the day turns on over 80 ms: ' + info);
  assert.ok(days.every(d => d.after < 100), 'no frame in the 3 s after it over 100 ms: ' + info);
  assert.ok(built.every(b => !b.wait && b.built === b.tier && (!b.keep || b.cols)), 'every capital\'s keep built as its tier is, nothing left waiting: ' + info);
  assert.deepEqual(errors, []);
});
