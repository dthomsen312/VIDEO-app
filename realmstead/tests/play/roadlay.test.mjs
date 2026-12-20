// A road laid in play without a stall (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy"). In a new world's first minutes the realms lay their roads while one plays, a few ms a frame; but once a road's
// way was found, laying it (its trail marked cell by cell, its ground levelled, the land along it opened again square by
// square) was one step of 18 to 25 ms, every few seconds (seed 4242, timed frame by frame). Now each of those is a slice
// of its own. Pinned by what the road job does a slice at a time, not by how long it takes.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/roadlay.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];
let walk = null;   // the road job's steps timed by the guard below, for the laying test after it

before(async () => {
  // (the heap measured exactly, so a step in which memory was cleared can be told: see the laying test)
  browser = await chromium.launch({ args: [...ARGS, '--enable-precise-memory-info'] });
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

// A guard: the road job's steps, timed one by one over a new world's first roads laid in play, stay under 10 ms (one over
// is let pass, for the odd pause to clear memory). Seed 4242 after edits49: the slowest of 3177 steps over 18 roads, 11 ms.
test('the road job never holds a frame: no step of a road search or of laying a road over 10 ms', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, steps = []; let roads = 0;
    for (let pumps = 0; pumps < 9000 && roads < 16;) {
      const job = R.roadQueue[0];
      if (!job || job.mtn || !job.gen) { if (!job && !R.roadQueue.length && pumps > 600) break; __pump(1, 16.7); pumps++; continue; }
      let laying = false, res;
      for (let k = 0; k < 20000; k++) {
        const n0 = R.roads.length, h0 = performance.memory.usedJSHeapSize, t = performance.now(); res = job.gen.next(); const ms = performance.now() - t, gc = performance.memory.usedJSHeapSize < h0;
        if (R.roads.length !== n0) { laying = true; roads++; }
        steps.push({ ms: +ms.toFixed(1), phase: laying ? 'lay' : 'search', gc });
        if (res.done) break;
      }
      job.gen = null; R.roadQueue.shift();
    }
    const slow = steps.filter(s => s.ms > 10).sort((a, b) => b.ms - a.ms), lay = steps.filter(s => s.phase === 'lay'), lay4 = lay.filter(s => s.ms > 4 && !s.gc).map(s => s.ms).sort((a, b) => b - a), layGc4 = lay.filter(s => s.ms > 4 && s.gc).map(s => s.ms).sort((a, b) => b - a);
    return { roads, steps: steps.length, slow: slow.slice(0, 8), over: slow.length, max: steps.reduce((m, s) => Math.max(m, s.ms), 0), lay: lay.length, lay4: lay4.slice(0, 10), layOver4: lay4.length, layGc4: layGc4.slice(0, 10), gcSteps: steps.filter(s => s.gc).length };
  });
  walk = r;
  console.log('road steps', JSON.stringify(r));
  assert.ok(r.roads >= 2, 'too few roads laid to tell: ' + JSON.stringify(r));
  assert.ok(r.over <= 1, r.over + ' steps of the road job over 10 ms: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// Laying a road found, in a new world's first minutes, in slices each within the road job's 4 ms a frame (one over is let
// pass). A slice in which memory was cleared (the heap smaller after it than before) is not counted: the young objects of
// everything since the last clearing are gone through then, 2 to 4.5 ms here whatever the slice was doing, which slicing
// does not shorten (seed 4242: most of the slices over 4 ms left once the laying was sliced). The first slice of laying found its bridges' water three times over (joining the
// bridges near it, straightening its line over the water, then for its own spans: a reading of the land's height every metre
// of the road each time, 2,000 to 4,000 readings, 8 to 19 ms), and its ground was levelled in one slice (7 to 14 ms; seed
// 4242 after edits72). Now each is found a slice at a time, the spans once for a line that does not move, and the ground is
// levelled 64 segments a slice.
test('laying a road: no slice of it over 4 ms', { timeout: 600000 }, async () => {
  assert.ok(walk && walk.lay > 100, 'the walk above laid roads: ' + JSON.stringify(walk));
  assert.ok(walk.gcSteps > 0, 'memory was never seen cleared, so it cannot be told apart: ' + JSON.stringify(walk));
  assert.ok(walk.layOver4 <= 1, walk.layOver4 + ' slices of laying a road over 4 ms, memory not cleared in them: ' + JSON.stringify(walk));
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

// Every junction's signpost in the world was drawn wherever it stood in the 3.6 km view: 39 posts and 160 boards, each
// board a draw of its own, 34% of the drawing at a town square and 46% at a great city's gate, 191 of 199 over 500 m off
// (the study of 20 December). A board cannot be read past about 30 m: only those within 150 m are drawn now, looked at
// twice a second.
test('signposts far off are not drawn, those near are', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player;
    for (let i = 0; i < 8000 && (!R.signs || R.signJob || !R.signs.children.length); i++) __pump(1, 16.7);
    __pump(40, 16.7);
    const count = () => { let near = 0, nearOn = 0, far = 0, farOn = 0; for (const o of R.signs.children) { const d = Math.hypot(o.position.x - P.x, o.position.z - P.z); if (d < 100) { near++; if (o.visible) nearOn++; } else if (d > 220) { far++; if (o.visible) farOn++; } } return { near, nearOn, far, farOn }; };
    const at = count();
    // walk up to the farthest post: it is drawn within a second of coming near
    let best = null, bd = 0; for (const o of R.signs.children) { const d = Math.hypot(o.position.x - P.x, o.position.z - P.z); if (d > bd) { bd = d; best = o; } }
    const px = P.x, pz = P.z; P.x = best.position.x + 20; P.z = best.position.z; P.y = R.groundAt(P.x, P.z);
    __pump(70, 16.7);
    const there = count(); const shownThere = best.visible;
    P.x = px; P.z = pz; P.y = R.groundAt(px, pz); __pump(70, 16.7);
    return { at, there, shownThere, farthest: Math.round(bd), kids: R.signs.children.length };
  });
  console.log('signs drawn', JSON.stringify(r));
  assert.ok(r.at.far >= 10, 'too few signposts far off to tell: ' + JSON.stringify(r));
  assert.equal(r.at.farOn, 0, r.at.farOn + ' signpost parts over 220 m off drawn: ' + JSON.stringify(r));
  assert.equal(r.there.farOn, 0, 'far parts drawn after a walk: ' + JSON.stringify(r));
  assert.ok(r.shownThere, 'the signpost walked up to was not drawn: ' + JSON.stringify(r));
  assert.equal(r.there.nearOn, r.there.near, 'signpost parts within 100 m not drawn: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
