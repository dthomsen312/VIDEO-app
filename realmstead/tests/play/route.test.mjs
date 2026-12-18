// The bots' long walks. Found by the bots on seed 4242: a walk to The Golden Fox that set off in the heart of The Ashen
// Dominion, the great city, went straight back across it from one of its road ends to another, through its homes and
// walls; the walker stalled, was set down further on, sometimes on top of the city wall, and stalled again: "could not
// reach The Golden Fox: stuck repeatedly". A walk now leaves a town by the gate that faces the way it is going, and
// crosses a town on the way by its streets.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/route.test.mjs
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

test('a long walk from the heart of a great city leaves by a gate, through no home or wall, and goes the whole way on foot', async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    for (let k = 0; k < 400 && (R.roadQueue.length || !R.roadsSmoothed); k++) R.processRoads(60);
    R.innScan && R.innScan();
    const inn = R.INNS.find(n => /Golden Fox/.test(n.name)); if (!inn) return { err: 'no Golden Fox in this world' };
    const st = inn.stations[0];
    const c = R.cities.filter(c => c.kind === 'empire').sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0];
    if (!c) return { err: 'no great city in this world' };
    P.x = c.anchor.x; P.z = c.anchor.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; R.step(3, 1 / 30);
    // the way the walker means to go, looked at a step at a time inside the city: through any of its homes or walls?
    const inBox = (px, pz, o, hx, hz, rot) => { const dx = px - o.x, dz = pz - o.z, cc = Math.cos(rot), s = Math.sin(rot); return Math.abs(dx * cc - dz * s) <= hx && Math.abs(dx * s + dz * cc) <= hz; };
    const pts = R.bots.route(st.x, st.z), through = [];
    let px = P.x, pz = P.z;
    for (const q of pts) { const L = Math.hypot(q.x - px, q.z - pz);
      for (let k = 0; k <= L; k += 0.5) { const x = px + (q.x - px) * k / L, z = pz + (q.z - pz) * k / L; if (Math.hypot(x - c.x, z - c.z) > c.R + 6) continue;
        const o = (R.cityColsAt(x, z) || []).find(o => o.city === c && (o.house || o.wall) && !o.gate && !o.door && !o.post && o.hx > 0.3 && o.hz > 0.3 && inBox(x, z, o, o.hx - 0.25, o.hz - 0.25, o.rot));
        if (o) { through.push([Math.round(x), Math.round(z), o.house ? 'home' : 'wall']); break; } }
      px = q.x; pz = q.z; }
    const w = await R.bots.goTo(st.x, st.z, { label: 'to the Fox', r: 1.4, timeout: 200 });
    return { city: c.kind, R: c.R, far: Math.round(Math.hypot(c.anchor.x - st.x, c.anchor.z - st.z)), through, w };
  });
  assert.ok(!r.err, r.err);
  assert.ok(r.far > 2 * r.R, 'the inn is well beyond the city: ' + JSON.stringify(r));
  assert.deepEqual(r.through, [], 'where the way runs through the city\'s homes or walls: ' + JSON.stringify(r));
  assert.ok(r.w.ok, 'the walk arrives: ' + JSON.stringify(r.w));
  assert.equal(r.w.skips, 0, 'times the walker was stuck and set down further on: ' + JSON.stringify(r.w));
  assert.deepEqual(errors, []);
});
