// The road from a mountain path's foot to the roads has no cliff in it. Each path up a great peak is joined at its foot to
// the nearest road by a short road of its own, and that road was found across the bare land: it could not see the shelves
// the mountain paths had cut into the slopes, which no road paints over. Seed 909's road left one path's foot and stepped
// 4.6 m down onto another path's shelf four metres off; seed 3's crossed a stack of one path's hairpins (shelves at 116,
// 106 and 87 m, side by side); seed 17's climbed the bank a path's foot was cut into (found by the bots' roads test:
// 11 cliffs on 6 of 21 seeds, every one on such a road). A foot's road is now laid on trial first, eased as the roads are
// eased, and measured: one with a step in it is found again another way (round that place, setting off from the foot in
// another direction, or to another road), and a foot hemmed in by banks on every side is left without one.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/spurs.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady } from '../online/harness.mjs';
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
  page.setDefaultTimeout(600000);
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
});
after(async () => { if (browser) await browser.close(); });

// a fresh world from the seed, every road laid and eased (the bots' roads test), then: its verdict, and the mountain
// paths' feet and how many have a road within 12 m
const LAY = `async S => { const R = realmstead, rep = await R.bots.run({ seed: S, tests: ['roads'] }), x = rep.results[0];
  const feet = R.roads.filter(r => r.mtn).map(r => r.pts[0]), wagon = R.roads.filter(r => !r.mtn);
  const joined = feet.filter(f => wagon.some(r => r.pts.some(p => Math.hypot(p[0] - f[0], p[1] - f[1]) < 12))).length;
  return { seed: S, ok: x.ok, info: x.info, feet: feet.length, joined }; }`;

const seen = [];
for (const seed of [909, 3, 17]) {
  test('seed ' + seed + ': no cliff on any road, the roads from the mountain paths\' feet included', { timeout: 300000 }, async () => {
    const r = await page.evaluate(`(${LAY})(${seed})`); seen.push(r);
    assert.ok(r.ok, 'the roads should have no cliff in them: ' + JSON.stringify(r));
  });
}

test('most mountain paths are still joined to the roads at their feet', () => {
  const feet = seen.reduce((s, r) => s + r.feet, 0), joined = seen.reduce((s, r) => s + r.joined, 0);
  assert.ok(feet >= 6, 'these worlds should have mountain paths: ' + JSON.stringify(seen));
  assert.ok(joined >= feet * 0.8, 'at least four in five feet should have a road within 12 m: ' + JSON.stringify(seen));
});

test('no page errors', () => { assert.deepEqual(errors, []); });
