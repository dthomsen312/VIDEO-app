// Tools out in the world (edits200; the owner, 28 December: "find resource packs or assets that look like tools that I need in medieval
// kingdoms ... so we can decorate the world and make it look a lot better"): brooms and boots by doors, spades, forks, rakes and scythes on
// free walls and in garden beds, barrows, baskets, buckets, grindstones. They stand on the ground, lean on their wall, go through nothing,
// leave every door free, hold you where they are heavy, and are the same on every visit.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/tools.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { CUTS } from './cutfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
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
  await page.evaluate(CUTS);
  await page.evaluate(() => { const R = realmstead, E = __E; R.INTRO.on = false; const T = window.__TL = {};
    // every tool of a town: its spot, its piece, its triangles where they stand
    T.all = c => { if (!E('typeof toolSpots==="function"')) return []; const L = []; for (const o of E('toolSpots')(c)) for (const p of o.make(o).L) { const S = E('furnShape')(p.k), m = E('furnM')(o._gf, p), V = new Float64Array(S.ix.length * 3), bx = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (let i = 0; i < S.ix.length; i++) { const a = S.ix[i] * 3, x = S.p[a], y = S.p[a + 1], z = S.p[a + 2]; for (let k = 0; k < 3; k++) { const q = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]; V[i * 3 + k] = q; if (q < bx[k]) bx[k] = q; if (q > bx[k + 3]) bx[k + 3] = q; } }
      L.push({ k: 'tool', n: p.k, x: (bx[0] + bx[3]) / 2, z: (bx[2] + bx[5]) / 2, parts: [{ V, bx, what: '' }], bx, p, o }); } return L; };
    T.on = q => !!q.p.on; });
});
after(async () => { if (browser) await browser.close(); });
const some = (L, n = 10) => L.length + ':\n  ' + L.slice(0, n).map(q => typeof q === 'string' ? q : JSON.stringify(q)).join('\n  ');

test('tools stand about in every town, by doors, on walls, in gardens: many kinds, not the same by every home', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => [1, 2, 3, 4, 6].map(i => { const c = realmstead.cities[i], L = __TL.all(c), n = {}; for (const q of L) n[q.n] = (n[q.n] || 0) + 1; const H = c.houses.filter(h => h.kind === 'house'), near = H.map(h => L.filter(q => Math.hypot(q.x - h.x, q.z - h.z) < 14).length);
    return { town: c.kind + ' ' + i, homes: H.length, n, all: L.length, kinds: Object.keys(n).length, bare: near.filter(v => !v).length }; }));
  for (const t of r) { assert.ok(t.all >= t.homes * 0.8, t.town + ': ' + JSON.stringify(t)); assert.ok(t.kinds >= 7, t.town + ' kinds: ' + JSON.stringify(t.n)); assert.ok(t.bare <= t.homes * 0.3, t.town + ' homes with nothing near: ' + t.bare + ' of ' + t.homes); assert.ok((t.n.besom || 0) < t.homes * 0.75, 'not a broom by every door ' + JSON.stringify(t.n)); }
});

test('no tool goes through a wall, a window’s shutter, a fence, a bed’s frame or another tool', { timeout: 300000 }, async () => {
  for (const i of [3, 4, 1]) {
    const r = await page.evaluate(i => { const CW = __CW, c = realmstead.cities[i], T = __TL.all(c), L = CW.city(c).concat(T), out = [];
      const G = new Map(), cs = 6, key = (a, b) => a * 100003 + b; for (const o of L) for (let a = Math.floor(o.bx[0] / cs); a <= Math.floor(o.bx[3] / cs); a++) for (let b = Math.floor(o.bx[2] / cs); b <= Math.floor(o.bx[5] / cs); b++) { const k = key(a, b); if (!G.has(k)) G.set(k, []); G.get(k).push(o); }
      for (const t of T) { const seen = new Set(); for (let a = Math.floor(t.bx[0] / cs); a <= Math.floor(t.bx[3] / cs); a++) for (let b = Math.floor(t.bx[2] / cs); b <= Math.floor(t.bx[5] / cs); b++) for (const o of G.get(key(a, b)) || []) { if (o === t || seen.has(o)) continue; seen.add(o); if (o.k === 'tool' && (o.o === t.o && (__TL.on(o) || __TL.on(t)))) continue; if (o.o && o.o.t === 'hay') continue;
        const x = CW.cross(t, o); if (x && x.len > 0.012) out.push([t.n, o.k, o.n, 'len ' + x.len.toFixed(2), 'at ' + x.at.map(v => v.toFixed(2)), x.q && x.q.what || '']); } }
      return { n: T.length, out }; }, i);
    assert.ok(r.n > 10, 'tools in town ' + i + ': ' + r.n); assert.equal(r.out.length, 0, 'town ' + i + ', of ' + r.n + ': ' + some(r.out, 14));
  }
});

test('each stands on the ground, and what leans touches its wall', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, CW = __CW, bad = [], n = { n: 0, lean: 0 }; for (const i of [1, 3, 4, 6]) { const c = R.cities[i]; for (const q of __TL.all(c)) { n.n++; if (__TL.on(q)) continue; let lo = 1e9, X = 0, Z = 0; const V = q.parts[0].V; for (let k = 0; k < V.length; k += 3) if (V[k + 1] < lo) { lo = V[k + 1]; X = V[k]; Z = V[k + 2]; } const g = lo - R.groundAt(X, Z), stuck = q.p.rx && ['spade', 'fork'].includes(q.n) && !q.o.h; if (g > 0.03 || g < -0.24) bad.push(['town ' + i, q.n, 'over the ground ' + g.toFixed(3)]);
      if (q.p.rx && Math.abs(Math.abs(q.p.rx)) < 0.6 && q.p.rx < 0) { n.lean++; const c0 = Math.cos(q.o.ry), s0 = Math.sin(q.o.ry); let z = 1e9; for (let k = 0; k < V.length; k += 3) if (V[k + 1] > q.bx[4] - 0.15) z = Math.min(z, (V[k] - q.o.x) * s0 + (V[k + 2] - q.o.z) * c0); if (z > 0.05 || z < 0.002) bad.push(['town ' + i, q.n, 'its head ' + z.toFixed(3) + ' m from the wall']); } } } return { bad, n }; });
  assert.ok(r.n.n > 60 && r.n.lean > 15, JSON.stringify(r.n)); assert.equal(r.bad.length, 0, some(r.bad, 14));
});

test('what is heavy holds you, and no tool stands in the way out of a door', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, out = { heavy: 0, through: [], door: [], doors: 0 }; for (const i of [1, 2, 3, 4, 6]) { const c = R.cities[i], T = __TL.all(c); for (const q of T) if (q.n === 'barrow' || q.n === 'grind') { out.heavy++; if (!E('colsHit')(q.x, q.z, 0.3)) out.through.push([i, q.n, q.x.toFixed(1), q.z.toFixed(1)]); }
      for (const h of c.houses) { const D = E('houseDoor')(h); if (!D || h.kind !== 'house') continue; out.doors++; const C = Math.cos(h.ry), S = Math.sin(h.ry); for (let v = 0.1; v < 2.6; v += 0.25) { const lz = h.d / 2 + v, x = h.x + D.dx * C + lz * S, z = h.z - D.dx * S + lz * C; const t = T.find(q => q.bx[0] < x + 0.5 && q.bx[3] > x - 0.5 && q.bx[2] < z + 0.5 && q.bx[5] > z - 0.5); if (t) { out.door.push([i, t.n, v]); break; } } } } return out; });
  assert.ok(r.heavy >= 6, 'barrows and grindstones: ' + r.heavy); assert.equal(r.through.length, 0, some(r.through)); assert.ok(r.doors > 100); assert.equal(r.door.length, 0, 'in a doorway: ' + some(r.door));
});

test('the same tools on every visit, whatever else the world drew by chance; and they are drawn when you stand near', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, c = R.cities[3], sum = () => __TL.all(c).map(q => [q.n, q.x.toFixed(2), q.z.toFixed(2), q.bx[1].toFixed(2)].join()).join('|'), a = sum();
    for (const q of c.houses.concat(c.outsk)) { q._tls = null; } for (let i = 0; i < 77; i++) Math.random(); const b = sum(), T = __TL.all(c), t = T.find(q => q.n === 'besom') || T[0], P = R.player; if (!t) return { none: true };
    P.x = t.x + Math.sin(t.o.ry) * 4; P.z = t.z + Math.cos(t.o.ry) * 4; P.y = R.groundAt(P.x, P.z); P.vx = P.vy = P.vz = 0; R.cam.yaw = Math.atan2(t.x - P.x, t.z - P.z); for (let k = 0; k < 500 && !(c.mesh && !c.bare); k++) { R.step(1, 1 / 30); R.renderFrame(1, 1 / 30); if (k % 10 === 0) await new Promise(s => setTimeout(s, 0)); }
    let drawn = 0; for (let k = 0; k < 60 && !drawn; k++) { P.x = t.x + Math.sin(t.o.ry) * 4; P.z = t.z + Math.cos(t.o.ry) * 4; P.y = R.groundAt(P.x, P.z); R.cam.yaw = Math.atan2(t.x - P.x, t.z - P.z); R.step(1, 1 / 30); R.renderFrame(1, 1 / 30); const m = E('FURN').mesh[t.n]; if (m) for (let i = 0; i < m.userData.n; i++) if (Math.hypot(m.instanceMatrix.array[i * 16 + 12] - t.p._m[12], m.instanceMatrix.array[i * 16 + 14] - t.p._m[14]) < 0.01) drawn = k + 1; }
    return { same: a === b, n: T.length, drawn, k: t.n }; });
  assert.ok(!r.none, 'there are tools'); assert.ok(r.same, 'the same list again'); assert.ok(r.drawn > 0, 'the ' + r.k + ' is drawn: ' + JSON.stringify(r));
});

test('no errors on the page', () => assert.deepEqual(errors, []));
