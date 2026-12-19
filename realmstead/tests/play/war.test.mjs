// War that you feel. The owner, playing on 19 December: "I want it to feel a lot more intense when you're in a war or
// when you hurt somebody and somebody declares war on you. It should prompt you on your screen." And of the notice
// when an army is sent at your land: "I want it to give them a countdown of how long it's going to take before the
// troops arrive, given the distance that they have to cover and the amount of soldiers that they have and the types
// of artillery that they have as well."
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/war.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T1, F, G;
const errors = [];

// lights a torch for the player's realm at or near a point; the fire's id and place
const LIGHT = `(at) => { const R = realmstead, P = R.player, mine = () => R.towers.filter(t => t.fac === P.fac);
  for (const [dx, dz] of [[0, 0], [12, 0], [0, 12], [-12, 0], [0, -12], [24, 24], [-24, 24], [24, -24], [-24, -24], [40, 0], [0, 40], [-40, 0], [0, -40]]) {
    const x = at.x + dx, z = at.z + dz; if (R.groundAt(x, z) < 1.5) continue;
    P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.1; R.give('wood', 40);
    const n0 = mine().length;
    for (let a = 0; a < 16; a++) { R.cam.yaw = a * Math.PI / 8; P.build = 'torch'; R.tryPlace('torch'); if (mine().length > n0) { P.build = null; const t = mine().sort((a, b) => b.id - a.id)[0]; return { id: t.id, x: t.x, z: t.z }; } }
  }
  P.build = null; return null; }`;
// what the war card and the countdown show
const SHOWN = `() => { const b = document.getElementById('banner'), w = document.getElementById('warbar'), fx = document.getElementById('warfx');
  return { cls: b.className, text: b.textContent, fx: fx ? fx.className : null, bar: w ? w.textContent : null, barHidden: w ? w.hidden : null,
    rows: w ? [...w.querySelectorAll('.wb')].map(e => ({ id: +e.dataset.army, text: e.textContent, ram: e.querySelectorAll('.wb-ram').length ? +e.querySelector('.wb-ram').dataset.n : 0, treb: e.querySelectorAll('.wb-treb').length ? +e.querySelector('.wb-treb').dataset.n : 0, t: e.querySelector('.wb-t') ? e.querySelector('.wb-t').textContent : '' })) : [] }; }`;
const secs = s => { const m = /(\d+):(\d\d)/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : NaN; };

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  const s = await page.evaluate(() => { realmstead.forceRule(); return { x: realmstead.spawn.x, z: realmstead.spawn.z }; });
  T1 = await page.evaluate(`(${LIGHT})(${JSON.stringify({ x: s.x + 110, z: s.z + 40 })})`);
  // two realms with a capital each, neither at war with you yet
  [F, G] = await page.evaluate(() => { const R = realmstead, P = R.player;
    const L = R.factions.filter(f => f.id !== P.fac && f.id !== 'outlaws' && !f.fallen && R.towers.some(t => t.fac === f.id && t.isCapital));
    for (const f of L) { R.setWar(P.fac, f.id, false, true); }
    return [L[0] && L[0].id, L[1] && L[1].id]; });
  await page.evaluate(() => __pump(30, 33));
});
after(async () => { if (browser) await browser.close(); });

test('the setting: a fire of your own and two realms at peace with you', () => {
  assert.ok(T1, 'a fire lit');
  assert.ok(F && G, 'two realms with capitals: ' + JSON.stringify([F, G]));
});

test('war declared on your realm: the war card with their name, the edges darkening red, a war mood', { timeout: 60000 }, async () => {
  const was = await page.evaluate(`(${SHOWN})()`);
  assert.ok(!/\bwar\b/.test(was.cls), 'no war card before: ' + was.cls);
  const name = await page.evaluate(f => { const R = realmstead; R.setWar(f, R.player.fac, true); __pump(6, 33); return R.facById ? R.facById[f].name : R.factions.find(x => x.id === f).name; }, F);
  const got = await page.evaluate(`(${SHOWN})()`);
  assert.match(got.cls, /\bwar\b/, 'the war card shows: ' + got.cls + ' "' + got.text + '"');
  assert.ok(got.text.includes('War') && got.text.includes(name), 'it says War and names ' + name + ': "' + got.text + '"');
  assert.match(got.fx || '', /\bon\b/, 'the edges darken: ' + got.fx);
  const st = await page.evaluate(f => ({ shown: realmstead.WAR.shown.map(e => e.fac), mood: realmstead.warMood() }), F);
  assert.deepEqual(st.shown, [F], 'shown once, for that realm');
  assert.ok(st.mood, 'the war mood is on');
  assert.deepEqual(errors, []);
});

test('a war you start with a blow gets the war card too, once', { timeout: 60000 }, async () => {
  const name = await page.evaluate(g => { const R = realmstead, P = R.player;
    R.spawnUnit('soldier', g, P.x + 1.5, P.z, 'patrol'); const m = R.mobs[R.mobs.length - 1];
    R.aggressionBy(P, g, m); __pump(6, 33); R.aggressionBy(P, g, m); __pump(6, 33);
    return R.factions.find(x => x.id === g).name; }, G);
  const got = await page.evaluate(`(${SHOWN})()`);
  assert.match(got.cls, /\bwar\b/, 'the war card shows: ' + got.cls + ' "' + got.text + '"');
  assert.ok(got.text.includes(name), 'naming ' + name + ': "' + got.text + '"');
  const shown = await page.evaluate(() => realmstead.WAR.shown.map(e => e.fac));
  assert.deepEqual(shown, [F, G], 'one card for each war: ' + JSON.stringify(shown));
});

test('wars already on when a world is loaded show no card', { timeout: 60000 }, async () => {
  await sleep(4600);   // the last card has gone (cards are timed by the clock on the wall)
  const n = await page.evaluate(() => { const R = realmstead; __pump(10, 33);
    const save = JSON.parse(JSON.stringify(R.serialize())); R.loadGame(save); __pump(40, 33); return R.WAR.shown.length; });
  assert.equal(n, 2, 'no new card after the load');
  const got = await page.evaluate(`(${SHOWN})()`);
  assert.ok(!/\bwar\b/.test(got.cls), 'no war card: ' + got.cls + ' "' + got.text + '"');
});

test('siege engines and a great host march slower; the engines take walls faster', async () => {
  const v = await page.evaluate(() => { const R = realmstead;
    return { small: R.armySpeed({ n: 20 }), great: R.armySpeed({ n: 120 }), ram: R.armySpeed({ n: 20, ram: 1 }), treb: R.armySpeed({ n: 20, treb: 1 }),
      w0: R.siegeWalls(2.4, { n: 40 }), wr: R.siegeWalls(2.4, { n: 40, ram: 2 }), wt: R.siegeWalls(2.4, { n: 40, ram: 2, treb: 1 }), open: R.siegeWalls(1, { n: 40, ram: 2, treb: 1 }) }; });
  assert.equal(v.small, 3, 'a small army marches as before');
  assert.ok(v.great < 2.5 && v.great >= 2, 'a great host slower: ' + v.great);
  assert.ok(v.ram <= 2.2, 'rams slow it: ' + v.ram);
  assert.ok(v.treb <= 1.6, 'a trebuchet slows it more: ' + v.treb);
  assert.equal(v.w0, 2.4, 'no engines, the walls as before');
  assert.ok(v.wr < 2.4 && v.wt < v.wr && v.wt >= 1, 'rams, then a trebuchet, take the walls faster: ' + [v.wr, v.wt]);
  assert.equal(v.open, 1, 'no walls, nothing to take');
});

test('an army raised against a walled city brings rams, a great one a trebuchet; against an open fire none', { timeout: 60000 }, async () => {
  const r = await page.evaluate(([f, g, t1]) => { const R = realmstead;
    const capF = R.towers.find(t => t.fac === f && t.isCapital), walled = R.towers.find(t => t.fac === g && t.isCapital && t.city && t.city.K && t.city.K.wallH);
    const open = R.towers.find(t => t.id === t1);
    if (!walled) return { none: true };
    const a = R.raiseArmy(f, capF, walled, 60), b = R.raiseArmy(f, capF, open, 20);
    const out = { a: [a.ram || 0, a.treb || 0], b: [b.ram || 0, b.treb || 0] }; a.gone = b.gone = true; __pump(2, 33); return out; }, [F, G, T1.id]);
  assert.ok(!r.none, 'a walled city to march on');
  assert.ok(r.a[0] >= 1 && r.a[1] >= 1, 'rams and a trebuchet against the walls: ' + r.a);
  assert.deepEqual(r.b, [0, 0], 'nothing against an open fire');
});

test("an army marching on your fire: its numbers, its engines and a countdown true to its march", { timeout: 240000 }, async () => {
  const id = await page.evaluate(([f, t1]) => { const R = realmstead, capF = R.towers.find(t => t.fac === f && t.isCapital), T = R.towers.find(t => t.id === t1);
    const a = R.raiseArmy(f, capF, T, 40, 10, { ram: 2, treb: 1 }); return a.id; }, [F, T1.id]);
  // its way is searched for a few ms a frame
  for (let i = 0; i < 200; i++) { if (await page.evaluate(id => { const a = realmstead.armies.find(a => a.id === id); __pump(10, 33); return a && !a._rj; }, id)) break; }
  const m = await page.evaluate(id => { const R = realmstead, a = R.armies.find(a => a.id === id), T = R.towers.find(t => t.id === a.target);
    let d = 0, x = a.x, z = a.z; for (let k = a.idx; k < a.route.length; k++) { d += Math.hypot(a.route[k][0] - x, a.route[k][1] - z); x = a.route[k][0]; z = a.route[k][1]; }
    __pump(4, 33);
    return { d, eta: R.armyEta(a), speed: R.armySpeed(a), far: Math.hypot(a.x - R.player.x, a.z - R.player.z), reach: T.isCapital && T.city ? T.city.R + 18 : 28 }; }, id);
  assert.ok(m.far > 200, 'the army starts out of sight: ' + Math.round(m.far));
  const want = Math.max(0, m.d - m.reach) / m.speed;
  assert.ok(Math.abs(m.eta - want) <= Math.max(2, want * 0.02), 'the time is the way left at its pace: ' + Math.round(m.eta) + ' s vs ' + Math.round(want) + ' s');
  const got = await page.evaluate(`(${SHOWN})()`);
  assert.equal(got.barHidden, false, 'the countdown shows');
  const row = got.rows.find(r => r.id === id);
  assert.ok(row, 'a row for the army: ' + JSON.stringify(got.rows));
  const name = await page.evaluate(f => realmstead.factions.find(x => x.id === f).name, F);
  assert.ok(row.text.includes(name) && row.text.includes('40'), 'its realm and numbers: "' + row.text + '"');
  assert.equal(row.ram, 2, 'two rams'); assert.equal(row.treb, 1, 'one trebuchet');
  assert.ok(Math.abs(secs(row.t) - m.eta) <= 1.5, 'the time shown is its time: ' + row.t + ' vs ' + Math.round(m.eta));
  // ten seconds of its march later
  const later = await page.evaluate(id => { const R = realmstead, a = R.armies.find(a => a.id === id); __pump(303, 33); return R.armyEta(a); }, id);
  assert.ok(Math.abs(m.eta - later - 10) <= 1.5, 'ten seconds nearer: ' + Math.round(m.eta) + ' → ' + Math.round(later));
  const got2 = await page.evaluate(`(${SHOWN})()`);
  const row2 = got2.rows.find(r => r.id === id);
  assert.ok(row2 && Math.abs(secs(row2.t) - later) <= 1.5, 'and the countdown with it: ' + (row2 && row2.t));
  await page.evaluate(id => { const a = realmstead.armies.find(a => a.id === id); if (a) a.gone = true; __pump(6, 33); }, id);
});

test("a guest's countdown: the host sends each army's time and engines with it", { timeout: 60000 }, async () => {
  const r = await page.evaluate(([f, t1]) => { const R = realmstead, capF = R.towers.find(t => t.fac === f && t.isCapital), T = R.towers.find(t => t.id === t1);
    const a = R.raiseArmy(f, capF, T, 30, 6, { ram: 1, treb: 0 }); a.route = [[a.x, a.z], [T.x, T.z]]; a.idx = 1; a._rj = null;
    const wire = R.armyWire(a), eta = Math.round(R.armyEta(a)); a.gone = true; __pump(2, 33);
    // the guest's side of it
    R.mirrorArmies([wire.slice(0, 9).concat([95, 1, 0])]); __pump(8, 33);
    return { wire, eta }; }, [F, T1.id]);
  assert.equal(r.wire.length, 12, 'id, realm, numbers, archers, place, target, state, defending, time, rams, trebuchets: ' + JSON.stringify(r.wire));
  assert.equal(r.wire[9], r.eta, 'the time as the host reckons it');
  assert.deepEqual(r.wire.slice(10), [1, 0], 'its engines');
  const got = await page.evaluate(`(${SHOWN})()`);
  const row = got.rows.find(e => e.id === r.wire[0]);
  assert.ok(row, 'the guest sees a row: ' + JSON.stringify(got));
  assert.equal(secs(row.t), 95, 'the time the host sent: ' + row.t);
  assert.equal(row.ram, 1, 'and its ram');
  await page.evaluate(() => { realmstead.mirrorArmies([]); __pump(4, 33); });
  assert.deepEqual(errors, []);
});
