// A sawmill and a forge away from a river, at half speed (the owner, 23 December: "they should never feel stumped, like they
// need an item they can't receive or find anywhere in the world"; "somebody can make planks without using a windmill"). Both
// needed flowing river water beside them, and most first fires have none: no workers ever made planks or steel there. Now
// they stand anywhere on your land; away from a river there is no wheel and they work at half the speed (a sawmill 1 plank
// for 2 wood a worker, a forge half a steel for an iron and a coal), beside one the wheel turns them as before. The water
// mill still needs its river.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/drymill.test.mjs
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
  // (the placing rules and the workplaces' work are the game's own, inside its block: a door to them for the test)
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
  // a fire lit where the world began, raised to the Hearth, Carpentry, Milling and Smelting learnt
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    const C = __E('colony'); C.tech.carpentry = C.tech.smelting = C.tech.milling = true;
    window.__fire = t; R.step(3, 1 / 30);
    return { tier: t.tier, x: t.x, z: t.z };
  });
});
after(async () => { if (browser) await browser.close(); });

// a place on your land, away from any river, where a building of this kind wants nothing but water (or nothing at all)
const SPOT = `(id) => { const R = realmstead, P = R.player, t = window.__fire, inv = __E('inv');
  Object.assign(inv, { wood: 200, stone: 200, iron: 60, bricks: 60 }); P.build = id; R.cam.pitch = 0.4;
  let p = null; const tried = [];
  for (let ring = 0; ring < 4 && !p; ring++) for (let a = 0; a < 8 && !p; a++) {
    const ang = a * Math.PI / 4 + ring * 0.37; P.x = t.x + Math.sin(ang) * (8 + ring * 3); P.z = t.z + Math.cos(ang) * (8 + ring * 3); P.y = R.groundAt(P.x, P.z);
    R.cam.yaw = ang + Math.PI; const q = __E('placementSpot')(id); tried.push(q.why || 'ok');
    if ((q.ok || /river water/.test(q.why)) && !__E('waterNear')(q.x, q.z) && __E('ownerAt')(q.x, q.z) === P.fac) p = q;
  }
  P.build = null; return p ? { x: p.x, z: p.z, ok: p.ok, why: p.why, face: p.face } : { none: true, tried }; }`;

test('a sawmill and a forge may stand on your land away from any river; a water mill still needs one', async () => {
  assert.ok(T && T.tier === 2, 'a realm of your own at the Hearth: ' + JSON.stringify(T));
  const r = await page.evaluate(SPOT => {
    const spot = eval(SPOT), out = {};
    for (const id of ['sawmill', 'forge', 'watermill']) out[id] = spot(id);
    return out;
  }, SPOT);
  console.log(JSON.stringify(r));
  for (const id of ['sawmill', 'forge']) {
    assert.ok(!r[id].none, `a dry place for a ${id} on your land: ` + JSON.stringify(r[id]));
    assert.ok(r[id].ok, `a ${id} may stand there: ` + JSON.stringify(r[id]));
  }
  assert.ok(!r.watermill.none && !r.watermill.ok && /river water/.test(r.watermill.why), 'a water mill away from a river is refused for want of water: ' + JSON.stringify(r.watermill));
});

test('away from a river there is no wheel and each works at half speed; beside one the wheel turns and works as before', async () => {
  const r = await page.evaluate(SPOT => {
    const spot = eval(SPOT), P = realmstead.player, inv = __E('inv'), C = __E('colony'), out = {};
    const run = (s, times) => { s.workers = [{ working: true }]; for (let i = 0; i < times; i++) __E('runWork')(s, 1, inv, C.stats, C.tech); };
    const p = spot('sawmill'); if (p.none) return { none: true };
    const dry = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'sawmill', x: p.x, z: p.z, face: p.face });
    Object.assign(inv, { wood: 20, planks: 0 }); run(dry, 1);
    out.saw = { current: dry.current === undefined ? null : dry.current, wheel: !!dry.wheel, wood: inv.wood, planks: inv.planks };
    const f = spot('forge');
    const forge = f.none ? null : __E('buildFor')(__E('MY_ID'), P.fac, { type: 'forge', x: f.x, z: f.z, face: f.face });
    if (forge) { Object.assign(inv, { iron: 4, coal: 4, steel: 0 }); run(forge, 2); out.forge = { wheel: !!forge.wheel, iron: inv.iron, coal: inv.coal, steel: inv.steel }; }
    // a sawmill built beside a river (its current known as it is built) keeps its wheel and its speed: the wheel stands in the water, so
    // the place is a real bank, facing its river as you would set it there
    const g = __E('groundAt'), near = __E('waterNear'); let bank = null;
    for (let r = 20; r < 1500 && !bank; r += 10) for (let k = 0; k < 48 && !bank; k++) { const x = Math.round(p.x + Math.cos(k / 48 * 6.2832) * r), z = Math.round(p.z + Math.sin(k / 48 * 6.2832) * r), y = g(x, z); if (y < 0.7 || y > 4 || __E('slopeAt')(x, z) > 0.4 || __E('cityOf')(x, z, 12)) continue; const w = near(x, z); if (w) bank = { x, z, face: Math.atan2(w.x - x, w.z - z), current: 2 }; }   // (a river of the middling speed)
    out.bank = bank; const wet = __E('buildFor')(__E('MY_ID'), P.fac, Object.assign({ type: 'sawmill' }, bank));
    Object.assign(inv, { wood: 20, planks: 0 }); run(wet, 1);
    out.wet = { current: wet.current, wheel: !!wet.wheel, wood: inv.wood, planks: inv.planks };
    for (const s of [dry, forge, wet]) if (s) __E('removeStruct')(s);
    return out;
  }, SPOT);
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'a dry place for a sawmill');
  assert.equal(r.saw.current, null, 'no current away from a river');
  assert.equal(r.saw.wheel, false, 'no water wheel on a dry sawmill');
  assert.deepEqual([r.saw.wood, r.saw.planks], [18, 1], 'a dry sawmill: 1 plank for 2 wood a worker');
  assert.ok(r.forge, 'a dry forge built');
  assert.equal(r.forge.wheel, false, 'no water wheel on a dry forge');
  assert.deepEqual([r.forge.iron, r.forge.coal, r.forge.steel], [2, 2, 1], 'a dry forge: half a steel for an iron and a coal');
  assert.ok(r.bank, 'a river bank to build on');
  assert.equal(r.wet.wheel, true, 'a sawmill beside a river has its wheel');
  assert.deepEqual([r.wet.wood, r.wet.planks], [18, 2], 'and works as before');
  assert.deepEqual(errors, []);
});
