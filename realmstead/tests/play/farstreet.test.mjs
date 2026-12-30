// Full streets, seen from afar (edits203, parts/street.js; docs/community.md, slice 5: "What attracts people most, it would appear, is other
// people"). Townsfolk were drawn to eighty metres and no further, so a town looked empty from its gate or from a hill; and a capital five times
// as wide as a village had five times as many people, which is one for every 3,600 square metres where a village has one for every 850. Now a
// great town has names enough for its size, and those whose hour has them near you are the ones about.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/farstreet.test.mjs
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

// (on top of the day's helpers: who is put into the picture this frame, a street point of a town at a share of its width and an angle, a walk)
const MORE = () => { const D = window.__D, R = realmstead, E = __E, P = R.player;
  D.shown = m => !!m.cw && m.cw.f === E('CROWD').f || !!m.ppl;
  D.spot = (c, r, a) => { let b = null, bd = 1e9; const x = c.x + Math.cos(a) * r * c.R, z = c.z + Math.sin(a) * r * c.R; for (const n of c.nodes) { if (n.lot) continue; const p = n.at || n, d = Math.hypot(p.x - x, p.z - z); if (d < bd && !E('colsHit')(p.x, p.z, 0.45)) { bd = d; b = p; } } return b; };
  D.look = (x, z) => { R.cam.yaw = Math.atan2(x - P.x, z - P.z); R.cam.pitch = 0.1; P.face = R.cam.yaw; };
  D.names = c => E('dayNames')(c).L; };

test('from a hundred metres and more one sees people in the streets, and sees them walk', { timeout: 300000 }, async () => {
  await page.evaluate(MORE);
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, P = R.player, out = [];
    for (const i of [2, 5]) { const c = R.cities[i]; D.set(c, 0, 0.1); let far = 0, step = 0, most = 0; const a0 = 0.7;
      for (let k = 0; k < 4; k++) { const a = a0 + k * 1.571, x = c.x + Math.cos(a) * 125, z = c.z + Math.sin(a) * 125; const seen = new Map();
        for (let j = 0; j < 90; j++) { if (j % 15 === 0) { D.put(x, z); D.fair(); } D.look(c.x, c.z); R.step(1, 1 / 30); const L = c.folk.filter(m => !m.dead && !m.hidden && D.shown(m) && Math.hypot(m.x - R.camera.position.x, m.z - R.camera.position.z) > 95); for (const m of L) { const o = seen.get(m) || { n: 0, w: new Set() }; o.n++; if (m.moving && m.cw) o.w.add(m.cw.a); seen.set(m, o); } }
        const n = [...seen.values()].filter(o => o.n > 20).length; far += n; most = Math.max(most, n); step += [...seen.values()].filter(o => o.w.size > 6).length; }
      out.push({ i, far, most, step }); } return out; });
  console.log(JSON.stringify(r)); for (const q of r) assert.ok(q.most >= 3 && q.far >= 8 && q.step >= 3, 'seen from afar: ' + JSON.stringify(q));
});

test('a great town has names enough for its size, each with a home, and a small one as many as before', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead; return [0, 1, 2, 5].map(i => { const c = R.cities[i], L = D.names(c), H = new Map(); for (const q of L) if (!q.ch) H.set(q.home, (H.get(q.home) || 0) + 1); return { i, n: L.length, folk: c.K.folk, per: Math.round(Math.PI * c.R * c.R / L.length), homes: c.houses.filter(h => h.kind === 'house').length, most: Math.max(...H.values()), kids: L.filter(q => q.ch).length, own: new Set(L.map(q => q.s)).size }; }); });
  console.log(JSON.stringify(r)); for (const q of r) { assert.equal(q.own, q.n); assert.ok(q.most <= Math.ceil(q.n / q.homes), 'grown-ups in one home: ' + JSON.stringify(q)); assert.ok(q.kids <= 8, 'children at one well: ' + JSON.stringify(q)); if (q.folk < 26) assert.equal(q.n, q.folk); else assert.ok(q.per < 600, 'metres for each: ' + JSON.stringify(q)); }
});

test('wherever you stand in a capital or a city at noon there are people about you, and hardly more alive than before', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, out = [];
    for (const [i, S] of [[0, [[0.3, 0.4], [0.34, 2.5], [0.42, 4.4], [0.5, 1.4], [0.55, 3.4], [0.62, 5.5]]], [1, [[0.3, 0.6], [0.45, 2.7], [0.5, 4.8]]]]) { const c = R.cities[i]; D.set(c, 0, 0.235); const near = [], alive = [];
      for (const [q, a] of S) { const p = D.spot(c, q, a); R.setTime(D.d0 + 0.262); D.put(p.x, p.z); D.run(14); D.fair(); near.push(D.folk(c).filter(m => !D.inside(c, m) && Math.hypot(m.x - R.player.x, m.z - R.player.z) < 60).length); alive.push(D.folk(c).length); }
      out.push({ i, near, alive: Math.max(...alive), max: Math.max(48, Math.round(c.K.folk * 1.25)) }); } return out; });
  console.log(JSON.stringify(r)); for (const q of r) { const s = q.near.slice().sort((a, b) => a - b); assert.ok(s[s.length >> 1] >= 14 && s[0] >= 4, 'about you: ' + JSON.stringify(q)); assert.ok(q.alive <= q.max, 'alive: ' + JSON.stringify(q)); }
});

test('nobody comes or goes before your eyes: they are there from afar, or come out of a door', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, P = R.player, c = R.cities[0], out = { made: 0, off: 0, twice: 0, pop: [], gone: [], len: 0 }, times = new Map(); D.set(c, 0, 0.1); const a = D.spot(c, 0.75, 0.5), b = D.spot(c, 0.75, 3.7), W = E('cityRoute')(c, a.x, a.z, b.x, b.z); D.put(a.x, a.z); D.run(8);
    let i = 0, x = P.x, z = P.z; const in0 = m => !m.hidden && !D.inside(c, m), see = m => E('ctrSeen')(m.x, m.z, 100), was = new Map(); for (const m of D.folk(c)) was.set(m, [in0(m), see(m), m.x, m.z]);
    for (let k = 0; k < 40 * 30 && i < W.length; k++) { let s = 7 / 30; while (s > 0 && i < W.length) { const dx = W[i].x - x, dz = W[i].z - z, d = Math.hypot(dx, dz); if (d <= s) { x = W[i].x; z = W[i].z; s -= d; i++; } else { x += dx / d * s; z += dz / d * s; s = 0; } } out.len += 7 / 30; const t = W[Math.min(W.length - 1, i + 3)]; D.put(x, z); D.look(t.x, t.z); R.step(1, 1 / 30);
      const now = new Set(D.folk(c)); for (const m of now) { const o = was.get(m), v = in0(m), door = m.home && Math.hypot(m.home.door.x - m.x, m.home.door.z - m.z) < 2.5; if (!o) { out.made++; const n = (times.get(m.nm.i) || 0) + 1; times.set(m.nm.i, n); if (n > 1) out.twice++; } if (v && !(o && o[0]) && see(m) && !door && !D.inside(c, m) && !(o && Math.hypot(o[2] - m.x, o[3] - m.z) < 2)) out.pop.push(D.say(m) + ' off ' + Math.hypot(m.x - P.x, m.z - P.z).toFixed(0)); was.set(m, [v, see(m), m.x, m.z]); }
      for (const [m, o] of was) if (!now.has(m)) { out.off++; if (o[0] && o[1]) out.gone.push(D.say(m) + ' off ' + Math.hypot(m.x - P.x, m.z - P.z).toFixed(0)); was.delete(m); } }
    out.len = Math.round(out.len); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.len > 150, 'walked ' + r.len); assert.ok(r.made >= 10 && r.off >= 5, 'others about you as you go: ' + JSON.stringify(r)); assert.ok(r.made < 300 && r.twice <= r.made * 0.25, 'made and let go by turns: ' + JSON.stringify(r)); assert.deepEqual(r.pop, []); assert.deepEqual(r.gone, []);
});

test('whoever you meet again is the same person, and one who was killed is not back that day', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, P = R.player, c = R.cities[0], a = D.spot(c, 0.5, 0.6), b = D.spot(c, 0.6, 3.8), look = () => new Map(D.folk(c).map(m => [m.nm.i, D.who(m) + '@' + m.home.door.x.toFixed(1) + '/' + m.home.door.z.toFixed(1)])); D.set(c, 1, 0.12); D.put(a.x, a.z); D.run(8); const A = look(), dead = D.folk(c).filter(m => m.job !== 'child').sort((p, q) => Math.hypot(p.x - P.x, p.z - P.z) - Math.hypot(q.x - P.x, q.z - P.z))[0], di = dead.nm.i; E('killMob')(dead, false); D.run(1);
    D.put(b.x, b.z); D.run(8); const B = look(); D.put(a.x, a.z); D.run(8); const C = look(); const both = [...C.keys()].filter(i => A.has(i)); const out = { a: A.size, b: B.size, over: [...B.keys()].filter(i => A.has(i)).length, both: both.length, other: both.filter(i => A.get(i).split('@')[0] !== C.get(i).split('@')[0]).length, moved: both.filter(i => A.get(i) !== C.get(i)).length, who: both.filter(i => A.get(i) !== C.get(i)).map(i => A.get(i) + ' > ' + C.get(i)), homes: c.houses.length, back: C.has(di), gone: E('folkGone')(c, D.names(c).find(q => q.i === di)) };
    // (somebody may have moved into a home that was finished meanwhile)
    R.setTime(D.d0 + 2 + 0.12); out.next = !E('folkGone')(c, D.names(c).find(q => q.i === di)); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.over < 0.5 * r.a, 'others at the other end: ' + JSON.stringify(r)); assert.ok(r.both > 0.4 * r.a && r.other === 0 && r.moved <= 3, 'the same again: ' + JSON.stringify(r)); assert.ok(!r.back && r.gone, 'back from the dead: ' + JSON.stringify(r)); assert.equal(r.next, true, 'their place is taken again the day after');
});

test('to choose who is about costs next to nothing', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const D = __D, R = realmstead, E = __E, c = R.cities[0]; if (E('typeof streetTick') === 'undefined') return { none: true }; D.set(c, 0, 0.1); const p = D.spot(c, 0.4, 1.2); D.put(p.x, p.z); D.run(5); const T = []; for (let k = 0; k < 40; k++) { R.step(1, 1 / 30); const t = performance.now(); E('streetTick')(1); T.push(performance.now() - t); } T.sort((a, b) => a - b); return { med: T[20], top: T[38] }; });
  console.log(JSON.stringify(r)); assert.ok(!r.none && r.med < 0.5 && r.top < 2.5, 'ms: ' + JSON.stringify(r));
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
