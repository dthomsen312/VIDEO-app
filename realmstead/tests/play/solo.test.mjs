// Single player stays as it was: the game's own playtests pass, and a save has nothing of the shared world in it.
// Run: python3 build.py, serve public/ (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test realmstead/tests/play/solo.test.mjs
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
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
});
after(async () => { if (browser) await browser.close(); });

test("the game's own playtests pass (spawn, shop, roads, layout, save)", { timeout: 900000 }, async () => {
  const rep = await page.evaluate(() => realmstead.bots.run({ seed: 4242, tests: ['spawn', 'shop', 'roads', 'layout', 'save'] }));
  const bad = rep.results.filter(r => !r.ok).map(r => r.test + ': ' + r.info);
  assert.deepEqual(bad, [], 'failed: ' + bad.join(' | '));
  assert.ok(rep.total >= 5, 'ran ' + rep.total);
});

test('recruiting fills your own host, and a save has no shared-world pool in it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, m = R.mp, c = R.colony;
    if (!R.player.fac) m.foundRealm();
    const before = c.army || 0;
    m.recruit(5, false, {});
    const d = JSON.parse(JSON.stringify(m.serialize())), mine = d.factions.find(f => f.id === R.player.fac);
    return { before, after: c.army, tp: !!mine && 'tp' in mine, hasF: !!mine };
  });
  assert.equal(r.after, r.before + 5);
  assert.equal(r.hasF, true);
  assert.equal(r.tp, false);
  assert.deepEqual(errors, []);
});
