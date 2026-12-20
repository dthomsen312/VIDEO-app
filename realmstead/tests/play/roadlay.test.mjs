// A road laid in play without a stall (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy"). In a new world's first minutes the realms lay their roads while one plays, a few ms a frame; but once a road's
// way was found, laying it (its trail marked cell by cell, its ground levelled, the land along it opened again square by
// square) was one step of 18 to 25 ms, every few seconds (seed 4242, timed frame by frame). Now each of those is a slice
// of its own. Pinned by what the road job does a slice at a time, not by how long it takes.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/roadlay.test.mjs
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
});
after(async () => { if (browser) await browser.close(); });

test('a road laid in play: its trail, its ground and the land along it each laid in slices of their own', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, out = [];
    // play runs (a mountain path waits while a town grows) until a road, not a mountain path, is being searched for; then
    // its search is stepped a slice at a time
    for (let pumps = 0; pumps < 5000 && out.length < 3;) {
      const job = R.roadQueue[0];
      if (!job || job.mtn || !job.gen) { if (!job && !R.roadQueue.length && pumps > 600) break; __pump(1, 16.7); pumps++; continue; }
      const n0 = R.roads.length; let res = job.gen.next();
      if (R.roads.length !== n0) {
        // a road went down in that slice: how much of its trail was marked in it, and how many slices the rest took
        const rd = R.roads[R.roads.length - 1], on = () => rd.pts.filter(p => R.onRoad(p[0], p[1], 0.3)).length;
        const first = on(); let slices = 1;
        if (!res.done) for (; slices < 5000; slices++) { const n1 = R.roads.length; res = job.gen.next(); if (res.done || R.roads.length !== n1) break; }
        out.push({ pts: rd.pts.length, first, last: on(), slices });
      }
      if (res.done) { job.gen = null; R.roadQueue.shift(); }
    }
    return out;
  });
  console.log('roads', JSON.stringify(r));
  assert.ok(r.length >= 2, 'no roads were laid: ' + JSON.stringify(r));
  for (const x of r) {
    assert.ok(x.last >= x.pts / 2, 'a road laid without its trail: ' + JSON.stringify(x));
    assert.ok(x.first < x.last, 'a road\'s whole trail was marked in the slice it went down in: ' + JSON.stringify(x));
    assert.ok(x.slices >= 4, 'a road laid in ' + x.slices + ' slices: ' + JSON.stringify(x));
  }
  assert.deepEqual(errors, []);
});

// The signposts at the junctions were all taken down and made again in one frame whenever the roads changed (every 20 s in
// the first minutes; 28 ms on seed 4242). Now they are made a slice at a time into a new group, the old ones standing until
// the new are whole.
test('signposts made again a slice at a time, the old ones standing until the new are whole', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead;
    for (let i = 0; i < 8000 && (R.roadQueue.length || !R.signs || R.signJob); i++) __pump(1, 16.7);
    const g0 = R.signs, n0 = g0 && g0.userData.n;
    R.roads.push({ pts: [[0, 0], [1, 1]] });   // the roads changed (by a stretch too short to sign)
    let jobFrames = 0, oldWhileJob = 0, swapAt = -1, frames = 0;
    for (; frames < 600 && swapAt < 0; frames++) { __pump(1, 16.7); if (R.signJob) { jobFrames++; if (R.signs === g0) oldWhileJob++; } if (R.signs !== g0) swapAt = frames; }
    const g1 = R.signs, n1 = g1 && g1.userData.n, p1 = g1 && g1.userData.posts, inScene = !!(g1 && g1.parent);
    R.buildSignposts(); const g2 = R.signs;   // the same posts and boards as made at once
    R.roads.pop();
    return { n0, jobFrames, oldWhileJob, swapAt, n1, p1, n2: g2 && g2.userData.n, p2: g2 && g2.userData.posts, inScene };
  });
  console.log('signs', JSON.stringify(r));
  assert.ok(r.n1 >= 5, 'too few signposts to tell: ' + JSON.stringify(r));
  assert.ok(r.swapAt >= 0, 'the signposts were never made again: ' + JSON.stringify(r));
  assert.ok(r.jobFrames >= 2, 'the signposts were made again at once: ' + JSON.stringify(r));
  assert.ok(r.inScene, 'the new signposts were not put in the world: ' + JSON.stringify(r));
  assert.ok(r.oldWhileJob >= 1, 'the old signposts were taken down before the new were whole: ' + JSON.stringify(r));
  assert.equal(r.n1, r.n2, 'boards made a slice at a time and at once differ: ' + JSON.stringify(r));
  assert.equal(r.p1, r.p2, 'posts made a slice at a time and at once differ: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
