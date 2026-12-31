// Ways worn by feet in a shared world (edits222): the host's page counts everybody's steps, a friend's too, and the friend's page
// shows the same worn ground a few seconds later.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/wearpath.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid } from './harness.mjs';
const INIT = fileURLToPath(new URL('../init.js', import.meta.url));

let srv, browser, A, B;
const uA = newUid(), uB = newUid(), T = { timeout: 300000 }, J = JSON.stringify;
const ev = (p, fn, arg) => p.evaluate(fn, arg), errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
async function openDoor(url, { uid, name, path = '/' }) {   // a page with a door to the game's own functions, as the play tests have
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
before(async () => {
  srv = await startServer(8829); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' }); await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W }); await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
});
after(async () => { for (const p of [A, B]) if (p) await closePlayer(p).catch(() => {}); if (browser) await browser.close(); if (srv) srv.stop(); });

test('what is worn on the host’s page is worn on a friend’s, and the friend’s own steps count', T, async () => {
  // two lines of 14 m on open grass near where both began
  const s = await ev(B, () => { const E = __E, P = realmstead.player; for (let i = 0; i < 4000; i++) { const a = i * 2.39996, r = 6 + i / 40, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; let ok = true; for (let u = -8; u <= 8 && ok; u += 2) for (const v of [0, 5]) if (!E('trodFree')(x + u, z + v) || Math.abs(E('floorAt')(x + u, E('groundAt')(x + u, z + v) + 1, z + v) - E('groundAt')(x + u, z + v)) > 0.05 || E('slopeAt')(x + u, z + v) > 0.45) { ok = false; break; } if (ok) return { x, z }; } return null; });
  assert.ok(s, 'open grass near the start');
  const was = await ev(B, s => __E('trodAt')(s.x, s.z), s); assert.equal(was, 0);
  await ev(A, s => { const E = __E, m = { kind: 'villager', speedNow: 2.6 }; for (let k = 0; k < 24; k++) for (let i = 0; i <= 280; i++) { m.x = s.x + (k & 1 ? 1 : -1) * (7 - i / 20); m.z = s.z; E('trodStep')(m); } }, s);
  const a = await ev(A, s => __E('trodAt')(s.x, s.z), s); assert.ok(a > 0.8, 'worn on the host’s page: ' + a);
  const put = (p, x, z) => ev(p, ([x, z]) => { const P = realmstead.player; if (!P.alive) realmstead.respawn(); Object.assign(P, { x, z, y: __E('floorAt')(x, realmstead.groundAt(x, z) + 1, z) + 0.02, vx: 0, vy: 0, vz: 0, hp: 100, food: 100, warm: 100 }); }, [x, z]);
  await put(B, s.x, s.z + 9); const b = await until(B, s => { const v = __E('trodAt')(s.x, s.z); return v > 0.7 ? v : 0; }, { arg: s, timeout: 60000 });
  assert.ok(Math.abs(a - b) < 0.2, 'as much on both: ' + J([a, b]));
  // Bea walks to and fro on the second line; the host's page counts it, and hers hears of it
  for (let k = 0; k < 7; k++) for (let i = 0; i <= 14; i++) { await put(B, s.x + (k & 1 ? 1 : -1) * (7 - i), s.z + 5); await sleep(130); }
  const n = await ev(A, s => { let b = 0; for (let v = -1; v <= 1; v += 0.25) b = Math.max(b, __E('trodRaw')(s.x, s.z + 5 + v)); return b; }, s); assert.ok(n > 2.5, 'the friend’s steps count: ' + n);
  const m = await until(B, s => { let b = 0; for (let v = -1; v <= 1; v += 0.25) b = Math.max(b, __E('trodRaw')(s.x, s.z + 5 + v)); return b > 2 ? b : 0; }, { arg: s, timeout: 40000 });
  console.log(J({ worn: [a, b], steps: [n, m], own: await ev(B, () => __E('TROD').on) }));
  assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []);
});
