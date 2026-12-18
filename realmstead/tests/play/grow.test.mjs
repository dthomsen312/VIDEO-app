// Stairs and bridges while a town grows. Found by the bots on seed 4242: walking hard at a railed stair up a town wall,
// the bot fell 4.2 m straight down from the middle of the stair. Whenever a town anywhere in the land grew, the game
// forgot every stair, wall walk and bridge deck at once, until the realms' walls had been worked out again, which since
// smooth frames is done a few milliseconds a frame: for that time anyone on a stair or a bridge fell through it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/grow.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
});
after(async () => { if (browser) await browser.close(); });

// stand still at a spot (x, z) on something built at height y while a town far off grows, and watch your feet: the lowest
// you came to, from the start of the growing until the realms' walls are whole again and a second more
// (own: the town you stand in is the one that grows)
const STAND = `async (x, z, y, own) => { const R = realmstead, P = R.player; R.INTRO.on = false;
  const far = own ? R.cities.find(c => Math.hypot(c.x - x, c.z - z) < c.R + 8) : R.cities.filter(c => Math.hypot(c.x - x, c.z - z) > c.R + 150).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
  P.x = x; P.z = z; P.y = y; P.vx = P.vz = P.vy = 0; P.grounded = true; R.step(10);
  const settled = +P.y.toFixed(2); let low = P.y, deck = R.deckAt(x, z), frames = 0;
  const look = () => { low = Math.min(low, P.y); deck = Math.min(deck, R.deckAt(x, z)); };
  R.growCity(far);
  while ((R.growJob || R.wallsState().job || R.wallsState().wallsFor !== R.wallsState().v) && frames < 3000) { R.step(1); look(); frames++; }
  for (let i = 0; i < 30; i++) { R.step(1); look(); }
  return { at: [+x.toFixed(1), +z.toFixed(1)], y: +y.toFixed(2), ground: +R.groundAt(x, z).toFixed(2), settled, low: +low.toFixed(2), deck: deck < -1e8 ? 'gone' : +deck.toFixed(2), frames, grew: far.kind }; }`;

test('on a railed stair up a town wall, you stay on it while a town elsewhere grows', async () => {
  const s = await page.evaluate(() => { const R = realmstead;
    for (const c of R.cities) for (const r of (c.ramps || [])) { if (!r.rail || r.flat) continue; const y = (r.y0 + r.y1) / 2;
      if (y - R.groundAt(r.x, r.z) > 2.5) return { x: r.x, z: r.z, y }; }
    return null; });
  assert.ok(s, 'a railed stair at least 2.5 m up in this world');
  const r = await page.evaluate(`(${STAND})(${s.x}, ${s.z}, ${s.y})`);
  assert.ok(Math.abs(r.settled - r.y) < 0.3, 'standing on the stair to begin with: ' + JSON.stringify(r));
  assert.ok(r.low > r.y - 0.3, 'fell from the stair while a town grew: ' + JSON.stringify(r));
});

test('and on a stair of the very town that grows', async () => {
  const s = await page.evaluate(() => { const R = realmstead;
    for (const c of R.cities) for (const r of (c.ramps || [])) { if (!r.rail || r.flat) continue; const y = (r.y0 + r.y1) / 2;
      if (y - R.groundAt(r.x, r.z) > 2.5) return { x: r.x, z: r.z, y }; }
    return null; });
  const r = await page.evaluate(`(${STAND})(${s.x}, ${s.z}, ${s.y}, true)`);
  assert.ok(Math.abs(r.settled - r.y) < 0.3, 'standing on the stair to begin with: ' + JSON.stringify(r));
  assert.ok(r.low > r.y - 0.3, 'fell from the stair while its own town grew: ' + JSON.stringify(r));
});

// (townsfolk and animals find a bridge's deck by deckAt; you, by the deck's own floor)
test('on a bridge, the deck stays underfoot, for you and for the townsfolk, while a town elsewhere grows', async () => {
  const d = await page.evaluate(() => { const R = realmstead;
    for (const L of R.rampGrid.values()) for (const r of L) if (r.deck && r.y0 - R.groundAt(r.x, r.z) > 1) return { x: r.x, z: r.z, y: r.y0 };
    return null; });
  assert.ok(d, 'a bridge over water in this world');
  const r = await page.evaluate(`(${STAND})(${d.x}, ${d.z}, ${d.y})`);
  assert.ok(Math.abs(r.settled - r.y) < 0.3, 'standing on the deck to begin with: ' + JSON.stringify(r));
  assert.ok(r.low > r.y - 0.3, 'fell from the bridge while a town grew: ' + JSON.stringify(r));
  assert.ok(r.deck !== 'gone' && Math.abs(r.deck - r.y) < 0.05, 'the deck was gone from under the townsfolk while a town grew: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
