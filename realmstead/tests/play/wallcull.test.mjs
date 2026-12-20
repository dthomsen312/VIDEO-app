// The realm walls are drawn only where the camera or the sun's shadow can see them (the owner, 20 December: "It's literally
// unplayable because it's so choppy and so laggy"). Every realm's walls in the world (some 1600 stretches on seed 4242, with
// their marker stones and bands, gate posts and flags, stairs and rails) were one mesh per part, drawn whole every frame,
// kilometres off as near, and twice: in the picture and in the shadow picture (134K triangles in each at the start, 45% of the
// shadow picture). Now each frame only the parts within the camera's view or the shadow's reach are sent to be drawn; every
// part that is within them is drawn, in its own colour, whichever way one looks.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/wallcull.test.mjs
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
  // the camera where it is in play, behind the player (cut off in the opening's descent it would stay up in the air)
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; Object.assign(realmstead.cam, { dist: 8, pitch: 0.32 }); __pump(120, 33); });
  for (let i = 0; i < 60; i++) { if (await page.evaluate(() => { const S = realmstead.wallsState(); return !S.job && S.wallsFor === S.v; })) break; await page.evaluate(() => __pump(30, 33)); }
});
after(async () => { if (browser) await browser.close(); });

// every part of every realm wall as built (before a frame is drawn), and the check of what a drawn frame sent
const SNAP = `(()=>{ const R=realmstead; window.__WALLS=R.wallsState().meshes.map(m=>({m,n:m.instanceMatrix.count,M:m.instanceMatrix.array.slice(0,m.instanceMatrix.count*16),C:m.instanceColor?m.instanceColor.array.slice(0,m.instanceMatrix.count*3):null}));
  return __WALLS.reduce((s,w)=>s+w.n,0); })()`;
const CHECK = `(()=>{ const R=realmstead, T=R.THREE||THREE, cam=R.camera, sun=R.sun, F=new T.Frustum(), M4=new T.Matrix4(), S=new T.Sphere(), v=new T.Vector3();
  cam.updateMatrixWorld(); F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)); const SF=sun.shadow.getFrustum();
  const key=(A,o)=>[A[o+12],A[o+13],A[o+14],A[o],A[o+2],A[o+5]].map(x=>x.toFixed(3)).join(','); let total=0, drawn=0, inView=0, missing=0, wrongColour=0, miss=[];
  for(const w of __WALLS){ const m=w.m, g=m.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); const n=m.visible?m.count:0, A=m.instanceMatrix.array, CA=m.instanceColor&&m.instanceColor.array; total+=w.n; drawn+=n;
    const at=new Map(); for(let i=0;i<n;i++) at.set(key(A,i*16),i);
    for(let i=0;i<w.n;i++){ M4.fromArray(w.M,i*16); S.copy(g.boundingSphere).applyMatrix4(M4);
      if(!(F.intersectsSphere(S)||(m.castShadow&&SF.intersectsSphere(S)))) continue; inView++;
      const j=at.get(key(w.M,i*16)); if(j===undefined){ missing++; if(miss.length<4) miss.push([m.name||'',+S.center.x.toFixed(1),+S.center.z.toFixed(1)]); continue; }
      if(w.C&&CA&&(Math.abs(CA[j*3]-w.C[i*3])+Math.abs(CA[j*3+1]-w.C[i*3+1])+Math.abs(CA[j*3+2]-w.C[i*3+2])>1e-4)) wrongColour++; } }
  return {total,drawn,inView,missing,wrongColour,miss}; })()`;

test("only the realm walls the camera or the sun's shadow can see are drawn, all of those, whichever way one looks", { timeout: 900000 }, async () => {
  const total = await page.evaluate(s => (0, eval)(s), SNAP);
  assert.ok(total > 500, 'seed 4242 has realm walls to draw: ' + total);
  const looks = [];
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(([y, CHECK]) => { window.__noDraw = false; realmstead.cam.yaw = y; __pump(3, 16.7); return (0, eval)(CHECK); }, [yaw, CHECK]);
    looks.push({ yaw, ...r }); console.log(JSON.stringify(looks[looks.length - 1]));
  }
  for (const r of looks) {
    assert.equal(r.missing, 0, 'every wall part within the view or the shadow\'s reach is drawn: ' + JSON.stringify(r));
    assert.equal(r.wrongColour, 0, 'each drawn in its own colour: ' + JSON.stringify(r));
    // (they are sent in squares of land, so a few beside the view's edge go with those in it)
    assert.ok(r.drawn - r.inView <= r.total * 0.15, 'the walls out of sight are not drawn: ' + JSON.stringify(r));
  }
  const sum = k => looks.reduce((s, r) => s + r[k], 0);
  assert.ok(sum('drawn') <= sum('total') * 0.5, 'round the four ways one looks, at most half the walls are drawn: ' + sum('drawn') + ' of ' + sum('total'));
  // walls built again (a claim grows) are drawn the same way
  const r2 = await page.evaluate(([SNAP, CHECK]) => { window.__noDraw = true; realmstead.rebuildWalls(); const t = (0, eval)(SNAP); window.__noDraw = false; realmstead.cam.yaw = 0.8; __pump(3, 16.7); return { t, ...(0, eval)(CHECK) }; }, [SNAP, CHECK]);
  console.log(JSON.stringify(r2));
  assert.equal(r2.missing, 0, 'walls built again: every part in view drawn: ' + JSON.stringify(r2));
  assert.ok(r2.drawn - r2.inView <= r2.total * 0.15, 'walls built again: those out of sight not drawn: ' + JSON.stringify(r2));
  assert.deepEqual(errors, []);
});
