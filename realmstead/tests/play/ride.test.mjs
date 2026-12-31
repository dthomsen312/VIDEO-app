// On horseback, and the mouse (edits217; the owner's recording of 31 December, riding to a town): the horse's legs went on galloping in the air whenever it
// jumped, so that it seemed to float over the meadow; the mouse's pointer lay on the picture all the while, for the game had not caught the mouse again;
// "Treasure convoy ... nearby" stood there three times within eight seconds.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/ride.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', T = { timeout: 200000 };
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [], J = JSON.stringify;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => __E('BEASTS.ready'))) break; await sleep(250); }
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, P = R.player, v = new THREE.Vector3(); __pump(5); R.INTRO.on = false; const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; R.setTime(Math.floor(R.time) + 0.2);
    window.__R = {
      // flat open land without water or town for 60 m ahead of (x,z)
      way(x, z, yaw) { let lo = 1e9, hi = -1e9; for (let d = 0; d <= 60; d += 4) { const a = x + Math.sin(yaw) * d, b = z + Math.cos(yaw) * d, g = R.groundAt(a, b); if (g < 1.2 || R.cityOf(a, b, 12)) return 99; lo = Math.min(lo, g); hi = Math.max(hi, g); } return hi - lo; },
      mount() { const m = R.spawnAnimal('horse', P.x + 2, P.z + 1, { tamed: true, owner: P.uid }); m.y = R.groundAt(m.x, m.z); P.riding = m; m.ridden = true; __R.m = m; return m; },
      // of each foot the lowest points of its skin
      soles(m) { const B = m.rig.beast, h = E('BEASTS').meta[B.k], g = B.mesh.geometry, pos = g.attributes.position, sj = g.attributes.skinIndex, sw = g.attributes.skinWeight; return ['FFB_L', 'FFB_R', 'FF_L', 'FF_R'].map(n => { const b = h.names.indexOf(n), L = []; for (let i = 0; i < pos.count; i++) { let s = 0; for (let c = 0; c < 4; c++) if (sj.array[i * 4 + c] === b) s += sw.array[i * 4 + c] / 255; if (s > 0.6) L.push(i); } const inv = B.mesh.skeleton.boneInverses[b]; return { b: B.bones[b], q: L.map(i => { v.fromBufferAttribute(pos, i).applyMatrix4(inv); return [v.x, v.y, v.z]; }) }; }); },
      // each foot: over the land, over the horse's own level, ahead of its middle (hind left, hind right, fore left, fore right)
      feet(m) { m.rig.g.updateMatrixWorld(true); const s = Math.sin(m.rig.g.rotation.y), c = Math.cos(m.rig.g.rotation.y); return __R.F.map(f => { let y = 1e9, o = null; for (const p of f.q) { v.set(p[0], p[1], p[2]).applyMatrix4(f.b.matrixWorld); if (v.y < y) { y = v.y; o = [v.x, v.z]; } } return { land: y - R.groundAt(o[0], o[1]), up: y - m.y, ahead: (o[0] - m.x) * s + (o[1] - m.z) * c }; }); }
    };
    let best = [99]; for (let i = 0; i < 700; i++) { const a = i * 2.39996, r = 10 + i * 0.7, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, k = i % 16 * 0.3927, d = __R.way(x, z, k); if (d < best[0]) best = [d, x, z, k]; }
    Object.assign(P, { x: best[1], z: best[2], y: R.groundAt(best[1], best[2]), vx: 0, vy: 0, vz: 0, lpx: undefined }); P.peakY = P.y; R.cam.yaw = best[3]; __R.flat = best;
  });
});
after(async () => { if (browser) await browser.close(); });

test('a ridden horse jumps as horses do: off its hind legs, its forelegs folded at the top, down on its forefeet', T, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, P = R.player, K = R.keys, wait = ms => new Promise(r => setTimeout(r, ms)), m = __R.mount(); for (let i = 0; i < 60 && !m.rig.beast; i++) { __pump(1, 16.7); await wait(4); } for (let i = 0; i < 90; i++) { __pump(1, 16.7); if (i % 8 === 0) await wait(2); } __R.F = __R.soles(m);
    const out = { flat: +__R.flat[0].toFixed(1), jumps: [] }; K.KeyW = K.ShiftLeft = true; for (let i = 0; i < 40; i++) __pump(1, 16.7);
    for (let j = 0; j < 2; j++) { K.Space = true; const L = []; let air = false, land = 0; for (let i = 0; i < 90; i++) { P.food = P.hp = 100; __pump(1, 16.7); K.Space = false; const h = m.y - R.groundAt(m.x, m.z); if (h > 0.02) air = true; else if (air) { if (++land > 24) break; } L.push({ h, vy: P.vy, air: h > 0.02, f: __R.feet(m) }); } out.jumps.push(L); for (let i = 0; i < 30; i++) __pump(1, 16.7); }
    K.KeyW = K.ShiftLeft = false; out.speed = Math.hypot(P.vx, P.vz); return out; });
  for (const L of r.jumps) { const A = L.filter(q => q.air), top = A.filter(q => Math.abs(q.vy) < 1.5), up = A.slice(1, 4), dn = A.slice(-2), n = x => +x.toFixed(2), after = L.slice(L.lastIndexOf(A[A.length - 1]) + 14), s = { frames: A.length, high: n(Math.max(...A.map(q => q.h))), top: top.map(q => q.f.map(f => n(f.up))), off: up.map(q => q.f.map(f => [n(f.up), n(f.ahead)])), down: dn.map(q => q.f.map(f => [n(f.up), n(f.ahead)])), under: n(Math.min(...L.flatMap(q => q.f.map(f => f.land)))), after: n(Math.max(...after.map(q => Math.min(...q.f.map(f => f.land))))) }; console.log(J(s));
    assert.ok(A.length > 20 && s.high > 0.8 && top.length > 2, 'it jumped: ' + J(s));
    for (const q of top) { assert.ok(q.f[2].up > 0.42 && q.f[3].up > 0.42 && Math.abs(q.f[2].up - q.f[3].up) < 0.22, 'both forelegs folded at the top'); assert.ok(q.f[0].up > 0.2 && q.f[1].up > 0.2 && Math.abs(q.f[0].up - q.f[1].up) < 0.25, 'the hind legs drawn up after them'); }
    assert.ok(up.every(q => Math.min(q.f[0].ahead, q.f[1].ahead) < -0.75), 'it pushes off with its hind legs');
    assert.ok(dn.every(q => Math.max(q.f[2].ahead, q.f[3].ahead) > 0.8 && Math.min(q.f[2].up, q.f[3].up) < Math.min(q.f[0].up, q.f[1].up)), 'it comes down on its forefeet, held out before it');
    assert.ok(s.under > -0.1, 'no foot goes into the ground'); assert.ok(s.after < 0.1, 'and gallops on'); }
  assert.deepEqual(errors, []);
});

test('the first key you press catches the mouse again, and its pointer is not on the picture while you play', T, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, wait = ms => new Promise(r => setTimeout(r, ms)), cvs = R.renderer ? R.renderer.domElement : document.querySelector('canvas'), out = {}, E = __E, cur = () => getComputedStyle(cvs).cursor, key = (c, t) => window.dispatchEvent(new KeyboardEvent(t || 'keydown', { code: c, key: c, bubbles: true })), step = async () => { __pump(2, 16.7); await wait(30); __pump(8, 16.7); };
    E('dismount()'); R.cam.yaw = 0; cvs.requestPointerLock(); await step(); out.caught = [!!document.pointerLockElement, cur()];
    document.exitPointerLock(); await step(); out.lost = !!document.pointerLockElement; key('KeyW'); await step(); key('KeyW', 'keyup'); out.back = [!!document.pointerLockElement, cur()];
    // a panel takes the mouse and shows its pointer; closed, the game has it again
    key('KeyM'); await step(); out.map = [!!document.pointerLockElement, cur()]; key('KeyM'); await step(); out.after = [!!document.pointerLockElement, cur()];
    // a browser that will not give the mouse: moving it over the picture turns the view all the same
    document.exitPointerLock(); await step(); const was = Element.prototype.requestPointerLock; Element.prototype.requestPointerLock = function () { setTimeout(() => document.dispatchEvent(new Event('pointerlockerror')), 0); return Promise.reject(new Error('no')); };
    key('KeyW'); await step(); key('KeyW', 'keyup'); const y0 = R.cam.yaw; window.dispatchEvent(new MouseEvent('mousemove', { movementX: 100, movementY: 0, bubbles: true })); out.turned = R.cam.yaw - y0; out.none = cur(); Element.prototype.requestPointerLock = was; await wait(600); key('KeyA'); await step(); key('KeyA', 'keyup'); out.end = !!document.pointerLockElement; return out; });
  console.log(J(r));
  assert.deepEqual(r.caught, [true, 'none']); assert.equal(r.lost, false); assert.deepEqual(r.back, [true, 'none'], 'the first key'); assert.equal(r.map[0], false); assert.notEqual(r.map[1], 'none', 'the map shows the pointer'); assert.deepEqual(r.after, [true, 'none'], 'the map closed');
  assert.ok(Math.abs(r.turned) > 0.2, 'the view turns without it'); assert.equal(r.none, 'none'); assert.equal(r.end, true); assert.deepEqual(errors, []);
});

test('a treasure convoy near you is told of once, and there is never a second one about', T, async () => {
  await page.evaluate(() => { const E = __E; let k = 0; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50); k = 0; while (!E('wagTrips')(50) && k++ < 400); k = 0; while (!E('wagJobs')(50) && k++ < 400); });
  const r = await page.evaluate(() => { const R = realmstead, E = __E, P = R.player, out = { told: [], strong: 0, sent: 0 }, was = Math.random; const N = []; window.__note = E('note'); E('note=(t,c,b)=>{ if(/convoy/i.test(t)) window.__notes.push(t); return window.__note(t,c,b); }'.replace('window.__notes', '(window.__notes=window.__notes||[])')); window.__notes = [];
    const c = R.cities[1], tr = E('WAG').trips.find(t => Math.hypot(t.route[0][0] - c.x, t.route[0][1] - c.z) < 90 && t.route.length > 60) || E('WAG').trips[0], p = tr.route[Math.floor(tr.route.length / 2)]; Object.assign(P, { x: p[0], z: p[1], y: R.groundAt(p[0], p[1]), riding: null }); P.peakY = P.y; __pump(3, 16.7);
    // every party that sets out would be a treasure, one every four seconds for half a minute
    for (let i = 0; i < 8; i++) { let first = true; Math.random = () => { if (first) { first = false; return 0.01; } return was(); }; const n = R.mobs.length; E('spawnTraffic')(P); Math.random = was; out.sent += R.mobs.length > n ? 1 : 0; } Math.random = was;
    out.strong = new Set(R.mobs.filter(m => m.kind === 'caravan' && m.size === 'strong' && !m.dead && !m.follow).map(m => m.id)).size; out.told = window.__notes.slice(); E('note=window.__note'); return out; });
  console.log(J(r)); assert.ok(r.sent >= 5, 'parties set out: ' + J(r)); assert.equal(r.told.length, 1, 'told once'); assert.equal(r.strong, 1, 'one treasure about'); assert.deepEqual(errors, []);
});
