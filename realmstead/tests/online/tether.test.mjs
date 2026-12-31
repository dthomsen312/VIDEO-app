// Tied and led horses in a shared world (edits223, parts/tether.js): the host keeps which horse is tied where and who leads which. A friend takes
// his horse on the rope, ties it to a rail, puts a pack on it and goods in the pack: each is asked of the host and stands the same on both pages.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/tether.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = v => JSON.stringify(v);
let srv, browser, A, B, RB;
const uA = newUid(), uB = newUid(), T = { timeout: 300000 }, ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have
async function openDoor(url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];   // (the world server gzips the page; this is its text)
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}
async function walkTo(p, to, near = 0.5) {
  for (let k = 0; k < 90; k++) {
    const d = await ev(p, t => { const P = realmstead.player, dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz), s = Math.min(1, 4 / Math.max(d, 1e-6));
      P.x += dx * s; P.z += dz * s; P.y = realmstead.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; if (P.riding) { P.riding.x = P.x; P.riding.z = P.z; } return d; }, to);
    if (d < near) return; await sleep(300);
  }
}
// (what E offers comes a moment after the host's word: wait for the line as a player does)
const act = async (p, re) => { let a; for (let k = 0; k < 50; k++) { a = await ev(p, src => { const L = __E('getActions')(), a = L.find(a => new RegExp(src).test(a.label)); if (a && a.ok) a.run(); return { label: a && a.label, ok: !!(a && a.ok), all: L.map(q => q.label) }; }, re); if (a.ok) return a; await sleep(300); } return a; };
const horse = (p, id) => ev(p, id => { const m = __E('mobs').find(m => m.id === id && !m.dead), t = m && m.tth; return m ? { owner: m.owner, l: t && t.l || 0, k: t && t.k || 0, go: t ? !!t.go : 0, x: m.x, z: m.z, g: m.tpk ? m.tpk.g : null } : null; }, id);

before(async () => {
  srv = await startServer(+process.env.TETHER_PORT || 8811); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' }); await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W }); await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb]; return !!F && F.ruler === u; }, { arg: [uB, RB], timeout: 60000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test('a friend leads a horse, ties it to a rail and packs it: the host has it so, and both see the same', T, async () => {
  const at = await ev(B, () => { const R = realmstead, P = R.player, towns = __E('CITIES'); let best = null; for (let k = 0; k < 500; k++) { const a = k * 2.399, d = 14 + (k % 11) * 2, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d, h = R.groundAt(x, z); if (h < 1.5 || R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 9) || towns.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 20)) continue; let w = 0; for (let i = 0; i < 12; i++) for (const r of [3, 6]) w = Math.max(w, Math.abs(R.groundAt(x + Math.sin(i * 0.5236) * r, z + Math.cos(i * 0.5236) * r) - h)); if (!best || w < best.w) best = { x, z, w }; } return best; });
  assert.ok(at, 'open ground for a rail'); const ST = await ev(A, ([u, rb, p]) => { const s = __E('buildFor')(u, rb, { type: 'hitch', x: p.x, z: p.z, face: 0 }); return s ? s.id : null; }, [uB, RB, at]); assert.ok(ST, 'a rail raised for the friend');
  await until(B, id => { const s = realmstead.structById.get(id); return !!s && !!s.group && !!__E('tthFind')('s' + id); }, { arg: ST, timeout: 30000 });
  const out = await ev(B, id => { const p = __E('TTH').by.get('s' + id), q = __E('rotL')(p.x, p.z, p.ry, 0.4, 6); return { x: q[0], z: q[1] }; }, ST); await walkTo(B, out);
  const HO = await ev(A, p => { const m = __E('spawnAnimal')('horse', p.x + 1.3, p.z); m.think = 99; m.stayT = 99; return m.id; }, out);
  await until(B, id => __E('mobs').some(m => m.id === id), { arg: HO, timeout: 30000 }); await ev(B, () => { realmstead.give('grain', 6); realmstead.give('wood', 30); }); const t = await act(B, 'Tame'); assert.ok(t && t.ok, 'the friend tames it: ' + J(t));
  await until(A, ([id, u]) => { const m = __E('mobs').find(m => m.id === id); return m && m.owner === u && m.ridden === u; }, { arg: [HO, uB], timeout: 30000 }); await sleep(600); await act(B, 'Dismount'); await until(A, id => { const m = __E('mobs').find(m => m.id === id); return m && !m.ridden; }, { arg: HO, timeout: 30000 });
  const l = await act(B, '^Lead'); assert.ok(l && l.ok, 'offered to lead: ' + J(l)); await until(A, ([id, u]) => { const m = __E('mobs').find(m => m.id === id); return m && m.tth && m.tth.l === u; }, { arg: [HO, uB], timeout: 30000 });
  await walkTo(B, { x: out.x + 14, z: out.z + 4 }); await sleep(2500); await walkTo(B, out);
  // (time counts by the frames the host's page has drawn: with two pages on a busy machine a second may be three of them)
  await ev(A, () => { window.__fr = 0; const f = () => { window.__fr++; requestAnimationFrame(f); }; f(); }); let led, P, far = 99, fr = 0;
  for (let k = 0; k < 60 && far > 7 && fr < 400; k++) { await sleep(500); led = [await horse(A, HO), await horse(B, HO)]; P = await ev(B, () => [realmstead.player.x, realmstead.player.z]); fr = await ev(A, () => window.__fr); far = Math.max(...led.map(h => h && h.l === uB ? Math.hypot(h.x - P[0], h.z - P[1]) : 99)); }
  assert.ok(far <= 7, 'it came along on both pages, ' + fr + ' frames of the host later: ' + J([led, P])); console.log('# came along after ' + fr + ' frames of the host');
  const near = await ev(B, id => { const p = __E('TTH').by.get('s' + id), q = __E('rotL')(p.x, p.z, p.ry, 0.4, 2.6); return { x: q[0], z: q[1] }; }, ST); await walkTo(B, near); const tie = await act(B, '^Tie'); assert.ok(tie && tie.ok, 'offered to tie: ' + J(tie));
  for (const p of [A, B]) await until(p, ([id, k]) => { const m = __E('mobs').find(m => m.id === id); return m && m.tth && m.tth.k === k && !m.tth.go; }, { arg: [HO, 's' + ST], timeout: 60000 });
  // (the friend's page shows it a moment later, easing it into its place)
  let tied, off = 9; for (let k = 0; k < 20 && off > 0.08; k++) { await sleep(400); tied = [await horse(A, HO), await horse(B, HO)]; off = Math.hypot(tied[0].x - tied[1].x, tied[0].z - tied[1].z); } assert.ok(off <= 0.08, 'in one place on both, ' + off.toFixed(2) + ' m apart: ' + J(tied));
  // a pack, bought before; thirty pieces of wood into it, and out again
  await ev(B, () => { __E('inv').packsaddle = 1; }); const on = await act(B, '^Put on'); assert.ok(on && on.ok, 'offered to put it on: ' + J(on)); await until(A, id => { const m = __E('mobs').find(m => m.id === id); return m && !!m.tpk; }, { arg: HO, timeout: 30000 });
  const w0 = await ev(B, id => { const w = Math.floor(__E('inv').wood); __E('tthMove')(__E('mobs').find(m => m.id === id), 'wood', 1); return w; }, HO); await until(A, ([id, n]) => { const m = __E('mobs').find(m => m.id === id); return m && m.tpk && m.tpk.g.wood === n; }, { arg: [HO, Math.min(60, w0)], timeout: 30000 });
  await sleep(2500); const full = await horse(B, HO); assert.equal(full.g && full.g.wood, Math.min(60, w0), 'the friend sees what is in it: ' + J(full)); await ev(B, id => { __E('tthMove')(__E('mobs').find(m => m.id === id), 'wood', -1); }, HO);
  await until(B, n => Math.floor(__E('inv').wood) >= n, { arg: w0, timeout: 30000 }); await until(A, id => { const m = __E('mobs').find(m => m.id === id); return m && m.tpk && !m.tpk.g.wood; }, { arg: HO, timeout: 30000 });
  const un = await act(B, '^Untie'); assert.ok(un && un.ok, 'and unties it: ' + J(un)); for (const p of [A, B]) await until(p, id => { const m = __E('mobs').find(m => m.id === id); return m && !m.tth; }, { arg: HO, timeout: 30000 });
  assert.deepEqual([errs(A), errs(B)], [[], []], 'no errors');
});
