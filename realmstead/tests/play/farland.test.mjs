// The far land made before play begins, and made again without a long frame (the owner, 20 December: "It's literally
// unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). The land past the loaded
// squares, out to the horizon, is one backdrop of 20,161 points (`FARL`). A new world threw the title's away and made it
// again in play, 6 ms a frame for the opening's first eight frames or so, the horizon bare meanwhile, and the last of
// those frames knit its rings into a surface and worked out its light in one go (16.5 ms on seed 4242); walking on, it is
// made again every 220 m, each time with that one long frame. Now it is made behind the loading card, and in play its
// knitting and its light are worked out a slice at a time as its points are (edits83). (edits148) Now 37,632 points, some drawn onto the
// shore, its light and colours kept in bytes: its light is three.js's to the byte's own step.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/farland.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
});

after(async () => { if (browser) await browser.close(); });

// the far land's arrays, read whole: its points, colours, grass, light and how they are knit
const SNAP = `(()=>{ const g=FARL.mesh.geometry, A=k=>Array.from(g.attributes[k].array), sum=a=>{ let h=0; for(let i=0;i<a.length;i++) h=(h*31+Math.round(a[i]*1e6))%2147483647; return h; };
  return { cx:FARL.cx, cz:FARL.cz, n:g.attributes.position.count, pos:sum(A('position')), col:sum(A('color')), grow:sum(A('grow')), nrm:sum(A('normal')), wood:g.attributes.wood?sum(A('wood')):0, idx:sum(Array.from(g.index.array)), tris:g.index.count/3,
    r:g.boundingSphere?+g.boundingSphere.radius.toFixed(3):null }; })()`;

test('the far land is whole when play begins: made behind the loading card, not in the first frames', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, at = __E('JSON.stringify({ mesh: !!FARL.mesh, job: FARL.job ? FARL.job.k + "/" + FARL.job.n : null, cx: FARL.cx, cz: FARL.cz })');
    const s0 = JSON.parse(at), px = R.player.x, pz = R.player.z;
    let busy = 0; window.__noDraw = true;
    for (let i = 0; i < 30; i++) { if (__E('!!FARL.job')) busy++; __pump(1, 16.7); }
    return { ...s0, d: Math.hypot(s0.cx - px, s0.cz - pz), busy };
  });
  console.log('at the first frame of play', JSON.stringify(r));
  assert.ok(r.mesh, 'the far land is there when the loading card goes');
  assert.equal(r.job, null, 'no far land being made as play begins');
  assert.ok(r.d < 40, `the far land is round the player (${r.d.toFixed(1)} m off)`);
  assert.equal(r.busy, 0, `no frame of the first 30 makes far land (${r.busy} did)`);
  assert.deepEqual(errors, []);
});

test('walking on, the far land is made again a slice at a time, the same as made at once', async () => {
  const r = await page.evaluate(SNAP => {
    window.__noDraw = true;
    window.__FL = [];   // each call of the far land's step while a job is on: how long it took
    __E('farLandStep=(o=>function(ms){ const on=!!FARL.job, t=performance.now(); try{ return o.apply(this,arguments); } finally { if(on) __FL.push(performance.now()-t); } })(farLandStep)');
    // as if the player had walked 300 m from where it was made: the next frame starts it again round them. Three times, so a frame
    // in which memory happens to be cleared (1 to 4 ms here, whatever was running) does not decide it
    const jobs = [];
    for (let j = 0; j < 3; j++) {
      __FL.length = 0; __E('FARL.cx+=300'); let frames = 0; __pump(1, 16.7);
      const started = __E('!!FARL.job');
      while (__E('!!FARL.job') && frames < 400) { __pump(1, 16.7); frames++; }
      jobs.push({ started, frames, steps: __FL.length, max: +Math.max(...__FL).toFixed(2), next: +__FL.slice().sort((a, b) => b - a)[1].toFixed(2), last: +__FL[__FL.length - 1].toFixed(2), over4: __FL.filter(d => d > 4).length });
    }
    const sliced = __E(SNAP);
    // its light as three.js's own computeVertexNormals works it out, and its knitting as the rings were knit before, on the same points
    const same = __E(`(()=>{ const g=FARL.mesh.geometry, c=new THREE.BufferGeometry(); c.setAttribute('position',g.attributes.position); const S=FARL.SEG, idx=[];
      for(let i=0;i<FARL.RINGS-1;i++) for(let j=0;j<S;j++){ const a=i*S+j, b=i*S+(j+1)%S, cc=(i+1)*S+j, d=(i+1)*S+(j+1)%S; if(i%2){ idx.push(a,d,cc,a,b,d); } else { idx.push(a,b,cc,b,d,cc); } }
      c.setIndex(idx); c.computeVertexNormals(); const NA=g.attributes.normal, by=NA.normalized, A=NA.array, st=by?NA.data.stride:3, B=c.attributes.normal.array, J=c.index.array; let dn=0, di=0;
      for(let i=0;i<B.length;i++){ const v=A[((i/3)|0)*st+i%3]; if(by?Math.abs(v-B[i]*127)>0.502:v!==B[i]) dn++; } 
      // (edits205) its list goes round in slices, twice, its inner rings by themselves: the triangles are the same
      const N=65536, key=(a,b,c)=>{ const m=Math.min(a,b,c); return m===a?(a*N+b)*N+c:m===b?(b*N+c)*N+a:(c*N+a)*N+b; }, I=[g,FARL.inn.geometry].flatMap(q=>{ const L=q.index.array; for(let i=0;i<L.length/2;i++) if(L[i]!==L[i+L.length/2]) di++; return Array.from(L.subarray(0,L.length/2)); }), want=new Set(); for(let i=0;i<J.length;i+=3) want.add(key(J[i],J[i+1],J[i+2])); for(let i=0;i<I.length;i+=3) if(!want.delete(key(I[i],I[i+1],I[i+2]))) di++; di+=want.size;
      return { normals: B.length, normalsDiffer: dn, index: J.length, indexDiffer: di + Math.abs(I.length-J.length), indexType: g.index.array.constructor.name+'/'+J.constructor.name }; })()`);
    // the same centre made at once
    __E('farLandStart(FARL.cx,FARL.cz); farLandStep(1e9)');
    const whole = __E(SNAP);
    return { jobs, sliced, whole, same };
  }, SNAP);
  console.log('against three.js:', JSON.stringify(r.same));
  assert.equal(r.same.normalsDiffer, 0, 'its light the same as three.js works it out');
  assert.equal(r.same.indexDiffer, 0, 'its rings knit as before');
  assert.equal(r.same.indexType, 'Uint16Array/Uint16Array');
  for (const j of r.jobs) console.log('made again in play:', j.frames, 'frames,', j.steps, 'steps, slowest', j.max, 'ms, the last', j.last, 'ms; over 4 ms:', j.over4);
  console.log('sliced', JSON.stringify(r.sliced)); console.log('whole ', JSON.stringify(r.whole));
  for (const j of r.jobs) { assert.ok(j.started, 'a far land job starts once the player is 220 m from the last'); assert.ok(j.frames < 400, `the job finishes (${j.frames} frames)`); }
  // (edits148: twice the points, so twice the steps, and twice the chance of meeting a clearing of memory: one step a job may, not two)
  const slowest = r.jobs.map(j => j.next).sort((a, b) => a - b), most = Math.max(...r.jobs.map(j => j.max)), lasts = r.jobs.map(j => j.last).sort((a, b) => a - b);
  assert.ok(slowest[1] <= 3, `each step of the far land within its slice but one: the middle job's second slowest ${slowest[1]} ms (${slowest.join(', ')})`);
  assert.ok(most <= 8, `and none long enough to be felt: ${most} ms`);
  assert.ok(lasts[1] <= 3, `the step that knits and swaps it in no longer long: ${lasts.join(', ')} ms`);
  assert.deepEqual(r.sliced, r.whole, 'the far land made a slice at a time is the one made at once');
  assert.deepEqual(errors, []);
});
