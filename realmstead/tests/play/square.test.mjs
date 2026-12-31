// The stands on a town's square and its market stalls (edits195, parts/square.js; the owner on 29 December: "I really don't love all these
// simple assets that you make. I think they need to be much more detailed, much more realistic."): notice board, trading post, bank and
// stable were bare boxes with balls on them, and one walked straight through them.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/square.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { FIND } from './levelfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = v => JSON.stringify(v);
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
    const R = realmstead, E = __E, F = __F, T = THREE, Q = window.__Q = {}; R.INTRO.on = false;
    Q.has = () => { try { return typeof E('squareParts') === 'function'; } catch (e) { return false; } };
    Q.kinds = ['board', 'market', 'bank', 'coach'];
    // a stand as it is made, at the origin on level ground: its parts with their matrices, and what is set out on it
    Q.at0 = kind => ({ kind, x: 0, y: 0, z: 0, face: 0 });
    Q.parts = kind => E('squareParts')(Q.at0(kind), '#7a2430').map(([g, c, surf, x, y, z, ry, q]) => { const X = Array.isArray(x) ? x[0] : x, k = Array.isArray(x) ? x[1] : 1, K = q || [k, k, k]; return { g, c, surf, x: X, y, z, ry, k: q ? 0 : k, K, m: E('TRS')(X, y, z, ry, ...K), at: '', at2: '' }; });
    Q.goods = kind => { const s = Q.at0(kind); E('squareSet')(s); return s._go.L; };
    Q.stands = () => R.cities.flatMap(c => E('townSpots')(c).filter(s => !s.in).map(s => ({ c, s })));   // (edits219: a town's bank is a house, bank.test.mjs)
    // how far above b's top anything of a hangs, straight down (their grids of 3 cm)
    const cell = 0.03, grid = S => { if (S.grid) return S.grid; const M = S.grid = new Map(), w = S.v; for (let i = 0; i < S.ix.length; i += 3) { const a = S.ix[i] * 3, b = S.ix[i + 1] * 3, c = S.ix[i + 2] * 3, X = [w[a], w[b], w[c]], Z = [w[a + 2], w[b + 2], w[c + 2]]; for (let x = Math.floor(Math.min(...X) / cell); x <= Math.floor(Math.max(...X) / cell); x++) for (let z = Math.floor(Math.min(...Z) / cell); z <= Math.floor(Math.max(...Z) / cell); z++) { const k = x * 4096 + z; let L = M.get(k); if (!L) M.set(k, L = []); L.push(i); } } return M; };
    Q.over = (S, x, z, f) => { const w = S.v; for (const t of grid(S).get(Math.floor(x / cell) * 4096 + Math.floor(z / cell)) || []) { const a = S.ix[t] * 3, b = S.ix[t + 1] * 3, c = S.ix[t + 2] * 3, d = (w[b + 2] - w[c + 2]) * (w[a] - w[c]) + (w[c] - w[b]) * (w[a + 2] - w[c + 2]); if (Math.abs(d) < 1e-9) continue; const l1 = ((w[b + 2] - w[c + 2]) * (x - w[c]) + (w[c] - w[b]) * (z - w[c + 2])) / d, l2 = ((w[c + 2] - w[a + 2]) * (x - w[c]) + (w[a] - w[c]) * (z - w[c + 2])) / d, l3 = 1 - l1 - l2; if (l1 >= -1e-6 && l2 >= -1e-6 && l3 >= -1e-6) f(l1 * w[a + 1] + l2 * w[b + 1] + l3 * w[c + 1]); } };
    Q.tri = p => F.tri(p.g, p.x, p.y, p.z, p.ry, ...p.K);
  });
});
after(async () => { if (browser) await browser.close(); });

test('each stand is a built thing: many worked parts, no bare block, drum or ball, its own goods on it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, Q = __Q, out = { has: Q.has(), kinds: {} }; if (!out.has) return out; const G = E('CGEO'), plain = new Set([G.box, G.fbox, G.cyl, G.cyl8, G.ball, G.cone]);
    for (const k of Q.kinds) { const L = Q.parts(k), S = Q.goods(k); let tris = 0; for (const p of L) tris += (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3; const nan = L.filter(p => p.g.attributes.position.array.some(v => !isFinite(v))).length;
      out.kinds[k] = { parts: L.length, tris, plain: L.filter(p => plain.has(p.g) && p.k > 0.06).length, nan, surf: [...new Set(L.map(p => Math.floor(p.surf)))].sort(), goods: S.length, sorts: new Set(S.map(p => p.k)).size }; } return out; });
  assert.ok(r.has, 'the stands are made part by part (squareParts)');
  for (const k in r.kinds) { const q = r.kinds[k]; assert.equal(q.plain, 0, k + ': plain shapes ' + J(q)); assert.equal(q.nan, 0, k + ': broken corners ' + J(q)); assert.ok(q.parts >= 7 && q.tris > 700 && q.tris < 9000, k + ': ' + J(q)); assert.ok(q.surf.length >= 2, k + ': of more than one stuff ' + J(q)); }
  assert.ok(r.kinds.market.sorts >= 9 && r.kinds.bank.sorts >= 3 && r.kinds.coach.sorts >= 2, 'goods on them ' + J(r.kinds));
});

test('no two faces of a stand lie in one plane, and its goods stand on it: none floats, none cuts into it or another', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, Q = __Q, F = __F, V = __LV, level = [], bad = []; let n = 0;
    for (const k of Q.kinds) { const P = Q.parts(k); for (const q of V.find(P, { min: 0.0004 })) level.push([k, P[q.a].c, P[q.b].c, q.C.map(v => +v.toFixed(3)), +(q.w || q.A || 0).toFixed(4)]);
      const B = P.map(p => Object.assign(Q.tri(p), { c: p.c })), L = Q.goods(k).map(p => Object.assign({}, F.shape(p), { p }));
      for (let i = 0; i < L.length; i++) { const a = L[i], tell = q => bad.push(Object.assign({ stand: k, piece: a.p.k, at: [a.p.x, a.p.y, a.p.z].map(v => +v.toFixed(2)) }, q)); n++; const up = F.shape(Object.assign({}, a.p, { y: a.p.y + 0.005 }));
        for (let j = i + 1; j < L.length; j++) if (!(a.p.pile && L[j].p.pile)) { const x = F.cross(up, L[j].p.y > a.p.y + 0.01 ? F.shape(Object.assign({}, L[j].p, { y: L[j].p.y + 0.01 })) : L[j]); if (x) tell({ cuts: L[j].p.k, there: x.map(v => +v.toFixed(3)) }); }
        for (const b of B) { const x = F.cross(up, b); if (x) tell({ into: b.c, there: x.map(v => +v.toFixed(3)) }); }
        // straight down from its lowest corners: the board, the ground or another piece within a centimetre and a half
        let g = 1e9; if (a.lo[1] < 0.02) g = Math.abs(a.lo[1]); for (let q = 0; q < a.v.length; q += 3) if (a.v[q + 1] < a.lo[1] + 0.03) for (const b of [...B, ...L]) if (b !== a) Q.over(b, a.v[q], a.v[q + 2], h => { const d = a.v[q + 1] - h; if (d > -0.02 && d < g) g = d; });
        for (const b of [...B, ...L]) if (b !== a && g > 0.015) for (let q = 0; q < b.v.length; q += 3) { if (b.v[q] < a.lo[0] || b.v[q] > a.hi[0] || b.v[q + 2] < a.lo[2] || b.v[q + 2] > a.hi[2] || Math.abs(b.v[q + 1] - a.lo[1]) > 0.1) continue; let l = 1e9; Q.over(a, b.v[q], b.v[q + 2], h => { l = Math.min(l, h); }); const d = l - b.v[q + 1]; if (l < 1e9 && d > -0.02 && d < g) g = d; } if (g > 0.015) tell({ floats: +g.toFixed(3) }); } }
    return { level, bad, n }; });
  assert.ok(r.n > 25, 'pieces looked at ' + r.n);
  assert.deepEqual([...r.level.slice(0, 12), ...r.bad.slice(0, 14)].map(J), [], 'faces in one plane: ' + r.level.length + ', pieces wrong: ' + r.bad.length + ' of ' + r.n);
});

test('from no side does one look into a stand or a stall through the back of a face', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, Q = __Q, T = THREE, rd = R.renderer, W = 240, H = 180, RT = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), out = [];
    // drawn twice: the fronts green, then the backs red wherever none is before them (a cloth is two faces in one place: its back a hair further off)
    const mat = (c, side) => new T.ShaderMaterial({ side, polygonOffset: side === T.BackSide, polygonOffsetFactor: 4, polygonOffsetUnits: 8, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'void main(){ gl_FragColor=vec4(' + c + ',1.0); }' }), G = mat('0.0,1.0,0.0', T.FrontSide), B = mat('1.0,0.0,0.0', T.BackSide), cam = new T.PerspectiveCamera(50, W / H, 0.05, 60);
    const look = (name, parts) => { const S = new T.Scene(), gr = new T.Mesh(new T.PlaneGeometry(30, 30), G); gr.rotation.x = -Math.PI / 2; gr.updateMatrixWorld(); S.add(gr); const M = parts.map(p => { const m = new T.Mesh(p.g, G); m.matrixAutoUpdate = false; m.frustumCulled = false; m.matrix.copy(p.m); S.add(m); return m; }); let worst = null, all = 0;
      for (const [D, y] of [[3.2, 1.7], [2.2, 1.2], [4.5, 5]]) for (let i = 0; i < 16; i++) { const t = i * 0.3927 + 0.1; cam.position.set(Math.sin(t) * D, y, Math.cos(t) * D); cam.lookAt(0, 1.5, 0); cam.updateMatrixWorld(); const ac = rd.autoClear; rd.setRenderTarget(RT); rd.setClearColor(0x000000, 1); rd.clear(); rd.autoClear = false; for (const m of M) m.material = G; gr.visible = true; rd.render(S, cam); for (const m of M) m.material = B; gr.visible = false; rd.render(S, cam); rd.readRenderTargetPixels(RT, 0, 0, W, H, px); rd.autoClear = ac; let n = 0, X = 0, Y = 0; for (let k = 0; k < W * H; k++) if (px[k * 4] > 128) { n++; X += k % W; Y += Math.floor(k / W); } all += n; if (n > 6 && (!worst || n > worst.n)) worst = { n, turn: +t.toFixed(1), D, x: Math.round(X / n), y: Math.round(Y / n) }; } rd.setRenderTarget(null); out.push({ name, all, worst }); };
    for (const k of Q.kinds) look(k, Q.parts(k)); const s0 = { x: 0, y: 0, z: 0, ry: 0, kind: 'baker', col: '#7a2430' }, L = []; for (const foot of [0, 0.4]) { L.length = 0; E('stallParts')(Object.assign({}, s0, { foot }), null, (b, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { L.push({ g, m: E('TRS')(x, y + foot, z, ry || 0, sx || 1, sy || 1, sz || 1, rx || 0) }); return {}; }); look('stall ' + foot, L); }
    return out; });
  assert.deepEqual(r.filter(q => q.worst).map(J), [], 'looked into from behind');
});

test('each stand has its place to itself: no bench, stall, well or other stand reaches into it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, bad = []; let n = 0; const HW = { board: [1.5, 0.52], market: [1.5, 0.95], bank: [1.5, 0.8], coach: [1.3, 0.72], guild: [1.1, 0.5] };
    const over = (a, b) => { const ax = q => [[Math.cos(q.ry), -Math.sin(q.ry)], [Math.sin(q.ry), Math.cos(q.ry)]]; for (const [ux, uz] of [...ax(a), ...ax(b)]) { const r = q => { const [p, w] = ax(q); return q.hx * Math.abs(p[0] * ux + p[1] * uz) + q.hz * Math.abs(w[0] * ux + w[1] * uz); }; if (Math.abs((a.x - b.x) * ux + (a.z - b.z) * uz) > r(a) + r(b)) return false; } return true; };
    for (const c of R.cities) { E('townNamed')(c); const S = E('townSpots')(c).map(s => ({ n: s.kind, x: s.x, z: s.z, ry: s.face, hx: HW[s.kind][0], hz: HW[s.kind][1] })), O = [...(c.stalls || []).map(s => ({ n: 'stall', x: s.x, z: s.z, ry: s.ry, hx: 1.12, hz: 0.72 })), ...(c.outsk || []).filter(o => o.t === 'bench' || o.t === 'dbench').map(o => ({ n: 'bench', x: o.x, z: o.z, ry: o.ry, hx: 0.9, hz: 0.2 })), ...(c.well ? [{ n: 'well', x: c.well.x, z: c.well.z, ry: 0, hx: 0.8, hz: 0.8 }] : [])];
      S.forEach((a, i) => { n++; for (const b of [...S.slice(i + 1), ...O]) if (over(a, b)) bad.push([R.cities.indexOf(c), a.n, b.n, +Math.hypot(a.x - b.x, a.z - b.z).toFixed(2)]); }); }
    return { n, bad, few: R.cities.filter(c => E('townSpots')(c).length < (c.kind === 'village' ? 3 : 4)).length }; });
  assert.ok(r.n >= 36, J(r)); assert.equal(r.few, 0, 'towns without one of their stands ' + J(r)); assert.deepEqual(r.bad, []);
});

test('what you see of a stand holds you, and nothing holds you where nothing stands', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, Q = __Q, F = __F, out = { n: 0, open: {}, air: {}, stands: 0 };
    for (const k of Q.kinds) { const w = Q.stands().find(q => q.s.kind === k); if (!w) continue; out.stands++; E('squareHold')(w.c); const s = w.s, P = Q.parts(k).map(Q.tri), G = Q.goods(k).map(p => F.shape(p)), C = [];
      // where the thing stands, seen from above: every corner and the middle of every side between a knee and a head
      const cell = 0.1, M = new Set(); for (const t of P) for (let i = 0; i < t.ix.length; i += 3) { const a = t.ix[i] * 3, b = t.ix[i + 1] * 3, c = t.ix[i + 2] * 3; for (let u = 0; u <= 6; u++) for (let v = 0; v <= 6 - u; v++) { const y = (t.v[a + 1] * u + t.v[b + 1] * v + t.v[c + 1] * (6 - u - v)) / 6; if (y < 0.4 || y > 1.5) continue; const x = (t.v[a] * u + t.v[b] * v + t.v[c] * (6 - u - v)) / 6, z = (t.v[a + 2] * u + t.v[b + 2] * v + t.v[c + 2] * (6 - u - v)) / 6; M.add(Math.round(x / cell) + ',' + Math.round(z / cell)); } }
      const S = [...M].map(q => q.split(',').map(v => v * cell));
      for (let lx = -2.4; lx <= 2.4; lx += 0.2) for (let lz = -2; lz <= 2; lz += 0.2) { let d = 1e9; for (const [x, z] of S) d = Math.min(d, Math.hypot(x - lx, z - lz)); const p = E('rotL')(s.x, s.z, s.face, lx, lz), L = (E('cityColsAt')(p[0], p[1]) || []).filter(c => c.spot === k), e = { x: p[0], z: p[1], y: s.y, r: 0.42 }; let held = false; for (const c of L) if (E('colHit')(c, e.x, e.z, 0.42)) held = true;
        out.n++; if (d < 0.16 && !held) (out.open[k] = out.open[k] || []).push([+lx.toFixed(1), +lz.toFixed(1)]); if (d > 0.85 && held) (out.air[k] = out.air[k] || []).push([+lx.toFixed(1), +lz.toFixed(1), +d.toFixed(2)]); } }
    return out; });
  assert.equal(r.stands, 3); assert.ok(r.n > 1000);
  assert.deepEqual(r.open, {}, 'seen and not held'); assert.deepEqual(r.air, {}, 'held by nothing');
});

test('you walk up to each and stop at it; from where you stop E does what the stand is for', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, Q = __Q, out = []; const all0 = window.__near;
    for (const { c, s } of Q.stands().filter(q => q.c === R.cities[1])) { const P = R.player, a = E('rotL')(s.x, s.z, s.face, 0, 3.4); R.setTime(Math.floor(R.time) + 0.25); E('squareHold')(c);
      Object.assign(P, { x: a[0], z: a[1], y: R.groundAt(a[0], a[1]), vx: 0, vy: 0, vz: 0, peakY: 0, lpx: undefined, hp: 100, food: 100 }); R.step(4, 1 / 30);
      const fx = s.x - P.x, fz = s.z - P.z; R.cam.yaw = Math.atan2(fx, fz); R.keys.KeyW = 1; R.step(70, 1 / 30); R.keys.KeyW = 0; R.step(6, 1 / 30);
      const c0 = Math.cos(s.face), s0 = Math.sin(s.face), dx = P.x - s.x, dz = P.z - s.z; out.push({ kind: s.kind, z: +(dx * s0 + dz * c0).toFixed(2), x: +(dx * c0 - dz * s0).toFixed(2), acts: E('getActions')().map(q => q.label.replace(/<[^>]*>/g, '')).slice(0, 5) }); }
    return out; });
  assert.ok(r.length >= 3, J(r));
  const want = { board: [0.4, 1.2], market: [1.0, 1.5], bank: [1.05, 1.55], coach: [0.95, 1.5], guild: [0.7, 1.4] };
  for (const q of r) assert.ok(q.z > want[q.kind][0] && q.z < want[q.kind][1] && Math.abs(q.x) < 0.8, 'stopped before the ' + q.kind + ': ' + J(q));
});

test('the townspeople go round the stands: no way of theirs runs through one, none is cut off, nobody strolls to a place inside one', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, out = { towns: 0, before: 0, through: 0, lost: 0, inside: 0, strolls: 0, routes: 0, crossing: 0 };
    const reach = c => { const N = c.nodes, seen = new Set([0]), q = [0]; while (q.length) for (const [b] of N[q.pop()].adj || []) if (!seen.has(b)) { seen.add(b); q.push(b); } return seen.size; };
    const at = n => n.at || n, cross = c => { const N = c.nodes; let n = 0; for (let u = 0; u < N.length; u++) for (const [v, , via] of N[u].adj || []) if (v > u) { const L = [at(N[u]), ...(via || []), at(N[v])]; let hit = false; for (let g = 1; g < L.length && !hit; g++) { const a = L[g - 1], b = L[g], k = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.2); for (let i = 0; i <= k && !hit; i++) { const x = a.x + (b.x - a.x) * i / (k || 1), z = a.z + (b.z - a.z) * i / (k || 1); for (const s of E('townSpots')(c)) for (const [hx, hz, dz] of E('SQHOLD')[s.kind]) { const p = E('rotL')(s.x, s.z, s.face, 0, dz), X = x - p[0], Z = z - p[1], C = Math.cos(s.face), S = Math.sin(s.face); if (Math.abs(X * C - Z * S) < hx + 0.35 && Math.abs(X * S + Z * C) < hz + 0.35) hit = true; } } } if (hit) n++; } return n; };
    for (const c of R.cities) { if (!c.nodes || !c.nodes.length) continue; out.towns++; const n0 = c._sqh === c.cols ? null : reach(c); out.before += c._sqh === c.cols ? 0 : cross(c); E('squareHold')(c); if (n0 !== null) out.lost += n0 - reach(c); out.through += cross(c);
      // whole walks across the square, from one end of the town to the other
      for (let i = 0; i < 8; i++) { const N = c.nodes, A = N[(i * 37) % N.length], B = N[(i * 53 + 11) % N.length], L = E('cityRoute')(c, A.x, A.z, B.x, B.z); if (L.length < 3) continue; out.routes++; let hit = false; for (let g = 1; g < L.length - 1 && !hit; g++) { const a = L[g - 1], b = L[g], k = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.2) || 1; for (let j = 0; j <= k && !hit; j++) { const x = a.x + (b.x - a.x) * j / k, z = a.z + (b.z - a.z) * j / k; if ((E('cityColsAt')(x, z) || []).some(w => w.spot && E('colHit')(w, x, z, 0.3))) hit = true; } } if (hit) out.crossing++; }
      for (let i = 0; i < 300; i++) { const p = E('strollPoint')(c); if (!p) continue; out.strolls++; if ((E('cityColsAt')(p.x, p.z) || []).some(w => w.spot && E('colHit')(w, p.x, p.z, 0.3))) out.inside++; } }
    return out; });
  console.log('ways:', J(r));
  assert.ok(r.towns >= 8 && r.strolls > 1500, J(r)); assert.equal(r.lost, 0, 'places nobody can walk to any more ' + J(r)); assert.ok(r.before > 5 && r.through === 0, 'ways through a stand ' + J(r)); assert.ok(r.routes > 60 && r.crossing === 0, 'whole walks through a stand ' + J(r)); assert.equal(r.inside, 0, 'strolls ending inside a stand ' + J(r));
});

test('a town that grows keeps its stands and what holds you at them, once each', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, c = R.cities[2], n = () => c.cols.filter(w => w.spot).length; E('buildTownProps')(c); const n0 = n(); E('buildTownProps')(c); const n1 = n();
    c.cols = c.cols.filter(w => !w.spot); E('buildTownProps')(c); return { n0, n1, n2: n(), mesh: !!(c.townMesh && c.townMesh.geometry), want: E('townSpots')(c).filter(s => !s.in).reduce((a, s) => a + E('SQHOLD')[s.kind].length, 0) }; });
  assert.ok(r.want >= 5 && r.mesh, J(r)); assert.deepEqual([r.n0, r.n1, r.n2], [r.want, r.want, r.want], J(r));
});

test('a market stall stands under a cloth that sags, on posts that reach the ground', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, T = THREE, F = __F, out = { n: 0, bad: [] };
    for (const c of R.cities) { E('townNamed')(c); for (const s of (c.stalls || []).slice(0, 4)) { const L = []; E('stallParts')(s, new T.Matrix4(), (B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => { L.push({ g, x, y, z, ry: ry || 0, sx: sx || 1, sy: sy || 1, sz: sz || 1, col, surf: E('PSURF') }); return {}; }); out.n++;
        const cloth = L.filter(p => Math.abs(p.surf - 3.7) < 0.01).map(p => F.tri(p.g, p.x, p.y, p.z, p.ry, p.sx, p.sy, p.sz)); if (!cloth.length) { out.bad.push('no cloth'); continue; }
        // over the middle of the stall the cloth hangs lower than a straight line from its back edge to its front
        let back = [-1e9, 0], front = [1e9, 0], mid = null; const V = []; for (const t of cloth) for (let i = 0; i < t.v.length; i += 3) if (t.v[i + 1] > 1.95 && Math.abs(t.v[i]) < 0.3) V.push([t.v[i + 2], t.v[i + 1]]); V.sort((a, b) => a[0] - b[0]); const z0 = V[0], z1 = V.filter(q => q[1] > 2.08).at(-1); for (const [z, y] of V) { const w = (z - z0[0]) / (z1[0] - z0[0]); if (w > 0.35 && w < 0.65) { const d = z0[1] + (z1[1] - z0[1]) * w - y; mid = mid === null ? d : Math.max(mid, d); } } if (!(mid > 0.03)) out.bad.push('flat ' + mid);
        const foot = Math.min(...L.map(p => F.tri(p.g, p.x, p.y, p.z, p.ry, p.sx, p.sy, p.sz).lo[1])), g = Math.min(...[[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].map(([lx, lz]) => { const p = E('rotL')(s.x, s.z, s.ry, lx, lz); return R.groundAt(p[0], p[1]) - s.y; })); if (foot > g + 0.02) out.bad.push('stands ' + (foot - g).toFixed(2) + ' over the ground'); } }
    return out; });
  assert.ok(r.n >= 12, 'stalls looked at ' + r.n); assert.deepEqual(r.bad.slice(0, 6), [], r.bad.length + ' of ' + r.n);
});

test('they cost little: the shapes of a whole square, the time to make them, no broken page', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, out = []; for (const c of R.cities.slice(0, 9)) { if (c.townMesh && c.townMesh.geometry) { E('scene').remove(c.townMesh); } c.townMesh = null; const t = performance.now(); E('buildTownProps')(c); out.push({ ms: +(performance.now() - t).toFixed(1), tris: Math.round((c.townMesh.geometry.index ? c.townMesh.geometry.index.count : c.townMesh.geometry.attributes.position.count) / 3), stands: E('townSpots')(c).length }); } return out; });
  console.log('cost:', J(r));
  assert.ok(r.every(q => q.tris < 26000), J(r)); const ms = r.map(q => q.ms).sort((a, b) => a - b); assert.ok(ms[ms.length >> 1] < 12, 'ms to make a square’s stands ' + J(ms));
  assert.deepEqual(errors, []);
});
