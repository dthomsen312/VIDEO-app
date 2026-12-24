// A lumber camp may stand where trees are within a walk (the owner, 23 December: "I want those workers to be able to walk a
// good distance to the forest nearby or trees nearby within their area to try and get wood. It doesn't have to be within the
// immediate surroundings of the village"). A camp needed six trees within 24 m of where it stood, so on open land round a
// fire there was nowhere to put one. Now six within 80 m will do, counted on land already made, and looking makes no land.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/lumbersite.test.mjs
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
  // (the land's squares and the placing rules are the game's own, inside its block: a door to them for the test)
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
  // a fire lit where the world began, raised to the Hearth, and a place on its land where a camp could stand but for the trees
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; R.step(3, 1 / 30);
    return { tier: t.tier, x: t.x, z: t.z };
  });
});
after(async () => { if (browser) await browser.close(); });

test('with no trees within 24 m but six within 80 m a lumber camp may stand there, and looking makes no land', async () => {
  assert.ok(T && T.tier === 2, 'a realm of your own at the Hearth: ' + JSON.stringify(T));
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, inv = __E('inv'), t = window.__fire, isWoody = __E('isWoody'), chunks = __E('chunks');
    const made = () => { let n = 0; for (const c of chunks.values()) if (c.objs) n++; return n; };
    const woodyNear = (x, z, r) => { const L = []; for (const c of chunks.values()) if (c.objs) for (const o of c.objs) if (o.alive && isWoody(o.t) && Math.hypot(o.x - x, o.z - z) < r) L.push(o); return L; };
    inv.wood = 60; inv.stone = 40; P.build = 'lumber'; R.cam.pitch = 0.4;
    // stand 10 m from the fire and turn until the camp's place is on your land and wants nothing but trees
    let p = null, tried = [];
    for (let ring = 0; ring < 4 && !p; ring++) for (let a = 0; a < 8 && !p; a++) {
      const ang = a * Math.PI / 4 + ring * 0.37; P.x = t.x + Math.sin(ang) * (8 + ring * 3); P.z = t.z + Math.cos(ang) * (8 + ring * 3); P.y = R.groundAt(P.x, P.z);
      R.cam.yaw = ang + Math.PI; const q = __E('placementSpot')('lumber'); tried.push(q.why || 'ok');
      if ((q.ok || /forest|trees/i.test(q.why)) && __E('ownerAt')(q.x, q.z) === P.fac) p = q;
    }
    if (!p) { P.build = null; return { none: true, tried }; }
    const killed = woodyNear(p.x, p.z, 26); for (const o of killed) o.alive = false;
    const far = woodyNear(p.x, p.z, 80).length, m0 = made();
    const q1 = __E('placementSpot')('lumber'), m1 = made();
    const all = woodyNear(p.x, p.z, 82); for (const o of all) o.alive = false;
    const q2 = __E('placementSpot')('lumber');
    for (const o of all) o.alive = true; for (const o of killed) o.alive = true;
    P.build = null;
    return { p: { x: p.x, z: p.z }, killed: killed.length, far, m0, m1, q1: { ok: q1.ok, why: q1.why, x: q1.x, z: q1.z }, q2: { ok: q2.ok, why: q2.why } };
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'a place for a camp on your land: ' + JSON.stringify(r.tried));
  assert.ok(r.far >= 6, 'six trees or more within 80 m of it on land already made: ' + r.far);
  assert.deepEqual([r.q1.x, r.q1.z], [r.p.x, r.p.z], 'the same place');
  assert.ok(r.q1.ok, 'a camp may stand there now: ' + JSON.stringify(r.q1));
  assert.equal(r.m1, r.m0, 'looking made no land');
  assert.ok(!r.q2.ok && /tree|forest/i.test(r.q2.why), 'with no tree within 80 m it may not: ' + JSON.stringify(r.q2));
  assert.deepEqual(errors, []);
});
