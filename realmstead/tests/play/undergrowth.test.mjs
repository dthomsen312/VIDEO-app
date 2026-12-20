// The undergrowth (flowers, ferns, reeds, shrubs, spikes) drawn only for the land in view (the owner, 20 December: "It's
// literally unplayable because it's so choppy and so laggy"). A square of land's undergrowth was drawn while a sphere 30 m
// wider than the square's own touched the view: the margin is for the trees' shadows, but the undergrowth casts none, so
// squares well behind and beside the camera sent theirs every frame (shrubs and flowers alone 167K triangles at the start
// of seed 4242). Now a square's undergrowth is drawn while its own box (the square, its ground's heights and the plants'
// height) is in view (within 100 m, as before), and every square with a plant in view is drawn.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/undergrowth.test.mjs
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
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; Object.assign(realmstead.cam, { dist: 8, pitch: 0.32 }); __pump(300, 33); });
});
after(async () => { if (browser) await browser.close(); });

// a square's undergrowth is needed while any of its plants is in view (each plant's own sphere: its place, its shape's
// size times its scale), within 100 m as before
const LOOK = `(()=>{ const R=realmstead, T=THREE, cam=R.camera, F=new T.Frustum(), M4=new T.Matrix4(), S=new T.Sphere(), K=['flower','fern','reed','shrub','spike'];
  cam.updateMatrixWorld(); F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const gr={}; for(const k of K){ const m=R.DECO.meshes[k]; if(!m) continue; const g=m.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); gr[k]=g.boundingSphere; }
  let needed=0, missing=0, squares=0; const bad=[];
  for(const c of R.chunks.values()){ if(!c.group||!c.decor||!c.decorN) continue; squares++;
    const d=Math.hypot(c.center.x-cam.position.x,c.center.z-cam.position.z)-c.radius; if(d>=100) continue; let n=0, seen=false;
    for(const k of K){ const q=c.decorN[k]||0; n+=q; if(seen||!q||!gr[k]) continue; const A=c.decorM[k]; for(let i=0;i<q&&!seen;i++){ M4.fromArray(A,i*16); S.copy(gr[k]).applyMatrix4(M4); if(F.intersectsSphere(S)) seen=true; } }
    if(seen){ needed+=n; if(!c.decor.visible){ missing++; if(bad.length<3) bad.push([c.cx,c.cz,Math.round(d)]); } } }
  let drawn=0; for(const k in R.DECO.meshes){ const m=R.DECO.meshes[k]; if(m.visible) drawn+=m.count; }
  return {squares,drawn,needed,missing,bad}; })()`;

test('the undergrowth of land out of sight is not drawn; all of it in view is, whichever way one looks', { timeout: 900000 }, async () => {
  const looks = [];
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(([y, LOOK]) => { realmstead.cam.yaw = y; __pump(4, 16.7); return (0, eval)(LOOK); }, [yaw, LOOK]);
    looks.push({ yaw, ...r }); console.log(JSON.stringify(looks[looks.length - 1]));
  }
  for (const r of looks) {
    assert.ok(r.squares > 4, 'squares of land with undergrowth round the player: ' + JSON.stringify(r));
    assert.equal(r.missing, 0, 'every square with a plant in view has its undergrowth drawn: ' + JSON.stringify(r));
    assert.ok(r.drawn <= r.needed * 1.1 + 50, 'little drawn beyond the squares with a plant in view: ' + JSON.stringify(r));
  }
  assert.deepEqual(errors, []);
});
