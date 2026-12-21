// A mountain path laid a slice at a time (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy ... It needs to play smooth as possible"). In a new world's first minutes the realms lay a winding path up each of
// the great peaks (16 on seed 4242), and once a path's way was found it was laid in the same frame, all at once: its trail
// marked cell by cell, its ground cut into shelves, its summit levelled, 6 to 10 ms on top of the road job's own 4 (the
// frame of the first 300 with the longest game work, 35 ms, was one: seed 4242, timed frame by frame). Now it is laid as the
// other roads are, a slice at a time in the road job's time, and nothing else of the road job runs until it is down. What
// reads a path whole (a save, a town growing or founded near it, a page handing the world to another) finishes it first.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/mtnlay.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  // (the heap measured exactly, so a frame in which memory was cleared can be told)
  browser = await chromium.launch({ args: [...ARGS, '--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the road job's own state is the game's, inside its block: a door to it for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000);
  await page.evaluate(() => {
    __pump(5); realmstead.INTRO.on = false;
    // each mountain path's laying watched: when it began, each step of it, when it was done
    window.__ML = []; window.__FR = 0;
    __E(`addRoadGen=(f=>function(...a){ const g=f.apply(this,a); if(!a[2]) return g;
      const rec={pts:a[0],hs:a[3],done:false,steps:0,doneFrame:-1}; window.__ML.push(rec);
      if(window.__MLsnap){ window.__MLsnap=false; rec.before={H:Array.from(roadH,([k,v])=>[k,v.slice()]),T:Array.from(trails)}; }
      return { next(v){ rec.steps++; const r=g.next(v); if(r.done&&!rec.done){ rec.done=true; rec.doneFrame=window.__FR; rec.road=r.value;
          if(rec.before) rec.after={H:Array.from(roadH,([k,v])=>[k,v.slice()]),T:Array.from(trails)}; } return r; },
        return(v){ return g.return(v); }, throw(e){ return g.throw(e); }, [Symbol.iterator](){ return this; } }; })(addRoadGen)`);
    // the road job's frames timed, and whether memory was cleared in them
    __E(`processRoads=(f=>function(b){ const t=performance.now(), h=performance.memory.usedJSHeapSize; f(b); window.__PRT={ms:performance.now()-t,gc:performance.memory.usedJSHeapSize<h}; })(processRoads)`);
    // the roads queued from a path's foot
    window.__FEET = []; const Q = realmstead.roadQueue;
    Q.push = function (...a) { for (const j of a) if (j && j.foot) window.__FEET.push({ x: j.x, z: j.z, frame: window.__FR, done: window.__ML.filter(r => r.done).length }); return Array.prototype.push.apply(this, a); };
  });
});
after(async () => { if (browser) await browser.close(); });

// a frame of play; what each mountain path being laid did in it
const STEP = `(fr => { const R = realmstead; window.__FR = fr; const s0 = window.__ML.map(r => r.steps); window.__PRT = null; __pump(1, 16.7);
  const p = window.__PRT, out = [];
  window.__ML.forEach((r, i) => { if (r.steps === (s0[i] || 0)) return; out.push(i);
    (r.frames = r.frames || []).push(p ? { ms: +p.ms.toFixed(2), gc: p.gc } : null);
    if (r.first === undefined) { const rd = R.roads.find(q => q.pts === r.pts); r.first = rd ? r.pts.filter(q => R.trailHas(q[0], q[1])).length : -1; r.pkFirst = !!(rd && Array.isArray(rd.pk) && rd.pk.length === 3); } });
  return out; })`;

test('a mountain path laid a slice at a time: over several frames, none over 6 ms, the same path as laid at once, its foot\'s road and nest after it', { timeout: 900000 }, async () => {
  const r = await page.evaluate(STEP => {
    const R = realmstead, step = eval(STEP);
    let fr = 0;
    // four paths laid in play, watched frame by frame
    for (; fr < 6000 && window.__ML.filter(x => x.done).length < 4; fr++) step(fr);
    // the fifth laid with the road map and trails noted as it begins and as it is done
    window.__MLsnap = true; const k5 = window.__ML.length;
    for (; fr < 9000 && !(window.__ML[k5] && window.__ML[k5].done); fr++) step(fr);
    const top4 = R.peaks.slice().sort((a, b) => b.h - a.h).slice(0, 4);
    const paths = window.__ML.slice(0, k5 + 1).map((x, i) => {
      const rd = R.roads.find(q => q.pts === x.pts), n = x.pts.length, end = x.pts[n - 1], foot = x.pts[0];
      const pk = rd && rd.pk, top = !!(pk && top4.some(p => p.x === pk[0] && p.z === pk[1]));
      const feet = window.__FEET.filter(f => f.x === foot[0] && f.z === foot[1]);
      const fs = (x.frames || []).filter(Boolean), slow = fs.filter(f => f.ms > 6 && !f.gc).map(f => f.ms);
      return { i, n, done: x.done, frames: fs.length, first: x.first, on: x.pts.filter(q => R.trailHas(q[0], q[1])).length, pkFirst: x.pkFirst,
        pk: Array.isArray(pk) && pk.length === 3, hs: !!(rd && rd.hs && rd.hs.length === n), max: Math.max(0, ...fs.map(f => f.ms)), maxNoGc: Math.max(0, ...fs.filter(f => !f.gc).map(f => f.ms)), slow,
        feet: feet.length, footAfter: feet.every(f => f.done > i), top, nest: !!R.structs.find(s => s.type === 'nest' && Math.hypot(s.x - end[0], s.z - end[1]) < 20) };
    });
    // the fifth laid again at once on the road map and trails as they were when it began: the same to the last entry and in order
    const x5 = window.__ML[k5]; let same = null;
    if (x5 && x5.before && x5.after) {
      const roadH = __E('roadH'), trails = __E('trails'), addRoad = __E('addRoad'), now = { H: Array.from(roadH, ([k, v]) => [k, v.slice()]), T: Array.from(trails) };
      const put = S => { roadH.clear(); for (const [k, v] of S.H) roadH.set(k, v.slice()); trails.clear(); for (const k of S.T) trails.add(k); };
      put(x5.before); const n0 = R.roads.length; addRoad(x5.pts, null, true, x5.hs); R.roads.length = n0;
      const B = { H: Array.from(roadH, ([k, v]) => [k, v.slice()]), T: Array.from(trails) };
      put(now);
      const A = x5.after, hs = a => JSON.stringify(a);
      let firstDiff = null; for (let k = 0; k < Math.max(A.H.length, B.H.length); k++) if (hs(A.H[k]) !== hs(B.H[k])) { firstDiff = { k, a: A.H[k], b: B.H[k] }; break; }
      same = { H: A.H.length, Hb: B.H.length, Hnew: A.H.length - x5.before.H.length, T: A.T.length, Tb: B.T.length, Tnew: A.T.length - x5.before.T.length,
        sameH: hs(A.H) === hs(B.H), sameT: hs(A.T) === hs(B.T), firstDiff };
    }
    return { fr, paths, same };
  }, STEP);
  console.log('mountain paths', JSON.stringify(r.paths));
  console.log('laid at once', JSON.stringify(r.same));
  assert.ok(r.paths.length >= 5 && r.paths.every(p => p.done), 'five mountain paths were not laid: ' + JSON.stringify(r.paths));
  // (a short path whose way was found early in a frame may go down within that frame's time: three of four at the least)
  const multi = r.paths.slice(0, 4).filter(p => p.frames >= 2).length;
  assert.ok(multi >= 3, 'only ' + multi + ' of four mountain paths laid over more than one frame: ' + JSON.stringify(r.paths.slice(0, 4).map(p => p.frames)));
  for (const p of r.paths) {
    assert.equal(p.on, p.n, 'a mountain path left without its whole trail: ' + JSON.stringify(p));
    assert.ok(p.pkFirst && p.pk && p.hs, 'a mountain path without its peak or its heights from the moment it went down (what a friend\'s game is sent): ' + JSON.stringify(p));
    assert.equal(p.feet, 1, 'the road from a mountain path\'s foot queued ' + p.feet + ' times: ' + JSON.stringify(p));
    assert.ok(p.footAfter, 'the road from a mountain path\'s foot queued before the path was down: ' + JSON.stringify(p));
    if (p.top) assert.ok(p.nest, 'no nest at the top of one of the four highest peaks\' paths: ' + JSON.stringify(p));
  }
  const slow = r.paths.slice(0, 4).flatMap(p => p.slow);
  assert.ok(slow.length <= 1, slow.length + ' frames of the road job over 6 ms while a mountain path was laid, memory not cleared in them: ' + JSON.stringify(slow));
  assert.ok(r.same, 'the fifth path was not watched as it was laid: ' + JSON.stringify(r.paths[4]));
  assert.ok(r.same.Hnew > 50 && r.same.Tnew > 50, 'the fifth path changed too little of the road map to tell: ' + JSON.stringify(r.same));
  assert.ok(r.same.sameH, 'the road map after a mountain path laid a slice at a time differs from laying it at once: ' + JSON.stringify(r.same));
  assert.ok(r.same.sameT, 'the trails after a mountain path laid a slice at a time differ from laying it at once: ' + JSON.stringify(r.same));
  assert.deepEqual(errors, []);
});

// Whatever reads the paths whole finds each one down: a save in the middle of laying one saves it whole, with the road from
// its foot queued; a town growing or founded meanwhile, and a page handing the world over, finish it first (a town notes
// the mountain shelves it reaches before it moves the ground, and a shelf not yet cut was left standing over the lowered
// land, world version 22).
test('a save, a town growing or founded, or the world handed over, while a mountain path is being laid: the path is finished first', { timeout: 900000 }, async () => {
  const r = await page.evaluate(STEP => {
    const R = realmstead, step = eval(STEP), E = __E;
    let fr = 100000;
    // play until a mountain path is part laid at the end of a frame
    const caught = () => { for (let k = 0; k < 4000; k++, fr++) { step(fr); const x = window.__ML.find(q => !q.done && R.roads.some(rd => rd.pts === q.pts)); if (x) return x; } return null; };
    const whole = x => x.pts.filter(q => R.trailHas(q[0], q[1])).length === x.pts.length;
    const out = {};
    // a save
    let x = caught();
    if (x) { const d = R.serialize(), flat = x.pts.flat().map(v => Math.round(v * 100) / 100), foot = x.pts[0];
      const sr = (d.roads || []).find(s => s.p.length === flat.length && s.p.every((v, i) => Math.abs(v - flat[i]) < 0.011));
      out.save = { n: x.pts.length, done: x.done, whole: whole(x), saved: !!sr, k: !!(sr && Array.isArray(sr.k) && sr.k.length === 3), h: !!(sr && sr.h && sr.h.length === x.pts.length),
        foot: (d.roadQueue || []).some(j => j.foot && j.x === foot[0] && j.z === foot[1]) }; }
    else out.save = null;
    // a town growing
    x = caught();
    if (x) { const c = E('CITIES')[0]; E('growCity')(c); out.grow = { n: x.pts.length, done: x.done, whole: whole(x) }; }
    else out.grow = null;
    for (let k = 0; k < 4000 && E('growJob'); k++, fr++) step(fr);   // (the town grows on meanwhile; mountain paths wait for it)
    // a town founded
    x = caught();
    if (x) { const f = E('factions').find(q => E('towers').some(t => t.fac === q.id && t.isCapital)), cap = E('towers').find(t => t.fac === f.id && t.isCapital);
      E('foundTown')(f, cap); out.found = { n: x.pts.length, done: x.done, whole: whole(x) }; }
    else out.found = null;
    for (let k = 0; k < 4000 && E('growJob'); k++, fr++) step(fr);
    // the world handed over to another page
    x = caught();
    if (x) { E('becomeGuest')(); out.guest = { n: x.pts.length, done: x.done, whole: whole(x) }; }
    else out.guest = null;
    return out;
  }, STEP);
  console.log('finished first', JSON.stringify(r));
  for (const k of ['save', 'grow', 'found', 'guest']) assert.ok(r[k], 'never caught a mountain path part laid (' + k + '): ' + JSON.stringify(r));
  assert.ok(r.save.done && r.save.whole, 'a save left a mountain path part laid: ' + JSON.stringify(r.save));
  assert.ok(r.save.saved && r.save.k && r.save.h, 'a save in the middle of laying a mountain path did not save it whole with its peak and heights: ' + JSON.stringify(r.save));
  assert.ok(r.save.foot, 'a save in the middle of laying a mountain path lost the road from its foot: ' + JSON.stringify(r.save));
  assert.ok(r.grow.done && r.grow.whole, 'a town began to grow with a mountain path part laid: ' + JSON.stringify(r.grow));
  assert.ok(r.found.done && r.found.whole, 'a town was founded with a mountain path part laid: ' + JSON.stringify(r.found));
  assert.ok(r.guest.done && r.guest.whole, 'the world was handed over with a mountain path part laid: ' + JSON.stringify(r.guest));
  assert.deepEqual(errors, []);
});
