// Builders raise what you set down, in a shared world (edits224, parts/raise.js). A friend marks out a butcher's: on both pages it is a building site in the
// same place, and it rises on both alike: two builders, whom the host moves, hammer at it with hammers in their hands on the friend's page too. The friend
// hammers along: the host counts it, and sees the hammer in their hand. When it stands it is the friend's shop. The host's own can be helped along by the
// friend as well. If the host leaves, whoever takes over builds on.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/raise.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep, closePlayer } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B, RB, uA, uB, AT;
// what a page shows of a site at a place: its kind, how far it is, what is drawn, who works there and with what
const site = (p, at) => ev(p, ([x, z]) => { const E = __E, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05); if (!s) return null; const M = E('mobs').filter(m => !m.dead && m.kind === 'villager' && Math.hypot(m.x - x, m.z - z) < 9 && (m.bld === s.id || m.jobId === s.id)); return { type: s.type, face: s.face, f: s.rn ? +(1 - s.rz / s.rn).toFixed(3) : null, k: s.rg && s.rg.U ? s.rg.k / s.rg.U.length : null, men: M.length, hammers: M.filter(m => m.toolMesh && m.toolMesh.parent).length, id: s.id }; }, at);

// a page's own seconds of play (these pages are pumped, slower than the clock on the wall)
const sim = p => ev(p, () => __E('simT'));

before(async () => { P = await openPair(8826, { raise: true }); ({ A, B, RB, uA, uB } = P); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a friend marks out a butcher’s: a building site on both pages, and it rises on both alike under two builders’ hammers', T, async () => {
  const r = await ev(B, () => { const S = __S, E = __E, R = realmstead, I = E('inv'), L = S.lots(13)[0] || S.lots(10)[0]; if (!L) return { none: 1 }; S.fp(true); const c0 = I.coins, q = S.set('s_butcher', L.x, L.z, 40); return { p: q.p, paid: c0 - I.coins }; });
  assert.ok(!r.none && r.p.ok, 'open land for it: ' + J(r)); assert.equal(r.paid, 55, 'its coins, once'); AT = [r.p.x, r.p.z];
  for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => s.type === '~s_butcher' && s.rg && s.rg.U && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: AT, timeout: 30000 });
  assert.equal(await ev(A, () => Object.keys(__E('SHOPS')).length), 0, 'nobody’s shop yet');
  const seen = []; let men = 0; for (let i = 0; i < 90 && !(men >= 10 && seen.length > 12 && seen[seen.length - 1][5] - seen[seen.length - 11][5] > 0 && seen[seen.length - 1][0] > 0.09); i++) { await sleep(1500); const [a, b, t] = await Promise.all([site(A, AT), site(B, AT), sim(A)]); if (!a || !b) break; seen.push([a.f, b.f, a.men, b.men, b.hammers, +t.toFixed(1)]); if (b.men === 2 && b.hammers === 2) men++; }
  console.log(J(seen)); assert.ok(seen.length > 12, 'some minutes’ work ' + seen.length); assert.ok(seen.every(q => Math.abs(q[0] - q[1]) < 0.035), 'as far on both pages'); for (let i = 1; i < seen.length; i++) assert.ok(seen[i][1] >= seen[i - 1][1] - 0.001, 'never back on the friend’s page ' + J([seen[i - 1], seen[i]])); assert.ok(men >= 6, 'two with hammers, seen by the friend ' + men); const v = seen[seen.length - 1], u = seen.find(q => q[0] >= v[0] - 0.05 && q[2] === 2), rate = u && (v[0] - u[0]) * 300 / (v[5] - u[5]); assert.ok(rate > 1.2 && rate < 2.4 && v[0] > u[0] + 0.02, 'it rises, two builders’ work for each second the host plays: ' + J([rate, u, v]));   // (over the last twentieth of the building: before, they are still on their way)
});

test('the friend hammers along: three builders’ work more by the host’s count, a hammer in their hand on the host’s page; then it is their shop', T, async () => {
  const t0 = await site(A, AT); assert.ok(t0 && t0.f < 0.7, J(t0));
  const e = await ev(B, ([x, z]) => { const S = __S, E = __E, R = realmstead, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05), c = Math.cos(s.face), n = Math.sin(s.face), d = E('BSIZE').s_butcher[0] / 2 + 1.5; S.put(s.x + c * d, s.z - n * d); S.look(s.x, s.z); __pump(12, 16.7); const L = S.acts(); S.key('KeyE'); __pump(4, 16.7); return { L, on: R.player.rsb === s.id }; }, AT);
  assert.ok(e.on, 'E, Build: ' + J(e.L)); const w = [], sA = await sim(A), sB = await sim(B), f0 = (await site(A, AT)).f; let hand = 0; for (let i = 0; i < 6; i++) { await sleep(1500); const [q, h] = await Promise.all([site(A, AT), ev(A, u => { const a = __E('net.avatars').find ? __E('net.avatars').find(a => a.uid === u) : realmstead.mp.avByUid(u); return a ? a.tool : null; }, uB)]); if (!q || q.f === null) break; w.push([+(2 * (await sim(A) - sA) + 3 * (await sim(B) - sB)).toFixed(1), +((q.f - f0) * 300).toFixed(1)]); if (h === 'hammer') hand++; }
  const l = w[w.length - 1], rate = l[1] / l[0]; console.log(J([f0, w, rate, hand])); assert.ok(l[1] > 8 && rate > 0.72 && rate < 1.3, 'two builders’ work and three times the friend’s ' + J([l, rate])); assert.ok(hand >= 3, 'seen with the hammer ' + hand);
  for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => s.type === 's_butcher' && s.group && Math.hypot(s.x - x, s.z - z) < 0.05) && !__E('structs').some(s => s.rz !== undefined), { arg: AT, timeout: 120000 });
  const k = await ev(B, ([x, z]) => __E('shopKey')(x, z), AT); await until(B, k => !!(__E('colony').shops || {})[k], { arg: k, timeout: 20000 }); await sleep(1500);
  const o = []; for (const p of [A, B]) o.push(await ev(p, k => { const q = (__E('colony').shops || {})[k]; return [__E('SHOPS')[k], q ? q.pd : null, realmstead.player.rsb || null]; }, k)); console.log(J(o)); assert.deepEqual(o[0][0], { o: uB, lv: 1, s: 1 }); assert.equal(o[0][1], null, 'the host keeps no till of it'); assert.equal(o[1][1], 55, 'the friend does'); assert.equal(o[1][2], null, 'and lays the hammer down');
});

test('the host’s own rises on the friend’s page too, and the friend may help there', T, async () => {
  const r = await ev(A, () => { const S = __S, E = __E, L = S.lots(11)[0] || S.lots(9)[0]; if (!L) return { none: 1, alive: realmstead.player.alive }; S.rich(); S.fp(true); const q = S.set('s_cobbler', L.x, L.z, -30); return { p: q.p }; });
  assert.ok(!r.none && r.p.ok, J(r)); AT = [r.p.x, r.p.z]; await until(B, ([x, z]) => __E('structs').some(s => s.type === '~s_cobbler' && s.rg && s.rg.U && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: AT, timeout: 30000 });
  await ev(A, () => { __E('RSE').none = true; for (const m of __E('mobs')) if (m.bld) m.dead = true; }); await sleep(2500); const q0 = await site(A, AT); await sleep(4000); const q1 = await site(A, AT), idle = (q1.f - q0.f) * 300;
  const on = await ev(B, ([x, z]) => { const S = __S, E = __E, R = realmstead, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05), c = Math.cos(s.face), n = Math.sin(s.face), d = E('BSIZE').s_cobbler[0] / 2 + 1.5; S.put(s.x + c * d, s.z - n * d); S.look(s.x, s.z); __pump(12, 16.7); S.key('KeyE'); __pump(4, 16.7); return R.player.rsb === s.id; }, AT);
  assert.ok(on, 'the friend at the host’s site'); await sleep(1500); const q2 = await site(A, AT), t2 = await sim(B); await sleep(8000); const q3 = await site(A, AT), rate = (q3.f - q2.f) * 300 / (await sim(B) - t2); console.log(J([idle, rate])); assert.ok(idle < 0.5, 'nobody there: nothing happens ' + idle); assert.ok(rate > 2 && rate < 4.4, 'the friend’s work counts ' + rate);
  await ev(B, () => { __E('rseStop')(); }); await ev(A, () => { __E('RSE').none = false; });
});

test('the host leaves: whoever takes over builds on, and it is finished', T, async () => {
  const own = f => ev(B, f => __E('mobs').filter(m => m.kind === 'villager' && !m.dead && m.fac === f && !m.bhire && !m.managed).length, f), n0 = await own(P.RA), a = await site(B, AT); await sleep(21000); await closePlayer(A); P.A = null; await until(B, () => realmstead.net.isHost, { timeout: 90000 });
  const b = await site(B, AT); const n1 = await own(P.RA); console.log(J([a, b, n0, n1])); assert.ok(n1 <= n0, 'the hired hands went with the host ' + J([n0, n1])); assert.ok(b && b.type === '~s_cobbler' && b.f >= a.f - 0.12, 'as far as it stood ' + J([a, b])); const Q = []; let c = null, w = 0; for (let i = 0; i < 60; i++) { await sleep(1500); c = await site(B, AT); if (!c || c.f === null) break; Q.push([c.f, await sim(B)]); const u = Q.findLast(q => Q[Q.length - 1][1] - q[1] > 4); if (u) w = Math.max(w, (c.f - u[0]) * 300 / (Q[Q.length - 1][1] - u[1])); if (w > 1.3 || Q[Q.length - 1][1] - Q[0][1] > 45) break; } console.log(J([c, w, Q])); assert.ok(!c || c.f === null || w > 1.3, 'it goes on, two builders’ work once they have walked up: ' + J([b, c, w]));
  await ev(B, ([x, z]) => { const s = __E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05); if (s && s.rz) s.rz = Math.min(s.rz, 4); }, AT); await until(B, ([x, z]) => __E('structs').some(s => s.type === 's_cobbler' && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: AT, timeout: 60000 });
  assert.equal(await ev(B, ([x, z]) => __E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05).owner, AT), uA, 'still its owner’s');
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
