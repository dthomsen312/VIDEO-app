// Doors you open and close (edits168). The owner, 28 December: "I also want doors to be able to close. The player should be able to close and
// open all doors in the game. Or any door in the game that they are next to. Just for an added sense of realism." Until then a leaf stood
// open for ever, part of the house, in the front door only.
// So: every doorway of a home, a shop, a workshop's wing, a guild hall, a chapel and a cathedral has its leaf (or two); shut, it fills its
// frame; swinging, it cuts into nothing; you open and shut it with a key when you stand by it; shut, it holds you a moment and gives way when
// you lean on it, and no leaf ever goes through you; people push it open and it falls shut behind them; shut, it hides you; shops keep hours;
// a friend sees what you did; it costs next to nothing.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/doors.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { CUTS } from './cutfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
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
  await page.evaluate(HELP); await page.evaluate(CUTS);
  await page.evaluate(() => {
    const E = __E, R = realmstead, K = R.keys, D = window.__D = {}; R.INTRO.on = false; __pump(5);
    D.name = d => [d.k, d.h.kind === 'house' ? (d.h.hall ? 'hall' : d.h.shop || 'home') + ' fl' + d.h.fl : d.h.kind, 'at ' + Math.round(d.h.x) + ',' + Math.round(d.h.z), d.L ? 'storey ' + d.L : ''].join(' ').trim();
    D.houses = () => R.cities.flatMap(c => c.houses.filter(h => h.kind !== 'smithy' && h.kind !== 'markethall'));
    D.all = () => D.houses().flatMap(h => E('doorsOf')(h));
    // one door of each make (what kind, what size, what house it is in), so that a few hundred are looked at by a few dozen
    D.each = (n = 60, f = () => true) => { const seen = new Set(), L = []; for (const d of D.all()) { if (d.no || !f(d)) continue; const k = [d.k, d.w, d.g, d.s, d.max.toFixed(1), d.h.kind, d.h.fl, !!d.h.shop, d.h.style].join(); if (seen.has(k)) continue; seen.add(k); L.push(d); if (L.length >= n) break; } return L; };
    // from a door's own frame (u along the doorway, n out of the wall it is in) to the world
    D.wor = (d, u, n) => [d.wx + u * d.cs + n * d.sn, d.wz - u * d.sn + n * d.cs];
    D.loc = (d, x, z) => { const a = x - d.wx, b = z - d.wz; return [a * d.cs - b * d.sn, a * d.sn + b * d.cs]; };
    D.put = (x, y, z) => { const P = R.player; Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, lpz: undefined, grounded: true, jumped: false, hp: 100, food: 100, warm: 100, sit: null, rung: null, alive: true }); for (const k in K) K[k] = false; };
    // stand n metres out of a door (behind it when less than nothing), u aside, looking at it
    D.stand = (d, n, u = 0) => { const [x, z] = D.wor(d, u, n), P = R.player, inside = n < 0 || d.L > 0; D.put(x, d.wy + 0.14, z); if (!inside) P.y = Math.max(R.floorAt(x, d.wy + 1, z), d.wy - 1); P.peakY = P.y; D.face(d); };
    D.face = d => { const P = R.player; R.cam.yaw = Math.atan2(d.wx - P.x, d.wz - P.z); R.cam.pitch = 0.1; };
    // a door in the world, wide awake: the player by it, its town made, whatever lives there kept away
    D.wake = (d, n = 1.3, u = 0) => { D.stand(d, n, u); for (const m of R.mobs) if (!m.dead && Math.hypot(m.x - d.wx, m.z - d.wz) < 40) { m.x += 90; m.lift = undefined; } R.step(3, 1 / 60); D.stand(d, n, u); R.step(1, 1 / 60); D.stand(d, n, u); };
    D.at = (d, a) => { d.to = a; d.a = a; d.man = E('simT'); };   // (as it stands: 0 shut, 1 open)
    // one leaf's corners where it is drawn, in the world, at a share a of its swing
    D.leaf = (d, i, a) => { const o = window.__CW.own('leaf', d.k, d.wx, d.wz), g = E('doorShape')(d, i); window.__CW.put(o)(E('doorM')(d, i, a), g, 0, 0, 0, 0, 1, 1, 1, '#6a4c34', 0, 0); return o; };
    // a leaf as a line on the floor: from its hinge to its edge (its shape runs along its own x from the hinge)
    D.line = (d, i, a = d.a) => { const e = E('doorM')(d, i, a).elements, g = E('doorShape')(d, i); if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox, x = Math.abs(B.max.x) > Math.abs(B.min.x) ? B.max.x : B.min.x; return [[e[12], e[14]], [e[12] + e[0] * x, e[14] + e[2] * x]]; };
    D.dist = (p, [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
    D.act = () => R.getActionsX().find(a => a.door);
    D.hour = t => { R.setTime(Math.floor(R.time) + t); }; E('streetTick=()=>{}');   // (edits203: a great town's people come and go by their own doors, the very ones tried here)
  });
});
after(async () => { if (browser) await browser.close(); });

test('every doorway of every town has its door, hung where it can swing', async () => {
  const r = await page.evaluate(() => {
    const E = __E, D = __D, miss = [], no = [], n = {};
    for (const h of D.houses()) { const L = E('doorsOf')(h), k = f => L.filter(d => d.k === f).length;
      const want = { front: E('houseDoor')(h) ? 1 : 0, room: h.shop === 'tavern' && h.fl === 2 ? __E('tavPlan')(h).rooms.length : h.kind === 'house' && h.rooms ? 1 : 0, side: h.ostair ? 1 : 0, wing: h.wing ? 1 : 0 };
      for (const q in want) if (k(q) !== want[q]) miss.push(q + ' ' + k(q) + ' for ' + want[q] + ' in ' + h.kind + ' ' + (h.shop || '') + ' at ' + Math.round(h.x) + ',' + Math.round(h.z));
      for (const d of L) { n[d.k] = (n[d.k] || 0) + 1; if (d.no) no.push(D.name(d)); } }
    return { n, miss: miss.slice(0, 5), nm: miss.length, no: no.slice(0, 8), nn: no.length };
  });
  console.log(J(r));
  assert.ok(r.n.front > 300 && r.n.room > 60 && r.n.side > 5 && r.n.wing > 5, 'doors of every kind: ' + J(r.n));
  assert.equal(r.nm, 0, 'a doorway without a door: ' + J(r.miss)); assert.equal(r.nn, 0, 'a doorway where no leaf can swing: ' + J(r.no));
});

test('shut, a door fills its frame: no look slips past its edges', async () => {
  const r = await page.evaluate(() => {
    const D = __D, CW = __CW, out = []; let n = 0;
    for (const d of D.each(40)) { const o = CW.house(d.h); for (let i = 0; i < d.leaf.length; i++) for (const p of D.leaf(d, i, 0).parts) o.parts.push(p);
      // straight through the doorway and aslant, from outside: whatever is met lies in the doorway itself
      let bad = 0, at = null; const W = d.w / 2 + 0.02, S = d.arch ? d.arch - 0.05 : d.hh - 0.02;
      for (const [su, sv] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.35]]) for (let i = 0; i <= 44; i++) for (let j = 0; j <= 50; j++) { const u = -W + 2 * W * i / 44, v = 0.135 + (S - 0.135) * j / 50, n0 = d.t / 2 + 0.26, n1 = -0.9, A = D.wor(d, u + su * n0, n0), B = D.wor(d, u + su * n1, n1), a = [A[0], d.wy + v + sv * n0, A[1]], b = [B[0], d.wy + v + sv * n1, B[1]];   // (from under the hood, just before the door)
        const q = CW.eye(o, a, b); n++; if (!q || n0 + (n1 - n0) * q.t < -d.t / 2 - 0.36) { bad++; at = at || [u, v, su, sv].map(k => +k.toFixed(2)); } }
      if (bad) out.push({ d: D.name(d), bad, at }); }
    return { n, out };
  });
  console.log('looks at shut doors: ' + r.n + ' ' + J(r.out.slice(0, 6)));
  assert.deepEqual(r.out, []);
});

test('swinging, a leaf cuts into nothing: no wall, no stair, no furniture, no other door', async () => {
  const r = await page.evaluate(() => {
    const D = __D, CW = __CW, F = __F, E = __E, out = []; let n = 0, two = 0;
    // (edits174) and the other way, where it may: past everything but its own frame's stops, which it leaves in its first moment. Out of doors it clears the ground too
    for (const [d, way] of D.each(70).flatMap(d => [[d, 0], [d, 1]])) { if (way && !E('doorOut')(d)) continue; d.way = way; two += way; if (way) E('window.__df=doorFrames,doorFrames=()=>{}'); const o = CW.house(d.h); if (way) E('doorFrames=window.__df'); const pieces = d.h.kind === 'house' ? E('homeFurn')(d.h).filter(p => p.L === d.L && !p.pile) : [], cs = Math.cos(d.h.ry), sn = Math.sin(d.h.ry);
      for (let i = 0; i < d.leaf.length; i++) for (const a of [0, 0.12, 0.3, 0.5, 0.75, 1]) { n++; const l = D.leaf(d, i, a), c = CW.cross(l, o); if (c && c.len > 0.012) { out.push({ d: D.name(d), a, by: +c.len.toFixed(3), what: c.q.c, at: CW.loc(d.h, c.at[0], c.at[2]).concat(c.at[1] - d.h.y).map(v => +v.toFixed(2)) }); break; }
        const v = l.parts.flatMap(p => Array.from(p.V)), q = { v: [], ix: null, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }; for (let k = 0; k < v.length; k += 3) { const dx = v[k] - d.h.x, dz = v[k + 2] - d.h.z, w = [dx * cs - dz * sn, v[k + 1] - d.h.y, dx * sn + dz * cs]; for (let j = 0; j < 3; j++) { q.v.push(w[j]); q.lo[j] = Math.min(q.lo[j], w[j]); q.hi[j] = Math.max(q.hi[j], w[j]); } } q.ix = Uint32Array.from({ length: q.v.length / 3 }, (_, k) => k);
        let hit = null; for (const p of pieces) { const x = F.cross(q, F.shape(p), 0.006); if (x) { hit = { d: D.name(d), a, what: p.k, at: x }; break; } } if (hit) { out.push(hit); break; } }
      for (const e of E('doorsOf')(d.h)) if (e !== d && !e.no && e.L === d.L) for (let i = 0; i < d.leaf.length; i++) for (let j = 0; j < e.leaf.length; j++) if (CW.cross(D.leaf(d, i, 1), D.leaf(e, j, 1))) out.push({ d: D.name(d), what: 'the ' + e.k + ' door' });
      if (way) for (let i = 0; i < d.leaf.length; i++) for (const a of [0.3, 0.6, 1]) { const [p, q] = D.line(d, i, a); for (const k of [0.4, 0.7, 1]) { const g = realmstead.groundAt(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k); if (d.k !== 'room' && g > d.wy + d.W.v0 + 0.005) out.push({ d: D.name(d), a, what: 'the ground, ' + (g - d.wy - d.W.v0).toFixed(3) }); } }
      d.way = 0; }
    return { n, two, out };
  });
  console.log('leaves looked at: ' + r.n + ', doors that swing both ways: ' + r.two + ' ' + J(r.out.slice(0, 8)));
  assert.deepEqual(r.out, []);
});

test('by any door you may open it and close it again, from either side; away from it there is no word of it', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, bad = []; let n = 0; D.hour(0.25);
    for (const d of D.each(26)) for (const side of [1.25, -1.25]) { if (d.h.kind !== 'house' && side < 0) continue; n++; D.wake(d, side); D.at(d, 0); R.step(1, 1 / 60); D.face(d);
      const a = D.act(); if (!a || !/open/i.test(a.label) || !a.ok) { bad.push(D.name(d) + ' ' + side + ': no way to open it ' + J2(R.getActionsX())); continue; } a.run(); R.step(60, 1 / 60); if (d.a < 0.97) bad.push(D.name(d) + ' ' + side + ': opened to ' + d.a);
      D.stand(d, side); R.step(1, 1 / 60); D.face(d); const b = D.act(); if (!b || !/close/i.test(b.label)) { bad.push(D.name(d) + ' ' + side + ': no way to close it'); continue; } b.run(); R.step(60, 1 / 60); if (d.a > 0.03) bad.push(D.name(d) + ' ' + side + ': shut to ' + d.a); }
    function J2(L) { return JSON.stringify(L.map(a => a.key + ' ' + a.label)).slice(0, 160); }
    const d = D.each(1, q => q.k === 'front')[0]; D.wake(d, 1.25); const near = !!D.act(); D.stand(d, 3.6); R.step(1, 1 / 60); const far = !!D.act(); D.stand(d, 1.6); R.cam.yaw += Math.PI; const away = !!D.act();
    return { n, bad: bad.slice(0, 6), nb: bad.length, near, far, away };
  });
  console.log(J(r));
  assert.equal(r.nb, 0, J(r.bad)); assert.deepEqual([r.near, r.far, r.away], [true, false, false], 'only by the door, looking at it');
});

test('a door swings away from whoever opens it: from outside into the house, from inside out of it, and you stay where you stand', async () => {
  // (the owner, 29 December: "I want a door to open away from the player so that the door doesn't hit the player, period")
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, E = __E, bad = [], P = R.player; let n = 0, only = 0; D.hour(0.75);
    for (const d of D.each(40, q => q.k !== 'side' && !q.arch)) for (const side of [0.8, -0.8]) { n++; D.wake(d, side); D.at(d, 0); d.way = 0; R.step(1, 1 / 60); D.stand(d, side); D.face(d); const a = D.act(); if (!a) { bad.push(D.name(d) + ' ' + side + ': no way to open it'); continue; } const x = P.x, z = P.z; a.run(); let near = 9; for (let i = 0; i < 60; i++) { R.step(1, 1 / 60); for (let q = 0; q < d.leaf.length; q++) near = Math.min(near, D.dist([P.x, P.z], D.line(d, q))); }
      const [p, q] = D.line(d, 0), m = D.loc(d, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)[1], moved = Math.hypot(P.x - x, P.z - z), away = m * side < 0; if (d.a < 0.97) bad.push(D.name(d) + ' ' + side + ': opened to ' + d.a); else if (!away || moved > 0.12 || near < 0.5) { if (!E('doorOut')(d)) only++; else bad.push(D.name(d) + ' from ' + side + ': the leaf at ' + m.toFixed(2) + ', you moved ' + moved.toFixed(2) + ', it came to ' + near.toFixed(2)); } }
    // whoever walks through it has it go before them too
    const go = (d, s) => { D.wake(d, 6, 2); D.at(d, 0); d.way = 0; R.step(1, 1 / 60); const m = E('spawnUnit')('soldier', R.factions[0].id, ...D.wor(d, 0, 2.6 * s)); let k = null; for (let i = 0; i < 110; i++) { const [x, z] = D.wor(d, 0, 2.6 * s - 5 * s * i / 110); m.x = x; m.z = z; m.y = d.wy; D.stand(d, 6, 2); R.step(1, 1 / 60); if (d.a > 0.3 && k === null) { const [p, q] = D.line(d, 0); k = D.loc(d, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)[1] * s; } } m.dead = true; m.hp = 0; R.step(80, 1 / 60); return +(k === null ? 9 : k).toFixed(2); };
    const f = D.each(20, q => q.k === 'front' && q.h.kind === 'house' && E('doorOut')(q))[1]; return { n, only, bad: bad.slice(0, 6), nb: bad.length, folk: [go(f, 1), go(f, -1)] };
  });
  console.log(J(r)); assert.ok(r.n >= 30, 'doors looked at: ' + r.n); assert.equal(r.nb, 0, J(r.bad)); assert.ok(r.only <= r.n * 0.1, 'nearly all of them can: ' + r.only + ' of ' + r.n + ' cannot'); assert.ok(r.folk[0] < 0 && r.folk[1] < 0, 'before whoever walks through as well: ' + J(r.folk));
});

test('the key: E at a door where nothing else asks for it, O always', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, d = D.each(1, q => q.k === 'front' && !q.h.shop && q.h.kind === 'house')[0], press = c => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); };
    D.wake(d, 1.25); D.at(d, 0); R.step(1, 1 / 60); D.face(d); const key = D.act().key; press('KeyE'); R.step(60, 1 / 60); const e = d.a; D.stand(d, 1.25); R.step(1, 1 / 60); D.face(d); press('KeyO'); R.step(60, 1 / 60); const o = d.a;
    const keys = R.getActionsX().map(a => a.key); return { key, e, o, twice: keys.filter((k, i) => k && keys.indexOf(k) !== i) };
  });
  console.log(J(r)); assert.equal(r.key, 'E'); assert.ok(r.e > 0.97 && r.o < 0.03, J(r)); assert.deepEqual(r.twice, []);
});

test('a shut door holds you a moment, then gives way as you lean on it, and no leaf goes through you', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, K = R.keys, bad = [], T = []; D.hour(0.25);
    for (const d of D.each(24)) for (const side of [1, -1]) { if (d.k === 'side' && side > 0) continue; D.wake(d, side * 1.5); D.at(d, 0); D.stand(d, side * 1.5); const P = R.player, N0 = D.loc(d, ...D.line(d, 0, 0)[1])[1]; let t = 0, held = 0, close = 9, through = false, early = false; K.KeyW = true;   // (N0: where the shut leaf is in the wall)
      for (let i = 0; i < 180 && !through; i++) { const [x, z] = D.wor(d, 0, -side * 2); R.cam.yaw = Math.atan2(x - P.x, z - P.z); const a0 = d.a; R.step(1, 1 / 60); t = i / 60; const n = D.loc(d, P.x, P.z)[1] * side; if (d.a < 0.15 && n - N0 * side < 0.15) early = true; if (a0 === 0 && d.a === 0 && n < 0.75) held++; for (let q = 0; q < d.leaf.length; q++) close = Math.min(close, D.dist([P.x, P.z], D.line(d, q))); through = n < -0.6; }
      K.KeyW = false; T.push(t); const why = !through ? 'never through (' + D.loc(d, P.x, P.z).map(v => v.toFixed(2)) + ', open ' + d.a.toFixed(2) + ')' : early ? 'walked through it shut' : close < 0.24 ? 'the leaf came to ' + close.toFixed(2) + ' m of you' : held < 5 ? 'did not hold you (' + held + ')' : t > 2.2 ? 'took ' + t.toFixed(1) + ' s' : null;
      if (why) bad.push(D.name(d) + (side > 0 ? ' going in: ' : ' coming out: ') + why); }
    return { n: T.length, slow: Math.max(...T).toFixed(2), bad: bad.slice(0, 8), nb: bad.length };
  });
  console.log(J(r)); assert.equal(r.nb, 0, J(r.bad));
});

test('a door does not close on you: it waits, and shuts when you have stepped out of its way', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, E = __E, P = R.player, bad = [];
    for (const d of D.each(12)) { D.wake(d, 1.4); D.at(d, 1); D.stand(d, 0); R.step(1, 1 / 60); E('doorSet')(d, 0); let close = 9; for (let i = 0; i < 60; i++) { const [x, z] = D.wor(d, 0, 0); P.x = x; P.z = z; R.step(1, 1 / 60); for (let q = 0; q < d.leaf.length; q++) close = Math.min(close, D.dist([P.x, P.z], D.line(d, q))); }
      const ajar = d.a; D.stand(d, 1.9); R.step(60, 1 / 60); if (close < 0.24 || ajar < 0.05 || d.a > 0.03) bad.push(D.name(d) + ': came to ' + close.toFixed(2) + ' m, stood ' + ajar.toFixed(2) + ', then ' + d.a.toFixed(2)); }
    return { bad };
  });
  console.log(J(r)); assert.deepEqual(r.bad, []);
});

test('whoever walks through a shut door opens it, and it falls shut behind them; who walks past leaves it be', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, E = __E, d = D.each(9, q => q.k === 'front' && q.h.kind === 'house')[2]; D.hour(0.75); D.wake(d, 6, 2); D.at(d, 0);
    const go = (from, to) => { const m = E('spawnUnit')('soldier', R.factions[0].id, from[0], from[1]); m.y = d.wy; let most = 0, atWall = 0; for (let i = 0; i < 260; i++) { const k = Math.min(1, i / 150); m.x = from[0] + (to[0] - from[0]) * k; m.z = from[1] + (to[1] - from[1]) * k; m.vx = (to[0] - from[0]) / 2.5; m.vz = (to[1] - from[1]) / 2.5; const [u, n] = D.loc(d, m.x, m.z); D.stand(d, 6, 2); R.step(1, 1 / 60); most = Math.max(most, d.a); if (k < 1 && Math.abs(n) < 0.2 && Math.abs(u) < d.w / 2) atWall = Math.max(atWall, d.a); } m.dead = true; m.hp = 0; R.step(60, 1 / 60); D.stand(d, 6, 2); R.step(60, 1 / 60); return { most, atWall, after: d.a }; };
    const by = go(D.wor(d, -4, 1.3), D.wor(d, 4, 1.3)); D.at(d, 0); const inn = go(D.wor(d, 0, 3.2), D.wor(d, 0, -2.4)); return { inn, by };
  });
  console.log(J(r)); assert.ok(r.inn.atWall > 0.6, 'open as they go through: ' + J(r.inn)); assert.ok(r.inn.after < 0.03, 'shut behind them: ' + J(r.inn)); assert.ok(r.by.most < 0.02, 'left shut by one who walks past: ' + J(r.by));
});

test('a shut door hides you, an open one does not', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, E = __E, out = [];
    for (const d of D.each(14, q => q.k === 'front' && q.h.kind === 'house' || q.k === 'room' || q.k === 'wing')) { D.wake(d, 1.4); const A = D.wor(d, 0, 1.6), B = D.wor(d, 0, -1.6), y = d.wy + 1.5, see = () => E('sightClear')(A[0], y, A[1], B[0], y, B[1]) ? 1 : 0, wall = () => E('wallBetween')(A[0], y, A[1], B[0], y, B[1]) ? 1 : 0;
      D.at(d, 1); R.step(1, 1 / 60); D.at(d, 1); const open = see() + ',' + wall(); D.at(d, 0); const shut = see() + ',' + wall(); if (open !== '1,0' || shut !== '0,1') out.push(D.name(d) + ' open ' + open + ' shut ' + shut); }
    // what stands in a room is not gathered for a look through a shut door
    const d = D.each(1, q => q.k === 'front' && q.h.kind === 'house')[0], [x, z] = D.wor(d, 0, 3), eyes = () => E('winEyes')(d.h, { x, y: d.wy + 1.6, z }).L.filter(q => q.o.door).length; D.at(d, 1); const e1 = eyes(); D.at(d, 0); return { out, e1, e0: eyes() };
  });
  console.log(J(r)); assert.deepEqual(r.out, []); assert.deepEqual([r.e1, r.e0], [1, 0]);
});

test('shops, churches and taverns keep hours, most homes keep shut, and what you did stays done while you are by', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, E = __E, rest = E('doorRest'), H = D.houses(), of = (f, t) => { const L = H.filter(f).map(h => E('doorsOf')(h).find(d => d.k === 'front')).filter(Boolean); return +(L.reduce((s, d) => s + rest(d, t), 0) / L.length).toFixed(2); };
    const shop = h => h.shop && h.shop !== 'tavern' && h.shop !== 'library', tav = h => h.shop === 'tavern', big = h => h.kind === 'guild' || h.kind === 'chapel' || h.kind === 'cathedral', home = h => h.kind === 'house' && !h.shop && !h.hall;
    const o = { shop: [of(shop, 0.25), of(shop, 0.75)], tavern: [of(tav, 0.25), of(tav, 0.6), of(tav, 0.9)], big: [of(big, 0.25), of(big, 0.75)], home: [of(home, 0.25), of(home, 0.75)] };
    // a door you shut by day stays shut while you are by it, and stands as it did when you have long been gone
    const d = D.each(1, q => q.k === 'front' && shop(q.h))[0]; D.hour(0.25); D.wake(d, 1.4); R.step(90, 1 / 60); const was = d.a; E('doorSet')(d, 0); for (let i = 0; i < 40; i++) { D.stand(d, 8, 1); R.step(30, 1 / 60); D.hour(0.25); } const kept = d.a; for (let i = 0; i < 12; i++) { D.put(d.wx + 300, R.groundAt(d.wx + 300, d.wz) + 0.1, d.wz); R.step(30, 1 / 30); D.hour(0.25); } D.wake(d, 1.4); D.hour(0.25); R.step(90, 1 / 60); return { o, was, kept, back: d.a };
  });
  console.log(J(r)); assert.deepEqual(r.o.shop, [1, 0]); assert.deepEqual(r.o.big, [1, 0]); assert.ok(r.o.tavern[0] === 1 && r.o.tavern[1] === 1 && r.o.tavern[2] === 0, J(r.o)); assert.ok(r.o.home[0] < 0.4 && r.o.home[0] > 0.05 && r.o.home[1] === 0, J(r.o)); assert.deepEqual([r.was, r.kept, r.back], [1, 0, 1]);
});

test('a friend is told what you did to a door, and their word moves yours', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, E = __E, net = E('net'), sent = [], ev = net.ev, act = Object.getOwnPropertyDescriptor(net, 'active'), d = D.each(1, q => q.k === 'front' && q.h.kind === 'house')[0]; D.wake(d, 1.3); D.at(d, 0); R.step(1, 1 / 60); D.face(d);
    Object.defineProperty(net, 'active', { value: true, writable: true, configurable: true }); net.ev = o => sent.push(o); const a = D.act(); a.run(); const push = sent.slice(); if (act) Object.defineProperty(net, 'active', act); else delete net.active; net.ev = ev; R.step(60, 1 / 60); const mine = d.a;
    const w = Object.assign({}, push[0], { o: 0 }); E('doorWord')(w); R.step(60, 1 / 60); return { push, mine, theirs: d.a };
  });
  console.log(J(r)); assert.equal(r.push.length, 1); assert.equal(r.push[0].t, 'door'); assert.ok(r.mine > 0.97 && r.theirs < 0.03, J(r));
});

test('drawn: every door of the towns near you, a few draws, lit by the street outside and by the room within', async () => {
  const r = await page.evaluate(async () => {
    const D = __D, R = realmstead, E = __E, rd = R.renderer, gl = rd.getContext(), P = R.player; D.hour(0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0;
    // a front door the sun shines on, shut, seen from the street
    const S = R.sun.position.clone().sub(R.sun.target.position).normalize(), d = D.each(200, q => q.k === 'front' && q.h.kind === 'house' && !q.h.shop).map(q => [q, q.sn * S.x + q.cs * S.z]).sort((a, b) => b[1] - a[1])[0][0];
    E('CAMV').always = true; R.cam.dist = 0.01; for (let i = 0; i < 60; i++) { D.stand(d, 3.4); D.at(d, 0); __pump(4, 16.7); await new Promise(r => setTimeout(r, 1)); } E('prewarm')(); window.__noDraw = false; D.stand(d, 3.4); __pump(1, 16.7); D.at(d, 0); D.stand(d, 3.4); __pump(1, 16.7);
    const ims = Object.values(E('DOORS').im).filter(m => m.visible && m.count > 0), near = E('DOORS').drawn, seen = new Set(); const o0 = rd.renderBufferDirect; let draws = 0; rd.renderBufferDirect = function (c, s, g, m, o, gr) { if (ims.includes(o) && c === R.camera) { draws++; seen.add(o); } return o0.apply(this, arguments); };
    R.camera.updateMatrixWorld(true); rd.shadowMap.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); rd.renderBufferDirect = o0;
    const W = gl.drawingBufferWidth, Hh = gl.drawingBufferHeight, px = new Uint8Array(4), V = new THREE.Vector3(), lum = (u, v, n) => { const [x, z] = D.wor(d, u, n); V.set(x, d.wy + v, z).project(R.camera); gl.readPixels(Math.round((V.x + 1) / 2 * W), Math.round((V.y + 1) / 2 * Hh), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return 0.3 * px[0] + 0.59 * px[1] + 0.11 * px[2]; };
    const mean = L => L.reduce((s, v) => s + v, 0) / L.length, leaf = mean([-0.4, -0.2, 0, 0.2, 0.4].flatMap(u => [0.8, 1.2, 1.6].map(v => lum(u, v, -d.t / 2 + d.th)))), post = mean([-1, 1].flatMap(s => [0.8, 1.2, 1.6].map(v => lum(s * (d.w / 2 + 0.09), v, d.t / 2 + 0.17))));
    window.__noDraw = true; return { near, draws, leaf: Math.round(leaf), post: Math.round(post), tris: ims.reduce((s, m) => s + m.count * (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0) };
  });
  console.log(J(r)); assert.ok(r.near >= 15, 'doors drawn: ' + r.near); assert.ok(r.draws > 0 && r.draws <= 8, 'draws: ' + r.draws); assert.ok(r.tris < 60000, 'triangles: ' + r.tris); assert.ok(r.leaf > r.post * 0.8, 'a door in the sun as light as its posts: ' + r.leaf + ' ' + r.post);
});

test('the doors of the greatest city cost next to nothing', async () => {
  const r = await page.evaluate(() => {
    const D = __D, R = realmstead, E = __E, c = R.cities.find(c => c.kind === 'empire') || R.cities[0], P = R.player; window.__noDraw = true; D.put(c.x + 40, R.groundAt(c.x + 40, c.z + 70) + 0.1, c.z + 70); __pump(200, 16.7);
    const N = 400, T = []; for (let q = 0; q < N; q++) { P.x += 0.05; R.camera.position.x += 0.05; const t = performance.now(); for (let i = 0; i < 5; i++) { E('doorsTick')(1 / 60); E('doorsDraw')(1 / 60); } T.push((performance.now() - t) / 5); } T.sort((a, b) => a - b); return { mid: +T[N / 2].toFixed(3), top: +T[Math.floor(N * 0.99)].toFixed(3), near: E('DOORS').near.length, drawn: E('DOORS').drawn };
  });
  console.log(J(r)); assert.ok(r.mid < 0.08, 'a frame: ' + r.mid + ' ms'); assert.ok(r.top < 0.8, 'the dearest: ' + r.top + ' ms');
});

test('no errors', () => assert.deepEqual(errors, []));
