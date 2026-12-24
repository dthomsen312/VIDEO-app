// Settlers come to a Hearth, and lost workers are replaced (the owner, 23 December: "I just want you to make sure that
// there's a constant tycoon progression. Somebody can go from one thing to the next ... they should never feel stumped").
// A realm's villagers came only from houses, and a house needs the Town Square: a realm at the Hearth had no one to work
// the lumber camp it was asked for, and a villager killed was never replaced. Now while your people are fed a newcomer
// comes to your highest fire now and then, until there are two for each fire of yours at the Hearth or better and one for
// each bed of your houses; a friend's page asks the host, which keeps to the same room and pace.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/newcomers.test.mjs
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
  // (the colony's tick and the host's requests are the game's own, inside its block: a door to them for the test)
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
  // a fire lit where the world began, raised to the Campfire; the clock held, so the colony ticks only when the test ticks it
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 1) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; __E('timeSpeed=0'); R.step(3, 1 / 30);
    return { tier: t.tier, x: t.x, z: t.z, fac: P.fac };
  });
});
after(async () => { if (browser) await browser.close(); });

// the colony's tick n times, the clock moved on 0.04 of a day before each (as play ticks it); your villagers counted after
const TICK = `(n) => { for (let i = 0; i < n; i++) { __E('time+=0.04; lastEcon=Math.floor(time/0.04)'); realmstead.colonyTick(); }
  return __E('myVillagers')().length; }`;
const RAISE = `(N) => { const R = realmstead, t = window.__fire; while (t.tier < N) { const C = R.TIERS[t.tier + 1]; for (const k in C.cost) R.give(k, C.cost[k]); R.upgradeTower(t); } return t.tier; }`;
const FOOD = ['bread', 'cooked', 'grain', 'flour', 'berries', 'mushrooms'];

test('settlers come to a Hearth while its people are fed, two to a fire, and none to a Campfire', async () => {
  assert.ok(T && T.tier === 1, 'a realm of your own at the Campfire: ' + JSON.stringify(T));
  const r = await page.evaluate(([TK, RS, FOOD]) => {
    const tick = eval(TK), raise = eval(RS), inv = __E('inv'), C = __E('colony'), t = window.__fire;
    const out = { start: __E('myVillagers')().length };
    inv.bread = 60; C.foodDebt = 0;
    out.campfire = tick(10);
    out.tier = raise(2);
    out.hearth = tick(10); out.later = tick(10);
    out.near = __E('myVillagers')().map(m => Math.round(Math.hypot(m.x - t.x, m.z - t.z)));
    // hungry: no food left and the debt run up; one of the two lost
    for (const k of FOOD) inv[k] = 0; C.foodDebt = 6;
    const v = __E('myVillagers')(); if (v[0]) v[0].dead = true;
    out.hungry = tick(10);
    // fed again
    inv.bread = 60; C.foodDebt = 0;
    out.fed = tick(10);
    return out;
  }, [TICK, RAISE, FOOD]);
  console.log(JSON.stringify(r));
  assert.equal(r.start, 0, 'a new realm has no villagers');
  assert.equal(r.campfire, 0, 'none come to a Campfire');
  assert.equal(r.tier, 2);
  assert.equal(r.hearth, 2, 'two settlers come to the Hearth');
  assert.equal(r.later, 2, 'and no more than two');
  assert.ok(r.near.every(d => d <= 10), 'each at the fire: ' + JSON.stringify(r.near));
  assert.equal(r.hungry, 1, 'none come while the realm is hungry');
  assert.equal(r.fed, 2, 'fed again, the one lost is replaced');
});

test('a house\'s beds bring their own, and those of a house lost are replaced', async () => {
  const r = await page.evaluate(([TK, RS]) => {
    const tick = eval(TK), raise = eval(RS), R = realmstead, P = R.player, inv = __E('inv'), C = __E('colony'), t = window.__fire;
    const out = { tier: raise(3) };
    inv.bread = 60; C.foodDebt = 0;
    out.before = tick(10);
    const hut = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'hut', x: t.x + 26, z: t.z + 8, face: 0, hutN: 2 });
    out.hut = !!hut; out.withHut = __E('myVillagers')().length;
    out.full = tick(10);
    for (const m of __E('myVillagers')().filter(m => m.hut === hut)) m.dead = true;
    out.lost = __E('myVillagers')().length;
    out.back = tick(10);
    return out;
  }, [TICK, RAISE]);
  console.log(JSON.stringify(r));
  assert.equal(r.tier, 3);
  assert.equal(r.before, 2, 'the Town Square is one fire: two settlers');
  assert.ok(r.hut && r.withHut === 4, 'a house of two beds moves two in: ' + JSON.stringify(r));
  assert.equal(r.full, 4, 'no newcomer while every bed and the fire\'s two are taken');
  assert.equal(r.lost, 2);
  assert.equal(r.back, 4, 'the house\'s two lost are replaced');
});

test('a friend\'s page asks the host for each newcomer, and the host keeps to the room and the pace', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, inv = __E('inv'), C = __E('colony');
    inv.bread = 60; C.foodDebt = 0;
    for (const m of __E('myVillagers')()) m.dead = true;     // four beds and the fire's two... room for 4
    const n = () => __E('myVillagers')().length, ask = () => __E('hostReq')({ op: 'newcomer', fac: P.fac, h: 2 }, __E('MY_ID'));
    const out = { zero: n() };
    ask(); out.one = n();
    ask(); out.soon = n();                                    // asked again at once: too soon
    for (let i = 0; i < 6; i++) { __E('time+=0.13'); ask(); }
    out.full = n();                                           // as many as there is room for, no more
    return out;
  });
  console.log(JSON.stringify(r));
  assert.equal(r.zero, 0);
  assert.equal(r.one, 1, 'the host sends a newcomer');
  assert.equal(r.soon, 1, 'not two at once');
  assert.equal(r.full, 4, 'as many as the fire and the house have room for');
  assert.deepEqual(errors, []);
});
