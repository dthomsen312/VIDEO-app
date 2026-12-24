// A friend's dig on your page (the owner, 20 December: "when I dig the ground, I need you to make sure that the grass
// that's touching that ground breaks as well"): a friend digs a pit beside you, and on your page the grass and plants
// there go with the dug ground the moment the dig arrives, not when the slow pass over the grass comes round to them.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/dig.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid, go } from './harness.mjs';
import { HELP } from '../play/dighelp.mjs';

let srv, browser, A, B;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);

before(async () => {
  srv = await startServer(8800); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  for (const p of [A, B]) await p.evaluate(`(${HELP})()`);
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test("a friend's dig takes the grass and plants with the ground on your page, the moment it arrives", T, async () => {
  const sp = await ev(B, () => __D.spots(1, 30)[0]);
  assert.ok(sp, 'open meadow near the start');
  // you (B) stand 4 m from the spot, so the grass round it is laid on your page; the friend (the host) stands by it
  await go(B, sp => __D.put(sp.x + 4, sp.z), sp);
  await go(A, sp => __D.put(sp.x - 3, sp.z), sp);
  await until(B, sp => __D.things(sp.x, sp.z, 3).filter(t => t.k === 'blade').length > 20, { arg: sp, timeout: 30000 });
  // the friend digs a pit there: two strokes, as deep as the shovel takes them
  await go(A, sp => { const R = realmstead, g = R.groundAt(sp.x, sp.z); R.carve(sp.x, g - 0.6, sp.z, 1.9, false); R.carve(sp.x, g - 1.4, sp.z, 1.9, false); }, sp);
  // on your page, the first moment the floor there shows the pit: nothing stands off it, or on the ground dug away
  let r = null; const t0 = Date.now();
  while (!r && Date.now() - t0 < 30000) {
    r = await ev(B, sp => { const R = realmstead, g = R.groundAt(sp.x, sp.z), f = R.floorAt(sp.x, g + 0.5, sp.z);
      if (g - f < 0.5) return null; const L = __D.things(sp.x, sp.z, 4.5); return { dug: g - f, n: L.length, off: __D.offFloor(L), on: __D.onDug(L) }; }, sp);
    if (!r) await sleep(25);
  }
  assert.ok(r, "the friend's dig reached your page");
  assert.equal(r.off.length, 0, `${r.off.length} of ${r.n} things stand off the dug floor (pit ${r.dug.toFixed(2)} m): ${JSON.stringify(r.off.slice(0, 6))}`);
  assert.equal(r.on.length, 0, `${r.on.length} things stand on ground dug away: ${JSON.stringify(r.on.slice(0, 6))}`);
});
