// What stands hidden is not drawn (edits206, parts/hidden.js; the owner: "It needs to play smooth as possible").
// In a street of the capital seven in ten of the triangles a frame still drew stood behind the first row of houses, behind the town's wall or beside
// the picture. Each frame the game now makes a small picture, 160 by 90, of how near the nearest house or wall stands in every direction, and leaves
// out what lies wholly behind it: a town's blocks by squares of ten metres, trees one by one, stretches of a realm's wall, people. What throws a
// shadow still throws it. The picture on the screen must be the same to the last dot.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/hidden.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = x => JSON.stringify(x);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, P = R.player, H = window.__H = {}, wait = ms => new Promise(r => setTimeout(r, ms)), Q = R.QUAL; R.INTRO.on = false; H.t = 0.27; H.dist = 5;
    H.S = (() => { try { return E('HID'); } catch (e) { return null; } })();
    H.pin = (l = 6) => { if (Q.lvl !== l) { Q.lvl = l; R.applyQuality(); } Q.easy = Q.slow = Q.chk = 0; Q.block = Q.wait = 1e9; };
    H.hold = () => { const [x, z, yaw, pitch = 0.08, y] = H.at; const h = y === undefined ? R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02 : y; Object.assign(P, { x, z, y: h, vy: 0, peakY: h, lpx: undefined, hp: 100, food: 90, warm: 100, face: yaw }); R.cam.yaw = yaw; R.cam.pitch = pitch; R.cam.dist = H.dist; R.setTime(Math.floor(R.time) + H.t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; };
    H.run = (n, draw = true) => { window.__noDraw = !draw; for (let i = 0; i < n; i++) { H.hold(); __pump(1, 16.7); } window.__noDraw = true; };
    // you stand there, the towns about you made and what shows of them known
    H.go = async (...at) => { H.at = at; H.pin(); for (let i = 0; i < 50; i++) { H.hold(); __pump(12, 16.7); await wait(3); } const S = E('SEEN');
      for (let i = 0; i < 1500 && (!S.bad && (S.ask.size || S.got.length) || R.cities.some(c => Math.hypot(c.x - at[0], c.z - at[1]) < c.R + 400 && (!c.mesh || c.bare))); i++) { H.hold(); __pump(3, 16.7); if (S.got.length) { window.__noDraw = false; __pump(1, 16.7); window.__noDraw = true; } await wait(12); } H.run(3); };
    H.out = (i, a, d) => { const c = R.cities[i]; return [c.x - Math.sin(a) * (c.R + d), c.z - Math.cos(a) * (c.R + d), a]; };
    // the thousands of triangles a frame's picture takes (its shadows left out), hidden things left out or not
    H.tri = on => { const rd = R.renderer, o = rd.renderBufferDirect, S = H.S; if (S) S.on = on; let m = 0; const x0 = S ? S.x : 0; rd.renderBufferDirect = function (cam, sc, g, mat, ob, gr) { if (!(cam && cam.isOrthographicCamera) && !mat.isMeshDepthMaterial) { const I = g.index; m += Math.min(gr ? gr.count : Infinity, g.drawRange.count, I ? I.count : g.attributes.position.count) / 3 * (ob.isInstancedMesh ? ob.count : g.isInstancedBufferGeometry && isFinite(g.instanceCount) ? g.instanceCount : 1); } return o.apply(this, arguments); };
      try { H.run(4); } finally { rd.renderBufferDirect = o; if (S) S.on = true; } return Math.round((m + (S ? (S.x - x0) / 3 : 0)) / 4000); };
    // the scene as an eye sees it, 640 by 360 with a depth of 24 bits, as a frame draws it: hidden things left out, or not; shadows too, drawn afresh
    const T = E('THREE'), W = 640, D = 360; let rt = null; H.W = W; H.D = D;
    H.shot = (on, x, y, z, yaw, pitch, shade) => { const rd = R.renderer, cam = R.camera, t0 = rd.getRenderTarget(), as = cam.aspect, S = H.S, px = new Uint8Array(W * D * 4); if (!rt) { rt = new T.WebGLRenderTarget(W, D); rt.depthTexture = new T.DepthTexture(W, D, T.UnsignedIntType); }
      cam.aspect = W / D; cam.updateProjectionMatrix(); cam.position.set(x, y, z); cam.lookAt(x + Math.sin(yaw) * Math.cos(pitch), y - Math.sin(pitch), z + Math.cos(yaw) * Math.cos(pitch)); cam.updateMatrixWorld(); R.MDW.U.uT.value = 20; E('windU').time.value = H.wind || 20; { const O = R.POST, h = O.H; O.H = D; E('seenLook')(); O.H = h; } if (S) { S.on = on; E('hidSee')(); E('hidLook')(); S.in = true; }
      if (shade) rd.shadowMap.needsUpdate = true; rd.setRenderTarget(rt); rd.clear(); rd.info.autoReset = false; rd.info.reset(); try { rd.render(R.scene, cam); } finally { if (S) { S.in = false; E('hidEnd')(); S.on = true; } } H.drawn = rd.info.render.triangles; rd.info.autoReset = true; rd.readRenderTargetPixels(rt, 0, 0, W, D, px); rd.setRenderTarget(t0); cam.aspect = as; cam.updateProjectionMatrix(); return px; };
    // how many dots differ at all, and where the first few are (H.few: where two pieces of a wall meet a dot now and then lets through what is behind it, which may be another thing now)
    H.few = 4;
    H.differ = (a, b, c) => { let n = 0; const at = [], far = (p, q, i) => Math.abs(p[i] - q[i]) > 2 || Math.abs(p[i + 1] - q[i + 1]) > 2 || Math.abs(p[i + 2] - q[i + 2]) > 2; for (let i = 0; i < a.length; i += 4) if (far(a, b, i) && (!c || far(c, b, i))) { n++; if (at.length < 3) at.push([i / 4 % W, Math.floor(i / 4 / W)]); } return { n, at }; };
    // (where they differ the whole picture is taken once more: what was missing in the one between two whole ones is missing; a few dots of a first picture differ from every later one)
    H.pair = (...v) => { const A = H.shot(false, ...v), a = H.drawn, B = H.shot(true, ...v), b = H.drawn; let q = H.differ(A, B); if (q.n) q = H.differ(A, B, H.shot(false, ...v)); return { ...q, whole: Math.round(a / 1000), drawn: Math.round(b / 1000) }; };
    H.eye = (x, z, up = 1.7) => R.floorAt(x, R.groundAt(x, z) + 1, z) + up;
  });
});
after(async () => { if (browser) await browser.close(); });

const PLACES = { street: [[-212.4, 1134.4, -2.35], 0.58], square: [[-104.2, 1129.1, -2.27 + Math.PI], 0.66], pines: [[30, 60, 0.6], 0.8] };
test('what stands behind houses and beside the picture is not drawn: a street with under six tenths of its triangles', { timeout: 900000 }, async () => {
  const out = {}; for (const k in PLACES) out[k] = await page.evaluate(async at => { await __H.go(...at); return { whole: __H.tri(false), now: __H.tri(true) }; }, PLACES[k][0]);
  console.log(J(out));
  for (const k in PLACES) assert.ok(out[k].now <= PLACES[k][1] * out[k].whole, `${k}: ${out[k].now} of ${out[k].whole} thousand drawn (${PLACES[k][1]} at most)`);
  assert.deepEqual(errors, []);
});

test('and it is the same picture dot for dot, from streets, squares, walls and roofs, in five towns', { timeout: 900000 }, async () => {
  const out = []; for (const i of [0, 1, 2, 4, 6]) out.push(await page.evaluate(async i => { const H = __H, R = realmstead, c = R.cities[i], N = c.nodes, V = []; let rnd = 7 + i; const r = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647; const n0 = N[Math.floor(N.length * 0.4)]; await H.go(n0.x, n0.z, 0.5);
      for (let k = 0; k < (i ? 8 : 14); k++) { const n = N[Math.floor(r() * N.length)], hi = k % 4 === 3 ? 9 + r() * 16 : 1.7; V.push([n.x, H.eye(n.x, n.z, hi), n.z, r() * 6.283, hi > 2 ? 0.25 + r() * 0.3 : -0.05 + r() * 0.2]); }
      const bad = []; let whole = 0, drawn = 0; for (const v of V) { const q = H.pair(...v); whole += q.whole; drawn += q.drawn; if (q.n > H.few) bad.push([q.n, ...q.at, v.map(x => +x.toFixed(2))]); } return { town: i, views: V.length, whole: Math.round(whole / V.length), drawn: Math.round(drawn / V.length), bad }; }, i));
  console.log(J(out)); for (const o of out) assert.deepEqual(o.bad, [], `town ${o.town}: views that are not the same`);
  assert.ok(out[0].drawn < out[0].whole * 0.6, `the capital: ${out[0].drawn} of ${out[0].whole} thousand drawn`);
});

test('through windows and open doors you see the room and what is beyond it', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const H = __H, R = realmstead, E = __E, c = R.cities[0], n0 = c.nodes[Math.floor(c.nodes.length * 0.3)]; await H.go(n0.x, n0.z, 0.5); const L = c.houses.filter(h => h.kind === 'house' && h.hid).sort((a, b) => Math.hypot(a.x - n0.x, a.z - n0.z) - Math.hypot(b.x - n0.x, b.z - n0.z)).slice(0, 10), bad = []; let n = 0;
    for (const h of L) { const cs = Math.cos(h.ry), sn = Math.sin(h.ry), W = E('winAll')(h), look = (o, back, side) => { const [nx, nz] = o.f === 0 ? [0, 1] : o.f === 1 ? [0, -1] : o.f === 2 ? [-1, 0] : [1, 0], lx = o.x + nx * back + nz * side, lz = o.z + nz * back - nx * side, x = h.x + lx * cs + lz * sn, z = h.z - lx * sn + lz * cs, tx = h.x + o.x * cs + o.z * sn, tz = h.z - o.x * sn + o.z * cs; n++; const y = h.y + o.y + 0.1, d = Math.hypot(tx - x, tz - z), v = [x, y, z, Math.atan2(tx - x, tz - z), 0.05]; const q = H.pair(...v); if (q.n > H.few) bad.push([q.n, ...q.at, o.f, o.L, +back.toFixed(1), +d.toFixed(1)]); };
      const g = W.filter(o => !o.L && !o.loft), u = W.filter(o => o.L && !o.loft); if (g.length) { look(g[0], 1.1, 0.2); look(g[g.length - 1], 2.6, -0.9); } if (u.length) look(u[0], 3.5, 0.5);
      for (const d of E('doorsOf')(h)) if (d.k === 'front') { const a = d.a, t = d.to; d.a = d.to = 1; E('DOORS').st = 0; E('doorsDraw')(0.1); look({ x: d.W.x, z: d.W.z, y: 1.3, f: 0, L: 0 }, 2.2, 0.3); d.a = a; d.to = t; } }
    E('DOORS').st = 0; E('doorsDraw')(0.1); return { n, bad }; });
  console.log(J(r)); assert.ok(r.n > 25, `${r.n} views`); assert.deepEqual(r.bad, []);
});

test('a step and a turn at a time it is never a frame late, and shadows of what is hidden are still there', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const H = __H, R = realmstead; await H.go(-212.4, 1134.4, -2.35); const bad = [], T = []; let x = -212.4, z = 1134.4, yaw = -2.35;
    for (let k = 0; k < 24; k++) { yaw += k < 12 ? 0.07 : -0.11; x += Math.sin(-2.35) * 0.7; z += Math.cos(-2.35) * 0.7; const q = H.pair(x, H.eye(x, z), z, yaw, 0.06, k % 4 === 0); T.push(q.drawn); if (q.n > H.few) bad.push([k, q.n, ...q.at]); }
    return { bad, least: Math.min(...T), most: Math.max(...T) }; });
  console.log(J(r)); assert.deepEqual(r.bad, []);
});

test('from a wall’s towers and walk, in gateways, in the cathedral, a hall, a castle and a home whose walls fold away before you', { timeout: 900000 }, async () => {
  const out = []; for (const i of [0, 1, 4]) out.push(await page.evaluate(async i => { const H = __H, R = realmstead, E = __E, cam = R.camera, c = R.cities[i], V = []; const n0 = c.nodes[Math.floor(c.nodes.length * 0.2)]; await H.go(n0.x, n0.z, 0.5);
      const at = (what, x, y, z, turns, dist = 0.01, pitch = 0.05) => { for (let k = 0; k < turns; k++) V.push([what, x, y, z, k * 6.283 / turns + 0.4, dist, pitch]); };
      const W = c.wtowers.filter(t => t.top !== undefined), D = E('TWR').D; for (const t of [W[1], W[Math.floor(W.length / 2)]]) { at('in a tower', t.x, t.top + 0.05, t.z, 4); at('on its deck', t.x, t.top + D + 0.05, t.z, 3, 0.01, 0.3); }
      const S = c.segs.filter(s => s.top !== undefined && !s.broken); for (const k of [0.3, 0.8]) { const s = S[Math.floor(S.length * k)]; at('on the walk', s.x, s.top + 0.05, s.z, 3, 0.01, 0.2); at('behind it', s.x, s.top + 0.05, s.z, 2, 5, 0.2); }
      for (const g of c.gates.slice(0, 2)) at('in a gateway', g.x, R.groundAt(g.x, g.z) + 0.05, g.z, 3);
      for (const kind of ['cathedral', 'guild', 'house', 'house', 'house']) { const L = c.houses.filter(h => h.kind === kind), h = L[Math.floor((V.length * 7) % Math.max(1, L.length))]; if (h) { at('in a ' + kind, h.x, h.y + 0.15, h.z, 2); at('in a ' + kind + ' from behind', h.x, h.y + 0.15, h.z, 2, 6, 0.35); } }
      const T = E('towers').find(t => t.city === c && t.tier >= 4 && t.plan); if (T) { at('at a castle', T.x, R.floorAt(T.x, T.y + 1, T.z) + 0.05, T.z, 4); at('at a castle from behind', T.x, R.floorAt(T.x, T.y + 1, T.z) + 0.05, T.z, 2, 6, 0.3); }
      const bad = [], d = new (E('THREE').Vector3)(); let n = 0; for (const [what, x, y, z, yaw, dist, pitch] of V) { H.dist = dist; H.at = [x, z, yaw, pitch, y]; H.run(9, false); H.run(1); cam.getWorldDirection(d); const q = H.pair(cam.position.x, cam.position.y, cam.position.z, Math.atan2(d.x, d.z), -Math.asin(d.y)); n++; if (q.n > H.few) bad.push([what, q.n, ...q.at, +yaw.toFixed(1), +x.toFixed(1), +y.toFixed(1), +z.toFixed(1)]); }
      H.dist = 5; return { town: i, n, bad }; }, i));
  console.log(J(out)); for (const o of out) assert.deepEqual(o.bad, [], `town ${o.town}`); assert.ok(out.reduce((a, o) => a + o.n, 0) > 100, 'too few views');
});

test('in a storm the crowns that bend out from behind a roof, or into the picture, are there', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const H = __H, R = realmstead, E = __E, W = E('windU'), out = { n: 0, bad: [] }; for (const at of [[30, 60, 0.6], [-212.4, 1134.4, -2.35], [296, 262, 2.6]]) { await H.go(...at); const s0 = W.strength.value, d0 = W.dir.value.clone(); W.strength.value = 2.6;
        for (let k = 0; k < 10; k++) { const a = k * 2.1; W.dir.value.set(Math.cos(a), Math.sin(a)); H.wind = 3 + k * 4.7; const yaw = at[2] + k * 0.628, up = k % 2 ? 6 : 1.7, q = H.pair(at[0], H.eye(at[0], at[1], up), at[1], yaw, up > 2 ? 0.1 : -0.12); out.n++; if (q.n > H.few) out.bad.push([q.n, ...q.at, at[0], k]); } W.strength.value = s0; W.dir.value.copy(d0); H.wind = 0; } return out; });
  console.log(J(r)); assert.deepEqual(r.bad, []);
});

test('nothing is called hidden that does not stand behind a wall or a roof that is there', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const H = __H, R = realmstead, E = __E, T = E('THREE'), cam = R.camera, rd = R.renderer, S = H.S, out = []; if (!S) return null; const W = S.W * 6, D = S.H * 6;
    // the card's own picture of how far off the town and the land are
    const mat = new T.ShaderMaterial({ vertexShader: 'varying float vW; void main(){ vec4 p=vec4(position,1.0);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 q=modelViewMatrix*p; vW=-q.z; gl_Position=projectionMatrix*q; }', fragmentShader: 'varying float vW; void main(){ float d=clamp(vW/4000.0,0.0,0.99999); vec3 e=fract(d*vec3(1.0,255.0,65025.0)); e.xy-=e.yz/255.0; gl_FragColor=vec4(e,1.0); }' });
    const far = () => { const L = []; for (const c of R.cities) if (c.mesh && c.mesh.visible) for (const m of c.mesh.children) if (m.userData.key !== 'glow' && m.visible) L.push(m); for (const k in E('DOORS').im) L.push(E('DOORS').im[k]); for (const c of E('chunks').values()) if (c.group && c.group.visible) c.group.traverse(o => { if (o.isMesh && !o.material.transparent && !o.isInstancedMesh) L.push(o); }); const rt = new T.WebGLRenderTarget(W, D, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); rt.depthTexture = new T.DepthTexture(W, D, T.UnsignedIntType); const l0 = cam.layers.mask, t0 = rd.getRenderTarget(), cc = new T.Color(), ca = rd.getClearAlpha(), bg = R.scene.background; rd.getClearColor(cc); R.scene.background = null; for (const m of L) m.layers.enable(9); cam.layers.set(9); R.scene.overrideMaterial = mat; rd.setClearColor(0, 0); rd.setRenderTarget(rt); rd.clear(); rd.render(R.scene, cam); const px = new Uint8Array(W * D * 4); rd.readRenderTargetPixels(rt, 0, 0, W, D, px); rd.setRenderTarget(t0); rd.setClearColor(cc, ca); R.scene.background = bg; R.scene.overrideMaterial = null; cam.layers.mask = l0; for (const m of L) m.layers.disable(9); rt.depthTexture.dispose(); rt.dispose(); return i => px[i * 4 + 3] ? (px[i * 4] / 255 + px[i * 4 + 1] / 65025 + px[i * 4 + 2] / 16581375) * 4000 : 1e9; };
    H.dist = 0.01; for (const i of [0, 1, 4, 6]) { const c = R.cities[i], N = c.nodes, n0 = N[Math.floor(N.length * 0.6)]; await H.go(n0.x, n0.z, 0.5); let texels = 0, wrong = 0; const at = [];
      for (let k = 0; k < 6; k++) { const n = N[Math.floor((k + 0.5) / 6 * N.length)], up = k % 3 === 2 ? 12.4 : 0.02; H.at = [n.x, n.z, k * 1.1 + i, up > 2 ? 0.35 : 0.03, H.eye(n.x, n.z, up)]; H.run(16, false); H.run(2); E('seenAll')(m => { const U = m.geometry.userData.seen; if (U) E('seenPut')(m.geometry, U, 0); }); S.key = ''; E('hidSee')(); const f = far(), Z = S.Z;
        // (a shut door stands back in its wall by a hand or two; a slit a dot wide under a roof is no opening)
        const ds = new Float64Array(36);
        for (let b = 0; b < S.H; b++) for (let a = 0; a < S.W; a++) { const v = Z[b * S.W + a]; if (!v) continue; texels++; let m = 0; for (let q = 0; q < 6; q++) for (let p = 0; p < 6; p++) ds[q * 6 + p] = f((b * 6 + q) * W + a * 6 + p); ds.sort(); m = ds[29]; if (m > 1 / v * 1.004 + 0.45) { wrong++; if (at.length < 6) at.push([k, a, b, +(1 / v).toFixed(1), m > 1e8 ? 'open' : +m.toFixed(1)]); } } } out.push({ town: i, texels, wrong, at }); }
    H.dist = 5;
    return out; });
  console.log(J(r)); assert.ok(r, 'no picture of what hides'); for (const o of r) { assert.ok(o.texels > 6000, `town ${o.town}: ${o.texels} texels known`); assert.equal(o.wrong, 0, `town ${o.town}: ${J(o.at)}`); }
});

test('someone behind a house is not drawn, and everyone who can be seen is', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const H = __H, R = realmstead, E = __E, S = H.S, C = R.CROWD; H.dist = 0.01; await H.go(-212.4, 1134.4, -2.35); let had = 0, hid = 0; const gone = [], seen = new Set(), who = () => new Set(R.mobs.filter(m => m.cw && m.cw.f === C.f));
    for (let k = 0; k < 12; k++) { H.at[2] = -2.35 + k * 0.52; H.run(2); if (S) S.on = false; H.run(1); const A = who(); if (S) S.on = true; H.run(1); const B = who(); for (const m of A) { if (m.ppl || m.hidden) continue; had++; seen.add(m.id); if (B.has(m)) continue; const p = m.rig.g.position, f = E('hidBox')(p.x - 0.45, p.y + 0.1, p.z - 0.45, p.x + 0.45, p.y + 1.7, p.z + 0.45); if (f === 1) hid++; else if (f !== 2) gone.push([m.kind, +p.x.toFixed(1), +p.z.toFixed(1), f]); } }
    H.dist = 5; return { had, hid, gone, people: seen.size }; });
  console.log(J(r)); assert.ok(r.had > 30, `${r.had} times someone in the view`); assert.deepEqual(r.gone, [], 'left out though not hidden'); assert.ok(r.hid > r.had * 0.2, `${r.hid} of ${r.had} left out`);
});

test('it costs a frame less than it saves', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const H = __H, E = __E, R = realmstead; await H.go(-212.4, 1134.4, -2.35); if (!H.S) return null; const cam = R.camera, T = []; for (let k = 0; k < 240; k++) { const yaw = -2.35 + k * 0.026; cam.position.set(-212.4 + k * 0.02, H.eye(-212.4, 1134.4), 1134.4); cam.lookAt(cam.position.x + Math.sin(yaw), cam.position.y, cam.position.z + Math.cos(yaw)); cam.updateMatrixWorld(); E('seenLook')(); const t = performance.now(); E('hidSee')(); E('hidLook')(); E('hidEnd')(); T.push(performance.now() - t); } T.splice(0, 60); T.sort((a, b) => a - b); return { median: +T[90].toFixed(2), most: +T[171].toFixed(2) }; });
  console.log(J(r)); assert.ok(r, 'no such work yet'); assert.ok(r.median < 0.9, `${r.median} ms in the middle`); assert.ok(r.most < 2, `${r.most} ms at the 95th of a hundred`); assert.deepEqual(errors, []);
});
