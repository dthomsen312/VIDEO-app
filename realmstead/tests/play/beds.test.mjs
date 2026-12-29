// Garden beds, and being seen stealing (edits178). The owner, 29 December: "I don't like the way that things are spilling out the sides of the
// wooden frames of the farm beds ... they should be interactable ... I can be stealing either grain, food, pumpkins, any types of food that they
// have", and "I want you to have two chances in any given kingdom or neighborhood every 30 minutes ... you're able to steal once, and if somebody
// sees you, they will yell at you or give you a warning, and then if they see you do it again, then you will be chased away from the kingdom, and
// you won't be able to return for 30 minutes." A bed was four thin slats with mounds of earth poking through them and a few of the forest's
// plants in it; nothing in it could be taken; and whoever was seen stealing was hunted the first time and forgotten the moment they got away.
// So: raked earth lies within boards, below their rim; one crop in rows, told by the bed's place; a press takes a plant, which grows again in ten
// minutes; and each realm keeps a record of each player: seen once, a warning; seen twice, out, and its gates and shops shut for half an hour.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/beds.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { TAV } from './tavhelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
const T = { timeout: 300000 };
let browser, page;
const errors = [];
const say = L => J(L.slice(0, 8)) + (L.length > 8 ? ' and ' + (L.length - 8) + ' more' : '');

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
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
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok && __E('BEASTS').ready))) break; await sleep(250); }
  await page.evaluate(HELP); await page.evaluate(TAV);
  await page.evaluate(() => {
    const E = __E, R = realmstead, N = window.__N = {}; R.INTRO.on = false;
    N.town = i => E('CITIES')[i]; N.F = c => E('facById')[c.t.fac]; N.me = () => E('MY_ID');
    N.beds = c => E('bedsOf')(c);
    N.at = (b, lx, lz) => [b.x + lx * b.cs + lz * b.sn, b.z - lx * b.sn + lz * b.cs];
    // beside a bed, turned to it, nobody else about
    N.alone = () => { for (const m of R.mobs) if (!m.dead && Math.hypot(m.x - R.player.x, m.z - R.player.z) < 60) { m.x += 400; m.z += 400; m.pose = null; m.goal = null; m.path = null; m.waitT = 999; } };
    N.by = (b, lx = 0, lz = 1.2) => { const p = N.at(b, lx, lz), q = N.at(b, lx, 0); __T.put(p[0], R.groundAt(p[0], p[1]), p[1]); R.player.face = Math.atan2(q[0] - p[0], q[1] - p[1]); R.player.inHouse = null; R.player.indoors = false; };
    N.act = re => R.getActionsX().find(a => re.test(a.label));
    // somebody of the realm three metres off, looking at you
    N.seen = (c, kind) => { const P = R.player; let m = N.wit && !N.wit.dead && N.wit.fac === c.t.fac && N.wit.kind === (kind || 'villager') ? N.wit : null; if (!m) m = N.wit = E('spawnUnit')(kind || 'villager', c.t.fac, P.x, P.z, 'patrol');
      const a = P.face + 2.2; m.x = P.x + Math.sin(a) * 3; m.z = P.z + Math.cos(a) * 3; m.y = R.groundAt(m.x, m.z); m.face = m.faceS = Math.atan2(P.x - m.x, P.z - m.z); m.pose = null; m.hidden = false; m.threat = null; m.enemy = null; m.greet = null; m.waitT = 5; m.goal = null; m.path = null; return E('watchers')().includes(m); };
    N.said = () => [...document.querySelectorAll('.say23')].map(e => e.textContent);
    // the half hours, as they run while you play
    N.play = s => { for (let i = 0; i < s; i++) E('lawTick')(1); };
    N.clear = () => { E('heatOff')(); for (const F of R.factions) F.law = 0; for (const e of E('SAY23')) e.e.remove(); E('SAY23').length = 0; E('BEDT').m = {}; const P = R.player; P.hp = 100; P.alive = true; };
    N.count = () => { E('BEDD').dirty = true; E('BEDD').t = 0; E('bedsTick')(0.2); const im = E('BEDD').im, o = {}; for (const k in im) if (im[k].n) o[k] = im[k].n; return o; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('a bed’s earth lies inside its boards and below their rim, and nothing that grows there goes through a board', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, o = { crops: {}, bad: [], n: 0 }, RIM = E('BED_RIM'), C = E('CROPS');
    for (const c of E('CITIES')) for (const b of N.beds(c).filter(b => !b.fd)) { const k = b.crop, K = C[k]; if ((o.crops[k] = (o.crops[k] || 0) + 1) > 3) continue; o.n++;
      // the boards as the town's mesh has them: how far out their inner and outer faces stand, how high they reach
      const S = { in: [1e9, 1e9], out: [0, 0], top: 0 }, L = []; E('bedParts')(b.o, null, (B, g, x, y, z, ry, sx, sy, sz) => { const A = g.attributes.position, v = []; for (let i = 0; i < A.count; i++) v.push([x + A.getX(i) * sx, y + A.getY(i) * sy, z + A.getZ(i) * sz]); L.push(v); return {}; });
      for (const v of L.slice(0, 2)) for (const p of v) { S.top = Math.max(S.top, p[1]); if (Math.abs(p[0]) < 2.9) S.in[1] = Math.min(S.in[1], Math.abs(p[2])); if (Math.abs(p[2]) < 0.6) S.in[0] = Math.min(S.in[0], Math.abs(p[0])); S.out[0] = Math.max(S.out[0], Math.abs(p[0])); S.out[1] = Math.max(S.out[1], Math.abs(p[2])); }
      const no = (w, p) => o.bad.push(k + ': ' + w + ' ' + p.map(q => q.toFixed(3)).join(' '));
      if (S.in[0] < 2.9 || S.in[1] < 0.62 || S.top > RIM + 0.012) no('its boards', [...S.in, ...S.out, S.top]);
      for (const p of L[L.length - 1]) if (Math.abs(p[0]) > S.in[0] + 0.012 || Math.abs(p[2]) > S.in[1] + 0.012 || p[1] > 0.17) no('its earth from afar', p);
      const loc = (x, y, z) => { const q = E('bedAcross')(b, x, z); return [q[0], y - b.y, q[1]]; };
      const m = E('bedSoil')([b]), A = m.geometry.attributes.position; let hi = -1, lo = 9; for (let i = 0; i < A.count; i++) { const p = loc(A.getX(i), A.getY(i), A.getZ(i)); hi = Math.max(hi, p[1]); lo = Math.min(lo, p[1]); if (Math.abs(p[0]) > S.in[0] + 0.004 || Math.abs(p[2]) > S.in[1] + 0.004 || p[1] > RIM - 0.004) no('its earth', p); } m.geometry.dispose(); if (hi - lo < 0.03) no('its earth is flat', [lo, hi]);
      // every edge of every plant, looked at from its ground to the rim: all of it within the boards
      E('bedMx')(b); const g = E('bedGeo')(k, 0, 3), V = g.attributes.position, I = g.index.array, M = new THREE.Matrix4(), q = new THREE.Vector3(); let w = 0;
      for (let i = 0; i < b.P.length; i++) { M.fromArray(b.M, i * 16); const W = []; for (let j = 0; j < V.count; j++) { q.set(V.getX(j), V.getY(j), V.getZ(j)).applyMatrix4(M); W.push(loc(q.x, q.y, q.z)); }
        for (let j = 0; j < I.length; j += 3) for (const [a, e] of [[0, 1], [1, 2], [2, 0]]) { const s = W[I[j + a]], t = W[I[j + e]]; if (Math.min(s[1], t[1]) > 0.245) continue; for (let u = 0; u <= 4; u++) { const p = [0, 1, 2].map(n => s[n] + (t[n] - s[n]) * u / 4); if (p[1] < 0.243 && (Math.abs(p[0]) > S.in[0] || Math.abs(p[2]) > S.in[1])) { if (w++ < 1) no('goes through a board', p); break; } } } } }
    return o; });
  console.log(J(r)); assert.equal(Object.keys(r.crops).length, 9, 'crops: ' + J(r.crops)); assert.equal(r.bad.length, 0, say(r.bad));
});

test('nine crops in rows, each told by its bed’s place and of its real size: corn stands head high with cobs on it, pumpkins and tomatoes are plainly there', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, o = { n: E('CITIES').map(c => (c.outsk || []).filter(q => q.t === 'bed' && !q.fd).length), size: {}, few: [], fruit: {}, same: true }, C = E('CROPS'), S = E('BEDSK');
    for (const k in C) { o.size[k] = [0, 1, 2].map(l => { const g = E('bedGeo')(k, l, 3); g.computeBoundingBox(); return [+(g.boundingBox.max.y * (l < 2 ? C[k].s[0] + C[k].s[1] / 2 : 1)).toFixed(2), g.index.count / 3]; });
      if (C[k].fruit) { const area = f => { const g = E('bedGeo')(k, 0, f), P = g.attributes.position, F = g.attributes.fl, I = g.index.array, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let s = 0; for (let i = 0; i < I.length; i += 3) { const L = F.getX(I[i]); if (![S.pumpkin, S.grain, S.tomato, S.husk].some(q => Math.abs(q - L) < 0.1)) continue; a.fromBufferAttribute(P, I[i]); b.fromBufferAttribute(P, I[i + 1]).sub(a); c.fromBufferAttribute(P, I[i + 2]).sub(a); s += b.cross(c).length() / 2; } return +s.toFixed(3); }; o.fruit[k] = [0, 1, 2, 3].map(area); } }
    const was = E('CITIES').map(c => N.beds(c).map(b => b.k + b.crop + b.P)); E('CITIES').forEach(c => { c._bdL = null; }); const now = E('CITIES').map(c => N.beds(c).map(b => b.k + b.crop + b.P)); o.same = JSON.stringify(was.map(l => l.length)) === JSON.stringify(now.map(l => l.length));
    o.is = {}; for (const c of E('CITIES')) for (const b of N.beds(c)) o.is[b.crop] = (o.is[b.crop] || 0) + 1; return o; });
  console.log(J(r)); if (SEED === 4242) assert.deepEqual(r.n, [199, 10, 5, 9, 2, 0, 3, 0, 1, 6], 'as many beds in each town as there were');
  assert.ok(r.same); assert.equal(Object.keys(r.is).length, 9, 'all nine grow somewhere: ' + J(r.is));
  assert.ok(r.size.corn[0][0] > 1.65 && r.size.corn[0][0] < 2.05, 'corn is ' + r.size.corn[0][0] + ' m'); assert.ok(r.size.beans[0][0] > 1.5 && r.size.tomato[0][0] > 1, J(r.size)); assert.ok(r.size.cabbage[0][0] > 0.2 && r.size.cabbage[0][0] < 0.45, J(r.size));
  for (const k of ['pumpkin', 'corn', 'tomato']) assert.ok(r.fruit[k][3] > 0.03 && r.fruit[k][0] < r.fruit[k][3] * 0.35, k + ': ripe food to be seen, and none while it grows ' + J(r.fruit[k]));
  for (const k in r.size) { const [a, b, c] = r.size[k]; assert.ok(b[1] <= 320 && c[1] <= 1200 && a[1] <= 2400, k + ' is too heavy ' + J(r.size[k])); assert.ok(Math.abs(a[0] - b[0]) < 0.12 * a[0] + 0.03, k + ' changes its size with distance ' + J(r.size[k])); }
});

test('beside a bed in somebody’s town one press of E steals a plant; its stalk stands cut, and ten minutes later it is grown again', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, P = R.player, o = { got: {}, bad: [] }, C = E('CROPS'), inv = E('inv'); N.clear();
    const all = E('CITIES').flatMap(c => N.beds(c)).filter(b => N.F(b.c)); let seen = null;
    for (const k in C) { const b = all.find(b => b.crop === k), K = C[k]; for (const t of [0, 1]) { N.by(b, 0, t ? -1.2 : 1.2); N.alone(); }
      const L = R.getActionsX(), a = L.find(a => a.label === 'Steal'); if (!a) { o.bad.push(k + ': nothing to take beside it'); continue; } const mine = L.filter(a => a.of && a.of.kind === 'bed'); if (a.key !== 'E' || !a.ok || mine.length !== 1 || mine[0] !== a || L.filter(a => a.key === 'E').length !== 1) o.bad.push(k + ': ' + L.map(a => a.key + ' ' + a.label.slice(0, 30)));
      const w = a.of, h = K.h / 2; if (!w || w.x !== b.x || w.z !== b.z || w.ry !== b.ry || Math.abs(w.y - b.y - h) > 1e-9 || !(w.hx > 3 && w.hx < 3.3 && w.hz > 0.7 && w.hz < 0.9 && w.hy === h)) o.bad.push(k + ': whose it is: ' + JSON.stringify(w));
      const n = inv[K.g] || 0; a.run(); const d = (inv[K.g] || 0) - n, gone = Object.keys(E('BEDT').m[b.k] || {}); o.got[k] = d + ' ' + K.g; if (d !== K.n || gone.length !== 1 || E('bedGrown')(b.k, +gone[0]) > 0.001) o.bad.push(k + ': took ' + d + ', gone ' + gone);
      if (k === 'cabbage') seen = { b, i: +gone[0] }; }
    // the eye's side of it: one fewer; half grown it is there and smaller; ripe again after a day of the world, which is ten minutes
    const { b, i } = seen; N.by(b); N.alone(); for (let j = 0; j < 40 && !E('BEDD').uT.value; j++) E('bedsTick')(0.2); const cam = R.camera || E('camera'); cam.position.set(P.x, P.y + 1.6, P.z);
    const sum = q => ['cabbage03', 'cabbage13'].reduce((s, k) => s + (q[k] || 0), 0), here = N.beds(b.c).filter(q => q.crop === 'cabbage' && Math.hypot(q.x - cam.position.x, q.z - cam.position.z) < 25).length; o.here = here; const c0 = sum(N.count()); o.cut = N.count()['cabbage0-1'] || 0; E('BEDT').m = {}; o.fewer = sum(N.count()) - c0;
    E('bedMark')(b.k, i, E('time')); const t0 = E('time'); R.setTime(t0 + 0.3); o.bare = [sum(N.count()) - c0, N.count()['cabbage0-1'] || 0]; R.setTime(t0 + 0.5); o.half = +E('bedGrown')(b.k, i).toFixed(2); o.there = sum(N.count()) - c0; o.stub = N.count()['cabbage0-1'] || 0; o.grows = E('BEDD').grow; R.setTime(t0 + 1.001); o.whole = E('bedGrown')(b.k, i); N.count(); o.still = E('BEDD').grow; o.day = E('DAY_SEC') * E('BED_DAYS'); E('bedsOld')(); o.kept = Object.keys(E('BEDT').m).length; N.clear(); return o; });
  console.log(J(r)); assert.equal(r.bad.length, 0, say(r.bad)); assert.ok(r.fewer === 1 && r.cut === 1, 'the taken cabbage is gone, its stalk stands cut: ' + J(r)); assert.deepEqual(r.bare, [0, 1], 'three minutes later still so'); assert.ok(r.half === 0.5 && r.there === 1 && !r.stub && r.grows, 'then it is seen growing: ' + J(r)); assert.ok(r.whole === 1 && !r.still && r.kept === 0, 'ripe again: ' + J(r)); assert.equal(r.day, 600);
});

test('the plant you look at is the one you take', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, P = R.player, o = { n: 0, bad: [] }, cam = E('camera'); N.clear(); const b = N.beds(N.town(0)).find(b => b.crop === 'corn'); N.by(b, 0, 1.2); N.alone(); const p = [cam.position.clone(), cam.quaternion.clone()], L = E('bedPlants')(b);
    for (const i of [3, 4, 5, 6, 14, 15]) { cam.position.set(P.x, P.y + 1.62, P.z); cam.lookAt(L[i].x, L[i].y + 0.9, L[i].z); cam.updateMatrixWorld(true); const q = E('bedReach')(); o.n++; if (Math.hypot(L[i].x - P.x, L[i].z - P.z) < 1.9 && (!q || q.b !== b || q.i !== i)) o.bad.push(i + ' -> ' + (q && q.i)); } cam.position.copy(p[0]); cam.quaternion.copy(p[1]); cam.updateMatrixWorld(true); return o; });
  console.log(J(r)); assert.equal(r.bad.length, 0, say(r.bad));
});

test('in your own land, in that of the realm you belong to and of its allies you pick freely: no theft, no witness', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, P = R.player, out = [], c = N.town(1), F = N.F(c), was = [F.ruler, P.fac], pacts = E('pacts'), key = E('relKey')(F.id, N.F(N.town(0)).id), had = pacts[key]; const b = N.beds(c)[0], g = E('CROPS')[b.crop].g;
    for (const how of ['own', 'sworn', 'ally', 'other']) { N.clear(); try { if (how === 'own') { F.ruler = N.me(); P.fac = F.id; } else if (how === 'sworn') P.fac = F.id; else P.fac = N.F(N.town(0)).id; if (how === 'ally') pacts[key] = 1; else delete pacts[key]; N.by(b); N.alone(); const o = { how, seen: N.seen(c) }, L = R.getActionsX().filter(a => a.of && a.of.kind === 'bed'); o.label = L.map(a => a.label).join(); const n = E('inv')[g] || 0; L[0].run(); o.got = E('inv')[g] - n; o.law = !!F.law; o.said = N.said().length; out.push(o); } finally { F.ruler = was[0]; P.fac = was[1]; if (had) pacts[key] = had; else delete pacts[key]; N.clear(); } } return out; });
  console.log(J(r)); assert.deepEqual(r.map(o => [o.how, o.label, o.law, o.said]), [['own', 'Pick', false, 0], ['sworn', 'Pick', false, 0], ['ally', 'Pick', false, 0], ['other', 'Steal', true, 1]]); assert.ok(r.every(o => o.seen && o.got > 0), J(r));
});

test('seen stealing once: they shout at you and look, you keep it, nobody hunts you; unseen counts for nothing', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, P = R.player, o = {}, c = N.town(0), F = N.F(c), inv = E('inv'); N.clear(); R.setTime(Math.floor(R.time) + 1.3); const b = N.beds(c).find(b => b.crop === 'pumpkin'); N.by(b); N.alone();
    const steal = () => { const a = N.act(/^Steal/); a.run(); }; steal(); o.unseen = [F.law || 0, E('HEAT').on, N.said().length];
    N.by(b, 1); o.sees = N.seen(c); const n = inv.veg; steal(); o.first = { law: JSON.parse(JSON.stringify(F.law)), said: N.said(), on: E('HEAT').on, tell: !!E('HEAT').tell, enemies: R.mobs.filter(m => m.enemy === P || m.threat === P).length, kept: inv.veg - n, hot: Object.keys(E('HEAT').hot).length, barred: E('barred')(N.me(), F.id), gate: E('gateHostile')(c, P), chip: !document.getElementById('barchip').hidden };
    o.others = R.factions.filter(f => f !== F && f.law).length; return o; });
  console.log(J(r)); assert.deepEqual(r.unseen, [0, false, 0]); assert.ok(r.sees); const f = r.first; assert.ok(Object.values(f.law)[0].w === 1800 && !f.law[Object.keys(f.law)[0]].b, J(f)); assert.equal(f.said.length, 1); assert.match(f.said[0], /!$/); assert.ok(!f.on && !f.tell && !f.enemies && f.kept === 3 && !f.hot && !f.barred && !f.gate && !f.chip, J(f)); assert.equal(r.others, 0, 'another realm knows nothing of it');
});

test('seen a second time within half an hour: chased out, its gates and shops shut on you for thirty minutes of play, a chip that says so; then it is over', T, async () => {
  const r = await page.evaluate(async () => { const E = __E, N = __N, R = realmstead, P = R.player, o = {}, c = N.town(0), F = N.F(c), me = N.me(); const b = N.beds(c).find(b => b.crop === 'pumpkin' && Object.keys(E('BEDT').m[b.k] || {}).length < 3);
    N.play(60); o.left = F.law[me].w; N.by(b, -1); o.sees = N.seen(c); N.act(/^Steal/).run(); o.law = JSON.parse(JSON.stringify(F.law[me])); o.said = N.said(); o.after = !!E('HEAT').tell || E('HEAT').on; for (let i = 0; i < 14 && !E('HEAT').on; i++) { E('theftTick')(1); } o.hunt = E('HEAT').on; o.guards = R.mobs.filter(m => m.kind === 'soldier' && m.enemy === P).length;
    // beaten down: out of the gate, not dead, and still not let back
    P.hp = 30; R.hurtPlayer(12, 'Soldiers of ' + F.name + ' cut you down.', undefined, { k: 'soldier' }); await new Promise(q => setTimeout(q, 1200)); R.step(2); o.out = [P.alive, !E('cityOf')(P.x, P.z, -4), E('HEAT').on]; o.barred = E('barred')(me, F.id); o.gate = E('gateHostile')(c, P);
    N.play(2); const chip = document.getElementById('barchip'); o.chip = chip.hidden ? null : chip.textContent; o.name = F.name;
    // back inside: its people and guards drive you off, its shops do not serve you, its coach does not take you there
    const s = R.shopList(c).find(s => s.stall); __T.put(s.cx, R.groundAt(s.cx, s.cz), s.cz); N.alone(); o.foe = E('hostileTo')(P, F.id); o.seen2 = N.seen(c, 'soldier'); N.play(8); o.back = [N.said().length, R.mobs.filter(m => m.kind === 'soldier' && !m.dead && m.enemy === P).length, E('HEAT').on]; __T.put(s.cx, R.groundAt(s.cx, s.cz), s.cz); o.shop = R.getActionsX().map(a => a.label.replace(/<[^>]*>/g, '')).filter(l => /Shut|Buy|Sell|coin/i.test(l));
    const bar = F.law[me].b; o.bar = bar; const c2 = N.town(1), F2 = N.F(c2); o.else = [F2.id !== F.id, E('barred')(me, F2.id), E('gateHostile')(c2, P)];
    __T.put(c.x + c.R + 200, R.groundAt(c.x + c.R + 200, c.z), c.z); N.play(Math.ceil(bar) - 2); o.near = E('barred')(me, F.id); N.play(4); o.over = [E('barred')(me, F.id), E('gateHostile')(c, P), chip.hidden, !!F.law]; __T.put(s.cx, R.groundAt(s.cx, s.cz), s.cz); o.shop2 = R.getActionsX().map(a => a.label.replace(/<[^>]*>/g, '')).filter(l => /Shut|Buy|Sell|coin/i.test(l)); N.clear(); return o; });
  console.log(J(r)); assert.ok(r.left <= 1740 && r.left >= 1738 && r.sees, J(r)); assert.ok(r.law.b === 1800 && r.said.includes('Thief!') && r.after && r.hunt && r.guards >= 1, 'chased: ' + J(r)); assert.deepEqual(r.out, [true, true, false], 'put out of its gate'); assert.ok(r.barred && r.gate, 'its gates are shut');
  assert.ok(r.chip && r.chip.includes(r.name) && /30 min/.test(r.chip), 'the chip: ' + r.chip); assert.ok(r.foe && r.seen2 && r.back[0] >= 1 && r.back[1] >= 1 && !r.back[2], 'driven off when back: ' + J(r)); assert.deepEqual(r.shop, ['Shut to you']); assert.deepEqual(r.else, [true, false, false], 'other realms'); assert.ok(r.bar > 1700 && r.near); assert.deepEqual(r.over, [false, false, true, false], 'over after half an hour of play'); assert.ok(r.shop2.length && !r.shop2.some(l => /Shut/.test(l)), J(r.shop2));
});

test('a chest in somebody’s home counts the same: the first time seen is a warning', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, TT = __T, o = {}; N.clear(); for (const c of E('CITIES')) { if (!c.t || !c.t.fac || o.act) continue; for (const h of c.houses || []) { if (h.kind !== 'house' || h.shop || o.act) continue; const q = TT.st(c, h, 'chest').find(q => !q.L); if (!q) continue; TT.by(h, q); R.step(2, 1 / 60); TT.by(h, q); const a = R.getActionsX().find(a => /^Steal/.test(a.label)); if (!a) continue; N.alone(); R.player.face = R.cam.yaw; let see = false; for (let k = 0; k < 12 && !see; k++) { R.player.face = k * 0.52; see = N.seen(c); N.wit.y = R.player.y; see = E('watchers')().length > 0; } if (!see) continue; a.run(); const F = N.F(c); o.act = 1; o.law = F.law; o.said = N.said(); o.on = E('HEAT').on || !!E('HEAT').tell; } } N.clear(); return o; });
  console.log(J(r)); assert.ok(r.act, 'a chest with somebody looking'); const l = Object.values(r.law || {})[0]; assert.ok(l && l.w === 1800 && !l.b && !r.on && r.said.length === 1, J(r));
});

test('barred inside a walled town, its gate lets you out and not in again', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, P = R.player, K = R.keys, o = []; N.clear();
    const walk = (from, to) => { __T.put(from.x, R.groundAt(from.x, from.z) + 0.1, from.z); R.step(5); K.KeyW = true; for (let i = 0; i < 180; i++) { R.cam.yaw = Math.atan2(to.x - P.x, to.z - P.z); R.step(1); if (P.alive) P.hp = 100; } K.KeyW = false; R.step(3); return +Math.hypot(P.x - to.x, P.z - to.z).toFixed(1); };
    for (const c of R.cities.filter(c => c.K.wallH && c.t && c.t.fac && c.gates.some(g => !g.ring)).slice(0, 2)) { const F = N.F(c), g = c.gates.filter(g => !g.ring)[0], ins = { x: g.x - Math.cos(g.a) * 8, z: g.z - Math.sin(g.a) * 8 }, outs = { x: g.x + Math.cos(g.a) * 12, z: g.z + Math.sin(g.a) * 12 };
      __T.put(outs.x, R.groundAt(outs.x, outs.z), outs.z); R.step(5); const free = walk(outs, ins); F.law = { [N.me()]: { w: 0, b: 1800 } }; const out = walk(ins, outs), back = walk(outs, ins); o.push({ town: F.name, free, out, back, alive: P.alive }); F.law = 0; N.clear(); } return o; });
  console.log(J(r)); assert.ok(r.length >= 1); for (const t of r) assert.ok(t.free < 3 && t.out < 3 && t.back > 7 && t.alive, J(t));
});

test('saved with the world: what was taken, the warnings and the half hours; a world saved before loads', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, o = {}, me = N.me(); N.clear(); const c = N.town(0), id = c.t.fac, id2 = N.town(1).t.fac, b = N.beds(c)[4], k = b.k; E('bedMark')(k, 3, E('time')); N.F(c).law = { [me]: { w: 0, b: 1234.4 }, friend: { w: 700, b: 0 } }; N.F(N.town(1)).law = { [me]: { w: 55, b: 0 } }; E('inv').veg = 7;
    const d = JSON.parse(JSON.stringify(E('serialize')())); N.clear(); E('loadGame')(d); __pump(3, 16.7); const F = E('facById'); o.law = F[id].law; o.law2 = F[id2].law; o.bed = E('BEDT').m[k]; o.grown = E('bedGrown')(k, 3); o.veg = E('inv').veg; o.same = !!E('bedsOf')(E('CITIES')[0]).find(q => q.k === k && q.crop === b.crop);
    const old = JSON.parse(JSON.stringify(d)); delete old.beds; for (const f of old.factions) delete f.law; E('loadGame')(old); __pump(2, 16.7); o.old = [Object.keys(E('BEDT').m).length, R.factions.filter(f => f.law).length];
    const odd = JSON.parse(JSON.stringify(d)); odd.beds = { x: { 0: 1 }, '1,2': 5, '3,4': { 9999: 1, 2: 'a', 5: 1e9 }, '__proto__': { 1: 1 } }; odd.factions[0].law = { a: 5, b: { w: -3, b: 1e9 }, c: null }; E('loadGame')(odd); __pump(2, 16.7); o.odd = [JSON.stringify(E('BEDT').m['3,4'] && Object.keys(E('BEDT').m['3,4'])), Object.keys(E('BEDT').m).length, R.factions.find(f => f.id === odd.factions[0].id).law]; N.clear(); return o; });
  console.log(J(r)); assert.deepEqual(r.law, { [Object.keys(r.law)[0]]: { w: 0, b: 1234 }, friend: { w: 700, b: 0 } }); assert.equal(Object.values(r.law2)[0].w, 55); assert.ok(r.bed && r.grown < 0.01 && r.same && r.veg === 7, J(r)); assert.deepEqual(r.old, [0, 0]); assert.deepEqual(r.odd, ['["5"]', 1, { b: { w: 0, b: 1800 } }]);
});

test('no grass grows in a bed, you stand on its earth, few draws show a town’s whole garden, and no errors', T, async () => {
  const r = await page.evaluate(() => { const E = __E, N = __N, R = realmstead, P = R.player, o = { grass: [], up: [] }, c = N.town(0), L = N.beds(c), M = E('MDW'), e = { r: 0.42, fac: null, x: 0, z: 0, y0: 0 };
    for (const b of L.filter(b => !b.fd).filter((b, i) => i % 9 === 0)) { const p = N.at(b, 0.4, 0.05); e.x = p[0]; e.z = p[1]; e.y0 = b.y + 0.3; E('pushOut')(e, 2); o.up.push(+((e.standTop > -1e8 ? e.standTop : R.groundAt(e.x, e.z)) - b.y).toFixed(3)); for (const [lx, lz] of [[0, 0], [2.5, 0.5], [-2.5, -0.5], [1.2, 0.3]]) { const q = N.at(b, lx, lz); if (!E('bedUnder')(q[0], q[1])) o.grass.push(b.k); } }
    const b = L.find(b => b.k === '-609,1833') || L[20]; N.by(b); const cam = E('camera'); cam.position.set(P.x, P.y + 1.6, P.z); for (let i = 0; i < 40 && !E('BEDD').uT.value; i++) E('bedsTick')(0.2); const t0 = performance.now(); N.count(); N.count(); N.count(); o.ms = +((performance.now() - t0) / 3).toFixed(1); const im = E('BEDD').im; let tri = 0, n = 0; for (const k in im) if (im[k].n) { n++; tri += im[k].n * im[k].m.geometry.index.count / 3; } o.draws = n; o.tri = Math.round(tri); for (let i = 0; i < 30; i++) { E('BEDD').t = 0; E('bedsTick')(0.2); } o.soil = E('BEDD').soil.size; o.near = E('BEDD').S.size;
    cam.position.set(c.x + 3000, 50, c.z); for (let i = 0; i < 12; i++) { E('BEDD').t = 0; E('bedsTick')(0.2); } o.far = [E('BEDD').soil.size, Object.values(im).filter(q => q.n).length]; return o; });
  console.log(J(r)); assert.equal(r.grass.length, 0); assert.ok(r.up.every(v => v > 0.15 && v < 0.26), 'you stand on the earth: ' + J(r.up)); assert.ok(r.draws <= 24 && r.tri < 260000, 'draws ' + r.draws + ', triangles ' + r.tri); assert.ok(r.soil >= 1 && r.soil <= 12); assert.deepEqual(r.far, [0, 0], 'let go when you are far'); assert.deepEqual(errors, []);
});
