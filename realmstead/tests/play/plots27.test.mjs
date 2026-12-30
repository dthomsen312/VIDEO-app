// Larger homes, and the land inside a town's walls put to use (edits188, world version 27; the owner on 29 December: "I think some of the
// houses are just really small. ... I want you to make the inside of the houses a little bit larger. And if it has a triangle roof, it doesn't
// need to be a square house", and "I want you to make sure that things are spaced out well in the kingdoms and that there's extra land, if
// there is extra land, between the walls and the houses, that land gets used as farmland or training grounds for troops, or whatever else you
// can think of, maybe stables, so that there's not horses running around the kingdoms randomly").
// A world of version 26 stands as it stood. In a new one the towns keep their places, walls, gates and streets; their homes have a fifth to a
// third more floor, some are long houses; nothing stands in anything else; and the land that was left over is fields, orchards, a drying green,
// a training ground where soldiers drill by day, a stable and a paddock with the town's horses in them.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/plots27.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady } from '../online/harness.mjs';
import { FIND } from './levelfind.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o), SEED = +(process.env.SEED || 4242), HERE = dirname(fileURLToPath(import.meta.url));
let browser, page;
const errors = [];

const HELP = () => {
  const E = __E, R = realmstead, T = window.__T27 = {}, r2 = v => +v.toFixed(2);
  T.roads = () => { const t = performance.now(); while (performance.now() - t < 120000 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); };
  T.name = c => c.kind + ' (' + Math.round(c.x) + ',' + Math.round(c.z) + ')';
  T.homes = c => c.houses.filter(h => h.kind === 'house');
  T.world = (seed, gen) => { window.__gen = gen; R.newWorld(seed); window.__gen = undefined; };
  // a building's boxes in its town's frame, a wing's and an outside stair's too
  T.boxes = c => { const L = [], B = (x, z, ry, hx, hz, k) => L.push({ x, z, ry, hx, hz, q: Math.hypot(hx, hz), k });
    for (const h of c.houses) { B(h.x - c.x, h.z - c.z, h.ry, h.w / 2, h.d / 2, h.kind === 'house' ? 'home' : h.kind);
      if (h.wing) { const w = E('wingOf')(h), p = E('rotL')(h.x, h.z, h.ry, (w.x0 + w.x1) / 2, (w.z0 + w.z1) / 2); B(p[0] - c.x, p[1] - c.z, h.ry, (w.x1 - w.x0) / 2 - 0.02, (w.z1 - w.z0) / 2 - 0.02, 'wing'); }
      if (h.ostair) { const o = E('ostairOf')(h), p = E('rotL')(h.x, h.z, h.ry, (o.x0 + o.x1) / 2, (o.zl + o.zb) / 2); B(p[0] - c.x, p[1] - c.z, h.ry, (o.x1 - o.x0) / 2 - 0.02, (o.zb - o.zl) / 2 - 0.02, 'stair'); } }
    return L; };
  // how much ground each piece takes (half sizes)
  const HALF = { bed: [3.0, 0.7], tree: [1.2, 1.2], shed: [1.6, 1.3], hay: [0.6, 0.6], trough: [1, 0.35], sacks: [0.6, 0.4], cart: [1.2, 0.7], bench: [0.9, 0.3], stable: [7.05, 2.55], butt: [0.6, 0.4], dummy: [0.35, 0.35], rack: [0.95, 0.3], dryline: [2.75, 0.4], banner: [0.3, 0.3], scarecrow: [0.3, 0.3], quintain: [0.4, 0.4], tent: [1.9, 1.9], statue: [1.2, 1.2], mill: [2.3, 2.3], stand: [6.1, 2.1] };
  T.half = o => o.L ? [o.L / 2, 0.1] : HALF[o.t] || [o.hx || 0.4, o.hz || 0.3];
  // where no more than a path's breadth of land lies idle: squares of 7 m, none on another, that hold nothing at all (a metre's map of the town)
  T.idle = c => { const p = E('plan23')(c), sd = E('sd23'), n = p.n, L = p.L, F = new Uint8Array(n * n), wall = c.K.wallH ? 5.5 : 5, sq = c.square, kp = c.castle ? c.castle + 12 : 0, rv = c.rv24;
    const wl = (x, z) => c.grid ? c.gS - Math.max(Math.abs(x), Math.abs(z)) : (c.Rf ? c.Rf(Math.atan2(z, x)) : c.R) - Math.hypot(x, z);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i - L, z = j - L; F[j * n + i] = wl(x, z) > wall && sd(p, x, z) > 0.3 && (sq ? Math.hypot(x + c.x - sq.x, z + c.z - sq.z) > sq.r + 0.5 : Math.hypot(x, z) > c.ring + 0.5) && !(kp && Math.abs(x) < kp && Math.abs(z) < kp) && !(c.innerR && Math.abs(Math.hypot(x, z) - c.innerR) < 7.2) && !(rv && Math.abs(x * rv.nx + z * rv.nz - rv.p0) < rv.S + 1.5) ? 1 : 0; }
    let land = 0; for (const v of F) land += v;
    const off = (x, z, ry, hx, hz, m) => { const q = Math.hypot(hx, hz) + m + 1, cs = Math.cos(ry), sn = Math.sin(ry); for (let i = Math.max(0, Math.floor(x + L - q)); i <= Math.min(n - 1, x + L + q); i++) for (let j = Math.max(0, Math.floor(z + L - q)); j <= Math.min(n - 1, z + L + q); j++) { const dx = i - L - x, dz = j - L - z; if (Math.abs(dx * cs - dz * sn) < hx + m && Math.abs(dx * sn + dz * cs) < hz + m) F[j * n + i] = 0; } };
    for (const b of T.boxes(c)) off(b.x, b.z, b.ry, b.hx, b.hz, 0.6); for (const o of c.outsk) { const [a, b] = T.half(o); off(o.x - c.x, o.z - c.z, o.ry || 0, a, b, 0.4); } for (const o of c.decor || []) off(o.x - c.x, o.z - c.z, 0, o.k === 'tree' ? 1.2 : 0.2, o.k === 'tree' ? 1.2 : 0.2, 0.3);
    for (const s of R.structs) if (Math.hypot(s.x - c.x, s.z - c.z) < c.R + 8) off(s.x - c.x, s.z - c.z, 0, 3, 3, 1); if (c.l27) for (const a of [...c.l27.all, c.l27.drill, c.l27.pad, c.l27.stable]) if (a) for (const b of a.bx || [[a.x, a.z, a.ry, a.hx, a.hz]]) off(b[0] - c.x, b[1] - c.z, b[2], b[3], b[4], 0);
    let used = 0; for (const v of F) used += v; const K = 7, S = new Uint8Array(n * n); let k = 0; const at = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * n + i; S[o] = F[o] ? Math.min(255, 1 + Math.min(i ? S[o - 1] : 0, j ? S[o - n] : 0, i && j ? S[o - n - 1] : 0)) : 0; if (S[o] >= K) { k++; at.push([i - L - 3, j - L - 3]); for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) { F[(j - a) * n + i - b] = 0; S[(j - a) * n + i - b] = 0; } } }
    return { town: T.name(c), land, idle: +(used / land).toFixed(3), squares: k, at: at.slice(0, 6) }; };
  // a parcel is not a bare fenced plot: rows of crops in a field, trees in an orchard, hay in a meadow, washing on a green
  T.bare = c => { const out = []; if (!c.l27) return out; for (const o of [].concat(c.l27.fields, c.l27.orch, c.l27.green, c.l27.hay)) { const B = o.bx, A = B.reduce((s, b) => s + 4 * b[3] * b[4], 0), inn = q => B.some(b => { const u = E('rotL')(0, 0, -b[2], q.x - b[0], q.z - b[1]); return Math.abs(u[0]) < b[3] + 0.3 && Math.abs(u[1]) < b[4] + 0.3; }), n = t => c.outsk.filter(q => q.t === t && inn(q)).length;
    const [k, want] = o.k === 'field' ? ['bed', A / 24 - 1] : o.k === 'orch' ? ['tree', A / 50] : o.k === 'hay' ? ['hay', A / 95] : ['dryline', 1]; const m = n(k) + (o.croft && k === 'bed' ? 1.5 * n('tree') : 0); if (m < Math.max(1, Math.floor(want))) out.push([T.name(c), o.k, 'holds ' + m + ' ' + k + ' on ' + Math.round(A) + ' m2', Math.round(o.x - c.x), Math.round(o.z - c.z)]); } return out; };
  // a town as one sees it by day with its folk about
  T.go = (c, x, z) => { const p = R.player; p.x = x === undefined ? c.x : x; p.z = z === undefined ? c.z : z; p.y = R.groundAt(p.x, p.z); p.inHouse = null; p.indoors = false; };
};

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: join(HERE, '..', 'init.js') }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(FIND); await page.evaluate(HELP);
});
after(async () => { if (browser) await browser.close(); });

test('a world of version 26 stands as it stood', { timeout: 600000 }, async () => {
  const F = JSON.parse(gunzipSync(readFileSync(join(HERE, 'fixtures', 'world26-seed2024.json.gz'))).toString());
  const r = await page.evaluate(save => {
    const R = realmstead; R.newWorld(5); R.loadGame(save); __T27.roads();
    let h = 0; const add = v => { h = (h * 31 + Math.round(v * 100)) | 0; }; const out = { gen: R.GEN };
    out.cities = R.cities.map(c => [c.kind, c.houses.length, c.gates.length, c.cols.length - c.cols.filter(w => w.fx).length, c.nodes.length, c.outsk.length]);
    h = 0; for (const c of R.cities) for (const q of c.houses) { add(q.x); add(q.z); add(q.ry); add(q.w); add(q.d); add(q.shop === 'tavern' ? 1 : q.fl); } out.houses = h;
    h = 0; for (const c of R.cities) for (const q of c.gates) { add(q.x); add(q.z); } out.gates = h;
    h = 0; for (const c of R.cities) for (const q of c.outsk) { add(q.t.length); add(q.x); add(q.z); add(q.ry || 0); } out.outsk = h;
    out.roads = [R.roads.length, R.roads.reduce((s, r) => s + r.pts.length, 0)];
    const G = []; for (let i = 0; i < 9000; i++) { const x = R.spawn.x + Math.cos(i * 2.4) * (i * .17), z = R.spawn.z + Math.sin(i * 2.4) * (i * .17); G.push(Math.round(R.groundAt(x, z) * 100) / 100); }
    const T = []; for (const c of R.cities) for (let i = 0; i < 400; i++) { const a = i * 2.4, d = Math.sqrt(i / 400) * (c.R + 60); T.push(Math.round(R.groundAt(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d) * 100) / 100); }
    return { sig: out, G, T, v: JSON.parse(JSON.stringify(__E('serialize')())).v }; }, F.save);
  const caves = F.sig.caves; delete F.sig.caves; assert.deepEqual(r.sig, F.sig, 'its towns, homes, gates, yards or roads (caves ' + J(caves) + ' are not looked at here)'); assert.equal(r.v, 26, 'saved again as what it is');
  const far = (A, B) => A.reduce((n, v, i) => n + (Math.abs(v - B[i]) > 0.05 ? 1 : 0), 0); assert.equal(far(r.G, F.G), 0, 'the ground round where you start'); assert.equal(far(r.T, F.T), 0, 'the ground in and round its towns');
});

test('a new world is of version 27 and its towns keep their places, walls, gates and streets', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => {
    const R = realmstead, T = __T27, E = __E, look = () => R.cities.map(c => { const p = E('plan23')(c); return [c.kind, c.x, c.z, c.R, c.gates.map(g => [+g.x.toFixed(2), +g.z.toFixed(2)]), c.segs.length, c.ramps.length, p.st.map(s => [s.k, s.w, s.p.length, +s.p[s.p.length - 1][0].toFixed(2)])]; });
    T.world(seed, 26); const a = look(); T.world(seed); const b = look(), gen = R.GEN, s = JSON.parse(JSON.stringify(E('serialize')())), h1 = R.cities.map(c => c.houses.map(h => [h.x, h.z, h.w, h.d, h.fl]).join()).join('|'); R.newWorld(5); R.loadGame(s); const h2 = R.cities.map(c => c.houses.map(h => [h.x, h.z, h.w, h.d, h.fl]).join()).join('|');
    return { a, b, gen, v: s.v, gen2: R.GEN, same: h1 === h2 }; }, SEED);
  assert.equal(r.gen, 27); assert.equal(r.v, 27); assert.equal(r.gen2, 27); assert.ok(r.same, 'a saved world comes back with the same homes'); assert.deepEqual(r.b, r.a);
});

test('homes have a fifth to a third more floor, and not all are square: some are long houses', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => {
    const R = realmstead, T = __T27, mean = L => L.reduce((s, v) => s + v, 0) / Math.max(1, L.length), look = () => { const M = {}; for (const c of R.cities) { const H = T.homes(c).filter(h => !h.hall), o = M[c.kind] || (M[c.kind] = { n: 0, A: [], long: 0, max: 0, min: 99 }); for (const h of H) { o.n++; o.A.push(h.w * h.d); if (h.w / h.d >= 1.35) o.long++; o.max = Math.max(o.max, h.w); o.min = Math.min(o.min, h.w * h.d); } } for (const k in M) { M[k].A = +mean(M[k].A).toFixed(1); M[k].long = +(M[k].long / M[k].n).toFixed(2); M[k].min = +M[k].min.toFixed(1); } return M; };
    T.world(seed, 26); const a = look(); T.world(seed); return { a, b: look() }; }, SEED);
  console.log(J(r));
  for (const k in r.a) { const q = r.b[k].A / r.a[k].A; assert.ok(q >= 1.18 && q <= 1.42, k + ': a home has ' + q.toFixed(2) + ' times the floor it had (' + r.a[k].A + ' -> ' + r.b[k].A + ' m2)'); assert.ok(r.b[k].long >= 0.12 && r.b[k].long <= 0.55, k + ': ' + Math.round(r.b[k].long * 100) + ' % long houses'); assert.ok(r.a[k].long < 0.05, k + ' had none'); assert.ok(r.b[k].n >= r.a[k].n * 0.62, k + ': ' + r.b[k].n + ' homes where ' + r.a[k].n + ' stood'); }
});

test('nothing stands in anything else, on a street, in a gateway or in the way of the walls', { timeout: 600000 }, async () => {
  const bad = await page.evaluate(seed => {
    const R = realmstead, T = __T27, E = __E, SAT = E('SAT23'), out = []; T.world(seed);
    for (const c of R.cities) { const p = E('plan23')(c), sd = E('sd23'), B = T.boxes(c), nm = T.name(c), say = (...a) => { if (out.length < 14) out.push([nm, ...a]); };
      const own = (a, b) => a.k !== 'home' && a.k !== b.k || b.k !== 'home' && a.k !== b.k;
      for (let i = 0; i < B.length; i++) for (let j = 0; j < i; j++) if (SAT(B[i], B[j], 0.0) && !(own(B[i], B[j]) && Math.abs(i - j) < 3)) say('two buildings', B[i].k, B[j].k, Math.round(B[i].x), Math.round(B[i].z));
      const grid = (b, f) => { const cs = Math.cos(b.ry), sn = Math.sin(b.ry); for (const u of [-1, -0.5, 0, 0.5, 1]) for (const v of [-1, -0.5, 0, 0.5, 1]) { const x = b.x + u * b.hx * cs + v * b.hz * sn, z = b.z - u * b.hx * sn + v * b.hz * cs; if (f(x, z)) return true; } return false; };
      const wl = (x, z) => c.grid ? c.gS - Math.max(Math.abs(x), Math.abs(z)) : (c.Rf ? c.Rf(Math.atan2(z, x)) : c.R) - Math.hypot(x, z);
      for (const b of B) { if (grid(b, (x, z) => sd(p, x, z) < 0.05)) say('on a street', b.k, Math.round(b.x), Math.round(b.z)); if (c.K.wallH && grid(b, (x, z) => wl(x, z) < 3.4)) say('in the walls\' lane', b.k, Math.round(b.x), Math.round(b.z)); }
      // every piece out of doors: clear of the buildings, the streets, the walls, their stairs and gates, and of each other (what belongs together may touch)
      const P = c.outsk.filter(o => !['woodpile', 'wbutt', 'dbench', 'barrels', 'quay', 'bridge', 'wgate'].includes(o.t)).map(o => { const [hx, hz] = T.half(o); return { o, x: o.x - c.x, z: o.z - c.z, ry: o.ry || 0, hx, hz, q: Math.hypot(hx, hz) }; }), nr = P.filter(b => b.o.t !== 'bench' || true);
      for (const b of nr) { const k = b.o.t; for (const h of B) if (SAT(b, h, k === 'bench' || k === 'sacks' ? -0.1 : 0.0)) { say('in a building', k, h.k, Math.round(b.x), Math.round(b.z)); break; }
        if (!(k === 'bench' && c.square) && grid(b, (x, z) => sd(p, x, z) < 0)) say('on a street', k, Math.round(b.x), Math.round(b.z)); if (c.K.wallH && grid(b, (x, z) => wl(x, z) < 2.6)) say('against the wall', k, +wl(b.x, b.z).toFixed(1), Math.round(b.x), Math.round(b.z));
        for (const s of c.ramps) if (s.rail && SAT(b, { x: s.x - c.x, z: s.z - c.z, ry: s.rot, hx: s.hx + 0.9, hz: s.hz + 0.9, q: Math.hypot(s.hx + 0.9, s.hz + 0.9) }, 0)) { say('by a stair up the wall', k, Math.round(b.x), Math.round(b.z)); break; }
        for (const g of c.guardPosts || []) if (Math.hypot(g.x - c.x - b.x, g.z - c.z - b.z) < b.hz + 0.6 && Math.hypot(b.x + c.x - g.x, b.z + c.z - g.z) < b.q + 0.3) { say('on a guard\'s post', k); break; } }
      const solid = nr.filter(b => !['bed', 'fence', 'gwall', 'dryline', 'sacks', 'hay'].includes(b.o.t)); for (let i = 0; i < solid.length; i++) for (let j = 0; j < i; j++) if (SAT(solid[i], solid[j], -0.05)) say('two pieces', solid[i].o.t, solid[j].o.t, Math.round(solid[i].x), Math.round(solid[i].z));
      const beds = nr.filter(b => b.o.t === 'bed' && !E('bedOff')(b.o)), rails = nr.filter(b => b.o.L); for (const b of beds) { for (const f of rails) if (SAT(b, f, -0.02)) { say('a fence through a row of crops', Math.round(b.x), Math.round(b.z)); break; } for (const f of solid) if (f.o.t !== 'scarecrow' && SAT(b, f, f.o.t === 'tree' ? -0.4 : -0.05)) { say('something on a row of crops', f.o.t, Math.round(b.x), Math.round(b.z)); break; } } }
    return out; }, SEED);
  assert.deepEqual(bad, []);
});

test('every door is 2.1 m high or more, and an upper room 2.7 m', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async seed => {
    const R = realmstead, T = __T27, E = __E, LV = window.__LV, bad = []; T.world(seed); let doors = 0, rooms = 0; const M = new Map(); for (const c of R.cities) for (const h of T.homes(c)) { if (E('tavOf')(h)) continue; const k = [h.fl, h.wing ? 1 : 0, h.ostair ? 1 : 0, h.rooms ? 1 : 0, h.shop ? 1 : 0, h.style].join(); const L = M.get(k) || []; if (L.length < 2) { L.push(h); M.set(k, L); } }
    for (const L of M.values()) for (const h of L) { const ray = LV.rays(LV.house(h)), nm = [h.fl, h.style, +h.w.toFixed(1) + 'x' + h.d.toFixed(1), Math.round(h.x), Math.round(h.z)].join(' ');
      for (const d of E('doorsOf')(h)) { const W = d.W, f = W.y + W.f, q = ray([W.x, f + 1, W.z], [W.x, f + 6, W.z]); doors++; if (q && q.p[1] - f < 2.1) bad.push([nm, 'door', W.k, +(q.p[1] - f).toFixed(2)]); }
      for (let l = 1; l < h.fl - 1; l++) { const f = [0.13, 3, 5.8, 8.6][l]; for (const [u, v] of [[0.1, 0.1], [0.3, -0.2], [-0.05, 0.3]]) { const x = u * h.w, z = v * h.d, q = ray([x, f + 1.2, z], [x, f + 6, z]); rooms++; if (q && q.p[1] - f < 2.695) bad.push([nm, 'storey', l, +(q.p[1] - f).toFixed(3)]); } } }
    return { doors, rooms, bad: bad.slice(0, 12), n: bad.length }; }, SEED);
  assert.ok(r.doors > 30, 'doors looked at: ' + r.doors); assert.ok(r.rooms > 5, 'rooms looked at: ' + r.rooms); assert.equal(r.n, 0, r.bad.map(J).join('\n'));
});

// the longest stretch of a wall without an opening in it, and the widest square of bare floor on a storey
test('a wide home has windows all along its front, and its rooms are furnished to their ends', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => { const R = realmstead, E = __E, T = __T27, out = [], sq = [], wins = E('homeWins'), walls = E('houseWalls'), all = E('homeAll'), hx = E('hearthX'), fy = E('furnY'); T.world(seed); let n = 0;
    const gap = (L, q) => { let at = -q, m = 0; for (const [x, y] of L.map(o => [o.c - o.w / 2, o.c + o.w / 2]).sort((a, b) => a[0] - b[0])) { m = Math.max(m, x - at); at = Math.max(at, y); } return +Math.max(m, q - at).toFixed(2); };
    const bare = (h, L) => { const S = 0.25, nx = Math.floor((h.w - 0.6) / S), nz = Math.floor((h.d - 0.6) / S), y = fy(L), B = walls(h).filter(b => (b[4] === undefined ? -1 : b[4]) < y + 1.2 && (b[5] === undefined ? 99 : b[5]) > y + 0.12).map(b => [b[0], b[1], b[2], b[3], 0]);
      for (const p of all(h)) if (p.L === L && !p.flat && !p.sm && !p.hang && !p.wing && p.y < y + 0.6) B.push([p.x, p.z, p.s[0] / 2, p.s[2] / 2, p.ry]);
      const G = Array.from({ length: nz + 1 }, () => new Int16Array(nx + 1)); let best = 0, at = null;
      for (let j = 1; j <= nz; j++) for (let i = 1; i <= nx; i++) { const x = (i - 0.5 - nx / 2) * S, z = (j - 0.5 - nz / 2) * S; if (B.some(b => { const c = Math.cos(b[4]), s = Math.sin(b[4]), dx = x - b[0], dz = z - b[1]; return Math.abs(dx * c - dz * s) < b[2] && Math.abs(dx * s + dz * c) < b[3]; })) continue; G[j][i] = 1 + Math.min(G[j - 1][i], G[j][i - 1], G[j - 1][i - 1]); if (G[j][i] > best) { best = G[j][i]; at = [+x.toFixed(1), +z.toFixed(1)]; } }
      return [best * S, at]; };
    R.cities.forEach((c, ci) => c.houses.forEach((h, i) => { if (h.kind !== 'house' || h.hall || ['tavern', 'school', 'library'].includes(h.shop) || h.w < 10) return; n++; const W = wins(h), q = h.w / 2 - 0.28, id = ci + '/' + i + ' ' + h.w + 'x' + h.d + ' fl' + h.fl + ' ' + (h.shop || '');
      const f = gap(W.front, q); if (f > 3.6) out.push([id, 'front wall blank for', f]);
      const b = gap(W.back.concat([{ c: hx(h), w: 1.6 }], h.bench ? [{ c: h.benchX, w: 1.56 }] : []), q); if (b > 5.6) out.push([id, 'back wall blank for', b]);
      for (let L = 1; L < h.fl; L++) { const u = gap(W.up[L][0], q); if (u > 4.3) out.push([id, 'front blank upstairs for', u]); }
      for (let L = 0; L < Math.min(2, h.fl); L++) { const [m, at] = bare(h, L); sq.push([m, L, id]); if (m > (L ? 4.25 : 3.75)) out.push([id, 'bare floor, storey ' + (L + 1), m, at]); } }));
    const mid = L => { const Q = sq.filter(q => q[1] === L).map(q => q[0]).sort((a, b) => a - b); return Q.length ? [Q[Q.length >> 1], Q[Math.floor(Q.length * 0.9)], Q[Q.length - 1]] : null; };
    return { n, out, ground: mid(0), upstairs: mid(1) }; }, SEED);
  const by = {}; for (const o of r.out) by[o[1]] = (by[o[1]] || 0) + 1; console.log('# wide homes ' + r.n + '; widest bare square, median / nine in ten / worst: ground ' + J(r.ground) + ', upstairs ' + J(r.upstairs) + '; ' + J(by));
  assert.ok(r.n > 40); assert.equal(r.out.length, 0, r.out.slice(0, 14).map(J).join('\n'));
});

test('the land between a town\'s homes and its walls is put to use', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => {
    const R = realmstead, T = __T27, look = () => R.cities.map(c => Object.assign(T.idle(c), { l: c.l27 ? { fields: c.l27.fields.length, orchards: c.l27.orch.length, greens: c.l27.green.length } : null, walls: !!c.K.wallH, tier: c.t && c.t.tier })); T.world(seed, 26); const a = look(); T.world(seed); return { a, b: look(), bare: R.cities.flatMap(T.bare) }; }, SEED);
  console.log(r.b.map((q, i) => J(q) + ' (was ' + r.a[i].squares + ')').join('\n'));
  assert.equal(r.bare.length, 0, r.bare.slice(0, 12).map(J).join('\n'));
  r.b.forEach((q, i) => { assert.ok(q.squares <= Math.max(2, r.a[i].squares * 0.2), q.town + ': room for ' + q.squares + ' more squares of 7 m (it had ' + r.a[i].squares + ') at ' + J(q.at)); assert.ok(q.l && q.l.fields >= 2, q.town + ' has no fields'); if (q.walls) assert.ok(q.l.orchards >= 1 && q.l.greens >= 1, q.town + ' has no orchard or drying green'); });
});

test('a walled town has a training ground, a stable and a paddock, fenced, with a way in', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => {
    const R = realmstead, T = __T27, E = __E, bad = [], out = []; T.world(seed);
    for (const c of R.cities) { const l = c.l27, nm = T.name(c); if (!l) { bad.push([nm, 'nothing']); continue; } if (!c.K.wallH) { continue; }
      const within = (a, o, m) => { const q = E('rotL')(0, 0, -a.ry, o.x - a.x, o.z - a.z); return Math.abs(q[0]) < a.hx + m && Math.abs(q[1]) < a.hz + m; }, inA = a => c.outsk.filter(o => within(a, o, 0.3)), n = (L, t) => L.filter(o => o.t === t).length;
      if (!l.drill || !l.pad || !l.stable) { bad.push([nm, 'without', !l.drill && 'training ground', !l.pad && 'paddock', !l.stable && 'stable']); continue; }
      const D = inA(l.drill), P = inA(l.pad), S = inA(l.stable); out.push([nm, n(D, 'butt'), n(D, 'dummy'), n(D, 'rack'), n(P, 'trough'), n(S, 'stable')]);
      if (n(D, 'butt') < 2 || n(D, 'dummy') < 3 || n(D, 'rack') < 1) bad.push([nm, 'the training ground wants butts, pells or a rack']); if (n(P, 'trough') < 1) bad.push([nm, 'no water in the paddock']); if (n(S, 'stable') !== 1) bad.push([nm, 'no stable']);
      // round it, a step at a time: a rail stands within reach of the edge everywhere but at the one way in
      for (const [k, a] of [['training ground', l.drill], ['paddock', l.pad]]) { const F = c.outsk.filter(o => o.L && within(a, o, 0.8)), per = [], step = 0.4; for (const [ax, sz] of [[1, 1], [0, 1], [1, -1], [0, -1]]) { const H = ax ? a.hx : a.hz; for (let u = -H + 0.2; u < H; u += step) { const p = E('rotL')(a.x, a.z, a.ry, ax ? u * sz : sz * a.hx, ax ? sz * a.hz : -u * sz); per.push(F.some(o => { const q = E('rotL')(0, 0, -o.ry, p[0] - o.x, p[1] - o.z); return Math.abs(q[0]) < o.L / 2 + 0.25 && Math.abs(q[1]) < 0.7; })); } }
        let gaps = 0, wide = 0, run = 0; const s0 = per.indexOf(true), Q = per.slice(s0).concat(per.slice(0, s0)); for (const v of Q.concat([true])) { if (!v) run++; else { if (run) { if (run * step > 0.9) { gaps++; wide = Math.max(wide, run * step); } } run = 0; } } if (gaps !== 1 || wide < 1.2 || wide > 5) bad.push([nm, k, 'ways in', gaps, +wide.toFixed(1)]); }
      // and from the street one gets in: a point in the middle is on the walking net
      for (const [k, a] of [['training ground', l.drill], ['paddock', l.pad]]) { const N = c.nodes.filter(q => within(a, q, 0)); if (!N.length || !N.some(q => q.adj.length)) { bad.push([nm, k, 'no way for people']); continue; } const path = E('cityRoute')(c, c.nodes[c.gateOut[0]].x, c.nodes[c.gateOut[0]].z, N[0].x, N[0].z); let last = c.nodes[c.gateOut[0]]; for (const q of path) { const m = Math.max(1, Math.ceil(Math.hypot(q.x - last.x, q.z - last.z) / 0.3)); for (let i = 0; i <= m; i++) { const x = last.x + (q.x - last.x) * i / m, z = last.z + (q.z - last.z) * i / m; if (E('colsNear')(x, z).some(w => !w.gate && !(w.lo !== undefined && w.lo > c.h + 2) && E('colHit')(w, x, z, 0.25))) { bad.push([nm, k, 'blocked', Math.round(x - c.x), Math.round(z - c.z)]); i = 1e9; } } last = q; } } }
    return { bad: bad.slice(0, 12), n: bad.length, out }; }, SEED);
  console.log(J(r.out)); assert.equal(r.n, 0, r.bad.map(J).join('\n'));
});

test('no horses run loose in a town: its own stand in the stable and the paddock', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => {
    const R = realmstead, T = __T27, E = __E, bad = [], out = [], nav = E('typeof navTick') === 'function' && E('navTick'); T.world(seed);   // (navTick: the searches for a way, as each frame of play works at them)
    for (const c of R.cities.filter(c => c.t && c.t.fac)) { T.go(c); for (const m of R.mobs.slice()) if (m.kind === 'horse' && !m.fac) { m.dead = true; } for (let i = 0; i < 120; i++) E('updateAnimals')(1.5); const L = R.mobs.filter(m => m.kind === 'horse' && !m.dead && !m.tamed && Math.hypot(m.x - c.x, m.z - c.z) < c.R + 8); if (L.length) bad.push([T.name(c), 'wild horses come up inside it', L.length]);
      // one that strayed in finds its way out again by a gate
      const n = c.nodes[Math.floor(c.nodes.length * 0.4)], h = E('spawnAnimal')('horse', n.x, n.z); T.go(c, c.x + c.R + 70, c.z); for (let i = 0; i < 6000 && Math.hypot(h.x - c.x, h.z - c.z) < c.R + 3; i++) { E('animalAI')(h, 0.05); if (nav) nav(); } if (Math.hypot(h.x - c.x, h.z - c.z) < c.R + 3) bad.push([T.name(c), 'a horse that strayed in stays', Math.round(Math.hypot(h.x - c.x, h.z - c.z))]); h.dead = true; h.rig.g.parent && h.rig.g.parent.remove(h.rig.g);
      if (!c.K.wallH) continue; T.go(c); E('cityTick')(); const l = c.l27; if (!l) { bad.push([T.name(c), 'no stable']); continue; } for (let i = 0; i < 40; i++) E('land27Tick')(0.05); const H = c.steeds || []; out.push([T.name(c), H.length]); if (H.length < 3 || H.length > 7) bad.push([T.name(c), 'horses', H.length]);
      const within = (a, o, m) => { const q = E('rotL')(0, 0, -a.ry, o.x - a.x, o.z - a.z); return Math.abs(q[0]) < a.hx + m && Math.abs(q[1]) < a.hz + m; }; let moved = 0; const at = H.map(h => [h.x, h.z]);
      for (let i = 0; i < 2400; i++) { E('land27Tick')(0.05); if (i % 20 === 0) for (const h of H) if (!within(l.pad, h, -0.35) && !within(l.stable, h, 0)) { bad.push([T.name(c), 'a horse out of its paddock', Math.round(h.x - c.x), Math.round(h.z - c.z)]); i = 1e9; break; } } H.forEach((h, i) => { if (Math.hypot(h.x - at[i][0], h.z - at[i][1]) > 0.8) moved++; }); if (H.length && !moved) bad.push([T.name(c), 'they stand like posts']);
      for (let i = 0; i < H.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(H[i].x - H[j].x, H[i].z - H[j].z) < 0.8) bad.push([T.name(c), 'two horses in one place']); }
    return { bad: bad.slice(0, 12), n: bad.length, out }; }, SEED);
  console.log(J(r.out)); assert.equal(r.n, 0, r.bad.map(J).join('\n'));
});

test('by day soldiers drill on the training ground and people work the fields; by night they are home', { timeout: 600000 }, async () => {
  const r = await page.evaluate(seed => {
    const R = realmstead, T = __T27, E = __E, out = []; T.world(seed);
    for (const c of R.cities.filter(c => c.K.wallH && c.t && c.t.fac && c.l27).slice(0, 3)) { const l = c.l27, within = (a, o, m) => { const q = E('rotL')(0, 0, -a.ry, o.x - a.x, o.z - a.z); return Math.abs(q[0]) < a.hx + m && Math.abs(q[1]) < a.hz + m; };
      E('time=Math.floor(time)+0.2'); T.go(c, l.drill.x, l.drill.z); R.player.god = 1; E('cityTick')(); for (let i = 0; i < 400 && c.folkQ; i++) E('folkStep')(); if (E('typeof streetTick') === 'function') for (let k = 0; k < 12; k++) { E('streetTick')(1); for (let i = 0; i < 100 && c.folkQ; i++) E('folkStep')(); } E('running=true'); const o = { town: T.name(c), drill: 0, hits: 0, field: 0, folk: c.folk.length };
      for (let i = 0; i < 3000; i++) { for (const m of c.folk) { if (m.dead) continue; const s = m.swing || 0; E('citizenAI')(m, 0.05); if ((m.swing || 0) > s && m.st27) o.hits++; if (m.swing > 0) m.swing = Math.max(0, m.swing - 0.1); } if (i % 100 === 99) { o.drill = Math.max(o.drill, c.folk.filter(m => m.st27 && within(l.drill, m, 0)).length); o.field = Math.max(o.field, c.folk.filter(m => !m.st27 && l.fields.concat(l.orch, l.green, l.hay, [l.stable, l.pad].filter(Boolean)).some(a => within(a, m, 0.4))).length); } }
      E('time=Math.floor(time)+0.75'); for (let i = 0; i < 3600; i++) for (const m of c.folk) if (!m.dead) E('citizenAI')(m, 0.05); o.night = c.folk.filter(m => !m.dead && !(m.job === 'guard' && !m.st27) && !m.hidden && !m.pose && (within(l.drill, m, 0) || l.fields.some(a => within(a, m, 0)))).length; o.dark = +E('nightAmount()').toFixed(2); E('running=false'); out.push(o); }
    return out; }, SEED);
  console.log(r.map(J).join('\n')); assert.ok(r.length >= 2, 'walled towns with a training ground: ' + r.length);
  for (const o of r) { assert.ok(o.drill >= 3, o.town + ': ' + o.drill + ' soldiers at drill'); assert.ok(o.hits >= 20, o.town + ': ' + o.hits + ' strokes in two and a half minutes'); assert.ok(o.field >= 1, o.town + ': nobody in the fields'); assert.ok(o.dark > 0.55, 'it is night'); assert.equal(o.night, 0, o.town + ': ' + o.night + ' still out at night'); }
});

test('you stay where you have come to, though a door opens beside you there', { timeout: 600000 }, async () => {
  // Carried from one town to another (a journey, waking at home), someone who came in just as a door near them swung open was drawn back to where
  // they had been the moment before: a door has you step out of its way, and it reckoned from your last place, however far off that was.
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await new Promise(o => setTimeout(o, 250)); }
  const r = await page.evaluate(() => { const T = __T27, R = realmstead, E = __E, P = R.player, out = [];
    const L = R.cities.map(c => T.homes(c).find(h => !h.shop && !h.hall && !h.ostair)).filter(Boolean).slice(0, 5), go = (h, lz) => { const dx = E('houseDoor')(h).dx; P.x = h.x + dx * Math.cos(h.ry) + lz * Math.sin(h.ry); P.z = h.z - dx * Math.sin(h.ry) + lz * Math.cos(h.ry); P.y = h.y + 0.13; P.vx = P.vy = P.vz = 0; P.alive = true; P.hp = 100; };
    for (let i = 1; i < L.length; i++) { const a = L[i - 1], h = L[i]; go(h, h.d / 2 - 1.0); __pump(4, 33); const d = E('doorsOf')(h)[0]; E('doorSet')(d, 1, true, 0); __pump(3, 33); go(a, 0); __pump(2, 33); go(h, h.d / 2 - 1.0); const x = P.x, z = P.z; let far = 0; for (let k = 0; k < 20; k++) { __pump(1, 33); far = Math.max(far, Math.hypot(P.x - x, P.z - z)); } out.push({ far: +far.toFixed(2), open: +d.a.toFixed(2), from: Math.round(Math.hypot(a.x - h.x, a.z - h.z)) }); }
    return out; });
  console.log(J(r)); assert.ok(r.length >= 3 && r.every(o => o.from > 100 && o.open > 0.2), 'doors that opened: ' + J(r)); assert.deepEqual(r.filter(o => o.far > 3), [], 'carried off by a door');
});

test('whoever walks in a town is held by the same boxes, though their places are kept as plain numbers', { timeout: 600000 }, async () => {
  // Each square of a town keeps where its boxes stand and how far each reaches as plain numbers, so that a person's push out of them reads
  // no box out of reach. Kept wrong, a wall would let people through: so everywhere in three towns the push is the one all the boxes give.
  const r = await page.evaluate(() => { const E = __E, R = realmstead, out = []; let k = 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (const c of [R.cities[0], ...R.cities.filter(c => c !== R.cities[0] && c.K.wallH).slice(0, 2)]) { const o = { town: c.x + ',' + c.z, at: 0, pushed: 0, wrong: 0, kept: 0, stale: 0 }, cells = new Set();
      for (let i = 0; i < 6000; i++) { const x = c.x + (rnd() * 2 - 1) * c.R, z = c.z + (rnd() * 2 - 1) * c.R, L = E('cityColsAt')(x, z); if (!L) continue; cells.add(L); const y = R.groundAt(x, z) + (i % 3) * 1.6;
        const who = () => ({ x, z, y, r: 0.42, kind: 'nav', standTop: -1e9, blockedBy: null, blockedWall: null, blockedGate: null }), a = who(), b = who(); for (const w of L) E('collideW')(a, w); E('cellPush27')(b, L); o.at++;
        if (a.x !== x || a.z !== z) o.pushed++; if (a.x !== b.x || a.z !== b.z || a.standTop !== b.standTop || a.blockedWall !== b.blockedWall || a.blockedGate !== b.blockedGate) o.wrong++; }
      for (const L of cells) { if (L.qv !== E('COLV27')) continue; o.kept++; if (L.some((w, i) => L.q[i * 3] !== w.x || L.q[i * 3 + 1] !== w.z || L.q[i * 3 + 2] !== (w.br || 3) ** 2)) o.stale++; } out.push(o); }
    return out; });
  console.log(J(r)); for (const o of r) { assert.ok(o.at > 1500 && o.pushed > 150 && o.kept > 100, 'places asked, pushes and squares: ' + J(o)); assert.equal(o.wrong, 0, 'pushed otherwise: ' + J(o)); assert.equal(o.stale, 0, 'squares with old numbers: ' + J(o)); }
});

test('no errors', () => { assert.deepEqual(errors, []); });
