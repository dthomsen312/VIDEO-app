// The land shaped by hand in a shared world (edits245, parts/spade.js). A friend digs: the same ground is as much lower on both pages, one dirt a stroke in the
// friend's bag and none in the host's; fresh earth is bare on both. The friend lays it down again beside it: the same heap on both. What the host digs, the friend
// has too. Nobody digs in another's land. A tree's stump the friend takes out with the shovel is gone on both pages, and no tree grows there again on either.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/toolwork.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';
import { MORE } from '../play/spadehelp.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B, L;
// a place as a page has it: the height of the ground in the middle and round it, how bare it is, how many of the land's points are changed near it
const land = (p, [x, z]) => ev(p, ([x, z]) => { const E = __E, R = realmstead, G = [+R.groundAt(x, z).toFixed(3)]; for (let a = 0; a < 6.28; a += 0.785) for (const d of [1.5, 3, 5]) G.push(+R.groundAt(x + Math.cos(a) * d, z + Math.sin(a) * d).toFixed(3)); let n = 0; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (E('terra').get(E('gk')(Math.round(x / 2) + i, Math.round(z / 2) + j))) n++; return { G, bare: +E('trodAt')(x, z).toFixed(2), n, dirt: E('inv').earth || 0, r: E('trodAt')(x, z) }; }, [x, z]);
const same = (a, b) => a.G.every((h, i) => Math.abs(h - b.G[i]) < 0.02);
// so many strokes of that page's player at a place, a little apart in time as a hand makes them
const strokes = async (p, at, n, right) => { for (let i = 0; i < n; i++) { await ev(p, ([x, z, i, right]) => { const S = __S, P = realmstead.player; S.tool('shovel'); S.put(x + Math.sin(i * 2.4) * 2.8, z + Math.cos(i * 2.4) * 2.8); S.look(x, z); }, [...at, i, right]); await sleep(120); await ev(p, r => { realmstead.player.cd = 0; __E('mouBlow')(r); }, !!right); await sleep(160); } };

before(async () => { P = await openPair(8844); ({ A, B } = P); for (const p of [A, B]) { await p.evaluate(MORE); await ev(p, () => { __S.fp(true); }); }
  L = await ev(B, () => { const S = __S, E = __E; S.calm(); return S.open(3, 7, 22, 30).map(q => [q.x, q.z]); }); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a friend digs: as deep on both pages, a dirt a stroke into the friend’s bag alone, bare earth on both', T, async () => {
  assert.ok(L.length >= 2, 'open land near the friend ' + J(L)); const [a0, b0] = [await land(A, L[0]), await land(B, L[0])]; assert.ok(same(a0, b0), 'the same land to begin with');
  await strokes(B, L[0], 8); await sleep(2500); const [a, b] = [await land(A, L[0]), await land(B, L[0])]; console.log(J([a0.G[0], a, b.G[0], b.dirt - b0.dirt, b.bare]));
  assert.ok(a0.G[0] - a.G[0] > 0.6, 'a hole on the host’s page ' + J([a0.G[0], a.G[0]])); assert.ok(same(a, b), 'the same hole ' + J([a.G, b.G])); assert.equal(b.dirt - b0.dirt, 8, 'a dirt a stroke'); assert.equal(a.dirt, a0.dirt, 'none for the host'); assert.ok(a.bare > 0.9 && b.bare > 0.9, 'bare earth on both ' + J([a.bare, b.bare]));
});

test('the friend lays it down again beside it: the same heap on both pages; what the host digs the friend has too', T, async () => {
  const at = [L[0][0] + 9, L[0][1]], far = [L[1][0], L[1][1]]; const [a0, b0] = [await land(A, at), await land(B, at)]; await strokes(B, at, 8, true); await sleep(2500); const [a, b] = [await land(A, at), await land(B, at)];
  assert.ok(a.G[0] - a0.G[0] > 0.5, 'a heap on the host’s page ' + J([a0.G[0], a.G[0]])); assert.ok(same(a, b), 'the same heap ' + J([a.G, b.G])); assert.equal(b0.dirt - b.dirt, 8);
  const [c0] = [await land(B, far)]; await ev(A, () => { __S.calm(); }); await strokes(A, far, 6); await sleep(2500); const [c, d] = [await land(A, far), await land(B, far)]; console.log(J([a0.G[0], a.G[0], c0.G[0], c.G[0], d.G[0], d.bare])); assert.ok(c0.G[0] - d.G[0] > 0.4, 'the host’s hole on the friend’s page ' + J([c0.G[0], d.G[0]])); assert.ok(same(c, d)); assert.ok(d.bare > 0.9, 'bare there too ' + d.bare);
});

test('nobody digs in another’s land: a word, and the ground stays', T, async () => {
  const at = await ev(A, () => { const f = window.__fire; for (let d = 9; d < 24; d += 2) for (let a = 0; a < 6.28; a += 0.5) { const x = f.x + Math.cos(a) * d, z = f.z + Math.sin(a) * d; if (__E('ownerAt')(x, z) === realmstead.player.fac && realmstead.slopeAt(x, z) < 0.2 && !__E('structFootAt')(x, z, 3)) return [x, z]; } return null; }); assert.ok(at, 'a spot in the host’s land'); const a0 = await land(A, at), b0 = await land(B, at);
  const say = await ev(B, ([x, z]) => { const S = __S; S.tool('shovel'); S.at(x, z); __E('floats').length = 0; realmstead.player.cd = 0; __E('mouBlow')(false); return S.says(); }, at); await sleep(1500); const [a, b] = [await land(A, at), await land(B, at)]; console.log(J([say, b0.dirt, b.dirt])); assert.match(say[0] || '', /belongs/); assert.deepEqual([a.n, b.n, b.dirt], [a0.n, b0.n, b0.dirt]);
});

test('a stump the friend takes out with the shovel is gone on both pages and no tree grows there again on either', T, async () => {
  const o = await ev(B, () => { const E = __E, R = realmstead; for (let d = 20; d < 400; d += 8) for (let a = 0; a < 30; a++) { const x = window.__fire.x + Math.cos(a) * d, z = window.__fire.z + Math.sin(a) * d; for (const t of R.objsNear(x, z, 6)) if (t.alive && E('isWoody')(t.t) && E('hasTrunk')(t) && !t.giant && R.slopeAt(t.x, t.z) < 0.25 && !R.cityOf(t.x, t.z, 10) && (!E('ownerAt')(t.x, t.z) || E('ownerAt')(t.x, t.z) === R.player.fac)) { window.__o = t; return [t.x, t.z, t.c.cx, t.c.cz, t.c.objs.indexOf(t)]; } } return null; }); assert.ok(o, 'a tree');
  const has = p => ev(p, ([x, z, cx, cz, i]) => { const c = realmstead.chunkAt(cx, cz), t = c.objs[i]; return { off: +Math.hypot(t.x - x, t.z - z).toFixed(2), alive: t.alive, gone: !!t.cleared }; }, o);
  await ev(B, () => { const S = __S, E = __E, o = window.__o; S.put(o.x, o.z + 2.2); S.tool('hatchet'); for (let i = 0; i < 40 && o.alive; i++) { realmstead.player.cd = 0; E('gather')(o); } }); await sleep(1500); const f = [await has(A), await has(B)]; assert.ok(f.every(q => q.off < 0.1 && !q.alive && !q.gone), 'felled on both ' + J(f));
  await ev(A, ([x, z]) => { __S.put(x + 6, z); }, o); await sleep(1500);
  const n = await ev(B, async () => { const S = __S, E = __E, o = window.__o; S.tool('shovel'); E('STUMP').t = 0; E('STUMP').k = ''; E('stumpTick')(0); let n = 0; for (; n < 6 && E('mouOf')(o); n++) E('mouPry')(E('mouOf')(o)); return n; }); await sleep(1500); const g = [await has(A), await has(B)]; console.log(J([o, f, n, g])); assert.equal(n, 3, 'three strokes'); assert.ok(g.every(q => !q.alive && q.gone), 'gone on both ' + J(g));
  const later = []; for (const p of [A, B]) later.push(await ev(p, ([x, z, cx, cz, i]) => { const R = realmstead, E = __E, t = R.time; R.setTime(t + 40); E('respawnTick')(); const a = R.chunkAt(cx, cz).objs[i].alive; R.setTime(t); return a; }, o)); assert.deepEqual(later, [false, false], 'nothing grows there again');
});

test('plants the friend digs away far from the host are gone for the host too, when they come there', T, async () => {
  const o = await ev(B, async () => { const E = __E, R = realmstead, S = __S, f = window.__fire; for (let d = 1100; d < 2400; d += 24) for (let a = 0; a < 20; a++) { const x = f.x + Math.cos(a) * d, z = f.z + Math.sin(a) * d; if (R.groundAt(x, z) < 3 || R.cityOf(x, z, 40) || E('ownerAt')(x, z)) continue; for (const t of R.objsNear(x, z, 9)) if (t.alive && !t.cleared && !t.ore && !(E('OBJ')[t.t].col > 0) && !E('isWoody')(t.t) && t.t !== E('CLAY') && R.slopeAt(t.x, t.z) < 0.25 && !E('mouRock')(t.x, t.z) && !R.onRoad(t.x, t.z, 8)) { window.__o = t; S.put(t.x, t.z + 3); return [t.x, t.z, t.c.cx, t.c.cz, t.c.objs.indexOf(t), t.t]; } } return null; }); assert.ok(o, 'a plant far off'); await ev(B, () => { __S.calm(); });
  const far = await ev(A, ([x, z]) => Math.round(Math.hypot(realmstead.player.x - x, realmstead.player.z - z)), o), has = p => ev(p, ([x, z, cx, cz, i]) => { const c = realmstead.chunkAt(cx, cz), t = c.objs && c.objs[i]; return t ? [t.alive, !!t.cleared] : null; }, o), made = await ev(A, ([x, z, cx, cz]) => { const c = __E('chunks').get(__E('ck')(cx, cz)); return !!(c && c.objs); }, o);
  await strokes(B, [o[0], o[1]], 3); await sleep(2500); const b = await has(B); await ev(A, ([x, z]) => { __S.put(x + 6, z); __pump(30, 16.7); }, o); await sleep(1500); const a = await has(A); console.log(J([o, far, made, b, a])); assert.ok(far > 300 && !made, 'the host is far from there ' + J([far, made])); assert.deepEqual(b, [false, true], 'gone for the friend'); assert.deepEqual(a, [false, true], 'gone for the host');
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
