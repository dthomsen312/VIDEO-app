// The gates of a realm you are not sworn to. The owner's rule (28 Nov): sworn to one realm, you cannot go past the first
// ring of another's town; its gate shuts every time you come near. But a sworn stranger can find themselves inside such a
// town (the coach sets you down in the town you ride to, a boat at its landing stage, a town of yours may be taken while
// you are in it), and the gate shut on them both ways: there was no walking out. A gate keeps strangers out; it lets
// anyone out.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/gates.test.mjs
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
  // a realm of your own: a fire lit where the world began
  await page.evaluate(() => { const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); } P.build = null; });
});
after(async () => { if (browser) await browser.close(); });

// walk straight at a point for six seconds, from a spot by a town's gate in its outer wall: how near did you come?
const WALK = `async (c, from, to) => { const R = realmstead, P = R.player, K = R.keys;
  P.x = from.x; P.z = from.z; P.y = R.groundAt(from.x, from.z) + 0.1; P.vx = P.vz = P.vy = 0; R.step(5);
  K.KeyW = true; for (let i = 0; i < 180; i++) { R.cam.yaw = Math.atan2(to.x - P.x, to.z - P.z); R.step(1); } K.KeyW = false; R.step(5);
  return +Math.hypot(P.x - to.x, P.z - to.z).toFixed(1); }`;
const TOWNS = `() => { const R = realmstead, P = R.player;
  return R.cities.filter(c => c.K.wallH && c.t && c.t.fac && c.t.fac !== P.fac && c.gates.some(g => !g.ring)).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 3).map(c => {
    const g = c.gates.filter(g => !g.ring).sort((a, b) => Math.hypot(a.x - c.anchor.x, a.z - c.anchor.z) - Math.hypot(b.x - c.anchor.x, b.z - c.anchor.z))[0];
    return { i: R.cities.indexOf(c), kind: c.kind, fac: c.t.fac, gate: [Math.round(g.x), Math.round(g.z)], ins: { x: g.x - Math.cos(g.a) * 8, z: g.z - Math.sin(g.a) * 8 }, outs: { x: g.x + Math.cos(g.a) * 12, z: g.z + Math.sin(g.a) * 12 } }; }); }`;

test('sworn to your own realm, you walk out of another realm\'s walled town by its gate', async () => {
  const T = await page.evaluate(`(${TOWNS})()`);
  assert.ok(T.length >= 2, 'walled towns of other realms in this world: ' + JSON.stringify(T));
  for (const t of T) {
    const left = await page.evaluate(`(${WALK})(realmstead.cities[${t.i}], ${JSON.stringify(t.ins)}, ${JSON.stringify(t.outs)})`);
    assert.ok(left < 3, 'could not walk out of the ' + t.kind + ' of ' + t.fac + ' by its gate at ' + t.gate + ' (still ' + left + ' m from the road outside)');
  }
});

test('and its gate still shuts on you as you come in', async () => {
  const T = await page.evaluate(`(${TOWNS})()`);
  for (const t of T) {
    const left = await page.evaluate(`(${WALK})(realmstead.cities[${t.i}], ${JSON.stringify(t.outs)}, ${JSON.stringify(t.ins)})`);
    assert.ok(left > 7, 'walked into the ' + t.kind + ' of ' + t.fac + ' by its gate at ' + t.gate + ' (' + left + ' m from the street inside)');
  }
  assert.deepEqual(errors, []);
});
