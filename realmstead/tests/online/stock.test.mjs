// What is taken from shelves and stalls, in online play (edits190). The world is one: what a friend takes from a stall is
// gone on the host's page too, and what the host takes is gone on the friend's. A friend tells the host (op 'stk'), the host
// tells everyone with its news, and a page that says it took something far from where its player stands is not believed.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/stock.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B;
const uA = newUid(), uB = newUid(), T = { timeout: 240000 }, J = JSON.stringify;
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
// (on either page) one baker's stall of the nearest town that has one: where it is, its name in the list, how many loaves lie on it and how many are gone
const stall = p => ev(p, () => { const E = __E; for (const c of E('CITIES')) for (const s of c.stalls || []) { if (s.kind !== 'baker') continue; const L = E('stallSet')(s).L, k = E('stkKey')('s', s); E('stkSet')(s, () => L);
  const loaves = L.map((q, i) => [q, i]).filter(([q]) => E('stkLoot')(q, 'baker')); return { k, x: s.x, z: s.z, ry: s.ry, all: loaves.length, gone: loaves.filter(([q]) => q.off).length, first: loaves.filter(([q]) => !q.off)[0][1] }; } return null; });
const stand = (p, s) => ev(p, s => { const P = realmstead.player; P.x = s.x + Math.sin(s.ry) * 2.2; P.z = s.z + Math.cos(s.ry) * 2.2; P.y = realmstead.groundAt(P.x, P.z) + 0.1; P.vx = P.vy = P.vz = 0; P.peakY = P.y; P.lpx = undefined; }, s);

before(async () => {
  srv = await startServer(8809); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test('a loaf a friend takes off a stall is gone for the host too, and the other way round', T, async () => {
  const b0 = await stall(B), a0 = await stall(A); assert.ok(b0 && a0 && b0.k === a0.k && b0.all >= 5 && b0.gone === 0 && a0.gone === 0, J([a0, b0]));
  await stand(B, b0); await until(A, ([u, s]) => { const a = realmstead.mp.avByUid(u); return Math.hypot(a.x - s.x, a.z - s.z) < 8; }, { arg: [uB, b0], timeout: 30000 });
  await ev(B, s => __E('stkTell')(s.k, [s.first]), b0); assert.equal((await stall(B)).gone, 1, 'gone at once for the one who took it');
  await until(A, k => !!__E('STK').m[k], { arg: b0.k, timeout: 15000 }); assert.equal((await stall(A)).gone, 1, 'and for the host');
  await new Promise(r => setTimeout(r, 4000)); assert.equal((await stall(B)).gone, 1, 'the host’s next news does not put it back');
  const a1 = await stall(A); await stand(A, a1); await ev(A, s => __E('stkTell')(s.k, [s.first]), a1);
  await until(B, ([k, n]) => Object.keys(__E('STK').m[k] || {}).length >= n, { arg: [b0.k, 2], timeout: 15000 }); assert.equal((await stall(B)).gone, 2, 'what the host takes is gone for the friend');
});

test('nobody empties a stall from the other end of the land, nor with nonsense', T, async () => {
  const s = await stall(B); await ev(B, s => { const P = realmstead.player; P.x = s.x + 120; P.z = s.z + 40; P.y = realmstead.groundAt(P.x, P.z) + 0.1; P.peakY = P.y; P.lpx = undefined; }, s);
  await until(A, ([u, s]) => { const a = realmstead.mp.avByUid(u); return Math.hypot(a.x - s.x, a.z - s.z) > 60; }, { arg: [uB, s], timeout: 30000 });
  await ev(B, s => { const net = __E('net'); net.req({ op: 'stk', k: s.k, i: [0, 1, 2, 3, 4, 5] }); net.req({ op: 'stk', k: 'zz', i: [1] }); net.req({ op: 'stk', k: s.k, i: 'all' }); net.req({ op: 'stk' }); }, s);
  await new Promise(r => setTimeout(r, 3500)); assert.equal((await stall(A)).gone, 2, 'still two'); assert.equal((await stall(B)).gone, 2);
  assert.deepEqual([errs(A), errs(B)], [[], []]);
});
