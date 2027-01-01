// The hand over a drawn house (parts/planhand.js, docs/blueprint.md part C): what a press, a drag and a key do to the plan. No page needed.
// `node --test tests/unit/planhand.test.mjs`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = ['plan', 'planhand'].map(f => fs.readFileSync(new URL('../../parts/' + f + '.js', import.meta.url), 'utf8')).join('\n');
const { PLH, plhNew, plhAct, plhAim, plhDown, plhUp, plhDrop, plhUndo, plhRedo, plhStorey, plhWheel, plhPick, plhTool, plnNew, plnCan, plnDo, plnWork, plnBook, plnClean } = new Function(src + '\nreturn { PLH, plhNew, plhAct, plhAim, plhDown, plhUp, plhDrop, plhUndo, plhRedo, plhStorey, plhWheel, plhPick, plhTool, plnNew, plnCan, plnDo, plnWork, plnBook, plnClean };')();
const J = JSON.stringify, hand = (p = plnNew('frame', 1), W) => plhNew(p, W), at = (H, x, z, o = {}) => plhAim(H, x, z, o);
const drag = (H, a, b, o = {}) => { at(H, a[0], a[1], o); plhDown(H); at(H, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, o); at(H, b[0], b[1], o); const no = plhUp(H); return no; };
const click = (H, x, z, o = {}) => { at(H, x, z, o); plhDown(H); return plhUp(H); }, tool = (H, t, k) => plhTool(H, t, k);
const rooms = H => plnWork(H.p).rooms.map(r => [r.s, +r.area.toFixed(2)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), opens = (H, s = 0) => H.p.s[s].o;

test('two rooms, a door and two windows: a house in six strokes', () => {
  const H = hand(); tool(H, 'room'); assert.equal(drag(H, [2.1, 1.9], [7.2, 6.1]), null); assert.deepEqual(rooms(H), [[0, 20]]); assert.equal(drag(H, [7.1, 2.2], [9.9, 5.8]), null, 'from its wall on'); assert.deepEqual(rooms(H), [[0, 12], [0, 20]]);
  tool(H, 'open', 'd'); assert.equal(click(H, 4, 6.3), null); assert.equal(click(H, 7.1, 4), null); tool(H, 'open', 'w'); assert.equal(click(H, 2.3, 4), null); assert.equal(click(H, 9.8, 4), null);
  const W = plnWork(H.p); assert.ok(W.ok, J(W.err)); assert.equal(W.walls.reduce((n, w) => n + w.open.length, 0), 4); assert.equal(H.back.length, 6, 'each stroke one step');
});

test('a room keeps to whole metres, to half ones with the fine grid, whichever corner one starts from; too small says so and nothing happens', () => {
  const H = hand(); tool(H, 'room'); drag(H, [6.2, 5.9], [2.4, 2.1]); assert.deepEqual(H.p.s[0].r.map(r => r.slice(1)), [[4, 4, 8, 8]]); plhUndo(H); H.g = 1; drag(H, [2.3, 2.1], [5.6, 4.6]); assert.deepEqual(H.p.s[0].r.map(r => r.slice(1)), [[5, 4, 6, 5]]);
  const J0 = J(H.p); H.g = 2; assert.equal(drag(H, [10, 10], [11.1, 14])[0], 'Small'); assert.equal(J(H.p), J0); assert.equal(H.fore.length, 0); at(H, 10, 10); plhDown(H); at(H, 13, 12); const S = plhAct(H).show; assert.deepEqual(S.rects, [[10, 10, 3, 2]]); assert.equal(S.say, '3 × 2 m'); plhDrop(H); assert.equal(J(H.p), J0, 'let go undone'); assert.equal(H.from, null);
});

test('a new room stops at the walls of those that are there; begun inside a room it takes its part out of that room alone', () => {
  const H = hand(); tool(H, 'room'); drag(H, [2, 2], [8, 7]); drag(H, [9, 9], [6, 5]); assert.deepEqual(rooms(H), [[0, 8], [0, 30]], 'an L round the corner'); assert.equal(H.p.s[0].r.length, 3);
  plhUndo(H); drag(H, [5.2, 4.1], [12, 12]); assert.deepEqual(rooms(H), [[0, 9], [0, 21]], 'cut out of the first'); assert.equal(plnWork(H.p).size.w, 6);
});

test('a wall drawn from side to side makes two rooms of one; half way it is a wall within; taken away they are one again', () => {
  const H = hand(); tool(H, 'room'); drag(H, [2, 2], [10, 7]); tool(H, 'wall', 'w'); assert.equal(drag(H, [6.1, 2.2], [6, 6.8]), null); assert.deepEqual(rooms(H), [[0, 20], [0, 20]]);
  assert.equal(click(H, 6.1, 4, { x: true }), null); assert.deepEqual(rooms(H), [[0, 40]]); assert.equal(drag(H, [6, 2.1], [6.2, 5.1]), null); assert.deepEqual(rooms(H), [[0, 40]]); assert.deepEqual(H.p.s[0].e, [[1, 12, 4, 6, 'w']]); assert.equal(click(H, 6, 3, { x: true }), null); assert.deepEqual(H.p.s[0].e, []);
  assert.equal(drag(H, [4, 2], [4, 7]), null); tool(H, 'wall', 'o'); assert.equal(click(H, 4, 4), null); assert.deepEqual(H.p.s[0].e, [[1, 8, 4, 10, 'o']], 'the whole stretch stands open'); tool(H, 'wall', 'w'); assert.equal(click(H, 4, 4), null); assert.deepEqual(H.p.s[0].e, [], 'and is a wall again');
});

test('a wall taken by the hand moves, with its openings, as far as it may; with Shift the whole side of the house', () => {
  const H = hand(); tool(H, 'room'); drag(H, [2, 2], [6, 6]); drag(H, [6, 2], [10, 6]); tool(H, 'open', 'w'); click(H, 4, 6); tool(H, 'room'); at(H, 4, 6.1); assert.equal(plhAct(H).show.push.dir, 0); assert.equal(drag(H, [4, 6.1], [4.2, 8.05]), null); assert.deepEqual(rooms(H), [[0, 16], [0, 24]]); assert.equal(opens(H)[0][2], 32, 'the window came along');
  plhUndo(H); assert.equal(drag(H, [4, 6.1], [4, 8], { wide: true }), null); assert.deepEqual(rooms(H), [[0, 24], [0, 24]]); plhUndo(H); assert.equal(drag(H, [6, 4], [1, 4]), null, 'the inner wall stops where the room would be too small'); assert.deepEqual(rooms(H), [[0, 8], [0, 24]]);
  tool(H, 'room'); assert.equal(drag(H, [9, 5], [9, 9], { move: true }), null); assert.ok(H.p.s[0].r.some(r => r[2] === 12), J(H.p.s[0].r));
});

test('a door or window finds the nearest place where it may be; with Shift windows stand evenly; X takes one out, a drag moves it', () => {
  const H = hand(); tool(H, 'room'); drag(H, [2, 2], [12, 7]); tool(H, 'open', 'w'); assert.equal(click(H, 2.1, 7.1), null, 'by the corner it stands clear of it'); const [, x2] = opens(H)[0]; assert.ok(x2 * 0.25 - 0.45 >= 2.3 - 1e-9 && x2 * 0.25 < 3.1, J(opens(H)));
  assert.equal(click(H, 3.45, 7), null, 'beside the first'); assert.ok(Math.abs(opens(H)[1][1] - opens(H)[0][1]) * 0.25 >= 1.2 - 1e-9); assert.equal(click(H, 5, 4.5)[0], 'No wall'); plhUndo(H); plhUndo(H);
  assert.equal(click(H, 6, 2, { wide: true }), null); const L = opens(H).map(o => o[1] * 0.25).sort((a, b) => a - b); assert.ok(L.length >= 4, J(L)); for (let i = 2; i < L.length; i++) assert.ok(Math.abs((L[i] - L[i - 1]) - (L[i - 1] - L[i - 2])) <= 0.26, J(L)); assert.equal(H.back.length, 2, 'one step');
  const n = L.length; assert.equal(click(H, L[1], 2, { x: true }), null); assert.equal(opens(H).length, n - 1); const o0 = L[0]; assert.equal(drag(H, [o0, 2], [o0, 7.2]), null, 'to the other wall'); assert.equal(opens(H).length, n - 1); assert.ok(opens(H).some(o => o[0] === 0 && o[2] === 28), J(opens(H)));
  tool(H, 'open', 'd'); click(H, 7, 6.6); const a = opens(H).find(o => o[3] === 'd')[4]; plhUndo(H); click(H, 7, 7.3); assert.notEqual(opens(H).find(o => o[3] === 'd')[4], a, 'hung by the side one stands on');
});

test('a stair brings the floor above with it, turns with the wheel, and finds room for itself', () => {
  const H = hand(); tool(H, 'room'); drag(H, [2, 2], [9, 8]); tool(H, 'stair', 's'); assert.equal(click(H, 2.6, 5), null); assert.equal(H.p.s.length, 2); assert.equal(H.p.s[0].t.length, 1); const W = plnWork(H.p); assert.deepEqual(rooms(H), [[0, 42], [1, 42]]); assert.equal(H.back.length, 2);
  assert.equal(click(H, H.p.s[0].t[0][1] * 0.5 + 0.5, H.p.s[0].t[0][2] * 0.5 + 1.5, { x: true }), null); assert.equal(H.p.s[0].t.length, 0); const t0 = H.turn; plhWheel(H, 1); assert.notEqual(H.turn, t0); assert.equal(click(H, 5, 3), null); assert.equal(H.p.s[0].t[0][3] & 1, 1, 'lies the other way');
  const S = hand(); tool(S, 'room'); drag(S, [2, 2], [4, 4]); tool(S, 'stair', 's'); assert.ok(click(S, 3, 3), 'no room for it'); assert.equal(S.p.s.length, 1, 'and no floor either');
});

test('up a storey rooms keep to the walls below; drawn past them they stand out by half a metre, but not of stone', () => {
  const H = hand(); tool(H, 'room'); drag(H, [2, 2], [8, 7]); plhStorey(H, 1); assert.equal(H.s, 1); assert.equal(drag(H, [2, 2], [8, 7]), null); assert.deepEqual(rooms(H)[1], [1, 30]); plhUndo(H); assert.equal(drag(H, [1, 2], [8, 9]), null); assert.deepEqual(rooms(H)[1], [1, 35.75], 'west and south half a metre out'); plhStorey(H, 1); assert.equal(H.s, 1, 'no third storey here'); plhStorey(H, -1); assert.equal(H.s, 0);
  const K = hand(plnNew('stone', 1)); tool(K, 'room'); drag(K, [2, 2], [8, 7]); plhStorey(K, 1); assert.equal(drag(K, [1, 2], [8, 9]), null); assert.deepEqual(rooms(K)[1], [1, 30]);
});

test('a thing turns its back to the wall, is turned by the wheel, lifted and set down elsewhere in one step, and taken away', () => {
  const H = hand(); H.size = k => ({ bed: [1.1, 2.1], table: [1.8, 0.8], chest: [1.1, 0.6] })[k]; tool(H, 'room'); drag(H, [2, 2], [8, 8]); tool(H, 'thing', 'bed'); assert.equal(click(H, 5, 2.6), null); assert.deepEqual(H.p.f[0].slice(0, 2), [0, 'bed']); assert.equal(H.p.f[0][4], 0, 'its head to the north wall'); assert.ok(H.p.f[0][3] * 0.25 >= 2 + 0.1 + 1.05 - 1e-9 && H.p.f[0][3] * 0.25 <= 3.5);
  tool(H, 'thing', 'chest'); click(H, 7.8, 5); assert.equal(H.p.f[1][4], 18); click(H, 2.1, 5); assert.equal(H.p.f[2][4], 6); click(H, 5, 7.9); assert.equal(H.p.f[3][4], 12); tool(H, 'thing', 'table'); click(H, 5, 5); assert.equal(H.p.f[4][4], 0, 'in the middle as it is'); assert.equal(click(H, 5.4, 5.7)[0], 'Taken', 'nothing stands in another thing'); plhWheel(H, 1); plhWheel(H, 1); click(H, 4, 6.7); assert.equal(H.p.f[5][4], 2);
  const n = H.p.f.length, b = H.back.length; assert.equal(drag(H, [5, 5], [6.1, 5.9]), null); assert.equal(H.p.f.length, n); assert.equal(H.back.length, b + 1); assert.ok(H.p.f.some(f => f[1] === 'table' && Math.abs(f[2] * 0.25 - 6) <= 0.26)); assert.equal(click(H, 4, 6.7, { x: true }), null); assert.equal(H.p.f.length, n - 1); assert.equal(click(H, 12, 12)[0], 'No room');
});

test('what a wall is made of, room by room or all of it; C takes up what lies under the hand', () => {
  const H = hand(); tool(H, 'room'); drag(H, [2, 2], [6, 6]); drag(H, [6, 2], [10, 6]); tool(H, 'look', 'brick'); assert.equal(click(H, 3, 3), null); const W = plnWork(H.p); assert.equal(W.walls.filter(w => w.make === 'brick').length > 0 && W.walls.some(w => w.make === 'frame'), true); assert.equal(click(H, 3, 3, { wide: true }), null); assert.ok(plnWork(H.p).walls.every(w => w.make === 'brick'));
  tool(H, 'open', 'W'); click(H, 4, 6); tool(H, 'room'); at(H, 4, 6.1); plhPick(H); assert.deepEqual([H.tool, H.kind.open], ['open', 'W']); at(H, 8, 4); plhPick(H); assert.deepEqual([H.tool, H.kind.look], ['look', 'brick']);
});

test('ten steps back and ten forward are the same plan, letter for letter; a new stroke ends the way forward', () => {
  const H = hand(); tool(H, 'room'); const L = [J(H.p)]; const go = f => { f(); if (J(H.p) !== L[L.length - 1]) L.push(J(H.p)); }; go(() => drag(H, [2, 2], [8, 7])); go(() => drag(H, [8, 2], [12, 7])); tool(H, 'open', 'd'); go(() => click(H, 4, 7)); go(() => click(H, 8, 4)); tool(H, 'open', 'w'); go(() => click(H, 6.4, 7)); go(() => click(H, 10, 7)); tool(H, 'stair', 's'); go(() => click(H, 2.6, 5)); tool(H, 'roof', 'hip'); go(() => click(H, 5, 5)); tool(H, 'roof', 'tile'); go(() => click(H, 5, 5)); tool(H, 'look', 'board'); go(() => click(H, 10, 4)); assert.equal(L.length, 11, 'ten steps: ' + L.length);
  for (let i = 9; i >= 0; i--) { plhUndo(H); assert.equal(J(H.p), L[i]); } plhUndo(H); assert.equal(J(H.p), L[0]); for (let i = 1; i <= 10; i++) { plhRedo(H); assert.equal(J(H.p), L[i]); } plhRedo(H); assert.equal(J(H.p), L[10]); plhUndo(H); tool(H, 'room'); drag(H, [14, 2], [17, 6]); assert.equal(H.fore.length, 0);
});

test('a child at the mouse: two thousand strokes, no crash, never a plan that may not be, quick to answer', () => {
  let s = 7; const r = n => { s = (s * 16807) % 2147483647; return Math.floor(s / 2147483647 * n); }, KS = { room: [''], wall: ['w', 'o', 'h', 'l'], open: ['d', 'g', 'a', 'w', 'W', 's', 'n'], stair: ['s', 'l'], roof: ['gable', 'half', 'hip', 'thatch', 'tile', 'slate'], thing: ['bed', 'table', 'chest', 'hearth'], look: ['frame', 'board', 'rubble', 'brick', 'stone'] }, T = Object.keys(KS), ms = []; let done = 0, most = 0;
  for (let round = 0; round < 20; round++) { const H = hand(plnNew(KS.look[round % 5], round)); H.size = k => k === 'bed' ? [1.1, 2.1] : [1, 0.6]; for (let i = 0; i < 100; i++) { const t = i < 6 ? 'room' : T[r(7)], K = KS[t], o = { x: r(16) === 0, wide: r(5) === 0, move: r(12) === 0 }; tool(H, t, K[r(K.length)]); if (r(8) === 0) plhStorey(H, r(2) ? 1 : -1); if (r(6) === 0) plhWheel(H, r(2) ? 1 : -1); const B = plnWork(H.p).rooms.reduce((b, q) => [Math.min(b[0], q.x0), Math.min(b[1], q.z0), Math.max(b[2], q.x1), Math.max(b[3], q.z1)], [6, 6, 10, 10]), a = [B[0] - 1.5 + r((B[2] - B[0] + 3) * 10) / 10, B[1] - 1.5 + r((B[3] - B[1] + 3) * 10) / 10], b = r(3) ? [a[0] + r(120) / 10 - 6, a[1] + r(120) / 10 - 6] : a, before = J(H.p);
      at(H, a[0], a[1], o); const t0 = performance.now(); plhAct(H); ms.push(performance.now() - t0); plhDown(H); at(H, b[0], b[1], o); const t1 = performance.now(); plhAct(H); ms.push(performance.now() - t1); const no = plhUp(H); if (no) { assert.ok(Array.isArray(no) && /^[A-Z][a-z ]+$/.test(no[0]), J(no)); assert.equal(J(H.p), before, 'refused and yet changed'); } else if (J(H.p) !== before) done++; if (r(15) === 0) plhUndo(H); const c = plnClean(JSON.parse(J(H.p))); if (H.p.s[0].r.length) assert.equal(J(c), J(H.p), 'a plan that may not be after ' + J([t, H.kind[t], a, b, o])); } most = Math.max(most, plnWork(H.p).rooms.length); }
  ms.sort((a, b) => a - b); console.log(J({ done, most, mid: +ms[ms.length >> 1].toFixed(2), p95: +ms[Math.floor(ms.length * 0.95)].toFixed(2), max: +ms[ms.length - 1].toFixed(1) })); assert.ok(done > 300, 'strokes that did something: ' + done); assert.ok(most >= 5); assert.ok(ms[Math.floor(ms.length * 0.95)] < 12, 'slow: ' + ms[Math.floor(ms.length * 0.95)]);
});
