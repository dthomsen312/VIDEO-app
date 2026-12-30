// The artist's people's shadows drawn only where they can be seen, each body in one draw (the owner, 20 December: "It's
// literally unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). The twelve nearest
// townsfolk within 32 m are drawn as the artist's people, a body of four to six parts (18,800 to 20,600 triangles); in
// the nearest town of seed 4242 they were 254,000 of the shadow picture's 463,000 triangles and 64 of its 155 draws: every
// model shown drawn into it, those behind the camera too, each part a draw of its own.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/peopleshadow.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  // in the middle of the nearest town, the camera where it is in play, behind the player
  await page.evaluate(() => { const R = realmstead, P = R.player; window.__noDraw = true; __pump(5); R.INTRO.on = false;
    let best = null, bd = 1e9; for (const c of R.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 6; P.z = best.z + 6; Object.assign(R.cam, { dist: 8, pitch: 0.32 }); __pump(240, 16.7);
    // (the simpler levels off, edits77: this pins the shadows' culling and their one draw a body; peoplelod.test.mjs pins the levels)
    if (R.PLOD) R.PLOD.on = false;
    // (edits167) nine of the town's people round the player, where one can stand, and kept there: how many happened to be near changed from run to run
    window.__spots = []; for (let r = 3.5; r < 15 && __spots.length < 9; r += 1.7) for (let a = r; a < r + 6.2 && __spots.length < 9; a += 1.55) { const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, y = R.groundAt(x, z), e = { x, z, y, r: 0.45, kind: 'citizen', standTop: -1e9 }; R.pushOut(e, true); if (Math.hypot(e.x - x, e.z - z) < 0.02 && Math.abs(y - P.y) < 1.2 && !__spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 2)) __spots.push([x, z]); }
    window.__folk = R.mobs.filter(m => m.kind === 'citizen' && !m.dead && m.job !== 'child').sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, __spots.length);
    window.__stay = () => __folk.forEach((m, i) => { m.pose = null; delete m.lift; m.hidden = false; m.rig.g.visible = true; m.path = null; m.waitT = 1e6; m.threat = null; m.moving = false; [m.x, m.z] = __spots[i]; m.face = i * 0.8; }); });
});
after(async () => { if (browser) await browser.close(); });

// a clear sky at the hour asked for, the camera turned to yaw, a few frames for the sun and the people to follow
const SET = `(t,yaw)=>{ const R=realmstead; R.setTime(Math.floor(R.time)+t); const w=R.weather; w.kind='clear'; w.until=R.time+1; w.amt=0; R.cam.yaw=yaw; window.__noDraw=true; for(let i=0;i<4;i++){ window.__stay(); __pump(1,16.7); } window.__stay(); window.__noDraw=false; }`;
// one picture drawn as the game draws it (the shadow picture with it), counting each model's draws into the shadow
// picture; for each model lent to someone (one that neither shows nor throws a shadow into the picture is not in the scene
// at all: edits212, behind.test.mjs): whether its body is in the camera's view (its sphere, as three.js
// culls it), its draws and triangles in the shadow picture, the runs of its parts shown (each a draw at the least), the
// triangles of the parts shown and those its body holds
const LOOK = `(()=>{ const R=realmstead, T=THREE, rd=R.renderer, SM=rd.shadowMap, cam=R.camera, F=new T.Frustum(), M4=new T.Matrix4();
  const shown=R.PPL_POOL.filter(f=>f.m&&f.mesh.visible), draws=new Map(); let inSh=false, all=0;
  const so=SM.render, ob=rd.renderBufferDirect;
  SM.render=function(...a){ inSh=true; try{ return so.apply(this,a); } finally{ inSh=false; } };
  rd.renderBufferDirect=function(c,s,geo,mat,obj,grp){ if(inSh){ const n=Math.round(Math.min(geo.index?geo.index.count:geo.attributes.position.count,grp?grp.count:Infinity)/3); all+=obj.isInstancedMesh?0:n;
    if(obj.isSkinnedMesh){ const e=draws.get(obj)||{n:0,t:0}; e.n++; e.t+=n; draws.set(obj,e); } } return ob.apply(this,arguments); };
  try{ SM.needsUpdate=true; rd.setRenderTarget(null); rd.render(R.scene,cam); } finally{ SM.render=so; rd.renderBufferDirect=ob; }
  F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const L=new T.Vector3().subVectors(R.sun.target.position,R.sun.position).normalize();
  return {sunY:+L.y.toFixed(2),models:shown.map(f=>{ const M=f.mesh, G=M.geometry, s=new T.Sphere().copy(G.boundingSphere).applyMatrix4(M.matrixWorld), d=draws.get(M)||{n:0,t:0};
    let runs=0, prev=false, vis=0; for(const g of G.groups){ const v=M.material[g.materialIndex].visible; if(v&&!prev) runs++; if(v) vis+=g.count/3; prev=v; }
    return {key:f.key, inView:f.g.visible&&F.intersectsSphere(s), n:d.n, t:d.t, runs, vis, body:G.index.count/3}; })}; })()`;
const LOOKS = [];
for (const t of [0.1, 0.25, 0.4]) for (const yaw of [0, 1.571, 3.142, 4.712]) LOOKS.push([t, yaw]);

test('a person whose shadow cannot fall in view is left out of the shadow picture, each one in view kept, each body drawn in one draw', { timeout: 900000 }, async () => {
  let shown = 0, inView = 0, out = 0, cut = 0, tris = 0, body = 0;
  for (const [t, yaw] of LOOKS) {
    const r = await page.evaluate(([SET, LOOK, t, yaw]) => { (0, eval)(SET)(t, yaw); return (0, eval)(LOOK); }, [SET, LOOK, t, yaw]);
    const M = r.models, line = { t, yaw, sunY: r.sunY, shown: M.length, inView: M.filter(m => m.inView).length, drawn: M.filter(m => m.n).length,
      draws: M.reduce((a, m) => a + m.n, 0), tris: M.reduce((a, m) => a + m.t, 0), body: M.reduce((a, m) => a + m.body, 0) };
    console.log(JSON.stringify(line));
    assert.ok(r.sunY < -0.2, 'the sun up: ' + JSON.stringify(line));
    for (const m of M) {
      // a person in view shades themselves and what is round them: always drawn
      if (m.inView) assert.ok(m.n > 0, 'a person in view drawn into the shadow picture: ' + JSON.stringify({ t, yaw, m }));
      // one draw for each run of the parts it shows: one for a body shown whole, two for a soldier whose hair is hidden
      if (m.n) assert.equal(m.n, m.runs, 'each run of its parts one draw: ' + JSON.stringify({ t, yaw, m }));
      if (m.n) assert.equal(m.t, m.vis, 'all it shows drawn, and nothing else: ' + JSON.stringify({ t, yaw, m }));
    }
    shown += M.length; inView += M.filter(m => m.inView).length; out += M.filter(m => !m.inView).length; cut += M.filter(m => !m.inView && !m.n).length;
    tris += line.tris; body += line.body;
  }
  console.log(JSON.stringify({ shown, inView, out, cut, tris, body, share: +(tris / body).toFixed(2) }));
  assert.ok(shown >= LOOKS.length * 6, 'people shown round the camera: ' + shown);   // (a figure of their own is lent within 18 m now, the crowd draws the rest; nine stand within 15 m)
  // many of those out of view are left out (the rest throw their shadow into it), and the shadow picture's people are well
  // under what the bodies shown hold (every one of them, whole, before; where the townsfolk stand differs a little from run
  // to run: 55 to 60% left out, 57 to 68% of the triangles in two runs)
  assert.ok(cut >= out * 0.4, `of ${out} people out of view, ${cut} left out of the shadow picture`);
  assert.ok(tris <= body * 0.85, `people in the shadow picture: ${tris} of the ${body} triangles shown`);
  assert.deepEqual(errors, []);
});

// the picture drawn with the people's shadows left out where they cannot be seen, and drawn again with every one of them
// drawn whole into the shadow picture: the same to the pixel. And the people's shadows do show in it (drawn once more with
// none, it differs), so the two are compared where it matters
const SHOT = `(()=>{ const R=realmstead, rd=R.renderer, gl=rd.getContext(), SM=rd.shadowMap, w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
  const shot=()=>{ SM.needsUpdate=true; rd.setRenderTarget(null); rd.render(R.scene,R.camera); const b=new Uint8Array(w*h*4); gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b); return b; };
  const cmp=(a,b)=>{ let n=0; for(let i=0;i<a.length;i+=4) if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]) n++; return n; };
  if(!R.SHP) return {none:true};
  R.SHP.on=true; const a=shot(); R.SHP.on=false; const b=shot();
  const P=R.PPL_POOL.filter(f=>f.m&&f.g.visible), cs=P.map(f=>f.mesh.castShadow); P.forEach(f=>{ f.mesh.castShadow=false; }); const c=shot(); P.forEach((f,i)=>{ f.mesh.castShadow=cs[i]; });
  R.SHP.on=true; return {w,h,diff:cmp(a,b),noPeople:cmp(b,c)}; })()`;

test('the picture is the same to the pixel as with every person drawn whole into the shadow picture', { timeout: 900000 }, async () => {
  let shows = 0;
  for (const [t, yaw] of LOOKS) {
    const r = await page.evaluate(([SET, SHOT, t, yaw]) => { (0, eval)(SET)(t, yaw); return (0, eval)(SHOT); }, [SET, SHOT, t, yaw]);
    console.log(JSON.stringify({ t, yaw, ...r }));
    assert.ok(!r.none, 'the people\'s shadows can be drawn whole for the comparison (realmstead.SHP)');
    assert.equal(r.diff, 0, 'the same picture: ' + JSON.stringify({ t, yaw, ...r }));
    if (r.noPeople > 20) shows++;
  }
  assert.ok(shows >= LOOKS.length / 2, `the people's shadows show in ${shows} of ${LOOKS.length} pictures`);
  assert.deepEqual(errors, []);
});
