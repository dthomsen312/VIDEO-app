// Each of the artist's people drawn in one draw (the owner, 20 December: "It's literally unplayable because it's so choppy
// and so laggy ... It needs to play smooth as possible"). A body is four to six parts (coat, skin, eyes, face, hair, a
// soldier's tabard), each with its own picture and colour, and each part was a draw of its own: in the nearest town of seed
// 4242 the twelve nearest people were 48 of the picture's 263 draws. Now each person is drawn in one draw a run of their
// shown parts (two for a soldier whose hair is hidden under the helm), every part with its own picture and colour as before.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/peopledraws.test.mjs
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
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  // (in the nearest town, among its people)
  await page.evaluate(() => { const R = realmstead, P = R.player; window.__noDraw = true; __pump(5); R.INTRO.on = false;
    let best = null, bd = 1e9; for (const c of R.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 6; P.z = best.z + 6; Object.assign(R.cam, { dist: 8, pitch: 0.32 }); __pump(240, 16.7); });
});
after(async () => { if (browser) await browser.close(); });

// looking one way at noon in clear air: each model's draws and triangles in the picture (not the shadow picture), and the
// runs of its shown parts at the level it is drawn at
const LOOK = yaw => `(() => {
  const R = realmstead, rd = R.renderer, SM = rd.shadowMap;
  R.setTime(Math.floor(R.time) + 0.25); const wt = R.weather; wt.kind = 'clear'; wt.until = R.time + 1; wt.amt = 0; R.cam.yaw = ${yaw};
  window.__noDraw = true; __pump(3, 16.7); window.__noDraw = false; R.pplLodTick();
  const rigs = [...R.SHP.rigs].filter(F => F.g.parent && F.g.visible && F.mesh.visible && F.model), byMesh = new Map(rigs.map(F => [F.mesh, F]));
  const seen = new Map(), ob = rd.renderBufferDirect, so = SM.render; let inSh = false;
  SM.render = function (...a) { inSh = true; try { return so.apply(this, a); } finally { inSh = false; } };
  rd.renderBufferDirect = function (c, s, geo, mat, obj, grp) { const F = !inSh && byMesh.get(obj);
    if (F) { const e = seen.get(F) || seen.set(F, { draws: 0, tris: 0, mats: [] }).get(F); e.draws++; e.tris += Math.round((grp ? grp.count : geo.index.count) / 3); e.mats.push(mat); }
    return ob.apply(this, arguments); };
  try { SM.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); } finally { rd.renderBufferDirect = ob; SM.render = so; }
  const out = [];
  for (const F of rigs) { const e = seen.get(F); if (!e) continue;   // (out of the view)
    const mats = F.mat, G = F.mesh.geometry; let runs = 0, tris = 0, on = false;
    G.groups.forEach((g, i) => { const v = mats[g.materialIndex] && mats[g.materialIndex].visible; if (v) { tris += g.count / 3; if (!on) runs++; } on = v; });
    out.push({ key: F.key || 'player', parts: G.groups.length, shown: F.show === undefined ? G.groups.filter(g => mats[g.materialIndex] && mats[g.materialIndex].visible).length : F.show.toString(2).replace(/0/g, '').length,   // (edits204: dressed, the parts they show are a mark each)
      runs, tris, draws: e.draws, drawnTris: e.tris });
  }
  return out;
})()`;

test('in a town each person is drawn in one draw a run of their shown parts, with exactly those parts\' triangles', { timeout: 900000 }, async () => {
  let people = 0, draws = 0, parts = 0;
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(LOOK(yaw));
    console.log(JSON.stringify({ yaw, r }));
    for (const m of r) {
      people++; draws += m.draws; parts += m.shown;
      assert.equal(m.drawnTris, m.tris, 'exactly the shown parts\' triangles: ' + JSON.stringify(m));
      assert.equal(m.draws, m.runs, 'one draw a run of shown parts: ' + JSON.stringify(m));
    }
  }
  console.log(JSON.stringify({ people, draws, parts }));
  assert.ok(people >= 12, 'people seen round the town: ' + people);
  // (one draw a person, two for a soldier whose hair is hidden under the helm: in place of a draw for each shown part)
  assert.ok(draws <= people * 2 && draws < parts / 2, `the people in ${draws} draws, ${people} of them with ${parts} shown parts`);
  assert.deepEqual(errors, []);
});

test('a person faded before the lens is drawn see-through as before', { timeout: 300000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, rd = R.renderer, SM = rd.shadowMap; R.cam.yaw = 0; window.__noDraw = true; __pump(2, 16.7); window.__noDraw = false;
    const F = [...R.SHP.rigs].find(F => F.g.parent && F.g.visible && F.mesh.visible && F.model && F.m); if (!F) return { none: true };
    // (as pplNear fades one within two metres of the lens: every part see-through, at half)
    for (const x of F.mat) { x.transparent = true; x.opacity = 0.5; x.depthWrite = false; }
    const got = [], ob = rd.renderBufferDirect, so = SM.render; let inSh = false;
    SM.render = function (...a) { inSh = true; try { return so.apply(this, a); } finally { inSh = false; } };
    rd.renderBufferDirect = function (c, s, geo, mat, obj) { if (!inSh && obj === F.mesh) got.push({ t: mat.transparent, o: mat.opacity, dw: mat.depthWrite }); return ob.apply(this, arguments); };
    F.g.position.copy(R.camera.position).add(new THREE.Vector3(0, -0.9, 0).addScaledVector(R.camera.getWorldDirection(new THREE.Vector3()), 3));
    try { rd.setRenderTarget(null); rd.render(R.scene, R.camera); } finally { rd.renderBufferDirect = ob; SM.render = so; for (const x of F.mat) { x.transparent = false; x.opacity = 1; x.depthWrite = true; } }
    return { got };
  })()`);
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'a person to fade');
  assert.ok(r.got.length > 0, 'drawn');
  for (const g of r.got) assert.ok(g.t && Math.abs(g.o - 0.5) < 1e-6 && !g.dw, 'see-through at half, not written to depth: ' + JSON.stringify(r.got));
  assert.deepEqual(errors, []);
});

test('the picture is the same as each part drawn on its own', { timeout: 900000 }, async () => {
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    const r = await page.evaluate(`(() => {
      const R = realmstead, rd = R.renderer, gl = rd.getContext();
      R.setTime(Math.floor(R.time) + 0.25); const wt = R.weather; wt.kind = 'clear'; wt.until = R.time + 1; wt.amt = 0; R.cam.yaw = ${yaw};
      window.__noDraw = true; __pump(3, 16.7); window.__noDraw = false; R.pplLodTick();
      const shot = () => { R.renderer.shadowMap.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
      const P = R.PPLA, was = P ? P.on : null;
      // (one who fades before the lens is left out: drawn part by part, their parts show through each other)
      for (const F of R.SHP.rigs) if (F.mat && F.mat.some(m => m.transparent)) F.g.visible = false;
      const A = shot(); if (P) P.on = false; const B = shot(); if (P) P.on = was;
      // (where the people are: what changes with them hidden)
      const rigs = [...R.SHP.rigs].filter(F => F.g.parent && F.g.visible); for (const F of rigs) F.g.visible = false; const E = shot(); for (const F of rigs) F.g.visible = true;
      let diff = 0, ppl = 0; for (let i = 0; i < A.length; i += 4) {
        if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) diff++;
        if (Math.abs(B[i] - E[i]) + Math.abs(B[i + 1] - E[i + 1]) + Math.abs(B[i + 2] - E[i + 2]) > 24) ppl++; }
      return { merged: !!P, diff, ppl };
    })()`);
    console.log(JSON.stringify({ yaw, ...r }));
    assert.ok(r.merged, 'the people drawn a run at a time (realmstead.PPLA)');
    assert.ok(r.diff <= Math.max(8, r.ppl * 0.01), 'the picture the same but for a few pixels: ' + JSON.stringify(r));
  }
  assert.deepEqual(errors, []);
});
