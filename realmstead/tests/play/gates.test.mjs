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

// Found by the bots on seed 31337: the tour came round the Ashen Dominion's wall to its south gate, turned in, and stopped
// dead 2 m short of the gateway against nothing to be seen. A tower stands astride the wall walk with a passage through it,
// walled at its sides up at the walk; those side walls had a top and no bottom, so they stood from the ground up, and
// their ends stood out past the round tower's foot (0.8 m at a gate tower): unseen corners at the foot of every tower.
test('at the foot of a town\'s towers nothing unseen stands: on open ground just outside a tower\'s round wall nothing stops you', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, out = []; let tried = 0, towers = 0;
    const near = (w, x, z, m) => { if (w.post) return Math.hypot(x - w.x, z - w.z) < w.pr + m; const dx = x - w.x, dz = z - w.z, c = Math.cos(w.rot || 0), s = Math.sin(w.rot || 0), lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < (w.hx || 1.25) + m && Math.abs(lz) < (w.hz || 0.42) + m; };
    for (const c of R.cities) { if (!c.wtowers) continue;
      for (const t of c.wtowers) { if (t.top === undefined) continue; towers++;   // (the towers astride the walk; a square town's corner bastions stand clear of it)
        for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, x = t.x + Math.cos(a) * (t.r + 0.5), z = t.z + Math.sin(a) * (t.r + 0.5), y = R.groundAt(x, z);
          if (y < 0.3) continue;   // (in water)
          // where a stretch of wall, another tower, a gate or a home stands, a walker is rightly stopped: only open ground is tried
          const L = R.cityColsAt(x, z) || [];
          if (L.some(w => (w.seg || w.gate || w.house || (w.post && Math.hypot(w.x - t.x, w.z - t.z) > 0.5)) && near(w, x, z, 0.5))) continue;
          tried++;
          const e = { x, z, y, r: 0.42, kind: 'nav' }; R.pushOut(e, false);
          const moved = Math.hypot(e.x - x, e.z - z);
          if (moved > 0.02) { const w = e.blockedWall; out.push({ town: c.kind, at: [+x.toFixed(1), +z.toFixed(1)], moved: +moved.toFixed(2), by: w ? { hx: w.hx, hz: w.hz, post: !!w.post, top: w.hi !== undefined ? +(w.hi - y).toFixed(1) : null, bottom: w.lo !== undefined ? +(w.lo - y).toFixed(1) : null } : null }); }
        } } }
    return { towers, tried, n: out.length, out: out.slice(0, 6) };
  });
  assert.ok(r.towers >= 8 && r.tried >= 100, 'towers, and points tried round them: ' + JSON.stringify(r));
  assert.equal(r.n, 0, 'points on open ground just outside a tower where a walker on the ground was pushed away (of ' + r.tried + ' round ' + r.towers + ' towers): ' + JSON.stringify(r.out));
  assert.deepEqual(errors, []);
});

// The same corner as the bots met it: coming along the outside of the wall, a walker turns in at a gateway close by the gate
// tower's foot (1.7 m from the tower's middle, where the tour stood) for a point far inside, as the tour's next point was
// (150 m in): nearly square on. Against the unseen corner it stopped dead; past the round tower it slides on into the gateway.
const TURNS = `() => { const R = realmstead, P = R.player, out = [];
  for (const c of R.cities.filter(c => c.K.wallH && c.t && c.t.fac && c.t.fac !== P.fac && c.gates.some(g => !g.ring)).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 3)) {
    const g = c.gates.filter(g => !g.ring).sort((a, b) => Math.hypot(a.x - c.anchor.x, a.z - c.anchor.z) - Math.hypot(b.x - c.anchor.x, b.z - c.anchor.z))[0];
    const ox = Math.cos(g.a), oz = Math.sin(g.a), tx = -oz, tz = ox, at = (u, v) => ({ x: g.x + tx * u + ox * v, z: g.z + tz * u + oz * v });
    for (const t of c.wtowers.filter(t => t.r > 2.2 && Math.hypot(t.x - g.x, t.z - g.z) < 9)) {
      const s = (t.x - g.x) * tx + (t.z - g.z) * tz, sg = Math.sign(s);   // how far along from the gateway's middle the tower stands, and on which side
      out.push({ i: R.cities.indexOf(c), kind: c.kind, fac: c.t.fac, tower: [Math.round(t.x), Math.round(t.z)], g: { x: g.x, z: g.z, a: g.a }, from: at(s - sg * 1.7, 4), to: at(s - sg * 3.4, -150) }); } }
  return out; }`;
// walk at it for six seconds as an ally of the town's realm (as the tour visits: its gate stands open): how far past the
// gateway did you get? (metres inside the line of the gate; outside it is less than nothing)
const TURN = `async (c, from, to, g) => { const R = realmstead, P = R.player, K = R.keys, k = P.fac < c.t.fac ? P.fac + '|' + c.t.fac : c.t.fac + '|' + P.fac, had = R.pacts[k]; R.pacts[k] = 1;
  try { P.x = from.x; P.z = from.z; P.y = R.groundAt(from.x, from.z) + 0.1; P.vx = P.vz = P.vy = 0; R.step(5);
    K.KeyW = true; for (let i = 0; i < 180; i++) { R.cam.yaw = Math.atan2(to.x - P.x, to.z - P.z); R.step(1); } K.KeyW = false; R.step(5);
    return -+((P.x - g.x) * Math.cos(g.a) + (P.z - g.z) * Math.sin(g.a)).toFixed(1); } finally { if (had) R.pacts[k] = had; else delete R.pacts[k]; } }`;

test('turning in at a gateway close by its tower\'s foot, you are not stopped dead', async () => {
  const T = await page.evaluate(`(${TURNS})()`);
  assert.ok(T.length >= 4, 'gate towers by the gates of walled towns: ' + JSON.stringify(T));
  for (const t of T) {
    const inside = await page.evaluate(`(${TURN})(realmstead.cities[${t.i}], ${JSON.stringify(t.from)}, ${JSON.stringify(t.to)}, ${JSON.stringify(t.g)})`);
    // (unhindered a walker is 32 m past the gate in six seconds; against the unseen corner it stood 2.7 m outside it, or got 3 m in)
    assert.ok(inside > 20, 'turning in at the gateway by the tower at ' + t.tower + ' of the ' + t.kind + ' of ' + t.fac + ': ' + inside + ' m past the gate in six seconds');
  }
  assert.deepEqual(errors, []);
});
