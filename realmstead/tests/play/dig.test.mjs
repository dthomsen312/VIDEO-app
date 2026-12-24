// Digging (the owner, 20 December: "when I dig the ground, I need you to make sure that the grass that's touching that
// ground breaks as well. Otherwise, it just gets left floating there when the floor has gone or the dirt has been dug
// away. Also want you to make it a little bit easier for somebody to be able to dig upwards in order to dig themselves
// out of the hole that they put themselves in").
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/dig.test.mjs
// (any static server for a build will do; URL says where it is)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { HELP } from './dighelp.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, SPOTS;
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
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000);
  for (let i = 0; i < 60; i++) { if (!await page.evaluate(() => { __pump(20, 33); return realmstead.INTRO.on; })) break; }
  // lay the roads now (they reshape the land) so the ground dug in is final
  for (let i = 0; i < 60; i++) {
    const left = await page.evaluate(() => { const R = realmstead, t = performance.now(); while (performance.now() - t < 2500 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); return R.roadQueue.length || !R.roadsSmoothed; });
    if (!left) break;
  }
  await page.evaluate(`(${HELP})()`);
  SPOTS = await page.evaluate(() => __D.spots(13, 30));
});
after(async () => { if (browser) await browser.close(); });

test('the setting: open flat meadow to dig in near the start', () => {
  assert.ok(SPOTS.length >= 13, 'spots found: ' + SPOTS.length);
});

test('grass, flowers and plants round a fresh pit stand on its dug floor or are gone, at once and later', { timeout: 300000 }, async () => {
  const r = await page.evaluate(sp => {
    const R = realmstead, P = R.player, D = __D;
    D.put(sp.x, sp.z); D.settle(400);
    const before = D.things(sp.x, sp.z, 7);
    R.give('shovel', 1); P.sel = 4; P.dig = 'dig';
    const after = [];
    // a scoop in front of you, then two digs straight down: a pit and its rim
    for (const pitch of [0.6, 1.25, 1.25]) {
      R.cam.pitch = pitch; R.cam.yaw = 0; R.step(2, 1 / 60); P.cd = 0; R.digAim(false);
      R.step(2, 1 / 60);
      const L = D.things(sp.x, sp.z, 7);
      after.push({ pitch, n: L.length, off: D.offFloor(L).slice(0, 8), offN: D.offFloor(L).length, dug: D.onDug(L).slice(0, 8), dugN: D.onDug(L).length });
      for (let i = 0; i < 30; i++) R.step(1, 1 / 30);
    }
    // the land rebuilt round it, its ground cover made again and the thick grass looked over in full (563 cells a pass
    // at 40 a frame): still nothing in the air or on dug ground
    D.put(sp.x + 9, sp.z + 9); for (let i = 0; i < 650; i++) __pump(1, 33);
    const L = D.things(sp.x, sp.z, 7);
    return { before: before.length, after, later: { n: L.length, off: D.offFloor(L).slice(0, 8), offN: D.offFloor(L).length, dug: D.onDug(L).slice(0, 8), dugN: D.onDug(L).length }, edits: R.edits.size };
  }, SPOTS[0]);
  assert.ok(r.before > 100 && r.edits > 0, 'a meadow with grass to dig in, and the digs went in: ' + JSON.stringify({ before: r.before, edits: r.edits }));
  for (const a of r.after) {
    assert.equal(a.offN, 0, `right after a dig (pitch ${a.pitch}) ${a.offN} things stand off the dug floor: ${JSON.stringify(a.off)}`);
    assert.equal(a.dugN, 0, `right after a dig (pitch ${a.pitch}) ${a.dugN} things stand on ground that was dug away: ${JSON.stringify(a.dug)}`);
  }
  assert.equal(r.later.offN, 0, `later ${r.later.offN} things stand off the dug floor: ${JSON.stringify(r.later.off)}`);
  assert.equal(r.later.dugN, 0, `later ${r.later.dugN} things stand on ground that was dug away: ${JSON.stringify(r.later.dug)}`);
});

test('the faces of a hole are bare earth, not grass, however shallow', { timeout: 120000 }, async () => {
  const r = await page.evaluate(sp => {
    const R = realmstead, P = R.player, D = __D;
    D.put(sp.x, sp.z); D.settle(400);
    R.give('shovel', 1); P.sel = 4; P.dig = 'dig';
    R.cam.pitch = 0.6; R.cam.yaw = 0; R.step(2, 1 / 60); P.cd = 0; R.digAim(false);
    D.settle(200);
    const bad = [], seen = { dug: 0, shallow: 0 };
    for (let cx = Math.floor((sp.x - 8) / 48); cx <= Math.floor((sp.x + 8) / 48); cx++) for (let cz = Math.floor((sp.z - 8) / 48); cz <= Math.floor((sp.z + 8) / 48); cz++) {
      const c = R.chunkAt(cx, cz); if (!c.terrain || c.terrainDirty) continue;
      const p = c.terrain.geometry.attributes.position.array;
      for (let f = 0; f < c.nf; f++) {
        const x = (p[f * 9] + p[f * 9 + 3] + p[f * 9 + 6]) / 3, y = (p[f * 9 + 1] + p[f * 9 + 4] + p[f * 9 + 7]) / 3, z = (p[f * 9 + 2] + p[f * 9 + 5] + p[f * 9 + 8]) / 3;
        if (Math.hypot(x - sp.x, z - sp.z) > 8 || !R.featAt(x, z)) continue;
        const dug = D.nat(x, z) - y; if (Math.abs(dug) <= 0.12) continue;
        seen.dug++; if (Math.abs(dug) < 0.6) seen.shallow++;
        if (c.info[f * 6 + 5] !== 2) bad.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, 'dug ' + Math.round(dug * 100) / 100, 'kind ' + c.info[f * 6 + 5]]);
      }
    }
    return { seen, bad: bad.length, eg: bad.slice(0, 8) };
  }, SPOTS[1]);
  assert.ok(r.seen.dug > 10 && r.seen.shallow > 0, 'the dig made faces off the land, some shallow: ' + JSON.stringify(r.seen));
  assert.equal(r.bad, 0, `${r.bad} of ${r.seen.dug} faces of the hole are drawn as grass or rock, not earth: ${JSON.stringify(r.eg)}`);
});

test('looking up from the bottom of a pit, the shovel aims up the wall', { timeout: 120000 }, async () => {
  const r = await page.evaluate(sp => {
    const R = realmstead, P = R.player, D = __D, b = D.pit(sp, 3);
    D.put(b.bx, b.bz, b.by); R.cam.pitch = -0.25; R.cam.yaw = Math.PI; R.step(3, 1 / 30);
    const a = R.aimRay(5.5); if (!a) return { depth: b.depth, hit: null };
    const dx = a.x - a.px, dy = a.y - a.py, dz = a.z - a.pz;
    return { depth: b.depth, up: Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI, above: a.y - P.y };
  }, SPOTS[2]);
  assert.ok(r.depth >= 3, 'a pit 3 m deep: ' + JSON.stringify(r));
  assert.ok(r.up >= 12, `the aim rises only ${r.up && r.up.toFixed(1)} degrees with the camera looking up as far as it goes (${JSON.stringify(r)})`);
  assert.ok(r.above > 0.5, 'it meets the wall above your knees: ' + JSON.stringify(r));
});

// From the bottom of a pit 3 m deep that walking alone does not leave, looking up at a wall and digging (the shovel's
// stroke, R.primary) then walking on gets you out on the land within four strokes; at 30 and at 60 frames a second, four
// ways round (two along the land's grid and two across it)
const WAYS = [[Math.PI, 30], [Math.PI / 4 * 3, 60], [Math.PI * 1.5, 60], [Math.PI / 4 * 7, 30], [Math.PI, 60], [Math.PI / 4 * 3, 30], [Math.PI * 1.5, 30], [Math.PI / 4 * 7, 60]];
for (const [n, [yaw, fps]] of WAYS.entries()) test(`from the bottom of a 3 m pit you dig your way out toward a wall (${Math.round(yaw * 180 / Math.PI)} degrees, ${fps} fps)`, { timeout: 120000 }, async () => {
  const r = await page.evaluate(([sp, yaw, fps]) => {
    const R = realmstead, P = R.player, D = __D, b = D.pit(sp, 3);
    const alone = D.walk(b, yaw, 4, fps);
    D.put(b.bx, b.bz, b.by); R.step(3, 1 / fps);
    const e0 = R.inv.earth || 0; let strokes = 0;
    for (; strokes < 4 && !D.out(b); strokes++) {
      R.cam.yaw = yaw; R.cam.pitch = -0.25; R.step(2, 1 / fps);
      P.cd = 0; R.primary();
      // (walking on until out, then stopping: walked on for seconds, you can leave the pit and end on lower land far off)
      R.keys.KeyW = true; for (let i = 0; i < 2.5 * fps && !D.out(b); i++) { R.cam.yaw = yaw; R.step(1, 1 / fps); } R.keys.KeyW = false;
    }
    if (!D.out(b)) { R.keys.KeyW = true; for (let i = 0; i < 3 * fps && !D.out(b); i++) { R.cam.yaw = yaw; R.step(1, 1 / fps); } R.keys.KeyW = false; }
    return { depth: Math.round(b.depth * 100) / 100, alone, strokes, out: D.out(b), y: Math.round((P.y - b.by) * 100) / 100, d: Math.round(Math.hypot(P.x - b.bx, P.z - b.bz) * 100) / 100, earth: (R.inv.earth || 0) - e0 };
  }, [SPOTS[3 + n], yaw, fps]);
  assert.ok(r.depth >= 3, 'a pit at least 3 m deep: ' + JSON.stringify(r));
  assert.ok(!r.alone.out, 'walking alone gets out of this pit, so it shows nothing: ' + JSON.stringify(r));
  assert.ok(r.out, 'still in the pit after four strokes and a walk: ' + JSON.stringify(r));
  assert.ok(r.earth > 0, 'the digging gave earth: ' + JSON.stringify(r));
});

test('climbing out of a dug pit goes the same at 30 and at 120 frames a second', { timeout: 180000 }, async () => {
  const r = await page.evaluate(sp => {
    const D = __D, b = D.pit(sp, 3), out = [];
    for (let k = 0; k < 8; k++) { const yaw = k * Math.PI / 4, a = D.walk(b, yaw, 4, 30), c = D.walk(b, yaw, 4, 120); out.push({ deg: k * 45, a, c }); }
    return { depth: b.depth, out };
  }, SPOTS[11]);
  assert.ok(r.depth >= 3, 'a pit 3 m deep: ' + r.depth);
  const differ = r.out.filter(o => o.a.out !== o.c.out || Math.abs(o.a.y - o.c.y) > 0.5);
  assert.deepEqual(differ, [], 'ways out of the pit that differ between 30 and 120 fps (out, height risen, distance): ' + JSON.stringify(differ));
});

test('a plant harvested beside a pit and then dug under does not regrow in the air', { timeout: 120000 }, async () => {
  const r = await page.evaluate(sp => {
    const R = realmstead, P = R.player, D = __D, PLANTS = [5, 9, 14];   // a berry bush, flax, wheat
    // the nearest plant on open flat ground
    let o = null;
    for (let rr = 20; rr < 400 && !o; rr += 20) o = R.objsNear(sp.x, sp.z, rr).filter(q => PLANTS.includes(q.t) && !R.featAt(q.x, q.z) && R.slopeAt(q.x, q.z) < 0.2 && !R.onRoad(q.x, q.z, 1) && !R.cityOf(q.x, q.z, 6) && !R.structs.some(s => Math.hypot(s.x - q.x, s.z - q.z) < 12)).sort((a, b) => Math.hypot(a.x - sp.x, a.z - sp.z) - Math.hypot(b.x - sp.x, b.z - sp.z))[0] || null;
    if (!o) return { found: false };
    D.put(o.x + 1.5, o.z); R.step(3, 1 / 30);
    P.sel = 0; let n = 0; while (o.alive && n++ < 20) R.gather(o);
    const harvested = !o.alive && !o.cleared, y0 = o.y;
    // the ground under it dug away (a dig beside it reaching under it)
    const out = R.carve(o.x + 0.8, o.y - 0.6, o.z, 1.9, false);
    const floor = R.floorAt(o.x, o.y + 0.5, o.z);
    // away from it, past the time it grows back
    D.put(o.x + 30, o.z); R.step(3, 1 / 30);
    R.setTime(Math.max(R.time, (o.respawnAt || R.time) + 0.01)); for (let i = 0; i < 90; i++) R.step(1, 1 / 30);
    const f2 = R.floorAt(o.x, o.y + 0.5, o.z);
    return { found: true, t: o.t, harvested, dug: out.length, drop: Math.round((y0 - floor) * 100) / 100, alive: o.alive, cleared: !!o.cleared, off: Math.round((o.y - f2) * 100) / 100 };
  }, SPOTS[12]);
  assert.ok(r.found && r.harvested && r.dug > 0 && r.drop > 0.5, 'a plant harvested and the ground under it dug more than half a metre: ' + JSON.stringify(r));
  assert.ok(!r.alive || Math.abs(r.off) < 0.08, 'it grew back in the air over the dug spot: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// trees, rocks and logs are not grass: dug a little round them, they move down with the ground and stand on it; they
// fall only when the ground under them is dug far (0.8 m, the drop that has always felled a thing standing on ground)
test('a tree beside a dig moves down with the ground, and falls only when dug far under', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, s = R.spawn, r2 = v => Math.round(v * 100) / 100;
    const floor = o => R.floorAt(o.x, R.groundAt(o.x, o.z) + 0.5, o.z), drop = o => __D.nat(o.x, o.z) - floor(o);
    const trees = R.objsNear(s.x, s.z, 160).filter(o => o.alive && [1, 2, 6].includes(o.t) && !R.featAt(o.x, o.z) && R.slopeAt(o.x, o.z) < 0.3 && !R.cityOf(o.x, o.z, 10) && R.groundAt(o.x, o.z) > 3)
      .sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z));
    for (const o of trees.slice(0, 16)) {
      for (const d of [2.8, 2.4, 2.0, 1.6]) {
        const g = R.groundAt(o.x, o.z); R.carve(o.x + d, g - 0.4, o.z, 1.9, false);
        const dr = drop(o);
        if (dr < 0.08) continue;
        if (dr > 0.7) break;
        // dug a little under it: it stands, on the floor
        const a = { t: o.t, dug: r2(dr), alive: o.alive, off: r2(o.y - floor(o)) };
        // then dug far under it: it falls
        for (let k = 0; k < 3 && drop(o) <= 0.8; k++) R.carve(o.x, R.groundAt(o.x, o.z) - 0.8 - k * 0.8, o.z, 1.9, false);
        return { ...a, far: r2(drop(o)), fell: !o.alive };
      }
    }
    return null;
  });
  assert.ok(r, 'a tree near the start dug a little under by a dig beside it');
  assert.ok(r.alive && Math.abs(r.off) <= 0.08, `a tree dug ${r.dug} m under by a dig beside it should stand on the floor: ${JSON.stringify(r)}`);
  assert.ok(r.far > 0.8 && r.fell, `a tree dug ${r.far} m under should fall: ${JSON.stringify(r)}`);
});
