// Feet on the ground, horses that look like horses, and the tracks they leave (the owner, 29 December: "make sure that the skeletons underneath the horses and the
// animals and the players kind of make sense, and they contact the ground when they run ... when the animals run, sometimes they don't really make contact with the
// ground ... there should be like animal tracks, maybe, that follow them and then disappear shortly behind them"; "I want the horses to have different colors and
// patterns as well"). A beast's motion was the artist's, played faster or slower up to a cap: a ridden horse's planted feet slid 2.7 m a second and more; a saddle was
// two boxes. Measured on the skin that is drawn: the lowest points of each foot, where they are over the land and how they move while they are down.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/hooves.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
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
    const R = realmstead, E = __E, P = R.player; __pump(5); R.INTRO.on = false; const v = new THREE.Vector3();
    const S = window.__S = {
      has: n => E('typeof ' + n + '!=="undefined"'),
      // open land away from towns: the flattest piece about 40 m across, or one that slopes
      land(lo, hi) { let best = null; for (let i = 0; i < 1600; i++) { const a = i * 2.39996, r = 20 + i * 0.9, x = P0.x + Math.cos(a) * r, z = P0.z + Math.sin(a) * r, h = R.groundAt(x, z); if (h < 2.5 || R.cityOf(x, z, 40) || E('featAt')(x, z) || E('onRoad')(x, z, 3)) continue; let mn = 1e9, mx = -1e9; for (let u = -12; u <= 12; u += 4) for (let w = -12; w <= 12; w += 4) { const g = R.groundAt(x + u, z + w); mn = Math.min(mn, g); mx = Math.max(mx, g); } const s = (mx - mn) / 24, k = s < lo ? lo - s : s > hi ? s - hi : 0; if (!best || k < best.k) best = { x, z, s, k }; if (!k) break; } return best; },
      // a beast of its kind on that land, as its near model, moved by hand
      beast(kind, x, z, face, more) { P.x = x + 6; P.z = z + 6; P.y = R.groundAt(P.x, P.z); const m = R.spawnAnimal(kind, x, z, Object.assign({ v: 0, face }, more || {})); m.y = R.groundAt(x, z); m.faceS = face; R.camera.position.set(x + 2, m.y + 2, z + 4); for (let i = 0; i < 40 && !m.rig.beast; i++) S.step(m, 0, 1 / 60); return m; },
      step(m, sp, dt) { m.x += Math.sin(m.face) * sp * dt; m.z += Math.cos(m.face) * sp * dt; m.y = R.groundAt(m.x, m.z); m.moving = sp > 0; m.speedNow = sp; if (m.rig.g.parent) { m.rig.g.position.set(m.x, m.y, m.z); m.rig.g.rotation.y = m.face; } P.x = m.x + 5; P.z = m.z + 5; E('BEASTS').took = 0; if (S.has('BLAND')) E('BLAND').n = 0; if (!E('beastStep')(m.rig, m, dt)) E('animAnimal')(m.rig, m, dt); },
      // the soles: of each foot the lowest points of its skin as it stands at rest
      soles(m) { const B = m.rig.beast, h = E('BEASTS').meta[B.k], farm = h.names.includes('FrontFoot_L'), N = farm ? ['BackFoot_L', 'BackFoot_R', 'FrontFoot_L', 'FrontFoot_R'] : ['FFB_L', 'FFB_R', 'FF_L', 'FF_R'], g = B.mesh.geometry, pos = g.attributes.position, sj = g.attributes.skinIndex, sw = g.attributes.skinWeight, out = [];
        const w = (i, b) => { let s = 0; for (let c = 0; c < 4; c++) if (sj.array[i * 4 + c] === b) s += sw.array[i * 4 + c] / 255; return s; };
        const F = B.k === 'steed' ? null : h.names.map((n, i) => i); for (const n of N) { const b = h.names.indexOf(n), L = []; for (let i = 0; i < pos.count; i++) if (w(i, b) > 0.6) L.push(i); const inv = B.mesh.skeleton.boneInverses[b], q = L.map(i => { v.fromBufferAttribute(pos, i).applyMatrix4(inv); return [v.x, v.y, v.z]; }); out.push({ b: B.bones[b], q }); } return out; },
      foot(m, s) { let y = 1e9, k = 0; const M = s.b.matrixWorld; s.q.forEach((q, i) => { v.set(q[0], q[1], q[2]).applyMatrix4(M); const h = v.y - R.groundAt(v.x, v.z); if (h < y) { y = h; k = i; } }); return { y, k }; },
      // where one point of a foot is, and how high over the land
      pt(s, k) { const q = s.q[k]; v.set(q[0], q[1], q[2]).applyMatrix4(s.b.matrixWorld); return [v.x, v.z, v.y - R.groundAt(v.x, v.z)]; },
      // so many seconds at a pace: how low the feet go, how much of the time one is down, how fast the point a foot stands on goes over the ground while it is down
      gait(m, sp, secs) { const dt = 1 / 60; for (let i = 0; i < 50; i++) S.step(m, sp, dt); const F = S.soles(m), lim = 0.024 * m.rig.beast.hy; let low = 1e9, down = 0, n = 0; const sl = [], was = F.map(() => null); for (let i = 0; i < secs * 60; i++) { S.step(m, sp, dt); m.rig.g.updateMatrixWorld(true); let any = false; F.forEach((f, k) => { const a = S.foot(m, f); low = Math.min(low, a.y); if (a.y < 0.03) any = true; if (was[k]) { const c = S.pt(f, was[k].k); if (was[k].c[2] < lim && c[2] < lim) sl.push(Math.hypot(c[0] - was[k].c[0], c[1] - was[k].c[1]) / dt / sp); } was[k] = { k: a.k, c: S.pt(f, a.k) }; }); n++; if (any) down++; } return { low: +low.toFixed(3), down: +(down / n).toFixed(2), slide: S.q(sl, 0.5), most: S.q(sl, 0.75) }; },
      q(L, f) { L.sort((a, b) => a - b); return L.length ? +L[Math.floor(L.length * f)].toFixed(3) : 9; },
      off(m) { m.dead = true; if (m.rig.beast) E('beastDrop')(m.rig); R.scene.remove(m.rig.g); const i = R.mobs.indexOf(m); if (i >= 0) R.mobs.splice(i, 1); }
    };
    const P0 = window.__P0 = { x: P.x, z: P.z }; for (const m of R.mobs.slice()) if (E('FAUNA')[m.kind]) S.off(m); S.flat = S.land(0, 0.02); S.hill = S.land(0.2, 0.34);
  });
});
after(async () => { if (browser) await browser.close(); });

test('a foot that is down stays where it is, at every beast’s walk and run', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const S = __S, F = S.flat, out = []; for (const [k, L] of [['horse', [1.8, 4, 8, 11.5, 17]], ['deer', [1.8, 7.5]], ['wolf', [2.4, 7.6]], ['bear', [1.6, 8.4]], ['cow', [0.9, 4.5]], ['sheep', [1.1, 5]], ['boar', [1.8, 8.2]], ['goat', [1.5, 7]], ['fox', [2.2, 8.2]]]) { const m = S.beast(k, F.x, F.z, 0.7, k === 'horse' ? { coat: __E('COATS')[1] } : {}); if (!m.rig.beast) { out.push([k, 'no model']); continue; } for (const v of L) { m.x = F.x; m.z = F.z; out.push([k, v, S.gait(m, v, 1.6)]); } S.off(m); } return { s: F.s, out }; });
  console.log(J(r)); for (const [k, v, g] of r.out) { assert.ok(g && g.slide !== undefined, k + ' has its model'); assert.ok(g.slide < 0.06 && g.most < 0.3, `${k} at ${v} m/s: its planted feet slide ${Math.round(g.slide * 100)}% of its pace, a quarter of the time over ${Math.round(g.most * 100)}%`); assert.ok(g.low > -0.05, `${k} at ${v} m/s: a foot ${g.low} m under the ground`); assert.ok(g.down > (v > 3.5 ? 0.3 : 0.9), `${k} at ${v} m/s: a foot on the ground ${g.down} of the time`); }
});

test('on a hillside all four feet of a horse stand on the land', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const S = __S, F = S.hill, out = []; for (const f of [0, 0.9, 1.8, 2.7, 3.6, 4.5]) { const m = S.beast('horse', F.x, F.z, f, { coat: __E('COATS')[0] }); m.rig.beast.t = 1e9; m.rig.beast.idle = 'Idle'; for (let i = 0; i < 90; i++) S.step(m, 0, 1 / 60); m.rig.g.updateMatrixWorld(true); out.push(S.soles(m).map(s => +S.foot(m, s).y.toFixed(3))); S.off(m); } return { s: F.s, out }; });
  console.log(J(r)); for (const L of r.out) for (const y of L) assert.ok(Math.abs(y) < 0.05, 'a foot off the land by ' + y + ' m: ' + J(r.out));
});

test('a person’s feet stay down where they are put at a run, and nobody stands in the ground', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, F = __S.flat, v = new THREE.Vector3(), out = {}, rig = E('makeModelRig')('ranger_m'), M = rig.model, g = rig.mesh.geometry, pos = g.attributes.position, sj = g.attributes.skinIndex, sw = g.attributes.skinWeight, N = M.B.names, feet = ['_l', '_r'].map(s => { const ids = ['foot' + s, 'ball' + s].map(n => N.indexOf(n)), L = []; for (let i = 0; i < pos.count; i++) { let w = 0; for (let c = 0; c < 4; c++) if (ids.includes(sj.array[i * 4 + c])) w += sw.array[i * 4 + c] / 255; if (w > 0.9) L.push(i); } return L; });
    const gy = R.groundAt(F.x, F.z), sk = rig.mesh.skeleton, q = new THREE.Vector3(), mt = new THREE.Matrix4(), at = i => { let x = 0, y = 0, z = 0; q.fromBufferAttribute(pos, i).applyMatrix4(rig.mesh.bindMatrix); for (let c = 0; c < 4; c++) { const w = sw.array[i * 4 + c] / 255; if (w <= 0) continue; const b = sj.array[i * 4 + c]; mt.multiplyMatrices(sk.bones[b].matrixWorld, sk.boneInverses[b]); v.copy(q).applyMatrix4(mt); x += v.x * w; y += v.y * w; z += v.z * w; } return [x, y, z]; };
    for (const [sp, run] of [[0, 0], [1.7, 0], [2.7, 0], [3.2, 0], [4.2, 0], [6.2, 1], [11.5, 1]]) { let x = F.x, low = 1e9, sl = 0, sn = 0; const was = [null, null]; for (let i = 0; i < 130; i++) { x += sp / 60; rig.g.position.set(x, gy, F.z); rig.g.rotation.y = Math.PI / 2; E('animModel')(rig, 0, sp > 0, 0, false, 1 / 60, false, !!run); if (i < 60) continue; rig.g.updateMatrixWorld(true); feet.forEach((L, k) => { let y = 1e9, mx = 0, n = 0; for (let j = 0; j < L.length; j += 3) { const p = at(L[j]); y = Math.min(y, p[1] - gy); } for (let j = 0; j < L.length; j += 3) { const p = at(L[j]); if (p[1] - gy < y + 0.012) { mx += p[0]; n++; } } low = Math.min(low, y); mx /= n; if (was[k] && was[k].y < 0.02 && y < 0.02 && sp) { sl += Math.min(sp, Math.abs(mx - was[k].x) * 60); sn++; } was[k] = { y, x: mx }; }); } out[sp] = { low: +low.toFixed(3), slide: sp ? +(sn ? sl / sn / sp : 9).toFixed(3) : 0 }; } R.scene.remove(rig.g); return out; });
  console.log(J(r)); for (const v of [0, 1.7, 2.7, 3.2, 4.2, 6.2, 11.5]) assert.ok(r[v].low > -0.032, 'at ' + v + ' m/s a sole goes ' + r[v].low + ' m into the ground'); assert.ok([2.7, 3.2, 4.2, 6.2, 11.5].every(v => r[v].slide < 0.25), 'feet that are down slide at a jog or a run: ' + J(r));
});

test('a tamed horse wears saddle and bridle, a wild one nothing, and no two horses need look alike', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const S = __S, E = __E, F = S.flat, C = E('COATS'), tri = m => m.rig.beast.mesh.geometry.index.count / 3, wild = S.beast('horse', F.x, F.z, 0, { coat: C[0], hn: 11 }), own = S.beast('horse', F.x + 3, F.z, 0, { coat: C[0], hn: 11, tamed: true }), box = o => { let n = 0; o.traverse(q => { if (q.isMesh && !q.isSkinnedMesh) n++; }); return n; };
    const looks = new Set(), warm = []; for (let c = 0; c < 6; c++) for (let i = 0; i < 40; i++) { const L = E('horseLook')(C[c], i * 1601); looks.add(J2([L.o.a, L.o.t, L.o.s, L.o.d, L.o.r, L.mark, L.socks.map(v => v > 0)])); const q = new THREE.Color(L.o.a).getHSL({ h: 0, s: 0, l: 0 }); if (q.s > 0.55) warm.push(L.o.a); }
    function J2(x) { return JSON.stringify(x); } const a = J2(E('horseLook')(C[4], 777)), b = J2(E('horseLook')(C[4], 777)), out = { steed: wild.rig.beast.k, wild: tri(wild), own: tri(own), boxes: box(own.rig.g) + box(wild.rig.g), looks: looks.size, warm, same: a === b, mats: wild.rig.mat === wild.rig.beast.mat, dress: own.rig.tk }; S.off(wild); S.off(own); return out; });
  console.log(J(r)); assert.ok(r.own > r.wild + 1200, 'saddle, blanket, girth, stirrups and bridle on the tamed one, none on the wild: ' + J(r)); assert.equal(r.boxes, 0, 'no boxes for a saddle'); assert.ok(r.looks > 60, 'many coats and markings: ' + r.looks); assert.deepEqual(r.warm, [], 'no orange'); assert.ok(r.same && r.mats, 'the same horse looks the same every time, near and far');
});

test('you sit in the saddle as it moves, with your feet by the stirrups', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const S = __S, E = __E, R = realmstead, P = R.player, F = S.flat, v = new THREE.Vector3(), m = S.beast('horse', F.x, F.z, 0.4, { coat: E('COATS')[1], tamed: true, owner: E('MY_ID') }); P.x = m.x; P.z = m.z; E('mountHorse')(m); __pump(40, 16.7); const out = { base: P.rig.model && P.rig.model.base, L: [] }; const bone = n => { P.rig.model.bones[P.rig.model.B.names.indexOf(n)].getWorldPosition(v); return m.rig.g.worldToLocal(v.clone()).toArray().map(x => +x.toFixed(2)); };
    // (the seat: where the hips are over the horse's own back bone, standing and then at a gallop)
    const B = m.rig.beast, back = B.bones[E('BEASTS').meta[B.k].names.indexOf('Body')], seat = () => { P.rig.model.bones[P.rig.model.B.names.indexOf('pelvis')].getWorldPosition(v); return back.worldToLocal(v.clone()).multiplyScalar(0.5).toArray(); }; out.seat = [];
    for (let i = 0; i < 12; i++) { if (i === 3) E('keys').KeyW = true; __pump(i < 3 ? 3 : 13, 16.7); m.rig.g.updateMatrixWorld(true); P.rig.g.updateMatrixWorld(true); if (i < 3) out.L.push([bone('pelvis'), bone('foot_l'), bone('foot_r'), bone('hand_l')]); out.seat.push(seat().map(x => +x.toFixed(3))); } out.sp = m.speedNow; E('keys').KeyW = false; __pump(20, 16.7); E('dismount')(); __pump(2, 16.7); S.off(m); return out; });
  console.log(J(r)); assert.equal(r.base, 'Ride_Loop'); for (const [p, l, q, h] of r.L) { assert.ok(p[1] > 1.6 && p[1] < 1.8 && Math.abs(p[2]) < 0.12, 'hips on the seat: ' + p); assert.ok(l[0] > 0.24 && q[0] < -0.24 && l[1] > 0.92 && l[1] < 1.2, 'a foot on either side at the stirrups: ' + l + ' / ' + q); assert.ok(h[1] > 1.65 && h[2] > 0.1, 'hands before you at the reins: ' + h); }
  assert.ok(r.sp > 6, 'galloping: ' + r.sp); for (const q of r.seat) for (let i = 0; i < 3; i++) assert.ok(Math.abs(q[i] - r.seat[0][i]) < 0.07, 'you stay in the saddle: ' + J(r.seat));
});

test('hooves leave prints behind on soft ground, none on paving, and they are gone within the minute', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const S = __S, E = __E, R = realmstead, P = R.player, F = S.flat, T = E('FTRK'), m = S.beast('horse', F.x, F.z, 0.4, { coat: E('COATS')[1] }), out = {}; E('trkMesh')(); T.n = 0; T.cnt.value = 0; T.mesh.count = 0; R.camera.position.set(m.x, m.y + 2, m.z); const x0 = m.x, z0 = m.z; for (let i = 0; i < 150; i++) { R.camera.position.set(m.x, m.y + 2, m.z); S.step(m, 4, 1 / 60); } out.n = T.n; out.dist = Math.hypot(m.x - x0, m.z - z0); const a = T.mesh.instanceMatrix.array; let off = 0, ahead = 0; for (let i = 0; i < T.n; i++) { const x = a[i * 16 + 12], y = a[i * 16 + 13], z = a[i * 16 + 14]; off = Math.max(off, Math.abs(y - R.groundAt(x, z))); if ((x - m.x) * Math.sin(m.face) + (z - m.z) * Math.cos(m.face) > 1.2) ahead++; } out.off = off; out.ahead = ahead; out.max = T.mesh.instanceMatrix.count; out.life = Math.max(...Array.from({ length: T.n }, (q, i) => T.a.array[i * 4 + 3])); out.kind = T.a.array[0]; S.off(m);
    // (every print is told to the graphics card, also when the last one's range still stands, as it does after a buffer is first made)
    out.told = [0, 1, 2].map(() => { const A = [T.mesh.instanceMatrix, T.a, T.b], v = A.map(q => q.version); E('trackPut')(0, F.x, F.z, 0, 0.17, 1, R.groundAt(F.x, F.z)); return A.every((q, i) => q.version > v[i]); });
    const c = R.cities[4]; let n0 = T.n, tried = 0; for (let i = 0; i < 4000 && tried < 40; i++) { const x = c.x + (i * 37 % 97 - 48), z = c.z + (i * 53 % 89 - 44); if (!E('paveOne')(c, x, z)) continue; tried++; E('trackPut')(0, x, z, 0, 0.17, 1, R.groundAt(x, z)); } out.paved = tried; out.onPave = T.n - n0; return out; });
  console.log(J(r)); const want = r.dist / 2.65 * 4; assert.ok(r.n > want * 0.6 && r.n < want * 1.5, `four prints a stride: ${r.n} in ${r.dist.toFixed(1)} m`); assert.ok(r.off < 0.05, 'on the land'); assert.equal(r.ahead, 0, 'behind it, not before'); assert.ok(r.max <= 300 && r.life <= 45, 'at most 300, each gone in time: ' + r.life); assert.ok(r.paved > 10 && r.onPave === 0, 'none on paving'); assert.equal(r.kind, 0); assert.deepEqual(r.told, [true, true, true], 'each print reaches the picture, not the first alone');
});

test('a horse’s own number is kept with it and told to friends', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => { const S = __S, E = __E, F = S.flat, m = S.beast('horse', F.x, F.z, 0, { coat: E('COATS')[2], hn: 4711, tamed: true, owner: 'x' }), e = E('encMob')(m), d = JSON.parse(JSON.stringify(E('serialize')())), k = d.mobs.find(o => o.kind === 'horse' && o.hn === 4711); S.off(m); return { ex: e[8], kept: !!k, coat: k && k.coat, want: E('COATS')[2] }; });
  assert.ok(Array.isArray(r.ex) && r.ex.length === 3 && r.ex[2] === 4711 && r.ex[0] === 2, 'its coat, its owner and its number go out: ' + J(r.ex)); assert.ok(r.kept && r.coat === r.want, 'and are saved');
});

test('no errors', () => { assert.deepEqual(errors, []); });
