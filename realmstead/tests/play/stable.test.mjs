// Your own stable and your horses' levels (edits183, parts/stable.js; the owner, 29 December: "The player should be able to create their
// own stable. At their stable, they should be able to upgrade, depending on their level and resources, their horse's ... the ability to walk
// through water or swim ... how high the horse can jump and how fast the horse can go ... how much health the horse has and if it has
// armor or not, and what kind ... If a player loses track of their horse ... that horse will automatically return home. It will start walking
// on the pathway to get home. If this happens, another player can steal it ... upgrade how many horses they have the capacity to own to,
// with the maximum being 3 horses"). One to three stalls; six kinds of level, each behind your level or your step in the world and paid for;
// a horse left behind wanders off, or walks home within half an hour, or stays near you, or comes when you call.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/stable.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { openBuilt } from './builthelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = v => JSON.stringify(v);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
const errors = [];

// (runs in the page) hands for the checks: S.go, S.act, S.know, S.tame, S.ride, S.ways
const HANDS = () => {
  const R = realmstead, E = __E, S = window.__S = {};
  S.stop = () => { for (const k in E('keys')) E('keys')[k] = false; };
  S.go = (x, z) => { const P = R.player; Object.assign(P, { x, z, y: R.groundAt(x, z), vx: 0, vy: 0, vz: 0, lpx: undefined, hp: 100, food: 100, warm: 100 }); P.peakY = P.y; if (P.riding) { P.riding.x = x; P.riding.z = z; } };
  S.act = re => E('getActions')().find(a => re.test(a.label)) || null;
  S.mob = id => E('mobs').find(m => m.id === id && !m.dead);
  // your level and your step in the world (paid jobs lift you up the steps)
  S.know = (level, step) => { const p = E('pth')(); p.l = level; const L = E('STEPS'); p.c.jobdone = 0; if (step) { p.c.jobdone = Math.ceil(Math.min(30, L[step].at) / 1.5); p.c.won = step > 3 ? 8 : 0; if (L[step].at > 30) p.l = Math.max(level, 21); } E('STAND').m = null; E('STAND').at = -1e9; return E('myStep')(1).i; };
  S.rich = () => { for (const k of ['wood', 'stone', 'iron', 'grain', 'fiber', 'planks', 'bricks', 'steel', 'coins', 'silver', 'gold']) if ((E('inv')[k] || 0) < 2000) R.give(k, 2000); };
  // a wild horse beside you, tamed by the action offered; you sit on it
  S.tame = (x, z) => { S.go(x, z); const m = E('spawnAnimal')('horse', x + 1.4, z); if ((E('inv').grain || 0) < 2) R.give('grain', 2); const a = S.act(/Tame/); if (a && a.ok) a.run(); return { m, a: a && { label: a.label, ok: a.ok !== false } }; };
  S.fit = () => Object.assign(R.player, { hp: 100, food: 100, warm: 100 });   // (a long wait run through in a moment: nobody starves or freezes in it)
  S.off = () => { const a = S.act(/Dismount/); if (a) a.run(); };
  S.all = l => { const m = R.player.riding || S.h; l = l || []; E('HUP').forEach((k, i) => { E('horseRec')(m).l[i] = Math.min(k.max, l[i] || 0); }); E('horseFit')(m); return m; };
};

before(async () => {
  browser = await chromium.launch({ args: ARGS });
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5)); await page.evaluate(HANDS);
  // a fire of yours raised to the Hearth, and the most level open ground 17 to 24 m from it
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player, S = __S; R.INTRO.on = false; S.go(R.spawn.x, R.spawn.z); R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    let best = null; for (let a = 0; a < 6.28; a += 0.2) for (const d of [17, 20, 23]) { const x = Math.round((t.x + Math.cos(a) * d) / 2) * 2, z = Math.round((t.z + Math.sin(a) * d) / 2) * 2, h = R.groundAt(x, z); if (h < 1) continue;
      let w = 0; for (let b = 0; b < 6.28; b += 0.52) for (const r of [4, 8]) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * r, z + Math.sin(b) * r) - h)); if (R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 14)) continue; if (!best || w < best.w) best = { x, z, w }; }
    window.__fire = t; window.__at = best; R.step(3, 1 / 30); return { tier: t.tier, w: best && best.w, town: { x: t.x, z: t.z } };
  });
});
after(async () => { if (browser) await browser.close(); });

test('you raise a stable on your land: one stall at first, a second and a third as you rise in the world and pay', { timeout: 120000 }, async () => {
  assert.ok(T && T.tier === 2 && T.w < 2, 'a realm at the Hearth with level ground: ' + J(T));
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, at = window.__at, out = {}, it = E('WORK').find(w => w.id === 'stable'); if (!it) return { none: true };
    out.shown = E('WSEC').work.some(g => g[1].includes('stable')); out.icon = !!E('ICONS').stable;
    // placed as a player does: standing off it, looking at it, with what it costs in hand
    S.know(1, 0); for (const k in it.cost) R.give(k, it.cost[k]); const had = Object.keys(it.cost).map(k => E('inv')[k]); let ok = null;
    for (let k = 0; k < 24 && !window.__st; k++) { const a = k / 24 * 6.283, d = E('footR')('stable') * 0.75 + 1.6; S.go(at.x - Math.sin(a) * d, at.z - Math.cos(a) * d); R.cam.yaw = a; P.build = 'stable'; const p = R.placementSpot('stable'); ok = p.why; if (!p.ok) continue; R.tryPlace('stable'); window.__st = R.structs.find(s => s.type === 'stable'); }
    P.build = null; const s = window.__st; if (!s) return Object.assign(out, { why: ok });
    out.paid = Object.keys(it.cost).every((k, i) => E('inv')[k] === had[i] - it.cost[k]); R.step(3, 1 / 30);
    out.lvl = E('stalls')(s); out.model = !!s.group; out.mine = s.owner === E('MY_ID'); out.cap = E('horseCap')(E('MY_ID'));
    const lock = () => { const e = E('stallNext')(s); return e && { st: e.st, c: e.c, need: !!e.need }; };
    out.first = lock(); S.know(30, 0); out.level = lock(); S.know(30, 5); const c = lock(); for (const k in c.c) E('inv')[k] = 0; out.poor = lock(); S.rich(); out.can = lock();
    const w0 = E('inv').wood; E('stableUp')(s); out.two = E('stalls')(s); out.cost = w0 - E('inv').wood === c.c.wood; const e3 = lock(); E('stableUp')(s); out.three = E('stalls')(s); out.dearer = e3.c.wood > c.c.wood || e3.c.coins > c.c.coins; out.last = lock(); out.cap3 = E('horseCap')(E('MY_ID'));
    // the walls hold you: behind it, walking at it, you stay outside
    const q = E('stallSpot')(s, 1), bx = -Math.sin(q.face), bz = -Math.cos(q.face); S.go(q.x + bx * 5, q.z + bz * 5); R.cam.yaw = Math.atan2(-bx, -bz); E('keys').KeyW = true; R.step(90, 1 / 30); S.stop(); out.back = +((P.x - q.x) * bx + (P.z - q.z) * bz).toFixed(2);
    return out; });
  assert.ok(!r.none, 'a stable is among the buildings you can raise'); assert.ok(r.lvl, 'it was raised: ' + J(r));
  assert.ok(r.shown && r.icon && r.paid && r.model && r.mine, 'shown among the buildings, paid for, drawn and yours: ' + J(r));
  assert.deepEqual([r.lvl, r.cap, r.two, r.three, r.cap3], [1, 1, 2, 3, 3], 'stalls, and horses you may own');
  assert.ok(r.first.st === 'lock' && r.first.need && r.poor.st === 'dear' && r.can.st === 'can' && r.last === null, 'locked with what it asks, too dear, then to be had, and none after the third: ' + J(r));
  assert.ok(r.cost && r.dearer, 'each stall is paid for and the third costs more: ' + J(r)); assert.ok(r.back > 1.2, 'you do not walk through its back wall: ' + r.back);
});

test('nothing in it is a bare block or floats, sinks or cuts through anything else, on level ground and on a slope', { timeout: 400000 }, async () => {
  let b2, bad = [];
  try {
    const o = await openBuilt({ list: [['one', 'stable', { lvl: 1 }], ['two', 'stable', { lvl: 2 }], ['three', 'stable', { lvl: 3 }]], lot: 30 }); b2 = o.browser; bad = o.errors;
    const r = await o.page.evaluate(() => { const B = __B; return { plain: B.plain(), cuts: B.cuts(), behind: B.behind(['one', 'three']), cost: B.cost ? B.cost() : null, n: Object.values(B.s).filter(s => s.type === 'stable' && s.group.children.length).length, cols: Object.values(B.s).map(s => (s.cols || []).length), tall: B.cap.three.length }; });
    assert.ok(r.n === 3 && r.tall > 60 && r.cols.every(c => c >= 6), 'three stables, made of many parts, with walls that hold: ' + J([r.n, r.tall, r.cols]));
    assert.deepEqual(r.plain.out, {}, 'plain shapes'); assert.deepEqual(r.cuts.out, [], 'cuts'); assert.deepEqual(r.behind.out, [], 'backs of things seen');
    if (r.cost) assert.deepEqual([r.cost.slow, r.cost.heavy, r.cost.calls, r.cost.kept], [[], [], [], []], 'ms, triangles, pieces drawn, shapes kept: ' + J(r.cost));
    const s = await o.page.evaluate(() => __B.slope(['one', 'three']));
    assert.ok(s.slopes.length && s.posts > 10, 'a slope with posts on it ' + J([s.slopes, s.posts])); assert.deepEqual(s.air, [], 'posts in the air');
    // no two faces in one plane, closer than 5 mm, facing the same way (the haystack beside the smaller ones is the game's own, edits177: in one of its kinds two straws at the tip do)
    const f = await o.page.evaluate(() => { const B = __B, out = []; for (const k of ['one', 'three']) { const L = []; B.tris(B.s[k], (t, i, A, m) => { const a = t[1].clone().sub(t[0]), b = t[2].clone().sub(t[0]), n = a.cross(b), ar = n.length() / 2; if (ar < 0.004 || m.material.transparent) return; n.normalize(); const c = t[0].clone().add(t[1]).add(t[2]).multiplyScalar(1 / 3); if (k === 'one' && Math.hypot(c.x - 5.05, c.z + 1.7) < 1.6) return; L.push({ n: n.clone(), d: n.dot(t[0]), c, t: t.map(v => v.clone()) }); });
      const G = new Map(), key = q => [Math.round(q.n.x * 20), Math.round(q.n.y * 20), Math.round(q.n.z * 20), Math.round(q.d * 40)].join(); for (const q of L) { const e = key(q); (G.get(e) || G.set(e, []).get(e)).push(q); }
      const inT = (p, q) => { const [a, b, c] = q.t, s = (u, v) => v.clone().sub(u).cross(p.clone().sub(u)).dot(q.n); return s(a, b) > 1e-4 && s(b, c) > 1e-4 && s(c, a) > 1e-4; };
      for (const Q of G.values()) for (let i = 0; i < Q.length && out.length < 12; i++) for (let j = 0; j < Q.length; j++) if (i !== j && Q[i].n.dot(Q[j].n) > 0.999 && Math.abs(Q[j].n.dot(Q[i].c) - Q[j].d) < 0.0045 && inT(Q[i].c, Q[j])) { out.push(k + ' at ' + Q[i].c.toArray().map(v => v.toFixed(2)).join(',') + ' facing ' + Q[i].n.toArray().map(v => v.toFixed(1)).join(',')); break; } } return out; });
    assert.deepEqual(f, [], 'two faces on one level');
  } finally { if (b2) await b2.close(); }
  assert.deepEqual(bad, [], 'errors');
});

test('a horse you tame and get off at your stable takes a stall of its own; when each is taken you can own no more', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, s = window.__st, out = { stood: [], home: [] }; if (!s) return null; S.rich();
    window.__hs = [];
    for (let k = 0; k < 3; k++) {
      const q = E('stallSpot')(s, 1), ox = Math.sin(q.face), oz = Math.cos(q.face), g = S.tame(q.fx + ox * 16, q.fz + oz * 16 + k); if (!P.riding) return Object.assign(out, { k, tame: g.a });
      if (!k) { const h = E('horseRec')(g.m); out.name = h.n !== undefined && E('horseName')(g.m); out.wild = E('stallOf')(g.m); }
      S.go(q.fx + ox * 3, q.fz + oz * 3); S.off(); S.go(q.fx + ox * 9 + 4, q.fz + oz * 9); let most = 0, px = g.m.x, pz = g.m.z;
      for (let i = 0; i < 1500; i++) { R.step(1, 1 / 30); most = Math.max(most, Math.hypot(g.m.x - px, g.m.z - pz)); px = g.m.x; pz = g.m.z; if (i % 30 === 0 && E('horseIn')(g.m)) break; }
      const i = E('horseRec')(g.m).i, w = E('stallSpot')(s, i); out.home.push(i); out.stood.push([+Math.hypot(g.m.x - w.x, g.m.z - w.z).toFixed(2), +Math.abs(Math.atan2(Math.sin(g.m.face - w.face), Math.cos(g.m.face - w.face))).toFixed(2), +most.toFixed(2)]); window.__hs.push(g.m.id);
    }
    out.names = new Set(__hs.map(id => E('horseName')(S.mob(id)))).size; out.mine = E('horsesOf')(E('MY_ID')).length;
    // a fourth: it is not yours to tame
    const q = E('stallSpot')(s, 1), x = q.fx + Math.sin(q.face) * 30, z = q.fz + Math.cos(q.face) * 30; const g = S.tame(x, z); out.fourth = { a: g.a, riding: !!P.riding, tamed: !!g.m.tamed }; g.m.dead = true; R.scene.remove(g.m.rig.g);
    // standing before a stall you ride the horse in it, outside its bars at once
    const w = E('stallSpot')(s, 0); S.go(w.fx, w.fz); R.step(2, 1 / 30); const a = S.act(/Ride/); out.offered = !!(a && a.ok); if (a) a.run(); out.on = P.riding && P.riding.id === __hs[out.home.indexOf(0)]; R.step(3, 1 / 30); out.out = +((P.x - w.x) * Math.sin(w.face) + (P.z - w.z) * Math.cos(w.face)).toFixed(2); S.off(); R.step(600, 1 / 30); return out; });
  assert.ok(r, 'the stable of the first check'); assert.ok(r.mine === 3, 'three horses are yours: ' + J(r));
  assert.deepEqual([...r.home].sort(), [0, 1, 2], 'each has a stall of its own'); assert.ok(r.name && r.names === 3, 'each has a name of its own: ' + J([r.name, r.names]));
  for (const [d, a, m] of r.stood) assert.ok(d < 0.35 && a < 0.25 && m < 0.6, 'it walks in and stands in its stall looking out (off, turned, longest step): ' + J(r.stood));
  assert.ok(!r.fourth.riding && !r.fourth.tamed && r.fourth.a && !r.fourth.a.ok, 'a fourth cannot be tamed: ' + J(r.fourth));
  assert.ok(r.offered && r.on && r.out > 2, 'at the bars you are offered to ride it, and sit on it outside: ' + J(r));
});

test('at the stable its page shows six kinds of level: each asks for your level or your step, then for its price, and is kept', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, E = __E, S = __S, s = window.__st; if (!s || !window.__hs) return null; const out = {}, m = S.mob(__hs[0]), inv = E('inv');
    out.kinds = E('HUP').map(k => [k.id, k.max]); S.know(1, 0); const at = E('stableDesk')(s); S.go(at.x, at.z); R.cam.yaw = Math.atan2(s.x - at.x, s.z - at.z); R.step(2, 1 / 30);
    const a = E('getActions')().find(a => /[Ss]table/.test(a.label)); out.offered = !!(a && a.ok); if (a) a.run(); const box = document.getElementById('stable'); out.open = !!box && !box.hidden && E('anyOverlay')();
    const cards = () => [...box.querySelectorAll('[data-hup]')]; const pick = [...box.querySelectorAll('[data-horse]')]; out.tiles = pick.length; if (pick[0]) pick.find(b => +b.dataset.horse === m.id).click(); out.cards = cards().length;
    out.words = box.innerText.split(/\s+/).filter(Boolean).length;
    const st = () => Object.fromEntries(E('HUP').map(k => { const e = E('horseNext')(m, k.id); return [k.id, e.st]; })); out.low = st(); out.gate = E('HUP').map(k => E('horseNext')(m, k.id)).filter(e => e.st === 'lock').every(e => e.need);
    S.know(40, 6); for (const k in inv) inv[k] = 0; out.poor = st(); S.rich(); E('stableDraw')(); out.can = st();
    // one bought by its card's button: paid for, and the horse has it
    const c = E('horseNext')(m, 'speed').c, had = Object.fromEntries(Object.keys(c).map(k => [k, inv[k]])); const btn = cards().find(e => e.dataset.hup === 'speed'); (btn && (btn.querySelector('button') || btn)).click(); out.speed = E('horseLv')(m, 'speed'); out.paid = Object.keys(c).every(k => inv[k] === had[k] - c[k]);
    // every level of every kind: the price rises, the last one is the last
    out.rise = E('HUP').map(k => { const p = []; let n = 0; while (n++ < 12) { S.rich(); const e = E('horseNext')(m, k.id); if (e.st !== 'can') break; p.push(Object.keys(e.c).reduce((a, q) => a + e.c[q] * (E('VALUE')[q] || 1), 0)); E('horseUp')(m, k.id); } return [k.id, E('horseLv')(m, k.id) === k.max, p.every((v, i) => !i || v > p[i - 1]), E('horseNext')(m, k.id).st]; });
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); out.closed = box.hidden; const o = S.mob(__hs[1]); out.other = E('HUP').map(k => E('horseLv')(o, k.id)); return out; });
  assert.ok(r, 'the horses of the check before'); assert.deepEqual(r.kinds, [['swim', 3], ['jump', 4], ['speed', 5], ['health', 5], ['armour', 3], ['bond', 3]]);
  assert.ok(r.offered && r.open && r.tiles === 3 && r.cards === 6, 'its page opens with three horses and six cards: ' + J(r)); assert.ok(r.words < 75, 'few words on it: ' + r.words);
  assert.ok(Object.values(r.low).includes('lock') && r.gate, 'some are locked, and say what they ask: ' + J(r.low)); assert.ok(Object.values(r.poor).every(v => v === 'dear') && Object.values(r.can).every(v => v === 'can'), 'too dear, then to be had: ' + J([r.poor, r.can]));
  assert.ok(r.speed === 1 && r.paid, 'bought and paid: ' + J(r)); for (const e of r.rise) assert.deepEqual(e.slice(1), [true, true, 'off'], e[0] + ' rises to its last level, each dearer than the one before');
  assert.ok(r.closed && r.other.every(v => v === 0), 'Escape closes it; another horse has none of it: ' + J(r.other));
});

test('in the saddle you feel them: a faster gallop, a higher leap with the horse under you, and water as deep as it has learnt', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, g = R.groundAt, out = { run: [], leap: [], sit: [], wade: [], swim: [], bed: [] }; if (!window.__hs) return null; const m = S.mob(__hs[0]), K = E('keys');
    const on = (x, z) => { if (P.riding) S.off(); S.go(x, z); m.x = x + 1; m.z = z; m.lv = null; R.step(1, 1 / 30); E('mountHorse')(m); S.go(x, z); };
    // the most level stretch of 70 m near the start
    let L = null; for (let k = 0; k < 900; k++) { const x = R.spawn.x + Math.cos(k * 2.4) * (20 + k * 0.25), z = R.spawn.z + Math.sin(k * 2.4) * (20 + k * 0.25), a = k * 0.7, h = g(x, z); if (h < 1) continue; let w = 0; for (let d = 0; d <= 80 && w < 9; d += 4) { const X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; w = Math.max(w, R.slopeAt(X, Z) + (E('objsNear')(X, Z, 3).some(o => E('OBJ')[o.t].col > 0) ? 9 : 0)); } if (!L || w < L.w) L = { x, z, a, w }; } out.level = +L.w.toFixed(2);
    for (const n of [0, 5]) { on(L.x, L.z); S.all([0, 0, n]); R.cam.yaw = L.a; K.KeyW = K.ShiftLeft = true; R.step(45, 1 / 30); const x = P.x, z = P.z; R.step(60, 1 / 30); out.run.push(+(Math.hypot(P.x - x, P.z - z) / 2).toFixed(2)); S.stop(); }
    for (const n of [0, 1, 2, 3, 4]) { on(L.x, L.z); S.all([0, n]); R.step(20, 1 / 30); const y0 = P.y; let top = 0, off = 0; K.Space = true; for (let i = 0; i < 70; i++) { R.step(1, 1 / 30); if (i > 1) K.Space = false; top = Math.max(top, P.y - y0); off = Math.max(off, Math.abs(m.y - P.y)); } S.stop(); out.leap.push(+top.toFixed(2)); out.sit.push(+off.toFixed(2)); }
    // deep water and the bank it is entered from, with 14 m of it ahead
    let W = null; for (let r = 60; r < 420 && !W; r += 5) for (let a = 0; a < 6.28 && !W; a += 0.03) { const x = R.spawn.x + Math.cos(a) * r, z = R.spawn.z + Math.sin(a) * r; if (g(x, z) > -2) continue; for (let b = 0; b < 6.28; b += 0.5) { let d = 0; while (d < 40 && g(x - Math.sin(b) * d, z - Math.cos(b) * d) < 0.4) d++; let deep = 0; while (deep < 12 && g(x + Math.sin(b) * deep, z + Math.cos(b) * deep) < -1.9) deep++; const bx = x - Math.sin(b) * (d + 3), bz = z - Math.cos(b) * (d + 3); if (d < 30 && deep >= 8 && g(bx, bz) > 0.3 && g(bx, bz) < 3 && R.slopeAt(bx, bz) < 0.5) { W = { x: bx, z: bz, a: b, d }; break; } } }
    out.water = !!W; if (!W) return out;
    for (const n of [0, 1, 2, 3]) { on(W.x, W.z); S.all([n]); R.cam.yaw = W.a; let deep = 0, low = 9; const t0 = [P.x, P.z]; K.KeyW = true; let wet = 0, sx = 0, sz = 0, far = 0; for (let i = 0; i < 700; i++) { R.step(1, 1 / 30); if (!P.riding) break; const b = -g(P.x, P.z); deep = Math.max(deep, b); if (b > 1.5) { if (!wet) { sx = P.x; sz = P.z; } wet++; far = Math.hypot(P.x - sx, P.z - sz); low = Math.min(low, m.y); } if (wet > 40) break; }
      S.stop(); out.wade.push([!!P.riding, +deep.toFixed(2)]); out.swim.push(wet ? +(far / wet * 30).toFixed(2) : 0); out.bed.push(low === 9 ? null : +low.toFixed(2)); }
    S.off(); return out; });
  assert.ok(r, 'the horses of the checks before'); assert.ok(r.run[0] > 14 && r.run[1] > r.run[0] * 1.18 && r.run[1] < r.run[0] * 1.4, 'its gallop, untrained and at the last level (m/s): ' + J(r));
  for (let i = 1; i < 5; i++) assert.ok(r.leap[i] > r.leap[i - 1] + 0.15, 'each level leaps higher: ' + J(r.leap)); assert.ok(r.leap[4] > 2.4 && r.leap[4] < 3.4, 'the last one ' + r.leap[4]); assert.ok(r.sit.every(v => v < 0.12), 'the horse leaps with you: ' + J(r.sit));
  assert.ok(r.water, 'a river near the start'); assert.deepEqual(r.wade.map(w => w[0]), [true, true, true, true], 'you stay in the saddle: ' + J(r.wade));
  assert.ok(r.wade[0][1] < 0.95 && r.wade[1][1] > 1 && r.wade[1][1] < 1.45, 'untrained it stops at its knees, then at its chest: ' + J(r.wade)); assert.ok(r.wade[2][1] > 1.6 && r.swim[2] > 2 && r.swim[3] > r.swim[2] * 1.5, 'then it swims, slowly, then well: ' + J([r.wade, r.swim]));
  assert.ok(r.bed[2] > -1.5 && r.bed[3] > -1.5, 'swimming, its back is at the water’s face, not on the river’s bed: ' + J(r.bed));
});

test('a blow to you in the saddle falls on the horse too; its armour takes a share and is seen on it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, out = { hp: [], you: [], horse: [], tris: [], late: [], tack: [] }; if (!window.__hs) return null; const m = S.mob(__hs[0]); if (P.riding) S.off(); S.go(R.spawn.x, R.spawn.z); m.x = P.x + 1; m.z = P.z; m.lv = null; E('mountHorse')(m); window.__noDraw = false;
    for (const n of [0, 5]) { S.all([0, 0, 0, n]); out.hp.push(m.maxHp); }
    P.hp = 100; const foot = (() => { const h = P.riding; P.riding = null; P.hurt = 0; const a = P.hp; R.hurtPlayer(20, 'test', { kind: 'test' }); P.riding = h; return a - P.hp; })();
    for (const n of [0, 1, 2, 3]) { S.all([0, 0, 0, 5, n]); m.hp = m.maxHp; P.hp = 100; P.hurt = 0; const h0 = m.hp; R.hurtPlayer(20, 'test', { kind: 'test' }); out.you.push(+((100 - P.hp) / foot).toFixed(2)); out.horse.push(+(h0 - m.hp).toFixed(1));
      const tris = () => { const B = m.rig.bard; let t = 0; if (B && B.visible !== false) B.traverse(o => { if (o.isMesh && o.visible) t += o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3; }); return t; };
      let f = 0; __pump(8, 33); while (n && !tris() && f < 200) { __pump(1, 33); f++; } out.tris.push(tris()); out.late.push(f + 8); }
    // its saddle hangs on the pegs while it stands in its own box, unless it stands there in armour
    { const s = window.__st, h = E('horseRec')(m), w = E('stallSpot')(s, h.i); S.off(); S.go(w.fx, w.fz); S.h = m; for (const [n, away] of [[0, 0], [1, 0], [0, 6]]) { S.all([0, 0, 0, 5, n]); m.lv = null; m.stayT = 9; m.x = w.x + Math.sin(w.face) * away; m.z = w.z + Math.cos(w.face) * away; m.face = w.face; __pump(2, 5); out.tack.push([E('horseIn')(m), m.rig.tk]); } S.go(R.spawn.x, R.spawn.z); m.x = P.x + 1; m.z = P.z; m.lv = null; E('mountHorse')(m); S.all([0, 0, 0, 5, 3]); }
    window.__noDraw = true; const f0 = P.hp = 100; R.hurtPlayer(20, 'You fell to your death.', { kind: 'fall', fall: 9 }); out.fall = +((f0 - P.hp) / foot).toFixed(2);
    // struck down under you: you are thrown, not killed
    P.hp = 100; m.hp = 1; R.hurtPlayer(20, 'test', { kind: 'test' }); R.step(2, 1 / 30); out.thrown = !P.riding && P.alive && (m.dead || !S.mob(m.id)); window.__hs[0] = null; return out; });
  assert.ok(r, 'the horses of the checks before'); assert.ok(r.hp[0] === 60 && r.hp[1] >= 200, 'its health, untrained and at the last level: ' + J(r.hp)); assert.ok(r.you.every(v => v > 0.4 && v < 0.85) && r.fall > 0.95, 'the horse takes a share of a blow, not of a fall: ' + J([r.you, r.fall]));
  for (let i = 1; i < 4; i++) assert.ok(r.horse[i] < r.horse[i - 1] - 0.5, 'each armour takes more off a blow: ' + J(r.horse)); assert.equal(r.tris[0], 0, 'none is drawn on a bare horse'); assert.ok(r.tris[1] > 100 && r.tris[2] > 100 && r.tris[3] > 200, 'leather, mail and plate are shapes on the horse: ' + J(r.tris)); assert.ok(r.late.every(f => f <= 240), 'seen on it soon, the first time each is made (it is made in slices of a millisecond, a frame each; 40 to 60 frames alone, up to 160 beside other pages): ' + J(r.late));
  assert.deepEqual(r.tack, [[true, 0], [true, 1], [false, 1]], 'bare in its box, saddled there only under armour, and saddled outside: ' + J(r.tack)); assert.ok(r.thrown, 'a horse that dies under you throws you');
});

test('left behind, a horse wanders off; taught, it walks home within half an hour, then stays near you, then comes when called', { timeout: 500000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, s = window.__st, g = R.groundAt, out = {}; if (!s || !window.__hs) return null; const m = S.mob(__hs[1]), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), w = E('stallSpot')(s, E('horseRec')(m).i); if (P.riding) S.off();
    E('HTHIEF').every = 1e12;   // (no thief by chance while its walk is measured)
    // a place 150 to 230 m from the stable that a horse can walk home from
    let A = null; for (let k = 0; k < 400 && !A; k++) { const a = k * 2.4, d = 150 + (k % 9) * 10, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (g(x, z) < 1 || R.slopeAt(x, z) > 0.35 || E('cityOf')(x, z, 12)) continue; const p = E('armyPath')(x, z, w.fx, w.fz); if (p && p.length > 1) A = { x, z }; } out.place = !!A; if (!A) return out;
    const leave = n => { S.h = m; S.all([0, 0, 0, 0, 0, n]); if (P.riding) S.off(); S.go(A.x, A.z); m.x = A.x + 1; m.z = A.z; m.lv = null; E('mountHorse')(m); R.step(5, 1 / 30); S.off(); if (P.riding) (out.stuck = out.stuck || []).push([n, P.alive, P.hp, E('getActions')().map(a => a.label)]); R.step(30, 1 / 30); out.stay = +dist(m, A).toFixed(1); out.k = [!!m.dead, m.lv && m.lv.k]; };
    const away = { x: A.x + (A.x - s.x) * 0.9, z: A.z + (A.z - s.z) * 0.9 };
    // no level: with you near it stays; you gone, it is somewhere else a few minutes later, and not at home
    leave(0); R.step(900, 1 / 30); out.near0 = +dist(m, A).toFixed(1); S.go(away.x, away.z); for (let i = 0; i < 90; i++) { S.fit(); R.step(60, 1 / 15); } out.roam = +dist(m, A).toFixed(1); out.lost = +dist(m, w).toFixed(1);
    // level 1: home, at a walk, in its own stall, in under half an hour
    leave(1); S.go(away.x, away.z); let t = 0, fast = 0, x = m.x, z = m.z; const t0 = performance.now(); while (t < 1800 && !E('horseIn')(m) && performance.now() - t0 < 150000) { S.fit(); R.step(15, 1 / 15); t++; fast = Math.max(fast, dist(m, { x, z })); x = m.x; z = m.z; } out.home = [t, +dist(m, w).toFixed(2), +fast.toFixed(2), E('horseIn')(m), m.lv && m.lv.k, !!m.dead];
    // level 2: you walk 130 m; it is never far, and never on your heels
    leave(2); let worst = 0, least = 99; const dx = (s.x - A.x) / dist(s, A), dz = (s.z - A.z) / dist(s, A); for (let i = 0; i < 130; i++) { const X = P.x + dx * 1, Z = P.z + dz * 1; if (g(X, Z) > 0.4) S.go(X, Z); R.step(8, 1 / 30); if (i > 20) { worst = Math.max(worst, dist(m, P)); } } R.step(240, 1 / 30); out.by = [+worst.toFixed(1), +dist(m, P).toFixed(1)];
    // level 3: 120 m off, out of the saddle and gone from its side, it comes when called
    leave(3); m.lv = null; m.x = A.x; m.z = A.z; S.go(A.x + dx * 120, A.z + dz * 120); const c0 = dist(m, P); out.called = E('horseCall')(); let q = 0; while (q < 60 && dist(m, P) > 6) { R.step(30, 1 / 30); q++; } out.call = [+c0.toFixed(0), q, +dist(m, P).toFixed(1)]; leave(0); out.deaf = E('horseCall')(); return out; });
  assert.ok(r && r.place, 'a horse and a place to leave it: ' + J(r)); assert.ok(r.near0 < 9, 'with you near it stays where you got off: ' + r.near0); assert.ok(r.roam > 20 && r.lost > 25, 'untaught and left alone it wanders off: ' + J([r.roam, r.lost]));
  assert.ok(r.home[3] && r.home[0] < 1800 && r.home[1] < 0.5, 'taught, it is back in its stall (seconds, off): ' + J([r.home, r.stuck])); assert.ok(r.home[2] < 5.5, 'it walks there, no faster than a trot: ' + r.home[2]);
  assert.ok(r.by[0] < 30 && r.by[1] < 18, 'it stays near you as you walk (farthest, at the end): ' + J(r.by)); assert.ok(r.called && r.call[2] <= 6 && r.call[1] < 45, 'it comes when called (from, seconds, to): ' + J(r.call)); assert.equal(r.deaf, false, 'an untaught horse does not hear you');
});

test('a thief may lead off a horse left alone, and you can win it back; never from its stall or your side; its stall keeps most of what it knew', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, s = window.__st, out = {}; if (!s || !window.__hs) return null; const m = S.mob(__hs[2]), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), O = E('horseOpen'); if (P.riding) S.off(); S.go(s.x, s.z + 200); out.install = [E('horseIn')(m), O(m, 'x')];
    let A = null; for (let k = 0; k < 400 && !A; k++) { const a = k * 2.4, d = 120 + (k % 9) * 10, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (R.groundAt(x, z) > 1 && R.slopeAt(x, z) < 0.3 && !E('cityOf')(x, z, 30)) A = { x, z }; }
    E('HTHIEF').every = 1e12; const lv = [1, 3, 4, 2, 0, 1]; const leave = () => { S.h = m; S.all(lv); m.x = A.x; m.z = A.z; m.lv = null; S.go(A.x + 1, A.z); E('mountHorse')(m); R.step(4, 1 / 30); S.off(); R.step(10, 1 / 30); };
    leave(); out.byme = O(m, 'x'); const far = { x: A.x + (A.x - s.x) * 0.5, z: A.z + (A.z - s.z) * 0.5 }; S.go(far.x, far.z); R.step(5, 1 / 30); out.alone = O(m, 'x'); out.mine = O(m, E('MY_ID'));
    // the thief: a man who walks up, takes it by the bridle and goes; you catch up with him and it is yours again
    let th = E('thiefSend')(m); out.thief = !!th && dist(th, m) > 15; let t = 0; while (t < 90 && !m.thf) { R.step(15, 1 / 15); t++; } out.taken = !!m.thf; const x = m.x, z = m.z; R.step(150, 1 / 15); out.led = [+Math.hypot(m.x - x, m.z - z).toFixed(1), +dist(m, th).toFixed(1)];
    S.go(th.x + 5, th.z); R.step(20, 1 / 30); out.back = !m.thf && !m.dead && m.owner === E('MY_ID'); if (!th.dead) E('killMob')(th, false); S.go(m.x + 1.5, m.z); R.step(2, 1 / 30); const a = S.act(/Ride/); out.ride = !!(a && a.ok);
    // not caught: it is gone, and the next horse put in its stall starts with most of what it knew
    leave(); S.go(far.x, far.z); const i = E('horseRec')(m).i; th = E('thiefSend')(m); t = 0; while (t < 90 && !m.thf) { R.step(15, 1 / 15); t++; } S.go(s.x + (s.x - A.x) * 2, s.z + (s.z - A.z) * 2); t = 0; while (t < 400 && !m.dead) { R.step(15, 1 / 15); t++; } out.gone = [!!m.dead, t, !S.mob(m.id)]; out.free = !E('horsesOf')(E('MY_ID')).includes(m); out.kept = (s.mem || [])[i] || null;
    S.rich(); const had = JSON.parse(JSON.stringify(s.mem)), q = E('stallSpot')(s, i), n = S.tame(q.fx + Math.sin(q.face) * 14, q.fz + Math.cos(q.face) * 14).m; S.go(q.fx + Math.sin(q.face) * 2, q.fz + Math.cos(q.face) * 2); S.off(); R.step(1200, 1 / 30); out.next = [E('horseRec')(n).s === s.id, E('horseRec')(n).l.slice()]; out.want = (had[E('horseRec')(n).i] || [0, 0, 0, 0, 0, 0]).map(v => Math.max(0, v - 1)); window.__hs[2] = n.id; return out; });
  assert.ok(r, 'the horses of the checks before'); assert.deepEqual(r.install, [true, false], 'one in its stall is safe'); assert.deepEqual([r.byme, r.alone, r.mine], [false, true, false], 'by your side it is safe, left alone it is not, and you do not steal your own');
  assert.ok(r.thief && r.taken && r.led[0] > 6 && r.led[1] < 5, 'a thief walks up and leads it away: ' + J(r)); assert.ok(r.back && r.ride, 'you catch up, and ride it again: ' + J(r)); assert.ok(r.gone[0] && r.gone[2] && r.free, 'not caught, it is gone: ' + J(r));
  assert.deepEqual(r.kept, [1, 3, 4, 2, 0, 1], 'its stall keeps what it knew'); assert.deepEqual(r.next, [true, r.want], 'the next one in a box starts one level lower in each than the last one there'); assert.ok(r.want.some(v => v > 0));
});

test('one E: looked at, the slate opens the page and a horse in its box is ridden; held on nothing, E calls a horse that has learnt to come', { timeout: 200000 }, async t => {
  if (!await page.evaluate(() => __E("typeof AIM!=='undefined'"))) return t.skip('a build without the one E button (edits187)');
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, s = window.__st, A = E('AIM'), $ = id => document.getElementById(id), out = {}; A.near = false; S.stop(); if (P.riding) E('dismount()');
    const key = (n, c) => window.dispatchEvent(new KeyboardEvent(n, { code: c, key: c, bubbles: true, cancelable: true })), pump = n => { S.fit(); __pump(n, 16.7); }, tap = c => { key('keydown', c); pump(1); key('keyup', c); pump(2); };
    const eyes = on => { const C = E('CAMV'); C.fp = !!on; C.always = false; R.cam.dist = on ? 0.01 : 6; pump(50); }, look = (x, y, z) => { const dx = x - P.x, dz = z - P.z; R.cam.yaw = Math.atan2(dx, dz); R.cam.pitch = Math.atan2(P.y + 1.82 - y, Math.hypot(dx, dz)) + 0.35; pump(12); };
    const line = () => { const e = $('aim'); return !e || e.hidden ? '' : e.innerText.replace(/\s+/g, ' ').trim(); }, m = S.mob(__hs.find(id => { const m = S.mob(id); return m && E('horseIn')(m); })), D = E('stableDesk')(s), q = m && E('stallSpot')(s, E('horseRec')(m).i); if (!m) return { none: true };
    for (const how of ['own', 'behind']) { eyes(how === 'own'); const o = out[how] = {};
      S.go(D.x, D.z); pump(3); look(s.desk.x, (s.desk.y0 + s.desk.y1) / 2, s.desk.z); o.slate = line(); tap('KeyE'); o.page = !$('stable').hidden; tap('Tab'); o.shut = $('stable').hidden;
      look(P.x * 2 - s.desk.x, P.y + 1.6, P.z * 2 - s.desk.z); o.away = line();
      S.go(q.fx, q.fz); pump(3); look(m.x + Math.sin(m.face) * 0.8, m.y + 1.2, m.z + Math.cos(m.face) * 0.8); o.horse = line(); if (how === 'own') out.name = [$('target').textContent, E('horseName')(m)]; if (how === 'behind') { tap('KeyE'); o.on = P.riding === m; if (P.riding) E('dismount()'); } }
    // E on nothing: a tap does nothing, held it calls
    E('horseRec')(m).l[5] = 3; const O = [Math.sin(s.ry || 0), Math.cos(s.ry || 0)]; S.go(q.fx + O[0] * 40, q.fz + O[1] * 40); m.x = P.x + O[0] * 50; m.z = P.z + O[1] * 50; m.lv = null; m.ridden = false; pump(20); R.cam.pitch = -0.4; pump(12); out.nothing = line(); const k = () => m.lv && m.lv.k;
    tap('KeyE'); pump(40); out.tap = k() === 'come'; key('keydown', 'KeyE'); pump(45); out.held = k(); key('keyup', 'KeyE'); E('horseRec')(m).l[5] = 0; A.near = true; pump(2);
    m.x = q.fx + O[0] * 3; m.z = q.fz + O[1] * 3; m.lv = null; S.go(q.fx + O[0] * 9 + 4, q.fz + O[1] * 9); for (let i = 0; i < 1500 && !E('horseIn')(m); i++) R.step(1, 1 / 30); out.back = E('horseIn')(m); return out; });
  assert.deepEqual(r.own, { slate: 'E Stable', page: true, shut: true, away: '', horse: 'E Ride' }, 'out of your own eyes: ' + J(r)); assert.deepEqual(r.behind, { slate: 'E Stable', page: true, shut: true, away: '', horse: 'E Ride', on: true }, 'from behind: ' + J(r));
  assert.equal(r.name[0], r.name[1], 'it is called by its name'); assert.deepEqual([r.nothing, r.tap, r.held], ['', false, 'come'], 'E on nothing: ' + J(r)); assert.ok(r.back, 'and back in its box');
});

test('a saved world has your horses, their names, levels and stalls; a world saved before the stables loads as it was; no errors', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, s = window.__st, out = {}; if (!s || !window.__hs) return null; if (P.riding) S.off(); S.go(s.x, s.z + 14); S.h = S.mob(__hs[1]); S.all([1, 2, 3, 4, 2, 1]); R.step(30, 1 / 30);
    const sig = () => E('horsesOf')(E('MY_ID')).map(m => { const h = E('horseRec')(m); return [E('horseName')(m), h.l.join(''), h.s, h.i, m.coat, h.w].join(); }).sort(); const a = sig(), b0 = E('mobs').filter(m => m.kind === 'horse' && m.tamed).length;
    const d = JSON.parse(JSON.stringify(R.serialize())); R.loadGame(d); const s1 = R.structs.find(q => q.type === 'stable'); out.same = [a, sig()]; out.lvl = s1 && E('stalls')(s1); const home = () => E('horsesOf')(E('MY_ID')).filter(m => E('horseIn')(m)).length; E('horsesOf')(E('MY_ID')).forEach((m, i) => { if (!E('horseIn')(m)) Object.assign(m, { x: s1.x - 3 + i * 3, z: s1.z + 8, y: R.groundAt(s1.x - 3 + i * 3, s1.z + 8), lv: null }); });   // (one that stands by you, or is on its way from far off, stays or walks on: each starts before the stable)
    for (let i = 0; i < 120 && home() < a.length; i++) { S.fit(); R.step(30, 1 / 30); } out.in = home();
    // as it was saved before there were stables: tamed horses of yours, no more is known of them
    const o = JSON.parse(JSON.stringify(d)); o.structs = o.structs.filter(q => q.type !== 'stable'); for (const m of o.mobs) if (m.kind === 'horse') for (const k in m) if (!['coat', 'tamed', 'owner', 'kind', 'fac', 'x', 'z', 'hp', 'role', 'swayed', 'roll'].includes(k)) delete m[k];
    R.loadGame(o); R.step(60, 1 / 30); const L = E('mobs').filter(m => m.kind === 'horse' && m.tamed && m.owner === E('MY_ID')); out.old = [L.length, b0]; const m = L[0]; S.go(m.x + 1.2, m.z); const q = S.act(/Ride/); if (q) q.run(); out.rides = R.player.riding === m; out.zero = E('horseRec')(m).l.join(''); S.off(); return out; });
  assert.ok(r, 'the stable of the checks before'); assert.ok(r.same[0].length >= 2, 'horses saved: ' + J(r.same)); assert.deepEqual(r.same[1], r.same[0], 'names, levels, stalls, coats and armour'); assert.equal(r.lvl, 3); assert.equal(r.in, r.same[0].length, 'each goes back to its stall');
  assert.equal(r.old[0], r.old[1], 'an old world keeps its horses'); assert.ok(r.rides && r.zero === '000000', 'and you ride them: ' + J(r)); assert.deepEqual(errors, []);
});
