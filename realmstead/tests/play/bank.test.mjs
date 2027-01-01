// The bank (edits219, parts/bank.js; the owner on 31 December: "the bank should look like a bank"). It was a stone booth of two and a half metres on a
// town's square. It is a building now, in the place of a home near the square, and one can be built on one's own land.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/bank.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { FIND } from './levelfind.mjs';
import { HELP as HANDS } from './ownhelp.mjs';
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
    const R = realmstead, E = __E, B = window.__K = {}; R.INTRO.on = false;   // (R.player: another object after a world is loaded)
    B.towns = () => { for (const c of R.cities) E('townNamed')(c); return R.cities.filter(c => c.kind !== 'village'); };
    B.loc = (h, x, z) => { const C = Math.cos(h.ry), S = Math.sin(h.ry), dx = x - h.x, dz = z - h.z; return [dx * C - dz * S, dx * S + dz * C]; };
    B.wor = (h, x, z) => E('rotL')(h.x, h.z, h.ry, x, z);
    // the bank's counter in a town, and the house it stands in
    B.of = c => { const s = E('cityStations')(c).filter(s => s.kind === 'bank'), h = s.length && c.houses.find(h => { const [x, z] = B.loc(h, s[0].x, s[0].z); return Math.abs(x) < h.w / 2 && Math.abs(z) < h.d / 2; }); return { s, h: h || null }; };
    B.sum = c => { const mix = (h, v) => { h = Math.imul(h ^ v, 0x9E3779B1); return (h ^ h >>> 15) >>> 0; }; let h = 7, n = 11, m = 0; for (const q of c.houses) for (const v of [q.x * 50, q.z * 50, q.ry * 500, q.w * 100, q.d * 100]) h = mix(h, Math.round(v) | 0); for (const q of E('dayNames')(c).L) if (q.home) { m++; n = mix(mix(n, c.houses.indexOf(q.home)), q.job.length * 31 + q.job.charCodeAt(0) | 0); } return [R.cities.indexOf(c), c.houses.length, h, m, n]; };
    B.at = t => { R.setTime(Math.floor(R.time) + t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
    B.put = (x, z, y) => { y = y === undefined ? E('mobFloor')(x, undefined, z, 0.4) : y; Object.assign(R.player, { x, z, y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 100 }); };
    B.walk = (x, z, n, near) => { const P = R.player; let i = 0; for (; i < n; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < (near || 0.25)) break; R.cam.yaw = Math.atan2(x - P.x, z - P.z); R.keys.KeyW = 1; R.step(1, 1 / 30); P.food = 100; } R.keys.KeyW = 0; R.step(4, 1 / 30); return i; };
    // its own parts as they are made, in its frame
    B.parts = h => { const L = [], put = (M, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { const K = [sx, sy, sz].map(v => v === undefined ? 1 : v); L.push({ g, c, surf: E('PSURF'), pane: E('PANE'), hid, x, y, z, ry: ry || 0, K, rx: rx || 0, pk: E('PK'), m: E('TRS')(x, y, z, ry || 0, ...K, rx || 0), at: '', at2: '' }); return {}; }; E('houseParts')(h, new THREE.Matrix4(), put, '#7a2430'); return L; };
    B.far = (h, L) => { const box = new THREE.Box3(), top = E('homeEaves')(h) + 0.25, o = { near: 0, mid: 0, far: 0 }, { u: U, v: V } = E('bankPlan')(h); for (const p of L) { const n = (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3, b = p.g.boundingBox || (p.g.computeBoundingBox(), p.g.boundingBox); box.copy(b).applyMatrix4(p.m); const X = box.max.x - box.min.x, Y = box.max.y - box.min.y, Z = box.max.z - box.min.z, inn = box.max.y <= top && box.min.x > -U + 0.02 && box.max.x < U - 0.02 && box.min.z > -V + 0.02 && box.max.z < V - 0.02, deep = inn && box.min.x > -U + 0.3 && box.max.x < U - 0.3 && box.min.z > -V + 0.3 && box.max.z < V - 0.3, D = [X, Y, Z].sort((a, b) => b - a);
      const k = p.pane ? 2 : deep || p.g.userData.near || D[0] < 0.75 || D[0] < 3.2 && D[1] < 0.32 ? 0 : inn || p.g.userData.mid ? 1 : 2; o.near += n; if (k > 0) o.mid += n; if (k > 1) o.far += n; } return o; };
    B.tris = L => L.reduce((n, p) => n + (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3, 0);
    B.meshes = L => L.map(p => { const m = new THREE.Mesh(p.g, new THREE.MeshBasicMaterial({ side: 2 })); m.matrixAutoUpdate = false; m.matrix.copy(p.m); m.matrixWorld.copy(p.m); return m; });
    // the first thing met from (x,y,z) along (a,b,c)
    B.ray = (M, p, d, far) => { const r = new THREE.Raycaster(new THREE.Vector3(...p), new THREE.Vector3(...d).normalize(), 0, far || 30), q = r.intersectObjects(M, false)[0]; return q ? { d: q.distance, p: q.point.toArray() } : null; };
    // a level, dry, open place, 140 m long to the east
    B.level = () => { let best = null; for (let x = -900; x <= 900; x += 45) for (let z = -900; z <= 900; z += 45) { let lo = 1e9, hi = -1e9, bad = 0; for (let i = -2; i < 9; i++) for (let j = -1; j < 2; j++) { const y = R.groundAt(x + i * 14, z + j * 12); lo = Math.min(lo, y); hi = Math.max(hi, y); if (y < 1.5 || E('cityOf')(x + i * 14, z + j * 12, 20) || E('onRoad')(x + i * 14, z + j * 12, 3)) bad++; } if (!bad && (!best || hi - lo < best.s)) best = { x, z, s: hi - lo }; } return best; };
    B.offers = () => E('getActions')().filter(a => a.key === 'E' && !a.more);
  });
});
after(async () => { if (browser) await browser.close(); });

test('every town that is no village has one bank, in the place of a home near its square; no booth stands there, no home has moved and the same people live in them', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead; const T = K.towns(); return { towns: T.map(c => { const { s, h } = K.of(c); E('squareHold')(c); return { i: R.cities.indexOf(c), n: s.length, home: h ? c.houses.indexOf(h) : null, far: h ? +Math.hypot(h.x - c.anchor.x, h.z - c.anchor.z).toFixed(1) : null, trade: h && (h.shop || h.hall) || null, hold: c.cols.filter(w => w.spot === 'bank').length, sum: K.sum(c), spots: E('townSpots')(c).filter(s => s.kind === 'bank').length, left: !h ? 0 : E('dormersOf')(h).length + E('homeWins')(h).up.length + (c.outsk || []).filter(o => { if (!o.hx) return false; const [x, z] = K.loc(h, o.x, o.z), a = o.ry - h.ry, X = Math.abs(Math.cos(a)) * o.hx + Math.abs(Math.sin(a)) * o.hz, Z = Math.abs(Math.sin(a)) * o.hx + Math.abs(Math.cos(a)) * o.hz; return Math.abs(x) - X < E('bankPlan')(h).u + 0.1 && Math.abs(z) - Z < E('bankPlan')(h).v + 0.1; }).length }; }), villages: R.cities.filter(c => c.kind === 'village').map(c => K.of(c).s.length) }; });
  assert.ok(r.towns.length >= 5); assert.deepEqual(r.towns.filter(q => q.n !== 1 || q.spots !== 1 || q.home === null).map(J), [], 'towns without one bank in a house'); assert.deepEqual(r.towns.filter(q => q.far > 45 || q.trade || q.hold).map(J), [], 'too far, in a shop, or a booth that still holds one'); assert.deepEqual(r.towns.filter(q => q.left).map(J), [], 'panes of the home over its roof, or things of its yard in its plinth');
  assert.ok(r.villages.every(n => n === 0), 'villages with a bank'); if (SEED === 4242) assert.deepEqual(r.towns.map(q => q.sum), WAS, 'homes and who lives in them');
});

test('its doors let one in, its counter is reached on foot, and there E opens the bank’s page', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, P = R.player, out = []; for (const c of K.towns()) { const { s, h } = K.of(c); if (!h) { out.push({ none: true }); continue; } K.at(0.25); const D = E('houseDoor')(h), a = K.wor(h, D.dx, h.d / 2 + 3.2), b = K.wor(h, D.dx, h.d / 2 - 1.3); K.put(a[0], a[1]); R.step(20, 1 / 30); const plates = () => { const o = E('stationsNear')(P.x, P.z, 17).map(t => E('plateOf')(t)).filter(Boolean).filter(t => t.a === 'Bank').length; return o; }, street = plates(); K.walk(b[0], b[1], 200); const [x, z] = K.loc(h, P.x, P.z), inn = P.inHouse === h, within = plates(); K.walk(s[0].x, s[0].z, 160, 1.15); R.cam.yaw = Math.atan2(s[0].x - P.x, s[0].z - P.z); R.step(6, 1 / 30);
      const L = K.offers(), q = { town: R.cities.indexOf(c), inn, plate: street + '' + within, at: [+x.toFixed(2), +z.toFixed(2)], left: +Math.hypot(s[0].x - P.x, s[0].z - P.z).toFixed(2), says: L.map(a => a.say || a.label).slice(0, 3) }; if (L[0]) { L[0].run(); q.open = !document.getElementById('town').hidden; q.tab = E('townTab'); q.of = E('townCity') === c; E('hideOverlay')('town'); } out.push(q); } return out; });
  assert.deepEqual(r.filter(q => q.none || !q.inn || q.says.length !== 1 || q.says[0] !== 'Bank' || !q.open || q.tab !== 'bank' || !q.of || q.plate !== '10').map(J), []);
});

test('its foot leans out as a tower\'s does, its windows are barred, and the gate of its strongroom holds one', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, P = R.player, c = K.towns()[2], { h } = K.of(c); if (!h) return null; const { u: U, v: V, dx: D0 } = E('bankPlan')(h), L = K.parts(h).filter(p => !p.pane), M = K.meshes(L), W = E('homeWins')(h), w = h.w / 2, d = h.d / 2, out = { deep: [], bars: [], glass: 0 };
    // how far before the wall's line its face lies, asked along the front and one side between a knee and the first course: blocks proud of it, joints on it
    for (let i = 0; i < 160; i++) { const x = -w + 0.2 + (h.w - 0.4) * i / 159, q = K.ray(M, [x, 1.18, d + 3], [0, 0, -1]); if (q) out.deep.push(q.p[2] - V); } for (let i = 0; i < 160; i++) { const z = -d + 0.2 + (h.d - 0.4) * i / 159, q = K.ray(M, [w + 3, 1.18, z], [-1, 0, 0]); if (q) out.deep.push(q.p[0] - U); }
    // up to a man's height nothing of it stands beyond the wall of the home that was there: what leans on that has room
    out.over = -1; for (const y of [0.2, 0.62, 1.18, 1.7]) for (let i = 0; i <= 60; i++) { const a = -0.98 + 1.96 * i / 60, S = [[K.ray(M, [w + 3, y, a * d], [-1, 0, 0]), 0, 1, w], [K.ray(M, [-w - 3, y, a * d], [1, 0, 0]), 0, -1, w], [K.ray(M, [a * w, y, -d - 3], [0, 0, 1]), 2, -1, d]]; if (Math.abs(a * w - D0) > 1.75 && y > 0.5) S.push([K.ray(M, [a * w, y, d + 3], [0, 0, -1]), 2, 1, d]); for (const [q, k, e, m] of S) if (q) out.over = Math.max(out.over, e * q.p[k] - m); } out.over = +out.over.toFixed(3);
    out.proud = out.deep.filter(v => v > 0.035 && v < 0.12).length; out.joint = out.deep.filter(v => v > -0.01 && v < 0.02).length; out.n = out.deep.length; delete out.deep;
    // a hand's breadth is the widest gap between the bars of each window within reach of a ladder
    for (const [f, k] of [['front', 1], ['left', 1], ['right', 1]]) for (const o of W[f]) if (!o.door && o.t < 4.3 && o.b < 2.9 && o.w < 1) { let gap = 0, run = 0; for (let i = 0; i <= 120; i++) { const u = o.c - o.w / 2 + o.w * i / 120, y = (o.b + o.t) / 2 + 0.03, q = f === 'front' ? K.ray(M, [u, y, d + 1], [0, 0, -1], 1.6) : f === 'right' ? K.ray(M, [w + 1, y, u], [-1, 0, 0], 1.6) : K.ray(M, [-w - 1, y, u], [1, 0, 0], 1.6); run = q ? 0 : run + o.w / 120; gap = Math.max(gap, run); } out.bars.push(+gap.toFixed(3)); }
    // from the counter's end on foot toward the strongroom, the gate in the grille open behind one (edits231): one stops at its own
    const p = E('bankPlan')(h), a = K.wor(h, 0, p.zf + 0.75), b = K.wor(h, 0, -d + 0.8); h.bga = [1, 0]; K.put(a[0], a[1], h.y + 0.14); R.step(4, 1 / 30); K.walk(b[0], b[1], 60); out.gate = +(K.loc(h, P.x, P.z)[1] - p.zf).toFixed(2); h.bga = undefined; { const g = c.cols.filter(w => w.own === h && w.vgate); out.leaf = [g.length, L.filter(q => Math.abs(q.x - p.gate.x) < 0.01 && Math.abs(q.z - p.gate.z) < 0.01).length]; } out.high = Math.min(...W.front.concat(W.left, W.right).filter(o => !o.door).map(o => o.b)); return out; });
  assert.ok(r, 'a bank'); assert.ok(r.over < -0.004 && r.over > -0.1, 'beyond the home’s wall ' + J(r)); assert.ok(r.proud > r.n * 0.7, 'its foot ' + J(r)); assert.ok(r.bars.length >= 4 && r.bars.every(g => g < 0.115), 'bars ' + J(r)); assert.ok(r.high > 2.2, 'windows one could climb in by ' + J(r)); assert.ok(r.gate > 0.2 && r.gate < 1.2, 'stopped at the gate ' + J(r)); assert.deepEqual(r.leaf, [1, 0], 'the gate is one thing that holds you; its leaf moves and is drawn by itself (edits231; bank2.test.mjs asks for it)');
});

test('no two of its faces lie in one plane and none looks the wrong way, its things stand on what is under them and cut nothing, and it costs what its floors, its hall and its tracery may (edits231): 45000 triangles from close by, 9000 beyond 60 metres, 2500 from afar', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, F = __F, V = __LV, G = E('CGEO'), plain = new Set([G.box, G.fbox, G.cyl, G.cyl8, G.ball, G.cone, G.cone4, G.prism, G.prismN]), out = [], FY = E('FLOOR_TOP')();
    // (the sign that hangs over its door has its own checks, signs.test.mjs, and is not counted here)
    for (const c of K.towns()) { const { h } = K.of(c); if (h) K.parts(h); }   // (its shapes are made once they are asked for)
    const sign = new Set(E('typeof SGA') === 'undefined' ? [] : [...E('SGA').values(), ...[...E('SGQ').values()].map(q => q.L)].flat().map(l => l[0]));
    for (const c of K.towns()) { const { h } = K.of(c); if (!h) { out.push({ none: true }); continue; } const u = h.w / 2, v = h.d / 2, all = K.parts(h), L = all.filter(p => { p.g.computeBoundingBox(); return !p.pane && p.y + p.g.boundingBox.max.y * p.K[1] > 0.02; }), eyes = []; for (let i = 0; i < 12; i++) for (const y of [1.7, 6]) eyes.push([11 * Math.cos(i * 0.5236), y, 11 * Math.sin(i * 0.5236)]); for (const x of [-0.62, -0.2, 0.2, 0.62]) for (const z of [-0.05, 0.4, 0.75]) for (const y of [1.7, 3.2]) eyes.push([x * u, y, z * v]);
      const size = p => { const b = p.g.boundingBox; return [(b.max.x - b.min.x) * p.K[0], (b.max.y - b.min.y) * p.K[1], (b.max.z - b.min.z) * p.K[2]].sort((a, q) => q - a)[1]; };
      const wrong = L.filter(p => { if (sign.has(p.g)) return false; const A = p.g.attributes.position.array, N = p.g.attributes.normal.array, I = p.g.index ? p.g.index.array : null, m = I ? I.length : A.length / 3; let n = 0; for (let i = 0; i < m; i += 3) { const [a, b, q] = [0, 1, 2].map(k => (I ? I[i + k] : i + k) * 3), s = [0, 1, 2].map(k => A[b + k] - A[a + k]), t = [0, 1, 2].map(k => A[q + k] - A[a + k]), x = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; if (Math.hypot(...x) > 1e-9 && x[0] * N[a] + x[1] * N[a + 1] + x[2] * N[a + 2] < 0) n++; } return n > 0; }).map(p => [p.c, p.surf]);
      const near = c.houses.filter(q => q.kind === 'house' && !q.shop && Math.hypot(q.x - h.x, q.z - h.z) < 45).map(q => K.tris(K.parts(q))).sort((a, b) => b - a);
      // its things: none floats (five points under the middle of each, since one may lie in the joint between two slabs), none cuts into the house or another
      const T = L.map(p => F.tri(p.g, p.x, p.y, p.z, p.ry, ...p.K)), S = E('homeAll')(h).map(p => Object.assign({}, F.shape(p), { p })), bad = [], under = (x, z, y) => { let b = -1e9; for (const t of T) { if (x < t.lo[0] || x > t.hi[0] || z < t.lo[2] || z > t.hi[2]) continue; const W = t.v; for (let i = 0; i < t.ix.length; i += 3) { const a = t.ix[i] * 3, d = t.ix[i + 1] * 3, e = t.ix[i + 2] * 3, D = (W[d + 2] - W[e + 2]) * (W[a] - W[e]) + (W[e] - W[d]) * (W[a + 2] - W[e + 2]); if (Math.abs(D) < 1e-9) continue; const m = ((W[d + 2] - W[e + 2]) * (x - W[e]) + (W[e] - W[d]) * (z - W[e + 2])) / D, n = ((W[e + 2] - W[a + 2]) * (x - W[e]) + (W[a] - W[e]) * (z - W[e + 2])) / D; if (m < -1e-6 || n < -1e-6 || m + n > 1.000001) continue; const q = m * W[a + 1] + n * W[d + 1] + (1 - m - n) * W[e + 1]; if (q < y + 0.03 && q > b) b = q; } } return b; };
      for (let i = 0; i < S.length; i++) { const a = S[i], at = [a.p.k, +a.p.x.toFixed(2), +a.p.z.toFixed(2)], up = F.shape(Object.assign({}, a.p, { y: a.p.y + 0.006 })); if (!a.p.on && a.p.k !== 'lid') { const g = a.lo[1] - Math.max(...[[0, 0], [0.04, 0], [-0.04, 0], [0, 0.04], [0, -0.04]].map(([i, j]) => under(a.p.x + i, a.p.z + j, a.lo[1]))); if (Math.abs(g) > 0.012) bad.push(['floats', ...at, +g.toFixed(3)]); }
        for (let j = i + 1; j < S.length; j++) { if (a.p.lid === S[j].p || S[j].p.lid === a.p) continue; const x = F.cross(up, S[j]); if (x) bad.push(['cuts', S[j].p.k, ...at]); } for (let j = 0; j < T.length; j++) { const x = F.cross(up, T[j]); if (x) { bad.push(['into', L[j].c, ...at, x.map(v => +v.toFixed(2))]); break; } } }
      out.push({ size: h.w + 'x' + h.d, tris: K.tris(all), near: near[0] || 0, by: K.far(h, all.filter(p => !sign.has(p.g))), wrong, nan: L.filter(p => p.g.attributes.position.array.some(v => !isFinite(v))).length, plain: L.filter(p => plain.has(p.g) && p.c !== '#8a857b' && size(p) > 0.45).map(p => [p.c, +size(p).toFixed(2)]), things: S.length, bad: bad.slice(0, 12),
        plane: V.find(L).filter(q => V.seen(q, eyes)).map(q => [L[q.a].c + ' ' + L[q.a].surf, L[q.b].c + ' ' + L[q.b].surf, q.C.map(v => +v.toFixed(3))]).slice(0, 20) }); } return out; });
  for (const q of r) { assert.ok(!q.none, 'a bank'); assert.deepEqual([q.wrong, q.nan, q.plain], [[], 0, []], q.size + ': faces that look the wrong way, broken corners, plain shapes'); assert.deepEqual(q.plane.map(J), [], q.size + ': in one plane'); assert.deepEqual(q.bad.map(J), [], q.size); assert.ok(q.things >= 8, 'things in it ' + q.things); assert.ok(q.by.near < 45000 && q.by.mid < 9000 && q.by.far < 2500, q.size + ' triangles ' + J(q.by) + ' beside ' + q.near); }
});

test('from afar it stands whole, walls, panes and roof, and what the game takes for its walls (where its leaded glass hangs, how far the light of its rooms reaches, what sinks when one looks in) is where they stand', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, out = [], HT = E('HT');
    for (const c of K.towns()) { const { h } = K.of(c); if (!h) { out.push({ none: true }); continue; } const p = E('bankPlan')(h), W = h.w / 2, D = h.d / 2, C = Math.cos(h.ry), S = Math.sin(h.ry), o = { size: h.w.toFixed(1) + 'x' + h.d.toFixed(1), rays: 0, open: 0, where: [] }, at = K.wor(h, 0, D + 3);
      // the triangles a town draws at any distance (all that is no detail), those about the bank, in the bank's own frame
      K.put(at[0], at[1]); E('townNow')(c); c.mesh.updateMatrixWorld(true); const V = [], q = new THREE.Vector3(), t = new Float32Array(9);
      for (const m of c.mesh.children) { if (!m.isMesh || m.userData.detail || m.material.type === 'MeshBasicMaterial') continue; const A = m.geometry.attributes.position.array, I = m.geometry.index.array, M = m.matrixWorld;
        for (let i = 0; i < I.length; i += 3) { let near = true; for (let k = 0; k < 3; k++) { q.fromArray(A, I[i + k] * 3).applyMatrix4(M); const x = q.x - h.x, z = q.z - h.z; if (Math.abs(x) > 30 || Math.abs(z) > 30) { near = false; break; } t[k * 3] = x * C - z * S; t[k * 3 + 1] = q.y - h.y; t[k * 3 + 2] = x * S + z * C; }
          if (near && Math.min(t[0], t[3], t[6]) < W + 0.9 && Math.max(t[0], t[3], t[6]) > -W - 0.9 && Math.min(t[2], t[5], t[8]) < D + 0.9 && Math.max(t[2], t[5], t[8]) > -D - 0.9 && Math.max(t[1], t[4], t[7]) > 0.1) V.push(...t); } }
      E('townBare')(c); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); const M = [new THREE.Mesh(G, new THREE.MeshBasicMaterial({ side: 2 }))]; o.tris = V.length / 9;
      // an eye far off looks at every side: wall or pane wherever it looks (but in at the door), and roof from above
      const see = (n, from, dir, far, y) => { o.rays++; if (!K.ray(M, from, dir, far)) { o.open++; if (o.where.length < 6) o.where.push([n, ...from.map(v => +v.toFixed(1))]); } }, e = 0.25;
      for (let y = 0.2; y < 6.95; y += 0.45) for (let i = 0; i <= 24; i++) { const a = -0.96 + 1.92 * i / 24, x = a * p.u, z = a * p.v; if (y > 3.95 || Math.abs(x - p.dx) > p.a + 0.15) see('front', [x, y, D + e], [0, 0, -1], e + 0.47); see('back', [x, y, -D - e], [0, 0, 1], e + 0.47); see('right', [W + e, y, z], [-1, 0, 0], e + 0.47); see('left', [-W - e, y, z], [1, 0, 0], e + 0.47); }
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) see('roof', [(-1 + i / 4) * (W + 0.2), 12, (-1 + j / 4) * (D + 0.2)], [0, -1, 0], 5.2);
      // the leaded glass that is hung in windows near one, the box of light, the walls that sink, the openings one is seen through
      const off = (a, b) => +Math.abs(a - b).toFixed(3), row = [], panes = K.parts(h).filter(q => q.pane); E('roomRow')(h, row, 0); h._wa = undefined;
      o.glass = Math.max(...E('winAll')(h).map(w => Math.min(9, ...panes.filter(q => (w.f < 2 ? Math.abs(q.x - w.x) < 0.4 && q.z * w.z > 0 : Math.abs(q.z - w.z) < 0.4 && q.x * w.x > 0) && Math.abs(q.y - w.y) < 0.9).map(q => w.f < 2 ? off(q.z, w.z) : off(q.x, w.x)))));
      o.light = Math.max(off(row[4], p.u), off(row[5], p.v)); o.sink = Math.max(...E('cutWalls')(h, 0).map(w => off(Math.abs(w.n[0] ? w.x : w.z) + HT / 2, w.n[0] ? p.u : p.v)), ...E('cutWalls')(h, 0).map(w => off(w.len / 2, w.n[0] ? p.v : p.u)));
      const f = K.wor(h, W + 8, D + 8); o.eyes = Math.max(...E('winEyes')(h, { x: f[0], y: h.y + 1.7, z: f[1] }).L.map(q => off(Math.abs(q.at) + (E('typeof BKD') === 'number' ? E('BKD') : HT / 2), q.ax ? p.v : p.u)));
      out.push(o); } return out; });
  for (const o of r) { assert.ok(!o.none, 'a bank'); assert.ok(o.open <= o.rays * 0.004, 'one sees through it from afar ' + J(o)); assert.ok(o.glass < 0.02 && o.light < 0.02 && o.sink < 0.02 && o.eyes < 0.02, 'not where its walls stand ' + J(o)); }
});
test('the banker stands behind the counter by day, whoever strolls to the bank comes to its door, and by night it is lit', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, c = K.towns()[1], { s, h } = K.of(c), o = {}; if (!h) return null; const p = E('bankPlan')(h), q = K.wor(h, p.cx, p.zc + 1.3); K.at(0.2); K.put(q[0], q[1], h.y + 0.14); let w = []; for (let i = 0; i < 60 && !w.length; i++) { R.step(6, 1 / 30); R.renderFrame(1, 1 / 30); w = R.mobs.filter(m => m.job === 'k_bank' && !m.dead && Math.hypot(m.x - s[0].x, m.z - s[0].z) < 6); }
    o.keeper = w.map(m => { const [x, z] = K.loc(h, m.x, m.z); return { behind: +(p.zc - z).toFixed(2), off: +Math.abs(x - p.cx).toFixed(2), up: +(m.y - h.y).toFixed(2) }; });
    const t = E('townSpots')(c).find(s => s.kind === 'bank'), S = []; for (let i = 0; i < 30; i++) { const v = E('spotStroll')(c, t), [x, z] = K.loc(h, v.x, v.z); S.push([z - h.d / 2, E('colsHit')(v.x, v.z, 0.3) ? 1 : 0]); } o.stroll = S.filter(v => v[0] < 0.6 || v[0] > 4 || v[1]).length;
    K.at(0.72); R.step(8, 1 / 30); for (let i = 0; i < 14; i++) { R.step(1, 1 / 30); R.renderFrame(1, 1 / 30); } o.inn = R.player.inHouse === h; o.own = E('LMP').U.own.value.filter(v => v.w > 0.05).length; o.out = E('LMP').list.filter(l => l.own === h).length; return o; });
  assert.ok(r, 'a bank'); assert.equal(r.keeper.length, 1, 'one banker ' + J(r)); assert.ok(r.keeper[0].behind > 0.45 && r.keeper[0].behind < 1.6 && r.keeper[0].off < 2.4 && r.keeper[0].up > 0.05 && r.keeper[0].up < 0.45, J(r)); assert.equal(r.stroll, 0, 'strolls that do not end before its door'); assert.ok(r.inn && r.own >= 2, 'light within ' + J(r)); assert.ok(r.out >= 4, 'its windows shine ' + J(r));
});

test('one builds a bank of one’s own once one’s realm has a Town Square, however it is turned and on a slope: one walks in, E at its counter opens the same page, a villager keeps it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, P = R.player, it = E('WORK').find(w => w.id === 'bank'), out = { L: [] }; K.at(0.25); if (!it) return { none: true };
    if (!P.fac) E('foundRealm')();
    // a level, dry, open place, and one on a slope
    const best = K.level(); let hill = null;
    for (const lax of [1, 1.6, 2.4]) for (let x = hill ? 9999 : -1200; x <= 1200; x += 30) for (let z = -1200; z <= 1200; z += 30) { const Y = [-9, -4.5, 0, 4.5, 9].map(a => R.groundAt(x + a, z)), W = [-9, 0, 9].map(a => R.groundAt(x, z + a)), g = (Y[4] - Y[0]) / 18; if (Math.abs(g) > 0.15 / lax && Math.abs(g) < 0.25 && Math.abs(W[2] - W[0]) < 0.9 * lax && Y.every((y, i) => i === 0 || Math.abs((y - Y[i - 1]) / 4.5 - g) < 0.09 * lax) && Math.min(...Y, ...W) > 1.5 && !E('cityOf')(x, z, 30) && !E('onRoad')(x, z, 14) && !E('objsNear')(x, z, 11).length && (!hill || Math.abs(g) > hill.g)) hill = { x, z, g: Math.abs(g), up: Math.sign(g) }; }
    out.best = +best.s.toFixed(2); out.hill = hill && +hill.g.toFixed(2);
    // what it wants first
    const T = R.towers.filter(t => t.fac === P.fac), tw = T[0] || E('addStruct')('tower', best.x - 24, best.z, { fac: P.fac, tier: 2, owner: E('MY_ID') }), tiers = T.map(t => t.tier); for (const t of T) t.tier = Math.min(2, t.tier); tw.tier = 2; out.small = E('lockReason')(it); out.pic = !!E('ICONS').bank; const lock = E('cardLock')(it); out.lock = lock && lock.join(); tw.tier = 3; out.big = E('lockReason')(it);
    out.S = []; const places = [[0, best.x, best.z], [30, best.x + 30, best.z], [77, best.x + 60, best.z]]; if (hill) places.push([hill.up > 0 ? -90 : 90, hill.x, hill.z]);
    for (const [deg, x, z] of places) { let s; const q = { deg }; try { s = E('addStruct')('bank', x, z, { fac: deg === 77 ? R.factions.find(f => f.id !== P.fac && f.id !== 'outlaws' && !E('hostileToPlayer')(f.id)).id : P.fac, owner: E('MY_ID'), face: deg * Math.PI / 180, workers: [] }); } catch (e) { q.err = String(e.message); out.L.push(q); continue; } out.S.push(s.id); const h = s.mini && s.mini.houses[0]; q.kind = h && h.kind; const st = (s.stations || []).find(t => t.kind === 'bank'); if (!h || !st) { out.L.push(q); continue; }
      q.turn = +(((h.ry - deg * Math.PI / 180) % 6.2832 + 6.2832) % 6.2832).toFixed(2); q.over = -1e9; for (let a = -h.w / 2 + 0.3; a < h.w / 2; a += 0.5) for (let b = -h.d / 2 + 0.3; b < h.d / 2; b += 0.5) { const p = K.wor(h, a, b); q.over = Math.max(q.over, R.groundAt(p[0], p[1]) - h.y - 0.13); } q.over = +q.over.toFixed(2);
      const D = E('houseDoor')(h), a = K.wor(h, D.dx, h.d / 2 + 5.2), b = K.wor(h, D.dx, h.d / 2 - 1.2); K.put(a[0], a[1], R.groundAt(a[0], a[1]) + 0.05); R.step(40, 1 / 30); K.walk(b[0], b[1], 260); q.inn = P.inHouse === h; K.walk(st.x, st.z, 140, 1.15); R.cam.yaw = Math.atan2(st.x - P.x, st.z - P.z); R.step(6, 1 / 30); const L = K.offers(); q.says = L.map(a => a.say || a.label).slice(0, 3); const l = L.find(a => (a.say || a.label) === 'Bank'); if (l) { l.run(); q.open = !document.getElementById('town').hidden; q.tab = E('townTab'); q.title = document.getElementById('town-title').textContent; const F = E('facById')[s.fac]; q.of = !!F && q.title.includes(F.name); const v = Math.floor(R.inv.coins || 0); R.give('coins', 30); E('renderTown')(); const b10 = [...document.querySelectorAll('#town-body button')].find(b => b.dataset.bank === 'in10'), S0 = E('jobsState')().bank; if (b10) b10.click(); q.saved = E('jobsState')().bank - S0; E('hideOverlay')('town'); }
      // a villager who works here goes in and stands behind the counter
      if (deg === 30 || Math.abs(deg) === 90) { const o = K.wor(h, -5, h.d / 2 + 6), m = E('spawnUnit')('villager', P.fac, o[0], o[1], 'worker'), p = E('bankPlan')(h); m.job = s; s.workers = [m]; let i = 0; for (; i < 60; i++) { R.step(15, 1 / 30); P.food = 100; const [X, Z] = K.loc(h, m.x, m.z); q.keeper = [+(X - p.kx).toFixed(2), +(Z - p.kz).toFixed(2), +(m.y - h.y).toFixed(2)]; if (m.dead || Math.hypot(q.keeper[0], q.keeper[1]) < 0.35) break; } q.took = i; const o2 = E('structById').get(out.S[0]); m.job = o2; o2.workers = [m]; s.workers = []; for (i = 0; i < 40; i++) { R.step(15, 1 / 30); P.food = 100; const [, Z] = K.loc(h, m.x, m.z); if (Math.abs(Z) > h.d / 2 + 0.5) break; } q.left = i < 40 && !m.dead; m.dead = true; o2.workers = []; }
      out.L.push(q); }
    T.forEach((t, i) => { t.tier = tiers[i]; }); return out; });
  assert.ok(!r.none, 'on the building cards'); assert.ok(r.pic && r.small === 'Needs a Town Square' && r.lock === 'Fire,Town Square' && r.big === '', 'what it wants ' + J([r.pic, r.small, r.lock, r.big])); assert.ok(r.hill, 'no slope found');
  assert.deepEqual(r.L.filter(q => q.err || q.kind !== 'bank' || q.over > 0.02 || !q.inn || !q.says || q.says[0] !== 'Bank' || q.says.length !== 1 || !q.open || q.tab !== 'bank' || !q.of || q.saved !== 10 || q.keeper && (!q.left || Math.hypot(q.keeper[0], q.keeper[1]) > 0.35 || q.keeper[2] < 0.15 || q.keeper[2] > 0.35)).map(J), [], 'built banks'); assert.equal(r.L.filter(q => q.keeper).length, 2);
});

test('one sets it down by hand where one looks: it is seen whole before it stands, the mouse wheel turns it, a home beside it keeps the line of its front; builders raise it, a site first, its roof before its lamps, and nobody is caged in it meanwhile; then the bank stands there', { timeout: 280000 }, async () => {
  await page.evaluate(HANDS);
  const r = await page.evaluate(() => { const E = __E, K = __K, S = __S, R = realmstead, P = R.player, A = E('AIM'), Z = S.get('RSE'), out = {}; if (!S.get('setWay')) return { none: 1 };
    const near = A.near, on = Z && Z.on, turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), B = E('BSIZE'); A.near = false; if (Z) Z.on = false; S.noon(); if (!P.fac) E('foundRealm')();
    const L = K.level(), fire = window.__fire = R.towers.find(t => t.fac === P.fac && t.tier >= 3) || E('addStruct')('tower', L.x - 24, L.z, { fac: P.fac, tier: 3, owner: E('MY_ID') }); S.rich(); S.fp(true);
    // level places for the bank with room for a home beside it
    const lots = S.lots(8.5, 2, 18); let q = null; const why = {}; for (const l of lots) { for (const from of [0, 2, 4]) { q = S.set('bank', l.x, l.z, 40, from, 12); q.from = from; if (q.s) break; P.build = null; __pump(1, 16.7); why[q.p.why || 'not where one looks'] = 1; } if (q.s) break; }
    out.lots = lots.length; out.why = Object.keys(why); const s = q && q.s, h = s && s.mini && s.mini.houses[0]; out.stands = !!h;
    if (h) { out.say = /turn/i.test(q.say); out.off = +Math.hypot(s.x - q.p.x, s.z - q.p.z).toFixed(3); out.head = +turn(h.ry, q.p.face).toFixed(3); out.turned = +(turn(q.p.face, q.from) * 180 / Math.PI).toFixed(1);
      const box = L => { const b = new THREE.Box3(); for (const m of L) if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.color && !m.geometry.attributes.pave) { m.updateMatrix(); m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); } const v = b.getSize(new THREE.Vector3()); return [v.x, v.z, v.y].map(k => +k.toFixed(1)); };
      out.ghost = box(E('setGhost')('bank').children); out.real = box(s.group.children); out.lift = +(E('setHouse')('bank') ? 0 : 1);
      // a home looked at beside it, 30 cm behind where the fronts would meet, from straight before them
      const u = (B.bank[0] + B.hut[0]) / 2 + 0.7; for (const e of [-1, 1]) { const a = K.wor(h, e * u, (B.bank[1] - B.hut[1]) / 2 - 0.3), c = K.wor(h, e * u, 11); S.put(c[0], c[1]); P.build = 'hut'; __pump(2, 16.7); S.look(a[0], a[1]); __pump(3, 16.7); const p = E('placementSpot')('hut'), l = K.loc(h, p.x, p.z); if (!p.ok && e < 0) continue; out.beside = [p.ok ? '' : p.why, +turn(p.face, h.ry).toFixed(3), +(l[1] + B.hut[1] / 2 - B.bank[1] / 2).toFixed(2) + 0]; break; }
      // it asks for the fire it needs
      const own = R.towers.filter(t => t.fac === P.fac), was = own.map(t => t.tier); for (const t of own) t.tier = Math.min(2, t.tier); E('SDN').q = null; P.build = 'bank'; out.small = E('placementSpot')('bank').why; own.forEach((t, i) => { t.tier = was[i]; }); E('SDN').q = null; P.build = null; __pump(2, 16.7); E('removeStruct')(s); }
    // builders raise what one sets down (edits224): the same bank once more on the same ground
    if (Z && h) { Z.on = Z.still = true; const at = q.from, w = S.set('bank', q.p.x, q.p.z, 40, at, 12), b = w.s, o = out.site = { why: w.p.why, type: b && b.type }; if (b && b.type === '~bank') { if (b.lv) E('lvgDone')(b);   // (its ground is level first, edits232)
        E('rseWhole')(b); const was = [b.x, b.z, b.face], hs = b.rg.h, p = E('bankPlan')(hs), g = b.rg.mesh.geometry, I = g.index.array, V = g.attributes.position.array, U = b.rg.U;
      const till = f => { b.rz = b.rn * (1 - f); E('rseDraw')(b); }, top = () => { const n = Math.min(I.length, g.drawRange.count); let y = -1e9; for (let i = 0; i < n; i++) y = Math.max(y, V[I[i] * 3 + 1]); return +y.toFixed(2); };
      // what is laid when so much of the work is done, each piece a box: does all of it rest on the ground or on what does
      const loose = () => { const n = g.drawRange.count, B = U.filter(u => u.e <= n).map(u => { const q = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (let i = u.b; i < u.e; i++) for (let k = 0; k < 3; k++) { const v = V[I[i] * 3 + k]; q[k * 2] = Math.min(q[k * 2], v); q[k * 2 + 1] = Math.max(q[k * 2 + 1], v); } return q; }), m = 0.09, hit = (a, c) => [0, 2, 4].every(k => a[k] - m < c[k + 1] && c[k] - m < a[k + 1]), on = B.map(q => q[2] < 0.25); for (let grew = true; grew;) { grew = false; B.forEach((q, i) => { if (!on[i] && B.some((c, j) => on[j] && hit(q, c))) on[i] = grew = true; }); } return on.filter(v => !v).length; };
      o.sec = b.rn; o.empty = !b.mini && !(b.stations || []).length; o.pieces = U.length; o.top = [0.1, 0.5, 0.9, 0.99999].map(f => { till(f); return top(); }); o.loose = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.96, 0.99999].map(f => { till(f); return loose(); });
      // whoever stands where the strongroom will be walks out at the door while its walls go up
      till(0.7); const a = K.wor(hs, 0.3, p.zf - 1); K.put(a[0], a[1], hs.y + 0.25); __pump(2, 33); const e0 = (p.c1 + p.U) / 2; for (const [x, z] of [[0, p.zf + 0.8], [e0, p.zf + 0.9], [e0, p.zc + 1.1], [p.dx, p.zc + 1.4], [p.dx, p.v + 3]]) K.walk(...K.wor(hs, x, z), 150); o.free = K.loc(hs, P.x, P.z).map(v => +v.toFixed(1));
      // the last of the work, and it is the bank
      Z.still = false; b.rz = 0.01; __pump(6, 33); const d = E('structs').find(s => s.type === 'bank' && Math.hypot(s.x - was[0], s.z - was[1]) < 0.02), e = d && d.mini && d.mini.houses[0]; o.done = !!e && !E('structs').includes(b) && e.kind === 'bank' && turn(e.ry, was[2]) < 0.01 && (d.stations || []).some(s => s.kind === 'bank'); if (d) E('removeStruct')(d); else E('removeStruct')(b); } else if (b) E('removeStruct')(b); Z.still = false; }
    S.fp(false); P.build = null; A.near = near; if (Z) Z.on = on; __pump(2, 16.7); return out; });
  assert.ok(!r.none, 'a page on which one sets things down by hand'); assert.ok(r.stands, 'no place for it: ' + J(r)); assert.ok(r.say, 'says that it can be turned');
  assert.ok(r.off < 0.02 && r.head < 0.01 && Math.abs(r.turned - 40) < 1.5, 'stands otherwise than shown ' + J([r.off, r.head, r.turned])); assert.ok(r.ghost.every((v, i) => Math.abs(v - r.real[i]) <= (i < 2 ? 0.8 : 2.6)) && !r.lift, 'shown as large as it is ' + J([r.ghost, r.real, r.lift]));
  assert.deepEqual(r.beside, ['', 0, 0], 'the home beside it'); assert.equal(r.small, 'Needs a Town Square');
  if (r.site) { const o = r.site; assert.equal(o.type, '~bank', 'a site first ' + J(o)); assert.equal(o.sec, 480); assert.ok(o.empty && o.pieces > 60, 'no counter in a footing ' + J([o.empty, o.pieces])); assert.ok(o.top[0] < 1 && o.top[1] < 9.8 && o.top[2] > o.top[3] - 0.05, 'footing, walls, roof, and what is small last ' + J(o.top)); assert.deepEqual(o.loose.filter(n => n), [], 'pieces in the air ' + J(o.loose)); assert.ok(o.free[1] > 5.5, 'caged while it is raised ' + J(o.free)); assert.ok(o.done, 'then the bank in its place ' + J(o)); }
});

test('a town that grows keeps its bank: at every step of its capital the same home, its counter in the house that stands there now, and E there opens the page', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, P = R.player, out = [], grow = (c, tier) => { c.t.tier = tier; R.growCity(c); for (let i = 0; i < 400 && R.growJob; i++) E('growStep')(1e9); }; K.at(0.25);
    for (const c of K.towns()) { if (!c.t) continue; const t0 = c.t.tier, n0 = c.houses.length, at = () => { const B = c.houses.filter(h => h.kind === 'bank'), s = E('townSpots')(c).filter(s => s.kind === 'bank'), q = E('cityStations')(c).filter(s => s.kind === 'bank'); return [B.length ? B.map(h => h.x.toFixed(2) + ' ' + h.z.toFixed(2)).join() : 'none', s.length === 1 && s[0].in === B[0] && q.length === 1 && q[0].in === B[0] ? 'here' : 'elsewhere']; }, was = at(), L = [];
      for (const tier of [Math.min(t0 + 1, E('TOP_TIER')), 7, 10, E('TOP_TIER')]) { grow(c, tier); L.push([tier, c.houses.length, ...at()]); }
      const { s, h } = K.of(c), q = { town: R.cities.indexOf(c), t0, n0, was, L }; if (h) { const D = E('houseDoor')(h), a = K.wor(h, D.dx, h.d / 2 + 3.2), b = K.wor(h, D.dx, h.d / 2 - 1.3); K.put(a[0], a[1]); R.step(10, 1 / 30); K.walk(b[0], b[1], 200); q.inn = P.inHouse === h; K.walk(s[0].x, s[0].z, 160, 1.15); R.cam.yaw = Math.atan2(s[0].x - P.x, s[0].z - P.z); R.step(6, 1 / 30); q.says = K.offers().map(a => a.say || a.label); }
      grow(c, t0); q.back = [c.houses.length, ...at()]; out.push(q); } return out; });
  assert.ok(r.length >= 4, 'towns with a fire ' + r.length); assert.ok(r.some(q => q.L.some(l => l[1] > q.n0 + 5)), 'none of them grew ' + J(r));
  assert.deepEqual(r.filter(q => q.was[0] === 'none' || [...q.L.map(l => l.slice(2)), q.back.slice(1)].some(l => l[0] !== q.was[0] || l[1] !== 'here') || !q.inn || J(q.says) !== '["Bank"]').map(J), []);
});

test('after the world is saved and opened again the same home is the bank, and the ones that were built stand and open their page', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, key = () => K.towns().map(c => { const { h, s } = K.of(c); return h ? [c.houses.indexOf(h), +h.x.toFixed(2), +h.z.toFixed(2), +s[0].x.toFixed(2), +s[0].z.toFixed(2)].join() : 'none'; }), a = key(), built = () => E('structs').filter(s => s.type === 'bank').map(s => [s.id, ((s.stations || []).find(t => t.kind === 'bank') || {}).kind].join()), b0 = built(), d = JSON.parse(JSON.stringify(R.serialize())), extra = d.structs.filter(q => q.type === 'bank').map(q => Object.keys(q).filter(k => typeof q[k] === 'object' && q[k] && k !== 'workers')); R.loadGame(d); R.step(10, 1 / 30); return { a, b: key(), b0, b1: built(), sum: K.towns().map(K.sum), extra }; });
  assert.ok(!r.a.includes('none'), J(r.a)); assert.deepEqual(r.b, r.a, 'another home after loading'); assert.ok(r.b0.length >= 3, J(r)); assert.deepEqual(r.b1, r.b0); if (SEED === 4242) assert.deepEqual(r.sum, WAS);
});

test('nobody is locked up in its strongroom, neither who saved in the home that is a bank now nor who stood where one is built: he is set down before its door; whoever saved elsewhere in it still stands there, whole and free', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, out = [];
    for (const [n, k] of [[1, 'room'], [2, 'over it'], [2, 'upstairs'], [1, 'counter']]) { const c = K.towns()[n], { h } = K.of(c); if (!h) { out.push([k, 'none']); continue; } const p = E('bankPlan')(h), [x, z, y] = k === 'room' ? [0.3, p.zf - 1.1, 0.13] : k === 'over it' ? [-0.4, p.zf - 1.0, 3.13] : k === 'upstairs' ? [-0.9, p.zc + 0.6, 3.13] : [p.cx, p.zc + 1.1, 0.13], at = K.wor(h, x, z);
      K.put(at[0], at[1], h.y + y); const hp = R.player.hp = 80, d = JSON.parse(JSON.stringify(R.serialize())); R.loadGame(d); const Q = R.player; Q.food = 100; R.step(40, 1 / 30); const b = K.of(K.towns()[n]).h, l = K.loc(b, Q.x, Q.z);
      out.push([k, Math.hypot(l[0] - x, l[1] - z) < 0.5 ? 'left there' : l[1] > p.v && Math.abs(l[0] - p.dx) < 1.5 && l[1] < p.v + 3 ? 'before the door' : 'moved ' + l.map(v => v.toFixed(1)), Math.abs(l[0]) < p.SW && l[1] < p.zf && Q.y - b.y < 3 ? 'locked up' : 'free', Math.round(Q.hp - hp) >= 0 ? 'whole' : 'hurt', +(Q.y - b.y).toFixed(1) < 0.6 ? '' : Math.abs(Q.y - b.y - E('BKF')) < 0.1 ? 'in the room over the hall' : 'in the air']); }
    // somebody builds his bank round one
    { const L = K.level(), x = L.x + 92, Q = R.player, p = E('bankPlan')({ w: 8.23, d: 7.43 }), a = E('rotL')(x, L.z, 0.5, 0.3, p.zf - 1.0); K.put(a[0], a[1]); R.step(4, 1 / 30); const s = E('addStruct')('bank', x, L.z, { fac: Q.fac || R.factions.find(f => f.id !== 'outlaws').id, owner: 'u-friend', face: 0.5, workers: [] }), h = s.mini.houses[0], q = E('bankPlan')(h), l0 = K.loc(h, Q.x, Q.z); R.step(40, 1 / 30); const l = K.loc(h, Q.x, Q.z);
      out.push(['built over one', Math.abs(l0[0]) < q.SW && l0[1] < q.zf && l0[1] > -q.v ? 'was in it' : 'was at ' + l0.map(v => v.toFixed(1)), Math.abs(l[0]) < q.SW && l[1] < q.zf && l[1] > -q.v ? 'locked up' : l[1] > q.v && Math.abs(l[0] - q.dx) < 1.5 && l[1] < q.v + 3 ? 'before the door' : 'at ' + l.map(v => v.toFixed(1))]); }
    return out; });
  assert.deepEqual(r.map(J), [['room', 'before the door', 'free', 'whole', ''], ['over it', 'left there', 'free', 'whole', 'in the room over the hall'], ['upstairs', 'left there', 'free', 'whole', 'in the room over the hall'], ['counter', 'left there', 'free', 'whole', ''], ['built over one', 'was in it', 'before the door']].map(J));
});
test('no errors on the page', async () => { assert.deepEqual(errors, []); });
