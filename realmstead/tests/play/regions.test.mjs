// The caves and arches of new land made a region at a time while a road is searched for (the owner, 20 December: "It's
// literally unplayable because it's so choppy and so laggy"). A road search steers round the mouths of caves and the feet of
// arches, so the first time it looks at a cell of land not yet looked at, that land's caves and arches are made: the region's
// and the eight round it (`ensureReg`, 192 m regions), up to nine at once. Each cave was marked on the map cell by cell over
// its whole box (`addFeature`: up to 288 by 216 m, 16,000 cells each tested five ways), 6.5 ms for a big one, so one step of a
// road search in a new world's first minutes took 11 to 31 ms (seed 4242). Now a search makes them one region a step,
// giving the frame back between (`regLack`, `regOne` in `way23Gen`), and a cave is marked from its own 8 m squares, the same
// cells as before, in a map kept in tiles of plain arrays (`CellMap`: a big Map took 5 ms for a big cave's cells, and tens of ms
// each time it grew past a power of two).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/regions.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 160, height: 90 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // the game's own names, for the test (as deadline.test.mjs)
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
  // a new world's first roads, each step of the road job timed as roadlay.test.mjs times them, with the regions each made
  walk = await page.evaluate(() => { const R = realmstead, steps = []; let roads = 0;
    for (let pumps = 0; pumps < 9000 && roads < 16;) {
      const job = R.roadQueue[0];
      if (!job || job.mtn || !job.gen) { if (!job && !R.roadQueue.length && pumps > 600) break; __pump(1, 16.7); pumps++; continue; }
      let res;
      for (let k = 0; k < 20000; k++) {
        const n0 = R.roads.length, g0 = __E('regGen.size'), t = performance.now(); res = job.gen.next(); const ms = performance.now() - t;
        if (R.roads.length !== n0) roads++;
        steps.push([+ms.toFixed(1), __E('regGen.size') - g0]);
        if (res.done) break;
      }
      job.gen = null; R.roadQueue.shift();
    }
    const made = steps.filter(s => s[1] > 0);
    return { roads, steps: steps.length, regions: made.reduce((s, x) => s + x[1], 0), most: made.reduce((m, s) => Math.max(m, s[1]), 0),
      slowMaking: made.map(s => s[0]).sort((a, b) => b - a).slice(0, 6) }; });
  console.log('walk', JSON.stringify(walk));
});
after(async () => { if (browser) await browser.close(); });

test('a road search makes the caves and arches of new land one region a step, each step short', { timeout: 900000 }, async () => {
  assert.ok(walk.roads >= 4 && walk.regions >= 20, 'roads laid and regions made meanwhile: ' + JSON.stringify(walk));
  assert.equal(walk.most, 1, 'no step makes more than one region: ' + JSON.stringify(walk));
  assert.ok(walk.slowMaking[0] < 8, 'no step making a region takes 8 ms: ' + JSON.stringify(walk));
  assert.deepEqual(errors, []);
});

test('each cave is marked on the map in the very cells its own test gives', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __E(`(()=>{ let caves=0, cells=0, wrong=0; const bad=[];
    for(const f of features){ if(!f.has) continue; caves++;
      const i0=Math.floor(f.x0/CELL)-1, i1=Math.ceil(f.x1/CELL)+1, j0=Math.floor(f.z0/CELL)-1, j1=Math.ceil(f.z1/CELL)+1;
      for(let i=i0-2;i<=i1+2;i++) for(let j=j0-2;j<=j1+2;j++){ const want=i>=i0&&i<=i1&&j>=j0&&j<=j1&&f.has(i*CELL,j*CELL), L=featCols.get(gk(i,j)), got=!!L&&L.includes(f);
        if(want) cells++; if(want!==got){ wrong++; if(bad.length<4) bad.push([f.id,i,j,want,got]); } } }
    return {caves,cells,wrong,bad}; })()`));
  console.log('caves', JSON.stringify(r));
  assert.ok(r.caves >= 3 && r.cells > 5000, 'caves made: ' + JSON.stringify(r));
  assert.equal(r.wrong, 0, 'every cave in exactly its own cells: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('the cell map answers as a Map does', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => __E(`(()=>{ const A=new CellMap(), B=new Map(), bad=[]; let s=12345; const rnd=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
    const same=(k,w)=>{ if(A.get(k)!==B.get(k)||A.has(k)!==B.has(k)) bad.push([w,k]); if(A.size!==B.size) bad.push([w,'size',A.size,B.size]); };
    // cells either side of the tiles' edges, below nought too, and far apart
    const pick=()=>gk(Math.floor((rnd()-0.5)*600)+(rnd()<0.3?Math.floor((rnd()-0.5)*40000):0),Math.floor((rnd()-0.5)*600));
    const keys=[]; for(let n=0;n<40000;n++){ const op=rnd(), k=keys.length&&rnd()<0.5?keys[Math.floor(rnd()*keys.length)]:pick();
      if(op<0.5){ const v=[n]; A.set(k,v); B.set(k,v); keys.push(k); } else if(op<0.7){ if(A.delete(k)!==B.delete(k)) bad.push(['delete',k]); } same(k,'op'+n); if(bad.length>4) break; }
    for(const k of keys) same(k,'end');
    // a tile emptied and filled again, asked about before and after
    const t=[gk(-64,-1),gk(-1,-64),gk(-33,-40)]; for(const k of t){ same(k,'before'); A.set(k,t); B.set(k,t); same(k,'set'); }
    for(const k of t){ A.delete(k); B.delete(k); same(k,'emptied'); } A.set(t[1],t); B.set(t[1],t); same(t[1],'again'); same(t[0],'again0');
    A.clear(); B.clear(); for(const k of keys.slice(0,500).concat(t)) same(k,'clear');
    return {n:keys.length, bad:bad.slice(0,5)}; })()`));
  assert.ok(r.n > 15000, JSON.stringify(r));
  assert.deepEqual(r.bad, [], 'the cell map and a Map answered alike: ' + JSON.stringify(r));
});
