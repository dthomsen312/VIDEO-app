// The thick grass drawn only where it can be seen (the owner, 20 December: "It's literally unplayable because it's so choppy
// and so laggy"). Its 22,500 tufts (a 75 m square of half-metre cells rolling along with you, 8 triangles each) were one
// drawing, sent whole every frame: the tufts behind and beside the camera as well as those before it, and the cells that grow
// nothing (a town's paving, roads, water, the square's corners past the 36 m the tufts reach) — 180,000 triangles in every
// view, the biggest single thing drawn. Now the square is cut into blocks, each drawn only while a tuft of it may be in view.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/grassview.test.mjs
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
  // the camera where it is in play, behind the player (cut off in the opening's descent it would stay up in the air), and the
  // whole square of grass worked out
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; Object.assign(realmstead.cam, { dist: 8, pitch: 0.32 }); __pump(300, 33);
    const M = realmstead.MDW; for (let i = 0; i < 4000 && M.ptr < M.off.length; i++) __pump(1, 16.7); });
});
after(async () => { if (browser) await browser.close(); });

// a tuft is in view if it grows (its size over nought), within the reach the tufts fade out at round the player, kept at
// this quality, and its own box touches the view: its blades reach 2.06 times its size from its root, the wind bends them up
// to 1.02 times more and walking through parts those within a metre of the player 0.34 m, and they stand up to 1.35 times its
// size. A part of the grass (the
// whole of it as one drawing, or a block) is needed while a tuft of it is in view. (edits167: a coarser picture is sent the first uK of each block's tufts)
const LOOK = `(()=>{ const R=realmstead, M=R.MDW, T=THREE, cam=R.camera, F=new T.Frustum(), M4=new T.Matrix4(), Bx=new T.Box3(), U=M.U, me=U.uMe.value;
  cam.updateMatrixWorld(); F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const on=M.mesh.visible, parts=M.blocks?M.blocks.map(b=>({vis:on&&b.mesh.visible,k0:b.k0,n:b.n})):[{vis:on,k0:0,n:M.n}];
  const ss=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); }, uR=U.uR.value, uK=U.uK.value, uA=U.uA?U.uA.value:1;
  let drawn=0, needed=0, missing=0, wasted=0, seenT=0; const bad=[];
  for(const p of parts){ let seen=false;
    for(let k=p.k0;k<p.k0+p.n;k++){ const o=k*4, s=M.p4[o+3]; if(!(s>0)) continue; const x=M.p4[o], y=M.p4[o+1], z=M.p4[o+2];
      const fd=1-ss(uR*0.62,uR,Math.hypot(x-me.x,z-me.z)), kept=k-p.k0<Math.ceil(uK*p.n); if(fd<=0||!kept) continue; const sz=s*fd*uA;
      const dm=Math.hypot(x-me.x,z-me.z), h=3.1*sz+(dm<1.1?0.35:0.05); Bx.min.set(x-h,y-0.05,z-h); Bx.max.set(x+h,y+1.4*sz+0.05,z+h); if(F.intersectsBox(Bx)){ seen=true; seenT++; } }
    if(p.vis) drawn+=p.n; if(seen){ needed+=p.n; if(!p.vis){ missing++; if(bad.length<3) bad.push(p.k0); } } else if(p.vis) wasted++; }
  return {parts:parts.length,drawn,needed,missing,wasted,seenT,all:M.n,bad}; })()`;

test('the thick grass out of sight is not drawn; every tuft in view is, whichever way one looks and after walking on', { timeout: 900000 }, async () => {
  const looks = [];
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(([y, LOOK]) => { realmstead.cam.yaw = y; __pump(4, 16.7); return (0, eval)(LOOK); }, [yaw, LOOK]);
    looks.push({ yaw, ...r }); console.log(JSON.stringify(looks[looks.length - 1]));
  }
  // walked on 13 m one way and 7 m the other (the square rolls with you, so its blocks are cut by its edges), looking aslant
  const w = await page.evaluate(LOOK => { const R = realmstead, P = R.player, M = R.MDW; R.cam.yaw = 0.8;
    for (let i = 0; i < 100; i++) { P.x += 0.13; P.z += 0.07; P.y = R.groundAt(P.x, P.z) + 0.05; P.vy = 0; __pump(1, 16.7); }
    for (let i = 0; i < 4000 && M.ptr < M.off.length; i++) __pump(1, 16.7); __pump(4, 16.7); return (0, eval)(LOOK); }, LOOK);
  looks.push({ walked: true, ...w }); console.log(JSON.stringify(looks[looks.length - 1]));
  for (const r of looks) {
    assert.ok(r.seenT > 1000, 'thick grass in view: ' + JSON.stringify(r));
    assert.equal(r.missing, 0, 'every tuft in view is drawn: ' + JSON.stringify(r));
    assert.ok(r.wasted <= 2, 'at most two blocks drawn with no tuft in view (a block reaching into a corner of the view): ' + JSON.stringify(r));
    // (about 30% of the square's cells hold a tuft in view looking out level; blocks of 12.5 m round that up to about half
    // the square, and two blocks to spare make it two thirds)
    if (!r.walked) assert.ok(r.drawn <= r.all * 2 / 3, 'looking out level, at most two thirds of the square drawn: ' + JSON.stringify(r));
  }
  assert.deepEqual(errors, []);
});
