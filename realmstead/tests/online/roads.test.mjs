// A friend joining a new world plays without a stall as the host's roads arrive (the owner, 20 December: "It's literally
// unplayable because it's so choppy and so laggy"). In a new world's first minutes the host lays a road every few seconds
// and sends each one; a guest laid each again the moment it came, in the handler of the message (median 11 ms, up to
// 181 ms for a mountain path, whose trail it searched for again). The guest now lays them a slice a frame, and a mountain
// path comes with its trail, the host's own.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/roads.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, go, sleep } from './harness.mjs';

let srv, browser, A, B;
const uA = newUid(), uB = newUid();
const ev = (p, fn, arg) => p.evaluate(fn, arg);

before(async () => {
  srv = await startServer(8798); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test('the host\'s roads reach a guest without holding a frame, each laid as the host laid it', { timeout: 900000 }, async () => {
  // time every message the guest's line hands the game
  await go(B, () => { const ws = realmstead.mp.MP.room._sock(), h = ws.onmessage; window.__ws = [];
    ws.onmessage = function (e) { const t = performance.now(); try { return h.call(this, e); } finally { let k = '?'; try { const m = JSON.parse(e.data); k = m.t === 'ev' ? (m.data && m.data.t) || 'ev' : m.t; } catch (x) { } window.__ws.push([k, performance.now() - t]); } }; });
  const n0 = await ev(A, () => realmstead.roads.length);
  // the host plays on quickly while its roads are laid; the guest plays on as it would
  await A.auto.stop();
  for (let k = 0; k < 160; k++) {
    await ev(A, () => __pump(40, 33));
    await sleep(40);
    if (k > 20 && await ev(A, () => !realmstead.roadQueue.length) && k % 10 === 0) break;
  }
  A.auto = (await import('./harness.mjs')).autoPump(A);
  const nA = await ev(A, () => realmstead.roads.length);
  await until(B, n => realmstead.roads.length >= n && !((realmstead.mp.MP.rdQ || []).length) && !realmstead.mp.MP.rdJob, { arg: nA, timeout: 180000 }).catch(() => {});
  const rd = await ev(B, () => window.__ws.filter(x => x[0] === 'rd').map(x => +x[1].toFixed(1)));
  const all = await ev(B, () => window.__ws.map(x => x[0] + ':' + x[1].toFixed(1)).filter(s => +s.split(':')[1] > 8));
  const key = r => r.pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const roadsOf = p => ev(p, () => realmstead.roads.map(r => ({ pts: r.pts.map(q => [+q[0], +q[1]]), pk: r.pk ? r.pk.join(',') : null })));
  const ra = await roadsOf(A), rb = await roadsOf(B);
  const mtnB = rb.filter(r => r.pk), mtnDiff = mtnB.filter(r => { const a = ra.find(q => q.pk === r.pk); return !a || key(a) !== key(r); }).length;
  const info = JSON.stringify({ n0, nA, nB: rb.length, rd: rd.length, rdMax: Math.max(0, ...rd), rdMed: rd.slice().sort((a, b) => a - b)[rd.length >> 1], slow: all.slice(0, 12), mtn: mtnB.length, mtnDiff });
  console.log(info);
  assert.ok(rd.length >= 5, 'the guest was sent roads as the host laid them: ' + info);
  assert.ok(Math.max(...rd) < 8, 'no road held the guest for 8 ms or more where it came in: ' + info);
  assert.equal(rb.length, ra.length, 'the guest has every road the host has: ' + info);
  assert.equal(mtnDiff, 0, 'each mountain path the guest has is the host\'s: ' + info);
  const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});
