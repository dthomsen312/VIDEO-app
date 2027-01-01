// Walls that are built like real ones (the owner, 31 December: "make the building mechanics much better, make the walls", "design based
// off of these pictures … in accordance with the way that they looked in history"). A wooden wall was one flat board between two poles
// (108 triangles), a stone one a single block with two teeth (36), and a row of them was one picture over and over, with a hole at every
// corner. Now a wooden one is a palisade (trunks side by side, hewn points, rails behind, a bank of earth), a stone one rubble in lime
// with coping stones; each is made for its place, meets its neighbours, turns corners and stands on the ground wherever it slopes.
// Everything is measured on the triangles that are drawn, not on the code that makes them.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/walls2.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, P = R.player; __pump(5); R.INTRO.on = false;
    const has = n => { try { return E('typeof ' + n) !== 'undefined'; } catch { return false; } };
    const S = window.__S = {
      has,
      // a level place r wide each way, clear of towns and roads; a slope between lo and hi
      level(r, k) { const ok = (x, z) => { for (let a = -r; a <= r; a += 3) for (let b = -r; b <= r; b += 3) if (R.groundAt(x + a, z + b) < 1.5 || E('slopeAt')(x + a, z + b) > 0.14 || E('cityBlocks')(x + a, z + b, 3) || E('onRoad')(x + a, z + b, 3)) return false; return !R.structs.some(s => Math.hypot(s.x - x, s.z - z) < r * 1.6 + 8); };
        for (let d = 0; d < 900; d += 8) for (let i = 0; i < 24; i++) { const x = Math.round((P.x + Math.cos(i / 24 * 6.283) * d) / 2) * 2, z = Math.round((P.z + Math.sin(i / 24 * 6.283) * d) / 2) * 2; if (ok(x, z) && !(k-- > 0)) { if (Math.hypot(P.x - x, P.z - z) < 11) S.aside(x - 9, z - 9); return [x, z]; } } return null; },
      // (you yourself stand aside, or what is in your hand is measured with the wall)
      aside(x, z) { Object.assign(P, { x, z, y: R.groundAt(x, z), vx: 0, vy: 0, vz: 0, peakY: R.groundAt(x, z) }); __pump(3); },
      slope(lo, hi) { for (let d = 0; d < 900; d += 6) for (let i = 0; i < 24; i++) { const x = Math.round((P.x + Math.cos(i / 24 * 6.283) * d) / 2) * 2, z = Math.round((P.z + Math.sin(i / 24 * 6.283) * d) / 2) * 2; let ok = true; const e = 1, g = (a, b) => R.groundAt(a, b), dx = (g(x + e, z) - g(x - e, z)) / 2, dz = (g(x, z + e) - g(x, z - e)) / 2, rot = Math.abs(dx) > Math.abs(dz) ? 0 : 1; for (let q = -5; q <= 5 && ok; q++) { const X = x + (rot ? 0 : q * 2), Z = z + (rot ? q * 2 : 0), s = E('slopeAt')(X, Z); if (s < lo || s > hi || g(X, Z) < 1.5 || E('cityBlocks')(X, Z, 4) || E('onRoad')(X, Z, 4)) ok = false; } if (ok && !R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 20)) return [x, z, rot]; } return null; },
      put: (t, x, z, rot) => E('addStruct')(t, x, z, { rot, fac: P.fac || undefined }),
      ready() { __pump(2); if (S.has('SWL')) E('swlAll')(true); R.scene.updateMatrixWorld(true); },
      off(L) { for (const s of L) E('removeStruct')(s); S.ready(); },
      // every triangle drawn in a box round (x,z): of any mesh that belongs to what is built there (the land, its plants and people left out)
      tris(x, z, hx, hz) { const out = [], V = new THREE.Vector3(), land = E('terrainMat');
        for (const st = [R.scene]; st.length;) { const m = st.pop(); if (!m.visible) continue; st.push(...m.children); if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.material === land || m.userData.crowd) continue;
          const g = m.geometry, p = g.attributes.position; if (!p || p.count > 400000) continue; if (!g.boundingSphere) g.computeBoundingSphere(); if (!isFinite(g.boundingSphere.radius)) continue; V.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld); if (Math.hypot(V.x - x, V.z - z) > g.boundingSphere.radius + hx + hz + 1 || g.boundingSphere.radius > 90) continue;
          const I = g.index ? g.index.array : null, n = Math.min(I ? I.length : p.count, g.drawRange.count), e = m.matrixWorld.elements, A = p.array, w = i => { const a = A[i * 3], b = A[i * 3 + 1], c = A[i * 3 + 2]; return [e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14]]; };
          for (let i = 0; i + 2 < n; i += 3) { const a = w(I ? I[i] : i), b = w(I ? I[i + 1] : i + 1), c = w(I ? I[i + 2] : i + 2), cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3; if (Math.abs(cx - x) <= hx && Math.abs(cz - z) <= hz) { const t = [a, b, c]; t.of = m.name || (m.userData.swl ? 'wall' : 'a ' + g.type + ' of ' + n / 3); out.push(t); } } }
        return out; },
      // its outline seen from the side: how high it is drawn at each of n places along it (rot 0 along x); hw how far aside is still it
      top(T, x, z, rot, l, n) { const o = new Array(n).fill(-1e9); for (const t of T) for (let i = 0; i < n; i++) { const u = -l + (i + 0.5) / n * 2 * l, q = t.map(p => [rot ? p[2] - z : p[0] - x, p[1]]); let lo = 1e9, hi = -1e9; for (let k = 0; k < 3; k++) { const a = q[k], b = q[(k + 1) % 3]; if ((a[0] - u) * (b[0] - u) <= 0 && a[0] !== b[0]) { const y = a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); hi = Math.max(hi, y); lo = Math.min(lo, y); } } if (hi > o[i]) o[i] = hi; } return o; },
      low(T, x, z, rot, l, n) { const o = new Array(n).fill(1e9); for (const t of T) for (let i = 0; i < n; i++) { const u = -l + (i + 0.5) / n * 2 * l, q = t.map(p => [rot ? p[2] - z : p[0] - x, p[1]]); for (let k = 0; k < 3; k++) { const a = q[k], b = q[(k + 1) % 3]; if ((a[0] - u) * (b[0] - u) <= 0 && a[0] !== b[0]) o[i] = Math.min(o[i], a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0])); } } return o; },
      // where a level line through what is drawn, square to the wall at u along it and y high, first meets it from either side
      faces(T, x, z, rot, u, y) { let lo = 1e9, hi = -1e9; const V = (a, b, c) => new THREE.Vector3(a, b, c), ray = new THREE.Ray(), h = V(0, 0, 0); for (const sg of [-1, 1]) { ray.origin.copy(rot ? V(x + sg * 3, y, z + u) : V(x + u, y, z + sg * 3)); ray.direction.copy(rot ? V(-sg, 0, 0) : V(0, 0, -sg)); for (const t of T) if (ray.intersectTriangle(V(...t[0]), V(...t[1]), V(...t[2]), false, h)) { const q = rot ? h.x - x : h.z - z; if (q < lo) lo = q; if (q > hi) hi = q; } } return hi > -1e8 ? [lo, hi] : null; },
      walk(x0, z0, x1, z1) { const e = R.player, was = [e.x, e.y, e.z], L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L * 1.6 / 0.08); e.x = x0; e.z = z0; let m = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(x1 - e.x, z1 - e.z); if (d < 0.1) break; e.x += (x1 - e.x) / d * 0.08; e.z += (z1 - e.z) / d * 0.08; e.y = R.groundAt(e.x, e.z); R.pushOut(e, true); } const r = [e.x, e.z, Math.hypot(e.x - x1, e.z - z1)];[e.x, e.y, e.z] = was; return r; } };
  });
}, { timeout: 300000 });
after(async () => { if (browser) await browser.close(); });
const ev = (f, a) => page.evaluate(f, a);

test('a wooden wall is a palisade: seven trunks or more side by side, none like the next, with points, rails behind and its foot in the ground', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), g = realmstead.groundAt, L = []; for (let i = 0; i < 5; i++) L.push(__S.put('wall', x - 4 + i * 2, z, 0)); __S.ready(); const T = __S.tris(x, z, 1, 0.8), n = 160, top = __S.top(T, x, z, 0, 1, n).map((v, i) => v - g(x - 1 + (i + 0.5) / n * 2, z)), low = __S.low(T, x, z, 0, 1, n).map((v, i) => v - g(x - 1 + (i + 0.5) / n * 2, z));
    const peaks = []; for (let i = 3; i < n - 3; i++) if (top[i] > top[i - 1] && top[i] >= top[i + 1] && top[i] > top[i - 3] + 0.02 && top[i] > top[i + 3] + 0.02) peaks.push(+top[i].toFixed(3));
    let a = 0, b = 0; for (let y = 0.4; y < 1.9; y += 0.05) { const f = __S.faces(T, x, z, 0, -0.03, g(x, z) + y); if (f) { a = Math.max(a, -f[0]); b = Math.max(b, f[1]); } } __S.off(L); return { peaks, hi: Math.max(...top), dip: Math.min(...top), low: Math.max(...low), a, b }; });
  assert.ok(r.peaks.length >= 7, 'points along two metres: ' + r.peaks.length); assert.ok(new Set(r.peaks.map(v => v.toFixed(2))).size >= 5, 'their heights: ' + r.peaks); assert.ok(r.hi < 3 && r.hi > 2.1 && Math.max(...r.peaks) - Math.min(...r.peaks) > 0.08, 'from ' + Math.min(...r.peaks) + ' to ' + r.hi);
  assert.ok(r.low < -0.15, 'its foot stands ' + (-r.low).toFixed(2) + ' m in the ground'); assert.ok(Math.max(r.a, r.b) < 0.45, 'it is ' + r.a.toFixed(2) + ' and ' + r.b.toFixed(2) + ' m thick');
});

test('no two pieces of a row are the same, wood or stone', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), g = realmstead.groundAt, out = {}; for (const t of ['wall', 'stonewall']) { const L = []; for (let i = 0; i < 9; i++) L.push(__S.put(t, x - 8 + i * 2, z, 0)); __S.ready(); const sh = []; for (let i = 0; i < 9; i++) { const X = x - 8 + i * 2, T = __S.tris(X, z, 1, 0.8); sh.push(__S.top(T, X, z, 0, 1, 50).map((v, k) => v - g(X - 1 + (k + 0.5) / 25, z))); } let least = 9; for (let a = 1; a < 8; a++) for (let b = a + 1; b < 8; b++) { let d = 0; for (let k = 0; k < 50; k++) d += Math.abs(sh[a][k] - sh[b][k]) / 50; least = Math.min(least, d); } out[t] = +least.toFixed(4); __S.off(L); } return out; });
  assert.ok(r.wall > 0.03, 'wood: two pieces of a row differ by ' + r.wall + ' m at most of their outline'); assert.ok(r.stonewall > 0.004, 'stone: by ' + r.stonewall + ' m');
});

test('a stone wall is laid of stones: they stand out of its face, its foot is wider than its body, coping stones lie over its edge', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), g = realmstead.groundAt, L = []; for (let i = 0; i < 5; i++) L.push(__S.put('stonewall', x - 4 + i * 2, z, 0)); __S.ready(); const T = __S.tris(x, z, 1.02, 0.9), D = [], foot = [], cap = []; for (let i = 0; i < 40; i++) { const u = -0.95 + i / 39 * 1.9; for (let y = 0.7; y < 2.05; y += 0.15) { const f = __S.faces(T, x, z, 0, u, g(x, z) + y); if (f) D.push(f[1]); } const f = __S.faces(T, x, z, 0, u, g(x, z) + 0.08); if (f) foot.push(f[1] - f[0]); let c = 0; for (let y = 2.2; y < 2.85; y += 0.02) { const q = __S.faces(T, x, z, 0, u, g(x, z) + y); if (q) c = Math.max(c, q[1]); } cap.push(c); }
    D.sort((a, b) => a - b); const med = D[D.length >> 1]; __S.off(L); return { out: D.filter(v => v > D[D.length >> 2] + 0.008).length / D.length, span: D[D.length - 1] - D[2], med, foot: foot.sort((a, b) => a - b)[foot.length >> 1], cap: cap.filter(v => v > D[2] + 0.02).length / cap.length, n: D.length, of: [...new Set(T.map(t => t.of))].join(', ') }; });
  assert.ok(r.n > 200, 'looked at in ' + r.n + ' places'); assert.ok(r.out > 0.15, 'stones standing 8 mm and more out of the face: ' + (r.out * 100).toFixed(0) + ' % of it'); assert.ok(r.span > 0.012 && r.span < 0.09, 'by up to ' + (r.span * 100).toFixed(1) + ' cm (looked at: ' + r.of + ')'); assert.ok(r.foot > r.med * 2 + 0.05, 'the foot is ' + r.foot.toFixed(2) + ' m through, the body ' + (r.med * 2).toFixed(2)); assert.ok(r.cap > 0.6, 'coping over the edge along ' + (r.cap * 100).toFixed(0) + ' %');
});

test('a corner is closed: what is drawn there and what holds you', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), g = realmstead.groundAt, out = {}; for (const t of ['wall', 'stonewall']) { const L = []; for (let i = 0; i < 4; i++) L.push(__S.put(t, x - 6 + i * 2, z, 0)); for (let i = 0; i < 4; i++) L.push(__S.put(t, x + 2, z + 2 + i * 2, 1)); __S.ready();
      // along both arms of the corner every 10 cm: is there something drawn at breast height?
      let holes = 0; const T = __S.tris(x + 1, z + 1, 3, 3); for (let k = 0; k < 20; k++) { const u = 0.05 + k / 20 * 2; for (const rot of [0, 1]) { let hit = false; for (const d of [-0.03, 0, 0.03]) if (rot ? __S.faces(T, x + 2, z, 1, u + d, g(x + 2, z + u) + 1.2) : __S.faces(T.filter(q => q.every(p => Math.abs(p[2] - z) < 0.7)), x, z, 0, u + d, g(x + u, z) + 1.2)) hit = true; if (!hit) holes++; } }
      const a = __S.walk(x - 1, z + 3, x + 4, z - 2), b = __S.walk(x + 4.5, z - 2.5, x, z + 2.5); out[t] = { holes, a: a[2], b: b[2] }; __S.off(L); } return out; });
  for (const t of ['wall', 'stonewall']) { assert.ok(r[t].holes <= 2, t + ': holes at the corner: ' + r[t].holes + ' of 40'); assert.ok(r[t].a > 1 && r[t].b > 1, t + ': you come through the corner (' + r[t].a.toFixed(1) + ', ' + r[t].b.toFixed(1) + ' m from where you were going)'); }
});

test('on a slope it stands in the ground from end to end and its top runs on from piece to piece without a step', async () => {
  const r = await ev(() => { const q = __S.slope(0.3, 0.62), out = { q }; if (!q) return out; const [x, z, rot] = q, g = realmstead.groundAt; for (const t of ['wall', 'stonewall']) { const L = []; for (let i = -3; i <= 3; i++) L.push(__S.put(t, x + (rot ? 0 : i * 2), z + (rot ? i * 2 : 0), rot)); __S.ready(); let air = -9, step = 0, fall = 0; for (let i = -2; i <= 2; i++) { const X = x + (rot ? 0 : i * 2), Z = z + (rot ? i * 2 : 0), T = __S.tris(X, Z, rot ? 0.9 : 1.06, rot ? 1.06 : 0.9), low = __S.low(T, X, Z, rot, 1, 40); low.forEach((v, k) => { const u = -1 + (k + 0.5) / 20; air = Math.max(air, v - g(X + (rot ? 0 : u), Z + (rot ? u : 0))); }); }
      const T = __S.tris(x, z, rot ? 0.9 : 5, rot ? 5 : 0.9), n = 100, top = __S.top(T, x, z, rot, 5, n), gr = top.map((v, k) => { const u = -5 + (k + 0.5) / 10; return g(x + (rot ? 0 : u), z + (rot ? u : 0)); }), h = top.map((v, k) => v - gr[k]); for (let j = -2; j <= 1; j++) { const k = Math.round((j * 2 + 1 + 5) * 10); const A = h.slice(k - 5, k).sort((a, b) => b - a)[1], B = h.slice(k, k + 5).sort((a, b) => b - a)[1]; step = Math.max(step, Math.abs(A - B)); } fall = Math.abs(gr[n - 1] - gr[0]); out[t] = { air, step, fall, lo: Math.min(...h), hi: Math.max(...h) }; __S.off(L); } return out; });
  assert.ok(r.q, 'a slope to stand on'); for (const t of ['wall', 'stonewall']) { const o = r[t]; assert.ok(o.air < -0.1, t + ': its foot is ' + (o.air > 0 ? o.air.toFixed(2) + ' m in the air' : 'in the ground')); assert.ok(o.step < 0.3, t + ': a step of ' + o.step.toFixed(2) + ' m at a joint (the ground falls ' + o.fall.toFixed(1) + ' m)'); assert.ok(o.lo > 1.55 && o.hi < 3.2, t + ': from ' + o.lo.toFixed(2) + ' to ' + o.hi.toFixed(2) + ' m over the ground'); }
});

test('it takes the same room, costs and bears as much as before', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), E = __E, L = [__S.put('wall', x, z, 0), __S.put('stonewall', x + 6, z, 1)]; __S.ready(); const b = L.map(s => E('structBoxes')(s)), o = { a: b[0].map(q => [q.x - x, q.z - z, q.hx, q.hz]), b: b[1].map(q => [q.x - x - 6, q.z - z, q.hx, q.hz]), hp: L.map(s => s.maxHp), cost: ['wall', 'stonewall'].map(i => E('ALLB').find(q => q.id === i).cost), save: L.map(s => Object.keys(JSON.parse(JSON.stringify(E('packStruct') ? E('packStruct')(s) : {}))).filter(k => /^_|swl/.test(k))) }; __S.off(L); return o; }).catch(async e => { if (!/packStruct/.test(String(e))) throw e; return null; });
  const q = r || await ev(() => { const [x, z] = __S.level(12, 0), E = __E, L = [__S.put('wall', x, z, 0), __S.put('stonewall', x + 6, z, 1)]; __S.ready(); const b = L.map(s => E('structBoxes')(s)), sv = JSON.stringify(E('serialize')()), o = { a: b[0].map(q => [q.x - x, q.z - z, q.hx, q.hz]), b: b[1].map(q => [q.x - x - 6, q.z - z, q.hx, q.hz]), hp: L.map(s => s.maxHp), cost: ['wall', 'stonewall'].map(i => E('ALLB').find(q => q.id === i).cost), own: /swl/.test(sv) }; __S.off(L); return o; });
  assert.deepEqual(q.a, [[0, 0, 1, 0.22]]); assert.deepEqual(q.b, [[0, 0, 0.38, 1]]); assert.deepEqual(q.hp, [120, 320]); assert.deepEqual(q.cost, [{ wood: 6 }, { stone: 8 }]); assert.ok(!q.own, 'nothing of how it looks goes into a save');
});

test('near you a piece has up to 900 triangles, far off 170 at most, and sixty of them are a handful of draws', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), R = realmstead, E = __E, L = [], c = R.camera.position.clone(); const cam = (d) => { R.camera.position.set(x, R.groundAt(x, z) + 2, z + d); R.camera.updateMatrixWorld(true); if (__S.has('swlLook')) { E('swlLook')(); E('swlAll')(); } R.scene.updateMatrixWorld(true); };
    for (let k = 0; k < 5; k++) for (let i = 0; i < 12; i++) L.push(__S.put(k % 2 ? 'stonewall' : 'wall', x - 11 + i * 2 - 1, z - 8 + k * 4, 0)); __S.ready(); const per = (X, Z) => __S.tris(X, Z, 1.02, 0.9).length, draws = () => { let n = 0; for (const st = [R.scene]; st.length;) { const m = st.pop(); if (!m.visible) continue; st.push(...m.children); if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh) continue; const g = m.geometry; if (!g.attributes.position) continue; if (!g.boundingSphere) g.computeBoundingSphere(); const V = g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld); if (Math.hypot(V.x - x, V.z - z) < 40 && g.boundingSphere.radius < 40 && (m.userData.swl || L.some(s => s.group === m.parent))) n++; } return n; };
    cam(9); const near = []; for (let i = 2; i < 10; i++) near.push([per(x - 12 + i * 2, z - 8), per(x - 12 + i * 2, z - 4)]); const d0 = draws(); cam(240); const far = []; for (let i = 2; i < 10; i++) far.push([per(x - 12 + i * 2, z - 8), per(x - 12 + i * 2, z - 4)]); const d1 = draws(); R.camera.position.copy(c); __S.off(L); const av = (A, k) => A.reduce((s, q) => s + q[k], 0) / A.length; return { wood: av(near, 0), stone: av(near, 1), most: Math.max(...near.flat()), fw: av(far, 0), fs: av(far, 1), d0, d1 }; });
  assert.ok(r.wood >= 400 && r.stone >= 400, 'near: wood ' + r.wood.toFixed(0) + ', stone ' + r.stone.toFixed(0)); assert.ok(r.most <= 960, 'the richest has ' + r.most); assert.ok(r.fw <= 170 && r.fs <= 170 && r.fw > 20, 'far: wood ' + r.fw.toFixed(0) + ', stone ' + r.fs.toFixed(0)); assert.ok(r.d0 <= 12 && r.d1 <= 8, 'draws for sixty: ' + r.d0 + ' near, ' + r.d1 + ' far');
});

test('a piece broken down is gone from the picture and its neighbours close up behind it', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), g = realmstead.groundAt, L = []; for (let i = 0; i < 5; i++) L.push(__S.put('wall', x - 4 + i * 2, z, 0)); __S.ready(); const n0 = __S.tris(x, z, 0.8, 0.8).length; realmstead.damageStruct ? realmstead.damageStruct(L[2], 1e4, 'x') : __E('damageStruct')(L[2], 1e4, 'x'); __S.ready(); const n1 = __S.tris(x, z, 0.8, 0.8).length, T = __S.tris(x - 2, z, 1.05, 0.8), top = Math.max(...__S.top(T.filter(t => t.every(p => p[0] > x - 1.45)), x - 1.2, z, 0, 0.22, 12)) - g(x - 1.2, z), w = __S.walk(x, z - 2, x, z + 2); __S.off(L.filter(s => s !== L[2])); return { n0, n1, top, w: w[2] }; });
  assert.ok(r.n0 > 200 && r.n1 === 0, 'triangles where it stood: ' + r.n0 + ', then ' + r.n1); assert.ok(r.top > 2.2, 'a stout post where the wall now ends: ' + r.top.toFixed(2) + ' m'); assert.ok(r.w < 0.3, 'you walk through the gap');
});

test('two pieces at the very same place, as a friend’s double click once made them, are drawn and hold', async () => {
  const r = await ev(() => { const [x, z] = __S.level(12, 0), E = __E, R = realmstead, P = R.player, out = {}; for (const t of ['wall', 'stonewall']) { const L = [__S.put(t, x, z, 0), __S.put(t, x, z, 0), __S.put(t, x + 2, z, 0)]; let err = ''; try { __S.ready(); } catch (e) { err = String(e.message || e); } out[t] = [err, __S.tris(x, z, 0.9, 0.9).length, +__S.walk(x, z - 2, x, z + 2)[2].toFixed(1)]; __S.off(L); } return out; });
  console.log(JSON.stringify(r)); for (const t of ['wall', 'stonewall']) { assert.equal(r[t][0], '', t + ': drawn without a fault'); assert.ok(r[t][1] > 100, t + ': it is there ' + r[t][1]); }
});

// ---- what the wall round your land is made of ----
// (the owner, the same day: "A player should be able to … change the aesthetic of certain parts of their city, like what the walls are made out of, either wood
// or stone, or reinforced steel or something".) Timber, stone, or stone bound with iron, fire by fire, chosen on the Town page; measured on what is drawn:
// the skin of every face tells wood (from 2) from stone (1 to 2) and iron (below 1, from afar a dark stone).
const J = o => JSON.stringify(o);
const own = () => ev(() => {
  const R = realmstead, E = __E, P = R.player, S = __S; if (S.fire) return { tier: S.fire.tier };
  const put = (x, z) => { const y = R.groundAt(x, z); Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 100, warm: 100 }); }; S.at = put; E('hurtPlayer=function(){}'); R.setTime(Math.floor(R.time) + 0.27); if (S.has('OWL')) E('OWL').all = true;   // (open land of your own, as in play)
 
  put(R.spawn.x, R.spawn.z); R.give('wood', 60); R.give('stone', 60); const n0 = R.towers.length; for (let k = 0; k < 16 && R.towers.length === n0; k++) { R.cam.yaw += 0.4; P.build = 'torch'; R.tryPlace('torch'); R.step(4, 1 / 30); } P.build = null;
  const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return { none: 1 }; S.fire = t; S.raise = () => { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); t.upPending = 0; R.upgradeTower(t); }; while (t.tier < 3) S.raise(); R.step(3, 1 / 30);
  S.walls = () => { R.rebuildWalls(); E('wallCull')(); if (S.has('swrAll')) E('swrAll')(); E('wallCull')(); R.scene.updateMatrixWorld(true); };
  S.ring = () => R.claimWalls.tall.filter(w => Math.abs(Math.hypot(w.x - t.x, w.z - t.z) - t.r + 1.1) < 5);
  S.gates = () => R.wallsState().gates.filter(g => g.tower === t && !g.road);
  // the faces of the walls drawn within r of a place, from h0 over the ground: [corner, corner, corner, skin] each
  S.faces2 = (x, z, r, h0) => { const out = [], y0 = R.groundAt(x, z) + (h0 === undefined ? 0.2 : h0), e = new Float32Array(16), tri = (g, M, a, b) => { const p = g.attributes.position, s = g.attributes.surf, K = g.attributes.color, I = g.index ? g.index.array : null, n = I ? I.length : p.count, w = i => { const u = p.getX(i) + (a !== undefined ? p.getZ(i) * (p.getX(i) > 0 ? b : a) : 0), v = p.getY(i), q = p.getZ(i); return [M[0] * u + M[4] * v + M[8] * q + M[12], M[1] * u + M[5] * v + M[9] * q + M[13], M[2] * u + M[6] * v + M[10] * q + M[14]]; };
      for (let i = 0; i + 2 < n; i += 3) { const k = [0, 1, 2].map(j => I ? I[i + j] : i + j), A = w(k[0]), B = w(k[1]), C = w(k[2]), cx = (A[0] + B[0] + C[0]) / 3, cz = (A[2] + B[2] + C[2]) / 3; if (Math.hypot(cx - x, cz - z) < r && Math.max(A[1], B[1], C[1]) > y0) { const l = K ? K.getX(k[0]) + K.getY(k[0]) + K.getZ(k[0]) : 3; out.push([A, B, C, s ? s.getX(k[0]) : 0, l > 3 ? l / 765 : l / 3]); } } };
    for (const m of R.wallsState().meshes) { const c = m.userData.wc; if (!c || m.name || m.material === E('gateFlagMat')) continue; const cut = m.material.userData.cut; for (const q of c.tiles) for (let j = q.a; j < q.e; j++) if (Math.hypot(c.M0[j * 16 + 12] - x, c.M0[j * 16 + 14] - z) < r + 3) tri(m.geometry, c.M0.subarray(j * 16, j * 16 + 16), cut ? c.C0[j * 3 + 1] : undefined, cut ? c.C0[j * 3 + 2] : undefined); }
    for (const m of R.scene.children) if (m.isMesh && m.userData.swr) tri(m.geometry, m.matrixWorld.elements); return out; };
  S.skins = (x, z, r, h0) => { const o = { wood: 0, stone: 0, iron: 0 }; for (const [A, B, C, s, l] of S.faces2(x, z, r, h0)) { const u = B.map((v, k) => v - A[k]), w = C.map((v, k) => v - A[k]), a = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; o[s >= 2 ? 'wood' : s >= 1 && !(s > 1.44 && l < 0.4) ? 'stone' : 'iron'] += a; } const q = o.wood + o.stone + o.iron || 1; for (const k in o) o[k] = +(o[k] / q).toFixed(3); return o; };
  // eight places round the ring, and its gateways
  S.round = h0 => { const W = S.ring(), L = []; for (let i = 0; i < 8; i++) { const w = W[Math.floor((i + 0.5) / 8 * W.length)]; L.push(S.skins(w.x, w.z, 1.6, h0)); } return L; }; S.doors = h0 => S.gates().map(g => S.skins(g.x, g.z, 4, h0));
  S.page = () => { if (document.getElementById('wheel').hidden || E('wheelTab') !== 'town') E('toggleWheel')('town'); else E('renderWheel')(); return [...document.querySelectorAll('#w-items [data-wall]')].map(b => ({ n: b.innerText.replace(/\s+/g, ' ').trim(), pic: !!b.querySelector('svg,canvas,img'), off: !!b.disabled, k: b.dataset.wall })); };
  S.press = k => { const b = document.querySelector('#w-items [data-wall="' + k + '"]'); if (b) b.click(); return !!b; };
  return { tier: t.tier, r: t.r, n: S.ring().length };
});

test('a fire of yours that becomes a Town Square is walled in timber: palisade, towers and gateways', async () => {
  const o = await own(); assert.equal(o.tier, 3, 'a Town Square of your own ' + J(o)); const r = await ev(() => { __S.walls(); return { ring: __S.round(0.5), doors: __S.doors(0.5), n: __S.ring().length }; });
  assert.ok(r.n > 60 && r.doors.length >= 2, 'its ring ' + r.n + ', gateways ' + r.doors.length); assert.ok(r.ring.every(s => s.wood > 0.95), 'the wall drawn in wood, stone and iron ' + J(r.ring)); assert.ok(r.doors.every(s => s.wood > 0.85), 'its gateways ' + J(r.doors));
});

test('on the Town page you choose what it is made of: three cards with picture and price, one pays and it is built from the gates outward, with men at it', async () => {
  await own(); const r = await ev(() => { const S = __S, E = __E, R = realmstead, inv = E('inv'), t = S.fire, was = { ...inv }, out = {}, keys = Object.keys(inv); for (const k of keys) inv[k] = 0; out.poor = S.page(); for (const k of keys) inv[k] = 900; out.rich = S.page(); const b0 = { ...inv }; if (!S.press(2)) return out;
    out.paid = {}; for (const k of keys) if (inv[k] !== b0[k]) out.paid[k] = b0[k] - inv[k]; out.busy = S.page(); E('hideOverlay')('wheel'); const g = S.gates()[0], W = S.ring(), d = w => Math.min(...S.gates().map(q => Math.hypot(q.x - w.x, q.z - w.z))), near = W.reduce((a, b) => d(a) < d(b) ? a : b), far = W.reduce((a, b) => d(a) > d(b) ? a : b); S.at(t.x + (g.x - t.x) * 0.75, t.z + (g.z - t.z) * 0.75);
    S.walls(); out.t0 = [S.skins(near.x, near.z, 1.2, 0.5), S.skins(far.x, far.z, 1.2, 0.5)]; t.wsec = E('SWR_SEC') * 0.45; for (let i = 0; i < 160; i++) __pump(1, 50); E('swrAll')(); out.half = [S.skins(near.x, near.z, 1.2, 0.5), S.skins(far.x, far.z, 1.2, 0.5)];
    out.men = R.mobs.filter(m => !m.dead && m.role === 'builder' && S.ring().some(w => Math.hypot(w.x - m.x, w.z - m.z) < 4)).length; for (let i = 0; i < 900 && t.wnx; i++) __pump(1, 50); S.walls(); out.end = S.round(0.5); out.doors = S.doors(0.5); out.now = S.page(); E('hideOverlay')('wheel'); for (let i = 0; i < 60; i++) __pump(1, 50); out.left = R.mobs.filter(m => !m.dead && m.role === 'builder').length; Object.assign(inv, was); return out; });
  assert.equal(r.rich.length, 3, 'the cards for it ' + J(r.rich)); assert.deepEqual(r.rich.map(c => c.n.replace(/^Walls /, '').split(' ')[0]), ['Timber', 'Stone', 'Iron-bound']); assert.ok(r.rich.every(c => c.pic), 'each has its picture'); assert.ok(r.poor.every(c => c.off), 'nothing to press with empty pockets ' + J(r.poor)); assert.ok(r.rich[0].off && !r.rich[1].off && !r.rich[2].off, 'what you have is not for sale ' + J(r.rich));
  assert.ok(r.paid.stone >= 60 && !r.paid.steel, 'stone is dear ' + J(r.paid)); assert.ok(r.busy.every(c => c.off), 'one change at a time ' + J(r.busy)); assert.ok(r.t0[1].wood > 0.9, 'it is not there at once ' + J(r.t0)); assert.ok(r.half[0].stone > 0.8 && r.half[1].wood > 0.8, 'half way: stone by the gate, timber still far from one ' + J(r.half)); assert.ok(r.men >= 1, 'men at it: ' + r.men);
  assert.ok(r.end.every(s => s.stone > 0.9 && s.wood < 0.05), 'all of it in the end ' + J(r.end)); assert.ok(r.now[1].off && !r.now[0].off, 'and the card says so ' + J(r.now)); assert.equal(r.left, 0, 'the men go home');
});

test('a friend who holds the button orders one piece of wall for each place, not two for the same', async () => {
  await own(); const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, t = S.fire, out = {}, at = []; R.give('wood', 300); R.give('stone', 300); for (let d = 9; d < 40 && !at.length; d += 2) for (let a = 0; a < 6.28 && !at.length; a += 0.3) { const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d; S.at(x, z); if ([0, Math.PI / 2].every(y => { R.cam.yaw = y; return E('placementSpot')('wall').ok; })) at.push([x, z]); } out.at = at; if (!at.length) return out;
    // what a friend's page asks the host for while the button is held, and when they have turned to the next place
    const net = E('net'), g = net.guest, q = net.req, asked = []; net.guest = () => true; net.req = o => { asked.push([o.op, o.type, o.x, o.z].join()); }; try { const press = yaw => { R.cam.yaw = yaw; P.build = 'wall'; R.tryPlace('wall'); return asked.length; }; S.at(...at[0]); E('floats').length = 0; out.asked = [press(0), press(0), press(0), press(Math.PI / 2), press(0)]; out.what = new Set(asked).size; out.says = E('floats').map(f => f.t); } finally { net.guest = g; net.req = q; P.build = null; } return out; });
  console.log(J(r)); assert.ok(r.at.length, 'a place for it in your land'); assert.deepEqual([r.asked, r.what], [[1, 1, 1, 2, 2], 2], 'one order for each place');
});

test('an order that comes while the pieces of the walls are being sorted disturbs nothing', async () => {
  await own(); const r = await ev(() => { const S = __S, E = __E, t = S.fire, out = { err: [], at: [], steps: 0 }; if (!S.has('swrBuild')) return out; const m0 = E('swrMk')(t), run = () => { const J = E('wallJobNew')(); while (!E('wallRun')(J, 0)); }; t.wnx = t.wsec = undefined;
    // the pieces' own part of the work, with an order given at its n-th pause
    window.__sb = E('swrBuild'); window.__then = n => { out.steps = Math.max(out.steps, n); if (n === window.__when) { E('swrOrder')(t, m0 === 3 ? 2 : 3); out.at.push(n); } }; E('swrBuild=function*(...a){ const g=window.__sb(...a); for(let n=0;;n++){ window.__then(n); if(g.next().done) return; yield; } }');
    try { for (const n of [-1, 0, 1, 2, 3, 5, 8, 12, 20, 30, 45]) { window.__when = n; try { run(); } catch (e) { out.err.push(n + ': ' + String(e.message || e)); } t.wmk = m0; t.wnx = t.wsec = undefined; } } finally { E('swrBuild=window.__sb'); } S.walls(); return out; });
  console.log(J(r)); assert.ok(r.steps > 12 && r.at.length >= 7, 'orders at many moments of it ' + J(r)); assert.deepEqual(r.err, [], 'thrown');
});

test('a builder who stood stuck at one stretch walks on to the next', async () => {
  await own(); const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = S.fire, out = {}; if (!S.has('swrMan')) return out; const m0 = E('swrMk')(t), on = () => { __pump(1, 50); E('swrTick')(); }; t.wnx = t.wsec = undefined; E('swrOrder')(t, m0 === 2 ? 3 : 2); S.walls(); const g = S.gates()[0]; S.at(t.x + (g.x - t.x) * 0.75, t.z + (g.z - t.z) * 0.75); t.wsec = E('SWR_SEC') * 0.9;
    let man = null; for (let i = 0; i < 200 && !man; i++) { on(); man = R.mobs.find(m => !m.dead && m.swf); } if (!man) return out; const p0 = man.swf, same = () => man.swf && Math.hypot(man.swf.x - p0.x, man.swf.z - p0.z) < 1.5; let i = 0; for (; i < 900 && same() && !man.dead; i++) { man.stuck = Math.max(man.stuck || 0, 5); on(); }   // (another stretch: walls laid out anew meanwhile give him the same one as a new piece)
    const off = () => { if (!man.swf) return 99; const [x, z] = E('swrAt')(man.swf, man.swu || 0); return Math.hypot(x - man.x, z - man.z); }; out.next = !!man.swf && !same(); if (!out.next) return out;
    out.from = +off().toFixed(1); let least = 99; const w = t.wsec; for (i = 0; i < 500 && man.swf && !man.dead && least > 0.8; i++) { least = Math.min(least, off()); t.wsec = w; on(); } out.to = +least.toFixed(1); out.secs = i / 20;   // (the work held still: some stretches are reached from outside, round by the gate)
    t.wsec = 0.01; for (i = 0; i < 60; i++) on(); t.wmk = m0; t.wnx = t.wsec = undefined; S.walls(); return out; });
  console.log(J(r)); assert.ok(r.next, 'he is given another stretch ' + J(r)); assert.ok(r.from > 1.5, 'some way off ' + J(r)); assert.ok(r.to < 1, 'and walks up to it ' + J(r));
});

test('stone bound with iron shows its iron, wants steel from a forge, and its gateways have clad leaves and a portcullis', async () => {
  await own(); const r = await ev(() => { const S = __S, t = S.fire, E = __E; if (!S.has('swrCost')) return {}; const was = t.wmk; t.wmk = 3; const g = S.gates()[0]; S.at(g.x, g.z); __E('camera').position.set(g.x, realmstead.groundAt(g.x, g.z) + 2, g.z); S.walls(); const out = { ring: S.round(0.5), cost: [1, 2, 3].map(k => E('swrCost')(t, k)), door: S.skins(g.x, g.z, 2.6, 0.5), low: 1e9 };
    // the lowest thing over the middle of the way: a rider goes under it
    for (const f of S.faces2(g.x, g.z, 1.2, 1)) for (const p of f.slice(0, 3)) if (Math.hypot(p[0] - g.x, p[2] - g.z) < 0.9) out.low = Math.min(out.low, p[1] - realmstead.groundAt(g.x, g.z)); t.wmk = was; S.walls(); return out; });
  assert.ok(r.ring, 'there is such a wall'); assert.ok(r.ring.every(s => s.iron > 0.005 && s.stone > 0.6 && s.wood < 0.02), 'iron on dressed stone ' + J(r.ring)); assert.ok(r.cost[2].steel > 0 && r.cost[2].iron > 0 && !r.cost[1].steel && Object.keys(r.cost[0]).join() === 'wood', 'prices ' + J(r.cost)); assert.ok(r.door.iron > 0.15, 'iron at the gateway ' + J(r.door)); assert.ok(r.low > 2.55, 'room to ride under: ' + r.low.toFixed(2) + ' m');
});

test('whatever it is made of you walk it, climb it and are stopped by it as before, and no stretch gapes or stands twice', async () => {
  await own(); const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = S.fire, was = t.wmk, out = { sig: [], holes: [], twice: [] }, n2 = v => Math.round(v * 100) / 100; for (const mk of [1, 2, 3]) { t.wmk = mk; S.walls(); const L = []; for (const G of E('wallGrid').values()) for (const w of G) if (Math.hypot(w.x - t.x, w.z - t.z) < t.r + 8) L.push([w.x, w.z, w.rot, w.hx, w.hz, w.hi || w.top || 0].map(n2).join()); const F = E('wallDebug').steps.filter(s => s.tx === t.x).map(s => [s.x, s.z, s.y0, s.y1].map(n2).join()); out.sig.push([...new Set(L)].sort().join('|') + '#' + F.sort().join('|')); out.n = L.length; out.f = F.length;
      // a line of sight from outside at half its height meets the wall at every stretch, near you and far off
      let W = S.ring(); const c = E('camera').position, h = new THREE.Vector3(), ray = new THREE.Ray(), V = a => new THREE.Vector3(...a); c.set(W[0].x, W[0].hi + 1, W[0].z); S.walls(); W = S.ring(); W.forEach((w, i) => { if (i % 3) return; const s = Math.sin(w.rot), k = Math.cos(w.rot), u = w.dx, x = w.x + k * u, z = w.z - s * u, y = w.hi - 1.2, T = S.faces2(x, z, 2.6, -9), at = d => { ray.origin.set(x - s * 4, y + d, z - k * 4); ray.direction.set(s, 0, k); let m = 1e9; for (const f of T) if (ray.intersectTriangle(V(f[0]), V(f[1]), V(f[2]), true, h)) m = Math.min(m, h.distanceTo(ray.origin)); return m; }, d = at(0); if (!(d > 2.4 && d < 3.5)) out.holes.push([mk, i, n2(d)]);
        const near = (E('SWR').L || []).includes(w), many = w.at.filter(([m, j]) => { const q = m.userData.sw, c = m.userData.wc; return q.at[j] < c.tiles[q.tl[j]].e; }).length; if (near ? many !== 0 : many !== 1) out.twice.push([mk, i, near, many]); }); } t.wmk = was; S.walls(); return { same: out.sig[0] === out.sig[1] && out.sig[1] === out.sig[2], n: out.n, f: out.f, holes: out.holes.slice(0, 6), twice: out.twice.slice(0, 6) }; });
  assert.ok(r.same && r.n > 100 && r.f > 3, 'walls and flights the same for each make ' + J(r)); assert.deepEqual(r.holes, []); assert.deepEqual(r.twice, []);
});

test('it takes no more triangles than the one tall wall did, and four draws for each make in view', async () => {
  await own(); const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = S.fire, was = t.wmk, out = [], n = g => (g.index ? g.index.count : g.attributes.position.count) / 3, old = [n(E('tallGeo')()), 48, n(E('tallArch')()), n(E('stairGeos')()[0])], W = S.ring(), c = E('camera'), g = S.gates()[0];
    const spots = [['by the gate', g.x + (t.x - g.x) * 0.3, g.z + (t.z - g.z) * 0.3, g.x, g.z], ['on the walk', W[5].x, W[5].z, W[30].x, W[30].z, W[5].hi + 1.7], ['from the fire', t.x, t.z, W[20].x, W[20].z]]; for (const mk of [1, 2, 3]) for (const [name, x, z, X, Z, y] of spots) { t.wmk = mk; c.position.set(x, y || R.groundAt(x, z) + 1.7, z); c.lookAt(X, R.groundAt(X, Z) + 3, Z); c.updateMatrixWorld(true); S.walls(); let now = 0, then = 0, draws = 0; const makes = new Set(); for (const m of R.wallsState().meshes) { const q = m.userData.sw, w = m.userData.wc; if (!q) continue; now += m.count * n(m.geometry); if (m.count) { draws++; makes.add(q.L[0].mk); } w.tiles.forEach((T, i) => { if (w.vis[i]) then += ((i + 1 < w.tiles.length ? w.tiles[i + 1].a : w.M0.length / 16) - T.a) * old[q.L[0].sj]; }); }
      const b = E('SWR').mesh; if (b) { now += n(b.geometry); draws++; } out.push({ mk, name, now: Math.round(now), then: Math.round(then), draws, makes: makes.size }); } t.wmk = was; S.walls(); return { out, old }; });
  assert.ok(r.out.every(o => o.now <= o.then * 1.02), 'triangles now and with the old shapes ' + J(r)); assert.ok(r.out.every(o => o.draws <= o.makes * 4 + 1), 'four draws for each make in view and one for what is near ' + J(r.out.map(o => [o.draws, o.makes])));
});

test('a gate and a stretch of it bear fewer blows in timber and more bound with iron, and a ring round open land counts in a siege', async () => {
  await own(); const r = await ev(() => { const E = __E, R = realmstead, S = __S, c = E('CITIES').find(c => c.t && c.t.fac && c.gates.length && c.segs.length && c.K.wallH), was = c.t.wmk, blows = () => { const g = c.gates[0], h = g.hp; g.hp = undefined; for (let k = 0; k < 3; k++) E('damageGate')(c, 0, 23, 'x'); const lost = 420 - g.hp; g.hp = h; return Math.ceil(420 / (lost / 3)); };
    const out = { gate: [], odds: [] }; for (const mk of [1, 2, 3]) { c.t.wmk = mk; out.gate.push(blows()); } c.t.wmk = was; const t = S.fire, m0 = t.wmk, g0 = t.guard; t.guard = 40; for (const mk of [1, 2, 3]) { t.wmk = mk; let n = 8; while (n < 400 && E('siegeOdds')({ n, arch: Math.round(n / 6), fac: c.t.fac }, t) < 0.5) n += 2; out.odds.push(n); } t.wmk = m0; t.guard = g0; return out; });
  assert.ok(r.gate[0] < r.gate[1] * 0.75 && r.gate[2] > r.gate[1] * 1.4, 'blows of a ram a gate bears in timber, stone, iron-bound ' + J(r.gate)); assert.ok(r.odds[0] < r.odds[1] && r.odds[1] < r.odds[2], 'how many must come to have even odds before your land ' + J(r.odds));
});

test('it is saved and told to friends, a world from before keeps its stone, and only who rules may order it', async () => {
  await own(); const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = S.fire, out = {}, by = () => R.towers.find(q => Math.hypot(q.x - t.x, q.z - t.z) < 1); t.wmk = 3; t.wnx = undefined; if (!S.has('swrOrder')) return out; const d = JSON.parse(JSON.stringify(E('serialize')())), q = d.structs.find(s => s.id === t.id);
    out.wire = (({ wmk, wnx, wsec }) => [wmk, wnx || 0, wsec || 0])(JSON.parse(JSON.stringify(E('structUpd')(t)))); const s0 = E('structSig')(t); t.wnx = 1; t.wsec = 30; out.sig = E('structSig')(t) !== s0; t.wnx = undefined; t.wsec = undefined;
    const req = (uid, m) => { E('hostReq')({ op: 'wall', id: t.id, m, fac: t.fac }, uid); const v = t.wnx; t.wnx = t.wsec = undefined; return v || 0; }; out.stranger = req('u_stranger0000000', 1); out.ruler = req(E('MY_ID'), 1); out.odd = req(E('MY_ID'), 9);
    q.wnx = 2; q.wsec = 40; E('loadGame')(d); __pump(4, 16.7); let u = by(); out.back = [u.wmk, u.wnx, Math.round(u.wsec)]; delete q.wmk; delete q.wnx; delete q.wsec; E('loadGame')(d); __pump(4, 16.7); u = by(); S.fire = u; out.old = [u.wmk === undefined, u.tier]; S.walls(); const W = R.claimWalls.tall.filter(w => w.fac === u.fac); out.skin = S.skins(W[3].x, W[3].z, 1.6, 0.5); return out; });
  assert.deepEqual(r.wire, [3, 0, 0], 'sent to friends'); assert.ok(r.sig, 'a change is sent'); assert.deepEqual([r.stranger, r.ruler, r.odd], [0, 1, 0], 'asked by a stranger, by who rules, for what there is not'); assert.deepEqual(r.back.slice(0, 2), [3, 2]); assert.ok(Math.abs(r.back[2] - 40) < 3, 'the work goes on where it was ' + J(r.back)); assert.deepEqual(r.old, [true, 3]); assert.ok(r.skin.stone > 0.9, 'an older world\'s wall is stone ' + J(r.skin));
});

test('no errors', () => { assert.deepEqual(errors, []); });
