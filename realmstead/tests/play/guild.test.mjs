// The guild hall (edits197, parts/guild.js; the owner on 28 December: "I want all windows in the game to be see-through", on 29 December: "I
// really don't love all these simple assets that you make. I think they need to be much more detailed, much more realistic."). Its windows were
// painted on its walls, its tables, fire and banner were blocks.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/guild.test.mjs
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
    const R = realmstead, E = __E, H = window.__HL = {}; R.INTRO.on = false;
    for (const c of R.cities) E('townNamed')(c);
    H.all = kind => R.cities.flatMap(c => c.houses.filter(h => h.kind === kind).map(h => ({ c, h })));
    // one of each size of a kind
    H.sizes = kind => { const S = new Map(); for (const q of H.all(kind)) { const k = q.h.w + 'x' + q.h.d; if (!S.has(k)) S.set(k, q); } return [...S.values()]; };
    // a hall's own parts as they are made, in its frame
    H.parts = (h, floor) => { const L = [], put = (B, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { L.push({ g, c, surf: E('PSURF'), pane: E('PANE'), hid, x, y, z, ry: ry || 0, K: [sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz], rx: rx || 0, m: E('TRS')(x, y, z, ry || 0, sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz, rx || 0), at: '', at2: '' }); return {}; };
      if (floor) E('houseParts')(h, new THREE.Matrix4(), put, '#7a2430'); else E(h.kind === 'guild' ? 'guildParts' : 'marketHallParts')(h, new THREE.Matrix4(), put, '#7a2430'); return L; };
    H.tris = L => L.reduce((n, p) => n + (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3, 0);
    H.loc = (h, x, z) => { const C = Math.cos(h.ry), S = Math.sin(h.ry), dx = x - h.x, dz = z - h.z; return [dx * C - dz * S, dx * S + dz * C]; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('a guild hall is built of worked parts, no two of its faces in one plane', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, H = __HL, V = __LV, G = E('CGEO'), plain = new Set([G.box, G.fbox, G.cyl, G.cyl8, G.ball, G.cone, G.cone4, G.prism, G.prismN]), out = [], eyes = []; for (let i = 0; i < 12; i++) for (const y of [1.7, 9]) eyes.push([13 * Math.cos(i * 0.5236), y, 13 * Math.sin(i * 0.5236)]); for (const x of [-4.4, -1.4, 1.4, 4.4]) for (const z of [-2.4, 0, 3]) for (const y of [1.8, 4.6]) eyes.push([x, y, z]);
    for (const { h } of H.sizes('guild')) { const L = H.parts(h, true).filter(p => { p.g.computeBoundingBox(); return p.y + p.g.boundingBox.max.y * p.K[1] > 0.02; }), size = p => { p.g.computeBoundingBox(); const b = p.g.boundingBox, d = [(b.max.x - b.min.x) * p.K[0], (b.max.y - b.min.y) * p.K[1], (b.max.z - b.min.z) * p.K[2]].sort((a, c) => c - a); return d[1]; };
      // a triangle whose corners run the other way than its face looks is not drawn from where it should be seen
      const wrong = L.filter(p => { const A = p.g.attributes.position.array, N = p.g.attributes.normal.array, I = p.g.index ? p.g.index.array : null, m = I ? I.length : A.length / 3; let n = 0; for (let i = 0; i < m; i += 3) { const [a, b, c] = [0, 1, 2].map(k => (I ? I[i + k] : i + k) * 3), u = [0, 1, 2].map(k => A[b + k] - A[a + k]), v = [0, 1, 2].map(k => A[c + k] - A[a + k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (Math.hypot(...x) > 1e-9 && x[0] * N[a] + x[1] * N[a + 1] + x[2] * N[a + 2] < 0) n++; } return n > 0; }).map(p => [p.c, p.surf]);
      out.push({ wrong, tris: H.tris(L), plain: L.filter(p => !p.pane && plain.has(p.g) && size(p) > 0.45).map(p => [p.c, +size(p).toFixed(2)]), nan: L.filter(p => p.g.attributes.position.array.some(v => !isFinite(v))).length, surf: [...new Set(L.map(p => p.surf === undefined ? 'none' : Math.floor(p.surf)))].length,
        plane: (M => V.find(M).filter(q => V.seen(q, eyes)).map(q => [M[q.a] && M[q.a].c + ' ' + M[q.a].surf, M[q.b] && M[q.b].c + ' ' + M[q.b].surf, q.C.map(v => +v.toFixed(3))]).slice(0, 40))(L.filter(p => !p.pane)) }); } return out; });
  assert.ok(r.length >= 1, 'a guild hall'); for (const q of r) { assert.deepEqual(q.plain, [], 'plain shapes'); assert.deepEqual(q.wrong, [], 'faces that look the wrong way'); assert.equal(q.nan, 0); assert.ok(q.tris > 5000 && q.tris < 34000, 'triangles ' + q.tris); assert.ok(q.surf >= 5, 'of many stuffs ' + q.surf); assert.deepEqual(q.plane.map(J), [], 'in one plane'); }
});

test('one sees through every window of a guild hall, from the street and from within, and glass is drawn in it when near', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, H = __HL, F = __F, R = realmstead, { c, h } = H.all('guild')[0], W = E('homeWins')(h), wins = E('winAll')(h), L = H.parts(h, true).filter(p => !p.pane), T = L.map(p => F.tri(p.g, p.x, p.y, p.z, p.ry, ...p.K)), ray = new THREE.Raycaster(), M = L.map(p => { const m = new THREE.Mesh(p.g, new THREE.MeshBasicMaterial({ side: 2 })); m.matrixAutoUpdate = false; m.matrix.copy(p.m); m.matrixWorld.copy(p.m); return m; }), shut = [], held = [];
    for (const o of wins) { const n = [[0, 0, 1], [0, 0, -1], [-1, 0, 0], [1, 0, 0]][o.f], u = [n[2], 0, -n[0]]; let open = 0; for (const [a, b] of [[-0.25, 0.25], [0.25, 0.25], [-0.25, -0.28], [0.25, -0.28]]) { const p = [0, 1, 2].map(i => [o.x, o.y, o.z][i] + u[i] * o.w * a + (i === 1 ? o.h * b : 0)); ray.set(new THREE.Vector3(...p.map((v, i) => v + n[i] * 0.7)), new THREE.Vector3(...n.map(v => -v))); ray.near = 0; ray.far = 1.3; if (!ray.intersectObjects(M, false).length) open++; } if (open < 4) shut.push([o.f, +o.x.toFixed(2), +o.y.toFixed(2), +o.z.toFixed(2), open]);
      const q = (a, b) => { const l = E('rotL')(h.x, h.z, h.ry, a, b); return l; }, a = q(o.x + n[0] * 0.8, o.z + n[2] * 0.8), b = q(o.x - n[0] * 0.8, o.z - n[2] * 0.8), m = q(o.x, o.z); if (!E('winThrough')(h, a[0], h.y + o.y + 0.3, a[1], b[0], h.y + o.y + 0.3, b[1], m[0], m[1])) held.push(o.f); }
    // the panes drawn as one stands before it
    const p = E('rotL')(h.x, h.z, h.ry, 0, h.d / 2 + 4), P = R.camera.position; P.set(p[0], h.y + 1.8, p[1]); Object.assign(R.player, { x: p[0], z: p[1], y: R.groundAt(p[0], p[1]) + 0.05, vx: 0, vy: 0, vz: 0, lpx: undefined }); R.setTime(Math.floor(R.time) + 0.25); for (let i = 0; i < 600 && !(c.mesh && !c.bare); i++) { R.step(1, 1 / 30); R.renderFrame(1, 1 / 30); } P.set(p[0], h.y + 1.8, p[1]); E('WINS').t = 0; E('WINS').key = null; E('winsTick')(1); const near = E('WINL').P.filter(q => q.h === h).length;
    return { mesh: !!c.mesh && !c.bare, n: wins.length, front: wins.filter(o => o.f === 0).length, shut, held, near }; });
  assert.ok(r.n >= 10 && r.front >= 4, 'windows ' + J(r)); assert.deepEqual([r.shut, r.held], [[], []], 'windows one cannot see through'); assert.ok(r.near >= r.front, 'panes of glass before you ' + J(r));
});

test('in a guild hall tables, benches and goods stand on what is under them and cut nothing; what one sees holds one; the way to the master is free', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, H = __HL, F = __F, { c, h } = H.all('guild')[0], L = H.parts(h, true).filter(p => !p.pane), T = L.map(p => F.tri(p.g, p.x, p.y, p.z, p.ry, ...p.K)), S = E('homeAll')(h).map(p => Object.assign({}, F.shape(p), { p })), bad = [], FY = E('FLOOR_TOP')();
    const under = (x, z, y) => { let b = -1e9; for (const t of T) { if (x < t.lo[0] || x > t.hi[0] || z < t.lo[2] || z > t.hi[2]) continue; const V = t.v; for (let i = 0; i < t.ix.length; i += 3) { const a = t.ix[i] * 3, d = t.ix[i + 1] * 3, e = t.ix[i + 2] * 3, D = (V[d + 2] - V[e + 2]) * (V[a] - V[e]) + (V[e] - V[d]) * (V[a + 2] - V[e + 2]); if (Math.abs(D) < 1e-9) continue; const u = ((V[d + 2] - V[e + 2]) * (x - V[e]) + (V[e] - V[d]) * (z - V[e + 2])) / D, v = ((V[e + 2] - V[a + 2]) * (x - V[e]) + (V[a] - V[e]) * (z - V[e + 2])) / D; if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue; const q = u * V[a + 1] + v * V[d + 1] + (1 - u - v) * V[e + 1]; if (q < y + 0.03 && q > b) b = q; } } return b; };
    for (let i = 0; i < S.length; i++) { const a = S[i], at = [a.p.k, +a.p.x.toFixed(2), +a.p.z.toFixed(2)], up = F.shape(Object.assign({}, a.p, { y: a.p.y + 0.006 })); if (!a.p.on && a.p.k !== 'lid') { const g = a.lo[1] - under(a.p.x, a.p.z, a.lo[1]); if (Math.abs(g) > 0.012) bad.push(['floats', ...at, +g.toFixed(3)]); }
      for (let j = i + 1; j < S.length; j++) { if (a.p.lid === S[j].p || S[j].p.lid === a.p) continue; const x = F.cross(up, S[j]); if (x) bad.push(['cuts', S[j].p.k, ...at]); } for (let j = 0; j < T.length; j++) { const x = F.cross(up, T[j]); if (x) { bad.push(['into', L[j].c, ...at, x.map(v => +v.toFixed(2))]); break; } } }
    const W = E('houseWalls')(h), at = (x, z, r, y) => { const p = E('rotL')(h.x, h.z, h.ry, x, z); return (E('cityColsAt')(p[0], p[1]) || []).some(w => (w.hi === undefined || w.hi > h.y + y) && (w.lo === undefined || w.lo < h.y + 1.6) && E('colHit')(w, p[0], p[1], r)); }, way = []; for (let z = h.d / 2 - 0.6; z > -h.d / 2 + 2.05; z -= 0.2) if (at(0, z, 0.42, 0.5)) way.push(+z.toFixed(1));
    const st = E('cityStations')(c).find(s => s.kind === 'guild'), tall = S.filter(q => !q.p.on && !q.p.sm && q.hi[1] - q.lo[1] > 0.8).map(q => q.p).filter(p => !at(p.x, p.z, 0.1, 0.5)).map(p => p.k);
    return { pieces: S.length, kinds: new Set(S.map(q => q.p.k)).size, bad: bad.slice(0, 16), plain: W.filter(w => !w[6]).length, way, st: !!st && !at(...H.loc(h, st.x, st.z), 0.36, 0.5), hearth: at(E('hearthX')(h), -h.d / 2 + 0.7, 0.1, 0.5), tall }; });
  assert.ok(r.pieces >= 24 && r.kinds >= 8, 'things in the hall ' + J(r)); assert.deepEqual(r.bad.map(J), []); assert.equal(r.plain, 9, 'bumps without the fittings’ mark: those it always had'); assert.deepEqual([r.way, r.st, r.hearth, r.tall], [[], true, true, []]);
});

test('by night candles on their wheels and the fire light the hall, and its windows shine into the street', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, H = __HL, R = realmstead, { c, h } = H.all('guild')[0], P = R.player; H.parts(h, true); R.setTime(Math.floor(R.time) + 0.72);
    const p = E('rotL')(h.x, h.z, h.ry, 0, 0.6); Object.assign(P, { x: p[0], z: p[1], y: h.y + E('FLOOR_TOP')() + 0.02, vx: 0, vy: 0, vz: 0, peakY: h.y, lpx: undefined }); const s = p => { const q = E('cityOf')(P.x, P.z, 0); }; R.step(6, 1 / 30); for (let i = 0; i < 12; i++) { R.step(1, 1 / 30); R.renderFrame(1, 1 / 30); }
    const U = E('LMP').U, own = U.own.value.filter(v => v.w > 0.05).length, lit = E('LMP').list.filter(l => l.own === h).length;
    const T = E('ROOMT').tex.image.data, i = (h.hid % 8192) * 16; return { inn: P.inHouse === h, own, room: +U.n.value.x.toFixed(1), fire: E('HFIRE').h.includes(h), wheels: (h._lfw || []).length, lit, row: [T[i] !== 0, +T[i + 7].toFixed(1), T[i + 9]] }; });
  assert.ok(r.inn, 'inside it'); assert.ok(r.wheels >= 2 && r.own >= 3 && r.room > 6, 'its candles give light, up into the roof ' + J(r)); assert.ok(r.fire, 'its fire burns'); assert.ok(r.lit >= 6, 'light falls out of its windows ' + J(r)); assert.deepEqual(r.row, [true, 5.6, 1], 'the lit room known to the glass');
});

test('no errors on the page', async () => { assert.deepEqual(errors, []); });
