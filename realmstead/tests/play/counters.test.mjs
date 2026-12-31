// Someone behind every counter, the same people every day, and people who stop and talk (edits198, parts/folk.js; the owner on 27 December: "A
// vibrant and almost real sense of community"; docs/community.md, slices 1 to 3). Stalls, shops, the trading post and the bank stood unattended,
// every visit brought strangers, and nobody ever spoke to anybody.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/counters.test.mjs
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
    const R = realmstead, E = __E, P = R.player, C = window.__C = {}; R.INTRO.on = false; Object.assign(R.QUAL, { easy: 0, slow: 0 });
    for (const c of R.cities) E('townNamed')(c);
    C.at = t => { R.setTime(Math.floor(R.time) + t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
    C.put = (x, z, y) => { y = y === undefined ? E('mobFloor')(x, undefined, z, 0.4) : y; Object.assign(P, { x, z, y, vy: 0, peakY: y, lpx: undefined }); };
    C.face = (x, z) => { R.cam.yaw = Math.atan2(x - P.x, z - P.z); P.face = R.cam.yaw; };
    C.pump = (n, f) => { for (let i = 0; i < n; i++) { R.step(1, 1 / 30); if (i % 3 === 0) R.renderFrame(1, 1 / 30); if (f && f(i) === true) return i; } return n; };
    C.loc = (o, x, z) => { const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z; return [dx * c - dz * s, dx * s + dz * c]; };
    // each counter of a town: where a customer stands, and the thing with its own frame (z to the customer)
    C.counters = c => { const L = []; for (const s of E('cityStations')(c)) { if (s.kind === 'shop' && s.stall) { const o = c.stalls.find(q => q.work && Math.abs(q.work.x - s.x) + Math.abs(q.work.z - s.z) < 0.01); L.push({ k: 'stall ' + s.shop, x: s.x, z: s.z, y: s.y, o, s, z0: -1.15, z1: -0.15 }); }
        else if (s.kind === 'shop' && s.shop !== 'library' && s.shop !== 'school') { const h = c.houses.find(h => Math.hypot(h.x - s.x, h.z - s.z) < h.d / 2 + 5 && h.shop === s.shop && E('shopKey')(h.x, h.z) === s.sk); if (h && !E('tavOf')(h)) L.push({ k: 'shop ' + s.shop, x: s.x, z: s.z, y: s.y, o: h, s, z0: h.d / 2 - 1.25, z1: h.d / 2 - 0.3 }); }
        else if (s.kind === 'guild' && c.houses.some(h => h.kind === 'guild')) { const h = c.houses.find(h => h.kind === 'guild'); L.push({ k: 'guild', x: s.x, z: s.z, y: s.y, o: h, s, z0: -h.d / 2 + 0.3, z1: -h.d / 2 + 0.95 }); }
        else if (s.kind === 'market' || s.kind === 'bank') { const p = E('townSpots')(c).find(q => q.kind === s.kind), q = E('rotL')(p.x, p.z, p.face, 0, 1.6); L.push({ k: s.kind, x: q[0], z: q[1], y: s.y, o: { x: p.x, z: p.z, ry: p.face }, s, side: 1 }); } } return L; };
    // who stands at it: alive, still, on the far side of its board (at a stand of the square: beside it), turned to the customer
    C.who = q => R.mobs.filter(m => m.kind === 'citizen' && !m.dead && !m.hidden && Math.hypot(m.x - q.x, m.z - q.z) < 4).map(m => ({ m, p: C.loc(q.o, m.x, m.z) })).filter(({ m, p }) => q.side ? Math.abs(p[0]) > 1.2 && Math.abs(p[0]) < 2.2 && Math.abs(p[1]) < 1.1 : p[1] > q.z0 && p[1] < q.z1 && Math.hypot(m.x - q.x, m.z - q.z) < 3.6).sort((a, b) => !!b.m.kp - !!a.m.kp);   // (a passer-by may stand there too)
    C.turned = (q, m) => { let a = Math.atan2(q.x - m.x, q.z - m.z) - m.face; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
    C.does = m => E('crowdWant')(m, 0).c;
    // before your eyes: within 24 m and in the middle of the picture
    C.sight = m => { const q = R.camera.position, d = R.camera.getWorldDirection(new THREE.Vector3()), x = m.x - q.x, z = m.z - q.z, l = Math.hypot(x, z), k = Math.hypot(d.x, d.z) || 1; return l < 24 && (x * d.x + z * d.z) / (l * k) > 0.85; };
    C.town = i => { const c = R.cities[i]; C.put(c.anchor.x, c.anchor.z); return c; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('by day someone stands behind every counter one comes to, on their own floor, and turns to whoever is there', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const C = __C, R = realmstead, seen = new Set(), out = []; C.at(0.17);
    for (const c of R.cities.slice(0, 5)) for (const q of C.counters(c)) { if (seen.has(q.k) || out.length > 26) continue; seen.add(q.k); C.at(0.17); C.put(q.x, q.z, q.k === 'guild' ? q.y + 0.13 : undefined); C.face(q.o.x, q.o.z); let w = [], n = 0; for (; n < 240 && !(w = C.who(q)).length; n += 6) C.pump(6); let best = 9; for (let i = 0; i < 50 && w.length && best > 0.5; i++) { C.pump(6); w = C.who(q); if (w.length) best = Math.min(best, C.turned(q, w[0].m)); }
      out.push({ k: q.k, n: w.length, wait: n / 30, turn: +best.toFixed(2), up: w.length ? +(w[0].m.y - q.y).toFixed(2) : null, job: w.length ? w[0].m.job : null }); }
    return out; });
  assert.ok(r.length >= 15, 'kinds of counters ' + r.length + ' ' + r.map(q => q.k)); assert.deepEqual(r.filter(q => q.n !== 1).map(q => q.k + ' ' + q.n), [], 'counters without their trader'); assert.deepEqual(r.filter(q => q.turn > 0.8).map(q => q.k + ' ' + q.turn), [], 'who never turned to the customer');
  assert.deepEqual(r.filter(q => Math.abs(q.up) > 0.45).map(q => q.k + ' ' + q.up), [], 'above or below their floor'); assert.ok(new Set(r.map(q => q.job)).size >= 8, 'trades ' + [...new Set(r.map(q => q.job))]);
});

test('they come in the morning and are gone by night, and nobody comes or goes before your eyes', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const C = __C, R = realmstead, E = __E, o = {}, c = R.cities[1], q = C.counters(c).find(q => q.k === 'stall baker'), L = () => c.folk.filter(m => m.kp && !m.dead && Math.hypot(m.x - q.x, m.z - q.z) < 40);
    C.at(0.2); C.put(q.x, q.z); C.face(q.o.x, q.o.z); C.pump(300); o.day = L().length; C.at(0.68); C.put(q.x, q.z); C.face(q.x * 2 - q.o.x, q.z * 2 - q.o.z); C.pump(240); C.face(q.o.x, q.o.z); C.pump(120); o.night = L().map(m => m.job + ' ' + [m.x - R.camera.position.x, m.z - R.camera.position.z].map(v => v.toFixed(1)) + (C.sight(m) ? ' seen' : ''));
    // the turn of the hours, watched
    let was = [], bad = []; const watch = () => { const now = L(); for (const m of was) if (!now.includes(m) && C.sight(m)) bad.push('went ' + m.job); for (const m of now) if (!was.includes(m) && C.sight(m)) bad.push('came ' + m.job); was = now; };
    C.at(0.2); C.put(q.x, q.z); C.face(q.o.x, q.o.z); C.pump(300); was = L(); C.at(0.49); for (let i = 0; i < 40; i++) { C.pump(6); watch(); } R.setTime(Math.floor(R.time) + 0.56); for (let i = 0; i < 60; i++) { C.pump(6); watch(); } o.bad = bad;
    // (one you look at stays past the hour; they are closing, and keep nobody who is on the way home)
    C.at(0.29); C.put(q.x, q.z); C.pump(300); const K = L(); o.chat = K.filter(m => { m.talkT = 0; m.tk = null; return E('talkOk')(m); }).length; C.at(0.6); o.late = K.filter(m => { m.talkT = 0; m.tk = null; return E('talkOk')(m); }).length; return o; });
  assert.ok(r.day >= 5, 'at their counters by day ' + r.day); assert.deepEqual(r.night, [], 'at night'); assert.deepEqual(r.bad, []); assert.ok(r.chat >= 2, 'ready for a word by day ' + r.chat); assert.equal(r.late, 0, 'traders who still chat at night');
});

test('the same people every day: who lives in a town looks the same when you come back', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const C = __C, R = realmstead, c = R.cities[1], hex = x => '#' + x.getHexString();
    const look = () => { const o = { folk: {}, keep: {} }; for (const m of c.folk) if (!m.dead) { const p = m.rig.pl, t = [m.job, p.key, p.alt, p.hair, p.skin, p.sc.toFixed(3), hex(p.coat)].join(' '); if (m.kp) o.keep[m.kp.k] = t; else if (m.nm) o.folk[m.nm.i] = t; } return o; };
    const there = () => { C.at(0.2); C.put(c.anchor.x, c.anchor.z); C.pump(1500, i => c.spawned && !c.folkQ); for (let i = 0; i < 6; i++) { R.cam.yaw += 1.05; C.pump(75); } return look(); };
    const a = there(); C.put(c.x + 1500, c.z + 200); C.pump(90); const gone = c.folk.length, b = there(), all = [...Object.values(a.folk), ...Object.values(a.keep)], met = Object.keys(a.folk).filter(k => b.folk[k]), both = Object.keys(a.keep).filter(k => b.keep[k]);
    return { a: met.map(k => a.folk[k]), b: met.map(k => b.folk[k]), gone, both: both.length, other: both.filter(k => a.keep[k] !== b.keep[k]).map(k => a.keep[k] + ' / ' + b.keep[k]), n: all.length, kinds: new Set(all.map(s => s.split(' ').slice(1).join(' '))).size }; });
  assert.equal(r.gone, 0, 'the town was let go'); assert.ok(r.a.length >= 15, 'people met both times ' + r.a.length); assert.deepEqual(r.b, r.a, 'the townsfolk'); assert.ok(r.both >= 8, 'traders met both times ' + r.both); assert.deepEqual(r.other, [], 'another face behind the counter'); assert.ok(r.kinds > r.n * 0.6, r.kinds + ' looks among ' + r.n);
});

test('a trader looks away now and then: only then does nobody see a hand on the board', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const C = __C, R = realmstead, E = __E, c = R.cities[1], q = C.counters(c).find(q => q.k === 'stall baker'); C.at(0.2); C.put(q.x + 60, q.z + 60); C.pump(30); C.put(q.x, q.z); C.face(q.o.x, q.o.z); C.pump(240); const w = C.who(q)[0]; if (!w) return { none: true }; const m = w.m, sees = E('sees23'), T = [], odd = []; let run = 0, on = 0;
    for (let i = 0; i < 90 * 30; i++) { R.step(1, 1 / 30); if (i % 5 === 0) R.renderFrame(1, 1 / 30); if (i % 30 === 0) { C.at(0.2); C.put(q.x, q.z); } if (!sees(m)) { if (++run === 260) odd.push(JSON.stringify({ i, dead: !!m.dead, hidden: !!m.hidden, threat: m.threat && (m.threat.kind || 'you'), talk: !!m.tk, greet: !!m.greet, back: m.ks.b, off: +Math.hypot(m.x - m.kp.x, m.z - m.kp.z).toFixed(1), you: +Math.hypot(R.player.x - m.kp.cx, R.player.z - m.kp.cz).toFixed(1), alive: R.player.alive })); } else { if (run) T.push(run / 30); run = 0; on++; } } return { T: T.map(t => +t.toFixed(1)), on: on / 2700, odd }; });
  assert.ok(!r.none, 'a baker at the stall'); assert.ok(r.T.length >= 2 && r.T.length <= 9, 'times they looked away in a minute and a half: ' + r.T); assert.ok(r.T.every(t => t > 1.5 && t < 8), 'for how long ' + r.T + ' ' + r.odd); assert.ok(r.on > 0.6, 'eyes on you for ' + r.on);
});

test('what you buy is handed to you, and the trader turns to you as you come to the counter', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const C = __C, R = realmstead, E = __E, c = R.cities[1], q = C.counters(c).find(q => q.k === 'stall baker'); C.at(0.2); C.put(q.x + 60, q.z + 60); C.pump(30); C.put(q.x, q.z); C.face(q.o.x, q.o.z); C.pump(240); const w = C.who(q)[0]; if (!w) return { none: true }; const m = w.m, o = { before: C.does(m), after: [] }; R.give('coins', 40); const st = E('cityStations')(c).find(s => s.kind === 'shop' && s.stall && Math.abs(s.x - q.x) + Math.abs(s.z - q.z) < 0.02), t = E('SHOP_TRADE')[st.shop].find(t => t.give && t.give.coins && Object.keys(t.give).length === 1), had = E('inv').coins; E('stkBuy')(st, t); o.paid = had - E('inv').coins; for (let i = 0; i < 12; i++) { C.pump(3); o.after.push(C.does(m)); } o.turn = C.turned({ x: R.player.x, z: R.player.z }, m); C.pump(150); o.later = C.does(m); return o; });
  assert.ok(!r.none, 'a baker at the stall'); assert.ok(r.paid > 0, 'paid ' + r.paid); assert.notEqual(r.before, 'Interact'); assert.ok(r.after.includes('Interact'), 'reached over the counter: ' + r.after); assert.ok(r.turn < 0.5, 'turned to you ' + r.turn); assert.notEqual(r.later, 'Interact');
});

test('people who meet stop, turn to each other and talk by turns, never in a doorway, never the whole street at once', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const C = __C, R = realmstead, E = __E, c = R.cities[1];   // (at noon, when they come together: edits202)
    C.at(0.29); C.put(c.anchor.x, c.anchor.z); const pairs = new Map();
    // (five talks whose people went with their town, in the middle of a word: they kept everyone else from talking for good)
    for (let i = 0; i < 5; i++) { const k = { a: { dead: true, x: 0, z: 0 }, b: { dead: true, x: 0, z: 0 }, t0: E('simT') - 2, t1: E('simT') + 1e6, n: 1 }; k.a.tk = k.b.tk = k; E('KPR').G.push(k); }
    C.pump(300);
    let most = 0, door = 0; const D = c.houses.filter(h => h.door).map(h => h.door);
    for (let i = 0; i < 120 * 30; i++) { R.step(1, 1 / 30); if (i % 300 === 0) C.at(0.29); if (i % 15) continue; const L = c.folk.filter(m => !m.dead && !m.hidden && !m.pose && !m.moving), T = L.filter(m => C.does(m) === 'Idle_Talking_Loop'); let g = 0;
      for (const m of T) { const o = L.find(o => o !== m && Math.hypot(o.x - m.x, o.z - m.z) < 2.7 && Math.cos(Math.atan2(o.x - m.x, o.z - m.z) - m.face) > 0.8 && Math.cos(Math.atan2(m.x - o.x, m.z - o.z) - o.face) > 0.6); if (!o) continue; g++; const k = [c.folk.indexOf(m), c.folk.indexOf(o)].sort((a, b) => a - b).join('/'), p = pairs.get(k) || { n: 0, who: new Set() }; p.n++; p.who.add(c.folk.indexOf(m)); pairs.set(k, p); if (D.some(d => Math.hypot(d.x - m.x, d.z - m.z) < 1.2)) door++; }
      most = Math.max(most, g); }
    const L = [...pairs.values()]; return { each: [...pairs].map(([k, p]) => k.split('/').map(i => (c.folk[i] || {}).job + (c.folk[i] && c.folk[i].kp ? '*' : '')).join('+') + ' ' + p.n + ' ' + p.who.size).join(', '), pairs: L.length, long: L.filter(p => p.n >= 8).length, turns: L.filter(p => p.who.size > 1).length, most, door }; });
  console.log(JSON.stringify(r)); assert.ok(r.long >= 3, 'pairs who talked for four seconds and more: ' + r.long + ' of ' + r.pairs); assert.ok(r.turns >= 2, 'both had their say: ' + r.turns); assert.ok(r.most <= 7, 'groups at once ' + r.most);   // (five talks, and a trader or two with a customer)
  assert.equal(r.door, 0, 'in a doorway');
});

test('what they cost: a dozen more people at most, and next to nothing a frame', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const C = __C, R = realmstead, E = __E, c = R.cities[1]; C.at(0.2); C.put(c.anchor.x, c.anchor.z); C.pump(300); const n = R.mobs.filter(m => m.kp && !m.dead).length, k = E('KPR'), t = performance.now(); for (let i = 0; i < 400; i++) { E('ctrTick')(1 / 60); E('talkTick')(1 / 60); } return { n, ms: (performance.now() - t) / 400 }; });
  assert.ok(r.n > 3 && r.n <= 16, 'traders ' + r.n); assert.ok(r.ms < 0.12, 'ms a frame ' + r.ms.toFixed(3));
});

test('no errors on the page', () => { assert.deepEqual(errors, []); });
