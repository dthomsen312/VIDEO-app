// Stables in online play (edits183, parts/stable.js; the owner, 29 December: "It will start walking on the pathway to get home. If this
// happens, another player can steal it"). The host keeps every horse: a friend's stable, the horse the friend rides into it, the levels the
// friend buys and the horse's walk home all happen on the host's page and reach the friend's. A horse's levels are its owner's to buy, nobody
// else's; one that walks home alone can be taken by another player, with all it has learnt; one in its stall or by its owner cannot.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/stable.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = v => JSON.stringify(v);
let srv, browser, A, B, RB, ST, HO;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have
async function openDoor(url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];   // (the world server gzips the page; this is its text)
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}
// a player walks to (x, z) in steps of 4 m, half a second each, as they would
async function walkTo(p, to, near = 0.5) {
  for (let k = 0; k < 90; k++) {
    const d = await ev(p, t => { const P = realmstead.player, dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz), s = Math.min(1, 4 / Math.max(d, 1e-6));
      P.x += dx * s; P.z += dz * s; P.y = realmstead.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; if (P.riding) { P.riding.x = P.x; P.riding.z = P.z; } return d; }, to);
    if (d < near) return; await sleep(300);
  }
}
const act = (p, re) => ev(p, src => { const a = __E('getActions')().find(a => new RegExp(src).test(a.label)); if (a && a.ok) a.run(); return a ? { label: a.label, ok: !!a.ok } : null; }, re);
// the horse as a page has it: its owner, its levels, its stall, whether it is in it, who rides it
const horse = (p, id) => ev(p, id => { const m = __E('mobs').find(m => m.id === id && !m.dead); if (!m) return null; const h = __E('horseRec')(m); return { owner: m.owner, l: h.l.join(''), s: h.s, i: h.i, in: __E('horseIn')(m), ridden: !!m.ridden, x: m.x, z: m.z, name: __E('horseName')(m) }; }, id);

before(async () => {
  srv = await startServer(+process.env.STABLE_PORT || 8807); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb]; return !!F && F.ruler === u; }, { arg: [uB, RB], timeout: 60000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test("a friend's stable reaches the friend; a horse the friend tames and gets off there takes a stall on both pages", T, async () => {
  const at = await ev(B, () => {
    const R = realmstead, P = R.player, towns = __E('CITIES'); let best = null;
    for (let k = 0; k < 500; k++) { const a = k * 2.399, d = 22 + (k % 11) * 2, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d, h = R.groundAt(x, z);
      if (h < 1.5 || R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 16) || towns.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 20)) continue;
      let w = 0; for (let i = 0; i < 12; i++) for (const r of [4, 8, 12]) w = Math.max(w, Math.abs(R.groundAt(x + Math.sin(i * 0.5236) * r, z + Math.cos(i * 0.5236) * r) - h));
      if (!best || w < best.w) best = { x, z, w }; }
    return best;
  });
  assert.ok(at, 'open ground for a stable');
  ST = await ev(A, ([u, rb, p]) => { const s = __E('buildFor')(u, rb, { type: 'stable', x: p.x, z: p.z, face: 0 }); return s && s.type === 'stable' && __E('BSIZE').stable ? s.id : null; }, [uB, RB, at]);
  assert.ok(ST, 'the host raises a stable for the friend');
  await until(B, id => { const s = realmstead.structById.get(id); return !!s && s.type === 'stable' && !!s.group; }, { arg: ST, timeout: 30000 });
  const q = await ev(B, id => __E('stallSpot')(realmstead.structById.get(id), 0), ST), out = { x: q.fx + Math.sin(q.face) * 8, z: q.fz + Math.cos(q.face) * 8 };
  await walkTo(B, out);
  // a horse the host has made there; the friend tames it, rides it to the stable and gets off
  HO = await ev(A, p => { const m = __E('spawnAnimal')('horse', p.x + 1.3, p.z); m.think = 99; m.stayT = 99; return m.id; }, out);
  await until(B, id => { const m = realmstead.mp.MP.pups.get(id); return !!m && !m.dead; }, { arg: HO, timeout: 30000 });
  let on = false; for (let k = 0; k < 24 && !on; k++) { await ev(B, id => { const R = realmstead, P = R.player, m = R.mp.MP.pups.get(id); if (!m) return; P.x = m.x + 1.2; P.z = m.z; P.y = R.groundAt(P.x, P.z); if ((__E('inv').grain || 0) < 2) R.give('grain', 2); }, HO); await act(B, 'Tame'); on = await ev(B, () => !!realmstead.player.riding); if (!on) await sleep(300); }
  assert.ok(on, 'the friend tames it and sits on it'); await until(A, ([id, u]) => { const m = __E('mobs').find(m => m.id === id); return !!m && m.owner === u; }, { arg: [HO, uB], timeout: 20000 });
  await walkTo(B, { x: q.fx, z: q.fz }); await act(B, 'Dismount'); await until(B, () => !realmstead.player.riding, { timeout: 10000 }); await walkTo(B, { x: out.x + 3, z: out.z });
  await until(A, id => { const m = __E('mobs').find(m => m.id === id); return !!m && __E('horseIn')(m); }, { arg: HO, timeout: 90000 }).catch(() => {}); await sleep(2500);
  const a = await horse(A, HO), b = await horse(B, HO); assert.ok(a && a.in && a.s === ST && a.i === 0 && a.owner === uB, "on the host's page it stands in its stall: " + J(a));
  assert.ok(b && b.in && b.s === ST && b.i === 0 && b.name === a.name && Math.hypot(b.x - a.x, b.z - a.z) < 0.5, "and on the friend's: " + J([a, b]));
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test('the levels of a horse are its owner’s to buy: the friend pays and both pages have them; the host’s player can buy none for it', T, async () => {
  assert.ok(HO, 'the horse of the first check');
  const r = await ev(B, id => { const R = realmstead, m = R.mp.MP.pups.get(id), inv = __E('inv'); __E('pth')().l = 40; for (const k of ['wood', 'stone', 'iron', 'grain', 'fiber', 'planks', 'steel', 'coins']) R.give(k, 3000);
    const c = __E('horseNext')(m, 'speed').c, had = Object.fromEntries(Object.keys(c).map(k => [k, inv[k]])); __E('horseUp')(m, 'speed'); return { paid: Object.keys(c).every(k => inv[k] === had[k] - c[k]) }; }, HO);
  assert.ok(r.paid, 'the friend pays'); await until(A, id => __E('horseLv')(__E('mobs').find(m => m.id === id), 'speed') === 1, { arg: HO, timeout: 20000 });
  await ev(B, id => __E('horseUp')(realmstead.mp.MP.pups.get(id), 'bond'), HO); await until(A, id => __E('horseLv')(__E('mobs').find(m => m.id === id), 'bond') === 1, { arg: HO, timeout: 20000 });
  await until(B, id => { const m = realmstead.mp.MP.pups.get(id); return __E('horseRec')(m).l.join('') === '001001'; }, { arg: HO, timeout: 20000 });
  // the host's own player is not its owner: nothing is offered, and nothing happens if it is asked for all the same
  const x = await ev(A, id => { const R = realmstead, m = __E('mobs').find(m => m.id === id); __E('pth')().l = 40; for (const k of ['wood', 'stone', 'iron', 'grain', 'fiber', 'planks', 'steel', 'coins']) R.give(k, 3000); __E('horseUp')(m, 'speed'); __E('hostReq')({ op: 'hup', id, k: 'jump' }, __E('MY_ID')); return { l: __E('horseRec')(m).l.join(''), mine: __E('horsesOf')(__E('MY_ID')).length }; }, HO);
  assert.deepEqual(x, { l: '001001', mine: 0 }, 'not for another’s horse'); assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test("in its stall a friend's horse is safe; left behind it walks home, and there another player can take it, with all it has learnt", T, async () => {
  assert.ok(HO, 'the horse of the first check');
  const q = await ev(B, id => __E('stallSpot')(realmstead.structById.get(id), 0), ST);
  await walkTo(A, { x: q.fx, z: q.fz }); await sleep(800); assert.equal(await act(A, 'Take|Ride|Tame'), null, 'the host’s player at the bars of its stall is offered nothing');
  // the friend rides it 100 m off, gets off and goes on alone; it sets out for home
  const far = await ev(B, q => { const R = realmstead; for (let k = 0; k < 300; k++) { const a = k * 2.399, d = 95 + (k % 7) * 6, x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; if (R.groundAt(x, z) > 1.2 && R.slopeAt(x, z) < 0.35 && !__E('cityOf')(x, z, 15)) { const p = __E('armyPath')(x, z, q.fx, q.fz); if (p && p.length > 1) return { x, z, x2: x + (x - q.x) * 0.9, z2: z + (z - q.z) * 0.9 }; } } return null; }, q);
  assert.ok(far, 'a place to leave it');
  await walkTo(B, { x: q.fx, z: q.fz }); await until(B, () => { const a = __E('getActions')().find(a => /Ride/.test(a.label)); return !!(a && a.ok); }, { timeout: 15000 }); await act(B, 'Ride'); await until(A, id => !!__E('mobs').find(m => m.id === id).ridden, { arg: HO, timeout: 15000 });
  await walkTo(B, far); await act(B, 'Dismount'); await until(A, id => !__E('mobs').find(m => m.id === id).ridden, { arg: HO, timeout: 15000 }); await walkTo(B, { x: far.x2, z: far.z2 }, 8);
  const h0 = await horse(A, HO); await until(A, ([id, x, z]) => { const m = __E('mobs').find(m => m.id === id); return Math.hypot(m.x - x, m.z - z) > 12; }, { arg: [HO, h0.x, h0.z], timeout: 150000 });
  const h1 = await horse(A, HO), left = await ev(A, ([L, q]) => L.map(h => { const p = [[h.x, h.z]].concat(__E('armyPath')(h.x, h.z, q.fx, q.fz) || [], [[q.fx, q.fz]]); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return Math.round(l); }), [[h0, h1], q]);
  assert.ok(left[1] < left[0] - 4 && !h1.in, 'it is on its way home (metres of road left when it was left, and 12 m later; a road may lead away from the stable first): ' + J([left, h0, h1]));
  // the host's player comes up to it and takes it
  let got = null; for (let k = 0; k < 40 && !got; k++) { const h = await horse(A, HO); await ev(A, h => { const R = realmstead, P = R.player; P.x = h.x + 1.4; P.z = h.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; }, h); const a = await act(A, 'Take'); if (a && a.ok && await ev(A, () => !!realmstead.player.riding)) got = a; else await sleep(200); }
  assert.ok(got, 'the host’s player is offered to take it, and rides it'); const h2 = await horse(A, HO); assert.ok(h2.owner === uA && h2.l === '001001' && !h2.s, 'it is theirs now, with what it had learnt, and has no stall: ' + J(h2));
  await until(B, ([id, u]) => { const m = realmstead.mp.MP.pups.get(id); return !!m && m.owner === u; }, { arg: [HO, uA], timeout: 20000 });
  await until(B, id => !!(realmstead.structById.get(id).mem || [])[0], { arg: ST, timeout: 10000 }).catch(() => {});   // (what a building holds is sent once a second)
  const b = await ev(B, id => ({ mine: __E('horsesOf')(__E('MY_ID')).length, told: __E('notesList').some(n => /taken|took/i.test(n.text)), kept: (realmstead.structById.get(id).mem || [])[0] || null }), ST); assert.deepEqual(b, { mine: 0, told: true, kept: [0, 0, 1, 0, 0, 1] }, "the friend's page has lost it, the friend is told, and the stall keeps what it knew");
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test('the horse a friend hires at an inn is the one that stood there, coat and markings, on both pages; no horse, no pay', T, async () => {
  await ev(B, () => { window.__fit = setInterval(() => { const P = realmstead.player; if (P.alive) Object.assign(P, { hp: 100, food: 100, warm: 100 }); }, 200); });   // (no wolf ends the wait)
  // (hired in the very moment the friend gets there, when the host still has them where they were)
  const hire = far => ev(B, far => { const E = __E, R = realmstead, P = R.player; if (P.riding) return null; let q = null; for (let k = 0; k < 200 && !q; k++) { const a = k * 2.4, d = 60 + k * 0.4, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; if (R.groundAt(x, z) > 1 && R.groundAt(x + 10, z + 3) > 1 && R.slopeAt(x, z) < 0.5) q = [x, z]; } if (!q) return null;
    P.x = q[0]; P.z = q[1]; P.y = R.groundAt(P.x, P.z); P.vx = P.vy = P.vz = 0; const G = new (E('THREE').Group)(), st = { x: P.x, z: P.z, inn: { x: P.x + far, z: P.z, face: 0, horses: [{ coat: E('COATS')[3], hn: 4321, s: 1, rig: { g: G } }] } }; E('inv').coins = 500; E('rentHorse')(st, false); return { left: st.inn.horses.length, coat: E('COATS')[3], paid: 500 - E('inv').coins }; }, far);
  const r = await hire(0); assert.ok(r && r.left === 0 && r.paid === 5, 'it leaves its place at the inn, and is paid for: ' + J(r)); await until(B, () => !!realmstead.player.riding, { timeout: 30000 }).catch(() => {});
  const seen = p => ev(p, u => ({ P: [realmstead.player.x, realmstead.player.z, realmstead.player.alive], want: __E('HTK').want, L: __E('mobs').filter(m => m.kind === 'horse' && m.owner === u).map(m => [m.id, m.x, m.z, !!m.dead, !!m.ridden, !!m.rentedTill]) }), uB);
  if (!await ev(B, () => !!realmstead.player.riding)) assert.fail('the friend sits on it: ' + J([await seen(B), await seen(A)]));
  const b = await ev(B, () => { const m = realmstead.player.riding; return { id: m.id, hn: __E('horseNum')(m), coat: m.coat }; }), a = await ev(A, id => { const m = __E('mobs').find(m => m.id === id); return m && { id, hn: __E('horseNum')(m), coat: m.coat, hired: !!m.rentedTill, owner: m.owner }; }, b.id);
  assert.deepEqual(b, { id: b.id, hn: 4321, coat: r.coat }, "on the friend's page"); assert.deepEqual(a, { id: b.id, hn: 4321, coat: r.coat, hired: true, owner: uB }, "on the host's");
  // one that cannot be had (an inn a long way from where the friend stands): the coins come back
  await act(B, 'Dismount'); await until(B, () => !realmstead.player.riding, { timeout: 10000 }); const n = await hire(400); assert.ok(n && n.paid === 5, 'paid at first: ' + J(n)); await until(B, () => __E('inv').coins === 500, { timeout: 40000 }).catch(() => {});
  assert.deepEqual(await ev(B, () => [__E('inv').coins, !!realmstead.player.riding]), [500, false], 'no horse, no pay');
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});
