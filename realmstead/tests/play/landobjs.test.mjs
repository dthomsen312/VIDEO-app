// A square's trees and stones made without a long frame (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy ... It needs to play smooth as possible"). Each 48 m square of land has its trees, bushes and stones made
// the first time anything needs them (`genObjs`): the far forest for its far trees (227 squares in a new world's first 300 frames
// standing on seed 4242), the realms looking for places to build (`objWantStep`), the ground as the land round you is made
// (`streamChunks`), and villagers looking for where to stand at work (`workSpot`, which made unmade squares on the spot as play
// began). Each was made in one go, 0.7 to 7 ms, about one a frame for the first 15 s and while walking, four fifths of it working
// out the square's land heights for the first time. Now a square's heights (and its caves' regions) are worked out a slice at a
// time first, within the frame's time for that work, and its trees and stones made once they are all at hand (`objReady`); a
// villager looks for a work spot on land already made and asks for the rest to be made (edits84).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/landobjs.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, made;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => __pump(3, 33));
  // every square made from here on: who asked for it, how many of the heights it reads were not yet worked out when its making
  // began (a square reads the 27 by 27 corners of its 2 m cells and the ring round them), and how long its making took
  await page.evaluate(() => {
    window.__MADE = []; window.__REC = false;
    __E(`genObjs=(o=>function(c){ if(!window.__REC) return o.apply(this,arguments);
      let miss=0; for(let j=c.cz*CS-1;j<=c.cz*CS+CS+1;j++) for(let i=c.cx*CS-1;i<=c.cx*CS+CS+1;i++){ const e=hcache.t.get((i>>4)*65536+(j>>4)); if(!e||e.a[((j&15)<<4)|(i&15)]!==e.a[((j&15)<<4)|(i&15)]) miss++; }
      const st=new Error().stack||'', by=['workSpot','farForest','objWantStep','streamChunks'].map(k=>[k,st.indexOf(k)]).filter(q=>q[1]>=0).sort((a,b)=>a[1]-b[1])[0];
      const t=performance.now(); try{ return o.apply(this,arguments); } finally { __MADE.push({ by: by?by[0]:'other', miss, ms: performance.now()-t, cx:c.cx, cz:c.cz }); } })(genObjs)`);
  });
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
  // a new world's first 300 frames standing, then 600 walking
  made = await page.evaluate(() => {
    const R = realmstead; window.__noDraw = true; window.__REC = true;
    __pump(300, 16.7); R.keys.KeyW = true; __pump(600, 16.7); R.keys.KeyW = false;
    window.__REC = false; return __MADE.slice();
  });
});

after(async () => { if (browser) await browser.close(); });

test('in play a square\'s trees and stones are made only once its heights are at hand, none on a villager\'s look for a work spot', async () => {
  const by = {};
  for (const m of made) { const b = by[m.by] || (by[m.by] = { n: 0, miss: 0, ms: [] }); b.n++; b.miss += m.miss; b.ms.push(m.ms); }
  const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? +s[Math.floor(p * (s.length - 1))].toFixed(2) : 0; };
  for (const [k, b] of Object.entries(by)) console.log(k.padEnd(13), String(b.n).padStart(4), 'squares,', (b.miss / Math.max(1, b.n)).toFixed(0).padStart(4), 'heights missing a square; making p50', q(b.ms, 0.5), 'p90', q(b.ms, 0.9), 'max', q(b.ms, 1), 'ms');
  const waitable = ['farForest', 'objWantStep', 'streamChunks'].map(k => by[k] || { n: 0, miss: 0, ms: [] });
  const n = waitable.reduce((a, b) => a + b.n, 0), miss = waitable.reduce((a, b) => a + b.miss, 0), all = waitable.flatMap(b => b.ms);
  assert.ok(n > 150, `squares made in play by the far forest, the realms and the ground (${n})`);
  assert.ok(miss <= n * 729 * 0.02, `their heights worked out before their making: ${miss} of ${n * 729} missing as it began`);
  // the build before took a median 1.3 to 2.1 ms and a 90th of 1.5 to 3.1 ms (heights worked out as it went); what is left is the
  // making itself: each point's land and noise, and near a town each tree checked against its ground, roads and fields
  assert.ok(q(all, 0.5) <= 1.0, `half of them made within a millisecond (p50 ${q(all, 0.5)} ms)`);
  assert.ok(q(all, 0.9) <= 1.5, `nine in ten of them made within 1.5 ms (p90 ${q(all, 0.9)} ms)`);
  assert.equal((by.workSpot || { n: 0 }).n, 0, 'no square made on the spot by a villager looking for a work spot');
  assert.deepEqual(errors, []);
});

test('the trees and stones are the ones made at once', async () => {
  const r = await page.evaluate(() => __E(`(()=>{ let n=0, objs=0, differ=0; const key=o=>[o.t,o.x,o.z,o.y,o.s,o.ys,o.rot,o.alive,!!o.cleared,o.hue,o.v,o.giant||false].join(',');
    // a square a road crosses is left out: a road laid or eased after a square's trees were made levels the ground under some of
    // them, and they keep the height they grew at (the same six squares of seed 4242 differ so in the build before edits84)
    const road=c=>{ for(let j=c.cz*CS-1;j<=c.cz*CS+CS+1;j++) for(let i=c.cx*CS-1;i<=c.cx*CS+CS+1;i++) if(roadH.has(gk(i,j))||terra.has(gk(i,j))) return true; return false; };
    for(const c of chunks.values()){ if(!c.objs||c.group||c.decor||road(c)) continue; n++;
      const keep=c.objs, a=keep.map(key); c.objs=null; genObjs(c); const b=c.objs.map(key); c.objs=keep; objs+=a.length;
      if(a.length!==b.length) differ+=Math.abs(a.length-b.length)+Math.min(a.length,b.length); else for(let i=0;i<a.length;i++) if(a[i]!==b[i]) differ++; }
    return { squares:n, objs, differ }; })()`));
  console.log('made again at once:', JSON.stringify(r));
  assert.ok(r.squares >= 200 && r.objs > 5000, 'squares with trees and stones to compare');
  assert.equal(r.differ, 0, 'every tree and stone the same as made at once');
});

test('once their land is made, villagers stand where they stood: clear of its walls, rocks and trees', async () => {
  const r = await page.evaluate(() => {
    window.__noDraw = true;
    // the squares asked for made, then every work spot looked up again
    for (let i = 0; i < 600 && __E('OBJWANT.size'); i++) __pump(1, 16.7);
    return __E(`(()=>{ let n=0, same=0, far=[]; const left=OBJWANT.size;
      for(const s of realmstead.structs){ const W=WSPOT.get(s); if(!W) continue; for(const c of W) if(c) c.t=-1e9;
        (s.workers||[]).forEach((m,idx)=>{ if(!m||m.dead) return; const sp=workSpot(s,idx,m);
          // the spot as found with every square's trees and stones in mind (all of them are made by now)
          const a0=idx*2.1+0.8, r0=s.type==='farm'?2.2:3.4, e={x:0,z:0,r:m.r||0.42,y0:s.y||0,fac:m.fac};
          const clear=(x,z)=>{ if(groundAt(x,z)<-0.8||(s.mini&&s.mini.houses.some(h=>insideBox(x,z,h.x,h.z,h.ry,h.w/2+0.3,h.d/2+0.3)))) return false; e.x=x;   // (and not in the place's own house, edits162)
            e.z=z; pushOut(e,true); return Math.hypot(e.x-x,e.z-z)<0.05; };
          let best=null; for(const da of [0,0.35,-0.35,0.7,-0.7]){ const a=a0+da; for(let r=r0;r<=r0+5;r+=0.25){ const x=s.x+Math.cos(a)*r, z=s.z+Math.sin(a)*r; if(clear(x,z)){ best={x,z}; break; } } if(best) break; }
          if(!best) best={x:s.x+Math.cos(a0)*r0,z:s.z+Math.sin(a0)*r0};
          n++; const d=Math.hypot(best.x-sp.x,best.z-sp.z); if(d<1e-6) same++; else far.push(+d.toFixed(2)); }); }
      return { left, n, same, far: far.slice(0,10) }; })()`);
  });
  console.log('work spots looked up again:', JSON.stringify(r));
  assert.equal(r.left, 0, 'every square asked for is made');
  assert.ok(r.n >= 10, `workers to look at (${r.n})`);
  assert.equal(r.same, r.n, `each worker's spot the one found with every tree and rock in mind (${r.n - r.same} not: ${r.far.join(', ')} m off)`);
  assert.deepEqual(errors, []);
});
