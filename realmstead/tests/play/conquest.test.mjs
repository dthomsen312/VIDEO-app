// A war won in one life (the owner, 24 December: "I also want somebody to be able to actually win a war by defeating the
// number of troops that the person has ... in one life ... the soldiers respawn ... But they don't respawn until the
// attacker has died. And if the attacker manages to kill all the soldiers before they have the chance to respawn ... they
// have the ability to take the hearth for themselves and claim the land as their own, or as part of their kingdom").
// While you fight a realm's fire, the guards you cut down stay down: no new guard joins it from the realm's garrison, no
// soldier is raised at it, and at a capital the garrison does not grow and a slain ruler does not return. You die, or
// leave the fight for three minutes, and every one of them stands again. Cut down the last of them and the fire is yours
// to take, for your realm, or as the first fire of a realm of your own.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/conquest.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// (in the page) helpers: set you down d m from a point, on dry ground; your blow on a person (as a sword's lands: the
// realm takes note, then the hurt); the guards a fire shows now; play on a few frames keeping you whole
const HELP = `(() => {
  const R = realmstead, P = R.player;
  window.__put = (x, z, d) => { for (let k = 0; k < 24; k++) { const a = k * 0.7, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (R.groundAt(px, pz) > 0.4 || k === 23) { P.x = px; P.z = pz; P.y = R.groundAt(px, pz); P.vx = P.vz = P.vy = 0; return; } } };
  window.__blow = m => { __E('aggression')(m.fac, m); R.hurtMob(m, 9999, true); };
  window.__guards = t => (t.gv || []).filter(m => !m.dead && m.fac === t.fac);
  window.__play = n => { for (let i = 0; i < n; i++) { P.hp = 100; P.food = 90; R.step(1, 1 / 30); } P.hp = 100; };
  // the realms' economy ticks (each about 24 s of play), as many as asked
  window.__econ = n => { for (let i = 0; i < n; i++) __E('econTick')(); };
  // cut down every guard the fire shows, again as more come out, until none is left or the tries run out
  window.__clear = (t, tries) => { let k = 0; for (; k < tries && (t.guard || 0) > 0; k++) { __E('garrisonTick')(); for (const g of __guards(t)) __blow(g); __play(3); } return k; };
})()`;

// (in the page) an AI realm's fire that is not its capital, nearest the start, kept manned
const PICK = `(skip) => {
  const R = realmstead, F = id => R.factions.find(f => f.id === id);
  const L = R.towers.filter(t => t.fac && !t.isCapital && F(t.fac) && F(t.fac).ruler === 'ai' && !F(t.fac).fallen && !(skip || []).includes(t.id) && t.tier >= 1)
    .sort((a, b) => Math.hypot(a.x - R.spawn.x, a.z - R.spawn.z) - Math.hypot(b.x - R.spawn.x, b.z - R.spawn.z));
  return L[0] || null; }`;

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
  await page.evaluate(([h, p]) => { eval(h); window.__pick = eval(p); realmstead.INTRO.on = false;
    // (the notes shown on this page, as they are shown)
    window.__notes = []; __E('note=(f=>function(t,c,b){ window.__notes.push(String(t)); return f(t,c,b); })(note)'); }, [HELP, PICK]);
});
after(async () => { await browser?.close(); });

test('the guards you cut down stay down while you live: none joins the fire from the garrison, none is raised at it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, t = __pick(); if (!t) return { none: true };
    const F = R.factions.find(f => f.id === t.fac); window.__t1 = t;
    const full = 3 + t.tier * 2; t.guard = full; F.garrison = 60; F.hungry = false; F.stock = F.stock || {}; F.stock.grain = 999; F.stock.iron = 999;
    __put(t.x, t.z, 9); __play(60); __E('garrisonTick')(); __play(10);
    const shown = __guards(t).length; let cut = 0;
    for (const g of __guards(t).slice(0, 2)) { __blow(g); cut++; }
    __play(5); const after = t.guard;
    // soldiers raised at this fire meanwhile (the realm's patrols are raised at one of its fires)
    const spawned = []; const su = R.spawnUnit;
    __E('spawnUnit=(f=>function(kind,fid,x,z,role,extra){ const m=f(kind,fid,x,z,role,extra); if(window.__watch&&fid===window.__watch.fac&&kind==="soldier"&&Math.hypot(x-window.__watch.x,z-window.__watch.z)<40&&role!=="garrison") window.__spawned.push(role); return m; })(spawnUnit)');
    window.__watch = t; window.__spawned = spawned;
    __econ(60); __play(5);
    window.__watch = null;
    return { tier: t.tier, full, shown, cut, after, later: t.guard, spawned: spawned.length, garrison: Math.round(F.garrison) };
  });
  assert.ok(!r.none, 'an AI realm\'s fire near the start');
  assert.ok(r.shown >= 2, `its guards out as you came near: ${JSON.stringify(r)}`);
  assert.equal(r.after, r.full - 2, `two guards cut down: ${JSON.stringify(r)}`);
  assert.equal(r.later, r.after, `no guard joined the fire from the garrison over 60 of the economy's ticks: ${JSON.stringify(r)}`);
  assert.equal(r.spawned, 0, `no soldier raised at the fire meanwhile: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('you die: every guard you cut down stands again', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, t = window.__t1, before = t.guard; window.__notes.length = 0;
    R.die('Cut down at the fire.'); __play(30);
    const after = t.guard, told = window.__notes.slice(); R.respawn(); __play(10);
    return { before, after, full: 3 + t.tier * 2, again: t.guard, told };
  });
  assert.ok(r.before < r.full, `guards were down before you died: ${JSON.stringify(r)}`);
  assert.equal(r.after, r.full, `all of them stand again once you are dead: ${JSON.stringify(r)}`);
  assert.equal(r.again, r.full, `and still after you rise: ${JSON.stringify(r)}`);
  assert.ok(r.told.some(s => /soldiers stand again/.test(s)), `you are told so: ${JSON.stringify(r.told)}`);
  assert.deepEqual(errors, []);
});

test('every guard cut down in one life: the fire is yours to take, as the first fire of a realm of your own', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, t = window.__t1, F = R.factions.find(f => f.id === t.fac);
    const wasFac = P.fac; F.garrison = 60; window.__notes.length = 0;
    __put(t.x, t.z, 3); __play(20);
    const tries = __clear(t, 60), told = window.__notes.slice();
    __put(t.x, t.z, 2.2); __play(2);
    const acts = R.getActionsX(), take = acts.find(a => /^Take this /.test(a.label));
    const out = { wasFac, tries, told, left: t.guard, labels: acts.map(a => a.key + ':' + a.label).slice(0, 8), take: take && { key: take.key, label: take.label, ok: take.ok } };
    if (take && take.ok) { take.run(); __play(5); }
    out.fac = t.fac; out.mine = !!P.fac && t.fac === P.fac; out.realm = P.fac;
    // held now: its guards came from your troops (none) and it is yours
    __econ(20); out.after = t.fac;
    return out;
  });
  assert.equal(r.left, 0, `every guard cut down: ${JSON.stringify(r)}`);
  assert.ok(r.told.some(s => /yours to take/.test(s)), `told, as the last falls, that the fire is yours to take: ${JSON.stringify(r.told)}`);
  assert.ok(r.take, `standing at the fire you are offered to take it: ${JSON.stringify(r)}`);
  assert.equal(r.take.key, 'E', `with E: ${JSON.stringify(r)}`);
  assert.ok(r.take.ok, `and may: ${JSON.stringify(r)}`);
  assert.ok(r.mine, `taken, the fire is your realm's: ${JSON.stringify(r)}`);
  assert.ok(!r.wasFac && r.realm, `with no realm of your own before, taking it founded one: ${JSON.stringify(r)}`);
  assert.equal(r.after, r.realm, `and it stays yours: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('a fire with guards still standing is not offered: its guards are named instead', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, t = __pick([window.__t1.id]); if (!t) return { none: true };
    window.__t2 = t; t.guard = 3 + t.tier * 2;
    __put(t.x, t.z, 2.2); __play(2);
    const acts = R.getActionsX();
    const out = { take: acts.some(a => /^Take this /.test(a.label)), held: acts.find(a => /guard/i.test(a.label)) ? acts.find(a => /guard/i.test(a.label)).label : null, guard: t.guard };
    // one guard left: named as one
    t.guard = 1; const one = R.getActionsX().find(a => /guard/i.test(a.label)); out.one = one ? one.label : null;
    t.guard = 3 + t.tier * 2;
    return out;
  });
  assert.ok(!r.none, 'a second AI fire');
  assert.ok(!r.take, `not offered while its guards stand: ${JSON.stringify(r)}`);
  assert.ok(r.held && /\d/.test(r.held), `its guards named, with how many: ${JSON.stringify(r)}`);
  assert.equal(r.held, `Its ${r.guard} guards still hold this fire.`, `in plain words: ${JSON.stringify(r)}`);
  assert.equal(r.one, 'Its 1 guard still holds this fire.', `one guard named as one: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('sworn to a realm you do not rule, you are not offered to take a fire for it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, t = window.__t2, fac0 = P.fac;
    const third = R.factions.find(f => f.ruler === 'ai' && !f.fallen && f.id !== t.fac && f.id !== fac0);
    if (!third) return { none: true };
    __put(t.x, t.z, 2.2); __play(2);
    t.guard = 0; __E('aggression')(t.fac);
    const ruling = R.getActionsX().some(a => /^Take this /.test(a.label));
    // sworn to the third realm, and the fire's realm bears you a grudge (you struck at it)
    const F = R.factions.find(f => f.id === t.fac), g0 = F.grudge; P.fac = third.id; F.grudge = R.time + 1;
    const sworn = R.getActionsX().some(a => /^Take this /.test(a.label));
    P.fac = fac0; F.grudge = g0; t.guard = 3 + t.tier * 2;
    return { ruling, sworn };
  });
  assert.ok(!r.none, 'a third realm');
  assert.ok(r.ruling, `ruling your own realm you are offered it: ${JSON.stringify(r)}`);
  assert.ok(!r.sworn, `sworn to another, not: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('you leave the fight: under three minutes away its guards stay down, past three they stand again', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, t = window.__t2, F = R.factions.find(f => f.id === t.fac);
    const full = 3 + t.tier * 2; t.guard = full; F.garrison = 60;
    __put(t.x, t.z, 9); __play(40); __E('garrisonTick')(); __play(5);
    for (const g of __guards(t).slice(0, 2)) __blow(g);
    __play(5); const cut = t.guard;
    // 600 m off for two minutes of play, then two more
    __put(t.x + 600, t.z, 0); __play(5);
    __E('time+=120/600'); __play(60); const at2 = t.guard;
    __E('time+=120/600'); __play(60); const at4 = t.guard;
    return { full, cut, at2, at4 };
  });
  assert.equal(r.cut, r.full - 2, `two guards cut down: ${JSON.stringify(r)}`);
  assert.equal(r.at2, r.cut, `two minutes away they are still down: ${JSON.stringify(r)}`);
  assert.equal(r.at4, r.full, `four minutes away they stand again: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('at a capital its garrison does not grow and its slain ruler does not return while you live; you die and both are back', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player;
    const F = R.factions.filter(f => f.ruler === 'ai' && !f.fallen && R.towers.some(t => t.fac === f.id && t.isCapital))
      .sort((a, b) => { const A = R.capitalOf(a.id), B = R.capitalOf(b.id); return Math.hypot(A.x - P.x, A.z - P.z) - Math.hypot(B.x - P.x, B.z - P.z); })[0];
    if (!F) return { none: true };
    const C = R.capitalOf(F.id); window.__cap = C;
    if (!P.fac) __E('foundRealm')();   // (a ruler's blow is war: the fight holds a day and a half on)
    F.garrison = 30; F.hungry = false; F.stock = F.stock || {}; F.stock.grain = 999; F.stock.iron = 999;
    const king = R.mobs.find(m => m.kind === 'king' && m.fac === F.id && !m.dead);
    __put(C.x, C.z, 20); __play(30); __E('garrisonTick')(); __play(30);
    const city = __E('CITIES').find(c => c.t === C), gar = (city && city.garr || []).filter(m => !m.dead);
    const g0 = F.garrison;
    if (gar[0]) __blow(gar[0]);
    if (king) __blow(king);
    __play(5); const cut = F.garrison;
    __econ(60); const grown = F.garrison;
    __E('time+=1.5'); __econ(3); __play(30); __E('typeof turnAll')==='function'&&__E('turnAll')();   // (what the clock's strokes of those hours left to do, done)
    const kingBack = R.mobs.some(m => m.kind === 'king' && m.fac === F.id && !m.dead);
    // meanwhile eight of the garrison march out to the field: they stay out
    F.garrison -= 8; const beforeDie = F.garrison;
    const A = __E('ASL').get(C.id), lostG = A ? A.lostG : -1;
    R.die('Cut down at the keep.'); __play(30);
    const after = F.garrison, kingAfter = R.mobs.some(m => m.kind === 'king' && m.fac === F.id && !m.dead);
    R.respawn(); __play(5);
    return { fac: F.id, hadKing: !!king, shown: gar.length, g0, cut, grown, kingBack, beforeDie, lostG, after, kingAfter };
  });
  assert.ok(!r.none, 'an AI realm with a capital');
  assert.ok(r.hadKing && r.shown > 0, `its ruler and garrison there: ${JSON.stringify(r)}`);
  assert.ok(r.cut < r.g0, `a soldier of the garrison cut down: ${JSON.stringify(r)}`);
  assert.ok(r.grown <= r.cut, `the garrison does not grow while you live: ${JSON.stringify(r)}`);
  assert.ok(!r.kingBack, `the slain ruler does not return while you live, a day and a half on: ${JSON.stringify(r)}`);
  assert.ok(r.lostG >= 1, `the soldier cut down counted in the fight: ${JSON.stringify(r)}`);
  assert.equal(r.after, r.beforeDie + r.lostG, `you die: the soldiers cut down stand again, and those who marched out stay out: ${JSON.stringify(r)}`);
  assert.ok(r.kingAfter, `and its ruler is back: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('a guard cut down by your troops opens the fight in your name, and your death brings it back', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, MY = __E('MY_ID');
    const skip = [window.__t1 && window.__t1.id, window.__t2 && window.__t2.id].filter(Boolean);
    const t = __pick(skip); if (!t) return { none: true };
    const F = R.factions.find(f => f.id === t.fac), full = 3 + t.tier * 2; t.guard = full; F.garrison = 60; F.hungry = false;
    if (!P.fac) __E('foundRealm')();
    R.setWar(P.fac, t.fac, true);
    __put(t.x, t.z, 14); __play(30); __E('garrisonTick')(); __play(10);
    const g = __guards(t)[0]; if (!g) return { noGuard: true };
    // four of your troops beside the guard (your realm keeps four, so none is sent away or added)
    __E("troopsOf")(P.fac).army = 4;
    // (four against a fire's guards now and then all fall before one of them is cut down: another four come, twice at most)
    const troops = [], four = () => { for (let k = 0; k < 4; k++) troops.push(__E('spawnUnit')('soldier', P.fac, g.x + Math.sin(k) * 1.5, g.z + Math.cos(k) * 1.5, 'guard', { troop: true, myTroop: true, lord: MY, traffic: true })); }; four(); let waves = 1;
    // (only the fire's own guards fight in it: once in about fifteen runs a band of the realm's marching soldiers stood beside the fire and cut all twelve down)
    const passers = () => { for (const m of R.mobs.slice()) if (m.kind === 'soldier' && !m.dead && m.fac !== P.fac && !m.guardOf && Math.hypot(m.x - t.x, m.z - t.z) < 60) __E('killMob')(m, false); };
    let steps = 0; for (; steps < 1500 && t.guard >= full; steps++) { P.hp = 100; if (steps % 15 === 0) passers(); if (waves < 3 && troops.every(m => m.dead)) { waves++; four(); } R.step(1, 1 / 30); }
    const A = __E('ASL').get(t.id);
    const out = { steps, full, cut: t.guard, by: A ? [...A.by.keys()] : null, me: MY, lost: A ? A.lostT : 0 };
    for (const m of troops) if (!m.dead) __E('killMob')(m, false);
    const before = t.guard; R.die('Fell with my troops.'); __play(10); out.before = before; out.after = t.guard;
    // a guard cut down by your troops after your death opens no fight in your name
    __E('aslFell')({ guardOf: t.id, fac: t.fac, lastLord: MY }); out.reopened = __E('ASL').has(t.id); __E('ASL').delete(t.id);
    R.respawn(); __play(5); __E('troopsOf')(P.fac).army = 0; __play(50);
    return out;
  });
  assert.ok(!r.none && !r.noGuard, `a third fire with a guard out: ${JSON.stringify(r)}`);
  assert.ok(r.cut < r.full, `your troops cut a guard down: ${JSON.stringify(r)}`);
  assert.deepEqual(r.by, [r.me], `the fight for the fire is yours: ${JSON.stringify(r)}`);
  assert.equal(r.after, r.before + r.lost, `your death brings back each guard cut down in it: ${JSON.stringify(r)}`);
  assert.equal(r.reopened, false, `a guard your troops cut down after your death opens no fight for you: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('a truce ends the fight: its guards stand again', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player;
    const skip = [window.__t1 && window.__t1.id, window.__t2 && window.__t2.id].filter(Boolean);
    const t = __pick(skip); if (!t) return { none: true };
    const F = R.factions.find(f => f.id === t.fac), full = 3 + t.tier * 2; t.guard = full; F.garrison = 60; F.hungry = false;
    if (!P.fac) __E('foundRealm')();
    R.setWar(P.fac, t.fac, true);
    __put(t.x, t.z, 6); __play(20); __E('garrisonTick')(); __play(10);
    const gs = __guards(t); if (gs.length < 2) return { few: gs.length };
    __blow(gs[0]); __blow(gs[1]); __play(3);
    const cut = t.guard, open = __E('ASL').has(t.id);
    // peace between your realm and the fire's, and no grudge left
    R.setWar(P.fac, t.fac, false); F.grudge = -1;
    __play(60);
    return { full, cut, open, after: t.guard, still: __E('ASL').has(t.id) };
  });
  assert.ok(!r.none && r.few === undefined, `a fire with two guards out: ${JSON.stringify(r)}`);
  assert.ok(r.open && r.cut === r.full - 2, `two guards cut down, the fight open: ${JSON.stringify(r)}`);
  assert.equal(r.after, r.full, `a truce: the guards stand again: ${JSON.stringify(r)}`);
  assert.equal(r.still, false, `and the fight is over: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test("in a shared world a friend's fight for a fire goes through the host: held down while they live, back at their death, theirs to take once none stand", { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, net = __E('net'), MP = __E('MP'), hostReq = __E('hostReq');
    const room0 = MP.room, act0 = net.active, host0 = net.isHost, sent = [];
    const stub = { connected: () => true, emit: (topic, data) => { sent.push(JSON.stringify({ topic, data })); return Promise.resolve(); } };
    const t = __pick(window.__t1 ? [window.__t1.id] : []); if (!t) return { none: true };
    const F = R.factions.find(f => f.id === t.fac), full = 3 + t.tier * 2;
    let err = null, out = { full, was: t.fac };
    // the friend's figure on the host, as their page's presence would place it
    const av = __E('makeAvatar')(null, 'friend-3'); av.alive = true; av.placed = true;
    const place = (x, z) => { av.x = av.tx = x; av.z = av.tz = z; av.y = av.ty = R.groundAt(x, z); };
    place(t.x + 4, t.z);
    // the friend's blows on a guard of the fire, through the host, until it falls
    const strike = g => { for (let k = 0; k < 12 && !g.dead; k++) hostReq({ op: 'hit', id: g.id, dmg: 60 }, 'friend-3'); return g.dead; };
    // (the guards come out a few a frame as people come near)
    const guards = () => { __E('garrisonTick')(); __play(8); return __guards(t); };
    try {
      MP.room = stub; net.active = true; net.isHost = true;
      net.avatars.push(av); MP.avatars.set('friend-3', av);
      t.guard = full; F.garrison = 60; F.hungry = false;
      // you stand off at 60 m: within the guards' sight of people, out of the fight
      __put(t.x, t.z, 60); __play(20);
      let g = guards(); out.shown = g.length;
      strike(g[0]); strike(g[1]); __play(3);
      out.cut = t.guard; out.open = !!__E('ASL').get(t.id) && [...__E('ASL').get(t.id).by.keys()];
      __econ(40); out.held = t.guard;
      // the friend's page says they died
      hostReq({ op: 'died' }, 'friend-3'); __play(3);
      out.back = t.guard;
      out.told = sent.map(x => JSON.parse(x)).filter(f => f.topic === 'p').map(f => f.data).filter(d => d.to === 'friend-3' && d.t === 'note').map(d => d.text);
      // again, and this time the host sees them dead before their word comes
      g = guards(); strike(g[0]); __play(3); out.cut2 = t.guard;
      av.alive = false; __E('aslTick')(); out.back2 = t.guard; av.alive = true;
      // every guard cut down in one life: refused while one stands or from 30 m off, taken at the fire
      let tries = 0;
      for (; tries < 40 && t.guard > 0; tries++) { const gs = guards(); for (const q of gs) { if (t.guard <= 1) break; strike(q); } __play(2); if (t.guard <= 1) break; }
      out.one = t.guard;
      hostReq({ op: 'realm', id: 'p_friend3', name: 'Friendmark', color: '#3a9a6a' }, 'friend-3');
      place(t.x + 2.4, t.z);
      hostReq({ op: 'take', id: t.id, fac: 'p_friend3' }, 'friend-3'); out.whileOne = t.fac;
      for (let k = 0; k < 10 && t.guard > 0; k++) { const q = guards()[0]; if (q) strike(q); __play(2); }
      out.left = t.guard;
      out.told2 = sent.map(x => JSON.parse(x)).filter(f => f.topic === 'p').map(f => f.data).filter(d => d.to === 'friend-3' && d.t === 'note').map(d => d.text);
      place(t.x + 30, t.z);
      hostReq({ op: 'take', id: t.id, fac: 'p_friend3' }, 'friend-3'); out.far = t.fac;
      place(t.x + 2.4, t.z);
      av.alive = false; hostReq({ op: 'take', id: t.id, fac: 'p_friend3' }, 'friend-3'); out.dead = t.fac; av.alive = true;
      hostReq({ op: 'take', id: t.id, fac: 'p_friend3' }, 'friend-3'); out.taken = t.fac;
      out.open2 = !!__E('ASL').get(t.id);
    } catch (e) { err = String(e && e.stack || e).slice(0, 400); }
    const i = net.avatars.indexOf(av); if (i >= 0) net.avatars.splice(i, 1); MP.avatars.delete('friend-3');
    if (av.rig && av.rig.g && av.rig.g.parent) av.rig.g.parent.remove(av.rig.g);
    net.active = act0; net.isHost = host0; MP.room = room0;
    return { err, ...out };
  });
  console.log('shared:', JSON.stringify(r));
  assert.equal(r.err, null, 'no throw');
  assert.ok(!r.none, 'an AI fire');
  assert.equal(r.cut, r.full - 2, `the friend cut two guards down: ${JSON.stringify(r)}`);
  assert.deepEqual(r.open, ['friend-3'], `the fight is the friend's alone: ${JSON.stringify(r)}`);
  assert.equal(r.held, r.cut, `none joins the fire while the friend lives: ${JSON.stringify(r)}`);
  assert.equal(r.back, r.full, `their page tells of their death: every guard stands again: ${JSON.stringify(r)}`);
  assert.ok(r.told.some(s => /soldiers stand again/.test(s)), `and they are told so: ${JSON.stringify(r.told)}`);
  assert.equal(r.cut2, r.full - 1, `cut down again: ${JSON.stringify(r)}`);
  assert.equal(r.back2, r.full, `seen dead by the host, the guards stand again: ${JSON.stringify(r)}`);
  assert.equal(r.one, 1, `all but one cut down: ${JSON.stringify(r)}`);
  assert.equal(r.whileOne, r.was, `not taken while one stands: ${JSON.stringify(r)}`);
  assert.equal(r.left, 0, `the last cut down: ${JSON.stringify(r)}`);
  assert.ok(r.told2.some(s => /yours to take/.test(s)), `and the friend told the fire is theirs to take: ${JSON.stringify(r.told2)}`);
  assert.notEqual(r.far, 'p_friend3', `not taken from 30 m off: ${JSON.stringify(r)}`);
  assert.notEqual(r.dead, 'p_friend3', `nor by a friend lying dead at it: ${JSON.stringify(r)}`);
  assert.equal(r.taken, 'p_friend3', `taken at the fire, for the friend's realm: ${JSON.stringify(r)}`);
  assert.equal(r.open2, false, `and the fight over: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('a realm raises no fire it is being fought for to a higher tier', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, TOP = __E('TOP_TIER');
    const F = R.factions.find(f => { if (f.ruler !== 'ai' || f.fallen) return false; const c = R.capitalOf(f.id); return c && c.isCapital && c.tier >= 2 && c.tier < TOP; });
    if (!F) return { none: true };
    const C = R.capitalOf(F.id), tier0 = C.tier;
    // rich, raising no soldiers and no army this tick: nothing stands between it and raising its capital
    F.res = 1e6; F.hungry = true; F.garrison = 0;
    __E('aslOpen')(C, __E('MY_ID'));
    const r0 = Math.random; Math.random = () => 0.005;
    try { __E('econTick')(); } finally { Math.random = r0; }
    const out = { fac: F.id, tier0, tier: C.tier, open: __E('ASL').has(C.id) };
    __E('ASL').delete(C.id);
    return out;
  });
  assert.ok(!r.none, 'an AI capital that can still be raised');
  assert.ok(r.open, `fought for: ${JSON.stringify(r)}`);
  assert.equal(r.tier, r.tier0, `not raised while it is fought for: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('a realm makes no peace of its own while you fight for one of its fires; with the fight over it may', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, atWar = __E('atWar');
    const skip = [window.__t1 && window.__t1.id, window.__t2 && window.__t2.id].filter(Boolean);
    const t = __pick(skip); if (!t) return { none: true };
    const F = R.factions.find(f => f.id === t.fac), full = 3 + t.tier * 2; t.guard = full; F.garrison = 60; F.hungry = false;
    if (!P.fac) __E('foundRealm')();
    R.setWar(P.fac, t.fac, true);
    __put(t.x, t.z, 6); __play(20); __E('garrisonTick')(); __play(10);
    const gs = __guards(t); if (gs.length < 2) return { few: gs.length };
    __blow(gs[0]); __play(3);
    const cut = t.guard, open = __E('ASL').has(t.id);
    // a day of the realms' dealings past the first ones, every roll falling for peace
    const peaceDay = () => { const M = Math.random; Math.random = () => 0.001; try { __E('dailyTick')(Math.max(5, Math.floor(R.time) + 1)); } finally { Math.random = M; } };
    peaceDay(); __play(60);
    const during = { war: atWar(P.fac, t.fac), open: __E('ASL').has(t.id), guard: t.guard };
    // you die: the fight is lost and its guards stand again; then such a day makes peace
    R.die('Cut down at the fire.'); __play(30); R.respawn(); __play(5);
    const lost = { open: __E('ASL').has(t.id), guard: t.guard };
    peaceDay(); __play(5);
    return { fac: t.fac, full, cut, open, during, lost, after: { war: atWar(P.fac, t.fac) } };
  });
  assert.ok(!r.none && !r.few, `a fire with guards to cut down: ${JSON.stringify(r)}`);
  assert.ok(r.open && r.cut < r.full, `a guard cut down opens the fight: ${JSON.stringify(r)}`);
  assert.ok(r.during.war, `while you fight for its fire its realm makes no peace of its own: ${JSON.stringify(r)}`);
  assert.ok(r.during.open && r.during.guard === r.cut, `and the fight holds, its guard still down: ${JSON.stringify(r)}`);
  assert.ok(!r.lost.open && r.lost.guard === r.full, `you die: the fight is lost: ${JSON.stringify(r)}`);
  assert.ok(!r.after.war, `with no fight on, such a day makes peace: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});
