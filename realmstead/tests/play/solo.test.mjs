// Single player stays as it was: the game's own playtests pass, and a save has nothing of the shared world in it.
// Run: python3 build.py, serve public/ (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test realmstead/tests/play/solo.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady } from '../online/harness.mjs';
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
});
after(async () => { if (browser) await browser.close(); });

test("the game's own playtests pass (spawn, shop, roads, layout, save)", { timeout: 900000 }, async () => {
  const rep = await page.evaluate(() => realmstead.bots.run({ seed: 4242, tests: ['spawn', 'shop', 'roads', 'layout', 'save'] }));
  const bad = rep.results.filter(r => !r.ok).map(r => r.test + ': ' + r.info);
  assert.deepEqual(bad, [], 'failed: ' + bad.join(' | '));
  assert.ok(rep.total >= 5, 'ran ' + rep.total);
});

test('recruiting fills your own host, and a save has no shared-world pool in it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, m = R.mp, c = R.colony;
    if (!R.player.fac) m.foundRealm();
    const before = c.army || 0;
    m.recruit(5, false, {});
    const d = JSON.parse(JSON.stringify(m.serialize())), mine = d.factions.find(f => f.id === R.player.fac);
    return { before, after: c.army, tp: !!mine && 'tp' in mine, hasF: !!mine };
  });
  assert.equal(r.after, r.before + 5);
  assert.equal(r.hasF, true);
  assert.equal(r.tp, false);
  assert.deepEqual(errors, []);
});

// a town is laid out again whenever it grows a stage: it then has one of each thing in its yards and outskirts, not
// another copy laid over the last (found 17 Dec: every stage added a whole second set, drawn on top of the first)
test('a town laid out again keeps one of each yard piece', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.newWorld(2024);
    return R.cities.map(c => { const a = c.outsk.length, d = c.decor.length; R.cityLayout(c); R.cityLayout(c); return [c.kind, a, c.outsk.length, d, c.decor.length]; });
  });
  for (const [kind, a, b, d, e] of r) { assert.equal(b, a, kind + ': ' + a + ' pieces became ' + b); assert.equal(e, d, kind + ': ' + d + ' lamps and trees became ' + e); }
  assert.ok(r.some(q => q[1] > 0), 'no town had any pieces to check');
  assert.deepEqual(errors, []);
});

// (ported from tests/save-load.txt) a world saved and loaded again is the same world: towns, houses, gates, roads,
// the caves within 1.2 km, and the ground around spawn to within 5 cm (a town's level is kept to the centimetre)
test('a saved world loads back the same', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead;
    const roadsDone = () => { const t = performance.now(); while (performance.now() - t < 120000 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); };
    const SIG = () => {
      let h = 0; const add = v => { h = (h * 31 + Math.round(v * 100)) | 0; }; const out = {};
      out.cities = R.cities.map(c => [c.kind, c.houses.length, c.gates.length, c.cols.length, c.nodes.length, c.outsk.length]);
      h = 0; for (const c of R.cities) for (const q of c.houses) { add(q.x); add(q.z); add(q.ry); add(q.w); add(q.fl); } out.houses = h;
      h = 0; for (const c of R.cities) for (const q of c.gates) { add(q.x); add(q.z); } out.gates = h;
      out.roads = [R.roads.length, R.roads.reduce((s, r) => s + r.pts.length, 0)];
      const G = []; for (let i = 0; i < 9000; i++) { const x = R.spawn.x + Math.cos(i * 2.4) * (i * .17), z = R.spawn.z + Math.sin(i * 2.4) * (i * .17); G.push(R.groundAt(x, z)); }
      for (let x = -1200; x <= 1200; x += 190) for (let z = -1200; z <= 1200; z += 190) R.ensureReg(R.spawn.x + x, R.spawn.z + z);
      const F = R.features.filter(f => f.deep && Math.hypot(f.mouth.x - R.spawn.x, f.mouth.z - R.spawn.z) < 1200).map(f => f.id + ':' + f.S.length + ':' + f.ores.length).sort();
      out.caves = [F.length, F.join(' ').length];
      return { sig: JSON.stringify(out), G };
    };
    R.newWorld(909); roadsDone(); const a = SIG();
    const SV = JSON.parse(JSON.stringify(R.serialize())); R.newWorld(5); R.loadGame(SV); roadsDone(); const b = SIG();
    let n = 0, most = 0; for (let i = 0; i < a.G.length; i++) { const d = Math.abs(a.G[i] - b.G[i]); if (d > 0.05) n++; most = Math.max(most, d); }
    return { a: a.sig, b: b.sig, ground: 'differs at ' + n + ' of ' + a.G.length + ', most ' + most.toFixed(2) + ' m', n };
  });
  assert.equal(r.b, r.a);
  assert.equal(r.n, 0, 'ground ' + r.ground);
  assert.deepEqual(errors, []);
});
