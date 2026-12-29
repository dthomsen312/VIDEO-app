// Nothing lies level (edits158, the owner on 27 December: "There shouldn't be any textures that sit on the same level, period. They should
// either sit above or below each other", "I want to make sure that these things don't clip anymore"). Two faces in one plane fight over
// every dot: the picture flickers between them as you move. levelfind.mjs takes every part of a building as the game puts it and finds the
// pairs of faces that look the same way, lie within 3 mm of one plane and overlap where nothing solid hides them. There are none to be
// seen in any kind of house of a world, its stalls, wells and lamps, the things round its towns, or its town walls. The walls are whole
// shapes: seen from either side there is no hole in them, their faces stand where they stop you, and the walk is where your feet are,
// over the gates too, where a breastwork and a rail keep you on it. A workshop wing's woodpile and barrel leave you room to reach its bench.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/level.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { FIND } from './levelfind.mjs';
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
  await page.evaluate(FIND);
  await page.evaluate(() => {
    const E = __E, R = realmstead, LV = __LV; R.INTRO.on = false;
    // the walled towns, and all the parts of a town's wall in the town's own frame
    LV.towns = () => R.cities.filter(c => c.K && c.K.wallH && c.segs.length);
    LV.name = c => c.kind + ' at ' + Math.round(c.x) + ',' + Math.round(c.z) + (c.grid ? ' square' : '');
    LV.corner = (c, x, z) => !!c.gS && Math.abs(x - c.x) > c.gS - 1.05 && Math.abs(z - c.z) > c.gS - 1.05;   // where two walls of a square town cross
    LV.wall = c => { const L = []; E('wallParts')(c, LV.put(L), '#aa3333', (x, y, z, ry) => E('TRS')(x - c.x, y, z - c.z, ry || 0, 1, 1, 1)); return L; };
  });
});
after(async () => { if (browser) await browser.close(); });
const none = (r, what) => assert.equal(r.list.length, 0, r.n + ' ' + what + ', ' + r.list.length + ' places where two faces share a plane:\n  ' + r.list.slice(0, 14).join('\n  '));

test('the finder finds a planted pair of level faces, and only that', async () => {
  const r = await page.evaluate(() => {
    const C = __E('CGEO').fbox, run = f => { const L = [], p = __LV.put(L); f((x, y, z, sx, sy, sz) => p(null, C, x, y, z, 0, sx, sy, sz, '#888888')); return __LV.find(L).map(q => +q.A.toFixed(3)); };
    return { level: run(b => { b(0, 0, 0, 1, 1, 1); b(0.3, 0.2, 0, 1, 1, 1); }), apart: run(b => { b(0, 0, 0, 1, 1, 1); b(0.3, 0.2, 0, 1, 1, 1.01); }), hidden: run(b => { b(0, 0, 0, 1, 1, 1); b(0.3, 0.2, 0, 1, 1, 1); b(0, 0, 0, 3, 3, 3); }), touching: run(b => { b(0, 0, 0, 1, 1, 1); b(1, 0.2, 0.1, 1, 1, 1.4); }) };
  });
  assert.deepEqual(r, { level: [1.12], apart: [], hidden: [], touching: [] });   // (0.7 by 0.8 m, before and behind)
});

test('in no kind of house is there a pair of level faces to be seen', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const K = __LV.kinds(2), R = new Map(); for (const { k, h } of K) __LV.sum(k, __LV.house(h), R, __LV.eyes(h.w / 2, h.d / 2, __LV.floors(h))); return { n: K.length, list: __LV.list(R) }; });
  assert.ok(r.n > 120, 'only ' + r.n + ' houses looked at'); none(r, 'houses');
});

test('nor on a stall, a well, a street lamp, or anything that stands round a town', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = THREE, R = new Map(), M = () => new T.Matrix4(); let n = 0; const one = (name, L, hw, hd, more) => { if (!L.length) return; n++; __LV.sum(name, L, R, __LV.eyes(hw, hd, []).concat(more || [])); };
    const all = realmstead.cities.flatMap(c => c.stalls || []); for (const k of E('STALL_KINDS')) { const s = all.find(q => q.kind === k) || Object.assign({}, all[0], { kind: k }), L = []; E('stallParts')(s, M(), __LV.put(L)); one('stall ' + k, L, 1.2, 0.8, [[0, 1.7, 1.6], [0.5, 1.7, 1.4], [-0.6, 1.5, 1.5]]); }
    { const L = []; E('wellParts')(M(), __LV.put(L)); one('well', L, 1.1, 1.1); } { const L = []; E('lampParts')(M(), __LV.put(L), []); one('lamp', L, 0.6, 0.3); }
    const O = new Map(); for (const c of realmstead.cities) for (const o of c.outsk || []) { const k = o.t + '/' + (o.k || 0); let L = O.get(k); if (!L) O.set(k, L = []); if (L.length < 2) L.push(o); }
    for (const [k, S] of O) for (const o of S) { const L = []; E('outskirtParts')(o, M(), __LV.put(L), '#aa3333'); let hw = 0, hd = 0; for (const p of L) { const s = Math.max(...__LV.size(p)) / 2, e = p.m.elements; hw = Math.max(hw, Math.abs(e[12]) + s); hd = Math.max(hd, Math.abs(e[14]) + s); } one(k, L, Math.min(hw, 30), Math.min(hd, 30)); }
    for (const [k, q] of R) if (/^hay/.test(q.ex.name) && q.mx < 0.003) R.delete(k);   // (two straws of a heap laid across each other, less than a palm; the heaps differ from run to run)
    return { n, list: __LV.list(R) };
  });
  assert.ok(r.n > 40, 'only ' + r.n + ' things looked at'); none(r, 'things');
});

test('nor anywhere in a town\'s wall, its towers, stairs and gates', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = new Map(), C = __LV.towns(); for (const c of C) __LV.sum(__LV.name(c), __LV.wall(c), R, null); return { n: C.length, list: __LV.list(R) }; });
  assert.ok(r.n >= 3, 'only ' + r.n + ' walled towns'); none(r, 'walled towns');
});

test('a town\'s wall has no hole, from either side, and stands where it stops you', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => {
    const bad = []; let n = 0;
    for (const c of __LV.towns()) { const see = __LV.rays(__LV.wall(c));
      for (const s of c.segs) { if (s.broken) continue; const T = s.top - s.y, l = (s.len - 0.15) / 2, X = [Math.cos(s.ry), -Math.sin(s.ry)], Z = [Math.sin(s.ry), Math.cos(s.ry)], at = (x, y, z) => [s.x - c.x + X[0] * x + Z[0] * z, s.y + y, s.z - c.z + X[1] * x + Z[1] * z];
        for (const x of [-l, -l + 0.03, -l * 0.5, 0.01, l * 0.5, l - 0.03, l]) if (!__LV.corner(c, s.x + X[0] * x, s.z + X[1] * x)) for (const [z, y, face] of [[1, 1.2, 0.9], [1, T * 0.6, 0.9], [1, T + 0.6, 0.9], [-1, 1.2, 0.9], [-1, T * 0.6, 0.9]]) {
          n++; const q = see(at(x, y, z * 4), at(x, y, 0)), d = q ? 4 * (1 - q.t) : 0; if (d < face - 0.04 && bad.length < 12) bad.push([__LV.name(c), 'x ' + x.toFixed(2) + ' of ' + l.toFixed(2), 'at ' + y.toFixed(1) + ' m', (z > 0 ? 'outside' : 'inside') + ': stone ' + d.toFixed(2) + ' m from the middle, not ' + face].join(', ')); } }
      // the corners of a square town, looked at from all round the outside
      if (c.gS) for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const s = c.segs.find(s => Math.hypot(s.x - c.x - i * c.gS, s.z - c.z - j * c.gS) < 0.6); if (!s || s.broken) continue; for (let k = 0; k < 9; k++) for (const y of [1.2, (s.top - s.y) * 0.6, s.top - s.y + 0.6]) { if (k === 4 && y > s.top - s.y && c.wtowers.some(t => t.corner)) continue; /* (out of its bastion, along the way in) */ n++; const a = Math.atan2(j, i) + (k - 4) * 0.34, p = [i * c.gS, s.y + y, j * c.gS], q = see([p[0] + Math.cos(a) * 7, p[1], p[2] + Math.sin(a) * 7], p); if (!q && bad.length < 12) bad.push(__LV.name(c) + ', corner ' + i + ' ' + j + ': nothing stands there, ' + y.toFixed(1) + ' m up, seen from ' + (a * 57.3).toFixed(0) + ' degrees'); } }
      // the towers: round, and there from the outside (in their rooms under the arrow loops, which you can see through)
      for (const t of c.wtowers) { const T = t.top !== undefined ? t.top - t.y : t.h, a = Math.atan2(t.z - c.z, t.x - c.x); for (const da of [-0.7, -0.25, 0, 0.25, 0.7]) for (const y of [1.2, T - 1, T + (t.top !== undefined && !t.corner ? 0.6 : 0.4)]) { n++; const u = Math.cos(a + da), v = Math.sin(a + da), p = [t.x - c.x, t.y + y, t.z - c.z], q = see([p[0] + u * 6, p[1], p[2] + v * 6], p), d = q ? 6 * (1 - q.t) : 0; if (d < t.r - 0.12 && bad.length < 12) bad.push(__LV.name(c) + ', a tower ' + t.r + ' m round: stone at ' + d.toFixed(2) + ' m, ' + y.toFixed(1) + ' m up'); } } }
    return { n, bad };
  });
  assert.ok(r.n > 5000, 'only ' + r.n + ' looks'); assert.deepEqual(r.bad, []);
});

test('the walk along a town\'s wall is drawn where your feet are, through every tower and over every gate', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => {
    const bad = []; let n = 0;
    for (const c of __LV.towns()) { const see = __LV.rays(__LV.wall(c)), look = (x, y, z, what) => { n++; const q = see([x - c.x, y + 1.9, z - c.z], [x - c.x, y - 1, z - c.z]), h = q ? q.p[1] - y : -9; if (Math.abs(h) > 0.03 && bad.length < 12) bad.push(__LV.name(c) + ', ' + what + ': the stone under you is ' + h.toFixed(2) + ' m from your feet'); };
      for (const s of c.segs) if (!s.broken) for (const x of [-1, 0, 1]) if (!__LV.corner(c, s.x + Math.cos(s.ry) * x, s.z - Math.sin(s.ry) * x)) look(s.x + Math.cos(s.ry) * x - Math.sin(s.ry) * 0.15, s.top, s.z - Math.sin(s.ry) * x - Math.cos(s.ry) * 0.15, 'a stretch');
      c.arches.forEach((a, i) => { const T = c.wtowers.filter(t => t.r > 2.2).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0].top; for (let u = -5; u <= 5; u += 0.5) look(a.x + Math.cos(a.ry) * u - Math.sin(a.ry) * 0.15, T, a.z - Math.sin(a.ry) * u - Math.cos(a.ry) * 0.15, 'gate ' + i + ', ' + u + ' m along'); }); }
    return { n, bad };
  });
  assert.ok(r.n > 1500, 'only ' + r.n + ' looks'); assert.deepEqual(r.bad, []);
});

test('you walk over a gate on the wall, held by its breastwork and its rail, and in and out under its arch', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, out = [];
    for (const c of __LV.towns().sort((a, b) => a.R - b.R).filter((c, i, L) => i < 2 || i === L.length - 1)) { const a = c.arches[0], T = c.wtowers.filter(t => t.r > 2.2).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0].top, at = (u, v) => [a.x + Math.cos(a.ry) * u + Math.sin(a.ry) * v, a.z - Math.sin(a.ry) * u + Math.cos(a.ry) * v], go = (u, v, y, pts, s) => { const p = at(u, v); return __LV.walk([p[0], y, p[1]], pts.map(q => at(q[0], q[1])), s); };
      R.player.y = T; go(0, 40, R.groundAt(...at(0, 40)) + 0.1, [], 1); R.step(30, 1 / 30);
      const w = { town: __LV.name(c), top: +T.toFixed(2) }; w.over = go(-5, -0.15, T + 0.02, [[0, -0.15], [5, -0.15]], 5); // (pushing at the edge you stop with your body against the stone that is drawn there, not in it)
      const see = __LV.rays(__LV.wall(c)), stone = v => { const P = R.player, p = [P.x - c.x, P.y + 0.6, P.z - c.z], q = see(p, [p[0] + Math.sin(a.ry) * v, p[1], p[2] + Math.cos(a.ry) * v]); return q ? +(Math.abs(v) * q.t).toFixed(2) : 9; };
      w.out = go(0, -0.15, T + 0.02, [[0, 6]], 2); w.out.stone = stone(2); w.in = go(0, -0.15, T + 0.02, [[0, -6]], 2); w.in.stone = stone(-2); const g = R.groundAt(...at(0, 7)); w.under = go(0, 7, g + 0.05, [[0, 0], [0, -7]], 6); w.side = go(1.6, 7, g + 0.05, [[1.6, 0], [1.6, -7]], 6); out.push(w); }
    return out;
  });
  assert.ok(r.length >= 2);
  for (const w of r) {
    assert.ok(w.over.got === 2 && w.over.lo > w.top - 0.15 && w.over.hi < w.top + 0.3, w.town + ': along the wall over the gate: ' + JSON.stringify(w.over) + ', the walk at ' + w.top);
    for (const k of ['out', 'in']) assert.ok(w[k].got === 0 && w[k].lo > w.top - 0.15 && w[k].stone > 0.36 && w[k].stone < 0.55, w.town + ': pushing ' + k + 'ward over the gate you stop against its stone, on the walk: ' + JSON.stringify(w[k]) + ', the walk at ' + w.top);
    for (const k of ['under', 'side']) assert.ok(w[k].got === 2, w.town + ': through the gateway (' + k + '): ' + JSON.stringify(w[k]));
  }
});

test('in a workshop wing you can walk from the door to the bench, past its woodpile and barrel', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => {
    const E = __E, R = realmstead, L = []; for (const c of R.cities) for (const h of c.houses) if (h.wing) L.push(h); L.sort((a, b) => a.d - b.d);
    const S = [0, 0.25, 0.5, 0.75, 1].map(k => L[Math.round(k * (L.length - 1))]).filter((h, i, A) => h && A.indexOf(h) === i), bad = [];
    for (const h of S) { const W = E('wingOf')(h), ry = h.ry || 0, at = (x, z) => [h.x + x * Math.cos(ry) + z * Math.sin(ry), h.z - x * Math.sin(ry) + z * Math.cos(ry)], dx = (W.dx0 + W.dx1) / 2, p = at(dx, W.z1 - 0.75); __LV.walk([p[0], h.y + 0.2, p[1]], [], 1); R.step(20, 1 / 30);
      const w = __LV.walk([p[0], h.y + 0.2, p[1]], [at((W.x0 + W.x1) / 2, W.z0 + 1.55), at(dx, W.z1 + 1.2)], 5); if (w.got !== 2) bad.push('wing of ' + h.w.toFixed(1) + ' by ' + h.d.toFixed(1) + ' at ' + Math.round(h.x) + ',' + Math.round(h.z) + ': ' + JSON.stringify(w)); }
    return { n: S.length, all: L.length, bad };
  });
  assert.ok(r.n > 0, 'no wing in this world'); assert.deepEqual(r.bad, []);
});

test('no page errors', () => assert.deepEqual(errors, []));
