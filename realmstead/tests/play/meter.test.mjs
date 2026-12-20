// The frame meter. The owner, playing on their laptop on 20 December: "Feels so choppy right now." Measurements made
// here draw with software graphics, so they cannot say what the owner's own machine does. A switch in the pause panel
// shows a small meter: frames a second, the slowest frame of the last few seconds, the hitches of the last minute,
// the game's own work per frame, and the sharpness the game has settled on. Off until switched on, and remembered.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/meter.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, ctx, page;
const errors = [];

async function startWorld() {
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(500); await page.evaluate(() => __pump(5));
}
const meter = () => page.evaluate(() => { const m = document.getElementById('fpsmeter'), b = document.getElementById('fps-toggle');
  return { button: b ? b.textContent : null, shown: !!(m && m.offsetParent !== null && getComputedStyle(m).display !== 'none'), text: m ? m.textContent : '' }; });

before(async () => {
  browser = await launch();
  ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => { try { localStorage.removeItem('realmstead.fps'); } catch (e) {} });
  await startWorld();
});
after(async () => { if (browser) await browser.close(); });

test('the pause panel has a frame meter switch, off at first, and no meter on screen', async () => {
  const m = await meter();
  assert.equal(m.button, 'Frame meter: off');
  assert.equal(m.shown, false, 'no meter until it is switched on');
});

test('switched on, the meter shows the frames a second, the slowest frame, the hitches of the last minute, the game\'s work and the sharpness', { timeout: 60000 }, async () => {
  await page.evaluate(() => document.getElementById('fps-toggle').click());
  // a steady 60 frames a second, one frame of 120 ms, then steady again
  await page.evaluate(() => { __pump(90, 16); __pump(1, 120); __pump(60, 16); });
  const m = await meter();
  assert.equal(m.button, 'Frame meter: on');
  assert.equal(m.shown, true, 'the meter is on screen while playing');
  const fps = +(m.text.match(/(\d+) fps/) || [])[1];
  assert.ok(fps >= 58 && fps <= 64, 'about 60 frames a second at 16 ms a frame: ' + m.text);
  assert.match(m.text, /slowest 1[12]\d ms/, 'the 120 ms frame is the slowest of the last seconds: ' + m.text);
  assert.match(m.text, /hitches 1\/min/, 'one frame over 50 ms in the last minute: ' + m.text);
  assert.match(m.text, /game \d+(\.\d)? ms/, "the game's own work per frame: " + m.text);
  assert.match(m.text, /sharpness \d+%/, 'the sharpness the game has settled on: ' + m.text);
});

test('a long quiet spell lets the slowest frame and the hitches fall away', { timeout: 60000 }, async () => {
  await page.evaluate(() => __pump(1600, 40));   // 64 s of steady frames of 40 ms, none a hitch
  const m = await meter();
  assert.match(m.text, /hitches 0\/min/, m.text);
  assert.ok(+(m.text.match(/slowest (\d+) ms/) || [])[1] < 50, m.text);
});

test('the switch is remembered after a reload', { timeout: 240000 }, async () => {
  await page.reload({ waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await startWorld();
  await page.evaluate(() => __pump(40, 16));
  const m = await meter();
  assert.equal(m.button, 'Frame meter: on');
  assert.equal(m.shown, true);
  assert.deepEqual(errors, []);
});
