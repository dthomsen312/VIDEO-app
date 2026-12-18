// Where a new world begins. A realm grows from its first fire, and most players light it near where they start; from
// a Town Square up a town grows round that fire, but only on land with room for one. On about a third of seeds the
// start lay on a mountainside, and a fire lit there could never grow a town (the bots, 18 Dec: "no town grew round
// your Town Square (ground too steep or crowded)"). A new world now begins where a village could grow; worlds that
// already began on such land begin exactly where they did, and the start of a saved world is saved with it.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/start.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
});
after(async () => { if (browser) await browser.close(); });

test('a torch lit where a new world begins grows a village round it once it is a Town Square', { timeout: 900000 }, async () => {
  const out = [];
  // (909, 0, 100, 7 and 5 began on a mountainside; 4242 and 993368 did not)
  for (const S of [909, 0, 100, 7, 5, 4242, 993368]) {
    out.push(await page.evaluate(async S => {
      const R = realmstead; R.newWorld(S); const P = R.player;   // (a new world has a new player)
      // as a player does it: a torch from the build, set down just in front, at the start
      const sp = { x: R.spawn.x, z: R.spawn.z }; P.x = sp.x; P.z = sp.z; P.y = R.groundAt(sp.x, sp.z); P.vx = P.vz = P.vy = 0;
      R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
      for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
      P.build = null;
      const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return { S, lit: false };
      // raised, as its costs are met, to a Town Square
      while (t.tier < 3) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
      return { S, lit: true, town: !!t.city, kind: t.city ? t.city.kind : null, at: [Math.round(t.x), Math.round(t.z)] };
    }, S));
  }
  const bad = out.filter(o => !o.lit || !o.town);
  assert.deepEqual(bad, [], 'a fire lit at the start grew no town: ' + JSON.stringify(out));
  assert.deepEqual(errors, []);
});

test('a world whose start already had room for a village begins where it did', { timeout: 300000 }, async () => {
  // (the start points of these seeds before 18 Dec: the tests and the critic's notes are written about these worlds)
  const WAS = { 4242: [-73.58, -655.89], 993368: [0, 0], 1: [111.84, -43.5], 2024: [438.01, 571.44], 47: [1674.33, 137.9], 2: [-275.07, -1352.31], 3: [-367.5, 474.28] };
  const now = await page.evaluate(seeds => { const o = {}; for (const S of seeds) { realmstead.newWorld(S); o[S] = [realmstead.spawn.x, realmstead.spawn.z]; } return o; }, Object.keys(WAS).map(Number));
  assert.deepEqual(now, WAS);
  assert.deepEqual(errors, []);
});

test('a saved world begins where it began, whatever a new one of its seed would do', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.newWorld(4242);
    // a world begun elsewhere (as one saved before 18 Dec might have been): its save keeps its start
    const SV = JSON.parse(JSON.stringify(R.serialize())); SV.spawn = { x: SV.spawn.x + 37.5, z: SV.spawn.z - 12.25 };
    R.newWorld(5); R.loadGame(SV); return { want: SV.spawn, got: { x: R.spawn.x, z: R.spawn.z } };
  });
  assert.deepEqual(r.got, r.want);
  assert.deepEqual(errors, []);
});
