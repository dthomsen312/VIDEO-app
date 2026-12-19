// A fire's guards keep to the land. Round a fire that is not a realm's capital its guards walk a round of six points,
// about fifty metres out, and the round took no notice of water: in a town astride a river (seed 31337, the Dominion's
// river town at 926,-481) its first point lay in the middle of the channel, so the guards were set down in the river and
// walked its flat bed toward the far bank for ever (found by the bots' townsfolk count, "1 in deep water"). A round's
// points now stay on the fire's own dry ground, and no one is set down over deep water.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/guards.test.mjs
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
  // the river town below is the Dominion's on seed 31337 in the world of version 25: version 26 wore the land smooth and
  // its towns stand elsewhere, so the test makes worlds of version 25
  await ctx.addInitScript(() => { window.__gen = 25; });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 31337);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
});
after(async () => { if (browser) await browser.close(); });

// the river town and its fire; where a point across and along its river lies (p across from the river's middle, t along it)
const TOWN = `(() => { const R = realmstead;
  const c = R.cities.filter(c => c.rv24).sort((a, b) => Math.hypot(a.x - 926, a.z + 481) - Math.hypot(b.x - 926, b.z + 481))[0];
  const v = c && c.rv24, t = c && c.t;
  return { c, v, t, AT: (p, s) => [c.x + v.nx * (v.p0 + p) + v.ux * s, c.z + v.nz * (v.p0 + p) + v.uz * s] }; })()`;

test("the guards of a fire astride a river walk their round on its own dry ground, and none of them stands in the river", { timeout: 300000 }, async () => {
  const r = await page.evaluate(`(() => { const R = realmstead, P = R.player, { c, t } = ${TOWN};
    if (!c || Math.hypot(c.x - 926, c.z + 481) > 60 || !t || t.isCapital || !(t.guard > 0)) return { none: true };
    // (the round would cross the river: some of the ring it is laid on lies in water deeper than a soldier will wade)
    let wetRing = 0; for (let a = 0; a < 6.283; a += 0.05) for (const k of [0.44, 0.55]) if (R.groundAt(t.x + Math.cos(a) * t.r * k, t.z + Math.sin(a) * t.r * k) < -1.2) wetRing++;
    P.x = c.anchor.x; P.z = c.anchor.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0;
    R.step(150, 1 / 30);
    const gv = (t.gv || []).filter(m => !m.dead), rounds = gv.filter(m => m.post && m.post.route);
    const f1 = v => Math.round(v * 10) / 10, bad = [];
    for (const m of rounds) for (const q of m.post.route) {
      if (R.groundAt(q.x, q.z) < -0.3) { bad.push('a point of the round in the water at ' + f1(q.x) + ',' + f1(q.z) + ' (' + f1(R.groundAt(q.x, q.z)) + ' m)'); continue; }
      const dx = q.x - t.x, dz = q.z - t.z, L = Math.hypot(dx, dz);
      for (let k = 1; k < L; k += 1) if (R.groundAt(t.x + dx * k / L, t.z + dz * k / L) < -0.3) { bad.push('a point of the round across the water at ' + f1(q.x) + ',' + f1(q.z)); break; } }
    const wet = () => gv.filter(m => !m.dead && R.groundAt(m.x, m.z) < -1.2 && R.deckAt(m.x, m.z) < -1e8 && !(m.y > 0.3)).map(m => f1(m.x) + ',' + f1(m.z) + ' (y ' + f1(m.y) + ')');
    const wet0 = wet(); R.step(900, 1 / 30); const wet1 = wet();
    return { wetRing, guards: gv.length, rounds: rounds.length, bad: bad.slice(0, 4), nBad: bad.length, wet0, wet1 }; })()`);
  assert.ok(!r.none, 'seed 31337 should have the Dominion river town, its fire guarded (not a capital)');
  assert.ok(r.wetRing > 0, 'the ring its guards\' round is laid on should cross the river (else this town tests nothing): ' + JSON.stringify(r));
  assert.ok(r.guards >= 3 && r.rounds >= 1, 'the fire should have guards, some walking a round: ' + JSON.stringify(r));
  assert.equal(r.nBad, 0, 'every point of a round should be on the fire\'s own dry ground: ' + JSON.stringify(r));
  assert.deepEqual(r.wet0, [], 'no guard should stand in the river once they appear: ' + JSON.stringify(r));
  assert.deepEqual(r.wet1, [], 'no guard should stand in the river after thirty seconds of their round: ' + JSON.stringify(r));
});

test("no one is set down over deep water: a soldier or a townsman spawned in a river comes down on dry ground beside it", { timeout: 120000 }, async () => {
  const r = await page.evaluate(`(() => { const R = realmstead, { c, v, t, AT } = ${TOWN}, out = [];
    const [x, z] = AT(0, -20), g0 = R.groundAt(x, z);
    for (const kind of ['soldier', 'villager']) { const m = R.spawnUnit(kind, t.fac, x, z, 'patrol');
      out.push({ kind, g: +R.groundAt(m.x, m.z).toFixed(2), deck: R.deckAt(m.x, m.z) > -1e8, d: +Math.hypot(m.x - x, m.z - z).toFixed(1), y: +m.y.toFixed(2) });
      R.mobs.splice(R.mobs.indexOf(m), 1); }
    // (on dry ground, exactly where asked)
    const a = c.anchor, m = R.spawnUnit('soldier', t.fac, a.x, a.z, 'patrol'), same = m.x === a.x && m.z === a.z; R.mobs.splice(R.mobs.indexOf(m), 1);
    return { g0: +g0.toFixed(2), out, same }; })()`);
  assert.ok(r.g0 < -1.2, 'the middle of the channel should be deep water: ' + JSON.stringify(r));
  for (const o of r.out) {
    assert.ok(o.g >= -0.3 || o.deck, 'a ' + o.kind + ' spawned in the river should come down on dry ground: ' + JSON.stringify(r));
    assert.ok(o.d < 15, 'a ' + o.kind + ' spawned in the river should come down beside it, not far off: ' + JSON.stringify(r));
  }
  assert.ok(r.same, 'a unit spawned on dry ground should stand exactly where it was asked: ' + JSON.stringify(r));
});

test('no page errors', () => { assert.deepEqual(errors, []); });
