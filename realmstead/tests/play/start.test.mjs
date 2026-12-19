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
  // (909, 0, 100, 7 and 5 began on a mountainside; 4242 and 993368 did not; in 90210 a realm's village stood 111 m
  // from the start, too near for a town of the player's own to grow beside it)
  for (const S of [909, 0, 100, 7, 5, 4242, 993368, 90210]) {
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

// Most players light their first fire a little way from where they start, by the trees they cut (the bots light theirs
// about 22 m off). A town grows round a Town Square only where no other town stands within the two towns' reach and 20 m
// more, so the realms' towns of a new world keep that far, and 40 m more, from the start: a fire lit anywhere within
// 40 m of it has room for a town of its own (bots, 18 Dec, seed 90210: "no town grew round your Town Square").
test('no realm\'s town of a new world stands so near the start that a fire lit 40 m from it could grow no town', { timeout: 900000 }, async () => {
  const near = await page.evaluate(seeds => {
    const R = realmstead, out = [];
    for (const S of seeds) {
      R.newWorld(S); const sp = R.spawn, reach = R.cityK('town').R + 20 + 40;
      for (const c of R.cities) { const d = Math.hypot(c.x - sp.x, c.z - sp.z); if (d < c.R + reach) out.push({ S, kind: c.kind, d: Math.round(d), need: c.R + reach }); }
    }
    return out;
  }, [90210, 909, 0, 100, 7, 5, 4242, 993368, 20261218, 555, 1, 2, 3, 47, 2024]);
  assert.deepEqual(near, []);
  assert.deepEqual(errors, []);
});

// the bots' own fire on 90210: lit by the trees they cut, 22 m from the start, on ground with room for a town
test('the bots\' fire on 90210, lit 22 m from the start, grows a town', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    // (the bots lit it at (596,-972) in the world of version 25; version 26's land differs, so it is lit 22 m from
    // the start, the first way round whose ground has room for a village and where a torch can stand: the case is a
    // realm's town crowding the fire, not the lie of the land)
    const R = realmstead; R.newWorld(90210); const P = R.player, sp = { x: R.spawn.x, z: R.spawn.z };
    R.give('wood', 20); const n0 = R.towers.length; R.cam.pitch = 0.5;
    for (let j = 0; j < 8 && R.towers.length === n0; j++) {
      if (!R.roomForVillage(sp.x + Math.cos(j * Math.PI / 4) * 22, sp.z + Math.sin(j * Math.PI / 4) * 22)) continue;
      P.x = sp.x + Math.cos(j * Math.PI / 4) * 22; P.z = sp.z + Math.sin(j * Math.PI / 4) * 22; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
      P.build = 'torch'; for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    }
    P.build = null;
    const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return { lit: false };
    while (t.tier < 3) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    return { lit: true, town: !!t.city, kind: t.city ? t.city.kind : null, from: Math.round(Math.hypot(t.x - R.spawn.x, t.z - R.spawn.z)), note: t.noTownNote || null };
  });
  assert.equal(r.lit, true);
  assert.equal(r.town, true, JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// A realm whose capital has grown founds new towns in its lands, a game day or more apart, clear of every fire and of
// where the player stands. A fire of yours with no town yet needs more room than that: from a Town Square a town grows
// round it only with no other town within the two towns' reach and 20 m more. Over forty days of growth in six worlds,
// one realm's new town landed 114 m from such a fire (seed 555, day 30), and that fire could never have grown a town.
test('a realm founds no new town so near a fire of yours that it could never grow a town of its own', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.newWorld(555); const P = R.player;
    const sp = { x: R.spawn.x, z: R.spawn.z }; P.x = sp.x; P.z = sp.z; P.y = R.groundAt(sp.x, sp.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return { lit: false };
    P.x += 2000; P.z += 2000;   // (away, gathering or visiting, as a player is)
    // each realm's capital, grown enough to found a town, aims its first try at points round the fire
    const reach = R.cityK('town').R + 20, K = R.cityK('town'), rnd = Math.random, out = []; let aimed = 0;
    for (const cap of R.towers.filter(c => c.isCapital && c.fac !== P.fac)) {
      const f = R.factions.find(f => f.id === cap.fac); cap.tier = Math.max(cap.tier, 14);
      for (let k = 0; k < 12; k++) {
        const ax = t.x + Math.cos(k * Math.PI / 6) * 140, az = t.z + Math.sin(k * Math.PI / 6) * 140;
        const base = (cap.city ? cap.city.R : 60) + K.R + 320, dd = Math.hypot(ax - cap.x, az - cap.z); if (dd < base || dd > base + 420) continue;
        const a = (Math.atan2(az - cap.z, ax - cap.x) + 2 * Math.PI) % (2 * Math.PI), seq = [a / 6.283, (dd - base) / 420]; let i = 0; aimed++;
        const n = R.cities.length; Math.random = () => i < seq.length ? seq[i++] : rnd();
        try { R.foundTown(f, cap); } finally { Math.random = rnd; }
        for (const c of R.cities.slice(n)) { const d = Math.hypot(c.x - t.x, c.z - t.z); out.push({ fac: cap.fac, kind: c.kind, d: Math.round(d), crowd: d < c.R + reach }); }
      }
    }
    return { lit: true, aimed, founded: out, crowding: out.filter(o => o.crowd) };
  });
  assert.equal(r.lit, true);
  assert.ok(r.aimed > 0, 'no capital could aim at the fire: ' + JSON.stringify(r));
  assert.deepEqual(r.crowding, [], JSON.stringify(r.founded));
  assert.deepEqual(errors, []);
});

test('a world whose start already had room for a village begins where it did', { timeout: 300000 }, async () => {
  // (the start points of these seeds before 18 Dec: the tests and the critic's notes are written about these worlds)
  // (version 26 wore the land smooth, and the land it made gives seeds 2, 3, 47 and 993368 other starts: -275.07,-1352.31,
  // -367.5,474.28, 1674.33,137.9 and 0,0 before)
  const WAS = { 4242: [-73.58, -655.89], 993368: [-131.37, -123.06], 1: [111.84, -43.5], 2024: [438.01, 571.44], 47: [1603.49, 230.69], 2: [-106.13, -1315.73], 3: [-202.96, 564.63] };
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
