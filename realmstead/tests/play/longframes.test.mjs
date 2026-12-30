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
      frames(n, each) { const T = []; if (!window.__up) { window.__up = 1; E('window.__up0=update; update=function(dt){ const t=performance.now(); try{ return window.__up0(dt); } finally { window.__ut=performance.now()-t; } }'); } for (let i = 0; i < n; i++) { window.__ut = 0; __pump(1, 16.7); T.push(window.__ut); if (each) each(i); } return T; },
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
    out.n = M.length; out.there = M.filter(m => m.tdone).length; out.searches = s.n; out.most = +Math.max(...T).toFixed(1); out.p99 = N.q(T, 0.99); out.p50 = N.q(T, 0.5); out.over = T.filter(t => t > 12).length; for (const m of M) m.dead = true; __pump(2, 16.7); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.n >= 8 && r.searches >= 4, 'enough of them: ' + r.n + ', ' + r.searches); assert.ok(r.there >= r.n * 0.8, 'they get there: ' + r.there + ' of ' + r.n);
  assert.ok(r.over <= 2 && r.most < 30, 'no frame held: ' + r.over + ' over 12 ms, the longest ' + r.most); assert.deepEqual(errors, []);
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
