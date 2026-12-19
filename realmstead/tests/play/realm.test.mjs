// Your realm's wall and your own town. Found by the bots, three seeds in four: in the town round their own Town Square
// they could not get through some doors or up some stairs, with "realm wall" beside them. The fire had burned low over
// the ten minutes of the run, and its claim, and the tall wall on the claim's edge, had shrunk through the town's homes.
// A fire burning low still gives up land, but never its own town.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/realm.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  // a fire lit where the world began, raised to stage 11: a town of some fifty homes round it
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 11) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; R.step(3, 1 / 30);
    return { tier: t.tier, town: !!t.city, homes: t.city ? t.city.houses.filter(h => h.kind === 'house').length : 0, r: t.r };
  });
});
after(async () => { if (browser) await browser.close(); });

// the fire burned down to a share of what it holds; the realm's walls as they then stand: homes the wall runs through,
// homes whose doorway (a step and a half out from the door) the wall stands in, and places where it runs into the
// town's own wall or its towers
const BURN = `(f, t) => { const R = realmstead, c = (t = t || window.__fire).city;
  t.fuel = R.TIERS[t.tier].cap * f; R.step(3, 1 / 30); R.rebuildWalls();
  const walls = new Set(); for (const L of R.wallsState().grid.values()) for (const w of L) if (w.wall) walls.add(w);
  const inBox = (px, pz, o, hx, hz, rot) => { const dx = px - o.x, dz = pz - o.z, cc = Math.cos(rot), s = Math.sin(rot); return Math.abs(dx * cc - dz * s) <= hx && Math.abs(dx * s + dz * cc) <= hz; };
  const cut = [], blocked = [];
  for (const h of c.houses.filter(h => h.kind === 'house')) {
    const cs = Math.cos(h.ry), sn = Math.sin(h.ry), door = { x: h.x + (h.doorX || 0) * cs + (h.d / 2 + 1.3) * sn, z: h.z - (h.doorX || 0) * sn + (h.d / 2 + 1.3) * cs };
    let hit = false, blk = false;
    for (const w of walls) { if (Math.hypot(w.x - h.x, w.z - h.z) > 30) continue;
      for (let k = -4; k <= 4 && !hit; k++) if (inBox(w.x + Math.cos(w.rot) * w.hx * k / 4, w.z - Math.sin(w.rot) * w.hx * k / 4, h, h.w / 2, h.d / 2, h.ry)) hit = true;
      if (inBox(door.x, door.z, w, w.hx + 0.6, w.hz + 0.6, w.rot)) blk = true; }
    if (hit) cut.push([Math.round(h.x), Math.round(h.z)]); if (blk) blocked.push([Math.round(h.x), Math.round(h.z)]);
  }
  const into = [];
  for (const w of walls) { if (Math.hypot(w.x - c.x, w.z - c.z) > c.R * 1.5 + 20) continue;
    for (let k = -4; k <= 4; k++) { const px = w.x + Math.cos(w.rot) * w.hx * k / 4, pz = w.z - Math.sin(w.rot) * w.hx * k / 4;
      if ((R.cityColsAt(px, pz) || []).some(o => o.wall && o.city === c && (o.post ? Math.hypot(px - o.x, pz - o.z) < (o.pr || 0.55) : inBox(px, pz, o, o.hx, o.hz, o.rot)))) { into.push([Math.round(px), Math.round(pz)]); break; } } }
  return { f, r: +t.r.toFixed(1), cut, blocked, into }; }`;

test('the setting: a town of your own round a fire at stage 11', () => {
  assert.ok(T && T.tier === 11 && T.town, 'a town at stage 11: ' + JSON.stringify(T));
  assert.ok(T.homes >= 30, 'homes: ' + T.homes);
});

test('as your fire burns low its claim shrinks, but the realm wall never runs through your town', async () => {
  const full = await page.evaluate(`(${BURN})(1)`);
  assert.deepEqual([full.cut, full.blocked, full.into], [[], [], []], 'at a full fire: ' + JSON.stringify(full));
  for (const f of [0.12, 0.06, 0.02]) {
    const b = await page.evaluate(`(${BURN})(${f})`);
    assert.ok(b.r < full.r, 'the claim still shrinks as the fire burns low: ' + JSON.stringify([full.r, b.r]));
    assert.deepEqual(b.cut, [], 'homes the realm wall runs through at ' + f * 100 + '% fuel: ' + JSON.stringify(b));
    assert.deepEqual(b.blocked, [], 'doorways the realm wall stands in at ' + f * 100 + '% fuel: ' + JSON.stringify(b));
    assert.deepEqual(b.into, [], 'places the realm wall runs into the town\'s own wall at ' + f * 100 + '% fuel: ' + JSON.stringify(b));
  }
  await page.evaluate(`(${BURN})(1)`);
  assert.deepEqual(errors, []);
});

// the Order of the Pale Sun lays its towns out on a square grid, whose corners reach past the town's round size
test('nor through a square-built town, or into its wall, as its fire burns low', async () => {
  const has = await page.evaluate(() => { const c = realmstead.cities.find(c => c.grid && c.t && c.t.fac && c.houses.some(h => h.kind === 'house')); window.__grid = c ? c.t : null; return c ? { kind: c.kind, R: c.R, gS: c.gS, fac: c.t.fac } : null; });
  assert.ok(has, 'a square-built town with a fire of its own in this world');
  const full = await page.evaluate(`(${BURN})(1, window.__grid)`);
  assert.deepEqual([full.cut, full.blocked, full.into], [[], [], []], 'at a full fire: ' + JSON.stringify(full));
  for (const f of [0.12, 0.02]) {
    const b = await page.evaluate(`(${BURN})(${f}, window.__grid)`);
    assert.deepEqual(b.cut, [], 'homes the realm wall runs through at ' + f * 100 + '% fuel: ' + JSON.stringify([has, b]));
    assert.deepEqual(b.blocked, [], 'doorways the realm wall stands in at ' + f * 100 + '% fuel: ' + JSON.stringify([has, b]));
    assert.deepEqual(b.into, [], 'places the realm wall runs into the town\'s own wall at ' + f * 100 + '% fuel: ' + JSON.stringify([has, b]));
  }
  await page.evaluate(`(${BURN})(1, window.__grid)`);
  assert.deepEqual(errors, []);
});

// Found by the bots on seed 31337: walking to an inn, the bot stood stuck between a farm the Ashen Dominion had built and
// the Dominion's realm wall. A realm set a new building anywhere its claim reached, up to 3 m short of its edge, but a farm
// reaches 10.7 m from its middle and the tall wall stands 1.1 m inside the edge: asked for a farm's place, the realms'
// own picker set a third of them across their wall. A realm's new buildings stand clear of its wall.
test('a realm sets its new buildings clear of its realm wall: no wall runs through a farm, a market or a forge', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.rebuildWalls();
    const walls = [], seen = new Set(); for (const L of R.wallsState().grid.values()) for (const w of L) if (w.wall && w.fac && w.fac !== P.fac && !seen.has(w)) { seen.add(w); walls.push(w); }
    // each building's ground, as it is drawn (its width and depth, turned to face where it faces)
    const SIZE = { farm: [13, 17], market: [9.5, 4.5], forge: [6.5, 6], sawmill: [8, 6], kiln: [5.5, 5.5], school: [8, 7] };
    const across = (s, type) => { const [W, D] = SIZE[type], f = s.extra.face || 0, cf = Math.cos(f), sf = Math.sin(f);
      for (const w of walls) { if (Math.hypot(w.x - s.x, w.z - s.z) > Math.hypot(W, D) / 2 + w.hx + 1) continue;
        const c = Math.cos(w.rot), sn = Math.sin(w.rot);
        for (let lx = -w.hx; lx <= w.hx + 1e-6; lx += 0.5) for (const lz of [-w.hz, 0, w.hz]) {
          const dx = w.x + lx * c + lz * sn - s.x, dz = w.z - lx * sn + lz * c - s.z;
          if (Math.abs(dx * cf - dz * sf) <= W / 2 && Math.abs(dx * sf + dz * cf) <= D / 2) return [Math.round(w.x), Math.round(w.z)]; } }
      return null; };
    const facs = [...new Set(walls.map(w => w.fac))], out = [], per = {}; let sites = 0;
    for (const fac of facs) for (const type of Object.keys(SIZE)) for (let k = 0; k < 30; k++) {
      const s = R.aiSite({ id: fac }, type); if (!s) continue; sites++; per[fac + ' ' + type] = (per[fac + ' ' + type] || 0) + 1;
      const hit = across(s, type); if (hit) out.push({ fac, type, at: [Math.round(s.x), Math.round(s.z)], wall: hit }); }
    return { facs, walls: walls.length, sites, per, n: out.length, out: out.slice(0, 6) };
  });
  assert.ok(r.facs.length >= 2 && r.sites >= 200, 'realms with walls, and places their picker found: ' + JSON.stringify(r));
  assert.equal(r.n, 0, 'new buildings a realm wall runs through (of ' + r.sites + ' places picked): ' + JSON.stringify(r.out));
  assert.deepEqual(errors, []);
});

// Found by the bots on seed 27182: a save and load lost a fire ("fires 62→61"). Loading takes down whatever of a realm's own
// stands in the way of its town's walls (absorbStructs: within 3 m and the building's reach of the town's edge), as a town
// that grows over it does; a realm set its new buildings from 4 m past its town's edge, so a lumber camp, a hut or a market
// reached over the wall's line and was gone after a load (seed 27182: ten such after the bots' run).
test('what a realm builds stays through a save and load: none of it stands where its own town would take it down', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, WORK = ['farm', 'market', 'forge', 'sawmill', 'kiln', 'lumber', 'mine', 'claypit'];
    const facs = [...new Set(R.towers.filter(t => t.fac && t.r > 0 && t.fac !== P.fac).map(t => t.fac))], placed = [];
    const ids0 = new Set(R.structs.map(s => s.id));
    for (const fac of facs) for (const type of [...WORK, 'hut']) for (let k = 0; k < 12; k++) {
      const s = R.aiSite({ id: fac }, type); if (!s) continue;
      const b = R.mp.addStruct(type, s.x, s.z, Object.assign(type === 'hut' ? { fac } : { fac, workers: [] }, s.extra)); if (b) placed.push({ id: b.id, type, fac, x: Math.round(s.x), z: Math.round(s.z) }); }
    const save = JSON.parse(JSON.stringify(R.serialize())); R.loadGame(save);
    const now = new Set(R.structs.map(s => s.id)), lost = placed.filter(p => !now.has(p.id)), before = [...ids0].filter(id => !now.has(id)).length;
    return { facs, placed: placed.length, lost: lost.length, some: lost.slice(0, 8), lostOfBefore: before };
  });
  assert.ok(r.facs.length >= 2 && r.placed >= 100, 'realms and the buildings they set down: ' + JSON.stringify(r));
  assert.equal(r.lost, 0, 'buildings a save and load took down (of ' + r.placed + '): ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// The bots' save test said only "fires 62→61" (seed 27182) and counted after ten more ticks of play, so what was lost, and
// whether the load took it, was never known. It now names whatever the load itself took down, and the town in whose way it stood
test("the bots' save test names what a load took down, and the town it stood in the way of", async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, c = R.cities.find(c => c.t && c.t.fac && c.t.fac !== P.fac && !c.grid && c.kind === 'village');
    const at = (a, d) => ({ x: c.x + Math.cos(a) * d, z: c.z + Math.sin(a) * d });
    const p1 = at(1.1, c.R + 2), p2 = at(1.6, c.R + 2);
    const t = R.mp.addStruct('tower', p1.x, p1.z, { fac: c.t.fac, tier: 0, noClear: true });
    const m = R.mp.addStruct('market', p2.x, p2.z, { fac: c.t.fac, workers: [], noClear: true });
    const rep = await R.bots.run({ tests: ['save'], fresh: false });
    const s = rep.results.find(x => x.test === 'save');
    const c2 = R.cities.find(o => Math.hypot(o.x - c.x, o.z - c.z) < 1);   // the town as the load made it again
    return { id: t.id, mid: m.id, town: R.townName(c2), ok: s.ok, info: s.info };
  });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.match(r.info, new RegExp('fire #' + r.id + '\\b'), JSON.stringify(r));
  assert.match(r.info, new RegExp('market #' + r.mid + '\\b'), JSON.stringify(r));
  assert.ok(r.info.includes(r.town), JSON.stringify(r));
  assert.deepEqual(errors, []);
});
