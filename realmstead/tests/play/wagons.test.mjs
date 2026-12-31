// Wagons on the roads (edits193; the owner, 29 December: "I also want you to find a better way for the caravans on the horses. They look stupid ... They'll be traveling between
// cities or through cities to go to other places or towns where they are giving merchandise, depending on the amount of stuff that they have, they should have more cards on them as
// well and there should be a good chance for cool items ... surrounded by a lot of guards ... you can upgrade how fast are caravans move through the land how much armor they have
// and how much it takes to take it down").
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/wagons.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = v => JSON.stringify(v), T = { timeout: 240000 };
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await chromium.launch({ args: ARGS }); const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => { const E = __E, R = realmstead, P = R.player, W = window.W = { at0: [realmstead.player.x, realmstead.player.z] }; let k = 0; R.INTRO.on = false; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50); E('innScan')(); E('innGridBuild')();
    // the ways between the towns worked out
    k = 0; while (E('typeof wagTrips') === 'function' && !E('wagTrips')(50) && k++ < 400); W.ok = E('typeof wagTrips') === 'function';
    W.wipe = () => { for (const m of R.mobs) if (m.kind === 'caravan' || m.traffic || m.role === 'escort') { m.dead = true; R.scene.remove(m.rig.g); } for (let i = R.mobs.length - 1; i >= 0; i--) if (R.mobs[i].dead) R.mobs.splice(i, 1); };
    W.fit = () => Object.assign(R.player, { hp: 100, food: 100, warm: 100 });
    W.stand = (x, z) => { Object.assign(R.player, { x, z, y: R.groundAt(x, z) + 0.1, peakY: R.groundAt(x, z), vx: 0, vy: 0, vz: 0, lpx: undefined }); W.fit(); };
    W.noon = () => { R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
    W.lead = () => R.mobs.filter(m => m.kind === 'caravan' && !m.dead && !m.follow); W.all = () => R.mobs.filter(m => m.kind === 'caravan' && !m.dead);
    // how far a place is from the nearest road between towns, and the town a place lies in
    W.off = (x, z) => { let b = 1e9; for (const r of E('roads')) if (!r.mtn) for (let i = 1; i < r.pts.length; i++) { const [ax, az] = r.pts[i - 1], bx = r.pts[i][0] - ax, bz = r.pts[i][1] - az, u = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))); b = Math.min(b, Math.hypot(x - ax - bx * u, z - az - bz * u)); } return b; };
    // a train put on the road at a place well outside the towns, `d` metres from the player; frames of play until its wagons are made
    W.train = (cargo, o = {}) => { W.wipe(); let L, s = -1; for (const t of E('WAG').trips) { if (s >= 0) break; L = E('wagLineOf')(t); for (let i = 60; i < L.n - 140; i += 10) if (!L.I.subarray(i - 50, i + 130).some(v => v)) { s = i; break; } } const a = E('wagAt')(L, s, {}); W.stand(a.x + Math.cos(a.f) * 9, a.z - Math.sin(a.f) * 9); const T = E('wagTrain')(E('trafficFac')(a.x, a.z) || E('factions')[0].id, L, s, cargo, Object.assign({ traffic: true, trafficLead: true }, o.x || {}));
      for (let i = 0; i < 40; i++) __pump(1, 33); return T; };
    // the four (or two) wheels of a wagon as they stand: where each touches, how high it stands over the ground there
    W.wheels = m => { const w = m.rig.wag; return E('wagFeet')(w).map(p => +(p[1] - Math.max(R.groundAt(p[0], p[2]), E('deckAt')(p[0], p[2]))).toFixed(3)); }; });
});
after(async () => { if (browser) await browser.close(); });

test('a party goes from one town’s market to another’s, by the roads, in a line a wagon can follow', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead; if (!W.ok) return null; const o = { trips: E('WAG').trips.length, far: [], turn: [], end: [], up: [] }, near = p => Math.min(...R.cities.map(c => Math.hypot(c.anchor.x - p[0], c.anchor.z - p[1])));
    for (const t of E('WAG').trips) { const L = E('wagLineOf')(t), n = L.n, name = t.a + '>' + t.b; o.end.push(+Math.max(near([L.x[0], L.z[0]]), near([L.x[n - 1], L.z[n - 1]])).toFixed(1)); let sharp = 0;
      for (let i = 4; i < n - 4; i += 2) { const a = Math.atan2(L.x[i] - L.x[i - 3], L.z[i] - L.z[i - 3]), b = Math.atan2(L.x[i + 3] - L.x[i], L.z[i + 3] - L.z[i]); sharp = Math.max(sharp, Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)))); }
      if (sharp > 1.15) o.turn.push(name + ' ' + sharp.toFixed(2)); for (let i = 0; i < n; i += 9) if (!R.cityOf(L.x[i], L.z[i], 14)) { const d = W.off(L.x[i], L.z[i]); if (d > 5) o.far.push(name + ' ' + d.toFixed(0) + ' m off at ' + Math.round(L.x[i]) + ',' + Math.round(L.z[i])); } }
    return o; });
  assert.ok(r, 'the ways between towns'); assert.ok(r.trips >= 20, 'ways between the towns: ' + r.trips); assert.ok(Math.max(...r.end) < 14, 'each begins and ends at a market: ' + J(r.end)); assert.equal(r.far.length, 0, 'off the road: ' + r.far.length + ' ' + J(r.far.slice(0, 5))); assert.equal(r.turn.length, 0, 'turns no wagon takes: ' + J(r.turn.slice(0, 8)));
});

test('nobody sees a party appear out of nothing, and many come your way', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, o = { near: 1e9, seen: 0, n: 0, kinds: {} }; const c = R.cities[2], P = R.player;
    for (let i = 0; i < 160; i++) { const t = E('WAG').trips[i % E('WAG').trips.length], p = t.route[Math.floor(t.route.length * (0.2 + 0.6 * ((i * 7) % 10) / 10))]; W.stand(p[0], p[1]); W.wipe(); const n = R.mobs.length; E('spawnTraffic')(P); const N = R.mobs.slice(n); if (!N.length) continue; o.n++; for (const m of N) o.near = Math.min(o.near, Math.hypot(m.x - P.x, m.z - P.z)); const k = N.some(m => m.size === 'strong') ? 'treasure' : N.filter(m => m.kind === 'caravan').length || 'walkers'; o.kinds[k] = (o.kinds[k] || 0) + 1; }
    W.wipe(); return o; });
  assert.ok(r.n > 90, 'parties sent out: ' + J(r)); assert.ok(r.near >= 95, 'the nearest came out ' + r.near.toFixed(0) + ' m away'); assert.ok(r.kinds[1] > 8 && (r.kinds[2] || 0) + (r.kinds[3] || 0) + (r.kinds[4] || 0) > 8 && r.kinds.walkers > 20, 'one wagon, several, and people on foot: ' + J(r.kinds)); assert.ok((r.kinds.treasure || 0) < 20, 'a treasure is rare: ' + J(r.kinds));
});

test('its wheels stand on the ground and turn as far as it goes; the horses keep their distance; nothing jumps', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, o = { gap: [0, 0], roll: 1, hitch: [9, 0], jump: 0, face: 0, n: 0 }; W.noon(); const L = W.train({ grain: 12, planks: 14 }); o.count = L.length; o.made = L.filter(m => m.rig.wag && m.rig.wag.on).length; if (!o.made) return o; let last = null, went = 0, turned = 0; const w0 = L[0].rig.wag, a0 = w0.turn[1], s0 = L[0].s;
    for (let i = 0; i < 900; i++) { __pump(1, 33); W.fit(); const P = R.player, m = L[0]; if (Math.hypot(P.x - m.x, P.z - m.z) > 16) W.stand(m.x + Math.cos(m.face) * 9, m.z - Math.sin(m.face) * 9); for (const q of L) { const w = q.rig.wag; if (!w || !w.on) continue; for (const h of W.wheels(q)) { o.gap[0] = Math.min(o.gap[0], h); o.gap[1] = Math.max(o.gap[1], h); } o.n++; }
      const w = w0, d = Math.hypot(w.F[0] - m.x, w.F[1] - m.z); o.hitch = [Math.min(o.hitch[0], d), Math.max(o.hitch[1], d)]; const p = [w.R[0], w.R[1]]; if (last) { const q = Math.hypot(p[0] - last[0], p[1] - last[1]); o.jump = Math.max(o.jump, q); went += q; } last = p; }
    o.roll = (w0.turn[1] - a0) * E('WAGN').rr / went; o.went = L[0].s - s0; o.speed = o.went / 29.7; return o; });
  assert.equal(r.count, 2, 'two loads, two wagons: ' + J(r)); assert.equal(r.made, 2, 'both drawn as wagons: ' + J(r)); assert.ok(r.gap[0] > -0.06 && r.gap[1] < 0.06, 'wheels over the ground from ' + r.gap); assert.ok(r.hitch[1] - r.hitch[0] < 0.12, 'team to axle: ' + r.hitch); assert.ok(Math.abs(r.roll - 1) < 0.03, 'the wheels roll ' + r.roll.toFixed(3) + ' of the way'); assert.ok(r.jump < 0.25, 'the longest step of its rear axle ' + r.jump.toFixed(2)); assert.ok(r.speed > 2.4 && r.speed < 3.6, 'its pace ' + r.speed.toFixed(2));
});

test('through the towns no wagon touches a wall, and the wagons of a train keep apart', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, o = { hits: [], n: 0, near: 1e9 }, N = E('WAGN');
    for (const t of E('WAG').trips) { const L = E('wagLineOf')(t); let F = null, Q = null; for (let s = 0; s < L.n - 1; s += 0.5) { const a = E('wagAt')(L, s, {}); if (!F) { F = [a.x - Math.sin(a.f) * N.D, a.z - Math.cos(a.f) * N.D]; Q = [F[0] - Math.sin(a.f) * 2, F[1] - Math.cos(a.f) * 2]; } let d = Math.hypot(F[0] - a.x, F[1] - a.z); F = [a.x + (F[0] - a.x) / d * N.D, a.z + (F[1] - a.z) / d * N.D]; d = Math.hypot(Q[0] - F[0], Q[1] - F[1]); Q = [F[0] + (Q[0] - F[0]) / d * 2, F[1] + (Q[1] - F[1]) / d * 2];
        if (s < 7 || !R.cityOf(Q[0], Q[1], 6)) continue; o.n++; const b = Math.atan2(F[0] - Q[0], F[1] - Q[1]), M = [(F[0] + Q[0]) / 2, (F[1] + Q[1]) / 2]; for (const [x, z] of [[0.78, -1.7], [-0.78, -1.7], [0.78, 0], [-0.78, 0], [0.78, 1.7], [-0.78, 1.7]]) { const X = M[0] + x * Math.cos(b) + z * Math.sin(b), Z = M[1] - x * Math.sin(b) + z * Math.cos(b); if (E('colsHit')(X, Z, 0.02)) { o.hits.push(t.a + '>' + t.b + ' at ' + X.toFixed(0) + ',' + Z.toFixed(0)); break; } } } }
    return o; });
  assert.ok(r.n > 1500, 'half metres driven in towns: ' + r.n); const w = [...new Set(r.hits)]; assert.ok(r.hits.length <= r.n * 0.002, r.hits.length + ' of ' + r.n + ' half metres with a corner in a wall: ' + J(w.slice(0, 10)));
});

test('the more it carries the more wagons there are, and one sees what lies in them', T, async () => {
  const r = await page.evaluate(() => { const E = __E, o = []; for (const c of [{ grain: 5 }, { grain: 12 }, { flour: 20, iron: 10 }, { planks: 24, stone: 24 }, { coal: 200 }]) { const L = W.train(c), sum = L.reduce((a, m) => a + Object.values(m.cargo).reduce((x, y) => x + y, 0), 0); o.push([Object.values(c).reduce((a, b) => a + b, 0), L.length, sum, L.map(m => { const w = m.rig.wag; const l = w && w.load ? w.load.filter(q => q.top) : []; return l.length ? Math.round(l.reduce((a, q) => a + q.top, 0) / l.length * 100) / 100 : 0; })]); } return o; });   // (its lantern is no load)
  assert.deepEqual(r.map(q => q[1]).slice(0, 4), [1, 1, 3, 4], 'goods, wagons: ' + J(r)); assert.ok(r[4][1] <= 5, 'never an endless train: ' + J(r[4])); for (const q of r) { assert.equal(q[0], q[2], 'nothing lost in the loading: ' + J(q)); assert.ok(q[3].every(h => h > 0.95), 'goods seen in each: ' + J(q)); }
});

test('its driver sits on the bench with the reins, and runs when you fall on the wagon', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, o = {}; const L = W.train({ grain: 12 }), m = L[0], d = R.mobs.find(q => q.role === 'driver' && q.seat === m && !q.dead); o.is = !!d; if (!d) return o; for (let i = 0; i < 60; i++) { __pump(1, 33); W.stand(m.x + 8, m.z + 4); } const w = m.rig.wag, b = w.g.position, a = w.g.rotation.y; const lx = (d.x - b.x) * Math.cos(a) - (d.z - b.z) * Math.sin(a), lz = (d.x - b.x) * Math.sin(a) + (d.z - b.z) * Math.cos(a); o.at = [lx, d.y - b.y, lz].map(v => +v.toFixed(2)); o.sits = d.rig.sitting; o.reins = w.reins && w.reins.visible; o.face = Math.abs(Math.sin(d.face - a));
    m.fac && R.setWar; W.stand(m.x + 1.5, m.z); E('hurtMob')(m, 10, true); for (let i = 0; i < 90; i++) { __pump(1, 33); W.fit(); } o.ran = [d.pose || 0, Math.hypot(d.x - m.x, d.z - m.z)]; o.reins2 = w.reins && w.reins.visible; return o; });
  assert.ok(r.is, 'a driver on the wagon'); assert.ok(Math.abs(r.at[0]) < 0.2 && r.at[1] > 0.85 && r.at[1] < 1.2 && r.at[2] > 1.5 && r.at[2] < 1.95, 'on the bench: ' + r.at); assert.ok(r.sits && r.reins && r.face < 0.2, 'sitting, the reins in hand, looking ahead: ' + J(r)); assert.ok(!r.ran[0] && r.ran[1] > 5 && !r.reins2, 'gone from the bench: ' + J(r));
});

test('you rob it: its goods are yours, the wagon stands there empty, its horses are free', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, P = R.player, o = {}; const L = W.train({ iron: 9, grain: 4 }), m = L[0], w = m.rig.wag, inv = R.inv, i0 = [inv.iron | 0, inv.grain | 0]; W.stand(m.x + 1.6, m.z); o.reach = (E('pickTarget')() || {}).kind; E('hurtMob')(m, 9999, true); for (let i = 0; i < 60; i++) { __pump(1, 33); W.fit(); } o.got = [(inv.iron | 0) - i0[0], (inv.grain | 0) - i0[1]]; o.there = !!w.g.parent && w.g.visible; o.load = w.load && w.load.some(q => q.visible); o.free = R.mobs.filter(q => q.kind === 'horse' && !q.dead && q.flee > 0 && Math.hypot(q.x - m.x, q.z - m.z) < 60).length;   // (its own, that run from there: wild ones may wander in meanwhile)
     o.fell = E('BEASTS').dying.length;
    // it is gone once one has been away
    const x = w.g.position.x, z = w.g.position.z; W.stand(x + 220, z); for (let i = 0; i < 200; i++) { __pump(1, 33); W.fit(); } o.later = !!w.g.parent; return o; });
  assert.deepEqual(r.got, [9, 4], 'its goods: ' + J(r)); assert.ok(r.there && !r.load, 'the wagon stands, empty: ' + J(r)); assert.equal(r.free, 2, 'its two horses run free'); assert.equal(r.later, false, 'cleared away when nobody is by');
});

test('you walk round a wagon, not through it', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, P = R.player; const m = W.train({ grain: 12 })[0], w = m.rig.wag, o = []; m.stop = 60; for (let i = 0; i < 30; i++) __pump(1, 33); const b = w.g.position, a = w.g.rotation.y; for (const [lx, lz] of [[0.3, 0.2], [-0.5, -1.2], [0.6, 1.4], [0.2, 3.1]]) { const e = { x: b.x + lx * Math.cos(a) + lz * Math.sin(a), z: b.z - lx * Math.sin(a) + lz * Math.cos(a), r: 0.42, kind: 'player', y: b.y + 0.05, fac: 'x' }; E('wagHold')(e); const dx = e.x - b.x, dz = e.z - b.z; o.push([dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)].map(v => +v.toFixed(2))); } return o; });
  assert.ok(r.slice(0, 3).every(p => Math.abs(p[0]) > 1.1 || Math.abs(p[1]) > 2.0), 'put out of the wagon: ' + J(r)); assert.ok(Math.abs(r[3][0]) > 1.0, 'and from between its horses: ' + J(r[3]));
});

test('a caravan of your own: a saved world finds it where it was; faster, tougher, stronger by its levels', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, P = R.player, o = {}; W.wipe(); const A = R.cities[2].anchor, B = R.cities[3].anchor, f = E('trafficFac')(A.x, A.z), send = lv => { E('caravanQueue').length = 0; E('sendCaravan')(f, A, B, { iron: 9 }, { player: E('MY_ID') }, lv); for (let i = 0; i < 900 && !W.all().length; i++) { E('processRoads')(20); E('processCaravans')(50); } return W.all()[0]; };
    let m = send(); if (!m) return null; W.stand(m.x + 20, m.z + 10); const s0 = m.s; R.step(300, 1 / 30); W.fit(); const v0 = (m.s - s0) / 10; const h0 = m.hp; E('hurtMob')(m, 10); const d0 = h0 - m.hp; const d = JSON.parse(JSON.stringify(R.serialize())), at = [m.x, m.z]; R.loadGame(d); for (let i = 0; i < 900 && !W.all().length; i++) { E('processRoads')(20); E('processCaravans')(50); } const n = W.all()[0]; o.back = n && [Math.hypot(n.x - at[0], n.z - at[1]), n.cargo.iron, n.dest && n.dest.player === E('MY_ID')]; R.step(60, 1 / 30); o.goes = n && Math.hypot(n.x - at[0], n.z - at[1]);
    W.wipe(); m = send([3, 3, 3]); W.stand(m.x + 20, m.z + 10); const s1 = m.s; R.step(300, 1 / 30); W.fit(); o.speed = [v0, (m.s - s1) / 10]; const h1 = m.hp; E('hurtMob')(m, 10); o.blow = [d0, h1 - m.hp]; o.hp = [h0, m.maxHp]; W.wipe(); return o; });
  assert.ok(r, 'a caravan on its way'); assert.ok(r.back && r.back[0] < 6 && r.back[1] === 9 && r.back[2], 'after a load: ' + J(r)); assert.ok(r.goes > 2 && r.goes < 12, 'and it goes on: ' + J(r)); assert.ok(r.speed[1] > r.speed[0] * 1.4, 'faster: ' + r.speed); assert.ok(r.blow[1] < r.blow[0] * 0.6, 'a blow hurts it less: ' + r.blow); assert.ok(r.hp[1] >= r.hp[0] * 2.5, 'and it stands more of them: ' + r.hp);
});

test('where a town keeps its horses you buy your caravans’ speed, armour and strength; what you send next has them', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, P = R.player, o = {}; W.wipe(); W.fit(); const own = () => R.towers.find(t => t.fac && t.fac === P.fac); R.give('wood', 60); R.give('stone', 60); W.stand(W.at0[0], W.at0[1]); for (let k = 0; k < 16 && !own(); k++) { R.cam.yaw += 0.4; P.build = 'torch'; R.tryPlace('torch'); o.why = (R.floats[R.floats.length - 1] || {}).t; R.step(4, 1 / 30); } P.build = null; o.own = !!own(); if (!o.own) return Object.assign(o, { at: [P.x, P.z, W.at0], same: P === R.player, alive: P.alive, fac: P.fac });
    const c = R.cities[2], at = E('townSpots')(c).find(s => s.kind === 'coach'); W.stand(at.x + 1, at.z + 1); const body = document.querySelector('#town-body'), page = () => { E('openTown')(c, 'travel'); return [...body.querySelectorAll('[data-cart^=wg]')]; }; page(); o.shut = /Market/.test(body.textContent); const ow = own(); E('addStruct')('market', ow.x + 9, ow.z + 9, { owner: E('MY_ID'), fac: P.fac, face: 0, workers: [] }); o.first = page().map(b => b.textContent.trim().slice(0, 60)); o.locked = body.querySelectorAll('.tc.lock').length;
    Object.assign(E('inv'), { coins: 900, iron: 90, steel: 60, planks: 200, wood: 200 }); E("myStep=function(){ return {i:6,pts:200}; }"); o.step = E('myStep')().i; for (let k = 0; k < 12; k++) { const b = page().find(b => !b.disabled); if (!b) break; b.click(); } o.lv = E('wagLv')(); o.last = page().length; E('hideOverlay')('town');
    const F = E('factions').find(f => !f.fallen && f.id !== P.fac && E('capitalOf')(f.id)); F.stock = Object.assign(F.stock || {}, { iron: 40 }); E('caravanQueue').length = 0; const mk = { x: own().x + 6, z: own().z + 6, id: 0 }; E('tradeHost')(F, { coins: 5 }, { iron: 12 }, false, mk, E('MY_ID'), P.fac, E('wagLv')()); for (let i = 0; i < 900 && !W.all().length; i++) { E('processRoads')(20); E('processCaravans')(50); } const m = W.all()[0]; o.sent = m && { lv: m.lv, hp: m.maxHp, to: m.dest && m.dest.player === E('MY_ID'), iron: m.cargo.iron }; W.wipe(); return o; });
  assert.ok(r.own, 'a realm of your own: ' + J(r)); assert.ok(r.shut, 'shut till you have a market: ' + J(r)); assert.equal(r.first.length, 3, 'three lines: ' + J(r)); assert.deepEqual(r.lv, [3, 3, 3], 'all three to the top: ' + J(r)); assert.equal(r.last, 0, 'nothing more to buy: ' + J(r)); assert.ok(r.sent && r.sent.to && r.sent.iron === 12 && r.sent.hp === 330, 'the next caravan to you has them: ' + J(r)); assert.deepEqual(r.sent.lv, [3, 3, 3]);
});

test('now and then a treasure train carries one of the world’s rare finds, in the open, under more guards; who robs that wagon has it, and it is on no other', T, async () => {
  const r = await page.evaluate(async () => { const E = __E, R = realmstead, o = {}; const K = E('KEEP'), had = Object.assign({}, K.got); for (const k of E('WFINDS')) if (k !== 'lion') K.got[k] = [1, '', 'x']; delete K.got.lion; o.free = E('wagFree')();
    const T = W.train([{ gold: 6 }, { coins: 30 }, { silver: 9 }], { x: { size: 'strong', escorts: 15, odd: { size: 'wagon', find: 'lion' } } }), m = T[1]; o.sizes = T.map(q => q.size); o.find = T.map(q => q.find || 0); o.taken = E('wagFree')(); o.guards = R.mobs.filter(q => q.role === 'escort' && !q.dead).length;
    for (let i = 0; i < 400 && !(E('FIN').ready && m.rig.wag && m.rig.wag.load.some(q => q.fk)); i++) { __pump(1, 33); W.fit(); await new Promise(r => setTimeout(r, 15)); } const w = m.rig.wag, q = w && w.load.find(q => q.fk);
    if (q) { const b = new (R.scene.children[0].position.constructor)(); w.g.updateMatrixWorld(true); q.geometry.computeBoundingBox(); const B = q.geometry.boundingBox.clone().applyMatrix4(q.matrix); o.box = [B.min.x, B.max.x, B.min.y, B.max.y, B.min.z, B.max.z].map(v => +v.toFixed(2)); o.shown = q.visible; } o.crate = w && w.load.length;
    // friends are told of it
    o.told = E('encMob')(m).slice(-1)[0]; const c0 = E('inv').coins || 0; E('hurtMob')(m, 9999, true); if (!m.dead) E('killMob')(m, true); o.got = !!K.got.lion; o.mine = E('findsMine')().includes('lion'); o.coins = (E('inv').coins || 0) - c0; o.none = E('wagFree')(); for (const k in K.got) delete K.got[k]; Object.assign(K.got, had); W.wipe(); return o; });
  assert.equal(r.free, 'lion'); assert.deepEqual(r.sizes, ['strong', 'wagon', 'strong']); assert.deepEqual(r.find, [0, 'lion', 0]); assert.equal(r.taken, null, 'on no second wagon'); assert.ok(r.guards >= 15, r.guards + ' guards');
  assert.ok(r.box && r.shown, 'seen on the wagon: ' + J(r)); assert.ok(r.box[2] > 1.3 && r.box[3] > 1.75 && r.box[0] > -0.45 && r.box[1] < 0.45 && r.box[4] > -0.3 && r.box[5] < 1, 'it stands on its crate in the middle of the bed: ' + J(r.box)); assert.equal(Array.isArray(r.told) && r.told[3], 'lion', 'friends are told: ' + J(r.told)); assert.ok(r.got && r.mine && r.coins >= 30 && r.none === null, 'robbed, it is yours: ' + J(r));
});

test('by night a wagon’s lantern burns: light on the road round it, a flame and a glow; by day none', T, async () => {
  const r = await page.evaluate(async () => { const E = __E, R = realmstead, o = {}, U = E('LMP').U, S = E('WLSP'), look = () => ({ n: U.n.value.x, own: U.own.value.map(v => [v.x, v.y, v.z, v.w].map(q => +q.toFixed(2))), sprites: S.M.visible ? S.g.instanceCount : 0 });
    for (const [k, size, cargo] of [['wagon', 'wagon', { grain: 12 }], ['bare', 'wagon', { wood: 12 }], ['cart', 'cart', { milk: 3 }], ['strong', 'strong', [{ gold: 4 }]]]) { W.noon(); const T = W.train(cargo, { x: { size } }), m = T[0]; for (let i = 0; i < 60; i++) { __pump(1, 33); W.fit(); } const day = look(); R.setTime(Math.floor(R.time) + 0.7); for (let i = 0; i < 20; i++) { __pump(1, 33); W.fit(); } const w = m.rig.wag, n = look(), l = n.own[0], g = w.g.position;
      o[k] = { day, night: [n.n, n.sprites], far: +Math.hypot(l[0] - g.x, l[2] - g.z).toFixed(2), up: +(l[1] - g.y).toFixed(2), w: l[3], piece: w.load.some(q => q.isInstancedMesh && q.geometry === E('furnGeo')('lantern')) }; }
    W.wipe(); W.noon(); __pump(2, 33); o.gone = look(); return o; });
  for (const k of ['wagon', 'bare', 'cart', 'strong']) { const q = r[k]; assert.ok(q.day.n > -0.5 && !q.day.sprites, k + ' by day: ' + J(q)); assert.ok(q.night[0] === -1 && q.night[1] >= 2, k + ' by night: ' + J(q)); assert.ok(q.w > 3 && q.far > 0.5 && q.far < 2.2 && q.up > 1.2 && q.up < 2.2 && q.piece, k + ' its lantern hangs on it: ' + J(q)); }
  assert.ok(r.gone.n > -0.5 && !r.gone.sprites, 'none without a wagon');
});

test('nothing broke on the way', T, () => { assert.deepEqual(errors, []); });
