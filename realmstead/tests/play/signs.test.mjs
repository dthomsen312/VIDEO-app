// The signs of the trades (edits220). The owner, 31 December: shops should "be easily recognizable with signs. I want you to take references from old
// signs, like the baker or the bank." What hung under a shop's eave was a thing from its shelf, half a metre at most and too low to be seen from the street;
// smithies, halls and inns had none.
// So: over every shop, tavern, inn, smithy and hall hangs one emblem of its trade, about a metre large, from an arm of wrought iron, high enough to walk
// under, its flat side along the street; each has an outline of its own; it cuts through nothing, stands in nobody's way, and is there from afar.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/signs.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];
const say = L => J(L.slice(0, 6)) + (L.length > 6 ? ' and ' + (L.length - 6) + ' more' : '');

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
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok && __E('BEASTS').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    const E = __E, R = realmstead, X = window.__X = {}; R.INTRO.on = false;
    X.has = (() => { try { return typeof E('signOf') === 'function'; } catch (e) { return false; } })();
    { let k = 0; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50); E('innScan')(); E('innGridBuild')(); }
    // the trade a house should show: what it sells, or what it is
    X.want = h => h.kind === 'guild' ? 'guild' : h.kind === 'markethall' ? 'markethall' : h.kind === 'smithy' ? 'smith' : h.kind === 'house' && h.shop ? h.shop : null;
    X.homes = towns => { const L = []; for (const i of towns) for (const h of E('CITIES')[i].houses) if (X.want(h)) L.push({ c: E('CITIES')[i], h, k: X.want(h) }); return L; };
    X.inns = () => R.INNS.filter(n => n.houses).map(n => ({ c: null, n, h: n.houses[0], k: 'inn' }));
    X.name = o => o.k + ' at ' + Math.round(o.h.x) + ',' + Math.round(o.h.z);
    // everything a house is made of, in its own frame: {g, m, x, y, z, c, near, hang}; its lamps
    X.parts = h => { const L = [], G = [], g0 = E('HGLOW'); __E('window.__sg=v=>{ HGLOW=v; }'); window.__sg(G); const p0 = E('PSURF'); try { E('houseParts')(h, null, (B, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { const q = { g, m: E('TRS')(x, y, z, ry || 0, sx, sy, sz, rx || 0), x, y, z, c, near: !!g.userData.near, hang: !!g.userData.hang }; L.push(q); return q; }, '#aa3333'); } finally { window.__sg(g0); __E('PSURF=undefined'); } return { L, G }; };
    X.kinds = () => Object.keys(E('SIGN_MAKE'));
    // which emblems are among them: each shape belongs to one trade
    X.of = new Map(); X.arm = new Set(); X.index = () => { if (X.of.size) return; for (const k of X.kinds()) for (const [g] of E('signOf')(k).L) X.of.set(g, k); };
    X.sign = h => { const { L, G } = X.parts(h), Q = {}; if (!X.has) return { L, G, emblem: [], kinds: [] }; X.index(); const emblem = L.filter(q => X.of.has(q.g)); for (const q of emblem) (Q[X.of.get(q.g)] = Q[X.of.get(q.g)] || new Set()).add([q.x, q.y, q.z].map(v => v.toFixed(3)).join()); const o = emblem[0], arm = o ? L.filter(q => !X.of.has(q.g) && Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) < 1e-6) : []; return { L, G, emblem, arm, kinds: Object.entries(Q).map(([k, s]) => [k, s.size]) }; };
    X.pts = (L, f) => { const V = new THREE.Vector3(); for (const q of L) { const P = q.g.attributes.position; for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(q.m); f(V, q); } } };
    // what hung there until now, for the measure of it
    X.old = h => { try { const S = E('boardSet')(h), B = new THREE.Box3(); if (h.kind !== 'house' || !h.shop) return 0; for (const p of S.L) if (p.sign) B.expandByPoint(new THREE.Vector3(p.x - p.s[0] / 2, p.y, p.z - p.s[2] / 2)).expandByPoint(new THREE.Vector3(p.x + p.s[0] / 2, p.y + p.s[1], p.z + p.s[2] / 2)); if (B.isEmpty()) return 0; const s = B.getSize(new THREE.Vector3()); return +Math.max(s.x, s.y, s.z).toFixed(2); } catch (e) { return 0; } };
    // the outline of an emblem from the street, on 32 by 32 squares of 4.4 cm
    X.sil = (k, far) => { const Q = E('signOf')(k), n = 32, u = 1.4 / n, a = new Uint8Array(n * n), cx = (Q.x0 + Q.x1) / 2, cy = -Q.low + Q.h / 2; for (const [g] of Q.L) { if (far && g.userData.near) continue; const P = g.attributes.position.array, I = g.index ? g.index.array : null, m = I ? I.length : P.length / 3; for (let t = 0; t < m; t += 3) { const p = [0, 1, 2].map(j => { const v = (I ? I[t + j] : t + j) * 3; return [(P[v] - cx) / u + n / 2, (P[v + 1] - cy) / u + n / 2]; });
        const x0 = Math.max(0, Math.floor(Math.min(...p.map(q => q[0])))), x1 = Math.min(n - 1, Math.floor(Math.max(...p.map(q => q[0])))), y0 = Math.max(0, Math.floor(Math.min(...p.map(q => q[1])))), y1 = Math.min(n - 1, Math.floor(Math.max(...p.map(q => q[1])))), A = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]); if (Math.abs(A) < 1e-9) continue;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X0 = x + 0.5, Y0 = y + 0.5, e = (i, j) => ((p[j][0] - p[i][0]) * (Y0 - p[i][1]) - (p[j][1] - p[i][1]) * (X0 - p[i][0])) / A; if (e(0, 1) >= 0 && e(1, 2) >= 0 && e(2, 0) >= 0) a[y * n + x] = 1; } } } return a; };
  });
});
after(async () => { await browser?.close(); });

test('over each shop, tavern, smithy, hall and inn hangs one sign of its own trade, about a metre large', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, X = __X, bad = [], n = {}; let all = 0; for (const o of [...X.homes([0, 1, 2, 3, 4, 5]), ...X.inns()]) { all++; const s = X.sign(o.h), k = s.kinds; if (k.length !== 1 || k[0][1] !== 1 || k[0][0] !== o.k) { bad.push([X.name(o), k.length ? k : 'none', 'until now ' + X.old(o.h) + ' m']); continue; } n[o.k] = (n[o.k] || 0) + 1;
    const B = new THREE.Box3(); X.pts(s.emblem, v => B.expandByPoint(v)); const b = B.getSize(new THREE.Vector3()), big = Math.max(b.x, b.y, b.z), pole = !!E('signOf')(o.k).pole; if (big < 0.9 || big > (pole ? 2 : 1.45)) bad.push([X.name(o), 'large ' + big.toFixed(2)]); if (!s.arm.length) bad.push([X.name(o), 'no arm']); }
    return { bad, all, n }; });
  assert.ok(r.all > 110, 'looked at ' + r.all); assert.equal(r.bad.length, 0, r.bad.length + ' of ' + r.all + ' wrong: ' + say(r.bad));
});

test('one walks under each, 2.6 m clear and more; none hangs in a wall, a roof, an awning, a lantern or in another sign', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, X = __X, R = realmstead, bad = []; let n = 0, low = 9; if (!X.has) return { none: 1 }; const at = []; const eave = (q, t) => q.fl >= 2 ? 99 : E('eaveUnder')(q, t);
    for (const o of [...X.homes([0, 1, 4]), ...X.inns().slice(0, 6)]) { const h = o.h, s = X.sign(h); if (!s.emblem.length) { bad.push([X.name(o), 'none']); continue; } n++; const C = Math.cos(h.ry), N = Math.sin(h.ry), W = (x, z) => [h.x + x * C + z * N, h.z - x * N + z * C], hood = s.L.filter(q => !s.emblem.includes(q) && !s.arm.includes(q)); let m = 9, wall = 0, roof = 0; const near = o.c ? o.c.houses.filter(q => Math.hypot(q.x - h.x, q.z - h.z) < 22) : [h];
      const B = new THREE.Box3(); X.pts(s.emblem, v => B.expandByPoint(v)); const c0 = B.getCenter(new THREE.Vector3()), p0 = W(c0.x, c0.z); at.push([X.name(o), p0[0], h.y + c0.y, p0[1]]);
      let i = 0; X.pts([...s.emblem, ...s.arm], v => { if (i++ % 3) return; const p = W(v.x, v.z), y = h.y + v.y; m = Math.min(m, y - R.groundAt(p[0], p[1])); for (const q of near) { const qc = Math.cos(q.ry), qn = Math.sin(q.ry), dx = p[0] - q.x, dz = p[1] - q.z, lx = Math.abs(dx * qc - dz * qn), lz = Math.abs(dx * qn + dz * qc) - q.d / 2, top = q.kind === 'markethall' ? 0 : q.fl >= 2 ? 5.8 : 3; if (lx < q.w / 2 - 0.03 && lz < -0.03 && y < q.y + top) wall++;
          if (q.kind === 'house' && !(q.fl >= 2) && lx < q.w / 2 + 0.4 && lz > 0 && lz < 0.075 * q.d + 0.44) { const u = eave(q, lz); if (y > q.y + u - 0.02 && y < q.y + u + 0.45) roof++; } } });
      low = Math.min(low, m); if (m < 2.6) bad.push([X.name(o), 'low ' + m.toFixed(2)]); if (wall) bad.push([X.name(o), 'in a wall', wall]); if (roof) bad.push([X.name(o), 'in a roof', roof]);
      // what else is before its own front: the awning, the hood over the door, lanterns, the post itself
      const S = new THREE.Box3(), T = new THREE.Box3(); S.copy(B).expandByScalar(-0.02); for (const q of hood) { T.makeEmpty(); X.pts([q], v => T.expandByPoint(v)); if (T.intersectsBox(S) && !(T.max.x - T.min.x > 3 || T.max.z - T.min.z > 3)) bad.push([X.name(o), 'meets', q.c, T.min.toArray().map(v => +v.toFixed(2)), T.max.toArray().map(v => +v.toFixed(2))]); }
      for (const d of o.c ? o.c.decor : []) if (d.k === 'lamp' && Math.hypot(d.x - p0[0], d.z - p0[1]) < 0.9) bad.push([X.name(o), 'at a lamp']); }
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (Math.hypot(at[i][1] - at[j][1], at[i][3] - at[j][3]) < 1.3 && Math.abs(at[i][2] - at[j][2]) < 1.2) bad.push([at[i][0], 'at the sign of', at[j][0]]);
    return { bad, n, low }; });
  assert.ok(!r.none, 'there are no such signs'); assert.ok(r.n > 90, 'looked at ' + r.n); assert.equal(r.bad.length, 0, r.bad.length + ' wrong: ' + say(r.bad)); assert.ok(r.low >= 2.6);
});

test('no two have the same outline, and from afar each keeps its own', async () => {
  const r = await page.evaluate(() => { const X = __X; if (!X.has) return { none: 1 }; const K = X.kinds(), S = K.map(k => X.sil(k)), F = K.map(k => X.sil(k, true)), like = [], lost = []; for (let i = 0; i < K.length; i++) { let a = 0, b = 0; for (let q = 0; q < 1024; q++) { a += S[i][q]; b += S[i][q] & F[i][q]; } if (b / a < 0.86) lost.push([K[i], +(b / a).toFixed(2)]); for (let j = i + 1; j < K.length; j++) { let n = 0, u = 0; for (let q = 0; q < 1024; q++) { n += S[i][q] & S[j][q]; u += S[i][q] | S[j][q]; } if (n / u > 0.74) like.push([K[i], K[j], +(n / u).toFixed(2)]); } }
    return { n: K.length, like, lost }; });
  assert.ok(!r.none, 'there are no such signs'); assert.ok(r.n >= 25, 'emblems: ' + r.n); assert.deepEqual(r.like, []); assert.deepEqual(r.lost, []);
});

test('each hangs by its hooks: an eye on the emblem, links up to the arm', async () => {
  const r = await page.evaluate(() => { const E = __E, X = __X; if (!X.has) return { none: 1 }; const bad = []; let n = 0; const V = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), T = new THREE.Triangle(), q = new THREE.Vector3();
    const dist = (L, p, ok) => { let d = 9; for (const [g, col] of L) { if (ok && !ok(g, col)) continue; const P = g.attributes.position, I = g.index; for (let i = 0; i < I.count; i += 3) { a.fromBufferAttribute(P, I.getX(i)); b.fromBufferAttribute(P, I.getX(i + 1)); c.fromBufferAttribute(P, I.getX(i + 2)); if (Math.min(a.distanceTo(p), b.distanceTo(p), c.distanceTo(p)) > d + 1.2) continue; T.set(a, b, c).closestPointToPoint(p, q); d = Math.min(d, q.distanceTo(p)); } } return d; };
    for (const k of X.kinds()) { const Q = E('signOf')(k), arm = Q.pole ? null : E('signArm')(Q.arm, Math.max(1.1, Q.x1 + 0.05)), iron = E('SGC').iron; if (!Q.H.length) bad.push([k, 'no hook']); for (const h of Q.pole && !Q.H.length ? [] : Q.H) { n++; V.set(...h); const e = dist(Q.L, V, (g, col) => col !== iron || !g.userData.near); if (e > 0.045) bad.push([k, 'its eye is ' + e.toFixed(3) + ' from the emblem']); const top = Q.pole ? h[0] * Math.tan(Q.pole.a) : -0.01; for (let y = h[1] + 0.02; y < top; y += 0.03) { V.set(h[0], y, h[2] * (1 - (y - h[1]) / (top - h[1]))); const l = dist(Q.L, V, (g, col) => col === iron); if (l > 0.05) { bad.push([k, 'its chain is broken at ' + y.toFixed(2)]); break; } } if (arm) { V.set(h[0], 0, 0); if (dist(arm, V) > 0.03) bad.push([k, 'no bar over its hook']); } } }
    return { bad, n }; });
  assert.ok(!r.none, 'there are no such signs'); assert.ok(r.n > 35, 'hooks: ' + r.n); assert.deepEqual(r.bad, []);
});

test('a post holds whoever walks into it, and stands in nobody’s way', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, X = __X, R = realmstead; if (!X.has) return { none: 1 }; const bad = []; let n = 0, near = 9; const e = { r: 0.42, fac: null, x: 0, z: 0, y0: 0 }, push = E('pushOut'), seg = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l)); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); };
    for (const o of X.homes([0, 1, 4])) { const h = o.h, s = h._sgn; if (!s || s.post === undefined) continue; n++; const p = E('signWor')(h, s.x, s.z - 0.078); e.x = p[0]; e.z = p[1]; e.y0 = R.groundAt(p[0], p[1]); push(e, 2); if (Math.hypot(e.x - p[0], e.z - p[1]) < 0.3) bad.push([X.name(o), 'one walks through it']); let m = 9; for (const a of o.c.nodes) if (Math.abs(a.x - p[0]) < 30 && Math.abs(a.z - p[1]) < 30) for (const [j] of a.adj) if (o.c.nodes[j]) m = Math.min(m, seg(p[0], p[1], a, o.c.nodes[j])); near = Math.min(near, m); if (m < 0.4) bad.push([X.name(o), 'on people’s way ' + m.toFixed(2)]);
      const D = E('houseDoor')(h); if (D && Math.abs(s.x - D.dx) < 0.95) bad.push([X.name(o), 'before its door']); for (const f of o.c.foot) if (f.door && E('colHit')(f, p[0], p[1], 0.1)) bad.push([X.name(o), 'on a doorstep']); for (const w of o.c.cols) if (!w.tool && !w.over && E('colHit')(w, p[0], p[1], 0.1)) { bad.push([X.name(o), 'in something']); break; } }
    return { bad, n, near }; });
  assert.ok(!r.none, 'there are no such signs'); assert.ok(r.n > 80, 'posts: ' + r.n); assert.equal(r.bad.length, 0, r.bad.length + ' of ' + r.n + ': ' + say(r.bad));
});

test('what one builds oneself has its sign too, whichever way it looks', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, X = __X, R = realmstead; if (!X.has) return { none: 1 }; const bad = [], P = R.player; let n = 0, i = 0; const T = { healer: 'apothecary', library: 'library', school: 'school', mint: 'mint', florist: 'florist', bakery: 'baker', forge: 'smith' }, c = E('CITIES')[5], flat = (x, z) => { let a = 1e9, b = -1e9; for (let u = -8; u <= 8; u += 4) for (let v = -8; v <= 8; v += 4) { const y = R.groundAt(x + u, z + v); a = Math.min(a, y); b = Math.max(b, y); } return a > 1 && b - a < 1.4 && !E('cityOf')(x, z, 14) && !E('onRoad')(x, z, 9); };
    const spots = []; for (let x = -700; x <= 700 && spots.length < 21; x += 40) for (let z = -700; z <= 700 && spots.length < 21; z += 40) if (flat(x, z)) spots.push([x, z]);
    for (const t in T) for (const face of [0, 1.1, 3.9]) { const q = spots[i++]; if (!q) { bad.push([t, 'no place for it']); continue; } P.x = q[0] + 20; P.z = q[1]; P.y = R.groundAt(P.x, P.z); const s = E('addStruct')(t, q[0], q[1], { fac: P.fac, owner: E('MY_ID'), face, workers: [] }); if (!s || !s.mini) { bad.push([t, 'not built']); continue; } const h = s.mini.houses[0], o = h && h._sgn; if (!o || E('signTrade')(h) !== T[t]) { bad.push([t, face, 'no sign']); E('removeStruct')(s); continue; } n++;
        // what hangs, in the world: the points that say they hang (17 in the last of their four bytes)
        const B = new THREE.Box3(), V = new THREE.Vector3(); let low = 9; s.group.updateMatrixWorld(true); s.group.traverse(m => { const w = m.isMesh && m.geometry.attributes.wall; if (!w || !w.normalized) return; for (let k = 0; k < w.count; k++) if (w.array[k * 4 + 3] === 17) { V.fromBufferAttribute(m.geometry.attributes.position, k).applyMatrix4(m.matrixWorld); B.expandByPoint(V); low = Math.min(low, V.y - R.groundAt(V.x, V.z)); } }); if (B.isEmpty()) { bad.push([t, face, 'nothing hangs']); E('removeStruct')(s); continue; } const c0 = B.getCenter(new THREE.Vector3()), dx = c0.x - h.x, dz = c0.z - h.z, out = dx * Math.sin(h.ry) + dz * Math.cos(h.ry); if (low < 2.6) bad.push([t, face, 'low ' + low.toFixed(2)]); if (out < h.d / 2 + 0.8) bad.push([t, face, 'not before its front', +out.toFixed(2)]); if (o.post !== undefined) { const p = E('signWor')(h, o.x, o.z - 0.078); if (E('tlFree')(p[0], p[1], 0.05)) bad.push([t, face, 'its post holds nobody']); } E('removeStruct')(s); }
    return { bad, n }; });
  assert.ok(!r.none, 'there are no such signs'); assert.deepEqual(r.bad, []); assert.equal(r.n, 21);
});

test('they are part of the town’s own shapes, are there from a hundred metres off, stir in the wind near by, and cost little', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const E = __E, X = __X, R = realmstead, P = R.player; if (!X.has) return { none: 1 }; const far = [], fine = [], over = []; for (const k of X.kinds()) { let a = 0, b = 0; for (const [g] of E('signOf')(k).L) if (g.userData.near) b += g.index.count / 3; else a += g.index.count / 3; far.push(a); fine.push(b); if (a > 1900 || b > 4000) over.push([k, a, b]); } const avg = L => Math.round(L.reduce((a, b) => a + b, 0) / L.length);
    const c = E('CITIES')[1], L = X.homes([1]), go = (x, z) => { P.x = x; P.z = z; P.y = R.groundAt(x, z); P.peakY = P.y; P.lpx = undefined; }, mid = L.find(o => o.k === 'carpenter') || L[5], q = E('signWor')(mid.h, mid.h._sgn.x, mid.h._sgn.z + 0.8); for (let i = 0; i < 90; i++) { go(q[0] + 3, q[1] + 3); R.step(3, 1 / 60); __pump(1, 16.7); await new Promise(f => setTimeout(f, 5)); }
    const seen = off => { const found = new Map(); E('scene').traverse(m => { const w = m.isMesh && m.geometry && m.geometry.attributes.wall; if (!w || !w.normalized || m.material.visible === false) return; const u = m.geometry.attributes.position, e = m.matrixWorld.elements; for (let k = 0; k < w.count; k += 7) if (w.array[k * 4 + 3] === 17) { found.set(m, (found.get(m) || 0) + 1); } }); return found; };
    const near = seen(), mats = new Set([...near.keys()].map(m => m.material === E('cityMat') ? 'town' : m.material.userData && m.material.userData.uFade ? 'detail' : 'other')); const src = E('cityMat'); const sh = { uniforms: {}, vertexShader: '#include <begin_vertex>\n#include <shadowmap_vertex>', fragmentShader: 'void main() {' }; E('wallShader')(sh); return { over, far: avg(far), fine: avg(fine), meshes: near.size, mats: [...mats], stirs: /sin\(uSgT/.test(sh.vertexShader), n: L.length }; });
  assert.ok(!r.none, 'there are no such signs'); assert.deepEqual(r.over, []); assert.ok(r.far <= 950 && r.fine <= 2300, 'triangles, afar and near: ' + r.far + ', ' + r.fine); assert.ok(r.meshes >= 1, 'none in the town’s shapes'); assert.ok(!r.mats.includes('other'), J(r.mats)); assert.ok(r.stirs);
});

test('by night a small lantern burns on the arm of every tavern and inn', async () => {
  const r = await page.evaluate(() => { const E = __E, X = __X; if (!X.has) return { none: 1 }; const bad = []; let n = 0; for (const o of [...X.homes([0, 1, 2, 3, 4]).filter(o => o.k === 'tavern'), ...X.inns().slice(0, 5)]) { const s = X.sign(o.h), B = new THREE.Box3(); X.pts([...s.emblem, ...s.arm], v => B.expandByPoint(v)); B.expandByScalar(0.45); const V = new THREE.Vector3(), L = s.G.filter(g => B.containsPoint(V.setFromMatrixPosition(g.m)) && V.y > 2.3); n++; if (!L.length) bad.push(X.name(o)); } return { bad, n }; });
  assert.ok(!r.none, 'there are no such signs'); assert.ok(r.n >= 9, 'looked at ' + r.n); assert.deepEqual(r.bad, []);
});

test('no errors', () => { assert.deepEqual(errors, []); });
