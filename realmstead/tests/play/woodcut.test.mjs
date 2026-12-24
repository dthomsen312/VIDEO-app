// Woodcutters walk out to the trees and fell them (the owner, 23 December: "if somebody puts down a lumber yard, period, I
// want those workers to be able to walk a good distance to the forest nearby or trees nearby within their area to try and
// get wood. It doesn't have to be within the immediate surroundings of the village"). A lumber camp's workers stood at its
// log pile, 3 to 8 m from it, swinging at nothing, and no tree round it ever fell. Now, while someone is near enough to see
// them, each walks out to a tree of the land in view within 80 m of the camp, works it, fells it and walks back.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/woodcut.test.mjs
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
  // (the land's squares, the work spots and the clock are the game's own, inside its block: a door to them for the test)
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
  // (since edits110 a hunting beast takes a woodcutter alone at its tree, pinned by exposed.test.mjs: this test is about the
  // felling, so none is let near the camp)
  await page.evaluate(() => { window.__calm = () => { const s = window.__camp; if (!s) return; for (const b of __E('mobs')) if (!b.dead && __E('beast')(b) && Math.hypot(b.x - s.x, b.z - s.z) < 160) __E('killMob')(b, false); }; });
  // a fire lit where the world began, raised to the Hearth, and a lumber camp of yours on its land with no tree within 22 m
  // of it (the nearer ones taken away for the test and put back at its end) and trees between 22 and 80 m in the land in view
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; R.step(3, 1 / 30);
    const chunks = __E('chunks'), isWoody = __E('isWoody'), ownerAt = __E('ownerAt');
    const trees = (x, z, r0, r1, drawn) => { const L = []; for (const c of chunks.values()) if (c.objs && (!drawn || c.group)) for (const o of c.objs) { if (!o.alive || o.cleared || o.giant || !isWoody(o.t)) continue; const d = Math.hypot(o.x - x, o.z - z); if (d >= r0 && d < r1) L.push(o); } return L; };
    // a place 12 to 30 m from the fire, on your land and on dry, gentle ground, with the most trees between 25 and 70 m
    let p = null, best = -1;
    for (let ring = 0; ring < 4; ring++) for (let a = 0; a < 12; a++) {
      const ang = a * Math.PI / 6 + ring * 0.29, d = 12 + ring * 6, x = t.x + Math.sin(ang) * d, z = t.z + Math.cos(ang) * d;
      if (ownerAt(x, z) !== P.fac || R.groundAt(x, z) < 0.6 || __E('slopeAt')(x, z) > 0.5) continue;
      if (R.structs.some(s => s !== t && Math.hypot(s.x - x, s.z - z) < 9)) continue;
      const n = trees(x, z, 25, 70, true).length; if (n > best) { best = n; p = { x, z }; }
    }
    if (!p || best < 3) return { tier: t.tier, nowhere: true, best };
    const killed = trees(p.x, p.z, 0, 22, false); for (const o of killed) o.alive = false; window.__killed = killed;
    const s = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'lumber', x: p.x, z: p.z, face: 0 }); window.__camp = s;
    // two villagers by the camp, set to work there (any settler already come is sent away, so the fire has no room for more)
    for (const m of __E('myVillagers')()) m.dead = true;
    for (let i = 0; i < 2; i++) __E('spawnUnit')('villager', P.fac, s.x + 2 - 4 * i, s.z + 2);
    __E('jobsTick')(); window.__calm();
    // you stand 15 m from the camp, away from where its trees are
    const a = Math.atan2(t.x - s.x, t.z - s.z); P.x = s.x + Math.sin(a) * 15; P.z = s.z + Math.cos(a) * 15; P.y = R.groundAt(P.x, P.z);
    return { tier: t.tier, camp: { x: s.x, z: s.z }, killed: killed.length, ring: trees(s.x, s.z, 22, 80, true).length, workers: (s.workers || []).length };
  });
});
after(async () => { if (browser) await browser.close(); });

test("a camp's woodcutters walk out to a tree 22 to 80 m off and work it, at work all the way", async () => {
  assert.ok(T && T.tier === 2 && !T.nowhere, 'a realm of your own at the Hearth with a place for a camp: ' + JSON.stringify(T));
  assert.equal(T.workers, 2, 'two woodcutters at the camp');
  assert.ok(T.ring >= 3, 'trees between 22 and 80 m of the camp in the land in view: ' + T.ring);
  const r = await page.evaluate(() => {
    const R = realmstead, s = window.__camp, chunks = __E('chunks'), isWoody = __E('isWoody');
    const nearTree = m => { let td = 99, drawn = false; for (const c of chunks.values()) if (c.objs) for (const o of c.objs) { if (!o.alive || !isWoody(o.t)) continue; const e = Math.hypot(o.x - m.x, o.z - m.z); if (e < td) { td = e; drawn = !!c.group; } } return { td, drawn }; };
    window.__calm(); R.step(60, 1 / 30);
    const out = [], far = [], idle = [];
    for (let k = 0; k < 75; k++) {
      window.__calm(); R.step(30, 1 / 30);
      for (const m of s.workers) { const d = Math.hypot(m.x - s.x, m.z - s.z); if (d > 12) { out.push(!!m.working || !!m.threat); if (!m.working) idle.push({ k, d: Math.round(d), threat: m.threat ? m.threat.kind : null, tree: !!m.tree, back: !!m.wback, stuck: +(m.stuck || 0).toFixed(1) }); } far.push(Math.round(d)); }
    }
    const now = s.workers.map(m => { const d = Math.hypot(m.x - s.x, m.z - s.z), n = nearTree(m); return { d: +d.toFixed(1), td: +n.td.toFixed(2), drawn: n.drawn, working: !!m.working, moving: !!m.moving, own: m.tree ? +Math.hypot(m.tree.x - m.x, m.tree.z - m.z).toFixed(2) : null, cr: m.tree ? +m.wcr.toFixed(2) : null, stuck: +(m.stuck || 0).toFixed(1), back: !!m.wback }; });
    return { now, out: out.length, outIdle: out.filter(w => !w).length, idle: idle.slice(0, 8), maxD: Math.max(...far) };
  });
  console.log('woodcutters:', JSON.stringify(r));
  assert.ok(r.now.some(w => w.d > 20 && w.td < 1.9 && w.drawn && w.working), 'a woodcutter more than 20 m from the camp, at work within an axe\'s reach of a standing tree (1.9 m of its middle) in the land in view: ' + JSON.stringify(r.now));
  // at their tree, each stands where its trunk's collider lets one come (its edge and a body's width, 0.42 m) and no farther off
  // than its edge and 0.65 m: an axe reaches the bark
  assert.ok(r.now.every(w => w.own === null || w.moving || w.own <= w.cr + 0.65), 'each woodcutter at a tree within its trunk\'s collider and 0.65 m: ' + JSON.stringify(r.now));
  assert.ok(r.out > 0, 'woodcutters seen more than 12 m from the camp');
  // (one fleeing a beast or an enemy is not at work, and is not counted: villagerAI's own rule, as at the camp)
  assert.equal(r.outIdle, 0, 'at work all the way out and back (' + r.outIdle + ' of ' + r.out + ' looks away from the camp not at work, fleeing nothing: ' + JSON.stringify(r.idle) + ')');
  assert.ok(r.maxD <= 85, 'none farther than the camp\'s reach: ' + r.maxD);
});

test('a tree worked long enough falls: gone from the land and its drawing, growing back, the forest laid out once for it', async () => {
  const r = await page.evaluate(() => {
    window.__calm();
    const R = realmstead, s = window.__camp, m = s.workers.find(m => !m.dead && m.tree && m.cutT), o = m && m.tree;
    if (!o) return { none: true };
    m.cut = m.cutT - 0.1;
    const fs = []; let fellAt = -1;
    for (let i = 0; i < 30; i++) { __pump(1, 16.7); fs.push(R.CHW.fs || ''); if (fellAt < 0 && !o.alive) fellAt = i; }
    // (an instance is hidden by the game's zero-scale matrix, ZERO, whose last element is 1)
    const k = __E('meshKey')(o), A = o.c.objM && o.c.objM[k], Z = __E('ZERO').elements, gone = A ? Array.from(A.slice(o.mi * 16, o.mi * 16 + 16)).every((v, i) => v === Z[i]) : null;
    return { fellAt, alive: o.alive, growsBack: o.respawnAt > __E('time'), listed: __E('respawnList').includes(o), gone, fs, nextTree: m.tree === o ? 'same' : m.tree ? 'other' : 'none' };
  });
  console.log('the fell:', JSON.stringify(r));
  assert.ok(!r.none, 'a woodcutter at a tree');
  assert.equal(r.alive, false, 'the tree is down');
  assert.ok(r.growsBack && r.listed, 'and grows back in its time');
  assert.equal(r.gone, true, 'gone from the drawing of its land');
  const lays = r.fs.filter(f => f).length, running = r.fs.some((f, i) => f && r.fs[i + 1]);
  assert.ok(lays <= 2 && !running, 'the forest laid out at most twice in those 30 frames, never two running: ' + r.fs.join(','));
  assert.notEqual(r.nextTree, 'same', 'the woodcutter leaves the fallen tree');
});

test('away from everyone the woodcutters work at the camp as before, and the trees taken away come back', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__camp, t = window.__fire;
    const a = Math.atan2(s.x - t.x, s.z - t.z) + Math.PI; P.x = s.x + Math.sin(a) * 300; P.z = s.z + Math.cos(a) * 300; P.y = R.groundAt(P.x, P.z);
    for (let k = 0; k < 60; k++) R.step(30, 1 / 30);
    const at = s.workers.map((m, i) => { const sp = __E('workSpot')(s, i, m); return { off: +Math.hypot(sp.x - m.x, sp.z - m.z).toFixed(2), tree: !!m.tree }; });
    for (const o of window.__killed) o.alive = true;
    return { at };
  });
  console.log('away:', JSON.stringify(r));
  assert.ok(r.at.every(w => w.off < 1.5 && !w.tree), 'each woodcutter at its work spot by the camp, out to no tree: ' + JSON.stringify(r.at));
  assert.deepEqual(errors, []);
});

test("in a shared world a woodcutter's fallen tree is sent to friends as a tree you fell is", async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__camp, t = window.__fire;
    // back by the camp, until a woodcutter is out at a tree again
    const a = Math.atan2(t.x - s.x, t.z - s.z); P.x = s.x + Math.sin(a) * 15; P.z = s.z + Math.cos(a) * 15; P.y = R.groundAt(P.x, P.z);
    let m = null; for (let k = 0; k < 90 && !m; k++) { window.__calm(); R.step(30, 1 / 30); m = s.workers.find(m => !m.dead && m.tree); }
    if (!m) return { none: true };
    // the room as online.js makes it (a stand-in that writes each message as text), the page the host
    const o = m.tree, net = __E('net'), MP = __E('MP'), room0 = MP.room, act0 = net.active, host0 = net.isHost, sent = [];
    MP.room = { connected: () => true, emit: (topic, data) => { sent.push(JSON.stringify({ topic, data })); return Promise.resolve(); } };
    net.active = true; net.isHost = true; __E('WOOD').lastFell = -1e9;
    let err = null; try { __E('woodFell')(m, o); } catch (e) { err = String(e).slice(0, 200); }
    net.active = act0; net.isHost = host0; MP.room = room0;
    return { err, alive: o.alive, want: { t: 'obj', cx: o.c.cx, cz: o.c.cz, i: o.c.objs.indexOf(o), at: Math.round(o.respawnAt * 100) / 100 }, sent: sent.map(x => JSON.parse(x)).filter(f => f.topic === 'w').map(f => f.data) };
  });
  console.log('sent:', JSON.stringify(r));
  assert.ok(!r.none, 'a woodcutter out at a tree again');
  assert.equal(r.err, null, 'no throw');
  assert.equal(r.alive, false, 'the tree is down');
  assert.deepEqual(r.sent, [r.want], 'one world message, the tree down in its square and when it grows back');
  assert.deepEqual(errors, []);
});
