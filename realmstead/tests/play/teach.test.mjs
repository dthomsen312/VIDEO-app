// Teaching through play (docs/critique/2026-12-17-critic-playthrough.md, F2–F8): the game never takes your next
// click, and each thing is met when it matters.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/teach.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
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
  // the critic's seed, started from the title as a player would
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 993368);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
});
after(async () => { if (browser) await browser.close(); });

// turns the player round until the thing fits ahead of them; how many were built
const PLACE = `(id, tries) => { const R = realmstead, n0 = R.structs.length; for (let a = 0; a < tries && R.structs.length === n0; a++) { R.cam.yaw = a * Math.PI / 8; R.player.build = id; R.tryPlace(id); } return R.structs.length - n0; }`;

// F3: with wood for two torches, placing the first one left build mode on, and the next click at a rock tried to
// place a second torch ("Something is in the way") instead of mining
test('placing a torch puts the build away, so the next click mines again', { timeout: 120000 }, async () => {
  const r = await page.evaluate(src => { const R = realmstead; R.inv.wood = 40; R.inv.stone = 40; const n = (0, eval)('(' + src + ')')('torch', 16); return { n, build: R.player.build, fac: !!R.player.fac }; }, PLACE);
  assert.equal(r.n, 1, 'a torch was placed');
  assert.equal(r.fac, true);
  assert.equal(r.build, null, 'build mode is off after placing');
});

test('a wall stays in hand for the next piece (walls are laid in lines)', { timeout: 120000 }, async () => {
  const r = await page.evaluate(src => { const R = realmstead; R.inv.wood = 60; const n = (0, eval)('(' + src + ')')('wall', 16); return { n, build: R.player.build }; }, PLACE);
  assert.equal(r.n, 1, 'a wall was placed');
  assert.equal(r.build, 'wall');
});

test('holding Shift keeps any build in hand', { timeout: 120000 }, async () => {
  const r = await page.evaluate(src => { const R = realmstead; R.inv.wood = 60; R.inv.stone = 60; R.keys.ShiftLeft = true; const n = (0, eval)('(' + src + ')')('campfire', 16); R.keys.ShiftLeft = false; return { n, build: R.player.build }; }, PLACE);
  assert.equal(r.n, 1, 'a campfire was placed');
  assert.equal(r.build, 'campfire');
  assert.deepEqual(errors, []);
});

// F5: on five of eight seeds the first chest lies in a cave, and its marker pointed at the chest itself: 62 m
// under a mountain on this seed, "walk into this cliff". The marker shows the way in first
test('a chest in a cave is shown by the way in, then by the chest once you are inside', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, G = R.CHAPTERS[0].g.find(g => g.id === 'chest'), home = { x: P.x, z: P.z, y: P.y };
    const c = R.nearChest(900); if (!c) return { none: true };
    const t1 = G.at(), y1 = t1.y !== undefined ? t1.y : R.groundAt(t1.x, t1.z);
    const out = { cave: c.k[0] === 'c', chestDepth: +(R.groundAt(c.x, c.z) - c.y).toFixed(1), depth1: +(R.groundAt(t1.x, t1.z) - y1).toFixed(1), far1: Math.round(Math.hypot(t1.x - P.x, t1.z - P.z)) };
    P.x = c.x + 1.5; P.z = c.z; P.y = c.y + 0.1;   // in the cave, a step from the chest
    const t2 = G.at(); out.onChest2 = !!t2 && Math.hypot(t2.x - c.x, t2.z - c.z) < 0.5;
    Object.assign(P, home);
    return out;
  });
  assert.equal(r.none, undefined, 'there is a chest to find');
  assert.equal(r.cave, true, 'on this seed the nearest chest is in a cave');
  assert.ok(r.chestDepth > 10, 'and it lies deep under the hill (' + r.chestDepth + ' m)');
  assert.ok(r.depth1 < 3, 'from outside, the marker stands on open ground at the way in, not inside the hill (' + r.depth1 + ' m under)');
  assert.equal(r.onChest2, true, 'inside the cave the marker is on the chest');
});

// F4: food runs out about 12 minutes in (starving kills in 100 s) and the first night falls about 5 minutes in, but
// berries were goal 6 of 7. The path now meets food third, right after the first fire
test('the path meets food right after the first fire', { timeout: 60000 }, async () => {
  const ids = await page.evaluate(() => realmstead.CHAPTERS[0].g.map(g => g.id));
  assert.deepEqual(ids.slice(0, 3), ['wood', 'torch', 'berries']);
  assert.equal(ids.length, 7, 'nothing is lost from the first chapter');
});

// F6: the open road began with "Make an ally" (no marker, odds of 5–19%, gifts at 15 coins each), and "Get paid" had
// no marker for a hunt job. The road now starts at the town, its board and a job, so you have coins before diplomacy,
// and a hunt job's marker stands on the nearest animal of the kind wanted
test('the open road starts at the town; making an ally comes once you have earned coins', { timeout: 60000 }, async () => {
  const ids = await page.evaluate(() => realmstead.CHAPTERS.find(C => C.n === 'The open road').g.map(g => g.id));
  assert.deepEqual(ids.slice(0, 4), ['town', 'job', 'paid', 'ally']);
  assert.equal(ids.length, 7, 'nothing is lost from the chapter');
});

test("a hunt job's marker is on the nearest animal of the kind wanted", { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, S = R.jobsState(), G = R.CHAPTERS.find(C => C.n === 'The open road').g.find(g => g.id === 'paid'), P = R.player;
    const kind = 'boar', saved = S.jobs.slice();
    R.spawnAnimal(kind, P.x + 24, P.z + 6);   // (a boar out in the open, as a hunt job wants)
    S.jobs.length = 0; S.jobs.push({ id: 'jtest', kind: 'hunt', what: kind, n: 3, got: 0, city: 0, exp: 9999, title: 'Hunt 3' });
    let t = null; try { t = G.at(); } finally { S.jobs.length = 0; S.jobs.push(...saved); }
    let best = null, bd = 1e12; for (const m of R.mobs) { if (m.dead || m.tamed || m.kind !== kind) continue; const d = (m.x - P.x) ** 2 + (m.z - P.z) ** 2; if (d < bd) { bd = d; best = m; } }
    return { kind, marked: !!t, onNearest: !!t && t === best };
  });
  assert.equal(r.marked, true, 'the marker shows (it was missing for hunt jobs)');
  assert.equal(r.onNearest, true, 'on the nearest ' + r.kind);
});
