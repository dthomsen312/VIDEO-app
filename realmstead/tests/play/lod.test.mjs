// Far plants drawn with few triangles (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy"). The woods draw every plant and stone by kind and by how far off it stands, at four levels of detail
// (`forestSync`: the first within 26 m, the second within 62, the third within 170, scaled by the plant's size), but a kind
// with no levels of its own (the cactus) was drawn whole at every distance: a cactus is 5216 triangles, and at the start of
// seed 4242 the cacti 127 to 232 m off were 302,528 triangles in the picture and as many again in the shadow picture, 39% of
// all the frame's triangles. Every kind is now drawn past its second level's distance with at most 300 triangles, and a
// cactus's levels keep its shape.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/lod.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 160, height: 90 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; Object.assign(realmstead.cam, { dist: 8, pitch: 0.32 }); __pump(600, 33); });
});
after(async () => { if (browser) await browser.close(); });

// each instance the woods draw: its distance from the camera over its size (as `forestSync` weighs it) and the triangles of
// the model it is drawn with
const LOOK = `(()=>{ const R=realmstead, F=R.FOREST, cp=R.camera.position, lvl=R.QUAL.lvl, q=lvl>=4?0.5:lvl>=2?0.6:lvl===1?0.8:1;
  let far=0, farCact=0, worst=null, tris=0; const kinds={};
  for(const kk in F.m){ const m=F.m[kk]; if(!m.visible||!m.count) continue; const g=m.geometry, t=(g.index?g.index.count:g.attributes.position.count)/3, A=m.instanceMatrix.array;
    tris+=t*m.count;
    for(let i=0;i<m.count;i++){ const o=i*16, dx=A[o+12]-cp.x, dy=A[o+13]-cp.y, dz=A[o+14]-cp.z, s=Math.max(0.6,A[o+5]), r=Math.sqrt(dx*dx+dy*dy+dz*dz)/s;
      if(r<62*q*1.05) continue; far++; if(kk.startsWith('cactus')) farCact++;
      const k=kinds[kk]||(kinds[kk]={n:0,t}); k.n++;
      if(!worst||t>worst.t) worst={kk,t,d:Math.round(r*s)}; } }
  return {lvl,far,farCact,tris:Math.round(tris),worst,heavy:Object.entries(kinds).filter(([k,v])=>v.t>300).map(([k,v])=>k+':'+v.n+'x'+v.t)}; })()`;

test('every plant and stone past its second level\'s distance is drawn with at most 300 triangles, the far cacti too', { timeout: 900000 }, async () => {
  const looks = [];
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(([y, LOOK]) => { realmstead.cam.yaw = y; __pump(4, 16.7); return (0, eval)(LOOK); }, [yaw, LOOK]);
    looks.push({ yaw, ...r }); console.log(JSON.stringify(looks[looks.length - 1]));
  }
  assert.ok(looks.reduce((s, r) => s + r.farCact, 0) >= 20, 'far cacti seen round the start of seed 4242: ' + JSON.stringify(looks.map(r => r.farCact)));
  for (const r of looks) {
    assert.ok(r.far > 100, 'plants far off in view: ' + JSON.stringify(r));
    assert.deepEqual(r.heavy, [], 'no plant past its second level drawn with over 300 triangles: ' + JSON.stringify(r));
  }
  assert.deepEqual(errors, []);
});

test('a cactus\'s levels of detail keep its shape and colours, with fewer triangles at each', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const T = THREE, L = realmstead.GLOD && realmstead.GLOD.cactus; if (!L) return null;
    return L.map(g => { g.computeBoundingBox(); const b = g.boundingBox, C = g.attributes.color, n = C.count; let cr = 0, cg = 0, cb = 0;
      for (let i = 0; i < n; i++) { cr += C.getX(i); cg += C.getY(i); cb += C.getZ(i); }
      return { t: (g.index ? g.index.count : g.attributes.position.count) / 3, min: b.min.toArray().map(v => +v.toFixed(3)), max: b.max.toArray().map(v => +v.toFixed(3)), col: [cr / n, cg / n, cb / n].map(v => +v.toFixed(3)), surf: !!g.attributes.surf }; }); });
  console.log(JSON.stringify(r));
  assert.ok(r && r.length === 4, 'four levels of a cactus: ' + JSON.stringify(r));
  for (let i = 1; i < 4; i++) {
    assert.ok(r[i].t < r[i - 1].t, 'each level fewer triangles than the one before: ' + JSON.stringify(r.map(x => x.t)));
    assert.ok(r[i].surf, 'drawn as the cactus is drawn (its surface attribute): level ' + i);
    for (let a = 0; a < 3; a++) {
      const w0 = r[0].max[a] - r[0].min[a];
      assert.ok(Math.abs(r[i].min[a] - r[0].min[a]) <= 0.06 * w0 + 0.02 && Math.abs(r[i].max[a] - r[0].max[a]) <= 0.06 * w0 + 0.02, 'level ' + i + ' the same size as the whole cactus: ' + JSON.stringify([r[0], r[i]]));
    }
    assert.ok(r[i].col.every((v, a) => Math.abs(v - r[0].col[a]) < 0.05), 'level ' + i + ' the same colours: ' + JSON.stringify([r[0].col, r[i].col]));
  }
  assert.ok(r[2].t <= 300 && r[3].t <= 120, 'the far levels light: ' + JSON.stringify(r.map(x => x.t)));
  assert.deepEqual(errors, []);
});
