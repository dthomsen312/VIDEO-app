// Bridges where the roads cross water (the owner, 19 December: "add little wooden and cobblestone bridges over
// waterways where there's a path that intersects through the water"). A road crossed a river on a bank of earth raised
// across it, a dam the river stopped at. Now each crossing of a river or a pond, away from the towns (whose own bridges
// stand in their streets), is a bridge of timber or of stone: one walks over it dry from bank to bank, the river runs on
// under it, and one swims under it.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/bridges.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady, sleep } from '../online/harness.mjs';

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
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => { __pump(5); if (realmstead.INTRO) realmstead.INTRO.on = false; });
});
after(async () => { if (browser) await browser.close(); });

// seed 4242 (world version 26): its roads cross rivers a dozen times, 8 to 31 m of water each
test('each crossing of a river by a road is a bridge: walked over dry, the river running on under it, swum under', { timeout: 900000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, rep = await R.bots.run({ seed: 4242, tests: ['roads'] }), verdict = rep.results[0], P = R.player;
    // every stretch of a road over water (the land under it more than 0.15 m under the water's face) of 3 to 40 m,
    // outside the towns and the 12 m round them, measured a metre at a time along the road
    const near = (x, z) => R.cities.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 12), runs = [];
    for (const rd of R.roads) { if (rd.mtn) continue; const Q = rd.pts; let cur = null;
      for (let k = 0; k < Q.length - 1; k++) { const [ax, az] = Q[k], [bx, bz] = Q[k + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n;
          if (R.heightAt(x, z) < -0.15) { if (!cur) cur = { a: [x, z], len: 0, rd, k, end: k === 0 && s === 0 }; cur.len += L / n; cur.b = [x, z]; }
          else if (cur) { runs.push(cur); cur = null; } } }
      if (cur) { cur.end = true; runs.push(cur); } }
    // (a road that ends in the water, at a landing, crosses nothing)
    const cross = runs.filter(c => !c.end && c.len >= 3 && c.len <= 40 && !near((c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2));
    const B = R.bridges || [], on = (b, x, z, m) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rot), s = Math.sin(b.rot); return Math.abs(dx * c - dz * s) <= b.L / 2 + m && Math.abs(dx * s + dz * c) <= b.W / 2 + m; };
    const out = [];
    for (const c of cross) { const mx = (c.a[0] + c.b[0]) / 2, mz = (c.a[1] + c.b[1]) / 2, b = B.find(b => on(b, mx, mz, 0.3));
      const o = { at: [Math.round(mx), Math.round(mz)], len: Math.round(c.len), bridge: b ? b.kind : null, bed: +R.groundAt(mx, mz).toFixed(2), raised: +(R.groundAt(mx, mz) - R.heightAt(mx, mz)).toFixed(2) };
      out.push(o); if (!b) continue;
      // walk the road across it, from 8 m before the water to 8 m past it
      const ux = (c.b[0] - c.a[0]) / (c.len || 1), uz = (c.b[1] - c.a[1]) / (c.len || 1), A = [c.a[0] - ux * 8, c.a[1] - uz * 8], T = [c.b[0] + ux * 8, c.b[1] + uz * 8];
      P.x = A[0]; P.z = A[1]; P.y = Math.max(R.groundAt(A[0], A[1]), R.deckAt(A[0], A[1])) + 0.1; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; R.step(3, 1 / 30);
      let wet = false, low = 1e9; R.keys.KeyW = true;
      for (let i = 0; i < 600 && Math.hypot(P.x - T[0], P.z - T[1]) > 1.5; i++) { R.cam.yaw = Math.atan2(T[0] - P.x, T[1] - P.z); R.step(1, 1 / 30);
        if (on(b, P.x, P.z, -0.5) && R.heightAt(P.x, P.z) < -0.15) { if (P.swimming) wet = true; low = Math.min(low, P.y); } }
      R.keys.KeyW = false;
      o.over = Math.hypot(P.x - T[0], P.z - T[1]) <= 1.5 && !wet; o.low = +low.toFixed(2);
      // swim under it, across the bridge's line at its middle, from 7 m on one side to 7 m on the other
      const nx = -uz, nz = ux, S0 = [mx - nx * 7, mz - nz * 7], S1 = [mx + nx * 7, mz + nz * 7];
      if (R.groundAt(S0[0], S0[1]) < -1.3 && R.groundAt(S1[0], S1[1]) < -1.3) {
        P.x = S0[0]; P.z = S0[1]; P.y = -0.6; P.vx = P.vz = P.vy = 0; R.step(3, 1 / 30); R.keys.KeyW = true;
        for (let i = 0; i < 600 && Math.hypot(P.x - S1[0], P.z - S1[1]) > 1.5; i++) { R.cam.yaw = Math.atan2(S1[0] - P.x, S1[1] - P.z); R.step(1, 1 / 30); }
        R.keys.KeyW = false;
        o.under = (P.x - mx) * nx + (P.z - mz) * nz > 4;
      } else o.under = 'no deep water both sides';
    }
    const kinds = [...new Set(B.map(b => b.kind))].sort();
    // a world saved and loaded (as the site keeps it, and as a friend joining is sent its roads, to the centimetre)
    // has its bridges where they stood, as long and as high
    const key = b => [b.kind, Math.round(b.x * 10), Math.round(b.z * 10), Math.round(b.L * 10), Math.round(b.yD * 100)].join(' ');
    const k0 = B.map(key).sort(); R.loadGame(JSON.parse(JSON.stringify(R.serialize()))); const k1 = (R.bridges || []).map(key).sort();
    return { verdict, n: cross.length, nb: B.length, kinds, out, lost: k0.filter(k => !k1.includes(k)), gained: k1.filter(k => !k0.includes(k)) };
  });
  console.log(JSON.stringify({ n: r.n, nb: r.nb, kinds: r.kinds, verdict: r.verdict }), JSON.stringify(r.out));
  assert.ok(r.n >= 6, 'seed 4242 should cross rivers by road several times: ' + r.n);
  assert.deepEqual(r.out.filter(o => !o.bridge), [], 'crossings with no bridge');
  assert.deepEqual(r.out.filter(o => !o.over), [], 'bridges one could not walk over dry');
  assert.deepEqual(r.out.filter(o => o.raised > 0.1), [], 'crossings where the river is dammed under the bridge');
  assert.deepEqual(r.out.filter(o => o.under === false), [], 'bridges one could not swim under');
  assert.deepEqual(r.kinds, ['stone', 'wood'], 'bridges of timber and of stone');
  assert.equal(r.verdict.ok, true, 'the bots\' roads test: ' + r.verdict.info);
  assert.deepEqual({ lost: r.lost, gained: r.gained }, { lost: [], gained: [] }, 'bridges after a save and load');
  assert.deepEqual(errors, []);
});
