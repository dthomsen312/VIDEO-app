// The bots' long walks. Found by the bots on seed 4242: a walk to The Golden Fox that set off in the heart of The Ashen
// Dominion, the great city, went straight back across it from one of its road ends to another, through its homes and
// walls; the walker stalled, was set down further on, sometimes on top of the city wall, and stalled again: "could not
// reach The Golden Fox: stuck repeatedly". A walk now leaves a town by the gate that faces the way it is going, and
// crosses a town on the way by its streets.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/route.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  // the walks below were found by the bots in worlds of version 25 (The Golden Fox on 4242, the towns and inns of 27182):
  // version 26 wore the land smooth and its towns stand elsewhere, so the test makes worlds of version 25
  await ctx.addInitScript(() => { window.__gen = 25; });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
});
after(async () => { if (browser) await browser.close(); });

test('a long walk from the heart of a great city leaves by a gate, through no home or wall, and goes the whole way on foot', async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player; R.INTRO.on = false;
    for (let k = 0; k < 400 && (R.roadQueue.length || !R.roadsSmoothed); k++) R.processRoads(60);
    R.innScan && R.innScan();
    const inn = R.INNS.find(n => /Golden Fox/.test(n.name)); if (!inn) return { err: 'no Golden Fox in this world' };
    const st = (inn.nodes ? inn.nodes[0] : inn.stations[0]);
    const c = R.cities.filter(c => c.kind === 'empire').sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0];
    if (!c) return { err: 'no great city in this world' };
    P.x = c.anchor.x; P.z = c.anchor.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; R.step(3, 1 / 30);
    // the way the walker means to go, looked at a step at a time inside the city: through any of its homes or walls?
    const inBox = (px, pz, o, hx, hz, rot) => { const dx = px - o.x, dz = pz - o.z, cc = Math.cos(rot), s = Math.sin(rot); return Math.abs(dx * cc - dz * s) <= hx && Math.abs(dx * s + dz * cc) <= hz; };
    const pts = R.bots.route(st.x, st.z), through = [];
    let px = P.x, pz = P.z;
    for (const q of pts) { const L = Math.hypot(q.x - px, q.z - pz);
      for (let k = 0; k <= L; k += 0.5) { const x = px + (q.x - px) * k / L, z = pz + (q.z - pz) * k / L; if (Math.hypot(x - c.x, z - c.z) > c.R + 6) continue;
        const o = (R.cityColsAt(x, z) || []).find(o => o.city === c && (o.house || o.wall) && !o.gate && !o.door && !o.post && o.hx > 0.3 && o.hz > 0.3 && inBox(x, z, o, o.hx - 0.25, o.hz - 0.25, o.rot));
        if (o) { through.push([Math.round(x), Math.round(z), o.house ? 'home' : 'wall']); break; } }
      px = q.x; pz = q.z; }
    const w = await R.bots.goTo(st.x, st.z, { label: 'to the Fox', r: 1.4, timeout: 200 });
    return { city: c.kind, R: c.R, far: Math.round(Math.hypot(c.anchor.x - st.x, c.anchor.z - st.z)), through, w };
  });
  assert.ok(!r.err, r.err);
  assert.ok(r.far > 2 * r.R, 'the inn is well beyond the city: ' + JSON.stringify(r));
  assert.deepEqual(r.through, [], 'where the way runs through the city\'s homes or walls: ' + JSON.stringify(r));
  assert.ok(r.w.ok, 'the walk arrives: ' + JSON.stringify(r.w));
  assert.equal(r.w.skips, 0, 'times the walker was stuck and set down further on: ' + JSON.stringify(r.w));
  assert.deepEqual(errors, []);
});

// Found by the bots on seed 27182: the tour rode to the Ashen Dominion's town at (2030,-525) and was set down at the road
// point nearest it in a ring round the town: on a road that only passes by, 100 m from the north-west gate, and the way
// in by the roads went 4.2 km round to the south gate. "too slow (175s for 375m)". A ride now sets one down on a road
// that leads into the town.
test('a ride to a far town sets the bot down on a road that leads into it, not one that only passes by (seed 27182)', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, B = R.bots;
    await B.run({ seed: 27182, tests: ['spawn', 'gather', 'torch', 'realm'] }); R.INTRO.on = false;
    const P = R.player;   // (a new world has a new player)
    // (after the first world, the new one's roads are queued a few frames on: wait for them to be laid)
    for (let k = 0; k < 6000 && (R.roadQueue.length || !R.roadsSmoothed || !R.roads.length); k++) { R.processRoads(60); __pump(1); if (k % 30 === 0) await new Promise(r => setTimeout(r, 0)); }
    if (!R.roads.length) return { err: 'no roads laid' };
    const c = R.cities.find(c => Math.hypot(c.anchor.x - 2030, c.anchor.z + 525) < 30); if (!c) return { err: 'no town at (2030,-525) in this world' };
    if (c.t && c.t.fac && P.fac && c.t.fac !== P.fac) { const k = P.fac < c.t.fac ? P.fac + '|' + c.t.fac : c.t.fac + '|' + P.fac; R.pacts[k] = 1; }   // the tour visits as an ally
    // the bot comes from the west, as the tour did
    P.x = 1500; P.z = -700; P.y = R.groundAt(P.x, P.z) + 0.1;
    const d = B.dropOff(c); if (!d) return { err: 'nowhere to set down' };
    P.x = d[0]; P.z = d[1]; P.y = R.groundAt(P.x, P.z) + 0.1;
    const w = B.route(c.anchor.x, c.anchor.z); let L = 0; for (let k = 1; k < w.length; k++) L += Math.hypot(w[k].x - w[k - 1].x, w[k].z - w[k - 1].z);
    return { d: d.map(Math.round), from: Math.round(Math.hypot(d[0] - c.x, d[1] - c.z)), way: Math.round(L) };
  });
  assert.ok(!r.err, r.err);
  assert.ok(r.way < 900, 'the way in from where the ride set the bot down, (' + r.d + '), ' + r.from + ' m from the town: ' + r.way + ' m');
  assert.deepEqual(errors, []);
});

// Found by the bots on seeds 4242 and 993368: with a fire of its own, every other realm's gates shut on the bot (so until
// edits119; now they shut at war or on a threat, as here on an affront), and the
// roads meet at the Ashen Dominion's great city, so the way by road to an inn beyond it went in at one gate and out at
// another. The walker stood at the shut gate ("gate -0.6"), was set down further on, and stood at the next. A walk now
// goes round a town whose gates shut on it, between its wall and the realm wall, where the roads give no way round.
test('a long walk past a great city whose gates are shut on you goes round it, not into it (seed 4242)', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, B = R.bots;
    await B.run({ seed: 4242, tests: ['spawn', 'gather', 'torch', 'realm'] }); R.INTRO.on = false;
    const P = R.player;   // (a new world has a new player)
    for (let k = 0; k < 6000 && (R.roadQueue.length || !R.roadsSmoothed || !R.roads.length); k++) { R.processRoads(60); __pump(1); if (k % 30 === 0) await new Promise(r => setTimeout(r, 0)); }
    R.innScan && R.innScan();
    const inn = R.INNS.find(n => /Golden Fox/.test(n.name)); if (!inn) return { err: 'no Golden Fox in this world' };
    const st = (inn.nodes ? inn.nodes[0] : inn.stations[0]);
    const c = R.cities.find(c => c.kind === 'empire' && c.t && c.t.fac === 'dom'); if (!c) return { err: 'no great city of the Dominion' };
    if (!P.fac || P.fac === 'dom') return { err: 'the bot has no realm of its own: ' + P.fac };
    // (edits119: being sworn to a realm of its own no longer shuts another's gates on the bot; at peace they are open) the
    // Dominion's gates shut on the bot for the walk: an affront it has not forgiven, its watch out for the bot nowhere
    const D = R.factions.find(f => f.id === 'dom'); D.affront = { t: R.time + 5, x: c.x, z: c.z, r: 1, c: -1 };
    // set off on the road north of the city, beyond its realm wall
    let best = null, bd = 1e9; for (const rd of R.roads) for (const [x, z] of rd.pts || []) { const d = Math.hypot(x - c.x, z - (c.z + c.R + 90)); if (z > c.z + c.R + 40 && d < bd) { bd = d; best = [x, z]; } }
    if (!best) return { err: 'no road north of the city' };
    P.x = best[0]; P.z = best[1]; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; R.step(3, 1 / 30);
    const pts = R.bots.route(st.x, st.z), inside = [];
    let px = P.x, pz = P.z;
    for (const q of pts) { const L = Math.hypot(q.x - px, q.z - pz) || 1;
      for (let k = 0; k <= L; k += 1) { const x = px + (q.x - px) * k / L, z = pz + (q.z - pz) * k / L; if (Math.hypot(x - c.x, z - c.z) < c.R - 1) { inside.push([Math.round(x), Math.round(z)]); break; } }
      px = q.x; pz = q.z; }
    const w = await R.bots.goTo(st.x, st.z, { label: 'to the Fox', r: 1.4, timeout: 400 }); D.affront = null;
    return { from: best.map(Math.round), city: [Math.round(c.x), Math.round(c.z), c.R], inn: [Math.round(st.x), Math.round(st.z)], inside: inside.slice(0, 6), nInside: inside.length, w };
  });
  assert.ok(!r.err, r.err);
  assert.equal(r.nInside, 0, 'where the way goes inside the city\'s wall: ' + JSON.stringify(r));
  assert.ok(r.w.ok, 'the walk arrives: ' + JSON.stringify(r.w));
  assert.equal(r.w.skips, 0, 'times the walker was stuck and set down further on: ' + JSON.stringify(r.w));
  assert.deepEqual(errors, []);
});

// Seed 27182: from the west side of the Ashen Dominion's city (its gates shut on the bot: until edits119 for its fire of its own) to
// an inn 480 m off, the road nearest the bot ran the other way and the way by the roads was 4.3 km: the travel test ran
// out of time, though the land between was open. A short walk the roads would take far round goes across the land
test('a short walk the roads would take kilometres round goes across the open land, clear of a great city shut to you (seed 27182)', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, B = R.bots;
    await B.run({ seed: 27182, tests: ['spawn', 'gather', 'torch', 'realm'] }); R.INTRO.on = false;
    const P = R.player;   // (a new world has a new player)
    for (let k = 0; k < 6000 && (R.roadQueue.length || !R.roadsSmoothed || !R.roads.length); k++) { R.processRoads(60); __pump(1); if (k % 30 === 0) await new Promise(r => setTimeout(r, 0)); }
    R.innScan && R.innScan();
    const c = R.cities.find(c => c.kind === 'empire' && c.t && c.t.fac === 'dom'); if (!c) return { err: 'no great city of the Dominion' };
    // the inn 530 m north of the city, The Sleeping Ferryman: found by its place, for an inn's name follows its place to
    // the metre and a new world's roads differ a little from run to run
    const inn = R.INNS.find(n => Math.hypot(n.x - (c.x - 44), n.z - (c.z + 529)) < 80);
    if (!inn) return { err: 'no inn north of the city: ' + R.INNS.filter(n => Math.hypot(n.x - c.x, n.z - c.z) < 1400).map(n => n.name + ' at ' + Math.round(n.x) + ',' + Math.round(n.z)).join('; ') };
    const st = (inn.nodes ? inn.nodes[0] : inn.stations[0]);
    if (!P.fac || P.fac === 'dom') return { err: 'the bot has no realm of its own: ' + P.fac };
    // (edits119) the Dominion's gates shut on the bot for the walk, as in the walk past its city above
    const Dm = R.factions.find(f => f.id === 'dom'); Dm.affront = { t: R.time + 5, x: c.x, z: c.z, r: 1, c: -1 };
    // set off west of the city, beyond its realm wall
    const a = 157.5 * Math.PI / 180; P.x = c.x + Math.cos(a) * (c.R + 50); P.z = c.z + Math.sin(a) * (c.R + 50); P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; R.step(3, 1 / 30);
    const from = [Math.round(P.x), Math.round(P.z)], D = Math.hypot(st.x - P.x, st.z - P.z);
    const pts = R.bots.route(st.x, st.z), inside = []; let L = 0, px = P.x, pz = P.z;
    for (const q of pts) { const d = Math.hypot(q.x - px, q.z - pz) || 1; L += d;
      for (let k = 0; k <= d; k += 1) { const x = px + (q.x - px) * k / d, z = pz + (q.z - pz) * k / d; if (Math.hypot(x - c.x, z - c.z) < c.R - 8) { inside.push([Math.round(x), Math.round(z)]); break; } }
      px = q.x; pz = q.z; }
    const w = await R.bots.goTo(st.x, st.z, { label: 'to the Ferryman', r: 1.4, timeout: 200 }); Dm.affront = null;
    return { from, city: [Math.round(c.x), Math.round(c.z), c.R], inn: [Math.round(st.x), Math.round(st.z)], D: Math.round(D), L: Math.round(L), inside: inside.slice(0, 6), nInside: inside.length, w };
  });
  assert.ok(!r.err, r.err);
  assert.ok(r.L < 2.5 * r.D, 'the way is ' + r.L + ' m for ' + r.D + ' m as the crow flies: ' + JSON.stringify(r));
  assert.equal(r.nInside, 0, 'where the way goes inside the city\'s wall: ' + JSON.stringify(r));
  assert.ok(r.w.ok, 'the walk arrives: ' + JSON.stringify(r.w));
  assert.deepEqual(errors, []);
});

// Seed 27182: from east of the Ashen Dominion's city the walk to the inn north of it went along the outside of the city's
// wall, a step from it, and through a gap in the realm wall by a hair: the walker, turning in early at each bend, ran into
// the wall and the gap's ends and stalled three times (the travel test: "stuck repeatedly"). The way keeps off walls where
// there is room
test('a walk along the outside of a great city keeps off its wall: it never stalls on the way (seed 27182)', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, B = R.bots;
    await B.run({ seed: 27182, tests: ['spawn', 'gather', 'torch', 'realm'] }); R.INTRO.on = false;
    const P = R.player;   // (a new world has a new player)
    for (let k = 0; k < 6000 && (R.roadQueue.length || !R.roadsSmoothed || !R.roads.length); k++) { R.processRoads(60); __pump(1); if (k % 30 === 0) await new Promise(r => setTimeout(r, 0)); }
    R.innScan && R.innScan();
    const c = R.cities.find(c => c.kind === 'empire' && c.t && c.t.fac === 'dom'); if (!c) return { err: 'no great city of the Dominion' };
    // the inn 530 m north of the city, The Sleeping Ferryman: found by its place, for an inn's name follows its place to
    // the metre and a new world's roads differ a little from run to run
    const inn = R.INNS.find(n => Math.hypot(n.x - (c.x - 44), n.z - (c.z + 529)) < 80);
    if (!inn) return { err: 'no inn north of the city: ' + R.INNS.filter(n => Math.hypot(n.x - c.x, n.z - c.z) < 1400).map(n => n.name + ' at ' + Math.round(n.x) + ',' + Math.round(n.z)).join('; ') };
    const st = (inn.nodes ? inn.nodes[0] : inn.stations[0]);
    // set off east of the city, beyond its realm wall
    P.x = c.x + c.R + 50; P.z = c.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vz = P.vy = 0; R.step(3, 1 / 30);
    const from = [Math.round(P.x), Math.round(P.z)], ev0 = (B.last.events || []).length;
    const w = await B.goTo(st.x, st.z, { label: 'to the Ferryman', r: 1.4, timeout: 200 });
    const stalls = (B.last.events || []).slice(ev0).filter(e => e.kind === 'stuck').map(e => ({ x: e.x, z: e.z, near: (e.near || []).slice(0, 3) }));
    return { from, w, stalls };
  });
  assert.ok(!r.err, r.err);
  assert.ok(r.w.ok, 'the walk arrives: ' + JSON.stringify(r));
  assert.deepEqual(r.stalls, [], 'where the walker stalled: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
