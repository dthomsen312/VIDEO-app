// People out of the camera's view not drawn or posed (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy ... It needs to play smooth as possible"). Every person within 34 m of the camera is drawn as their
// jointed figure, posed each frame (`animRig`) and walked by three.js bone by bone, whether the camera looks at them or
// away; and under each of the twelve nearest, who wear the artist's models, their own figure stood on, never drawn (only
// its body hidden), posed and walked all the same. Now a figure whose body and shadow cannot reach the view, or whose person
// wears a model, is hidden for the frame: not posed, not walked, not drawn.
// (Since edits154 everyone is drawn by the crowd, whose own checks are in figures.test.mjs; these are of the plain figures,
// which stand in where the graphics card cannot take the crowd: it is switched off here.)
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/unseen.test.mjs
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
  // in the middle of the nearest town, the camera where it is in play, behind the player; and a crowd walking round about
  // (a young town's ten folk are mostly the twelve nearest, who wear models): 24 travellers, each walking a ring of 2.5 m
  // 11, 18 or 25 m from the player in eight ways
  await page.evaluate(() => { const R = realmstead, P = R.player; if (R.CROWD) R.CROWD.on = false; window.__noDraw = true; __pump(5); R.INTRO.on = false;
    let best = null, bd = 1e9; for (const c of R.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 6; P.z = best.z + 6; Object.assign(R.cam, { dist: 8, pitch: 0.32 }); __pump(60, 16.7);
    const fid = best.fac || R.factions.find(q => q.id !== P.fac && q.id !== 'outlaws').id;
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 4 + (i >> 3) * 0.4, d = 11 + (i >> 3) * 7, cx = P.x + Math.sin(a) * d, cz = P.z + Math.cos(a) * d, route = [];
      for (let k = 0; k < 400; k++) { const b = k * Math.PI / 4 * (i % 2 ? 1 : -1); route.push([cx + Math.sin(b) * 2.5, cz + Math.cos(b) * 2.5]); }
      R.spawnUnit('villager', fid, route[0][0], route[0][1], 'traveler', { route, idx: 0, lane: 0 }); }
    __pump(180, 16.7); });
});
after(async () => { if (browser) await browser.close(); });

// a clear sky at the hour asked for, the camera turned to yaw, a few frames for the sun and the people to follow
const SET = `(t,yaw)=>{ const R=realmstead; R.setTime(Math.floor(R.time)+t); const w=R.weather; w.kind='clear'; w.until=R.time+1; w.amt=0; R.cam.yaw=yaw; window.__noDraw=true; __pump(3,16.7); window.__noDraw=false; }`;
const LOOKS = [];
for (const t of [0.1, 0.25, 0.4]) for (const yaw of [0, 1.571, 3.142, 4.712]) LOOKS.push([t, yaw]);

// each person drawn near (their jointed figure, not a far glimpse: within 32 m of the camera, 60 m of the player), awake and
// out: one wearing a model (its own figure hidden; the model there where it is seen and gone where neither it nor its shadow can
// be: edits212); one whose body (a ball of 1.2 m about its middle) is in
// the camera's view (drawn); one whose body and shadow, a ball of 3.2 m about its middle and that ball swept down the sun's
// rays to 30 m under its feet, cannot reach the view (hidden); a hidden one keeps the soft patch under it (`BLOBS`); and the
// hidden ones walking, six frames on, not posed meanwhile
const CHECK = `(()=>{ const R=realmstead, T=THREE, cam=R.camera, P=R.player, F=new T.Frustum(), M4=new T.Matrix4();
  F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const L=new T.Vector3().subVectors(R.sun.target.position,R.sun.position).normalize(), dn=Math.max(0.05,-L.y), C=cam.position, S=new T.Sphere(new T.Vector3(),1.2);
  const reach=(x,y,z,r,len)=>{ for(const p of F.planes){ const n=p.normal, a=n.x*x+n.y*y+n.z*z+p.constant; if(a<-r&&a+len*(n.x*L.x+n.y*L.y+n.z*L.z)<-r) return false; } return true; };
  const blobs=[]; for(const k of [0,1]){ const B=R.BLOBS[k], e=new T.Matrix4(); for(let i=0;i<B.count;i++){ B.getMatrixAt(i,e); blobs.push([e.elements[12],e.elements[14]]); } }
  const o={lent:0,lentOk:0,inView:0,shown:0,away:0,hid:0,noBlob:0,bad:[]}, walking=[];
  for(const m of R.mobs){ const Rg=m.rig, G=Rg&&Rg.g; if(m.dead||!Rg||!Rg.legL||Rg.model||m.hidden||m.pose==='sleep') continue;
    const dc=Math.hypot(G.position.x-C.x,G.position.z-C.z), dm=Math.abs(m.x-P.x)+Math.abs(m.z-P.z); if(dc>32||dm>60) continue;
    if(!G.visible&&!m.pose&&dm<=45&&!blobs.some(b=>Math.abs(b[0]-m.x)<1e-3&&Math.abs(b[1]-m.z)<1e-3)) o.noBlob++;
    if(m.ppl){ o.lent++; const q=m.ppl.g.visible, gx=G.position.x, gy=G.position.y+1, gz=G.position.z; S.center.set(gx,gy,gz); const see=F.intersectsSphere(S), gone=!see&&!reach(gx,gy,gz,3.2,Math.min(400,(1+3.2+30)/dn)); if(!G.visible&&(see?q:gone?!q:true)) o.lentOk++; else o.bad.push({lent:1,own:G.visible,model:m.ppl.g.visible}); continue; }
    const x=G.position.x, y=G.position.y+1, z=G.position.z; S.center.set(x,y,z);
    if(F.intersectsSphere(S)){ o.inView++; if(G.visible) o.shown++; else o.bad.push({inView:1,dc:+dc.toFixed(1)}); continue; }
    const casts=Rg.sh!==false, len=casts?Math.min(400,(1+3.2+30)/dn):0;
    if(!reach(x,y,z,3.2,len)){ o.away++; if(!G.visible){ o.hid++; if(m.moving) walking.push([m,Rg.legL.rotation.x+','+Rg.armR.rotation.x]); } else o.bad.push({away:1,dc:+dc.toFixed(1),casts}); } }
  window.__noDraw=true; __pump(6,16.7); window.__noDraw=false;
  let still=0, posed=0; for(const [m,a] of walking){ if(m.dead||m.rig.g.visible||!m.moving) continue; if(m.rig.legL.rotation.x+','+m.rig.armR.rotation.x===a) still++; else posed++; }
  o.still=still; o.posed=posed; o.bad=o.bad.slice(0,4); return o; })()`;

test('a person near you whose body and shadow cannot reach the view is neither drawn nor posed, nor the figure under an artist\'s model; those in view are drawn', { timeout: 900000 }, async () => {
  const sum = { lent: 0, inView: 0, away: 0, hid: 0, still: 0, posed: 0 };
  for (const [t, yaw] of LOOKS) {
    const r = await page.evaluate(([SET, CHECK, t, yaw]) => { (0, eval)(SET)(t, yaw); return (0, eval)(CHECK); }, [SET, CHECK, t, yaw]);
    console.log(JSON.stringify({ t, yaw, ...r }));
    assert.deepEqual(r.bad, [], 'each person drawn or hidden as their place says: ' + JSON.stringify({ t, yaw, ...r }));
    assert.equal(r.noBlob, 0, 'a hidden person keeps the soft patch under them: ' + JSON.stringify({ t, yaw, ...r }));
    for (const k in sum) sum[k] += r[k];
  }
  console.log(JSON.stringify(sum));
  assert.ok(sum.inView >= LOOKS.length * 3, 'people in view round the camera: ' + JSON.stringify(sum));
  assert.ok(sum.lent >= LOOKS.length * 4, 'people wearing models round the camera: ' + JSON.stringify(sum));
  assert.ok(sum.away >= 20, 'people out of reach of the view, to tell: ' + JSON.stringify(sum));
  assert.ok(sum.still >= 10, 'hidden people walking on, to tell: ' + JSON.stringify(sum));
  assert.ok(sum.posed <= 2, sum.posed + ' hidden people posed: ' + JSON.stringify(sum));
  assert.deepEqual(errors, []);
});

// the picture drawn as the game leaves it, and again with every figure it hid shown (each where it stands, in its last
// pose): the same to the pixel, shadows and all. And people do show in it (drawn once more with every person hidden, it
// differs), so the two are compared where it matters
const SHOT = `(()=>{ const R=realmstead, rd=R.renderer, gl=rd.getContext(), SM=rd.shadowMap, w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
  const shot=()=>{ SM.needsUpdate=true; rd.setRenderTarget(null); rd.render(R.scene,R.camera); const b=new Uint8Array(w*h*4); gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b); return b; };
  const cmp=(a,b)=>{ let n=0; for(let i=0;i<a.length;i+=4) if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]) n++; return n; };
  const a=shot(), hid=R.mobs.filter(m=>!m.dead&&m.rig&&m.rig.legL&&m.rig.vc&&!m.rig.g.visible), far=hid.filter(m=>m.rig.vc===1).length;
  hid.forEach(m=>{ m.rig.g.visible=true; }); const b=shot(); hid.forEach(m=>{ m.rig.g.visible=false; });
  const all=R.mobs.filter(m=>!m.dead&&m.rig&&m.rig.legL&&m.rig.g.visible).map(m=>m.rig.g).concat(R.PPL_POOL.filter(f=>f.g.visible).map(f=>f.g));
  all.forEach(g=>{ g.visible=false; }); const c=shot(); all.forEach(g=>{ g.visible=true; });
  return {w,h,hid:hid.length,far,diff:cmp(a,b),noPeople:cmp(a,c)}; })()`;

test('the picture is the same to the pixel as with every hidden figure drawn', { timeout: 900000 }, async () => {
  let shows = 0, hid = 0, far = 0;
  for (const [t, yaw] of LOOKS) {
    const r = await page.evaluate(([SET, SHOT, t, yaw]) => { (0, eval)(SET)(t, yaw); return (0, eval)(SHOT); }, [SET, SHOT, t, yaw]);
    console.log(JSON.stringify({ t, yaw, ...r }));
    assert.equal(r.diff, 0, 'the same picture: ' + JSON.stringify({ t, yaw, ...r }));
    if (r.noPeople > 20) shows++; hid += r.hid; far += r.far;
  }
  assert.ok(far >= 20 && hid >= far + LOOKS.length * 4, `figures hidden across the pictures, to compare: ${hid} (${far} out of reach of the view)`);
  assert.ok(shows >= LOOKS.length / 2, `people show in ${shows} of ${LOOKS.length} pictures`);
  assert.deepEqual(errors, []);
});

// a hidden person walking, brought into the camera's view, is drawn and posed in its first frame there; and the twelve
// nearest within 32 m of the camera wear the artist's models whether the camera looks at them or not
test('one brought into view is posed in its first frame there, and the nearest wear models in view or not', { timeout: 600000 }, async () => {
  const r = await page.evaluate(([SET]) => { (0, eval)(SET)(0.25, 3.142); const R = realmstead, T = THREE, cam = R.camera, out = { tries: [] };
    window.__noDraw = true;
    for (let k = 0; k < 4; k++) {
      const m = R.mobs.find(q => !q.dead && q.rig && q.rig.legL && q.rig.vc === 1 && !q.rig.g.visible && q.moving && !q.ppl && !q.hidden && !q.pose && !out.tries.some(e => e.m === q));
      if (!m) break;
      const f = cam.getWorldDirection(new T.Vector3()); f.y = 0; f.normalize();
      const before = m.rig.legL.rotation.x + ',' + m.rig.armR.rotation.x;
      m.x = cam.position.x + f.x * 7; m.z = cam.position.z + f.z * 7; m.y = R.groundAt(m.x, m.z); m.walk += 0.37; m.moving = true; __pump(1, 16.7);
      const e = { m, lent: !!m.ppl, visible: m.rig.g.visible, posed: m.rig.legL.rotation.x + ',' + m.rig.armR.rotation.x !== before };
      out.tries.push(e); if (!e.lent) break;   // (lent a model in that very frame: its own figure hidden under it; another)
    }
    const last = out.tries[out.tries.length - 1]; out.first = last ? { lent: last.lent, visible: last.visible, posed: last.posed, kind: last.m.kind } : null; out.tries = out.tries.length;
    // the models: after a pick or two, each of the nearest by a clear margin wears one, in view or not (ranked as the pick
    // ranks them: awake, out and drawn near, by their distance from the camera; whoever moved since moved under a metre)
    const eligible = m => ['villager', 'citizen', 'soldier', 'king'].includes(m.kind) && !m.dead && !m.hidden && m.pose !== 'sleep' && m.rig && m.rig.legL && !m.rig.model;
    out.models = [];
    for (const yaw of [0, 1.571, 3.142, 4.712]) {
      R.cam.yaw = yaw; __pump(30, 16.7);
      const F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), S = new T.Sphere(new T.Vector3(), 1.2);
      const near = R.mobs.filter(eligible).map(m => [Math.hypot(m.x - cam.position.x, m.z - cam.position.z), m]).filter(e => e[0] < 32).sort((a, b) => a[0] - b[0]);
      const cut = near.length > 12 ? near[11][0] - 1.5 : 30.5, sure = near.filter((e, i) => i < 10 && e[0] < cut && e[1].rig.pl && R.PEOPLE.bodies[e[1].rig.pl.key]);
      let out_ = 0, lacking = 0; for (const [d, m] of sure) { S.center.set(m.x, m.y + 1, m.z); const seen = F.intersectsSphere(S); if (!seen) out_++; if (!m.ppl) lacking++; }
      out.models.push({ yaw, near: near.length, sure: sure.length, outOfView: out_, lacking });
    }
    window.__noDraw = false; return out; }, [SET]);
  console.log(JSON.stringify(r));
  assert.ok(r.first, 'a hidden person walking to bring into view: ' + JSON.stringify(r));
  assert.ok(!r.first.lent && r.first.visible, 'the person brought into view is drawn: ' + JSON.stringify(r));
  assert.ok(r.first.posed, 'the person brought into view is posed in its first frame there: ' + JSON.stringify(r));
  for (const e of r.models) assert.equal(e.lacking, 0, 'each of the nearest wears a model: ' + JSON.stringify(e));
  assert.ok(r.models.reduce((a, e) => a + e.outOfView, 0) >= 3, 'some of the nearest out of view, to tell: ' + JSON.stringify(r.models));
  assert.deepEqual(errors, []);
});
