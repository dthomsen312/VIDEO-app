// A frame's background work fits in what the frame has left (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy ... It needs to play smooth as possible"). The world is made as one plays, a few ms a frame each: the ground of
// new land (5 to 8 ms), its grass (3), the roads (4), the walls (3), the realms' growth (6), the far land and forest, the round map
// and the big map's tiles. Each took its own budget whatever the frame had already spent, so in a new world's first minutes, walking,
// they stacked: on a machine drawing a frame in 5 ms, nearly half the frames (564 of 1200 on seed 4242) took over the 16.7 ms a 60 Hz
// screen gives a frame, and the screen showed one picture twice. Now each takes what is left of the frame (its aim less what came
// after the jobs in the last frames), never more than before, and a full frame leaves the rest for a frame with time.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/deadline.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, walk;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => __pump(3, 33));
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
  // a new world's first 1200 frames, walking and looking round, on a machine whose drawing takes 5 ms a frame (the software graphics
  // here take far longer, and vary: the picture's own drawing is put by a fixed wait, the rest of the frame is the game's own work)
  walk = await page.evaluate(() => {
    const R = realmstead, rd = R.renderer, keep = rd.render;
    rd.render = function (s) { if (s === R.scene) { const t = performance.now(); while (performance.now() - t < 5); } };
    const ft = [], roads0 = R.roads.length;
    window.__noDraw = false; R.keys.KeyW = true;
    for (let i = 0; i < 1200; i++) { if (i % 300 === 150) R.cam.yaw += 1.2; const t = performance.now(); __pump(1, 16.7); ft.push(performance.now() - t); }
    R.keys.KeyW = false; rd.render = keep;
    const s = ft.slice().sort((a, b) => a - b), q = p => +s[Math.floor(p * (s.length - 1))].toFixed(2);
    const C = 48, pcx = Math.floor(R.player.x / C), pcz = Math.floor(R.player.z / C);
    let near = 0, nearMade = 0;
    for (const c of R.chunks.values()) { const d2 = (c.cx - pcx) ** 2 + (c.cz - pcz) ** 2; if (d2 <= 8) { near++; if (c.group) nearMade++; } }
    return { p50: q(0.5), p90: q(0.9), p99: q(0.99), max: q(1), over: ft.filter(x => x > 16.7).length, n: ft.length,
      roads: R.roads.length - roads0, queued: R.roadQueue.length, near, nearMade };
  });
  console.log(JSON.stringify(walk));
});
after(async () => { if (browser) await browser.close(); });

test('walking through a new world, the frames fit a 60 Hz screen: the background work takes what the frame has left', { timeout: 900000 }, async () => {
  assert.ok(walk.over / walk.n < 0.25, `${walk.over} of ${walk.n} frames over 16.7 ms (p90 ${walk.p90} ms)`);
  assert.ok(walk.p90 < 19, `the 90th frame ${walk.p90} ms`);
  assert.deepEqual(errors, []);
});

test('the world is still made as one walks: the roads laid and the ground round you made', { timeout: 300000 }, async () => {
  assert.ok(walk.roads >= 6, `${walk.roads} roads laid in the 1200 frames`);
  assert.equal(walk.nearMade, walk.near, 'every square of ground within two squares of you made');
  assert.deepEqual(errors, []);
});
