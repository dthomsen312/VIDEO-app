// People who know you by face (edits209, parts/known.js; the owner on 27 December: "A vibrant and almost real sense of community";
// docs/community.md, slice 6). Whoever you bought from, worked before, struck or robbed treated you as a stranger the next minute, and everyone
// within six metres stared at you without end.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/known.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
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
    const R = realmstead, E = __E, N = window.__N = {}, V = new THREE.Vector3(), W = new THREE.Vector3(), U = new THREE.Vector3(); R.INTRO.on = false; Object.assign(R.QUAL, { easy: 0, slow: 0 });
    N.c = R.cities[1]; E('townNamed')(N.c); N.day = Math.floor(R.time) + 1; N.t = 0.2;
    const P = () => R.player; N.at = () => { R.setTime(N.day + N.t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
    N.put = (x, z, y) => Object.assign(P(), { x, z, y: y === undefined ? E('mobFloor')(x, undefined, z, 0.4) : y, vy: 0, peakY: y === undefined ? E('mobFloor')(x, undefined, z, 0.4) : y, lpx: undefined, hp: 100, food: 100, warm: 100 });
    N.run = (n, f) => { for (let i = 0; i < n; i++) { if (i % 30 === 0) N.at(); R.step(1, 1 / 30); if (i % 2 === 0) R.renderFrame(1, 1 / 30); if (f && f(i) === true) return i; } return n; };
    // the same with all a player's frame does: what one looks at, the line on the screen
    N.play = (n, f) => { for (let i = 0; i < n; i++) { if (i % 30 === 0) N.at(); __pump(1, 33.3); if (i % 2 === 0) R.renderFrame(1, 1 / 30); if (f && f(i) === true) return i; } return n; };
    // the townspeople with a name and a home of their own, whoever stands behind a counter left out
    N.folk = () => N.c.folk.filter(m => !m.dead && m.nm && !m.kp && !m.nm.ch && m.job !== 'guard' && !m.st27);
    N.alone = keep => { E('KPR.on=false'); E('streetTick=()=>{}'); for (const m of R.mobs) if (m.kind === 'citizen' && !keep.includes(m)) { if (m.kp) { m.dead = true; R.scene.remove(m.rig.g); } else { m.hidden = true; m.rig.g.visible = false; m.path = null; m.waitT = 1e6; } } };
    N.hold = (m, x, z, face) => { if (m.pose) E('unpose')(m); Object.assign(m, { hidden: false, x, z, y: R.groundAt(x, z), path: null, waitT: 1e6, at: null, goal: 'market', tk: null, greet: null, greetD: -1, hurt: 0, threat: null, enemy: null, moving: false, talkT: 1e9, face, faceS: face }); m.rig.g.visible = true; m.rig.g.rotation.y = face; };
    N.key = m => { try { return E('knKey')(m); } catch (e) { return null; } };
    N.know = (m, w) => { const p = R.pth(), k = N.key(m); if (!k) return false; (p.fk = p.fk || {})[k] = [w, Math.max(0, w), 0, 0, 0]; return true; };
    N.warm = m => { try { return +E('knWarm')(m).toFixed(3); } catch (e) { return null; } };
    N.fresh = () => { const p = R.pth(); p.fk = {}; const G = E('GREET'); G.t = 0; G.say = -1e9; G.L.length = 0; try { E('KNW.q.length=0'); } catch (e) { /* an older build */ } for (const m of R.mobs) { m.greet = null; m.greetD = -1; m.eye = null; } };
    // two ends of a street with a clear look from one to the other
    N.street = (lo, hi) => { const Q = N.c.nodes.filter(n => !n.lot), w = N.c.well; let b = null, bd = 1e9; for (const p of Q) for (const q of Q) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < lo || d > hi || Math.abs(R.groundAt(p.x, p.z) - R.groundAt(q.x, q.z)) > 0.7) continue; const y = R.groundAt(p.x, p.z), y1 = R.groundAt(q.x, q.z); if (E('wallBetween')(p.x, y + 1.5, p.z, q.x, y1 + 1.2, q.z) || E('colsHit')(p.x, p.z, 0.9) || E('colsHit')(q.x, q.z, 0.9)) continue; const s = w ? Math.hypot(p.x - w.x, p.z - w.z) : 0; if (s < bd) { bd = s; b = [p, q]; } } return b; };
    N.bone = (m, n, v) => { const M = m.ppl.model; return M.bones[M.B.idx[n]].getWorldPosition(v); };
    // how high each hand is above its shoulder, and how far that elbow is bent
    N.arms = m => { if (!m.ppl) return null; m.ppl.g.updateMatrixWorld(true); const o = {}; for (const s of ['l', 'r']) { N.bone(m, 'upperarm_' + s, V); N.bone(m, 'lowerarm_' + s, W); N.bone(m, 'hand_' + s, U); const a = W.clone().sub(V).normalize(), b = U.clone().sub(W).normalize(); o[s] = +(U.y - V.y).toFixed(2); o['b' + s] = +Math.acos(Math.max(-1, Math.min(1, a.dot(b)))).toFixed(2); } return o; };
    // a hand's palm toward you (1 full on, 0 edgewise), and how far its most bent finger is bent
    N.palm = (m, s) => { if (!m.ppl) return null; const p = n => N.bone(m, n + '_' + s, new THREE.Vector3()), h = p('hand'), I = p('index_01').sub(h), K = p('pinky_01').sub(h), n = I.cross(K).normalize().multiplyScalar(s === 'r' ? 1 : -1), to = new THREE.Vector3(P().x, P().y + 1.6, P().z).sub(h).normalize();
      let bend = 0; for (const f of ['index', 'middle', 'ring', 'pinky']) { const [A, B, C] = ['_01', '_02', '_03'].map(q => p(f + q)); bend = Math.max(bend, B.clone().sub(A).angleTo(C.clone().sub(B)), B.sub(A).angleTo(A.sub(h))); } return { to: +n.dot(to).toFixed(2), bend: +bend.toFixed(2) }; };
    N.off = m => { const a = Math.atan2(P().x - m.x, P().z - m.z) - m.rig.g.rotation.y; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
    N.go = () => { N.at(); N.put(N.c.anchor.x, N.c.anchor.z); N.run(240); };
  });
});
after(async () => { if (browser) await browser.close(); });

test('who sells to you comes to know you: once a day counts, three days bring 1.3 to 1.5, their home half of it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = { w: [] }; N.go(); N.fresh();
    const S = E('ctrSpots')(N.c).find(k => k.kind === 'baker') || E('ctrSpots')(N.c)[0], st = E('cityStations')(N.c).find(s => s.kind === 'shop' && s.shop === S.kind && Math.hypot(s.x - S.cx, s.z - S.cz) < 0.6); if (!st) return { none: 'no counter' };
    const keeper = () => N.c.folk.find(m => !m.dead && m.kp && m.kp.k === S.k), t = E('SHOP_TRADE')[st.shop].find(t => t.give && t.give.coins && Object.keys(t.give).length === 1);
    const buy = () => { R.give('coins', 60); const had = E('inv').coins; E('shopTrade')(t); return had - E('inv').coins; };
    for (let d = 0; d < 3; d++) { N.day++; N.at(); N.put(S.cx, S.cz, S.y); R.player.face = R.cam.yaw = Math.atan2(S.x - S.cx, S.z - S.cz); for (let i = 0; i < 20 && !keeper(); i++) { N.run(30); N.put(S.cx, S.cz, S.y); } const m = keeper(); if (!m) return { none: 'no keeper' }; N.run(20); out.paid = buy(); const a = N.warm(m); buy(); out.w.push([a, N.warm(m)]); out.key = N.key(m); }
    // the rest of a home: somebody bought from another way, with a house full
    const L = E('dayNames')(N.c).L, h = L.map(q => q.home).find((q, i, A) => A.indexOf(q) !== i), F = N.folk().filter(m => m.nm.home === h); out.home = F.length; if (F.length > 1) { N.fresh(); try { E('knAdd')(F[0], 'trade'); } catch (e) { /* an older build */ } out.kin = F.slice(0, 2).map(N.warm); }
    return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.paid > 0, 'something was bought'); assert.deepEqual(r.w.map(q => q[0] === q[1]), [true, true, true], 'a second purchase the same day adds nothing ' + J(r.w));
  assert.equal(r.w[0][0], 0.5); assert.ok(r.w[2][1] > 1.3 && r.w[2][1] < 1.5, 'after three days ' + r.w[2][1]); if (r.home > 1) assert.deepEqual(r.kin, [0.5, 0.25], 'half for who lives with them');
});

test('a friend raises an open hand from afar, the elbow bent; a stranger does not', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, out = {}; N.go(); N.fresh(); const S = N.street(9.5, 11.5), F = N.folk(); if (!S || F.length < 2) return { none: J([!!S, F.length]) }; const [p, q] = S, a = Math.atan2(p.x - q.x, p.z - q.z);
    for (const [k, w] of [['stranger', 0], ['friend', 4.3]]) { const m = F[k === 'friend' ? 0 : 1]; N.fresh(); N.alone([m]); N.put(p.x, p.z); N.hold(m, q.x, q.z, a); if (w) N.know(m, w); R.cam.yaw = a + Math.PI; R.cam.dist = 0.01; let best = null, n = 0, base = null, o2 = null; N.run(260, i => { N.put(p.x, p.z); const A = N.arms(m); if (!A) return; const s = A.r > A.l ? 'r' : 'l'; if (i < 6 || !base) base = A; if (!best || Math.max(A.l, A.r) > best.up) best = { up: Math.max(A.l, A.r), bend: A['b' + s], d: +Math.hypot(m.x - p.x, m.z - p.z).toFixed(1), palm: N.palm(m, s) }; if (i > 200) o2 = N.palm(m, 'r'); if (Math.max(A.l, A.r) > 0.1) n++; }); out[k] = { best, s: +(n / 30).toFixed(1), base, after: o2 }; }
    return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.stranger.best && r.friend.best, 'both wear a full figure');
  assert.ok(r.friend.best.up > 0.12, 'the hand above the shoulder: ' + r.friend.best.up); assert.ok(r.friend.best.bend > 0.7, 'the elbow bent: ' + r.friend.best.bend); assert.ok(r.friend.s > 0.6 && r.friend.s < 3, 'for a moment ' + r.friend.s); assert.ok(r.stranger.best.up < 0, 'a stranger keeps theirs down ' + r.stranger.best.up);
  assert.ok(r.friend.best.palm.bend < 0.4 && r.friend.best.palm.to > 0.75, 'an open hand, not a fist, its palm to you: ' + J(r.friend.best.palm)); assert.ok(r.friend.after && r.friend.after.bend > 0.5, 'and at ease again after: ' + J(r.friend.after));
});

test('a stranger glances and looks away, somebody who knows you holds your eyes, the one you robbed turns away', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, out = {}; N.go(); const S = N.street(3.8, 5.2), F = N.folk(); if (!S || F.length < 3) return { none: J([!!S, F.length]) }; const [p, q] = S, a = Math.atan2(p.x - q.x, p.z - q.z);
    for (const [k, w, i] of [['stranger', 0, 0], ['known', 1.4, 1], ['robbed', -1, 2]]) { const m = F[i]; N.fresh(); N.alone([m]); N.put(p.x + (q.x - p.x) * 3, p.z + (q.z - p.z) * 3); N.hold(m, q.x, q.z, a - 0.7); if (w) N.know(m, w); N.run(20); N.put(p.x, p.z); let run = 0, most = 0, all = 0, off = 0; N.hold(m, q.x, q.z, a - 0.7); if (w) N.know(m, w);
      N.run(210, () => { N.put(p.x, p.z); if (!m.ppl) return; const l = m.ppl.model.look || 0; if (l > 0.38) { run++; all++; most = Math.max(most, run); } else run = 0; off = Math.max(off, N.off(m)); }); out[k] = { most: +(most / 30).toFixed(2), all: +(all / 30).toFixed(2), off: +off.toFixed(2), ppl: !!m.ppl }; }
    return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.stranger.ppl && r.known.ppl && r.robbed.ppl, 'all wear a full figure');
  assert.ok(r.stranger.most > 0.1 && r.stranger.most < 0.62, 'a glance: ' + r.stranger.most); assert.ok(r.stranger.all < 1.3, 'and not again and again ' + r.stranger.all);
  assert.ok(r.known.most > 0.95 && r.known.most < 2, 'they hold your eyes: ' + r.known.most); assert.equal(r.robbed.all, 0, 'the one you robbed does not look at you'); assert.ok(r.robbed.off > 1.7, 'and turns a shoulder to you ' + r.robbed.off);
});

test('close friends stop, come two steps your way, and once a day walk beside you a little', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = {}; N.go(); const S = N.street(8, 10.5), F = N.folk(); if (!S || F.length < 2) return { none: J([!!S, F.length]) }; const [p, q] = S, a = Math.atan2(p.x - q.x, p.z - q.z);
    { const m = F[0]; N.fresh(); N.alone([m]); N.put(p.x, p.z); N.hold(m, q.x, q.z, a); N.know(m, 6.4); N.run(200, () => { N.put(p.x, p.z); }); out.steps = +(Math.hypot(p.x - q.x, p.z - q.z) - Math.hypot(m.x - p.x, m.z - p.z)).toFixed(2); out.faced = +N.off(m).toFixed(2); }
    // you walk down the street: they come along at your side, and go about their day again
    { const m = F[1]; N.fresh(); N.alone([m]); const L = E('cityRoute')(N.c, p.x, p.z, N.c.well.x + 3, N.c.well.z + 3); N.put(p.x, p.z); N.hold(m, p.x + Math.sin(a + Math.PI) * 3.2, p.z + Math.cos(a + Math.PI) * 3.2, a); N.know(m, 8.6); let i = 0, near = 0, side = 0, first = -1, last = -1; const P = R.player;
      N.run(900, k => { const g = L[Math.min(i, L.length - 1)], d = Math.hypot(g.x - P.x, g.z - P.z); if (d < 0.4) i = i + 1 < L.length ? i + 1 : (L.reverse(), 0); else { const s = Math.min(d, 1.7 / 30); P.x += (g.x - P.x) / d * s; P.z += (g.z - P.z) / d * s; P.face = Math.atan2(g.x - P.x, g.z - P.z); P.y = R.groundAt(P.x, P.z); } P.hp = 100; const D = Math.hypot(m.x - P.x, m.z - P.z); if (m.wb) { if (first < 0) first = k; last = k; near = Math.max(near, k > first + 60 ? D : 0); side++; } }); out.walk = { s: +(side / 30).toFixed(1), from: first / 30, far: +near.toFixed(1), after: !!m.wb };
      // not a second time the same day
      let again = 0; N.hold(m, P.x + 2.6, P.z, Math.atan2(-2.6, 0)); N.run(240, () => { if (m.wb) again++; }); out.again = again; }
    return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.steps > 0.8 && r.steps < 2.2, 'two steps toward you: ' + r.steps); assert.ok(r.faced < 0.5, 'turned to you ' + r.faced);
  assert.ok(r.walk.s > 9 && r.walk.s < 14, 'at your side for ' + r.walk.s + ' s'); assert.ok(r.walk.far < 4.5, 'never far from you ' + r.walk.far); assert.equal(r.again, 0, 'once a day');
});

test('one greets after another, the warmest first, five hands a minute at most and each once a day', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, out = {}; N.go(); N.fresh(); const S = N.street(3, 5), F = N.folk().slice(0, 9); if (!S || F.length < 8) return { none: J([!!S, F.length]) }; const [p] = S; N.alone(F); N.put(p.x, p.z);
    const set = () => F.forEach((m, i) => { const a = i / F.length * 6.283; m.x = p.x + Math.sin(a) * 4.4; m.z = p.z + Math.cos(a) * 4.4; }); F.forEach((m, i) => { const a = i / F.length * 6.283; N.hold(m, p.x + Math.sin(a) * 4.4, p.z + Math.cos(a) * 4.4, a + Math.PI); N.know(m, 4.1 + i * 0.2); });
    const at = [], was = new Set(); let most = 0; __E('GREET').t = 1.6; N.run(1800, i => { N.put(p.x, p.z); if (i % 10 === 0) set(); let n = 0; for (const m of F) if (m.greet) { n++; if (!was.has(m)) { was.add(m); at.push([+(i / 30).toFixed(1), F.indexOf(m)]); } } most = Math.max(most, n); }); out.at = at; out.most = most;
    let twice = 0; N.run(1500, i => { N.put(p.x, p.z); if (i % 10 === 0) set(); for (const m of F) if (m.greet && at.some(q => F[q[1]] === m) && !m.greet.__n) { m.greet.__n = 1; twice++; } }); out.twice = twice; return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.at.length >= 3 && r.at.length <= 5, 'hands in a minute: ' + J(r.at)); assert.ok(r.at.every((q, i) => !i || q[0] - r.at[i - 1][0] > 1), 'one after another ' + J(r.at)); assert.ok(r.at[0][1] >= 5, 'the warmest among the first ' + J(r.at)); assert.equal(r.twice, 0, 'each once a day');
});

test('you may greet first: E raises your hand to whoever you look at, and they answer by how well they know you', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = {}, P = R.player; N.go(); E('AIM').near = false; const S = N.street(3, 4.6), L = N.folk(); if (!S || L.length < 2) return { none: J([!!S, L.length]) }; const [p, q] = S, a = Math.atan2(p.x - q.x, p.z - q.z); let i = 0;
    for (const [k, w] of [['stranger', 0], ['friend', 5]]) { const m = L[i++]; N.fresh(); N.alone([m]); N.put(p.x, p.z); N.hold(m, q.x, q.z, a); if (w) { N.know(m, w); const f = R.pth().fk[N.key(m)]; if (f) { f[2] = N.day; f[3] = 32; } } R.cam.dist = 0.01; R.cam.yaw = a + Math.PI; R.cam.pitch = 0.02; P.face = a + Math.PI; const see = () => { N.put(p.x, p.z); R.cam.yaw = a + Math.PI; R.cam.pitch = 0.02; }; N.play(40, see); const o = out[k] = { line: document.getElementById('acts') ? document.getElementById('acts').textContent.slice(0, 40) : '', on: E('AIM').on === m, w0: N.warm(m) };
      const act = E('AIM').acts && E('AIM').acts.find(q => q.ok && q.of === m); o.act = act ? act.say || act.label : null; P.face = P.faceS = a + Math.PI + 1.9; if (act) act.run(); o.hand = false; let up = -9; N.play(90, j => { see(); const A = N.arms(m); if (A) up = Math.max(up, A.l, A.r); if (P.hi > 0) { o.hand = true; const M = P.rig.model, h = n => M.bones[M.B.idx[n]].getWorldPosition(new THREE.Vector3()).y; P.rig.g.updateMatrixWorld(true); o.own = Math.max(o.own ?? -9, +(h('hand_l') - h('upperarm_l')).toFixed(2)); } if (P.hi > 0 && P.hi < 0.55) { const e = P.rig.g.rotation.y - a - Math.PI; o.off = +Math.abs(Math.atan2(Math.sin(e), Math.cos(e))).toFixed(2); } if (m.greet) o.kind = m.greet.k; }); o.up = up; o.w1 = N.warm(m); if (act) { act.run(); o.w2 = N.warm(m); } }
    // up to a warmth of one, no further
    { const m = L[0]; N.fresh(); for (let d = 0; d < 14; d++) { N.day++; N.at(); try { E('knAdd')(m, 'hi'); } catch (e) { /* an older build */ } } out.top = N.warm(m); } E('AIM').near = true; return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.stranger.act && r.friend.act, 'E greets whoever you look at: ' + J([r.stranger.act, r.friend.act, r.stranger.on])); assert.ok(r.stranger.hand && r.friend.hand, 'your own hand goes up'); assert.ok(r.stranger.own > 0.1 && r.friend.own > 0.1, 'on your own figure too: ' + r.friend.own); assert.ok(r.stranger.off < 0.3 && r.friend.off < 0.3, 'turned to whom you greet: ' + J([r.stranger.off, r.friend.off]));
  assert.equal(r.stranger.w1, 0.2); assert.equal(r.stranger.w2, 0.2, 'once a day'); assert.ok(r.top > 0.8 && r.top <= 1, 'up to one: ' + r.top); assert.ok(r.friend.up > 0.1, 'a friend waves back ' + r.friend.up); assert.ok(r.stranger.up < 0, 'a stranger does not ' + r.stranger.up);
});

test('a first name instead of a trade once they know you, the same on every visit, a woman’s for a woman', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = {}; N.go(); N.fresh(); const S = N.street(3, 5), L = N.folk(), m = L[0]; if (!S) return { none: 'no street' }; const [p, e] = S, a = Math.atan2(p.x - e.x, p.z - e.z), q = { x: p.x - Math.sin(a) * 2.2, z: p.z - Math.cos(a) * 2.2 }; N.alone([m]); for (const o of R.mobs) if (o.kind !== 'citizen' && Math.hypot(o.x - p.x, o.z - p.z) < 30) { o.dead = true; R.scene.remove(o.rig.g); }   // (no guard or wagon before you)
    N.put(p.x, p.z); N.hold(m, q.x, q.z, a); R.cam.dist = 0.01; R.cam.yaw = a + Math.PI; R.cam.pitch = 0.02;
    const label = () => { let s = ''; N.play(30, () => { N.put(p.x, p.z); R.cam.yaw = a + Math.PI; R.cam.pitch = 0.02; s = document.getElementById('target').textContent || s; }); return s; }; out.before = label(); N.know(m, 1.2); out.after = label(); let nm = null; try { nm = E('knName'); } catch (e) { return out; } out.name = nm(m); out.same = nm(m) === out.name; const K = L.slice(0, 60).map(o => [nm(o), (o.rig.pl || E('pplAdopt')(o)).key]); const F = new Set(E('KNW.F')), M = new Set(E('KNW.M')); out.wrong = K.filter(([n, k]) => k === 'peasant_f' ? !F.has(n) : !M.has(n)).length; out.kinds = new Set(K.map(k => k[0])).size; out.n = K.length; return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.before && !/·/.test(r.before.replace(/ · .*/, '')), 'a trade before: ' + r.before); assert.ok(r.name && r.after.startsWith(r.name), 'a first name after: ' + r.after); assert.ok(!r.before.includes(r.name), 'not known before'); assert.ok(r.same); assert.equal(r.wrong, 0); assert.ok(r.kinds > r.n * 0.45, 'names enough ' + r.kinds + ' of ' + r.n);
});

test('nothing is forgotten overnight: saved and loaded, three hundred at most, a friend stays one and a grudge heals', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = {}; N.go(); N.fresh(); const L = N.folk(); N.know(L[0], 5.5); N.know(L[1], -2); const k = L.slice(0, 2).map(N.key); try { E('knDay')(); } catch (e) { return { none: 'nobody remembers' }; }
    const W = i => (R.pth().fk[k[i]] || [0])[0]; N.know(L[0], 5.5); N.know(L[1], -2); for (let d = 0; d < 10; d++) E('knDay')(); out.ten = [+W(0).toFixed(2), +W(1).toFixed(2)]; for (let d = 0; d < 60; d++) E('knDay')(); out.long = [+W(0).toFixed(2), +W(1).toFixed(2)];
    // more than there is room for: the coldest go, never a friend
    const p = R.pth(); for (let i = 0; i < 340; i++) p.fk['x' + i] = [i % 7 === 0 ? 5.2 : 0.2 + (i % 50) / 50, i % 7 === 0 ? 5.2 : 1.2, 0, 0, 0]; E('knDay')(); out.n = Object.keys(p.fk).length; let gone = 0; for (let i = 0; i < 340; i += 7) if (!p.fk['x' + i]) gone++; out.gone = gone;
    p.fk = {}; N.know(L[0], 5.5); const s = JSON.parse(JSON.stringify(R.serialize())); p.fk = {}; R.loadGame(s); R.INTRO.on = false; out.back = R.pth().fk && R.pth().fk[k[0]] ? R.pth().fk[k[0]][0] : null; out.size = JSON.stringify(R.pth().fk || 0).length; return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.ok(r.long[0] > 3.2 && r.long[0] < 3.4, 'a friend settles at three fifths of their best: ' + r.long); assert.ok(r.ten[1] > -1 && r.long[1] > -0.05, 'a grudge heals ' + J([r.ten, r.long])); assert.ok(r.n <= 300, 'room for three hundred: ' + r.n); assert.equal(r.gone, 0, 'no friend dropped'); assert.equal(r.back, 5.5);
});

test('next to nothing a frame, and no errors', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E; N.go(); E('KPR.on=true'); let ms = 0, n = 0; try { E('window.__g0=greetTick; greetTick=function(dt){ const t=performance.now(); window.__g0(dt); window.__gm=(window.__gm||0)+performance.now()-t; }'); } catch (e) { return { none: 1 }; } for (const m of N.folk()) N.know(m, 2 + Math.random() * 6); window.__gm = 0; N.run(600); ms = window.__gm; return { ms: +(ms / 600).toFixed(4), n: N.folk().length }; });
  console.log(J(r)); assert.ok(r.ms < 0.08, 'a frame ' + r.ms); assert.deepEqual(errors, []);
});

// (last: the town is after you for it)
test('what they saw stays with them: a theft, a blow, a death in their home', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, out = {}; N.go(); N.fresh(); const S = N.street(3, 5), L = N.folk(); const D = E('dayNames')(N.c).L, at = m => (D.find(o => o.s === m.nm.s) || m.nm).home, h = L.map(at).find((q, i, A) => A.indexOf(q) !== i), kin = L.filter(m => at(m) === h).slice(0, 2), A = L.find(m => !kin.includes(m)); if (!S || !A || kin.length < 2) return { none: J([!!S, L.length, kin.length]) }; const [p] = S; N.alone([A, ...kin]); N.put(p.x, p.z); const F = R.factions.find(f => f.id === N.c.t.fac);
    N.hold(A, p.x + 3, p.z, Math.atan2(-3, 0)); N.run(10); E('crime23')(F, N.c, [A]); out.theft = N.warm(A); N.fresh(); N.hold(A, p.x + 3, p.z, Math.atan2(-3, 0)); R.hurtMob(A, 1, true); out.blow = N.warm(A);
    N.fresh(); N.hold(kin[0], p.x, p.z + 3, 0); N.hold(kin[1], p.x, p.z - 3, 0); N.know(kin[1], 5); R.hurtMob(kin[0], 1e6, true); out.death = N.warm(kin[1]); return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.equal(r.theft, -2); assert.ok(r.blow <= -3 && r.blow >= -4, 'a blow: ' + r.blow); assert.equal(r.death, -3); assert.deepEqual(errors, []);
});
