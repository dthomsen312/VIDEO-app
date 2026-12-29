// The real wagons in online play (edits193). The host keeps every train; a friend sees the same wagons with the same load and
// their driver on the bench, takes the goods of one they stop, and what a friend has bought for their caravans goes with a trade.
// Run: python3 build.py, then  node --test --test-concurrency=1 tests/online/wagons.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, RB;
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
before(async () => {
  // (a page served through the test's door is not counted as this machine's own, and Chromium would keep it from the
  // world server on this machine: that check is off for this test)
  srv = await startServer(8822); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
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

const J = JSON.stringify;
test('a friend sees a train of the host’s as it is: its wagons, what each carries, a driver on every bench', T, async () => {
  const p = await ev(B, () => [realmstead.player.x, realmstead.player.z]);
  const made = await ev(A, p => { const E = __E, R = realmstead, f = R.factions.find(f => !f.fallen && !f.human && f.id !== R.player.fac && E('capitalOf')(f.id)), L = E('wagLine')([[p[0] - 70, p[1] + 9], [p[0], p[1] + 9], [p[0] + 70, p[1] + 9]], f.id);
    const out = E('wagTrain')(f.id, L, 74, { grain: 14, planks: 10 }, { size: 'wagon', escorts: 0 }); for (const m of out) { m.parked = true; m.stay = true; } window.__train = out; return { fac: f.id, n: out.length, w: out.map(m => [m.id, m.cargo, m.size]) }; }, p);
  assert.equal(made.n, 2, J(made));
  const seen = await until(B, w => { const M = realmstead.mp.MP.pups, L = w.map(q => M.get(q[0])); if (L.some(m => !m || !m.rig.wag || !m.rig.wag.on || !m.drv || !m.rig.wag.load.length)) return null; return L.map(m => ({ cargo: m.cargo, size: m.size, sits: !!m.drv.fsat, high: m.drv.y - realmstead.groundAt(m.drv.x, m.drv.z), by: Math.hypot(m.drv.x - m.x, m.drv.z - m.z) })); }, { arg: made.w, timeout: 60000 });
  seen.forEach((q, i) => { assert.deepEqual(q.cargo, made.w[i][1], 'its load: ' + J(seen)); assert.equal(q.size || 'wagon', 'wagon'); assert.ok(q.sits && q.high > 0.5 && q.high < 1.8 && q.by < 5, 'its driver on the bench: ' + J(seen)); });
});

test('a friend who stops one gets its goods; the empty wagon stays on the road on both pages', T, async () => {
  const id = await ev(A, () => window.__train[1].id);
  const had = await ev(B, () => ({ ...__E('inv') }));
  await ev(B, id => { const m = realmstead.mp.MP.pups.get(id), P = realmstead.player; const s = [Math.cos(m.face), -Math.sin(m.face)]; P.x = m.x - Math.sin(m.face) * 2 + s[0] * 1.9; P.z = m.z - Math.cos(m.face) * 2 + s[1] * 1.9; P.y = realmstead.groundAt(P.x, P.z); __E('inv').sword = 1; P.sel = __E('TOOLS').indexOf('sword'); }, id);
  for (let i = 0; i < 60; i++) { const left = await ev(B, id => { const m = realmstead.mp.MP.pups.get(id); if (!m || m.dead) return 0; __E('attackMob')(m); Object.assign(realmstead.player, { hp: 100 }); return 1; }, id); if (!left) break; await sleep(200); }
  const got = await until(B, had => { const I = __E('inv'), d = {}; for (const k of ['grain', 'planks']) if ((I[k] || 0) > (had[k] || 0)) d[k] = I[k] - (had[k] || 0); return Object.keys(d).length ? d : null; }, { arg: had, timeout: 30000 });
  const load = await ev(A, () => window.__train[1].cargo); assert.deepEqual(got, load, 'what the wagon had on it: ' + J([got, load]));
  await sleep(1500); const stay = p => ev(p, () => [...__E('WAG').list].filter(w => w.left && w.g.parent).length); assert.deepEqual([await stay(A), await stay(B)], [1, 1], 'an empty wagon left standing');
  assert.equal(await ev(A, () => window.__train[0].hp > 0 && !window.__train[0].dead), true, 'only the one they stopped');
});

test('what a friend has bought for their caravans goes with their trade, and never more than there is', T, async () => {
  const mk = await ev(A, ([u, rb]) => { const R = realmstead, t = R.mp.avByUid(u), s = __E('addStruct')('market', t.x + 9, t.z - 9, { owner: u, fac: rb, face: 0, workers: [] }); return s.id; }, [uB, RB]);
  await until(B, id => !!__E('structById').get(id), { arg: mk, timeout: 30000 });
  const F = await ev(A, rb => { const E = __E, R = realmstead, f = R.factions.find(f => !f.fallen && f.id !== rb && f.id !== R.player.fac && !E('humanRealm')(f) && !E('atWar')(f.id, rb) && E('capitalOf')(f.id)); f.stock = Object.assign(f.stock || {}, { iron: 60 }); return f.id; }, RB);
  await ev(B, ([mk, F]) => { __E('pth')().kit = { wgspeed: 2, wgarm: 1, wgstr: 3 }; __E('net').req({ op: 'trade', fid: F, give: { coins: 5 }, get: { iron: 7 }, hire: false, mk, lv: __E('wagLv')() }); __E('net').req({ op: 'trade', fid: F, give: { coins: 5 }, get: { iron: 5 }, hire: false, mk, lv: [9, -4, 'x'] }); }, [mk, F]);
  const L = await until(A, u => { for (let i = 0; i < 20; i++) { __E('processRoads')(20); __E('processCaravans')(20); } const L = realmstead.mobs.filter(m => m.kind === 'caravan' && !m.dead && m.dest && m.dest.player === u); return L.length > 1 ? L.map(m => [m.cargo.iron, m.lv, m.maxHp]) : null; }, { arg: uB, timeout: 120000 });
  L.sort((a, b) => b[0] - a[0]); assert.deepEqual(L.map(q => q.slice(0, 2)), [[7, [2, 1, 3]], [5, [3, 0, 0]]], J(L)); assert.ok(L[0][2] > L[1][2] * 2, 'the stronger one stands more: ' + J(L));
  assert.deepEqual([errs(A), errs(B)], [[], []]);
});
