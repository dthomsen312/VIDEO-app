// Two friends in one world, each with a first fire of their own raised to the Hearth and riches enough to build: how the checks of what one sets down
// on one's own land in a shared world begin (setdown, raise). openPair(port, more) gives the server, the browser, the host's page A and the friend's B, their
// realms' ids and their own; close(P) shuts all of it. Nothing hurts either of them meanwhile (a wolf cost the host all his timber once). In both pages are the hands of a player (`window.__S`, tests/play/ownhelp.mjs) and `window.__fire`.
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { HELP } from '../play/ownhelp.mjs';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
export const ev = (p, fn, arg) => p.evaluate(fn, arg);
export const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have
async function openDoor(browser, url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; window.__near = false; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}
// raise: builders raise what is set down (edits224); without it all stands at once. level: its ground must be stamped flat first (edits232)
export async function openPair(port, { raise = false, level = false } = {}) {
  const uA = newUid(), uB = newUid(), srv = await startServer(port), browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  const A = await openDoor(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  const B = await openDoor(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  // each lights a first fire of their own, the friend some way off
  for (const p of [A, B]) {
    const ok = await ev(p, far => { const R = realmstead, P = R.player, E = __E; R.give('wood', 60); R.give('stone', 60); const x0 = P.x, z0 = P.z; P.build = 'torch';
      // (level, dry places for a shop round it)
      const open = (X, Z) => { let n = 0; if (E('cityOf')(X, Z, 90)) return 0; for (let d = 15; d < 25; d += 3) for (let a = 0; a < 6.28; a += 0.45) { const x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d, h = R.groundAt(x, z); if (h < 1.6 || E('onRoad')(x, z, 11)) continue; let w = 0; for (let b = 0; b < 6.28; b += 0.79) for (const q of [5.5, 11]) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * q, z + Math.sin(b) * q) - h)); if (w < 0.75) n++; } return n; };
      for (let d = far; d < far + 500; d += 25) for (let a = 0; a < 6.28; a += 0.4) { const x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d, y = R.groundAt(x, z); if (y < 2) continue; Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined }); R.cam.yaw = a; if (open(x, z) < 6 || !E('placementSpot')('torch').ok) continue; R.tryPlace('torch'); P.build = null; return true; }
      P.build = null; return false; }, p === B ? 200 : 0);
    if (!ok) throw new Error('no place for a first fire');
    await until(p, () => { const f = realmstead.player.fac; return !!f && realmstead.towers.some(t => t.fac === f); }, { timeout: 40000 });
  }
  const RA = await ev(A, () => realmstead.player.fac), RB = await ev(B, () => realmstead.player.fac);
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb]; return !!F && F.ruler === u; }, { arg: [uB, RB], timeout: 60000 });
  // both their fires at the Hearth
  for (const [p, f] of [[A, RA], [B, RB]]) { await until(p, f => realmstead.towers.some(t => t.fac === f), { arg: f, timeout: 30000 });
    for (let k = 0; k < 2; k++) { await ev(p, f => { const R = realmstead, t = R.towers.find(t => t.fac === f), N = R.TIERS[t.tier + 1]; for (const c in N.cost) R.give(c, N.cost[c]); R.upgradeTower(t); }, f); await until(p, ([f, k]) => realmstead.towers.find(t => t.fac === f).tier > k, { arg: [f, k], timeout: 30000 }); }
    await p.evaluate(HELP); await p.evaluate(([on, lv]) => { if (__S.get('RSE')) __E('RSE').on = on; if (__S.get('LVG')) __E('LVG').on = lv; __E('hurtPlayer=function(){}'); }, [raise, level]); await ev(p, f => { window.__fire = realmstead.towers.find(t => t.fac === f); __S.rich(); __S.rank(100); }, f); }
  return { srv, browser, A, B, RA, RB, uA, uB };
}
export async function close({ srv, browser, A, B }) { for (const p of [A, B]) if (p) await closePlayer(p).catch(() => {}); if (browser) await browser.close(); if (srv) srv.stop(); }
