// Could you lend a hand (edits211, parts/lend.js; docs/community.md, slice 7; the owner on 27 December: "A vibrant and almost real sense of
// community"). In a town nobody ever wanted anything of you but what stood on the notice board: now somebody's basket tips before you and the
// apples roll over the lane. Help, and they know you; walk on, and a neighbour helps.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/lendhand.test.mjs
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

// what is asked of you now, in plain numbers
const LEND = `(() => { const N = __N, R = realmstead, E = __E, P = R.player; let L; try { L = E('LND'); } catch (e) { return null; } const a = L.a; if (!a) return { none: true, t: +L.t.toFixed(1) }; const m = a.m, d = Math.hypot(m.x - P.x, m.z - P.z);
  return { k: a.k, s: a.s, n: a.n, d: +d.toFixed(1), off: +N.off(m).toFixed(2), lie: a.L.filter(q => q.s === 'lie').length, things: a.L.length, job: m.job, warm: N.warm(m) }; })()`;

// (the other two kinds have checks of their own)
const only = k => page.evaluate(k => { try { __E('LND').K.splice(0, 9, k); } catch (e) { /* an older build */ } }, k);
const into = () => page.evaluate(() => { const N = __N, R = realmstead, E = __E, P = R.player; const p = R.pth(); p.lnd = [N.day, 6, 0]; p.fk = {}; try { const L = E('LND'); if (L.a) E('lendEnd')(L.a, 1); } catch (e) { /* an older build */ }
  N.at(); const c = N.c; N.put(c.x + c.R + 60, c.z); N.run(200); N.put(c.anchor.x, c.anchor.z); R.cam.dist = 0.01; R.cam.pitch = 0.05; N.run(150); });
// a stretch of street before you, and from now on somebody may ask
const START = `const S = N.street(8, 12); if (S) { N.put(S[0].x, S[0].z); R.cam.yaw = Math.atan2(S[1].x - S[0].x, S[1].z - S[0].z); } const x = P.x, z = P.z; N.run(2, () => { N.put(x, z); }); delete R.pth().lnd; try { E('LND').t = 4; } catch (e) { /* an older build */ }`;

test('in a new life somebody in the first town needs a hand within forty seconds: before you, turned to you, five apples in the lane', { timeout: 300000 }, async () => {
  await only('apples'); await into();
  const r = await page.evaluate(([LEND, START]) => { const N = __N, R = realmstead, E = __E, P = R.player, look = () => (0, eval)(LEND), c = N.c, o = { got: null }; const { x, z } = (0, eval)('(() => { const N = __N, R = realmstead, E = __E, P = R.player; ' + START + ' return { x, z }; })()'), yaw = R.cam.yaw; let seen = null, tip = null; const i = N.run(50 * 30, i => { N.put(x, z); R.cam.yaw = yaw; const q = look(); if (!q) return true; if (!q.none && !seen) { const m = E('LND').a.m, G = E('pplGear')(m).some(g => g.mesh.geometry === E('armGeo')('basketE')); seen = { at: i, d: q.d, view: E('ctrSeen')(m.x, m.z, 32), basket: G }; } if (q.s === 'tip' && tip === null) tip = i; if (q.s === 'ask' && q.lie === 5 && i - tip > 75) { o.got = q; return true; } });
    o.seconds = +(i / 30).toFixed(1); o.seen = seen; const a = o.got && E('LND').a; if (a) { const m = a.m, v = Math.atan2(m.x - P.x, m.z - P.z) - R.cam.yaw; o.before = +Math.abs(Math.atan2(Math.sin(v), Math.cos(v))).toFixed(2);
      o.apples = a.L.map(q => ({ up: +(q.y - R.groundAt(q.x, q.z) - 0.043).toFixed(3), free: !E('colsHit')(q.x, q.z, 0.12), far: +Math.hypot(q.x - m.x, q.z - m.z).toFixed(1), v: q.m.visible && !!q.m.parent })); let near = 9; a.L.forEach((p, i) => a.L.slice(i + 1).forEach(q => { near = Math.min(near, Math.hypot(p.x - q.x, p.z - q.z)); })); o.apart = +near.toFixed(2); }
    return o; }, [LEND, START]);
  console.log(J(r)); assert.ok(r.got, 'somebody asks for a hand'); assert.ok(r.seconds <= 40, 'within forty seconds: ' + r.seconds); assert.ok(r.got.d <= 25 && r.before < 1.1, 'before you, near by: ' + J([r.got.d, r.before])); assert.ok(r.got.off < 0.5, 'turned to you ' + r.got.off);
  assert.ok(r.seen.basket && (r.seen.d > 25 || !r.seen.view), 'the basket was taken up where you do not see it: ' + J(r.seen)); assert.equal(r.apples.length, 5); for (const q of r.apples) { assert.ok(q.v && q.free && Math.abs(q.up) < 0.06 && q.far < 4.2, 'an apple lies on free ground: ' + J(q)); } assert.ok(r.apart > 0.35, 'one apart from another ' + r.apart); assert.deepEqual(errors, []);
});

test('the apples picked up one by one with E lie in the basket again; you get two coins or a loaf, and are known', { timeout: 300000 }, async () => {
  const r = await page.evaluate(LEND => { const N = __N, R = realmstead, E = __E, P = R.player, inv = () => E('inv'), o = { say: [] }; let a; try { a = E('LND').a; } catch (e) { return { none: true }; } if (!a || a.k !== 'apples') return { none: true }; const m = a.m, key = N.key(m); E('AIM').near = false; o.w0 = N.warm(m); o.name0 = E('knLabel')(m); const c0 = (inv().coins || 0), b0 = inv().bread || 0;
    for (let i = 0; i < 5; i++) { const q = a.L.filter(q => q.s === 'lie').sort((p, q) => Math.hypot(p.x - P.x, p.z - P.z) - Math.hypot(q.x - P.x, q.z - P.z))[0]; if (!q) break; const b = Math.atan2(q.x - m.x, q.z - m.z); let px = q.x + Math.sin(b) * 1.1, pz = q.z + Math.cos(b) * 1.1; for (let k = 0; k < 12 && E('colsHit')(px, pz, 0.45); k++) { px = q.x + Math.sin(b + k * 0.52) * 1.1; pz = q.z + Math.cos(b + k * 0.52) * 1.1; }
      const see = () => { N.put(px, pz); R.cam.yaw = Math.atan2(q.x - px, q.z - pz); R.cam.pitch = Math.atan2(P.y + 1.7 - q.m.position.y, 1.1); }; N.play(12, see); const act = (E('AIM').acts || []).find(w => w.ok && w.of === q); if (i === 0) o.act = act ? act.say || act.label : null; if (!act) { o.miss = i; o.why = { acts: (E('AIM').acts || []).map(w => w.label.slice(0, 40)), s: q.s, m: [+(m.x - q.x).toFixed(2), +(m.z - q.z).toFixed(2)], state: a.s }; break; } act.run(); N.play(30, see); }
    o.n = a.n; N.play(150, () => { if (a.s === 'thank' && !o.in) { const B = E('pplGear')(m).find(g => g.mesh.geometry === E('armGeo')('basketE')); o.in = B ? B.mesh.children.length : 0; } for (const e of document.querySelectorAll('.say23')) if (!o.say.includes(e.textContent)) o.say.push(e.textContent); }); o.w1 = N.warm(m); o.name1 = E('knLabel')(m); o.coins = (inv().coins || 0) - c0; o.bread = (inv().bread || 0) - b0; o.over = E('LND').a !== a; o.left = a.L.filter(q => q.m.parent === R.scene).length; o.next = +E('LND').t.toFixed(0); N.play(120); o.on = !!(m.path || m.pose || m.hidden || m.waitT > 0); E('AIM').near = true; return o; }, LEND);
  console.log(J(r)); assert.ok(!r.none, 'somebody asked'); assert.equal(r.act, 'Pick up'); assert.equal(r.n, 5); assert.equal(r.w1 - r.w0, 2); assert.ok(r.coins === 2 && r.bread === 0 || r.coins === 0 && r.bread === 1, 'two coins or a loaf: ' + J([r.coins, r.bread])); assert.equal(r.name0, ''); assert.match(r.name1, /^[A-Z][a-z]+ · /); assert.ok(r.say.length, 'a word of thanks'); assert.ok(r.over, 'and that was that'); assert.equal(r.left, 0); assert.ok(r.in >= 5, 'in the basket again: ' + r.in); assert.ok(r.next >= 80 && r.next <= 150, 'a while till the next: ' + r.next); assert.ok(r.on, 'back to their day');
});

test('walk away and nothing is lost: a neighbour helps, the lane is clear, coins and warmth as they were', { timeout: 300000 }, async () => {
  await into();
  const r = await page.evaluate(([LEND, START]) => { const N = __N, R = realmstead, E = __E, P = R.player, look = () => (0, eval)(LEND), o = {}; let x, z; ({ x, z } = (0, eval)('(() => { const N = __N, R = realmstead, E = __E, P = R.player; ' + START + ' return { x, z }; })()')); let ok = false; N.run(50 * 30, () => { N.put(x, z); const q = look(); if (!q) return true; if (q.s === 'ask' && q.lie === 5) { ok = true; return true; } }); if (!ok) return { none: true };
    const a = E('LND').a, m = a.m, c0 = E('inv').coins || 0, w0 = N.warm(m), h = [m.x, m.z]; let help = 0; const n = N.run(95 * 30, () => { N.put(x, z); R.cam.yaw += 0.0005; if (a.nb && Math.hypot(a.nb.x - h[0], a.nb.z - h[1]) < 5) help++; return E('LND').a !== a; }); o.stood = { s: +(n / 30).toFixed(0), help, left: a.L.filter(q => q.m.parent === R.scene).length, coins: (E('inv').coins || 0) - c0, warm: N.warm(m) - w0 }; return o; }, [LEND, START]);
  console.log(J(r)); assert.ok(!r.none, 'somebody asked'); assert.ok(r.stood.s >= 50 && r.stood.s <= 90, 'it is over by itself: ' + r.stood.s); assert.ok(r.stood.help > 30, 'a neighbour came over: ' + r.stood.help); assert.equal(r.stood.left, 0); assert.equal(r.stood.coins, 0); assert.equal(r.stood.warm, 0);
  await into();
  const q = await page.evaluate(([LEND, START]) => { const N = __N, R = realmstead, E = __E, P = R.player, look = () => (0, eval)(LEND); let x, z; ({ x, z } = (0, eval)('(() => { const N = __N, R = realmstead, E = __E, P = R.player; ' + START + ' return { x, z }; })()')); let ok = false; N.run(50 * 30, () => { N.put(x, z); const q = look(); if (!q) return true; if (q.s === 'ask' && q.lie === 5) { ok = true; return true; } }); if (!ok) return { none: true };
    const a = E('LND').a, m = a.m, w0 = N.warm(m), n = N.c.nodes.filter(n => !n.lot && Math.abs(Math.hypot(n.x - m.x, n.z - m.z) - 48) < 6)[0]; N.put(n.x, n.z); const t = N.run(20 * 30, () => { N.put(n.x, n.z); return E('LND').a !== a; }); return { s: +(t / 30).toFixed(0), left: a.L.filter(q => q.m.parent === R.scene).length, warm: N.warm(m) - w0 }; }, [LEND, START]);
  console.log(J(q)); assert.ok(!q.none, 'somebody asked'); assert.ok(q.s < 20, 'gone forty metres: over ' + q.s); assert.equal(q.left, 0); assert.equal(q.warm, 0);
});

// till somebody asks you, with you standing where you began (null: nobody did)
const ASK = `(() => { const N = __N, R = realmstead, E = __E, P = R.player, look = () => (0, eval)(LEND); let x, z; ({ x, z } = (0, eval)('(() => { const N = __N, R = realmstead, E = __E, P = R.player; ' + START + ' return { x, z }; })()')); let got = null; const i = N.run(75 * 30, () => { N.put(x, z); const q = look(); if (!q) return true; if (q.s === 'ask') { got = q; return true; } }); return got && { ...got, x, z, sec: +(i / 30).toFixed(1) }; })()`;
// E on what you look at from (x, z); its word, or what stood there instead
const TAP = `(q, w, x, z, h) => { const N = __N, R = realmstead, E = __E, P = R.player; E('AIM').near = false; const see = () => { N.put(x, z); R.cam.yaw = Math.atan2(q.x - x, q.z - z); R.cam.pitch = Math.atan2(P.y + 1.7 - (q.y + (h || 0)), Math.hypot(q.x - x, q.z - z)); }; N.play(14, see); const L = E('AIM').acts || [], a = L.find(a => a.ok && (!q.k0 || a.of === q) && a.label === w); if (a) a.run(); E('AIM').near = true; return a ? w : 'no: ' + L.map(a => a.label).join(', '); }`;

test('a lost child runs up to you; E, and they come along by your side, the compass showing whom they miss; near them they run, and you are thanked', { timeout: 300000 }, async () => {
  await only('child'); await into();
  const r = await page.evaluate(([LEND, START, ASK, TAP]) => { window.LEND = LEND; window.START = START; const N = __N, R = realmstead, E = __E, P = R.player, o = { got: (0, eval)(ASK) }; if (!o.got) return { none: true, last: (0, eval)(LEND) }; const a = E('LND').a, m = a.m, p = a.p, inv = () => E('inv'), { x, z } = o.got;
    o.child = m.job; o.whom = p.job; o.far = +Math.hypot(p.x - P.x, p.z - P.z).toFixed(1); o.seen = E('ctrSeen')(p.x, p.z, 60) && !E('wallBetween')(P.x, P.y + 1.5, P.z, p.x, p.y + 0.8, p.z); o.dot0 = !!E('lendDot')(); o.say = [...document.querySelectorAll('.say23')].map(e => e.textContent); m.k0 = 1; o.act = (0, eval)(TAP)(m, 'Take along', x, z, 0.7); delete m.k0; if (o.act !== 'Take along') return o;
    const d = E('lendDot')(); o.dot = d === p; const c0 = inv().coins || 0, b0 = inv().bread || 0, w0 = N.warm(p); let way = E('cityRoute')(N.c, P.x, P.z, p.x, p.z), k = 0, far = 0, wall = 0, by = 9, calls = 0, was = null, stood = 0, was2 = 0; o.st = [];   // (you go round whoever stands in your way: past the next point of the street after two thirds of a second)
    const t = N.run(100 * 30, () => { if (a.s !== was) { was = a.s; o.st.push(was); } const q = way[Math.min(k, way.length - 1)], l = Math.hypot(q.x - P.x, q.z - P.z), end = k >= way.length - 1; if (a.s === 'with' && !(end && l < 3)) { stood = Math.abs(l - was2) < 0.01 ? stood + 1 : 0; was2 = l; if ((l < 0.6 || stood > 20) && !end) { k++; stood = 0; } else if (l > 0.01) N.put(P.x + (q.x - P.x) / l * Math.min(l, stood > 20 ? 1.5 : 0.13), P.z + (q.z - P.z) / l * Math.min(l, stood > 20 ? 1.5 : 0.13)); } else N.put(P.x, P.z);
      if (a.s === 'with') { far = Math.max(far, Math.hypot(m.x - P.x, m.z - P.z)); if (E('colsHit')(m.x, m.z, 0.12)) wall++; if (p.greet) calls++; } if (a.s === 'thank') by = Math.min(by, Math.hypot(m.x - p.x, m.z - p.z)); return E('LND').a !== a; });
    Object.assign(o, { t: +(t / 30).toFixed(0), behind: +far.toFixed(1), wall, by: +by.toFixed(2), calls, coins: (inv().coins || 0) - c0, bread: (inv().bread || 0) - b0, warm: N.warm(p) - w0, kid: N.warm(m), free: !m.lnd && !p.lnd }); return o; }, [LEND, START, ASK, TAP]);
  console.log(J(r)); assert.ok(!r.none, 'a child comes: ' + J(r)); assert.equal(r.child, 'child'); assert.notEqual(r.whom, 'child'); assert.ok(r.got.d < 3.4 && r.got.off < 0.5, 'right before you, looking up at you: ' + J([r.got.d, r.got.off])); assert.ok(r.got.sec < 60); assert.ok(r.far > 20 && !r.seen, 'whom they miss is out of your sight: ' + J([r.far, r.seen])); assert.ok(r.say.some(t => /mother|father/.test(t)), J(r.say));
  assert.equal(r.act, 'Take along'); assert.ok(!r.dot0 && r.dot, 'the compass shows it once they are with you'); assert.ok(r.behind < 5, 'by your side: ' + r.behind); assert.ok(r.wall < 5, 'through no wall: ' + r.wall); assert.ok(r.calls > 10, 'whoever is missed calls'); assert.deepEqual(r.st.slice(0, 3), ['with', 'meet', 'thank']); assert.ok(r.by < 1.5, 'together again: ' + r.by); assert.ok(r.coins === 2 || r.bread === 1, J([r.coins, r.bread])); assert.equal(r.warm, 2); assert.ok(r.free); assert.deepEqual(errors, []);
});

test('a sack too heavy for one: E, and it is in both your arms, at half your pace, no run, no jump; they walk ahead to a door; set down beside it you are thanked', { timeout: 300000 }, async () => {
  await only('sack'); await into();
  const r = await page.evaluate(([LEND, START, ASK, TAP]) => { window.LEND = LEND; window.START = START; const N = __N, R = realmstead, E = __E, P = R.player, o = {}, keys = R.keys, inv = () => E('inv'), F = E('facById')[N.c.folkFac]; let arms = 0; o.got = (0, eval)(ASK); if (!o.got) return { none: true, last: (0, eval)(LEND) }; const a = E('LND').a, m = a.m, q = a.L[0], T = a.to;
    o.sack = { up: +(q.m.position.y - R.groundAt(q.x, q.z)).toFixed(2), by: +Math.hypot(q.x - m.x, q.z - m.z).toFixed(1), free: !E('colsHit')(q.x, q.z, 0.2) }; o.door = +Math.hypot(T.x - q.x, T.z - q.z).toFixed(1); o.say = [...document.querySelectorAll('.say23')].map(e => e.textContent);
    const spot = q => { for (let k = 0; k < 16; k++) { const b = Math.atan2(P.x - q.x, P.z - q.z) + k * 0.4, x = q.x + Math.sin(b) * 1.3, z = q.z + Math.cos(b) * 1.3; if (!E('colsHit')(x, z, 0.5) && Math.hypot(x - m.x, z - m.z) > 0.8) return [x, z]; } return [q.x, q.z + 1.3]; };
    // your pace: a second and a half of the key held down, from a standstill, the best third of a second (somebody may be in your way)
    const pace = run => { let best = 0; for (let i = 0; i < 4 && best < 3; i++) best = Math.max(best, pace1(run, 14 + i * 5, 30 + i * 5)); return best; }, pace1 = (run, lo, hi) => { const S = N.street(lo, hi) || [{ x: P.x, z: P.z }, { x: P.x, z: P.z + 9 }], x0 = P.x, z0 = P.z; N.put(S[0].x, S[0].z); R.cam.yaw = Math.atan2(S[1].x - S[0].x, S[1].z - S[0].z); P.vx = P.vz = 0; keys.KeyW = true; keys.ShiftLeft = !!run; N.play(15); let v = 0; for (let i = 0; i < 3; i++) { const x = P.x, z = P.z; N.play(10); v = Math.max(v, Math.hypot(P.x - x, P.z - z) * 3); } keys.KeyW = keys.ShiftLeft = false; N.put(x0, z0); P.vx = P.vz = 0; return +v.toFixed(2); };
    q.k0 = 1; let s = spot(q); o.tool = E('curTool')(); o.act = (0, eval)(TAP)(q, 'Carry', s[0], s[1], 0.3); delete q.k0; if (o.act !== 'Carry') return o; o.load = P.load === a; const st = a.s; o.pace = pace(false); o.dash = pace(true); a.s = st; if (!P.load) return Object.assign(o, { lost: true }); N.put(s[0], s[1]);
    keys.Space = true; const y0 = P.y; let up = 0; N.play(12, () => { up = Math.max(up, P.y - y0); }); keys.Space = false; o.up = +up.toFixed(2); o.hand = E('curTool')(); P.swing = 0; E('primary')(); o.blow = P.swing; o.only = E('getActions')().map(a => a.label);
    // through your own eyes it is in both hands; from behind, across your arms
    E('CAMV').always = true; N.play(50); const H = E('HANDS'); o.hands = H.arms.map(A => A.mesh.visible); o.mine = !!(H.ldM && H.ldM.visible); E('CAMV').always = false; R.cam.dist = 5; N.play(50); const C = q.m.position; o.chest = [+Math.hypot(C.x - P.x, C.z - P.z).toFixed(2), +(C.y - P.y).toFixed(2)]; o.clip = P.rig.model.base; R.cam.dist = 0.01;
    // set down on the way, it stands there and can be taken up again
    o.down = (E('getActions')()[0] || {}).label; E('lendDown')(); N.play(40); o.lies = [q.s, a.s, +(q.y - R.groundAt(q.x, q.z)).toFixed(2)]; N.play(60); s = spot(q); q.k0 = 1; o.again = (0, eval)(TAP)(q, 'Carry', s[0], s[1], 0.3); delete q.k0; if (!P.load) return o;
    const c0 = inv().coins || 0, b0 = inv().bread || 0, w0 = N.warm(m); let k = 0, lead = 0, stood = 0; const goal = () => Math.hypot(T.wx - P.x, T.wz - P.z);
    N.run(150, () => { N.put(P.x, P.z); if (!m.moving) stood++; }); o.waits = [+Math.hypot(m.x - P.x, m.z - P.z).toFixed(1), stood];
    // you go in their steps
    const way = [[m.x, m.z]]; let held = 0, was2 = 0; const t = N.run(90 * 30, () => { const e = way[way.length - 1]; if (Math.hypot(m.x - e[0], m.z - e[1]) > 0.5) way.push([m.x, m.z]); const w = way[Math.min(k, way.length - 1)], l = Math.hypot(w[0] - P.x, w[1] - P.z), end = k >= way.length - 1; held = Math.abs(l - was2) < 0.01 ? held + 1 : 0; was2 = l;
      if ((l < 0.6 || held > 20) && !end) { k++; held = 0; } else if (l > (end ? 1.1 : 0.01)) N.put(P.x + (w[0] - P.x) / l * Math.min(l, held > 20 ? 1.5 : 0.1), P.z + (w[1] - P.z) / l * Math.min(l, held > 20 ? 1.5 : 0.1)); else N.put(P.x, P.z);
      lead = Math.max(lead, Math.hypot(m.x - P.x, m.z - P.z)); return goal() < 1 || end && l < 1.3 && Math.hypot(m.x - T.wx, m.z - T.wz) < 1.5; });
    o.walk = +(t / 30).toFixed(0); o.lead = +lead.toFixed(1); N.run(60, () => N.put(P.x, P.z)); o.there = +Math.hypot(m.x - T.wx, m.z - T.wz).toFixed(1); o.set = (E('getActions')()[0] || {}).label; E('getActions')()[0].run(); N.run(150, () => N.put(P.x, P.z)); Object.assign(o, { at: +Math.hypot(q.x - T.x, q.z - T.z).toFixed(2), stands: +(q.m.position.y - R.groundAt(q.x, q.z)).toFixed(2), coins: (inv().coins || 0) - c0, bread: (inv().bread || 0) - b0, warm: N.warm(m) - w0, over: E('LND').a !== a, free: !P.load, after: pace(false) });
    // taken in where you do not see it
    N.put(N.c.x + N.c.R + 90, N.c.z); N.run(60); o.gone = !q.m.parent; return o; }, [LEND, START, ASK, TAP]);
  console.log(J(r)); assert.ok(!r.none, 'somebody asks: ' + J(r)); assert.ok(Math.abs(r.sack.up - 0.31) < 0.06 && r.sack.by < 1.3 && r.sack.free, J(r.sack)); assert.ok(r.door > 14 && r.door < 48, 'the door ' + r.door); assert.equal(r.act, 'Carry'); assert.ok(r.load);
  assert.ok(r.pace > 2.3 && r.pace < 4 && r.dash < 4, 'half your pace, run or not: ' + J([r.pace, r.dash])); assert.ok(r.up < 0.05, 'no jump ' + r.up); assert.equal(r.hand, 'hand'); assert.equal(r.blow, 0); assert.deepEqual(r.only, ['Set down']); assert.deepEqual(r.hands, [true, true]); assert.ok(r.mine, 'seen in your hands'); assert.ok(r.chest[0] < 0.5 && r.chest[1] > 0.9 && r.chest[1] < 1.5, 'before your chest: ' + J(r.chest)); assert.match(r.clip, /~load$/);
  assert.equal(r.down, 'Set down'); assert.deepEqual(r.lies.slice(0, 2), ['lie', 'ask']); assert.ok(Math.abs(r.lies[2]) < 0.06); assert.equal(r.again, 'Carry'); assert.ok(r.waits[0] < 10 && r.waits[1] > 20, 'they wait for you: ' + J(r.waits)); assert.ok(r.lead < 11, 'never far ahead: ' + r.lead); assert.ok(r.there < 1.6); assert.ok(r.at < 0.1 && Math.abs(r.stands - 0.31) < 0.08, 'beside the door: ' + J([r.at, r.stands])); assert.ok(r.coins === 2 || r.bread === 1, J([r.coins, r.bread])); assert.equal(r.warm, 2); assert.ok(r.free && r.after > 5, 'your own pace again: ' + r.after); assert.ok(r.gone, 'taken in'); assert.deepEqual(errors, []);
});

test('one at a time, a minute and a half and more between two, six a day at most, no kind twice; none by night, on horseback or with the law after you', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, P = R.player; let L; try { L = E('LND'); } catch (e) { return { none: true }; } const o = {}, c = N.c, free = () => E('lendFree')(c);
    N.at(); N.put(c.anchor.x, c.anchor.z); N.run(60); o.day = free(); R.setTime(N.day + 0.7); o.night = free(); N.at(); const F = E('facById')[c.folkFac], was = P.riding; P.riding = { kind: 'horse' }; o.ride = free(); P.riding = was; const m = R.spawnUnit('soldier', c.t.fac, P.x + 9, P.z, 'patrol'); m.chasing = 5; o.chased = free(); m.chasing = 0; m.enemy = null; m.dead = true; R.scene.remove(m.rig.g); o.again = free();
    // what is kept of a day: how many, and which kinds
    const p = R.pth(); p.lnd = [Math.floor(R.time), 6, 0]; L.a = null; o.six = E('lendBegin')(c); o.a6 = !!L.a; L.K.splice(0, 9, 'apples'); p.lnd = [Math.floor(R.time), 1, 1]; o.twice = E('lendBegin')(c); o.a1 = !!L.a; p.lnd = [Math.floor(R.time) - 1, 6, 7]; E('lendBegin')(c); o.next = E('lendDay')()[1]; const sv = R.serialize ? JSON.stringify(E('serialize')()) : ''; o.saved = /"lnd":\[/.test(sv); return o; });
  console.log(J(r)); assert.ok(!r.none, 'an older build'); assert.ok(r.day && r.again, 'by day, on foot, at peace'); assert.ok(!r.night && !r.ride && !r.chased, J([r.night, r.ride, r.chased])); assert.ok(!r.a6 && r.six > 20, 'not a seventh'); assert.ok(!r.a1 && r.twice > 20, 'not the same twice'); assert.equal(r.next, 0, 'a new day begins at none'); assert.ok(r.saved, 'kept with the save');
});

test('next to nothing a frame, and no errors', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E; try { E('lendTick'); } catch (e) { return { none: true }; } N.go(); const f = E('lendTick'); let t = 0, n = 0; E('LND').t = 1e9; N.run(60); const t0 = performance.now(); for (let i = 0; i < 4000; i++) f(1 / 60); t = performance.now() - t0; return { ms: +(t / 4000).toFixed(4) }; });
  console.log(J(r)); assert.ok(!r.none, 'an older build'); assert.ok(r.ms < 0.03, 'ms a frame ' + r.ms); assert.deepEqual(errors, []);
});
