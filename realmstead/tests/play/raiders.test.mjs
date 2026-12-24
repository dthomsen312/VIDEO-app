// Many settlements, held while you can keep them and defend them (the owner, 24 December: "I also want people to be
// able to build multiple settlements, so long as they can upkeep them and defend them from other players and random
// crusaders and attackers. Then they should be able to have as many lands as they want").
// Raiders: once a realm holds two fires or more, warbands of outlaws set out from the wilds against it now and then. A
// warband goes for the fire it can hope to take (rich and lightly held, not where a band was broken), marches there in
// the open, and takes an unguarded fire: outlaws hold it until someone cuts its guards down in one life and takes it
// back. Guards hold a fire; a broken band is remembered, and the next comes bigger but less often. A fire that goes out
// sends its guards home, and guards at your fires eat from your stores.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/raiders.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// (in the page) helpers: set you down d m from a point, on dry ground; a dry, free spot for a fire near a point, at least
// d m from every fire; a fire of your realm there; your blow on a person; play on a few frames keeping you whole
const HELP = `(() => {
  const R = realmstead, P = R.player;
  window.__put = (x, z, d) => { for (let k = 0; k < 24; k++) { const a = k * 0.7, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (R.groundAt(px, pz) > 0.4 || k === 23) { P.x = px; P.z = pz; P.y = R.groundAt(px, pz); P.vx = P.vz = P.vy = 0; return; } } };
  window.__spot = (x, z, d) => { for (let k = 0; k < 400; k++) { const a = k * 2.39996, r = 20 + k * 3, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    if (R.groundAt(px, pz) < 1 || R.cityOf(px, pz, 30) || __E('ownerAt')(px, pz)) continue;
    if (R.towers.some(t => Math.hypot(t.x - px, t.z - pz) < d)) continue;
    return { x: px, z: pz }; } return null; };
  window.__fire = (x, z, tier, d) => { const s = __spot(x, z, d || 160); if (!s) return null;
    return __E('addStruct')('tower', s.x, s.z, { fac: P.fac, tier, owner: __E('MY_ID') }); };
  window.__blow = m => { __E('aggression')(m.fac, m); R.hurtMob(m, 9999, true); };
  window.__guards = t => (t.gv || []).filter(m => !m.dead && m.fac === t.fac);
  window.__play = n => { for (let i = 0; i < n; i++) { P.hp = 100; P.food = 90; R.step(1, 1 / 30); } P.hp = 100; };
  // the armies' tick, s seconds of it a second at a time, until done() or the time runs out
  window.__march = (s, done) => { for (let i = 0; i < s; i++) { __E('armyJobs')(50); __E('armyTick')(1); __E('raidTick')(); if (done && done()) return i + 1; } return -1; };
  // the raids under way
  window.__raids = () => R.armies.filter(a => a.raid && !a.gone);
  // a day's chance of raids, the dice thrown low (sure to come where they may)
  window.__raidDay = day => { const mr = Math.random; Math.random = () => 0.001; try { __E('raidDay')(day); } finally { Math.random = mr; } };
})()`;

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  await page.evaluate(h => { eval(h); realmstead.INTRO.on = false;
    window.__notes = []; __E('note=(f=>function(t,c,b){ window.__notes.push(String(t)); return f(t,c,b); })(note)');
    __E('foundRealm')(); }, HELP);
});
after(async () => { await browser?.close(); });

test('a realm with one fire is left alone; with two or more, outlaws set out against it from the wilds, out of sight', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, S = R.spawn;
    const A = __fire(S.x, S.z, 2); if (!A) return { none: 'A' };
    window.__A = A;
    __raidDay(6); const one = __raids().length;
    const B = __fire(A.x, A.z, 2, 160); if (!B) return { none: 'B' };
    window.__B = B;
    __raidDay(1); const early = __raids().length;   // the first days are quiet
    __put(A.x, A.z, 8); window.__notes.length = 0;
    __raidDay(6); const L = __raids(); const a = L[0];
    if (!a) return { one, early, raids: 0 };
    const T = R.structById.get(a.target);
    __E('warBar')();
    return { one, early, raids: L.length, fac: a.fac, mine: !!T && T.fac === P.fac, n: a.n,
      fromYou: Math.round(Math.hypot(a.home.x - P.x, a.home.z - P.z)), fromFire: Math.round(Math.hypot(a.home.x - T.x, a.home.z - T.z)),
      claimed: __E('ownerAt')(a.home.x, a.home.z) || null, told: window.__notes.filter(t => /outlaw/i.test(t)),
      bar: R.WAR.list.some(o => o.a === a), barHtml: (document.getElementById('warbar') || {}).innerHTML || '' };
  });
  assert.ok(!r.none, 'room for the fires: ' + JSON.stringify(r));
  assert.equal(r.one, 0, 'one fire: no raid');
  assert.equal(r.early, 0, 'the first days: no raid');
  assert.equal(r.raids, 1, 'two fires: a raid: ' + JSON.stringify(r));
  assert.equal(r.fac, 'outlaws', 'outlaws');
  assert.ok(r.mine, 'on one of your fires');
  assert.ok(r.n >= 6 && r.n <= 30, 'a warband of 6 to 30: ' + r.n);
  assert.ok(r.fromYou >= 200, 'set out out of your sight: ' + r.fromYou);
  assert.ok(r.fromFire >= 250, 'from the wilds, well away from the fire: ' + r.fromFire);
  assert.equal(r.claimed, null, 'from land no realm holds');
  assert.ok(r.told.length >= 1, 'you are told: ' + JSON.stringify(r.told));
  assert.ok(r.bar && /Outlaws/.test(r.barHtml), 'the war bar shows the warband and when it comes');
  await page.evaluate(() => { for (const a of __raids()) { a.raid.done = true; a.gone = true; } __E('raidTick')(); __E('RAID').mem = {}; });
});

test('a warband goes for the fire it can hope to take: a lightly held one before a well held one, and not where a band was broken', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, A = window.__A, B = window.__B, F = R.mp.facById[P.fac];
    __put(A.x + 400, A.z + 400, 0);   // (you far from both)
    A.guard = 0; B.guard = 12;
    const pick = __E('raidPick');
    const first = pick(F, [A, B]).id;
    A.guard = 12; B.guard = 0; const second = pick(F, [A, B]).id;
    // a band broken at B: B shunned for a while
    A.guard = 2; B.guard = 0; __E('raidMem')(F.id).beat[B.id] = R.time + 2; const shunned = pick(F, [A, B]).id;
    __E('raidMem')(F.id).beat[B.id] = R.time - 0.01; const forgot = pick(F, [A, B]).id;
    // a kingdom's capital is never raided (its fall would give up the whole realm), however lightly held
    A.isCapital = true; A.guard = 0; B.guard = 30;
    __raidDay(6); const L = __raids(), capTarget = L.length ? L[0].target : null;
    for (const a of L) { a.raid.done = true; a.gone = true; } __E('raidTick')(); __E('RAID').mem = {};
    A.isCapital = false; A.guard = 0; B.guard = 0;
    return { A: A.id, B: B.id, first, second, shunned, forgot, capTarget };
  });
  assert.equal(r.first, r.A, 'the unguarded fire, not the one with 12 guards');
  assert.equal(r.second, r.B, 'and the other way round');
  assert.equal(r.shunned, r.A, 'not the fire where a band was broken, for a while');
  assert.equal(r.forgot, r.B, 'and back to it once that is forgotten');
  assert.equal(r.capTarget, r.B, 'never a capital: the raid goes for the other fire');
});

test('an unguarded fire falls to the warband: outlaws hold it and its land, until its guards are cut down in one life and it is taken back', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, A = window.__A, F = R.mp.facById[P.fac];
    A.guard = 0; A.fuel = R.TIERS[A.tier].cap;
    __put(A.x + 600, A.z + 600, 0);   // (far away: the siege is reckoned unseen)
    window.__notes.length = 0;
    const from = __E('raidFrom')(A); if (!from) return { none: 'from' };
    const a = __E('raidOn')(F, A, from); if (!a) return { none: 'raid' };
    const won0 = __E('raidMem')(F.id).won;
    const s = __march(600, () => A.fac !== P.fac);
    const res = { s, fac: A.fac, guard: A.guard, land: __E('ownerAt')(A.x + 3, A.z) || null, outlawsStand: !R.mp.facById.outlaws.fallen,
      won: __E('raidMem')(F.id).won - won0, told: window.__notes.filter(t => /outlaw/i.test(t)), bandHome: a.state };
    // back to it: its guards stand at it as you come; cut them down and take it
    __put(A.x, A.z, 9); __play(30); __E('garrisonTick')(); __play(5);
    const shown = __guards(A).length;
    for (let k = 0; k < 30 && (A.guard || 0) > 0; k++) { __E('garrisonTick')(); for (const g of __guards(A)) __blow(g); __play(3); }
    __put(A.x, A.z, 3.5);   // (at the fire: its actions are within its reach)
    const acts = R.getActions().map(o => o.label);
    const take = R.getActions().find(o => /^Take this/.test(o.label));
    if (take) take.run();
    return Object.assign(res, { shown, left: A.guard || 0, acts, back: A.fac === P.fac });
  });
  assert.ok(!r.none, JSON.stringify(r));
  assert.ok(r.s > 0, 'the warband took the fire within ten minutes: ' + JSON.stringify(r));
  assert.equal(r.fac, 'outlaws', 'outlaws hold it');
  assert.ok(r.guard > 0, 'with guards of their own: ' + r.guard);
  assert.equal(r.land, 'outlaws', 'and its land');
  assert.ok(r.outlawsStand, 'the outlaws still stand');
  assert.equal(r.won, 1, 'the raid is remembered as won');
  assert.ok(r.told.some(t => /captured|taken/i.test(t)), 'you are told: ' + JSON.stringify(r.told));
  assert.ok(r.shown >= 1, 'its guards stand at it: ' + r.shown);
  assert.equal(r.left, 0, 'all cut down');
  assert.ok(r.back, 'taken back: ' + JSON.stringify(r.acts));
});

test('a guarded fire holds: its guards wear the warband down, and the next band is bigger but comes less often', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, B = window.__B, F = R.mp.facById[P.fac];
    B.guard = 14; B.fuel = R.TIERS[B.tier].cap;
    __put(B.x + 600, B.z + 600, 0);
    window.__notes.length = 0;
    const M = __E('raidMem')(F.id), lost0 = M.lost;
    const own = R.facTowers(P.fac);
    const size0 = __E('raidSize')(F, B), chance0 = __E('raidChance')(F, own.length);
    const from = __E('raidFrom')(B); if (!from) return { none: 'from' };
    const a = __E('raidOn')(F, B, from); if (!a) return { none: 'raid' };
    const n0 = a.n;
    const s = __march(900, () => a.gone || a.state === 'home');
    return { s, n0, held: B.fac === P.fac, guard: B.guard, lost: M.lost - lost0, shunned: (M.beat[B.id] || 0) > R.time,
      size0, size1: __E('raidSize')(F, B), chance0, chance1: __E('raidChance')(F, own.length), told: window.__notes.filter(t => /outlaw|warband/i.test(t)) };
  });
  assert.ok(!r.none, JSON.stringify(r));
  assert.ok(r.s > 0, 'the fight ended: ' + JSON.stringify(r));
  assert.ok(r.held, 'the fire held: ' + JSON.stringify(r));
  assert.ok(r.guard > 0 && r.guard < 14, 'some guards fell: ' + r.guard);
  assert.equal(r.lost, 1, 'the raid is remembered as lost');
  assert.ok(r.shunned, 'and the fire shunned for a while');
  assert.ok(r.size1 > r.size0, 'the next band is bigger: ' + r.size0 + ' → ' + r.size1);
  assert.ok(r.chance1 < r.chance0, 'and comes less often: ' + r.chance0 + ' → ' + r.chance1);
  assert.ok(r.told.some(t => /broken/i.test(t)), 'you are told: ' + JSON.stringify(r.told));
});

test('a fire that goes out sends its guards home, and whoever lights it again finds none; an outlaw hold burns out too', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, B = window.__B, F = R.mp.facById[P.fac];
    const TP = R.mp.troopsOf(P.fac); TP.army = 0;
    B.guard = 5; B.reserve = 0; B.fuel = 0.001; window.__notes.length = 0;
    __E('fuelTick')(0.01);
    const out = { dark: !B.fac, guard: B.guard, home: TP.army, told: window.__notes.slice() };
    __E('relightFor')(B, __E('MY_ID'), P.fac);
    out.relit = B.fac === P.fac; out.guardRelit = B.guard || 0;
    // an outlaw hold: its fire burns out, its guards scatter, and the outlaws (and their camps) stand
    __E('outlawFac')();
    const C = __E('addStruct')('tower', B.x + 1, B.z + 1, { fac: 'outlaws', tier: 1 });   // (a moment's hold beside it)
    C.guard = 3; C.fuel = 0.001;
    const camp = R.spawnUnit('soldier', 'outlaws', B.x + 300, B.z + 300, 'camp');
    __E('fuelTick')(0.01);
    out.cDark = !C.fac; out.cGuard = C.guard || 0; out.outlawsStand = !R.mp.facById.outlaws.fallen; out.campAlive = !camp.dead;
    __E('removeStruct')(C); camp.dead = true; R.scene.remove(camp.rig.g);
    return out;
  });
  assert.ok(r.dark, 'the fire went out');
  assert.equal(r.guard, 0, 'no guards left at the dark fire');
  assert.equal(r.home, 5, 'its five guards came home to your host');
  assert.ok(r.told.some(t => /guards? come home/i.test(t)), 'you are told: ' + JSON.stringify(r.told));
  assert.ok(r.relit, 'lit again');
  assert.equal(r.guardRelit, 0, 'and no guards came with it');
  assert.ok(r.cDark, 'the outlaw hold burned out');
  assert.equal(r.cGuard, 0, 'its guards scattered');
  assert.ok(r.outlawsStand, 'the outlaws still stand');
  assert.ok(r.campAlive, 'and so do their men elsewhere');
});

test('guards at your fires eat from your stores', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, A = window.__A, B = window.__B, C = __E('colony');
    const FOOD = ['bread', 'cooked', 'grain', 'flour', 'berries', 'mushrooms'], keep = {}; for (const k of FOOD) keep[k] = R.inv[k] || 0;
    // (one colony tick with nothing in the stores to eat and no settler coming: the debt it leaves is what was eaten)
    const tick = () => { for (const k of FOOD) R.inv[k] = 0; __E('NEWC').t = R.time; C.foodDebt = 0; __E('colonyTick')(); return C.foodDebt; };
    A.guard = 0; B.guard = 0; A.reserve = 0; B.reserve = 0;
    const d0 = tick();
    A.guard = 10; B.guard = 10;
    const d1 = tick();
    // soldiers of your host posted at a fire while you are away are not its guards to feed
    A.guard = 10; A.reserve = 10; B.guard = 0;
    const d2 = tick();
    A.guard = 0; A.reserve = 0;
    for (const k in keep) R.inv[k] = keep[k];
    return { d0, d1, d2 };
  });
  assert.ok(r.d1 > r.d0 + 0.2, 'twenty guards eat: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.d2 - r.d0) < 1e-6, 'a posted reserve does not: ' + JSON.stringify(r));
});

test('no errors in the page', () => {
  assert.deepEqual(errors, []);
});
