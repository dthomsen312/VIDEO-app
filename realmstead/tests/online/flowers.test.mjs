// Flowers in a shared world (edits246, parts/flowers.js): a wild one picked by one is gone for the other; one planted on one's own land stands
// for the other at once, and is the friend's to see, not to take; a friend plants on the land of the friend's own realm and nowhere else, by the
// host's word; who joins later finds them all. The owner, 1 January: "go around their land and place the flowers down to decorate their lands."
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/flowers.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { until, sleep, waitReady, playWithFriends, inWorld } from './harness.mjs';
import { openPair, close, ev, errs } from './ownpair.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let P, A, B;
const list = p => ev(p, () => (__E('typeof FLW') !== 'undefined' ? __E('FLW').P : []).map(q => [q.k, q.X, q.Z, q.q].join()).sort());
// open ground of one's own, near one's fire
const lot = p => ev(p, () => { const q = __S.lots(3, 2)[0]; window.__lot = q; __S.put(q.x + 2, q.z); return [q.x, q.z]; });
// (a page that jumps waits until the host has heard where it is now: the host takes a flower only from somebody who stands by it)
const arrive = async () => { const at = await ev(B, () => [realmstead.player.x, realmstead.player.z]); await until(A, ([u, x, z]) => { const a = realmstead.mp.avByUid(u); return !!a && Math.hypot(a.tx - x, a.tz - z) < 1.5 && Math.hypot(a.x - x, a.z - z) < 1.5; }, { arg: [P.uB, ...at], timeout: 90000 }).catch(async e => { throw new Error('the friend’s figure has not come to ' + J(at.map(v => +v.toFixed(1))) + ': ' + J(await ev(A, u => { const a = realmstead.mp.avByUid(u); return a && [a.tx, a.tz, a.x, a.z].map(v => +(+v).toFixed(1)); }, P.uB))); }); };
const plant = (p, k, x, z) => ev(p, ([k, x, z]) => { const E = __E, K = E('FLWK')[k].k, I = E('inv'); I[K] = (I[K] || 0) + 1; const n = I[K], q = E('flwSet')(k, x, z); return { set: !!q, left: n - I[K], why: E('flwBad')(x + 0.4, z + 0.4) }; }, [k, x, z]);

before(async () => { P = await openPair(8840); ({ A, B } = P); for (const p of [A, B]) await ev(p, () => { const R = realmstead; __E('hurtPlayer=function(){}'); }); await ev(A, () => { realmstead.setTime(1.25); }); await until(B, () => Math.abs(realmstead.time % 12 - 1.25) < 0.4, { timeout: 60000 }); }, { timeout: 420000 });
after(async () => { if (P) await close(P); });

test('a flower the host plants on his own land stands on the friend’s page at once; the friend cannot take it', T, async () => {
  if (!await ev(A, () => !!__S.get('FLW'))) assert.fail('a flower cannot be planted'); const [x, z] = await lot(A), r = await plant(A, 0, x, z); console.log(J(r)); assert.deepEqual([r.set, r.left, r.why], [true, 1, '']);
  await until(B, () => __E('FLW').P.length === 1, { timeout: 20000 }); assert.deepEqual(await list(B), await list(A));
  const t = await ev(B, ([x, z]) => { const R = realmstead, E = __E; __S.put(x + 1.2, z); __pump(3, 16.7); const q = E('FLW').P[0]; window.__near = 1; const at = E('flwMine')(q), n = E('inv').f_poppy || 0, ok = E('flwPick')(q); return { at, ok: !!ok && (E('inv').f_poppy || 0) > n, left: E('FLW').P.length }; }, [x, z]); console.log(J(t)); assert.deepEqual([t.at, t.ok, t.left], [false, false, 1], 'another realm’s flower');
});

test('the friend plants on the friend’s own land and the host keeps it; on the host’s land, or from far off, the host says no and the flower comes back', T, async () => {
  const [x, z] = await lot(B), off = await ev(A, ([u, x, z]) => { const a = realmstead.mp.avByUid(u); return Math.round(Math.hypot(a.x - x, a.z - z)); }, [P.uB, x, z]); await arrive();
  const r = await plant(B, 4, x, z); console.log(J({ ...r, off })); assert.ok(r.set && r.left === 1); await until(A, () => __E('FLW').P.length === 2, { timeout: 20000 }); await sleep(1500); assert.deepEqual(await list(A), await list(B)); assert.equal((await list(B)).length, 2, 'it stays for the friend');
  // a page that asks all the same is refused by the host, and has its flower back
  const ask = (x, z) => ev(B, ([x, z]) => { const E = __E, X = Math.round(x * 100), Z = Math.round(z * 100); E('inv').f_daisy = 0; E('flwAdd')(2, X, Z, 5); E('net').req({ op: 'flw', p: [2, X, Z, 5] }); return E('FLW').P.length; }, [x, z]), back = () => until(B, () => __E('FLW').P.length === 2 && __E('inv').f_daisy === 1, { timeout: 20000 });
  const far = await ev(B, () => { const P = realmstead.player, q = __S.lots(3, 2).find(q => Math.hypot(q.x - P.x, q.z - P.z) > 16); return [q.x, q.z, __E('flwBad')(q.x, q.z)]; }); assert.equal(far[2], ''); assert.equal(await ask(far[0], far[1]), 3); await back(); assert.equal((await list(A)).length, 2, 'from far off');
  // on the host's land: by the front door he cannot (flwBad), nor by asking
  const h = await ev(A, () => [window.__lot.x + 1, window.__lot.z + 1]); await ev(B, ([x, z]) => { __S.put(x + 1, z); }, h); await arrive(); assert.equal(await ev(B, ([x, z]) => __E('flwBad')(x, z), h), 'land'); assert.equal(await ask(...h), 3); await back(); assert.equal((await list(A)).length, 2);
});

test('the host goes by where the friend last said to be, not by the figure that follows some steps behind (or stands still while the host’s page is hidden)', T, async () => {
  const [x, z] = await ev(B, () => { const q = window.__lot; __S.put(q.x + 2, q.z); return [q.x, q.z]; }); await arrive();
  const r = await ev(A, ([u, X, Z]) => { const E = __E, a = realmstead.mp.avByUid(u), x = a.x, n = E('FLW').P.length; a.x += 25; E('flwAsk')({ p: [5, X, Z, 5] }, u); const put = E('FLW').P.length - n; E('flwAsk')({ x: [X, Z] }, u); const left = E('FLW').P.length - n; a.x = x; return [put, left]; }, [P.uB, Math.round(x * 100), Math.round(z * 100) + 40]); assert.deepEqual(r, [1, 0], 'planted, and taken up again');
});

test('the friend takes a flower of the friend’s own up again: gone for both, in the friend’s bag', T, async () => {
  await ev(B, () => { const q = __E('FLW').P.find(p => __E('flwMine')(p)); __S.put(q.x + 1.2, q.z); }); await arrive();
  const r = await ev(B, () => { const E = __E, q = E('FLW').P.find(p => E('flwMine')(p)), K = E('FLWK')[q.k].k, n = E('inv')[K] || 0; E('flwPick')(q); return [(E('inv')[K] || 0) - n, E('FLW').P.length]; }); assert.deepEqual(r, [1, 1]); await until(A, () => __E('FLW').P.length === 1, { timeout: 20000 }); assert.deepEqual(await list(A), await list(B));
});

test('a wild flower and a bush picked by one are gone for the other, and no chips fly', T, async () => {
  // (every run is another world: a meadow with flowers and a bush in it is looked for, from the host's fire outwards)
  let at = null; for (let d = 0; d < 1500 && !at; d += 130) for (const a of d ? [0, 1.6, 3.2, 4.8] : [0]) { if (!await ev(A, ([d, a]) => { const f = window.__fire, x = f.x + Math.cos(a) * d, z = f.z + Math.sin(a) * d; if (realmstead.groundAt(x, z) < 2) return false; __S.put(x, z); return true; }, [d, a])) continue; await sleep(d ? 3000 : 500);
    at = await ev(A, () => { const E = __E, bush = E('BUSH'), near = E('objsNear'); for (const c of E('chunks').values()) if (c.decorList && c.decorList.flower && (c.decorN.flower || 0) > 3) { const q = c.decorList.flower[0]; for (const o of near(q.x, q.z, 40)) if (o.t === bush && o.alive && !o.cleared) return [q.x, q.z, o.x, o.z]; } return null; }); if (at) break; }
  console.log(J(at)); assert.ok(at, 'no meadow found'); await ev(A, ([x, z]) => { __S.put(x + 3, z + 3); }, at); await ev(B, ([x, z]) => { __S.put(x + 1.5, z); }, at);
  for (const p of [A, B]) await until(p, ([x, z]) => { const c = __E('chunks').get(__E('ck')(Math.floor(x / 48), Math.floor(z / 48))); return !!(c && c.objs && c.decorList && c.decorList.flower && c.decorN.flower > 3); }, { arg: at, timeout: 90000 });
  await ev(A, ([, , x, z]) => { window.__chips = 0; window.__bush = [x, z]; __E('(()=>{ const b=burst; burst=function(x,y,z){ if(Math.hypot(x-window.__bush[0],z-window.__bush[1])<2.5) window.__chips++; return b.apply(this,arguments); }; })()'); }, at);
  const id = await ev(B, ([x, z]) => { const E = __E, q = E('flwBy')(x, z, 20).find(q => !q.pl); __S.put(q.x + 1, q.z); const K = E('FLWK')[q.k].k, n = E('inv')[K] || 0; E('FLW').cd = 0; E('flwPick')(q); return [q.id, (E('inv')[K] || 0) - n]; }, at); assert.equal(id[1], 1);
  await until(A, i => __E('FLW').gone.has(i) && ![...__E('chunks').values()].some(c => c.decorList && c.decorList.flower && c.decorList.flower.slice(0, c.decorN.flower).some(q => q.id === i)), { arg: id[0], timeout: 20000 });
  const b = await ev(B, ([, , x, z]) => { const E = __E; for (const o of E('objsNear')(x, z, 1)) if (o.t === E('BUSH') && o.alive) { __S.put(o.x + 1, o.z); const n = E('inv').berries || 0; E('FLW').cd = 0; E('flwPick')(o); return { c: [o.c.cx, o.c.cz, o.c.objs.indexOf(o)], n: (E('inv').berries || 0) - n, alive: o.alive }; } return null; }, at);
  console.log(J(b)); assert.ok(b && b.n >= 3 && !b.alive); await until(A, ([x, z, i]) => { const c = __E('chunks').get(__E('ck')(x, z)); return !!(c && c.objs && c.objs[i] && !c.objs[i].alive); }, { arg: b.c, timeout: 20000 }); assert.equal(await ev(A, () => window.__chips), 0);
});

test('a guest whose list has gone astray asks for the whole of it and has it right again', T, async () => {
  for (let i = 0; i < 6; i++) await ev(A, i => { const q = window.__lot, E = __E, I = E('inv'); I.f_poppy = 9; __S.put(q.x + 2, q.z); E('flwSet')(0, q.x - 1 + i * 0.3, q.z + 1); }, i); await until(B, () => __E('FLW').P.length === 7, { timeout: 20000 });
  // (the host tells how many there are with every tenth of its reports, ten seconds of play apart; these pages play slower than the clock: so its reports are counted, not the seconds)
  await ev(A, () => { window.__full = 0; __E('(()=>{ const f=flwSend; flwSend=function(full){ if(full) window.__full++; return f(full); }; })()'); });
  const t0 = Date.now(); await ev(B, () => { const E = __E, L = E('FLW').P; E('flwDel')(L[0]); E('flwDel')(L[1]); E('flwAdd')(3, 1, 1, 1); }); let same = false; while (!same && Date.now() - t0 < 200000) { await new Promise(r => setTimeout(r, 1000)); same = J(await list(B)) === J(await list(A)); } assert.ok(same, 'the friend’s list is not the host’s ' + J([await list(A), await list(B)])); const full = await ev(A, () => window.__full); console.log(J({ full, s: Math.round((Date.now() - t0) / 1000) })); assert.ok(full >= 2 && full <= 3, 'after two that did not agree: ' + full);
});

test('the friend goes and comes back: the flowers stand there', T, async () => {
  const n = await list(A), s = await ev(A, () => JSON.parse(JSON.stringify(realmstead.serialize())).flw.p.length / 4); assert.ok(n.length > 0); assert.equal(s, n.length, 'all of them in the save');
  await B.reload({ waitUntil: 'load', timeout: 180000 }); await waitReady(B); await playWithFriends(B); await inWorld(B); await until(B, n => __E('FLW').P.length === n, { arg: n.length, timeout: 60000 }); assert.deepEqual(await list(B), n);
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
