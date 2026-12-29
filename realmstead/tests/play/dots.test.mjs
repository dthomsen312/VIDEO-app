// What each dot of the picture costs (the owner, 28 December: "It needs to play smooth as possible"; the reports of their play showed the
// game drawing six dots of every ten a side, in towns five, to keep up). What a dot shows was often worked out several times over: the sky
// behind everything, the land under the grass that covers it, five lamps by day, a leaf's colour where the leaf's picture is clear.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/dots.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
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
  await page.evaluate(() => { window.__noDraw = true; __pump(20, 16.7); const R = realmstead, E = __E, rd = R.renderer, gl = rd.getContext(); R.INTRO.on = false; E('CAMV').always = true; R.cam.dist = 0.01; R.QUAL.lvl = 4; R.applyQuality();
    const grass = E('MDW').blocks[0].mesh.material, terr = E('terrainMat'), far = E('FARL').mat, leaf = E('floraMat'), sky = E('sky').material, key = m => m.customProgramCacheKey ? String(m.customProgramCacheKey()) : '';
    const kind = m => m === terr ? 'land' : m === far ? 'far' : m === sky ? 'sky' : m === leaf ? 'tree' : m === grass ? 'grass' : /^cityHide|^tallWall/.test(key(m)) ? 'town' : 'thing';
    window.__D = { kind,
      clear: t => { R.setTime(Math.floor(R.time) + t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; },
      // stand in first person at a place, everything there made
      stand: async (x, z, yaw, pitch = 0.2) => { const P = R.player; R.cam.yaw = yaw; R.cam.pitch = pitch; const go = () => { P.x = x; P.z = z; P.y = R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02; P.vy = 0; P.peakY = P.y; P.lpx = undefined; }; window.__noDraw = true; for (let i = 0; i < 50; i++) { go(); __pump(12, 16.7); await new Promise(r => setTimeout(r, 2)); } window.__noDraw = false; for (let i = 0; i < 2; i++) { go(); __pump(1, 16.7); } window.__noDraw = true; E('pplLodTick')(); E('wallCull')(); },
      // the solid things of one picture in the order they are drawn: what each is and how near its nearest point can be
      order: () => { const L = [], o = rd.renderBufferDirect, v = new THREE.Vector3(); rd.renderBufferDirect = function (c, s, g, m, ob, gr) { if (c === R.camera && s === R.scene && !m.transparent && m.colorWrite) { const b = ob.isInstancedMesh ? null : g.boundingSphere; L.push([kind(m), b ? +Math.max(0, v.copy(b.center).applyMatrix4(ob.matrixWorld).distanceTo(R.camera.position) - b.radius).toFixed(2) : -1, rd.properties.get(m).currentProgram ? rd.properties.get(m).currentProgram.id : (rd.properties.get(m).program || {}).id]); } return o.call(this, c, s, g, m, ob, gr); };
        try { rd.setRenderTarget(E('POST').rt); rd.render(R.scene, R.camera); } finally { rd.renderBufferDirect = o; } return L; },
      shot: () => { rd.setRenderTarget(null); rd.render(R.scene, R.camera); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, d = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return { w, h, d }; },
      apart: (a, b, by = 2) => { let n = 0, most = 0; for (let i = 0; i < a.d.length; i += 4) { const e = Math.max(Math.abs(a.d[i] - b.d[i]), Math.abs(a.d[i + 1] - b.d[i + 1]), Math.abs(a.d[i + 2] - b.d[i + 2])); if (e > by) n++; if (e > most) most = e; } return { share: +(n / (a.d.length / 4)).toFixed(5), most }; },
      ms: (n = 4) => { const px = new Float32Array(4), T = [], PO = E('POST'); for (let i = 0; i < n; i++) { const t = performance.now(); rd.setRenderTarget(PO.rt); rd.render(R.scene, R.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); T.push(performance.now() - t); } T.sort((a, b) => a - b); return (T[0] + T[1]) / 2; } };
    __D.clear(0.25); });
});
after(async () => { if (browser) await browser.close(); });

const PLACES = { meadow: 'R.spawn.x+30,R.spawn.z+60,2.2', street: '-401,-2155,3.1' };
const stand = (name, pitch) => page.evaluate(async ([q, p]) => { const R = realmstead, a = new Function('R', 'return [' + q + ']')(R); await __D.stand(a[0], a[1], a[2], p); }, [PLACES[name], pitch]);

test('what stands before the land is drawn before it, and the sky last of all', { timeout: 240000 }, async () => {
  for (const at of ['meadow', 'street']) { await stand(at); const L = await page.evaluate(() => __D.order()), k = L.map(q => q[0]), last = f => k.reduce((m, q, i) => f(q) ? i : m, -1), first = f => k.findIndex(f);
    const n = {}; for (const q of k) n[q] = (n[q] || 0) + 1; console.log(at, J(n));
    assert.ok(n.land > 3 && n.sky === 1 && n.tree > 3 && n.grass > 0 && (at === 'meadow' || n.town > 3), 'all of them in the picture: ' + J(n));
    assert.equal(last(q => q === 'sky'), k.length - 1, 'the sky last: ' + at);
    assert.ok(first(q => q === 'land') > last(q => ['town', 'tree', 'grass', 'thing'].includes(q)), 'the land after all that stands on it: ' + at);
    assert.ok(!n.far || first(q => q === 'far') > last(q => q === 'land'), 'the far land after the near: ' + at); }
});

test('a street\'s houses are drawn near to far, and so is the land', { timeout: 120000 }, async () => {
  await stand('street'); const L = await page.evaluate(() => __D.order());
  for (const kd of ['town', 'land']) { const by = {}; for (const [k, d, p] of L) if (k === kd) (by[p] = by[p] || []).push(d); let n = 0, bad = 0; for (const p in by) for (let i = 1; i < by[p].length; i++) { n++; if (by[p][i] < by[p][i - 1] - 0.05) bad++; } console.log(kd, J(by).slice(0, 300)); assert.ok(n > 3, 'several: ' + kd); assert.equal(bad, 0, 'each no nearer than the one before: ' + kd + ' ' + J(by)); }
});

test('the order changes nothing in the picture', { timeout: 240000 }, async () => {
  for (const at of ['meadow', 'street']) { await stand(at); const r = await page.evaluate(() => { const rd = realmstead.renderer; __D.shot(); const a = __D.shot(), a2 = __D.shot(); rd.setOpaqueSort((x, y) => y.id - x.id); const b = __D.shot(); rd.setOpaqueSort(__E('ordSort')); return { same: __D.apart(a, a2), turned: __D.apart(a, b) }; });
    console.log(at, J(r)); assert.ok(r.turned.share <= r.same.share + 0.002, 'the same picture whichever way it is drawn: ' + at + ' ' + J(r)); }
});

test('drawn in that order a picture takes at least an eighth less than in three.js\'s own', { timeout: 300000 }, async () => {
  for (const at of ['meadow', 'street']) { await stand(at, 0.35); const r = await page.evaluate(() => { const rd = realmstead.renderer; __D.ms(2); const a = __D.ms(); rd.setOpaqueSort(null); const b = __D.ms(); rd.setOpaqueSort(__E('ordSort')); return { now: Math.round(a), was: Math.round(b) }; });
    console.log(at, J(r)); assert.ok(r.now < r.was * 0.875, 'quicker: ' + at + ' ' + J(r)); }
});

test('a lamp that is out, or too far off to reach a dot, is passed over, and nothing looks different for it', { timeout: 240000 }, async () => {
  const src = await page.evaluate(() => THREE.ShaderChunk.lights_fragment_begin);
  assert.match(src, /if\s*\(\s*pointLight\.color/, 'a lamp is looked at before it is worked out');
  await stand('meadow', 0.5);
  const r = await page.evaluate(() => { const R = realmstead, E = __E, P = R.player, chunk = THREE.ShaderChunk.lights_fragment_begin;
    // the same clay, its lamps all worked out and every shadow asked for, as before
    const all = chunk.replace(/if\s*\(\s*pointLight\.color[^{]*\{/, '{').replace(/#define LIT\(v\)[^\n]*/g, '#define LIT(v) true');
    const mk = f => { const m = E('toonMat')({ color: '#8f8a7d', side: THREE.DoubleSide }); m.onBeforeCompile = sh => { E('clayShader')(sh); if (f) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', f); }; m.customProgramCacheKey = () => 'dots' + (f ? 1 : 0); return m; };
    // bumps of every slant, over 34 m of ground round you: past the reach of the lantern (11 m) and of the fires (14)
    const g = new THREE.PlaneGeometry(34, 34, 60, 60).rotateX(-Math.PI / 2), A = g.attributes.position; for (let i = 0; i < A.count; i++) A.setY(i, 1.1 * Math.sin(A.getX(i) * 1.3) * Math.cos(A.getZ(i) * 1.1)); g.computeVertexNormals(); g.userData.clay = g;
    const M = new THREE.Mesh(g, mk(null)); M.receiveShadow = M.castShadow = true; M.position.set(P.x, P.y - 0.4, P.z); R.scene.add(M); const out = {};
    for (const [name, t] of [['night', 0.75], ['noon', 0.25], ['evening', 0.47]]) { __D.clear(t); __pump(4, 16.7); E('fireLights').forEach((l, i) => { l.intensity = name === 'noon' ? 0 : 2.5; l.position.set(P.x + 5 - i * 5, P.y + 1.5, P.z - 9 + i * 3); }); R.scene.updateMatrixWorld(); R.renderer.shadowMap.needsUpdate = true; M.material = mk(null); __D.shot(); const a = __D.shot(); M.material = mk(all); __D.shot(); const b = __D.shot(); let hi = 0; for (let i = 0; i < a.d.length; i += 4) hi = Math.max(hi, a.d[i]); out[name] = { ...__D.apart(a, b, 1), hi }; }
    R.scene.remove(M); __D.clear(0.25); __pump(4, 16.7); return out; });
  console.log(J(r)); for (const k in r) { assert.ok(r[k].hi > 60, 'something is lit: ' + k + ' ' + J(r)); assert.ok(r[k].share < 0.0005 && r[k].most <= 3, 'the same light: ' + k + ' ' + J(r[k])); }
});

test('the grain of every surface is looked up in a small picture of chance, and is what its sums say', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, rd = R.renderer, T = E('TEXU').tZ; if (!T) return { none: true };
    const tx = T.value, D = tx.image.data, N = tx.image.width, H = tx.image.height, ch = D.length / (N * H), at = (i, j) => D[((((j % H) + H) % H) * N + (((i % N) + N) % N)) * ch] / 255;
    const pts = []; for (let k = 0; k < 256; k++) { const m = [0.7, 9, 300, 24000][k & 3]; pts.push([(Math.sin(k * 12.9) * 43758.5 % 1) * m, (Math.sin(k * 78.2 + 1) * 23421.6 % 1) * m]); }
    const src = E('SURF_PARS'), fn = src.slice(src.indexOf('float vnz('), src.indexOf('\n', src.indexOf('float vnz('))), q = new Float32Array(256 * 4); pts.forEach((p, k) => { q[k * 4] = p[0]; q[k * 4 + 1] = p[1]; }); const pt = new THREE.DataTexture(q, 256, 1, THREE.RGBAFormat, THREE.FloatType); pt.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({ uniforms: { tZ: T, tP: { value: pt } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy*2.0,0.0,1.0); }', fragmentShader: 'precision highp float; precision highp sampler2D; uniform sampler2D tZ,tP; ' + fn + ' void main(){ vec2 p=texelFetch(tP,ivec2(int(gl_FragCoord.x),0),0).xy; gl_FragColor=vec4(vnz(p)); }' });
    const rt = new THREE.WebGLRenderTarget(256, 1, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), sc = new THREE.Scene(); const ms = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); ms.frustumCulled = false; sc.add(ms); rd.setRenderTarget(rt); rd.render(sc, new THREE.Camera()); const o = new Float32Array(256 * 4); rd.readRenderTargetPixels(rt, 0, 0, 256, 1, o); rd.setRenderTarget(null);
    let worst = 0; pts.forEach((p, k) => { const x = Math.fround(p[0]), y = Math.fround(p[1]), i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const v = (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g; worst = Math.max(worst, Math.abs(v - o[k * 4])); });
    let s = 0, s2 = 0, cx = 0, cy = 0, n = 0; for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const v = at(i, j); s += v; s2 += v * v; n++; } const m = s / n, sd = Math.sqrt(s2 / n - m * m); for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const v = at(i, j) - m; cx += v * (at(i + 1, j) - m); cy += v * (at(i, j + 1) - m); }
    return { worst: +worst.toFixed(4), mean: +m.toFixed(3), sd: +sd.toFixed(3), cx: +(cx / n / sd / sd).toFixed(3), cy: +(cy / n / sd / sd).toFixed(3), N, H }; });
  console.log(J(r)); assert.ok(!r.none, 'there is such a picture'); assert.ok(r.worst < 0.008, 'as its sums say, near and 24 km off: ' + J(r));
  assert.ok(Math.abs(r.mean - 0.5) < 0.02 && Math.abs(r.sd - 0.2887) < 0.01 && Math.abs(r.cx) < 0.03 && Math.abs(r.cy) < 0.03, 'chance, evenly spread, no neighbour like the next: ' + J(r));
});

test('a blade\'s clear dots are let go before anything else about them is worked out', async () => {
  const r = await page.evaluate(() => { const E = __E, of = m => { const sh = { uniforms: {}, vertexShader: THREE.ShaderLib.phong.vertexShader, fragmentShader: THREE.ShaderLib.phong.fragmentShader }; m.onBeforeCompile(sh); const s = sh.fragmentShader, b = s.slice(s.lastIndexOf('void main() {')); return { cut: b.indexOf('discard'), grain: b.indexOf('vnz(') }; }; return { grass: of(E('MDW').blocks[0].mesh.material), leaf: of(E('floraMat')) }; });
  console.log(J(r)); for (const k in r) { assert.ok(r[k].cut > 0, 'clear dots are let go: ' + k); assert.ok(r[k].grain < 0 || r[k].cut < r[k].grain, 'and first: ' + k + ' ' + J(r[k])); }
});

test('on the coarser pictures only the tufts that show are drawn, as evenly spread, and a finer one adds to them', { timeout: 120000 }, async () => {
  await stand('meadow');
  const r = await page.evaluate(() => { const R = realmstead, E = __E, M = E('MDW'), out = {}; let was = null;
    for (const l of [4, 2, 0]) { R.QUAL.lvl = l; R.QUAL.easy = R.QUAL.slow = R.QUAL.chk = 0; R.applyQuality(); __pump(2, 16.7); const K = M.U.uK.value, at = new Set(), cell = {}; let sent = 0, all = 0; for (const b of M.blocks) { const n = Math.min(b.mesh.geometry.instanceCount, b.n); sent += n; for (let q = 0; q < b.n; q++) { const o = (b.k0 + q) * 4; if (!(M.p4[o + 3] > 0)) continue; all++; const k = Math.floor(M.p4[o] / 4) + ',' + Math.floor(M.p4[o + 2] / 4), c = cell[k] || (cell[k] = [0, 0]); c[1]++; if (q < n) { c[0]++; at.add(M.p4[o] + ',' + M.p4[o + 2]); } } }
      const sh = Object.values(cell).filter(c => c[1] >= 40).map(c => c[0] / c[1]), mean = sh.reduce((a, b) => a + b, 0) / sh.length, sd = Math.sqrt(sh.reduce((a, b) => a + (b - mean) ** 2, 0) / sh.length); let kept = 0; if (was) for (const q of was) if (at.has(q)) kept++;
      out['l' + l] = { K, sent: +(sent / M.n).toFixed(3), shown: +(at.size / all).toFixed(3), mean: +mean.toFixed(3), sd: +sd.toFixed(3), patches: sh.length, kept: was ? +(kept / was.size).toFixed(3) : 1 }; was = at; }
    R.QUAL.lvl = 4; R.applyQuality(); __pump(2, 16.7); return out; });
  for (const k in r) { const q = r[k]; console.log(k, J(q)); assert.ok(q.sent <= q.K + 0.01, 'no more sent than show: ' + k + J(q)); assert.ok(Math.abs(q.shown - q.K) < 0.05, 'the share asked for: ' + k + J(q)); assert.ok(q.patches > 40 && q.sd < 0.075, 'spread evenly over every four metres: ' + k + J(q)); assert.equal(q.kept, 1, 'none goes when more come: ' + k + J(q)); }
});

// (edits173) in one span from first to last: an Apple card has the next span under way before the last is done, and three added up counted that twice
test('one picture in twenty is timed on the card itself, whole, in one span; every fifth of them part by part', { timeout: 240000 }, async () => {
  await stand('meadow');
  // software drawing has no clock of its own, so one is put in its place: as strict as the real one (one span at a time, begun and ended in turn, read only when done), each span timed by waiting for its drawing
  const r = await page.evaluate(async () => {
    const R = realmstead, C = R.CLK, Q = R.QUAL, gl = R.renderer.getContext(), T = 0x88BF, was = {}, bad = [], live = new Set(), px = new Uint8Array(4); let open = null, wait = 0, made = 0;
    const done = () => { const f = gl.getParameter(gl.FRAMEBUFFER_BINDING), d = f && gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (!f || d === gl.FRAMEBUFFER_COMPLETE) { const ty = f ? gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE) : gl.UNSIGNED_BYTE; gl.readPixels(0, 0, 1, 1, gl.RGBA, ty, ty === gl.UNSIGNED_BYTE ? px : ty === gl.HALF_FLOAT ? new Uint16Array(4) : new Float32Array(4)); } };
    const mock = { getExtension: n => n === 'EXT_disjoint_timer_query_webgl2' ? { TIME_ELAPSED_EXT: T, QUERY_COUNTER_BITS_EXT: 0x8864, GPU_DISJOINT_EXT: 0x8FBB } : was.getExtension(n), getQuery: (t, p) => t === T && p === 0x8864 ? 64 : was.getQuery(t, p), getParameter: p => p === 0x8FBB ? false : was.getParameter(p),
      createQuery: () => { const q = { n: ++made }; live.add(q); return q; }, deleteQuery: q => { if (!live.delete(q)) bad.push('let go twice'); }, beginQuery: (t, q) => { if (t !== T || open) bad.push('begun inside another'); if (q.t0 !== undefined) bad.push('begun twice'); done(); open = q; q.t0 = performance.now(); },
      endQuery: t => { if (!open) return bad.push('ended without a beginning'); done(); open.ms = performance.now() - open.t0; open.at = ++wait; open = null; }, getQueryParameter: (q, p) => { if (p === gl.QUERY_RESULT_AVAILABLE) { q.asked = (q.asked || 0) + 1; return q.ms !== undefined && q.asked > 2; } if (!(q.ms !== undefined)) bad.push('read before it was done'); return Math.round(q.ms * 1e6); } };
    for (const k in mock) { was[k] = gl[k].bind(gl); gl[k] = mock[k]; }
    const nb = window.__noBench; window.__noBench = false; window.__noDraw = false; C.e = undefined; C.on = false; C.seen = C.n = 0; C.f = C.live = C.cur = null; C.pa = null; C.fn = 0; Q.lvl = 4; R.applyQuality(); let n = 0, atOnce = 0, fine = null, spans = 0;
    try { for (; n < 130 && C.seen < 4; n++) { Q.slow = Q.easy = Q.clock = 0; R.renderer.shadowMap.needsUpdate = n % 42 < 21; __pump(1, 16.7); atOnce = Math.max(atOnce, live.size); } spans = made;
      // (edits170) the fifth part by part: shadows, scene, water, glow, air, film, gathering, showing
      for (let k = 0; k < 40 && !C.pa; k++) { Q.slow = Q.easy = Q.clock = 0; __pump(1, 16.7); } fine = { pa: C.pa && C.pa.map(v => +v.toFixed(1)), seen: C.seen }; } finally { window.__noBench = nb; window.__noDraw = true; for (const k in mock) delete gl[k]; }
    const o = { n, seen: C.seen, m: C.m.map(v => +v.toFixed(1)), s: C.s.map(v => +v.toFixed(1)), ms: +C.ms.toFixed(1), on: C.on, spans, made, left: live.size, atOnce, open: !!open, bad: bad.slice(0, 4), scene: R.POST.on, fine }; C.on = false; C.e = undefined; C.live = C.f = C.cur = null; C.ms = 0; return o; });
  console.log(J(r)); assert.deepEqual(r.bad, [], 'spans begun, ended and read in their turn'); assert.ok(!r.open && r.left <= 4 && r.atOnce <= 4, 'one picture at a time, none left over: ' + J(r));
  assert.ok(r.on && r.seen >= 4 && r.n >= 60 && r.n <= 110, 'one picture in twenty: ' + J(r)); assert.equal(r.spans, r.seen, 'in one span each: ' + J(r));
  assert.ok(r.m.length + r.s.length === r.seen && r.m.concat(r.s).every(v => v > 0) && r.ms >= Math.min(...r.m, ...r.s) && r.ms <= Math.max(...r.m, ...r.s), 'and a picture\'s time from them: ' + J(r));
  assert.ok(r.fine.pa && r.fine.pa.length === 8 && r.fine.pa.every(v => v >= 0) && r.fine.pa[1] > 0 && r.fine.pa[5] > 0 && r.fine.pa[6] > 0 && r.fine.pa[7] > 0, 'every fifth of them part by part: ' + J(r)); assert.equal(r.fine.seen, r.seen, 'which says nothing of a whole picture (it is slowed by being cut up)');
});

test('no errors', () => { assert.deepEqual(errors, []); });
