// No one job holds a frame (the owner: "It needs to play smooth as possible"; "I also want it to not be laggy, not buffer"). In a
// realm grown for three quarters of an hour 227 of 7,680 frames took over 16 ms of the game's own work, 205 of them because one
// person looked for a way round something: up to 100 ms among boulders, whose outlines were each worked out afresh for every eighth
// of a metre the search climbed; and sixteen of your men behind you, whose places in the rank lay in a wall, each looked again
// every five seconds. Then the realms' tick (every 24 s) and the turn of a day did all their work in one frame, a horse's armour
// was cut in one go, the map wrote its signs anew each time it was drawn, and a save was made in one piece.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/longframes.test.mjs   (alone: it measures)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
const GROWN = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'realm-minute46.json');   // the climb played from nothing for 46 minutes
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, P = R.player; __pump(5); R.INTRO.on = false;
    const N = window.__N = {
      q: (a, p) => { const s = a.slice().sort((x, y) => x - y); return +s[Math.floor(p * (s.length - 1))].toFixed(1); },
      noon() { const w = R.weather; R.setTime(Math.floor(R.time) + 0.25); w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; },
      put(x, z, y) { Object.assign(P, { x, z, y: y === undefined ? R.groundAt(x, z) + 0.05 : y, vx: 0, vz: 0, vy: 0, hp: 100, food: 100, lpx: undefined }); P.peakY = P.y; },
      // a fire of your own, so that there is a realm
      own() { const mine = () => R.towers.find(t => t.fac && t.fac === P.fac); if (mine()) return mine(); R.give('wood', 60); R.give('stone', 60); for (let k = 0; k < 16 && !mine(); k++) { R.cam.yaw += 0.4; P.build = 'torch'; R.tryPlace('torch'); R.step(4, 1 / 30); } P.build = null; return mine(); },
      // the game as it is played but for the picture itself: every job shares the frame's time
      play(f) { const was = window.__noDraw; window.__noDraw = false; if (!window.__rf) { window.__rf = 1; E('window.__rf0=renderFrame'); } E('renderFrame=function(){}'); try { return f(); } finally { E('renderFrame=window.__rf0'); window.__noDraw = was; } },
      // n frames of a sixtieth: how long `update` took in each
      // (what the realms' clock left to do is done first: check 5 is about that)
      frames(n, each) { if (E('typeof turnAll') === 'function') E('turnAll')(); const T = []; if (!window.__up) { window.__up = 1; E('window.__up0=update; update=function(dt){ const t=performance.now(); try{ return window.__up0(dt); } finally { window.__ut=performance.now()-t; } }'); } for (let i = 0; i < n; i++) { window.__ut = 0; __pump(1, 16.7); T.push(window.__ut); if (each) each(i); } return T; },
      // one who does nothing but walk to a place
      walker(x, z, gx, gz, o) { if (!window.__sa) { window.__sa = 1; E('soldierAI=(o=>function(m,dt){ if(m.tst){ if(Math.hypot(m.tst[0]-m.x,m.tst[1]-m.z)<2){ m.tdone=m.tdone||simT; m.moving=false; return; } moveMob(m,m.tst[0],m.tst[1],4,dt); return; } return o(m,dt); })(soldierAI)'); } const m = R.spawnUnit('soldier', 'outlaws', x, z, 'patrol', o || {}); m.tst = [gx, gz]; m.y = R.groundAt(x, z); return m; },
      // every search for a way that is begun
      searches() { if (!window.__sc) { window.__sc = { n: 0, by: new Map() }; const c = 'window.__sc.n++; { const q=window.__mm; if(q) window.__sc.by.set(q,(window.__sc.by.get(q)||0)+1); }';
        E(`moveMob=(o=>function(m){ const w=window.__mm; window.__mm=m; try{ return o.apply(this,arguments); } finally { window.__mm=w; } })(moveMob)`);
        if (E('typeof navAsk') === 'function') E(`navAsk=(o=>function(){ ${c} return o.apply(this,arguments); })(navAsk)`); else E(`navPath=(o=>function(){ ${c} return o.apply(this,arguments); })(navPath)`); } window.__sc.n = 0; window.__sc.by.clear(); return window.__sc; } };
    N.noon(); N.own();
  });
});

after(async () => { if (browser) await browser.close(); });

test('people who look for a way round great boulders hold no frame, and find it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = {}, M = []; const [cx, cz] = [-74, -1176]; N.noon(); N.put(cx, cz); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) R.chunkAt(Math.floor(cx / 48) + i, Math.floor(cz / 48) + j); __pump(60, 33);
    // (from one side of a great boulder to the other, where the ground can be walked)
    const L = []; for (const c of R.chunks.values()) for (const o of c.objs) if (o.alive && o.crag && o.s > 3 && Math.hypot(o.x - cx, o.z - cz) < 66) L.push(o); L.sort((a, b) => b.s - a.s);
    for (const o of L) { if (M.length >= 12) break; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, D = o.s * 1.4 + 2.5, x = o.x + Math.sin(a) * D, z = o.z + Math.cos(a) * D, gx = o.x - Math.sin(a) * D, gz = o.z - Math.cos(a) * D; if (!R.navStep(x, z, R.groundAt(x, z)) || !R.navStep(gx, gz, R.groundAt(gx, gz)) || Math.abs(R.groundAt(x, z) - R.groundAt(gx, gz)) > 6) continue;
      const w = E('navPath')(x, z, R.groundAt(x, z), gx, gz, { max: 520, cell: 1, reach: 1.5 }); if (!w.reached) continue; M.push(N.walker(x, z, gx, gz)); break; } }
    E('HOLD').S.clear(); const s = N.searches(), S0 = R.mobs.length; const T = N.play(() => N.frames(1800, i => { N.put(cx, cz); if (i % 600 === 0) N.noon(); }));
    out.n = M.length; out.there = M.filter(m => m.tdone).length; out.searches = s.n; out.most = +Math.max(...T).toFixed(1); out.p99 = N.q(T, 0.99); out.p50 = N.q(T, 0.5); out.over = T.filter(t => t > 12).length; out.at = T.map((t, i) => [t, i]).filter(q => q[0] > 12).map(q => q[1] + ': ' + q[0].toFixed(0)); for (const m of M) m.dead = true; __pump(2, 16.7); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.n >= 8 && r.searches >= 4, 'enough of them: ' + r.n + ', ' + r.searches); assert.ok(r.there >= r.n * 0.8, 'they get there: ' + r.there + ' of ' + r.n);
  // (before: 201 to 328 ms. What is left is other first-time work that falls into the same half minute: a dragon over its nest, a wagon’s shape)
  assert.ok(r.over <= 4 && r.most < 45, 'no frame held: ' + r.over + ' over 12 ms, the longest ' + r.most); assert.deepEqual(errors, []);
});

test('while you stand on a town’s wall your men wait below; they do not run round by the gate to a place in the air behind you', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, P = R.player, out = {}, c = R.cities[1], M = []; N.noon();
    // you stand on the wall of a town, looking in: the ranks behind you would stand in the air beyond it
    const far = w => Math.min(...c.gates.map(g => Math.hypot(g.x - w.x, g.z - w.z))), w = c.wtowers.filter(w => w.top !== undefined && !w.corner).sort((a, b) => far(b) - far(a))[0], ux = (c.x - w.x) / Math.hypot(c.x - w.x, c.z - w.z), uz = (c.z - w.z) / Math.hypot(c.x - w.x, c.z - w.z), at = [w.x, w.z, w.top + 0.05]; N.put(...at); __pump(40, 33); N.put(...at); __pump(3, 16.7); out.up = +(P.y - R.groundAt(P.x, P.z)).toFixed(1);
    for (let k = 0; k < 10; k++) { const d = 7 + (k % 3), e = (k - 4.5) * 1.2, x = w.x + ux * d - uz * e, z = w.z + uz * d + ux * e; const m = R.spawnUnit('soldier', P.fac, x, z, 'guard', { myTroop: true, slot: k }); m.y = R.groundAt(x, z); M.push(m); }
    const s = N.searches(); let on = 0, all = 0; const hold = () => { N.put(...at); P.face = Math.atan2(ux, uz); };
    const T = N.play(() => N.frames(3000, i => { hold(); if (i % 600 === 0) N.noon(); if (i > 1200) for (const m of M) if (!m.dead) { all++; if (m.moving) on++; } }));
    out.n = M.filter(m => !m.dead).length; out.searches = M.reduce((a, m) => a + (s.by.get(m) || 0), 0); out.most = +Math.max(...T).toFixed(1); out.p99 = N.q(T, 0.99); out.over = T.filter(t => t > 12).length; out.running = +(on / all).toFixed(3); for (const m of M) m.dead = true; __pump(2, 16.7); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.n === 10 && r.up > 3, JSON.stringify(r)); assert.ok(r.searches <= 15, 'they look for no way: ' + r.searches + ' searches in 50 s'); assert.ok(r.running < 0.1, 'they stand: ' + r.running); assert.ok(r.over <= 2, 'no frame held: ' + r.over + ', the longest ' + r.most); assert.deepEqual(errors, []);
});

// ---- a realm three quarters of an hour old: sixteen men with you on a mountain, where most places behind you lie in the rock ----
test('your men whose places cannot be reached stand and wait; they do not run at the rock, looking for a way again and again', { timeout: 300000 }, async () => {
  const r = await page.evaluate(d => { const N = __N, R = realmstead, out = {}; R.INTRO.on = false; R.loadGame(d); R.INTRO.on = false; __pump(200, 16.7); const P = R.player, at = [P.x, P.z]; N.noon(); const s = N.searches(), M = R.mobs.filter(m => m.role === 'guard' && m.fac === P.fac && !m.dead); let on = 0, all = 0;
    const T = N.play(() => N.frames(3600, i => { P.hp = 100; P.food = 100; if (i % 600 === 0) N.noon(); if (i > 1200) for (const m of M) if (!m.dead) { all++; if (m.moving) on++; } }));
    out.stood = +Math.hypot(P.x - at[0], P.z - at[1]).toFixed(1); out.n = M.length; out.searches = M.reduce((a, m) => a + (s.by.get(m) || 0), 0); out.all = s.n; out.most = +Math.max(...T).toFixed(1); out.p99 = N.q(T, 0.99); out.p50 = N.q(T, 0.5); out.over = T.filter(t => t > 12).length; out.running = +(on / all).toFixed(3); return out; }, JSON.parse(readFileSync(GROWN, 'utf8')));
  console.log(JSON.stringify(r)); assert.ok(r.n >= 5 && r.stood < 2, JSON.stringify(r)); assert.ok(r.searches <= r.n * 4, 'they look again only now and then: ' + r.searches + ' searches in a minute'); assert.ok(r.running < 0.15, 'they stand: ' + r.running); assert.ok(r.over <= 6, 'no frame held: ' + r.over + ' of 3600 over 12 ms, the longest ' + r.most); assert.deepEqual(errors, []);
});

test('a ruler who was in their keep when the world was saved is in it again, abed by night and at court by day', { timeout: 300000 }, async () => {
  const r = await page.evaluate(d => { const E = __E, R = realmstead, out = []; R.INTRO.on = false; R.loadGame(d); R.INTRO.on = false; const P = R.player, d0 = Math.floor(R.time);
    const K = R.mobs.filter(m => m.kind === 'king' && !m.dead).map(m => ({ m, t: R.capitalOf(m.fac) })).filter(k => k.t && k.t.city && k.t.city.throne && k.t.plan);
    for (const { m, t } of K) { const c = t.city, go = h => { for (let k = 0; k < 20 * 30; k++) { if (k % 30 === 0) { P.hp = 100; P.food = 100; P.x = c.x + 20; P.z = c.z + c.castle + 30; P.y = R.groundAt(P.x, P.z); R.setTime(d0 + 1 + (h - 6) / 24); } R.step(1, 1 / 30); } return { up: +(m.y - t.y).toFixed(1), in: !!m.inKeep, abed: !!m.abed, caught: +(m.stuck || 0).toFixed(1) }; };
      out.push({ fac: m.fac, night: go(23), court: go(32) }); } return out; }, JSON.parse(readFileSync(GROWN, 'utf8')));
  console.log(JSON.stringify(r)); assert.ok(r.length >= 2, JSON.stringify(r)); for (const k of r) { assert.ok(k.night.abed && k.night.up > 8, k.fac + ' sleeps in the keep: ' + JSON.stringify(k)); assert.ok(k.court.in && k.court.up > 3 && k.court.caught < 3, k.fac + ' holds court: ' + JSON.stringify(k)); } assert.deepEqual(errors, []);
});

// ---- the clock's stroke: every 24 seconds each realm feeds its people, builds, trades and marches, and each morning some grow and found new towns ----
test('what the realms do at the stroke of the clock is spread over the frames that follow it', { timeout: 500000 }, async () => {
  const r = await page.evaluate(d => { const N = __N, R = realmstead, E = __E, out = {}; R.INTRO.on = false; R.loadGame(d); R.INTRO.on = false; __pump(200, 16.7); const P = R.player, F = E('factions'), n0 = R.structs.length, c0 = R.cities.length, tiers = () => R.towers.reduce((a, t) => a + t.tier, 0), t0 = tiers(); N.noon();
    // (rich realms, so that they build, raise and found all they can; the clock struck every second instead of every 24, the day turned every ten)
    const rich = () => { for (const f of F) if (f.stock && f.id !== P.fac) { f.hungry = false; f.foodDebt = 0; f.res = 3000; for (const k of ['wood', 'stone', 'grain', 'iron', 'coal', 'clay', 'brick', 'planks', 'steel']) f.stock[k] = 400; f.stock.bread = 200; } };
    const T = []; N.play(() => { for (let i = 0; i < 3000; i++) { if (i % 60 === 0) { rich(); E('lastEcon=lastEcon-1'); } if (i % 600 === 300) E('lastDay=lastDay-1'); if (i % 600 === 0) N.noon(); P.hp = 100; P.food = 100; const t = performance.now(); __pump(1, 16.7); T.push(performance.now() - t); } });
    const S = T.map((t, i) => [t, i]).sort((a, b) => b[0] - a[0]); out.built = R.structs.length - n0; out.towns = R.cities.length - c0; out.raised = tiers() - t0; out.most = +S[0][0].toFixed(1); out.p50 = N.q(T, 0.5); out.p99 = N.q(T, 0.99); out.over24 = T.filter(t => t > 24).length; out.over = T.filter(t => t > 16).length; out.dear = S.slice(0, 12).map(w => w[1] + ': ' + w[0].toFixed(0)); return out; }, JSON.parse(readFileSync(GROWN, 'utf8')));
  console.log(JSON.stringify(r)); assert.ok(r.built >= 1 && r.raised >= 8, 'they build and rise: ' + JSON.stringify(r)); assert.ok(r.over24 <= 30 && r.p99 < 24, 'no frame held: ' + r.over24 + ' of 3000 over 24 ms, the longest ' + r.most + ' (' + r.dear.join(', ') + ')'); assert.deepEqual(errors, []);
});

test('a town a realm founds is planned on the side, holds no frame, and is the same town as one planned at once', { timeout: 300000 }, async () => {
  const r = await page.evaluate(d => { const N = __N, R = realmstead, E = __E, out = []; R.INTRO.on = false; R.loadGame(d); R.INTRO.on = false; __pump(200, 16.7); const P = R.player; N.noon();
    const of = c => [c.houses.length, c.gates.length, c.cols.length, c.nodes.length, c.outsk.length, c.decor.length, c.houses.slice(0, 40).map(h => [h.x, h.z, h.ry, h.w, h.fl].map(v => +(+v).toFixed(2)).join(',')).join(';')].join('|');
    for (const f of E('factions')) { if (out.length >= 3 || f.fallen || f.outlaw || !f.stock) continue; const cap = R.capitalOf(f.id); if (!cap) continue; const n0 = R.cities.length, T = [];
      N.play(() => { for (let k = 0; k < 12 && R.cities.length === n0; k++) { if (E('typeof foundGen') === 'function') E('(f,c)=>TURN.q.push(foundGen(f,c))')(f, cap); else window.__ff = [f, cap];
        for (let i = 0; i < 400; i++) { P.hp = 100; P.food = 100; const t = performance.now(); if (window.__ff) { E('foundTown')(...window.__ff); window.__ff = null; } __pump(1, 16.7); T.push(performance.now() - t); if (R.cities.length > n0 && !E('growJob') && R.cities[n0].houses.length) break; } } });
      const c = R.cities[n0]; if (!c) { out.push({ f: f.id, none: 1, most: +Math.max(...T).toFixed(1) }); continue; } const a = of(c), folk = R.mobs.filter(m => m.fac === f.id && Math.hypot(m.x - c.x, m.z - c.z) < c.R + 40).length; E('cityLayout')(c); const b = of(c); out.push({ f: f.id, kind: c.kind, homes: c.houses.length, same: a === b, fire: !!c.t, linked: !!c.v23, folk, most: +Math.max(...T).toFixed(1), over: T.filter(t => t > 24).length, n: T.length }); }
    return out; }, JSON.parse(readFileSync(GROWN, 'utf8')));
  console.log(JSON.stringify(r)); const T = r.filter(t => !t.none); assert.ok(T.length >= 1, JSON.stringify(r)); for (const t of T) { assert.ok(t.homes >= 5 && t.same && t.fire && t.folk >= 1, 'a whole town: ' + JSON.stringify(t)); assert.ok(t.most < 70 && t.over <= 14, 'no frame held: ' + JSON.stringify(t)); } assert.deepEqual(errors, []);
});

test('a town that waits its turn to be laid out keeps nobody else waiting', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, E = __E, out = {}; if (E('typeof TURN') === 'undefined') return { none: 'no queue' }; N.noon(); E('turnAll')(); const was = E('growJob'); window.__q = { founded: 0, fed: -1 };
    // another town is being laid out all the while (it never comes to an end here)
    E('growJob={c:CITIES[0],n:CITIES[0],idx:0,G:{next(){ return {done:false}; }},grid:cityGrid,cache:hcache,t0:0,slices:0,maxMs:0,work:0}');
    E('TURN.q.push((function*(){ while(TURN.on&&growJob) yield 1; window.__q.founded=1; })(),()=>{ window.__q.fed=1; })');
    for (let i = 0; i < 30 && window.__q.fed < 0; i++) { __pump(1, 16.7); out.frames = i + 1; } out.fed = window.__q.fed; out.early = window.__q.founded; window.__gj = was; E('growJob=window.__gj'); for (let i = 0; i < 200 && !window.__q.founded; i++) __pump(1, 16.7); out.founded = window.__q.founded; return out; });
  console.log(JSON.stringify(r)); assert.ok(!r.none, r.none); assert.equal(r.fed, 1, 'the others are fed while it waits'); assert.equal(r.early, 0, 'it does wait'); assert.equal(r.founded, 1, 'and is founded when the other is done'); assert.deepEqual(errors, []);
});

test('the compass and the small map write no letter twice', { timeout: 200000 }, async () => {
  await page.setViewportSize({ width: 1280, height: 720 }); const r = await page.evaluate(d => { const N = __N, R = realmstead, E = __E, out = {}; R.INTRO.on = false; R.loadGame(d); R.INTRO.on = false; __pump(200, 16.7); const P = R.player; N.noon(); E("$('hud').hidden=false"); E("$('hud').style.visibility=''"); const C = CanvasRenderingContext2D.prototype, by = {}; let n = 0; const wrap = k => { const o = C[k]; C[k] = function () { n++; by[this.canvas.id || '-'] = (by[this.canvas.id || '-'] || 0) + 1; return o.apply(this, arguments); }; return () => { C[k] = o; }; }, un = [wrap('fillText'), wrap('strokeText')];
    for (const c of R.cities) c.found = true; const turn = m => { for (let i = 0; i < m; i++) { P.hp = 100; R.cam.yaw += 0.03; __pump(1, 16.7); } }; turn(260); out.first = n; n = 0; for (const k in by) delete by[k]; turn(260); out.again = n; out.by = Object.assign({}, by); for (const f of un) f();
    // (and it still shows them: the letters under the mark change as you turn, and north is gold)
    const cv = document.getElementById('compass'), g = cv.getContext('2d'), gold = yaw => { R.cam.yaw = yaw; __pump(4, 16.7); const w = cv.width, D = g.getImageData(w / 2 - 14, 10, 28, cv.height - 12).data; let k = 0; for (let i = 0; i < D.length; i += 4) if (D[i] > 200 && D[i + 1] > 160 && D[i + 2] < 140 && D[i + 3] > 150) k++; return k; };
    out.wide = cv.width; out.north = gold(Math.PI); out.south = gold(0); return out; }, JSON.parse(readFileSync(GROWN, 'utf8')));
  console.log(JSON.stringify(r)); assert.ok(r.wide > 100, JSON.stringify(r)); assert.ok(r.again <= 12, 'letters written again: ' + r.again + ' in 260 frames'); assert.ok(r.north > r.south + 10, 'north shows: ' + JSON.stringify(r)); assert.deepEqual(errors, []);
});

test('the save every two minutes is spread over frames, and holds the world as it is', { timeout: 200000 }, async () => {
  const r = await page.evaluate(d => { const N = __N, R = realmstead, E = __E, out = {}; R.INTRO.on = false; R.loadGame(d); R.INTRO.on = false; __pump(200, 16.7); const P = R.player; N.noon(); const at = []; let f = 0; window.__sv = []; window.__sf = () => f; E('serialize=(o=>function(){ __sv.push(["taken",__sf()]); return o.apply(this,arguments); })(serialize)'); E('writeSlot=(o=>function(id,d){ __sv.push(["written",__sf(),id]); window.__sd=d; return o.apply(this,arguments); })(writeSlot)');
    E('autosaveTimer=0.01'); for (; f < 60; f++) { P.hp = 100; __pump(1, 16.7); } out.sv = window.__sv.slice(); const D = JSON.parse(JSON.stringify(E('serialize')())), S = window.__sd; out.same = S ? ['structs', 'cities', 'roads', 'dig', 'terra', 'paths', 'inv', 'factions'].filter(k => JSON.stringify(D[k]) !== JSON.stringify(S[k])) : null; out.keys = S ? Object.keys(D).filter(k => !(k in S)) : null; return out; }, JSON.parse(readFileSync(GROWN, 'utf8')));
  console.log(JSON.stringify(r)); const t = r.sv.find(q => q[0] === 'taken'), w = r.sv.find(q => q[0] === 'written'); assert.ok(t && w && w[2] === 'auto', JSON.stringify(r)); assert.ok(w[1] > t[1] + 1, 'taken down in one frame, written in another: ' + JSON.stringify(r.sv)); assert.deepEqual(r.keys, []); assert.ok(r.same.length <= 1, 'the same world: ' + r.same); assert.deepEqual(errors, []);
});

test('a search for a way makes no new land: only what is made already is looked at', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, P = R.player, out = { runs: [] }; N.noon(); const H = 48, made = () => { let n = 0; for (const c of R.chunks.values()) if (c.objs) n++; return n; }, bare = (x, z) => { const c = R.chunks.get((Math.floor(x / H) + 32768) * 65536 + (Math.floor(z / H) + 32768)); return !c || !c.objs; };
    // men on land nobody has walked, caught fast at the edge of the next square and on their way across it
    for (let k = 0; k < 4000 && out.runs.length < 4; k++) { const a = k * 2.4, d = 420 + (k % 40) * 12, x = Math.round((P.x + Math.cos(a) * d) / H) * H - 3, z = (Math.floor((P.z + Math.sin(a) * d) / H) + 0.5) * H; let ok = true; for (let q = -6; q <= 54 && ok; q += 6) ok = R.groundAt(x + q, z) > 1 && R.slopeAt(x + q, z) < 0.35 && !E('cityOf')(x + q, z, 40); if (!ok || !bare(x, z) || !bare(x + 8, z) || !bare(x + 56, z)) continue;
      const m = R.spawnUnit('soldier', 'dom', x, z, 'patrol'); Object.assign(m, { x, z, y: R.groundAt(x, z), stuck: 2, navCool: 0, nav: null, navJ: null, navR: null }); const n0 = made(); E('navBudget=1'); E('lodFrame=0'); E('moveMob')(m, x + 50, z, 3, 0.03); let t = 0, f = 0; try { while (m.navJ && f++ < 4000) { const t0 = performance.now(); E('navTick')(); t = Math.max(t, performance.now() - t0); } E('moveMob')(m, x + 50, z, 3, 0.03); } catch (e) { /* the searches of an older build */ } out.runs.push([made() - n0, m.nav ? m.nav.pts.length : 0, m.nav ? Math.round(Math.hypot(m.nav.pts[m.nav.pts.length - 1].x - x, m.nav.pts[m.nav.pts.length - 1].z - z)) : 0]); m.dead = true; R.scene.remove(m.rig.g); }
    return out; });
  console.log(JSON.stringify(r)); assert.equal(r.runs.length, 4, 'four men on bare land'); assert.ok(r.runs.every(q => q[1] > 1 && q[2] > 30), 'each has a way: ' + JSON.stringify(r.runs)); assert.deepEqual(r.runs.map(q => q[0]), [0, 0, 0, 0], 'squares of land made for it'); assert.deepEqual(errors, []);
});

test('a town’s square is put up a part at a time while you are still on your way there', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = { towns: [] }; window.__sq = [];
    E('(()=>{ const a=townSpots, b=squareHold, d=buildTownProps; townSpots=function(t){ const n=!t.townSpots, q=a(t); if(n) window.__sq.push("places"); return q; }; squareHold=function(t){ const n=t._sqh!==t.cols; b(t); if(n) window.__sq.push("hold"); }; buildTownProps=function(t){ const n=!t.townMesh; d(t); if(n) window.__sq.push("drawing"); }; })()');
    // towns nobody has been near, each come upon from outside its walls
    for (const c of R.cities) { if (out.towns.length >= 3 || c.townMesh || c.townSpots || R.cities.some(o => o !== c && !o.townMesh && Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < o.R + c.R + 460)) continue; const P = R.player; N.noon(); Object.assign(P, { x: c.x + c.R + 170, z: c.z, vy: 0, lpx: undefined }); P.y = P.peakY = R.groundAt(P.x, P.z) + 0.05; const x = P.x, z = P.z;
      const seen = []; let most = 0, n = 0; for (; n < 400 && !c.townMesh; n++) { window.__sq.length = 0; __pump(1, 16.7); Object.assign(P, { x, z, hp: 100 }); if (window.__sq.length) { seen.push(...window.__sq); most = Math.max(most, window.__sq.length); } } out.towns.push([c.kind, most, seen.join(' '), n]); }
    return out; });
  console.log(JSON.stringify(r)); assert.ok(r.towns.length >= 2, 'towns to come upon: ' + r.towns.length); for (const t of r.towns) { assert.equal(t[2], 'places hold drawing', 'all of it, in turn'); assert.equal(t[1], 1, 'one part in a frame: ' + JSON.stringify(t)); } assert.deepEqual(errors, []);
});
