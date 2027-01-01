// The plan of a house one draws (parts/plan.js, docs/blueprint.md part A): pure rules, no page needed. `node --test tests/unit/plan.test.mjs`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../../parts/plan.js', import.meta.url), 'utf8');
const { PLN, plnNew, plnClean, plnWork, plnCan, plnDo, plnBook, plnShift, plnMiddle } = new Function(src + '\nreturn { PLN, plnNew, plnClean, plnWork, plnCan, plnDo, plnBook, plnShift: typeof plnShift === "function" ? plnShift : null, plnMiddle: typeof plnMiddle === "function" ? plnMiddle : null };')();
const J = JSON.stringify, near = (a, b, e = 1e-6) => Math.abs(a - b) <= e, draw = (acts, p = plnNew('frame', 1)) => acts.reduce((q, a) => { const no = plnCan(q, a); assert.equal(no, null, 'refused: ' + J(a) + ' ' + J(no)); return plnDo(q, a); }, p);
const J2 = o => JSON.parse(J(o));
const freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };
const inPoly = (P, x, z) => { let s = 0; for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], c = (bx - ax) * (z - az) - (bz - az) * (x - ax); if (Math.abs(c) < 1e-9) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };
const cells = (W, s) => { const o = new Map(); for (const r of W.rooms.filter(r => r.s === s)) for (const f of W.floors.filter(f => f.s === s && f.id === r.id)) for (const [x, z, w, d] of f.rects) for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) o.set((x + i) + ',' + (z + j), r.id); return o; };
// over every uncovered cell exactly one piece of roof, as high as the highest of its slopes
function roofWhole(p, W, say = '') {
  const faces = W.roofs.flatMap(r => r.faces.map(f => ({ ...f, r })));
  for (let s = 0; s < p.s.length; s++) { const C = cells(W, s), U = cells(W, s + 1); for (const k of C.keys()) { if (U.has(k)) continue; const [i, j] = k.split(',').map(Number); for (const [a, b] of [[0.1137, 0.1319], [0.3911, 0.2173], [0.2719, 0.4127]]) { const x = i * 0.5 + a, z = j * 0.5 + b, F = faces.filter(f => f.r.s === s && inPoly(f.poly, x, z)); assert.equal(F.length, 1, say + ' roof pieces over ' + J([s, x, z]) + ': ' + F.length + ' ' + J(p)); const y = F[0].h(x, z); assert.ok(y >= 3 * (s + 1) - 1e-6 && y < 3 * (s + 1) + 9, say + ' height ' + y); } } }
}
// every border between two rooms, or a room and the outside, is one wall, once; every opening lies in its wall, clear of its ends and the next
function wallsWhole(p, W, say = '') {
  for (let s = 0; s < p.s.length; s++) { const C = cells(W, s), at = (i, j) => C.get(i + ',' + j) || 0, seen = new Map();
    for (const w of W.walls.filter(w => w.s === s)) { const n = Math.round((w.dir ? w.z1 - w.z0 : w.x1 - w.x0) * 2); assert.ok(n > 0); for (let k = 0; k < n; k++) { const i = Math.round(w.x0 * 2) + (w.dir ? 0 : k), j = Math.round(w.z0 * 2) + (w.dir ? k : 0), q = w.dir + ',' + i + ',' + j; assert.ok(!seen.has(q), say + ' two walls in one place'); seen.set(q, w); assert.deepEqual([w.a, w.b], [w.dir ? at(i - 1, j) : at(i, j - 1), at(i, j)], say + ' its two sides'); } }
    for (let i = 0; i <= 64; i++) for (let j = 0; j <= 64; j++) for (const d of [0, 1]) { const a = d ? at(i - 1, j) : at(i, j - 1), b = at(i, j); if (a !== b) assert.ok(seen.has(d + ',' + i + ',' + j), say + ' no wall at ' + J([s, d, i, j])); }
    for (const w of W.walls.filter(w => w.s === s)) { const L = w.dir ? w.z1 - w.z0 : w.x1 - w.x0; let e = 0; for (const o of [...w.open].sort((a, b) => a.u0 - b.u0)) { assert.ok(o.u0 >= e + 0.299 && o.u1 <= L - 0.299, say + ' an opening too near ' + J([w, o])); e = o.u1; const top = u => { const T = w.top; for (let k = 1; k < T.length; k++) if (u <= T[k][0] + 1e-9) { const [a, ya] = T[k - 1], [b, yb] = T[k]; return b - a < 1e-9 ? Math.min(ya, yb) : ya + (yb - ya) * (u - a) / (b - a); } return T[T.length - 1][1]; }; assert.ok(3 * s + o.y1 <= Math.min(top(o.u0), top(o.u1)) + 1e-6, say + ' an opening through the roof ' + J([w, o])); } } }
}

test('a room drawn is a room with four walls, four posts, a floor and a roof of its own; it wants a door', () => {
  const p = draw([['room', 0, 10, 10, 12, 8]]), W = plnWork(p); assert.equal(W.rooms.length, 1); const r = W.rooms[0]; assert.ok(near(r.area, 24)); assert.deepEqual([r.x0, r.z0, r.x1, r.z1], [5, 5, 11, 9]);
  assert.equal(W.walls.length, 4); assert.ok(W.walls.every(w => w.out && near(w.th, 0.2) && w.make === 'frame')); assert.deepEqual(W.posts.map(q => q.kind), ['corner', 'corner', 'corner', 'corner']);
  assert.equal(W.roofs.length, 1); assert.deepEqual(W.roofs[0].ridge, [[5, 7], [11, 7]]); assert.equal(W.roofs[0].faces.length, 2); roofWhole(p, W); wallsWhole(p, W);
  // its long walls are level, its short ones gables up to the ridge
  const tops = w => w.top.map(t => +t[1].toFixed(3)); const pitch = W.roofs[0].pitch; for (const w of W.walls) assert.deepEqual(tops(w), w.dir ? [3, +(3 + 2 * pitch).toFixed(3), 3] : [3, 3]);
  // eaves and gables stand out
  const X = W.roofs[0].faces.flatMap(f => f.poly); assert.ok(near(Math.min(...X.map(q => q[0])), 4.65) && near(Math.max(...X.map(q => q[1])), 9.45));
  assert.equal(W.ok, false); assert.equal(W.err[0][0], 'No door'); const q = draw([['open', 0, 0, 32, 36, 'd', 0]], p), V = plnWork(q); assert.ok(V.ok, J(V.err)); assert.equal(V.rooms[0].out, true); wallsWhole(q, V);
  assert.ok(V.cost.all.wood > 15 && V.cost.all.stone > 8, J(V.cost.all)); assert.ok(near(V.work, 24 * 4.5)); assert.ok(near(V.size.w, 6) && near(V.size.d, 4) && near(V.size.h, 3 + 2 * pitch));
});

test('two rooms side by side share one thin wall; each is reached by a door', () => {
  let p = draw([['room', 0, 0, 0, 10, 8], ['room', 0, 10, 0, 8, 8], ['open', 0, 0, 10, 16, 'd', 0]]), W = plnWork(p); assert.equal(W.rooms.length, 2); const inner = W.walls.filter(w => !w.out); assert.equal(inner.length, 1); assert.ok(near(inner[0].th, 0.12)); assert.equal(inner[0].dir, 1);
  assert.equal(W.posts.filter(q => q.kind === 'tee').length, 2); assert.equal(W.ok, false); assert.equal(W.rooms.find(r => r.id === 2).reach, false); p = draw([['open', 0, 1, 20, 8, 'd', 1]], p); W = plnWork(p); assert.ok(W.ok, J(W.err)); assert.ok(W.rooms.every(r => r.reach)); wallsWhole(p, W); roofWhole(p, W);
  // an open side instead of a wall lets one through too, and keeps its beam
  const q = draw([['room', 0, 0, 0, 10, 8], ['room', 0, 10, 0, 8, 8], ['open', 0, 0, 10, 16, 'd', 0], ['edge', 0, 1, 10, 0, 8, 'o']]), V = plnWork(q); assert.ok(V.ok, J(V.err)); assert.equal(V.walls.find(w => !w.out).kind, 'o');
});

test('a roof over an L, a T and a court closes everywhere, and where two wings meet the higher slope counts', () => {
  for (const [n, A] of Object.entries({ L: [['room', 0, 0, 0, 20, 10], ['room', 0, 0, 10, 8, 10]], T: [['room', 0, 0, 0, 24, 10], ['room', 0, 8, 10, 8, 12]], court: [['room', 0, 0, 0, 28, 8], ['room', 0, 0, 8, 8, 12], ['room', 0, 20, 8, 8, 12], ['room', 0, 0, 20, 28, 8]], stub: [['room', 0, 0, 0, 20, 10], ['room', 0, 6, 10, 8, 4]], steps: [['room', 0, 0, 0, 12, 8], ['room', 0, 4, 8, 12, 8], ['room', 0, 8, 16, 12, 8]] })) {
    const p = draw(A), W = plnWork(p); roofWhole(p, W, n); wallsWhole(p, W, n); assert.ok(W.roofs.length >= 2, n); }
  // a stub stands across the main roof: its gable looks out
  const W = plnWork(draw([['room', 0, 0, 0, 20, 10], ['room', 0, 6, 10, 8, 4]])), g = W.walls.find(w => w.out && !w.dir && near(w.z0, 7)); assert.equal(g.top.length, 3, J(g.top)); assert.ok(g.top[1][1] > 4);
});

test('a house wider than nine metres gets two ridges and posts under the valley; a shed against a higher wall leans on it', () => {
  const p = draw([['room', 0, 0, 0, 24, 20]]), W = plnWork(p); assert.equal(W.roofs.length, 2); roofWhole(p, W); assert.ok(W.posts.some(q => q.kind === 'span'), 'posts of its own');
  const q = draw([['room', 0, 0, 0, 16, 12], ['room', 1, 0, 0, 16, 12], ['room', 0, 0, 12, 16, 5]]), V = plnWork(q), lean = V.roofs.find(r => r.s === 0); assert.equal(lean.kind, 'lean'); assert.equal(lean.faces.length, 1); assert.ok(lean.faces[0].h(2, 6.1) > lean.faces[0].h(2, 8.4)); roofWhole(q, V);
});

test('a roof never falls toward a higher wall; a wing goes no farther into a double roof than it must; no slivers under a gable', () => {
  const S = { tower: [['room', 0, 0, 0, 24, 16], ['room', 1, 0, 0, 10, 10]], nook: [['room', 0, 0, 0, 24, 14], ['room', 1, 8, 0, 10, 9]], lean: [['room', 0, 0, 0, 16, 12], ['room', 1, 0, 0, 16, 12], ['room', 0, 0, 12, 16, 5]], side: [['room', 0, 0, 0, 20, 12], ['room', 1, 0, 0, 12, 12]], mid: [['room', 0, 0, 0, 28, 20], ['room', 1, 9, 6, 10, 8]], L: [['room', 0, 0, 0, 20, 10], ['room', 0, 0, 10, 8, 10]], wide: [['room', 0, 0, 0, 24, 20], ['room', 0, 24, 4, 10, 8]], both: [['room', 0, 0, 0, 24, 20], ['room', 0, 24, 4, 8, 8], ['room', 1, 4, 0, 12, 8]] }, bad = [], thin = [];
  for (const [n, A] of Object.entries(S)) { const p = draw(A), W = plnWork(p); roofWhole(p, W, n); wallsWhole(p, W, n); const F = W.roofs.flatMap(r => r.faces.map(f => ({ ...f, s: r.s }))), at = (x, z) => { const f = F.find(f => f.s === 0 && inPoly(f.poly, x, z)); return f ? f.h(x, z) - 3 : null; };
    for (const f of F) { const X = f.poly.map(q => q[0]), Z = f.poly.map(q => q[1]), w = Math.max(...X) - Math.min(...X), d = Math.max(...Z) - Math.min(...Z); if (Math.min(w, d) < 0.15 && Math.max(w, d) > 0.5) thin.push([n, +w.toFixed(2), +d.toFixed(2)]); }
    for (const w of W.walls.filter(w => w.s === 1 && w.out)) { const L = w.dir ? w.z1 - w.z0 : w.x1 - w.x0, o = w.b ? -1 : 1, q = (u, v) => w.dir ? at(w.x0 + o * v, w.z0 + u) : at(w.x0 + u, w.z0 + o * v), a = q(L / 2 + 0.013, 0.15), b = q(L / 2 + 0.013, 0.75); if (a !== null && b !== null && a < b - 1e-6) bad.push([n, w.dir, w.x0, w.z0, +a.toFixed(2), +b.toFixed(2)]); } }
  const W = plnWork(draw(S.wide)), F = W.roofs.flatMap(r => r.faces), v = F.filter(f => inPoly(f.poly, 3.013, 5.0017)).map(f => f.h(3.013, 5.0017) - 3); console.log('#', J({ bad, thin, v })); assert.deepEqual(bad, [], 'a gutter against a higher wall'); assert.deepEqual(thin, [], 'slivers'); assert.ok(v.length === 1 && v[0] < 0.02, 'the valley between two ridges is open: ' + v);
});

test('a floor above: walls below are level, a stair goes up through a hole, one comes out on the floor; its window stands clear of the roof below', () => {
  const p = draw([['room', 0, 0, 0, 20, 12], ['room', 1, 0, 0, 12, 12], ['stair', 0, 's', 0, 2, 0], ['open', 0, 0, 20, 24, 'd', 0], ['open', 1, 0, 12, 24, 'w', 0]]), W = plnWork(p); assert.ok(W.ok, J(W.err)); wallsWhole(p, W); roofWhole(p, W);
  const t = W.stairs[0]; assert.deepEqual(t.hole, [0, 2, 2, 5]); assert.deepEqual(t.foot.map(v => +v.toFixed(2)), [0.5, 4.9]); assert.deepEqual(t.head.map(v => +v.toFixed(2)), [0.5, 0.6]); assert.ok(W.floors.find(f => f.s === 1).holes.length === 1); assert.ok(W.rooms.every(r => r.reach));
  for (const w of W.walls.filter(w => w.s === 0 && w.out && w.x1 <= 6)) assert.ok(w.top.every(q => near(q[1], 3)), J(w));
  // the roof over the lower part ends at the upper wall, and a window there has to stand over it
  assert.deepEqual(plnCan(p, ['open', 1, 1, 24, 12, 'w', 0]).slice(0, 2), ['Blocked', 1]);
});

test('the rules, a word for each', () => {
  const p = draw([['room', 0, 10, 10, 12, 8]]), no = (a, W) => { const r = plnCan(p, a, W); return r && r[0]; };
  assert.equal(no(['room', 0, 30, 10, 3, 8]), 'Small'); assert.equal(no(['room', 0, 30, 10, 29, 8]), 'Big'); assert.equal(no(['room', 1, 30, 30, 8, 8]), 'In the air'); assert.equal(no(['room', 1, 9, 10, 12, 8]), null); assert.equal(no(['room', 1, 8, 10, 12, 8]), 'In the air');
  assert.equal(no(['room', 2, 10, 10, 12, 8]), 'In the air'); const q = draw([['room', 1, 10, 10, 12, 8]], p); assert.equal(plnCan(q, ['room', 2, 10, 10, 12, 8])[0], 'High'); assert.equal(plnCan(q, ['room', 2, 10, 10, 12, 8], { storeys: 3 }), null);
  assert.equal(no(['room', 0, 30, 10, 8, 8], { w: 36, d: 36 }), 'Too far'); assert.equal(no(['room', 0, 24, 10, 8, 8], { cell: (x, z) => x > 28 ? 'Water' : '' }), 'Water');
  assert.equal(no(['open', 0, 0, 21, 36, 'd', 0]), 'Blocked'); assert.equal(no(['open', 0, 0, 32, 30, 'd', 0]), 'No wall'); assert.equal(no(['open', 0, 0, 32, 36, 'x', 0]), 'No'); assert.equal(plnCan(q, ['open', 1, 0, 32, 36, 'd', 0])[0], 'High');
  assert.equal(no(['stair', 0, 's', 10, 10, 0]), 'In the air'); assert.equal(plnCan(q, ['stair', 0, 's', 10, 10, 0])[0], 'Blocked'); assert.equal(plnCan(q, ['stair', 0, 's', 10, 10, 3])[0], 'Blocked'); assert.equal(plnCan(q, ['stair', 0, 's', 12, 10, 3]), null);
  assert.equal(plnCan(q, ['make', 1, q.s[1].r[0][0], 'rubble'])[0], 'Too heavy'); assert.equal(plnCan(draw([['make', 0, 1, 'rubble']], q), ['make', 1, q.s[1].r[0][0], 'rubble']), null);
  assert.equal(no(['cut', 0, 12, 10, 4, 8]), 'Small'); assert.equal(no(['room', 0, 12, 10, 8, 8]), 'Small');
});

test('acts give a new plan and leave the old one; a wall pushed takes its door along; a room moved takes all it has', () => {
  const p = freeze(draw([['room', 0, 10, 10, 12, 8], ['room', 0, 22, 10, 8, 8], ['open', 0, 0, 32, 36, 'd', 0], ['open', 0, 1, 44, 28, 'd', 0]])), was = J(p); const q = plnDo(p, ['push', 0, 1, 22, 10, 8, 2]); assert.equal(J(p), was); assert.deepEqual(plnWork(q).rooms.map(r => r.area), [28, 12]); assert.ok(q.s[0].o.some(o => o[0] === 1 && o[1] === 48), J(q.s[0].o));
  const r = plnDo(p, ['push', 0, 0, 10, 18, 12, -2]); assert.deepEqual(plnWork(r).rooms.map(r => r.area), [18, 16]); assert.ok(r.s[0].o.some(o => o[0] === 0 && o[2] === 32));
  const m = plnDo(p, ['move', 0, 2, 0, 0]); assert.equal(m, p, 'nothing changed: the same plan'); const k = plnDo(draw([['room', 0, 10, 10, 12, 8], ['open', 0, 0, 32, 36, 'd', 0], ['put', 0, 'bed', 26, 26, 6]]), ['move', 0, 1, 4, 6]); assert.deepEqual([k.s[0].r, k.s[0].o, k.f], [[[1, 14, 16, 12, 8]], [[0, 40, 48, 'd', 0]], [[0, 'bed', 34, 38, 6]]]);
  assert.equal(plnCan(p, ['move', 0, 2, -2, 0])[0], 'Taken'); assert.equal(plnWork(plnDo(p, ['cut', 0, 22, 10, 8, 8])).rooms.length, 1);
  const o = plnDo(p, ['shut', 0, 0]); assert.equal(o.s[0].o.length, 1); const e = plnDo(p, ['roof', 'g', 'hip']); assert.equal(plnWork(e).roofs[0].faces.length, 4); roofWhole(e, plnWork(e)); const h = plnDo(p, ['roof', 'g', 'half']); roofWhole(h, plnWork(h)); assert.equal(plnWork(h).roofs[0].faces.length, 4);
  // a room cut in two becomes two rooms
  const c = plnDo(draw([['room', 0, 0, 0, 24, 8]]), ['cut', 0, 10, 0, 4, 8]); assert.equal(plnWork(c).rooms.length, 2); assert.equal(new Set(c.s[0].r.map(r => r[0])).size, 2);
});

test('four ready houses can be raised as they are', () => {
  const B = plnBook(); assert.deepEqual(Object.keys(B), ['cottage', 'longhouse', 'shophouse', 'tavern']); for (const [n, p] of Object.entries(B)) { const W = plnWork(p); assert.ok(W.ok, n + ' ' + J(W.err)); roofWhole(p, W, n); wallsWhole(p, W, n); assert.ok(W.rooms.every(r => r.reach), n); assert.deepEqual(plnClean(JSON.parse(J(p))), p, n + ' is already tidy'); assert.ok(J(p).length < (n === 'tavern' ? 1900 : 1100), n + ' ' + J(p).length); }
  assert.equal(B.tavern.s.length, 2); assert.ok(B.tavern.s[1].r.length >= 3);
});

test('moved on its plot it is the same house; never off the plot; set in the middle it stands on whole metres', () => {
  assert.ok(plnShift && plnMiddle, 'there is a way to move a plan');
  for (const [k, p0] of Object.entries(plnBook())) { const p = freeze(p0), W = plnWork(p), q = plnShift(p, 6, 4), V = plnWork(q), R = o => o.roofs.flatMap(r => r.faces.map(f => f.poly.length)).join();
    assert.ok(V.ok, k); assert.equal(J(plnShift(q, -6, -4)), J(p), k + ' and back'); assert.equal(J(V.cost), J(W.cost)); assert.equal(J(V.size), J(W.size)); assert.equal(V.rooms.length, W.rooms.length); W.rooms.forEach((r, i) => assert.ok(near(V.rooms[i].x0, r.x0 + 3) && near(V.rooms[i].z0, r.z0 + 2) && V.rooms[i].id === r.id)); assert.equal(R(V), R(W)); assert.equal(J(V.walls.map(w => w.open)), J(W.walls.map(w => w.open)));
    assert.equal(plnShift(p, 40, 0), p, 'not off the plot'); assert.equal(plnShift(p, -200, 0), p); const m = plnMiddle(p), M = plnWork(m), x0 = Math.min(...M.rooms.map(r => r.x0)), x1 = Math.max(...M.rooms.map(r => r.x1)), z0 = Math.min(...M.rooms.map(r => r.z0)), z1 = Math.max(...M.rooms.map(r => r.z1)); assert.ok(Math.abs((x0 + x1) / 2 - 12) <= 0.5 && Math.abs((z0 + z1) / 2 - 12) <= 0.5, k + ' ' + J([x0, x1, z0, z1])); assert.ok(Number.isInteger(m.s[0].r[0][1] / 2 - p.s[0].r[0][1] / 2) && Number.isInteger(m.s[0].r[0][2] / 2 - p.s[0].r[0][2] / 2)); assert.equal(plnMiddle(m), m); assert.ok(plnClean(J2(m))); }
  const e = plnNew('frame', 3); assert.equal(plnMiddle(e), e); assert.equal(plnShift(e, 2, 2), e);
});

test('a thousand houses drawn at random: no crash, no open roof, no window over a post; drawn back step by step they are the same', () => {
  let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; }, kinds = ['d', 'w', 'W', 'g', 's', 'a', 'n'], words = new Set(); let done = 0, asked = 0, big = 0;
  for (let n = 0; n < 1000; n++) { let p = plnNew(['frame', 'board', 'rubble', 'brick', 'stone', 'iron'][rnd(6)], n); const past = [J(p)], all = [p];
    for (let k = 0; k < 14; k++) { const s = rnd(5) ? 0 : 1, x = rnd(30), z = rnd(30), w = 4 + rnd(16), d = 4 + rnd(14), t = rnd(12), L = (p.s[s] || { r: [] }).r, r = L[rnd(Math.max(1, L.length))], W0 = plnWork(p), wl = W0.walls.filter(w => w.s === s), wa = wl[rnd(Math.max(1, wl.length))];
      const a = t < 4 || !r ? ['room', s, r && rnd(2) ? clampI(r[1] + r[3], 0, 40) : x, r ? r[2] : z, w, d] : t < 5 ? ['cut', s, x, z, 4 + rnd(6), 4 + rnd(6)] : t < 6 && wa ? ['push', s, wa.dir, Math.round(wa.x0 * 2), Math.round(wa.z0 * 2), Math.round((wa.dir ? wa.z1 - wa.z0 : wa.x1 - wa.x0) * 2), 1 + rnd(4) - 2] : t < 7 ? ['move', s, r[0], rnd(7) - 3, rnd(7) - 3] : t < 10 && wa ? ['open', s, wa.dir, Math.round(wa.x0 * 4) + (wa.dir ? 0 : rnd(Math.round((wa.x1 - wa.x0) * 4) + 1)), Math.round(wa.z0 * 4) + (wa.dir ? rnd(Math.round((wa.z1 - wa.z0) * 4) + 1) : 0), kinds[rnd(7)], rnd(2)] : t < 11 ? ['stair', 0, rnd(3) ? 's' : 'l', r[1] + rnd(4), r[2] + rnd(4), rnd(4)] : ['roof', 'g', ['gable', 'hip', 'half'][rnd(3)]];
      asked++; const no = plnCan(p, a); if (no) { words.add(no[0]); continue; } const q = plnDo(p, a); assert.equal(J(p), past[past.length - 1], 'the old plan is left as it was'); p = q; past.push(J(p)); all.push(p); done++; }
    const W = plnWork(p); big = Math.max(big, W.rooms.length); roofWhole(p, W, 'plan ' + n); wallsWhole(p, W, 'plan ' + n); assert.ok(W.err.every(e => e[0] === 'No door'), J(W.err)); assert.equal(W.ok, W.rooms.length > 0 && W.rooms.every(r => r.reach)); assert.deepEqual(plnClean(JSON.parse(J(p))) || plnNew(p.m, p.k), p, 'tidy'); for (let k = all.length - 1; k >= 0; k--) assert.equal(J(all[k]), past[k]); }
  console.log('# drawn', done, 'of', asked, 'refused for', [...words].join(', '), 'most rooms', big); assert.ok(done > 4000 && big >= 5);
});
const clampI = (v, a, b) => Math.max(a, Math.min(b, v));

test('a stranger’s plan is made harmless, or nothing at all', () => {
  for (const x of [null, 7, 'x', [], {}, { v: 1 }, { v: 1, s: [] }, { v: 1, s: [{ r: [[1, 0, 0, 1e9, -5]] }] }, { v: 1, s: [{ r: 'abc' }] }]) { const p = plnClean(x); if (p) plnWork(p); else assert.equal(p, null); }
  const evil = { v: 1, n: '<img src=x onerror=alert(1)>'.repeat(9), k: 1e99, m: 'gold', s: [{ r: [[1, 0, 0, 12, 8], ['2', 12, 0, 8, 8], [NaN, 0, 0, 9, 9], [3, -40, 2, 9, 9]], e: [[0, 0, 0, 5, 'z']], o: [[0, 10, 16, 'd', 0], [0, 10, 16, 'nuke', 0], { length: 9 }], t: [['s', 99, 99, 9]], m: { 1: 'iron', 9: 'gold', __proto__: 'x' } }], r: { p: 99, c: 'lava', g: {} }, f: [[0, 'bed', 10, 10, 3], [0, 'a'.repeat(999), 1, 1, 1]], extra: 1 };
  const p = plnClean(evil); assert.ok(p); assert.ok(p.n.length <= 24 && !/[<>&"]/.test(p.n)); assert.equal(p.m, 'frame'); assert.ok(p.r.p <= 1.6 && p.r.c === 'thatch' && p.r.g === 'gable'); assert.equal(p.extra, undefined); assert.ok(p.s[0].r.every(r => r.every(Number.isInteger))); assert.equal(p.s[0].o.length, 1); assert.ok(p.f.length <= 2 && p.f.every(f => f[1].length < 20)); assert.deepEqual(plnClean(JSON.parse(J(p))), p); plnWork(p);
  const many = { v: 1, s: [{ r: Array.from({ length: 500 }, (_, i) => [i + 1, (i % 8) * 8, (i >> 3) % 8 * 8, 8, 8]) }] }, q = plnClean(many); assert.ok(!q || new Set(q.s[0].r.map(r => r[0])).size <= 40);
});

test('worked out fast enough to follow the mouse', () => {
  const p = plnBook().tavern, t = []; for (let i = 0; i < 60; i++) { const q = JSON.parse(J(p)); q.k = i; const a = performance.now(); plnWork(q); t.push(performance.now() - a); } t.sort((a, b) => a - b); console.log('# a tavern worked out in', t[15].toFixed(2), 'ms'); assert.ok(t[15] < 4, 'ms ' + t[15]);
});
