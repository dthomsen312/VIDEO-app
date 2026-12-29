// The realm ladder's first rung of food (the owner, 20 December: "a farmhouse, if they have wood, and then they're able to
// bring animals to the farm that they find around the world. And once the animals are brought to the farm, they start
// reproducing and creating more food. Not an infinite supply, but a steady kind of supply. And as you keep upgrading it,
// that farm will grow bigger and bigger with more and more animals"). A Farmhouse with a fenced paddock: lead a sheep, a
// goat, a cow, a pig or a chicken into it and it joins the herd; two of a kind breed while the herder works; milk, eggs
// and, from a full paddock, meat go to your stores; enlarging the farmhouse grows the paddock and the room in it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/pasture.test.mjs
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
  // (the actions and the herd are the game's own, inside its block: a door to them for the test)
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
  // a fire lit where the world began, raised to the Hearth, and a farmhouse of yours on open ground 30 m from it
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; R.step(3, 1 / 30);
    // the most level open ground within 25 to 45 m of the fire
    let best = null;
    for (let a = 0; a < 6.28; a += 0.26) for (const d of [25, 32, 39, 45]) {
      const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, h = R.groundAt(x, z); if (h < 1) continue;
      let worst = 0; for (let b = 0; b < 6.28; b += 0.79) worst = Math.max(worst, Math.abs(R.groundAt(x + Math.cos(b) * 9, z + Math.sin(b) * 9) - h));
      if (__E('structs').some(s => Math.hypot(s.x - x, s.z - z) < 16)) continue;
      if (!best || worst < best.w) best = { x, z, w: worst };
    }
    const s = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'pasture', x: best.x, z: best.z, face: 0 });
    window.__pen = s; R.step(3, 1 / 30);
    return { tier: t.tier, fac: P.fac, pen: s && { id: s.id, type: s.type, x: s.x, z: s.z }, w: best.w };
  });
});
after(async () => { if (browser) await browser.close(); });

// stand by an animal and take the action that names leading it
const LEAD = `(m) => { const R = realmstead, P = R.player; P.x = m.x + 1.6; P.z = m.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
  const a = __E('getActions')().find(a => a.key === 'E' && /Lead/.test(a.label)); if (a && a.ok) a.run(); return a ? { label: a.label, ok: a.ok } : null; }`;

test('a farmhouse stands with a fenced paddock; a sheep and a cow you lead into it join your herd', { timeout: 120000 }, async () => {
  assert.ok(T && T.tier === 2 && T.pen && T.pen.type === 'pasture', 'a realm at the Hearth with a farmhouse: ' + JSON.stringify(T));
  const r = await page.evaluate(LEAD => {
    const R = realmstead, P = R.player, s = window.__pen, lead = eval(LEAD), out = {};
    out.lvl = s.lvl; out.R = __E('pastureR')(s); out.cap = __E('pastureCap')(s); out.herd0 = JSON.stringify(s.herd || {});
    out.model = !!s.group;
    const bring = kind => {
      const a = 1.2, m = __E('spawnAnimal')(kind, s.x + Math.cos(a) * (out.R + 6), s.z + Math.sin(a) * (out.R + 6));
      const got = lead(m), led = !!m.led;
      // you walk into the paddock; it follows you in
      P.x = s.x; P.z = s.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
      let k = 0; for (; k < 40 && !m.pen; k++) R.step(10, 1 / 30);
      return { got, led, pen: m.pen === s.id, frames: k * 10, inside: Math.hypot(m.x - s.x, m.z - s.z) <= out.R, dead: !!m.dead };
    };
    out.sheep = bring('sheep'); out.cow = bring('cow');
    out.herd = JSON.parse(JSON.stringify(s.herd || {}));
    return out;
  }, LEAD);
  console.log('lead:', JSON.stringify(r));
  assert.equal(r.lvl, 1, 'a new farmhouse is of the first size');
  assert.equal(r.R, 6.5, 'its paddock 6.5 m round');
  assert.equal(r.cap, 8, 'room for 8 head');
  assert.equal(r.herd0, '{}', 'and no animals in it yet');
  assert.ok(r.model, 'it stands in the world');
  assert.ok(r.sheep.got && r.sheep.got.ok && r.sheep.led, 'beside a sheep you can lead it: ' + JSON.stringify(r.sheep));
  assert.ok(r.sheep.pen && r.sheep.inside && !r.sheep.dead, 'it follows you into the paddock and stays in it: ' + JSON.stringify(r.sheep));
  assert.ok(r.cow.pen && r.cow.inside, 'and so does a cow: ' + JSON.stringify(r.cow));
  assert.deepEqual(r.herd, { sheep: 1, cow: 1 }, 'the herd counts them');
  assert.deepEqual(errors, []);
});

test('you lead four at once; one left 30 m behind is let go', { timeout: 60000 }, async () => {
  const r = await page.evaluate(LEAD => {
    const R = realmstead, P = R.player, s = window.__pen, lead = eval(LEAD);
    const x0 = s.x + 40, z0 = s.z + 10, ms = [];
    for (let i = 0; i < 5; i++) ms.push(__E('spawnAnimal')('chicken', x0 + i * 5, z0));   // each out of reach of the next
    const got = ms.map(m => lead(m)), led = ms.filter(m => m.led).length;
    const fifth = got[4] && got[4].ok;   // offered, and refused
    // you run 60 m off at once: they cannot keep up, and are let go
    P.x += 60; P.y = R.groundAt(P.x, P.z); R.step(30, 1 / 30);
    const after = ms.filter(m => m.led).length;
    for (const m of ms) { m.dead = true; R.scene.remove(m.rig.g); }
    return { led, fifth, after };
  }, LEAD);
  console.log('four:', JSON.stringify(r));
  assert.equal(r.led, 4, 'four follow you');
  assert.equal(r.fifth, false, 'a fifth is not taken');
  assert.equal(r.after, 0, 'left 60 m behind, they are let go');
});

test('you can call a sheep before it shies; led, it keeps up as you walk it home, and is let go when you run off at a sprint', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__pen, slope = __E('slopeAt');
    // a straight 215 m of open dry land, starting 30 to 120 m from the paddock (its trees cleared, as a walk goes round them)
    let path = null;
    for (let ring = 0; ring < 4 && !path; ring++) for (let k = 0; k < 24 && !path; k++) {
      const a = k / 24 * 6.283 + ring * 0.13, x0 = s.x + Math.sin(a) * (30 + ring * 30), z0 = s.z + Math.cos(a) * (30 + ring * 30); let ok = true;
      for (let d = 0; d <= 215 && ok; d += 2.5) { const x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d; if (R.groundAt(x, z) < 1 || slope(x, z) > 0.6 || R.structs.some(o => Math.hypot(o.x - x, o.z - z) < 12)) ok = false; }
      if (ok) path = { x0, z0, dx: Math.sin(a), dz: Math.cos(a) };
    }
    if (!path) return { nowhere: true };
    for (let d = 0; d <= 215; d += 4) __E('clearArea')(path.x0 + path.dx * d, path.z0 + path.dz * d, 3.5);
    P.x = path.x0; P.z = path.z0; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    // a sheep 4.8 m ahead of you: it shies from you at 4 m, and you are offered to lead it before
    const m = __E('spawnAnimal')('sheep', P.x + path.dx * 4.8, P.z + path.dz * 4.8);
    const act = __E('getActions')().find(a => /^Lead the sheep/.test(a.label)), offered = !!act; if (act) act.run();
    // you walk 120 m on (6.2 m a second), the sheep after you
    const walk = (v, n) => { let gmax = 0; for (let i = 0; i < n; i++) { P.x += path.dx * v / 30; P.z += path.dz * v / 30; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; R.step(1, 1 / 30);
      if (m.led) gmax = Math.max(gmax, Math.hypot(m.x - P.x, m.z - P.z)); } return +gmax.toFixed(1); };
    const gmax = walk(6.2, 580), walked = { led: m.led === __E('MY_ID'), gap: +Math.hypot(m.x - P.x, m.z - P.z).toFixed(1), gmax };
    // then you sprint (11.5 m a second) for 8 s: it cannot keep up, and is let go
    walk(11.5, 240); const sprinted = { led: !!m.led };
    m.dead = true; R.scene.remove(m.rig.g);
    return { offered, walked, sprinted };
  });
  console.log('walk home:', JSON.stringify(r));
  assert.ok(!r.nowhere, 'open land for the walk');
  assert.equal(r.offered, true, 'you are offered to lead the sheep 4.8 m off, before it shies from you');
  assert.equal(r.walked.led, true, 'led 120 m at a walk, the sheep is still yours: ' + JSON.stringify(r.walked));
  assert.ok(r.walked.gap < 10 && r.walked.gmax < 12, 'it keeps close behind you: ' + JSON.stringify(r.walked));
  assert.equal(r.sprinted.led, false, 'run off at a sprint, it is let go');
});

// (the owner, 29 December: "I want you to be able to get animals to stop following you by clicking E again on each one")
test('E on a sheep that follows you and it stays there, grazing, while the other still follows; E again and it follows you', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const E = __E, R = realmstead, P = R.player, s = window.__pen, slope = E('slopeAt'), me = E('MY_ID'), put = (x, z) => { Object.assign(P, { x, z, y: R.groundAt(x, z), vx: 0, vy: 0, vz: 0, hp: 100, food: 85 }); };
    let at = null; for (let k = 0; k < 300 && !at; k++) { const a = k * 2.399, d = 34 + k * 0.4, x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; let ok = true; for (let u = -8; u <= 34 && ok; u += 3) for (const v of [-7, 0, 7]) if (R.groundAt(x + u, z + v) < 1 || slope(x + u, z + v) > 0.5 || R.structs.some(o => Math.hypot(o.x - x - u, o.z - z - v) < 12)) ok = false; if (ok) at = { x, z }; } if (!at) return { nowhere: true };
    for (let u = -8; u <= 34; u += 4) E('clearArea')(at.x + u, at.z, 9); put(at.x, at.z);
    const look = m => { R.cam.yaw = Math.atan2(m.x - P.x, m.z - P.z); }, act = m => { look(m); const a = E('getActions')().find(a => a.key === 'E' && /sheep/.test(a.label)); return a || { label: 'none', run() {} }; }, off = (m, q) => +Math.hypot(m.x - q.x, m.z - q.z).toFixed(1), o = { said: [] };
    const A = E('spawnAnimal')('sheep', P.x + 4.6, P.z + 1), B = E('spawnAnimal')('sheep', P.x + 4.6, P.z - 1); A.x = P.x + 4.6; A.z = P.z + 1; B.x = P.x + 4.6; B.z = P.z - 1.6;
    for (const m of [A, B]) { const a = act(m); o.said.push(a.label); a.run(); } o.led = [A.led === me, B.led === me];
    const walk = (n, v) => { for (let i = 0; i < n; i++) { put(P.x + v / 30, P.z); R.step(1, 1 / 30); } }, stand = n => { for (let i = 0; i < n; i++) { put(P.x, P.z); R.step(1, 1 / 30); } };
    walk(60, 4); stand(60); o.near = [off(A, P), off(B, P)];
    // your back to them, nothing is offered: no words on the screen all the way home
    R.cam.yaw = Math.atan2(P.x - A.x, P.z - A.z); o.back = E('getActions')().filter(a => /sheep/.test(a.label)).length;
    const a = act(A); o.said.push(a.label); a.run(); o.told = [!!A.led, B.led === me]; const was = { x: A.x, z: A.z }; stand(120); o.stood = off(A, was); walk(120, 4); stand(60); o.left = off(A, was); o.gap = [off(A, P), off(B, P)]; o.still = [!!A.led, B.led === me];
    // back to it: it knows you, and comes when called again
    for (let i = 0; i < 400 && off(A, P) > 3; i++) { const d = Math.hypot(A.x - P.x, A.z - P.z); put(P.x + (A.x - P.x) / d * 0.13, P.z + (A.z - P.z) / d * 0.13); R.step(1, 1 / 30); } o.met = off(A, P); const b = act(A); o.said.push(b.label); b.run(); o.again = A.led === me;
    // struck, it runs from you, let go or not
    act(A).run(); stand(5); const hit = { x: A.x, z: A.z }; A.hp = 25; R.hurtMob(A, 3, P.x, P.z); stand(90); o.ran = off(A, hit); for (const m of [A, B]) { m.dead = true; R.scene.remove(m.rig.g); } return o;
  });
  console.log('stay:', JSON.stringify(r)); assert.ok(!r.nowhere, 'open land for it'); assert.deepEqual(r.led, [true, true], 'both follow: ' + JSON.stringify(r)); assert.ok(r.near[0] < 4 && r.near[1] < 4, 'close behind you: ' + JSON.stringify(r)); assert.equal(r.back, 0, 'nothing said while you walk on: ' + JSON.stringify(r));
  assert.deepEqual(r.said, ['Lead the sheep', 'Lead the sheep', 'Let the sheep stay', 'Lead the sheep'], 'one key, by turns: ' + JSON.stringify(r)); assert.deepEqual(r.told, [false, true], 'the one you looked at is let go, not the other: ' + JSON.stringify(r));
  assert.ok(r.stood < 3.5, 'it does not run from you as you stand by it: ' + JSON.stringify(r)); assert.ok(r.left < 9 && r.gap[0] > 9 && r.gap[1] < 5, 'you go on with the other; it stays about where you left it: ' + JSON.stringify(r)); assert.deepEqual(r.still, [false, true]); assert.ok(r.met < 3.1 && r.again, 'you walk up to it and it follows again: ' + JSON.stringify(r)); assert.ok(r.ran > 5, 'struck, it runs: ' + JSON.stringify(r));
});

test('a farmhouse is not set where its house, behind the paddock, would sink into rising ground; on level ground it is', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, slope = __E('slopeAt'), spot = __E('placementSpot'), ahead = __E('footR')('pasture') * 0.75 + 1.6;
    R.give('wood', 60);
    // open ground near your fire, 2 m squares as building goes: the paddock's middle gentle, and the ground 12.9 m on
    // (where the farmhouse stands) either rising (more than 0.8 m above it) or level all round the house
    const F = window.__fire, clear = (x, z) => R.groundAt(x, z) > 1.2 && slope(x, z) < 0.35 && Math.hypot(x - F.x, z - F.z) < 140 && !R.structs.some(o => Math.hypot(o.x - x, o.z - z) < 40) && !__E('CITIES').some(c => Math.hypot(c.x - x, c.z - z) < c.R + 30) && !__E('onRoad')(x, z, 9);
    const house = (x, z, fx, fz) => { const hx = x + fx * 12.9, hz = z + fz * 12.9, y0 = R.groundAt(x, z); let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[0, 0], [-2.6, -2.2], [2.6, -2.2], [-2.6, 2.2], [2.6, 2.2]]) { const g = R.groundAt(hx + fz * u + fx * v, hz - fx * u + fz * v) - y0; lo = Math.min(lo, g); hi = Math.max(hi, g); } return { lo, hi }; };
    let bad = null, good = null;
    for (let ring = 0; ring < 12 && !(bad && good); ring++) for (let k = 0; k < 36 && !(bad && good); k++) {
      const a = k / 36 * 6.283 + ring * 0.37, d = 30 + ring * 9, x = Math.round((F.x + Math.sin(a) * d) / 2) * 2, z = Math.round((F.z + Math.cos(a) * d) / 2) * 2;
      if (!clear(x, z)) continue;
      for (let j = 0; j < 8; j++) { const b = j / 8 * 6.283, fx = Math.sin(b), fz = Math.cos(b), px = x - fx * ahead, pz = z - fz * ahead;
        if (R.groundAt(px, pz) < 1 || R.groundAt(x + fx * 12.9, z + fz * 12.9) < 1.2) continue;
        const h = house(x, z, fx, fz);
        if (!bad && h.hi > 0.8 && h.hi < 2.5) bad = { x, z, yaw: b, px, pz, h };
        else if (!good && Math.abs(h.lo) < 0.12 && Math.abs(h.hi) < 0.12 && slope(x, z) < 0.15) good = { x, z, yaw: b, px, pz, h };
      } }
    // (a store of yours 12 m in front of the paddock's middle makes it your land: a realm grows by what it builds)
    const at = q => { if (!q) return null; const fx = Math.sin(q.yaw), fz = Math.cos(q.yaw), ws = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'woodstore', x: q.x - fx * 12, z: q.z - fz * 12, face: 0 });
      P.x = q.px; P.z = q.pz; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; R.cam.yaw = q.yaw;
      const s = spot('pasture'), own = __E('ownerAt')(q.x, q.z) === P.fac; __E('removeStruct')(ws);
      return { ok: s.ok, why: s.why, at: Math.hypot(s.x - q.x, s.z - q.z) < 0.01, own, rise: +q.h.hi.toFixed(2) }; };
    const out = { bad: at(bad), good: at(good) };
    P.x = window.__pen.x + 30; P.z = window.__pen.z; P.y = R.groundAt(P.x, P.z);
    return out;
  });
  console.log('house ground:', JSON.stringify(r));
  assert.ok(r.bad && r.bad.at && r.bad.own, 'a paddock site on your land whose farmhouse ground rises: ' + JSON.stringify(r));
  assert.ok(r.good && r.good.at && r.good.own, 'a level site on your land: ' + JSON.stringify(r));
  assert.equal(r.bad.ok, false, 'where the farmhouse would sink into rising ground it is not set: ' + JSON.stringify(r.bad));
  assert.equal(r.bad.why, 'The farmhouse needs level ground');
  assert.equal(r.good.ok, true, 'on level ground it is: ' + JSON.stringify(r.good));
});

test('two of a kind breed while the herder works, never past the room; a full paddock\'s young go to the pot', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__pen, inv = __E('inv'), out = {};
    // a herder of yours at work there
    const v = __E('spawnUnit')('villager', P.fac, s.x + 2, s.z + 2); for (const o of s.workers || []) if (o !== v) o.job = null; s.workers = [v]; v.job = s;
    P.x = s.x + 20; P.z = s.z; P.y = R.groundAt(P.x, P.z);
    for (let k = 0; k < 30 && !v.working; k++) R.step(10, 1 / 30);
    out.working = !!v.working;
    const tick = n => { for (let i = 0; i < n; i++) { v.working = true; __E('pastureTick')(); } };
    s.herd = { pig: 2 }; s.bred = {}; tick(25); out.pigs1 = s.herd.pig;          // a day: two pigs have a third
    s.herd = { cow: 1, sheep: 1 }; s.bred = {}; tick(75); out.singles = JSON.stringify(s.herd);   // three days, one of each: none
    // a full paddock: 8 head; its young go to meat in your stores
    s.herd = { pig: 4, sheep: 4 }; s.bred = {}; inv.meat = 0; tick(50);
    out.full = JSON.stringify(s.herd); out.meatPending = s.cull ? JSON.stringify(s.cull) : null;
    for (let i = 0; i < 25; i++) { v.working = true; __E('colonyTick')(); }
    out.meat = inv.meat || 0;
    // no herder: no young
    s.workers = []; v.job = null; s.herd = { pig: 2 }; s.bred = {}; for (let i = 0; i < 50; i++) __E('pastureTick')(); out.idle = s.herd.pig;
    v.dead = true; R.scene.remove(v.rig.g);
    return out;
  });
  console.log('breed:', JSON.stringify(r));
  assert.ok(r.working, 'the herder comes to work');
  assert.equal(r.pigs1, 3, 'two pigs have a third in a day');
  assert.equal(r.singles, JSON.stringify({ cow: 1, sheep: 1 }), 'one of a kind has no young');
  assert.equal(r.full, JSON.stringify({ pig: 4, sheep: 4 }), 'a full paddock grows no more');
  assert.ok(r.meat >= 4, 'its young went to the pot: meat ' + r.meat);
  assert.equal(r.idle, 2, 'with no herder at work, no young');
});

test('the herd gives milk and eggs to your stores, and your people and you eat them', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__pen, inv = __E('inv'), C = __E('colony'), out = {};
    const v = __E('spawnUnit')('villager', P.fac, s.x + 2, s.z + 2); s.workers = [v]; v.job = s;
    s.herd = { cow: 2, chicken: 8 }; s.bred = {}; s.cull = {}; inv.milk = 0; inv.eggs = 0;
    for (const k of ['bread', 'cooked', 'grain', 'flour', 'berries', 'mushrooms']) inv[k] = 0;
    C.foodDebt = 0;
    for (let i = 0; i < 25; i++) { v.working = true; __E('runWork')(s, 1, inv, C.stats, C.tech); }
    out.milk = inv.milk; out.eggs = inv.eggs;
    // your people eat them when there is nothing better
    inv.milk = 5; inv.eggs = 5; const m0 = inv.milk + inv.eggs; C.foodDebt = 2.5; __E('colonyTick')();
    out.eaten = m0 - (inv.milk + inv.eggs);
    // and so can you
    inv.milk = 0; inv.eggs = 1; P.food = 40; __E('eat')(); out.egg = { food: P.food, eggs: inv.eggs };
    inv.milk = 1; P.food = 40; __E('eat')(); out.milkDrink = { food: P.food, milk: inv.milk };
    out.names = [__E('RES_NAME').milk, __E('RES_NAME').eggs];
    s.workers = []; v.dead = true; R.scene.remove(v.rig.g);
    return out;
  });
  console.log('food:', JSON.stringify(r));
  assert.ok(r.milk >= 2 && r.milk <= 3, 'two cows give milk for about two people a day: ' + r.milk);
  assert.ok(r.eggs >= 1 && r.eggs <= 2, 'eight hens a little: ' + r.eggs);
  assert.ok(r.eaten >= 2, 'your people ate milk and eggs: ' + r.eaten);
  assert.ok(r.egg.food > 40 && r.egg.eggs === 0, 'you eat an egg: ' + JSON.stringify(r.egg));
  assert.ok(r.milkDrink.food > 40 && r.milkDrink.milk === 0, 'and drink milk: ' + JSON.stringify(r.milkDrink));
  assert.deepEqual(r.names, ['Milk', 'Eggs']);
});

test('enlarging the farmhouse grows its paddock and the room in it', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__pen, inv = __E('inv'), out = {};
    out.r0 = __E('pastureR')(s);
    // at the farmhouse's door
    const d = __E('farmhouseDoor')(s); P.x = d.x; P.z = d.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    let a = __E('getActions')().find(a => /Enlarge/.test(a.label)); out.a = a ? { label: a.label, ok: a.ok } : null;
    const cost = __E('pastureUpCost')(s), had = {}; for (const k in cost) { had[k] = inv[k] || 0; R.give(k, cost[k]); }
    a = __E('getActions')().find(a => /Enlarge/.test(a.label)); if (a && a.ok) a.run(); R.step(3, 1 / 30);
    out.lvl = s.lvl; out.r1 = __E('pastureR')(s); out.cap1 = __E('pastureCap')(s);
    out.paid = Object.keys(cost).every(k => (inv[k] || 0) === had[k]);
    return out;
  });
  console.log('enlarge:', JSON.stringify(r));
  assert.ok(r.a, 'at the farmhouse you can enlarge it: ' + JSON.stringify(r.a));
  assert.equal(r.lvl, 2, 'it is of the second size');
  assert.equal(r.r1, 8, 'its paddock 8 m round');
  assert.equal(r.cap1, 14, 'room for 14 head');
  assert.ok(r.paid, 'and you paid for it');
});

test('the herd is shown in the paddock while you are near, gone when you leave, and as many again when you come back', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, s = window.__pen, out = {};
    s.herd = { sheep: 3, cow: 1, chicken: 2 };
    const shown = () => R.mobs.filter(m => !m.dead && m.pen === s.id);
    const inside = () => shown().every(m => Math.hypot(m.x - s.x, m.z - s.z) <= __E('pastureR')(s) + 0.01);
    P.x = s.x + 30; P.z = s.z; P.y = R.groundAt(P.x, P.z); R.step(90, 1 / 30);
    out.near = shown().length; out.in1 = inside();
    R.step(300, 1 / 30); out.in2 = inside();
    P.x = s.x + 420; P.y = R.groundAt(P.x, P.z); R.step(90, 1 / 30); out.far = shown().length; out.herdFar = JSON.stringify(s.herd);
    P.x = s.x + 30; P.y = R.groundAt(P.x, P.z); R.step(90, 1 / 30); out.back = shown().length;
    out.kinds = shown().map(m => m.kind).sort().join(',');
    return out;
  });
  console.log('shown:', JSON.stringify(r));
  assert.equal(r.near, 6, 'six head shown near: ' + JSON.stringify(r));
  assert.ok(r.in1 && r.in2, 'all inside the fence, ten seconds on as well');
  assert.equal(r.far, 0, 'none shown 420 m off');
  assert.equal(r.herdFar, JSON.stringify({ sheep: 3, cow: 1, chicken: 2 }), 'the herd is kept');
  assert.equal(r.back, 6, 'and shown again when you come back');
  assert.equal(r.kinds, 'chicken,chicken,cow,sheep,sheep,sheep');
});

test('a saved world keeps the farmhouse, its size and its herd', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, s = window.__pen;
    s.herd = { goat: 2, pig: 3 };
    const d = JSON.parse(JSON.stringify(__E('serialize')()));
    R.loadGame(d);
    const s2 = __E('structs').find(o => o.type === 'pasture');
    return s2 ? { lvl: s2.lvl, herd: s2.herd, R: __E('pastureR')(s2) } : null;
  });
  console.log('save:', JSON.stringify(r));
  assert.ok(r, 'the farmhouse is there');
  assert.equal(r.lvl, 2, 'of its size');
  assert.deepEqual(r.herd, { goat: 2, pig: 3 }, 'with its herd');
  assert.deepEqual(errors, []);
});
