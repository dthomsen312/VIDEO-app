// A frame's background work fits in what the frame has left (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy ... It needs to play smooth as possible"). The world is made as one plays, a few ms a frame each: the ground of
// new land (5 to 8 ms), its grass (3), the roads (4), the walls (3), the realms' growth (6), the far land and forest, the round map
// and the big map's tiles. Each took its own budget whatever the frame had already spent, so in a new world's first minutes, walking,
// they stacked: on a machine drawing a frame in 5 ms, nearly half the frames (564 of 1200 on seed 4242) took over the 16.7 ms a 60 Hz
// screen gives a frame, and the screen showed one picture twice. Now each takes what is left of the frame (its aim less what came
// after the jobs in the last frames), never more than before, and a full frame leaves the rest for a frame with time (edits69).
// Machines differ, so the frames are measured with the frame's aim and without it, by turns in the same walk. And each slice of the
// road job stops when its time is up: its searches gave the frame back only every 30 or 32 steps, so it ran past its time (edits70).
// And the aim itself leaves room: at 14 ms of the 16.7 a frame has, what varies carried 9% of the frames past it; at 12 ms 3% (edits87).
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
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions, for timing the road job
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => __pump(3, 33));
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
  // a new world's first 1200 frames, walking and looking round, on a machine whose drawing takes 5 ms a frame (the software graphics
  // here take far longer, and vary: the picture's own drawing is put by a fixed wait, the rest of the frame is the game's own work).
  // Blocks of 30 frames take turns with the frame's aim as the game has it and with no aim (each job its whole budget, as before),
  // so the two are measured on the same machine, in the same land, with the same work to do: a slower machine misses more frames
  // either way
  walk = await page.evaluate(() => {
    const R = realmstead, rd = R.renderer, keep = rd.render, tgt = __E('JOB.tgt');
    rd.render = function (s) { if (s === R.scene) { const t = performance.now(); while (performance.now() - t < 5); } };
    window.__RS = [];   // each call of the road job: how long, and how long past the time it was given
    __E('processRoads=(o=>function(b){ const t=performance.now(), r=o.apply(this,arguments), d=performance.now()-t; window.__RS.push([d,d-b]); return r; })(processRoads)');
    const ft = { on: [], off: [] }, road = { on: [], off: [] }, roads0 = R.roads.length;
    window.__noDraw = false; R.keys.KeyW = true;
    for (let i = 0; i < 1200; i++) { const m = (i / 30 | 0) % 2 ? 'off' : 'on'; __E('JOB.tgt=' + (m === 'on' ? tgt : 1e9));
      if (i % 300 === 150) R.cam.yaw += 1.2; const n0 = __RS.length, t = performance.now(); __pump(1, 16.7); ft[m].push(performance.now() - t); if (__RS.length > n0) road[m].push(__RS[__RS.length - 1]); }
    R.keys.KeyW = false; rd.render = keep; __E('JOB.tgt=' + tgt);
    const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return +s[Math.floor(p * (s.length - 1))].toFixed(2); };
    const C = 48, pcx = Math.floor(R.player.x / C), pcz = Math.floor(R.player.z / C);
    let near = 0, nearMade = 0;
    for (const c of R.chunks.values()) { const d2 = (c.cx - pcx) ** 2 + (c.cz - pcz) ** 2; if (d2 <= 8) { near++; if (c.group) nearMade++; } }
    const late = road.on.map(r => r[1]);
    return { on: { n: ft.on.length, over: ft.on.filter(x => x > 16.7).length, p50: q(ft.on, 0.5), p90: q(ft.on, 0.9) },
      off: { n: ft.off.length, over: ft.off.filter(x => x > 16.7).length, p50: q(ft.off, 0.5), p90: q(ft.off, 0.9) },
      roads: R.roads.length - roads0, queued: R.roadQueue.length, near, nearMade,
      roadCalls: road.on.length, roadMs: +(road.on.reduce((s, r) => s + r[0], 0) / Math.max(1, road.on.length)).toFixed(2),
      lateP50: q(late, 0.5), lateP90: q(late, 0.9), late1: late.filter(x => x > 1).length };
  });
  console.log(JSON.stringify(walk));
});
after(async () => { if (browser) await browser.close(); });

test('walking through a new world, the background work takes what the frame has left: far fewer frames miss a 60 Hz screen', { timeout: 900000 }, async () => {
  const on = walk.on.over / walk.on.n, off = walk.off.over / walk.off.n;
  assert.ok(on <= 0.75 * off, `with the frame's aim ${walk.on.over} of ${walk.on.n} frames over 16.7 ms, without it ${walk.off.over} of ${walk.off.n}`);
  assert.ok(on <= 0.05, `with the frame's aim at most one frame in twenty over 16.7 ms (${walk.on.over} of ${walk.on.n})`);
  assert.ok(walk.on.p90 <= walk.off.p90 - 1, `the 90th frame ${walk.on.p90} ms with the frame's aim, ${walk.off.p90} ms without it`);
  assert.deepEqual(errors, []);
});

test('the world is still made as one walks: the roads laid and the ground round you made', { timeout: 300000 }, async () => {
  assert.ok(walk.roads >= 3, `${walk.roads} roads laid in the 1200 frames`);
  assert.ok(walk.roadMs >= 0.4, `the road job given ${walk.roadMs} ms a frame on average while the frames are full`);
  assert.equal(walk.nearMade, walk.near, 'every square of ground within two squares of you made');
  assert.deepEqual(errors, []);
});

test('each slice of the road job stops when its time is up', { timeout: 300000 }, async () => {
  // a mountain path's search gave the frame back only every 30 steps of its grid (1 ms on average, up to 4.6 ms), so the road job ran
  // on past the time the frame gave it, by 0.7 ms in half the frames and 1.5 ms in a tenth (seed 4242: 2.6 ms a frame given 1.6)
  assert.ok(walk.roadCalls > 500, `the road job ran in ${walk.roadCalls} frames`);
  assert.ok(walk.lateP90 < 0.4, `the road job ran past its time by ${walk.lateP50} ms in half its frames and ${walk.lateP90} ms in a tenth`);
  assert.ok(walk.late1 / walk.roadCalls < 0.05, `${walk.late1} of ${walk.roadCalls} frames with the road job over 1 ms past its time`);
});
