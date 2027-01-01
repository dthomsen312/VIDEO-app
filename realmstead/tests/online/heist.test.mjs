// Robbing the bank, in online play (edits243). The host's page alone knows the words of the locks and says what lies open and what is gone; a friend's page asks it for each
// pull and each lid (op 'hst'). What a lid holds goes to whoever opens it, once. Whoever is seen is banished, nobody else.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/heist.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, day = 6;
const uA = newUid(), uB = newUid(), T = { timeout: 300000 }, J = JSON.stringify;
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
// on both pages: which bank, where one stands in it, nobody about who could see
const tools = p => ev(p, () => { const R = realmstead, E = __E, N = window.__N = {}; E('realmsGrow=function(){}'); for (const c of R.cities) E('townNamed')(c); N.c = R.cities.find(c => c.bank && c.kind === 'town') || R.cities.find(c => c.bank); N.h = () => N.c.bank; N.key = () => E('hstKey')(N.h()); N.rec = () => E('HST').m[N.key()] || null;
  N.put = (x, z) => { const h = N.h(), q = E('bankAt')(h, x, z), y = h.y + 0.14; Object.assign(R.player, { x: q[0], z: q[1], y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 100, warm: 100 }); }; N.lock = i => { const h = N.h(), L = E('hstLock')(h, i), q = E('bankLoc')(h, L.x, L.z); N.put(q[0], q[1] + 0.75); }; N.lid = i => { const P = E('hstPlan')(N.h()), q = i ? P.trove : P.till; N.put(q.x - (i ? 0 : 0.1), q.z + 0.95); };
  N.act = re => E('getActions')().find(a => !a.more && re.test(a.say || a.label)); N.alone = () => { for (const m of R.mobs) if (!m.dead && !(m.kp && m.kp.kind === 'bank') && Math.hypot(m.x - R.player.x, m.z - R.player.z) < 80) { m.x += 500; m.z += 500; m.pose = null; m.goal = null; m.path = null; m.at = null; m.waitT = 1e6; } }; if (N.iv) clearInterval(N.iv); N.iv = setInterval(() => { N.alone(); R.player.face = (R.player.face || 0) + 0.3; }, 400);   // (and one turns on the spot: a page that stands still tells its place no more, and a friend who was set down somewhere is taken to go on as he jumped)
 
  N.pull = g => { const P = E('HST').P; if (!P) return false; g.forEach((v, j) => { let k = 0; while (P.g[j] !== v && k++ < 40) E('hstTurn')(j, 1); }); E('hstPull')(); return true; }; return [N.c.kind, N.key()]; });
// the host's clock, u seconds into the errand of a new day; the friend's page follows. (Then it is held between 30 and 75 seconds: a slow machine needs longer than the banker is away)
async function errand(u) { day += 5; const t = await ev(A, ([D, u]) => { const t = __E('hstWhen')(__N.h(), D) + u / 600; realmstead.setTime(t); return t; }, [day, u]);
  for (const p of [A, B]) await ev(p, D => { const N = __N; N.day = D; if (!N.hold) N.hold = setInterval(() => { const s = __E('hstWhen')(N.h(), N.day), v = s === null ? 0 : (realmstead.time - s) * 600; if (v > 75 && v < 400) realmstead.setTime(s + 30 / 600); }, 400); }, day); await until(B, t => Math.abs(realmstead.time - t) < 0.03, { arg: t, timeout: 30000 }); }
const coins = p => ev(p, () => [__E('inv').coins || 0, __E('inv').gold || 0]);
const word = i => ev(A, i => __E('hstWords')(__N.h()).w[i].slice(), i);

before(async () => {
  srv = await startServer(8836); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  const a = await tools(A), b = await tools(B); assert.deepEqual(a, b);
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test('a friend asks the host for every pull; the word is nowhere on the friend\'s page; the gate opens on both', T, async () => {
  await errand(20); await ev(A, () => __N.put(0, __E('bankPlan')(__N.h()).V - 0.8)); await ev(B, () => __N.lock(0)); await until(A, u => { const a = realmstead.mp.avByUid(u), h = __N.h(); return Math.hypot(a.x - h.x, a.z - h.z) < 8; }, { arg: uB, timeout: 30000 });
  await until(B, () => realmstead.player.inHouse === __N.h() && !!__N.act(/^Crack/), { timeout: 20000 }); await ev(B, () => __N.act(/^Crack/).run()); await until(B, () => !!Object.values(__E('HST').kn).find(q => q.id), { timeout: 15000 });
  const w = await word(0), bad = w.map((v, i) => i ? v : (v + 1) % 10); assert.ok(await ev(B, g => __N.pull(g), bad)); await until(B, () => (__E('HST').P || { L: [] }).L.length === 1, { timeout: 15000 });
  const r = await ev(B, () => ({ row: __E('HST').P.L[0], w: Object.keys(__E('HST').w).length, all: JSON.stringify(Object.assign({}, __E('HST'), { P: null, N: null, kn: null })) })); assert.equal(r.row.r, 2, J(r)); assert.equal(r.w, 0, 'the friend’s page throws no word of its own'); assert.ok(!r.all.includes(J(w)), 'nor knows the host’s');
  assert.ok(await ev(B, g => __N.pull(g), w)); await until(B, () => !__E('HST').P && (__N.h().bga || [0])[0] > 0.95, { timeout: 20000 }); await until(A, () => __N.h().bga && __N.h().bga[0] > 0.95, { timeout: 20000 });
});

test('the till goes to one of the two who reach into it, the trove\'s find to whoever lifts its lid', T, async () => {
  await ev(A, () => __N.lid(0)); await ev(B, () => __N.lid(0)); await until(A, u => { const a = realmstead.mp.avByUid(u), p = realmstead.player; return Math.hypot(a.x - p.x, a.z - p.z) < 2; }, { arg: uB, timeout: 30000 });
  const a0 = await coins(A), b0 = await coins(B); await Promise.all([A, B].map(p => ev(p, () => { __E('hstTake')(__N.h(), 0); __E('hstTake')(__N.h(), 0); }))); await sleep(3500);
  const a1 = await coins(A), b1 = await coins(B), got = [a1[0] - a0[0], b1[0] - b0[0]]; assert.equal(got.filter(v => v > 0).length, 1, 'once ' + J(got)); assert.ok(Math.max(...got) >= 80 && Math.max(...got) < 400, J(got)); for (const p of [A, B]) await until(p, () => JSON.stringify(__N.h().bgt) === '[1,0]', { timeout: 20000 });
  await ev(B, () => __N.lock(1)); await until(A, u => { const a = realmstead.mp.avByUid(u), L = __E('hstLock')(__N.h(), 1); return Math.hypot(a.x - L.x, a.z - L.z) < 1.6; }, { arg: uB, timeout: 30000 }); await until(B, () => !!__N.act(/^Crack/), { timeout: 20000 }); await ev(B, () => __N.act(/^Crack/).run()); await until(B, () => { const P = __E('HST').P; return P && P.n === 4 && P.q.id; }, { timeout: 15000 });
  assert.ok(await ev(B, g => __N.pull(g), await word(1))); await until(B, () => !__E('HST').P && (__N.h().bga || [0, 0])[1] > 0.95, { timeout: 20000 }); await ev(B, () => __N.lid(1)); await until(A, u => { const a = realmstead.mp.avByUid(u), O = __E('hstOb')(__N.h()).lid[1]; return Math.hypot(a.x - O.x, a.z - O.z) < 1.6; }, { arg: uB, timeout: 30000 });
  await ev(B, () => __E('hstTake')(__N.h(), 1)); await until(B, () => (__E('colony').finds || []).length === 1, { timeout: 15000 }); await sleep(900); const g = await ev(A, () => Object.values(__E('KEEP').got)); assert.equal(g.length, 1, J(g)); assert.equal(g[0][2], uB); assert.ok((await coins(B))[1] > b0[1], 'and gold'); assert.equal(await ev(A, () => (__E('colony').finds || []).length), 0);
  await until(B, () => { const r = __N.rec(); return r && r.t[1] === 1 && r.o[1] === 1; }, { timeout: 15000 }); assert.deepEqual(await ev(A, () => [__N.rec().o, __N.rec().t]), [[1, 1], [1, 1]]);
});

test('whoever is seen is banished for life, not the friend beside', T, async () => {
  await ev(B, () => __E('hstCaught')(__N.h(), [])); await until(A, u => { const F = __E('facById')[__N.c.t.fac]; return !!(F.law && F.law[u] && F.law[u].x); }, { arg: uB, timeout: 15000 }); await until(B, () => __E('HEAT').on && __E('barred')(__E('MY_ID'), __N.c.t.fac), { timeout: 15000 });
  const a = await ev(A, () => [__E('barred')(__E('MY_ID'), __N.c.t.fac), __E('HEAT').on]); assert.deepEqual(a, [false, false]); await sleep(4000); const b = await ev(B, () => { const F = __E('facById')[__N.c.t.fac], r = F.law && F.law[__E('MY_ID')]; return [!!(r && r.x), __E('barred')(__E('MY_ID'), F.id)]; }); assert.deepEqual(b, [true, true], 'and it lasts through the host’s news');
});

test('from the other end of the land, or with nonsense, nothing opens and nobody is banished', T, async () => {
  await ev(A, () => { __E('hstReset')(); }); await errand(25); await ev(B, () => { const P = realmstead.player, h = __N.h(); Object.assign(P, { x: h.x + 90, z: h.z + 60, vx: 0, vy: 0, vz: 0, lpx: undefined }); P.y = realmstead.groundAt(P.x, P.z) + 0.1; P.peakY = P.y; }); await until(A, u => { const a = realmstead.mp.avByUid(u), h = __N.h(); return Math.hypot(a.x - h.x, a.z - h.z) > 60; }, { arg: uB, timeout: 30000 });
  const w = await word(0); await ev(B, w => { const net = __E('net'), k = __N.key(); net.req({ op: 'hst', a: 'pull', k, i: 0, g: w, n: 0 }); net.req({ op: 'hst', a: 'take', k, i: 0 }); net.req({ op: 'hst', a: 'take', k, i: 1 }); net.req({ op: 'hst', a: 'pull', k: 'x', i: 7, g: 'all' }); net.req({ op: 'hst', a: 'pull', k, i: 0, g: [1, 2] }); net.req({ op: 'hst', a: 'seen', k: '9,9' }); net.req({ op: 'hst' }); }, w);
  await sleep(3500); assert.deepEqual(await ev(A, () => __N.rec()), null); assert.deepEqual([errs(A), errs(B)], [[], []]);
});
