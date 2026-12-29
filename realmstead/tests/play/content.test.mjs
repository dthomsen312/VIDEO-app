// Contentment (edits138): one number from 0 to 100 for every realm, worked out once a game day from what its ruler controls
// (stores, wars, battles won and lost, how its people are ruled, room, leisure, spending on war against the community, and
// pay), and it decides who fights. Rounded below 25 no soldier or citizen of the realm fights; 25 to 49 they fight weary
// (blows x0.8); 50 and up at full strength, and its villagers defend the town inside its walls. An army more than two days
// unpaid does not fight. Kings, kingsguard, duelists, outlaws and players are never affected. Four new buildings (chapel,
// library, flower shop, statue) give leisure, and the library raises Intellect (output x1.06 a level).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/content.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
const errors = [];
// a page evaluation, its answer passed through JSON (a -0 the page works out reads as 0, as on screen)
const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };

// (in the page) helpers. The player is read afresh each time: a loaded save makes a new one.
const HELP = `(() => {
  const R = realmstead;
  // a page value by name (a function, a table, a constant), or undefined while the game has none
  window.__get = n => { try { return __E(n); } catch (e) { return undefined; } };
  window.__fn = n => { const f = __get(n); return typeof f === 'function' ? f : null; };
  // a page binding swapped for f (functions declared with function are bindings the test may set); the old value back
  window.__swap = (n, f) => { const o = __get(n); if (o === undefined) return undefined; window.__sw = f; try { __E(n + '=window.__sw'); } catch (e) { return undefined; } return o; };
  window.__play = n => { const P = R.player; for (let i = 0; i < n; i++) { P.hp = 100; P.food = 90; R.step(1, 1 / 30); } P.hp = 100; };
  // the clock at the middle of a game day: no day turn (and its census) falls inside a test's play
  window.__midday = () => __E('time=Math.floor(time)+0.3; lastDay=Math.floor(time); lastEcon=Math.floor(time/0.04);');
  window.__put = (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; };
  window.__kill = (...L) => { for (const m of L.flat()) if (m && !m.dead) { m.dead = true; if (m.rig && m.rig.g) R.scene.remove(m.rig.g); } };
  window.__mine = () => R.towers.find(t => t.fac === R.player.fac && t.tier >= 3) || R.towers.find(t => t.fac === R.player.fac);
  window.__F = id => __E('facById')[id];
  // wars, alliances and closed markets as they stand, and put back
  window.__dipl = () => JSON.stringify([__E('rel'), __E('pacts'), __E('embargo')]);
  window.__undipl = s => { const L = JSON.parse(s), O = [__E('rel'), __E('pacts'), __E('embargo')]; O.forEach((o, i) => { for (const k in o) delete o[k]; Object.assign(o, L[i]); }); };
  // at peace with every realm (the outlaws aside, who are at war with everyone)
  window.__peace = fid => { for (const f of R.factions) if (f.id !== fid && f.id !== 'outlaws') R.setWar(fid, f.id, false, true); };
  // every realm's contentment, record, pay, purse and hunger as they stand, and put back
  window.__facs = () => R.factions.map(f => [f.id, f.md, f.wl ? f.wl.slice() : f.wl, f.up, f.res, f.hungry, f.foodDebt]);
  window.__unfacs = L => { for (const [id, md, wl, up, res, hungry, debt] of L) { const f = __F(id); if (!f) continue; f.md = md; f.wl = wl; f.up = up; f.res = res; f.hungry = hungry; f.foodDebt = debt; } };
  // what you carry as it stands, and put back
  window.__inv = () => JSON.stringify(__E('inv'));
  window.__uninv = j => { const o = __E('inv'), L = JSON.parse(j); for (const k in o) if (!(k in L)) delete o[k]; Object.assign(o, L); };
  // villagers of realm fid round a point
  window.__folk = (fid, x, z, n, r) => { const L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; L.push(R.spawnUnit('villager', fid, x + Math.cos(a) * (r || 1.5), z + Math.sin(a) * (r || 1.5))); } return L; };
  // flat open ground of your realm d0..d1 m from a point: dry, gentle, off the roads, clear of the town's houses and of
  // every building (and of the lots already taken)
  window.__lot = (x, z, d0, d1, taken) => { const P = R.player;
    for (let d = d0; d <= d1; d += 4) for (let a = 0; a < 6.28; a += 0.21) { const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (R.groundAt(px, pz) < 0.8 || __E('slopeAt')(px, pz) > 0.5 || __E('ownerAt')(px, pz) !== P.fac) continue;
      if (__E('cityBlocks')(px, pz, 6.5) || __E('onRoad')(px, pz, 5)) continue;
      if (R.structs.some(s => s.type !== 'vent' && Math.hypot(s.x - px, s.z - pz) < 13)) continue;
      if ((taken || []).some(q => Math.hypot(q.x - px, q.z - pz) < 13)) continue;
      return { x: px, z: pz }; }
    return null; };
  // dry open ground, no realm's land, no fire within 150 m, no one within 60 m, room for you 30 m east of it
  window.__open = (x, z, d0) => {
    for (let k = 0; k < 900; k++) { const a = k * 2.39996, r = d0 + k * 1.5, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      if (R.groundAt(px, pz) < 1 || R.groundAt(px + 30, pz) < 1 || __E('slopeAt')(px, pz) > 0.35) continue;
      if (R.cityOf(px, pz, 50) || __E('ownerAt')(px, pz) || __E('ownerAt')(px + 30, pz)) continue;
      if (R.towers.some(t => Math.hypot(t.x - px, t.z - pz) < 150)) continue;
      if (__E('mobs').some(m => !m.dead && Math.hypot(m.x - px, m.z - pz) < 60)) continue;
      return { x: px, z: pz }; }
    return null; };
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
  // a fire lit where the world began, raised to the Town Square (a walled claim, and a town grows round it), its court
  // (mood 62, Fair taxes), and the realms the AI rules that keep a capital
  T = await page.evaluate(h => {
    eval(h);
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 3) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    R.step(3, 1 / 30);
    const K = __E('courtState')(); K.mood = 62; K.tax = 1;
    for (const m of __E('myVillagers')()) __kill(m);
    window.__AI = R.factions.filter(f => f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws' && R.towers.some(o => o.fac === f.id && o.isCapital))
      .sort((a, b) => R.towers.filter(o => o.fac === a.id).length - R.towers.filter(o => o.fac === b.id).length).map(f => f.id);
    __peace(P.fac); __midday();
    return { fac: P.fac, tier: t.tier, r: t.r, town: !!t.city, fires: R.towers.filter(o => o.fac === P.fac).length, ai: window.__AI, mood: K.mood };
  }, HELP);
});
after(async () => { if (browser) await browser.close(); });

// ---- step 1: the number and its bands ----
test('bands: rounded contentment below 25 refuses, 25 to 49 is weary, 50 up is full; an AI realm without a number and the outlaws are full', { timeout: 60000 }, async () => {
  console.log('setup:', JSON.stringify(T));
  assert.ok(T && T.tier >= 3 && T.ai.length >= 4, 'a walled fire of your own and four realms the AI rules: ' + JSON.stringify(T));
  const r = await ev(() => {
    const R = realmstead, P = R.player, bandOf = __fn('bandOf'), moodOf = __fn('moodOf'), K = __E('colony').court, F = __F(__AI[0]);
    if (!bandOf) return { bandOf: false };
    const mood0 = K.mood, md0 = F.md, out = { bandOf: true, own: {} };
    try {
      for (const m of [24.4, 24.5, 49.4, 49.5, 0, 62, 100]) { K.mood = m; out.own[m] = bandOf(P.fac); }
      K.mood = 33.3; out.moodOf = moodOf ? moodOf(P.fac) : null;
      delete F.md; out.aiNone = bandOf(F.id); out.aiNoneMood = moodOf ? moodOf(F.id) : null;
      F.md = 10; out.ai10 = bandOf(F.id); F.md = 40; out.ai40 = bandOf(F.id); F.md = 75; out.ai75 = bandOf(F.id);
      out.outlaws = bandOf('outlaws');
      out.consts = [__get('CONTENT_REFUSE'), __get('CONTENT_FULL')];
    } finally { K.mood = mood0; F.md = md0; }
    return out;
  });
  console.log('bands:', JSON.stringify(r));
  assert.ok(r.bandOf, 'bandOf(fid) is a page function');
  assert.deepEqual([r.own[24.4], r.own[24.5], r.own[49.4], r.own[49.5]], [0, 1, 1, 2], 'your realm at 24.4, 24.5, 49.4, 49.5: ' + JSON.stringify(r.own));
  assert.deepEqual([r.own[0], r.own[62], r.own[100]], [0, 2, 2], 'and at 0, 62, 100: ' + JSON.stringify(r.own));
  assert.equal(r.moodOf, 33.3, 'moodOf your realm is your court\'s mood');
  assert.equal(r.aiNone, 2, 'an AI realm with no number counts as 62, full');
  assert.equal(r.aiNoneMood, 62, 'moodOf it is 62');
  assert.deepEqual([r.ai10, r.ai40, r.ai75], [0, 1, 2], 'an AI realm at md 10, 40, 75');
  assert.equal(r.outlaws, 2, 'the outlaws are never held back');
  assert.deepEqual(r.consts, [25, 50], 'CONTENT_REFUSE and CONTENT_FULL');
});

// ---- step 2: the census ----
test('the census: hunger, stores, wars, battles, taxes, room, leisure and spending each move the aim the right way', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, parts = __fn('contentParts'), aim = __fn('contentAim');
    if (!parts || !aim) return { fns: [!!parts, !!aim] };
    const C = __E('colony'), K = C.court, inv = __E('inv'), F = __F(P.fac), t = __mine(), MY = __E('MY_ID'), buildFor = __E('buildFor');
    const FOOD = ['bread', 'cooked', 'milk', 'eggs', 'meat', 'grain', 'flour', 'berries', 'mushrooms'], food0 = {};
    for (const k of FOOD) { food0[k] = inv[k] || 0; inv[k] = 0; }
    const dipl = __dipl(), keep = { tax: K.tax, wl: F.wl, hungry: C.hungry, army: C.army, seats: JSON.stringify(K.seats), guard: t.guard, fuel: t.fuel };
    const made = [], folk = __folk(P.fac, t.x + 9, t.z + 9, 4, 2), out = { fns: [true, true] };
    try {
      __peace(P.fac); K.tax = 1; C.hungry = false; C.army = 0; F.wl = [0, 0]; t.guard = 0;
      const p = () => parts(P.fac), a = () => aim(P.fac), sk = __E("seatSkill('chancellor')");
      out.sk = sk;
      out.base = { p: p(), aim: a() };
      // hunger
      C.hungry = true; out.hungry = { p: p(), aim: a() }; C.hungry = false;
      // bread in store
      inv.bread = 200; out.bread = p().res; inv.bread = 0;
      // wars: three realms (never the outlaws, who are at war with everyone)
      const foes = __AI.slice(0, 3); for (const f of foes) R.setWar(P.fac, f, true, true); out.wars3 = p().wars;
      R.setWar(P.fac, __AI[3], true, true); out.wars4 = p().wars;
      __peace(P.fac); out.wars0 = p().wars;
      // battles lost
      F.wl = [0, 3]; out.record = p().record; F.wl = [2, 0]; out.recordWon = p().record; F.wl = [0, 0]; out.record0 = p().record;
      // how the people are ruled: Low, High, Fair, Crushing
      K.tax = 0; out.low = p().treat; K.tax = 2; out.high = p().treat; K.tax = 1; out.fair = p().treat;
      K.tax = 3; out.crush = { p: p(), aim: a() }; K.tax = 1;
      // room: twelve villagers where there were four (homes for two)
      out.room4 = p().room; const more = __folk(P.fac, t.x - 9, t.z - 9, 8, 2.5); out.room12 = p().room; __kill(more);
      // leisure: a statue of yours
      out.acts0 = p().acts;
      const L1 = __lot(t.x, t.z, 16, 88); const st = L1 && buildFor(MY, P.fac, { type: 'statue', x: L1.x, z: L1.z, face: 0 }); if (st) made.push(st);
      out.statue = !!st; out.acts1 = p().acts;
      // spending: troops, a barracks, both
      out.spend0 = p().spend; C.army = 10; out.spendT = p().spend; C.army = 0;
      const L2 = __lot(t.x, t.z, 16, 88, L1 ? [L1] : []); const bk = L2 && buildFor(MY, P.fac, { type: 'barracks', x: L2.x, z: L2.z, face: 0 }); if (bk) made.push(bk);
      out.barracks = !!bk; out.spendB = p().spend; C.army = 10; out.spendTB = p().spend; C.army = 0;
    } finally {
      for (const s of made) __E('removeStruct')(s);
      __kill(folk); __undipl(dipl);
      for (const k of FOOD) inv[k] = food0[k];
      K.tax = keep.tax; F.wl = keep.wl; C.hungry = keep.hungry; C.army = keep.army; K.seats = JSON.parse(keep.seats); t.guard = keep.guard; t.fuel = keep.fuel;
    }
    return out;
  });
  console.log('census:', JSON.stringify(r));
  assert.ok(r.fns && r.fns[0], 'contentParts(fid) is a page function');
  assert.ok(r.fns[1], 'contentAim(fid) is a page function');
  const P0 = r.base.p, NUM = ['res', 'wars', 'record', 'treat', 'room', 'acts', 'spend', 'pay'];
  for (const k of NUM) assert.ok(Number.isInteger(P0[k]), 'contentParts().' + k + ' is a whole number: ' + JSON.stringify(P0));
  assert.equal(typeof P0.hungry, 'boolean', 'contentParts().hungry is true or false'); assert.equal(typeof P0.crush, 'boolean', 'contentParts().crush is true or false');
  const sum = NUM.reduce((s, k) => s + P0[k], 0);
  assert.equal(r.base.aim, Math.max(0, Math.min(100, 60 + sum)), 'the aim is 60 plus the parts, from 0 to 100: ' + JSON.stringify(r.base));
  assert.ok(r.base.aim > 35, 'a fed (by no hunger), peaceful, Fair-taxed realm aims above 35: ' + JSON.stringify(r.base));
  assert.ok(r.hungry.p.hungry && r.hungry.aim <= 35, 'hunger caps the aim at 35: ' + JSON.stringify(r.hungry));
  assert.ok(r.hungry.p.res < P0.res, 'and costs in stores: ' + P0.res + ' → ' + r.hungry.p.res);
  assert.ok(r.bread > P0.res, 'bread in store raises stores: ' + P0.res + ' → ' + r.bread);
  assert.equal(r.wars0, 0, 'no wars, nothing off');
  assert.equal(r.wars3, -12, 'three wars: -12');
  assert.equal(r.wars4, -12, 'a fourth counts no more');
  assert.equal(r.record, -9, 'three battles lost: -9');
  assert.equal(r.recordWon, 4, 'two won: +4');
  assert.equal(r.record0, 0, 'none: 0');
  assert.deepEqual([r.low, r.fair, r.high], [8 + r.sk, r.sk, -10 + r.sk], 'Low +8, Fair 0, High -10 (with your Chancellor\'s ' + r.sk + ')');
  assert.ok(r.crush.p.crush && r.crush.aim <= 15, 'Crushing taxes cap the aim at 15: ' + JSON.stringify(r.crush));
  assert.ok(r.room12 < r.room4, 'twelve villagers housed for two have less room than four: ' + r.room4 + ' → ' + r.room12);
  assert.ok(r.statue, 'a statue stands');
  assert.ok(r.acts1 > r.acts0, 'a statue raises leisure: ' + r.acts0 + ' → ' + r.acts1);
  assert.ok(r.barracks, 'a barracks stands');
  assert.ok(r.spendT < r.spend0, 'ten troops lower spending: ' + r.spend0 + ' → ' + r.spendT);
  assert.ok(r.spendB < r.spend0, 'a barracks lowers spending: ' + r.spend0 + ' → ' + r.spendB);
  assert.ok(r.spendTB <= r.spendT && r.spendTB <= r.spendB, 'both lower it as far: ' + JSON.stringify([r.spend0, r.spendT, r.spendB, r.spendTB]));
});

test('taxes (the T.politics numbers): nine Crushing days from 62 end below 20 but never under 10; eight Low days bring it back to 40 or more', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, C = __E('colony'), K = __E('courtState')(), inv = __E('inv'), t = __mine();
    const keep = { mood: K.mood, tax: K.tax, riot: K.riot, fuel: t.fuel, coins: inv.coins || 0, bread: inv.bread || 0, hungry: C.hungry, debt: C.foodDebt, houses: JSON.stringify(K.houses) };
    const dipl = __dipl(), folk = __folk(P.fac, t.x + 9, t.z + 9, 4, 2), crush = [], low = [];
    // nothing to make the realm hungry (this is about taxes), and its houses kept loyal as T.politics keeps them
    const fed = () => { C.hungry = false; C.foodDebt = 0; inv.bread = Math.max(inv.bread || 0, 200); K.houses.forEach(h => { h.loyal = 90; h.plot = 0; }); };
    try {
      __peace(P.fac); K.mood = 62;
      __E('courtDo')('tax', 3); for (let d = 0; d < 9; d++) { fed(); __E('courtDay')(); crush.push(+K.mood.toFixed(2)); }
      __E('courtDo')('tax', 0); for (let d = 0; d < 8; d++) { fed(); __E('courtDay')(); low.push(+K.mood.toFixed(2)); }
    } finally {
      __kill(folk); __undipl(dipl);
      K.mood = keep.mood; K.tax = keep.tax; K.riot = keep.riot; K.houses = JSON.parse(keep.houses); t.fuel = keep.fuel; __E('updateClaim')(t, true);
      inv.coins = keep.coins; inv.bread = keep.bread; C.hungry = keep.hungry; C.foodDebt = keep.debt; __E('renderMoodChip')();
    }
    return { crush, low, fires: R.towers.filter(o => o.fac === P.fac).length };
  });
  console.log('taxes:', JSON.stringify(r));
  assert.equal(r.crush.length, 9, 'nine Crushing days');
  assert.ok(r.crush[8] < 20, 'nine Crushing days from 62 end below 20: ' + JSON.stringify(r.crush));
  assert.ok(Math.min(...r.crush) >= 10, 'and never go under 10 (no town defects): ' + JSON.stringify(r.crush));
  assert.ok(r.low[7] >= 40, 'eight Low days bring them back to 40 or more: ' + JSON.stringify(r.low));
});

// ---- step 3: battles won and lost ----
test('battles: taking a realm\'s fire is a win for you and a loss for it; a day fades both x0.85; a save keeps them and md', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac;
    // an outlying fire of the AI realm with the most fires (it keeps its capital and others), the one farthest from you
    const F = __F(__AI[__AI.length - 1]), mine = __mine();
    const Tt = R.towers.filter(t => t.fac === F.id && !t.isCapital).sort((a, b) => Math.hypot(b.x - mine.x, b.z - mine.z) - Math.hypot(a.x - mine.x, a.z - mine.z))[0];
    const tid = Tt.id, fid = F.id, snap = __facs(), out = { F: fid, fire: tid };
    const fb = () => __E('facById');
    let loaded = false;
    try {
      fb()[me].wl = undefined; F.wl = undefined;
      __E('captureTower')(Tt, me);
      out.took = Tt.fac === me;
      out.wlMe = fb()[me].wl ? fb()[me].wl.slice() : null; out.wlF = F.wl ? F.wl.slice() : null;
      const cd = __fn('contentDay'); out.contentDay = !!cd;
      if (!cd) return out;
      cd();
      out.dayMe = fb()[me].wl ? fb()[me].wl.slice() : null; out.dayF = F.wl ? F.wl.slice() : null;
      // saved and loaded: the records and the contentment kept
      F.md = 37.4;
      const d = JSON.parse(JSON.stringify(__E('serialize')()));
      R.loadGame(d); loaded = true;
      const F2 = fb()[fid], M2 = fb()[R.player.fac];
      out.saved = { me: M2 && M2.wl ? M2.wl.slice() : null, F: F2 && F2.wl ? F2.wl.slice() : null, md: F2 ? F2.md : null, meMd: M2 ? M2.md : null };
    } finally {
      // the fire back to its realm, every realm's record as it was
      const T2 = R.towers.find(t => t.id === tid); if (T2 && T2.fac !== fid) __E('captureTower')(T2, fid);
      __unfacs(snap); __peace(R.player.fac); __midday();
      out.back = !!T2 && T2.fac === fid; out.loaded = loaded;
    }
    return out;
  });
  console.log('battles:', JSON.stringify(r));
  assert.ok(r.took, 'your realm takes the fire: ' + JSON.stringify(r));
  assert.deepEqual(r.wlMe, [1, 0], 'your F.wl: one won, none lost');
  assert.deepEqual(r.wlF, [0, 1], 'its F.wl: none won, one lost');
  assert.ok(r.contentDay, 'contentDay() is a page function');
  const near = (a, b) => Array.isArray(a) && a.length === 2 && Math.abs(a[0] - b[0]) < 0.011 && Math.abs(a[1] - b[1]) < 0.011;
  assert.ok(near(r.dayMe, [0.85, 0]), 'a day fades yours x0.85: ' + JSON.stringify(r.dayMe));
  assert.ok(near(r.dayF, [0, 0.85]), 'and theirs: ' + JSON.stringify(r.dayF));
  assert.ok(near(r.saved.me, [0.85, 0]) && near(r.saved.F, [0, 0.85]), 'a save keeps both records: ' + JSON.stringify(r.saved));
  assert.ok(typeof r.saved.md === 'number' && Math.abs(r.saved.md - 37.4) <= 0.5, 'and the realm\'s contentment (md 37.4): ' + JSON.stringify(r.saved));
  assert.ok(r.back, 'the fire went back to its realm');
});

// ---- step 4: the AI census and pay ----
test('AI realms: one made hungry and at war with three realms falls to 35 or below within five days; one that cannot pay its men is unpaid and will not fight', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, cd = __fn('contentDay'), armyWill = __fn('armyWill'), menOf = __fn('menOf');
    if (!cd) return { contentDay: false };
    const A = __F(__AI[0]), B = __F(__AI[1]), snap = __facs(), dipl = __dipl(), stock0 = JSON.stringify(A.stock || {}), out = { contentDay: true, A: A.id, B: B.id };
    try {
      // hungry, its granary bare, at war with the three other realms
      A.md = 62; A.hungry = true; A.foodDebt = 6;
      for (const k of ['bread', 'cooked', 'milk', 'eggs', 'meat', 'grain', 'flour', 'berries', 'mushrooms']) if (A.stock) A.stock[k] = 0;
      for (const f of __AI.slice(1, 4)) R.setWar(A.id, f, true, true);
      out.md = [A.md];
      for (let d = 0; d < 5; d++) { A.hungry = true; cd(); out.md.push(A.md); }
      out.aim = __fn('contentAim') ? __fn('contentAim')(A.id) : null;
      // a realm whose purse is below its men's pay: unpaid, and its army will not fight (full contentment aside)
      out.men = menOf ? menOf(B.id) : null;
      // (neither coin in its treasury nor stores it can sell for the pay: an AI realm sells what it can spare, never its food)
      const bStock0 = JSON.stringify(B.stock || {}), MEALS = __E('MEALS'); if (B.stock) for (const k in B.stock) if (!MEALS[k]) B.stock[k] = 0;
      B.md = 80; B.up = 0; B.pd = 0; B.res = 0; cd(); out.upDay1 = B.up;
      for (let d = 2; d <= 3; d++) { B.md = 80; B.res = 0; if (B.stock) for (const k in B.stock) if (!MEALS[k]) B.stock[k] = 0; cd(); }
      B.stock = JSON.parse(bStock0);
      out.up = B.up; B.md = 80; out.will = armyWill ? armyWill(B.id) : null; out.res = B.res;
      // paid again once its purse holds the pay
      B.res = 1000; B.md = 80; cd(); out.upPaid = B.up; B.md = 80; out.willPaid = armyWill ? armyWill(B.id) : null;
    } finally { __unfacs(snap); __undipl(dipl); A.stock = JSON.parse(stock0); }
    return out;
  });
  console.log('AI census:', JSON.stringify(r));
  assert.ok(r.contentDay, 'contentDay() is a page function');
  assert.ok(r.md.slice(1).every(m => typeof m === 'number'), 'the census sets F.md: ' + JSON.stringify(r.md));
  assert.ok(Math.min(...r.md.slice(1)) <= 35, 'hungry and at war with three realms, it falls to 35 or below within five days: ' + JSON.stringify(r.md) + ' (aim ' + r.aim + ')');
  assert.ok(r.men > 0, 'that realm has men to pay: ' + r.men);
  assert.ok(!r.upDay1, 'one short day is owed, not unpaid (more than two days owed lays down arms): ' + JSON.stringify(r));
  assert.ok(!!r.up, 'three days with no coin for its men and it is unpaid (F.up): ' + JSON.stringify(r));
  assert.equal(r.will, 0, 'and its army will not fight (armyWill 0)');
  assert.ok(!r.upPaid && r.willPaid === 1, 'paid again, it fights: ' + JSON.stringify(r));
});

// ---- step 5: your army's pay ----
test('your pay: ten troops with no coin are unpaid within 75 colony ticks; given 100 coins they are paid, at about 5 coins a game day', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, C = __E('colony'), inv = __E('inv'), t = __mine(), NEWC = __E('NEWC');
    const keep = { army: C.army, coins: inv.coins || 0, bank: C.bank, guard: t.guard, reserve: t.reserve, debt: C.payDebt, unpaid: C.unpaid, food: C.foodDebt, hungry: C.hungry };
    const out = { ticks: -1 };
    try {
      C.army = 10; inv.coins = 0; C.bank = 0; t.guard = 0; t.reserve = 0;
      out.men = __fn('menOf') ? __fn('menOf')(P.fac) : null;
      // (no settlers come while the test ticks)
      for (let i = 1; i <= 75; i++) { NEWC.t = R.time; __E('colonyTick')(); if (C.unpaid === true) { out.ticks = i; break; } }
      out.unpaid = C.unpaid; out.debt = C.payDebt;
      inv.coins = 100; NEWC.t = R.time; __E('colonyTick')();
      out.paidAfter = C.unpaid; out.coins1 = inv.coins;
      for (let i = 0; i < 25; i++) { NEWC.t = R.time; __E('colonyTick')(); }
      out.coins2 = inv.coins; out.paidDay = C.unpaid;
    } finally {
      C.army = keep.army; inv.coins = keep.coins; C.bank = keep.bank; t.guard = keep.guard; t.reserve = keep.reserve; C.payDebt = keep.debt; C.unpaid = keep.unpaid; C.foodDebt = keep.food; C.hungry = keep.hungry;
    }
    return out;
  });
  console.log('pay:', JSON.stringify(r));
  assert.ok(r.unpaid === true && r.ticks > 0 && r.ticks <= 75, 'ten troops and no coin: unpaid (colony.unpaid) within 75 ticks: ' + JSON.stringify(r));
  assert.ok(r.ticks >= 50, 'not before two days\' pay is owed: ' + r.ticks + ' ticks');
  assert.equal(r.paidAfter, false, 'given 100 coins, paid again');
  const day = r.coins1 - r.coins2;
  assert.ok(day >= 4 && day <= 6, 'a game day of pay is about 5 coins (0.5 a man): ' + JSON.stringify(r));
  assert.equal(r.paidDay, false, 'and still paid');
});

// ---- step 6: soldiers' will ----
test('soldiers\' will: a band-0 soldier will not fight (a king will); blows in band 1 are x0.8; an unpaid army refuses; no march, and armies go home, in band 0', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, C = __E('colony'), K = C.court, mine = __mine();
    const F = __F(__AI[0]), G = __F(__AI[1]), snap = __facs(), dipl = __dipl(), out = {}, made = [];
    const spot = __open(mine.x, mine.z, 260); if (!spot) return { noSpot: true };
    const P0 = { x: P.x, z: P.z };
    // a soldier of fid 3 m from a soldier of G at war with it, you 30 m off; s and the foe after 1.5 s of play
    const duel = (kind, fid) => {
      const s = R.spawnUnit(kind, fid, spot.x, spot.z), e = R.spawnUnit('soldier', G.id, spot.x + 3, spot.z); made.push(s, e);
      s.face = Math.atan2(e.x - s.x, e.z - s.z); e.face = Math.atan2(s.x - e.x, s.z - e.z);
      let foeOn = false, sFoe = false; const hp0 = s.hp, ehp0 = e.hp;
      for (let i = 0; i < 45; i++) { __put(spot.x + 30, spot.z); __play(1); if (e.enemy === s) foeOn = true; if (s.enemy === e) sFoe = true; }
      const res = { holds: s.enemy ? (s.enemy === e ? 'the foe' : s.enemy.kind || 'you') : null, everHeld: sFoe, foeOn, hurt: +(hp0 - s.hp).toFixed(1), hit: +(ehp0 - e.hp).toFixed(1) };
      __kill(s, e); return res;
    };
    try {
      __peace(P.fac); R.setWar(F.id, G.id, true, true); G.md = 80; G.up = 0; F.up = 0; __midday();
      // band 0
      // (one duel in seven ends without a blow in its 1.5 s: fought again, up to six times, and refused in every one)
      F.md = 10; const Z = []; do { __midday(); Z.push(duel('soldier', F.id)); } while (!Z[Z.length - 1].hurt && Z.length < 6); out.band0 = Object.assign(Z[Z.length - 1], { held: Z.filter(z => z.holds || z.everHeld).length });
      // a king of a band-0 realm still fights
      out.king = duel('king', F.id);
      // band 2 but unpaid
      F.md = 80; F.up = 1; out.unpaid = duel('soldier', F.id); F.up = 0;
      // band 2, paid: it fights (so the refusals above are the will, not the place)
      out.full = duel('soldier', F.id);
      // a band-1 blow is 0.8 of the same blow in band 2
      const a = R.spawnUnit('soldier', F.id, spot.x, spot.z); made.push(a); const d = { x: spot.x + 1, z: spot.z, y: a.y, kind: 'villager' };
      a.chargeT = 0; F.md = 80; const k2 = __E('hitMult')(a, d, false); a.chargeT = 0; F.md = 40; const k1 = __E('hitMult')(a, d, false);
      out.k = [+k2.toFixed(4), +k1.toFixed(4)]; __kill(a);
      // marchFor: your realm in band 0 raises no army; content, it does
      const target = R.towers.find(t => t.fac === G.id && !t.isCapital) || R.towers.find(t => t.fac === G.id);
      const army0 = C.army, mood0 = K.mood;
      C.army = 20; K.mood = 10; const m0 = __E('marchFor')(P.fac, mine, target, 10); out.march0 = !!m0; if (m0) m0.gone = true;
      C.army = 20; K.mood = 70; const m1 = __E('marchFor')(P.fac, mine, target, 10); out.march2 = !!m1; if (m1) m1.gone = true;
      C.army = army0; K.mood = mood0;
      // an AI army out in the field turns home when its realm's md falls to 10
      const capF = R.towers.find(t => t.fac === F.id && t.isCapital);
      const A = __E('raiseArmy')(F.id, capF, target, 20, 0, { ram: 0, treb: 0 });
      F.md = 80; __E('armyTick')(1); out.armyFull = A && A.state;
      F.md = 10; __E('armyTick')(1); __E('armyTick')(1); out.armyLow = A && A.state;
      if (A) A.gone = true;
    } finally {
      __kill(made); __unfacs(snap); __undipl(dipl); __put(P0.x, P0.z);
    }
    return out;
  });
  console.log('will:', JSON.stringify(r));
  assert.ok(!r.noSpot, 'open ground for the duels');
  assert.ok(r.band0.foeOn && r.band0.hurt > 0, 'the enemy soldier attacks the band-0 soldier: ' + JSON.stringify(r.band0));
  assert.equal(r.band0.held, 0, 'a soldier of a realm in band 0 holds no enemy after 1.5 s, even under attack: ' + JSON.stringify(r.band0));
  assert.equal(r.king.holds, 'the foe', 'a king of a band-0 realm still fights: ' + JSON.stringify(r.king));
  assert.equal(r.unpaid.holds, null, 'an unpaid soldier in band 2 will not fight: ' + JSON.stringify(r.unpaid));
  assert.equal(r.full.holds, 'the foe', 'paid and content, it fights: ' + JSON.stringify(r.full));
  assert.ok(Math.abs(r.k[1] / r.k[0] - 0.8) < 1e-6, 'a band-1 blow is 0.8 of the band-2 blow: ' + JSON.stringify(r.k));
  assert.equal(r.march0, false, 'marchFor returns null for your realm in band 0');
  assert.equal(r.march2, true, 'and raises the army when content');
  assert.equal(r.armyFull, 'march', 'an AI army marches while its realm is content');
  assert.equal(r.armyLow, 'home', 'and turns home when its md is 10');
});

// ---- step 7: villagers defend their town ----
test('militia: inside your walls your villagers strike an enemy soldier within 2 s, never more than 4 armed; outside the claim, or in band 0, they flee', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, C = __E('colony'), K = C.court, t = __mine(), G = __F(__AI[1]);
    const beyond = __E('beyondWalls'), snap = __facs(), dipl = __dipl(), mood0 = K.mood, P0 = { x: P.x, z: P.z }, made = [], out = {};
    // inside: open ground of yours between the fire and its wall (92 m off; since world version 27 homes and gardens fill the first 70 m); outside: dry ground 15 to 45 m past the claim's edge, no town
    const inside = __lot(t.x, t.z, 10, 88);
    let outside = null;
    for (let d = t.r + 15; d <= t.r + 45 && !outside; d += 6) for (let a = 0; a < 6.28 && !outside; a += 0.2) { const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d;
      if (R.groundAt(x, z) > 0.8 && R.groundAt(x + 3, z) > 0.8 && __E('slopeAt')(x, z) < 0.5 && !R.cityOf(x, z, 10) && beyond(P.fac, x, z) && beyond(P.fac, x + 3, z) && !__E('mobs').some(m => !m.dead && Math.hypot(m.x - x, m.z - z) < 25)) outside = { x, z }; }
    if (!inside || !outside) return { inside, outside };
    // six villagers of yours round a point and an enemy soldier 3 m off; 2 s of play, you 35 m away
    const raid = (at, secs) => {
      const vs = __folk(P.fac, at.x, at.z, 6, 1.2), e = R.spawnUnit('soldier', G.id, at.x + 3, at.z); made.push(...vs, e);
      const d0 = vs.reduce((s, v) => s + Math.hypot(v.x - e.x, v.z - e.z), 0) / vs.length;
      let struck = -1, maxArmed = 0, targets = false, last = e.hp;
      for (let i = 0; i < secs * 30; i++) {
        __put(at.x - 35, at.z); __play(1);
        const armed = vs.filter(v => !v.dead && v.armed === true).length; maxArmed = Math.max(maxArmed, armed);
        if (e.enemy && e.enemy.kind === 'villager' && e.enemy.fac === P.fac) targets = true;
        if (e.hp < last && e.lastHitFac === P.fac && struck < 0) struck = +((i + 1) / 30).toFixed(2); last = e.hp;
      }
      const alive = vs.filter(v => !v.dead);
      const d1 = alive.reduce((s, v) => s + Math.hypot(v.x - e.x, v.z - e.z), 0) / Math.max(1, alive.length);
      return { vs, e, res: { struck, maxArmed, targets, hit: +(e.maxHp - e.hp).toFixed(1), d0: +d0.toFixed(1), d1: +d1.toFixed(1), inWalls: !beyond(P.fac, at.x, at.z) } };
    };
    try {
      __peace(P.fac); R.setWar(G.id, P.fac, true, true); G.md = 80; G.up = 0; __midday();
      // inside the walls, content
      K.mood = 70; const A = raid(inside, 2); out.inside = A.res;
      // an armed villager is no civilian, and militiaAt counts the villagers x0.2 x the band's factor
      const civ = __E('civilian'), v = A.vs.find(x => !x.dead);
      if (v) { const was = v.armed; v.armed = false; out.civUnarmed = civ(v); v.armed = true; out.civArmed = civ(v); v.armed = was; }
      const mAt = __fn('militiaAt');
      if (mAt) {
        const R0 = t.city ? t.city.R : R.TIERS[t.tier].radius;
        const n = __E('mobs').filter(m => m.kind === 'villager' && !m.dead && m.fac === P.fac && !m.hiredUntil && !m.traffic && !m.envoy && m.role !== 'traveler' && Math.hypot(m.x - t.x, m.z - t.z) < R0).length;
        out.militia = { n }; K.mood = 70; out.militia.full = mAt(t); K.mood = 40; out.militia.weary = mAt(t); K.mood = 10; out.militia.none = mAt(t); K.mood = 70;
      } else out.militia = null;
      __kill(A.vs, A.e);
      // outside the claim, content: they flee
      K.mood = 70; const B = raid(outside, 2); out.outside = B.res; __kill(B.vs, B.e);
      // inside the walls in band 0: they flee
      K.mood = 10; const D = raid(inside, 2); out.band0 = D.res; __kill(D.vs, D.e);
    } finally {
      __kill(made); K.mood = mood0; __unfacs(snap); __undipl(dipl); __put(P0.x, P0.z);
    }
    return out;
  });
  console.log('militia:', JSON.stringify(r));
  assert.ok(r.inside && r.outside && r.inside.inWalls !== false, 'ground inside your walls and outside your claim: ' + JSON.stringify(r));
  assert.ok(r.inside.struck > 0 && r.inside.struck <= 2, 'inside your walls an enemy soldier is struck by your villagers within 2 s: ' + JSON.stringify(r.inside));
  assert.ok(r.inside.maxArmed >= 1 && r.inside.maxArmed <= 4, 'never more than 4 armed at once: ' + JSON.stringify(r.inside));
  assert.ok(r.inside.targets, 'and the enemy soldier goes for the armed villagers: ' + JSON.stringify(r.inside));
  assert.equal(r.civUnarmed, true, 'an unarmed villager is a civilian');
  assert.equal(r.civArmed, false, 'an armed one is not');
  assert.ok(r.militia, 'militiaAt(fire) is a page function');
  assert.ok(r.militia.n >= 1, 'villagers of yours inside the town: ' + JSON.stringify(r.militia));
  const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-6;
  assert.ok(near(r.militia.full, r.militia.n * 0.2), 'militiaAt: 0.2 a villager in band 2: ' + JSON.stringify(r.militia));
  assert.ok(near(r.militia.weary, r.militia.n * 0.2 * 0.8), 'x0.8 in band 1: ' + JSON.stringify(r.militia));
  assert.ok(near(r.militia.none, 0), '0 in band 0: ' + JSON.stringify(r.militia));
  assert.ok(r.outside.maxArmed === 0 && r.outside.struck < 0 && r.outside.d1 > r.outside.d0, 'outside your claim they flee instead: ' + JSON.stringify(r.outside));
  assert.ok(r.band0.maxArmed === 0 && r.band0.struck < 0 && r.band0.d1 > r.band0.d0, 'in band 0 they flee: ' + JSON.stringify(r.band0));
});

// ---- step 8: the four buildings ----
test('the chapel, library, flower shop and statue: in the build menu, built by your fire, drawn without errors; the chapel takes one worker, the statue none; leisure rises', { timeout: 120000 }, async () => {
  const e0 = errors.length;
  const r = await ev(() => {
    const R = realmstead, P = R.player, t = __mine(), IDS = ['chapel', 'library', 'florist', 'statue'], WORK = __E('WORK');
    const menu = __E('WSEC').work.flatMap(([n, ids]) => ids), out = { work: IDS.filter(id => WORK.some(w => w.id === id)), menu: IDS.filter(id => menu.includes(id)) };
    if (out.work.length < 4) return out;
    out.slots = Object.fromEntries(IDS.map(id => [id, WORK.find(w => w.id === id).slots]));
    const parts = __fn('contentParts'), made = [], lots = [], folk = __folk(P.fac, t.x + 9, t.z - 9, 6, 2);
    try {
      out.acts0 = parts ? parts(P.fac).acts : null;
      for (const id of IDS) {
        const L = __lot(t.x, t.z, 16, 88, lots); if (!L) { out.noLot = id; break; } lots.push(L);
        const s = __E('buildFor')(__E('MY_ID'), P.fac, { type: id, x: L.x, z: L.z, face: 0 }); if (s) made.push(s);
      }
      out.built = made.map(s => ({ type: s.type, fac: s.fac === P.fac, model: !!s.group && !!s.group.parent && s.group.children.length > 0 }));
      __E('assignJobs')(P.fac);
      out.workers = Object.fromEntries(made.map(s => [s.type, (s.workers || []).length]));
      // a few seconds of play beside them
      __midday(); const P0 = { x: P.x, z: P.z }; const L0 = lots[0] || t;
      for (let i = 0; i < 60; i++) { __put(L0.x + 12, L0.z + 12); __play(1); }
      __put(P0.x, P0.z);
      out.acts1 = parts ? parts(P.fac).acts : null;
    } finally {
      for (const s of made) __E('removeStruct')(s);
      __kill(folk);
    }
    return out;
  });
  console.log('buildings:', JSON.stringify(r));
  assert.deepEqual(r.work, ['chapel', 'library', 'florist', 'statue'], 'the four are workplaces (WORK)');
  assert.deepEqual(r.menu, ['chapel', 'library', 'florist', 'statue'], 'and in the build menu (WSEC.work)');
  assert.equal(r.slots.chapel, 1, 'the chapel has one job'); assert.equal(r.slots.statue, 0, 'the statue none');
  assert.ok(!r.noLot, 'room by your fire for ' + r.noLot);
  assert.equal(r.built.length, 4, 'all four built: ' + JSON.stringify(r.built));
  for (const b of r.built) assert.ok(b.fac && b.model, b.type + ' stands, yours, with its model drawn in the scene: ' + JSON.stringify(b));
  assert.equal(r.workers.chapel, 1, 'the chapel takes one worker: ' + JSON.stringify(r.workers));
  assert.equal(r.workers.statue, 0, 'the statue none');
  assert.ok(typeof r.acts1 === 'number' && r.acts1 > r.acts0, 'leisure rises once they stand: ' + r.acts0 + ' → ' + r.acts1);
  assert.deepEqual(errors.slice(e0), [], 'no page errors');
});

// ---- step 9: Intellect ----
test('Intellect: no investing without a library, a level with one; a level makes a lumber camp yield 1.06 times as much; an old save loads with int 0', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, C = __E('colony'), t = __mine(), STATS = __E('STATS');
    const st = STATS.find(s => s.id === 'int'), out = { stat: st ? { building: st.building, name: st.name } : null };
    if (!st) return out;
    const cost = () => __E('STAT_COST')[(C.stats.int || 0) + 1] || {};
    const give = c => { for (const k in c) R.give(k, c[k]); };
    const int0 = C.stats.int, made = [], inv0 = __inv();
    out.cost = cost();
    try {
      C.stats.int = 0; give(cost());
      __E('investStat')('int'); out.noLibrary = C.stats.int;
      const L = __lot(t.x, t.z, 16, 88); const lib = L && __E('buildFor')(__E('MY_ID'), P.fac, { type: 'library', x: L.x, z: L.z, face: 0 }); if (lib) made.push(lib);
      out.library = !!lib; give(cost());
      __E('investStat')('int'); out.withLibrary = C.stats.int;
      // a lumber camp's day and more, the same ticks at Intellect 0 and 1
      const camp = { type: 'lumber', workers: [{ working: true, job: null }], x: t.x, z: t.z };
      const yieldAt = lvl => { C.stats.int = lvl; camp.acc = {}; const st = {}; for (let i = 0; i < 500; i++) __E('runWork')(camp, 1, st, C.stats, C.tech); return (st.wood || 0) + (camp.acc.wood || 0); };
      out.y0 = yieldAt(0); out.y1 = yieldAt(1);
    } finally { for (const s of made) __E('removeStruct')(s); C.stats.int = int0; __uninv(inv0); }
    // an old save, its colony's stats without int: Intellect 0, its card in the Realm tab with five empty pips to invest in
    const d = JSON.parse(JSON.stringify(__E('serialize')())); delete d.colony.stats.int;
    R.loadGame(d); __midday(); __peace(R.player.fac);
    out.loadedInt = __E('colony').stats.int;
    __E("showOverlay('colony'); ptab='colony'; renderColony();");
    const card = [...document.querySelectorAll('#colony-body .cardx')].find(c => { const h = c.querySelector('h3'); return h && h.textContent.trim() === 'Intellect'; });
    out.card = card ? { pips: card.querySelectorAll('.pips i').length, on: card.querySelectorAll('.pips i.on').length, invest: !!card.querySelector('[data-invest="int"]') } : null;
    __E("hideOverlay('colony')");
    return out;
  });
  console.log('intellect:', JSON.stringify(r));
  assert.ok(r.stat, 'STATS has an Intellect entry (id int)');
  assert.equal(r.stat.building, 'library', 'raised at a library');
  assert.equal(r.noLibrary, 0, 'investStat(\'int\') does nothing without a library (its cost given: ' + JSON.stringify(r.cost) + ')');
  assert.ok(r.library, 'a library of yours stands');
  assert.equal(r.withLibrary, 1, 'with one, Intellect rises to 1');
  assert.ok(r.y0 > 0 && Math.abs(r.y1 / r.y0 - 1.06) < 0.005, 'at Intellect 1 a lumber camp yields 1.06 times as much: ' + r.y0 + ' → ' + r.y1);
  assert.equal(r.loadedInt, 0, 'an old save whose stats have no int loads with int 0');
  assert.deepEqual(r.card, { pips: 5, on: 0, invest: true }, 'and the Realm tab shows its Intellect card: five empty pips and Invest');
});

// ---- step 11: the AI's answers ----
test('AI reactions: a band-0 AI realm declares no war, on you or on a realm, even when the dice say so; an AI realm at md 40 with no chapel builds one', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, me = R.player.fac, atWar = __E('atWar'), relKey = __E('relKey'), pacts = __E('pacts'), snap = __facs(), dipl = __dipl(), out = {};
    const A = __F(__AI[0]), others = __AI.slice(1).map(__F), mine = __mine(), rnd = Math.random;
    // everything else a day brings put aside: this is the war roll alone
    const QUIET = ['courtDay', 'contentDay', 'fiefDay', 'farDay', 'raidDay', 'realmsGrow', 'powerDay', 'spoilFood', 'diplomacyDay'], saved = {};
    const caves = R.structs.filter(s => s.type === 'cave').map(s => [s, s.rich]), mobsA = new Set(__E('mobs'));
    // a second fire of yours for the day (a realm you founded with one fire is spared wars), every realm at peace
    const L = __lot(mine.x, mine.z, 20, 80), t2 = L && R.mp.addStruct('tower', L.x, L.z, { fac: me, tier: 1, noClear: true });
    try {
      for (const f of R.factions) if (f.ruler === 'ai') { f.md = 80; f.up = 0; }
      A.md = 10; A.hungry = true;
      const live = R.factions.filter(f => f.id !== 'outlaws');
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { R.setWar(live[i].id, live[j].id, false, true); delete pacts[relKey(live[i].id, live[j].id)]; }
      out.second = !!t2;
      out.near = others.filter(o => __E('minDist')(A.id, o.id) < 1500).map(o => o.id);
      out.nearMe = Math.round(__E('minDist')(A.id, me));
      for (const n of QUIET) { const o = __swap(n, () => {}); if (o !== undefined) saved[n] = o; }
      // the dice low for the economy tick's own rolls, but not where it looks for ground to build on (aiSite tries 24 random
      // spots; with every roll 0 it would try one spot 24 times)
      Math.random = () => /\baiSite\b/.test(new Error().stack) ? rnd() : 0;
      __E('dailyTick')(Math.floor(R.time) + 10);
    } finally {
      Math.random = rnd;
      for (const n in saved) __swap(n, saved[n]);
      out.Awars = R.factions.filter(f => f.id !== A.id && f.id !== 'outlaws' && atWar(A.id, f.id)).map(f => f.id);
      out.onMe = others.filter(o => atWar(o.id, me)).map(o => o.id);
      out.otherWars = others.flatMap((o, i) => others.slice(i + 1).filter(p => atWar(o.id, p.id)).map(p => o.id + '-' + p.id));
      if (t2) { __E('removeStruct')(t2); __E('updateClaim')(mine, true); }
      __kill(__E('mobs').filter(m => !mobsA.has(m)));
      for (const [s, v] of caves) s.rich = v;
      __undipl(dipl); __unfacs(snap);
    }
    // a realm at md 40 with no chapel and stores for one, in its economy tick: every roll comes up, and only its search
    // for a site is left to chance (a fixed sequence)
    const F = __F(__AI[1]), capT = R.towers.find(t => t.fac === F.id && t.isCapital), stock0 = JSON.stringify(F.stock || {}), debt0 = F.foodDebt;
    const had = new Set(R.structs), mobs0 = new Set(__E('mobs')), chapel = () => R.structs.some(s => s.type === 'chapel' && s.fac === F.id);
    let seed = 4242; const seq = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    out.chapel0 = chapel();
    try {
      F.md = 40; F.up = 0; F.stock = F.stock || {}; for (const [k, n] of Object.entries({ stone: 600, wood: 600, planks: 300, clay: 200, fiber: 200, iron: 100, grain: 200 })) F.stock[k] = (F.stock[k] || 0) + n;
      Math.random = () => /\baiSite\b/.test(new Error().stack || '') ? seq() : 0;
      for (let k = 0; k < 5 && !chapel(); k++) { __E('aiEconomy')(F, capT); out.ticks = k + 1; }
    } finally { Math.random = rnd; }
    out.chapel = chapel();
    for (const s of R.structs.slice()) if (!had.has(s)) __E('removeStruct')(s);
    __kill(__E('mobs').filter(m => !mobs0.has(m)));
    F.stock = JSON.parse(stock0); F.foodDebt = debt0; __unfacs(snap);
    return out;
  });
  console.log('AI reactions:', JSON.stringify(r));
  assert.ok(r.second && r.near.length > 0 && r.nearMe < 800, 'a second fire of yours, and realms near enough to the band-0 realm for wars: ' + JSON.stringify(r));
  assert.deepEqual(r.Awars, [], 'with the dice at 0 a band-0 AI realm declares no war, on you or on a realm: ' + JSON.stringify(r));
  assert.ok(r.onMe.length > 0, 'while content realms near you do declare war on you on such a day: ' + JSON.stringify(r));
  assert.ok(r.otherWars.length > 0, 'and on each other: ' + JSON.stringify(r));
  assert.equal(r.chapel0, false, 'it had no chapel');
  assert.ok(r.chapel, 'an AI realm at md 40 builds a chapel in its economy tick: ' + JSON.stringify(r));
});

// ---- step 12: what you see ----
test('the Realm tab shows Contentment and its seven parts, Pay only while unpaid; the mood number takes its band\'s colour; one feast a day', { timeout: 60000 }, async () => {
  // the Realm tab's contentment card, read as text (the card may show numbers up to a second old: the tab is drawn again
  // while it is open, so each read waits a second after the change it looks for)
  const card = async () => { await sleep(1100); return ev(() => {
    __E("showOverlay('colony'); ptab='colony'; renderColony();");
    const body = document.getElementById('colony-body'), h = [...body.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Contentment');
    let txt = null; if (h) { const n = h.nextElementSibling; txt = n ? n.textContent : ''; }
    __E("hideOverlay('colony')"); return { heading: !!h, txt }; }); };
  await ev(() => { const C = __E('colony'), K = __E('courtState')(), inv = __E('inv');
    window.__keepUI = { mood: K.mood, unpaid: C.unpaid, coins: inv.coins || 0, houses: JSON.stringify(K.houses), feastDay: K.feastDay };
    K.mood = 64; C.unpaid = false; });
  let r;
  try {
    const paid = await card();
    await ev(() => { __E('colony').unpaid = true; }); const unpaidCard = await card();
    await ev(() => { __E('colony').unpaid = false; });
    r = await ev(() => {
      const C = __E('colony'), K = __E('courtState')(), inv = __E('inv'), out = {};
      // the HUD's number in each band
      out.col = __get('BAND_COL') || null; out.chip = {};
      for (const m of [12, 37, 70]) { K.mood = m; __E('renderMoodChip')(); const sp = document.querySelector('#moodchip span'); out.chip[m] = sp ? getComputedStyle(sp).color : null; }
      // a feast, and a second the same day
      K.mood = 50; inv.coins = 200; __E('courtDo')('feast');
      out.feast1 = { mood: K.mood, coins: inv.coins }; __E('courtDo')('feast'); out.feast2 = { mood: K.mood, coins: inv.coins };
      // the colours as the page draws them
      const probe = document.createElement('i'); document.body.appendChild(probe);
      out.want = (Array.isArray(out.col) ? out.col : []).map(c => { probe.style.color = c; return getComputedStyle(probe).color; }); probe.remove();
      return out;
    });
    r.paid = paid; r.unpaidCard = unpaidCard;
  } finally {
    await page.evaluate(() => { const C = __E('colony'), K = __E('courtState')(), inv = __E('inv'), k = window.__keepUI;
      K.mood = k.mood; C.unpaid = k.unpaid; inv.coins = k.coins; K.houses = JSON.parse(k.houses);
      if (k.feastDay === undefined) delete K.feastDay; else K.feastDay = k.feastDay; __E('renderMoodChip')(); });
  }
  console.log('ui:', JSON.stringify(r));
  assert.ok(r.paid.heading, 'the Realm tab has a Contentment heading');
  for (const w of ['Stores', 'Wars', 'Battles', 'Rule', 'Room', 'Leisure', 'Spending']) assert.ok(r.paid.txt.includes(w), 'its card shows ' + w + ': "' + r.paid.txt + '"');
  assert.ok(!/\bPay\b/.test(r.paid.txt), 'no Pay row while your men are paid: "' + r.paid.txt + '"');
  assert.ok(/\bPay\b/.test(r.unpaidCard.txt || ''), 'a Pay row while they are unpaid: "' + r.unpaidCard.txt + '"');
  assert.ok(Array.isArray(r.col) && r.col.length === 3, 'BAND_COL: a colour for each band');
  assert.deepEqual([r.chip[12], r.chip[37], r.chip[70]], r.want, 'the HUD\'s mood number is drawn in its band\'s colour: ' + JSON.stringify(r.chip));
  assert.equal(r.feast1.mood, 55, 'a feast cheers the people (+5)'); assert.equal(r.feast1.coins, 160, 'for 40 coins');
  assert.deepEqual(r.feast2, r.feast1, 'a second feast the same day changes neither mood nor coins');
});

// ---- found by the review (each failed on the build before its fix)
test('militia with several foes inside the walls: never more than four of your villagers under arms against one foe', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, K = __E('colony').court, t = __mine(), G = __F(__AI[1]), snap = __facs(), dipl = __dipl(), mood0 = K.mood, out = {};
    const at = __lot(t.x, t.z, 10, 88); if (!at) return { at };
    const vs = __folk(P.fac, at.x, at.z, 24, 3), es = [0, 1, 2].map(i => { const e = R.spawnUnit('soldier', G.id, at.x + 2 + i * 1.5, at.z + (i - 1) * 2); e.maxHp = e.hp = 400; return e; });
    let worst = 0, frames = 0;
    try {
      __peace(P.fac); R.setWar(G.id, P.fac, true, true); G.md = 80; G.up = 0; __midday(); K.mood = 70;
      for (let i = 0; i < 300; i++) {
        __put(at.x - 35, at.z); __play(1);
        for (const e of es) { if (e.dead) continue; const n = vs.filter(v => !v.dead && v.armed === true && (v.milE !== undefined ? v.milE : v.threat) === e).length; worst = Math.max(worst, n); if (n > 4) frames++; }
      }
      out.worst = worst; out.framesOver4 = frames; out.armedAtAll = vs.some(v => v.milE || v.armed);
    } finally { __kill(vs, es); __unfacs(snap); __undipl(dipl); K.mood = mood0; }
    return out;
  });
  console.log('militia, three foes:', JSON.stringify(r));
  assert.ok(r.worst > 0, 'your villagers do take up arms: ' + JSON.stringify(r));
  assert.ok(r.worst <= 4, 'never more than four against one foe: ' + JSON.stringify(r));
});

test('a raid of outlaws beaten at your fire is one battle won, not two', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, F = __E('facById')[P.fac], t = __mine(), P0 = { x: P.x, z: P.z }, guard0 = t.guard, wlKeep = F.wl ? F.wl.slice() : undefined;
    __put(t.x + 500, t.z); __E('outlawFac')();
    const a = __E('raiseArmy')('outlaws', { x: t.x + 30, z: t.z }, t, 8, 1, { ram: 0, treb: 0 });
    a.raid = { fac: F.id, fire: t.id }; __E('RAID').live.push(a);
    a.x = t.x + 20; a.z = t.z; a.state = 'siege'; a.idx = a.route.length; t.guard = 40;
    F.wl = [0, 0]; const lost0 = __E('raidMem')(F.id).lost;
    try {
      for (let k = 0; k < 400 && !(a.gone && !__E('RAID').live.includes(a)); k++) { P.hp = 100; P.food = 90; R.step(1, 0.1); }
      return { gone: !!a.gone, wl: F.wl.slice(), beaten: __E('raidMem')(F.id).lost - lost0 };
    } finally { a.gone = true; const L = __E('RAID').live, i = L.indexOf(a); if (i >= 0) L.splice(i, 1); t.guard = guard0; F.wl = wlKeep; __put(P0.x, P0.z); }
  });
  console.log('raid beaten:', JSON.stringify(r));
  assert.ok(r.gone && r.beaten === 1, 'the warband was broken at your fire, one raid: ' + JSON.stringify(r));
  assert.equal(r.wl[0], 1, 'and your realm records one battle won: ' + JSON.stringify(r));
});

test("a guest's court turns once a day, even when the host's clock moves it back over the turn", { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, net = __E('net'), K = __E('colony').court, t = __mine();
    __put(t.x + 3, t.z + 3); K.mood = 62; K.tax = 1; const D = Math.floor(__E('time')) + 1;
    __E(`time=${D}-0.0004; lastDay=${D}-1; lastEcon=Math.floor(time/0.04);`);
    const wasA = net.active, wasH = net.isHost, cd = __E('courtDay'); let calls = 0;
    window.__cd0 = cd; window.__cd = function () { calls++; return cd.apply(this, arguments); }; __E('courtDay=window.__cd');
    try {
      net.active = true; net.isHost = false;
      const upd = __E('update');
      for (let k = 0; k < 12; k++) upd(0.05);
      __E('applyState')({ time: __E('time') - 0.0016 });   // the host's clock, a little behind
      for (let k = 0; k < 40; k++) upd(0.05);
      return { courtDays: calls };
    } finally { net.active = wasA; net.isHost = wasH; __E('courtDay=window.__cd0'); __midday(); }
  });
  console.log('guest day turns:', JSON.stringify(r));
  assert.equal(r.courtDays, 1, "the guest's court turned once at the day's turn: " + JSON.stringify(r));
});

test('militia spare a bound captive and a soldier who yielded; a village, which has no walls, takes up no arms', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, K = __E('colony').court, t = __mine(), G = __F(__AI[1]), snap = __facs(), dipl = __dipl(), mood0 = K.mood, out = {}, made = [];
    try {
      __peace(P.fac); R.setWar(G.id, P.fac, true, true); G.md = 80; G.up = 0; __midday(); K.mood = 70; __E('outlawFac')();
      // inside your walls: an outlaw bound as a captive, and an enemy soldier who yielded, each among four villagers of yours
      const at = __lot(t.x, t.z, 10, 88); if (!at) return { at };
      const spare = (who, x, z) => { const vs = __folk(P.fac, x, z, 4, 1.5); made.push(...vs, who); const hp0 = who.hp; let armed = 0;
        for (let i = 0; i < 90; i++) { __put(x - 35, z); __play(1); who.vx = who.vz = 0; armed = Math.max(armed, vs.filter(v => !v.dead && v.armed === true).length); }
        return { armed, hurt: +(hp0 - who.hp).toFixed(1), dead: !!who.dead }; };
      const cap = R.spawnUnit('soldier', 'outlaws', at.x + 2, at.z); cap.captive = true; cap.hp = 20;
      out.captive = spare(cap, at.x, at.z); __kill(made); made.length = 0;
      const y = R.spawnUnit('soldier', G.id, at.x + 2, at.z); y.yielded = true; y.hp = 20;
      out.yielded = spare(y, at.x, at.z); __kill(made); made.length = 0;
      // a village of a realm at war with another: an enemy soldier walks in among its people
      const c = R.CITIES ? R.CITIES.find(k => k.K && !k.K.wallH && k.t && k.t.fac && k.t.fac !== P.fac && k.t.fac !== G.id) : __E('CITIES').find(k => k.K && !k.K.wallH && k.t && k.t.fac && k.t.fac !== P.fac && k.t.fac !== G.id);
      if (!c) return Object.assign(out, { village: null });
      const V = c.t.fac; R.setWar(G.id, V, true, true); __F(V).md = 80; __F(V).up = 0;
      const vs = __folk(V, c.x, c.z, 4, 1.5), e = R.spawnUnit('soldier', G.id, c.x + 3, c.z); e.maxHp = e.hp = 400; made.push(...vs, e);
      let armed = 0; for (let i = 0; i < 90; i++) { __put(c.x - 35, c.z); __play(1); armed = Math.max(armed, vs.filter(v => !v.dead && v.armed === true).length); }
      out.village = { kind: c.kind || null, fac: V, armed };
    } finally { __kill(made); __unfacs(snap); __undipl(dipl); K.mood = mood0; }
    return out;
  });
  console.log('militia spare:', JSON.stringify(r));
  assert.deepEqual({ armed: r.captive.armed, dead: r.captive.dead }, { armed: 0, dead: false }, 'no one takes up arms against your bound captive: ' + JSON.stringify(r));
  assert.deepEqual({ armed: r.yielded.armed, dead: r.yielded.dead }, { armed: 0, dead: false }, 'nor against a soldier who yielded: ' + JSON.stringify(r));
  assert.ok(r.village, 'a village of another realm was found');
  assert.equal(r.village.armed, 0, 'a village, with no walls, takes up no arms: ' + JSON.stringify(r));
});

test("a worker hired from another realm (a friend's page knows it only by hiredFrom) is no citizen and takes no room", { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, t = __mine(), cit = __E('citizensOf'), room = __E('newcomerRoom');
    const n0 = cit(P.fac).length, r0 = room(P.fac, 4);
    const m = R.spawnUnit('villager', P.fac, t.x + 4, t.z + 4); m.hiredFrom = __AI[1];
    const n1 = cit(P.fac).length, r1 = room(P.fac, 4); __kill(m);
    return { n0, n1, r0, r1 };
  });
  console.log('hired:', JSON.stringify(r));
  assert.equal(r.n1, r.n0, 'not counted a citizen: ' + JSON.stringify(r));
  assert.equal(r.r1, r.r0, 'and takes no room: ' + JSON.stringify(r));
});

test("a far realm's great host, which has no income on the way, does not go unpaid and lay down its arms", { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, cd = __E('contentDay'), FAR = __E('FAR'), fr = FAR && FAR[0]; if (!fr) return { noFar: true };
    const F = __E('farFaction')(fr), T = R.towers.find(o => o.fac === __AI[1] && o.tier >= 2) || R.towers.find(o => o.fac && o.fac !== R.player.fac);
    const a = __E('raiseArmy')(F.id, { x: T.x + 400, z: T.z }, T, 60, 1, { ram: 0, treb: 0 });
    F.res = 0; F.stock = {}; const days = [];
    try { for (let d = 0; d < 5; d++) { cd(); days.push({ up: F.up || 0, will: __E('armyWill')(F.id) }); } return { men: a && a.n, days }; }
    finally { if (a) { a.gone = true; const L = __E('armies'), i = L.indexOf(a); if (i >= 0) L.splice(i, 1); } }
  });
  console.log('far host:', JSON.stringify(r));
  assert.ok(!r.noFar && r.men >= 50, 'a far realm and its host: ' + JSON.stringify(r));
  assert.ok(r.days.every(d => d.up === 0 && d.will === 1), 'paid and willing every day: ' + JSON.stringify(r));
});

// (last: it gives up your realm)
test('a realm lit again after it falls begins content and with no record; a throne taken keeps its people\'s mood', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, C = __E('colony'), K = C.court, F = __E('facById')[P.fac], out = {};
    __midday(); K.mood = 12; F.wl = [0, 4]; F.md = 12;
    __E('abandonRealm')(); out.fallen = F.fallen;
    __E('foundRealm')();   // what lighting a new torch does
    out.refound = { fac: P.fac, mood: __E('colony').court.mood, band: __E('bandOf')(P.fac), record: __E('contentParts')(P.fac).record };
    // its last fire goes out (it is not given up), and a torch is lit again: it begins anew too
    const C2 = __E('colony'); C2.court.mood = 20; F.wl = [0, 5]; F.md = 20; C2.payDebt = 7; C2.unpaid = true;
    for (const t of R.towers.filter(t => t.fac === P.fac)) { __E('fireOut')(t, F); t.fac = null; t.fuel = 0; }
    __E('checkFallen')(F); out.out = { fallen: F.fallen, fac: P.fac };
    let best = null; const sx = R.spawn.x + 300, sz = R.spawn.z;
    for (let k = 0; k < 400 && !best; k++) { const a = k * 2.4, d = 10 + k * 1.2, x = sx + Math.sin(a) * d, z = sz + Math.cos(a) * d;
      if (R.groundAt(x, z) < 1.5 || __E('slopeAt')(x, z) > 0.3 || __E('ownerAt')(x, z) || R.cityOf(x, z, 40) || R.towers.some(t => Math.hypot(t.x - x, t.z - z) < 60)) continue; best = { x, z }; }
    __put(best.x, best.z); R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 12 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null;
    out.relit = { placed: R.towers.length > n0, fallen: F.fallen, mood: C2.court.mood, band: __E('bandOf')(P.fac), record: __E('contentParts')(P.fac).record, unpaid: !!C2.unpaid, payDebt: C2.payDebt };
    __E('colony').court.mood = 14; __E('abandonRealm')();
    const ai = R.factions.filter(f => f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws' && R.towers.some(o => o.fac === f.id && o.isCapital))[0];
    ai.md = 64; __E('becomeRuler')(ai, 'test');
    out.throne = { id: ai.id, rules: P.fac === ai.id, moodOf: __E('moodOf')(ai.id), band: __E('bandOf')(ai.id) };
    return out;
  });
  console.log('again:', JSON.stringify(r));
  assert.ok(r.fallen, 'your realm fell');
  assert.deepEqual({ mood: r.refound.mood, band: r.refound.band, record: r.refound.record }, { mood: 62, band: 2, record: 0 }, 'lit again, it begins content: ' + JSON.stringify(r));
  assert.ok(r.out.fallen && r.relit.placed, 'its last fire went out and a torch was lit again: ' + JSON.stringify(r));
  assert.deepEqual({ fallen: r.relit.fallen, mood: r.relit.mood, band: r.relit.band, record: r.relit.record, unpaid: r.relit.unpaid, payDebt: r.relit.payDebt },
    { fallen: false, mood: 62, band: 2, record: 0, unpaid: false, payDebt: 0 }, 'lit again by a torch, it begins content, paid and with no record: ' + JSON.stringify(r));
  assert.ok(r.throne.rules && r.throne.moodOf === 64 && r.throne.band === 2, 'a throne taken keeps its people\'s mood (64): ' + JSON.stringify(r));
});

