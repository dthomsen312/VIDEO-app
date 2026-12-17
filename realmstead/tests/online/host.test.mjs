// The host's own line: when it drops for a while, or the host's computer sleeps, the friend who kept the world going
// keeps it, and the returning host joins them afresh instead of saving its stale copy over their play. A short blip
// changes nothing. A host still loading its world answers no one until the world is in.
// Run: python3 build.py, then  node --test --test-concurrency=1 tests/online/host.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid, go, autoPump, fakeClient } from './harness.mjs';

let srv, browser;
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::|offline/.test(e));

before(async () => { srv = await startServer(8797); browser = await launch(); });
after(async () => { if (browser) await browser.close(); if (srv) srv.stop(); });

// two friends in a new world: A hosts it, B is A's guest
async function pair() {
  const A = await openPlayer(browser, srv.url, { uid: newUid(), name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  const B = await openPlayer(browser, srv.url, { uid: newUid(), name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  const uB = await ev(B, () => realmstead.mp.MY_ID);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  assert.equal(await ev(A, () => realmstead.mp.net.isHost), true);
  assert.equal(await ev(B, () => realmstead.mp.net.isHost), false);
  return { A, B, W };
}
// the page keeps running, but no line gets through: the open one closes and no new one can be made
const offline = p => go(p, () => { window.__WS = window.WebSocket; window.WebSocket = function () { throw new Error('offline'); }; realmstead.mp.MP.room._sock().close(); });
const online = p => go(p, () => { window.WebSocket = window.__WS; });
const savedHas = (p, f) => ev(p, async f => { const d = await realmstead.mp.loadWorld(); return !!(d && d.factions.some(x => x.id === f)); }, f);
const roles = async (...ps) => JSON.stringify(await Promise.all(ps.map(p => ev(p, () => ({ host: realmstead.mp.net.isHost, loading: !!realmstead.mp.MP.loading, joining: !!realmstead.mp.MP.joining, up: realmstead.mp.MP.room.connected() })))));
// in the world as a guest, knowing the realm f
const guestKnowing = (p, f) => until(p, f => { const m = realmstead.mp; return m.net.active && !m.MP.loading && !m.MP.joining && !m.net.isHost && !!m.facById[f]; }, { arg: f, timeout: 90000 }).then(() => true, () => false);

test('a host cut off for a while joins the friend who kept the world going', T, async () => {
  const { A, B } = await pair();
  try {
    const sinceA = await ev(A, () => realmstead.mp.MP.since);
    await offline(A);
    await until(B, () => realmstead.mp.net.isHost, { timeout: 20000 });
    // B, hosting now, founds a realm, and it is saved
    const RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
    await ev(B, async () => { await realmstead.mp.saveWorld(); });
    assert.equal(await savedHas(B, RB), true);
    await sleep(8000);
    await online(A);
    // A finds B hosting and joins B's world as a guest; what A ran on its own meanwhile is let go
    assert.ok(await guestKnowing(A, RB), 'A joins B as a guest; roles (A, B) now ' + await roles(A, B));
    assert.equal(await ev(B, () => realmstead.mp.net.isHost), true, 'B still hosts');
    assert.notEqual(await ev(A, () => realmstead.mp.MP.since), sinceA, 'A joined afresh');
    assert.equal(await ev(B, () => realmstead.player.fac), RB, 'B still rules its realm');
    // nothing A does now saves over B's world
    await ev(A, async () => { await realmstead.mp.saveWorld(); });
    await sleep(2000);
    assert.equal(await savedHas(B, RB), true, "B's realm is still in the saved world");
    assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
  } finally { await closePlayer(A); await closePlayer(B); }
});

test('a short blip on the host line changes nothing', T, async () => {
  const { A, B } = await pair();
  try {
    const sinceA = await ev(A, () => realmstead.mp.MP.since);
    await go(B, () => { window.__hosted = false; setInterval(() => { if (realmstead.mp.net.isHost) window.__hosted = true; }, 50); });
    await offline(A);
    await sleep(1000);
    await online(A);
    await until(A, () => realmstead.mp.MP.room.connected(), { timeout: 15000 });
    await sleep(8000);
    assert.equal(await ev(B, () => window.__hosted), false, 'B never took over');
    assert.equal(await ev(A, () => realmstead.mp.net.isHost), true, 'A hosts on');
    assert.equal(await ev(A, () => realmstead.mp.MP.since), sinceA, 'A did not have to load the world again');
    // B follows A on A's new line
    assert.equal(await ev(B, () => realmstead.mp.MP.hostPeer), await ev(A, () => realmstead.mp.MP.peer));
    assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
  } finally { await closePlayer(A); await closePlayer(B); }
});

test('a host whose computer sleeps is replaced, and on waking joins the new host', T, async () => {
  const { A, B } = await pair();
  const cdp = await A.context().newCDPSession(A);
  try {
    // A's page stops dead (its line stays open, so the server still lists it)
    await A.auto.stop();
    await cdp.send('Debugger.enable');
    await cdp.send('Debugger.pause');
    const took = await until(B, () => realmstead.mp.net.isHost, { timeout: 40000 }).then(() => true, () => false);
    if (!took) await cdp.send('Debugger.resume');
    assert.ok(took, 'B takes over from a host that went silent');
    const RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
    await ev(B, async () => { await realmstead.mp.saveWorld(); });
    // A wakes up
    await cdp.send('Debugger.resume');
    A.auto = autoPump(A);
    assert.ok(await guestKnowing(A, RB), 'A joins B as a guest; roles (A, B) now ' + await roles(A, B));
    assert.equal(await ev(B, () => realmstead.mp.net.isHost), true, 'B still hosts');
    await ev(A, async () => { await realmstead.mp.saveWorld(); });
    await sleep(2000);
    assert.equal(await savedHas(B, RB), true, "B's realm is still in the saved world");
    assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
  } finally { await cdp.send('Debugger.resume').catch(() => {}); await closePlayer(A); await closePlayer(B); }
});

test('a host still loading its world answers no one until the world is in', T, async () => {
  // A founds a world and a realm, saves, and goes
  const uA = newUid();
  let A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  const RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await ev(A, async () => { await realmstead.mp.saveWorld(); });
  const ctx = A.ctx; await closePlayer(A);
  // A comes back; making the world takes a while this time
  A = await openPlayer(browser, srv.url, { context: ctx, path: '/?w=' + W });
  let F;
  try {
    await go(A, () => {
      const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms === 60 ? 4000 : ms, ...a);
      window.__loadEnd = 0; setInterval(() => { const m = realmstead.mp; if (!window.__loadEnd && m.net.active && !m.MP.loading && !m.MP.joining) window.__loadEnd = Date.now(); }, 20);
    });
    await playWithFriends(A);
    await until(A, () => realmstead.mp.MP.loading, { timeout: 60000 });
    // someone arrives meanwhile and asks the host for the latest world
    F = fakeClient(srv.url, W, newUid(), 'Fay');
    await F.ready;
    F.send({ t: 'emit', topic: 'q', data: { op: 'hello' } });
    await F.next(m => m.t === 'ev' && m.topic === 'h' && m.data && m.data.t === 'snap', 60000);
    const got = Date.now();
    await inWorld(A);
    const end = await ev(A, () => window.__loadEnd);
    assert.ok(end && got >= end, 'the host answered ' + (end ? (end - got) + ' ms before its world was in' : 'before it was in the world'));
    assert.equal(await savedHas(A, RA), true, 'the saved world is still the real one');
    assert.equal(await ev(A, () => !!realmstead.mp.MP.saveWarned), false, 'no false warning that the world could not be saved');
    assert.deepEqual(errs(A), []);
  } finally { if (F) await F.close(); await closePlayer(A); }
});
