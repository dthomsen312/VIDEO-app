// The realm walls built again a small step at a time (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy ... It needs to play smooth as possible"). Whenever a realm's claim changes (a fire lit, grown or
// burning low, a town founded) every realm's walls are worked out again on the side and swapped in whole (edits8), a few
// ms a frame: but a claim circle's whole ring was one step between the job's pauses, and so was making the meshes for all
// of them (5,837 parts on seed 4242), so a slice ran on past its time (6.8 ms in a 3 ms slice, walking from the start),
// and the frame the new walls first showed sorted every part into its 64 m squares for the culling (`wallPrep`, 1.4 ms).
// Now the job pauses within a ring and while making the meshes, sorts the parts for the culling itself, and the new walls
// go into the scene only when they are whole.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/walljob.test.mjs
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
  // (the heap measured exactly, so a slice in which memory was cleared can be told)
  browser = await chromium.launch({ args: [...ARGS, '--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the walls job is the game's own, inside its block: a door to it for the test)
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
    // each slice of the walls job timed, with the time it was given and whether memory was cleared in it; while it is not
    // done, whether any of the walls it is making is in the scene
    window.__WS = [];
    __E(`wallRun=(f=>function(J,ms){ const t=performance.now(), h=performance.memory.usedJSHeapSize; const r=f(J,ms);
      window.__WS.push({ms:performance.now()-t,L:ms,gc:performance.memory.usedJSHeapSize<h,done:r,shown:r?0:J.st[0].filter(m=>m.parent).length}); return r; })(wallRun)`);
  });
});
after(async () => { if (browser) await browser.close(); });

// the walls as they stand: each mesh's parts, places and colours, the colliders by square, the stairs and the gates
const SNAP = `(() => { const W = realmstead.wallsState(), r = x => Math.round(x * 1000) / 1000;
  const meshes = W.meshes.map(m => ({ geo: m.geometry.uuid, mat: m.material.uuid, n: m.count, name: m.name || '', inScene: !!m.parent, prepped: !!(m.userData && m.userData.wc),
    M: Array.from(m.instanceMatrix.array.subarray(0, m.count * 16), r), C: m.instanceColor ? Array.from(m.instanceColor.array.subarray(0, m.count * 3), r) : null }));
  const keyed = G => [...G.entries()].sort((a, b) => a[0] - b[0]).map(([k, L]) => [k, L.map(w => [r(w.x), r(w.z), r(w.rot || 0), r(w.hx || 0), r(w.hz || 0), r(w.hi || 0), r(w.y0 || 0), r(w.y1 || 0)])]);
  return { meshes, grid: keyed(W.grid), ramps: keyed(W.ramps), gates: W.gates.map(g => [r(g.x), r(g.z), r(g.a), g.fac, !!g.road]) }; })()`;

test('the realm walls built again in play: every slice within its time, the new walls sorted for the culling before they show and in the scene only once whole, the same walls as built at once', { timeout: 900000 }, async () => {
  const r = await page.evaluate(SNAP => {
    const R = realmstead, out = { builds: [] };
    for (let rep = 0; rep < 5; rep++) {
      // a claim changed: the walls are worked out again, a slice a frame
      __E('claimVersion++; wallTimer=0;'); window.__WS = [];
      let fr = 0; for (; fr < 900; fr++) { __pump(1, 16.7); const W = R.wallsState(); if (!W.job && W.wallsFor === W.v) break; }
      const S = window.__WS, W = R.wallsState();
      out.builds.push({ frames: fr, slices: S.length, over: S.filter(s => !s.gc && s.ms > s.L + 1).map(s => +(s.ms - s.L).toFixed(2)),
        gcs: S.filter(s => s.gc).length, shownEarly: S.reduce((a, s) => a + s.shown, 0),
        meshes: W.meshes.length, parts: W.meshes.reduce((a, m) => a + m.count, 0),
        unprepped: W.meshes.filter(m => !(m.userData && m.userData.wc)).length, outOfScene: W.meshes.filter(m => !m.parent).length });
    }
    const sliced = eval(SNAP);
    // the same walls built at once
    R.rebuildWalls();
    const once = eval(SNAP);
    out.same = JSON.stringify(sliced) === JSON.stringify(once);
    if (!out.same) {
      out.diff = { meshes: [sliced.meshes.length, once.meshes.length], parts: [sliced.meshes.map(m => m.n), once.meshes.map(m => m.n)],
        grid: [sliced.grid.length, once.grid.length], ramps: [sliced.ramps.length, once.ramps.length], gates: [sliced.gates.length, once.gates.length],
        firstMesh: sliced.meshes.findIndex((m, i) => JSON.stringify(m) !== JSON.stringify(once.meshes[i])),
        prepped: [sliced.meshes.map(m => m.prepped), once.meshes.map(m => m.prepped)], inScene: [sliced.meshes.map(m => m.inScene), once.meshes.map(m => m.inScene)] };
    }
    out.oldGone = R.scene.children.filter(o => o.isInstancedMesh && R.wallsState().meshes.indexOf(o) < 0 && sliced.meshes.some(m => m.geo === o.geometry.uuid)).length;
    return out;
  }, SNAP);
  console.log(JSON.stringify(r.builds), 'same', r.same, r.diff ? JSON.stringify(r.diff) : '', 'stale meshes left in the scene', r.oldGone);
  assert.ok(r.builds.every(b => b.frames < 900), 'each build finished');
  assert.ok(r.builds.every(b => b.parts > 3000), 'a world with its walls standing (seed 4242: thousands of parts)');
  assert.ok(r.builds.every(b => b.slices >= 2), "each build over more than one slice");
  const over = r.builds.flatMap(b => b.over);
  assert.equal(over.length, 0, `every slice of the walls job ends within 1 ms past its time (memory clearing aside): ${JSON.stringify(over)}`);
  assert.equal(r.builds.reduce((a, b) => a + b.shownEarly, 0), 0, 'none of the new walls in the scene before they are whole');
  assert.ok(r.builds.every(b => b.unprepped === 0), 'every new wall mesh sorted into its squares for the culling by the job, before its first frame');
  assert.ok(r.builds.every(b => b.outOfScene === 0), 'every new wall mesh in the scene once the walls are whole');
  assert.equal(r.oldGone, 0, 'the old walls taken out of the scene');
  assert.ok(r.same, 'the walls built a slice at a time the same as built at once: parts, places, colours, colliders, stairs and gates');
  assert.deepEqual(errors, []);
});

// (edits111) each step of the job between two of its pauses timed, named by the pause it starts after and the one it ends
// at (the pauses numbered in the job's own text for the test): the step into the making of the meshes took about a
// millisecond in most builds, though it did next to nothing (the job's helpers were made afresh with each build, and the
// first call to each threw the optimized job out of its optimized code), and put a slice ending on it a millisecond past
// its time. A step's kind is its pair of pauses: the largest of each kind in a build, memory clearing aside, taken in the
// middle of five builds (a step held up once by the machine counts in one build alone)
test('each step of the realm walls job short: of each kind, the largest in a build at most 0.4 ms in the middle build of five', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; let id = 0; const where = {};
    for (const name of ['wallsGen', 'wallPrepGen', 'wallMk', 'wallTint']) {
      if (__E('typeof ' + name) !== 'function') continue;   // (the helpers made once since edits111)
      const s = __E(name + '.toString()').replace(/\byield\b(?!\s*\*)/g, (m, at, all) => { id++; where[id] = all.slice(Math.max(0, at - 90), at).replace(/\s+/g, ' '); return 'yield ' + id; });
      __E(name + '=' + s);
    }
    window.__ST = null;
    __E(`wallRun=(f=>function(J,ms){ const g=J.g; if(!g.__t){ g.__t=1; const nx=g.next.bind(g);
      g.next=function(){ const h=performance.memory.usedJSHeapSize, a=performance.now(), it=nx(), to=it.done?'end':it.value;
        if(window.__ST) window.__ST.push({dt:performance.now()-a,k:(J.at===undefined?'start':J.at)+'>'+to,gc:performance.memory.usedJSHeapSize<h}); J.at=to; return it; }; }
      return f(J,ms); })(wallRun)`);
    const builds = [];
    for (let rep = 0; rep < 5; rep++) {
      __E('claimVersion++; wallTimer=0;'); window.__ST = [];
      let fr = 0; for (; fr < 900; fr++) { __pump(1, 16.7); const W = R.wallsState(); if (!W.job && W.wallsFor === W.v) break; }
      const big = {}; for (const s of window.__ST) if (!s.gc && !(s.dt <= big[s.k])) big[s.k] = s.dt;
      builds.push({ frames: fr, steps: window.__ST.length, big });
    }
    window.__ST = null;
    const kinds = {}; for (const b of builds) for (const k in b.big) (kinds[k] = kinds[k] || []).push(b.big[k]);
    const mid = Object.entries(kinds).map(([k, L]) => { L.sort((a, b) => a - b); return { k, mid: +L[Math.floor(L.length / 2)].toFixed(2), max: +L[L.length - 1].toFixed(2), n: L.length }; }).sort((a, b) => b.mid - a.mid);
    const at = k => k.split('>').map(x => where[x] ? '…' + where[x].slice(-60) : x);
    return { builds: builds.map(b => ({ frames: b.frames, steps: b.steps })), worst: mid.slice(0, 6).map(m => ({ ...m, at: at(m.k) })), kinds: mid.length };
  });
  console.log(JSON.stringify(r.builds), 'kinds of step', r.kinds); for (const w of r.worst) console.log(JSON.stringify(w));
  assert.ok(r.builds.every(b => b.frames < 900 && b.steps > 100), 'each build finished, over many steps');
  assert.ok(r.worst[0].mid <= 0.4, `of each kind of step the largest in a build at most 0.4 ms in the middle build: ${JSON.stringify(r.worst.filter(w => w.mid > 0.4))}`);
  assert.deepEqual(errors, []);
});
