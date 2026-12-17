// Smooth frames: playing never stops the game for long. A player sprints from the spawn through the two nearest towns
// and on past them, one frame at a time with drawing off, while the world does what it does in the first minutes
// (roads laid, realms walled, chunks built round the player, inns raised once the roads are done). Each frame's own
// work is timed: none may take long. (Before: a frame of up to 0.4 s when the realms' walls were first built, 0.3 s
// when four chunks were rebuilt at once, 0.3 s when the inns were raised, and dozens over 50 ms.)
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/smooth.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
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

// a new world from its title screen, as a player starts one (the roads are left to be laid in play)
async function start(seed) {
  await page.evaluate(S => { document.getElementById('seed').value = S; document.getElementById('start').click(); }, seed);
  await page.waitForTimeout(500);
  await page.evaluate(() => __pump(5));
}

// glide the player at sprint speed along the way given, a frame at a time: each frame's time, and its parts (the
// game keeps an average of each part of its frame, a tenth of the newest; the newest is worked back out of it)
async function glide(speed, maxFrames) {
  const frames = [];
  for (;;) {
    const r = await page.evaluate(speed => {
      const R = realmstead, P = R.player, F = R.FRAME_MS, out = []; let fin = false;
      for (let k = 0; k < 120; k++) {
        const W = window.__W; if (window.__wi >= W.length) { fin = true; break; }
        // (the way is followed on its own track: a wall the player is pushed back from does not hold the glide up)
        const V = window.__V, [tx, tz] = W[window.__wi], dx = tx - V.x, dz = tz - V.z, d = Math.hypot(dx, dz), st = speed / 60;
        if (d < st) { V.x = tx; V.z = tz; window.__wi++; } else { V.x += dx / d * st; V.z += dz / d * st; }
        P.x = V.x; P.z = V.z; P.y = R.groundAt(P.x, P.z); R.cam.yaw = Math.atan2(dx, dz);
        const b = Object.assign({}, F), t = performance.now(); __pump(1, 1000 / 60); const ms = performance.now() - t;
        const parts = {}; for (const key in F) { const v = (F[key] - 0.9 * (b[key] || 0)) / 0.1; if (v > 3) parts[key] = Math.round(v); }
        out.push({ ms: Math.round(ms * 10) / 10, parts, x: Math.round(P.x), z: Math.round(P.z) });
      }
      return { out, fin };
    }, speed);
    frames.push(...r.out);
    if (r.fin || frames.length >= maxFrames) return frames;
  }
}

test('sprinting through towns in a new world, no frame stops the game for long', { timeout: 1500000 }, async () => {
  await start(2024);
  const way = await page.evaluate(() => {
    const R = realmstead, P = R.player, S = { x: P.x, z: P.z };
    const L = R.cities.slice().sort((a, b) => Math.hypot(a.x - S.x, a.z - S.z) - Math.hypot(b.x - S.x, b.z - S.z)).slice(0, 2);
    const W = [[S.x, S.z]]; for (const c of L) W.push([c.x, c.z], [c.x + (c.x - S.x) * 0.3, c.z + (c.z - S.z) * 0.3]);
    window.__W = W; window.__wi = 1; window.__V = { x: S.x, z: S.z };
    let len = 0; for (let i = 1; i < W.length; i++) len += Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]);
    return { len: Math.round(len), towns: L.map(c => c.kind) };
  });
  const frames = (await glide(12, 12000)).slice(10);   // (the first frames of a new world are its making)
  const ms = frames.map(f => f.ms).sort((a, b) => a - b), q = p => ms[Math.min(ms.length - 1, Math.floor(p * ms.length))];
  const worst = frames.slice().sort((a, b) => b.ms - a.ms).slice(0, 6).map(f => f.ms + ' ms at ' + f.x + ',' + f.z + ' ' + JSON.stringify(f.parts));
  const over = ms.filter(v => v > 60).length, info = 'way ' + way.len + ' m through ' + way.towns.join(', ') + '; ' + frames.length + ' frames, p50 ' + q(0.5) + ' p99 ' + q(0.99) + ' max ' + ms[ms.length - 1] + ' ms, ' + over + ' over 60 ms; worst:\n  ' + worst.join('\n  ');
  console.log(info);
  assert.ok(ms[ms.length - 1] < 150, 'a frame took ' + ms[ms.length - 1] + ' ms: ' + info);
  assert.ok(over <= 4, over + ' frames took over 60 ms: ' + info);
  assert.deepEqual(errors, []);
});

// (after the sprint: the realms are walled and the chunks round the player were built in play)
test('walls worked out a few ms a frame come out as built at once, and the old ones stand till then', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, tries = [];
    for (let k = 0; k < 4; k++) {
      let s = R.wallsState(); const m0 = s.meshes, g0 = s.grid, n0 = g0.size, v0 = s.v;
      R.wallsRedo(); let frames = 0, sawJob = false, held = true;
      while (frames < 900) { __pump(1, 1000 / 60); frames++; s = R.wallsState(); if (s.job) { sawJob = true; if (s.meshes !== m0 || s.grid !== g0 || s.grid.size !== n0) held = false; } else if (sawJob) break; }
      const W = R.claimWalls, sliced = { grid: s.grid.size, ramps: s.ramps.size, gates: s.gates.length, tall: W.tall.length, steps: W.steps.length, inst: s.meshes.map(m => m.count).join(',') };
      const fresh = s.meshes !== m0 && s.grid !== g0, upToDate = s.wallsFor === s.v, same = s.v === v0;
      R.rebuildWalls(); const s2 = R.wallsState(), W2 = R.claimWalls;
      const once = { grid: s2.grid.size, ramps: s2.ramps.size, gates: s2.gates.length, tall: W2.tall.length, steps: W2.steps.length, inst: s2.meshes.map(m => m.count).join(',') };
      tries.push({ frames, sawJob, held, fresh, upToDate, sliced, once });
      if (same && upToDate) break;   // (claims that changed while the walls were worked out are tried again)
    }
    return tries;
  });
  const t = r[r.length - 1], info = JSON.stringify(r);
  assert.ok(t.sawJob && t.frames > 2, 'the walls were worked out over several frames: ' + info);
  assert.ok(t.held, 'the old walls stood, whole, until the new ones were: ' + info);
  assert.ok(t.fresh && t.upToDate, 'the new walls then stood in their place: ' + info);
  assert.ok(t.sliced.tall > 20, 'the realms have tall walls: ' + info);
  assert.deepEqual(t.sliced, t.once);
  assert.deepEqual(errors, []);
});

test('ground built a slice at a time is the ground built at once', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, G = R.groundState(), out = [];
    for (const c of R.chunks.values()) {
      if (!c.group || c.terrainDirty || c.colorKey !== G.key || (G.job && G.job.c === c)) continue;
      const m = R.buildTerrainFn({ cx: c.cx, cz: c.cz }), A = c.terrain.geometry.attributes, B = m.geometry.attributes;
      let dp = A.position.array.length === B.position.array.length ? 0 : 1e9, dc = 0;
      if (!dp) for (let i = 0; i < A.position.array.length; i++) { dp = Math.max(dp, Math.abs(A.position.array[i] - B.position.array[i])); dc = Math.max(dc, Math.abs(A.color.array[i] - B.color.array[i])); }
      m.geometry.dispose(); out.push([c.cx, c.cz, dp, dc]);
    }
    return out;
  });
  assert.ok(r.length >= 30, 'chunks compared: ' + r.length);
  const off = r.filter(([, , dp, dc]) => dp > 1e-4 || dc > 1e-4);
  assert.deepEqual(off, [], 'chunks whose ground differs: ' + JSON.stringify(off));
  assert.deepEqual(errors, []);
});
