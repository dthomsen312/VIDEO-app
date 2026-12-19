// Water you can hear (the owner, 19 December: "change the water sounds when you're at a still body of water versus when
// you're near the river or the ocean. A pond should sound like a pond. And a river should sound like a river. The ocean
// should feel like you're at the ocean"). Standing on the shore of each, the sound of that water leads, and far from
// water there is none. Each kind is found by what makes it in the land: a river by the river noise's middle line (where
// its current runs), the sea by the land's coast value, still water by being far from both.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/water.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 909);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => { __pump(5); if (realmstead.INTRO) realmstead.INTRO.on = false; });
});
after(async () => { if (browser) await browser.close(); });

test('on the shore of the sea the surf leads, by a river the river, by a pond its lapping, and far from water none', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, sp = R.spawn, G = (x, z) => R.groundAt(x, z), out = {};
    const rv = (x, z) => Math.abs(R.fbm(x / 560, z / 560, 7, 4) - 0.5);
    // the first water point of each kind on a spiral out from the start, and the dry shore beside it
    const want = { sea: (x, z) => R.rawCont(x, z) < -0.15 && rv(x, z) > 0.1, river: (x, z) => !!R.riverFlow(x, z) && rv(x, z) < 0.01 && R.rawCont(x, z) > 0.3,
      // still water (ponds and lagoons lie in the low land behind the coasts): far from a river's line and from the sea
      still: (x, z) => { if (rv(x, z) < 0.05 || R.rawCont(x, z) < 0.15) return false; for (let k = 0; k < 16; k++) if (R.rawCont(x + Math.cos(k * 0.3927) * 80, z + Math.sin(k * 0.3927) * 80) < 0.1) return false; return true; } };
    for (let i = 0; i < 60000 && Object.keys(out).length < 3; i++) {
      const a = i * 2.39996, d = Math.sqrt(i / 60000) * 3000, x = sp.x + Math.cos(a) * d, z = sp.z + Math.sin(a) * d;
      if (G(x, z) > -0.6) continue;
      for (const k in want) { if (out[k] || !want[k](x, z)) continue;
        // the nearest dry ground (a metre above the water) toward the start, up to 60 m off
        const ux = (sp.x - x) / d, uz = (sp.z - z) / d; let s = 0; while (s < 60 && G(x + ux * s, z + uz * s) < 0.3) s += 1;
        if (s < 60) out[k] = { x: x + ux * (s + 2), z: z + uz * (s + 2), water: [Math.round(x), Math.round(z)] }; }
    }
    // dry land with no water within 120 m
    for (let i = 0; i < 20000 && !out.dry; i++) {
      const a = i * 2.39996, d = Math.sqrt(i / 20000) * 1500, x = sp.x + Math.cos(a) * d, z = sp.z + Math.sin(a) * d; let wet = false;
      for (let k = 0; k < 24 && !wet; k++) for (const rr of [10, 30, 60, 90, 120]) if (G(x + Math.cos(k * 0.2618) * rr, z + Math.sin(k * 0.2618) * rr) < -0.3) { wet = true; break; }
      if (!wet) out.dry = { x, z };
    }
    for (const k in out) { const o = out[k]; P.x = o.x; P.z = o.z; P.y = G(o.x, o.z); P.vx = P.vz = P.vy = 0; const m = R.waterMix(o.x, o.z); o.mix = { sea: +m.sea.toFixed(2), river: +m.river.toFixed(2), still: +m.still.toFixed(2) }; o.x = Math.round(o.x); o.z = Math.round(o.z); }
    return out;
  });
  console.log(JSON.stringify(r));
  for (const k of ['sea', 'river', 'still']) {
    assert.ok(r[k], 'no ' + k + ' found round the start');
    const m = r[k].mix, others = Object.keys(m).filter(o => o !== k);
    assert.ok(m[k] >= 0.4, 'on the shore of the ' + k + ' at ' + r[k].x + ',' + r[k].z + ' its sound is only ' + m[k] + ': ' + JSON.stringify(m));
    for (const o of others) assert.ok(m[k] > m[o], 'on the shore of the ' + k + ' the ' + o + ' is as loud: ' + JSON.stringify(m));
  }
  assert.ok(r.dry, 'no dry land far from water');
  assert.ok(Math.max(r.dry.mix.sea, r.dry.mix.river, r.dry.mix.still) < 0.02, 'far from water, water is heard: ' + JSON.stringify(r.dry.mix));
  assert.deepEqual(errors, []);
});

test('the sound of the world plays the water about you: the surf swells and falls', { timeout: 300000 }, async () => {
  // the sound starts with the first key pressed, as a page's sound may; standing on a sea shore the sound engine's mix is
  // the sea's, and the surf's roar rises and falls by itself (its swell is a slow wave on the roar's level)
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, sp = R.spawn, G = (x, z) => R.groundAt(x, z);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ' }));
    let at = null;
    for (let i = 0; i < 60000 && !at; i++) { const a = i * 2.39996, d = Math.sqrt(i / 60000) * 3000, x = sp.x + Math.cos(a) * d, z = sp.z + Math.sin(a) * d;
      if (G(x, z) < -0.6 && R.rawCont(x, z) < -0.15 && Math.abs(R.fbm(x / 560, z / 560, 7, 4) - 0.5) > 0.1) { const ux = (sp.x - x) / d, uz = (sp.z - z) / d; let s = 0; while (s < 60 && G(x + ux * s, z + uz * s) < 0.3) s++; if (s < 60) at = { x: x + ux * (s + 2), z: z + uz * (s + 2) }; } }
    P.x = at.x; P.z = at.z; P.y = G(at.x, at.z); P.vx = P.vz = P.vy = 0;
    const S = R.SND; if (S.ctx && S.ctx.state !== 'running') await S.ctx.resume().catch(() => {});
    window.__noDraw = true; R.step(20, 1 / 30);
    return { ctx: !!S.ctx, state: S.ctx && S.ctx.state, mix: S.wmix || null, swell: S.wv ? [S.wv.seaLo.sw.gain.value] : null, osc: S.wv ? S.wv.lfo.length : 0 };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.ctx, 'no sound engine');
  assert.ok(r.mix && r.mix.sea > r.mix.river && r.mix.sea > r.mix.still && r.mix.sea >= 0.4, 'the mix on the sea shore: ' + JSON.stringify(r.mix));
  assert.ok(r.osc >= 2, 'the surf has no swell');
  assert.deepEqual(errors, []);
});
