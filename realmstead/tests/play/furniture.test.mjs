// Furniture (edits152, the owner on 27 December: "I want you to find a good packet for internal furniture", "I want to make sure that
// these things don't clip anymore", "the chimney that clips through the ceiling, the chest that doesn't open right", "There shouldn't be any
// textures that sit on the same level"). Every home's furniture is a list of real pieces (homeFurn): what is drawn, what stands in your way
// and where one sits, sleeps and opens a chest all come from it. In every home of a world no piece cuts into a wall, a ceiling, a stair, the
// hearth, a window's frame or another piece, by the pieces' own triangles; each stands on the floor or on something level; every place one
// uses can be walked to from the door; no tall piece stands across a window. A chest is hollow, its lid hangs on its hinge. A chimney runs
// from the hearth up through every room, floor to ceiling.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/furniture.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o), SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

const HELP = `(() => {
  const R = realmstead, E = __E, T = THREE;
  const F = window.__F = {};
  F.homes = () => { const L = []; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house') L.push(h); return L; };
  F.name = h => (h.hall ? 'hall' : h.shop || 'home') + ' fl' + h.fl + (h.rooms ? ' rooms' : '') + (h.bench ? ' bench' : '') + ' ' + h.w.toFixed(2) + 'x' + h.d.toFixed(2) + ' door ' + (h.doorX || 0).toFixed(2) + ' at ' + Math.round(h.x) + ',' + Math.round(h.z);
  // every part of the house itself (walls, frames, stairs, hearth, workbench, craft, shelves, a shop's own things) as a box in the house's frame
  F.parts = h => { const L = [], C = E('CGEO'), round = new Set([C.cyl, C.cyl8, C.post8, C.ball, C.pot, E('SHOP_BALL')]), skip = new Set([C.prism, C.prismO, C.prismN, C.cone, C.cone4]);
    const put = (B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, k = round.has(g) ? 0.92 : 1;
      if (!skip.has(g)) L.push({ x, y, z, ry: ry || 0, rx: rx || 0, a: [b.min.x * sx * k, b.min.y * sy, b.min.z * sz * k], b: [b.max.x * sx * k, b.max.y * sy, b.max.z * sz * k], col, pk: E('PK'), glass: E('PSURF') >= 5.5 && E('PSURF') < 7.5, unit: g === C.box || g === C.fbox }); return {}; };
    E('homeParts')(h, null, put, '#aa3333'); return L; };
  // a piece's corners in the house's frame
  const shp = new Map(), put3 = (p, S) => { const n = S.p.length, o = new Float32Array(n), cs = Math.cos(p.ry), sn = Math.sin(p.ry), kx = p.s[0] / S.sz[0], ky = p.s[1] / S.sz[1], kz = p.s[2] / S.sz[2], a = p.open || 0, hg = S.hinge, ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 0; i < n; i += 3) { let X = S.p[i] * kx, Y = S.p[i + 1] * ky, Z = S.p[i + 2] * kz; if (hg) { const dy = Y - hg[0] * ky, dz = Z - hg[1] * kz; Y = hg[0] * ky + dy * ca - dz * sa; Z = hg[1] * kz + dy * sa + dz * ca; } o[i] = p.x + X * cs + Z * sn; o[i + 1] = p.y + Y; o[i + 2] = p.z - X * sn + Z * cs; } return o; };
  F.shape = p => { const S = E('furnShape')(p.k), key = [p.k, p.x, p.y, p.z, p.ry, p.s, p.open || 0].join(); let q = shp.get(key); if (!q) { const v = put3(p, S), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[i + k]); hi[k] = Math.max(hi[k], v[i + k]); } q = { v, ix: S.ix, lo, hi }; if (shp.size > 600) shp.clear(); shp.set(key, q); } return q; };
  // does any triangle of shape q reach into the box P (in its own frame), shrunk by e?
  F.cuts = (q, P, e) => { const cy = Math.cos(P.ry), sy = Math.sin(P.ry), cx = Math.cos(P.rx), sx = Math.sin(P.rx), c = [0, 1, 2].map(k => (P.a[k] + P.b[k]) / 2), H = [0, 1, 2].map(k => (P.b[k] - P.a[k]) / 2 - e); if (H.some(v => v <= 0)) return false;
    const n = q.v.length / 3, t = new Float32Array(q.v.length); for (let i = 0; i < n; i++) { const X = q.v[i * 3] - P.x, Y = q.v[i * 3 + 1] - P.y, Z = q.v[i * 3 + 2] - P.z, x1 = X * cy - Z * sy, z1 = X * sy + Z * cy; t[i * 3] = x1 - c[0]; t[i * 3 + 1] = Y * cx + z1 * sx - c[1]; t[i * 3 + 2] = -Y * sx + z1 * cx - c[2]; }
    for (let i = 0; i < q.ix.length; i += 3) if (triBox(t, q.ix[i] * 3, q.ix[i + 1] * 3, q.ix[i + 2] * 3, H)) return true; return false; };
  function triBox(t, a, b, c, H) {
    for (let k = 0; k < 3; k++) { const p = t[a + k], q = t[b + k], r = t[c + k]; if (Math.min(p, q, r) > H[k] || Math.max(p, q, r) < -H[k]) return false; }
    const E3 = [[t[b] - t[a], t[b + 1] - t[a + 1], t[b + 2] - t[a + 2]], [t[c] - t[b], t[c + 1] - t[b + 1], t[c + 2] - t[b + 2]], [t[a] - t[c], t[a + 1] - t[c + 1], t[a + 2] - t[c + 2]]];
    const ax = (x, y, z) => { const p = x * t[a] + y * t[a + 1] + z * t[a + 2], q = x * t[b] + y * t[b + 1] + z * t[b + 2], r = x * t[c] + y * t[c + 1] + z * t[c + 2], R = H[0] * Math.abs(x) + H[1] * Math.abs(y) + H[2] * Math.abs(z); return Math.min(p, q, r) > R || Math.max(p, q, r) < -R; };
    for (const e of E3) if (ax(0, -e[2], e[1]) || ax(e[2], 0, -e[0]) || ax(-e[1], e[0], 0)) return false;
    const u = E3[0], v = E3[1]; return !ax(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); }
  // do two shapes' surfaces cross (an edge of one through a face of the other)?
  F.cross = (p, q) => { const lo = [0, 1, 2].map(k => Math.max(p.lo[k], q.lo[k])), hi = [0, 1, 2].map(k => Math.min(p.hi[k], q.hi[k])); if (lo.some((v, k) => hi[k] - v < 0.003)) return null;
    const pick = s => { const o = []; for (let i = 0; i < s.ix.length; i += 3) { const a = s.ix[i] * 3, b = s.ix[i + 1] * 3, c = s.ix[i + 2] * 3; let ok = true; for (let k = 0; k < 3 && ok; k++) { const x = s.v[a + k], y = s.v[b + k], z = s.v[c + k]; if (Math.min(x, y, z) > hi[k] || Math.max(x, y, z) < lo[k]) ok = false; } if (ok) o.push([a, b, c]); } return o; };
    const A = pick(p), B = pick(q), deep = 0.004;
    const seg = (s, i, j, t, f) => { const v = t.v, a = f[0], b = f[1], c = f[2], e1 = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], e2 = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) return null;
      const d0 = ((s.v[i] - v[a]) * n[0] + (s.v[i + 1] - v[a + 1]) * n[1] + (s.v[i + 2] - v[a + 2]) * n[2]) / l, d1 = ((s.v[j] - v[a]) * n[0] + (s.v[j + 1] - v[a + 1]) * n[1] + (s.v[j + 2] - v[a + 2]) * n[2]) / l; if (d0 * d1 >= 0 || Math.min(Math.abs(d0), Math.abs(d1)) < deep) return null;
      const u = d0 / (d0 - d1), x = [0, 1, 2].map(k => s.v[i + k] + (s.v[j + k] - s.v[i + k]) * u), w = [0, 1, 2].map(k => x[k] - v[a + k]), dot = (m, o) => m[0] * o[0] + m[1] * o[1] + m[2] * o[2], d00 = dot(e1, e1), d01 = dot(e1, e2), d11 = dot(e2, e2), d20 = dot(w, e1), d21 = dot(w, e2), D = d00 * d11 - d01 * d01, b1 = (d11 * d20 - d01 * d21) / D, b2 = (d00 * d21 - d01 * d20) / D; return b1 > 0.001 && b2 > 0.001 && b1 + b2 < 0.999 ? x : null; };
    for (const [s, S, t, U] of [[p, A, q, B], [q, B, p, A]]) for (const f of S) for (const [i, j] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) for (const g of U) { const x = seg(s, i, j, t, g); if (x) return x.map(v => +v.toFixed(3)); }
    return null; };
  F.FY = L => [E('FLOOR_TOP')(), 3.0, 5.8, 8.6][L];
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
  await page.evaluate(h => { eval(h); }, HELP);
});
after(async () => { if (browser) await browser.close(); });
const say = (L, n = 6) => L.length + ': ' + L.slice(0, n).map(J).join('\n   ');
const count = (L, k) => { const m = {}; for (const o of L) m[o[k]] = (m[o[k]] || 0) + 1; return J(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 24)); };

test('the pieces came, each the size the code works with, and every home is furnished', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const Z = __E('FSZ'), bad = [], n = {}; for (const k in Z) { const S = __E('furnShape')(k); if (!S || !S.p.length || !S.ix.length) { bad.push(k + ' has no shape'); continue; } for (let i = 0; i < 3; i++) if (Math.abs(S.sz[i] - Z[k][i]) > 0.002) bad.push(k + ' ' + S.sz + ' not ' + Z[k]); }
    for (const h of __F.homes()) { const f = __E('homeFurn')(h), t = (h.hall ? 'hall' : h.shop === 'library' || h.shop === 'school' ? 'study' : h.shop ? 'shop' : 'home') + h.fl; (n[t] = n[t] || []).push(f.length); }
    return { kinds: Object.keys(Z).length, bad, n: Object.fromEntries(Object.entries(n).map(([k, v]) => [k, [v.length, Math.min(...v), +(v.reduce((a, b) => a + b) / v.length).toFixed(1), Math.max(...v)]])) }; });
  console.log('pieces a home (homes, fewest, mean, most): ' + J(r.n));
  assert.deepEqual(r.bad, []); assert.ok(r.kinds >= 28, 'kinds of piece: ' + r.kinds);
  for (const k in r.n) if (k.startsWith('home')) assert.ok(r.n[k][1] >= 7, k + ': the barest home has ' + r.n[k][1] + ' pieces');
});

test('no piece cuts into the house: its walls, floors, ceilings, stairs, hearth, window frames, workbench or craft', { timeout: 900000 }, async () => {
  const out = await page.evaluate(() => { const F = __F, out = []; let n = 0;
    for (const h of F.homes()) { const L = __E('homeFurn')(h), P = F.parts(h); for (const p of L) { const q = F.shape(p); n++;
      if (q.lo[1] < F.FY(p.L) - 0.0005) out.push({ what: p.k + ' in the floor', by: +(F.FY(p.L) - q.lo[1]).toFixed(3), h: F.name(h) });
      for (const b of P) { const r = Math.hypot(Math.max(-b.a[0], b.b[0]), Math.max(-b.a[1], b.b[1]), Math.max(-b.a[2], b.b[2])); if (q.lo[0] > b.x + r || q.hi[0] < b.x - r || q.lo[1] > b.y + r || q.hi[1] < b.y - r || q.lo[2] > b.z + r || q.hi[2] < b.z - r) continue;
        if (F.cuts(q, b, 0.003)) out.push({ what: p.k + ' L' + p.L + ' + ' + [b.b[0] - b.a[0], b.b[1] - b.a[1], b.b[2] - b.a[2]].map(v => v.toFixed(2)).join('x') + ' ' + b.col, at: [p.x, p.y, p.z].map(v => +v.toFixed(2)), part: [b.x, b.y, b.z].map(v => +v.toFixed(2)), h: F.name(h) }); } } }
    return { n, out }; });
  assert.ok(out.n > 3000, 'pieces looked at: ' + out.n);
  assert.equal(out.out.length, 0, 'pieces cutting into their house (' + out.n + ' looked at) ' + count(out.out, 'what') + '\n   ' + say(out.out));
});

test('no two pieces cut into each other; a lid stands open or shut clear of everything', { timeout: 900000 }, async () => {
  const out = await page.evaluate(() => { const F = __F, out = [], seen = new Map(); let n = 0;
    for (const h of F.homes()) { const L = __E('homeFurn')(h).slice(); for (const p of L.slice()) if (p.k === 'lid') L.push(Object.assign({}, p, { open: __E('LID_OPEN'), alt: p }));
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.L !== b.L || a.alt === b || b.alt === a) continue;
        const ra = Math.hypot(...a.s), rb = Math.hypot(...b.s); if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > ra + rb) continue;
        const key = [a.k, a.s, a.ry - b.ry, a.open || 0, b.open || 0, b.k, b.s, ...(() => { const cs = Math.cos(a.ry), sn = Math.sin(a.ry), dx = b.x - a.x, dz = b.z - a.z; return [dx * cs - dz * sn, b.y - a.y, dx * sn + dz * cs].map(v => v.toFixed(3)); })()].join('|');
        const up = p => Object.assign({}, p, { y: p.y + 0.004 });   // what stands on another touches it, and may sink 4 mm into a rug's pile
        let r = seen.get(key); if (r === undefined) { r = F.cross(F.shape(a.y > b.y + 0.001 ? up(a) : a), F.shape(b.y > a.y + 0.001 ? up(b) : b)); seen.set(key, r); n++; }
        if (r) out.push({ what: a.k + (a.alt ? ' (open)' : '') + ' + ' + b.k + (b.alt ? ' (open)' : ''), at: r, h: F.name(h) }); } }
    return { n, out }; });
  assert.ok(out.n > 200, 'pairs looked at: ' + out.n);
  assert.equal(out.out.length, 0, 'pieces cutting into each other ' + count(out.out, 'what') + '\n   ' + say(out.out));
});

test('a lid open or shut clears the walls and windows, a chest is hollow and its lid hangs on its back edge', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const F = __F, out = []; let n = 0;
    for (const h of F.homes()) { const L = __E('homeFurn')(h).filter(p => p.k === 'lid'); if (!L.length) continue; const P = F.parts(h); for (const p of L) { n++; for (const open of [__E('LID_OPEN'), __E('LID_OPEN') / 2]) { const q = F.shape(Object.assign({}, p, { open })); for (const b of P) if (F.cuts(q, b, 0.003)) out.push({ what: 'lid L' + p.L + ' + ' + b.col, at: [p.x, p.y, p.z].map(v => +v.toFixed(2)), part: [b.x, b.y, b.z, b.b[0] - b.a[0], b.b[1] - b.a[1], b.b[2] - b.a[2]].map(v => +v.toFixed(2)), h: F.name(h) }); } } }
    // the chest itself: a ray straight down through its middle meets its floor, not a board across its mouth; the lid's hinge lies on the body's back top edge
    const C = __E('furnShape')('chest'), top = (S, x, z) => { let y = -1; for (let i = 0; i < S.ix.length; i += 3) { const a = S.ix[i] * 3, b = S.ix[i + 1] * 3, c = S.ix[i + 2] * 3, p = S.p, d = (p[b + 2] - p[c + 2]) * (p[a] - p[c]) + (p[c] - p[b]) * (p[a + 2] - p[c + 2]); if (Math.abs(d) < 1e-10) continue; const u = ((p[b + 2] - p[c + 2]) * (x - p[c]) + (p[c] - p[b]) * (z - p[c + 2])) / d, v = ((p[c + 2] - p[a + 2]) * (x - p[c]) + (p[a] - p[c]) * (z - p[c + 2])) / d; if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, u * p[a + 1] + v * p[b + 1] + (1 - u - v) * p[c + 1]); } return y; };
    const lid = __E('furnShape')('lid'); return { n, out, floor: [[0, 0], [0.25, 0.05], [-0.25, -0.05]].map(([x, z]) => +top(C, x, z).toFixed(3)), rim: +C.sz[1].toFixed(3), hinge: lid.hinge, back: -C.sz[2] / 2 }; });
  assert.ok(r.n > 80, 'chests: ' + r.n);
  assert.equal(r.out.length, 0, 'open lids in the wall ' + count(r.out, 'what') + '\n   ' + say(r.out));
  assert.ok(r.floor.every(y => y >= 0 && y < 0.06), 'the chest is open to its floor: ' + J(r.floor));
  assert.ok(Math.abs(r.hinge[0] - r.rim) < 0.02 && Math.abs(r.hinge[1] - r.back) < 0.02, 'the hinge at the back top edge: ' + J(r));
});

test('each piece stands on its floor, on a rug or on something level under it, or hangs from the ceiling', { timeout: 600000 }, async () => {
  const out = await page.evaluate(() => { const F = __F, out = []; let n = 0, on = 0;
    const under = (q, x, z, y) => { let best = -9; const v = q.v; for (let i = 0; i < q.ix.length; i += 3) { const a = q.ix[i] * 3, b = q.ix[i + 1] * 3, c = q.ix[i + 2] * 3, d = (v[b + 2] - v[c + 2]) * (v[a] - v[c]) + (v[c] - v[b]) * (v[a + 2] - v[c + 2]); if (Math.abs(d) < 1e-10) continue; const s = ((v[b + 2] - v[c + 2]) * (x - v[c]) + (v[c] - v[b]) * (z - v[c + 2])) / d, t = ((v[c + 2] - v[a + 2]) * (x - v[c]) + (v[a] - v[c]) * (z - v[c + 2])) / d; if (s >= -0.001 && t >= -0.001 && s + t <= 1.001) { const Y = s * v[a + 1] + t * v[b + 1] + (1 - s - t) * v[c + 1]; if (Y <= y + 0.012 && Y > best) best = Y; } } return best; };
    for (const h of F.homes()) { const L = __E('homeFurn')(h); let P = null; for (const p of L) { if (p.k === 'lid') continue; n++; const q = F.shape(p), y = q.lo[1], fy = F.FY(p.L); if (Math.abs(y - fy) < 0.004) continue; on++;
      // what hangs reaches the ceiling, or a cord that does runs down beside it
      if (p.hang) { const top = [2.88, 5.68, 8.48, 11.28][p.L]; if (Math.abs(q.hi[1] - top) < 0.004) continue; P = P || F.parts(h); const c = P.find(b => b.y + b.b[1] > top - 0.004 && b.y + b.a[1] < (q.lo[1] + q.hi[1]) / 2 && b.b[0] - b.a[0] < 0.05 && b.b[2] - b.a[2] < 0.05 && Math.hypot(Math.max(q.lo[0] - b.x, b.x - q.hi[0], 0), Math.max(q.lo[2] - b.z, b.z - q.hi[2], 0)) < 0.02); if (!c) out.push({ what: p.k + ' hangs from nothing', y: +(y - fy).toFixed(3), at: [p.x, p.z].map(v => +v.toFixed(2)), h: F.name(h) }); continue; }
      // the points it touches down on: the lowest corners of its shape
      const T = []; for (let i = 0; i < q.v.length; i += 3) if (q.v[i + 1] < y + 0.004) T.push([q.v[i], q.v[i + 2]]); const far = T.slice().sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) - Math.hypot(a[0] - p.x, a[1] - p.z)).slice(0, 24), W = [];
      const near = L.filter(o => o !== p && o.L === p.L && Math.hypot(o.x - p.x, o.z - p.z) < Math.hypot(...o.s) + Math.hypot(...p.s)).map(o => F.shape(o)).concat(p.onPart ? [] : []);
      for (const [x, z] of far) { let b = -9; for (const o of near) if (o.lo[0] < x && o.hi[0] > x && o.lo[2] < z && o.hi[2] > z && o.lo[1] < y + 0.01) b = Math.max(b, under(o, x, z, y)); if (p.shelf !== undefined) b = Math.max(b, p.shelf); W.push(y - b); }
      const air = Math.max(...W); if (air > 0.0135) out.push({ what: p.k + ' L' + p.L, air: +air.toFixed(3), y: +(y - fy).toFixed(3), at: [p.x, p.z].map(v => +v.toFixed(2)), h: F.name(h) }); } }
    return { n, on, out }; });
  assert.ok(out.on > 300, 'pieces standing on others: ' + out.on);
  assert.equal(out.out.length, 0, 'pieces in the air or over an edge ' + count(out.out, 'what') + '\n   ' + say(out.out));
});

test('every place one uses at home can be walked to from the door, on every floor', { timeout: 600000 }, async () => {
  const out = await page.evaluate(() => { const F = __F, R = realmstead, out = []; let n = 0; const r = 0.4, g = 0.06;
    for (const c of R.cities) { const St = __E('cityStations')(c); for (const h of c.houses || []) { if (h.kind !== 'house') continue; const w2 = h.w / 2, d2 = h.d / 2, cs = Math.cos(h.ry), sn = Math.sin(h.ry), D = __E('houseDoor')(h), W = __E('houseWalls')(h);
      const S = h.fl >= 2 ? __E('stairOf')(h) : null, S2 = h.fl >= 3 ? __E('stairOf2')(h) : null, near = St.filter(s => { const dx = s.x - h.x, dz = s.z - h.z, x = dx * cs - dz * sn, z = dx * sn + dz * cs; s._x = x; s._z = z; return Math.abs(x) < w2 && Math.abs(z) < d2; });
      for (let L = 0; L < Math.max(1, h.fl); L++) { const fy = [0, 3, 5.8, 8.6][L], nx = Math.floor(h.w / g), nz = Math.floor(h.d / g), ok = new Uint8Array(nx * nz), B = W.filter(b => (b[4] === undefined ? -1 : b[4]) < fy + 1.7 && (b[5] === undefined ? 99 : b[5]) - 0.12 > fy + 0.13);
        const X = i => -w2 + (i + 0.5) * g, Z = j => -d2 + (j + 0.5) * g, stair = (Q, x, z) => x > Q.x0 - 0.02 && x < Q.x1 + 0.07 && z > Q.zt && z < Q.zb;
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = X(i), z = Z(j); if (Math.abs(x) > w2 - 0.28 - r || Math.abs(z) > d2 - 0.28 - r) continue; if (S && (L === 0 || L === 1 || L === 3 || (L === 2 && h.fl === 4)) && stair(S, x, z)) continue; if (S2 && (L === 1 || L === 2) && stair(S2, x, z)) continue;
          let free = true; for (const b of B) { const dx = Math.max(0, Math.abs(x - b[0]) - b[2]), dz = Math.max(0, Math.abs(z - b[1]) - b[3]); if (dx * dx + dz * dz < r * r) { free = false; break; } } if (free) ok[i * nz + j] = 1; }
        const st = L === 0 ? [D.dx, d2 - 0.75] : L === 2 ? [(S2.x0 + S2.x1) / 2, S2.zb - 0.1] : [(S.x0 + S.x1) / 2, S.zt - 0.35], Q = [], seen = new Uint8Array(nx * nz); let best = [9, -1];
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (ok[i * nz + j]) { const q = Math.hypot(X(i) - st[0], Z(j) - st[1]); if (q < best[0]) best = [q, i * nz + j]; }
        if (best[0] > 0.75) { out.push({ what: 'no way in L' + L, d: +best[0].toFixed(2), h: F.name(h) }); continue; }
        Q.push(best[1]); seen[best[1]] = 1; while (Q.length) { const k = Q.pop(), i = Math.floor(k / nz), j = k % nz; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, K = j + b, m = I * nz + K; if (I < 0 || K < 0 || I >= nx || K >= nz || seen[m] || !ok[m]) continue; seen[m] = 1; Q.push(m); } }
        for (const s of near) { if (Math.abs(s.y - h.y - fy) > 0.6 || s.kind === 'shop' || s.kind === 'anvil') continue; n++; let b = 9; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (seen[i * nz + j]) b = Math.min(b, Math.hypot(X(i) - s._x, Z(j) - s._z)); const lim = s.kind === 'seat' ? 0.9 : 0.5; if (b > lim) out.push({ what: s.kind + ' L' + L, d: +b.toFixed(2), at: [+s._x.toFixed(2), +s._z.toFixed(2)], h: F.name(h) }); } } } }
    return { n, out }; });
  assert.ok(out.n > 1500, 'places looked at: ' + out.n);
  assert.equal(out.out.length, 0, 'places one cannot walk to ' + count(out.out, 'what') + '\n   ' + say(out.out, 10));
});

test('no piece stands across a window, and a chimney runs from floor to ceiling in every room it passes', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const F = __F, out = [], chim = []; let n = 0;
    for (const h of F.homes()) { const P = F.parts(h), L = __E('homeFurn')(h), od = h.d + (h.fl >= 2 && h.style === 'jetty' ? 0.5 : 0), top = h.fl >= 4 ? 11.4 : h.fl === 3 ? 8.6 : h.fl === 2 ? 5.8 : 3;
      for (const b of P) { if (!b.glass || Math.abs(b.x) > h.w / 2 + 0.4 || Math.abs(b.z) > od / 2 + 0.1) continue; const X = b.b[0] - b.a[0], Y = b.b[1] - b.a[1], Z = b.b[2] - b.a[2], y0 = b.y - Y / 2; n++; if (Math.min(X, Z) > 0.05) continue; const along = X > Z;
        // nor does the house's own work: a stair, a shelf, the hearth
        const I = along ? [b.x - X / 2 + 0.05, b.x + X / 2 - 0.05, b.z > 0 ? b.z - 0.75 : b.z + 0.42, b.z > 0 ? b.z - 0.42 : b.z + 0.75] : [b.x > 0 ? b.x - 0.75 : b.x + 0.42, b.x > 0 ? b.x - 0.42 : b.x + 0.75, b.z - Z / 2 + 0.05, b.z + Z / 2 - 0.05];
        for (const o of P) if (!o.glass && !o.ry && !o.rx && o.x + o.a[0] < I[1] && o.x + o.b[0] > I[0] && o.z + o.a[2] < I[3] && o.z + o.b[2] > I[2] && o.y + o.a[1] < y0 + Y - 0.1 && o.y + o.b[1] > y0 + 0.1) { out.push({ what: 'part ' + [0, 1, 2].map(k => (o.b[k] - o.a[k]).toFixed(1)).join('x') + ' ' + o.col, win: [b.x, y0, b.z].map(v => +v.toFixed(2)), h: F.name(h) }); break; }
        for (const p of L) { if (p.sm) continue;   /* a candle or a book on a table under the window is no piece across it */ const q = F.shape(p); if (q.hi[1] < y0 + 0.05 || q.lo[1] > y0 + Y) continue; const s = along ? [b.x - X / 2, b.x + X / 2, b.z > 0 ? b.z - 0.6 : b.z, b.z > 0 ? b.z : b.z + 0.6] : [b.x > 0 ? b.x - 0.6 : b.x, b.x > 0 ? b.x : b.x + 0.6, b.z - Z / 2, b.z + Z / 2]; let over = 0; for (let i = 0; i < q.ix.length; i += 3) { const a = q.ix[i] * 3, b = q.ix[i + 1] * 3, c = q.ix[i + 2] * 3, v = q.v, y1 = Math.max(v[a + 1], v[b + 1], v[c + 1]); if (y1 < y0 + 0.05 || Math.min(v[a], v[b], v[c]) > s[1] - 0.03 || Math.max(v[a], v[b], v[c]) < s[0] + 0.03 || Math.min(v[a + 2], v[b + 2], v[c + 2]) > s[3] - 0.03 || Math.max(v[a + 2], v[b + 2], v[c + 2]) < s[2] + 0.03) continue; over = Math.max(over, y1 - y0); } if (over) out.push({ what: p.k + ' L' + p.L, over: +over.toFixed(2), at: [p.x, p.z].map(v => +v.toFixed(2)), win: [b.x, y0, b.z].map(v => +v.toFixed(2)), h: F.name(h) }); } }
      // the chimney: at the hearth's own place, stone from each floor to the ceiling over it, and no stone that ends in mid-air
      const hx = __E('hearthX')(h), at = (y, z) => P.some(b => b.unit && Math.abs(b.x - hx) < 0.2 && b.x + b.a[0] < hx - 0.2 && b.x + b.b[0] > hx + 0.2 && b.z + b.a[2] < z && b.z + b.b[2] > z && b.y + b.a[1] < y && b.y + b.b[1] > y && b.b[1] - b.a[1] > 0.5);
      const G = [0.13, 3, 5.8, 8.6], C = [2.88, 5.68, 8.48, 11.28]; for (let l = 0; l < h.fl; l++) for (let y = l ? G[l] + 0.05 : 1.25; y < C[l]; y += 0.1) if (!at(y, -(l ? od : h.d) / 2 + 0.45)) { chim.push({ what: 'gap L' + l + (h.hall ? ' hall' : ''), y: +y.toFixed(2), h: F.name(h) }); break; }
      // (a stack that begins above a ceiling is on the roof; one that begins between a floor and its ceiling hangs in the room)
      for (const b of P) { if (Math.abs(b.x - hx) > 0.1 || b.z > 0 || b.b[0] - b.a[0] < 0.6 || b.b[1] - b.a[1] < 0.9 || b.b[2] - b.a[2] < 0.4) continue; const y0 = b.y + b.a[1], y1 = b.y + b.b[1]; for (let l = 0; l < h.fl; l++) if (y0 > G[l] + 0.12 && y0 < C[l] - 0.05 && y1 > C[l] + 0.1 && !(l === 0 && y0 < 1.3)) chim.push({ what: 'hangs L' + l, y0: +y0.toFixed(2), y1: +y1.toFixed(2), h: F.name(h) }); } }
    return { n, out, chim }; });
  assert.ok(r.n > 1000, 'windows: ' + r.n);
  assert.equal(r.out.length, 0, 'pieces across windows ' + count(r.out, 'what') + '\n   ' + say(r.out));
  assert.equal(r.chim.length, 0, 'chimneys with a gap, or hanging ' + count(r.chim, 'what') + '\n   ' + say(r.chim));
});

test('you sit on the seat and sleep on the bed, not in them or over them', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const F = __F, R = realmstead, out = []; let seats = 0, beds = 0; const SEAT = { settle: 1, stool: 1, chair: 1, bench: 1, rocker: 1, throne: 1, table: 1 };
    const topAt = (q, x, z, lim) => { let best = -9; const v = q.v; for (let i = 0; i < q.ix.length; i += 3) { const a = q.ix[i] * 3, b = q.ix[i + 1] * 3, c = q.ix[i + 2] * 3, d = (v[b + 2] - v[c + 2]) * (v[a] - v[c]) + (v[c] - v[b]) * (v[a + 2] - v[c + 2]); if (Math.abs(d) < 1e-10) continue; const s = ((v[b + 2] - v[c + 2]) * (x - v[c]) + (v[c] - v[b]) * (z - v[c + 2])) / d, t = ((v[c + 2] - v[a + 2]) * (x - v[c]) + (v[a] - v[c]) * (z - v[c + 2])) / d; if (s >= 0 && t >= 0 && s + t <= 1) { const Y = s * v[a + 1] + t * v[b + 1] + (1 - s - t) * v[c + 1]; if (Y <= lim && Y > best) best = Y; } } return best; };
    for (const c of R.cities) { const St = __E('cityStations')(c).filter(s => s.kind === 'seat'); for (const h of c.houses || []) { if (h.kind !== 'house' || h.hall || h.shop === 'library' || h.shop === 'school') continue; const cs = Math.cos(h.ry), sn = Math.sin(h.ry), loc = (x, z) => { const dx = x - h.x, dz = z - h.z; return [dx * cs - dz * sn, dx * sn + dz * cs]; }, L = __E('homeFurn')(h);
      for (const s of St) { const [x, z] = loc(s.x, s.z); if (Math.abs(x) > h.w / 2 || Math.abs(z) > h.d / 2 || Math.abs(s.y - h.y) > 1) continue; seats++; let y = -9; for (const p of L) if (SEAT[p.k] && p.L === 0 && Math.hypot(p.x - x, p.z - z) < 1.2) y = Math.max(y, topAt(F.shape(p), x, z, 0.75)); if (h.shop === 'tavern' && y < 0) continue; const top = s.top === undefined ? 0.46 : s.top; if (Math.abs(y - top) > 0.03) out.push({ what: 'seat', top, y: +y.toFixed(3), at: [x, z].map(v => +v.toFixed(2)), h: F.name(h) }); }
      const b = __E('homeSpot')(h, 'sleep', 1); if (b) { beds++; const bed = L.find(p => p.L === 0 && (p.k === 'bed' || p.k === 'gbed')); if (!bed) { out.push({ what: 'no bed', h: F.name(h) }); continue; } const [x, z] = loc(b.x, b.z), q = F.shape(bed), y = topAt(q, x, z - 0.9, 0.95); /* the sleeper lies back from this point, their back 3 cm into the bedding */ const lift = b.y - h.y + 0.03; if (Math.abs(lift - y) > 0.06) out.push({ what: 'bed', lift: +lift.toFixed(3), y: +y.toFixed(3), h: F.name(h) }); if (Math.abs(x - bed.x) > (bed.k === 'gbed' ? 0.3 : 0.12)) out.push({ what: 'bed aside', x, bed: bed.x, h: F.name(h) }); } } }
    return { seats, beds, out }; });
  assert.ok(r.seats > 300 && r.beds > 300, 'seats and beds: ' + r.seats + ', ' + r.beds);
  assert.equal(r.out.length, 0, 'seats and beds off their height ' + count(r.out, 'what') + '\n   ' + say(r.out));
});

test('someone asleep lies under the quilt, their head on the pillow, and nothing of them comes through it', { timeout: 300000 }, async () => {
  // Folk lay on top of the blanket in their boots, arms held out round a crate, their feet over the end of the bed. Each trade in turn
  // (a crate, a robe, a hood, a straw hat, a hatchet) is laid in a plain bed and in a carved one, and every corner of the figure is worked out.
  const r = await page.evaluate(() => { const F = __F, R = realmstead, E = __E, P = R.player, out = [], next = new Set(), V = new THREE.Vector3(); let n = 0; R.setTime(Math.floor(R.time) + 0.93); const H0 = F.homes(), homes = [H0.find(h => h.fl === 1 && h.rooms && !h.shop), H0.find(h => h.fl === 2 && !h.shop && !h.hall), H0.find(h => h.fl === 3 && !h.shop)];
    const topAt = (q, x, z) => { let best = -9; const v = q.v; for (let i = 0; i < q.ix.length; i += 3) { const a = q.ix[i] * 3, b = q.ix[i + 1] * 3, c = q.ix[i + 2] * 3, d = (v[b + 2] - v[c + 2]) * (v[a] - v[c]) + (v[c] - v[b]) * (v[a + 2] - v[c + 2]); if (Math.abs(d) < 1e-10) continue; const s = ((v[b + 2] - v[c + 2]) * (x - v[c]) + (v[c] - v[b]) * (z - v[c + 2])) / d, t = ((v[c + 2] - v[a + 2]) * (x - v[c]) + (v[a] - v[c]) * (z - v[c + 2])) / d; if (s >= 0 && t >= 0 && s + t <= 1) best = Math.max(best, s * v[a + 1] + t * v[b + 1] + (1 - s - t) * v[c + 1]); } return best; };
    for (const h of homes) { const c = R.cities.find(c => c.houses.includes(h)), cs = Math.cos(h.ry), sn = Math.sin(h.ry), at = (lx, lz) => { P.x = h.x + lx * cs + lz * sn; P.z = h.z - lx * sn + lz * cs; P.y = h.y + 0.13; P.vx = P.vy = P.vz = 0; };
      const bed = E('homeFurn')(h).find(p => p.L === 0 && (p.k === 'bed' || p.k === 'gbed')), B = F.shape(bed); for (const m of c.folk || []) if (m.home === h) m.home = null;
      for (const job of ['merchant', 'farmer', 'baker', 'smith', 'priest', 'noble', 'water', 'woodcutter', 'townsfolk']) { const m = E('makeCitizen')(c, job, 'dom', h.x, h.z, h), bad = (what, o) => out.push(Object.assign({ what, job, h: F.name(h) }, o)); m.goal = 'home'; m.hidden = true; m.rig.g.scale.multiplyScalar((n % 3 ? n % 3 === 1 ? 0.96 : 0.9 : 0.85) / m.rig.g.scale.x); if (!E('poseAt')(m, 'sleep')) { bad('no sleep'); continue; } at(0, 0.6); __pump(3, 33); n++;
        const cv = h._cv; if (!cv || !E('FURN').q[cv.k].includes(cv)) { bad('no quilt'); m.dead = true; R.scene.remove(m.rig.g); continue; } E("typeof rigWhole==='function'?rigWhole:()=>{}")(m.rig);   // (a stand-in's body is made when it is first in view: here whether the bed is or not)
        const Q = F.shape(cv), zq = Q.lo[2], mesh = m.rig.mesh, N = mesh.geometry.attributes.position.count, si = mesh.geometry.attributes.skinIndex, hb = mesh.skeleton.bones.indexOf(m.rig.head); m.rig.g.updateMatrixWorld(true); mesh.skeleton.update();
        const fold = mesh.skeleton.bones.map(b => b.getWorldScale(V).x < 0.02), top = E('homeSt')(h).bed.top; let over = -9, oa = null, end = -9, low = 9, hx = 0, hz = 0, hn = 0; for (let i = 0; i < N; i++) { V.fromBufferAttribute(mesh.geometry.attributes.position, i); mesh.boneTransform(i, V); V.applyMatrix4(mesh.matrixWorld); const dx = V.x - h.x, dz = V.z - h.z, x = dx * cs - dz * sn, z = dx * sn + dz * cs, y = V.y - h.y; if (fold[si.getX(i)] && y > 0.1 && y < top - 0.12) continue;   // (drawn in, inside the bed)
          if (z > end) end = z; if (si.getX(i) === hb) { if (y < low) low = y; hx += x; hz += z; hn++; } if (z > zq + 0.03) { const o = y - Math.max(topAt(Q, x, z), topAt(B, x, z)); if (o > over) { over = o; oa = [x, y, z].map(v => +v.toFixed(3)); } } }
        if (over > 0.002) bad('through the quilt', { by: +over.toFixed(3), at: oa }); if (end > bed.z + bed.b0 && bed.b0) bad('past the bed', { end }); const pil = topAt(B, hx / hn, hz / hn); if (!(low > pil - 0.06 && low < pil + 0.012)) bad('head off the pillow', { low: +low.toFixed(3), pillow: +pil.toFixed(3) });
        const mx = hx / hn, chest = topAt(Q, mx, zq + 0.2) - topAt(B, mx, zq + 0.2); if (!(chest > 0.15 && chest < 0.35)) bad('no body under the quilt', { chest });
        { const st = E('homeSt')(h).bed, cd = R.cam.dist; R.cam.dist = 0.01; at(st.side + 0.1, -h.d / 2 + 1.6); __pump(4, 33); if (!m.rig.g.visible || !m.rig.mesh.visible) bad('not there from beside the bed', { cam: +Math.hypot(E('camera').position.x - m.x, E('camera').position.z - m.z).toFixed(2) }); R.cam.dist = cd; }
        E('unpose')(m); m.hidden = false; at(0, 0.6); __pump(3, 33); if (E('FURN').q[cv.k].includes(cv)) bad('the quilt left'); else if (E('FURN').n[cv.k]) next.add(R.cities.flatMap(c => c.houses).filter(o => E('FURN').q[cv.k].includes(o._cv)).map(o => Math.round(Math.hypot(o.x - h.x, o.z - h.z)) + ' m off').join()); m.rig.g.updateMatrixWorld(true); const foot = V.set(0, 0, 0).applyMatrix4(m.rig.shinL.matrixWorld).y - m.y, hd = V.set(0, 0, 0).applyMatrix4(m.rig.head.matrixWorld).y - m.y, k = m.rig.g.scale.y; if (Math.abs(foot - 0.52 * k) > 0.12 || Math.abs(hd - 1.6 * k) > 0.12 || Math.abs(m.rig.shinL.getWorldScale(V).x - k) > 0.01) bad('not whole again', { foot, hd, k }); m.dead = true; R.scene.remove(m.rig.g); } }
    return { n, out, next: [...next] }; });
  console.log('neighbours asleep seen from there', J(r.next)); assert.ok(r.n >= 24, 'too few asleep: ' + J(r)); assert.equal(r.out.length, 0, count(r.out, 'what') + '\n   ' + say(r.out));
  assert.deepEqual(errors, []);
});

test('the pieces are drawn in the home you are in, its chest opens on its hinge, and nothing is made ready in play', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const F = __F, R = realmstead, P = R.player, E = __E, wait = ms => new Promise(ok => setTimeout(ok, ms)); window.__noDraw = false; R.setTime(Math.floor(R.time) + 0.25); E('prewarm')();   // (as behind the loading card)
    const h = F.homes().filter(h => h.fl === 2 && h.rooms && !h.shop)[0]; P.x = h.x; P.z = h.z; P.y = h.y + 0.13; const at = (lx, lz) => ({ x: h.x + lx * Math.cos(h.ry) + lz * Math.sin(h.ry), z: h.z - lx * Math.sin(h.ry) + lz * Math.cos(h.ry) });
    { const p = at(0.4, h.d / 2 - 1.6); P.x = p.x; P.z = p.z; P.y = h.y + 0.13; P.vx = P.vy = P.vz = 0; } for (let i = 0; i < 12; i++) { __pump(1, 33); await wait(5); }
    const FU = E('FURN'), K = E('homeFurn')(h), n0 = {}, shown = {}; for (const p of K) if (p.L === 0 || E('FPON')) n0[p.k] = (n0[p.k] || 0) + 1;
    for (const k in FU.mesh) { const m = FU.mesh[k]; if (m.visible) shown[k] = FU.n[k]; } const miss = Object.keys(n0).filter(k => !(shown[k] >= n0[k]));
    const prog = R.renderer.info.programs.length; // upstairs, by the chest
    { const p = at(0.3, h.d / 2 - 1.75); P.x = p.x; P.z = p.z; P.y = h.y + 3.0; P.vx = P.vy = P.vz = 0; } for (let i = 0; i < 12; i++) { __pump(1, 33); await wait(5); }
    const lid = E('homeFurn')(h).find(p => p.k === 'lid'), shut = lid && (lid.open || 0), S = E('cityStations')(R.cities.find(c => c.houses.includes(h))).find(s => s.kind === 'chest' && s.h === h);
    const HB = E('HOMEB'); HB.open = S; HB.ot = 0.01; for (let i = 0; i < 20; i++) { __pump(1, 33); await wait(2); } const open = lid && lid.open; window.__noDraw = true;
    return { miss, shown: Object.keys(shown).length, inHouse: !!P.inHouse, shut, open, want: E('LID_OPEN'), prog, prog2: R.renderer.info.programs.length, err: E('ART').err ? String(E('ART').err) : null }; });
  assert.ok(r.inHouse, 'stood in the home'); assert.equal(r.err, null); assert.deepEqual(r.miss, [], 'pieces of the home not drawn: ' + J(r));
  assert.ok(r.shut === 0 && Math.abs(r.open - r.want) < 0.02, 'the lid turns on its hinge: ' + J(r)); assert.equal(r.prog2, r.prog, 'shaders made on the way upstairs');
  assert.deepEqual(errors, []);
});
