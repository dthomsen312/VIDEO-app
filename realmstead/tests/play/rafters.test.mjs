// Homes open to their roofs (edits184, the owner on 29 December: "The player should be able to see the inside of the roof like a real house,
// not just a box with a triangle on top of it", "Maybe you can add a beam so it looks like there's support for that triangle roof", "make
// sure you also have a texture for the inside of the roof"). In every one-storey home, and in the top room of the taller ones (a tavern's
// bedrooms keep their ceilings), one looks up past the walls to the roof: no hole and no missing face anywhere, rafters, a purlin on each
// side and a ridge beam under the boards or the straw, beams across from wall to wall with a post on each up to the ridge. The chimney goes up
// through it in stone, a dormer lets its window be seen, what hangs hangs from a timber, and a jump ends under the roof, not in it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/rafters.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { FIND } from './levelfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o), SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// homes as they are drawn, each in its own frame. RF.open(h): one that has a room under its roof; its rays; its room's floor and the walls' top
const HELP = () => {
  const E = __E, LV = window.__LV, RF = window.__RF = {}, r2 = v => +v.toFixed(2);
  RF.all = () => realmstead.cities.flatMap(c => c.houses.filter(h => h.kind === 'house' && !E('tavOf')(h)));
  RF.name = h => [h.fl, h.style, h.shop || '', h.hall ? 'hall' : '', r2(h.w) + 'x' + r2(h.d), '(' + r2(h.x) + ',' + r2(h.z) + ')'].join(' ').replace(/ +/g, ' ');
  // some of every kind there is, from the smallest to the largest; dormers count as a kind
  RF.some = per => { const M = new Map(); for (const h of RF.all()) { const k = [h.fl, h.style, h.shop ? 'shop' : '', h.hall ? 'hall' : '', h.rooms ? 'rooms' : '', h.wing ? 'wing' : '', E('dormersOf')(h).length, E('isThatchC')(E('roofColor')(h, '#aa3333'))].join(); let L = M.get(k); if (!L) M.set(k, L = []); L.push(h); }
    const out = []; for (const L of M.values()) { L.sort((a, b) => a.w * a.d - b.w * b.d); const n = Math.min(per, L.length); for (let i = 0; i < n; i++) out.push(L[Math.round(i * (L.length - 1) / Math.max(1, n - 1))]); } return [...new Set(out)]; };
  RF.of = h => { const j = E('homeJet')(h), parts = LV.house(h); return { h, parts, ray: LV.rays(parts), W: h.w / 2 + j - 0.28, D: h.d / 2 + j - 0.28, top: E('homeEaves')(h), floor: [0.13, 3, 5.8, 8.6][h.fl - 1], cx: E('hearthX')(h) }; };
  // places all over the room, clear of the walls by m and of the chimney
  RF.spots = (o, step, m) => { const L = [], nx = Math.max(2, Math.round((2 * o.W - 2 * m) / step)), nz = Math.max(2, Math.round((2 * o.D - 2 * m) / step)); for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) { const x = -o.W + m + (2 * o.W - 2 * m) * i / nx, z = -o.D + m + (2 * o.D - 2 * m) * k / nz; if (Math.abs(x - o.cx) < 0.62 && z < -o.D + 1.3) continue; L.push([x, z]); } return L; };
  RF.up = (o, x, y, z) => o.ray([x, y, z], [x, y + 14, z]);
  // the share of a room's places from which one looks up past the walls' top, and those where nothing at all is overhead
  RF.look = o => { let n = 0, high = 0, none = 0; for (const [x, z] of RF.spots(o, 0.31, 0.35)) { const r = RF.up(o, x, o.floor + 1.9, z); n++; if (!r) none++; else if (r.p[1] > o.top + 0.2) high++; } return { n, high: high / n, none }; };
  RF.open = o => RF.look(o).high > 0.6;
};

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
  await page.evaluate(FIND); await page.evaluate(HELP);
});
after(async () => { if (browser) await browser.close(); });
const say = (L, n = 6) => L.length + ': ' + L.slice(0, n).map(J).join('\n   ');

test('from every room under a roof one looks up past the walls to the roof itself', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const bad = [], none = []; let n = 0, lo = 1, sum = 0; for (const h of __RF.all()) { const o = __RF.of(h), q = __RF.look(o); n++; sum += q.high; lo = Math.min(lo, q.high); if (q.high < 0.72) bad.push([__RF.name(h), +q.high.toFixed(2)]); if (q.none) none.push([__RF.name(h), q.none]); } return { n, lo, mean: sum / n, bad, none }; });
  console.log('homes ' + r.n + ', the share of a room open to the roof: least ' + r.lo.toFixed(2) + ', mean ' + r.mean.toFixed(2));
  assert.ok(r.n > 300, 'homes looked at: ' + r.n);
  assert.equal(r.none.length, 0, 'homes with nothing overhead somewhere ' + say(r.none));
  assert.equal(r.bad.length, 0, 'homes still under a ceiling ' + say(r.bad));
});

test('no hole and no missing face shows overhead from anywhere in such a room', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const bad = []; let rays = 0, open = 0; for (const h of __RF.some(2)) { const o = __RF.of(h); if (!__RF.open(o)) continue; open++; let holes = 0, ex = null;
    for (const [x, z] of __RF.spots(o, 1.15, 0.3)) for (const y of [o.floor + 1.7, o.floor + 2.6]) for (let i = 0; i < 34; i++) for (const e of [0.35, 0.62, 0.9, 1.2]) { const a = i * 0.18479 + e, c = Math.cos(e), D = [Math.cos(a) * c, Math.sin(e), Math.sin(a) * c]; rays++; const q = o.ray([x, y, z], [x + D[0] * 20, y + D[1] * 20, z + D[2] * 20]); if (q) continue;
      const t = Math.min(((D[0] > 0 ? o.W : -o.W) - x) / (D[0] || 1e-9), ((D[2] > 0 ? o.D : -o.D) - z) / (D[2] || 1e-9)); if (y + D[1] * t < o.top) continue;   // (out through a door or a window)
      holes++; ex = ex || [x, y, z, a, e].map(v => +v.toFixed(2)); }
    // over the plates on the walls, between the rafters: one sees a board there, nothing that lies past the wall's inner face (it is lit as what is outdoors: by the sun, and black at night)
    const R = __E('roofOf')(h), u = __E('isThatchC')(__E('roofColor')(h, '#aa3333')) ? 0.315 : 0.115; let out = 0;
    for (const s of [-1, 1]) for (const [x0, z0] of [[-o.W * 0.5, -s * o.D * 0.6], [o.W * 0.3, 0], [0, -s * o.D * 0.3]]) for (let x = -o.W + 0.3; x < o.W - 0.2; x += 0.31) for (const k of [0.02, 0.05, 0.08]) { const A = [x0, o.floor + 1.7, z0], P = [x, o.top + R.Y(x, o.D) - u - k, s * o.D], q = o.ray(A, A.map((a, i) => a + (P[i] - a) * 1.4)); rays++; if (!q || Math.abs(q.p[2]) > o.D + 0.01) { out++; ex = ex || ['over the plate', x, s, k].map(v => v.toFixed ? +v.toFixed(2) : v); } }
    if (holes || out) bad.push([__RF.name(h), holes, out, ex]); } return { open, rays, bad }; });
  assert.ok(r.open > 20, 'rooms open to their roofs among those looked at: ' + r.open);
  assert.equal(r.bad.length, 0, r.rays + ' looks; rooms with holes ' + say(r.bad));
});

test('timber carries it: rafters by the pair, a purlin each side, a ridge beam, beams across with a post on each', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const bad = [], n = { homes: 0, rafters: 0, ties: 0 }; const wood = q => q && q.part.surf >= 2 && q.part.surf < 3;
    // how many separate timbers a line meets, from a to b
    const count = (o, a, b) => { const D = [0, 1, 2].map(i => b[i] - a[i]), L = Math.hypot(...D), at = []; let t = 0; for (let g = 0; g < 60; g++) { const q = o.ray([0, 1, 2].map(i => a[i] + D[i] * t), b); if (!q) break; const s = t + q.t * (1 - t); if (wood(q)) at.push(+(s * L).toFixed(3)); t = s + 0.02 / L; if (t >= 1) break; } return at; };
    for (const h of __RF.some(2)) { const o = __RF.of(h); if (!__RF.open(o)) continue; n.homes++; const why = [], j = __E('homeJet')(h), R = __E('roofOf')(h), od = h.d + 2 * j, dorm = __E('dormersOf')(h);
      // a line along the ridge's way, up the front slope, just under the boards or straw: as many rafters as there are paces
      const z1 = od * 0.13, at = x => [x, o.top + R.Y(x, z1) - (__E('isThatchC')(__E('roofColor')(h, '#aa3333')) ? 0.315 : 0.115) - 0.07, z1], seen = new Set(); for (let x = -o.W + 0.02; x < o.W - 0.05; x += 0.7) for (const v of count(o, at(x), at(Math.min(o.W, x + 0.72)))) seen.add(Math.round((x + v) / 0.12)); n.rafters += seen.size; if (seen.size < 2 * o.W / 0.95 - 1) why.push('rafters met ' + seen.size + ' in ' + (2 * o.W).toFixed(1) + ' m');
      // up the slope under the rafters: a purlin on either side
      for (const s of [-1, 1]) { let hit = 0; for (const x of [-o.W * 0.33, o.W * 0.12, o.W * 0.55]) { const zs = []; for (let z = 0.35; z < od / 2 - 0.5; z += 0.06) { const q = __RF.up(o, x, o.top + 0.25, s * z); if (wood(q)) zs.push([z, o.top + R.Y(x, z) - q.p[1]]); } if (zs.some(q => q[1] > 0.3)) hit++; } if (!hit) why.push('no purlin ' + s); }
      // the ridge beam
      { const X = [-0.4, 0.1, 0.45].map(k => k * o.W), low = X.map(x => { const q = __RF.up(o, x, o.top + 0.6, 0); return q && wood(q) ? o.top + R.Y(x, 0) - q.p[1] : 0; }); if (low.filter(v => v > 0.2).length < 2) why.push('ridge ' + low.map(v => v.toFixed(2))); }
      // the beams across: found from the side at their own height, each from wall to wall and with a post on it
      const T = count(o, [-o.W + 0.15, o.top - 0.04, 0.75], [o.W, o.top - 0.04, 0.75]).map(v => -o.W + 0.15 + v); const ties = T.filter(x => [-0.8, -0.35, 0.3, 0.85].every(k => { const q = __RF.up(o, x + 0.06, o.floor + 1.9, k * o.D); return q && Math.abs(q.p[1] - (o.top - 0.12)) < 0.02; })); n.ties += ties.length;
      if (!ties.length) why.push('no beam across (' + T.map(v => v.toFixed(2)) + ')'); for (const x of ties) { const q = o.ray([x - 0.5, o.top + 1.0, 0.012], [x + 0.6, o.top + 1.0, 0.012]); if (!wood(q)) why.push('no post on the beam at ' + x.toFixed(2)); }
      if (why.length) bad.push([__RF.name(h), dorm.length, why]); } return { n, bad }; });
  console.log('homes ' + r.n.homes + ', rafters met a home ' + (r.n.rafters / r.n.homes).toFixed(1) + ', beams across a home ' + (r.n.ties / r.n.homes).toFixed(1));
  assert.ok(r.n.homes > 20, 'rooms open to their roofs: ' + r.n.homes);
  assert.equal(r.bad.length, 0, 'roofs badly carried ' + say(r.bad));
});

test('the chimney goes up through the room in stone, from the hearth to the roof', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const bad = []; let n = 0; for (const h of __RF.some(2)) { if (h.cold || h.hall) continue; const o = __RF.of(h); if (!__RF.open(o)) continue; n++; const j = __E('homeJet')(h), z0 = -h.d / 2 - j, R = __E('roofOf')(h), roof = o.top + R.Y(o.cx, h.d / 2 + j - 1.2) - 0.5; let last = null; const why = [];
      for (let y = o.top - 0.6; y < roof; y += 0.06) for (const dx of [-0.24, 0.24]) { const q = o.ray([o.cx + dx, y, z0 + 2.1], [o.cx + dx, y, z0 - 3]), stone = q && /^#7d786f$/i.test(q.part.c);   // (the hearth's own stone: the brick of the stack outside showed as a red band)
        if (!q || !stone || q.p[2] < z0 + 0.6) why.push([+y.toFixed(2), dx, q ? q.part.c + ' at ' + (q.p[2] - z0).toFixed(2) : 'nothing']); }
      if (why.length) bad.push([__RF.name(h), why.length, why[0]]); } return { n, bad }; });
  assert.ok(r.n > 20, 'rooms with a chimney looked at: ' + r.n);
  assert.equal(r.bad.length, 0, 'chimneys with a gap ' + say(r.bad));
});

test('a window in the roof is seen from the room below it', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const bad = []; let n = 0; for (const h of __RF.all()) { const L = __E('dormersOf')(h); if (!L.length || __E('hash2')(Math.round(h.x), Math.round(h.z), 5) > 0.25) continue; const o = __RF.of(h), z0 = h.rooms && h.fl < 3 ? Math.max(-h.d * 0.22, __E('roomWall')(h).z + 0.6) : -h.d * 0.22; for (const d of L) { n++; let glass = 0; for (const dx of [-0.17, 0.17]) for (const dy of [0.45, 0.68]) { const q = o.ray([d.x * 0.9, o.floor + 1.7, z0], [d.x + dx, d.y + dy, d.z + 0.72]); if (q && q.part.glass) glass++; } if (glass < 3) bad.push([__RF.name(h), glass]); } } return { n, bad }; });
  assert.ok(r.n > 10, 'windows in roofs: ' + r.n);
  assert.equal(r.bad.length, 0, 'windows not seen from within ' + say(r.bad));
});

test('what hangs in such a room hangs from a timber, and a flue goes on up to the roof', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const bad = []; let n = 0, homes = 0; for (const h of __RF.all()) { if (h.fl > 1) continue; const L = __E('homeFurn')(h).filter(p => p.hang && p.y + p.s[1] > 2.5), B = h.shop && !h.fit ? __E('workshop')(h).B || [] : []; if (!L.length && !B.length) continue; const o = __RF.of(h); if (!__RF.open(o)) { bad.push([__RF.name(h), 'not open']); continue; } homes++;
      for (const p of L) { if (p.k === 'onion') continue; n++; const q = __RF.up(o, p.x + 0.02, p.y + p.s[1] - 0.02, p.z + 0.02); if (!q || q.p[1] > p.y + p.s[1] + 0.02 || !(q.part.surf >= 2 && q.part.surf < 3)) bad.push([__RF.name(h), p.k, +(q ? q.p[1] - p.y - p.s[1] : 9).toFixed(3)]); }
      // (a shop's rail on its two rods: each rod's head is in a timber)
      for (const p of o.parts) { const s = LVsize(p), e = p.m.elements; if (s[0] < 0.03 && s[2] < 0.03 && s[1] > 0.12 && Math.abs(e[13] + s[1] / 2 - 2.9) < 0.02) { n++; const q = __RF.up(o, e[12] + 0.02, 2.8, e[14] + 0.013); if (!q || q.p[1] > 2.905 || !(q.part.surf >= 2 && q.part.surf < 3)) bad.push([__RF.name(h), 'rod', q && +q.p[1].toFixed(2)]); } } }
    function LVsize(p) { return __LV.size(p); } return { n, homes, bad }; });
  assert.ok(r.homes > 60 && r.n > 100, 'homes ' + r.homes + ', things hung ' + r.n);
  assert.equal(r.bad.length, 0, 'hanging from nothing ' + say(r.bad));
});

test('a jump ends under the roof: higher than the walls between the beams, no higher than before under one', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, P = R.player, over = __E('roofOver'), bad = []; let n = 0, hi = 0; const homes = __RF.some(2);
    for (const h of homes) { const o = __RF.of(h); if (!__RF.open(o)) { bad.push([__RF.name(h), 'not open']); continue; } const c = Math.cos(h.ry), s = Math.sin(h.ry), wall = h.rooms && h.fl < 3 ? __E('roomWall')(h).z : 1e9;
      for (const [x, z] of __RF.spots(o, 0.47, 0.42)) { if (Math.abs(z - wall) < 0.35) continue; n++; const y = over({ inHouse: h, x: h.x + x * c + z * s, z: h.z - x * s + z * c, y: h.y + o.floor }) - h.y; let low = 1e9; for (const dx of [-0.12, 0, 0.12]) for (const dz of [-0.12, 0, 0.12]) { const q = __RF.up(o, x + dx, o.floor + 1.95, z + dz); if (q) low = Math.min(low, q.p[1]); } if (low < o.top - 0.14) { n--; continue; }   // (a forge's hood, the head of a cupboard: lower than the old ceiling, not the roof's)
        if (y > low + 0.02) bad.push([__RF.name(h), 'into timber', +x.toFixed(2), +z.toFixed(2), +y.toFixed(2), +low.toFixed(2)]); if (y > o.top + 0.3) hi++; if (y < o.top - 0.13) bad.push([__RF.name(h), 'too low', +y.toFixed(2)]); } }
    // the eyes themselves, in one of them
    const h = homes.find(q => q.fl === 1 && !q.shop && !q.hall), o = __RF.of(h), at = __E('rotL'), jump = (x, z) => { const q = at(h.x, h.z, h.ry, x, z); for (const k in R.keys) R.keys[k] = false; Object.assign(P, { x: q[0], z: q[1], y: h.y + 0.15, vx: 0, vy: 0, vz: 0, peakY: h.y + 0.15, lpx: undefined, grounded: true, jumped: false, hp: 100, food: 100, sit: null }); __pump(50, 16.7); let top = 0; R.keys.Space = true; for (let i = 0; i < 45; i++) { __pump(1, 16.7); if (i === 3) R.keys.Space = false; top = Math.max(top, R.camera.position.y - h.y); } return top; };
    document.getElementById('fp-toggle').click(); __pump(20, 16.7);
    let best = null; for (const [x, z] of __RF.spots(o, 0.3, 0.6)) { const q = __RF.up(o, x, 2.1, z), k = q ? q.p[1] : 0; if (!best || k > best[2]) best = [x, z, k]; } const roof = jump(best[0], best[1]);
    return { n, hi: hi / n, bad, roof: +roof.toFixed(2), under: +best[2].toFixed(2) }; });
  console.log('places ' + r.n + ', head room past the walls at ' + (r.hi * 100).toFixed(0) + ' of 100; a jump under ' + r.under + ' m took the eyes to ' + r.roof);
  assert.equal(r.bad.length, 0, 'headroom ' + say(r.bad));
  assert.ok(r.hi > 0.5, 'more head room in most of the room: ' + r.hi.toFixed(2));
  assert.ok(r.roof > 2.2, 'and one did jump: ' + r.roof);
  assert.ok(r.roof < r.under - 0.1, 'the eyes stay under the roof: ' + r.roof + ' under ' + r.under);
});

test('the candles of a room light its roof too, up to the ridge; under a floor they light nothing above it', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, E = __E, M = E('typeof LMP==="undefined"?null:LMP'); if (!M) return null; const out = [], glsl = E('LAMP_GLSL'); R.setTime(0.7); R.weather.type = 'clear';
    const lit = (h, l) => { const y = h.y + [0.13, 3, 5.8][l], q = E('rotL')(h.x, h.z, h.ry, 0.4, h.d / 2 - 1.5); Object.assign(P, { x: q[0], z: q[1], y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 100, sit: null }); __pump(12, 33); E('lampRoom')(performance.now()); const n = M.U.n.value; return n.x > 0.5 ? n.y - h.y + (/p\.y<uLmpN\.y\+uLmpN\.x/.test(glsl) ? n.x : 2.95) : 0; };
    const L = R.cities.flatMap(c => c.houses.filter(h => h.kind === 'house' && !h.shop && !h.hall && E('homeFurn')(h).some(p => p.k === 'candle' && !p.L)));
    for (const h of L.filter(h => h.fl === 1).slice(0, 4)) { const o = __RF.of(h); out.push(['open', __RF.name(h), +lit(h, 0).toFixed(2), +(o.top + E('roofOf')(h).Y(0, 0)).toFixed(2)]); }
    for (const h of L.filter(h => h.fl === 2).slice(0, 3)) out.push(['below', __RF.name(h), +lit(h, 0).toFixed(2), 3.1]);
    R.setTime(0.25); return out; });
  console.log('# how high the light of a room goes, and its ridge or the floor above', J(r)); assert.ok(r, 'the lamps are not there'); assert.ok(r.length >= 6);
  for (const [k, n, up, to] of r) { assert.ok(up > 0, 'no light in ' + n); assert.ok(k === 'open' ? up >= to : up <= to, k + ' ' + n + ': light up to ' + up + ', against ' + to); }
});

test('it is all part of the roof: it folds away with it, and is drawn only from near', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const bad = [], T = []; let n = 0; const tri = g => (g.index ? g.index.count : g.attributes.position.count) / 3; for (const h of __RF.some(2)) { const o = __RF.of(h); if (!__RF.open(o)) continue; n++; const HR = h.hid + (h.fl > 1 ? 0.25 : 0); let k = 0;
      for (const p of o.parts) { const g = p.g; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(p.m); if (b.max.y < o.top + 0.3 || b.min.y < o.top - 0.2 || Math.abs(b.min.x) > o.W + 0.3 || Math.abs(b.max.x) > o.W + 0.3 || Math.abs(b.min.z) > o.D + 0.3 || Math.abs(b.max.z) > o.D + 0.3) continue; if (Math.abs((p.hid || 0) - HR) > 1e-6) bad.push([__RF.name(h), 'stays when the roof folds', p.c]); if (g.userData.shell && g.userData.near) k += tri(g); }
      T.push(k); } T.sort((a, b) => a - b); return { n, bad, T: [T[0], T[T.length >> 1], T[T.length - 1]] }; });
  console.log('triangles of a roof’s inside: least, middle, most ' + J(r.T));
  assert.ok(r.n > 20, 'rooms open to their roofs: ' + r.n);
  assert.equal(r.bad.length, 0, 'parts that stay ' + say(r.bad));
  assert.ok(r.T[0] > 150 && r.T[2] < 2200, 'triangles, drawn from near only: ' + J(r.T));
});

test('no errors', () => { assert.deepEqual(errors, []); });
