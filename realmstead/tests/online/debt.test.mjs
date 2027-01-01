// The bank's men in a shared world (edits241, parts/debt.js). A friend's loan runs on the friend's own page; the men who come for it are the host's, as all people
// are, and hunt the friend alone: both pages see the same ones, they reach the friend and strike, the host can fight them off, and the friend pays one of them and is
// rid of them on both pages. When they kill the friend it is the friend's purse and savings they take, and the host's stay.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/debt.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B;
const men = p => ev(p, () => realmstead.mobs.filter(m => m.collector && !m.dead && m.off === undefined).map(m => [m.debt || '', !!m.elite, Math.round(Math.hypot(m.x - realmstead.player.x, m.z - realmstead.player.z)), m.id]));
// a page's own seconds, not the clock on the wall
const secs = async (p, n) => { const t = await ev(p, () => __E('simT')); await until(p, ([t, n]) => __E('simT') > t + n, { arg: [t, n], timeout: 120000 }); };
const lend = (p, n) => ev(p, n => { const E = __E, C = E('colony'); C.loan = null; C.badCredit = 0; C.bank = 0; E('bankDo')('loan', n); E('inv').coins = 0; C.loan.due = realmstead.time - 0.001; window.__hit = 0; window.__why = ''; E('hurtPlayer=function(d,c){ if(/bank/i.test(c)){ window.__hit+=d; window.__why=c; } }'); return C.loan.owe; }, n);

before(async () => { P = await openPair(8838); ({ A, B } = P);
  // the friend stands on open ground away from the fires, and both keep their health
  await ev(B, () => { const f = window.__fire; for (let d = 60; d < 200; d += 10) for (let a = 0; a < 6.28; a += 0.3) { const x = f.x + Math.cos(a) * d, z = f.z + Math.sin(a) * d; let ok = true; for (let b = 0; b < 6.28 && ok; b += 0.5) for (const r of [0, 12, 26]) { const u = x + Math.cos(b) * r, v = z + Math.sin(b) * r; if (realmstead.groundAt(u, v) < 1 || __E('slopeAt')(u, v) > 0.45) { ok = false; break; } } if (ok && !__E('cityOf')(x, z, 60)) { __S.put(x, z); return true; } } return false; }); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a friend’s overdue loan brings three men of the bank, the same on both pages, and they want the friend alone', T, async () => {
  const owe = await lend(B, 100); assert.equal(owe, 115);
  await until(A, () => realmstead.mobs.filter(m => m.collector && !m.dead).length === 3, { timeout: 60000 }); await until(B, () => realmstead.mobs.filter(m => m.collector && !m.dead).length === 3, { timeout: 60000 });
  const [a, b] = [await men(A), await men(B)]; console.log(J([a, b])); assert.deepEqual(a.map(m => m[3]).sort(), b.map(m => m[3]).sort(), 'the same men'); assert.ok(a.every(m => m[0] === P.uB) && b.every(m => m[0] === P.uB), 'after the friend'); assert.equal(a.filter(m => m[1]).length, 1); assert.equal(b.filter(m => m[1]).length, 1, 'one leads');
  await until(B, () => window.__hit > 20, { timeout: 120000 }); const r = [await ev(A, () => window.__hit || 0), await ev(B, () => [window.__hit, window.__why, document.getElementById('owechip') && document.getElementById('owechip').textContent])]; console.log(J(r)); assert.match(r[1][1], /bank/); assert.match(r[1][2], /127/, 'the sum on the friend’s screen'); assert.equal(r[0], 0, 'not the host');
  const host = await ev(A, () => { const c = document.getElementById('owechip'); return !c || c.hidden; }); assert.ok(host, 'nothing of it on the host’s screen');
});

test('the host strikes one down: the friend’s page counts two; the friend pays another and they go, on both pages', T, async () => {
  await ev(A, () => { const m = realmstead.mobs.find(m => m.collector && !m.dead && !m.elite); __E('hurtMob')(m, 9999, true); }); await until(B, () => __E('colony').loan.n === 2, { timeout: 30000 });
  await secs(B, 14); assert.equal((await men(A)).length, 2, 'and nobody takes his place');
  const r = await ev(B, () => { const E = __E, L = E('colony').loan, acts = []; E('inv').coins = L.owe + 7; E('dbtActs')(acts); const q = acts.length; if (q) acts[0].run(); return { q, label: q && acts[0].label, loan: !!E('colony').loan, coins: E('inv').coins }; }); console.log(J(r)); assert.ok(r.q >= 1, 'E at one of them'); assert.ok(!r.loan && r.coins === 7, 'paid, to the coin');
  await until(A, u => !realmstead.mobs.some(m => m.debt === u && !m.dead), { arg: P.uB, timeout: 30000 }); await ev(B, () => { window.__hit = 0; }); await secs(B, 12); assert.equal(await ev(B, () => window.__hit), 0, 'no blow after that'); const left = [(await men(A)).length, (await men(B)).filter(m => m[0]).length]; assert.deepEqual(left, [0, 0]);
});

test('if they kill the friend it is the friend’s money they take; the host’s stays', T, async () => {
  await ev(A, () => { __E('inv').coins = 500; __E('colony').bank = 300; }); await lend(B, 50);
  await until(B, () => window.__hit > 5, { timeout: 120000 }); const r = await ev(B, () => { const E = __E; E('inv').coins = 60; E('colony').bank = 25; E('die')('The bank’s men cut you down.', { k: 'bank' }); return { coins: E('inv').coins, bank: E('colony').bank, loan: !!E('colony').loan, why: document.getElementById('death-why').textContent }; }); console.log(J(r)); assert.ok(r.coins === 0 && r.bank === 0 && !r.loan); assert.match(r.why, /85/);
  await until(A, u => !realmstead.mobs.some(m => m.debt === u && !m.dead), { arg: P.uB, timeout: 30000 }); const h = await ev(A, () => [__E('inv').coins >= 500, __E('colony').bank]); assert.deepEqual(h, [true, 300]); await ev(B, () => { __E('respawn')(); });
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
