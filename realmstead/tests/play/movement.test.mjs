// Movement you can trust: walls hold at any frame rate, and a slope too steep to climb turns you along it
// instead of stopping you dead. Cases come from the critic's playthrough (docs/critique/2026-12-17-critic-playthrough.md, M1 and M2).
// Run: python3 build.py, then  URL=http://127.0.0.1:8125/ node --test realmstead/tests/play/movement.test.mjs
// (any static server for public/ will do)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;

async function startWorld(seed) {
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, seed);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  // lay the roads now (they reshape slopes) so the ground is final
  for (let i = 0; i < 60; i++) {
    const left = await page.evaluate(() => { const R = realmstead, t = performance.now(); while (performance.now() - t < 2500 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); return R.roadQueue.length || !R.roadsSmoothed; });
    if (!left) break;
  }
}

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  // the cases below are places on seed 993368 as world version 25 made it (the critic played it then): version 26
  // wore the land smooth, so the test makes the world of version 25
  await ctx.addInitScript(() => { window.__gen = 25; });
  page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await startWorld(993368);
  assert.equal(await page.evaluate(() => realmstead.GEN), 25);
});
after(async () => { if (browser) await browser.close(); });

// A Swanmere home on seed 993368 at (-47.2,-335.8), 6.43 x 8.24 m. Sprinting at it from (-53.8,-332.1):
// at 20 fps the old code went in through the back wall and out of the front.
for (const fps of [20, 30, 60]) test(`sprinting into a house at ${fps} fps stops at its wall`, async () => {
  const r = await page.evaluate(fps => {
    const R = realmstead, P = R.player, yaw = 2.0817, sx = -53.8, sz = -332.1, dir = [Math.sin(yaw), Math.cos(yaw)];
    P.x = sx; P.z = sz; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100;
    R.step(3, 1 / 30);
    R.keys.KeyW = R.keys.ShiftLeft = true;
    const n = Math.round(1.2 * fps);
    for (let i = 0; i < n; i++) { R.cam.yaw = yaw; R.step(1, 1 / fps); }
    R.keys.KeyW = R.keys.ShiftLeft = false;
    const along = (x, z) => (x - sx) * dir[0] + (z - sz) * dir[1];
    return { end: [P.x, P.z], got: along(P.x, P.z), centre: along(-47.2, -335.8) };
  }, fps);
  assert.ok(r.got < r.centre - 1.5, `stopped short of the house (went ${r.got.toFixed(2)} m, its centre is ${r.centre.toFixed(2)} m on); ended at ${r.end.map(v => v.toFixed(1))}`);
});

test('a dash pressed against a house wall stays outside', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, yaw = 2.0817, sx = -53.8, sz = -332.1, dir = [Math.sin(yaw), Math.cos(yaw)];
    P.x = sx; P.z = sz; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.step(3, 1 / 30);
    R.keys.KeyW = true;
    for (let i = 0; i < 40; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); }   // walk up against the wall
    const atWall = (P.x - sx) * dir[0] + (P.z - sz) * dir[1];
    R.dash();
    for (let i = 0; i < 20; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); }
    R.keys.KeyW = false;
    return { atWall, after: (P.x - sx) * dir[0] + (P.z - sz) * dir[1] };
  });
  assert.ok(r.after < r.atWall + 0.3, `the dash went through: from ${r.atWall.toFixed(2)} to ${r.after.toFixed(2)} m`);
});

// From spawn on seed 993368 the straight line to Swanmere meets a face about 96 m out, at (-7.3,-94.4), facing
// north. Holding forward used to pin the player there for 89% of frames.
async function pushInto(yawOff) {
  return page.evaluate(off => {
    const R = realmstead, P = R.player, yaw = Math.atan2(-32, -346) + off;
    P.x = -7.3; P.z = -91.5; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; P.slideSide = 0;
    R.step(3, 1 / 30);
    R.keys.KeyW = true;
    let steep = 0, along = 0, lx = P.x;
    for (let i = 0; i < 75; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); if (P.blockedSteep > 0) { steep++; along += Math.abs(P.x - lx); } lx = P.x; }
    R.keys.KeyW = false;
    return { steep, along, end: [P.x, P.z] };
  }, yawOff);
}
test('walking at an angle into a slope too steep to climb slides along it', async () => {
  const r = await pushInto(0.6);
  assert.ok(r.steep > 10, 'the walk meets the steep face (' + JSON.stringify(r) + ')');
  assert.ok(r.along > 3, `moved only ${r.along.toFixed(2)} m along the face while pressed against it (${JSON.stringify(r)})`);
});
test('walking straight into it turns you along it', async () => {
  const r = await pushInto(0);
  assert.ok(r.steep > 10, 'the walk meets the steep face (' + JSON.stringify(r) + ')');
  assert.ok(r.along > 2, `moved only ${r.along.toFixed(2)} m along the face (${JSON.stringify(r)})`);
});

// (from play: the tour bot could not get up the stairs of homes in its own town) a two-storey home's stair is climbed
// from the room. Beside its lowest quarter, where the steps are knee-high or less, there is room to stand all along
// (the settle used to stand there, leaving a 30 cm gap by the front wall), and from there you step on and go up.
test("a two-storey home's stair can be stepped onto from the room and climbed", async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, G = R.HOUSE_G, homes = [], out = [], drew = window.__noDraw;
    window.__noDraw = true;
    for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house' && h.fl === 2 && h.rooms) homes.push(h);
    const walk = (to, secs, done) => { R.keys.KeyW = true; for (let i = 0; i < secs * 30 && !done(); i++) { R.cam.yaw = Math.atan2(to.x - P.x, to.z - P.z); R.step(1, 1 / 30); } R.keys.KeyW = false; };
    for (const h of homes.slice(0, 10)) {
      const cs = Math.cos(h.ry), sn = Math.sin(h.ry), w = (lx, lz) => ({ x: h.x + lx * cs + lz * sn, z: h.z - lx * sn + lz * cs });
      const S = R.stairOf(h), L = S.zb - S.zt, mid = (S.x0 + S.x1) / 2;
      // room to stand beside the low end of the stair, all along it
      let blocked = 0;
      for (let lz = S.zb - L / 4; lz <= S.zb - 0.5; lz += 0.2) { const p = w(S.x1 + 0.45, lz), e = { x: p.x, z: p.z, y: h.y + 0.13, r: P.r || 0.4 }; R.pushOut(e, true); if (Math.hypot(e.x - p.x, e.z - p.z) > 0.05) blocked++; }
      // and from beside it: step on sideways, then up to the top
      const A = w(S.x1 + 0.45, S.zb - L / 6); P.x = A.x; P.z = A.z; P.y = h.y + 0.13; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100;
      R.step(3, 1 / 30);
      walk(w(mid, S.zb - L / 6), 1.2, () => { const dx = P.x - h.x, dz = P.z - h.z; return dx * cs - dz * sn < S.x1 - 0.3; });
      walk(w(mid, S.zt + 0.4), 6, () => P.y >= h.y + G - 0.3);
      out.push({ at: [Math.round(h.x), Math.round(h.z)], blocked, up: P.y >= h.y + G - 0.3 });
    }
    window.__noDraw = drew;
    return { n: homes.length, out };
  });
  assert.ok(r.n >= 3, 'two-storey homes with rooms in the towns about (' + r.n + ')');
  const bad = r.out.filter(o => o.blocked || !o.up);
  assert.deepEqual(bad, [], 'homes where the stair could not be reached or climbed: ' + JSON.stringify(bad));
});
