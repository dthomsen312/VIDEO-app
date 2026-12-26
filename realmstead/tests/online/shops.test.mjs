// Shops in a shared world (edits144). Who holds which shop is the world's: a guest's purchase is asked of the host, which
// keeps the list and tells everyone; the till and the stock are each owner's own, on their page. A shop two players buy at
// once goes to the one the host heard first, and the other has their coins back. Kept while its owner is away; sold, it is
// anybody's again. A friend's step in the world stands by their name.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/shops.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep, go } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, W, K, ctxB;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have
async function openDoor(url, { uid, name, path = '/', context }) {
  const ctx = context || await browser.newContext({ viewport: { width: 480, height: 270 } });
  if (!context) {
    await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
    await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
    await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
      const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
      body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
      const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];
      await route.fulfill({ response: resp, body, headers });
    });
  }
  return openPlayer(browser, url, { context: ctx, path });
}
const shop = (p, k) => ev(p, k => { const o = __E('SHOPS')[k], q = (__E('colony').shops || {})[k]; return { o: o || null, rec: q ? { t: q.t, lv: q.lv } : null, coins: __E('inv').coins || 0 }; }, k);
// stands a player at the counter of shop k
const stand = (p, k) => go(p, k => { const s = realmstead.shopBy(k), P = realmstead.player; P.x = s.cx; P.z = s.cz; P.y = realmstead.groundAt(P.x, P.z) + 0.1; P.vx = P.vy = P.vz = 0; }, k);

before(async () => {
  srv = await startServer(8806); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W }); ctxB = B.ctx;
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  // stalls of the village nearest the guest, the same on both pages
  K = await ev(B, () => { const P = realmstead.player; return __E('CITIES').filter(c => c.t && c.t.fac && c.stalls.length > 1).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 2).flatMap(c => realmstead.shopList(c).filter(s => s.stall).slice(0, 2).map(s => s.k)); });
  assert.ok(K.length >= 3, 'stalls to buy: ' + K);
  assert.deepEqual(await ev(A, K => K.map(k => !!realmstead.shopBy(k)), K), K.map(() => true), "the host's page has the same stalls in the same places");
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test("a guest buys a stall: the host has it as theirs, and at its counter a friend sees whose it is", T, async () => {
  const k = K[0]; await stand(B, k);
  const w = await ev(B, k => { __E('inv').coins = 200; const s = realmstead.shopBy(k), w = __E('shopWorth')(s); window.__ok = __E('shopBuy')(s); return w; }, k);
  assert.equal(await ev(B, () => window.__ok), true);
  await until(A, ([k, u]) => { const o = __E('SHOPS')[k]; return !!o && o.o === u && o.lv === 1; }, { arg: [k, uB], timeout: 10000 });
  await sleep(2500);
  const b = await shop(B, k); assert.deepEqual([b.o, b.coins], [{ o: uB, lv: 1 }, 200 - w], 'the guest paid once and still holds it');
  await stand(A, k);
  const seen = await until(A, k => { const st = __E('stationsNear')(realmstead.player.x, realmstead.player.z, 3).find(s => s.sk === k); return st && { b: __E('plateOf')(st).b, acts: __E('getActions')().filter(a => ['E', 'G', 'L'].includes(a.key)).map(a => a.key + ' ' + a.label) }; }, { arg: k, timeout: 8000 });
  assert.equal(seen.b, 'Bea’s', JSON.stringify(seen));
  assert.ok(!seen.acts.some(a => /till|Buy it/.test(a)), "a friend's till is not yours to take, nor their shop for sale: " + JSON.stringify(seen.acts));
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test("it grows and the host knows; the till is its owner's alone", T, async () => {
  const k = K[0];
  await go(B, k => { __E('inv').coins = 200; const s = realmstead.shopBy(k); __E('shopGrow')(s); }, k);
  await until(A, k => (__E('SHOPS')[k] || {}).lv === 2, { arg: k, timeout: 10000 });
  await go(A, () => { __E('time=time+0.5'); });   // half a day on, on the host's clock
  const t = await until(B, k => { const q = __E('colony').shops[k]; return q && q.t > 5 && q.t; }, { arg: k, timeout: 20000 });
  assert.ok(t > 5, "the guest's till fills with the host's days: " + t);
  assert.equal((await shop(A, k)).rec, null, "nothing of it on the host's own page");
  // what the host sees of it wears the guest's colours
  const col = await until(A, k => { const m = realmstead.SHOPM.get(k); return m && m.g && { col: m.col, want: __E('shopCol')(__E('SHOPS')[k].o) }; }, { arg: k, timeout: 10000 });
  assert.equal(col.col, col.want);
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test("a shop both buy at once goes to the one the host heard first; the other has their coins back", T, async () => {
  const k = K[1];
  await go(A, k => { __E('inv').coins = 300; __E('shopBuy')(realmstead.shopBy(k)); }, k);
  assert.equal((await shop(A, k)).o.o, uA);
  // the guest's page has not heard yet when it buys
  await until(B, k => !!__E('SHOPS')[k], { arg: k, timeout: 10000 });
  await go(B, k => { __E('inv').coins = 300; __E('myStep=()=>({i:6,pts:100,w:{},next:null,frac:1})'); delete __E('SHOPS')[k]; __E('shopBuy')(realmstead.shopBy(k)); window.__after = __E('inv').coins; }, k);
  assert.ok(await ev(B, () => window.__after < 300), 'the guest paid for it');
  await until(B, () => (__E('inv').coins || 0) >= 300, { timeout: 15000 });
  const b = await shop(B, k), a = await shop(A, k);
  assert.deepEqual([b.o.o, b.rec, a.o.o], [uA, null, uA], JSON.stringify({ a, b }));
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test("a friend's step in the world stands by their name", T, async () => {
  await until(A, u => (realmstead.mp.avByUid(u) || {}).st === 6, { arg: uB, timeout: 10000 });
  await until(A, () => [...document.querySelectorAll('#mp-list .p')].some(p => /Bea/.test(p.textContent) && p.querySelector('.stm')), { timeout: 10000 });
  const tag = await ev(A, u => (realmstead.mp.avByUid(u).tagHtml || ''), uB);
  assert.ok(!tag || /class="stm"/.test(tag), tag.slice(0, 200));
});

test("the guest leaves and comes back: the shop is still theirs, with what is in its till", T, async () => {
  const k = K[0]; await go(B, k => { __E('colony').shops[k].t = 12; __E('saveMine')(); }, k); await sleep(1500);
  await closePlayer(B); await sleep(1500);
  assert.deepEqual((await shop(A, k)).o, { o: uB, lv: 2 }, 'kept while its owner is away');
  B = await openDoor(srv.url, { path: '/?w=' + W, context: ctxB });
  await playWithFriends(B); await inWorld(B);
  const b = await until(B, k => { const o = __E('SHOPS')[k], q = (__E('colony').shops || {})[k]; return o && q && { o, t: q.t, lv: q.lv }; }, { arg: k, timeout: 20000 });
  assert.deepEqual([b.o, b.lv], [{ o: uB, lv: 2 }, 2]); assert.ok(b.t >= 11.9, 'the till as it was left: ' + b.t);
});

test('sold, it is anybody’s again', T, async () => {
  const k = K[0];
  await go(B, k => { window.__c0 = __E('inv').coins || 0; __E('shopSell')(realmstead.shopBy(k)); }, k);
  assert.ok(await ev(B, () => (__E('inv').coins || 0) > window.__c0));
  await until(A, k => !__E('SHOPS')[k], { arg: k, timeout: 10000 });
  await sleep(3000);
  const b = await shop(B, k); assert.deepEqual([b.o, b.rec], [null, null], 'it does not come back to its seller');
  await go(A, k => { __E('inv').coins = 300; __E('myStep=()=>({i:6,pts:100,w:{},next:null,frac:1})'); __E('shopBuy')(realmstead.shopBy(k)); }, k);
  await until(B, ([k, u]) => (__E('SHOPS')[k] || {}).o === u, { arg: [k, uA], timeout: 12000 });
  assert.deepEqual(errs(A), []);
});

// (last: the host leaves)
test("the host leaves: the next one keeps everybody's shops", T, async () => {
  const k = K[0]; await closePlayer(A);
  await until(B, () => realmstead.mp.net.isHost, { timeout: 60000 });
  await sleep(2000);
  assert.deepEqual((await shop(B, k)).o, { o: uA, lv: 1 });
  assert.ok(await ev(B, k => !!(__E('worldData')().shops || {})[k], k), 'and saves them with the world');
  assert.deepEqual(errs(B), []);
});
