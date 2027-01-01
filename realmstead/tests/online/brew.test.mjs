// Honey, grapes, hops, beer and wine in a shared world (edits229, parts/brew.js): two players, each with a realm of their own; the friend's has hives, a vineyard, a
// hop garden and a brewery. What each does there is seen by the other: what the brewery makes, the casks in its rack, honey taken once, grapes picked.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/brew.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, sleep, newUid, go } from './harness.mjs';
const INIT = fileURLToPath(new URL('../init.js', import.meta.url));
let srv, browser, A, B, RA, RB, ID; const uA = newUid(), uB = newUid(), J = JSON.stringify, T = { timeout: 540000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg), errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
async function open(url, { uid, name, path = '/' }) {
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
const see = (p, id) => ev(p, id => { const s = realmstead.structById.get(id); if (!s) return null; __E('goodsLook')(s, 1); return { type: s.type, store: Math.round((s.store || 0) * 10) / 10, mk: s.mk || 0, drawn: !!s.group, casks: s.bwh ? s.mini.houses[0]._fm.filter(q => q.k === 'cask' && q.rx && !q.off).length : undefined, jars: s.jars ? s.jars.L.filter(e => !e.off).length : undefined }; }, id);
before(async () => {
  srv = await startServer(8868); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await open(srv.url, { uid: uA, name: 'Ann' }); await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await open(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W }); await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; }); RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const m = realmstead.mp, F = m.facById[rb], a = m.avByUid(u); return !!F && F.ruler === u && !!a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  ID = await ev(A, ([rb, ub]) => { const E = __E, R = realmstead, a = R.mp.avByUid(ub), out = {}; for (const k of ['hives', 'vineyard', 'hopyard', 'brewery']) { let best = null; for (let d = 16; d < 90; d += 4) for (let q = 0; q < 6.28; q += 0.3) { const x = a.x + Math.cos(q) * d, z = a.z + Math.sin(q) * d, h = R.groundAt(x, z); if (h < 1 || E('structs').some(s => Math.hypot(s.x - x, s.z - z) < 13)) continue; let w = 0; for (let b = 0; b < 6.28; b += 0.79) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * 5, z + Math.sin(b) * 5) - h)); if (!best || w < best[0]) best = [w, x, z]; }
    out[k] = E('addStruct')(k, best[1], best[2], { fac: rb, owner: ub, face: 0, workers: [] }).id; } out.hives && (R.structById.get(out.hives).store = 5); R.structById.get(out.vineyard).store = 20; return out; }, [RB, uB]);
  for (const k in ID) await until(B, id => realmstead.structById.has(id), { arg: ID[k], timeout: 30000 });
}, { timeout: 500000 });
after(async () => { for (const p of [A, B]) if (p) await closePlayer(p).catch(() => {}); if (browser) await browser.close(); if (srv) srv.stop(); });

test('the four places stand on the friend’s page too, and what hangs and stands there is the same on both', T, async () => {
  await sleep(4000); const a = {}, b = {}; for (const k in ID) { a[k] = await see(A, ID[k]); b[k] = await see(B, ID[k]); } console.log(J([a, b]));
  for (const k in ID) { assert.equal(b[k].type, k); assert.ok(b[k].drawn, k); } assert.equal(b.hives.store, a.hives.store); assert.ok(b.hives.jars === 3, 'jars ' + J(b.hives)); assert.ok(Math.abs(b.vineyard.store - a.vineyard.store) <= 1);
});
test('the friend chooses wine on its brewery’s page: the host has it, and it stays; the host’s own hand cannot', T, async () => {
  await go(B, id => __E('placePick')(realmstead.structById.get(id), 1), ID.brewery); await until(A, id => realmstead.structById.get(id).mk === 1, { arg: ID.brewery, timeout: 15000 });
  await sleep(4000); assert.equal((await see(B, ID.brewery)).mk, 1); await ev(A, id => __E('placePick')(realmstead.structById.get(id), 0), ID.brewery); assert.equal((await see(A, ID.brewery)).mk, 1, 'it is not the host’s');
});
test('sixty of beer in the friend’s store: nine casks in the rack on both pages', T, async () => {
  await ev(B, id => { __E('inv').beer = 60; __E('goodsLook')(realmstead.structById.get(id), 1); }, ID.brewery); await until(A, id => realmstead.structById.get(id).store === 9, { arg: ID.brewery, timeout: 15000 }); await sleep(3000);
  const a = await see(A, ID.brewery), b = await see(B, ID.brewery); assert.deepEqual([a.casks, b.casks], [9, 9], J([a, b]));
});
test('the friend takes the honey: it has it, the hives are empty on both pages, and nobody has it twice', T, async () => {
  const h0 = await ev(B, () => __E('inv').honey || 0); await go(B, id => { const s = realmstead.structById.get(id); __E('hiveTake')(s); __E('hiveTake')(s); }, ID.hives); await sleep(5000);
  const h = await ev(B, () => __E('inv').honey || 0), a = await see(A, ID.hives), b = await see(B, ID.hives); console.log(h0, h, J([a, b])); assert.equal(h - h0, 5); assert.ok(a.store < 1 && b.store < 1); assert.equal(b.jars, 0);
});
test('whoever works in the friend’s vineyard picks of what hangs there, on the host too', T, async () => {
  const a0 = await see(A, ID.vineyard), got = await ev(B, id => { const E = __E, s = realmstead.structById.get(id), st = {}; const W = s.workers; s.acc = null; s.workers = [{ working: true }]; for (let i = 0; i < 12; i++) E('runWork')(s, 1, st, E('colony').stats, E('colony').tech); const say = s.status; s.workers = W; return [st, say]; }, ID.vineyard); await sleep(4000);
  const a = await see(A, ID.vineyard), b = await see(B, ID.vineyard); console.log(J([a0, got, a, b])); assert.ok(got[0].grapes > 3, J(got)); assert.ok(a.store < a0.store - 3, 'the host’s: ' + J([a0, a])); assert.ok(Math.abs(a.store - b.store) <= 1.5, J([a, b]));
});
test('no errors on either page', () => { assert.deepEqual(errs(A), []); assert.deepEqual(errs(B), []); });
