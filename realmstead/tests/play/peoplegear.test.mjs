// The people's gear drawn in a draw for each kind of piece (the owner, 20 December: "It's literally unplayable because it's
// so choppy and so laggy ... It needs to play smooth as possible"). What the artist's people carry (a soldier's spear,
// shield and helm, a worker's tool, the ruler's crown) was a draw for each piece in the picture and again in the shadow
// picture: in the nearest town of seed 4242, 18 draws in the picture and 19 in the shadow picture. Now every piece of one
// shape is one instance of one drawing (the plain-coloured ones each with its colour), so the gear is a draw for each
// shape, the same picture.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/peoplegear.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript({ path: INIT });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  // (in the nearest town, among its people)
  await page.evaluate(() => { const R = realmstead, P = R.player; if (R.CROWD) R.CROWD.on = false;   // (the gear of the figures lent; the crowd's is checked in figures.test.mjs)
    window.__noDraw = true; __pump(5); R.INTRO.on = false;
    let best = null, bd = 1e9; for (const c of R.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 6; P.z = best.z + 6; Object.assign(R.cam, { dist: 8, pitch: 0.32 }); __pump(240, 16.7);
    // (and ten soldiers of one realm about you, armed alike: only the twelve nearest carry their things in their own hands, and of
    // those only who is seen or throws a shadow into the picture)
    const f = R.factions.find(f => f.id !== 'outlaws' && f.id !== P.fac); for (let i = 0; i < 10; i++) { const a = i * 0.628, r = 2.6 + (i % 2) * 1.6; R.spawnUnit('soldier', f.id, P.x + Math.cos(a) * r, P.z + Math.sin(a) * r, 'patrol', {}); } __pump(30, 16.7); });
});
after(async () => { if (browser) await browser.close(); });

// the gear shown on the artist's people now: what hangs from their hands, spine and head, under a model that is shown; each
// piece of one shape drawn plain (the game's vcMat) or in one colour (the clay look's plain colour), keyed as a drawing of
// them would be (shape, kind, casting and taking shadows). (edits142) What moves by itself is drawn in the clay's moving copy (vcMov)
const GEAR_JS = `
  const R = realmstead, vc = m => m === R.vcMat || (!!m && m === R.vcMov); R.scene.updateMatrixWorld(); R.camera.updateMatrixWorld();
  const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(R.camera.projectionMatrix, R.camera.matrixWorldInverse));
  const seen = o => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return fr.intersectsSphere(g.boundingSphere.clone().applyMatrix4(o.matrixWorld)); };
  const keyOf = (geo, kind, o) => geo.id + kind + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0);
  const plain = m => m && m.isMeshPhongMaterial && !m.map && !m.vertexColors && !m.transparent && m.opacity === 1 && m.side === 0 && m.visible && m.shininess === 5;
  const rigs = [...R.SHP.rigs].filter(F => F.g.parent && F.g.visible && F.mesh.visible && F.model);
  const pieces = [];
  for (const F of rigs) for (const a of [F.handR, F.handL, F.spineA, F.headA]) if (a) a.traverse(o => {
    if (o === a || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh) return;
    for (let p = o; p && p !== F.g; p = p.parent) if (!p.visible) return;
    // (a piece with things hung from it, drawn in front of others, or mirrored keeps a draw of its own)
    const own = o.children.length || o.renderOrder || o.matrixWorld.determinant() < 0;
    const kind = own ? 'other' : vc(o.material) ? 'vc' : plain(o.material) ? 'col' : 'other';
    pieces.push({ o, kind, key: keyOf(o.geometry, kind, o), seen: seen(o) });
  });
`;

// looking one way at noon in clear air: each gear piece's draws in the picture and the shadow picture, and the instanced
// drawings of gear (userData.gear) with their instances
const LOOK = yaw => `(() => {
  const rd = realmstead.renderer, SM = rd.shadowMap;
  realmstead.setTime(Math.floor(realmstead.time) + 0.25); const wt = realmstead.weather; wt.kind = 'clear'; wt.until = realmstead.time + 1; wt.amt = 0; realmstead.cam.yaw = ${yaw};
  window.__noDraw = true; __pump(3, 16.7); window.__noDraw = false; realmstead.pplLodTick();
  ${GEAR_JS}
  const one = pieces.filter(p => p.kind !== 'other'), set = new Set(one.map(p => p.o));
  const c = { pic: { piece: 0, inst: 0, n: 0, keys: [] }, sh: { piece: 0, inst: 0, n: 0, keys: [] } }, ob = rd.renderBufferDirect, so = SM.render; let inSh = false;
  SM.render = function (...a) { inSh = true; try { return so.apply(this, a); } finally { inSh = false; } };
  rd.renderBufferDirect = function (cam, s, geo, mat, obj) { const e = inSh ? c.sh : c.pic;
    if (set.has(obj)) e.piece++; else if (obj.isInstancedMesh && obj.userData.gear) { e.inst++; e.n += obj.count; e.keys.push(keyOf(obj.geometry, vc(obj.material) ? 'vc' : 'col', obj)); }
    return ob.apply(this, arguments); };
  try { SM.needsUpdate = true; rd.setRenderTarget(null); rd.render(realmstead.scene, realmstead.camera); } finally { rd.renderBufferDirect = ob; SM.render = so; }
  const inView = one.filter(p => p.seen), cast = one.filter(p => p.o.castShadow);
  const picMiss = inView.filter(p => !c.pic.keys.includes(p.key)).length, shMiss = cast.filter(p => !c.sh.keys.includes(p.key)).length;
  const viewKeys = new Set(inView.map(p => p.key)), castKeys = new Set(cast.map(p => p.key));
  return { pieces: one.length, other: pieces.length - one.length, inView: inView.length, cast: cast.length, viewKeys: viewKeys.size, castKeys: castKeys.size, picMiss, shMiss,
    pic: { piece: c.pic.piece, inst: c.pic.inst, n: c.pic.n }, sh: { piece: c.sh.piece, inst: c.sh.inst, n: c.sh.n } };
})()`;

test('the people\'s gear is drawn in a draw for each shape, in the picture and the shadow picture', { timeout: 900000 }, async () => {
  let pieces = 0, inView = 0, draws = 0, shDraws = 0;
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(LOOK(yaw));
    console.log(JSON.stringify({ yaw, ...r }));
    pieces += r.pieces; inView += r.inView; draws += r.pic.piece + r.pic.inst; shDraws += r.sh.piece + r.sh.inst;
    assert.equal(r.pic.piece, 0, 'no piece drawn on its own in the picture: ' + JSON.stringify(r));
    assert.equal(r.sh.piece, 0, 'no piece drawn on its own in the shadow picture: ' + JSON.stringify(r));
    assert.equal(r.picMiss, 0, 'every piece in view drawn in the picture: ' + JSON.stringify(r));
    assert.ok(r.pic.inst <= r.viewKeys, 'a draw in the picture for each shape in view, none for a shape out of it: ' + JSON.stringify(r));
    assert.equal(r.shMiss, 0, 'every piece that casts a shadow drawn in the shadow picture: ' + JSON.stringify(r));
    assert.equal(r.sh.n, r.cast, '... once: ' + JSON.stringify(r));
    assert.ok(r.sh.inst <= r.castKeys, 'a draw in the shadow picture for each shape: ' + JSON.stringify(r));
  }
  console.log(JSON.stringify({ pieces, inView, draws, shDraws }));
  assert.ok(pieces >= 30 && inView >= 12, `gear round the town: ${pieces} pieces shown, ${inView} in view`);
  // (in place of a draw for each piece in view, and for each piece in the shadow picture)
  assert.ok(draws < inView * 0.6 && shDraws < pieces / 2, `the gear in ${draws} draws for ${inView} pieces in view, ${shDraws} in the shadow picture for ${pieces}`);
  assert.deepEqual(errors, []);
});

// three.js r128 changes a material's shader when an instanced drawing follows a plain one, but not when one without colours
// for its instances follows one with them: the far glimpses (the game's vcMat, instanced, coloured) drawn before a shape of
// gear left it with a shader reading colours the gear's drawing had not got, and the frame failed (drawn black)
test('the gear is drawn with the far glimpses in the same picture, every instanced drawing of the game\'s clay with its colours', { timeout: 900000 }, async () => {
  const r = await page.evaluate(`(() => {
    realmstead.cam.yaw = 0; realmstead.setFolkFar(9);
    window.__noDraw = true; __pump(20, 16.7); window.__noDraw = false;
    ${GEAR_JS}
    const rd = R.renderer, gl = rd.getContext();
    const glimpses = []; R.scene.traverse(o => { if (o.isInstancedMesh && vc(o.material) && o.count > 0 && o.visible && !o.userData.gear) glimpses.push(o.count); });
    let black = 0, drawnGear = 0; const ob = rd.renderBufferDirect;
    rd.renderBufferDirect = function (c, s, geo, mat, obj) { if (obj.userData.gear) drawnGear++; return ob.apply(this, arguments); };
    try { rd.shadowMap.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); } finally { rd.renderBufferDirect = ob; }
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] < 6) black++;
    const bare = []; R.scene.traverse(o => { if (o.isInstancedMesh && vc(o.material) && !o.instanceColor) bare.push(o.userData.gear ? 'gear' : o.name || 'other'); });
    R.setFolkFar(34); window.__noDraw = true; __pump(5, 16.7);
    return { pieces: pieces.length, glimpses, drawnGear, black, share: +(black / (W * H)).toFixed(3), bare };
  })()`).catch(e => ({ thrown: String(e).slice(0, 400) }));
  console.log(JSON.stringify(r));
  assert.ok(!r.thrown, 'drawn: ' + r.thrown);
  assert.ok(r.glimpses.length > 0 && r.pieces > 0 && r.drawnGear > 0, 'far glimpses and gear in the same picture: ' + JSON.stringify(r));
  assert.deepEqual(r.bare, [], 'every instanced drawing of the game\'s clay has colours for its instances: ' + JSON.stringify(r));
  assert.ok(r.share < 0.2, 'the picture drawn, not black: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('the picture is the same as each piece drawn on its own', { timeout: 900000 }, async () => {
  let gearPx = 0;
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(`(() => {
      const rd = realmstead.renderer, gl = rd.getContext();
      realmstead.setTime(Math.floor(realmstead.time) + 0.25); const wt = realmstead.weather; wt.kind = 'clear'; wt.until = realmstead.time + 1; wt.amt = 0; realmstead.cam.yaw = ${yaw};
      window.__noDraw = true; __pump(3, 16.7); window.__noDraw = false; realmstead.pplLodTick();
      ${GEAR_JS}
      const shot = () => { rd.shadowMap.needsUpdate = true; rd.setRenderTarget(null); rd.render(realmstead.scene, realmstead.camera); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
      const G = realmstead.GEAR, was = G ? G.on : null;
      const A = shot(); if (G) G.on = false; const B = shot(); if (G) G.on = was;
      // (where the gear and its shadows are: what changes with it hidden)
      for (const p of pieces) p.o.visible = false; const E = shot(); for (const p of pieces) p.o.visible = true;
      let diff = 0, gear = 0; for (let i = 0; i < A.length; i += 4) {
        if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) diff++;
        if (Math.abs(B[i] - E[i]) + Math.abs(B[i + 1] - E[i + 1]) + Math.abs(B[i + 2] - E[i + 2]) > 24) gear++; }
      return { batched: !!G, diff, gear, pieces: pieces.length };
    })()`);
    console.log(JSON.stringify({ yaw, ...r }));
    gearPx += r.gear;
    assert.ok(r.batched, 'the gear drawn by shape (realmstead.GEAR)');
    assert.ok(r.diff <= Math.max(8, r.gear * 0.01), 'the picture the same but for a few pixels: ' + JSON.stringify(r));
  }
  assert.ok(gearPx >= 500, 'gear and its shadows in the pictures: ' + gearPx + ' pixels');
  assert.deepEqual(errors, []);
});
