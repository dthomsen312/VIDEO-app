// What a realm's wall is made of, in a shared world (edits233, parts/walls2.js). A friend's fire becomes a Town Square: its wall is timber on both pages. They
// order it in stone: they alone pay, it goes up on both pages at the same pace and stands in stone on both, and holds as much. Nobody orders another realm's.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/walls2.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B, RA, RB;
const raise = async (p, f) => { await ev(p, f => { const R = realmstead, t = R.towers.find(t => t.fac === f), N = R.TIERS[t.tier + 1]; for (const c in N.cost) R.give(c, N.cost[c]); R.upgradeTower(t); }, f); for (const q of [A, B]) await until(q, f => { const t = realmstead.towers.find(t => t.fac === f); return !!t && t.tier === 3 && !!t.open; }, { arg: f, timeout: 40000 }); };
// what a page knows of a realm's wall: its make, the work on it, what it bears; and, where its pieces are laid out, the makes they are drawn in
const wall = (p, f) => ev(p, f => { const E = __E, R = realmstead, t = R.towers.find(t => t.fac === f), c = {}; E('rebuildWalls')(); E('wallCull')(); E('swrAll')(); E('wallCull')(); for (const q of E('SWR').N) if (q.fi === t && q.sj === 0) c[q.mk] = (c[q.mk] || 0) + 1; return { mk: t.wmk || 0, next: t.wnx || 0, left: Math.round(t.wsec || 0), hold: E('swrHold')(t), drawn: c }; }, f);
const goods = p => ev(p, () => { const I = __E('inv'); return ['wood', 'stone', 'iron', 'steel'].map(k => I[k] || 0); });

before(async () => { P = await openPair(8850); ({ A, B, RA, RB } = P); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a friend’s fire becomes a Town Square: its wall is timber on both pages', T, async () => {
  await raise(B, RB); for (const p of [A, B]) await until(p, f => realmstead.towers.find(t => t.fac === f).wmk === 1, { arg: RB, timeout: 30000 }); await sleep(1000);
  const a = await wall(A, RB), b = await wall(B, RB); console.log(J([a, b])); for (const q of [a, b]) { assert.deepEqual([q.mk, q.next], [1, 0], J(q)); assert.deepEqual(Object.keys(q.drawn), ['1'], 'drawn in timber ' + J(q)); assert.ok(q.drawn[1] > 60, 'all round ' + J(q)); } assert.equal(a.hold, b.hold);
});

test('they order it in stone: they alone pay, it goes up on both pages at the same pace and then stands in stone on both', T, async () => {
  await ev(B, () => { for (const k of ['wood', 'stone', 'iron', 'steel']) realmstead.give(k, 400); }); const a0 = await goods(A), b0 = await goods(B);
  const c = await ev(B, f => { const E = __E, t = realmstead.towers.find(t => t.fac === f), P = realmstead.player; P.x = t.x + 6; P.z = t.z + 6; P.y = realmstead.groundAt(P.x, P.z); const c = E('swrCost')(t, 2); E('swrPress')(2); return c; }, RB);
  for (const p of [A, B]) await until(p, f => realmstead.towers.find(t => t.fac === f).wnx === 2, { arg: RB, timeout: 30000 });
  const a1 = await goods(A), b1 = await goods(B); console.log(J([c, a0, a1, b0, b1])); assert.ok(b0[1] - b1[1] >= c.stone - 2 && b0[1] - b1[1] <= c.stone + 2, 'the friend paid ' + J([c, b0, b1])); assert.ok(a1[1] >= a0[1], 'the host did not ' + J([a0, a1]));
  await sleep(9000); const m = [await wall(A, RB), await wall(B, RB)]; console.log(J(m)); for (const q of m) assert.deepEqual([q.mk, q.next], [1, 2], 'at work ' + J(q)); assert.ok(Math.abs(m[0].left - m[1].left) <= 20, 'as far on both pages ' + J(m));
  // (the rest of the work at once)
  await ev(A, f => { realmstead.towers.find(t => t.fac === f).wsec = 0.5; }, RB); for (const p of [A, B]) await until(p, f => { const t = realmstead.towers.find(t => t.fac === f); return t.wmk === 2 && !t.wnx; }, { arg: RB, timeout: 40000 }); await sleep(1000);
  const e = [await wall(A, RB), await wall(B, RB)]; console.log(J(e)); for (const q of e) { assert.deepEqual([q.mk, q.next, q.left], [2, 0, 0], J(q)); assert.deepEqual(Object.keys(q.drawn), ['2'], 'drawn in stone ' + J(q)); assert.equal(q.hold, 1); }
});

test('nobody orders another realm’s wall, nor two at once', T, async () => {
  await raise(A, RA); for (const p of [A, B]) await until(p, f => realmstead.towers.find(t => t.fac === f).wmk === 1, { arg: RA, timeout: 30000 });
  await ev(B, f => { const t = realmstead.towers.find(t => t.fac === f), net = __E('net'); net.req({ op: 'wall', id: t.id, m: 3 }); net.req({ op: 'wall', id: t.id, m: 3, fac: f }); }, RA); await sleep(4000); const a = await wall(A, RA); assert.deepEqual([a.mk, a.next], [1, 0], 'the host’s stays as it is ' + J(a));
  await ev(B, f => { const t = realmstead.towers.find(t => t.fac === f), net = __E('net'); net.req({ op: 'wall', id: t.id, m: 3 }); net.req({ op: 'wall', id: t.id, m: 1 }); }, RB); await sleep(4000); const b = await wall(A, RB); assert.deepEqual([b.mk, b.next], [2, 3], 'the first order counts ' + J(b));
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
