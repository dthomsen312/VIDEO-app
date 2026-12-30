// Everyone a real figure, near and far (the owner, 27 December: "I need you to ... work together on developing this idea into a
// much better game with Beautiful assets ... A vibrant and almost real sense of community", and of the assets "a lot of these
// things look very fake and plastic"). Only the twelve people nearest you were drawn as the artist's figures; everyone else in
// a town or an army was a jointed mannequin, and past 34 m a doll of five lumps. Now all of them are the artist's people, in
// the same clothes, moving by the same motions, drawn a body at a time however many there are.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/figures.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(500); }
  // in the biggest town, at noon, among its people; and helpers for the checks
  await page.evaluate(async () => { const R = realmstead, E = __E; window.__noDraw = true; __pump(5); R.INTRO.on = false;
    const wait = ms => new Promise(ok => setTimeout(ok, ms)), fine = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 5; w.amt = 0; };
    const F = window.__F = { fine, wait,
      go: (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vy = 0; P.peakY = P.y; P.lpx = undefined; },
      inView: (x, y, z, r) => { const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(R.camera.projectionMatrix, R.camera.matrixWorldInverse)); return f.intersectsSphere(new THREE.Sphere(new THREE.Vector3(x, y, z), r)); },
      // someone of a kind, standing at a place, looking a way, nobody else but them asked to do anything
      make: (kind, x, z, face, o) => { const fid = R.factions.find(q => q.id !== R.player.fac && q.id !== 'outlaws' && (!o || !o.style || R.styleOf(q.id).helm === o.style)).id, m = R.spawnUnit(kind, fid, x, z, 'idle', {}); m.x = x; m.z = z; m.y = R.groundAt(x, z); m.face = m.faceS = face; return m; },
      // where most people are at the moment, within 14 m of someone
      busy: () => { const L = R.mobs.filter(m => !m.dead && !m.hidden && m.rig && m.rig.legL && (m.kind === 'citizen' || m.kind === 'villager')); let best = null, n = -1;
        for (const m of L) { let k = 0; for (const q of L) if (Math.hypot(q.x - m.x, q.z - m.z) < 14) k++; if (k > n) { n = k; best = m; } } return best && { x: best.x, z: best.z, n }; },
      // the crowd as it stands at this moment, no time passing
      now: () => E(`(()=>{ if(!crowdBegin()) return; for(const m of mobs) if(!m.dead&&m.rig&&m.rig.vc===3){ m.rig.g.position.set(m.x,m.y,m.z); m.rig.g.rotation.y=m.faceS; crowdAdd(m,0); } crowdSend(); })()`),
      // what the graphics card is told of someone in the crowd: a run of numbers (parts/crowd.js, crowdPut)
      told: m => { const e = m.cw.e, i = m.cw.i * 24; return Array.from(e.a.slice(i, i + 24)); },
      // nobody lent one of the twelve figures of their own, for as long as something is looked at
      noLend: () => { window.__pick = E('pplPick'); for (const f of E('PPL_POOL')) if (f.m) E('pplTake')(f); E('pplPick=()=>{}'); }, lend: () => { if (window.__pick) E('pplPick=window.__pick'); window.__pick = null; },
      drop: m => { m.dead = true; m.hidden = true; R.scene.remove(m.rig.g); if (m.ppl) E('pplTake')(m.ppl); const i = R.mobs.indexOf(m); if (i >= 0) R.mobs.splice(i, 1); } };
    fine(); const big = R.cities.slice().sort((a, b) => (b.houses.length - a.houses.length))[0]; window.__big = big;
    F.go(big.x + 8, big.z + 8); Object.assign(R.cam, { dist: 8, pitch: 0.32 }); for (let i = 0; i < 8; i++) { __pump(30, 16.7); await wait(20); }
    if (window.__townsAll) __townsAll(); fine(); for (let i = 0; i < 8; i++) { __pump(30, 16.7); await wait(20); }
    for (let k = 0; k < 2; k++) { const b = F.busy(); if (b) F.go(b.x + 1, b.z + 1); fine(); for (let i = 0; i < 4; i++) { __pump(20, 16.7); await wait(20); } } });
});
after(async () => { if (browser) await browser.close(); });

// everyone within reach of the eye and in the camera's view, awake and out: how each is drawn
const CENSUS = `(()=>{ const R=realmstead, E=__E, P=R.player, o={shown:0,lent:0,crowd:0,mannequin:0,none:0}; let C=null; try{ C=E('CROWD'); }catch(e){}
  for(const m of R.mobs){ const r=m.rig; if(m.dead||!r||!r.legL||r.model||m.hidden&&!m.pose||m.pose==='sleep') continue;
    const d=Math.abs(m.x-P.x)+Math.abs(m.z-P.z); if(d>=(m.kind==='citizen'||m.kind==='villager'?80:130)||Math.hypot(m.x-R.camera.position.x,m.z-R.camera.position.z)<3||!__F.inView(m.x,m.y+1,m.z,0.5)) continue; o.shown++;
    if(m.ppl&&m.ppl.g.visible) o.lent++; else if(r.g.visible&&r.mesh.visible) o.mannequin++; else if(C&&m.cw&&m.cw.f===C.f) o.crowd++; else o.none++; }
  o.dolls=0; for(const im of E('folkIM')) o.dolls=Math.max(o.dolls,im.count); return o; })()`;

test('everyone in a town, near and far, is drawn as a real figure: no mannequins, no dolls', { timeout: 300000 }, async () => {
  const sum = { shown: 0, crowd: 0 };
  for (const yaw of [0, 1.571, 3.142, 4.712]) {
    // (with those behind a house drawn too: who stands hidden is left out since edits206, and hidden.test.mjs looks to it that nobody else is)
    const r = await page.evaluate(async ([CENSUS, yaw]) => { const X = __E('typeof HID') === 'undefined' ? {} : __E('HID'); realmstead.cam.yaw = yaw; __F.fine(); X.on = false; __pump(40, 16.7); const o = (0, eval)(CENSUS); X.on = true; return o; }, [CENSUS, yaw]);
    console.log(J({ yaw, ...r })); for (const k in sum) sum[k] += r[k] || 0;
    assert.equal(r.mannequin, 0, 'nobody a mannequin: ' + J(r)); assert.equal(r.dolls, 0, 'nor a doll: ' + J(r)); assert.equal(r.none, 0, 'and nobody left out: ' + J(r));
  }
  assert.ok(sum.shown >= 16 && sum.crowd >= 8, 'people in view round the town, to tell: ' + J(sum));
});

// the twelve nearest are moved by three.js's own mixer, bone by bone; everyone else by the motions worked out once, a row a
// frame. The same motion, at any moment of any clip
test('their motions are the artist\'s: every clip, at any moment, puts each joint where the figure close by has it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, P = E('PEOPLE'), o = { clips: 0, worst: 0, mid: 0, at: '', turn: 0 }, a = new THREE.Vector3(), b = new THREE.Vector3(), M = new THREE.Matrix4(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), s = new THREE.Vector3();
    for (const key of ['peasant_m', 'peasant_f']) { const F = E('makeModelRig')(key, { own: true, scale: 1 }), mx = F.model.mixer, names = ['pelvis', 'Head', 'hand_r', 'hand_l', 'foot_l', 'foot_r', 'lowerarm_l'].filter(n => F.model.B.idx[n] !== undefined);
      F.g.position.set(0, 0, 0); for (const c in P.clips) { if (key === 'peasant_f' && c.includes('~') || /^Ride_/.test(c)) continue; o.clips++; const clip = P.clips[c],   // (arms are borne by men: parts/arms.js; who rides is you or a friend, always the figure close by: parts/rider.js)
         mine = !/^(Sword_Attack|Jump_|Death|Swim)/.test(c); mx.stopAllAction(); const A = mx.clipAction(clip); A.reset(); A.setEffectiveWeight(1); A.play();
        const C = E('CROWD').sk[key].clip[c]; for (const u of [0.13, 0.5, 0.87]) { const mid = u === 0.5, t = (Math.floor(u * (C.n - 2)) + (mid ? 0.5 : 0)) / C.r; mx.setTime(t); F.g.updateMatrixWorld(true);
          for (const n of names) { const i = F.model.B.idx[n], B = F.bones ? F.bones[i] : F.model.bones[i]; B.matrixWorld.decompose(a, qa, s); E('crowdJoint')(key, c, t, i, M); M.decompose(b, qb, s); const d = a.distanceTo(b); if (mid) { if (mine && d > o.mid) { o.mid = d; o.at = key + ' ' + c + ' ' + n; } } else { o.worst = Math.max(o.worst, d); o.turn = Math.max(o.turn, qa.angleTo(qb)); } } } }
      realmstead.scene.remove(F.g); E('SHP').rigs.delete(F); }
    o.worst = +o.worst.toFixed(4); o.mid = +o.mid.toFixed(4); o.turn = +o.turn.toFixed(4); return o; });
  console.log(J(r)); assert.ok(r.clips >= 50, 'every clip, on both skeletons: ' + J(r)); assert.ok(r.worst < 0.002, 'within 2 mm on a frame: ' + J(r)); assert.ok(r.turn < 0.02, 'and turned alike: ' + J(r)); assert.ok(r.mid < 0.02, 'and within 2 cm between two frames (those of the crowd\'s own motions): ' + J(r));
});

test('walking on past the nearest twelve, or in among them, nobody misses a step', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, o = { n: 0, clip: 0, dt: 0, back: 0 }; R.cam.yaw = 0; __F.fine(); __pump(40, 16.7);
    for (const F of E('PPL_POOL').filter(f => f.m).slice(0, 6)) { const m = F.m, M = F.model, clip = M.base, t = M.baseA.time; o.n++;
      E('pplTake')(F); if (m.cw && m.cw.clip === clip) o.clip++; o.dt = Math.max(o.dt, m.cw ? Math.abs(m.cw.t - t) : 9);
      E('CROWD.f++'); m.cw.sf = E('CROWD.f'); m.cw.t += 0.2; const t2 = m.cw.t; E('pplLend')(F, m); if (M.base === clip && Math.abs(M.baseA.time - t2) < 1e-3) o.back++; }
    return o; });
  console.log(J(r)); assert.ok(r.n >= 3, 'people to tell by: ' + J(r)); assert.equal(r.clip, r.n, 'the same motion: ' + J(r)); assert.ok(r.dt < 1e-3, 'at the same moment: ' + J(r)); assert.equal(r.back, r.n, 'and back again: ' + J(r));
});

test('what they carry stays in their hands and on their heads', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, rd = R.renderer, o = { pieces: 0, off: 0, turned: 0, missing: 0, at: [] }, yaw = 0; R.cam.yaw = yaw; __F.fine(); __pump(2, 16.7);
    // (over six metres from you: nearer, the head of a figure of their own turns after you)
    const C = R.camera.position.clone(), x = C.x + Math.sin(yaw) * 15.5, z = C.z + Math.cos(yaw) * 15.5, V = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
    for (const kind of ['soldier', 'king']) { const m = __F.make(kind, x, z, 2.2), was = [], seen = [];
      const pin = () => { m.x = x; m.z = z; m.y = C.y - 1.5; m.face = m.faceS = 2.2; m.moving = false; m.goal = null; m.atk = 0; m.swing = 0; m.greet = null; m.rig.g.position.set(m.x, m.y, m.z); m.rig.g.rotation.y = m.faceS; };
      __F.noLend(); const key = (m.rig.pl || E('pplAdopt')(m)).key, own = E('makeModelRig')(key, { own: true }); own.key = key; own.calm = true; pin(); __pump(3, 16.7); E('pplLend')(own, m); __pump(1, 16.7); for (let i = 0; i < 40; i++) { pin(); E('pplFollow')(m, 1 / 60); }   // (standing still, any change of motion over)
      // up close, in a figure of their own: where each piece is
      m.ppl.g.updateMatrixWorld(true);
      for (const q of E('pplGear')(m)) q.mesh.traverse(p => { if (p.isMesh) was.push({ g: p.geometry, m: p.matrixWorld.clone(), b: q.bone }); });
      // then as one of the crowd, at the same moment of the same motion
      E('pplTake')(own); const RB = rd.renderBufferDirect;
      try { pin(); m.rig.vc = 3; __F.now(); m.cw.L = 0; __F.now(); window.__noDraw = false; rd.setRenderTarget(null);
        rd.renderBufferDirect = function (cam, s, geo, mat, obj) { if (obj.userData.gear) for (let i = 0; i < obj.count; i++) { const M = new THREE.Matrix4(); obj.getMatrixAt(i, M); seen.push({ g: geo, m: M }); } return RB.apply(this, arguments); };
        rd.render(R.scene, R.camera); } finally { rd.renderBufferDirect = RB; window.__noDraw = true; __F.lend(); E('pplDrop')(own); }
      for (const w of was) { o.pieces++; w.m.decompose(a, qa, V); let off = 9, turn = 9; const plain = w.g.userData.low ? w.g.userData.low() : w.g; for (const e of seen) if (e.g === w.g || e.g === plain) { e.m.decompose(b, qb, V); const d = a.distanceTo(b); if (d < off) { off = d; turn = qa.angleTo(qb); } }
        if (off > 1) o.missing++; else { o.off = Math.max(o.off, off); o.turned = Math.max(o.turned, turn); } o.at.push(kind + ' ' + w.b + ' ' + off.toFixed(3) + ' ' + turn.toFixed(3)); }
      __F.drop(m); }
    return o; });
  console.log(J(r)); assert.ok(r.pieces >= 5, 'a soldier\'s arms and helm, a king\'s crown and sword: ' + J(r)); assert.equal(r.missing, 0, 'none left behind: ' + J(r)); assert.ok(r.off < 0.02, 'within 2 cm of where they are close by: ' + J(r)); assert.ok(r.turned < 0.06, 'held the same way: ' + J(r));
});

test('an army costs a few draws, not two for each man, and each casts a shadow', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, o = {}, yaw = 0.8, rd = R.renderer, SM = rd.shadowMap, made = []; R.cam.yaw = yaw; __F.fine(); __pump(3, 16.7);
    const RB = rd.renderBufferDirect, so = SM.render, count = () => { let pic = 0, sh = 0, on = false; SM.render = function (...a) { on = true; try { return so.apply(this, a); } finally { on = false; } }; rd.renderBufferDirect = function () { if (on) sh++; else pic++; return RB.apply(this, arguments); };
      window.__noDraw = false; try { SM.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); } finally { rd.renderBufferDirect = RB; SM.render = so; window.__noDraw = true; } return { pic, sh }; };
    __pump(3, 16.7); o.before = count(); const C = R.camera.position.clone(), f = [Math.sin(yaw), Math.cos(yaw)], s = [f[1], -f[0]];
    for (let i = 0; i < 60; i++) { const d = 14 + (i % 10) * 2.2, w = (Math.floor(i / 10) - 2.5) * 1.8, m = __F.make('soldier', C.x + f[0] * d + s[0] * w, C.z + f[1] * d + s[1] * w, yaw); made.push(m); }
    const pin = () => made.forEach((m, i) => { const d = 14 + (i % 10) * 2.2, w = (Math.floor(i / 10) - 2.5) * 1.8; m.x = C.x + f[0] * d + s[0] * w; m.z = C.z + f[1] * d + s[1] * w; m.y = R.groundAt(m.x, m.z); m.goal = null; m.moving = false; });
    for (let i = 0; i < 40; i++) { pin(); __pump(1, 16.7); if (i % 10 === 9) await __F.wait(5); } o.after = count(); o.lent = made.filter(m => m.ppl).length;
    const t0 = performance.now(); let n = 0; while (performance.now() - t0 < 300) { pin(); __pump(1, 16.7); n++; } o.frame = +((performance.now() - t0) / n).toFixed(2);
    made.forEach(__F.drop); __pump(2, 16.7); return o; });
  console.log(J(r)); const pic = r.after.pic - r.before.pic, sh = r.after.sh - r.before.sh;
  assert.ok(pic <= 34, `sixty soldiers in ${pic} more draws (the twelve with a figure of their own among them): ` + J(r)); assert.ok(sh <= 34, `and ${sh} in the shadow picture: ` + J(r));
  // the shadow of someone standing alone, not one of the nearest twelve: the ground darkens beside them with it, and not without
  const q = await page.evaluate(async () => { const R = realmstead, E = __E, rd = R.renderer, gl = rd.getContext(), P = R.player, o = {}; __F.go(R.spawn.x, R.spawn.z); for (let i = 0; i < 6; i++) { __F.fine(); __pump(20, 16.7); await __F.wait(20); }
    __F.noLend();
    try { const yaw = R.cam.yaw = 0.6; __F.fine(); __pump(3, 16.7); const C = R.camera.position, x = C.x + Math.sin(yaw) * 11, z = C.z + Math.cos(yaw) * 11, m = __F.make('villager', x, z, yaw + 3);
      const pin = () => { m.x = x; m.z = z; m.y = R.groundAt(x, z); m.goal = null; m.moving = false; m.face = yaw + 3; }; for (let i = 0; i < 12; i++) { pin(); __F.fine(); __pump(1, 16.7); }
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, shot = () => { window.__noDraw = false; rd.shadowMap.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); window.__noDraw = true; const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
      const a = shot(), S = E('CROWD').shadow; o.body = E('CROWD').n; for (const e of S) e.mesh.castShadow = false; const b = shot(); for (const e of S) e.mesh.castShadow = true;
      let dark = 0, light = 0; for (let i = 0; i < a.length; i += 4) { const d = a[i] + a[i + 1] + a[i + 2] - b[i] - b[i + 1] - b[i + 2]; if (d < -20) dark++; else if (d > 20) light++; } o.dark = dark; o.light = light; __F.drop(m); }
    finally { __F.lend(); }
    return o; });
  console.log(J(q)); assert.ok(q.body >= 1, 'someone to tell by: ' + J(q)); assert.ok(q.dark > 60 && q.light < q.dark / 5, 'their shadow lies on the ground: ' + J(q));
});

test('nobody fills the lens, a blow shows white, and those asleep lie in their beds as before', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, o = {}, C = E('CROWD'); __F.noLend();
    try { const yaw = R.cam.yaw = 0.6; __F.fine(); __pump(3, 16.7); const c = R.camera.position, at = d => [c.x + Math.sin(yaw) * d, c.z + Math.cos(yaw) * d], m = __F.make('villager', ...at(9), yaw + 3), drawn = () => !!(m.cw && m.cw.f === C.f);
      const put = (d, y) => { const c = R.camera.position; m.x = c.x + Math.sin(yaw) * d; m.z = c.z + Math.cos(yaw) * d; m.y = y === undefined ? R.groundAt(m.x, m.z) : y; m.goal = null; m.moving = false; };
      const step = (d, y) => { for (let i = 0; i < 3; i++) { put(d, y); __pump(1, 16.7); } put(d, y); }; step(9); o.far = drawn(); step(0.7, c.y - 1.2); o.lens = drawn(); step(9);
      m.hurt = 0.2; put(9); __F.now(); o.white = __F.told(m)[15]; m.hurt = 0; put(9); __F.now(); o.plain = __F.told(m)[15];
      m.pose = 'sleep'; m.hidden = true; put(9); __pump(1, 16.7); o.asleep = { crowd: drawn(), own: m.rig.g.visible }; m.pose = null; m.hidden = false; __F.drop(m); }
    finally { __F.lend(); }
    return o; });
  console.log(J(r)); assert.ok(r.far, 'drawn nine metres off: ' + J(r)); assert.equal(r.lens, false, 'not with their back against the lens: ' + J(r)); assert.ok(r.white > 0.5 && r.plain === 0, 'white for the moment of a blow: ' + J(r)); assert.deepEqual(r.asleep, { crowd: false, own: true }, J(r));
});

// Everyone still has the old jointed figure as a stand-in, to lie in their bed and for a computer that cannot draw the crowd. Making its
// body for each was most of the time it took to make a person, and hardly any was ever drawn
test('a stand-in gets its body only once it is to be drawn: nobody up and about has one, a sleeper has, and all have without the crowd', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, o = {}, C = E('CROWD'), c = window.__big, up = () => R.mobs.filter(m => !m.dead && m.rig && m.rig.legL && !m.rig.model && (m.kind === 'citizen' || m.kind === 'villager' || m.kind === 'soldier')); __F.fine();
    const made = []; for (const j of ['baker', 'smith', 'priest', 'merchant']) { const x = R.player.x + 5 + made.length, z = R.player.z + 5; made.push(E('makeCitizen')(c, j, c.t.fac, x, z, c.houses.find(h => h.kind === 'house'))); } made.push(__F.make('soldier', R.player.x + 6, R.player.z + 7, 0), __F.make('villager', R.player.x + 7, R.player.z + 6, 0)); for (let i = 0; i < 40; i++) __pump(1, 16.7);
    o.made = made.length; o.whole = made.filter(m => !m.rig.later).length; o.empty = made.filter(m => m.rig.later && m.rig.mesh.geometry.attributes.position.count).length;
    const s = made[made.length - 1], w = s.rig; __F.noLend(); for (let i = 0; i < 6; i++) { const yaw = R.cam.yaw; s.x = R.player.x + Math.sin(yaw) * 5; s.z = R.player.z + Math.cos(yaw) * 5; s.y = R.groundAt(s.x, s.z) + 0.5; s.pose = 'sleep'; s.hidden = true; __pump(1, 16.7); }
    o.asleep = { whole: !w.later, points: w.mesh.geometry.attributes.position.count, bones: w.mesh.skeleton.bones.length, slots: Object.values(w.slots).every(a => a.length > 0) }; s.pose = null; s.hidden = false; __F.lend();
    C.on = false; try { for (let i = 0; i < 4; i++) { __F.fine(); __pump(1, 16.7); } o.without = { shown: up().filter(m => m.rig.g.visible && !m.ppl).length, empty: up().filter(m => m.rig.g.visible && !m.ppl && !m.rig.mesh.geometry.attributes.position.count).length }; } finally { C.on = true; } __pump(2, 16.7);
    for (const m of made) __F.drop(m); return o; });
  console.log(J(r)); assert.equal(r.whole, 0, 'nobody up and about: ' + J(r)); assert.equal(r.empty, 0, J(r)); assert.ok(r.asleep.whole && r.asleep.points > 300 && r.asleep.slots, 'a sleeper has theirs: ' + J(r)); assert.ok(r.without.shown > 3 && r.without.empty === 0, 'without the crowd everyone in view: ' + J(r));
});

// (the owner, 20 December: "It needs to play smooth as possible") someone the camera cannot see, nor their shadow, is not
// posed or sent to the graphics card; and leaving them out changes nothing you see
test('people out of reach of the view cost nothing, and the picture is the same as with everyone in it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const F = __F, R = realmstead, E = __E, C = R.CROWD, rd = R.renderer, gl = rd.getContext(), P = R.player, T = THREE, cam = R.camera, o = { looks: [], tries: 0 };
    F.noLend(); const fid = R.factions.find(q => q.id !== P.fac && q.id !== 'outlaws').id, made = [];
    // two dozen people walking rings round you, 11, 18 and 25 m off
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 4 + (i >> 3) * 0.4, d = 11 + (i >> 3) * 7, cx = P.x + Math.sin(a) * d, cz = P.z + Math.cos(a) * d, route = [];
      for (let k = 0; k < 400; k++) { const b = k * Math.PI / 4 * (i % 2 ? 1 : -1); route.push([cx + Math.sin(b) * 2.5, cz + Math.cos(b) * 2.5]); }
      made.push(R.spawnUnit('villager', fid, route[0][0], route[0][1], 'traveler', { route, idx: 0, lane: 0 })); }
    __pump(60, 16.7); await F.wait(5);
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, who = m => !m.dead && !m.hidden && m.pose !== 'sleep' && !m.ppl && m.rig && m.rig.legL && !m.rig.model;
    const put = k => { E('crowdBegin')(); for (const m of R.mobs) if (who(m) && (m.rig.vc === 3 ? k > 0 : m.rig.vc === 1 && k > 1)) E('crowdAdd')(m, 0); E('crowdSend')(); };
    const shot = () => { rd.shadowMap.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, cam); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    const cmp = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n; };
    for (const [t, yaw] of [[0.1, 0], [0.1, 3.142], [0.25, 1.571], [0.25, 4.712], [0.4, 0.8], [0.4, 3.9]]) { F.fine(); R.setTime(Math.floor(R.time) + t); R.cam.yaw = yaw; window.__noDraw = true; __pump(3, 16.7);
      const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), L = new T.Vector3().subVectors(R.sun.target.position, R.sun.position).normalize(), dn = Math.max(0.05, -L.y), S = new T.Sphere(new T.Vector3(), 1);
      const reach = (x, y, z, r, len) => { for (const p of fr.planes) { const n = p.normal, a = n.x * x + n.y * y + n.z * z + p.constant; if (a < -r && a + len * (n.x * L.x + n.y * L.y + n.z * L.z) < -r) return false; } return true; };
      const e = { t, yaw, seen: 0, drawn: 0, away: 0, spent: 0 };
      for (const m of R.mobs) { if (!who(m)) continue; const p = m.rig.g.position, dc = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); if (dc < 2 || Math.abs(m.x - P.x) + Math.abs(m.z - P.z) > 60) continue; S.center.set(p.x, p.y + 1, p.z);
        if (fr.intersectsSphere(S)) { e.seen++; if (m.cw && m.cw.f === C.f) e.drawn++; }
        else if (!reach(p.x, p.y + 1, p.z, 3.2, m.rig.sh !== false ? Math.min(400, (1 + 3.2 + 30) / dn) : 0)) { e.away++; if (C.list.includes(m) || (m.cw && m.cw.sf === C.f)) e.spent++; } }
      put(1); const a = shot(); put(2); const b = shot(); put(0); const n = shot(); e.differs = cmp(a, b); e.people = cmp(a, n); o.looks.push(e); }
    // one of those out of sight, brought before the camera: drawn, and in the stride of that moment, in the first frame
    const hid = m => who(m) && m.rig.vc === 1 && m.moving, m = R.mobs.find(q => made.includes(q) && hid(q)) || R.mobs.find(hid); if (m) { const f = cam.getWorldDirection(new T.Vector3()); f.y = 0; f.normalize(); const was = m.cw ? m.cw.f : -1;
      m.x = cam.position.x + f.x * 7; m.z = cam.position.z + f.z * 7; m.y = R.groundAt(m.x, m.z); m.moving = true; __pump(1, 16.7); o.first = { was, drawn: m.cw && m.cw.f === C.f, clip: m.cw && m.cw.clip, kind: m.kind }; }
    made.forEach(F.drop); F.lend(); window.__noDraw = true; F.fine(); return o; });
  for (const e of r.looks) console.log(J(e)); console.log(J(r.first));
  const sum = k => r.looks.reduce((a, e) => a + e[k], 0);
  assert.ok(sum('seen') >= 24 && sum('away') >= 24, 'people in view and out of it, to tell: ' + J([sum('seen'), sum('away')]));
  assert.equal(sum('drawn'), sum('seen'), 'everyone in view is drawn'); assert.equal(sum('spent'), 0, 'nothing spent on those out of reach');
  assert.equal(sum('differs'), 0, 'the same picture to the pixel, shadows and all'); assert.ok(sum('people') > 400, 'people do show in it: ' + sum('people'));
  assert.ok(r.first && r.first.drawn && r.first.clip, 'one brought into view is drawn in the first frame there: ' + J(r.first));
});

test("someone in your room stands in the room's light, not under the open sky", { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const F = __F, R = realmstead, E = __E, P = R.player, S = R.scene, rd = R.renderer, gl = rd.getContext(), SEE = E('SEE'), CV = E('CAMV'), C = E('CROWD'), o = {}; F.fine();
    const h = window.__big.houses.find(q => q.kind === 'house' && q.fl === 1 && !q.wing && !q.hall && q.d > 7), cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), at = (x, z) => [h.x + x * cs + z * sn, h.z - x * sn + z * cs], was = { always: CV.always, dist: R.cam.dist, pitch: R.cam.pitch };
    const stand = () => { const [x, z] = at(0.2, h.d / 2 - 0.9); Object.assign(P, { x, z, y: h.y + 0.13, vx: 0, vy: 0, vz: 0, peakY: h.y + 0.13, lpx: undefined, face: Math.PI + (h.ry || 0) }); R.cam.yaw = P.face; R.cam.pitch = 0.05; R.cam.dist = 0.01; };
    CV.always = true; F.noLend(); const mk = (kind, x) => { const [a, b] = at(x, h.d / 2 - 3.1), m = F.make(kind, a, b, h.ry || 0); m._p = [a, h.y + 0.13, b]; return m; }, L = [mk('villager', -0.25), mk('soldier', 0.75)];
    const pin = () => { for (const m of L) { m.x = m._p[0]; m.y = m._p[1]; m.z = m._p[2]; m.face = m.faceS = h.ry || 0; m.moving = false; m.goal = null; } stand(); };
    const run = async n => { for (let i = 0; i < n; i++) { pin(); __pump(1, 16.7); if (i % 10 === 9) await F.wait(10); } pin(); }; await run(60); o.mine = SEE.cut.value > 0;
    // only these two drawn, the walls' shadows as they fell; the mean of what is drawn, with the room yours and as if it were not
    const look = m => { const keep = new Set([m.rig.g]); if (m.ppl) keep.add(m.ppl.g); for (const k in C.set) for (const l of C.set[k].L) keep.add(l.mesh); const only = q => q.isLight || keep.has(q) || (q.userData && q.userData.gear) || !(q.isMesh || q.children.length); window.__one = m; E('(()=>{ if(!crowdBegin()) return; const m=window.__one; m.rig.g.position.set(m.x,m.y,m.z); m.rig.g.rotation.y=m.faceS; if(!m.ppl) crowdAdd(m,0); crowdSend(); })()');
      const hid = S.children.filter(q => q.visible && !only(q)), bg = S.background, W = rd.domElement.width, H = rd.domElement.height, px = new Uint8Array(W * H * 4), out = []; for (const q of hid) q.visible = false; S.background = new THREE.Color(1, 0, 1); rd.shadowMap.needsUpdate = false; const cut = SEE.cut.value;
      const sun = R.sun.intensity; for (const [c, k] of [[cut, 1], [-1, 1], [cut, 0]]) { SEE.cut.value = c; R.sun.intensity = sun * k; rd.setRenderTarget(null); rd.render(S, R.camera); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); const s = [0, 0, 0]; let n = 0; for (let i = 0; i < px.length; i += 4) { if (px[i] > 250 && px[i + 1] < 5 && px[i + 2] > 250) continue; n++; for (let k = 0; k < 3; k++) s[k] += (px[i + k] / 255) ** 2; } out.push(s.map(v => v / n).concat(n)); }
      SEE.cut.value = cut; R.sun.intensity = sun; S.background = bg; for (const q of hid) q.visible = true; const lum = v => v[0] * 0.28 + v[1] * 0.62 + v[2] * 0.1, blue = v => v[2] / (v[0] + v[1] + v[2]); return { n: out[0][3], sun: +(lum(out[0]) / lum(out[2])).toFixed(3), light: +(lum(out[0]) / lum(out[1])).toFixed(3), blue: [+blue(out[0]).toFixed(3), +blue(out[1]).toFixed(3)] }; };
    window.__noDraw = false; E('prewarm')(); pin(); rd.shadowMap.needsUpdate = true; for (let i = 0; i < 3; i++) { pin(); R.renderFrame(1 / 60, 0); } o.crowd = L.map(look);
    F.lend(); window.__noDraw = true; await run(50); o.own = L.map(m => !!m.ppl); window.__noDraw = false; rd.shadowMap.needsUpdate = true; pin(); R.renderFrame(1 / 60, 0); o.lent = L.map(look); window.__noDraw = true;
    for (const m of L) F.drop(m); CV.always = was.always; R.cam.dist = was.dist; R.cam.pitch = was.pitch; return o; });
  console.log(J(r)); assert.ok(r.mine, 'you are in the home'); assert.deepEqual(r.own, [true, true], 'and near enough for figures of their own');
  for (const k of ['crowd', 'lent']) for (const q of r[k]) { assert.ok(q.n > 2000, k + ': in view: ' + J(q)); assert.ok(q.sun < 1.06, k + ': the sun does not shine through the roof, on them or on what they carry: ' + J(q)); assert.ok(q.light < 1.15 && q.blue[0] < q.blue[1] - 0.015, k + ': less of the blue sky, and the room\'s own warmth: ' + J(q)); }
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
