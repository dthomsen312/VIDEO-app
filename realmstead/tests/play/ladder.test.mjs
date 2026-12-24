// The path points at where a good you are short of comes from (the owner, 23 December: "I just want to make sure that
// there's a constant tycoon progression ... they should never feel stumped, like they need an item they can't receive or
// find anywhere in the world"). The Town Square asks for planks, and while planks were short the path pointed at a town's
// notice board, where no plank is to be had. Now 'A realm of your own' asks for a lumber camp first (its saw bench saws
// planks by hand), and a fire's goal points at your own source of the first good its cost still lacks (the saw bench or a
// sawmill for planks, a kiln for bricks, a forge for steel, the ore or a mine for iron, the rocks for stone), else at the
// nearest trading post (its gate from outside the town); with everything held, at your fire. A Grand Beacon goal ends
// 'Strength', pointing so for its steel.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/ladder.test.mjs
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
  // (the path's helpers and the building of workplaces are the game's own, inside its block: a door to them for the test)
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
  // a fire lit where the world began and raised to the Hearth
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

// every goal of the chapters before 'A realm of your own' marked done (as the teaching test marks them), put back after
const MARK = `() => { const R = realmstead, p = R.pth(), done0 = Object.assign({}, p.done);
  for (const C of R.CHAPTERS) { if (C.n === 'A realm of your own') break; for (const g of C.g) p.done[g.id] = 1; }
  return () => { for (const k in p.done) delete p.done[k]; Object.assign(p.done, done0); }; }`;
// what a trading post is to the path: the nearest town's market spot, or its gate
const POST = `(at) => { const c = __E('nearTown')(); if (!c || !at) return false; return at === __E('gateOf')(c) || __E('townSpots')(c).includes(at); }`;

test('the path asks for a lumber camp before the Town Square, then points at its saw bench while planks are short', async () => {
  assert.ok(T && T.tier === 2, 'a realm of your own at the Hearth: ' + JSON.stringify(T));
  const r = await page.evaluate(([MARK, POST]) => {
    const R = realmstead, P = R.player, t = window.__fire, inv = __E('inv'), restore = eval(MARK)(), isPost = eval(POST), out = {};
    try {
      const G1 = R.curGoal(); out.first = G1 && G1.g.id;
      const camp = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'lumber', x: t.x + 18, z: t.z, face: 0 });
      Object.assign(inv, { planks: 0, stone: 60, iron: 8 });
      for (let i = 0; i < 3; i++) __E('pathTick')(1);
      const G2 = R.curGoal(); out.then = G2 && G2.g.id;
      const sq = R.CHAPTERS.find(C => C.n === 'A realm of your own').g.find(g => g.id === 'square');
      const saw = camp && camp.stations && camp.stations.find(s => s.kind === 'saw'), at = sq.at();
      out.saw = saw ? { x: saw.x, z: saw.z } : null; out.at = at ? { x: at.x, z: at.z } : null;
      out.toSaw = saw && at ? Math.hypot(at.x - saw.x, at.z - saw.z) : null;
      // everything held: your fire
      inv.planks = 15; out.heldAtFire = sq.at() === t;
      // stone short (the first good of the cost): the rocks near you, failing those a trading post
      Object.assign(inv, { planks: 0, stone: 0 }); const a3 = sq.at(); out.stone = a3 && typeof a3.t === 'number' ? a3.t : isPost(a3) ? 'post' : a3 === t ? 'fire' : a3 ? 'other' : null;
      __E('removeStruct')(camp);
    } finally { restore(); }
    return out;
  }, [MARK, POST]);
  console.log(JSON.stringify(r));
  assert.equal(r.first, 'lumber', 'a lumber camp is the first goal of a realm of your own');
  assert.equal(r.then, 'square', 'then the Town Square');
  assert.ok(r.toSaw !== null && r.toSaw <= 2.5, 'with planks short the Town Square points at the camp\'s saw bench: ' + JSON.stringify(r));
  assert.equal(r.heldAtFire, true, 'with everything held it points at your fire');
  assert.ok(r.stone === 3 || r.stone === 8 || r.stone === 'post', 'with stone short it points at a rock, else a trading post: ' + JSON.stringify(r));
});

test('the City Center and the Grand Beacon point at your kiln or forge, else at a trading post', async () => {
  const r = await page.evaluate(([MARK, POST]) => {
    const R = realmstead, P = R.player, t = window.__fire, inv = __E('inv'), restore = eval(MARK)(), isPost = eval(POST), out = {};
    const own = ty => R.structs.filter(s => s.type === ty && s.fac === P.fac);
    try {
      const raise = () => { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); };
      raise(); out.tier3 = t.tier;
      const S = R.CHAPTERS.find(C => C.n === 'Strength'), center = S.g.find(g => g.id === 'center');
      // bricks short: your kiln, failing one the nearest trading post
      Object.assign(inv, { stone: 80, bricks: 0, planks: 20, iron: 20 });
      const k0 = own('kiln')[0], a1 = center.at(); out.centerPost = k0 ? a1 === k0 : isPost(a1); out.hadKiln = !!k0;
      const kiln = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'kiln', x: t.x - 30, z: t.z + 30, face: 0 });
      const a2 = center.at(); out.centerKiln = a2 && (a2 === kiln || own('kiln').includes(a2)); __E('removeStruct')(kiln);
      raise(); out.tier4 = t.tier;
      const beacon = S.g.find(g => g.id === 'beacon'); out.beacon = !!beacon;
      if (beacon) {
        Object.assign(inv, { stone: 80, bricks: 100, steel: 0 });
        const f0 = own('forge')[0], b1 = beacon.at(); out.beaconPost = f0 ? b1 === f0 : isPost(b1); out.hadForge = !!f0;
        const forge = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'forge', x: t.x + 30, z: t.z - 30, face: 0 });
        const b2 = beacon.at(); out.beaconForge = b2 && (b2 === forge || own('forge').includes(b2)); __E('removeStruct')(forge);
        out.beaconNeed = JSON.stringify(beacon.need && beacon.need());
      }
    } finally { restore(); }
    return out;
  }, [MARK, POST]);
  console.log(JSON.stringify(r));
  assert.equal(r.tier3, 3); assert.equal(r.tier4, 4);
  assert.equal(r.centerPost, true, 'bricks short and no kiln: the City Center points at a trading post: ' + JSON.stringify(r));
  assert.equal(r.centerKiln, true, 'with a kiln of your own, at the kiln');
  assert.equal(r.beacon, true, 'Strength ends with a Grand Beacon goal');
  assert.equal(r.beaconPost, true, 'steel short and no forge: it points at a trading post');
  assert.equal(r.beaconForge, true, 'with a forge of your own, at the forge');
  assert.deepEqual(errors, []);
});
