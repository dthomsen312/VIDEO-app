// The hand over a drawn house (parts/planhand.js, docs/blueprint.md part C): what a press, a drag and a key do to the plan. No page needed.
// `node --test tests/unit/planhand.test.mjs`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = ['plan', 'planhand'].map(f => fs.readFileSync(new URL('../../parts/' + f + '.js', import.meta.url), 'utf8')).join('\n');
const { PLH, plhNew, plhAct, plhAim, plhDown, plhUp, plhDrop, plhUndo, plhRedo, plhStorey, plhWheel, plhPick, plhTool, plhWalk, plnNew, plnCan, plnDo, plnWork, plnBook, plnClean } = new Function(src + '\nreturn { PLH, plhNew, plhAct, plhAim, plhDown, plhUp, plhDrop, plhUndo, plhRedo, plhStorey, plhWheel, plhPick, plhTool, plhWalk, plnNew, plnCan, plnDo, plnWork, plnBook, plnClean };')();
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

test('before a doorway nothing stands, on neither side; a door finds its place beside what stands there', () => {
  const H = hand(); H.size = k => ({ bed: [1.1, 2.1], table: [1.8, 0.8], chest: [1.1, 0.6], rug: [1.6, 1.2, true] })[k]; tool(H, 'room'); drag(H, [2, 2], [6, 8]); drag(H, [6, 2], [10, 8]); tool(H, 'open', 'd'); assert.equal(click(H, 4, 8), null); assert.equal(click(H, 6, 5), null); tool(H, 'thing', 'table');
  assert.equal(click(H, 4, 7.4)[0], 'Blocked', 'not before the street door'); assert.equal(click(H, 5.4, 5)[0], 'Blocked', 'nor before the one within'); assert.equal(click(H, 6.8, 5)[0], 'Blocked', 'nor behind it'); assert.equal(H.p.f.length, 0); assert.equal(click(H, 4, 3), null, 'at the other end of the room it may'); tool(H, 'thing', 'rug'); assert.equal(click(H, 4, 7.2), null, 'a rug lies there');
  tool(H, 'thing', 'chest'); assert.equal(click(H, 8, 7.8), null); tool(H, 'open', 'd'); assert.equal(click(H, 8, 8), null); const o = opens(H).at(-1); assert.ok(Math.abs(o[1] * 0.25 - 8) > 0.99, 'not behind the chest: ' + J(o)); tool(H, 'open', 'w'); click(H, 4, 2); assert.deepEqual(opens(H).at(-1).slice(0, 3), [0, 16, 8], 'a window minds none of it');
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

// ---- walking through a house that is only drawn ----
const walk = (W, me, dx, dz, secs = 1) => { for (let i = 0; i < secs * 60; i++) plhWalk(W, me, dx * 4 / 60, dz * 4 / 60); return me; };
test('one walks in by the door and through the rooms, never through a wall, a window or a corner', () => {
  const H = hand(); tool(H, 'room'); drag(H, [4, 4], [10, 9]); drag(H, [10, 4], [14, 9]); tool(H, 'open', 'd'); click(H, 7, 9); click(H, 10, 6.5); tool(H, 'open', 'w'); click(H, 5, 9); const W = plnWork(H.p), d = H.p.s[0].o.find(o => o[0] === 0 && o[3] === 'd'), x = d[1] * 0.25;
  let me = walk(W, { x, z: 11, y: 0 }, 0, -1, 1.2); assert.ok(me.z < 8 && me.z > 4.3 && me.y === 0, 'in by the door ' + J(me)); me = walk(W, me, 0, -1, 2); assert.ok(me.z > 4.35 && me.z < 4.6, 'the far wall holds ' + J(me));
  me = walk(W, { x: 5, z: 11, y: 0 }, 0, -1, 2); assert.ok(me.z > 9.3, 'a window lets nobody through ' + J(me)); me = walk(W, { x: x + 0.3, z: 11, y: 0 }, 0, -1, 2); assert.ok(me.z < 8, 'a little beside its middle one slips in ' + J(me)); me = walk(W, { x: x + 1.2, z: 11, y: 0 }, 0, -1, 2); assert.ok(me.z > 9.3, 'beside the door is wall');
  me = walk(W, { x: 7, z: 6.5, y: 0 }, 1, 0, 2); assert.ok(me.x > 11.5 && me.x < 13.8, 'into the next room ' + J(me)); me = walk(W, { x: 2, z: 2, y: 0 }, 0.7, 0.7, 3); assert.ok(me.x < 4 || me.z < 4, 'a corner holds too ' + J(me));
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5; for (let n = 0; n < 40; n++) { me = { x: 7, z: 6, y: 0 }; let out = false; for (let i = 0; i < 50; i++) { const a = r() * 6.3, was = [me.x, me.z]; walk(W, me, Math.cos(a), Math.sin(a), 0.25); const inside = me.x > 4 && me.x < 14 && me.z > 4 && me.z < 9, was2 = was[0] > 4 && was[0] < 14 && was[1] > 4 && was[1] < 9; if (inside !== was2) assert.ok(Math.abs(me.x - x) < 1.4 && Math.abs(me.z - 9) < 1.2, 'in and out by the door only ' + J([was, me])); } }
});
test('up the stair and down again; over the rail of the floor above one does not fall, out of the house one does not step', () => {
  const H = hand(plnBook().tavern), W = plnWork(H.p), st = W.stairs[0], D = [[0, -1], [1, 0], [0, 1], [-1, 0]][st.turn]; assert.ok(st, 'the tavern has a stair'); const me = { x: st.foot[0] - D[0] * 0.3, z: st.foot[1] - D[1] * 0.3, y: 0 }; walk(W, me, D[0], D[1], 1.5); assert.ok(Math.abs(me.y - 3) < 0.05, 'on the floor above ' + J(me) + J(st));
  walk(W, me, -D[0], -D[1], 1.6); assert.ok(me.y < 0.05, 'and down ' + J(me)); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = W.rooms.find(q => q.s === 1), m = { x: u.mx, z: u.mz, y: 3 }; walk(W, m, x, z, 6); assert.ok(m.y > 2.9 || W.stairs.some(q => m.x > q.r[0] * 0.5 - 0.4 && m.x < (q.r[0] + q.r[2]) * 0.5 + 0.4 && m.z > q.r[1] * 0.5 - 0.4 && m.z < (q.r[1] + q.r[3]) * 0.5 + 0.4), 'up here the walls hold ' + J([x, z, m])); }
});

// ---- where a thing goes: on the floor, flat on it, on a wall, on a piece with a top, from a beam ----
const SZ = { bed: [1.1, 1.95, 0, 1, 0, 0.62], table: [1.8, 0.72, 0, 0.77, 0, 0.77], chest: [0.8, 0.44, 0, 0.53, 0, 0.53], shelves: [1.3, 0.42, 0, 1.95, 0, 0], rug: [1, 1.5, 1, 0.02, 0, 0], picture: [1, 0.05, 2, 0.8, 1.2, 0], hanging: [2.4, 0.08, 2, 2.2, 0.3, 0], candle: [0.1, 0.1, 3, 0.33, 0, 0], jug: [0.16, 0.16, 3, 0.31, 0, 0], crown: [0.9, 1, 4, 1, 1.62, 0] };
const furnish = () => { const H = hand(); H.size = k => SZ[k] || [1, 0.6]; tool(H, 'room'); drag(H, [2, 2], [8, 7]); return H; }, kinds = H => H.p.f.map(f => f[1]).sort().join(' '), f0 = (H, k) => H.p.f.find(f => f[1] === k), word = (H, x, z) => { at(H, x, z); const a = plhAct(H); return a && a.no ? a.no[0] : a && a.q ? '' : null; };

test('a picture hangs on the wall: over a chest, not over tall shelves, not before a window, not in the middle of the room', () => {
  const H = furnish(); tool(H, 'open', 'w'); assert.equal(click(H, 5, 2), null); tool(H, 'thing', 'shelves'); assert.equal(click(H, 3, 2.3), null); tool(H, 'thing', 'chest'); assert.equal(click(H, 7, 2.3), null); tool(H, 'thing', 'picture');
  assert.equal(click(H, 7, 2.4), null); const p = f0(H, 'picture'); assert.equal(p[4], 0, 'its face to the room'); assert.ok(p[3] * 0.25 < 2.4, 'at the wall: ' + J(p)); assert.equal(word(H, 5, 4.5), 'No wall'); assert.equal(word(H, 3, 2.3), 'Taken', 'the shelves stand there'); assert.equal(word(H, 7, 2.3), 'Taken', 'another picture hangs there');
  at(H, 5, 2.3); const a = plhAct(H); assert.ok(a.no || Math.abs(a.acts.at(-1)[3] * 0.25 - 5) > 0.9, 'it makes room for the window: ' + J(a.no || a.acts)); assert.equal(click(H, 7.8, 4.5), null); assert.equal(H.p.f.filter(f => f[1] === 'picture')[1][4], 18, 'on the east wall it looks west');
  tool(H, 'thing', 'chest'); assert.equal(click(H, 7.7, 4.5), null, 'a chest goes under it'); tool(H, 'thing', 'shelves'); H.at = [0, 0]; plhUndo(H); assert.equal(word(H, 7.7, 4.5), 'Taken', 'tall shelves do not');
});

test('no window is cut where a hanging hangs, and none hangs on a wall one sees over', () => {
  const H = furnish(); tool(H, 'thing', 'hanging'); assert.equal(click(H, 5, 2.3), null); tool(H, 'open', 'w'); at(H, 5, 2); const a = plhAct(H); assert.ok(a.no || Math.abs(a.acts.at(-1)[3] * 0.25 - 5) > 1.5, J(a.no || a.acts)); tool(H, 'wall', 'w'); assert.equal(drag(H, [8, 5], [2, 5]), null); tool(H, 'wall', 'h'); assert.equal(click(H, 6, 5), null); assert.equal(H.p.s[0].e[0][4], 'h'); tool(H, 'thing', 'picture'); assert.equal(word(H, 6, 5.1), 'No wall'); assert.equal(word(H, 6, 6.9), 'No wall' === word(H, 6, 5.1) ? '' : 'x', 'but the house’s own wall will do');
});

test('a candle stands on a table, moves with it, turns with it and goes away with it; on the bare floor it does not stand', () => {
  const H = furnish(); tool(H, 'thing', 'candle'); assert.equal(word(H, 5, 5), 'In the air'); tool(H, 'thing', 'table'); assert.equal(click(H, 4, 4.5), null); tool(H, 'thing', 'candle'); assert.equal(click(H, 4.5, 4.5), null); assert.equal(word(H, 4.5, 4.5), 'Taken'); tool(H, 'thing', 'jug'); assert.equal(click(H, 3.5, 4.5), null); assert.equal(kinds(H), 'candle jug table');
  const d = k => { const a = f0(H, k), t = f0(H, 'table'); return [(a[2] - t[2]) * 0.25, (a[3] - t[3]) * 0.25]; }, d0 = d('candle'), n = H.back.length; tool(H, 'thing', 'table'); assert.equal(drag(H, [4, 4.5], [6, 5.5]), null); assert.equal(kinds(H), 'candle jug table'); assert.deepEqual(d('candle'), d0, 'the candle came along'); assert.equal(H.back.length, n + 1, 'one step back');
  const t = f0(H, 'table'); assert.equal(click(H, t[2] * 0.25, t[3] * 0.25 + 0.25, { x: true }), null); assert.equal(kinds(H), ''); plhUndo(H); assert.equal(kinds(H), 'candle jug table'); const c = f0(H, 'candle'); assert.equal(click(H, c[2] * 0.25, c[3] * 0.25, { x: true }), null); assert.equal(kinds(H), 'jug table', 'what lies on top first');
  tool(H, 'thing', 'candle'); tool(H, 'thing', 'shelves'); assert.equal(click(H, 3, 2.3), null); tool(H, 'thing', 'candle'); assert.equal(word(H, 3, 2.3), 'In the air', 'the shelves have no top to stand it on');
});

test('a crown of candles hangs over the table; a rug lies under it', () => {
  const H = furnish(); tool(H, 'thing', 'table'); click(H, 5, 4.5); tool(H, 'thing', 'crown'); assert.equal(click(H, 5, 4.5), null); assert.equal(word(H, 5.2, 4.5), 'Taken'); tool(H, 'thing', 'rug'); assert.equal(click(H, 5, 4.5), null); assert.equal(kinds(H), 'crown rug table'); tool(H, 'thing', 'shelves'); H.spin = 0; assert.equal(word(H, 5, 4.9), 'Taken');
});
