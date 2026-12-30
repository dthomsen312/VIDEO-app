// The opening's first frames make no new shaders (the owner, 20 December: "It's literally unplayable because it's so choppy and
// so laggy"). A shader the graphics card has not drawn with before is made the first time something is drawn with it, and the
// frame waits for it: on some machines a tenth of a second or more each. The opening's first two frames made five. Now they are
// made behind the loading card.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/prewarm.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
});
after(async () => { if (browser) await browser.close(); });

test('the opening\'s first frames make no new shaders: they were made behind the loading card', { timeout: 900000 }, async () => {
  await page.evaluate(() => __pump(3, 33));   // the title drawn, its shaders made
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && document.getElementById('loading').hidden))) break; await sleep(500); }
  const p0 = await page.evaluate(() => realmstead.renderer.info.programs.length);
  // the names over shops and stands, drawn apart since edits207: the first of them in sight must not wait for its shader either
  assert.ok(await page.evaluate(() => realmstead.renderer.info.programs.some(p => /plate207/.test(p.cacheKey))), 'the shader of the name plates is not made behind the loading card');
  await page.evaluate(() => __pump(6, 33));
  const p1 = await page.evaluate(() => realmstead.renderer.info.programs.length);
  const made = await page.evaluate(n => realmstead.renderer.info.programs.slice(n).map(p => p.name), p0);
  console.log(JSON.stringify({ before: p0, after: p1, made }));
  assert.equal(p1 - p0, 0, 'shaders made in the first six frames of play: ' + JSON.stringify(made));
  assert.deepEqual(errors, []);
});
