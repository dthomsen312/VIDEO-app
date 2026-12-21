// Walking into new land without a stutter (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy"). Timing every part of each frame on a sprint over open land (seed 4242) showed a burst of slow frames each time
// the player crossed into a new 48 m square of land: the ground of the new squares at the edge of the loaded land (a job
// of 5 ms a frame), their grass (3 ms a frame), the far forest's trees for the squares newly in its reach (one square a
// frame, 2 to 7 ms each) and, for every one of those, the whole forest's instances laid out again (4 to 7 ms) all landed
// in the same frames, about ten frames of 33 ms in a row on this machine where a frame takes 11.
// Each test here pins down what the frame does, not how long it takes (a test of milliseconds passes or fails with the
// machine): the far forest waits for frames the ground and grass leave free and its new squares are shown together, the
// ground and the grass take turns, the forest is laid out again for the camera's walk alone only in a frame they left
// quiet, and every far square still comes.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/walk.test.mjs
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
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
  await page.evaluate(() => __pump(600, 33));   // the land round the start built, as play builds it
});
after(async () => { if (browser) await browser.close(); });

// one frame at a time at 60 a second, the player carried along at a sprint; what each frame did
async function sprint(secs, speed, yaw) {
  const rows = [];
  for (let i = 0; i < secs * 60; i += 60) {
    rows.push(...await page.evaluate(([n, speed, yaw]) => {
      const R = realmstead, P = R.player, F = R.FOREST, out = [];
      for (let j = 0; j < n; j++) {
        if (speed) { P.x += Math.cos(yaw) * speed / 60; P.z += Math.sin(yaw) * speed / 60; P.y = R.groundAt(P.x, P.z); P.vy = 0; }
        const x0 = F.x, z0 = F.z, k0 = F.key, d0 = F.dirty;
        const t = performance.now(); __pump(1, 16.7); const ms = performance.now() - t;
        const W = R.CHW || {};
        out.push({ ms: +ms.toFixed(1), rebuilt: (d0 && !F.dirty) || x0 !== F.x || z0 !== F.z || k0 !== F.key,
          ground: W.gms || 0, decor: !!W.dran, far: !!W.far, gNear: !!W.gNear, fs: W.fs || '', mv: Math.abs(F.x - x0) + Math.abs(F.z - z0) });
      }
      return out;
    }, [Math.min(60, secs * 60 - i), speed, yaw]));
  }
  return rows;
}

test('crossing into new land: the far forest, the ground, the grass and the forest\'s layout take turns, and every far square comes', { timeout: 900000 }, async () => {
  const rows = await sprint(30, 10, 0.35);
  // the forest laid out again frame after frame (each far square shown as it came) was most of the burst
  let run = 0, longest = 0; for (const r of rows) { run = r.rebuilt ? run + 1 : 0; longest = Math.max(longest, run); }
  const rebuilds = rows.filter(r => r.rebuilt).length;
  const ms = rows.map(r => r.ms).sort((a, b) => a - b), q = p => ms[Math.floor(p * (ms.length - 1))];
  const info = { frames: rows.length, rebuilds, longest, p50: q(0.5), p90: q(0.9), p99: q(0.99), max: ms[ms.length - 1] };
  console.log('sprint', JSON.stringify(info));
  assert.ok(longest <= 2, 'the forest was laid out again ' + longest + ' frames running: ' + JSON.stringify(info));
  assert.ok(rebuilds <= rows.length / 6, 'the forest was laid out again in ' + rebuilds + ' of ' + rows.length + ' frames: ' + JSON.stringify(info));
  assert.ok(await page.evaluate(() => !!realmstead.CHW), 'the frame keeps no record of its land work (realmstead.CHW)');
  // the far forest's new squares wait for frames the ground and the grass leave free (the frame a new square of ground is
  // first wanted may already have made one: a few at most)
  const farWithJobs = rows.filter(r => r.far && (r.ground > 0 || r.decor)).length;
  assert.ok(rows.filter(r => r.far).length >= 5, 'no far squares were made on a 300 m sprint: ' + JSON.stringify(info));
  assert.ok(farWithJobs <= 3, farWithJobs + ' frames made far trees as well as ground or grass');
  // the ground and the grass take turns, but for ground near the player, which has fallen behind
  const both = rows.filter(r => r.ground > 0 && r.decor && !r.gNear).length;
  assert.ok(rows.filter(r => r.ground > 0).length >= 20 && rows.filter(r => r.decor).length >= 20, 'little ground or grass was made: ' + JSON.stringify(info));
  assert.ok(both <= 3, both + ' frames made ground and grass both');
  // the forest is laid out again for the camera's walk alone only in a frame the ground and grass left quiet, until the camera
  // has gone 6 m since the last layout (then in the frame it gets there: the plants' levels of detail must not lag further)
  const walkBusy = rows.filter(r => r.fs === 'walk' && (r.ground > 2 || r.decor || r.far) && r.mv < 6).length;
  assert.ok(rows.filter(r => r.fs === 'walk').length >= 20, 'the forest was hardly laid out for the walk: ' + JSON.stringify(info));
  assert.ok(walkBusy <= 2, walkBusy + ' walk-only layouts in busy frames');
  // standing still, every far square in reach comes and is shown
  await page.evaluate(() => __pump(600, 16.7));
  const st = await page.evaluate(() => realmstead.farState());
  assert.equal(st.pend, 0, 'far squares made but never shown: ' + JSON.stringify(st));
  assert.equal(st.missing, 0, 'far squares in reach never made: ' + JSON.stringify(st));
  assert.equal(await page.evaluate(() => realmstead.FOREST.dirty), false, 'the forest still waits to be laid out');
  assert.deepEqual(errors, []);
});
