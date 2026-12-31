// Shops you set down on your own land, in a shared world (edits221, parts/setdown.js). A friend chooses one in the build wheel, sets it down where they
// look, turned as they like: the host builds it, it stands on both pages in the same place with the same heading, and it is the friend's in the world's
// list of shops. The friend paid once, their page keeps its till; on the host's page it is a shop to buy at, not to buy. Given up by the friend it comes
// down for everyone; beaten down by an enemy, its till comes back to them. The host's own is seen by the friend the same way.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/setdown.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = v => JSON.stringify(v);
let srv, browser, A, B, RA, RB, K1;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have
async function openDoor(url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; window.__near = false; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}
// (what the play test tests/play/setdown.test.mjs has)
const HELP = () => {
  const R = realmstead, E = __E, S = window.__S = {};
  S.get = n => { try { return E(n); } catch { return undefined; } };
  S.noon = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  S.put = (x, z) => { const P = R.player, y = R.groundAt(x, z); for (const k in R.keys) R.keys[k] = false; Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 100, warm: 100, sit: null }); };
  S.key = c => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true, cancelable: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c, bubbles: true })); };
  S.fp = on => { const C = E('CAMV'); C.fp = !!on; C.always = false; R.cam.dist = on ? 0.01 : 6; __pump(40, 16.7); };
  // out of your own eyes at a point of the ground
  S.look = (x, z) => { const P = R.player, y = R.groundAt(x, z), d = Math.hypot(x - P.x, z - P.z); R.cam.yaw = Math.atan2(x - P.x, z - P.z); R.cam.pitch = Math.atan2(P.y + 1.82 - y, d) + 0.35; P.face = R.cam.yaw; };
  S.wheel = dy => E('cvs').dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true, cancelable: true }));
  S.click = () => { E('primary')(); __pump(2, 16.7); };
  S.rank = n => { const own = window.__own || (window.__own = S.get('standWays')); window.__sw = n === null ? own : () => ({ work: n, trade: 0, land: 0, service: 0, war: 0, renown: 0 }); E('standWays=window.__sw'); E('STAND.at=-1e9'); };
  S.rich = () => { const I = E('inv'); for (const k of ['wood', 'stone', 'planks', 'bricks', 'iron', 'clay', 'fiber', 'grain']) I[k] = 900; I.coins = 9000; };
  // the clock put forward by part of a day, with the shops told of it
  S.days = d => { R.setTime(R.time + d); E('shopTick(9)'); };
  S.mine = () => E('structs').filter(s => s.type.slice(0, 2) === 's_');
  S.acts = () => E('getActions')().map(a => ({ key: a.key, label: a.label, ok: a.ok }));
  S.rec = k => JSON.parse(JSON.stringify(E('colony').shops[k] || null));
  // level, dry, open land inside your own, `half` metres clear every way: places for a building, the nearest to the fire first; nothing that is there within `off` metres
  S.lots = (half, off = 0, d0 = 14) => { const t = window.__fire, out = []; for (let d = d0; d < t.r - 4; d += 2) for (let a = 0; a < 6.28; a += 0.2) { const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, h = R.groundAt(x, z); if (h < 1.5 || E('onRoad')(x, z, half) || E('ownerAt')(x, z) !== R.player.fac) continue; let w = 0; for (let b = 0; b < 6.28; b += 0.52) for (const q of [0.5, 1]) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * half * q, z + Math.sin(b) * half * q) - h)); if (w > 0.8 || E('structs').some(s => s !== t && Math.hypot(s.x - x, s.z - z) < half + off)) continue; out.push({ x, z, w }); } return out; };
  // that building set down by hand: chosen in the wheel, looked at from `d` metres to the south, turned by so many degrees, clicked
  S.set = (id, x, z, turn = 0, from = 0, d = 11) => { const P = R.player, n = E('structs').length; S.put(x + Math.sin(from) * d, z + Math.cos(from) * d); P.build = id; __pump(2, 16.7); S.look(x, z); __pump(3, 16.7); if (turn) { S.wheel(turn / 5 * 33.4); } __pump(9, 16.7); const p = E('placementSpot')(id), say = document.getElementById('target').innerText; S.click(); const L = E('structs'); return { p: { x: p.x, z: p.z, face: p.face, ok: p.ok, why: p.why }, say, s: p.ok && L.slice(n).find(s => s.type === id) || null }; };
};

// what a page knows of a shop: whose it is, the building, and the owner's own record of it
const shop = (p, k) => ev(p, k => { const E = __E, o = E('SHOPS')[k], q = (E('colony').shops || {})[k], s = E('setBy')(k); return { o: o || null, rec: q ? { lv: q.lv, pd: q.pd, t: q.t } : null, at: s ? [s.set.type, s.set.x, s.set.z, s.set.face, s.set.fac] : null, coins: E('inv').coins || 0 }; }, k);

before(async () => {
  srv = await startServer(8823); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  // each lights a first fire of their own, the friend some way off
  for (const p of [A, B]) {
    const ok = await ev(p, far => { const R = realmstead, P = R.player, E = __E; R.give('wood', 60); R.give('stone', 60); const x0 = P.x, z0 = P.z; P.build = 'torch';
      // (level, dry places for a shop round it)
      const open = (X, Z) => { let n = 0; if (E('cityOf')(X, Z, 90)) return 0; for (let d = 15; d < 25; d += 3) for (let a = 0; a < 6.28; a += 0.45) { const x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d, h = R.groundAt(x, z); if (h < 1.6 || E('onRoad')(x, z, 11)) continue; let w = 0; for (let b = 0; b < 6.28; b += 0.79) for (const q of [5.5, 11]) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * q, z + Math.sin(b) * q) - h)); if (w < 0.75) n++; } return n; };
      for (let d = far; d < far + 500; d += 25) for (let a = 0; a < 6.28; a += 0.4) { const x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d, y = R.groundAt(x, z); if (y < 2) continue; Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined }); R.cam.yaw = a; if (open(x, z) < 6 || !E('placementSpot')('torch').ok) continue; R.tryPlace('torch'); P.build = null; return true; }
      P.build = null; return false; }, p === B ? 200 : 0);
    assert.ok(ok, 'a place for a first fire');
    await until(p, () => { const f = realmstead.player.fac; return !!f && realmstead.towers.some(t => t.fac === f); }, { timeout: 40000 });
  }
  RA = await ev(A, () => realmstead.player.fac); RB = await ev(B, () => realmstead.player.fac);
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb]; return !!F && F.ruler === u; }, { arg: [uB, RB], timeout: 60000 });
  // both their fires at the Hearth
  for (const [p, f] of [[A, RA], [B, RB]]) { await until(p, f => realmstead.towers.some(t => t.fac === f), { arg: f, timeout: 30000 });
    for (let k = 0; k < 2; k++) { await ev(p, f => { const R = realmstead, t = R.towers.find(t => t.fac === f), N = R.TIERS[t.tier + 1]; for (const c in N.cost) R.give(c, N.cost[c]); R.upgradeTower(t); }, f); await until(p, ([f, k]) => realmstead.towers.find(t => t.fac === f).tier > k, { arg: [f, k], timeout: 30000 }); }
    await p.evaluate(HELP); await ev(p, f => { window.__fire = realmstead.towers.find(t => t.fac === f); __S.rich(); __S.rank(100); }, f); }
}, { timeout: 480000 });
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test('a friend sets a butcher’s down on their land: it stands on both pages as they turned it, paid once, theirs in the world’s list', T, async () => {
  const r = await ev(B, () => { const S = __S, E = __E, R = realmstead, I = E('inv'), L = S.lots(13)[0] || S.lots(10)[0]; if (!L) return { none: 1 }; S.fp(true); const c0 = I.coins, w0 = I.wood, q = S.set('s_butcher', L.x, L.z, 40); return { p: q.p, paid: [c0 - I.coins, w0 - I.wood], k: R.player && E('shopKey')(q.p.x, q.p.z), build: R.player.build }; });
  assert.ok(!r.none && r.p.ok, 'open land for it: ' + J(r)); assert.equal(r.paid[0], 55, 'its coins, once'); assert.ok(r.paid[1] > 20 && r.paid[1] <= 40, 'and timber ' + r.paid[1]); K1 = r.k;
  await until(A, ([k, u]) => { const s = __E('setBy')(k), o = __E('SHOPS')[k]; return !!s && !!s.set.group && !!o && o.o === u; }, { arg: [K1, uB], timeout: 30000 });
  await until(B, ([k, u]) => { const s = __E('setBy')(k), o = __E('SHOPS')[k], q = (__E('colony').shops || {})[k]; return !!s && !!s.set.group && !!o && o.o === u && !!q; }, { arg: [K1, uB], timeout: 30000 });
  await sleep(2500); const a = await shop(A, K1), b = await shop(B, K1); console.log(J([a, b]));
  assert.deepEqual(a.at, b.at, 'the same building in the same place'); assert.ok(Math.hypot(a.at[1] - r.p.x, a.at[2] - r.p.z) < 0.02, 'where the friend saw it ' + J([a.at, r.p])); assert.ok(Math.abs(a.at[3] - r.p.face) < 0.011, 'turned as the friend turned it ' + J([a.at, r.p.face])); assert.equal(a.at[4], RB);
  assert.deepEqual([a.o, b.o], [{ o: uB, lv: 1, s: 1 }, { o: uB, lv: 1, s: 1 }], 'the friend’s in the world’s list'); assert.equal(a.rec, null, 'the host keeps no till of it'); assert.ok(b.rec && b.rec.lv === 1 && b.rec.pd === 55, 'the friend does, with what they paid ' + J(b.rec));
});

test('its till fills on the friend’s page; on the host’s it is a friend’s shop: no price on it, its trader at the counter', T, async () => {
  const b = await ev(B, k => { const E = __E, R = realmstead, t0 = (E('colony').shops[k] || {}).t; const q = E('colony').shops[k]; q.at -= 0.5; E('SHOPR').t = 0; E('shopTick(9)'); return [t0, E('colony').shops[k].t]; }, K1);
  console.log(J(b)); assert.ok(b[1] > b[0] + 4, 'takings in its till ' + J(b));
  const a = await ev(A, k => { const E = __E, R = realmstead, s = E('setBy')(k), h = s.set, S = __S; S.put(h.x + Math.sin(h.face) * (h.mini.houses[0].d / 2 + 3), h.z + Math.cos(h.face) * (h.mini.houses[0].d / 2 + 3)); let m = null; for (let i = 0; i < 60 && !m; i++) { S.noon(); __pump(15, 33); m = R.mobs.find(m => !m.dead && m.kind === 'citizen' && Math.hypot(m.x - h.x, m.z - h.z) < 6); } return { buy: E('shopBuy')(s), trader: m ? [m.job, +Math.hypot(m.x - h.x, m.z - h.z).toFixed(1)] : null, owner: E('SHOPS')[k].o }; }, K1);
  console.log(J(a)); assert.equal(a.buy, false, 'the host cannot buy it'); assert.equal(a.owner, uB); assert.ok(a.trader, 'somebody stands at its counter ' + J(a));
});

test('the host’s own: the friend sees it stand, and whose it is', T, async () => {
  const r = await ev(A, () => { const S = __S, E = __E, L = S.lots(11)[0] || S.lots(9)[0]; if (!L) return { none: 1 }; S.fp(true); const q = S.set('s_cobbler', L.x, L.z, -30); return { p: q.p, k: E('shopKey')(q.p.x, q.p.z) }; });
  assert.ok(!r.none && r.p.ok, J(r)); await until(B, ([k, u]) => { const s = __E('setBy')(k), o = __E('SHOPS')[k]; return !!s && !!o && o.o === u; }, { arg: [r.k, uA], timeout: 30000 });
  const a = await shop(A, r.k), b = await shop(B, r.k); assert.deepEqual(a.at, b.at); assert.ok(a.rec && !b.rec, 'its till is the host’s ' + J([a, b]));
});

test('beaten down by an enemy: gone on both pages, its till back with the friend', T, async () => {
  const c0 = await ev(B, k => { const q = __E('colony').shops[k]; q.t = 30; return __E('inv').coins; }, K1);
  await ev(A, k => { const s = __E('setBy')(k).set; __E('damageStruct')(s, 1e6, null); }, K1);
  await until(B, k => !__E('setBy')(k) && !(__E('colony').shops || {})[k] && !__E('SHOPS')[k], { arg: K1, timeout: 30000 });
  const r = await ev(B, () => __E('inv').coins); assert.ok(r >= c0 + 30, 'the till came back: ' + J([c0, r])); assert.equal(await ev(A, k => !!__E('SHOPS')[k], K1), false);
});

test('given up by the friend it comes down for everyone, seven tenths of its price paid back', T, async () => {
  const r = await ev(B, () => { const S = __S, E = __E, L = S.lots(11)[0] || S.lots(9)[0]; if (!L) return { none: 1 }; S.fp(true); const q = S.set('s_grocer', L.x, L.z, 0); return { p: q.p, k: E('shopKey')(q.p.x, q.p.z) }; });
  assert.ok(!r.none && r.p.ok, J(r)); await until(B, k => !!__E('setBy')(k) && !!(__E('colony').shops || {})[k], { arg: r.k, timeout: 30000 });
  const s = await ev(B, k => { const E = __E, I = E('inv'), c0 = I.coins; const ok = E('shopSell')(E('setBy')(k)); return [ok, I.coins - c0]; }, r.k); console.log(J(s)); assert.ok(s[0] && s[1] >= 31 && s[1] < 60, 'seven tenths of 45 and its till ' + J(s));
  for (const p of [A, B]) await until(p, k => !__E('setBy')(k) && !__E('SHOPS')[k], { arg: r.k, timeout: 30000 });
  await sleep(1500); assert.equal(await ev(B, k => !!(__E('colony').shops || {})[k], r.k), false, 'and no record of it left');
});

test('nothing went wrong on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
