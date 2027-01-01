// Level ground before you build, in a shared world (edits232, parts/rammer.js). A friend sets down a butcher's on a slope: on both pages it is a marked plot
// that is to come level at the same height. The friend stamps with a rammer, the host moves the earth: the ground goes level alike on both pages and is as firm on
// one as on the other, and the host sees the rammer in the friend's hands. Then it is a building site on both, at one height. On the host's own plot the friend
// may stamp along; who comes later is told how far it is.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/rammer.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B, AT;
// the plot at a place as a page has it: the height it comes to, which patches are firm, how far it is, its marks, and the ground under its plan
const plot = (p, at) => ev(p, ([x, z]) => { const E = __E, R = realmstead, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05); if (!s) return null; const B = E('BSIZE')[s.type], c = Math.cos(s.face || 0), n = Math.sin(s.face || 0), G = []; for (let u = -1; u <= 1; u += 0.5) for (let v = -1; v <= 1; v += 0.5) { const a = u * B[0] / 2, b = v * B[1] / 2; G.push(+R.groundAt(s.x + a * c + b * n, s.z - a * n + b * c).toFixed(3)); } return { type: s.type, lv: s.lv ? { y: s.lv.y, c: [...s.lv.c].join(''), p: +E('lvgPct')(s).toFixed(3) } : null, marks: !!s.lvm, y: +s.y.toFixed(3), G, U: !!(s.rg && s.rg.U), id: s.id }; }, at);
// an open, level place where the game lets one set that building down
const free = (p, id, ry) => ev(p, ([id, ry]) => { const E = __E, f = window.__fire; __S.put(f.x, f.z + 6); const L = [13, 11, 9].flatMap(h => __S.lots(h, 6, 20)).find(q => !E('setBad')(id, q.x, q.z, ry)); return L ? [L.x, L.z] : null; }, [id, ry]);
// the host lays the land there as a slope, for everyone
const tilt = (at, k) => ev(A, ([x, z, k]) => { const E = __E, R = realmstead, T = E('terra'), gk = E('gk'), g = E('gridH'), h0 = R.groundAt(x, z), L = []; for (let i = Math.floor((x - 18) / 2); i <= (x + 18) / 2; i++) for (let j = Math.floor((z - 18) / 2); j <= (z + 18) / 2; j++) { const X = i * 2 - x, Z = j * 2 - z, d = Math.hypot(X, Z), w = d <= 10 ? 1 : Math.max(0, 1 - (d - 10) / 8); if (!w) continue; const h = g(i, j), base = h - (T.get(gk(i, j)) || 0); L.push([i, j, +((h + (h0 + k * X - h) * w) - base).toFixed(2)]); } for (const [i, j, v] of L) T.set(gk(i, j), v); E('dirtyGround')(x - 20, x + 20, z - 20, z + 20, false); E('net').ev({ t: 'terra', path: 0, c: L }); return L.length; }, [...at, k]);
// one blow of that page's player: to the nearest patch that is not firm yet, a look at it, a click
const blow = (p, at) => ev(p, ([x, z]) => { const S = __S, E = __E, P = realmstead.player, s = E('structs').find(s => Math.hypot(s.x - x, s.z - z) < 0.05); if (!s || !s.lv) return false; E('inv').rammer = 1; P.build = null; P.sel = E('TOOLS').indexOf('rammer'); const q = E('lvgPlan')(s), o = window.__o || [P.x, P.z]; let b = -1, bd = 1e9; for (let k = 0; k < s.lv.c.length; k++) if (s.lv.c[k] < 2) { const d = Math.hypot(q.cx[k] - o[0], q.cz[k] - o[1]); if (d < bd) { bd = d; b = k; } } if (b < 0) return false; window.__o = [q.cx[b], q.cz[b]]; const a = Math.atan2(s.x - q.cx[b], s.z - q.cz[b]); S.put(q.cx[b] - Math.sin(a) * 1.7, q.cz[b] - Math.cos(a) * 1.7); S.look(q.cx[b], q.cz[b]); return true; }, at)
  .then(async ok => { if (!ok) return false; await sleep(260); await ev(p, () => { realmstead.player.cd = 0; __E('primary')(); }); await sleep(420); return true; });

before(async () => { P = await openPair(8834, { raise: true, level: true }); ({ A, B } = P); }, { timeout: 480000 });
after(async () => { if (P) await close(P); });

test('a friend sets down a butcher’s on a slope: on both pages a marked plot, to come level at one height', T, async () => {
  const L = await free(B, 's_butcher', -0.7); assert.ok(L, 'open land for it'); await tilt(L, 0.13); await sleep(2500);
  const r = await ev(B, ([x, z]) => { const S = __S; S.fp(true); const c0 = __E('inv').coins, q = S.set('s_butcher', x, z, 40); return { p: q.p, paid: c0 - __E('inv').coins }; }, L); assert.ok(r.p.ok, J(r)); AT = [r.p.x, r.p.z];
  for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => s.type === '~s_butcher' && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: AT, timeout: 30000 }); await sleep(2500);
  const [a, b] = [await plot(A, AT), await plot(B, AT)]; console.log(J([a.lv, b.lv, a.marks, b.marks])); for (const q of [a, b]) assert.ok(q.lv && q.marks && !q.U, 'a marked plot, nothing rises ' + J(q)); assert.equal(a.lv.y, b.lv.y); assert.ok(a.G.every((h, i) => Math.abs(h - b.G[i]) < 0.02), 'the same land'); assert.ok(Math.max(...a.G) - Math.min(...a.G) > 0.5, 'not level');
});

test('the friend stamps it: level and firm alike on both pages, a rammer seen in the friend’s hands; then the builders’ site stands on it on both', T, async () => {
  const seen = []; let hand = 0, n = 0; for (; n < 90; n++) { if (!(await blow(B, AT))) { await sleep(600); if (!(await blow(B, AT))) break; } if (n % 6 === 5) { const [a, b, h] = [await plot(A, AT), await plot(B, AT), await ev(A, u => { const a = realmstead.mp.avByUid(u); return a ? a.tool : null; }, P.uB)]; if (h === 'rammer') hand++; if (!a.lv || !b.lv) continue; seen.push([a.lv.p, b.lv.p]); } }
  await sleep(1500); const [a, b] = [await plot(A, AT), await plot(B, AT)]; console.log(J([n, hand, seen, a, b])); assert.ok(!a.lv && !b.lv, 'done on both after ' + n); assert.ok(n >= 8, 'not in a few blows ' + n); assert.ok(hand >= 1, 'the host sees the rammer'); assert.ok(seen.every(q => Math.abs(q[0] - q[1]) < 0.2), 'as far on both ' + J(seen));
  assert.ok(a.G.every((h, i) => Math.abs(h - b.G[i]) < 0.02), 'the same ground'); assert.ok(Math.max(...a.G) - Math.min(...a.G) < 0.06, 'level ' + J(a.G)); assert.ok(Math.abs(a.y - b.y) < 0.02, 'at one height ' + J([a.y, b.y]));
  for (const p of [A, B]) await until(p, ([x, z]) => __E('structs').some(s => Math.hypot(s.x - x, s.z - z) < 0.05 && s.rg && s.rg.U), { arg: AT, timeout: 30000 });
});

test('on the host’s own plot the friend may stamp along; who comes later is told how far it is', T, async () => {
  const L = await free(A, 's_cobbler', 0.52); assert.ok(L); await tilt(L, 0.1); await sleep(1500);
  const r = await ev(A, ([x, z]) => { const S = __S; S.rich(); S.fp(true); return S.set('s_cobbler', x, z, -30).p; }, L); assert.ok(r.ok, J(r)); const at = [r.x, r.z]; await until(B, ([x, z]) => __E('structs').some(s => s.type === '~s_cobbler' && s.lv && Math.hypot(s.x - x, s.z - z) < 0.05), { arg: at, timeout: 30000 });
  const a0 = await plot(A, at); for (let i = 0; i < 9; i++) await blow(B, at); let a1, b1; for (let i = 0; i < 20; i++) { await sleep(1500); a1 = await plot(A, at); b1 = await plot(B, at); if (i && a1.lv && b1.lv && a1.lv.c === b1.lv.c) break; } console.log(J([a0.lv, a1.lv, b1.lv])); assert.ok(a1.lv && a1.lv.p > a0.lv.p + 0.1, 'the friend’s blows count ' + J([a0.lv.p, a1.lv && a1.lv.p])); assert.equal(b1.lv.c, a1.lv.c, 'as firm on both');
  const full = await ev(A, id => JSON.stringify(__E('structFull')(__E('structById').get(id))), a1.id); const b2 = await ev(B, ([d, id]) => { const E = __E, s = E('structById').get(id); E('removeStruct')(s); E('applyStructFull')(JSON.parse(d)); return true; }, [full, a1.id]); assert.ok(b2); await sleep(800); const b3 = await plot(B, at); assert.ok(b3 && b3.lv && b3.lv.c === a1.lv.c && b3.lv.y === a1.lv.y && b3.marks, 'the same from the host’s own word ' + J(b3));
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
