// The realm ladder's bakery (the owner, 20 December: "I want somebody to be able to build a school a bakery, if they have
// some grain"). A Bakery of yours, built with grain as well as wood and stone: its baker bakes your flour into as much
// bread, or, with no flour, grinds grain by hand into half as much; its oven is a fire you can bake at, and its chimney
// smokes while the baker bakes.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/bakery.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
const errors = [];

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  // a fire lit where the world began, raised to the Hearth, and a bakery of yours on open ground 20 to 35 m from it
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; R.step(3, 1 / 30);
    let best = null;
    for (let a = 0; a < 6.28; a += 0.26) for (const d of [20, 26, 32]) {
      const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, h = R.groundAt(x, z); if (h < 1) continue;
      let worst = 0; for (let b = 0; b < 6.28; b += 0.79) worst = Math.max(worst, Math.abs(R.groundAt(x + Math.cos(b) * 5, z + Math.sin(b) * 5) - h));
      if (__E('structs').some(s => Math.hypot(s.x - x, s.z - z) < 10)) continue;
      if (!best || worst < best.w) best = { x, z, w: worst };
    }
    const known = __E('WORK').some(w => w.id === 'bakery');
    const s = known ? __E('buildFor')(__E('MY_ID'), P.fac, { type: 'bakery', x: best.x, z: best.z, face: 0 }) : null;
    window.__bak = s; R.step(3, 1 / 30);
    return { tier: t.tier, fac: P.fac, known, bak: s && { id: s.id, type: s.type, x: s.x, z: s.z }, w: best.w };
  });
});
after(async () => { if (browser) await browser.close(); });

test('a bakery is built with grain as well as wood and stone, and stands with an oven you can bake bread at', { timeout: 60000 }, async () => {
  console.log('setup:', JSON.stringify(T));
  assert.ok(T && T.tier === 2, 'a Hearth of yours: ' + JSON.stringify(T));
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__bak, w = __E('WORK').find(w => w.id === 'bakery');
    if (!w || !s) return { work: w || null, built: !!s };
    const oven = __E('stationsNear')(s.x, s.z, 7).filter(t => t.kind === 'oven');
    const out = { cost: w.cost, slots: w.slots, type: s.type, model: !!s.group, fac: s.fac === P.fac, own: __E('ownerAt')(s.x, s.z) === P.fac, ovens: oven.length };
    if (oven.length) {
      P.x = oven[0].x; P.z = oven[0].z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = 0;
      out.fire = __E('nearFire')(5);
      const inv = __E('inv'); inv.flour = 2; const b0 = inv.bread || 0;
      __E('craft')(__E('CRAFT').find(r => r.id === 'bread')); out.baked = (inv.bread || 0) - b0;
    }
    return out;
  });
  console.log('bakery:', JSON.stringify(r));
  assert.ok(r.cost, 'a bakery among the works: ' + JSON.stringify(r));
  assert.ok(r.cost.grain > 0 && r.cost.wood > 0 && r.cost.stone > 0, 'it costs grain, wood and stone: ' + JSON.stringify(r.cost));
  assert.equal(r.slots, 1, 'one baker');
  assert.equal(r.type, 'bakery'); assert.ok(r.model, 'it stands');
  assert.ok(r.fac && r.own, 'yours, and your land');
  assert.ok(r.ovens >= 1, 'with an oven');
  assert.ok(r.fire, 'the oven is a fire you can bake at');
  assert.equal(r.baked, 1, 'you bake a loaf there');
});

test('its baker bakes your flour into as much bread, and with no flour grinds grain by hand into half as much', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__bak, inv = __E('inv'), C = __E('colony'), out = {};
    const v = __E('spawnUnit')('villager', P.fac, s.x + 3, s.z + 3); for (const o of s.workers || []) if (o !== v) o.job = null; s.workers = [v]; v.job = s;
    const day = () => { for (let i = 0; i < 25; i++) { v.working = true; __E('runWork')(s, 1, inv, C.stats, C.tech); } };
    inv.flour = 60; inv.grain = 0; inv.bread = 0; day(); out.flour = { bread: inv.bread, flour: inv.flour, status: s.status };
    inv.flour = 0; inv.grain = 60; inv.bread = 0; day(); out.grain = { bread: inv.bread, grain: inv.grain, status: s.status };
    // flour first, while there is any
    inv.flour = 4; inv.grain = 10; inv.bread = 0; for (let i = 0; i < 2; i++) { v.working = true; __E('runWork')(s, 1, inv, C.stats, C.tech); }
    out.first = { bread: inv.bread, flour: inv.flour, grain: inv.grain };
    inv.flour = 0; inv.grain = 0; v.working = true; __E('runWork')(s, 1, inv, C.stats, C.tech); out.none = s.status;
    window.__baker = v;
    return out;
  });
  console.log('baking:', JSON.stringify(r));
  assert.deepEqual([r.flour.bread, r.flour.flour], [50, 10], 'a day: 50 flour baked into 50 loaves: ' + JSON.stringify(r.flour));
  assert.match(r.flour.status, /^Baking/);
  assert.deepEqual([r.grain.bread, r.grain.grain], [25, 10], 'a day without flour: 50 grain ground by hand into 25 loaves: ' + JSON.stringify(r.grain));
  assert.match(r.grain.status, /by hand/);
  assert.deepEqual(r.first, { bread: 4, flour: 0, grain: 10 }, 'flour first: ' + JSON.stringify(r.first));
  assert.match(r.none, /^Waiting/, 'with neither, the baker waits');
});

test('the bakery\'s chimney smokes while its baker bakes, not while it stands idle', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__bak, inv = __E('inv'), C = __E('colony'), v = window.__baker, S = __E('SMOKE');
    P.x = s.x + 30; P.z = s.z; P.y = R.groundAt(P.x, P.z);
    const pick = () => { __E('smokePick')(P.x, P.z, null); return !!s.plume && S.list.includes(s.plume); };
    inv.flour = 20; v.working = true; __E('runWork')(s, 1, inv, C.stats, C.tech);
    const out = { plume: s.plume ? { above: +(s.plume.y - R.groundAt(s.x, s.z)).toFixed(1), off: +Math.hypot(s.plume.x - s.x, s.plume.z - s.z).toFixed(1) } : null, baking: pick() };
    s.workers = []; v.job = null; __E('runWork')(s, 1, inv, C.stats, C.tech); out.idleStatus = s.status; out.idle = pick();
    v.dead = true; R.scene.remove(v.rig.g);
    return out;
  });
  console.log('smoke:', JSON.stringify(r));
  assert.ok(r.plume && r.plume.above > 4 && r.plume.off < 5, 'a chimney over the oven: ' + JSON.stringify(r.plume));
  assert.ok(r.baking, 'smoke rises while the baker bakes');
  assert.ok(!r.idle, 'none while it stands idle (' + r.idleStatus + ')');
});

test('every work building is in the build menu (the farmhouse and the bakery were left out of it)', { timeout: 30000 }, async () => {
  const r = await page.evaluate(() => { const W = __E('WSEC').work.flatMap(([n, ids]) => ids); return __E('WORK').map(w => w.id).filter(id => !W.includes(id)); });
  console.log('missing from the menu:', JSON.stringify(r));
  assert.deepEqual(r, [], 'work buildings no card shows for');
});

test('the grass under a building raised near you goes at once (any building: here a kiln)', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, M = R.MDW, F = window.__fire;
    const blades = (x, z, rr) => { let n = 0; for (let k = 0; k < M.n; k++) { if (!(M.p4[k * 4 + 3] > 0)) continue; if (Math.hypot(M.p4[k * 4] - x, M.p4[k * 4 + 2] - z) < rr) n++; } return n; };
    // open meadow 30 to 60 m from the fire, grass on it, nothing built near; you 8 m from it
    let spot = null, tried = 0;
    for (const d of [30, 40, 50, 60]) for (let a = 0; a < 6.28 && !spot; a += 0.4) {
      const x = F.x + Math.cos(a) * d, z = F.z + Math.sin(a) * d;
      if (R.groundAt(x, z) < 1 || R.slopeAt(x, z) > 0.3 || R.structs.some(o => Math.hypot(o.x - x, o.z - z) < 16) || R.onRoad(x, z, 4)) continue;
      tried++; P.x = x + 8; P.z = z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = 0; for (let i = 0; i < 40; i++) __pump(1, 33);
      if (blades(x, z, 2.2) > 20) spot = { x, z };
    }
    if (!spot) return { spot: null, tried };
    const before = blades(spot.x, spot.z, 2.2);
    const s = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'kiln', x: spot.x, z: spot.z, face: 0 });
    for (let i = 0; i < 20; i++) __pump(1, 33);
    const after = blades(spot.x, spot.z, 2.2); __E('removeStruct')(s);
    return { spot: true, tried, before, after };
  });
  console.log('grass:', JSON.stringify(r));
  assert.ok(r.spot, 'a meadow spot with grass: ' + JSON.stringify(r));
  assert.ok(r.before > 20, 'grass there before');
  assert.equal(r.after, 0, 'none under the kiln a moment after it stands: ' + JSON.stringify(r));
});

test('a saved world keeps the bakery', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, s = window.__bak;
    const d = JSON.parse(JSON.stringify(__E('serialize')()));
    R.loadGame(d);
    const s2 = __E('structs').find(o => o.type === 'bakery');
    return s2 ? { at: Math.hypot(s2.x - s.x, s2.z - s.z) < 0.01, model: !!s2.group, oven: __E('stationsNear')(s2.x, s2.z, 7).some(t => t.kind === 'oven') } : null;
  });
  console.log('save:', JSON.stringify(r));
  assert.ok(r && r.at && r.model && r.oven, 'the bakery is there with its oven: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
