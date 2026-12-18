// Your squads' orders by the water. Hold, lock shields and fall back lay a line out round you, so many paces to each side and
// behind, and each place was moved off anything solid but never out of the water: on a shore, half the line's places lay in
// water deeper than a soldier will wade, and those men stood jostling at its edge (found by the bots' drill on seed 993368,
// which had no open field near and drilled on a shore). A place in the water is now moved onto the land, toward you.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/squads.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 993368);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  // a realm of your own (only a ruler commands troops): a fire lit where the world began
  await page.evaluate(() => { const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); } P.build = null; });
});
after(async () => { if (browser) await browser.close(); });

// a beach out in the country, with nothing standing on it: dry, level land on one side of you, and a few paces behind you
// the sand runs gently down into water too deep to wade
const SHORE = `() => { const R = realmstead, P = R.spawn, g = R.groundAt;
  for (let r = 30; r < 900; r += 10) for (let a = 0; a < 6.283; a += 6 / r) {
    const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, h = g(x, z);
    if (h < 0.6 || h > 3 || R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 40)) continue;
    for (let b = 0; b < 6.283; b += 0.3927) { const bx = Math.cos(b), bz = Math.sin(b); let ok = true;
      for (const k of [7, 9, 11, 13, 15, 17, 19]) if (g(x + bx * k, z + bz * k) > -1.4) { ok = false; break; }
      if (ok) for (const k of [1, 2, 3, 4, 5]) if (R.slopeAt(x + bx * k, z + bz * k) > 0.6) { ok = false; break; }   // a beach, not a bank
      if (ok) for (const k of [2, 4, 6, 8, 10]) { const s = [x - bx * k, z - bz * k]; if (g(...s) < 0.4 || R.slopeAt(...s) > 0.25) { ok = false; break; } }
      if (ok) for (const k of [-4, -2, 2, 4]) { if (g(x - bz * k, z + bx * k) < 0.3) { ok = false; break; } }
      if (ok) for (let dx = -6; dx <= 6 && ok; dx += 1.5) for (let dz = -6; dz <= 6 && ok; dz += 1.5) { const px = x + dx, pz = z + dz, ph = g(px, pz); if (ph > -0.3 && !R.navStep(px, pz, ph)) ok = false; }   // nothing solid on it
      if (ok) return { x, z, face: Math.atan2(-bx, -bz), h: +h.toFixed(2) }; } }
  return null; }`;

// stand there with your host, give the order, and wait: where are their places, and how many stand in them?
const DRILL = `(s, order) => { const R = realmstead, P = R.player, C = R.colony;
  P.x = s.x; P.z = s.z; P.y = R.groundAt(s.x, s.z) + 0.05; P.vx = P.vz = P.vy = 0; P.face = s.face; P.hp = 100;
  const mine = () => R.mobs.filter(m => m.myTroop && !m.dead);
  if (mine().length < 12) { C.army = 12; C.archers = 4; R.step(200); }
  // (they gather round you as they follow: a pace or two behind, on the dry beach)
  mine().forEach((m, i) => { const fx = Math.sin(s.face), fz = Math.cos(s.face), side = (i % 6 - 2.5) * 1.5; let back = 1 + Math.floor(i / 6);
    while (back > -3 && R.groundAt(P.x - fx * back + fz * side, P.z - fz * back - fx * side) < 0.3) back -= 0.5;
    m.x = P.x - fx * back + fz * side; m.z = P.z - fz * back - fx * side; m.y = R.groundAt(m.x, m.z); m.stuck = 0; m.nav = null; m.via = null; });
  R.issueOrder('follow', 'all'); R.step(20); P.face = s.face;
  R.issueOrder(order, 'all'); R.step(240);
  R.squadIndex(); const L = mine().map(m => ({ m, g: R.squadGoal(m) })).filter(q => q.g);
  const wet = L.filter(q => R.groundAt(q.g.x, q.g.z) < -1.0 && R.deckAt(q.g.x, q.g.z) < -1e8).map(q => [Math.round(q.g.x), Math.round(q.g.z), +R.groundAt(q.g.x, q.g.z).toFixed(1)]);
  const at = L.filter(q => Math.hypot(q.g.x - q.m.x, q.g.z - q.m.z) < 2.5).length;
  const off = L.filter(q => Math.hypot(q.g.x - q.m.x, q.g.z - q.m.z) >= 2.5).map(q => ({ d: +Math.hypot(q.g.x - q.m.x, q.g.z - q.m.z).toFixed(1), at: [+(q.m.x - s.x).toFixed(1), +(q.m.z - s.z).toFixed(1), +R.groundAt(q.m.x, q.m.z).toFixed(1)], g: [+(q.g.x - s.x).toFixed(1), +(q.g.z - s.z).toFixed(1), +R.groundAt(q.g.x, q.g.z).toFixed(1)], arch: !!q.m.archer, ord: q.m.order, foe: !!(q.m.enemy && !q.m.enemy.dead), rout: !!q.m.rout, stuck: +(q.m.stuck || 0).toFixed(1) }));
  return { n: L.length, troops: mine().length, wet, inPlace: L.length ? +(at / L.length).toFixed(2) : 0, off }; }`;

for (const order of ['hold', 'shield', 'fallback']) {
  test('ordered to ' + order + ' on a shore, every place in the line is on land, and the men stand in them', async () => {
    const s = await page.evaluate(`(${SHORE})()`);
    assert.ok(s, 'a shore near the start of this world');
    const d = await page.evaluate(`(${DRILL})(${JSON.stringify(s)}, '${order}')`);
    assert.ok(d.troops >= 10, 'troops came: ' + JSON.stringify(d));
    assert.deepEqual(d.wet, [], order + ': places in water deeper than a soldier wades (at ' + JSON.stringify(s) + ')');
    assert.ok(d.inPlace >= 0.75, order + ': only ' + Math.round(d.inPlace * 100) + '% stand in their places (at ' + JSON.stringify(s) + '): ' + JSON.stringify(d.off));
  });
}

// following you with the water at your back: your ranks would stand out in it, and now form in front of you instead
test('following you on a beach with the water at your back, no one wades out into it', async () => {
  const s = await page.evaluate(`(${SHORE})()`);
  const d = await page.evaluate(`(s => { const R = realmstead, P = R.player;
    P.x = s.x; P.z = s.z; P.y = R.groundAt(s.x, s.z) + 0.05; P.vx = P.vz = P.vy = 0; P.face = s.face;
    const mine = R.mobs.filter(m => m.myTroop && !m.dead);
    mine.forEach((m, i) => { m.x = P.x + Math.sin(s.face) * 3 + (i % 4 - 1.5) * 1.5; m.z = P.z + Math.cos(s.face) * 3 + (Math.floor(i / 4) - 1) * 1.5; m.y = R.groundAt(m.x, m.z); m.stuck = 0; m.nav = null; m.via = null; });
    R.issueOrder('follow', 'all'); P.face = s.face; let worst = 0, wet = 0;
    for (let f = 0; f < 180; f++) { R.step(1); if (f > 90) for (const m of mine) { const g = R.groundAt(m.x, m.z); if (g < -0.3 && R.deckAt(m.x, m.z) < -1e8) { wet++; worst = Math.min(worst, g); } } }
    return { n: mine.length, wet, worst: +worst.toFixed(2) }; })(${JSON.stringify(s)})`);
  assert.ok(d.n >= 10, 'troops: ' + JSON.stringify(d));
  assert.equal(d.wet, 0, 'your ranks waded out to ' + d.worst + ' m (at ' + JSON.stringify(s) + ')');
});

// someone left out in deep water (shoved off a rock, or set down there) walks back to the shore, not stands there for good
test('a soldier left in water deeper than he wades walks back out to his place on the shore', async () => {
  const s = await page.evaluate(`(${SHORE})()`);
  const d = await page.evaluate(`(s => { const R = realmstead, P = R.player;
    P.x = s.x; P.z = s.z; P.y = R.groundAt(s.x, s.z) + 0.05; P.vx = P.vz = P.vy = 0; P.face = s.face;
    const mine = R.mobs.filter(m => m.myTroop && !m.dead), m = mine.find(m => !m.archer), bx = -Math.sin(s.face), bz = -Math.cos(s.face);
    m.x = P.x + bx * 10; m.z = P.z + bz * 10; m.y = Math.max(-0.9, R.groundAt(m.x, m.z)); m.stuck = 0; m.nav = null; m.via = null; const g0 = R.groundAt(m.x, m.z);
    R.issueOrder('hold', 'all'); R.step(300);
    return { g0: +g0.toFixed(2), g: +R.groundAt(m.x, m.z).toFixed(2), off: +Math.hypot(m.x - P.x, m.z - P.z).toFixed(1) }; })(${JSON.stringify(s)})`);
  assert.ok(d.g0 < -1.3, 'set down in deep water: ' + JSON.stringify(d));
  assert.ok(d.g > -0.3, 'still out in the water: ' + JSON.stringify(d));
});

// ...but someone standing on a deck over deep water has dry boards under him, however deep the water below: he does not step
// off its edge into it, not even toward shallower water (where he stands is the deck's height, not the riverbed's). A bridge's
// parapets stop anyone at its sides; this deck, laid on the water off the beach for the test, has none.
test('someone on a deck over deep water does not step off its edge into the water, man or beast', async () => {
  const s = await page.evaluate(`(${SHORE})()`);
  const d = await page.evaluate(`(s => { const R = realmstead, bx = -Math.sin(s.face), bz = -Math.cos(s.face), WG = 8;
    const cx = s.x + bx * 15, cz = s.z + bz * 15, deck = { x: cx, z: cz, rot: 0, hx: 1.5, hz: 1.5, y0: 0.6, y1: 0.6, flat: true, deck: 1 }, lists = [];
    for (let x = cx - 2; x <= cx + 2; x += 1) for (let z = cz - 2; z <= cz + 2; z += 1) { const k = (Math.floor(x / WG) + 5000) * 10007 + (Math.floor(z / WG) + 5000);
      if (!R.rampGrid.has(k)) R.rampGrid.set(k, []); const L = R.rampGrid.get(k); if (!lists.includes(L)) { lists.push(L); L.push(deck); } }
    const out = { laid: R.deckAt(cx, cz) > -1e8, under: +R.groundAt(cx, cz).toFixed(2) };
    try {
      // toward the beach: the water shallows, but stays too deep to wade for some way
      const tx = s.x + bx * 9, tz = s.z + bz * 9; out.toward = +R.groundAt(tx, tz).toFixed(2);
      const walk = m => { m.x = cx; m.z = cz; m.y = 0.6; m.stuck = 0; m.nav = null; m.via = null;
        for (let f = 0; f < 90; f++) R.moveMob(m, tx, tz, 3, 1 / 30);
        const r = { deck: R.deckAt(m.x, m.z) > -1e8, ground: +R.groundAt(m.x, m.z).toFixed(2), from: +Math.hypot(m.x - cx, m.z - cz).toFixed(1) }; m.dead = true; return r; };
      out.man = walk(R.spawnUnit('soldier', 'outlaws', cx, cz, 'guard', {}));
      R.spawnAnimal('sheep', cx, cz); out.beast = walk(R.mobs[R.mobs.length - 1]);
    } finally { for (const L of lists) L.splice(L.indexOf(deck), 1); }
    return out; })(${JSON.stringify(s)})`);
  assert.ok(d.laid && d.under < -1.3 && d.toward < -1.3, 'a deck laid over deep water, deep water toward the beach: ' + JSON.stringify(d));
  assert.ok(d.man.deck || d.man.ground > -0.3, 'the man stepped off the deck into the water: ' + JSON.stringify(d));
  assert.ok(d.beast.deck || d.beast.ground > -0.3, 'the sheep stepped off the deck into the water: ' + JSON.stringify(d));
});

test('no page errors', () => { assert.deepEqual(errors, []); });
