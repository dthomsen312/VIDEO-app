// Contentment in online play (edits138). A guest rules its realm on its own page: how content its people are
// (colony.court.mood) and whether its army is paid go to the host with its presence, and the host's fighting follows
// them (F.md, F.up: band, armyWill, willing). The guest's own day turn now runs its court: its taxes come in, while riots,
// a town going over and a house breaking away (they change the host's fires) stay off its page. An AI realm's contentment
// goes to the guests with the realm (facSync), and a villager under arms reaches them armed (encMob bit 512).
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/content.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep, go } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, RA, RB, FIRES;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const TROOPS = 6;
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have, and __fn(name):
// the game's function of that name, or null where the build has none
async function openDoor(url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.addInitScript(() => { window.__fn = n => { try { return typeof window.__E === 'function' && window.__E('typeof ' + n) === 'function' ? window.__E(n) : null; } catch (e) { return null; } }; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];   // (the world server gzips the page; this is its text)
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}

// (on the host) realm f as the host has it: how content (md) and whether unpaid (up), the band and will its fighting
// follows, and whether player u's troops there (that realm's) would fight; seen is the contentment u's presence carried
const willOn = (f, u) => ev(A, ([f, u]) => {
  const F = realmstead.mp.facById[f], av = realmstead.mp.avByUid(u), band = __fn('bandOf'), will = __fn('armyWill'), willing = __fn('willing');
  const men = realmstead.mobs.filter(m => m.troop && m.lord === u && !m.dead);
  return { seen: av ? av.md : null, md: F.md, up: F.up ? 1 : 0, band: band ? band(f) : null, will: will ? will(f) : null,
    troops: men.length > 0, refuse: willing && men.length ? men.every(m => !willing(m)) : null };
}, [f, u]);
// (on the host) waits until player u's presence has carried contentment n
const presence = (u, n) => until(A, ([u, n]) => { const a = realmstead.mp.avByUid(u); return !!a && a.md === n; }, { arg: [u, n], timeout: 15000 });

before(async () => {
  // (a page served through the test's door is not counted as this machine's own, and Chromium would keep it from the
  // world server on this machine: that check is off for this test)
  srv = await startServer(8804); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const m = realmstead.mp, F = m.facById[rb], a = m.avByUid(u); return !!F && F.ruler === u && !!a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  // B relights the two unlit fires nearest it, asking the host (two, so a town of B's could go over to a neighbour)
  FIRES = await ev(A, u => { const a = realmstead.mp.avByUid(u);
    return realmstead.towers.filter(t => !t.fac).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).slice(0, 2).map(t => t.id); }, uB);
  assert.equal(FIRES.length, 2, 'two unlit fires in this world');
  for (const id of FIRES) {
    await until(B, id => realmstead.structById.has(id), { arg: id, timeout: 30000 });
    await go(B, id => realmstead.mp.net.req({ op: 'relight', id }), id);
  }
  await until(A, ([ids, rb]) => ids.every(id => realmstead.structById.get(id).fac === rb), { arg: [FIRES, RB], timeout: 20000 });
  await until(B, ([ids, rb]) => ids.every(id => { const t = realmstead.structById.get(id); return !!t && t.fac === rb; }), { arg: [FIRES, RB], timeout: 20000 });
  // B's realm keeps a few troops in its pool on the host, where the pools live; they follow B there, and B's page has the pool
  await go(A, ([f, n]) => { realmstead.mp.troopsOf(f).army = n; }, [RB, TROOPS]);
  await until(A, ([u, n]) => realmstead.mobs.filter(m => m.troop && m.lord === u && !m.dead).length >= n, { arg: [uB, TROOPS], timeout: 30000 });
  await until(B, ([f, n]) => Math.floor(realmstead.mp.troopsOf(f).army || 0) === n, { arg: [RB, TROOPS], timeout: 20000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test("a guest ruler's contentment reaches the host: at 20 the host has the realm at 20, in the lowest band, and its troops there will not fight", T, async () => {
  await go(B, () => { realmstead.courtState().mood = 20; });
  await presence(uB, 20);
  await until(A, f => realmstead.mp.facById[f].md === 20, { arg: RB, timeout: 5000 }).catch(() => {});
  assert.deepEqual(await willOn(RB, uB), { seen: 20, md: 20, up: 0, band: 0, will: 0, troops: true, refuse: true },
    "on the host the guest's realm is at 20 (band 0, will 0), and the guest's troops there refuse");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("a guest's army that cannot be paid: the host has the realm unpaid, and its troops there will not fight, content as it is", T, async () => {
  // content (70), but no coin in purse or bank and more than two days' pay owed to its men
  await go(B, () => { const C = realmstead.courtState(), col = __E('colony'), inv = __E('inv'); C.mood = 70; inv.coins = 0; col.bank = 0; col.payDebt = 1e4; col.unpaid = true; });
  await presence(uB, 70);
  await until(A, f => !!realmstead.mp.facById[f].up, { arg: RB, timeout: 5000 }).catch(() => {});
  assert.deepEqual(await willOn(RB, uB), { seen: 70, md: 70, up: 1, band: 2, will: 0, troops: true, refuse: true },
    "on the host the guest's realm is unpaid (F.up 1): will 0 though in band 2, and its troops there refuse");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("the guest pays its army again: the host has the realm paid, and its troops there fight", T, async () => {
  // unpaid, as the test before left it (the host told so), then paid: coin in its purse and nothing owed. Its contentment
  // moves a point with each, so the host can tell each piece of news has come
  await go(B, () => { const C = realmstead.courtState(), col = __E('colony'), inv = __E('inv'); C.mood = 69; inv.coins = 0; col.bank = 0; col.payDebt = 1e4; col.unpaid = true; });
  await presence(uB, 69);
  await go(B, () => { const C = realmstead.courtState(), col = __E('colony'), inv = __E('inv'); C.mood = 71; inv.coins = 200; col.payDebt = 0; col.unpaid = false; });
  await presence(uB, 71);
  await until(A, f => !realmstead.mp.facById[f].up, { arg: RB, timeout: 5000 }).catch(() => {});
  const b = await ev(B, () => ({ unpaid: !!__E('colony').unpaid }));
  assert.deepEqual({ ...await willOn(RB, uB), guestUnpaid: b.unpaid }, { seen: 71, md: 71, up: 0, band: 2, will: 1, troops: true, refuse: false, guestUnpaid: false },
    "paid, the guest's realm is paid on the host again (F.up 0, will 1) and its troops there fight");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("the guest's own day turn runs its court: its taxes come into its coins, and no riot, town going over or house breaking away happens on its page", T, async () => {
  // B's people at the end of their tether: none content, Crushing taxes, riots two days running and every house plotting.
  // On the host or alone that day brings a riot at a fire, a town going over to a neighbour and houses breaking away.
  await go(B, () => {
    window.__notes = []; window.__ran = { defects: 0, rebels: 0 };
    __E('note=(f=>function(t,c,b){ window.__notes.push(String(t)); return f(t,c,b); })(note)');
    __E('townDefects=(f=>function(){ window.__ran.defects++; return f.apply(this,arguments); })(townDefects)');
    __E('houseRebels=(f=>function(){ window.__ran.rebels++; return f.apply(this,arguments); })(houseRebels)');
    const C = realmstead.courtState(), col = __E('colony');
    C.mood = 0; C.tax = 3; C.riot = 2; for (const h of C.houses) { h.loyal = 10; h.plot = 5; h.jail = false; }
    col.payDebt = 0; col.unpaid = false;   // (nothing owed to its men: none of its coins go to them meanwhile)
    window.__coins0 = __E('inv').coins || 0;
  });
  const day = await ev(B, () => Math.floor(__E('time')));
  // the host's clock on past midnight to the next morning: B's page takes the host's time, and its day turns
  await go(A, () => __E('time=Math.floor(time)+1.2'));
  await until(B, d => Math.floor(__E('time')) > d, { arg: day, timeout: 20000 });
  await until(B, () => window.__notes.some(t => /Taxes from your lands/.test(t)), { timeout: 8000 }).catch(() => {});
  await sleep(500);
  const b = await ev(B, ids => {
    const C = realmstead.courtState(), told = window.__notes.filter(t => /Taxes from your lands/.test(t)).map(t => +((/\+(\d+)/.exec(t) || [0, 0])[1]));
    return { fires: __E('myFires')().filter(t => ids.includes(t.id)).length, told: told.reduce((a, b) => a + b, 0), taxed: (__E('inv').coins || 0) - window.__coins0,
      mood: C.mood, plotting: C.houses.every(h => h.plot >= 2),
      riot: window.__notes.some(t => /Riots burn/.test(t)) || C.riot > 2, defects: window.__ran.defects, rebels: window.__ran.rebels };
  }, FIRES);
  assert.ok(b.told > 0 && b.taxed === b.told, "the guest's day turn brings its realm's taxes into its coins: " + JSON.stringify(b));
  // (it was a day for all three: under 10 after it, two fires, every house plotting)
  assert.deepEqual({ fires: b.fires, low: b.mood < 10, plotting: b.plotting, riot: b.riot, defects: b.defects, rebels: b.rebels },
    { fires: 2, low: true, plotting: true, riot: false, defects: 0, rebels: 0 },
    "no riot, no town going over and no house breaking away on the guest's page: " + JSON.stringify(b));
  // B's court as it was
  await go(B, () => { const C = realmstead.courtState(); C.mood = 62; C.tax = 1; C.riot = 0; for (const h of C.houses) { h.loyal = 60; h.plot = 0; } });
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("an AI realm's contentment on the host reaches the guest with the realm", T, async () => {
  // (its aggression moved a thousandth too, so the guest can tell the realm as the host has it now has come)
  // (the day the check before turned is worked off a step a frame: done first, or its contentment comes after what is set here)
  const ai = await ev(A, () => { if (__E('typeof turnAll') === 'function') __E('turnAll')(); const F = __E('factions').find(f => f.ruler === 'ai' && !__E('isFounded')(f) && !f.fallen && f.id !== 'outlaws');
    F.md = 37; F.wl = [2, 1]; window.__ag = F.aggression; F.aggression = Math.round(F.aggression * 1000 + 1) / 1000; return { id: F.id, mark: F.aggression }; });
  await until(B, ([f, k]) => { const F = realmstead.mp.facById[f]; return !!F && F.aggression === k; }, { arg: [ai.id, ai.mark], timeout: 15000 });
  const read = f => { const F = realmstead.mp.facById[f], band = __fn('bandOf'); return { md: F.md, wl: F.wl, band: band ? band(f) : null }; };
  let a, b;
  for (const t0 = Date.now(); Date.now() - t0 < 5000; await sleep(250)) {
    a = await ev(A, read, ai.id); b = await ev(B, read, ai.id);
    if (b.md === 37 && JSON.stringify(a) === JSON.stringify(b)) break;
  }
  assert.deepEqual({ md: b.md, band: b.band }, { md: 37, band: 1 }, "the guest has the AI realm at 37, in band 1: " + JSON.stringify({ host: a, guest: b }));
  assert.deepEqual(b, a, 'the AI realm the same on both pages');
  await go(A, f => { realmstead.mp.facById[f].aggression = window.__ag; }, ai.id);
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("a villager under arms on the host reaches the guest armed, and unarmed when it lays its arms down", T, async () => {
  // a villager of the host's realm by the guest. The host's own villager thinking takes up arms only against a foe inside
  // the walls and lays them down when there is none: this one the host holds armed, as if it stood against one
  const id = await ev(A, ([u, f]) => { const a = realmstead.mp.avByUid(u), m = __E('spawnUnit')('villager', f, a.x + 5, a.z + 3);
    Object.defineProperty(m, 'armed', { get: () => true, set: () => {}, configurable: true, enumerable: true });
    window.__armedV = m; return m.id; }, [uB, RA]);
  await until(B, id => { const m = realmstead.mp.MP.pups.get(id); return !!m && !m.dead; }, { arg: id, timeout: 20000 });
  await until(B, id => realmstead.mp.MP.pups.get(id).armed === true, { arg: id, timeout: 10000 }).catch(() => {});
  const pup = id => ev(B, id => { const m = realmstead.mp.MP.pups.get(id); return { kind: m.kind, armed: m.armed }; }, id);
  assert.deepEqual(await pup(id), { kind: 'villager', armed: true }, "the guest's puppet of it is armed");
  await go(A, () => { const m = window.__armedV; delete m.armed; m.armed = false; });
  await until(B, id => realmstead.mp.MP.pups.get(id).armed === false, { arg: id, timeout: 10000 }).catch(() => {});
  assert.deepEqual(await pup(id), { kind: 'villager', armed: false }, "and unarmed again when the host's is");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

// (last: the guest gives up its realm)
test("a guest's realm given up and lit again by a torch begins with no record, on the host too", T, async () => {
  await go(A, rb => { realmstead.mp.facById[rb].wl = [0, 5]; }, RB);
  await until(B, rb => { const F = realmstead.mp.facById[rb]; return !!F.wl && F.wl[1] === 5; }, { arg: RB, timeout: 20000 });
  await go(B, () => __E('abandonRealm')());
  await until(A, rb => !!realmstead.mp.facById[rb].fallen, { arg: RB, timeout: 15000 });
  const lit = await ev(B, () => { const R = realmstead, P = R.player; R.give('wood', 20); P.build = 'torch'; R.cam.pitch = 0.5;
    let placed = false; for (let k = 0; k < 12 && !placed; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); if (P.fac) placed = true; } P.build = null; return { placed, fac: P.fac }; });
  assert.ok(lit.placed, 'B lit a torch: ' + JSON.stringify(lit));
  await until(A, rb => !realmstead.mp.facById[rb].fallen, { arg: RB, timeout: 15000 });
  await sleep(12000);   // past the host's next full send of the realms
  const host = await ev(A, rb => realmstead.mp.facById[rb].wl, RB);
  const guest = await ev(B, rb => ({ wl: realmstead.mp.facById[rb].wl, record: __E('contentParts')(rb).record }), RB);
  assert.deepEqual({ host, guest }, { host: [0, 0], guest: { wl: [0, 0], record: 0 } }, 'no record on either page');
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

