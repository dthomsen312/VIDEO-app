// Lamps, and the light they throw (edits176). The owner, 29 December: "There's no light coming from light bulbs. They don't look real. I just want you to
// add a lot more reality to the game. Lights should emit a colored light." A lamp was a pale box between four sticks; the wall it hung on and the ground
// under it were as dark as if it were not there, and your own lantern flooded a whole house front with one flat yellow.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/lamps.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, P = R.player, V = new THREE.Vector3(), U = window.__U = {}; R.INTRO.on = false; __pump(5);
    // an hour of a clear day
    U.sky = h => { R.setTime(Math.floor(R.time) + ((h + 18) % 24) / 24); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
    U.stand = (x, z, h) => { for (let k = 0; k < 6; k++) { U.sky(h); Object.assign(P, { x, z, y: R.groundAt(x, z) + 0.05, vx: 0, vy: 0, vz: 0, hp: 100, food: 90 }); __pump(4, 33); } };
    // the lamps on the walls of a town's homes: {h, lx, y, lz} in the home's own frame (their glass is the town's lit glass)
    U.doors = c => { const G = c.mesh && c.mesh.children.find(o => o.isMesh && o.material && o.material.type === 'MeshBasicMaterial'), out = []; if (!G) return out; const a = G.geometry.attributes.position;
      for (const h of c.houses) { if (h.kind !== 'house') continue; const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0); let n = 0, X = 0, Y = 0, Z = 0;
        for (let i = 0; i < a.count; i++) { const dx = a.getX(i) - h.x, dz = a.getZ(i) - h.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs, y = a.getY(i) - h.y; if (lz > h.d / 2 && lz < h.d / 2 + 0.5 && Math.abs(lx) < h.w / 2 && y > 1.7 && y < 2.8) { n++; X += lx; Y += y; Z += lz; } }
        if (n) out.push({ h, lx: X / n, y: Y / n, lz: Z / n }); } return out; };
    U.W = (h, lx, lz) => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0); return [h.x + lx * cs + lz * sn, h.z - lx * sn + lz * cs]; };
    // the colour a camera at a sees at b, as light (0 to 1): the mean of the middle of a small picture
    U.see = (a, b) => { const gl = R.renderer.getContext(), C = R.camera.clone(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, n = 24, px = new Uint8Array(n * n * 4); C.position.set(...a); C.up.set(0, 1, Math.abs(a[0] - b[0]) + Math.abs(a[2] - b[2]) < 0.01 ? 1e-3 : 0); C.lookAt(...b); C.fov = 30; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
      R.renderer.setRenderTarget(null); R.renderer.clear(true, true, true); R.renderer.render(R.scene, C); gl.readPixels((W - n) >> 1, (H - n) >> 1, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px); const s = [0, 0, 0]; for (let i = 0; i < n * n; i++) for (let k = 0; k < 3; k++) s[k] += (px[i * 4 + k] / 255) ** 2; return s.map(v => +(v / n / n).toFixed(5)); };
    U.c = R.cities.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).find(c => c.houses.length > 14); U.stand(U.c.x + 5, U.c.z + 5, 12); for (let k = 0; k < 400 && !(U.c.mesh && U.doors(U.c).length); k++) __pump(4, 33);
  });
});
after(async () => { if (browser) await browser.close(); });

test('after dark a lamp by a door lights its wall and the ground before it, in amber; by day it throws nothing', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, R = realmstead, out = []; for (const q of U.doors(U.c).slice(0, 3)) { const [ox, oz] = U.W(q.h, q.lx, q.lz + 9), [gx, gz] = U.W(q.h, q.lx, q.lz + 0.9), [wx, wz] = U.W(q.h, q.lx - 0.62, q.h.d / 2), [ex, ez] = U.W(q.h, q.lx - 0.62, q.h.d / 2 + 1.3), g = R.groundAt(gx, gz), o = {};
      for (const [k, h] of [['night', 0], ['day', 12]]) { U.stand(ox, oz, h); o[k] = { ground: U.see([gx, g + 1.3, gz], [gx, g, gz]), wall: U.see([ex, q.h.y + q.y - 0.35, ez], [wx, q.h.y + q.y - 0.35, wz]) }; } out.push(o); } return out; });
  console.log('# by a door', J(r)); assert.ok(r.length >= 2, 'lamps by doors: ' + r.length);
  const lum = c => c[0] * 0.28 + c[1] * 0.62 + c[2] * 0.1;
  // (in full sun the day's own light is warm: there the lamp's need only be warmer than that)
  for (const o of r) for (const k of ['ground', 'wall']) { const n = o.night[k], d = o.day[k]; assert.ok(n[0] > n[2] * 1.7 && n[0] / n[2] > (lum(d) > 0.35 ? 1.1 : 1.28) * d[0] / d[2], k + ' by a lamp is not amber at night: ' + J(n) + ', by day ' + J(d)); assert.ok(lum(n) > 0.012, k + ' by a lamp is dark: ' + J(n)); }
});

test('its light does not pass through the house: behind it the night is as blue as ever', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, R = realmstead, E = __E, M = E('typeof LMP==="undefined"?null:LMP'); if (!M) return null; const out = { in: 0, bad: [], n: 0, lit: 0 }; U.stand(U.c.x + 5, U.c.z + 5, 0); __pump(30, 33);
    // the map of light, read as a surface reads it: how much light lies on a place
    const A = M.tex.image.data, hf = h => { const e = h >> 10 & 31, m = h & 1023; return (h & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : 0); }, at = (x, z) => hf(A[(((Math.floor(z * 2) % 256) + 256) % 256 * 256 + ((Math.floor(x * 2) % 256) + 256) % 256) * 4]);
    for (const h of U.c.houses) { if (h.kind !== 'house' || Math.hypot(h.x - U.c.x, h.z - U.c.z) > 45) continue; out.n++; for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) { const p = U.W(h, a * (h.w / 2 - 1.3), b * (h.d / 2 - 1.3)); if (at(...p) > 0.02) out.bad.push([+h.x.toFixed(0), +h.z.toFixed(0), a, b, +at(...p).toFixed(2)]); } }
    for (const q of U.doors(U.c)) if (Math.hypot(q.h.x - U.c.x, q.h.z - U.c.z) < 45) { const p = U.W(q.h, q.lx, q.lz + 0.8); if (at(...p) > 3) out.lit++; } return out; });
  console.log('# through walls', J(r)); assert.ok(r, 'there is no map of light'); assert.ok(r.n >= 6 && r.lit >= 2, J(r)); assert.ok(r.bad.length <= 4 && r.bad.every(b => b[4] < 1), 'light inside houses, from lamps in the street (of 25 places in each home, a breath of it at two at most): ' + J(r.bad));
});

test('a lamp is a lantern: clean glass in an iron frame, and behind the glass a candle or a burner with its wick', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, R = realmstead, ray = new THREE.Raycaster(), out = []; U.stand(U.c.x + 5, U.c.z + 5, 12); U.c.mesh.updateMatrixWorld(true); const T = U.c.mesh.children.filter(o => o.isMesh);
    for (const q of U.doors(U.c).slice(0, 5)) { const [ax, az] = U.W(q.h, q.lx, q.lz + 1), [bx, bz] = U.W(q.h, q.lx, q.lz), y = q.h.y + q.y - 0.1; ray.set(new THREE.Vector3(ax, y, az), new THREE.Vector3(bx - ax, 0, bz - az).normalize()); ray.far = 1.12; const L = ray.intersectObjects(T, false); const g = L.findIndex(o => o.object.material.type === 'MeshBasicMaterial'); out.push({ glass: g >= 0, see: L[g] && L[g].object.material.transparent, in: L.slice(g + 1).some(o => o.object.material.type !== 'MeshBasicMaterial' && Math.abs(o.distance - 1) < 0.08) }); }
    return out; });
  console.log('# lanterns', J(r)); assert.ok(r.length >= 3); for (const o of r) assert.ok(o.glass && o.see && o.in, 'a lamp is not a lantern with something to burn in it: ' + J(o));
});

test('the lamps are lit one after another at dusk, all through the night, and are out by day; every page the same', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, E = __E, M = E('typeof LMP==="undefined"?null:LMP'); if (!M) return null; const f = E('lampOn'), out = {}; for (const h of [12, 17, 18.6, 18.8, 19, 19.2, 20, 0, 4]) { U.sky(h); const e = E('sunElev')(); const L = M.list.filter(l => l.k < 2); out[h] = [L.filter(l => f(l.sd, e) > 0.5).length, L.length]; }
    U.stand(U.c.x + 5, U.c.z + 5, 0); const night = E('LSPR').M.visible && E('LSPR').n; U.stand(U.c.x + 5, U.c.z + 5, 12); __pump(30, 33); out.flames = [night, E('LSPR').M.visible ? E('LSPR').n : 0, E('LMP').U.k.value.x]; out.seed = M.list.filter(l => l.k < 2).every(l => l.sd >= 0 && l.sd <= 1); return out; });
  console.log('# lit', J(r)); assert.ok(r, 'the lamps do not know when to be lit'); const n = r[0][1]; assert.ok(n >= 5, J(r));
  assert.equal(r[12][0], 0); assert.equal(r[17][0], 0); for (const h of [20, 0, 4]) assert.equal(r[h][0], r[h][1], 'at ' + h); const some = [18.6, 18.8, 19, 19.2].filter(h => r[h][0] > 0 && r[h][0] < r[h][1]); assert.ok(some.length >= 1, 'all at one moment: ' + J(r)); assert.ok(r.flames[0] > 5 && r.flames[1] === 0 && r.flames[2] === 0, 'flames by night, by day, and the light by day: ' + J(r.flames)); assert.ok(r.seed);
});

test('your own lantern lights what is near you and lets the rest of a room be: four metres off, less than a quarter of its light at one', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, R = realmstead, E = __E, l = E('lantern'); U.stand(U.c.x + 5, U.c.z + 5, 0); const S = new THREE.Scene(), q = l.clone(); q.decay = l.decay; q.distance = l.distance; q.intensity = 1; q.position.set(0, 0, 0); q.color.set(0xffffff); S.add(q); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshPhongMaterial({ color: 0x808080, specular: 0, shininess: 0 })); S.add(m); const C = new THREE.PerspectiveCamera(20, 1, 0.01, 50), gl = R.renderer.getContext(), at = d => { m.position.set(0, 0, -d); C.position.set(0, 0, -d + 0.4); C.lookAt(0, 0, -d); C.updateMatrixWorld(); R.renderer.setRenderTarget(null); R.renderer.clear(true, true, true); R.renderer.render(S, C); const p = new Uint8Array(4); gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return p[0]; };
    return { one: at(1), two: at(2), four: at(4), I: l.intensity, h: l.position.y - R.player.y }; });
  console.log('# lantern', J(r)); assert.ok(r.one > 20 && r.I > 0, J(r)); assert.ok(r.four < r.one * 0.25, 'it floods: ' + J(r)); assert.ok(r.two > r.one * 0.25, 'it is no use: ' + J(r)); assert.ok(r.h < 1.7, 'it is not in your hand: ' + r.h);
});

test('in a tavern after dark a flame stands on every candle that is drawn, and those near you light the room', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, R = realmstead, E = __E, P = R.player, h = R.cities.flatMap(c => c.houses).filter(h => h.shop === 'tavern').sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (E('typeof LMP==="undefined"')) return null; const out = {}; for (const [k, hr] of [['night', 0], ['day', 12]]) { for (let i = 0; i < 40; i++) { U.sky(hr); const p = U.W(h, 0, 1.6); Object.assign(P, { x: p[0], z: p[1], y: h.y + 0.1, vx: 0, vy: 0, vz: 0, hp: 100, food: 90 }); __pump(2, 33); } const B = E('LSPR').b.array, n = E('LSPR').M.visible ? E('LSPR').n : 0; let fl = 0; for (let i = 0; i < n; i++) if (B[i * 4] > 0.5 && B[i * 4 + 2] < 0.5) fl++; out[k] = { in: !!P.inHouse, candles: E('FURN').q.candle.length, flames: fl, light: E('LMP').U.n.value.x > 0.5 ? E('LMP').U.own.value.filter(v => v.w > 0.02).length : 0 }; } return out; });
  console.log('# tavern', J(r)); assert.ok(r, 'no flames'); assert.ok(r.night.in && r.night.candles >= 4, J(r)); assert.ok(r.night.flames >= r.night.candles && r.night.light >= 3, 'after dark: ' + J(r.night)); assert.ok(r.day.flames === 0 && r.day.light === 0, 'by day: ' + J(r.day));
});

test('it costs little: no more real lights than before, no shader with more than 16 pictures, and nothing is sent to the card while nothing changes', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, R = realmstead, E = __E, gl = R.renderer.getContext(); let pts = 0; R.scene.traverse(o => { if (o.isPointLight || o.isSpotLight) pts++; }); const out = { pts, max: 0, over: [], n: 0 };
    U.stand(U.c.x + 5, U.c.z + 5, 0); R.renderer.render(R.scene, R.camera); for (const p of R.renderer.info.programs) { const g = p.program; let n = 0; for (let i = 0, k = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i < k; i++) { const u = gl.getActiveUniform(g, i); if ([gl.SAMPLER_2D, gl.SAMPLER_CUBE, gl.SAMPLER_3D, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_2D_SHADOW, gl.INT_SAMPLER_2D, gl.UNSIGNED_INT_SAMPLER_2D, gl.SAMPLER_2D_ARRAY_SHADOW].includes(u.type)) n += u.size; } out.n++; out.max = Math.max(out.max, n); if (n > 16) out.over.push([p.name, n]); }
    const M = E('typeof LMP==="undefined"?null:LMP'); if (!M) return out; for (let i = 0; i < 200 && M.todo; i++) __pump(1, 16); __pump(60, 16); const S = E('LSPR'), all = () => M.sent + S.sent, f0 = all(); __pump(60, 16); out.still = all() - f0; const s0 = M.sent; const P = R.player; for (let i = 0; i < 40; i++) { P.x += 0.25; P.y = R.groundAt(P.x, P.z) + 0.05; __pump(1, 16); } out.walk = M.sent - s0; U.stand(U.c.x + 5, U.c.z + 5, 12); __pump(30, 16); const s1 = M.sent; for (let i = 0; i < 40; i++) { P.x += 0.25; P.y = R.groundAt(P.x, P.z) + 0.05; __pump(1, 16); } out.day = M.sent - s1; return out; });
  console.log('# cost', J(r)); assert.ok(r.pts <= 5, 'real lights: ' + r.pts); assert.deepEqual(r.over, []); assert.ok(r.still === 0, 'sent while nothing changes: ' + r.still); assert.ok(r.walk < 400000, 'sent over ten metres: ' + r.walk); assert.ok(r.day === 0, 'sent by day: ' + r.day);
});

// (30 December) At midnight the wall beside a tavern's door was brighter than at noon, and hardly darker four metres on
test('a lamp makes a pool of light: at midnight no wall is as bright as at noon, and four metres from the lamp it is dim', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const U = __U, R = realmstead, E = __E, P = R.player, PO = R.POST, Q = R.QUAL, rd = R.renderer, c = U.c, out = []; Q.block = Q.wait = 1e9; Q.lvl = 3; Q.easy = Q.slow = Q.chk = 0; R.applyQuality(); E('CAMV').always = true; R.cam.dist = 0.01; E('streetTick=()=>{}'); R.LOOK.fire = 0;   // (the lamps alone: some fronts look on a realm's great fire)
    Object.defineProperty(R.PAINTU.cloud.value, 'z', { get: () => 0, set() {}, configurable: true });
    const at = {}, run = async (n, draw) => { window.__noDraw = !draw; for (let i = 0; i < n; i++) { U.sky(at.h); Object.assign(P, { x: at.x, z: at.z, y: R.groundAt(at.x, at.z) + 0.05, vx: 0, vy: 0, vz: 0, hp: 100, food: 90 }); R.cam.yaw = P.face = at.yaw; R.cam.pitch = -0.08; __pump(1, 16.7); if (i % 10 === 0) await new Promise(r => setTimeout(r, 2)); } window.__noDraw = true; };
    const pic = () => { const w = PO.gW || PO.W, h = PO.gH || PO.H, q = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }), C = E('fxCopy'); C.uniforms.t.value = PO.h0.texture; E('fxPass')(C, q); const b = new Uint8Array(w * h * 4); rd.readRenderTargetPixels(q, 0, 0, w, h, b); q.dispose(); rd.setRenderTarget(null); return (x, y) => { const o = (Math.floor(y * h) * w + Math.floor(x * w)) * 4; return b[o] * 0.3 + b[o + 1] * 0.59 + b[o + 2] * 0.11; }; };
    const med = v => v.sort((a, b) => a - b)[v.length >> 1], D = U.doors(c), tav = E('tavernOf')(c), V = new THREE.Vector3();
    for (const q of [D.find(q => q.h === tav), ...D.filter(q => q.h !== tav && Math.hypot(q.h.x - c.x, q.h.z - c.z) < 60)].filter(Boolean).slice(0, 5)) { const h = q.h, lx = Math.max(-h.w / 2 + 1, Math.min(h.w / 2 - 1, q.lx + (q.lx > 0 ? -1.5 : 1.5))), a = U.W(h, lx, h.d / 2 + 7), b = U.W(h, lx, h.d / 2);
      Object.assign(at, { x: a[0], z: a[1], yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), h: 12 }); await run(80); await run(10, true); const pts = []; for (let x = -h.w / 2 + 0.3; x < h.w / 2 - 0.3; x += 0.2) for (let y = 0.4; y < (h.fl > 1 ? 4.6 : 2.7); y += 0.15) { const d = Math.hypot(x - q.lx, y - q.y); if (d < 0.6 || d > 5) continue; const p = U.W(h, x, h.d / 2 + 0.02); V.set(p[0], h.y + y, p[1]).project(R.camera); if (Math.abs(V.x) < 0.95 && Math.abs(V.y) < 0.95) pts.push([d, (V.x + 1) / 2, (V.y + 1) / 2]); }
      const day = pic(), dv = pts.map(p => day(p[1], p[2])); at.h = 0; await run(10); await new Promise(r => setTimeout(r, 700)); for (let k = 0; k < 60 && (k < 3 || E('LMP').todo); k++) await run(10); PO.reset = true; await run(8, true); const night = pic(), ring = (d0, d1) => { const A = pts.map((p, i) => i).filter(i => pts[i][0] >= d0 && pts[i][0] < d1), I = A.filter(i => dv[i] > 90); return I.length < 8 ? null : [Math.round(med(I.map(i => night(pts[i][1], pts[i][2])))), Math.round(med(I.map(i => dv[i])))]; };   // (lime, not timber or glass, and below the eaves)
      const near = ring(0.6, 1.5), far = ring(3.5, 5); if (near && far) out.push({ tavern: h === tav, near, far }); } return out; });
  console.log('# pools', J(r)); assert.ok(r.length >= 3, J(r));
  for (const o of r) { assert.ok(o.near[0] < o.near[1] && o.near[0] > o.near[1] * 0.4, 'beside the lamp: ' + J(o)); assert.ok(o.far[0] < o.far[1] * 0.72, 'four metres off: ' + J(o)); assert.ok(o.near[0] / o.near[1] > 1.3 * o.far[0] / o.far[1], 'no pool: ' + J(o)); }
});

test('a realm’s great fire lights the ground about it and lets the far side of the square be dim', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const U = __U, R = realmstead, E = __E, P = R.player; R.LOOK.fire = 2.5; const T = R.towers.filter(t => t.isCapital !== undefined && t.tier >= 2 && t.fuel > 0).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], out = { tier: T && T.tier }; if (!T) return out; U.stand(T.x + 6, T.z + 6, 0); __pump(20, 33); E('render')(0.016); const l = E('fireLights').slice().sort((a, b) => Math.hypot(a.position.x - T.x, a.position.z - T.z) - Math.hypot(b.position.x - T.x, b.position.z - T.z))[0]; out.d = l.distance; out.I = l.intensity;
    // what of it falls on a plate that faces it, so many metres off
    const S = new THREE.Scene(), q = l.clone(); q.decay = l.decay; q.distance = l.distance; q.intensity = 0.4; q.position.set(0, 0, 0); q.color.set(0xffffff); S.add(q); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0, shininess: 0 })); S.add(m); const C = new THREE.PerspectiveCamera(20, 1, 0.01, 50), gl = R.renderer.getContext();
    const at = d => { m.position.set(0, 0, -d); C.position.set(0, 0, -d + 0.4); C.lookAt(0, 0, -d); C.updateMatrixWorld(); R.renderer.setRenderTarget(null); R.renderer.clear(true, true, true); R.renderer.render(S, C); const p = new Uint8Array(4); gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return p[0]; };
    out.near = at(l.distance * 0.15); out.mid = at(l.distance * 0.3); out.far = at(l.distance * 0.57); return out; });
  console.log('# fire', J(r)); assert.ok(r.near > 40 && r.I > 1, J(r)); assert.ok(r.far < r.near * 0.2 && r.far > 0, 'it floods the square: ' + J(r)); assert.ok(r.mid > r.near * 0.35, 'it is no use: ' + J(r));
});

test('no errors', async () => { assert.deepEqual(errors, []); });
