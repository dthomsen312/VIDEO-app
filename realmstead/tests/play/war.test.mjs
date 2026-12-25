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
  assert.equal(r.wire.length, 14, 'id, realm, numbers, archers, place, target, state, defending, time, rams, trebuchets, the war room\'s flags and the army it meets (edits139): ' + JSON.stringify(r.wire));
  assert.equal(r.wire[9], r.eta, 'the time as the host reckons it');
  assert.deepEqual(r.wire.slice(10, 12), [1, 0], 'its engines');
  assert.deepEqual(r.wire.slice(12), [0, 0], 'an army raised by its realm: no plan, none met');
  const got = await page.evaluate(`(${SHOWN})()`);
  const row = got.rows.find(e => e.id === r.wire[0]);
  assert.ok(row, 'the guest sees a row: ' + JSON.stringify(got));
  assert.equal(secs(row.t), 95, 'the time the host sent: ' + row.t);
  assert.equal(row.ram, 1, 'and its ram');
  await page.evaluate(() => { realmstead.mirrorArmies([]); __pump(4, 33); });
  assert.deepEqual(errors, []);
});

// ---- the soldiers walking up to your realm: what you see and hear of them ----
// where an army marching on a fire comes from, along the line from its realm's capital: from so far out, toward T
const OUT = `([f, t1, far]) => { const R = realmstead, T = R.towers.find(t => t.id === t1), capF = R.towers.find(t => t.fac === f && t.isCapital);
  const ux = T.x - capF.x, uz = T.z - capF.z, L = Math.hypot(ux, uz); return { T: { x: T.x, z: T.z }, u: [ux / L, uz / L], from: { x: T.x - ux / L * far, z: T.z - uz / L * far } }; }`;

test('an army marching on your realm that comes into sight sounds its horn and darkens the edges, once', { timeout: 120000 }, async () => {
  const o = await page.evaluate(`(${OUT})(${JSON.stringify([F, T1.id, 260])})`);
  const r = await page.evaluate(([f, t1, o]) => { const R = realmstead, P = R.player, T = R.towers.find(t => t.id === t1);
    for (const a of R.armies) a.gone = true; __pump(20, 33);
    R.setWar(P.fac, f, true, true);
    const a = R.raiseArmy(f, o.from, T, 24, 6, { ram: 1, treb: 0 }); a.route = [[o.from.x, o.from.z], [T.x, T.z]]; a.idx = 1; a._rj = null;
    P.x = T.x - o.u[0] * 120; P.z = T.z - o.u[1] * 120; P.y = R.groundAt(P.x, P.z) + 0.2;
    __pump(30, 33);
    return { id: a.id, s: R.WAR.sighted.slice(), fx: document.getElementById('warfx').className }; }, [F, T1.id, o]);
  assert.ok(r.s.includes(r.id), 'the army was sighted: ' + JSON.stringify(r.s));
  assert.match(r.fx, /\bnear\b/, 'the edges darken: ' + r.fx);
  const n = await page.evaluate(id => { __pump(60, 33); return realmstead.WAR.sighted.filter(x => x === id).length; }, r.id);
  assert.equal(n, 1, 'one horn while it stays in sight');
});

test('an army in sight walks on at its pace, a great host of 30 as well as a band of 12', { timeout: 180000 }, async () => {
  const o = await page.evaluate(`(${OUT})(${JSON.stringify([F, T1.id, 230])})`);
  for (const n of [30, 12]) {
    const r = await page.evaluate(([f, t1, o, n]) => { const R = realmstead, P = R.player, T = R.towers.find(t => t.id === t1);
      for (const a of R.armies) a.gone = true; __pump(20, 33);
      R.setWar(P.fac, f, true, true);
      const a = R.raiseArmy(f, o.from, T, n, 3, { ram: 0, treb: 0 }); a.route = [[o.from.x, o.from.z], [T.x, T.z]]; a.idx = 1; a._rj = null;
      P.x = T.x - o.u[0] * 110; P.z = T.z - o.u[1] * 110; P.y = R.groundAt(P.x, P.z) + 0.2;
      __pump(45, 33); const x0 = a.x, z0 = a.z;
      __pump(150, 33);
      return { vis: a.vis.length, st: a.state, go: (a.x - x0) * o.u[0] + (a.z - z0) * o.u[1], secs: 150 * 0.033, v: R.armySpeed(a) }; }, [F, T1.id, o, n]);
    assert.ok(r.vis > 0, n + ' in sight');
    const pace = r.go / r.secs;
    assert.ok(pace > 0.6 * r.v && pace < 1.4 * r.v, n + ' men walk on at about ' + r.v.toFixed(2) + ' m/s: ' + pace.toFixed(2) + ' m/s (' + r.go.toFixed(1) + ' m in ' + r.secs.toFixed(1) + ' s, ' + r.st + ')');
  }
});

test('an army in sight brings its engines along at the back of its column, and takes them out of sight with it', { timeout: 180000 }, async () => {
  const o = await page.evaluate(`(${OUT})(${JSON.stringify([F, T1.id, 230])})`);
  const r = await page.evaluate(([f, t1, o]) => { const R = realmstead, P = R.player, T = R.towers.find(t => t.id === t1);
    for (const a of R.armies) a.gone = true; __pump(20, 33);
    R.setWar(P.fac, f, true, true);
    const a = R.raiseArmy(f, o.from, T, 30, 6, { ram: 1, treb: 1 }); a.route = [[o.from.x, o.from.z], [T.x, T.z]]; a.idx = 1; a._rj = null;
    P.x = T.x - o.u[0] * 110; P.z = T.z - o.u[1] * 110; P.y = R.groundAt(P.x, P.z) + 0.2;
    __pump(90, 33);
    return { id: a.id, cx: a.x, cz: a.z, E: (a.engM || []).map(e => ({ kind: e.kind, x: e.g.position.x, z: e.g.position.z, inScene: !!e.g.parent })), vis: a.vis.length }; }, [F, T1.id, o]);
  assert.ok(r.vis > 0, 'the army is in sight');
  assert.deepEqual(r.E.map(e => e.kind).sort(), ['ram', 'trebuchet'], 'a ram and a trebuchet: ' + JSON.stringify(r.E));
  for (const e of r.E) {
    const back = (e.x - r.cx) * o.u[0] + (e.z - r.cz) * o.u[1], d = Math.hypot(e.x - r.cx, e.z - r.cz);
    assert.ok(e.inScene, e.kind + ' is drawn');
    assert.ok(back < -2 && d < 35, e.kind + ' behind the column: ' + back.toFixed(1) + ' m along, ' + d.toFixed(1) + ' m off');
  }
  const r2 = await page.evaluate(id => { const R = realmstead, a = R.armies.find(a => a.id === id), p0 = a.engM.map(e => [e.g.position.x, e.g.position.z]);
    __pump(150, 33); return { moved: a.engM.map((e, i) => Math.hypot(e.g.position.x - p0[i][0], e.g.position.z - p0[i][1])), gap: a.engM.map(e => Math.hypot(e.g.position.x - a.x, e.g.position.z - a.z)) }; }, r.id);
  assert.ok(r2.moved.every(m => m > 3), 'they keep up as it marches: ' + r2.moved.map(m => m.toFixed(1)));
  assert.ok(r2.gap.every(g => g < 35), 'and stay with it: ' + r2.gap.map(g => g.toFixed(1)));
  const r3 = await page.evaluate(([id, o]) => { const R = realmstead, P = R.player, a = R.armies.find(a => a.id === id);
    P.x = o.T.x + o.u[0] * 500; P.z = o.T.z + o.u[1] * 500; P.y = R.groundAt(P.x, P.z) + 0.2; __pump(40, 33);
    return { vis: a.vis.length, inScene: (a.engM || []).map(e => !!e.g.parent) }; }, [r.id, o]);
  assert.equal(r3.vis, 0, 'the army is out of sight');
  assert.ok(r3.inScene.every(x => !x), 'its engines too: ' + JSON.stringify(r3.inScene));
});

test('at a walled city, the army in sight sets its ram before a gate and its trebuchet within range, and the ram is manned and batters the gate', { timeout: 420000 }, async () => {
  const s = await page.evaluate(([f, g]) => { const R = realmstead, P = R.player;
    for (const a of R.armies) a.gone = true; __pump(20, 33);
    R.setWar(P.fac, f, false, true); R.setWar(P.fac, g, false, true); R.setWar(f, g, true, true);
    const T = R.towers.find(t => t.fac === g && t.isCapital && t.city && t.city.K && t.city.K.wallH), c = T.city, capF = R.towers.find(t => t.fac === f && t.isCapital);
    let gi = 0, bd = 1e9; c.gates.forEach((q, i) => { const d = Math.hypot(q.x - capF.x, q.z - capF.z); if (d < bd) { bd = d; gi = i; } });
    const q = c.gates[gi], ux = (q.x - c.x) / Math.hypot(q.x - c.x, q.z - c.z), uz = (q.z - c.z) / Math.hypot(q.x - c.x, q.z - c.z);
    const from = { x: q.x + ux * 110, z: q.z + uz * 110 };
    const a = R.raiseArmy(f, from, T, 30, 4, { ram: 1, treb: 1 });
    a.route = [[from.x, from.z], [q.x + ux * 6, q.z + uz * 6], [T.x, T.z]]; a.idx = 1; a._rj = null;
    P.x = q.x + ux * 60 - uz * 100; P.z = q.z + uz * 60 + ux * 100; P.y = R.groundAt(P.x, P.z) + 0.2;
    return { id: a.id, gi, ci: R.cities.indexOf(c), C: { x: c.x, z: c.z, R: c.R }, hp0: q.hp === undefined ? 420 : q.hp }; }, [F, G]);
  let dep = null;
  for (let i = 0; i < 90 && !dep; i++) dep = await page.evaluate(([id, f]) => { __pump(30, 33); const R = realmstead;
    const ram = R.structs.find(s => s.type === 'ram' && s.fac === f), treb = R.structs.find(s => s.type === 'trebuchet' && s.fac === f);
    return ram && treb ? { ram: { x: ram.x, z: ram.z, id: ram.id }, treb: { x: treb.x, z: treb.z } } : null; }, [s.id, F]);
  assert.ok(dep, 'both engines are set');
  const gates = await page.evaluate(ci => realmstead.cities[ci].gates.map(g => [g.x, g.z]), s.ci);
  const dr = Math.min(...gates.map(g => Math.hypot(g[0] - dep.ram.x, g[1] - dep.ram.z)));
  assert.ok(dr < 9, 'the ram before a gate: ' + dr.toFixed(1) + ' m');
  const dt = Math.hypot(dep.treb.x - s.C.x, dep.treb.z - s.C.z);
  assert.ok(dt > s.C.R + 12 && dt < s.C.R + 75, 'the trebuchet within throwing range of the walls: ' + Math.round(dt - s.C.R) + ' m out');
  let crew = 0, hit = false;
  for (let i = 0; i < 60 && !(hit && crew >= 3); i++) {
    const q = await page.evaluate(([ci, gi, hp0, f, rid]) => { __pump(30, 33); const R = realmstead, g = R.cities[ci].gates[gi], ram = R.structs.find(s => s.id === rid);
      const n = ram ? R.mobs.filter(m => !m.dead && m.fac === f && m.kind === 'soldier' && Math.hypot(m.x - ram.x, m.z - ram.z) < 9).length : 0;
      return { n, hit: !!g.broken || (g.hp !== undefined && g.hp < hp0) }; }, [s.ci, s.gi, s.hp0, F, dep.ram.id]);
    crew = Math.max(crew, q.n); hit = hit || q.hit;
  }
  assert.ok(crew >= 3, 'the ram is manned: ' + crew);
  assert.ok(hit, 'the gate takes the blows');
  assert.deepEqual(errors, []);
});

// The camera and the land it asks for. A frame whose clock steps back (a browser's frame time can trail its clock by a few
// ms; the test pump's first frame trails it by most of a second) ran the camera's jolt backwards: its size is a·e^(−16t),
// and with t below nought the camera was thrown hundreds or thousands of metres. The trees that might stand between the
// camera and you were then looked for over all that ground, and every piece of land there was made (with its caves and
// arches) and kept: 7,000 regions, gigabytes, a tab that died (seed 4242, the first frames after lighting a fire).
test('a frame whose clock steps back leaves the camera with you', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, c = R.camera.position;
    __pump(2, 33); const d0 = Math.hypot(c.x - P.x, c.z - P.z);
    R.nudge(0.002); __pump(1, 33); __pump(1, -700);
    const d1 = Math.hypot(c.x - P.x, c.z - P.z); __pump(3, 33);
    return { d0, d1 }; });
  assert.ok(r.d1 < r.d0 + 3, 'the camera stays where it was: ' + r.d0.toFixed(1) + ' m from you, then ' + r.d1.toFixed(1) + ' m');
});

// The battle map's camera looks down from wherever the map is moved to (60 m a second, as far as you like), and the
// trees between the camera and you were looked for over all the ground between: every piece of land under the way made
test('the battle map moved far from you makes no land there', { timeout: 180000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, B = R.BM;
    __pump(2, 33); const n0 = R.chunkN, t0 = performance.now();
    B.open = true; B.cx = P.x + 700; B.cz = P.z; __pump(1, 33);
    const ms = performance.now() - t0, made = R.chunkN - n0;
    B.open = false; __pump(2, 33); return { ms, made }; });
  assert.ok(r.made < 40, 'no land made under it: ' + r.made + ' pieces (' + Math.round(r.ms) + ' ms)');
});
