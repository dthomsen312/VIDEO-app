// The tycoon side with friends (edits185). A guest rules its realm on its own page, but its work sites, the dice for how
// restless its people are and its feasts belong to the host: what the guest puts into a site, the hours it sets and the
// cures it pays for are asked of the host (net.req site, hours, cure), which holds them to what there is and tells
// everyone. The guest pays from its own purse, once.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/tycoon.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep, go } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, RA, RB, SA, SB;
const uA = newUid(), uB = newUid(), T = { timeout: 300000 }, J = JSON.stringify;
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

async function openDoor(url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}
// a site as a page has it; what a day of it gives there
const site = (p, id) => ev(p, id => { const E = __E, s = realmstead.structById.get(id); return s ? { iv: E('tyIv')(s), hr: s.hr === undefined ? 1 : s.hr, ur: s.ur | 0, hands: (s.workers || []).length, risk: E('tyRisk')(s).p } : null; }, id);
const seen = (p, id, want, timeout = 15000) => until(p, ([id, want]) => { const E = __E, s = realmstead.structById.get(id); if (!s) return false; const v = Object.assign({ hr: s.hr === undefined ? 1 : s.hr, ur: s.ur | 0 }, E('tyIv')(s)); return Object.keys(want).every(k => v[k] === want[k]); }, { arg: [id, want], timeout });

before(async () => {
  srv = await startServer(8821); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' }); await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W }); await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; }); RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const m = realmstead.mp, F = m.facById[rb], a = m.avByUid(u); return !!F && F.ruler === u && !!a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  // the guest's realm has a fire, raised to a Hearth, a lumber camp by it and two hands; the host has a camp of its own
  const fire = await ev(A, u => { const a = realmstead.mp.avByUid(u); return realmstead.towers.filter(t => !t.fac).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0].id; }, uB);
  await until(B, id => realmstead.structById.has(id), { arg: fire, timeout: 30000 }); await go(B, id => realmstead.mp.net.req({ op: 'relight', id }), fire);
  await until(A, ([id, rb]) => realmstead.structById.get(id).fac === rb, { arg: [fire, RB], timeout: 20000 });
  const ids = await ev(A, ([id, ra, rb, ua, ub]) => { const E = __E, R = realmstead, t = R.structById.get(id);
    const lot = (x0, z0) => { let best = null; for (let d = 18; d < 60; d += 4) for (let a = 0; a < 6.28; a += 0.3) { const x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d, h = R.groundAt(x, z); if (h < 1 || E('structs').some(s => Math.hypot(s.x - x, s.z - z) < 14)) continue; let w = 0; for (let b = 0; b < 6.28; b += 0.79) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * 7, z + Math.sin(b) * 7) - h)); if (!best || w + d * 0.02 < best.w) best = { x, z, w: w + d * 0.02 }; } return best; };
    const p = lot(t.x, t.z), sb = E('addStruct')('lumber', p.x, p.z, { fac: rb, owner: ub, face: 0, workers: [] }), a = E('capitalOf')(ra), q = lot(a ? a.x : R.player.x, a ? a.z : R.player.z), sa = E('addStruct')('lumber', q.x, q.z, { fac: ra, owner: ua, face: 0, workers: [] });
    for (let i = 0; i < 6; i++) R.spawnUnit('villager', rb, t.x + 4 + i, t.z + 4); return { sa: sa.id, sb: sb.id, tier: t.tier }; }, [fire, RA, RB, uA, uB]);
  SA = ids.sa; SB = ids.sb; for (const id of [SA, SB]) await until(B, id => realmstead.structById.has(id), { arg: id, timeout: 30000 });
  await until(A, id => (realmstead.structById.get(id).workers || []).length === 2, { arg: SB, timeout: 60000 });
});
after(async () => { for (const p of [A, B]) if (p) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test('what a guest puts into its site is on the host, on both pages the same, and paid once', T, async () => {
  const r = await ev(B, id => { const E = __E, s = realmstead.structById.get(id), inv = E('inv'); Object.assign(inv, { wood: 40, stone: 30, coins: 0 }); const c = E('tyCost')(s, 't'), ok = E('tyInvest')(s, 't'); return { ok, c, wood: inv.wood, stone: inv.stone, again: (inv.iron = 0, E('tyInvest')(s, 't')) }; }, SB);
  assert.ok(r.ok && r.wood === 40 - r.c.wood && r.stone === 30 - r.c.stone && r.again === false, J(r));
  await seen(A, SB, { t: 1 }); await sleep(4500); assert.equal((await site(B, SB)).iv.t, 1, 'it is still there when the host has told of it');
});

test('its hours too, one site or all of them; and nobody may set them for another realm, or take a level that is not next', T, async () => {
  await go(B, id => __E('tyHours')(realmstead.structById.get(id), 3), SB); await seen(A, SB, { hr: 3 }); await go(B, () => __E('tyHours')(null, 2)); await seen(A, SB, { hr: 2 });
  await go(B, ([a, b]) => { const N = realmstead.mp.net, q = d => N.req(d); q({ op: 'site', id: a, k: 't', lv: 1 }); q({ op: 'hours', id: a, hr: 3 }); q({ op: 'site', id: b, k: 't', lv: 5 }); q({ op: 'site', id: b, k: 'zz', lv: 1 }); q({ op: 'hours', id: b, hr: 'x' }); q({ op: 'site', id: b, k: 'c', lv: 1 }); }, [SA, SB]);
  await seen(A, SB, { c: 1 }); const a = await site(A, SA), b = await site(A, SB); assert.deepEqual([a.iv, a.hr], [{ t: 0, c: 0, h: 0, f: 0 }, 1], 'the host\'s own site'); assert.equal(b.iv.t, 1, J(b)); assert.ok(b.hr >= 0 && b.hr <= 3);
});

test('trouble at the guest\'s site is told to it, and while its tools are down it gets nothing; its hunger counts on the host', T, async () => {
  // (held there on the host until the guest has it: the host's own reckoning may ease it any moment)
  await go(A, id => { const E = __E, s = realmstead.structById.get(id); E('tyStage')(s, 3); window.__hold = setInterval(() => { if ((s.ur | 0) !== 3) E('tyStage')(s, 3, 1); }, 100); }, SB); await seen(B, SB, { ur: 3 }); await go(A, () => clearInterval(window.__hold));
  const n = await ev(B, id => { const E = __E, s = realmstead.structById.get(id), st = {}; s.acc = null; for (let i = 0; i < 25; i++) E('runWork')(s, 1, st, E('colony').stats, E('colony').tech); return [st, s.status]; }, SB); assert.deepEqual(n[0], {}); assert.match(n[1], /down|feast|way|workers/i);
  await go(B, () => { __E('colony').hungry = true; __E('colony').foodDebt = 6; for (const k of ['bread', 'berries', 'grain', 'cooked', 'mushrooms']) __E('inv')[k] = 0; }); await until(A, f => __E('tyRealm')(f).hungry === true, { arg: RB, timeout: 15000 });
  await go(B, () => { __E('colony').hungry = false; __E('colony').foodDebt = 0; __E('inv').bread = 300; }); await until(A, f => __E('tyRealm')(f).hungry === false, { arg: RB, timeout: 15000 });
});

test('a guest\'s feast: paid once from its purse, the tables stand on both pages, its people sit there on both, the trouble is over', T, async () => {
  const r = await ev(B, () => { const E = __E, inv = E('inv'); inv.coins = 100; const p = E('tyPrice')('feast').coins, ok = E('tyCure')('feast'); return { ok, p, coins: inv.coins, again: E('tyCure')('feast') }; }); assert.ok(r.ok && r.coins === 100 - r.p && r.again === false, J(r));
  const find = p => until(p, f => { const s = __E('structs').find(s => s.type === 'feast' && s.fac === f); return !!s && (s.stations || []).length >= 12; }, { arg: RB, timeout: 20000 }); await find(A); await find(B); await seen(A, SB, { ur: 0 }); await seen(B, SB, { ur: 0 });
  const sits = f => { const s = __E('structs').find(s => s.type === 'feast' && s.fac === f); if (!s) return false; const L = realmstead.mobs.filter(m => m.kind === 'villager' && m.fac === f && !m.dead && Math.hypot(m.x - s.x, m.z - s.z) < 9 && m.pose === 'sit' && m.lift > realmstead.groundAt(m.x, m.z) - 0.6); return L.length >= 3; };
  await until(A, sits, { arg: RB, timeout: 90000 }); await until(B, sits, { arg: RB, timeout: 20000 });
  const at = p => ev(p, f => { const s = __E('structs').find(s => s.type === 'feast' && s.fac === f); return [Math.round(s.x * 10), Math.round(s.z * 10), s.lvl || 1]; }, RB); assert.deepEqual(await at(B), await at(A));
  // cleared away on both
  await go(A, f => { __E('facById')[f].cu.feast -= 0.4; }, RB); const gone = p => until(p, f => !__E('structs').some(s => s.type === 'feast' && s.fac === f), { arg: RB, timeout: 60000 }); await gone(A); await gone(B);
  await until(B, f => !realmstead.mobs.some(m => m.kind === 'villager' && m.fac === f && !m.dead && m.pose === 'sit'), { arg: RB, timeout: 20000 });
});

test('the world keeps it: what the host saves has the guest\'s levels and hours; nothing went wrong on either page', T, async () => {
  const s = await ev(A, id => { const q = JSON.parse(JSON.stringify(__E('serialize')())).structs.find(q => q.id === id); return { iv: q.iv, hr: q.hr, feast: JSON.parse(JSON.stringify(__E('serialize')())).structs.some(q => q.type === 'feast') }; }, SB);
  assert.equal(s.iv.t, 1); assert.equal(s.iv.c, 1); assert.equal(s.feast, false); assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});
