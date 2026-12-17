// From the title into a world. The title builds the world of the seed in its box to stand behind it; Start used to
// build that same world again behind the loading card (about four seconds). Start now plays the title's own world when
// its seed is the one in the box and nothing has been played on it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/boot.test.mjs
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
});
after(async () => { if (browser) await browser.close(); });

// clicks Start and waits until the world is being played; what the world was made of, and how long it took
const START = `async () => {
  const R = realmstead, t0 = performance.now();
  document.getElementById('start').click();
  for (let i = 0; i < 600 && (document.getElementById('loading').hidden === false || !document.getElementById('title').hidden); i++) await new Promise(r => setTimeout(r, 50));
  const ms = performance.now() - t0, P = R.player;
  return { ms: Math.round(ms), seed: R.mp.SEED, same: R.cities[0] === window.__c0, time: R.time, at: [Math.round(P.x), Math.round(P.z)], spawn: [Math.round(R.spawn.x), Math.round(R.spawn.z)], titleHidden: document.getElementById('title').hidden };
}`;

test("Start plays the title's own world at once", { timeout: 180000 }, async () => {
  const seed = await page.evaluate(() => { window.__c0 = realmstead.cities[0]; return +document.getElementById('seed').value; });
  const r = await page.evaluate(`(${START})()`);
  assert.equal(r.titleHidden, true, 'in the world');
  assert.equal(r.seed, seed, 'the seed in the box');
  assert.equal(r.same, true, 'the very world the title stood in front of (it was built a second time)');
  assert.ok(r.ms < 1500, 'into the world in ' + r.ms + ' ms');
  assert.deepEqual(r.at, r.spawn, 'the player starts at the spawn');
  assert.ok(r.time < 0.11, 'at the start of the first day: ' + r.time);
  await sleep(500); await page.evaluate(() => __pump(10));
  assert.deepEqual(errors, []);
});

test('back at the title, Start gives the same seed a fresh world, not the one played on', { timeout: 180000 }, async () => {
  const seed = await page.evaluate(() => {
    const R = realmstead; R.player.x += 30; R.give('wood', 7);   // play a little
    document.getElementById('totitle').click();
    window.__c0 = R.cities[0]; return +document.getElementById('seed').value;
  });
  const r = await page.evaluate(`(${START})()`);
  assert.equal(r.seed, seed, 'the same seed');
  assert.equal(r.same, false, 'a world built afresh');
  assert.deepEqual(r.at, r.spawn, 'back at the spawn');
});

test('a seed typed into the box is the world Start makes', { timeout: 180000 }, async () => {
  await page.evaluate(() => { document.getElementById('totitle').click(); window.__c0 = realmstead.cities[0]; document.getElementById('seed').value = '4242'; });
  const r = await page.evaluate(`(${START})()`);
  assert.equal(r.seed, 4242);
  assert.equal(r.same, false, 'a world built for that seed');
  assert.deepEqual(errors, []);
});
