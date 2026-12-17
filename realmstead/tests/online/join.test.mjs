// Joining a shared world on the new site: by link, with a name, and the ways it can go wrong.
// Run: node --test --test-concurrency=1 realmstead/tests/online/join.test.mjs   (builds nothing: run python3 build.py first)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, fakeClient, sleep, newUid, go } from './harness.mjs';

let srv, browser, A, B;
const T = { timeout: 400000 };
const codeOf = p => p.evaluate(() => new URLSearchParams(location.search).get('w'));
const mp = (p, fn, arg) => p.evaluate(fn, arg);

before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

const uA = newUid(), uB = newUid();
let W;

test('two players meet', T, async () => {
  A = await openPlayer(browser, srv.url, { uid: uA, askName: true });
  await playWithFriends(A, { name: 'Ann' });
  await inWorld(A);
  W = await codeOf(A);
  assert.match(W, /^[abcdefghjkmnpqrstuvwxyz23456789]{6}$/, 'the address holds the new world code');
  assert.equal(await mp(A, () => realmstead.mp.net.isHost), true);

  B = await openPlayer(browser, srv.url, { uid: uB, askName: true, path: '/?w=' + W });
  await playWithFriends(B, { name: 'Bea' });
  await inWorld(B);
  assert.equal(await mp(B, () => realmstead.mp.net.isHost), false);
  assert.equal(await mp(A, () => realmstead.mp.SEED), await mp(B, () => realmstead.mp.SEED));
  const sees = (p, uid) => until(p, uid => { const av = [...realmstead.mp.MP.avatars.values()]; return av.length === 1 && av[0].uid === uid; }, { arg: uid, timeout: 90000 });
  await sees(A, uB); await sees(B, uA);
  await until(A, u => realmstead.mp.MP.names.get(u) === 'Bea', { arg: uB, timeout: 45000 });
  await until(B, u => realmstead.mp.MP.names.get(u) === 'Ann', { arg: uA, timeout: 45000 });
});

test('chat both ways', T, async () => {
  const say = (p, text) => p.evaluate(t => { const i = document.getElementById('chat-in'); i.hidden = false; i.value = t; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, text);
  await say(A, 'hello from Ann');
  await until(B, u => realmstead.mp.MP.chat.some(c => c.uid === u && c.text === 'hello from Ann'), { arg: uA, timeout: 15000 });
  await say(B, 'hello from Bea');
  await until(A, u => realmstead.mp.MP.chat.some(c => c.uid === u && c.text === 'hello from Bea'), { arg: uB, timeout: 15000 });
});

test('a road the host lays reaches the guest as it is', T, async () => {
  // a long winding road whose points fall between whole metres
  const at = await mp(A, () => { const P = realmstead.player; return { x: P.x + 40.37, z: P.z + 30.61 }; });
  await go(A, s => { const pts = []; for (let i = 0; i < 600; i++) pts.push([s.x + i * 0.37, s.z + Math.sin(i / 9) * 6.13]); realmstead.addRoad(pts, null); }, at);
  const find = s => { const r = realmstead.roads.find(r => r.pts.length > 1 && Math.hypot(r.pts[0][0] - s.x, r.pts[0][1] - s.z) < 1.5); return r ? r.pts.map(p => [p[0], p[1]]) : null; };
  const theirs = await until(B, find, { arg: at, timeout: 20000 });
  const ours = await mp(A, find, at);
  assert.equal(theirs.length, ours.length, 'every point arrives');
  const off = Math.max(...theirs.map((p, i) => Math.hypot(p[0] - ours[i][0], p[1] - ours[i][1])));
  assert.ok(off < 0.01, 'to the centimetre (off by ' + off.toFixed(3) + ' m)');
});

test("a host cannot slip script into a guest's page through a realm's colour or name", T, async () => {
  await mp(B, () => { document.getElementById('realm').hidden = false; });   // the Kingdoms panel is open on B
  const bad = '#000"><img src=x onerror="window.__pwned=1">';
  const was = await mp(A, () => { const F = realmstead.factions.find(F => !F.fallen); return { id: F.id, color: F.color }; });
  await go(A, ([bad, id]) => {
    const m = realmstead.mp; m.hostReq({ op: 'realm', id: 'p_evil', name: 'Evil', color: '#123456' }, 'u_evilevilevilevil');
    const E = m.facById.p_evil; E.color = bad; E.name = 'Evil"><img src=x onerror="window.__pwned=2">';
    m.facById[id].color = bad;
  }, [bad, was.id]);
  await until(B, () => !!realmstead.mp.facById.p_evil, { timeout: 20000 });
  await sleep(2500);
  assert.equal(await mp(B, () => window.__pwned), undefined, 'no script ran');
  assert.ok(await mp(B, () => realmstead.factions.every(F => /^#[0-9a-f]{6}$/i.test(F.color) && !/[<>"]/.test(F.name))), 'every realm on B has a plain colour and name');
  await mp(B, () => { document.getElementById('realm').hidden = true; });
  await go(A, w => { const m = realmstead.mp; m.facById[w.id].color = w.color; m.facById.p_evil.color = '#123456'; m.facById.p_evil.name = 'Evil'; }, was);
});

test('invite control copies the link', T, async () => {
  await until(A, () => !!document.querySelector('#mp-list .mp-link'), { timeout: 10000 });
  await A.bringToFront();
  await A.evaluate(() => document.querySelector('#mp-list .mp-link').click());
  const got = await until(A, () => navigator.clipboard.readText().catch(() => ''), { timeout: 10000 });
  assert.equal(got, srv.url + '/?w=' + W);
});

test('rejoin after drop', T, async () => {
  const before = await mp(A, u => [...realmstead.mp.MP.avatars.values()].find(a => a.uid === u).peer, uB);
  await mp(B, () => realmstead.mp.MP.room._sock().close());
  await until(A, ([u, old]) => { const av = [...realmstead.mp.MP.avatars.values()].filter(a => a.uid === u); return av.length === 1 && av[0].peer !== old; }, { arg: [uB, before], timeout: 15000 });
  assert.equal(await mp(B, () => realmstead.mp.MP.room.connected()), true);
  assert.equal(await mp(A, u => [...realmstead.mp.MP.avatars.values()].filter(a => a.uid === u).length, uB), 1);
});

test('returning player lands in last world', T, async () => {
  await B.auto.stop();
  await B.goto(srv.url + '/', { waitUntil: 'load', timeout: 180000 });
  const { waitReady, autoPump } = await import('./harness.mjs');
  await waitReady(B); B.auto = autoPump(B);
  await playWithFriends(B);            // the name is remembered: no box this time
  await inWorld(B);
  assert.equal(await codeOf(B), W);
  assert.equal(await mp(B, () => realmstead.mp.MP.world), W);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].filter(a => a.uid === u).length === 1, { arg: uB, timeout: 60000 });
});

test('name cleaning', T, async () => {
  const pos = await mp(A, () => { const p = realmstead.player; return { x: Math.round(p.x * 10) / 10, py: Math.round(p.y * 10) / 10, z: Math.round(p.z * 10) / 10 }; });
  const bad = [['u_fakeempty000000a', ''], ['u_fakelong0000000a', 'a'.repeat(200)], ['u_fakemarkup00000a', '<img src=x onerror=alert(1)>']];
  const fakes = [];
  for (const [uid, name] of bad) {
    const c = fakeClient(srv.url, W, uid, name); await c.ready;
    c.send({ t: 'pres', p: { w: W, s: Date.now(), h: 0, yd: 0, u: uid, ...pos, f: 0, a: 0, fc: '', hp: 100, rd: 0, tl: '' } });
    fakes.push(c);
  }
  await until(A, () => realmstead.mp.MP.avatars.size === 4, { timeout: 20000 });
  await until(A, ids => ids.every(i => realmstead.mp.MP.names.get(i)), { arg: bad.map(b => b[0]), timeout: 45000 });
  const names = await mp(A, ids => ids.map(i => realmstead.mp.MP.names.get(i)), bad.map(b => b[0]));
  assert.equal(names[0], 'A traveller');
  assert.equal(names[1], 'a'.repeat(28));
  assert.ok(!/[<>]/.test(names[2]) && names[2].includes('img src=x'), names[2]);
  await until(A, () => document.getElementById('mp-list').textContent.includes('img src=x'), { timeout: 10000 });
  assert.equal(await mp(A, () => document.querySelectorAll('#mp-list img, #tags img, #chat img').length), 0);
  // a name typed into the name box is cleaned the same way
  assert.equal(await mp(A, () => ONLINE.cleanName('<b>Ann</b>')), 'bAnn/b');
  for (const c of fakes) await c.close();
  await until(A, () => realmstead.mp.MP.avatars.size === 1, { timeout: 20000 });
  assert.deepEqual(A.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e)), []);
  assert.deepEqual(B.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e)), []);
  await closePlayer(A); await closePlayer(B); A = B = null;
});

test('simultaneous founding', T, async () => {
  const W2 = 'race' + Date.now().toString(36);
  const C = await openPlayer(browser, srv.url, { name: 'Cal', path: '/?w=' + W2 });
  const D = await openPlayer(browser, srv.url, { name: 'Dee', path: '/?w=' + W2 });
  try {
    await Promise.all([playWithFriends(C), sleep(120).then(() => playWithFriends(D))]);
    await Promise.all([inWorld(C), inWorld(D)]);
    const sc = await mp(C, () => realmstead.mp.SEED), sd = await mp(D, () => realmstead.mp.SEED);
    assert.equal(sc, sd, 'one world, one seed');
    const hosts = [await mp(C, () => realmstead.mp.net.isHost), await mp(D, () => realmstead.mp.net.isHost)];
    assert.equal(hosts.filter(Boolean).length, 1, 'exactly one host: ' + hosts);
    assert.equal(await mp(C, () => realmstead.mp.MP.world), W2);
  } finally { await closePlayer(C); await closePlayer(D); }
});

test('same player two tabs', T, async () => {
  const uS = newUid();
  const E1 = await openPlayer(browser, srv.url, { uid: uS, name: 'Sam' });
  let E2;
  try {
    await playWithFriends(E1); await inWorld(E1);
    const W3 = await codeOf(E1);
    E2 = await openPlayer(browser, srv.url, { context: E1.ctx, path: '/?w=' + W3 });
    await playWithFriends(E2); await inWorld(E2);
    await sleep(3000);
    const hosts = [await mp(E1, () => realmstead.mp.net.isHost), await mp(E2, () => realmstead.mp.net.isHost)];
    assert.equal(hosts.filter(Boolean).length, 1, 'one host among the two tabs: ' + hosts);
    for (const p of [E1, E2]) {
      assert.equal(await mp(p, () => realmstead.mp.MP.avatars.size), 0, 'your other tab is not another player');
      assert.ok(await mp(p, u => realmstead.factions.filter(f => f.ruler === u).length <= 1, uS));
    }
  } finally { await closePlayer(E2); await closePlayer(E1); }
});
