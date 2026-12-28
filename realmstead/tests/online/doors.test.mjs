// Doors in a shared world (edits168; the owner, 28 December: "The player should be able to close and open all doors in the game"). What one player does to a
// door by hand is told to the others: on every page it stands the same. A friend who walks through a shut door opens it on your page too, and it falls shut behind
// them there. Nothing of it is saved or asked of the host.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/doors.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep, go } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, K;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

async function open(url, { uid, name, path = '/' }) {   // a player's page with a way in to the game's own functions (window.__E)
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}
// the door K on a page; a player stood n metres out of it (behind it: less than nothing), looking at it (the opening's flight, which turns the view, is over)
const DOOR = `window.__door=k=>{ const [x,z]=k; for(const h of realmstead.cities.flatMap(c=>c.houses)) if(Math.abs(h.x-x)+Math.abs(h.z-z)<30) for(const d of __E('doorsOf')(h)) if(d.k==='front'&&Math.hypot(d.wx-x,d.wz-z)<0.4) return d; return null; };
  window.__at=(k,n,u=0)=>{ realmstead.INTRO.on=false; const d=__door(k), P=realmstead.player, x=d.wx+u*d.cs+n*d.sn, z=d.wz-u*d.sn+n*d.cs, y=n<0?d.wy+0.14:Math.max(realmstead.floorAt(x,d.wy+1,z),d.wy-1); Object.assign(P,{x,z,y,vx:0,vy:0,vz:0,peakY:y,lpx:undefined,grounded:true,hp:100}); realmstead.cam.yaw=Math.atan2(d.wx-x,d.wz-z); realmstead.cam.pitch=0.1; };`;
const share = p => ev(p, k => +__door(k).a.toFixed(2), K);

before(async () => {
  srv = await startServer(8818); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await open(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await open(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  for (const p of [A, B]) await ev(p, DOOR);
  // the front door of a home that keeps shut, in the village nearest the guest
  K = await ev(B, () => { const P = realmstead.player, L = realmstead.cities.flatMap(c => c.houses).filter(h => h.kind === 'house' && !h.shop && !h.hall).map(h => __E('doorsOf')(h).find(d => d.k === 'front' && !d.hrs)).filter(Boolean).sort((a, b) => Math.hypot(a.wx - P.x, a.wz - P.z) - Math.hypot(b.wx - P.x, b.wz - P.z)); return [L[0].wx, L[0].wz]; });
  assert.ok(await ev(A, k => !!__door(k), K), "the host's page has the same door in the same place");
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test('a door the guest opens stands open for the host, and one the host shuts is shut for the guest', T, async () => {
  await go(A, k => __at(k, 3, 1.2), K); await go(B, k => __at(k, 1.3), K);
  await until(B, k => __E('DOORS').near.includes(__door(k)) && !!realmstead.getActionsX().find(a => a.door), { arg: K, timeout: 20000 });
  assert.deepEqual([await share(A), await share(B)], [0, 0], 'shut to begin with');
  await ev(B, () => realmstead.getActionsX().find(a => a.door).run());
  await until(B, k => __door(k).a > 0.97, { arg: K, timeout: 10000 }); await until(A, k => __door(k).a > 0.97, { arg: K, timeout: 10000 });
  await go(B, k => __at(k, 3.4, -1), K); await go(A, k => __at(k, 1.3), K);
  await until(A, () => !!realmstead.getActionsX().find(a => a.door), { timeout: 10000 });
  await ev(A, () => realmstead.getActionsX().find(a => a.door).run());
  await until(A, k => __door(k).a < 0.03, { arg: K, timeout: 10000 }); await until(B, k => __door(k).a < 0.03, { arg: K, timeout: 10000 });
});

test("a friend walking in opens the door on your page too, and it falls shut behind them", T, async () => {
  await go(A, k => __at(k, 6, 2), K); await go(B, k => __at(k, 2.4), K); await sleep(1200);
  let most = 0; assert.equal(await share(A), 0);
  for (let i = 0; i <= 24; i++) { await go(B, ([k, n]) => __at(k, n), [K, 2.4 - i * 0.2]); await sleep(120); most = Math.max(most, await share(A)); }
  assert.ok(most > 0.6, 'open for the friend: ' + most);
  await until(A, k => __door(k).a < 0.03, { arg: K, timeout: 15000 });
});

test('no errors on either page', () => { assert.deepEqual([errs(A), errs(B)], [[], []]); });
