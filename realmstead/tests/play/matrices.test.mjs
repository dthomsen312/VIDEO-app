// The scene's matrices worked out only for what can be drawn (the owner, 20 December: "It's literally unplayable because it's
// so choppy and so laggy"). Before each picture three.js works out every object's matrix and its place in the world, from the
// scene down: some 6,100 objects in a town on seed 4242, three quarters of them hidden, 1.9 to 2.8 ms of every frame, work a
// smaller drawing size cannot take off. three.js draws nothing under a hidden object, so for a picture only what is not under
// a hidden one is worked out; whatever is shown again is worked out in the frame it shows.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/matrices.test.mjs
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
  // in play behind the player, then in the middle of the nearest town, among its people
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; Object.assign(realmstead.cam, { dist: 8, pitch: 0.32 }); __pump(300, 33);
    const P = realmstead.player; let best = null, bd = 1e9;
    for (const c of realmstead.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 8; P.z = best.z + 8; P.y = realmstead.groundAt(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; __pump(300, 16); });
});
after(async () => { if (browser) await browser.close(); });

// each object that can be drawn (no hidden object over it) against three.js's own rule, worked out afresh from the scene as it
// stands: its matrix from its place, turn and size (a frozen one's as set), times the place in the world of what it hangs from
const CHECK = `(()=>{ let worst=0, bad=0, n=0, auto=0, all=0, at='';
  const visit=(o,pw,vis)=>{ all++; const lm=o.matrixAutoUpdate?new THREE.Matrix4().compose(o.position,o.quaternion,o.scale):o.matrix.clone();
    const w=pw?new THREE.Matrix4().multiplyMatrices(pw,lm):lm, v=vis&&o.visible!==false;
    if(v){ n++; if(o.matrixAutoUpdate) auto++; const a=w.elements, b=o.matrixWorld.elements; let d=0;
      for(let i=0;i<16;i++) d=Math.max(d,Math.abs(a[i]-b[i])/(1+Math.abs(a[i])));
      if(d>1e-6){ bad++; if(d>worst){ worst=d; at=(o.name||o.type)+' under '+((o.parent&&(o.parent.name||o.parent.type))||'-'); } } }
    for(const c of o.children) visit(c,w,v); };
  visit(realmstead.scene,null,true); return {n,auto,all,bad,worst,at}; })()`;

test('for a picture only what can be drawn has its matrices worked out, each exactly as three.js works it out', async () => {
  const r = await page.evaluate(CHECK_SRC => {
    const S = realmstead.scene, O3 = THREE.Object3D.prototype, um = O3.updateMatrix; let nU = 0;
    O3.updateMatrix = function () { nU++; return um.call(this); };
    const rows = [], times = [];
    realmstead.keys.KeyW = true;
    for (let f = 0; f < 25; f++) {
      __pump(2, 16); realmstead.cam.yaw += 0.25;
      nU = 0; const t0 = performance.now(); S.updateMatrixWorld(); times.push(performance.now() - t0);
      const c = (0, eval)(CHECK_SRC); rows.push({ worked: nU, ...c });
    }
    realmstead.keys.KeyW = false; O3.updateMatrix = um;
    times.sort((a, b) => a - b);
    return { rows, ms: +times[12].toFixed(2) };
  }, CHECK);
  console.log('matrices worked out / objects that can be drawn / all objects:', r.rows.map(x => `${x.worked}/${x.auto}/${x.all}`).join('  '), '; median', r.ms, 'ms');
  const fr = r.rows.find(c => c.bad);
  assert.equal(fr, undefined, fr && `${fr.bad} of ${fr.n} objects that can be drawn are not where three.js puts them (worst ${fr.worst} at ${fr.at})`);
  for (const x of r.rows) {
    assert.ok(x.all > 3000 && x.auto < 0.6 * x.all, `a town full of objects, many hidden: ${x.auto} of ${x.all} can be drawn`);
    assert.ok(x.worked <= x.auto + 2, `${x.worked} matrices worked out for a picture with ${x.auto} objects that can be drawn (of ${x.all})`);
  }
  assert.deepEqual(errors, []);
});

test('shown again after moving, set by matrix while hidden, worked out on its own or asked where it is: each where it is', async () => {
  const r = await page.evaluate(CHECK_SRC => {
    const S = realmstead.scene, out = {};
    const off = o => { let w = o.matrixAutoUpdate ? new THREE.Matrix4().compose(o.position, o.quaternion, o.scale) : o.matrix.clone();
      for (let p = o.parent; p; p = p.parent) w = new THREE.Matrix4().multiplyMatrices(p.matrixAutoUpdate ? new THREE.Matrix4().compose(p.position, p.quaternion, p.scale) : p.matrix, w);
      const a = w.elements, b = o.matrixWorld.elements; let d = 0; for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return +d.toFixed(6); };
    const A = new THREE.Group(), B = new THREE.Group(); A.position.set(10, 0, 0); B.position.set(0, 3, 50); B.rotation.y = 1.1; S.add(A, B);
    // a hidden group whose parent moves, shown again
    const H = new THREE.Group(), h = new THREE.Object3D(); H.position.set(0, 2, 0); h.position.set(1, 0, 0); H.add(h); A.add(H); S.updateMatrixWorld();
    H.visible = false; A.position.set(-30, 5, 7); A.rotation.y = 0.6; S.updateMatrixWorld(); H.visible = true; S.updateMatrixWorld(); out.shownGroup = off(H); out.shownChild = off(h);
    // a frozen part (as the build preview's ghost parts are) set by matrix while hidden, shown again
    const n = new THREE.Object3D(); n.matrixAutoUpdate = false; S.add(n); n.matrix.makeTranslation(1, 2, 3); S.updateMatrixWorld(); out.frozen = off(n);
    n.visible = false; S.updateMatrixWorld(); n.matrix.makeTranslation(4, 5, 6); S.updateMatrixWorld(); n.visible = true; S.updateMatrixWorld(); out.frozenShown = off(n);
    // moved to another group while hidden, shown again
    const m = new THREE.Object3D(); m.position.set(1, 2, 3); A.add(m); S.updateMatrixWorld(); m.visible = false; B.add(m); S.updateMatrixWorld(); m.visible = true; S.updateMatrixWorld(); out.movedShown = off(m);
    // an object's own working out reaches what is hidden under it (the game does so before binding a model's skeleton)
    const k = new THREE.Object3D(); k.visible = false; k.position.set(0, 0, 4); A.add(k); A.position.y = 9; A.updateMatrixWorld(true); out.ownUpdate = off(k);
    // asked where it is, a hidden object answers from its whole chain
    A.position.x = 77; const wp = new THREE.Vector3(); k.getWorldPosition(wp); const e = new THREE.Vector3(); A.updateWorldMatrix(true, true); k.getWorldPosition(e); out.worldPosition = +wp.distanceTo(e).toFixed(6);
    S.remove(A, B, n); S.updateMatrixWorld();
    out.check = (0, eval)(CHECK_SRC).bad;
    return out;
  }, CHECK);
  for (const [k, v] of Object.entries(r)) assert.equal(v, 0, `${k}: ${v} off where it should be`);
  assert.deepEqual(errors, []);
});
