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
const site = (p, at) => ev(p, ([x, z]) => { const E = __E, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05); if (!s) return null; const M = E('mobs').filter(m => !m.dead && m.kind === 'villager' && Math.hypot(m.x - x, m.z - z) < 9 && (m.bld === s.id || m.jobId === s.id)); return { type: s.type, face: s.face, f: s.rn ? +(1 - s.rz / s.rn).toFixed(3) : null, k: s.rg ? s.rg.k / s.rg.U.length : null, men: M.length, hammers: M.filter(m => m.toolMesh && m.toolMesh.parent).length, id: s.id }; }, at);

before(async () => { P = await openPair(8826, { raise: true }); ({ A, B, RB, uA, uB } = P); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a friend marks out a butcher’s: a building site on both pages, and it rises on both alike under two builders’ hammers', T, async () => {
  const r = await ev(B, () => { const S = __S, E = __E, R = realmstead, I = E('inv'), L = S.lots(13)[0] || S.lots(10)[0]; if (!L) return { none: 1 }; S.fp(true); const c0 = I.coins, q = S.set('s_butcher', L.x, L.z, 40); return { p: q.p, paid: c0 - I.coins }; });
  assert.ok(!r.none && r.p.ok, 'open land for it: ' + J(r)); assert.equal(r.paid, 55, 'its coins, once'); AT = [r.p.x, r.p.z];
  for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => s.type === '~s_butcher' && s.rg && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: AT, timeout: 30000 });
  assert.equal(await ev(A, () => Object.keys(__E('SHOPS')).length), 0, 'nobody’s shop yet');
  const seen = []; let men = 0; for (let i = 0; i < 26; i++) { await sleep(1500); const [a, b] = await Promise.all([site(A, AT), site(B, AT)]); if (!a || !b) break; seen.push([a.f, b.f, a.men, b.men, b.hammers]); if (b.men === 2 && b.hammers === 2) men++; }
  console.log(J(seen)); assert.ok(seen.length > 12, 'some minutes’ work ' + seen.length); assert.ok(seen.every(q => Math.abs(q[0] - q[1]) < 0.035), 'as far on both pages'); for (let i = 1; i < seen.length; i++) assert.ok(seen[i][1] >= seen[i - 1][1] - 0.001, 'never back on the friend’s page ' + J([seen[i - 1], seen[i]])); assert.ok(men >= 6, 'two with hammers, seen by the friend ' + men); assert.ok(seen[seen.length - 1][0] > 0.12, 'it rises ' + J(seen[seen.length - 1]));
});

test('the friend hammers along: three builders’ work more by the host’s count, a hammer in their hand on the host’s page; then it is their shop', T, async () => {
  const t0 = await site(A, AT); assert.ok(t0 && t0.f < 0.7, J(t0));
  const e = await ev(B, ([x, z]) => { const S = __S, E = __E, R = realmstead, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05), c = Math.cos(s.face), n = Math.sin(s.face), d = E('BSIZE').s_butcher[0] / 2 + 1.5; S.put(s.x + c * d, s.z - n * d); S.look(s.x, s.z); __pump(12, 16.7); const L = S.acts(); S.key('KeyE'); __pump(4, 16.7); return { L, on: R.player.rsb === s.id }; }, AT);
  assert.ok(e.on, 'E, Build: ' + J(e.L)); const w = [], a0 = Date.now(), f0 = (await site(A, AT)).f; let hand = 0; for (let i = 0; i < 6; i++) { await sleep(1500); const [q, h] = await Promise.all([site(A, AT), ev(A, u => { const a = __E('net.avatars').find ? __E('net.avatars').find(a => a.uid === u) : realmstead.mp.avByUid(u); return a ? a.tool : null; }, uB)]); if (!q || q.f === null) break; w.push([+((Date.now() - a0) / 1000).toFixed(1), q.f]); if (h === 'hammer') hand++; }
  const l = w[w.length - 1], rate = (l[1] - f0) * 300 / l[0]; console.log(J([f0, w, rate, hand])); assert.ok(rate > 3.4 && rate < 6.5, 'two builders and the friend ' + rate); assert.ok(hand >= 3, 'seen with the hammer ' + hand);
  for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => s.type === 's_butcher' && s.group && Math.hypot(s.x - x, s.z - z) < 0.05) && !__E('structs').some(s => s.rz !== undefined), { arg: AT, timeout: 120000 });
  const k = await ev(B, ([x, z]) => __E('shopKey')(x, z), AT); await until(B, k => !!(__E('colony').shops || {})[k], { arg: k, timeout: 20000 }); await sleep(1500);
  const o = []; for (const p of [A, B]) o.push(await ev(p, k => { const q = (__E('colony').shops || {})[k]; return [__E('SHOPS')[k], q ? q.pd : null, realmstead.player.rsb || null]; }, k)); console.log(J(o)); assert.deepEqual(o[0][0], { o: uB, lv: 1, s: 1 }); assert.equal(o[0][1], null, 'the host keeps no till of it'); assert.equal(o[1][1], 55, 'the friend does'); assert.equal(o[1][2], null, 'and lays the hammer down');
});

test('the host’s own rises on the friend’s page too, and the friend may help there', T, async () => {
  const r = await ev(A, () => { const S = __S, E = __E, L = S.lots(11)[0] || S.lots(9)[0]; if (!L) return { none: 1 }; S.fp(true); const q = S.set('s_cobbler', L.x, L.z, -30); return { p: q.p }; });
  assert.ok(!r.none && r.p.ok, J(r)); AT = [r.p.x, r.p.z]; await until(B, ([x, z]) => __E('structs').some(s => s.type === '~s_cobbler' && s.rg && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: AT, timeout: 30000 });
  await ev(A, () => { __E('RSE').none = true; for (const m of __E('mobs')) if (m.bld) m.dead = true; }); await sleep(2500); const q0 = await site(A, AT), t0 = Date.now(); await sleep(4000); const q1 = await site(A, AT), idle = (q1.f - q0.f) * 300 / ((Date.now() - t0) / 1000);
  const on = await ev(B, ([x, z]) => { const S = __S, E = __E, R = realmstead, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05), c = Math.cos(s.face), n = Math.sin(s.face), d = E('BSIZE').s_cobbler[0] / 2 + 1.5; S.put(s.x + c * d, s.z - n * d); S.look(s.x, s.z); __pump(12, 16.7); S.key('KeyE'); __pump(4, 16.7); return R.player.rsb === s.id; }, AT);
  assert.ok(on, 'the friend at the host’s site'); await sleep(1500); const q2 = await site(A, AT), t2 = Date.now(); await sleep(6000); const q3 = await site(A, AT), rate = (q3.f - q2.f) * 300 / ((Date.now() - t2) / 1000); console.log(J([idle, rate])); assert.ok(idle < 0.3, 'nobody there: nothing happens ' + idle); assert.ok(rate > 2 && rate < 4.4, 'the friend’s work counts ' + rate);
  await ev(B, () => { __E('rseStop')(); }); await ev(A, () => { __E('RSE').none = false; });
});

test('the host leaves: whoever takes over builds on, and it is finished', T, async () => {
  const a = await site(B, AT); await sleep(21000); await closePlayer(A); P.A = null; await until(B, () => realmstead.net.isHost, { timeout: 90000 });
  const b = await site(B, AT); console.log(J([a, b])); assert.ok(b && b.type === '~s_cobbler' && b.f >= a.f - 0.12, 'as far as it stood ' + J([a, b])); await sleep(6000); const c = await site(B, AT); assert.ok(!c || c.f === null || c.f > b.f + 0.01, 'it goes on ' + J([b, c]));
  await ev(B, ([x, z]) => { const s = __E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05); if (s && s.rz) s.rz = Math.min(s.rz, 4); }, AT); await until(B, ([x, z]) => __E('structs').some(s => s.type === 's_cobbler' && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: AT, timeout: 60000 });
  assert.equal(await ev(B, ([x, z]) => __E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05).owner, AT), uA, 'still its owner’s');
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
