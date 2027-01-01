// One town, one day (edits202, parts/day.js; the owner on 27 December: "A vibrant and almost real sense of community"; docs/community.md, slice
// 4). A town's people wandered from errand to errand by dice at every hour, went in the moment it grew dark and were not seen again till light;
// nobody ever sat down out of doors. Now the day has a shape everyone in the town shares: the bell, work, the square at noon, the children
// round the well, the same faces in the same seats of an evening, one lantern at night.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/townday.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    try { __E('LND').K = []; } catch (e) { /* a build without people who ask for help (edits211) */ }   // (a child or a neighbour who runs up to you has left the day's round)
    const R = realmstead, E = __E, P = R.player, D = window.__D = {}; R.INTRO.on = false; Object.assign(R.QUAL, { easy: 0, slow: 0 });
    for (const c of R.cities) E('townNamed')(c);
    D.fair = () => { const w = R.weather; w.kind = 'clear'; w.until = R.time + 2; w.amt = 0; };
    D.put = (x, z, y) => { y = y === undefined ? E('mobFloor')(x, undefined, z, 0.4) : y; Object.assign(P, { x, z, y, vy: 0, vx: 0, vz: 0, peakY: y, lpx: undefined, food: 100, hp: 100 }); };
    // the day d (0 the first in this check) at hour t, you in the middle of town c, its people made
    D.d0 = Math.floor(R.time) + 1;
    D.set = (c, d, t) => { R.setTime(D.d0 + d + t); D.fair(); const o = E('mobFloor')(c.anchor.x, undefined, c.anchor.z, 0.4); D.put(c.anchor.x + 1, c.anchor.z + 1, o); D.c = c; for (let i = 0; i < 400 && (i < 8 || !c.spawned || c.folkQ); i++) { R.step(1, 1 / 30); if (i % 3 === 0) R.renderFrame(1, 1 / 30); } };
    // so many seconds go by; f every half second
    D.run = (sec, f) => { const c = D.c, x = P.x, z = P.z, y = P.y; for (let i = 0; i < sec * 30; i++) { R.step(1, 1 / 30); if (i % 3 === 0) R.renderFrame(1, 1 / 30); if (i % 15 === 0) { D.put(x, z, y); D.fair(); if (f && f(i / 30) === true) return true; } } return false; };
    D.till = (d, t, f) => D.run((D.d0 + d + t - R.time) * 600, f);
    // its people but the guards at their posts, the traders at their counters, the innkeeper and the men at their drill
    D.folk = c => c.folk.filter(m => !m.dead && !m.kp && !m.st27 && m.job !== 'guard' && m.job !== 'keeper');
    D.grown = c => D.folk(c).filter(m => m.job !== 'child'); D.kids = c => D.folk(c).filter(m => m.job === 'child');
    const inHouse = (c, m) => c.houses.find(h => { const p = E('rotL')(0, 0, 0, 0, 0), k = Math.cos(h.ry), s = Math.sin(h.ry), dx = m.x - h.x, dz = m.z - h.z, x = dx * k - dz * s, z = dx * s + dz * k; return Math.abs(x) < h.w / 2 + 0.1 && Math.abs(z) < h.d / 2 + 0.1; });
    D.inside = (c, m) => m.hidden || !!inHouse(c, m); D.house = inHouse;
    // where people meet: the well, the stalls, the benches out of doors, the tavern's door
    D.places = c => { const L = c.stalls.filter(s => s.work && !s.hall).map(s => [s.work.x, s.work.z, 2.2]); if (c.well) L.push([c.well.x, c.well.z, 4]); for (const o of c.outsk || []) if (o.t === 'bench' || o.t === 'dbench') L.push([o.x, o.z, 1.3]); const h = E('tavernOf')(c); if (h) L.push([h.door.x, h.door.z, 2.6]); return L; };
    D.met = (c, m) => !m.moving && D.places(c).some(p => Math.hypot(p[0] - m.x, p[1] - m.z) < p[2]);
    D.onBench = (c, m) => m.pose === 'sit' && !D.inside(c, m) && (c.outsk || []).find(o => (o.t === 'bench' || o.t === 'dbench') && Math.hypot(o.x - m.x, o.z - m.z) < 1.3);
    // (what one needs to know of somebody who is not where they should be)
    D.say = m => [m.job, m.goal, m.path ? 'path ' + m.pi + '/' + m.path.length : '', m.pose || '', m.tk ? 'talks' : '', m.greet ? 'greets' : '', m.threat ? 'threat' : '', 'dk ' + m.dk, 'wait ' + (m.waitT || 0).toFixed(1), 'stuck ' + (m.stuck || 0).toFixed(1), 'at ' + m.x.toFixed(1) + ',' + m.z.toFixed(1), m.home ? 'home ' + m.home.door.x.toFixed(1) + ',' + m.home.door.z.toFixed(1) + (m.nm && m.nm.home === m.home ? '' : ' (not theirs)') : '', E('colsHit')(m.x, m.z, 0.12) ? 'in ' + JSON.stringify(E('cityColsAt')(m.x, m.z).filter(w => { const k = Math.cos(w.rot), s = Math.sin(w.rot), dx = m.x - w.x, dz = m.z - w.z; return Math.abs(dx * k - dz * s) < w.hx + 0.12 && Math.abs(dx * s + dz * k) < w.hz + 0.12; }).map(w => [w.x, w.z, w.hx, w.hz, w.lo, w.hi].map(v => +(v || 0).toFixed(1)))) : ''].filter(Boolean).join(' ');
    D.who = m => m.rig.pl.skin + m.rig.pl.hair + m.rig.pl.sc.toFixed(4) + m.job;
  });
});
after(async () => { if (browser) await browser.close(); });

test('at noon the square fills: four in ten and more stand or sit where people meet, some of them on the benches, and nobody in a wall', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, out = [];
    for (const i of [5, 2, 6]) { const c = R.cities[i]; D.set(c, 0, 0.225); let G, M, B; const all = []; for (const t of [0.292, 0.302, 0.312]) { D.till(0, t); G = D.grown(c); M = G.filter(m => !D.inside(c, m) && D.met(c, m)); B = G.filter(m => D.onBench(c, m)); all.push(M.length); }   // (three looks: whoever happens to be on their way counts for nothing)
      let near = 9; for (const a of B) for (const b of B) if (a !== b) near = Math.min(near, Math.hypot(a.x - b.x, a.z - b.z));
      out.push({ i, grown: G.length, met: all.slice().sort((a, b) => a - b)[1], all, bench: B.length, near: +near.toFixed(2), low: B.filter(m => m.lift < R.groundAt(m.x, m.z) - 0.03).length, stuck: G.filter(m => !D.inside(c, m) && !m.pose && E('colsHit')(m.x, m.z, 0.12)).map(D.say) }); }
    return out; });
  console.log(JSON.stringify(r)); for (const q of r) { assert.ok(q.grown >= 7 && q.met >= 0.25 * q.grown, 'met at noon: ' + JSON.stringify(q)); assert.equal(q.stuck.length, 0, 'in a wall: ' + JSON.stringify(q)); assert.ok(q.near > 0.5 && !q.low, 'on a bench: ' + JSON.stringify(q)); }
  assert.ok(r.reduce((a, q) => a + q.met, 0) >= 0.4 * r.reduce((a, q) => a + q.grown, 0), 'four in ten of all three (in a village of eight one or two on their way are a quarter of it): ' + JSON.stringify(r));
  assert.ok(r.reduce((a, q) => a + q.bench, 0) >= 2, 'on the benches: ' + JSON.stringify(r));
});

test('the bell strikes three in the morning, one at noon and two in the evening, where one can hear it, and not when the hour is only set', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, c = R.cities[5], out = {}; if (E('typeof BELL') === 'undefined') return { none: true }; const L = E('BELL').log, n = f => { const a = L.length; f(); return L.length - a; };
    out.dawn = n(() => { D.set(c, 1, 0.01); D.till(1, 0.045); }); out.noon = n(() => { D.set(c, 1, 0.24); D.till(1, 0.265); }); out.eve = n(() => { D.set(c, 1, 0.425); D.till(1, 0.46); }); out.set = n(() => { D.set(c, 2, 0.2); D.set(c, 2, 0.3); D.set(c, 2, 0.6); });
    out.far = n(() => { D.put(c.x + c.R + 900, c.z); R.setTime(D.d0 + 3 + 0.245); for (let i = 0; i < 300; i++) R.step(1, 1 / 30); });
    // each town's bell hangs somewhere, over people's heads
    out.at = R.cities.map(c => { const b = E('bellOf')(c); return b ? +(b.y - R.groundAt(b.x, b.z)).toFixed(1) : null; }); return out; });
  console.log(JSON.stringify(r)); assert.ok(!r.none, 'there is a bell'); assert.deepEqual([r.dawn, r.noon, r.eve, r.set, r.far], [3, 1, 2, 0, 0]); assert.ok(r.at.every(y => y > 1.6 && y < 40), 'the bells hang: ' + r.at);
});

test('in the afternoon the children run about round the well, and are home soon after the evening bell', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, out = [];
    for (const i of [5, 2]) { const c = R.cities[i]; D.set(c, 0, 0.335); D.run(9); const K = D.kids(c), S = K.map(m => ({ m, near: 0, mov: 0, n: 0, way: 0, x: m.x, z: m.z })); D.run(24, () => { for (const s of S) { s.n++; if (Math.hypot(s.m.x - c.well.x, s.m.z - c.well.z) < 11) s.near++; if (s.m.moving) s.mov++; s.way += Math.hypot(s.m.x - s.x, s.m.z - s.z); s.x = s.m.x; s.z = s.m.z; } });
      D.till(0, 0.492); out.push({ i, kids: K.length, near: S.map(s => +(s.near / s.n).toFixed(2)), mov: S.map(s => +(s.mov / s.n).toFixed(2)), way: S.map(s => Math.round(s.way)), home: D.kids(c).filter(m => D.inside(c, m)).length, of: D.kids(c).length }); }
    return out; });
  console.log(JSON.stringify(r)); for (const q of r) { assert.ok(q.kids >= 2, 'children: ' + JSON.stringify(q)); assert.ok(q.near.every(v => v > 0.8) && q.mov.every(v => v > 0.45) && q.way.every(v => v > 25), 'at play: ' + JSON.stringify(q)); assert.equal(q.home, q.of, 'home by the evening: ' + JSON.stringify(q)); }
});

test('they run round whoever stands in their way, you too, and the one who chases finds the way that is open', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, P = R.player, out = [];
    for (const i of [5, 2]) { const c = R.cities[i]; D.set(c, 0, 0.335); D.run(4); const G = E('dayRing')(c), at = j => G.L[(j + 16) % 16].p, [A, B] = D.kids(c), set = (m, j, o) => { const p = at(j); Object.assign(m, { x: p.x, z: p.z, path: null, waitT: 0, stuck: 0, tk: null, hidden: false, goal: 'play' }); m.gm = Object.assign({ i: (j + 16) % 16, d: 1, rest: 0, run: 99, it: false }, o); };
      // you stand on the ring, a child comes running along it
      const o = { i, past: null, tag: null }; let k = 0; while (![0, 1, 2, 3, 4, 5].every(n => G.L[(k + n) % 16].on && at(k + n))) k++; for (const m of c.folk) if (m !== A && m !== B && !m.dead) { const p = at(k); if (Math.hypot(m.x - c.well.x, m.z - c.well.z) < 9) { m.x += 40; m.path = null; m.waitT = 60; } }
      set(B, k + 11, { rest: 99, it: true }); set(A, k); const q = at(k + 2); for (let t = 0; t < 30 * 8 && o.past === null; t++) { D.put(q.x, q.z); A.gm.run = B.gm.rest = 99; A.tk = B.tk = null; R.step(1, 1 / 30); if ((A.gm.i - k + 16) % 16 === 4) o.past = +(t / 30).toFixed(1); }
      // the ring broken between the one who chases and the other, who is two steps off that way and fourteen the other
      D.put(c.well.x + 14, c.well.z + 9); const was = G.L.map(l => l.on), off = was.map((v, n) => v ? -1 : n).filter(n => n >= 0), j = off.length ? off[0] : k + 1 & 15; if (off.length < 2 && at(j + 1) && at(j - 1)) { G.L[j].on = false; set(A, j + 1, { it: true }); set(B, j - 1, { rest: 99 }); for (let t = 0; t < 30 * 16 && o.tag === null; t++) { A.tk = B.tk = null; R.step(1, 1 / 30); if (B.gm && B.gm.it && Math.hypot(A.x - B.x, A.z - B.z) < 1.6) o.tag = +(t / 30).toFixed(1); } G.L.forEach((l, n) => { l.on = was[n]; }); } else o.tag = 'in pieces';
      out.push(o); }
    return out; });
  console.log(JSON.stringify(r)); assert.ok(r.some(o => o.tag > 0), 'a ring whole but for one place'); for (const o of r) { assert.ok(o.past !== null, 'past you where you stand in the ring: ' + JSON.stringify(o)); assert.ok(o.tag !== null && !(o.tag >= 8.6), 'the one who chases gets there by the other way: ' + JSON.stringify(o)); }
});

test('of an evening the same people sit in the same seats of the tavern, and everyone is in by ten', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, c = R.cities[2], out = [];
    for (const d of [0, 1]) { D.set(c, d, 0.43); D.till(d, 0.565); const h = E('tavernOf')(c); const S = D.grown(c).filter(m => m.poseH === h && m.pose === 'sit').map(m => m.seat + ':' + D.who(m)).sort(), up = D.grown(c).filter(m => !D.inside(c, m)).length; const fled = new Set(), by = new Set(); D.till(d, 0.715, () => { for (const m of c.folk) if (m.threat) { fled.add(m); by.add(m.threat.kind || 'you'); } });
      // (whoever ran from an enemy who came through the town has not had their evening)
      out.push({ d, S, up, fled: fled.size, by: [...by].join(), late: D.folk(c).filter(m => !D.inside(c, m) && !m.nw && !fled.has(m)).map(D.say) }); }
    return out; });
  console.log(JSON.stringify(r)); assert.ok(r[0].S.length >= 3, 'in the tavern: ' + JSON.stringify(r[0])); assert.deepEqual(r[0].S, r[1].S, 'the same seats'); assert.deepEqual(r.map(q => q.late), [[], []], 'still out at ten');
});

test('in winter there are people in the street after dark, some with a lantern', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, c = R.cities[1]; let d = 0; for (; d < 60; d++) { R.setTime(D.d0 + d + 0.5); R.step(2, 1 / 30); if (E('SB').s === 3 && E('SB').w > 0.6) break; }
    D.set(c, d, 0.47); D.till(d, 0.515); const O = D.grown(c).filter(m => !D.inside(c, m)); return { d, night: +E('nightAmount')().toFixed(2), out: O.length, lan: O.filter(m => m.lan).length, of: D.grown(c).length, day: O.filter(m => m.lan && !m.moving && 0).length }; });
  console.log(JSON.stringify(r)); assert.ok(r.night > 0.8, 'dark: ' + JSON.stringify(r)); assert.ok(r.out >= 4 && r.lan >= 1 && r.lan < r.out, 'out after dark: ' + JSON.stringify(r));
});

test('at night one watchman walks the streets with a lantern, two in a city; everyone else is in bed; by day he is gone', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, out = [];
    for (const i of [2, 1]) { const c = R.cities[i]; D.set(c, 0, 0.745); D.run(8); const up = () => c.folk.filter(m => !m.dead && !m.kp && m.job !== 'keeper' && !(m.job === 'guard' && m.post && !m.nw) && !D.inside(c, m)), U = up(), W = U.filter(m => m.nw), s = W.map(m => ({ m, way: 0, x: m.x, z: m.z })); D.run(30, () => { for (const q of s) { q.way += Math.hypot(q.m.x - q.x, q.m.z - q.z); q.x = q.m.x; q.z = q.m.z; } });
      const wall = W.filter(m => E('colsHit')(m.x, m.z, 0.12)).length; const q = { i, up: U.length, watch: W.length, lan: W.filter(m => m.lan).length, light: W.filter(m => Math.hypot(m.x - R.camera.position.x, m.z - R.camera.position.z) < 60).every(m => E('LMP').U.own.value.some(v => v.w > 1 && Math.hypot(v.x - m.x, v.z - m.z) < 1.2)), flame: E('WLSP').g.instanceCount, way: s.map(q => Math.round(q.way)), wall }; D.set(c, 1, 0.1); D.run(4); q.day = c.folk.filter(m => m.nw && !m.dead).length; out.push(q); }
    return out; });
  console.log(JSON.stringify(r)); assert.deepEqual(r.map(q => [q.up, q.watch, q.lan]), [[1, 1, 1], [2, 2, 2]], JSON.stringify(r)); for (const q of r) { assert.ok(q.light && q.flame >= q.watch, 'the lantern lights the street: ' + JSON.stringify(q)); assert.ok(q.way.every(v => v > 14), 'walks: ' + JSON.stringify(q)); assert.equal(q.wall, 0); assert.equal(q.day, 0, 'gone by day'); }
});

// (the town's people; where a hitching rail may stand is looked for in a job of its own, with its own share of a frame)
test('at the evening bell of the capital no frame looks for more than one way', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, c = R.cities[0]; D.set(c, 0, 0.425); window.__rc = 0; E('window.__cr=cityRoute; cityRoute=function(...a){ if(!/villagerAI|tthMain/.test(new Error().stack)) window.__rc++; return window.__cr(...a); }'); let most = 0, all = 0; const P = R.player, x = P.x, z = P.z, y = P.y;
    try { for (let i = 0; i < 30 * 26; i++) { window.__rc = 0; R.step(1, 1 / 30); most = Math.max(most, window.__rc); all += window.__rc; if (i % 15 === 0) D.put(x, z, y); } } finally { E('cityRoute=window.__cr'); } return { most, all, folk: c.folk.length }; });
  console.log(JSON.stringify(r)); assert.ok(r.all >= 8 && r.most <= 1, JSON.stringify(r));
});

test('what someone does is theirs and the day’s: the same whoever asks, another on the next day', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, c = R.cities[2]; if (E('typeof dayNames') === 'undefined') return { none: true }; D.set(c, 0, 0.1); const N = E('dayNames')(c).L, g = t => N.map(q => { const o = E('dayGoal')(c, q, E('dayKey')(q, t), 0); return o.g + (o.p ? ':' + o.p.x.toFixed(1) + ',' + o.p.z.toFixed(1) : ''); }).join('|'); const a = D.d0 + 0.12, A = g(a); Math.random(); const B = g(a), C2 = g(a + 1); return { n: N.length, same: A === B, other: A !== C2 }; });
  assert.deepEqual([!r.none && r.n >= 14, r.same, r.other], [true, true, true], JSON.stringify(r));
});

test('a town that grows keeps its people in their homes and its regulars in their seats, but for one or two', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, out = [];
    for (const i of [1, 2, 4]) { const c = R.cities[i], N = E('dayNames'), at = o => Math.round(o.home.x * 4) + ',' + Math.round(o.home.z * 4), H = c.houses, a = N(c).L.map(o => [at(o), o.reg]), hs = H.filter(h => h.kind === 'house');
      // (as it was before its last two homes were built)
      c.houses = H.filter(h => h !== hs[hs.length - 1] && h !== hs[hs.length - 2]); c._dn = null; const b = N(c).L.map(o => [at(o), o.reg]); c.houses = H; c._dn = null; N(c);
      out.push({ i, n: a.length, homes: hs.length, moved: a.filter((q, k) => q[0] !== b[k][0]).length, regs: a.filter(q => q[1] >= 0).length, seats: a.filter((q, k) => q[1] !== b[k][1]).length, most: Math.max(...Object.values(a.reduce((m, q) => { m[q[0]] = (m[q[0]] || 0) + 1; return m; }, {}))) }); }
    return out; });
  console.log(JSON.stringify(r)); for (const q of r) { assert.ok(q.moved <= Math.ceil(q.n * 0.25), 'moved house: ' + JSON.stringify(q)); assert.ok(q.seats <= 3, 'another seat: ' + JSON.stringify(q)); assert.ok(q.most <= Math.ceil(q.n / q.homes), 'in one home: ' + JSON.stringify(q)); }
});

test('when a new home makes the way longer, they leave the tavern in time all the same', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, c = R.cities[2]; D.set(c, 3, 0.2); const h = E('tavernOf')(c), L = D.folk(c).filter(m => m.nm.reg >= 0); for (const m of L) m.nm.own = 0.66; E('folkGrown')(c); D.run(2); for (let k = 0; k < 20 && E('DAYT').ways.length; k++) D.run(0.5);   // (one way a step is measured, and the towns seen before have theirs waiting too)
    return L.map(m => { let w = 0, a = h.door; for (const p of E('cityRoute')(c, a.x, a.z, m.home.door.x, m.home.door.z)) { w += Math.hypot(p.x - a.x, p.z - a.z); a = p; } return { own: +m.nm.own.toFixed(3), way: Math.round(w), in: +(m.nm.own + w / (m.nm.sp * 600)).toFixed(3) }; }); });
  console.log(JSON.stringify(r)); assert.ok(r.length >= 3); for (const q of r) assert.ok(q.in <= 0.676, 'home at: ' + JSON.stringify(q));
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
