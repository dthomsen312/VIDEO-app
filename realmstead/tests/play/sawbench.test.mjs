// Planks at your own lumber camp (the owner, 23 December: "I don't know how somebody's able to upgrade their hearth if they
// need planks that they can't get. On their land ... somebody can make planks without using a windmill. You should be able
// to make planks if you build a lumber yard"). The Town Square asks for 15 planks, and a realm made planks only at a sawmill:
// on a river (most first fires have none), after Carpentry, which a school's scholars learn, and they are villagers, who come
// only from houses, which need the Town Square. A lumber camp has a saw table in its shed: at your own camp you saw planks
// there by hand, 2 wood a plank.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/sawbench.test.mjs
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
  // (the stations and the actions are the game's own, inside its block: a door to them for the test)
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
  // a fire lit where the world began, raised to the Hearth: the stage that asks for planks next
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; R.step(3, 1 / 30);
    return { tier: t.tier, x: t.x, z: t.z, fac: P.fac };
  });
});
after(async () => { if (browser) await browser.close(); });

// the actions offered standing at a struct's saw station, and running the first that matches
const AT_SAW = `(s) => { const R = realmstead, P = R.player, st = (s.stations || []).find(w => w.kind === 'saw'); if (!st) return null;
  P.x = st.x; P.z = st.z; P.y = st.y; P.vx = P.vz = P.vy = 0; return __E('getActions')(); }`;

test('your own lumber camp has a saw bench: 2 wood saw a plank, and up to ten at once', async () => {
  assert.ok(T && T.tier === 2, 'a realm of your own at the Hearth: ' + JSON.stringify(T));
  const r = await page.evaluate(AT => {
    const R = realmstead, P = R.player, inv = __E('inv'), t = window.__fire, at = eval(AT);
    const camp = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'lumber', x: t.x + 18, z: t.z, face: 0 });
    window.__camp = camp;
    const st = (camp.stations || []).find(w => w.kind === 'saw');
    const out = { kinds: (camp.stations || []).map(w => w.kind), plate: st ? (__E('plateOf')(st) || {}).a : null };
    if (!st) return out;
    out.reach = Math.hypot(st.x - camp.x, st.z - camp.z);
    const pick = (key) => (at(camp) || []).find(a => a.key === key && /Saw/i.test(a.label));
    inv.wood = 7; inv.planks = 0; const got0 = (__E('pth')().c.got_planks || 0);
    let a = pick('E'); out.e = a ? { label: a.label, ok: a.ok } : null; if (a && a.ok) a.run();
    out.afterE = { wood: inv.wood, planks: inv.planks };
    a = pick('G'); out.g = a ? { label: a.label, ok: a.ok } : null; if (a && a.ok) a.run();
    out.afterG = { wood: inv.wood, planks: inv.planks };
    a = pick('E'); out.e1 = a ? { label: a.label, ok: a.ok } : null;
    inv.wood = 40; a = pick('G'); if (a && a.ok) a.run(); out.ten = { wood: inv.wood, planks: inv.planks };
    out.tally = (__E('pth')().c.got_planks || 0) - got0;
    return out;
  }, AT_SAW);
  console.log(JSON.stringify(r));
  assert.ok(r.kinds.includes('saw'), 'the camp has a saw station: ' + JSON.stringify(r.kinds));
  assert.equal(r.plate, 'Saw bench', 'its plate names it');
  assert.ok(r.reach < 3.5, 'the saw stands in the camp\'s shed: ' + r.reach);
  assert.ok(r.e && r.e.ok, 'E saws a plank: ' + JSON.stringify(r.e));
  assert.deepEqual(r.afterE, { wood: 5, planks: 1 }, '2 wood make a plank');
  assert.ok(r.g && r.g.ok, 'G saws several: ' + JSON.stringify(r.g));
  assert.deepEqual(r.afterG, { wood: 1, planks: 3 }, 'as many as the wood makes');
  assert.ok(r.e1 && !r.e1.ok, 'with 1 wood no plank is sawn: ' + JSON.stringify(r.e1));
  assert.deepEqual(r.ten, { wood: 20, planks: 13 }, 'at most ten at once');
  assert.equal(r.tally, 13, 'each plank counted as got, so the cards made of planks open');
});

test('another realm\'s lumber camp saws nothing for you', async () => {
  const r = await page.evaluate(AT => {
    const R = realmstead, P = R.player, t = window.__fire, at = eval(AT), inv = __E('inv');
    const F = __E('factions').find(f => f.id !== P.fac && !f.fallen); if (!F) return { none: true };
    const camp = __E('addStruct')('lumber', t.x - 40, t.z, { fac: F.id, workers: [] });
    inv.wood = 30; const acts = at(camp) || [], saw = acts.filter(a => /Saw/i.test(a.label));
    __E('removeStruct')(camp);
    return { fac: F.id, saw: saw.map(a => ({ key: a.key, ok: a.ok })), stations: (camp.stations || []).map(w => w.kind) };
  }, AT_SAW);
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'another realm in the world');
  assert.ok(r.stations.includes('saw'), 'its camp has a saw too');
  assert.ok(r.saw.every(a => !a.ok), 'but none of its saw\'s actions is yours to take: ' + JSON.stringify(r.saw));
  assert.deepEqual(errors, []);
});
