// What shops and market stalls sell (edits159, the owner on 27 December: "I think a lot of these things look very fake and plastic. I
// want you to find a good packet for internal furniture", "I want to make sure that these things don't clip anymore"). Loaves, hams, fish,
// fruit, cloth, sacks and tools are real pieces drawn as a home's furniture is, not balls, boxes and tubes in the town's walls. Each lies
// on the board or on another, or hangs from a cord; none floats, none is sunk in, none hangs over an edge. A workshop's tools stand in its
// room clear of the place behind the board where its keeper stands. Outside they are lit by the day, inside by the room.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/goods.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP as FURN } from './furnhelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o), SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

const HELP = `(() => {
  const R = realmstead, E = __E, T = THREE, G = window.__G = {};
  G.shops = () => { const L = []; for (const c of R.cities) for (const h of c.houses || []) if (h.shop && h.kind === 'house') L.push(h); return L; };
  G.stalls = () => { const L = []; for (const c of R.cities){ E('townNamed')(c); for (const s of c.stalls || []) L.push(s); } return L; };
  G.each = (L, k, n) => { const m = {}, o = []; for (const q of L) if ((m[q[k]] = (m[q[k]] || 0) + 1) <= n) o.push(q); return o; };
  // the parts the town's own mesh gets from a builder: which shapes, where
  G.parts = f => { const L = []; f((B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => { if (!g.boundingBox) g.computeBoundingBox(); const m = new T.Matrix4().multiplyMatrices(B, E('TRS')(x, y, z, ry, sx, sy, sz, rx)); L.push({ g, m, col, b: g.boundingBox.clone().applyMatrix4(m), pk: E('PK') }); return {}; }); return L; };
  G.I = () => new T.Matrix4();
  G.round = () => new Set([E('CGEO').ball, E('SHOP_BALL')]);
  // how far a would fall before it touches b: down from a's corners to b, and up from b's corners to a's underside
  const cell = 0.04, grid = S => { if (S.grid) return S.grid; const M = S.grid = new Map(), w = S.v; for (let i = 0; i < S.ix.length; i += 3) { const a = S.ix[i] * 3, b = S.ix[i + 1] * 3, c = S.ix[i + 2] * 3, X = [w[a], w[b], w[c]], Z = [w[a + 2], w[b + 2], w[c + 2]]; for (let x = Math.floor(Math.min(...X) / cell); x <= Math.floor(Math.max(...X) / cell); x++) for (let z = Math.floor(Math.min(...Z) / cell); z <= Math.floor(Math.max(...Z) / cell); z++) { const k = x * 4096 + z; let L = M.get(k); if (!L) M.set(k, L = []); L.push(i); } } return M; };
  const at = (S, x, z, f) => { const w = S.v; for (const t of grid(S).get(Math.floor(x / cell) * 4096 + Math.floor(z / cell)) || []) { const a = S.ix[t] * 3, b = S.ix[t + 1] * 3, c = S.ix[t + 2] * 3, d = (w[b + 2] - w[c + 2]) * (w[a] - w[c]) + (w[c] - w[b]) * (w[a + 2] - w[c + 2]); if (Math.abs(d) < 1e-9) continue;
      const l1 = ((w[b + 2] - w[c + 2]) * (x - w[c]) + (w[c] - w[b]) * (z - w[c + 2])) / d, l2 = ((w[c + 2] - w[a + 2]) * (x - w[c]) + (w[a] - w[c]) * (z - w[c + 2])) / d, l3 = 1 - l1 - l2; if (l1 >= 0 && l2 >= 0 && l3 >= 0) f(l1 * w[a + 1] + l2 * w[b + 1] + l3 * w[c + 1]); } };
  G.at = at;
  G.gap = (a, b) => { if (a.lo[0] > b.hi[0] || a.hi[0] < b.lo[0] || a.lo[2] > b.hi[2] || a.hi[2] < b.lo[2]) return 1e9; let best = 1e9; const see = g => { if (g > -0.017 && g < best) best = g; };
    for (let i = 0; i < a.v.length; i += 3) at(b, a.v[i], a.v[i + 2], h => see(a.v[i + 1] - h)); for (let i = 0; i < b.v.length; i += 3) { let l = 1e9; at(a, b.v[i], b.v[i + 2], h => { l = Math.min(l, h); }); if (l < 1e9) see(l - b.v[i + 1]); } return best; };
  G.list = o => o.shop ? E('wares')(o) : E('stallWares')(o);
  G.name = o => (o.shop || 'stall of ' + o.kind) + ' at ' + Math.round(o.x) + ',' + Math.round(o.z);
})()`;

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
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
  await page.evaluate(h => { for (const q of h) eval(q); }, [FURN, HELP]);
});
after(async () => { if (browser) await browser.close(); });
const say = (L, n = 8) => L.length + ': ' + L.slice(0, n).map(J).join('\n   ');

// what one must see on each trade's board to know it
const SIGN = { butcher: ['ham', 'links'], baker: ['loaf', 'long'], grocer: ['apple', 'cabbage', 'onion'], tailor: ['bolt', 'fold'], library: ['books'], school: ['books'], tavern: ['jug', 'goblet'], smith: ['shoe', 'hammer'], carpenter: ['saw', 'stool'],
  potter: ['jug', 'jar', 'crock'], weaver: ['fold'], apothecary: ['jar', 'herbs'], chandler: ['tapers', 'candle'], cooper: ['bucket', 'barrel'], cobbler: ['boots'], fishmonger: ['fish'], pieshop: ['pie'], barber: ['pan', 'jar'], jeweller: ['goblet'], miller: ['sack'], stable: ['shoe', 'bucket'] };

test('no ball stands for a loaf, a fish or a sack: not in a shop, on a stall, in a home or beside one', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const G = __G, E = __E, R = G.round(), n = {}, add = (w, L) => { const k = L.filter(p => R.has(p.g)).length; if (k) n[w] = (n[w] || 0) + k; };
    for (const h of G.each(G.shops(), 'shop', 2)) add(h.shop, G.parts(put => E('shopParts')(h, G.I(), put, '#aa3333')));
    for (const s of G.each(G.stalls(), 'kind', 1)) add('stall of ' + s.kind, G.parts(put => E('stallParts')(s, G.I(), put)));
    let homes = 0; for (const c of realmstead.cities) for (const h of c.houses || []) if (h.kind === 'house' && E('homeCraft')(h)) { homes++; add('craft: ' + E('homeCraft')(h).k, G.parts(put => E('craftParts')(h, G.I(), put, 0))); }
    add('sacks beside a house', G.parts(put => E('outskirtParts')({ t: 'sacks', x: 0, z: 0, ry: 0, w: 1, d: 1, cx: 0, cz: 0 }, G.I(), put, '#aa3333')));
    return { n, homes }; });
  assert.ok(r.homes > 20, 'homes with a craft: ' + r.homes);
  assert.deepEqual(r.n, {}, 'balls that stand for goods');
});

test('every trade shows real goods one can tell it by, in shops and on stalls', { timeout: 300000 }, async () => {
  const r = await page.evaluate(SIGN => { const G = __G, E = __E, bad = [], n = {}; for (const o of [...G.shops(), ...G.stalls()]) { const L = G.list(o), K = o.shop || o.kind, ks = new Set(L.map(p => p.k)), miss = SIGN[K].filter(k => !ks.has(k)); (n[K] = n[K] || []).push(L.length); if (miss.length || L.length < 5) bad.push({ o: G.name(o), miss, pieces: L.length }); if (L.some(p => !p.out)) bad.push({ o: G.name(o), inside: L.filter(p => !p.out).map(p => p.k) }); const pale = L.filter(p => p.c && !E('furnShape')(p.k).nk.some((v, i) => i % 4 === 3 && v === 64)); if (pale.length) bad.push({ o: G.name(o), undyed: [...new Set(pale.map(p => p.k))] }); }
    return { bad, n: Object.fromEntries(Object.entries(n).map(([k, v]) => [k, [v.length, Math.min(...v), Math.max(...v)]])) }; }, SIGN);
  console.log('trades (how many, fewest and most pieces): ' + J(r.n));
  assert.ok(Object.keys(r.n).length >= 20, 'trades seen: ' + Object.keys(r.n));
  assert.deepEqual(r.bad, []);
});

test('each lies on the board or on another, or hangs from its cord: none floats, hangs over the edge or cuts into anything', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => { const G = __G, F = __F, E = __E, bad = []; let n = 0, pairs = 0;
    for (const o of [...G.each(G.shops().filter(h => !(h.shop === 'tavern' && h.fl === 2)), 'shop', 3), ...G.each(G.stalls(), 'kind', 2)]) { const shop = !!o.shop,   /* (a tavern of two floors has no board on the street: tavern.test.mjs) */ cx = shop ? E('shopX')(o) : 0, z0 = shop ? o.d / 2 : -0.1, X = shop ? 0.9 : 1.07, Z = shop ? 0.66 : 0.7, L = G.list(o).map(p => Object.assign({}, F.shape(p), { p }));
      const B = G.parts(put => shop ? E('shopParts')(o, G.I(), put, '#aa3333') : E('stallParts')(o, G.I(), put)).filter(q => q.b.max.z > z0 - 0.6), real = q => { const A = q.g.attributes.position.array, v = new Float32Array(A.length), V = new THREE.Vector3(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < A.length; i += 3) { V.set(A[i], A[i + 1], A[i + 2]).applyMatrix4(q.m); v[i] = V.x; v[i + 1] = V.y; v[i + 2] = V.z; [V.x, V.y, V.z].forEach((w, k) => { lo[k] = Math.min(lo[k], w); hi[k] = Math.max(hi[k], w); }); } return { v, ix: q.g.index ? q.g.index.array : Array.from(A.length / 3 | 0 ? { length: A.length / 3 } : [], (_, i) => i), lo, hi, col: q.col }; },
        P = B.map(q => { if (!shop && ![E('CGEO').box, E('CGEO').fbox].includes(q.g)) return real(q);   /* (edits195: a stall is one built shape: its own boards, not the box round it) */ const b = q.b, v = new Float32Array([b.min.x, b.max.y, b.min.z, b.max.x, b.max.y, b.min.z, b.max.x, b.max.y, b.max.z, b.min.x, b.max.y, b.max.z]); return { v, ix: [0, 1, 2, 0, 2, 3], lo: [b.min.x, b.min.y, b.min.z], hi: [b.max.x, b.max.y, b.max.z], col: q.col }; });
      const frame = [cx - X - 0.012, cx + X + 0.012, z0 - 0.002, z0 + Z + 0.03], C = E('CGEO');
      for (let i = 0; i < L.length; i++) { const a = L[i], p = a.p; if (p.sign) continue; const at = [p.x - cx, p.y, p.z - z0].map(v => +v.toFixed(2)), tell = q => bad.push(Object.assign({ o: G.name(o), k: p.k, at }, q)); n++;
        if (a.lo[0] < frame[0] || a.hi[0] > frame[1] || (!p.cord && (a.lo[2] < frame[2] || a.hi[2] > frame[3]))) tell({ over: [a.lo[0] - cx, a.hi[0] - cx, a.lo[2] - z0, a.hi[2] - z0].map(v => +v.toFixed(3)) });
        // two pieces: the upper one lifted by 4 mm, as it touches what it lies on; one of a heap may sink in a little
        for (let j = i + 1; j < L.length; j++) { const b = L[j]; if ([0, 1, 2].some(k => a.lo[k] > b.hi[k] || b.lo[k] > a.hi[k])) continue; pairs++; const up = q => F.shape(Object.assign({}, q.p, { y: q.p.y + 0.004 })), x = F.cross(p.y > b.p.y + 0.001 ? up(a) : a, b.p.y > p.y + 0.001 ? up(b) : b, p.pile || b.p.pile ? 0.017 : 0.004); if (x) tell({ cuts: b.p.k, there: [x[0] - cx, x[1], x[2] - z0].map(v => +v.toFixed(3)) }); }
        for (const q of B) { if (![C.box, C.fbox].includes(q.g)) continue; const e = q.m.elements, S = [0, 4, 8].map(k => Math.hypot(e[k], e[k + 1], e[k + 2])), g = q.g.boundingBox, box = { x: e[12], y: e[13], z: e[14], ry: Math.atan2(e[8], e[10]), rx: Math.asin(-e[9] / S[2]), a: [g.min.x * S[0], g.min.y * S[1], g.min.z * S[2]], b: [g.max.x * S[0], g.max.y * S[1], g.max.z * S[2]] }; if (p.cord && q.b.max.x - q.b.min.x < 0.02) continue; if (F.cuts(a, box, p.pile ? 0.012 : 0.003)) tell({ into: q.col, part: [box.x - cx, box.y, box.z - z0].map(v => +v.toFixed(2)) }); }
        if (!shop && !p.cord) for (const q of P) if (q.ix.length > 6 && ![0, 1, 2].some(k => a.lo[k] > q.hi[k] || q.lo[k] > a.hi[k])) { const x = F.cross(F.shape(Object.assign({}, p, { y: p.y + 0.004 })), q, p.pile ? 0.017 : 0.004); if (x) tell({ into: q.col, there: [x[0], x[1], x[2] - z0].map(v => +v.toFixed(3)) }); }
        if (p.cord) { const e = p.cord[0]; let c = 1e9; for (let i = 0; i < a.v.length; i += 3) c = Math.min(c, Math.hypot(a.v[i] - p.cord[2], a.v[i + 1] - e, a.v[i + 2] - p.cord[3])); const tied = p.cord[1] || B.some(q => q.b.max.x - q.b.min.x < 0.02 && q.b.max.y > e && q.b.min.y < e && q.b.min.x < a.hi[0] + 0.01 && q.b.max.x > a.lo[0] - 0.01 && q.b.min.z < a.hi[2] + 0.01 && q.b.max.z > a.lo[2] - 0.01); if (Math.abs(a.hi[1] - e) > 0.03 || c > 0.03 || !tied) tell({ cord: +(a.hi[1] - e).toFixed(3), off: +c.toFixed(3), tied }); continue; }
        let g = 1e9, by = null; for (const b of [...L, ...P]) if (b !== a && !(b.p && b.p.cord) && b.lo[1] < a.lo[1] + 0.02) { const q = G.gap(a, b); if (q < g) { g = q; by = b.p ? b.p.k : b.col; } } if (g > 0.012) tell({ gap: +g.toFixed(3), by }); } }
    return { bad, n, pairs }; });
  assert.ok(r.n > 500 && r.pairs > 500, 'pieces looked at: ' + r.n + ', pairs: ' + r.pairs);
  const by = {}; for (const b of r.bad) { const k = b.o.replace(/ at .*/, '') + ' ' + b.k + ' ' + (b.cuts ? 'cuts ' + b.cuts : b.into ? 'into ' + b.into : b.gap !== undefined ? 'gap' : b.over ? 'over' : 'cord'); (by[k] = by[k] || []).push(b); }
  assert.equal(r.bad.length, 0, r.n + ' pieces looked at; wrong ' + r.bad.length + ':\n   ' + Object.entries(by).map(([k, L]) => k + ' x' + L.length + ' ' + J(L[0])).join('\n   '));
});

// The sign was a board of coloured blocks, hung so high that the eave went through it (its lower edge ran across the picture in strips)
test("over each shop hangs its trade's own thing from an iron arm: under the eave, clear of roof, awning, door and wall, and high enough to walk under", { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const G = __G, F = __F, E = __E, bad = {}, tell = (k, h, v) => (bad[k] = bad[k] || []).push([G.name(h), v]), seen = {}; let n = 0;
    const solid = (g, m) => { const P = g.attributes.position, v = new Float32Array(P.count * 3), V = new THREE.Vector3(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(m); [V.x, V.y, V.z].forEach((q, k) => { v[i * 3 + k] = q; lo[k] = Math.min(lo[k], q); hi[k] = Math.max(hi[k], q); }); } return { v, ix: g.index ? g.index.array : Array.from({ length: P.count }, (_, i) => i), lo, hi }; };
    for (const h of G.shops()) { n++; const S = E('boardSet')(h), P = S.L.filter(p => p.sign), B = S.B.filter(b => b.sign), cx = E('shopX')(h); if (!P.length && B.length < 6 || !B.length) { tell('none', h, P.length); continue; } (seen[h.shop] = seen[h.shop] || new Set()).add(P.map(p => p.k).join() || 'made');
      const things = P.map(p => F.shape(p)), bits = B.map(b => solid(b[0], E('TRS')(b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[10]))), all = [...things, ...bits];
      const roofs = []; E('homeParts')(h, null, (M, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => { if (g.userData.roof) roofs.push(solid(g, E('TRS')(x, y, z, ry, sx, sy, sz, rx))); return {}; }, '#aa3333');
      let up = 1e9, low = 1e9, x0 = 1e9, x1 = -1e9; for (const s of all) for (let i = 0; i < s.v.length; i += 3) { let u = 1e9; if (s.v[i + 2] > h.d / 2 + 0.02) for (const q of roofs) G.at(q, s.v[i], s.v[i + 2], y => { u = Math.min(u, y); }); up = Math.min(up, u - s.v[i + 1]); low = Math.min(low, s.v[i + 1] - 0); x0 = Math.min(x0, s.v[i]); x1 = Math.max(x1, s.v[i]); }
      for (const s of all) if (s.lo[1] < 1.85) tell('low', h, +s.lo[1].toFixed(3)); if (up < 0.012) tell('roof', h, +up.toFixed(3)); if (x0 < cx + 0.98 || x1 > h.doorX - 0.9) tell('beside', h, [x0 - cx, h.doorX - x1].map(v => +v.toFixed(2)));
      const own = q => B.some(b => Math.hypot(b[1] - q.x, b[2] - q.y, b[3] - q.z) < 1e-4); for (const q of F.parts(h)) if (!own(q)) for (const s of all) if (F.cuts(s, q, 0.03)) tell('into', h, [q.col, q.x, q.y, q.z].map(v => typeof v === 'number' ? +v.toFixed(2) : v));
      for (const b of B) if (!b.hook && !b[4] && !b[10]) for (const s of things) if (F.cuts(s, { x: b[1], y: b[2], z: b[3], ry: 0, rx: 0, a: [-b[5] / 2, -b[6] / 2, -b[7] / 2], b: [b[5] / 2, b[6] / 2, b[7] / 2] }, 0.002)) tell('arm', h, [b[2], b[3] - h.d / 2].map(v => +v.toFixed(2)));
      for (const b of B) if (!b.hook && b[10]) for (const s of things) if (s.lo[2] < h.d / 2 + 0.17) tell('brace', h, +(s.lo[2] - h.d / 2).toFixed(3));
      const hooks = B.filter(b => b.hook); for (const s of things) { const H = hooks.filter(b => { let c = 1e9; for (let i = 0; i < s.v.length; i += 3) c = Math.min(c, Math.hypot(s.v[i] - b.hook[0], s.v[i + 1] - b.hook[1], s.v[i + 2] - b.hook[2])); return c < 0.07; }); if (!H.length) tell('loose', h, hooks.length); } }
    return { n, bad, kinds: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, [...v]])), without: Object.keys(E('SHOP_NAME')).filter(k => !E('SIGNS')[k]) }; });
  console.log(r.n + ' signs: ' + J(r.kinds));
  assert.deepEqual(r.without, []); assert.deepEqual(Object.fromEntries(Object.entries(r.bad).map(([k, L]) => [k, say(L, 3)])), {});
});

test("a workshop's things stand clear of the place where its keeper works, and in one's way", { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const G = __G, E = __E, bad = [], n = {};
    for (const h of G.shops()) { if (h.shop === 'tavern' && h.fl === 2) continue; const cx = E('shopX')(h), fz = h.d / 2, inZone = p => p.x > -h.w / 2 && p.x < cx + 1.45 && p.z > fz - 2.8 && p.z < fz && p.L === 0, L = E('homeFurn')(h).filter(inZone); (n[h.shop] = n[h.shop] || []).push(L.length);
      const W = E('houseWalls')(h).slice(3); for (const b of W) if (b[0] + b[2] > cx - 0.5 && b[0] - b[2] < cx + 0.5 && b[1] + b[3] > fz - 0.95 && b[1] - b[3] < fz - 0.3) bad.push({ o: G.name(h), bump: b.slice(0, 6).map(v => v === undefined ? v : +v.toFixed(2)) });
      const P = G.parts(put => E('shopParts')(h, G.I(), put, '#aa3333')); for (const q of P) if (q.b.max.x > cx - 0.5 && q.b.min.x < cx + 0.5 && q.b.max.z > fz - 0.95 && q.b.min.z < fz - 0.3 && q.b.max.z < fz - 0.02 && q.b.min.y < 1.9) bad.push({ o: G.name(h), part: q.col });
      for (const p of L) if (!p.sm && !p.flat && p.shelf === undefined && !p.cord && p.k !== 'lid' && p.y < 0.3 && p.s[1] > 0.4 && p.top === undefined && !W.some(b => Math.abs(p.x - b[0]) < b[2] && Math.abs(p.z - b[1]) < b[3])) bad.push({ o: G.name(h), passes: p.k }); }
    return { bad, n: Object.fromEntries(Object.entries(n).map(([k, v]) => [k, Math.min(...v)])) }; });
  console.log('fewest things in a workshop: ' + J(r.n));
  assert.equal(r.bad.length, 0, say(r.bad, 20));
  for (const k in r.n) if (k !== 'library' && k !== 'school') assert.ok(r.n[k] >= 3, 'a ' + k + "'s room has " + r.n[k] + ' things');
});

test('goods in the street are lit by the day and those in a room by the room; both are drawn from across the street, and gathering them is quick', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const G = __G, E = __E, R = realmstead, P = R.player, rd = R.renderer, F = E('FURN'); window.__noDraw = true; __pump(5); R.INTRO.on = false;
    const S = G.stalls().filter(s => s.kind === 'baker'), s = S[0], c = R.cities.find(c => (c.stalls || []).includes(s)); const at = (d, a) => ({ x: s.x + Math.sin(s.ry + a) * d, z: s.z + Math.cos(s.ry + a) * d });
    const go = d => { const p = at(d, 0.12); P.x = p.x; P.z = p.z; P.y = R.floorAt(P.x, s.y + 1, P.z); P.lpx = undefined; P.peakY = P.y; R.cam.yaw = Math.atan2(s.x - P.x, s.z - P.z); E('CAMV').always = true; R.cam.dist = 0.01; R.cam.pitch = 0.42; __pump(60, 16.7); };
    R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; let cz = 0; Object.defineProperty(R.PAINTU.cloud.value, 'z', { get: () => cz, set() {}, configurable: true }); go(8); __pump(200, 16.7); E('prewarm')(); go(2.2); window.__noDraw = false; __pump(6, 16.7);
    const gl = rd.getContext(), size = rd.getDrawingBufferSize(new THREE.Vector2()), shot = () => { rd.shadowMap.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); const b = new Uint8Array(size.x * size.y * 4); gl.readPixels(0, 0, size.x, size.y, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    const L = G.list(s), mean = (a, b) => { let n = 0, v = [0, 0, 0]; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) { n++; for (let k = 0; k < 3; k++) v[k] += (a[i + k] / 255) ** 2; } return { n, v: v.map(x => +(x / n).toFixed(4)) }; };
    const again = () => { F.dirty = true; E('furnTick')(0); }; again(); const drawn = L.filter(p => F.q[p.k].includes(p)).length, day = shot(); const keep = {}; for (const k of F.ids) { keep[k] = F.mesh[k].visible; F.mesh[k].visible = false; } const none = shot(); for (const k of F.ids) F.mesh[k].visible = keep[k];
    const put = o => { for (const p of L) { p.out = o; p._c = null; } again(); };
    const out = mean(day, none), at0 = Uint8Array.from(day), same = a => { let n = 0, v = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(at0[i] - none[i]) + Math.abs(at0[i + 1] - none[i + 1]) + Math.abs(at0[i + 2] - none[i + 2]) > 24) { n++; v += (a[i + 1] / 255) ** 2; } return v / n; };
    put(0); const room = mean(shot(), none); put(1);
    // the clouds drift over: how dark it gets, for the same things marked as standing outside, and as standing in a room
    cz = 0.45; const X = Object.getOwnPropertyDescriptor(R.PAINTU.cloud.value, 'x') || { value: R.PAINTU.cloud.value.x }; let best = 1e9, bx = 0, cx = 0; Object.defineProperty(R.PAINTU.cloud.value, 'x', { get: () => cx, set() {}, configurable: true }); const sun = same(at0); for (cx = 0; cx < 12 && best > sun * 0.8; cx += 0.3) { const v = same(shot()); if (v < best) { best = v; bx = cx; } }   /* (until a thick one is overhead: which clouds there are is chance) */ cx = bx; put(0); const roomC = same(shot()); put(1); cz = 0;
    // from across the square, and what it costs in the busiest market
    window.__noDraw = true; go(26); again(); const far = L.filter(p => F.q[p.k].includes(p)).length; let t = performance.now(); for (let i = 0; i < 200; i++) again(); const ms = (performance.now() - t) / 200; let kinds = 0, all = 0; for (const k of F.ids) { if (F.n[k]) kinds++; all += F.n[k]; }
    go(70); again(); const away = L.filter(p => F.q[p.k].includes(p)).length;
    return { n: L.length, drawn, out, room, cloud: { out: +(best / same(at0)).toFixed(3), room: +(roomC / same(at0)).toFixed(3) }, far, away, ms: +ms.toFixed(3), kinds, all, stalls: c.stalls.length }; });
  console.log(J(r));
  assert.equal(r.drawn, r.n, 'of the ' + r.n + ' things on a stall two metres off, drawn: ' + r.drawn);
  assert.ok(r.out.n > 400, 'the goods take up ' + r.out.n + ' points of the picture');
  assert.ok(r.cloud.out < 0.85 && r.cloud.room > 0.93, 'a cloud darkens what stands outside, and nothing in a room: ' + J(r.cloud));
  assert.ok(r.out.v[2] / r.out.v[0] > r.room.v[2] / r.room.v[0] * 1.04, 'the sky\'s own colour lies on what stands outside: ' + J([r.out.v, r.room.v]));
  assert.ok(r.far >= r.n * 0.6, 'of ' + r.n + ' things seen from 26 m: ' + r.far); assert.equal(r.away, 0, 'drawn from 70 m off: ' + r.away);
  assert.ok(r.ms < 1.2, 'gathering what is drawn takes ' + r.ms + ' ms');
  assert.deepEqual(errors, []);
});
