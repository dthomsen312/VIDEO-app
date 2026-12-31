// The bank (edits219, parts/bank.js; the owner on 31 December: "the bank should look like a bank"). It was a stone booth of two and a half metres on a
// town's square. It is a building now, in the place of a home near the square, and one can be built on one's own land.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/bank.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { FIND } from './levelfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = v => JSON.stringify(v);
// each town of world 4242 that is no village, as it was before it had a bank: how many homes, a sum over where each stands and how large it is, how many people live
// there and a sum over who lives in which
const WAS = [[0, 245, 4168328966, 360, 2398235425], [1, 71, 2180133378, 93, 3386484550], [2, 22, 3110612875, 16, 2536179388], [4, 26, 2841036176, 16, 1001519564], [6, 19, 2220172303, 16, 1046699234]];
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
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
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(HELP); await page.evaluate(FIND);
  await page.evaluate(() => {
    const R = realmstead, E = __E, B = window.__K = {}, P = R.player; R.INTRO.on = false;
    B.towns = () => { for (const c of R.cities) E('townNamed')(c); return R.cities.filter(c => c.kind !== 'village'); };
    B.loc = (h, x, z) => { const C = Math.cos(h.ry), S = Math.sin(h.ry), dx = x - h.x, dz = z - h.z; return [dx * C - dz * S, dx * S + dz * C]; };
    B.wor = (h, x, z) => E('rotL')(h.x, h.z, h.ry, x, z);
    // the bank's counter in a town, and the house it stands in
    B.of = c => { const s = E('cityStations')(c).filter(s => s.kind === 'bank'), h = s.length && c.houses.find(h => { const [x, z] = B.loc(h, s[0].x, s[0].z); return Math.abs(x) < h.w / 2 && Math.abs(z) < h.d / 2; }); return { s, h: h || null }; };
    B.sum = c => { const mix = (h, v) => { h = Math.imul(h ^ v, 0x9E3779B1); return (h ^ h >>> 15) >>> 0; }; let h = 7, n = 11, m = 0; for (const q of c.houses) for (const v of [q.x * 50, q.z * 50, q.ry * 500, q.w * 100, q.d * 100]) h = mix(h, Math.round(v) | 0); for (const q of E('dayNames')(c).L) if (q.home) { m++; n = mix(mix(n, c.houses.indexOf(q.home)), q.job.length * 31 + q.job.charCodeAt(0) | 0); } return [R.cities.indexOf(c), c.houses.length, h, m, n]; };
    B.at = t => { R.setTime(Math.floor(R.time) + t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
    B.put = (x, z, y) => { y = y === undefined ? E('mobFloor')(x, undefined, z, 0.4) : y; Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 100 }); };
    B.walk = (x, z, n, near) => { let i = 0; for (; i < n; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < (near || 0.25)) break; R.cam.yaw = Math.atan2(x - P.x, z - P.z); R.keys.KeyW = 1; R.step(1, 1 / 30); P.food = 100; } R.keys.KeyW = 0; R.step(4, 1 / 30); return i; };
    // its own parts as they are made, in its frame
    B.parts = h => { const L = [], put = (M, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { const K = [sx, sy, sz].map(v => v === undefined ? 1 : v); L.push({ g, c, surf: E('PSURF'), pane: E('PANE'), hid, x, y, z, ry: ry || 0, K, rx: rx || 0, pk: E('PK'), m: E('TRS')(x, y, z, ry || 0, ...K, rx || 0), at: '', at2: '' }); return {}; }; E('houseParts')(h, new THREE.Matrix4(), put, '#7a2430'); return L; };
    B.tris = L => L.reduce((n, p) => n + (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3, 0);
    B.meshes = L => L.map(p => { const m = new THREE.Mesh(p.g, new THREE.MeshBasicMaterial({ side: 2 })); m.matrixAutoUpdate = false; m.matrix.copy(p.m); m.matrixWorld.copy(p.m); return m; });
    // the first thing met from (x,y,z) along (a,b,c)
    B.ray = (M, p, d, far) => { const r = new THREE.Raycaster(new THREE.Vector3(...p), new THREE.Vector3(...d).normalize(), 0, far || 30), q = r.intersectObjects(M, false)[0]; return q ? { d: q.distance, p: q.point.toArray() } : null; };
    B.offers = () => E('getActions')().filter(a => a.key === 'E' && !a.more);
  });
});
after(async () => { if (browser) await browser.close(); });

test('every town that is no village has one bank, in the place of a home near its square; no booth stands there, no home has moved and the same people live in them', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead; const T = K.towns(); return { towns: T.map(c => { const { s, h } = K.of(c); E('squareHold')(c); return { i: R.cities.indexOf(c), n: s.length, home: h ? c.houses.indexOf(h) : null, far: h ? +Math.hypot(h.x - c.anchor.x, h.z - c.anchor.z).toFixed(1) : null, trade: h && (h.shop || h.hall) || null, hold: c.cols.filter(w => w.spot === 'bank').length, sum: K.sum(c), spots: E('townSpots')(c).filter(s => s.kind === 'bank').length }; }), villages: R.cities.filter(c => c.kind === 'village').map(c => K.of(c).s.length) }; });
  assert.ok(r.towns.length >= 5); assert.deepEqual(r.towns.filter(q => q.n !== 1 || q.spots !== 1 || q.home === null).map(J), [], 'towns without one bank in a house'); assert.deepEqual(r.towns.filter(q => q.far > 45 || q.trade || q.hold).map(J), [], 'too far, in a shop, or a booth that still holds one');
  assert.ok(r.villages.every(n => n === 0), 'villages with a bank'); if (SEED === 4242) assert.deepEqual(r.towns.map(q => q.sum), WAS, 'homes and who lives in them');
});

test('its doors let one in, its counter is reached on foot, and there E opens the bank’s page', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, P = R.player, out = []; for (const c of K.towns()) { const { s, h } = K.of(c); if (!h) { out.push({ none: true }); continue; } K.at(0.25); const D = E('houseDoor')(h), a = K.wor(h, D.dx, h.d / 2 + 3.2), b = K.wor(h, D.dx, h.d / 2 - 1.3); K.put(a[0], a[1]); R.step(20, 1 / 30); K.walk(b[0], b[1], 200); const [x, z] = K.loc(h, P.x, P.z), inn = P.inHouse === h; K.walk(s[0].x, s[0].z, 160, 1.15); R.cam.yaw = Math.atan2(s[0].x - P.x, s[0].z - P.z); R.step(6, 1 / 30);
      const L = K.offers(), q = { town: R.cities.indexOf(c), inn, at: [+x.toFixed(2), +z.toFixed(2)], left: +Math.hypot(s[0].x - P.x, s[0].z - P.z).toFixed(2), says: L.map(a => a.say || a.label).slice(0, 3) }; if (L[0]) { L[0].run(); q.open = !document.getElementById('town').hidden; q.tab = E('townTab'); q.of = E('townCity') === c; E('closeOverlay')('town'); } out.push(q); } return out; });
  assert.deepEqual(r.filter(q => q.none || !q.inn || q.says.length !== 1 || q.says[0] !== 'Bank' || !q.open || q.tab !== 'bank' || !q.of).map(J), []);
});

test('its ground floor is of blocks that stand out, its windows are barred, and the gate of its strongroom holds one', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, P = R.player, c = K.towns()[2], { h } = K.of(c); if (!h) return null; const L = K.parts(h).filter(p => !p.pane), M = K.meshes(L), W = E('homeWins')(h), w = h.w / 2, d = h.d / 2, out = { deep: [], bars: [], glass: 0 };
    // how far before the wall's line its face lies, asked along the front and one side between a knee and the first course: blocks proud of it, joints on it
    for (let i = 0; i < 160; i++) { const x = -w + 0.2 + (h.w - 0.4) * i / 159, q = K.ray(M, [x, 1.18, d + 3], [0, 0, -1]); if (q) out.deep.push(q.p[2] - d); } for (let i = 0; i < 160; i++) { const z = -d + 0.2 + (h.d - 0.4) * i / 159, q = K.ray(M, [w + 3, 1.18, z], [-1, 0, 0]); if (q) out.deep.push(q.p[0] - w); }
    out.proud = out.deep.filter(v => v > 0.035 && v < 0.12).length; out.joint = out.deep.filter(v => v > -0.01 && v < 0.02).length; out.n = out.deep.length; delete out.deep;
    // a hand's breadth is the widest gap between the bars of each window within reach of a ladder
    for (const [f, k] of [['front', 1], ['left', 1], ['right', 1]]) for (const o of W[f]) if (!o.door && o.t < 4.3 && o.b < 2.9 && o.w < 1) { let gap = 0, run = 0; for (let i = 0; i <= 120; i++) { const u = o.c - o.w / 2 + o.w * i / 120, y = (o.b + o.t) / 2 + 0.03, q = f === 'front' ? K.ray(M, [u, y, d + 1], [0, 0, -1], 1.6) : f === 'right' ? K.ray(M, [w + 1, y, u], [-1, 0, 0], 1.6) : K.ray(M, [-w - 1, y, u], [1, 0, 0], 1.6); run = q ? 0 : run + o.w / 120; gap = Math.max(gap, run); } out.bars.push(+gap.toFixed(3)); }
    // from the counter's end on foot toward the strongroom: one stops at its gate
    const p = E('bankPlan')(h), a = K.wor(h, 0, p.zf + 0.75), b = K.wor(h, 0, -d + 0.8); K.put(a[0], a[1], h.y + 0.14); R.step(4, 1 / 30); K.walk(b[0], b[1], 60); out.gate = +(K.loc(h, P.x, P.z)[1] - p.zf).toFixed(2); out.high = Math.min(...W.front.concat(W.left, W.right).filter(o => !o.door).map(o => o.b)); return out; });
  assert.ok(r, 'a bank'); assert.ok(r.proud > r.n * 0.7 && r.joint > 6, 'blocks and joints ' + J(r)); assert.ok(r.bars.length >= 4 && r.bars.every(g => g < 0.115), 'bars ' + J(r)); assert.ok(r.high > 2.2, 'windows one could climb in by ' + J(r)); assert.ok(r.gate > 0.2 && r.gate < 1.2, 'stopped at the gate ' + J(r));
});

test('no two of its faces lie in one plane and none looks the wrong way, its things stand on what is under them and cut nothing, and it costs no more than a home and a half', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, F = __F, V = __LV, G = E('CGEO'), plain = new Set([G.box, G.fbox, G.cyl, G.cyl8, G.ball, G.cone, G.cone4, G.prism, G.prismN]), out = [], FY = E('FLOOR_TOP')();
    for (const c of K.towns()) { const { h } = K.of(c); if (!h) { out.push({ none: true }); continue; } const u = h.w / 2, v = h.d / 2, all = K.parts(h), L = all.filter(p => { p.g.computeBoundingBox(); return !p.pane && p.y + p.g.boundingBox.max.y * p.K[1] > 0.02; }), eyes = []; for (let i = 0; i < 12; i++) for (const y of [1.7, 6]) eyes.push([11 * Math.cos(i * 0.5236), y, 11 * Math.sin(i * 0.5236)]); for (const x of [-0.62, -0.2, 0.2, 0.62]) for (const z of [-0.05, 0.4, 0.75]) for (const y of [1.7, 3.2]) eyes.push([x * u, y, z * v]);
      const size = p => { const b = p.g.boundingBox; return [(b.max.x - b.min.x) * p.K[0], (b.max.y - b.min.y) * p.K[1], (b.max.z - b.min.z) * p.K[2]].sort((a, q) => q - a)[1]; };
      const wrong = L.filter(p => { const A = p.g.attributes.position.array, N = p.g.attributes.normal.array, I = p.g.index ? p.g.index.array : null, m = I ? I.length : A.length / 3; let n = 0; for (let i = 0; i < m; i += 3) { const [a, b, q] = [0, 1, 2].map(k => (I ? I[i + k] : i + k) * 3), s = [0, 1, 2].map(k => A[b + k] - A[a + k]), t = [0, 1, 2].map(k => A[q + k] - A[a + k]), x = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; if (Math.hypot(...x) > 1e-9 && x[0] * N[a] + x[1] * N[a + 1] + x[2] * N[a + 2] < 0) n++; } return n > 0; }).map(p => [p.c, p.surf]);
      const near = c.houses.filter(q => q.kind === 'house' && !q.shop && Math.hypot(q.x - h.x, q.z - h.z) < 45).map(q => K.tris(K.parts(q))).sort((a, b) => b - a);
      // its things: none floats, none cuts into the house or another
      const T = L.map(p => F.tri(p.g, p.x, p.y, p.z, p.ry, ...p.K)), S = E('homeAll')(h).map(p => Object.assign({}, F.shape(p), { p })), bad = [], under = (x, z, y) => { let b = -1e9; for (const t of T) { if (x < t.lo[0] || x > t.hi[0] || z < t.lo[2] || z > t.hi[2]) continue; const W = t.v; for (let i = 0; i < t.ix.length; i += 3) { const a = t.ix[i] * 3, d = t.ix[i + 1] * 3, e = t.ix[i + 2] * 3, D = (W[d + 2] - W[e + 2]) * (W[a] - W[e]) + (W[e] - W[d]) * (W[a + 2] - W[e + 2]); if (Math.abs(D) < 1e-9) continue; const m = ((W[d + 2] - W[e + 2]) * (x - W[e]) + (W[e] - W[d]) * (z - W[e + 2])) / D, n = ((W[e + 2] - W[a + 2]) * (x - W[e]) + (W[a] - W[e]) * (z - W[e + 2])) / D; if (m < -1e-6 || n < -1e-6 || m + n > 1.000001) continue; const q = m * W[a + 1] + n * W[d + 1] + (1 - m - n) * W[e + 1]; if (q < y + 0.03 && q > b) b = q; } } return b; };
      for (let i = 0; i < S.length; i++) { const a = S[i], at = [a.p.k, +a.p.x.toFixed(2), +a.p.z.toFixed(2)], up = F.shape(Object.assign({}, a.p, { y: a.p.y + 0.006 })); if (!a.p.on && a.p.k !== 'lid') { const g = a.lo[1] - under(a.p.x, a.p.z, a.lo[1]); if (Math.abs(g) > 0.012) bad.push(['floats', ...at, +g.toFixed(3)]); }
        for (let j = i + 1; j < S.length; j++) { if (a.p.lid === S[j].p || S[j].p.lid === a.p) continue; const x = F.cross(up, S[j]); if (x) bad.push(['cuts', S[j].p.k, ...at]); } for (let j = 0; j < T.length; j++) { const x = F.cross(up, T[j]); if (x) { bad.push(['into', L[j].c, ...at, x.map(v => +v.toFixed(2))]); break; } } }
      out.push({ size: h.w + 'x' + h.d, tris: K.tris(all), near: near[0] || 0, wrong, nan: L.filter(p => p.g.attributes.position.array.some(v => !isFinite(v))).length, plain: L.filter(p => plain.has(p.g) && p.c !== '#8a857b' && size(p) > 0.45).map(p => [p.c, +size(p).toFixed(2)]), things: S.length, bad: bad.slice(0, 12),
        plane: V.find(L).filter(q => V.seen(q, eyes)).map(q => [L[q.a].c + ' ' + L[q.a].surf, L[q.b].c + ' ' + L[q.b].surf, q.C.map(v => +v.toFixed(3))]).slice(0, 20) }); } return out; });
  for (const q of r) { assert.ok(!q.none, 'a bank'); assert.deepEqual([q.wrong, q.nan, q.plain], [[], 0, []], q.size + ': faces that look the wrong way, broken corners, plain shapes'); assert.deepEqual(q.plane.map(J), [], q.size + ': in one plane'); assert.deepEqual(q.bad.map(J), [], q.size); assert.ok(q.things >= 8, 'things in it ' + q.things); assert.ok(q.tris < Math.max(12500, q.near * 1.6), q.size + ' triangles ' + q.tris + ' beside ' + q.near); }
});

test('the banker stands behind the counter by day, whoever strolls to the bank comes to its door, and by night it is lit', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, c = K.towns()[1], { s, h } = K.of(c), o = {}; if (!h) return null; const p = E('bankPlan')(h), q = K.wor(h, p.cx, p.zc + 1.3); K.at(0.2); K.put(q[0], q[1], h.y + 0.14); let w = []; for (let i = 0; i < 60 && !w.length; i++) { R.step(6, 1 / 30); R.renderFrame(1, 1 / 30); w = R.mobs.filter(m => m.job === 'k_bank' && !m.dead && Math.hypot(m.x - s[0].x, m.z - s[0].z) < 6); }
    o.keeper = w.map(m => { const [x, z] = K.loc(h, m.x, m.z); return { behind: +(p.zc - z).toFixed(2), off: +Math.abs(x - p.cx).toFixed(2), up: +(m.y - h.y).toFixed(2) }; });
    const t = E('townSpots')(c).find(s => s.kind === 'bank'), S = []; for (let i = 0; i < 30; i++) { const v = E('spotStroll')(c, t), [x, z] = K.loc(h, v.x, v.z); S.push([z - h.d / 2, E('colsHit')(v.x, v.z, 0.3) ? 1 : 0]); } o.stroll = S.filter(v => v[0] < 0.6 || v[0] > 4 || v[1]).length;
    K.at(0.72); R.step(8, 1 / 30); for (let i = 0; i < 14; i++) { R.step(1, 1 / 30); R.renderFrame(1, 1 / 30); } o.inn = R.player.inHouse === h; o.own = E('LMP').U.own.value.filter(v => v.w > 0.05).length; o.out = E('LMP').list.filter(l => l.own === h).length; return o; });
  assert.ok(r, 'a bank'); assert.equal(r.keeper.length, 1, 'one banker ' + J(r)); assert.ok(r.keeper[0].behind > 0.45 && r.keeper[0].behind < 1.6 && r.keeper[0].off < 2.4 && r.keeper[0].up > 0.05 && r.keeper[0].up < 0.45, J(r)); assert.equal(r.stroll, 0, 'strolls that do not end before its door'); assert.ok(r.inn && r.own >= 2, 'light within ' + J(r)); assert.ok(r.out >= 4, 'its windows shine ' + J(r));
});

test('one builds a bank of one’s own, however it is turned: one walks in, E at its counter opens the same page, nothing of it lies in one plane', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, P = R.player, out = { card: E('WORKDEFS' in window ? 'WORKDEFS' : 'WORK').some(w => w.id === 'bank'), L: [] }; K.at(0.25);
    // a level, dry, open place
    let best = null; for (let x = -900; x <= 900; x += 60) for (let z = -900; z <= 900; z += 60) { let lo = 1e9, hi = -1e9, bad = 0; for (let i = -2; i < 9; i++) for (let j = -1; j < 2; j++) { const y = R.groundAt(x + i * 14, z + j * 12); lo = Math.min(lo, y); hi = Math.max(hi, y); if (y < 1.5 || E('cityOf')(x + i * 14, z + j * 12, 20) || E('onRoad')(x + i * 14, z + j * 12)) bad++; } if (!bad && (!best || hi - lo < best.s)) best = { x, z, s: hi - lo }; } out.best = best.s;
    out.S = []; for (const [k, deg] of [[0, 0], [1, 30], [2, 77]]) { let s; const x = best.x + k * 30, z = best.z, q = { deg }; try { s = E('addStruct')('bank', x, z, { fac: P.fac, owner: E('MY_ID'), face: deg * Math.PI / 180, workers: [] }); } catch (e) { q.err = String(e.message); out.L.push(q); continue; } out.S.push(s.id); const h = (s.homes || [])[0] || (s.mini && s.mini.houses[0]); q.kind = h && h.kind; const st = (s.stations || []).find(t => t.kind === 'bank'); if (!h || !st) { out.L.push(q); continue; }
      q.turn = +(((h.ry - deg * Math.PI / 180) % 6.2832 + 6.2832) % 6.2832).toFixed(2); const D = E('houseDoor')(h), a = K.wor(h, D.dx, h.d / 2 + 3.6), b = K.wor(h, D.dx, h.d / 2 - 1.2); K.put(a[0], a[1]); R.step(40, 1 / 30); K.walk(b[0], b[1], 220); q.inn = P.inHouse === h; K.walk(st.x, st.z, 140, 1.15); R.cam.yaw = Math.atan2(st.x - P.x, st.z - P.z); R.step(6, 1 / 30); const L = K.offers(); q.says = L.map(a => a.say || a.label).slice(0, 3); const l = L.find(a => (a.say || a.label) === 'Bank'); if (l) { l.run(); q.open = !document.getElementById('town').hidden; q.tab = E('townTab'); q.title = document.getElementById('town').textContent.replace(/\s+/g, ' ').slice(0, 60); E('closeOverlay')('town'); } out.L.push(q); }
    return out; });
  assert.ok(r.card, 'on the building card'); assert.deepEqual(r.L.filter(q => q.err || q.kind !== 'bank' || !q.inn || !q.says || q.says[0] !== 'Bank' || q.says.length !== 1 || !q.open || q.tab !== 'bank').map(J), [], 'built banks');
});

test('after the world is saved and opened again the same home is the bank, and the ones that were built stand and open their page', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, key = () => K.towns().map(c => { const { h, s } = K.of(c); return h ? [c.houses.indexOf(h), +h.x.toFixed(2), +h.z.toFixed(2), +s[0].x.toFixed(2), +s[0].z.toFixed(2)].join() : 'none'; }), a = key(), built = () => E('structs').filter(s => s.type === 'bank').map(s => [s.id, ((s.stations || []).find(t => t.kind === 'bank') || {}).kind].join()), b0 = built(), d = JSON.parse(JSON.stringify(R.serialize())), extra = d.structs.filter(q => q.type === 'bank').map(q => Object.keys(q).filter(k => typeof q[k] === 'object' && q[k] && k !== 'workers')); R.loadGame(d); R.step(10, 1 / 30); return { a, b: key(), b0, b1: built(), sum: K.towns().map(K.sum), extra }; });
  assert.ok(!r.a.includes('none'), J(r.a)); assert.deepEqual(r.b, r.a, 'another home after loading'); assert.equal(r.b0.length, 3, J(r)); assert.deepEqual(r.b1, r.b0); if (SEED === 4242) assert.deepEqual(r.sum, WAS);
});

test('no errors on the page', async () => { assert.deepEqual(errors, []); });
