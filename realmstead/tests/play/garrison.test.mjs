// The imperial capital keeps a garrison (the critic's war survey, A1): its city is of the 'empire' kind, which the
// garrison table never named, so its realm's garrison began undefined. Its posts and wall towers stood empty (the
// ruler alone held it), the garrison never regrew and the realm never sent out an army. Now it keeps a garrison above a
// great city's, shown at its posts as you come near, regrowing while fed, and sends armies out at war as others do.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/garrison.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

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
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false;
    const R = realmstead, P = R.player;
    window.__play = n => { for (let i = 0; i < n; i++) { P.hp = 100; P.food = 90; R.step(1, 1 / 30); } P.hp = 100; };
    // the realm whose capital is an imperial city, that city and its fire
    const city = __E('CITIES').find(c => c.kind === 'empire' && c.t && c.t.isCapital && c.t.fac);
    window.__emp = city ? { city, t: city.t, F: R.factions.find(f => f.id === city.t.fac) } : null; });
});
after(async () => { await browser?.close(); });

test('the imperial capital keeps a garrison above a great city\'s, its soldiers at its posts as you come near', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    if (!__emp) return { none: true };
    const R = realmstead, P = R.player, { city, t, F } = __emp, G = __E('GARRISON_OF');
    const g0 = F.garrison;
    // stand outside its wall, near enough for its garrison to be shown
    const a = 0.4, d = city.R + 30; P.x = city.x + Math.sin(a) * d; P.z = city.z + Math.cos(a) * d; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    for (let k = 0; k < 8; k++) { __E('garrisonTick')(); __play(15); }
    const shown = (city.garr || []).filter(m => !m.dead).length;
    return { fac: F.id, kind: city.kind, g0, grand: G.grand, shown, wallH: !!city.K.wallH };
  });
  assert.ok(!r.none, 'seed 4242 has an imperial capital');
  assert.ok(Number.isFinite(r.g0) && r.g0 > r.grand, `its realm keeps a garrison above a great city's (${r.grand}): ${JSON.stringify(r)}`);
  assert.ok(r.shown >= 12, `its soldiers stand at its posts and towers as you come near: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('its garrison regrows while its granaries are full, and at war it sends out an army', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    if (!__emp) return { none: true };
    const R = realmstead, { F } = __emp, econ = __E('econTick'), atWar = __E('atWar');
    const g1 = F.garrison;
    // at war with another realm, nothing of its own out in the field: on such a tick an army sets out
    // an enemy realm's fire within an army's march (900 m of the capital), on dry open ground
    const C = __emp.t, foe = R.factions.find(f => f.id !== F.id && f.ruler === 'ai' && !f.fallen && R.towers.some(t => t.fac === f.id));
    let T = null;
    for (let k = 0; k < 24 && !T; k++) { const a = k * 0.26, x = C.x + Math.sin(a) * 520, z = C.z + Math.cos(a) * 520;
      if (R.groundAt(x, z) > 0.4 && !__E('CITIES').some(c => Math.hypot(c.x - x, c.z - z) < c.R + 40)) T = R.mp.addStruct('tower', x, z, { fac: foe.id, tier: 1, noClear: true }); }
    if (!T) return { noSpot: true };
    const foeAt = Math.round(Math.hypot(T.x - C.x, T.z - C.z));
    if (!atWar(F.id, foe.id)) R.setWar(F.id, foe.id, true);
    const out0 = __E('armies').filter(a => a.fac === F.id && !a.gone).length;
    const M = Math.random; Math.random = () => 0.05; try { econ(); } finally { Math.random = M; }
    const raised = __E('armies').filter(a => a.fac === F.id && !a.gone);
    const last = raised.length > out0 ? raised[raised.length - 1] : null, army = last ? last.n : 0, target = last ? last.target === T.id : false;
    // its armies called home and the garrison cut low: fed, it grows back
    for (const a of __E('armies')) if (a.fac === F.id) a.gone = true;
    F.garrison = 10; F.hungry = false; F.stock = F.stock || {}; F.stock.grain = 999; F.stock.iron = 999;
    for (let i = 0; i < 12; i++) { F.hungry = false; F.stock.grain = 999; F.stock.iron = 999; econ(); }
    return { fac: F.id, foe: foe.id, foeAt, g1, out0, army, target, regrown: F.garrison };
  });
  assert.ok(!r.none, 'seed 4242 has an imperial capital');
  assert.ok(!r.noSpot && r.foeAt < 900, `an enemy fire within an army's march: ${JSON.stringify(r)}`);
  assert.ok(r.army >= 20 && r.target, `at war it sends out an army from its garrison, on that fire: ${JSON.stringify(r)}`);
  assert.ok(r.regrown > 10, `its garrison regrows while fed: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

// A realm at war sent its army only on an enemy fire within 900 m of its capital (A13), a rule of the old, closer world:
// a realm that declared war on you (its nearest fire within 800 m of yours) but whose capital stood farther off never
// came, though you were told it would march on your lands. Now it measures from its own fire nearest the enemy's, and
// its army sets out from there.
test('a realm at war with you whose capital is far marches on your fire, setting out from its own fire nearest it; you are told from where', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, econ = __E('econTick'), atWar = __E('atWar'), CITIES = __E('CITIES'), capitalOf = __E('capitalOf');
    if (!P.fac) __E('foundRealm')();
    // an AI realm's outlying fire, and dry open ground 600 m from it, over 1150 m from its capital and over 640 m from
    // every other fire
    let pick = null;
    for (const F of R.factions) {
      if (pick) break; if (F.ruler !== 'ai' || F.fallen || F.id === 'outlaws') continue;
      const cap = capitalOf(F.id); if (!cap) continue;
      for (const S of R.towers.filter(t => t.fac === F.id && t !== cap)) {
        if (pick) break;
        for (let k = 0; k < 36; k++) { const a = k * 0.1745, x = S.x + Math.sin(a) * 600, z = S.z + Math.cos(a) * 600;
          if (Math.hypot(x - cap.x, z - cap.z) < 1150 || R.towers.some(t => t !== S && Math.hypot(t.x - x, t.z - z) < 640)) continue;
          if (R.groundAt(x, z) < 0.4 || CITIES.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 60)) continue;
          pick = { F, cap, S, x, z }; break; }
      }
    }
    if (!pick) return { noSpot: true };
    const { F, cap, S } = pick, T = R.mp.addStruct('tower', pick.x, pick.z, { fac: P.fac, tier: 1, noClear: true });
    // at war with you alone, nothing of its own out in the field, a full garrison: on such a tick an army sets out
    for (const o of R.factions) if (o.id !== F.id && o.id !== P.fac && atWar(F.id, o.id)) R.setWar(F.id, o.id, false);
    if (!atWar(F.id, P.fac)) R.setWar(F.id, P.fac, true);
    for (const a of __E('armies')) if (a.fac === F.id) a.gone = true;
    F.garrison = 60; F.hungry = false; __E('notesList').length = 0;
    const M = Math.random; Math.random = () => 0.05; try { econ(); } finally { Math.random = M; }
    const a = __E('armies').filter(o => o.fac === F.id && !o.gone).pop();
    // the alert you are given: where it comes from (the compass of a raid's alert: north is -z)
    const ang = Math.atan2(S.x - T.x, -(S.z - T.z)), dir = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((ang + 6.2832) % 6.2832) / 0.7854) % 8];
    window.__m3 = { F, S, T };
    return { fac: F.id, fromCap: Math.round(Math.hypot(T.x - cap.x, T.z - cap.z)), fromFire: Math.round(Math.hypot(T.x - S.x, T.z - S.z)),
      army: a ? Math.floor(a.n) : 0, target: !!a && a.target === T.id, start: a ? Math.round(Math.hypot(a.home.x - S.x, a.home.z - S.z)) : null,
      dir, told: __E('notesList').map(n => n.text).filter(t => /marches on your/.test(t)) };
  });
  assert.ok(!r.noSpot && r.fromCap > 1100 && r.fromFire < 800, `your fire within a war's reach of its outlying fire, far from its capital: ${JSON.stringify(r)}`);
  assert.ok(r.army >= 20 && r.target, `it sends an army on your fire: ${JSON.stringify(r)}`);
  assert.ok(r.start < 15, `setting out from its fire nearest yours: ${JSON.stringify(r)}`);
  assert.ok(r.told.length === 1 && r.told[0].includes('from the ' + r.dir + '.'), `you are told where it comes from: ${JSON.stringify(r.told)} (${r.dir})`);
  assert.ok(!/E at the fire|Station troops/.test(r.told[0]), `and given no instructions: ${JSON.stringify(r.told)}`);
  assert.deepEqual(errors, []);
});

// An outlying fire's guards were shown only within 110 m of a player, an army within 170 m: from 110 to 170 m off, an
// army besieging the fire was in sight (so its siege was not reckoned out of sight) and hammered the fire down to 55%,
// while its guards, not shown, could neither fight nor fall: the siege stood still for as long as you watched. Now a
// fire's guards are shown whenever an army besieging it is.
test('an army besieging an outlying fire 140 m from you: its guards are there to fight it, and the siege goes on', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, atWar = __E('atWar'), CITIES = __E('CITIES');
    const F = __emp.F, G = R.factions.find(f => f.id !== F.id && f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws' && R.towers.some(t => t.fac === f.id));
    // open dry ground, 300 m from any fire or town, and dry ground 140 m west of it for you
    let at = null; const C = __emp.t;
    for (let k = 0; k < 72 && !at; k++) { const d = 700 + (k % 3) * 120, a = k * 0.35, x = C.x + Math.sin(a) * d, z = C.z + Math.cos(a) * d;
      if (R.groundAt(x, z) < 0.4 || R.groundAt(x - 140, z) < 0.4 || R.groundAt(x + 12, z) < 0.4) continue;
      if (R.towers.some(t => Math.hypot(t.x - x, t.z - z) < 300) || CITIES.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 200)) continue;
      at = { x, z }; }
    if (!at) return { noSpot: true };
    const T = R.mp.addStruct('tower', at.x, at.z, { fac: F.id, tier: 1, noClear: true }); T.guard = 4;
    for (const o of [F.id, G.id]) if (P.fac && atWar(P.fac, o)) R.setWar(P.fac, o, false);
    if (!atWar(F.id, G.id)) R.setWar(F.id, G.id, true);
    // an army of 20 already at the fire, besieging it
    const a = __E('raiseArmy')(G.id, { x: at.x + 12, z: at.z }, T, 20, 0, { ram: 0, treb: 0 });
    a.route = [[a.x, a.z]]; a.idx = 1; a._rj = null; a.state = 'siege';
    // you 140 m off: the army in sight (within 170 m), the fire beyond its guards' 110 m
    P.x = at.x - 140; P.z = at.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    let shown = 0, inSight = 0, lowHp = 1;
    for (let k = 0; k < 30; k++) { __E('garrisonTick')(); __play(90); P.x = at.x - 140; P.z = at.z; P.y = R.groundAt(P.x, P.z);
      shown = Math.max(shown, (T.gv || []).filter(m => !m.dead).length); inSight = Math.max(inSight, a.vis.length); lowHp = Math.min(lowHp, T.hp / T.maxHp);
      if (T.fac !== F.id) break; }
    return { fac: F.id, foe: G.id, guard: T.guard, shown, inSight, hp: +lowHp.toFixed(2), taken: T.fac === G.id, armyLeft: Math.round(a.n), state: a.state };
  });
  assert.ok(!r.noSpot, `open ground for the fire: ${JSON.stringify(r)}`);
  assert.ok(r.inSight > 0, `the army is in sight: ${JSON.stringify(r)}`);
  assert.ok(r.shown > 0, `the fire's guards are there: ${JSON.stringify(r)}`);
  assert.ok(r.taken, `they fight and fall, and the fire is taken: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

// (the critic's survey A6) a fire's guards are shown only within 110 m of a player, a city's garrison within its reach
// and 130 m: stepping out of sight and back brought them back made afresh, whole, however you had wounded them
test("a fire's guards you wounded are still wounded when you come back from out of sight, and whole three minutes on", { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, atWar = __E('atWar'), CITIES = __E('CITIES'), gt = __E('garrisonTick');
    const F = __emp.F, C = __emp.t;
    let at = null;
    for (let k = 0; k < 72 && !at; k++) { const d = 700 + (k % 3) * 120, a = k * 0.35 + 0.17, x = C.x + Math.sin(a) * d, z = C.z + Math.cos(a) * d;
      if (R.groundAt(x, z) < 0.4 || R.groundAt(x - 40, z) < 0.4) continue;
      if (R.towers.some(t => Math.hypot(t.x - x, t.z - z) < 300) || CITIES.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 200)) continue;
      at = { x, z }; }
    if (!at) return { noSpot: true };
    if (P.fac && atWar(P.fac, F.id)) R.setWar(P.fac, F.id, false);
    const T = R.mp.addStruct('tower', at.x, at.z, { fac: F.id, tier: 1, noClear: true }); T.guard = 4;
    const stand = d => { P.x = at.x - d; P.z = at.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; P.hp = 100; };
    const show = () => { for (let k = 0; k < 20; k++) { stand(40); gt(); __pump(1); } return (T.gv || []).filter(m => !m.dead); };
    const hp = gv => gv.map(m => +(m.hp / m.maxHp).toFixed(2)).sort((x, y) => x - y);
    let gv = show(); const out = { shown: gv.length };
    if (gv.length < 4) return out;
    gv[0].hp = gv[0].maxHp * 0.3; gv[1].hp = gv[1].maxHp * 0.5;
    // out of sight, and straight back
    stand(400); gt(); out.dropped = !T.gv;
    out.back = hp(show());
    // out of sight three minutes and more, and back
    stand(400); gt(); __E('time+=200/600');
    out.later = hp(show());
    return out;
  });
  console.log('wounds:', JSON.stringify(r));
  assert.ok(!r.noSpot, `open ground for the fire: ${JSON.stringify(r)}`);
  assert.equal(r.shown, 4, `its four guards shown as you come near: ${JSON.stringify(r)}`);
  assert.ok(r.dropped, `out of sight they are not shown: ${JSON.stringify(r)}`);
  assert.ok(r.back.length === 4 && r.back[0] <= 0.35 && r.back[1] <= 0.55 && r.back[2] === 1, `back at once, the two you wounded are wounded still: ${JSON.stringify(r)}`);
  // (in those minutes the realm may have sent the fire another guard from its garrison)
  assert.ok(r.later.length >= 4 && r.later.every(x => x === 1), `three minutes on they are whole: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

// (edits134) the garrison shown only ever added men: a realm that sent most of its garrison to war still showed every
// man it had before, and they fought as if it had them
test('a city\'s shown garrison thins when its realm sends most of it to war: the men it no longer has leave, unseen', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    if (!__emp) return { none: true };
    const R = realmstead, P = R.player, { city, F } = __emp, live = () => (city.garr || []).filter(m => !m.dead).length;
    if (P.fac && __E('atWar')(P.fac, F.id)) R.setWar(P.fac, F.id, false); for (const m of R.mobs) if (m.enemy === P) m.enemy = null;
    // stand 100 m outside its wall: its garrison is shown, and no post is within 45 m of you
    const a = 0.4, d = city.R + 100; P.x = city.x + Math.sin(a) * d; P.z = city.z + Math.cos(a) * d; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    for (let k = 0; k < 10; k++) { __E('garrisonTick')(); __play(15); }
    const before = live();
    // most of it marches off to war, as planArmies takes it
    const left = Math.max(1, Math.floor(before / 3)); F.garrison = left;
    for (let k = 0; k < 30; k++) { __E('garrisonTick')(); __play(15); }
    return { before, left, after: live(), pool: F.garrison, want: Math.min(Math.ceil(F.garrison), city.K.wallH ? 22 : 12), near: (city.garr || []).filter(m => !m.dead && Math.hypot(m.x - P.x, m.z - P.z) < 45).length };
  });
  assert.ok(!r.none, 'seed 4242 has an imperial capital');
  assert.ok(r.before >= 12, `its garrison stood at its posts: ${JSON.stringify(r)}`);
  assert.ok(r.pool >= r.left, `the men who left were the realm's already: its count is not cut again: ${JSON.stringify(r)}`);
  assert.equal(r.after, r.want, `as many shown as it keeps there now: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});
