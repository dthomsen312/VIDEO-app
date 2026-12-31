// Lighter towns (edits205, parts/seen.js, parts/shade.js, parts/farslice.js; the owner, 20 December: "It needs to play smooth as possible").
// On the owner's laptop a million triangles cost 24 ms a frame, and a street of the capital had 1.7 million of them: a third for the shadows, the
// whole town drawn a second time each frame as the sun sees it; faces of boards and walls that nobody can see from any street; the land to the
// horizon behind your back. Now a block of houses you do not stand by is drawn by what shows of it, what stands still throws its shadow into a
// picture of its own, a quarter of it a frame, and the far land is drawn where you look. None of it may show.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/lighter.test.mjs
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
    const R = realmstead, E = __E, P = R.player, L = window.__L = {}, wait = ms => new Promise(r => setTimeout(r, ms)), Q = R.QUAL; R.INTRO.on = false; L.t = 0.27;
    L.pin = (l = 6) => { if (Q.lvl !== l) { Q.lvl = l; R.applyQuality(); } Q.easy = Q.slow = Q.chk = 0; Q.block = Q.wait = 1e9; };
    L.hold = () => { const [x, z, yaw, pitch = 0.08, y] = L.at; const h = y === undefined ? R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02 : y; Object.assign(P, { x, z, y: h, vy: 0, peakY: h, lpx: undefined, hp: 100, food: 90, warm: 100, face: yaw }); R.cam.yaw = yaw; R.cam.pitch = pitch; R.cam.dist = 5; R.setTime(Math.floor(R.time) + L.t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; };
    L.run = (n, draw = true) => { window.__noDraw = !draw; for (let i = 0; i < n; i++) { L.hold(); __pump(1, 16.7); } window.__noDraw = true; };
    // you stand there, the towns about you made and what shows of them known, and things that stand still have stood so for two seconds
    L.go = async (...at) => { L.at = at; L.pin(); for (let i = 0; i < 60; i++) { L.hold(); __pump(12, 16.7); await wait(3); } const S = window.__SEEN = (() => { try { return E('SEEN'); } catch (e) { return null; } })();
      for (let i = 0; i < 1500 && (S && !S.bad && (S.ask.size || S.got.length) || R.cities.some(c => Math.hypot(c.x - at[0], c.z - at[1]) < c.R + 400 && (!c.mesh || c.bare))); i++) { L.hold(); __pump(3, 16.7); if (S && S.got.length) { window.__noDraw = false; __pump(1, 16.7); window.__noDraw = true; } await wait(12); } for (let i = 0; i < 12; i++) { L.run(1); await wait(160); } };
    L.out = (i, a, d) => { const c = R.cities[i]; return [c.x - Math.sin(a) * (c.R + d), c.z - Math.cos(a) * (c.R + d), a]; };
    // the triangles of the next n frames, thousands a frame: the picture's, the shadows', and the most in one frame
    L.tri = n => { const rd = R.renderer, o = rd.renderBufferDirect; let m = 0, s = 0, top = 0, was = 0; rd.renderBufferDirect = function (cam, sc, g, mat, ob, gr) { const dep = mat.isMeshDepthMaterial; if (cam && cam.isOrthographicCamera && !dep) return o.apply(this, arguments);
        const I = g.index, k = Math.min(gr ? gr.count : Infinity, g.drawRange.count, I ? I.count : g.attributes.position.count) / 3 * (ob.isInstancedMesh ? ob.count : g.isInstancedBufferGeometry && isFinite(g.instanceCount) ? g.instanceCount : 1); if (dep) s += k; else m += k; return o.apply(this, arguments); };
      try { for (let i = 0; i < n; i++) { L.run(1); top = Math.max(top, m + s - was); was = m + s; } } finally { rd.renderBufferDirect = o; } return { main: Math.round(m / n / 1000), shadow: Math.round(s / n / 1000), most: Math.round(top / 1000) }; };
    // the scene as an eye sees it, drawn as the game draws it (a depth of 24 bits), 960 by 540
    const T = E('THREE'), W = 960, H = 540; let rt = null; L.W = W; L.H = H;
    L.shot = (x, y, z, yaw, pitch) => { const rd = R.renderer, cam = R.camera, t0 = rd.getRenderTarget(), as = cam.aspect, px = new Uint8Array(W * H * 4); if (!rt) { rt = new T.WebGLRenderTarget(W, H); rt.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); }
      cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.set(x, y, z); cam.lookAt(x + Math.sin(yaw) * Math.cos(pitch), y - Math.sin(pitch), z + Math.cos(yaw) * Math.cos(pitch)); cam.updateMatrixWorld(); if (L.before) L.before(cam); rd.setRenderTarget(rt); rd.clear(); rd.info.autoReset = false; rd.info.reset(); rd.render(R.scene, cam); L.drawn = rd.info.render.triangles; rd.info.autoReset = true; rd.readRenderTargetPixels(rt, 0, 0, W, H, px); rd.setRenderTarget(t0); cam.aspect = as; cam.updateProjectionMatrix(); return px; };
    L.px = () => H * R.camera.zoom / (2 * Math.tan(R.camera.fov * Math.PI / 360));
    // the share of dots, per cent, that differ by more than a twentieth
    L.differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 12) n++; return +(n / a.length * 400).toFixed(3); };
    // the shadow picture the light reads now against one drawn at once from the same place of the sun: the share of its dots, per cent, that differ by 5 cm
    L.shade = () => { const rd = R.renderer, sun = R.sun, sh = sun.shadow, S = E('SHC'), w = sh.mapSize.x, q = S.ready, p = sun.position.clone(), t = sun.target.position.clone(), m = sh.map, a = new Uint8Array(w * w * 4), b = new Uint8Array(w * w * 4), t0 = rd.getRenderTarget(), C = sh.camera, sb = C.right, far = C.far;
      rd.readRenderTargetPixels(m, 0, 0, w, w, a); const own = sh.map = E('shcMap')(w); try { E('shcHold')(q); rd.shadowMap.needsUpdate = true; rd.setRenderTarget(L.tiny || (L.tiny = new T.WebGLRenderTarget(8, 8))); rd.render(R.scene, R.camera); rd.readRenderTargetPixels(own, 0, 0, w, w, b); } finally { sh.map = m; own.dispose(); sun.position.copy(p); sun.target.position.copy(t); C.left = C.bottom = -sb; C.right = C.top = sb; C.far = far; C.updateProjectionMatrix(); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); rd.setRenderTarget(t0); }
      const d = (x, i) => (x[i] / 256 + x[i + 1] / 65536 + x[i + 2] / 16777216) * 256 / 255 * q.far; let n = 0, any = 0; for (let i = 0; i < a.length; i += 4) { const u = d(a, i), v = d(b, i); if (v < q.far * 0.99) any++; if (Math.abs(u - v) > 0.05) n++; } return { differ: +(n / a.length * 400).toFixed(3), full: +(any / a.length * 400).toFixed(1) }; };
  });
});
after(async () => { if (browser) await browser.close(); });

const PLACES = { street: [[-212.4, 1134.4, -2.35], 1180], square: [[-104.2, 1129.1, -2.27 + Math.PI], 860], 'before the wall': [null, 960], pines: [[30, 60, 0.6], 780] };
test('a frame has a third to a half fewer triangles, and no frame many more than the rest', { timeout: 900000 }, async () => {
  const out = {}; for (const k in PLACES) out[k] = await page.evaluate(async at => { await __L.go(...(at || __L.out(0, 0.6, 250))); return __L.tri(8); }, PLACES[k][0]);
  console.log(J(out));
  for (const k in PLACES) assert.ok(out[k].main + out[k].shadow <= PLACES[k][1], `${k}: ${out[k].main} thousand and ${out[k].shadow} thousand for shadows (${PLACES[k][1]} at most)`);
  for (const k in PLACES) assert.ok(out[k].most <= (out[k].main + out[k].shadow) * 1.25, `${k}: the heaviest of eight frames ${out[k].most} thousand`);
  assert.deepEqual(errors, []);
});

test('a town drawn by what shows of it is the same picture, from streets, roofs, hills and before the wall', { timeout: 900000 }, async () => {
  const r = await page.evaluate(async () => { const L = __L, R = realmstead, E = __E, c = R.cities[0], out = [];
    const views = [['a roof', -160, 1090, 24, 0.7, 0.45], ['a tower', -60, 1010, 40, 2.6, 0.75], ['a hill', ...L.out(0, 5.2, 180).slice(0, 2), 60, 5.2, 0.13], ['the wall’s foot', ...L.out(0, 4.1, 60).slice(0, 2), 1.9, 4.1, 0]];
    for (const [k, x, z, up, yaw, pitch] of views) { await L.go(x, z, yaw); const y = R.groundAt(x, z) + up, put = E('seenPut'), all = f => E('seenAll')(m => { const U = m.geometry.userData.seen; if (U && U.all) f(m, U); });
      L.before = () => all((m, U) => put(m.geometry, U, 0)); const A = L.shot(x, y, z, yaw, pitch), nA = L.drawn; L.before = () => all((m, U) => { const f = U.far; U.far = null; E('seenOne')(m, 1); U.far = f; }); const B = L.shot(x, y, z, yaw, pitch);
      L.before = () => all(m => E('seenOne')(m, L.px() / E('SEEN').dots)); const C = L.shot(x, y, z, yaw, pitch), nC = L.drawn; L.before = null; let blocks = 0, lists = 0; all((m, U) => { blocks++; if (U.far) lists++; }); out.push({ k, blocks, lists, all: L.differ(A, B), far: L.differ(A, C), drawn: +(nC / nA).toFixed(2) }); }
    return out; });
  console.log(J(r));
  for (const v of r) { assert.ok(v.blocks > 20, `${v.k}: what shows is known of ${v.blocks} blocks`); assert.ok(v.all <= 0.05, `${v.k}: ${v.all}% of the picture differs by what shows`); assert.ok(v.far <= 0.2, `${v.k}: ${v.far}% differs with the far blocks plainer`); }
  assert.ok(r.find(v => v.k === 'a hill').drawn <= 0.75, 'from the hill a quarter less is drawn: ' + J(r));
  assert.deepEqual(errors, []);
});

test('shadows drawn a quarter a frame are those drawn at once: at rest, as you walk, as things come, move and go', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const L = __L, R = realmstead, E = __E, T = E('THREE'), out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); if (E('typeof WSH') === 'object') E('WSH').on = false;   // (the trees by the shapes you see, both times: edits213's plainer ones are woods.test's)
    await L.go(-104.2, 1129.1, -2.27 + Math.PI); L.pin(3); for (let i = 0; i < 14; i++) { L.run(1); await wait(160); }
    out.rest = L.shade(); out.still = E('SHC').ready.L.length;
    // a box of two metres comes, stands, moves on and goes
    const B = new T.Mesh(new T.BoxBufferGeometry(2, 2, 2), new T.MeshLambertMaterial()), x = L.at[0] + 6, z = L.at[1] + 6; B.castShadow = true; B.position.set(x, R.groundAt(x, z) + 1, z); R.scene.add(B); L.run(1); out.come = L.shade(); L.run(8); await wait(1800); L.run(12); out.kept = E('SHC').ready.L.includes(B); out.stands = L.shade();
    B.position.x += 5; L.run(1); out.sets = L.shade(); L.run(9); out.moved = L.shade(); await wait(1800); L.run(12); R.scene.remove(B); L.run(9); out.gone = L.shade();
    // you walk 6 m, 10 cm a frame
    const a = [], b = L.at.slice(); for (let i = 0; i < 60; i++) { L.at[0] = b[0] - Math.sin(b[2]) * 0.1 * i; L.at[1] = b[1] - Math.cos(b[2]) * 0.1 * i; L.run(1); if (i % 7 === 6) a.push(L.shade().differ); } out.walk = Math.max(...a); out.box = E('SHC').ready.sb; L.pin(6); if (E('typeof WSH') === 'object') E('WSH').on = true; return out; });
  console.log(J(r));
  assert.ok(r.rest.full > 20 && r.still > 20, 'there is something in it: ' + J(r)); assert.ok(r.rest.differ <= 0.02, 'at rest'); assert.ok(r.come.differ <= 0.02, 'what comes has its shadow in the same frame'); assert.ok(r.kept && r.stands.differ <= 0.02, 'what stands is kept');
  assert.ok(r.sets.differ <= 0.6, 'what sets off has its new one at once, the old one for a blink'); assert.ok(r.moved.differ <= 0.02, 'and ten frames on nothing of the old'); assert.ok(r.gone.differ <= 0.02, 'what goes takes it along'); assert.ok(r.walk <= 0.25, 'walking: ' + r.walk);
  assert.deepEqual(errors, []);
});

test('the far land is drawn where you look, and looks the same', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const L = __L, R = realmstead, E = __E, out = []; for (const [x, z] of [[-74, -1176], [30, 60]]) { await L.go(x, z, 0.8); const F = E('FARL'), whole = F.mesh.geometry.index.per * F.K, winn = F.inn.geometry.index.per * F.K, y = R.groundAt(x, z);
      for (const [yaw, pitch, up] of [[0.8, 0.02, 2], [2.6, 0.1, 2], [4.4, -0.2, 2], [5.9, 0.5, 30], [1.7, 0.05, 60]]) { L.before = () => { F.mesh.geometry.setDrawRange(0, whole); F.inn.geometry.setDrawRange(0, winn); }; const A = L.shot(x, y + up, z, yaw, pitch); L.before = () => E('farLook')(); const B = L.shot(x, y + up, z, yaw, pitch); L.before = null;
        out.push({ differ: L.differ(A, B), drawn: +((F.mesh.geometry.drawRange.count + F.inn.geometry.drawRange.count) / (whole + winn)).toFixed(2) }); } } return out; });
  console.log(J(r));
  for (const v of r) assert.equal(v.differ, 0, 'the same picture: ' + J(r)); assert.ok(Math.max(...r.map(v => v.drawn)) <= 0.7, 'two thirds of it at most, looking up or down: ' + J(r)); assert.ok(Math.min(...r.map(v => v.drawn)) <= 0.35, 'a third looking straight on: ' + J(r));
  assert.deepEqual(errors, []);
});

test('where a browser gives no helper thread, a town stands as it did', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const L = __L, R = realmstead, E = __E, S = E('SEEN'), c = R.cities[4]; S.bad = true; S.w = null; await L.go(...L.out(4, 0.4, 20)); const m = c.mesh.children; return { stands: !c.bare && m.length, asked: m.filter(q => q.geometry.userData.seen).length, part: m.filter(q => q.geometry.index && isFinite(q.geometry.drawRange.count) && q.geometry.drawRange.count < q.geometry.index.count).length, waiting: S.ask.size }; });
  console.log(J(r));
  assert.ok(r.stands > 5, 'the town stands: ' + J(r)); assert.equal(r.asked + r.part + r.waiting, 0, 'every block whole: ' + J(r));
  assert.deepEqual(errors, []);
});
