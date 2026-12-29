// A castle in a shared world (edits189). Whose castle it is decides who may choose: a guest who rules one asks the host, who does it and tells everybody; what a
// guest pays for and is refused comes back. The vault's coins are the castle's, counted by the host. A rare find goes to whoever the host hears first and to
// nobody else; put up in a friend's castle it is there for all to see and only its ruler takes it down. All of it stays when the host goes, and is there for who comes back.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/castle.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep, go } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, W, id, RB, ctxA;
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
// what a page knows of the castle: its record, how a room is furnished, whose it is
const know = (p, id) => ev(p, id => { const E = __E, t = E('structById').get(id); return { m: JSON.parse(JSON.stringify(E('KEEP').m[id] || {})), got: JSON.parse(JSON.stringify(E('KEEP').got)), mine: E('keepMine')(t), fac: t.fac, coins: E('inv').coins || 0, finds: [...E('findsMine')()].sort() }; }, id);
// stands a player at a station of the castle and says what E offers there
const at = (p, id, kind, key) => ev(p, ([id, kind, key]) => { const E = __E, t = E('structById').get(id), s = t.stations.find(s => s.kind === kind && (!key || s.room === key || s.pl === key)), P = realmstead.player; if (!P.alive) realmstead.respawn(); Object.assign(P, { x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, hp: 100, food: 100, sit: null }); return E('getActions')().filter(a => a.of === s).map(a => a.say); }, [id, kind, key]);

before(async () => {
  srv = await startServer(8819); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' }); ctxA = A.ctx;
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  await ev(A, () => { realmstead.forceRule(); }); RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const m = realmstead.mp, F = m.facById[rb], a = m.avByUid(u); return !!F && F.ruler === u && !!a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  // the smallest castle of the land, a lord's until Bea takes it
  id = await ev(A, () => { const E = __E, c = realmstead.cities.filter(c => c.castle).sort((a, b) => a.castle - b.castle)[0]; return E('towers').find(t => t.city === c && t.tier >= 4).id; });
  await sleep(1500); await go(A, ([id, rb]) => { __E('captureTower')(__E('structById').get(id), rb); }, [id, RB]);
  await until(B, ([id, rb]) => { const t = __E('structById').get(id); return !!(t && t.fac === rb && t.plan && t.stations); }, { arg: [id, RB], timeout: 40000 });
});
after(async () => { for (const p of [A, B]) if (p) await closePlayer(p).catch(() => {}); if (browser) await browser.close(); if (srv) srv.stop(); });

test('a castle a friend takes is theirs to choose for, on their page and not on the host’s; its lord’s vault is in it', T, async () => {
  await until(B, id => { const k = __E('KEEP').m[id]; return k && k.v && k.v.n === 1; }, { arg: id, timeout: 20000 });
  const a = await know(A, id), b = await know(B, id); assert.deepEqual([a.mine, b.mine], [false, true]); assert.deepEqual(a.m, b.m); assert.equal(b.m.v.n, 1); assert.ok(b.m.v.c >= 150);
  assert.deepEqual([await at(A, id, 'csign'), await at(A, id, 'cvault')], [[], []], 'the host is offered nothing there'); assert.deepEqual(await at(B, id, 'cvault'), ['Vault']); assert.equal((await at(B, id, 'csign')).length, 1); assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test('the friend gives a room a use at its sign: paid on their page, furnished on both; what the host refuses is paid back', T, async () => {
  const room = await ev(B, id => { const E = __E, t = E('structById').get(id), Q = t.plan, r = Object.values(Q.rooms).find(r => E('casCan')(r) && r.use !== 'library' && E('casFits')(Q, r.id, 'library')); Object.assign(E('inv'), { coins: 3000, planks: 300, iron: 100, steel: 50, wood: 100, stone: 100 }); return { id: r.id, was: r.use, price: E('casPrice')(r, 'library').coins }; }, id);
  await at(B, id, 'csign', room.id); await go(B, ([id, r]) => { const E = __E, t = E('structById').get(id); E('openKeep')(t, r, 'room'); document.querySelector('#keep-body [data-keep="use:library"]').click(); }, [id, room.id]);
  await until(A, ([id, r]) => __E('structById').get(id).plan.rooms[r].use === 'library', { arg: [id, room.id], timeout: 15000 }); await until(B, ([id, r]) => __E('structById').get(id).plan.rooms[r].use === 'library', { arg: [id, room.id], timeout: 15000 });
  const b = await know(B, id); assert.equal(b.coins, 3000 - room.price, 'paid once'); assert.equal((await know(A, id)).m.u[room.id], 'library');
  // for a hall that is fixed, and for a castle that is not hers
  await go(B, id => { __E('keepAsk')({ id, a: 'use', r: 'hall', u: 'guest' }, { coins: 70 }); }, id); await until(B, n => __E('inv').coins === n, { arg: 3000 - room.price, timeout: 10000 }); assert.equal(await ev(A, id => __E('keepAsk')({ id, a: 'use', r: 'L1a', u: 'guest' }, {}), id), false, 'nor does the host choose there'); assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test('the vault’s coins are counted by the host: in, out, and what it cannot hold comes back', T, async () => {
  await at(B, id, 'cvault'); const c0 = (await know(A, id)).m.v.c; await go(B, id => { const E = __E; E('inv').coins = 5000; E('openKeep')(E('structById').get(id), 'R0b', 'vault'); document.querySelector('#keep-body [data-keep="vault:in10"]').click(); }, id); await until(A, ([id, n]) => __E('KEEP').m[id].v.c === n, { arg: [id, c0 + 10], timeout: 10000 });
  await go(B, id => { __E('keepAsk')({ id, a: 'vin', n: 4000 }, { coins: 4000 }); }, id); await until(A, id => __E('KEEP').m[id].v.c === 2000, { arg: id, timeout: 10000 }); await until(B, n => __E('inv').coins === n, { arg: 4990 - (1990 - c0), timeout: 10000 });
  await until(B, id => __E('KEEP').m[id].v.c === 2000, { arg: id, timeout: 10000 }); await go(B, () => { document.querySelector('#keep-body [data-keep="vault:outall"]').click(); }); await until(B, n => __E('inv').coins === n, { arg: 4990 + 10 + c0, timeout: 10000 }); assert.equal((await know(A, id)).m.v.c, 0); await go(B, () => { __E('hideOverlay')('keep'); }); assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});

test('a rare find goes to whoever the host hears first, and is gone for the other', T, async () => {
  await go(B, () => { __E('findAsk')('horse'); }); await until(B, () => __E('findsMine')().includes('horse'), { timeout: 10000 }); const a = await know(A, id); assert.equal(a.got.horse[1], 'Bea'); assert.equal(await ev(A, () => __E('findGive')('horse', __E('MY_ID'))), false); assert.deepEqual(a.finds, []);
  await Promise.all([go(A, () => { __E('findAsk')('cat'); }), go(B, () => { __E('findAsk')('cat'); })]); await sleep(2500); const [x, y] = [await know(A, id), await know(B, id)]; assert.equal([...x.finds, ...y.finds].filter(k => k === 'cat').length, 1, 'one of them has it: ' + JSON.stringify([x.finds, y.finds])); assert.deepEqual(x.got, y.got);
});

test('put up in her castle everybody sees it; only its ruler takes it down; what she does not carry cannot be put up', T, async () => {
  const pl = await ev(B, id => { const t = __E('structById').get(id), s = t.stations.find(s => s.kind === 'cplace' && s.pk === 'p'); return s.pl; }, id); const offer = await at(B, id, 'cplace', pl); assert.ok(offer.includes('The White Horse'), JSON.stringify(offer)); await go(B, ([id, p]) => { __E('keepAsk')({ id, a: 'up', p, k: 'horse' }); }, [id, pl]);
  await until(A, ([id, p]) => ((__E('KEEP').m[id] || {}).s || {})[p] === 'horse', { arg: [id, pl], timeout: 10000 }); await until(B, ([id, p]) => ((__E('KEEP').m[id] || {}).s || {})[p] === 'horse', { arg: [id, pl], timeout: 10000 }); assert.ok(!(await know(B, id)).finds.includes('horse')); assert.deepEqual(await at(A, id, 'cplace', pl), ['The White Horse']); assert.deepEqual(await at(B, id, 'cplace', pl), ['The White Horse', 'Take down']);
  // one she never had: refused, and not given for the asking
  await go(B, ([id, p]) => { realmstead.mp.net.req({ op: 'keep', id, a: 'up', p, k: 'bust' }); }, [id, pl.replace(/\d$/, '1')]); await sleep(1500); const b = await know(B, id); assert.ok(!b.finds.includes('bust') && !Object.values(b.m.s).includes('bust')); assert.equal(await ev(A, ([id, p]) => __E('keepAsk')({ id, a: 'down', p }), [id, pl]), false);
});

test('when the host goes it is all still there, and for one who comes back', T, async () => {
  const was = await know(B, id); await closePlayer(A); A = null; await until(B, () => realmstead.mp.net.active && !realmstead.mp.net.guest(), { timeout: 60000 }); const now = await know(B, id); assert.deepEqual([now.m, now.got], [was.m, was.got]);
  await go(B, id => { __E('keepAsk')({ id, a: 'down', p: Object.keys(__E('KEEP').m[id].s)[0] }); }, id); assert.ok((await know(B, id)).finds.includes('horse'), 'as host she takes it down herself');
  A = await openDoor(srv.url, { uid: uA, name: 'Ann', path: '/?w=' + W }); await playWithFriends(A); await inWorld(A); await until(A, id => !!(__E('KEEP').m[id] || {}).u, { arg: id, timeout: 40000 }); const a = await know(A, id), b = await know(B, id); assert.deepEqual([a.m, a.got], [b.m, b.got]); assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});
