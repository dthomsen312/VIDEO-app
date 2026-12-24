// Workers alone outside the walls can be killed unseen (the owner, 23 December: "An enemy would also be able to sneak kill
// these people if nobody saw them. While they're outside the walls of your city or town working"). A worker at work outside
// its realm's walls and its own towns, with no soldier, ruler or player of its realm or an ally within 30 m, is exposed: busy,
// it sees what comes at it only close and in front of it, and a blow it never saw coming kills it. Soldiers of a realm the
// AI rules at war with its realm, outlaws and hunting beasts take it; your own troops never do; an enemy player's unseen
// blow kills it too. A realm loses at most one so in five minutes, its ruler is told, and the killer earns nothing.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/exposed.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
const errors = [];

// (in the page) a woodcutter of the camp at its tree, chopping, after up to `secs` seconds
const AT_TREE = `(secs) => { const R = realmstead, s = window.__camp; let w = null;
  for (let k = 0; k < secs && !w; k++) { R.step(30, 1 / 30); w = s.workers.find(m => !m.dead && m.tree && !m.moving && Math.hypot(m.tree.x - m.x, m.tree.z - m.z) <= m.wcr + 0.7); }
  if (w) R.step(36, 1 / 30); return w; }`;
// (in the page) you set down `d` m from (x, z), on dry ground, the first way round from `a` that has it; then a second and
// more of play, so everyone has looked round with you there
const STAND = `(x, z, d, a) => { const R = realmstead, P = R.player;
  for (let k = 0; k < 16; k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.39, px = x + Math.sin(b) * d, pz = z + Math.cos(b) * d;
    if (R.groundAt(px, pz) > 0.4 || k === 15) { P.x = px; P.z = pz; P.y = R.groundAt(px, pz); P.vx = P.vz = P.vy = 0; break; } }
  R.step(40, 1 / 30); P.hp = 100; return Math.hypot(P.x - x, P.z - z); }`;
// (in the page) a villager given the camp `c` as its job, the camp's other hands sent off it
const HIRE = `(v, c) => { for (const o of c.workers || []) if (o !== v && o.job === c) o.job = null; c.workers = [v]; v.job = c; }`;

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
  await page.evaluate(([a, b, c]) => { window.__atTree = eval(a); window.__standAt = eval(b); window.__hire = eval(c); }, [AT_TREE, STAND, HIRE]);
  // a fire lit where the world began, raised to the Hearth (standing stones, no wall), a lumber camp of yours on its land
  // with trees between 25 and 70 m, two woodcutters at it, and you 45 m off on the side away from its trees; an AI realm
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
    for (const m of __E('myVillagers')()) m.dead = true;
    for (let i = 0; i < 2; i++) __E('spawnUnit')('villager', P.fac, s.x + 2 - 4 * i, s.z + 2);
    __E('jobsTick')();
    // you stand 45 m from the camp, on the side away from its trees
    let cx = 0, cz = 0; const ring = trees(s.x, s.z, 25, 70, true); for (const o of ring) { cx += o.x - s.x; cz += o.z - s.z; }
    const a = Math.atan2(-cx, -cz); P.x = s.x + Math.sin(a) * 45; P.z = s.z + Math.cos(a) * 45; P.y = R.groundAt(P.x, P.z);
    window.__stand = { x: P.x, z: P.z };
    // an AI realm with a fire, not the outlaws
    const F = Object.values(__E('facById')).find(f => f && f.id !== P.fac && f.id !== 'outlaws' && !__E('humanRealm')(f) && R.towers.some(o => o.fac === f.id));
    window.__F = F && F.id;
    return { tier: t.tier, camp: { x: +s.x.toFixed(1), z: +s.z.toFixed(1) }, ring: ring.length, workers: (s.workers || []).length, F: F && F.id };
  });
});
after(async () => { if (browser) await browser.close(); });

test("a soldier of a realm at war with yours takes a woodcutter alone outside the walls, one blow it never saw; you are told", async () => {
  assert.ok(T && T.tier === 2 && !T.nowhere && T.workers === 2 && T.F, 'a realm of your own at the Hearth, a camp with two woodcutters, an AI realm: ' + JSON.stringify(T));
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, w = window.__atTree(150);
    if (!w) return { noTree: true };
    // you 50 m to its side
    const toYou = window.__standAt(w.x, w.z, 50, (w.face || 0) + Math.PI / 2);
    const exposed = !!w.exposed, guards = __E('mobs').filter(o => !o.dead && o.fac === P.fac && o.kind === 'soldier' && Math.hypot(o.x - w.x, o.z - w.z) < 30).length;
    __E('setWar')(window.__F, P.fac, true, true);
    // a soldier of theirs 14 m behind the woodcutter (who faces the trunk)
    const a = (w.face || 0) + Math.PI, sol = __E('spawnUnit')('soldier', window.__F, w.x + Math.sin(a) * 14, w.z + Math.cos(a) * 14);
    __E('notesList').length = 0;
    let took = false, last = w.hp; const hits = [];
    for (let i = 0; i < 600 && !w.dead; i++) { R.step(1, 1 / 30); P.hp = 100; if (sol.enemy === w) took = true; if (w.hp !== last) { hits.push(+last.toFixed(1)); last = w.hp; } }
    const notes = __E('notesList').map(n => n.text);
    window.__sol = sol;
    return { exposed, guards, took, dead: !!w.dead, hits, maxHp: w.maxHp, notes, toYou: +toYou.toFixed(1) };
  });
  console.log('soldier:', JSON.stringify(r));
  assert.ok(!r.noTree, 'a woodcutter at its tree');
  assert.equal(r.guards, 0, 'no soldier of yours within 30 m of the woodcutter');
  assert.ok(r.toYou > 30, 'you more than 30 m from it: ' + r.toYou);
  assert.equal(r.exposed, true, 'the woodcutter alone at its tree outside the walls is exposed');
  assert.equal(r.took, true, 'the soldier takes the woodcutter as its foe');
  assert.equal(r.dead, true, 'the woodcutter is killed');
  assert.deepEqual(r.hits, [r.maxHp], 'by one blow, at full health until it fell (health before each blow: ' + JSON.stringify(r.hits) + ')');
  assert.ok(r.notes.some(t => /A worker was killed outside your walls\./.test(t)), 'you are told: ' + JSON.stringify(r.notes));
});

test('for five minutes after, the same realm loses no other worker so', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, F = __E('facById')[P.fac];
    // the camp's other woodcutter, at its tree, you 50 m to its side
    __E('jobsTick')(); const w = window.__atTree(120); if (!w) return { noTree: true };
    window.__standAt(w.x, w.z, 50, (w.face || 0) + Math.PI / 2);
    const a = (w.face || 0) + Math.PI, sol = __E('spawnUnit')('soldier', window.__F, w.x + Math.sin(a) * 10, w.z + Math.cos(a) * 10);
    let took = false; for (let i = 0; i < 300 && !w.dead; i++) { R.step(1, 1 / 30); P.hp = 100; if (sol.enemy === w) took = true; }
    const out = { exposed: !!w.exposed, beyond: __E('beyondWalls')(P.fac, w.x, w.z), cool: __E('lossCool')(P.fac), took, dead: !!w.dead,
      gap: F.lossT !== undefined ? +((__E('time') - F.lossT) * 600).toFixed(0) : null };
    sol.dead = true; if (window.__sol) window.__sol.dead = true;
    return out;
  });
  console.log('cooldown:', JSON.stringify(r));
  assert.ok(!r.noTree, 'the other woodcutter at its tree');
  assert.equal(r.beyond, true, 'it works beyond the walls');
  assert.equal(r.cool, true, 'within five minutes of the last loss (' + r.gap + ' s)');
  assert.equal(r.exposed, false, 'so it is not exposed');
  assert.equal(r.took, false, 'a soldier at war 10 m off does not take it');
  assert.equal(r.dead, false, 'it lives');
});

test('a worker with you within 30 m is not taken; walls and your own town keep workers safe', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__camp, F = __E('facById')[P.fac];
    F.lossT = -1e9;
    const w = s.workers.find(m => !m.dead); if (!w) return { none: true };
    // you 8 m from the woodcutter; a soldier at war 10 m behind it
    const a0 = (w.face || 0) + Math.PI / 2; P.x = w.x + Math.sin(a0) * 8; P.z = w.z + Math.cos(a0) * 8; P.y = R.groundAt(P.x, P.z);
    const a = (w.face || 0) + Math.PI, sol = __E('spawnUnit')('soldier', window.__F, w.x + Math.sin(a) * 10, w.z + Math.cos(a) * 10);
    let took = false, ex = false;
    for (let i = 0; i < 300 && !w.dead; i++) { R.step(1, 1 / 30); P.hp = 100; if (sol.enemy === w) took = true; if (w.exposed) ex = true; }
    sol.dead = true; P.x = window.__stand.x; P.z = window.__stand.z; P.y = R.groundAt(P.x, P.z);
    // beyond the walls: inside a walled fire's circle (the Town Square up) of its realm, or in one of its towns, a worker is
    // not out; past them, or at a holding marked only by standing stones, it is
    const beyond = __E('beyondWalls'), circles = __E('claimCircles'), tierOf = __E('circleTier'), cities = __E('CITIES');
    const C = circles().filter(c => c.t && tierOf(c) >= 3 && c.fac && c.fac !== 'outlaws');
    const walled = C.map(c => { const towns = cities.filter(k => k.t && k.t.fac === c.fac);
      const inTown = (x, z) => towns.some(k => Math.hypot(k.x - x, k.z - z) < k.R);
      const inOther = (x, z) => circles().some(o => o !== c && o.fac === c.fac && o.t && tierOf(o) >= 3 && Math.hypot(o.x - x, o.z - z) < o.r);
      // a point inside the wall's ring but outside every town of the realm, and one 25 m outside the circle and every town
      let inP = null, outP = null;
      for (let i = 0; i < 32 && (!inP || !outP); i++) { const ang = i / 32 * 6.283;
        const xi = c.x + Math.cos(ang) * (c.r - 4), zi = c.z + Math.sin(ang) * (c.r - 4), xo = c.x + Math.cos(ang) * (c.r + 25), zo = c.z + Math.sin(ang) * (c.r + 25);
        if (!inP && !inTown(xi, zi)) inP = { x: xi, z: zi }; if (!outP && !inTown(xo, zo) && !inOther(xo, zo)) outP = { x: xo, z: zo }; }
      return { fac: c.fac, inside: inP ? beyond(c.fac, inP.x, inP.z) : null, outside: outP ? beyond(c.fac, outP.x, outP.z) : null }; });
    const town = cities.find(k => k.t && k.t.fac && k.t.fac !== 'outlaws'), inTown = town ? beyond(town.t.fac, town.x, town.z) : null;
    const camp = beyond(P.fac, s.x, s.z);
    return { took, ex, dead: !!w.dead, walled: walled.slice(0, 6), nWalled: walled.length, inTown, camp };
  });
  console.log('safe:', JSON.stringify(r));
  assert.ok(!r.none, 'a woodcutter left');
  assert.equal(r.ex, false, 'with you within 30 m the woodcutter is never exposed');
  assert.equal(r.took, false, 'the soldier does not take it');
  assert.equal(r.dead, false, 'it lives');
  assert.ok(r.nWalled > 0, 'a walled fire in the world');
  assert.ok(r.walled.every(c => c.inside !== true), 'inside a walled circle of its realm a worker is not beyond the walls: ' + JSON.stringify(r.walled));
  assert.ok(r.walled.some(c => c.outside === true), 'past it, it is: ' + JSON.stringify(r.walled));
  assert.equal(r.inTown, false, 'in a town of its realm a worker is not beyond the walls');
  assert.equal(r.camp, true, 'at a Hearth, marked only by standing stones, a worker at its camp is beyond the walls');
});

test('a wolf takes a woodcutter alone outside the walls when no one is near it', async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, F = __E('facById')[P.fac];
    F.lossT = -1e9; __E('jobsTick')();
    const w = window.__atTree(150); if (!w) return { noTree: true };
    // you 34 m behind the woodcutter, then the wolf 9 m behind it: nearer the woodcutter than its sense, farther from you
    window.__standAt(w.x, w.z, 34, (w.face || 0) + Math.PI);
    const ex = !!w.exposed;
    const b = Math.atan2(P.x - w.x, P.z - w.z), wolf = __E('spawnAnimal')('wolf', w.x + Math.sin(b) * 9, w.z + Math.cos(b) * 9);
    __E('notesList').length = 0;
    for (let i = 0; i < 450 && !w.dead; i++) { R.step(1, 1 / 30); P.hp = 100; }
    const out = { ex, dead: !!w.dead, wolf: !wolf.dead, notes: __E('notesList').map(n => n.text) };
    wolf.dead = true; P.x = window.__stand.x; P.z = window.__stand.z; P.y = R.groundAt(P.x, P.z);
    return out;
  });
  console.log('wolf:', JSON.stringify(r));
  assert.ok(!r.noTree, 'a woodcutter at its tree');
  assert.equal(r.ex, true, 'exposed');
  assert.equal(r.dead, true, 'the wolf kills it within 15 s');
  assert.ok(r.notes.some(t => /A worker was killed outside your walls\./.test(t)), 'you are told: ' + JSON.stringify(r.notes));
});

test("an enemy player's blow from behind kills a worker alone outside the walls, a blow it sees does not; the killer earns nothing", async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, F = __E('facById')[window.__F];
    // a lumber camp of theirs by yours (land of no one's walls), and a worker of theirs at it; you at war with them
    const s = window.__camp, cx = s.x + 30, cz = s.z;
    const c2 = __E('buildFor')(null, F.id, { type: 'lumber', x: cx, z: cz, face: 0 });
    const v = __E('spawnUnit')('villager', F.id, cx + 2, cz + 2); window.__hire(v, c2);
    F.lossT = -1e9;
    // you 60 m off while it settles, then 1.8 m behind it
    window.__standAt(cx, cz, 60, Math.PI / 2);
    for (let k = 0; k < 20 && !(v.job === c2 && v.working); k++) R.step(30, 1 / 30);
    R.step(40, 1 / 30);
    const job = v.job === c2, working = !!v.working, ex = !!v.exposed;
    const a = (v.face || 0) + Math.PI; P.x = v.x + Math.sin(a) * 1.8; P.z = v.z + Math.cos(a) * 1.8; P.y = R.groundAt(P.x, P.z);
    const skills = __E('skills'), pth = __E('pth'), xp0 = skills.combat, rn0 = pth().xp + pth().l * 1e6; __E('notesList').length = 0;
    const hp0 = v.hp; __E('attackMob')(v);
    const one = { job, working, ex, dead: !!v.dead, hp0, hp1: +v.hp.toFixed(1), xp: skills.combat - xp0, renown: pth().xp + pth().l * 1e6 - rn0, notes: __E('notesList').map(n => n.text) };
    // a second worker of theirs, who sees you come: 3 m in front of it, after its look round
    F.lossT = -1e9;
    const v2 = __E('spawnUnit')('villager', F.id, cx - 2, cz + 2); window.__hire(v2, c2);
    window.__standAt(cx, cz, 60, Math.PI / 2);
    for (let k = 0; k < 20 && !(v2.job === c2 && v2.working); k++) R.step(30, 1 / 30);
    R.step(40, 1 / 30);
    const ex2 = !!v2.exposed, b = v2.face || 0; P.x = v2.x + Math.sin(b) * 3; P.z = v2.z + Math.cos(b) * 3; P.y = R.groundAt(P.x, P.z);
    R.step(32, 1 / 30);
    const seen = v2.threat === P, c = Math.atan2(v2.x - P.x, v2.z - P.z); P.x = v2.x - Math.sin(c) * 1.8; P.z = v2.z - Math.cos(c) * 1.8;
    const h2 = v2.hp; __E('attackMob')(v2);
    const two = { ex2, seen, dead: !!v2.dead, hp0: h2, hp1: +v2.hp.toFixed(1) };
    v2.dead = true; P.x = window.__stand.x; P.z = window.__stand.z; P.y = R.groundAt(P.x, P.z);
    return { one, two };
  });
  console.log('enemy player:', JSON.stringify(r));
  assert.ok(r.one.job && r.one.working, 'their worker at work at their camp: ' + JSON.stringify(r.one));
  assert.equal(r.one.ex, true, 'alone outside their walls, exposed');
  assert.equal(r.one.dead, true, 'your one blow from behind kills it (health ' + r.one.hp0 + ' → ' + r.one.hp1 + ')');
  assert.equal(r.one.xp, 0, 'no combat practice for it');
  assert.equal(r.one.renown, 0, 'no renown for it');
  assert.ok(r.one.notes.some(t => /earns you nothing/.test(t)), 'and the killing earns nothing: ' + JSON.stringify(r.one.notes));
  assert.equal(r.two.ex2, true, 'the second worker exposed as well');
  assert.equal(r.two.seen, true, 'it sees you 3 m in front of it');
  assert.equal(r.two.dead, false, 'and a blow it saw coming does not kill it at once (health ' + r.two.hp0 + ' → ' + r.two.hp1 + ')');
});

test("in a shared world a friend's realm is told of its worker killed outside its walls, and a friend's unseen blow kills one of yours", async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, net = __E('net'), MP = __E('MP');
    const F = __E('facById')[window.__F], ruler0 = F.ruler, room0 = MP.room, act0 = net.active, host0 = net.isHost, sent = [];
    const stub = { connected: () => true, emit: (topic, data) => { sent.push(JSON.stringify({ topic, data })); return Promise.resolve(); } };
    let err = null, out = {};
    try {
      // their realm ruled by a friend: a worker of theirs alone outside its walls killed by a soldier at war with them
      MP.room = stub; net.active = true; net.isHost = true;
      F.ruler = 'friend-1'; F.lossT = -1e9;
      const v = __E('spawnUnit')('villager', F.id, P.x + 40, P.z); v.exposed = true;
      __E('killMob')(v, false);
      const v2 = __E('spawnUnit')('villager', F.id, P.x + 44, P.z); v2.exposed = true;
      __E('killMob')(v2, false);
      out.sent = sent.map(x => JSON.parse(x)).filter(f => f.topic === 'p').map(f => f.data);
      F.ruler = ruler0; net.active = act0; net.isHost = host0; MP.room = room0;
      // a friend at war with your realm, behind a worker of yours alone at its tree, you 50 m to its side
      __E('facById')[P.fac].lossT = -1e9; __E('jobsTick')();
      const w = window.__atTree(150);
      if (w) {
        window.__standAt(w.x, w.z, 50, (w.face || 0) + Math.PI / 2);
        out.ex = !!w.exposed;
        MP.room = stub; net.active = true; net.isHost = true;
        // (the host knows a friend's figure by their id, MP.avatars, and counts them among the people about, net.avatars)
        const a = (w.face || 0) + Math.PI, av = { uid: 'friend-2', isAvatar: true, alive: true, fac: F.id, x: w.x + Math.sin(a) * 1.8, z: w.z + Math.cos(a) * 1.8, y: w.y, name: 'Friend' };
        net.avatars.push(av); MP.avatars.set('friend-2', av);
        const hp0 = w.hp;
        __E('hostReq')({ op: 'hit', id: w.id, dmg: 6 }, 'friend-2');
        out.friend = { dead: !!w.dead, hp0, hp1: +w.hp.toFixed(1) };
        net.avatars.splice(net.avatars.indexOf(av), 1); MP.avatars.delete('friend-2');
      } else out.noTree = true;
    } catch (e) { err = String(e && e.stack || e).slice(0, 300); }
    F.ruler = ruler0; net.active = act0; net.isHost = host0; MP.room = room0;
    return { err, ...out };
  });
  console.log('shared:', JSON.stringify(r));
  assert.equal(r.err, null, 'no throw');
  const told = (r.sent || []).filter(d => d.to === 'friend-1' && d.t === 'note' && /A worker was killed outside your walls\./.test(d.text));
  assert.equal(told.length, 1, 'the friend whose realm it is told once, not again for a second loss within five minutes: ' + JSON.stringify(r.sent));
  assert.ok(!r.noTree, 'a woodcutter of yours at its tree');
  assert.equal(r.ex, true, 'exposed');
  assert.equal(r.friend.dead, true, "the friend's one blow from behind kills it (health " + r.friend.hp0 + ' → ' + r.friend.hp1 + ')');
  assert.deepEqual(errors, []);
});
