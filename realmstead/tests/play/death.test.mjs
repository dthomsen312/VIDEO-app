// Dying and rising again. Found by two friends at war for eight minutes: one of them rose at the fire nearest where
// they fell, which was the fire the other's soldiers stood round, and was cut down again within seconds, fifteen
// times in three minutes. You now rise at the nearest of your fires with no enemy soldiers at it.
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
