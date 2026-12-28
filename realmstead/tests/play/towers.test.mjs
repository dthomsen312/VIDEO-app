// A town's walls and towers, up and down (edits164). The owner, 28 December: "I can see through the towers that surround the walls from the
// bottom of them when I'm walking on the top of the wall, which I don't like. I want you to add a ladder from the very bottom on the ground.
// That connects to the walkway, and then from the walkway another ladder that brings you to the top of the tower, where you can get up to the
// top of the tower, walk around, and also be able to go right back down the ladder as well. And then down the other ladder as well to the
// ground ... there should not be an invisible layer between where the player is and where the guard is on the tower." "I don't really love the
// triangle peaks ... you need to get rid of them. Instead, I want flags on the outside of the walls with whatever color the kingdom is."
// So: wherever you can stand on a wall, in a tower, on its top or on a ladder you never look through the back of anything; you climb from the
// ground to the walk and on to a tower's top with the keys you walk with, go round it, and come back down the same way without a fall; you
// do not walk off the top nor jump through its floor; the walk's rail is open only where a ladder comes up; nothing stands in a tower's room;
// the course and the rail run on into the towers; no tower, gate or castle has a peaked roof; every tower flies the realm's flag and its cloths
// hang on the outside of the walls.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/towers.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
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
  await page.evaluate(HELP);
  await page.evaluate(() => {
    const E = __E, R = realmstead, P = R.player, K = R.keys, T = window.__T = {}; R.INTRO.on = false; __pump(5);
    T.towns = () => R.cities.filter(c => c.K && c.K.wallH && c.wtowers.length);
    T.name = c => c.kind + ' at ' + Math.round(c.x) + ',' + Math.round(c.z) + (c.grid ? ' square' : c.rv24 ? ' river' : '');
    // the parts of a town's wall near a place, as the game puts them, their triangles in that place's frame
    T.parts = (c, x, z, r, fc = '#aa3333') => { const L = [], V = new THREE.Vector3(), TRS = E('TRS'), M4 = E('M4');
      E('wallParts')(c, (B, g, lx, ly, lz, lry, sx, sy, sz, col, hid, rx) => { const m = M4().multiplyMatrices(B, TRS(lx, ly, lz, lry, sx, sy, sz, rx)); if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, k = Math.max(sx, sy, sz); V.copy(s.center).applyMatrix4(m); if (Math.hypot(V.x - x, V.z - z) - s.radius * k > r) return {};
        const A = g.attributes.position, I = g.index, n = I ? I.count : A.count, v = []; for (let i = 0; i < n; i++) { V.fromBufferAttribute(A, I ? I.getX(i) : i).applyMatrix4(m); v.push(V.x - x, V.y, V.z - z); } L.push({ v, col: String(col), surf: E('PSURF'), cone: g === E('CGEO').cone, g, at: [m.elements[12], m.elements[13], m.elements[14]] }); return {}; }, fc, (X, y, Z, ry) => TRS(X, y, Z, ry || 0, 1, 1, 1)); return L; };
    // a place in a tower's own frame (x along the wall, z out of the town), in the world, and back
    T.wor = (t, x, z) => { const s = Math.sin(t.ry), q = Math.cos(t.ry); return [t.x + x * q + z * s, t.z - x * s + z * q]; };
    T.loc = (t, X, Z) => { const s = Math.sin(t.ry), q = Math.cos(t.ry), dx = X - t.x, dz = Z - t.z; return [dx * q - dz * s, dx * s + dz * q]; };
    T.put = (x, y, z) => { Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, lpz: undefined, grounded: true, jumped: false, hp: 100, food: 100, warm: 100, sit: null, rung: null }); for (const k in K) K[k] = false; };
    // walk toward a place with the W key for at most s seconds, until done(); the lowest and highest you came, the fastest fall
    T.go = (x, z, s, done, o = {}) => { const r = { y0: 1e9, y1: -1e9, fall: 0, t: 0, ok: false }; K.KeyW = true; for (let i = 0; i < s * 60; i++) { const [X, Z] = typeof x === 'function' ? x(i) : [x, z]; R.cam.yaw = Math.atan2(X - P.x, Z - P.z); R.step(1, 1 / 60); r.y0 = Math.min(r.y0, P.y); r.y1 = Math.max(r.y1, P.y); if (!P.grounded) r.fall = Math.min(r.fall, P.vy); r.t = i / 60; P.hp = Math.max(P.hp, 90); if (done && done()) { r.ok = true; break; } if (!done && Math.hypot(X - P.x, Z - P.z) < 0.25) { r.ok = true; break; } } K.KeyW = false; return r; };
    // hold a way (a direction) for at most s seconds
    T.push = (dx, dz, s, done) => T.go(() => [P.x + dx * 5, P.z + dz * 5], 0, s, done || (() => false));
  });
});
after(async () => { if (browser) await browser.close(); });

test('on the walk, in a tower, on its top and on the ladders you never look through the back of anything', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = {}; let n = 0; const g = __E('groundAt');
    for (const c of __T.towns()) { const A = c.wtowers.filter(t => t.top !== undefined), pick = [A.find(t => t.r > 2.2), A.find(t => t.r <= 2.2), c.wtowers.find(t => t.top === undefined || t.corner)].filter(Boolean);
      for (const t of pick) { n++; const Y = t.top !== undefined ? t.top : t.y + t.h, ry = t.ry || 0, T0 = { v: [], c: [] };
        for (const p of __T.parts(c, t.x, t.z, 16)) for (let i = 0; i < p.v.length; i += 9) { for (let k = 0; k < 9; k++) T0.v.push(p.v[i + k]); T0.c.push(p.col + ' ' + p.surf); }
        for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, b = (k + 1) / 24 * 6.2832, R = 13.5, p = (q, y) => [Math.cos(q) * R, Y + y, Math.sin(q) * R]; T0.v.push(...p(a, -40), ...p(b, -40), ...p(b, 40), ...p(a, -40), ...p(b, 40), ...p(a, 40)); T0.c.push('round it', 'round it'); }   // (a round wall where the parts gathered end)
        const eyes = [], eye = (x, y, z) => { const [X, Z] = __T.wor({ x: 0, z: 0, ry }, x, z); eyes.push([X, y, Z]); };
        if (t.top !== undefined && t.r < 2.55) { for (const [x, z] of [[0, 0], [-0.7, -0.2], [0.7, -0.8], [0, 0.7], [3.2, -0.15], [-3.2, -0.15], [5, 0]]) eye(x, Y + 1.6, z); for (const [x, z] of [[1.2, 0.3], [-1.2, 0.3], [0, 0.9], [-0.9, -0.9]]) eye(x, Y + 2.95 + 1.6, z); eye(0.55, Y + 2.2, -1.05); eye(0.25, Y + 3.4, -1.05); }
        else { for (const a of [0, 1.6, 3.1, 4.7]) eye(Math.cos(a) * 1.5, Y + 1.6, Math.sin(a) * 1.5); if (t.corner) for (const z of [-2.6, -3.6, -4.8]) eye(0, Y + 1.6, z); }
        for (const [x, z] of t.corner ? [[0, -9], [1.5, -9.5], [-1.5, -10], [0, 7]] : [[0, -6], [3, -4.5], [-3, -8], [0, 7]]) { const [X, Z] = __T.wor(t, x, z), y = g(X, Z); if (y > -0.5) eyes.push([X - t.x, y + 1.6, Z - t.z]); }
        const b = __F.behind(T0, eyes, 420); for (const k in b) { const q = out[k] || (out[k] = Object.assign({ where: __T.name(c) + ' tower r ' + t.r, y: +(b[k].at[1] - Y).toFixed(2) }, b[k], { n: 0 })); q.n += b[k].n; } } }
    return { n, out }; });
  assert.ok(r.n >= 10, 'towers looked at: ' + r.n);
  assert.deepEqual(r.out, {}, 'seen from behind, of ' + r.n + ' towers');
});

test('every tower has a ladder from its walk to its top; beside those with no stair near, one comes up from the ground', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const out = [], g = __E('groundAt');
    for (const c of __T.towns()) { const L = c.lads || [], A = c.wtowers.filter(t => t.top !== undefined && !t.corner), bad = [];
      const up = L.filter(l => l.k === 'tower'), gr = L.filter(l => l.k === 'wall');
      for (const t of A) if (!up.some(l => l.t === t)) bad.push('no ladder in the tower at ' + Math.round(t.x) + ',' + Math.round(t.z));
      for (const l of gr) { const [x, y, z] = l.a, floor = w => w.walk && w.house && w.hi !== undefined && Math.abs(w.hi - g(x, z)) < 0.2 && __E('colHit')(w, x, z, 0.5), y0 = Math.max(g(x, z), ...__E('colsNear')(x, z).filter(floor).map(w => w.hi)), at =   // (the ground, or a quay level with it)
          Math.round(x) + ',' + Math.round(z); if (Math.abs(y - y0) > 0.06) bad.push('its foot ' + (y - y0).toFixed(2) + ' off the ground at ' + at); if (y0 < 0.3) bad.push('its foot in the water at ' + at);
        const near = __E('colsNear')(x, z).filter(w => !w.lad && !w.gate && !floor(w) && __E('colHit')(w, x, z, 0.5)); if (near.length) bad.push('something stands at its foot at ' + at); if (Math.abs(l.b[1] - c.wallY - c.K.wallH) > 0.01) bad.push('its head is not at the walk'); }
      const wt = A.filter(t => t.r < 2.2); out.push({ town: __T.name(c), towers: A.length, wall: wt.length, up: up.length, ground: gr.length, bad }); } return out; });
  console.log(JSON.stringify(r));
  for (const t of r) { assert.deepEqual(t.bad, [], t.town); assert.equal(t.up, t.towers, t.town); }
  const w = r.reduce((s, t) => s + t.wall, 0), l = r.reduce((s, t) => s + t.ground, 0); assert.ok(l >= w * 0.6, 'ladders from the ground: ' + l + ' for ' + w + ' wall towers');
  for (const t of r) assert.ok(t.ground >= 1 || t.wall < 2, t.town + ' has a ladder from the ground');
});

test('you climb from the ground to the walk, on to the tower\'s top, go round it, and come back down the same way', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = [], P = realmstead.player, R = realmstead, towns = __T.towns(), pick = [towns.find(c => !c.grid && !c.rv24 && c.kind === 'town'), towns.find(c => c.grid), towns.find(c => c.rv24), towns.find(c => c.kind === 'city')].filter(Boolean);
    for (const c of pick) { const l = (c.lads || []).find(q => q.k === 'wall' && c.lads.some(u => u.k === 'tower' && u.t === q.t)); if (!l) { out.push({ town: __T.name(c), none: 1 }); continue; }
      const u = c.lads.find(q => q.k === 'tower' && q.t === l.t), t = l.t, D = t.top + 2.95, S = { town: __T.name(c), high: +(l.b[1] - l.a[1]).toFixed(1) };
      // up from the ground
      __T.put(l.a[0] - l.f[0] * 1.3, l.a[1] + 0.05, l.a[2] - l.f[1] * 1.3); R.step(20, 1 / 60);
      let q = __T.push(l.f[0], l.f[1], 9, () => P.grounded && !P.rung && P.y > t.top - 0.05); S.up1 = [q.ok, +q.t.toFixed(1)]; S.pose = 0;
      // along the walk into the tower, and up to its top
      const foot = [u.a[0] - u.f[0] * 0.2, u.a[2] - u.f[1] * 0.2], mid = __T.wor(t, 0.5 * Math.sign(__T.loc(t, P.x, P.z)[0]), -0.15);
      q = __T.go(...__T.wor(t, __T.loc(t, P.x, P.z)[0], -0.15), 2); q = __T.go(mid[0], mid[1], 5); S.along = [q.ok, +q.y0.toFixed(2) - +t.top.toFixed(2) > -0.1]; __T.go(foot[0], foot[1], 2, () => !!P.rung || Math.hypot(P.x - foot[0], P.z - foot[1]) < 0.3);
      q = __T.push(u.f[0], u.f[1], 6, () => { if (P.climbing) S.pose++; return P.grounded && !P.rung && P.y > D - 0.05; }); S.up2 = [q.ok, +q.t.toFixed(1)];
      // round the top
      q = { y0: 9e9 }; const seen = new Set(); for (let k = 0; k < 14; k++) { const a = k / 12 * 6.283, x = Math.cos(a) * 1.25, z = Math.sin(a) * 1.25, w = __T.wor(t, x, z < -0.5 ? -0.35 : z) /* (by the hatch, not into it) */, g = __T.go(w[0], w[1], 1.2); q.y0 = Math.min(q.y0, g.y0); const p = __T.loc(t, P.x, P.z); seen.add(Math.floor(Math.atan2(p[1], p[0]) / 6.283 * 8 + 8) % 8); } S.round = [+(q.y0 - D).toFixed(2), seen.size];
      // back down, over the hatch, to the walk
      const e = __T.loc(t, u.e[0], u.e[2]); __T.go(...__T.wor(t, e[0] - 0.5, e[1] + 0.9), 2); __T.go(u.e[0], u.e[2], 2); q = __T.push(-u.f[0], -u.f[1], 6, () => P.grounded && !P.rung && P.y < t.top + 0.1); S.down1 = [q.ok, +q.t.toFixed(1), +q.fall.toFixed(1)];
      // out along the walk to the first ladder, and down to the ground
      const h = __T.loc(t, l.e[0], l.e[2]); __T.go(...__T.wor(t, 0, -0.15), 2); q = __T.go(...__T.wor(t, h[0], h[1]), 5); S.back = [q.ok, +(q.y0 - t.top).toFixed(2)];
      q = __T.push(-l.f[0], -l.f[1], 9, () => P.grounded && !P.rung && P.y < l.a[1] + 0.35); S.down2 = [q.ok, +q.t.toFixed(1), +q.fall.toFixed(1)]; S.hp = P.hp; out.push(S); }
    return out; });
  console.log(JSON.stringify(r));
  assert.ok(r.length >= 3, 'towns climbed in: ' + r.length);
  for (const s of r) { assert.ok(!s.none, s.town + ': a ladder'); assert.ok(s.up1[0], s.town + ': up to the walk'); assert.ok(s.along[0] && s.along[1], s.town + ': along the walk into the tower'); assert.ok(s.up2[0], s.town + ': up to the top'); assert.ok(s.pose > 20, s.town + ': your figure climbs');
    assert.ok(s.round[0] > -0.06, s.town + ': you stay on the top (' + s.round[0] + ')'); assert.ok(s.round[1] >= 6, s.town + ': round the top: ' + s.round[1] + ' of 8 sides'); assert.ok(s.down1[0] && s.down1[2] > -4, s.town + ': down to the walk, no fall'); assert.ok(s.back[0] && s.back[1] > -0.1, s.town + ': back along the walk'); assert.ok(s.down2[0] && s.down2[2] > -4, s.town + ': down to the ground, no fall'); }
});

test('you do not walk off a tower\'s top, jump through its floor, or fall by the ladder\'s gap in the rail', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const bad = [], P = realmstead.player, R = realmstead, K = R.keys, c = __T.towns().find(c => (c.lads || []).some(l => l.k === 'wall')); if (!c) return { none: 1 };
    const l = c.lads.find(q => q.k === 'wall'), t = l.t, D = t.top + 2.95, w = (x, z) => __T.wor(t, x, z);
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, p = w(-0.3, 0.2), d = [w(Math.cos(a), Math.sin(a))[0] - t.x, w(Math.cos(a), Math.sin(a))[1] - t.z]; __T.put(p[0], D + 0.02, p[1]); R.step(5, 1 / 60); const q = __T.push(d[0], d[1], 1.2); if (P.rung) { P.rung = null; continue; } if (q.y0 < D - 0.1) bad.push('walked off the top at ' + a.toFixed(1) + ' to ' + (q.y0 - D).toFixed(1)); }
    // a jump under the ceiling
    for (const [x, z] of [[0, 0], [-0.8, -0.1], [0.3, 0.6]]) { const p = w(x, z); __T.put(p[0], t.top + 0.02, p[1]); R.step(5, 1 / 60); let y1 = -9; K.Space = true; for (let i = 0; i < 60; i++) { R.step(1, 1 / 60); y1 = Math.max(y1, P.y); K.Space = i < 4; } if (y1 - t.top < 0.3) bad.push('no jump at all'); if (y1 - t.top > 0.95) bad.push('a jump of ' + (y1 - t.top).toFixed(2) + ' under a floor 2.6 m up'); if (Math.abs(P.y - t.top) > 0.1) bad.push('and you came down at ' + (P.y - t.top).toFixed(2)); }
    // along the walk past the gap, close by the rail, and leaning a little to the town
    const h = __T.loc(t, l.e[0], l.e[2]), s = Math.sign(h[0]); for (const lean of [0, 0.35, -0.35]) for (const dir of [1, -1]) { const a = w(h[0] - dir * 1.6, -0.28); __T.put(a[0], t.top + 0.02, a[1]); R.step(3, 1 / 60); const o = w(0, 0), e = w(dir, -lean), q = __T.push(e[0] - o[0], e[1] - o[1], 0.45); if (P.rung || q.y0 < t.top - 0.1) bad.push('drawn off the walk passing the ladder, leaning ' + lean); P.rung = null; }
    return { bad, town: __T.name(c) }; });
  assert.ok(!r.none, 'a ladder to try');
  assert.deepEqual(r.bad, [], r.town);
});

test('nothing stands in a tower\'s room, and the walk goes straight through it; the rail is open only where a ladder comes up', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const bad = [], P = realmstead.player, R = realmstead; let n = 0, gaps = 0;
    for (const c of __T.towns()) { const A = c.wtowers.filter(t => t.top !== undefined && !t.corner), some = [...A.filter(t => t.r > 2.2).slice(0, 2), ...A.filter(t => t.r < 2.2).slice(0, 2)];
      for (const t of some) { n++; const Y = t.top, ri = t.r - 0.42, nm = __T.name(c) + ' tower r ' + t.r + ' ' + Math.round(t.x) + ',' + Math.round(t.z);
        // the room: no wall's breastwork or rail in it (points of parts above the floor, inside the round wall, the ladder's side left out)
        for (const p of __T.parts(c, t.x, t.z, 5)) { if (!/^#(a7a196|b3ada1|8f8a80)$/.test(p.col)) continue; for (let i = 0; i < p.v.length; i += 9) { const m = [0, 1, 2].map(k => (p.v[i + k] + p.v[i + 3 + k] + p.v[i + 6 + k]) / 3), [x, z] = __T.loc({ x: 0, z: 0, ry: t.ry }, m[0], m[2]); if (m[1] > Y + 0.08 && m[1] < Y + 2.4 && Math.hypot(x, z) < ri - 0.05) { bad.push(nm + ': ' + p.col + ' in the room at ' + [x, m[1] - Y, z].map(v => v.toFixed(2))); break; } } }
        // straight through
        const a = __T.wor(t, -4.2, -0.15), b = __T.wor(t, 4.2, -0.15), y = __E('deckAt') && Y; __T.put(a[0], y + 0.05, a[1]); R.step(5, 1 / 60); if (Math.abs(P.y - Y) > 0.1) continue; const q = __T.go(b[0], b[1], 4); if (!q.ok || q.y0 < Y - 0.1) bad.push(nm + ': the walk through it: ' + (q.ok ? 'fell to ' + (q.y0 - Y).toFixed(1) : 'stopped at ' + __T.loc(t, P.x, P.z).map(v => v.toFixed(2)))); }
      // the rail: open at the ladders' heads, whole elsewhere
      for (const l of c.lads || []) if (l.k === 'wall') { gaps++; const p = [l.e[0] - l.f[0] * 0.67, l.e[2] - l.f[1] * 0.67], hit = __E('colsNear')(p[0], p[1]).some(w => !w.lad && w.hi !== undefined && w.hi > l.b[1] + 0.5 && (w.lo === undefined || w.lo < l.b[1] + 1) && __E('colHit')(w, p[0], p[1], 0.38)); if (hit) bad.push(__T.name(c) + ': the rail is shut at the ladder ' + p.map(Math.round)); } }
    return { n, gaps, bad: bad.slice(0, 20) }; });
  assert.ok(r.n >= 12 && r.gaps >= 5, 'towers ' + r.n + ', ladders ' + r.gaps);
  assert.deepEqual(r.bad, []);
});

test('the course under the walk and its rail run on into the towers', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const bad = []; let n = 0;
    for (const c of __T.towns()) for (const t of c.wtowers) { if (t.top === undefined || t.corner) continue; const L = __T.parts(c, t.x, t.z, 4), Y = t.top;
      for (const [what, col, y, z] of [['course', '#8f8a80', Y - 0.56, -1.2], ['rail', '#b3ada1', Y + 0.6, -0.83]]) for (const s of [-1, 1]) {
        const x0 = Math.sqrt(t.r * t.r - z * z); /* a look down on it just outside the tower */ const hit = (x, ...tone) => L.some(p => { if (!tone.includes(p.col)) return false; for (let i = 0; i < p.v.length; i += 9) { const q = [0, 3, 6].map(k => { const [a, b] = __T.loc({ x: 0, z: 0, ry: t.ry }, p.v[i + k], p.v[i + k + 2]); return [a, b]; }), e = (a, b) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]), h = [e(q[0], q[1]), e(q[1], q[2]), e(q[2], q[0])]; if ((h.every(v => v > 1e-6) || h.every(v => v < -1e-6)) && [1, 4, 7].some(k => Math.abs(p.v[i + k] - y) < 0.5)) return true; } return false; });
        // only where the wall goes on there: the same course a metre on
        if (!hit(s * (x0 + 0.9), col)) continue; n++; for (const d of [0.02, 0.2]) if (!hit(s * (x0 + d), col)) { bad.push(__T.name(c) + ' tower r ' + t.r + ' ' + Math.round(t.x) + ',' + Math.round(t.z) + ': the ' + what + ' ends ' + d + ' m or more before it'); break; } } }
    return { n, bad: bad.slice(0, 12), m: bad.length }; });
  assert.ok(r.n > 60, 'ends looked at: ' + r.n);
  assert.equal(r.m, 0, r.m + ' of ' + r.n + ':\n  ' + r.bad.join('\n  '));
});

test('no tower, gate or castle has a peaked roof; the realm\'s flag flies over every tower and its cloths hang outside the walls', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = { peaks: [], towns: [], castles: 0 }, R = realmstead, P = R.player, E = __E, fc = '#12ab34';
    for (const c of __T.towns()) { const L = __T.parts(c, c.x, c.z, 1e4, fc); if (L.some(p => p.cone)) out.peaks.push(__T.name(c) + ': ' + L.filter(p => p.cone).length);
      // the cloths: in the realm's colour, on the far side of the wall from the town
      let cl = 0, inn = 0; const tone = E('landTone')(fc); for (const p of L) if (p.col === tone) { let x = 0, z = 0; const m = p.v.length / 3; for (let i = 0; i < p.v.length; i += 3) { x += p.v[i] / m; z += p.v[i + 2] / m; } x += c.x; z += c.z; let b = null, bd = 9; for (const s of c.segs.concat(c.arches)) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } if (!b) continue; const o = (x - b.x) * Math.sin(b.ry) + (z - b.z) * Math.cos(b.ry); if (o > 0.85) cl++; else inn++; }
      out.towns.push([__T.name(c), c.wtowers.length, cl, inn]); }
    for (const st of ['', 'concentric', 'water', 'fairy']) for (const H of [15, 24]) { const cp = E('castleParts')(H, fc, 5, st); out.castles++; const n = cp.parts.filter(p => p.g === E('CGEO').cone).length; if (n) out.peaks.push('a castle (' + (st || 'plain') + ', ' + H + '): ' + n); }
    // the flags over the towers of the nearest town
    const c = __T.towns().filter(c => c.t && c.t.fac).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; P.x = c.x + 6; P.z = c.z + 6; P.y = R.groundAt(P.x, P.z) + 0.1; P.peakY = P.y; P.lpx = undefined; Object.assign(R.cam, { dist: 8, pitch: 0.32 }); __pump(60, 16.7);
    const m = new THREE.Matrix4(), C = new THREE.Color(), want = new THREE.Color(E('landTone')(E('facById')[c.t.fac].color)); let over = 0; const miss = []; const F = []; for (const I of [E('flagIM'), E('TFLAG').im]) for (let i = 0; i < I.count; i++) { I.getMatrixAt(i, m); I.getColorAt(i, C); F.push([m.elements[12], m.elements[13], m.elements[14], Math.abs(C.r - want.r) + Math.abs(C.g - want.g) + Math.abs(C.b - want.b) < 0.02]); }
    for (const t of c.wtowers) { const top = t.top === undefined ? t.y + t.h : t.corner ? t.top : t.top + 2.95; if (F.some(f => f[3] && Math.hypot(f[0] - t.x, f[2] - t.z) < t.r + 0.3 && f[1] > top + 1.6)) over++; else miss.push([Math.round(t.x), Math.round(t.z), t.r]); }
    out.flags = [__T.name(c), c.wtowers.length, over, miss.slice(0, 4)]; return out; });
  console.log(JSON.stringify(r));
  assert.deepEqual(r.peaks, [], 'peaked roofs');
  for (const [k, n, cl, inn] of r.towns) { assert.ok(cl >= n * 0.8, k + ': cloths outside the walls: ' + cl + ' for ' + n + ' towers'); assert.equal(inn, 0, k + ': cloths inside the walls'); }
  assert.equal(r.flags[2], r.flags[1], 'a flag over each tower of ' + JSON.stringify(r.flags));
});

test('a stretch of wall broken in a siege lets you and soldiers through, and the bastions at a square town\'s corners are part of the walk', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, P = R.player, out = [], bast = [];
    for (const c of __T.towns().slice(0, 5)) { const s = c.segs.filter(s => !s.broken && !c.wtowers.some(t => Math.hypot(t.x - s.x, t.z - s.z) < 7) && !c.gates.some(g => Math.hypot(g.x - s.x, g.z - s.z) < 14) && !c.ramps.some(g => Math.hypot(g.x - s.x, g.z - s.z) < 14))[3]; if (!s) continue;
      const nx = Math.sin(s.ry), nz = Math.cos(s.ry), x = s.x + nx * 5, z = s.z + nz * 5, off = c.cols.filter(w => w.seg === s && !w.off); s.broken = true; for (const w of off) w.off = true;
      __T.put(x, R.groundAt(x, z) + 0.1, z); __T.push(-nx, -nz, 4); const u = (P.x - s.x) * nx + (P.z - s.z) * nz;
      const m = { kind: 'soldier', x, z, y: R.groundAt(x, z), r: 0.4, vx: 0, vz: 0, walk: 0, stuck: 0, path: null }; for (let i = 0; i < 240; i++) { m.x -= nx * 0.06; m.z -= nz * 0.06; E('pushOut')(m); m.y = R.groundAt(m.x, m.z); }
      out.push([__T.name(c), +u.toFixed(2), +((m.x - s.x) * nx + (m.z - s.z) * nz).toFixed(2)]); s.broken = false; for (const w of off) w.off = false; }
    // a square town's corners: from the walk out onto each, round it, and back
    for (const c of __T.towns()) for (const t of c.wtowers) { if (!t.corner) continue; const Y = t.top, w = (x, z) => __T.wor(t, x, z), a = w(0, -4.6); __T.put(a[0], Y + 0.05, a[1]); R.step(5, 1 / 60); const q = __T.go(...w(0, 0), 3), seen = []; let y0 = q.y0; for (let k = 0; k < 8; k++) { const b = k / 8 * 6.283, p = w(Math.cos(b) * 1.7, Math.sin(b) * 1.7), g = __T.go(p[0], p[1], 1.5); y0 = Math.min(y0, g.y0); if (g.ok) seen.push(k); } const o = __T.go(...w(0, 0), 2), h = __T.go(a[0], a[1], 3); bast.push([__T.name(c), q.ok, seen.length, h.ok, +(Math.min(y0, o.y0, h.y0) - Y).toFixed(2)]); }
    return { out, bast }; });
  console.log(JSON.stringify(r));
  assert.ok(r.out.length >= 4); for (const [k, you, him] of r.out) { assert.ok(you < -1, k + ': you stop ' + you + ' m from its middle'); assert.ok(him < -1, k + ': a soldier stops ' + him + ' m from its middle'); }
  assert.ok(r.bast.length >= 3, 'bastions: ' + r.bast.length); for (const [k, i, n, o, y] of r.bast) assert.ok(i && n >= 7 && o && y > -0.1, k + ': onto the corner, round it and back: ' + [i, n, o, y]);
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
