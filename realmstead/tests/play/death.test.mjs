// Dying and rising again. Found by two friends at war for eight minutes: one of them rose at the fire nearest where
// they fell, which was the fire the other's soldiers stood round, and was cut down again within seconds, fifteen
// times in three minutes. You now rise at the nearest of your fires with no enemy soldiers at it.
// And what you carried (the owner, 20 December: "lose all items, coins and tools but keep realm status"; "all of their
// stuff to sit in a pouch ... If bandits kill you, they take your pouch. And you have to fight them to get it back. But
// if an animal kills you, they won't take your pouch ... They'll just eat the food that you had in it"): the last block.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/death.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T1, T2, F;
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
// soldiers of the enemy realm standing round a point
const POST = `([fid, x, z, n]) => { const R = realmstead; for (let i = 0; i < n; i++) { const a = i / n * 6.283; R.spawnUnit('soldier', fid, x + Math.cos(a) * 6, z + Math.sin(a) * 6, 'patrol'); } }`;
const CLEAR = `() => { for (const m of realmstead.mobs) if (m.fac && m.__post) m.dead = true; }`;
// falls a few steps from a point and rises again; where, and how far from each fire
const FALL = `([x, z]) => { const R = realmstead, P = R.player; P.x = x + 4; P.z = z + 3; P.y = R.groundAt(P.x, P.z) + 0.1; R.die('A test.'); R.respawn(); return { x: P.x, z: P.z, alive: P.alive }; }`;
const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  // a realm of your own with two fires 170 m apart, both well away from where the world began; a realm at war with you
  const s = await page.evaluate(() => { realmstead.forceRule(); return { x: realmstead.spawn.x, z: realmstead.spawn.z }; });
  T1 = await page.evaluate(`(${LIGHT})(${JSON.stringify({ x: s.x + 110, z: s.z + 40 })})`);
  T2 = await page.evaluate(`(${LIGHT})(${JSON.stringify({ x: s.x + 110, z: s.z + 210 })})`);
  F = await page.evaluate(() => { const R = realmstead, P = R.player, f = R.factions.find(f => f.id !== P.fac && f.id !== 'outlaws' && !f.fallen && R.towers.some(t => t.fac === f.id)); R.setWar(P.fac, f.id, true, true); return f.id; });
  await page.evaluate(() => { const S = realmstead.spawnUnit; realmstead.spawnUnit = (...a) => { const m = S(...a) || realmstead.mobs[realmstead.mobs.length - 1]; if (m) m.__post = true; return m; }; });
});
after(async () => { if (browser) await browser.close(); });

test('the setting: two fires of your own and a realm at war with you', () => {
  assert.ok(T1 && T2, 'both fires lit: ' + JSON.stringify([T1, T2]));
  assert.ok(d(T1, T2) > 120, 'far apart: ' + Math.round(d(T1, T2)));
  assert.ok(F, 'an enemy realm');
});

test('you rise at the fire nearest where you fell', { timeout: 60000 }, async () => {
  const r = await page.evaluate(`(${FALL})([${T1.x}, ${T1.z}])`);
  assert.equal(r.alive, true);
  assert.ok(d(r, T1) < 12, 'by the near fire: ' + Math.round(d(r, T1)) + ' m');
});

test('a fire with enemy soldiers round it is passed over for one without', { timeout: 60000 }, async () => {
  await page.evaluate(`(${POST})(${JSON.stringify([F, T1.x, T1.z, 6])})`);
  const r = await page.evaluate(`(${FALL})([${T1.x}, ${T1.z}])`);
  assert.ok(d(r, T2) < 12, 'by the far fire, away from the soldiers: ' + Math.round(d(r, T1)) + ' m from the near one, ' + Math.round(d(r, T2)) + ' m from the far one');
});

test('with soldiers at every fire you rise where none of them stands', { timeout: 60000 }, async () => {
  await page.evaluate(`(${POST})(${JSON.stringify([F, T2.x, T2.z, 3])})`);
  const r = await page.evaluate(`(${FALL})([${T1.x}, ${T1.z}])`);
  const near = await page.evaluate(([x, z, fid]) => realmstead.mobs.filter(m => !m.dead && m.fac === fid && Math.hypot(m.x - x, m.z - z) < 50).length, [r.x, r.z, F]);
  assert.equal(near, 0, 'no enemy within 50 m of where you rose (' + Math.round(r.x) + ', ' + Math.round(r.z) + ')');
  assert.ok(await page.evaluate(([x, z]) => realmstead.groundAt(x, z) > 0.5, [r.x, r.z]), 'on dry land');
  await page.evaluate(`(${CLEAR})()`);
  assert.deepEqual(errors, []);
});

// Found by the bots on seed 31337: the drill after the battle test said "only 0 troops came", and the walk after it
// logged a death to "wolves in the dark", though no wolf was there. The player had fallen before the drill and no one
// raised them (the drill heals you, but a fallen player stays fallen), and the bots name a death by the last blow
// taken, which a death that is no blow (lost to the deep) never changed: that wolf was the fight test's, minutes before.
test('a death that is no blow (lost to the deep) names itself, not the last bite taken before it', { timeout: 60000 }, async () => {
  const c = await page.evaluate(() => { const R = realmstead, P = R.player; P.cause = 'Wolves took you in the dark.'; R.die('You were lost to the deep.'); const c = P.cause; R.respawn(); return c; });
  assert.equal(c, 'You were lost to the deep.');
});

// (the fight with a wolf stands in for the drill here: it too needs you on your feet, and takes a second, not 960 ticks)
test('a bot test that finds you fallen raises you first, and the report says so', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead; R.die('A test.');
    const rep = await R.bots.run({ fresh: false, tests: ['fight'] });
    return { res: rep.results.filter(x => x.test === 'fight').map(x => [x.ok, x.info]), ev: rep.events.filter(e => e.kind === 'death').map(e => ({ before: e.before, cause: e.cause })), alive: R.player.alive };
  });
  assert.equal(r.res.length, 1);
  assert.ok(r.res[0][0], 'the fight with you on your feet: ' + r.res[0][1]);
  assert.deepEqual(r.ev, [{ before: 'fight', cause: 'A test.' }]);
  assert.equal(r.alive, true);
  assert.deepEqual(errors, []);
});

// the bots never ate: a whole run (half an hour of play and more) starved you in the safety test, and the report
// showed a death that no play would have come to; a hungry bot stops to eat, as you would
test('a hungry bot stops to eat: a run begun nearly starving never starves', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player; if (!P.alive) R.respawn(); P.food = 2; P.hp = 100;
    const rep = await R.bots.run({ fresh: false, tests: ['fight'] });
    return { meals: rep.events.filter(e => e.kind === 'meal').length, deaths: rep.events.filter(e => e.kind === 'death').length, food: Math.round(P.food), alive: P.alive };
  });
  assert.ok(r.meals >= 1, 'the bot stopped to eat: ' + JSON.stringify(r));
  assert.ok(r.food > 50 && r.alive && r.deaths === 0, 'fed and on its feet: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// ---- what you carried: a pouch where you fell (the owner, 20 December) ----
// Death takes all you carry (pocket coin, every good, fish, every tool, a carried dragon egg) and leaves it in one leather
// pouch where you fell, but never your realm: fires, buildings, standing, troops and the cart stay as they were. A beast
// that kills you eats the food in the pouch; bandits carry it to their camp and stand over it; another player gets it all.
// a full pack: goods, coin, food, fish, every tool (the pickaxe of iron) and a dragon egg, and nothing else in your hands
const KIT = `() => { const R = realmstead, inv = R.inv; for (const k in inv) if (k !== 'hand') inv[k] = 0;
  const goods = { wood: 30, stone: 20, iron: 7, fiber: 6, coins: 50, bread: 5, cooked: 3, berries: 4, mushrooms: 2, meat: 2, fish: 3 };
  const tools = { hatchet: 1, pickaxe: 2, sword: 1, shovel: 1, gear: 1, glider: 1 };
  Object.assign(inv, goods, tools); R.colony.eggs = [2]; R.player.sel = 2;
  return { goods, tools, eggs: [2] }; }`;
// what you have in your hands now
const CARRIED = `() => { const R = realmstead, inv = R.inv, o = {}; for (const k in inv) if (k !== 'hand' && inv[k] > 0) o[k] = inv[k];
  return { inv: o, hand: inv.hand, eggs: (R.colony.eggs || []).slice(), sel: R.player.sel }; }`;
// open, dry ground near a point (its slope between lo and hi), clear of towns, buildings, trees and other pouches; you stand on it
const OPEN = `([x0, z0, lo, hi]) => { const R = realmstead, P = R.player;
  for (let r = 0; r < 400; r += 5) for (let k = 0; k < 16; k++) {
    const a = k / 16 * 6.2832 + r * 0.1, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, g = R.groundAt(x, z), s = R.slopeAt(x, z);
    if (g < 1.5 || s < lo || s > hi || R.cityOf(x, z, 12) || R.objsNear(x, z, 4).some(o => o.alive) || R.structs.some(o => Math.hypot(o.x - x, o.z - z) < 10) || (R.pouches || []).some(p => Math.hypot(p.x - x, p.z - z) < 8)) continue;
    P.x = x; P.z = z; P.y = g; P.vy = 0; P.grounded = true; return { x, z, y: g, s }; }
  return null; }`;
// how a pouch's drawn shape meets the land: the lowest and highest of its points over the ground beneath each one
const SEAT = `(id) => { const R = realmstead, rt = R.POUCHRT && R.POUCHRT.get(id), g = rt && rt.mesh; if (!g) return null;
  g.updateMatrixWorld(true); const v = new THREE.Vector3(); let lo = 1e9, hi = -1e9, n = 0;
  g.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position) return; const P = o.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const d = v.y - R.groundAt(v.x, v.z); lo = Math.min(lo, d); hi = Math.max(hi, d); n++; } });
  return { lo, hi, n }; }`;
const FOOD = ['bread', 'cooked', 'berries', 'mushrooms', 'meat', 'fish'];
let KIT1 = null;

test('dying leaves all you carried in one pouch where you fell; you rise with nothing, and your realm stays as it was', { timeout: 60000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player; if (!P.alive) R.respawn();
    const at = (${OPEN})([${T1.x} + 40, ${T1.z} - 30, 0, 0.3]); if (!at) return null;
    const kit = (${KIT})(), F = R.mp.facById[P.fac], C = R.colony;
    F.standing = 100; C.army = 10; C.archers = 4;
    C.cart = { x: at.x + 3, z: at.z, yaw: 0, hitched: true, crates: [{ k: 'grain' }, { k: 'wood' }, { k: 'iron' }, { k: 'fish' }] };
    const realm = () => ({ fires: R.towers.filter(t => t.fac === P.fac).map(t => t.id + ':' + t.tier).sort(), built: R.structs.filter(s => s.fac === P.fac).length,
      standing: F.standing, army: C.army, archers: C.archers, crates: C.cart.crates.length, bank: R.jobsState().bank });
    const before = realm(), n0 = (R.pouches || []).length;
    R.die('A test.');
    const dead = (${CARRIED})(), made = (R.pouches || []).slice(n0).map(p => ({ x: p.x, z: p.z, goods: p.goods, tools: p.tools, eggs: p.eggs, held: !!p.held }));
    R.respawn();
    const risen = (${CARRIED})(), after = realm(); C.cart = null;
    return { at, kit, before, after, dead, risen, made, alive: P.alive };
  })()`);
  assert.ok(r, 'open ground to fall on');
  KIT1 = r.kit;
  assert.equal(r.made.length, 1, 'one pouch: ' + JSON.stringify(r.made));
  const p = r.made[0];
  assert.ok(Math.hypot(p.x - r.at.x, p.z - r.at.z) < 1.5, 'the pouch lies where you fell: ' + JSON.stringify([p.x, p.z, r.at]));
  assert.equal(p.held, false);
  assert.deepEqual(p.goods, r.kit.goods, 'every good, the coin, the food and the fish are in it');
  assert.deepEqual(p.tools, r.kit.tools, 'every tool is in it, the pickaxe still of iron');
  assert.deepEqual(p.eggs, r.kit.eggs, 'the dragon egg is in it');
  assert.deepEqual(r.dead.inv, {}, 'nothing left in your hands: ' + JSON.stringify(r.dead.inv));
  assert.deepEqual(r.dead.eggs, []);
  assert.equal(r.dead.hand, 1);
  assert.equal(r.dead.sel, 0, 'bare hands in hand');
  assert.equal(r.alive, true);
  assert.deepEqual(r.risen.inv, {}, 'you rise with nothing');
  assert.deepEqual(r.after, r.before, 'fires, buildings, standing, troops, the cart and the bank as they were');
});

test('by your pouch E says Take, and all of it comes back, tools as they were; then there is nothing left to take', { timeout: 60000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player, n0 = (R.pouches || []).length, p = (R.pouches || [])[n0 - 1]; if (!p) return { none: true };
    P.x = p.x + 1; P.z = p.z; P.y = R.groundAt(P.x, P.z);
    const e = R.getActions().find(a => a.key === 'E'), label = e && e.label;
    if (e && e.ok && e.label === 'Take') e.run();
    return { label, got: (${CARRIED})(), n0, n1: (R.pouches || []).length, again: R.getActions().filter(a => a.label === 'Take').length };
  })()`);
  assert.ok(!r.none, 'a pouch to take');
  assert.equal(r.label, 'Take', 'the E prompt by your pouch');
  assert.deepEqual(r.got.inv, Object.assign({}, KIT1.goods, KIT1.tools), 'all of it back');
  assert.deepEqual(r.got.eggs, KIT1.eggs, 'the egg back');
  assert.equal(r.n1, r.n0 - 1, 'the pouch is gone');
  assert.equal(r.again, 0, 'nothing more to take');
  assert.deepEqual(errors, []);
});

test('killed by a beast: your pouch stays where you fell, lying on its side, but the food in it is eaten', { timeout: 90000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player; if (!P.alive) R.respawn();
    const at = (${OPEN})([${T1.x} - 40, ${T1.z} + 60, 0, 0.3]); if (!at) return null;
    const kit = (${KIT})(), n0 = (R.pouches || []).length;
    P.hp = 4; const w = R.spawnAnimal ? R.spawnAnimal('wolf', at.x + 1.2, at.z) : null; if (w) { w.calm = 0; w.atk = 0; }
    // (what you carry in your last moment: your lands' taxes can come in while the wolf closes)
    let last = null; for (let i = 0; i < 400 && P.alive; i++) { last = (${CARRIED})().inv; __pump(1); }
    const alive = P.alive, cause = P.cause; if (w) w.dead = true;
    for (let i = 0; i < 12; i++) __pump(1);
    const made = (R.pouches || []).slice(n0).map(p => Object.assign({ x: p.x, z: p.z, goods: p.goods, tools: p.tools, held: !!p.held }, { seat: (${SEAT})(p.id) }));
    if (!P.alive) R.respawn();
    return { at, kit, last, made, cause, alive, notes: document.getElementById('notes').textContent };
  })()`);
  assert.ok(r, 'open ground to fall on');
  assert.equal(r.alive, false, 'the wolf killed you');
  assert.match(String(r.cause), /Wolves/);
  assert.equal(r.made.length, 1, 'one pouch: ' + JSON.stringify(r.made.map(p => [p.x, p.z, p.held])));
  const p = r.made[0];
  assert.ok(Math.hypot(p.x - r.at.x, p.z - r.at.z) < 2, 'it lies where you fell');
  assert.equal(p.held, false, 'the beast did not carry it off');
  for (const k of FOOD) assert.ok(!(p.goods[k] > 0), 'no ' + k + ' left in it: ' + JSON.stringify(p.goods));
  const TOOLS = ['hatchet', 'pickaxe', 'sword', 'shovel', 'gear', 'glider'];
  const kept = Object.fromEntries(Object.entries(r.last || {}).filter(([k]) => !FOOD.includes(k) && !TOOLS.includes(k)));
  assert.deepEqual(p.goods, kept, 'the rest is all there');
  for (const k in r.kit.goods) if (k !== 'coins' && !FOOD.includes(k)) assert.equal(kept[k], r.kit.goods[k], 'what you carried: ' + k);
  assert.deepEqual(p.tools, r.kit.tools, 'the tools are all there');
  assert.ok(p.seat && p.seat.lo > -0.035 && p.seat.lo < 0.005, 'lying on the ground, not floating or sunk: ' + JSON.stringify(p.seat));
  assert.match(r.notes, /ate the food in your pouch/, 'a line on rising says so: ' + r.notes);
});

test('a bite, then lost to the deep: no beast killed you, so the food stays in the pouch, laid on dry ground', { timeout: 60000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player; if (!P.alive) R.respawn();
    const at = (${OPEN})([${T1.x} + 70, ${T1.z} + 70, 0, 0.3]); if (!at) return null;
    for (let i = 0; i < 10; i++) __pump(1);   // a moment on your feet there
    const kit = (${KIT})(), n0 = (R.pouches || []).length;
    if (R.hurtPlayer) R.hurtPlayer(5, 'Wolves took you in the dark.', undefined, { k: 'beast', kind: 'wolf' });
    P.y = -31; R.die('You were lost to the deep.');
    const made = (R.pouches || []).slice(n0).map(p => ({ x: p.x, z: p.z, goods: p.goods, ground: R.groundAt(p.x, p.z) }));
    R.respawn(); return { at, kit, made };
  })()`);
  assert.ok(r, 'open ground');
  assert.equal(r.made.length, 1, 'one pouch');
  assert.deepEqual(r.made[0].goods, r.kit.goods, 'the food is still in it');
  assert.ok(r.made[0].ground > 0.3, 'on dry ground');
  assert.ok(Math.hypot(r.made[0].x - r.at.x, r.made[0].z - r.at.z) < 6, 'where you last stood');
});

// (a bot fell to its death with all a City Center costs on it, and stood four metres under its own pouch: it lay on a face nobody can climb)
test('fallen on a face too steep to stand on, your pouch rolls to its foot as you would have slid, where you can walk to it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player, __pouchFoot = R.pouchFoot; if (!P.alive) R.respawn();
    const S = R.spawn, at = [], out = [];
    for (let i = 0; i < 60000 && at.length < 14; i++) { const a = i * 2.399963, d = 60 + Math.sqrt(i / 60000) * 2300, x = S.x + Math.cos(a) * d, z = S.z + Math.sin(a) * d, g = R.groundAt(x, z);
      if (g < 6 || R.slopeAt(x, z) < 1.35 || R.cityOf(x, z, 30) || at.some(q => Math.hypot(q.x - x, q.z - z) < 90)) continue; at.push({ x, z, g }); }
    // ground you can walk (or swim) away over: 40 m of it from there, or a good field's worth, no step of it too steep to climb
    const free = (x, z) => { const seen = new Set(['0,0']), q = [[0, 0]]; while (q.length) { const [i, j] = q.shift(); if (Math.hypot(i, j) * 1.5 > 40 || seen.size > 700) return true;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (i + u) + ',' + (j + v); if (seen.has(k)) continue; const X = x + (i + u) * 1.5, Z = z + (j + v) * 1.5; if (R.slopeAt(X, Z) > 0.98 && R.groundAt(X, Z) > 0.2) continue; seen.add(k); q.push([i + u, j + v]); } } return false; };
    for (const q of at) { P.x = q.x; P.z = q.z; P.y = q.g; P.vy = 0; P.grounded = true; const kit = (${KIT})(), n0 = (R.pouches || []).length; R.die('You fell to your death.');
      const p = (R.pouches || [])[n0]; if (!p) { out.push({ none: true }); R.respawn(); continue; }
      const shore = [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([u, v]) => R.groundAt(p.x + u, p.z + v) < 0.3), t0 = performance.now(); if (__pouchFoot) __pouchFoot(q.x, q.z);
      out.push({ ms: +(performance.now() - t0).toFixed(1), shore, slope: +R.slopeAt(p.x, p.z).toFixed(2), free: free(p.x, p.z), down: +(q.g - p.y).toFixed(1), far: Math.round(Math.hypot(p.x - q.x, p.z - q.z)), sits: Math.abs(p.y - R.groundAt(p.x, p.z)) < 0.1, wood: p.goods.wood === kit.goods.wood });
      R.pouches.splice(R.pouches.indexOf(p), 1); R.respawn(); }
    return { n: at.length, out }; })()`);
  console.log(JSON.stringify(r));
  assert.ok(r.n >= 10, 'steep faces to fall on: ' + r.n);
  const bad = r.out.filter(o => o.none || (o.slope > 1 && !o.shore) || !o.free); assert.equal(bad.length, 0, bad.length + ' of ' + r.n + ' pouches out of reach: ' + JSON.stringify(bad));
  for (const o of r.out) { assert.ok(o.sits && o.wood, 'on the ground, with all of it in it'); assert.ok(o.down > -0.5, 'downhill: ' + JSON.stringify(o)); assert.ok(o.far < 160, 'not far: ' + JSON.stringify(o)); assert.ok(o.ms < 120, 'found in a moment: ' + o.ms + ' ms'); }
});

test('killed by bandits: they carry your pouch to their camp; Take is refused while the band stands over it, and once they are beaten it is yours', { timeout: 240000 }, async () => {
  const j = await page.evaluate(() => { const R = realmstead, P = R.player; if (!P.alive) R.respawn();
    for (const c of R.cities) { const j = R.jobsFor(c).find(j => j.kind === 'bandits'); if (j) { R.takeJob(c, j); return { id: j.id, to: j.to, n: j.n }; } } return null; });
  assert.ok(j, 'a bandit camp on a notice board');
  // you come near their camp, its men come out, and they cut you down some way from it
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player, J = R.jobsState().jobs.find(o => o.id === ${JSON.stringify(j.id)}), c = J.to;
    let at = null;
    for (let rr = 13; rr <= 18 && !at; rr++) for (let k = 0; k < 24 && !at; k++) { const a = k / 24 * 6.2832, x = c.x + Math.cos(a) * rr, z = c.z + Math.sin(a) * rr; if (R.groundAt(x, z) > 0.8 && R.slopeAt(x, z) < 0.45) at = { x, z }; }
    if (!at) return { noSpot: true };
    P.x = at.x; P.z = at.z; P.y = R.groundAt(at.x, at.z); P.hp = 100;
    for (let i = 0; i < 60 && !R.JR(J).units; i++) __pump(1);
    const n = (R.JR(J).units || []).length, kit = (${KIT})(), n0 = (R.pouches || []).length;
    // (what you carry in your last moment: coin can come in while they close on you)
    // (a realm's soldiers passing by the camp fight the band instead, and you live: none comes near it while it closes on you)
    const away = () => { for (const m of R.mobs) if (!m.dead && m.fac && m.fac !== 'outlaws' && (m.kind === 'soldier' || m.kind === 'king') && Math.hypot(m.x - c.x, m.z - c.z) < 90) m.dead = true; };
    let last = null; P.hp = 6; for (let i = 0; i < 1200 && P.alive; i++) { if (i % 20 === 0) away(); last = (${CARRIED})().inv; __pump(1); }
    const T = ${JSON.stringify(['hatchet', 'pickaxe', 'sword', 'shovel', 'gear', 'glider'])}, carry = { goods: {}, tools: {} };
    for (const k in last || {}) (T.includes(k) ? carry.tools : carry.goods)[k] = last[k];
    const fell = { x: P.x, z: P.z }, alive = P.alive, cause = P.cause;
    const made = (R.pouches || []).slice(n0).map(p => ({ id: p.id, x: p.x, z: p.z, goods: p.goods, tools: p.tools, held: p.held ? Object.assign({}, p.held) : null }));
    if (!P.alive) R.respawn();
    return { n, kit, carry, fell, alive, cause, made, notes: document.getElementById('notes').textContent };
  })()`);
  assert.ok(!r.noSpot, 'ground near the camp');
  assert.ok(r.n >= 4, 'the camp is manned: ' + r.n);
  assert.equal(r.alive, false, 'the bandits cut you down');
  assert.equal(r.made.length, 1, 'one pouch: ' + JSON.stringify(r.made));
  const p = r.made[0];
  assert.ok(p.held && p.held.job === j.id, 'held by the camp: ' + JSON.stringify(p.held));
  assert.ok(Math.hypot(p.x - j.to.x, p.z - j.to.z) < 4, 'in their camp: ' + Math.round(Math.hypot(p.x - j.to.x, p.z - j.to.z)) + ' m from its fire');
  assert.ok(Math.hypot(p.x - r.fell.x, p.z - r.fell.z) > 6, 'carried there from where you fell');
  assert.deepEqual(p.goods, r.carry.goods, 'all of it, the food too (bandits eat none of it)');
  assert.deepEqual(p.tools, r.kit.tools);
  for (const k in r.kit.goods) if (k !== 'coins') assert.equal(r.carry.goods[k], r.kit.goods[k], 'what you carried: ' + k);
  assert.match(r.notes, /camp/, 'a line on rising says where it went: ' + r.notes);
  // back at the camp: E by the pouch is refused, gently, while any of the band stands
  const t = await page.evaluate(`(() => {
    const R = realmstead, P = R.player, J = R.jobsState().jobs.find(o => o.id === ${JSON.stringify(j.id)}), p = (R.pouches || []).find(q => q.id === ${JSON.stringify(p.id)});
    P.x = p.x + 1; P.z = p.z; P.y = R.groundAt(P.x, P.z); P.hp = 100;
    for (let i = 0; i < 20; i++) __pump(1);
    P.hp = 100; const stand = (R.JR(J).units || []).filter(m => !m.dead && !m.yielded && !m.captive).length;
    const e = R.getActions().find(a => a.key === 'E'), label = e && e.label, w0 = R.inv.wood || 0;
    if (e && e.ok) e.run();
    return { label, stand, still: (R.pouches || []).includes(p), wood: (R.inv.wood || 0) - w0, said: (R.floats || []).join(' | '), alive: P.alive };
  })()`);
  assert.ok(t.stand > 0, 'the band stands round it');
  assert.equal(t.label, 'Take');
  assert.equal(t.still, true, 'refused: the pouch is still theirs');
  assert.equal(t.wood, 0, 'nothing came back');
  assert.match(t.said, /guard your pouch/, 'a gentle line says so: ' + t.said);
  // the band beaten: the pouch can be taken, and all of it comes back
  const b = await page.evaluate(`(() => {
    const R = realmstead, P = R.player, J = R.jobsState().jobs.find(o => o.id === ${JSON.stringify(j.id)}), p = (R.pouches || []).find(q => q.id === ${JSON.stringify(p.id)});
    for (const m of (J && R.JR(J).units) || []) if (!m.dead) R.hurtMob(m, 99999, true);
    for (let i = 0; i < 30; i++) __pump(1);
    P.x = p.x + 1; P.z = p.z; P.y = R.groundAt(P.x, P.z); P.hp = 100;
    const before = Object.assign({}, R.inv), e = R.getActions().find(a => a.key === 'E'), label = e && e.label;
    if (e && e.ok) e.run();
    const diff = {}; for (const k in R.inv) if (k !== 'hand' && (R.inv[k] || 0) !== (before[k] || 0)) diff[k] = (R.inv[k] || 0) - (before[k] || 0);
    return { label, diff, left: (R.pouches || []).includes(p) };
  })()`);
  assert.equal(b.label, 'Take');
  assert.equal(b.left, false, 'taken');
  assert.deepEqual(b.diff, Object.assign({}, r.carry.goods, r.kit.tools), 'all of it back');
  assert.deepEqual(errors, []);
});

test('killed by another player: no pouch; all you carried is sent to them by give, and their side takes only what is sound', { timeout: 60000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player, net = R.mp.net; if (!P.alive) R.respawn();
    (${OPEN})([${T2.x} + 40, ${T2.z} + 30, 0, 0.3]);
    const kit = (${KIT})(), n0 = (R.pouches || []).length, sent = [], keep = { a: net.active, t: net.toPeer };
    net.active = true; net.toPeer = (uid, d) => { sent.push([uid, JSON.parse(JSON.stringify(d))]); };
    try { P.lastPvp = { uid: 'u_bran', t: performance.now() }; R.die('You were cut down by Bran of the Vale.'); }
    finally { net.active = keep.a; net.toPeer = keep.t; }
    const dead = (${CARRIED})(), made = (R.pouches || []).length - n0; R.respawn();
    return { kit, sent: sent.filter(s => s[1].t === 'give'), dead, made };
  })()`);
  assert.equal(r.made, 0, 'no pouch is left');
  assert.deepEqual(r.dead.inv, {}, 'nothing left in your hands: ' + JSON.stringify(r.dead.inv));
  assert.equal(r.sent.length, 1, 'one give');
  const [uid, msg] = r.sent[0];
  assert.equal(uid, 'u_bran'); assert.equal(msg.why, 'loot');
  assert.deepEqual(msg.cargo, r.kit.goods, 'every good, the coin, the food and the fish');
  assert.deepEqual(msg.tools, r.kit.tools, 'every tool');
  assert.deepEqual(msg.eggs, r.kit.eggs, 'the egg');
  // on the killer's side: that message, and one a cheat might send
  const k = await page.evaluate(`((msg) => {
    const R = realmstead, net = R.mp.net, inv = R.inv, keep = net.active, clear = () => { for (const k in inv) if (k !== 'hand') inv[k] = 0; R.colony.eggs = []; };
    const recv = d => { net.active = true; try { net.toPeer(R.mp.MY_ID, d); } finally { net.active = keep; } };
    clear(); recv(msg); const got = (${CARRIED})();
    clear(); inv.pickaxe = 2;
    recv({ t: 'give', why: 'loot', cargo: { coins: '1e99', wood: -5, crown: 3, fish: 2.7 }, tools: { pickaxe: 1, sword: 99, hatchet: 'x', crown: 1 }, eggs: [1, 99, -1, 'a', 0.5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3] });
    const odd = (${CARRIED})(); clear();
    return { got, odd };
  })(${JSON.stringify(msg)})`);
  assert.deepEqual(k.got.inv, Object.assign({}, r.kit.goods, r.kit.tools), 'the killer gets it all, fish and tools too');
  assert.deepEqual(k.got.eggs, r.kit.eggs, 'and the egg');
  const o = k.odd;
  assert.ok(o.inv.coins > 0 && o.inv.coins <= 1e6, 'coin is a sane number: ' + o.inv.coins);
  assert.ok(!('wood' in o.inv) && !('crown' in o.inv) && !('hatchet' in o.inv), 'no negative, unknown or nonsense keys: ' + JSON.stringify(o.inv));
  assert.equal(o.inv.fish, 2);
  assert.equal(o.inv.pickaxe, 2, 'a tool is never made worse');
  assert.equal(o.inv.sword, 1, 'nor better than it can be');
  assert.ok(o.eggs.length <= 12 && o.eggs.every(e => Number.isInteger(e) && e >= 0 && e < 5), 'only real eggs: ' + JSON.stringify(o.eggs));
  assert.deepEqual(errors, []);
});

test('risen with nothing, you can still gather by hand and make a first tool', { timeout: 120000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player; if (!P.alive) R.respawn();
    (${KIT})(); R.die('A test.'); R.respawn();
    const bare = (${CARRIED})();
    // the nearest trees and rocks, struck with bare hands until there is enough for a stone hatchet
    const objs = R.objsNear(P.x, P.z, 120).filter(o => o.alive).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
    let blows = 0;
    for (const o of objs) {
      if ((R.inv.wood || 0) >= 8 && (R.inv.stone || 0) >= 4) break;
      for (let k = 0; k < 14 && o.alive; k++) {
        const w0 = R.inv.wood || 0, s0 = R.inv.stone || 0, a = Math.atan2(P.x - o.x, P.z - o.z) || 0.5;
        P.x = o.x + Math.sin(a) * 1.3; P.z = o.z + Math.cos(a) * 1.3; P.y = R.groundAt(P.x, P.z); R.cam.yaw = Math.atan2(o.x - P.x, o.z - P.z); P.cd = 0;
        R.primary(); blows++;
        const dw = (R.inv.wood || 0) - w0, ds = (R.inv.stone || 0) - s0;
        if (!((dw > 0 && (R.inv.wood || 0) < 8) || (ds > 0 && (R.inv.stone || 0) < 4))) break;
      }
    }
    const had = { wood: R.inv.wood || 0, stone: R.inv.stone || 0, hatchet: R.inv.hatchet || 0 };
    R.craftNow('hatchet');
    return { bare, had, blows, hatchet: R.inv.hatchet || 0 };
  })()`);
  assert.deepEqual(r.bare.inv, {}, 'you rose with nothing: ' + JSON.stringify(r.bare.inv));
  assert.equal(r.had.hatchet, 0);
  assert.ok(r.had.wood >= 8 && r.had.stone >= 4, 'wood and stone gathered by hand: ' + JSON.stringify(r.had) + ' in ' + r.blows + ' blows');
  assert.equal(r.hatchet, 1, 'a stone hatchet made');
  assert.deepEqual(errors, []);
});

test('a pouch rests on the ground: its lowest point on the land beneath it, neither floating nor sunk, on level ground and on a slope', { timeout: 90000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player, out = [];
    for (const [lo, hi, dx] of [[0, 0.12, 0], [0.35, 0.8, 1]]) {
      if (!P.alive) R.respawn();
      const at = (${OPEN})([${T2.x} - 60 + dx * 140, ${T2.z} - 80, lo, hi]); if (!at) { out.push({ none: 'ground', lo, hi }); continue; }
      (${KIT})(); const n0 = (R.pouches || []).length; R.die('A test.'); const p = (R.pouches || [])[n0];
      for (let i = 0; i < 12; i++) __pump(1);   // its shape is made as you are near
      out.push(p ? Object.assign({ s: at.s }, (${SEAT})(p.id) || { none: 'shape' }) : { s: at.s, none: 'pouch' });
      R.respawn();
    }
    return out;
  })()`);
  for (const q of r) {
    assert.ok(q && !q.none, 'a pouch drawn: ' + JSON.stringify(q));
    assert.ok(q.lo > -0.035 && q.lo < 0.005, 'its lowest point on the land (slope ' + q.s.toFixed(2) + '): ' + q.lo.toFixed(3) + ' m');
    assert.ok(q.hi > 0.15, 'standing up out of it, not sunk: ' + q.hi.toFixed(3) + ' m');
  }
  assert.deepEqual(errors, []);
});

// (last: it loads the world again)
test('a reload after a death brings nothing back: the save made as you fall, and again as you rise, holds the pouch and your empty hands', { timeout: 300000 }, async () => {
  const r = await page.evaluate(`(() => {
    const R = realmstead, P = R.player; if (!P.alive) R.respawn();
    const at = (${OPEN})([${T1.x} + 20, ${T1.z} + 90, 0, 0.3]); if (!at) return null;
    const kit = (${KIT})(); R.saveGame('auto');   // the last autosave, made with all of it in your hands
    const read = () => JSON.parse(localStorage.getItem('realmstead.auto') || 'null');
    const pick = d => d && { inv: Object.fromEntries(Object.entries(d.inv || {}).filter(([k, v]) => k !== 'hand' && v > 0)), eggs: (d.colony && d.colony.eggs) || [],
      near: ((d.colony && d.colony.pouches) || []).filter(p => Math.hypot(p.x - at.x, p.z - at.z) < 2).map(p => ({ goods: p.goods, tools: p.tools, eggs: p.eggs })), hp: d.player && d.player.hp };
    const s0 = pick(read());
    R.die('A test.'); const s1 = pick(read());
    R.respawn(); const s2 = pick(read());
    return { at, kit, s0, s1, s2 };
  })()`);
  assert.ok(r, 'open ground');
  assert.deepEqual(r.s0.inv, Object.assign({}, r.kit.goods, r.kit.tools), 'the autosave before the death had it all');
  for (const [s, when] of [[r.s1, 'as you fall'], [r.s2, 'as you rise']]) {
    assert.deepEqual(s.inv, {}, 'the save made ' + when + ' holds empty hands: ' + JSON.stringify(s.inv));
    assert.deepEqual(s.eggs, [], 'and no egg in them');
    assert.equal(s.near.length, 1, 'and the pouch where you fell');
    assert.deepEqual(s.near[0], { goods: r.kit.goods, tools: r.kit.tools, eggs: r.kit.eggs }, 'with all of it in it');
    assert.ok(s.hp > 0, 'a living player in it');
  }
  // the reload itself: the world comes back from that save, your hands empty and the pouch there to take
  const l = await page.evaluate(`(() => {
    const R = realmstead, P = R.player; R.loadGame(JSON.parse(localStorage.getItem('realmstead.auto')));
    for (let i = 0; i < 10; i++) __pump(1);
    const dead = (${CARRIED})(), p = (R.pouches || []).find(p => Math.hypot(p.x - ${r.at.x}, p.z - ${r.at.z}) < 2);
    if (!p) return { dead, none: true };
    P.x = p.x + 1; P.z = p.z; P.y = R.groundAt(P.x, P.z); for (let i = 0; i < 12; i++) __pump(1);
    const shown = !!(R.POUCHRT && R.POUCHRT.get(p.id) && R.POUCHRT.get(p.id).mesh);
    const e = R.getActions().find(a => a.key === 'E'); if (e && e.label === 'Take' && e.ok) e.run();
    return { dead, shown, got: (${CARRIED})() };
  })()`);
  assert.deepEqual(l.dead.inv, {}, 'loaded with empty hands');
  assert.ok(!l.none, 'the pouch is there after the load');
  assert.equal(l.shown, true, 'and drawn as you come near');
  assert.deepEqual(l.got.inv, Object.assign({}, r.kit.goods, r.kit.tools), 'taken, all of it back');
  assert.deepEqual(errors, []);
});
