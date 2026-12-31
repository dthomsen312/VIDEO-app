// The open land round one's own Town Square, in a shared world (edits225, parts/ownland.js). A friend raises their fire to a Town Square: no town grows on either
// page, the land is theirs out to the same edge on both, with the same wall. What they set down there (a notice board, a market) stands on both pages; its
// board gives work and its market trades, to them and to the host who comes by. The host's own opens the same way on the friend's page.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/owntown.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B, RA, RB, uA, uB;

// raise one's fire by a stage, as one does at it
const raise = async (p, f) => { const k = await ev(p, f => { const R = realmstead, t = R.towers.find(t => t.fac === f), N = R.TIERS[t.tier + 1]; for (const c in N.cost) R.give(c, N.cost[c]); R.upgradeTower(t); return t.tier; }, f); for (const q of [A, B]) await until(q, f => { const t = realmstead.towers.find(t => t.fac === f); return !!t && t.tier === 3; }, { arg: f, timeout: 40000 }); return k; };
// what a page knows of a realm's fire and its land
const land = (p, f) => ev(p, f => { const E = __E, R = realmstead, t = R.towers.find(t => t.fac === f), at = d => { let n = 0, m = 0; for (let a = 0; a < 6.28; a += 0.2) { m++; if (E('ownerAt')(t.x + Math.cos(a) * d, t.z + Math.sin(a) * d) === f) n++; } return +(n / m).toFixed(2); }; E('rebuildWalls')(); return { tier: t.tier, open: t.open || 0, city: !!t.city, r: Math.round(t.r * 10) / 10, half: at(t.r * 0.5), towns: E('CITIES').length, walls: R.claimWalls.tall.filter(w => w.fac === f).length, well: !!t.well, own: E('ownTowns')().some(c => c.t === t) }; }, f);
// a place a building may stand, some way from the fire, and it set down there as a player does
const put = (p, id, from, d) => ev(p, ([id, from, d]) => { const S = __S, E = __E, R = realmstead, t = window.__fire, P = R.player; S.fp(true); let at = null; const x0 = P.x, z0 = P.z; P.x = t.x + 300; for (let r = from; r < 80 && !at; r += 4) for (let a = 0; a < 6.28 && !at; a += 0.3) { const x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r; if (!E('setBad')(id, x, z, 0)) at = [x, z]; } P.x = x0; P.z = z0; if (!at) return { none: 1 }; const a = S.set(id, at[0], at[1], 30, 0, d); return { p: { ok: a.p.ok, why: a.p.why, x: a.p.x, z: a.p.z, face: a.p.face } }; }, [id, from, d]);
const stands = (p, id, x, z) => ev(p, ([id, x, z]) => { const s = __E('structs').find(s => s.type === id && Math.hypot(s.x - x, s.z - z) < 0.6); return s ? { x: s.x, z: s.z, face: s.face, fac: s.fac, drawn: !!s.group, spots: (s.spots || []).length } : null; }, [id, x, z]);
// at a stand of that kind: the line on E, and the page it opens
const read = (p, id, x, z, d) => ev(p, ([id, x, z, d]) => { const S = __S, E = __E, R = realmstead, P = R.player, s = E('structs').find(s => s.type === id && Math.hypot(s.x - x, s.z - z) < 0.6), f = s.ry; S.put(s.x + Math.sin(f) * d, s.z + Math.cos(f) * d); S.fp(true); R.cam.yaw = f + Math.PI; P.face = R.cam.yaw; R.cam.pitch = Math.atan2(P.y + 1.82 - (R.groundAt(s.x, s.z) + 1.1), d) + 0.35; __pump(12, 16.7); const acts = S.acts ? S.acts() : E('getActions')().map(a => ({ key: a.key, label: a.label })); S.key('KeyE'); __pump(3, 16.7); const w = document.getElementById('town'); return { acts: acts.map(a => a.key + ' ' + a.label), head: w.hidden ? null : document.getElementById('town-title').innerText.replace(/\s+/g, ' ').trim(), cards: w.hidden ? 0 : document.querySelectorAll('#town-body .tc, #town-body .tr').length }; }, [id, x, z, d]);
const shut = p => ev(p, () => { __E('hideOverlay')('town'); __pump(2, 16.7); });

before(async () => { P = await openPair(8832); ({ A, B, RA, RB, uA, uB } = P); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a friend raises their fire to a Town Square: no town grows on either page, the land is theirs out to the same edge, with the same wall', T, async () => {
  const t0 = [await ev(A, () => __E('CITIES').length), await ev(B, () => __E('CITIES').length)]; await raise(B, RB);
  for (const p of [A, B]) await until(p, f => { const t = realmstead.towers.find(t => t.fac === f); return !!t && !!t.open && t.r > 50; }, { arg: RB, timeout: 30000 });
  await sleep(1500); const a = await land(A, RB), b = await land(B, RB); console.log(J([a, b])); for (const [q, n] of [[a, t0[0]], [b, t0[1]]]) { assert.ok(q.open && !q.city && q.towns === n, 'open, and no town ' + J(q)); assert.ok(q.r >= 60 && q.half > 0.9, 'theirs ' + J(q)); assert.ok(q.walls > 60 && q.well && q.own, 'a wall, a well ' + J(q)); }
  assert.equal(a.r, b.r, 'as wide on both'); assert.ok(Math.abs(a.walls - b.walls) <= 2, 'the same wall ' + J([a.walls, b.walls]));
});

test('their notice board stands on both pages and gives work to them; the host may read it too', T, async () => {
  const r = await put(B, 't_board', 26, 9); assert.ok(!r.none && r.p.ok, 'room for it ' + J(r)); for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => s.type === 't_board' && Math.hypot(s.x - x, s.z - z) < 0.6 && !!s.group), { arg: [r.p.x, r.p.z], timeout: 30000 });
  const a = await stands(A, 't_board', r.p.x, r.p.z), b = await stands(B, 't_board', r.p.x, r.p.z); console.log(J([r.p, a, b])); assert.deepEqual(a, b, 'the same on both pages'); assert.ok(a.fac === RB && a.spots === 1 && Math.abs(a.x - r.p.x) < 0.02 && Math.abs(a.face - r.p.face) < 0.011, 'as they set it ' + J(a));
  const q = await read(B, 't_board', r.p.x, r.p.z, 1.9); console.log(J(q)); assert.ok(/Notice board/i.test(q.head || '') && q.cards >= 3, 'its page ' + J(q));
  const got = await ev(B, () => { const E = __E, n = E('jobsState')().jobs.length, b = document.querySelector('#town-body [data-take]:not([disabled])'); if (b) b.click(); __pump(2, 16.7); return [!!b, E('jobsState')().jobs.length - n]; }); assert.deepEqual(got, [true, 1], 'work taken'); await shut(B);
  const h = await read(A, 't_board', r.p.x, r.p.z, 1.9); console.log(J(h)); assert.ok(/Notice board/i.test(h.head || '') && h.cards >= 3, 'the host reads it ' + J(h)); await shut(A);
});

test('their market is a trading post: they and the host who comes by buy there', T, async () => {
  const r = await put(B, 'market', 34, 13); assert.ok(!r.none && r.p.ok, 'room for it ' + J(r)); for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => s.type === 'market' && Math.hypot(s.x - x, s.z - z) < 1.2 && !!s.group), { arg: [r.p.x, r.p.z], timeout: 30000 });
  for (const [p, who] of [[B, 'the friend'], [A, 'the host']]) { const at = await ev(p, ([x, z]) => { const s = __E('structs').find(s => s.type === 'market' && Math.hypot(s.x - x, s.z - z) < 1.2); return [s.x, s.z, (s.spots || []).length]; }, [r.p.x, r.p.z]); assert.equal(at[2], 1, 'its middle stand, ' + who);
    const q = await read(p, 'market', at[0], at[1], 2.3); console.log(who, J(q)); assert.ok(/Trading post/i.test(q.head || '') && q.cards > 10, who + ': its page ' + J(q));
    const got = await ev(p, () => { const I = __E('inv'), c = I.coins, w = I.iron || 0, b = document.querySelector('#town-body [data-buy="iron"]'); if (b) b.click(); __pump(2, 16.7); return [!!b, c - I.coins, (I.iron || 0) - w]; }); assert.ok(got[0] && got[1] > 0 && got[2] === 1, who + ' bought ' + J(got)); await shut(p); }
});

test('the host’s own opens the same way, as the friend sees it', T, async () => {
  await raise(A, RA); for (const p of [A, B]) await until(p, f => { const t = realmstead.towers.find(t => t.fac === f); return !!t && !!t.open; }, { arg: RA, timeout: 30000 }); await sleep(1500);
  const a = await land(A, RA), b = await land(B, RA); console.log(J([a, b])); assert.ok(a.open && b.open && !a.city && !b.city, 'open'); assert.equal(a.r, b.r, 'as wide'); assert.ok(a.r >= 40, 'and wide ' + a.r);
  // a page that comes in later is told so with the fire itself
  const w = await ev(A, f => { const t = realmstead.towers.find(t => t.fac === f), d = JSON.parse(JSON.stringify(__E('structFull')(t))); return [d.open, d.type, d.tier]; }, RA); assert.deepEqual(w, [1, 'tower', 3]);
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
