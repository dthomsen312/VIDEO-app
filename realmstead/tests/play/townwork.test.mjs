// Less garbage in a settled town (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy ...
// It needs to play smooth as possible"). Standing in the nearest town of seed 4242 the game threw away about 850 KB a frame
// (drawing off), so memory was cleared every few frames: a person's push out of the buildings read every building's place
// from the building (7.3 KB a call), the round map made an array for every road point of the world every second frame,
// people pushed apart made a new Map and lists every frame. The same work now, without the garbage.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/townwork.test.mjs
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
  browser = await chromium.launch({ args: [...ARGS, '--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  // (in the nearest town, settled: its people about their day)
  await page.evaluate(() => { const R = realmstead, P = R.player; window.__noDraw = true; __pump(5); R.INTRO.on = false;
    let best = null, bd = 1e9; for (const c of R.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 6; P.z = best.z + 6; Object.assign(R.cam, { dist: 8, pitch: 0.32 }); });
  for (let f = 0; f < 3000; f += 300) await page.evaluate(() => __pump(300, 16.7));
  await page.evaluate(() => __pump(60, 16.7));
});
after(async () => { if (browser) await browser.close(); });

test('standing in a settled town the game throws away under 600 KB a frame', { timeout: 900000 }, async () => {
  const g = await page.evaluate(() => { const kb = []; let cl = 0;
    for (let i = 0; i < 240; i++) { const h0 = performance.memory.usedJSHeapSize; __pump(1, 16.7); const h1 = performance.memory.usedJSHeapSize; if (h1 >= h0) kb.push((h1 - h0) / 1024); else cl++; }
    kb.sort((a, b) => a - b); return { n: kb.length, cleared: cl, mean: Math.round(kb.reduce((a, b) => a + b, 0) / kb.length), med: Math.round(kb[kb.length >> 1]) }; });
  console.log(JSON.stringify(g));
  assert.ok(g.n >= 120, 'frames without a clearing to read: ' + JSON.stringify(g));
  assert.ok(g.mean < 600, 'KB thrown away a frame: ' + JSON.stringify(g));
  assert.deepEqual(errors, []);
});

test('a person\'s push out of the buildings throws away little, and looks at the buildings where they stand', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player;
    const M = R.mobs.filter(m => !m.dead && !m.pup && m.kind !== 'dragon' && Math.abs(m.x - P.x) + Math.abs(m.z - P.z) < 110);
    const S = M.map(m => [m.x, m.z, m.y, m.standTop, m.blockedBy, m.blockedWall, m.blockedGate]);
    const put = () => { for (let i = 0; i < M.length; i++) { const m = M[i], s = S[i]; m.x = s[0]; m.z = s[1]; m.y = s[2]; m.standTop = s[3]; m.blockedBy = s[4]; m.blockedWall = s[5]; m.blockedGate = s[6]; } };
    for (let w = 0; w < 30; w++) { for (const m of M) R.pushOut(m, true); put(); }
    let bytes = 0, n = 0; for (let k = 0; k < 60; k++) { const h0 = performance.memory.usedJSHeapSize; for (const m of M) R.pushOut(m, true); const h1 = performance.memory.usedJSHeapSize; put(); if (h1 >= h0) { bytes += h1 - h0; n++; } }
    // the places kept for it: every building's, as the building has it
    const SP = R.structPos ? R.structPos() : null, bad = [];
    if (SP) R.structs.forEach((s, i) => { const same = (a, b) => a === b || (a !== a && b !== b);
      if (SP.list[i] !== s || !same(SP.x[i], s.x) || !same(SP.z[i], s.z) || !same(SP.r[i], s.big || (s.cols ? 120 : 400))) bad.push(s.type + '@' + i); });
    return { people: M.length, perCall: n ? Math.round(bytes / n / M.length) : null, reads: n, kept: !!SP, n: SP ? SP.n : -1, structs: R.structs.length, bad: bad.slice(0, 8) };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.people >= 15 && r.reads >= 30, 'people round the town: ' + JSON.stringify(r));
  assert.ok(r.perCall < 1000, 'bytes a call: ' + JSON.stringify(r));
  assert.ok(r.kept && r.n === r.structs && r.bad.length === 0, 'each building\'s place and reach kept as it has them: ' + JSON.stringify(r));
  // a building added and one taken away: the places made again for the next push
  const r2 = await page.evaluate(() => { const R = realmstead, s = R.structs[R.structs.length - 1], a = R.structPos().n;
    const i = R.structs.indexOf(s); R.structs.splice(i, 1); const keep = R.SPOS.n;
    return { before: a, stale: keep, after: (() => { const x = R.structPos(); R.structs.splice(i, 0, s); return x.n; })() }; });
  console.log(JSON.stringify(r2));
  assert.equal(r2.after, r2.before - 1, 'a building taken away is gone from the places: ' + JSON.stringify(r2));
  assert.deepEqual(errors, []);
});

test('the round map draws every road that reaches it, point for point, and passes over the rest', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, cv = document.getElementById('mini'), M = R.minimap;
    const real = document.createElement('canvas'); real.width = cv.width; real.height = cv.height; const ctx = real.getContext('2d');
    const strokes = []; let cur = null, lines = 0;
    const g = new Proxy(ctx, { get(t, k) { const v = t[k]; if (typeof v !== 'function') return v;
      return (...a) => { if (k === 'beginPath') cur = []; else if (k === 'moveTo' || k === 'lineTo') { lines++; if (cur) cur.push(a[0], a[1]); } else if (k === 'stroke' && cur && cur.length && t.strokeStyle === 'rgba(110, 80, 48, 0.9)') strokes.push(cur); return v.apply(t, a); }; },
      set(t, k, v) { t[k] = v; return true; } });
    const target = { width: cv.width, height: cv.height, getContext: () => g };
    R.drawMap(M, target, true);
    // what each road reaching the map would be drawn as: its points placed as the map places them
    const Sz = cv.width, k = Sz / M.size, half = Sz / 2;
    const place = p => [Sz / 2 + (p[0] - P.x) / M.scale * k, Sz / 2 + (p[1] - P.z) / M.scale * k];
    const reach = pts => { const q = pts.map(place), inside = (x0, x1, y0, y1) => x1 >= -2 && x0 <= Sz + 2 && y1 >= -2 && y0 <= Sz + 2;
      if (q.length === 1) return inside(q[0][0], q[0][0], q[0][1], q[0][1]);
      for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1]; if (inside(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]))) return true; }
      return false; };
    const keyOf = a => a.map(v => v.toFixed(6)).join(',');
    // each stroke drawn is some road's points, placed as the map places them
    const all = new Map(), drawn = new Map(); let total = 0, pts = 0;
    for (const road of R.roads) { pts += road.pts.length; if (!road.pts.length) continue; total++; const kk = keyOf(road.pts.flatMap(place)); all.set(kk, (all.get(kk) || 0) + 1); }
    for (const st of strokes) { const kk = keyOf(st); drawn.set(kk, (drawn.get(kk) || 0) + 1); }
    let extra = 0; for (const [kk, c] of drawn) if (c > (all.get(kk) || 0)) extra += c - (all.get(kk) || 0);
    // and each road reaching the map (a stretch of it on the map) is drawn
    let reaching = 0, missing = 0; const left = new Map(drawn);
    for (const road of R.roads) { if (!road.pts.length || !reach(road.pts)) continue; reaching++; const kk = keyOf(road.pts.flatMap(place)), c = left.get(kk) || 0; if (c > 0) left.set(kk, c - 1); else missing++; }
    const passed = total - strokes.length;
    return { roads: R.roads.length, pts, reaching, missing, passed, extra, strokes: strokes.length, lines, half };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.reaching > 0 && r.missing === 0, 'every road reaching the map drawn point for point: ' + JSON.stringify(r));
  assert.equal(r.extra, 0, 'nothing drawn that is not a road\'s points: ' + JSON.stringify(r));
  assert.ok(r.passed > 0 && r.lines < r.pts / 2, 'the roads off the map passed over: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// the old pass, as it was: a Map of 2 m squares, a list a square
const OLD_SEP = `(mobs, towers, player) => {
    const SG=new Map(), sk=(i,j)=>(i+50000)*100003+(j+50000);
    let n=0; for(const a of mobs){ if(a.dead||!a.fac||a.pose) continue; a.sepI=n++; const k=sk(Math.floor(a.x/2),Math.floor(a.z/2)); let L=SG.get(k); if(!L){ L=[]; SG.set(k,L); } L.push(a); }
    for(const a of mobs){ if(a.dead||!a.fac||a.pose) continue; const ci=Math.floor(a.x/2), cj=Math.floor(a.z/2);
      for(let i=ci-1;i<=ci+1;i++) for(let j=cj-1;j<=cj+1;j++){ const L=SG.get(sk(i,j)); if(!L) continue;
        for(const b of L){ if(b.sepI<=a.sepI) continue; const dx=a.x-b.x,dz=a.z-b.z,d2=dx*dx+dz*dz; if(d2<0.81&&d2>0.0001){ const d=Math.sqrt(d2),p=(0.9-d)/2; a.x+=dx/d*p; a.z+=dz/d*p; b.x-=dx/d*p; b.z-=dz/d*p; } } } }
    const ringOf=t=>t.tier===2?2.2:t.tier===3?2.55:t.tier===1?1.0:0;
    for(const t of towers){ const RR=ringOf(t); if(!RR) continue; const ci=Math.floor(t.x/2), cj=Math.floor(t.z/2);
      for(let i=ci-2;i<=ci+2;i++) for(let j=cj-2;j<=cj+2;j++){ const L=SG.get(sk(i,j)); if(!L) continue;
        for(const a of L){ const dx=a.x-t.x, dz=a.z-t.z, d=Math.hypot(dx,dz); if(d<RR&&d>0.001&&Math.abs((a.y||0)-(t.y||0))<2){ a.x=t.x+dx/d*RR; a.z=t.z+dz/d*RR; } } } }
    if(player&&player.alive&&!player.riding){ const ci=Math.floor(player.x/2), cj=Math.floor(player.z/2);
      for(let i=ci-1;i<=ci+1;i++) for(let j=cj-1;j<=cj+1;j++){ const L=SG.get(sk(i,j)); if(!L) continue;
        for(const a of L){ if(a.kind==='soldier'&&a.enemy===player) continue; const dx=a.x-player.x, dz=a.z-player.z, d2=dx*dx+dz*dz; if(d2<0.72&&d2>0.0001&&Math.abs((a.y||0)-player.y)<1.5){ const d=Math.sqrt(d2); a.x=player.x+dx/d*0.85; a.z=player.z+dz/d*0.85; } } } }
  }`;

test('people are pushed apart, out of a fire\'s ring and out of the player\'s way as before', { timeout: 900000 }, async () => {
  const r = await page.evaluate(OLD => { const R = realmstead, P = R.player, old = eval(OLD);
    const A = R.mobs.filter(a => !a.dead && a.fac && !a.pose);
    // crowd them: a knot round the player, a knot round the nearest fire with a ring of seat stones
    let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const T = R.towers.filter(t => t.tier >= 1 && t.tier <= 3).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    A.slice(0, 30).forEach((a, i) => { const c = i < 18 || !T ? P : T, ang = rnd() * 6.283, d = rnd() * (c === P ? 1.6 : 3); a.x = c.x + Math.cos(ang) * d; a.z = c.z + Math.sin(ang) * d; a.y = c === P ? P.y : (T.y || 0); });
    let same = 0, moved = 0, diff = [];
    for (let round = 0; round < 6; round++) {
      const s0 = R.mobs.map(a => [a.x, a.z]);
      old(R.mobs, R.towers, P); const want = R.mobs.map(a => [a.x, a.z]);
      R.mobs.forEach((a, i) => { a.x = s0[i][0]; a.z = s0[i][1]; });
      R.sepPass(); const got = R.mobs.map(a => [a.x, a.z]);
      got.forEach((g, i) => { if (g[0] === want[i][0] && g[1] === want[i][1]) same++; else if (diff.length < 5) diff.push([i, g, want[i]]); if (g[0] !== s0[i][0] || g[1] !== s0[i][1]) moved++; });
    }
    return { people: R.mobs.length, crowded: A.length, ring: !!T, same, moved, total: R.mobs.length * 6, diff };
  }, OLD_SEP);
  console.log(JSON.stringify(r));
  assert.ok(r.moved > 20, 'people crowded and pushed apart: ' + JSON.stringify(r));
  assert.equal(r.same, r.total, 'everyone where the old pass put them: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
