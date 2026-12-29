// Your own hands, seen through your own eyes (edits156, parts/hands.js). The owner, 26 and 27 December: "I also want it to
// ... be a smooth experience to play and to operate the mechanics of", "I also just want you to add realism". In first person
// nothing of you was drawn: a tree fell to a blow nobody struck, and you cast no shadow.
// Run: serve a build, then URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/hands.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify;
let browser, page; const errors = [];

// on the page, as __W: `eyes(on)` into your eyes and out, `hold(tool)`, `run(n)` frames of play in one place, `mask()` what of a straight picture is
// your hands and what they hold (drawn with them and without), `head()` where the far end of what you hold is on the screen (-1 to 1)
const HELP = `(() => { const R = realmstead, E = __E, rd = R.renderer, W = {}, wait = ms => new Promise(r => setTimeout(r, ms));
  W.at = null; W.pin = () => { const P = R.player, a = W.at; if (!a) return; Object.assign(P, { x: a.x, z: a.z, y: a.y, vx: 0, vy: 0, vz: 0, hp: 100, food: 85, peakY: a.y, lpx: undefined }); if (a.yaw !== undefined) { R.cam.yaw = a.yaw; P.face = a.yaw; } if (a.pitch !== undefined) R.cam.pitch = a.pitch; };
  W.run = async (n, ms) => { for (let i = 0; i < n; i++) { W.pin(); __pump(1, ms || 16.7); if (i % 12 === 11) await wait(0); } W.pin(); };
  W.eyes = async on => { E('CAMV').always = on; E('CAMV').fp = false; await W.run(40); };
  W.hold = async t => { const P = R.player, inv = E('inv'), T = E('TOOLS'); if (t !== 'hand') inv[t] = Math.max(1, inv[t] || 0); P.build = null; P.sel = T.indexOf(t); await W.run(45); };
  W.draw = () => { rd.shadowMap.needsUpdate = false; rd.setRenderTarget(null); rd.render(R.scene, R.camera); const gl = rd.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return { w, h, px }; };
  W.mask = () => { const H = E('HANDS'), g = H.g; if (!g || !g.visible) return { n: 0 }; const A = W.draw(); g.visible = false; const B = W.draw(); g.visible = true; const { w, h } = A; let n = 0, x0 = 9, x1 = -9, y0 = 9, y1 = -9, mid = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (Math.abs(A.px[i] - B.px[i]) + Math.abs(A.px[i + 1] - B.px[i + 1]) + Math.abs(A.px[i + 2] - B.px[i + 2]) < 12) continue; n++; const u = x / w * 2 - 1, v = y / h * 2 - 1; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); if (Math.hypot(u * w / h, v) < 0.16) mid++; }
    return { n, share: +(n / w / h).toFixed(4), x: [+x0.toFixed(2), +x1.toFixed(2)], y: [+y0.toFixed(2), +y1.toFixed(2)], mid }; };
  W.head = () => { const H = E('HANDS'), m = H.tool; if (!m || !H.g.visible) return null; m.updateWorldMatrix(true, false); m.geometry.boundingBox || m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, v = new THREE.Vector3(0, 0, b.max.z).applyMatrix4(m.matrixWorld).project(R.camera); return [+v.x.toFixed(3), +v.y.toFixed(3)]; };
  // how near the middle of the view what you hold comes: its far end, or, of a sword, any of its blade
  W.near = t => { const H = E('HANDS'), m = H.tool, q = W.head(); if (!q) return 9; if (t !== 'sword') return Math.hypot(q[0] * 1.78, q[1]); let d = 9; const b = m.geometry.boundingBox; for (let i = 3; i <= 20; i++) { const v = new THREE.Vector3(0, 0, b.max.z * i / 20).applyMatrix4(m.matrixWorld).project(R.camera); d = Math.min(d, Math.hypot(v.x * 1.78, v.y)); } return d; };
  // a hand against what it holds (arm 0 the right, 1 the left; \`at\`: how far out along the haft), in the frame of what is held, millimetres: how deep any of it lies
  // in the handle, how near each finger comes to it, and the widest way round the handle (degrees) with nothing of the hand within 15 mm
  W.fist = (j, at) => { const H = E('HANDS'), m = H.meshes[j], g = m.geometry, sk = m.skeleton, nm = E('PEOPLE').bodies.ranger_m.names, P = g.attributes.position, J = g.attributes.skinIndex.array, G = g.attributes.skinWeight.array, ix = g.index.array, V = THREE.Vector3, t = H.tool.geometry, tp = t.attributes.position, ti = t.index ? t.index.array : null, DN = 36, sup = {};
    H.g.updateMatrixWorld(true); sk.update(); const inv = new THREE.Matrix4().copy(H.tool.matrixWorld).invert(), mm = new THREE.Matrix4(), q = new V(), dir = Array.from({ length: DN }, (_, i) => [Math.cos(i * 2 * Math.PI / DN), Math.sin(i * 2 * Math.PI / DN)]);
    // how far the handle reaches to every side, cut across each 5 mm of its length
    const cut = k => { if (sup[k]) return sup[k]; const c = k * 0.005 + 0.0001, s = new Float32Array(DN).fill(-9), n = ti ? ti.length : tp.count; for (let i = 0; i < n; i += 3) { const L = [0, 1, 2].map(o => { const v = ti ? ti[i + o] : i + o; return [tp.getX(v), tp.getY(v), tp.getZ(v)]; }); for (let o = 0; o < 3; o++) { const a = L[o], b = L[(o + 1) % 3]; if ((a[2] - c) * (b[2] - c) >= 0) continue; const u = (c - a[2]) / (b[2] - a[2]), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; for (let d = 0; d < DN; d++) s[d] = Math.max(s[d], x * dir[d][0] + y * dir[d][1]); } } return sup[k] = s; };
    const off = p => { const s = cut(Math.round(p.z / 0.005)); let f = -9; for (let d = 0; d < DN; d++) f = Math.max(f, p.x * dir[d][0] + p.y * dir[d][1] - s[d]); return f * 1000; };
    const skin = v => { const o = new V(); for (let k = 0; k < 4; k++) { const w = G[v * 4 + k] / 255; if (w) o.addScaledVector(q.set(P.getX(v), P.getY(v), P.getZ(v)).applyMatrix4(mm.fromArray(sk.boneMatrices, J[v * 4 + k] * 16)), w); } return o.applyMatrix4(inv); }, main = v => { let b = 0; for (let k = 1; k < 4; k++) if (G[v * 4 + k] > G[v * 4 + b]) b = k; return nm[J[v * 4 + b]]; };
    const memo = {}, pt = v => memo[v] || (memo[v] = skin(v)), r = { deep: 99, near: {}, open: 0 }, seen = new Uint8Array(72), p = new V();
    for (let i = 0; i < ix.length; i += 3) { const T = [ix[i], ix[i + 1], ix[i + 2]], n = T.map(main); if (!n.every(w => /^(hand|index|middle|ring|pinky|thumb)/.test(w))) continue; const L = T.map(pt); for (const b of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.34, 0.33, 0.33]]) { p.set(0, 0, 0); for (let k = 0; k < 3; k++) p.addScaledVector(L[k], b[k]); const z = p.z - at; if (z < -0.045 || z > 0.03) continue; const d = off(p), f = n[0].split('_')[0]; r.deep = Math.min(r.deep, d); r.near[f] = Math.min(r.near[f] === undefined ? 99 : r.near[f], d); if (d < 15 && z > -0.035 && z < 0.02) seen[((Math.round(Math.atan2(p.y, p.x) / Math.PI * 36) % 72) + 72) % 72] = 1; } }
    let run = 0; for (let i = 0; i < 144; i++) { run = seen[i % 72] ? 0 : run + 1; r.open = Math.max(r.open, Math.min(run, 72) * 5); } r.deep = +(-r.deep).toFixed(1); for (const f in r.near) r.near[f] = +r.near[f].toFixed(1); return r; };
  // how far the wrist of an arm is bent, degrees: the way from the elbow to the wrist against the way from the wrist to the middle knuckle
  W.wrist = j => { const A = E('HANDS').arms[j], sk = E('HANDS').meshes[j].skeleton, nm = E('PEOPLE').bodies.ranger_m.names, at = n => new THREE.Vector3().setFromMatrixPosition(sk.bones[nm.indexOf(n + (j ? '_l' : '_r'))].matrixWorld); E('HANDS').g.updateMatrixWorld(true); const e = at('lowerarm'), w = at('hand'), k = at('middle_01'); return w.clone().sub(e).angleTo(k.sub(w)) * 57.3; };
  return W; })()`;

before(async () => {
  browser = await launch(); const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } }); await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => { const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);'); body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at); await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } }); });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(500); } await sleep(1000);
  await page.evaluate(async HELP => { const R = realmstead, P = R.player; __pump(5); R.INTRO.on = false; window.__W = (0, eval)(HELP); R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
    __W.at = { x: P.x + 6, z: P.z + 6, y: R.groundAt(P.x + 6, P.z + 6) + 0.02, yaw: 0.6, pitch: 0.4 }; await __W.run(60); window.__noDraw = false; __E('prewarm')(); window.__noDraw = true; }, HELP);
}, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

test('through your own eyes you see your hand and what it holds, low on the right, and the middle of the view stays clear', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const o = {}; await __W.eyes(true); for (const t of ['hatchet', 'pickaxe', 'sword', 'shovel']) { await __W.hold(t); window.__noDraw = false; o[t] = { ...__W.mask(), head: __W.head() }; window.__noDraw = true; } return o; });
  for (const t in r) { const q = r[t]; console.log(t, J(q)); assert.ok(q.n > 0, t + ': seen: ' + J(q)); assert.ok(q.share > 0.012 && q.share < 0.17, t + ': large enough to see, small enough to see past: ' + J(q));
    assert.ok(q.x[1] > 0.45 && q.y[0] < -0.9, t + ': your arm comes in from below, on the right: ' + J(q)); assert.equal(q.mid, 0, t + ': nothing before what you aim at: ' + J(q)); }
});

// (the owner, 29 December: "when I'm in first person, I think the sword is a little bit too big. I want to be able to see the tip of the sword as well and make
// sure that it's not out of the frame": at rest its point stood 36.3 degrees over the middle of a view that ended at 36)
test('all of what you hold is in the picture, to its very tip: at rest, at a run, with the hand lagging behind a quick turn, and from the moment a blow lands', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const E = __E, H = E('HANDS'), A = H.arms[0], o = {}, at = (p, q) => { A.p.copy(p); A.q.copy(q); E('handReach')(A); return __W.head(); }; await __W.eyes(true);
    for (const t of ['sword', 'hatchet', 'pickaxe']) { await __W.hold(t); o['rest ' + t] = [at(H.rest[t].p, H.rest[t].q)]; o['run ' + t] = [at(H.fast[t].p, H.fast[t].q)]; const B = H.body, bp = B.position.clone(), br = B.rotation.clone(), L = o['turning ' + t] = [];
      for (const s of [-1, 1]) for (const u of [-1, 1]) { B.position.set(s * 0.06, u * 0.035, 0); B.rotation.set(-u * 0.028, s * 0.045, s * 0.03); L.push(at(H.rest[t].p, H.rest[t].q)); } B.position.copy(bp); B.rotation.copy(br); }
    await __W.hold('sword'); const p = new THREE.Vector3(), q = new THREE.Quaternion(); for (const k of ['sword', 'back']) { const K = H.blow[k], L = o['blow ' + k] = []; for (let t = K[1].t; t < K[K.length - 1].t; t += 0.02) { E('handKey')(K, t, H.rest.sword, p, q); L.push(at(p, q)); } }
    const g = H.tool.geometry; g.computeBoundingBox(); o.long = g.boundingBox.max.z; return o; });
  console.log(J(r)); for (const k in r) if (k !== 'long') for (const [x, y] of r[k]) assert.ok(Math.abs(x) < (k.startsWith('rest') ? 0.8 : 0.99) && Math.abs(y) < (k.startsWith('rest') ? 0.8 : 0.99), k + ': the far end at ' + x + ', ' + y);
  assert.ok(r.long > 0.6 && r.long < 0.76, 'a sword a little shorter in your own hand: ' + r.long);
});

// (the owner, 29 December: "When I'm holding the sword in my hand, it doesn't actually look like my hand is holding the sword": the handle ran through the
// palm behind the thumb, and the fingers were curled round nothing beside it)
test('your hand is closed round the handle of what it holds: nothing of it in the handle, every finger against it, all the way round', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const o = {}; await __W.eyes(true); for (const t of ['sword', 'hatchet', 'pickaxe', 'shovel']) { await __W.hold(t); o[t] = __W.fist(0, 0); if (t === 'shovel') o['shovel, the other hand'] = __W.fist(1, 0.3); } return o; });
  for (const t in r) { const q = r[t]; console.log(t, J(q)); assert.ok(q.deep < 3, t + ': the handle does not run through the hand: ' + J(q)); for (const f of ['index', 'middle', 'ring', 'pinky', 'hand']) assert.ok(q.near[f] < 3.5, t + ': ' + f + ' lies against the handle: ' + J(q)); assert.ok(q.open < 100, t + ': the hand goes all the way round it: ' + J(q)); }
});

test('your wrist bends no further than a wrist does: at rest, at a run, and all through a blow', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const E = __E, H = E('HANDS'), A = H.arms[0], o = {}, at = (p, q) => { A.p.copy(p); A.q.copy(q); E('handReach')(A); return Math.round(__W.wrist(0)); }; await __W.eyes(true); await __W.hold('sword'); for (const k in H.rest) if (k !== 'hand') o['rest ' + k] = at(H.rest[k].p, H.rest[k].q); for (const k in H.fast) o['run ' + k] = at(H.fast[k].p, H.fast[k].q);
    const p = new THREE.Vector3(), q = new THREE.Quaternion(); for (const k in H.blow) { const K = H.blow[k], rest = H.rest[k === 'back' ? 'sword' : k] || H.rest.sword; let w = 0, when = 0; for (let t = 0; t < K[K.length - 1].t; t += 0.01) { E('handKey')(K, t, rest, p, q); const d = at(p, q); if (d > w) { w = d; when = t; } } o['blow ' + k] = w; o['at ' + k] = +when.toFixed(2); } return o; });
  console.log(J(r)); for (const k in r) if (!k.startsWith('at ')) assert.ok(r[k] < (k.startsWith('blow') ? 65 : 40), k + ': ' + r[k] + ' degrees: ' + J(r));
});

test('with empty hands nothing is in the way, nor with the camera behind you, nor swimming, climbing, riding or building', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const o = {}, E = __E, H = () => { const g = E('HANDS').g; return !!(g && g.visible); }, P = realmstead.player; await __W.eyes(true); await __W.hold('hand'); o.empty = H(); await __W.hold('hatchet'); o.hatchet = H();
    P.build = 'campfire'; await __W.run(40); o.build = H(); P.build = null; await __W.run(40); o.again = H();
    Object.defineProperty(P, 'swimming', { get: () => true, set() {}, configurable: true }); await __W.run(40); o.swim = H(); delete P.swimming; P.swimming = false; Object.defineProperty(P, 'climbing', { get: () => true, set() {}, configurable: true }); await __W.run(40); o.climb = H(); delete P.climbing; P.climbing = false; await __W.run(40); o.dry = H();
    await __W.eyes(false); o.behind = H(); await __W.eyes(true); o.eyes = H(); return o; });
  console.log(J(r)); assert.deepEqual(r, { empty: false, hatchet: true, build: false, again: true, swim: false, climb: false, dry: true, behind: false, eyes: true });
});

test('a blow brings what you hold to the middle of the view within a tenth of a second or so, and back to rest', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const o = {}, P = realmstead.player; await __W.eyes(true); for (const t of ['hatchet', 'pickaxe', 'sword', 'shovel']) { await __W.hold(t); const rest = __W.head(), was = __W.near(t), L = [], d = []; P.swing = 1; for (let i = 0; i < 40; i++) { __W.pin(); __pump(1, 16.7); L.push(__W.head()); d.push(__W.near(t)); }
      const lo = Math.min(...d), k = d.findIndex(q => q < lo + 0.12); o[t] = { rest, near: +lo.toFixed(3), ms: Math.round((k + 1) * 16.7), was: +was.toFixed(3), back: +Math.hypot((L[27][0] - rest[0]) * 1.78, L[27][1] - rest[1]).toFixed(3) }; } return o; });
  for (const t in r) { const q = r[t]; console.log(t, J(q)); assert.ok(q.near < 0.5 && q.near < q.was - 0.15, t + ': its head comes to the middle: ' + J(q)); assert.ok(q.ms >= 40 && q.ms <= 190, t + ': as the blow lands: ' + J(q)); assert.ok(q.back < 0.12, t + ': at rest again before the next: ' + J(q)); }
});

test('no wall you stand against cuts through your hands or what they hold', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const o = {}, R = realmstead, C = R.camera; await __W.eyes(true); for (const t of ['sword', 'pickaxe', 'shovel']) { await __W.hold(t); window.__noDraw = false; const f = C.getWorldDirection(new THREE.Vector3()), W = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: 0x2848c8, side: 2, fog: false })); W.position.copy(C.position).addScaledVector(f, 5); W.quaternion.copy(C.quaternion); W.scale.setScalar(4); R.scene.add(W);
      const far = __W.mask(); W.position.copy(C.position).addScaledVector(f, 0.34); W.scale.setScalar(1); const near = __W.mask(); R.scene.remove(W); window.__noDraw = true; o[t] = [far.n, near.n]; } return o; });
  console.log(J(r)); for (const t in r) assert.ok(r[t][0] > 500 && Math.abs(r[t][1] / r[t][0] - 1) < 0.03, t + ': as much of it seen a hand\'s breadth from a wall as in the open: ' + J(r[t]));
});

test('you cast your shadow in first person too, though your figure is not drawn', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, rd = R.renderer, P = R.player, o = { shade: 0, seen: 0 }; await __W.eyes(true); await __W.hold('sword'); window.__noDraw = false; const D = rd.renderBufferDirect, S = rd.shadowMap, SR = S.render; let inS = false; S.render = function () { inS = true; try { return SR.apply(this, arguments); } finally { inS = false; } };
    rd.renderBufferDirect = function (c, s, g, m, ob) { if (ob === P.rig.mesh) o[inS ? 'shade' : 'seen']++; return D.apply(this, arguments); }; __W.pin(); S.needsUpdate = true; R.renderFrame(1 / 60, 0); rd.renderBufferDirect = D; S.render = SR; window.__noDraw = true; o.after = P.rig.g.visible; return o; });
  console.log(J(r)); assert.ok(r.shade > 0, 'your figure is drawn into the shadows: ' + J(r)); assert.equal(r.seen, 0, 'and not into the picture: ' + J(r)); assert.equal(r.after, false, 'and stays hidden: ' + J(r));
});

test('in a room your hands stand in its light: no sun through the roof, less of the blue sky', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, P = R.player, S = R.scene, SEE = E('SEE'), was = __W.at, city = [...R.cities].sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; __W.at = { x: city.x + 6, z: city.z, y: R.groundAt(city.x + 6, city.z) + 0.1, yaw: 0, pitch: 0.4 }; await __W.run(240);
    const h = city.houses.find(q => q.kind === 'house' && q.fl === 1 && !q.wing && !q.hall && q.d > 6.5), cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), lx = 0.2, lz = h.d / 2 - 1.2; __W.at = { x: h.x + lx * cs + lz * sn, z: h.z - lx * sn + lz * cs, y: h.y + 0.13, yaw: Math.PI + (h.ry || 0), pitch: 0.4 }; await __W.eyes(true); await __W.hold('hatchet'); await __W.run(60);
    const g = E('HANDS').g, hid = S.children.filter(q => q !== g && q.visible && !q.isLight && (q.isMesh || q.children.length)), bg = S.background; window.__noDraw = false; R.renderer.shadowMap.needsUpdate = true; R.renderFrame(1 / 60, 0); for (const q of hid) q.visible = false; S.background = new THREE.Color(1, 0, 1);
    const cut = SEE.cut.value, sun = R.sun.intensity, mean = () => { const A = __W.draw(), s = [0, 0, 0]; let n = 0; for (let i = 0; i < A.px.length; i += 4) { if (A.px[i] > 250 && A.px[i + 1] < 5 && A.px[i + 2] > 250) continue; n++; for (let k = 0; k < 3; k++) s[k] += A.px[i + k]; } return s.map(v => v / n).concat(n); }, a = mean(); R.sun.intensity = 0; const b = mean(); R.sun.intensity = sun; SEE.cut.value = -1; const c = mean(); SEE.cut.value = cut;
    S.background = bg; for (const q of hid) q.visible = true; window.__noDraw = true; __W.at = was; await __W.run(60); const lum = v => v[0] * 0.28 + v[1] * 0.62 + v[2] * 0.1, blue = v => v[2] / (v[0] + v[1] + v[2]); return { mine: cut > 0, n: a[3], sun: +(lum(a) / lum(b)).toFixed(3), blue: [+blue(a).toFixed(3), +blue(c).toFixed(3)] }; });
  console.log(J(r)); assert.ok(r.mine && r.n > 2000, 'in the home, your hands seen: ' + J(r)); assert.ok(r.sun < 1.06, 'the sun does not shine through the roof on them: ' + J(r)); assert.ok(r.blue[0] < r.blue[1] * 0.97, 'less of the blue sky than out of doors: ' + J(r));
});

test('opening a chest is done with the other hand, what you hold still in the first', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const E = __E, P = realmstead.player, H = E('HANDS'); await __W.eyes(true); await __W.hold('hatchet'); const rest = __W.head(), o = { left: [H.arms[1].on] }; P.rig.shotClip = 'PickUp_Table'; P.swing = 1; let far = 0; for (let i = 0; i < 24; i++) { __W.pin(); __pump(1, 16.7); const q = __W.head(); if (q && rest) far = Math.max(far, Math.hypot(q[0] - rest[0], q[1] - rest[1])); if (i === 8) o.left.push(H.arms[1].on); } P.rig.shotClip = null; await __W.run(40); o.left.push(H.arms[1].on); o.far = +far.toFixed(3); return o; });
  console.log(J(r)); assert.deepEqual(r.left, [false, true, false], 'the left hand comes, and goes: ' + J(r)); assert.ok(r.far < 0.25, 'the tool stays where it was: ' + J(r));
});

test('your hands are drawn as steadily as what stands still', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, H = E('HANDS'), gl = R.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; await __W.eyes(true); await __W.hold('hatchet'); window.__noDraw = false; const m0 = __W.draw(); H.g.visible = false; const m1 = __W.draw(); H.g.visible = true;
    const grab = () => { R.renderFrame(1 / 60, 0); const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; }; H.still = true; for (let i = 0; i < 24; i++) grab(); let d = 0, n = 0, worst = 0; for (let k = 0; k < 6; k++) { const a = grab(), b = grab(); for (let i = 0; i < a.length; i += 4) { if (Math.abs(m0.px[i] - m1.px[i]) + Math.abs(m0.px[i + 1] - m1.px[i + 1]) + Math.abs(m0.px[i + 2] - m1.px[i + 2]) < 40) continue; const e = (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3; d += e; n++; worst = Math.max(worst, e); } } H.still = false; window.__noDraw = true; return { on: R.POST.on, n: n / 6, mean: +(d / n).toFixed(2), worst: +worst.toFixed(1) }; });
  console.log(J(r)); assert.ok(r.on && r.n > 1500, 'drawn with the effects: ' + J(r)); assert.ok(r.mean < 1.2, 'one picture to the next they do not shimmer: ' + J(r));
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
