// Rare finds and the places for them (edits189, parts/finds.js). The owner, 29 December: "find a couple assets for really rare trophies and statues and
// cool artwork and stuff that somebody is able to find if they do certain activities, or they stumble across it in the woods, or they do a quest, or they
// find some secret", and "a bedroom that they can customize with their trophies and totems and random things that they find around the world".
// So: twelve works of art, each once a world: some lie in the woods, on a shore, at a ruin, in a great cave, where one can stand and nothing else does;
// the others are won by deeds; one carries them, death does not take them, and in one's own castle they get a place where everybody sees them.
// Run: serve a build, then URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/finds.test.mjs   (SEED=7 for another world)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { CASTLE } from './castlehelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];
const say = L => J(L.slice(0, 8)) + (L.length > 8 ? ' and ' + (L.length - 8) + ' more' : '');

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
  page = await ctx.newPage(); page.setDefaultTimeout(240000);
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(CASTLE);
  await page.evaluate(() => { const K = __K, E = __E; K.F = E('FIN');
    K.dice = (v, f) => { const r = Math.random; Math.random = () => v; try { return f(); } finally { Math.random = r; } };
    // the places of one kind over the land round the start, looked for as the game does, a square at a time
    K.cells = (kind, S, R = 1500) => { const sp = E('spawnPt'), o = []; for (let i = Math.floor((sp.x - R) / S); i <= Math.floor((sp.x + R) / S); i++) for (let j = Math.floor((sp.z - R) / S); j <= Math.floor((sp.z + R) / S); j++) for (let q = 0; q < 40; q++) { K.F.q = 0; const c = E('findCell')(kind, i, j, S); if (c) { o.push(c); break; } const v = K.F.spots.get(E('SEED') + ':' + kind + i + '_' + j); if (!v || v.no) break; } return o; };
    // stand at a place and let the finds near it be looked for and made
    K.go = async (x, y, z, ok) => { K.put(x, y, z); for (let i = 0; i < 400; i++) { K.F.t = 0; E('findTick')(0.6); if (ok()) return true; await new Promise(r => setTimeout(r, 10)); } return false; }; });
});
after(async () => { if (browser) await browser.close(); });

test('twelve works, each with its shape and picture: standing on its foot, hung by its upper edge clear of the wall, small enough for its place', async () => {
  const r = await page.evaluate(async () => { const E = __E, K = __K, F = K.F, D = E('FINDS'); E('findsLoad')(); for (let i = 0; i < 600 && !F.got; i++) await new Promise(r => setTimeout(r, 50)); const L = E('castleLay')(K.of(realmstead.cities[0]).plan), P = Object.values(L).flat().filter(p => p.pl), w = k => Math.min(...P.filter(p => p.pl[0] === k).map(p => Math.min(p.w, k === 'h' ? 9 : p.d)));
    return { got: F.got, own: { p: w('p'), b: w('b') }, pic: [F.col.value.image.width, F.nrm.value.image.width], L: Object.keys(D).map(k => { const g = F.geo[k]; if (!g) return { k }; g.computeBoundingBox(); const b = g.boundingBox, s = D[k].s; return { k, kind: D[k].k, n: D[k].n, lo: [b.min.x * s, b.min.y * s, b.min.z * s], hi: [b.max.x * s, b.max.y * s, b.max.z * s], tris: g.index.count / 3 }; }) }; });
  assert.ok(r.got); assert.equal(r.L.length, 12); const bad = []; let tris = 0; for (const o of r.L) { if (!o.lo) { bad.push(o.k + ' has no shape'); continue; } tris += o.tris; const w = o.hi[0] - o.lo[0], h = o.hi[1] - o.lo[1], d = o.hi[2] - o.lo[2];
    if (o.kind !== 'h') { if (Math.abs(o.lo[1]) > 0.02) bad.push(o.k + ' stands at ' + o.lo[1].toFixed(3)); if (Math.max(w, d) > r.own[o.kind] + 0.12) bad.push(o.k + ' ' + Math.max(w, d).toFixed(2) + ' m on ' + r.own[o.kind]); if (h < 0.4) bad.push(o.k + ' is only ' + h.toFixed(2) + ' m high'); } else if (o.k !== 'estoc' && (Math.abs(o.hi[1]) > 0.02 || o.lo[2] < -0.005)) bad.push(o.k + ' hangs ' + J([o.hi[1], o.lo[2]])); }
  assert.deepEqual(bad, [], say(bad)); assert.ok(new Set(r.L.map(o => o.n)).size === 12); assert.ok(tris < 40000, 'triangles ' + tris); assert.deepEqual(errors, []);
});

test('the wild ones lie where one can stand and nothing else does: dry, off the roads, out of the towns, clear of trees; each kind more than once, and in the same places every time', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, F = K.F, bad = [], find = () => { const o = [...K.cells('s', 300), ...K.cells('w', 340)]; const P = realmstead.player; for (const s of E('towers').filter(s => s.ruinName)) { P.x = s.x; P.z = s.z; for (const c of E('findPlaces')(40)) if (!o.includes(c)) o.push(c); } for (const f of E('features')) if (f.kind === 'cave' && f.ends) for (const e of f.ends) if (e.great && e.hall && Math.hypot(f.mouth.x - E('spawnPt').x, f.mouth.z - E('spawnPt').z) < 1500) { P.x = e.x; P.z = e.z; for (const c of E('findPlaces')(60)) if (!o.includes(c)) o.push(c); } return o; };
    const A = find(), key = L => L.map(c => [c.k, c.x.toFixed(2), c.y.toFixed(2), c.z.toFixed(2), c.ry.toFixed(3)].join()).sort().join(' '); const a = key(A); F.spots.clear(); const b = key(find());
    for (const c of A) { const t = c.k + ' at ' + Math.round(c.x) + ',' + Math.round(c.z); if (c.k !== 'king') { if (c.y < 0.4) bad.push(t + ' in the water ' + c.y.toFixed(2)); if (E('onRoad')(c.x, c.z, 1.5)) bad.push(t + ' on a road'); if (E('cityOf')(c.x, c.z, 5)) bad.push(t + ' in a town'); if (Math.abs(E('groundAt')(c.x, c.z) - c.y) > 0.05) bad.push(t + ' off the ground'); } else if (Math.abs(E('floorAt')(c.x, c.y + 1, c.z) - c.y) > 0.3) bad.push(t + ' off the cave’s floor'); if (c.k !== 'king' && E('findRough')(c.x, c.z, c.y) > 4) bad.push(t + ' cannot be reached');
      if (c.k !== 'king') for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of E('chunkAt')(Math.floor(c.x / E('CHUNK')) + i, Math.floor(c.z / E('CHUNK')) + j).objs) if (E('isWoody')(q.t) && Math.hypot(q.x - c.x, q.z - c.z) < 1.5) bad.push(t + ' under a tree'); }
    const n = {}; for (const c of A) n[c.k] = (n[c.k] || 0) + 1; return { bad, same: a === b, n }; });
  assert.deepEqual(r.bad, [], say(r.bad)); assert.ok(r.same, 'the same places again'); for (const k of ['king', 'whale', 'estoc', 'vase', 'horse', 'cat']) assert.ok(r.n[k] >= 1, k + ': ' + J(r.n)); assert.equal(Object.keys(r.n).length, 6); assert.deepEqual(errors, []);
});

test('its shrine carries one up its steps and holds one off its block; E takes it, once in a world: then its other places are bare', async () => {
  const r = await page.evaluate(async () => { const E = __E, K = __K, F = K.F, P = realmstead.player, out = {}; const L = K.cells('w', 340), k = L.some(c => c.k === 'cat') ? 'cat' : 'horse', sp = E('spawnPt'), c = L.filter(c => c.k === k).sort((a, b) => Math.hypot(a.x - sp.x, a.z - sp.z) - Math.hypot(b.x - sp.x, b.z - sp.z))[0]; out.k = k; out.up = await K.go(c.x + 3.4, c.y + 0.3, c.z, () => F.ready && c.g); if (!out.up) return out;
    // up to it with the keys, from four sides
    out.walks = [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + 0.25; K.put(c.x + Math.sin(a) * 3.3, E('groundAt')(c.x + Math.sin(a) * 3.3, c.z + Math.cos(a) * 3.3), c.z + Math.cos(a) * 3.3); realmstead.INTRO.on = false; let hi = -9; for (let n = 0; n < 200; n++) { realmstead.cam.yaw = Math.atan2(c.x - P.x, c.z - P.z); realmstead.cam.pitch = 0; realmstead.keys.KeyW = true; F.t = Math.min(F.t, 0.2); realmstead.step(1, 1 / 60); hi = Math.max(hi, P.y - c.y); } realmstead.keys.KeyW = false; return [+Math.hypot(P.x - c.x, P.z - c.z).toFixed(2), +hi.toFixed(2)]; });
    F.t = 0; E('findTick')(0.6); const A = E('getActions')().filter(a => a.of === c); out.acts = A.map(a => [a.key, a.say, a.ok]); out.box = c.aim && c.aim.y1 - c.aim.y0; E('time=12.3'); const others = L.filter(q => q.k === k).length; A[0].run(); out.got = E('KEEP').got[k]; out.mine = E('colony').finds; F.t = 0; E('findTick')(0.6); out.gone = !c.g; out.left = E('findPlaces')(400).filter(q => q.k === k).length; out.again = E('getActions')().filter(a => a.say === 'Take').length; out.twice = E('findGive')(k, 'somebody'); out.others = others; out.held = F.C.length; return out; });
  assert.ok(r.up, 'it stands there'); for (const [d, hi] of r.walks) { assert.ok(d > 0.55 && d < 1.7, 'held off its block: ' + J(r.walks)); assert.ok(hi > 0.1, 'up its steps: ' + J(r.walks)); } assert.deepEqual(r.acts, [['E', 'Take', true]]); assert.ok(r.box > 0.4); assert.deepEqual(r.got.slice(0, 2), [12, '']); assert.deepEqual(r.mine, [r.k]); assert.ok(r.gone); assert.equal(r.left, 0); assert.equal(r.again, 0); assert.equal(r.twice, false); assert.deepEqual(errors, []);
});

test('the others are won: by a deed of its kind now and then, by the fourth for certain, and never twice', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, out = {}, C = E('colony'), has = () => [...C.finds].sort().join(' '); C.finds = []; C.fdn = {}; out.n = [1, 2, 3, 4].map(() => { K.dice(0.9, () => E('findDeed')('envoy')); return has(); }); K.dice(0.1, () => { E('findDeed')('tourney'); out.first = has(); E('findDeed')('tourney'); E('findDeed')('envoy'); for (const k of ['deliver', 'gather', 'lost', 'constructor', undefined]) E('findDeed')(k); }); out.same = has();
    K.dice(0.1, () => { for (const k of ['race', 'joust', 'hunt', 'rescue', 'escort', 'bandits', 'bounty']) E('findDeed')(k); }); out.all = has(); out.kinds = Object.keys(E('FDEED')); return out; });
  assert.deepEqual(r.n, ['', '', '', 'bust']); assert.equal(r.first, 'bust lion'); assert.equal(r.same, 'bust lion'); assert.equal(r.all, 'bull bust lion mill steed street'); assert.deepEqual(errors, []);
});

test('in one’s own castle an empty place offers what one carries that fits it; there it stands, seen with its room, named to whoever looks; its ruler takes it down again', async () => {
  const r = await page.evaluate(async () => { const E = __E, K = __K, F = K.F, t = K.of(realmstead.cities[0]), Q = t.plan, C = E('colony'), out = {}, st = pl => t.stations.find(s => s.pl === pl), at = s => { K.put(s.x, s.y, s.z); __pump(2); return E('getActions')().filter(a => a.of === s); }; C.finds = ['bust', 'lion', 'mill']; for (const k of ['king', 'whale']) E('KEEP').got[k] = [3, 'Ada'];
    const room = Object.keys(E('castleLay')(Q)).find(id => Q.rooms[id].use === 'trophy'), P = E('castleLay')(Q)[room].filter(p => p.pl).map(p => room + '.' + p.pl), p = P.find(q => /\.p/.test(q)), h = P.find(q => /\.h/.test(q)); out.stranger = at(st(p)).length; E('becomeRuler')(E('facById')[t.fac], 'test'); __pump(3); E('casApply')(t); out.offer = at(st(p)).map(a => a.say); out.hook = at(st(h)).map(a => a.say);
    out.wrong = E('keepDo')({ id: t.id, a: 'up', p, k: 'mill' }, E('MY_ID')); out.nowhere = E('keepDo')({ id: t.id, a: 'up', p: room + '.p9', k: 'bust' }, E('MY_ID')); out.notmine = E('keepDo')({ id: t.id, a: 'up', p, k: 'king' }, E('MY_ID')); out.clean = JSON.stringify(E('KEEP').m[t.id] || {});
    at(st(p))[0].run(); out.s = { ...E('KEEP').m[t.id].s }; out.left = [...C.finds]; out.filled = at(st(p)).map(a => a.say); out.taken = E('keepDo')({ id: t.id, a: 'up', p, k: 'lion' }, E('MY_ID')); await K.go(st(p).x, st(p).y, st(p).z, () => F.ready && F.S.size);
    const o = [...F.S.values()][0], m = o.m, M = m.matrixWorld.clone().multiply((() => { const q = m.matrixWorld.clone(); m.getMatrixAt(0, q); return q; })()), e = M.elements; out.at = [e[12] - st(p).px, e[13] - st(p).top, e[14] - st(p).pz].map(v => +v.toFixed(3)); const A = E('CAS'), cam = E('camera'), r = Q.rooms[room]; A.force = true; const look = (x, y, z) => { cam.position.set(x, y, z); for (let i = 0; i < 4; i++) E('castleTick')(1 / 60); E('findTick')(0.01); return m.visible; }; out.seen = look(t.x + (r.x0 + r.x1) / 2, t.y + r.y0 + 1.6, t.z + (r.z0 + r.z1) / 2); const R0 = Q.rooms.R0b; out.below = look(t.x + (R0.x0 + R0.x1) / 2, t.y + R0.y0 + 1.6, t.z + (R0.z0 + R0.z1) / 2); A.force = false;
    // the room given another use: its finds come home with one; given back, the place is empty
    const f0 = [...C.finds]; E('keepDo')({ id: t.id, a: 'use', r: room, u: 'barracks' }, E('MY_ID')); out.home = [f0.length, [...C.finds].sort()]; out.none = (E('KEEP').m[t.id].s || null); E('keepDo')({ id: t.id, a: 'use', r: room, u: 'trophy' }, E('MY_ID')); at(st(p)).find(a => a.say === 'The Lion').run(); E('KEEP').cn = null; out.shown = E('casCount')(t.fac, 'shown'); const D = at(st(p)); D[1].run(); out.down = [...C.finds].sort(); out.empty = E('KEEP').m[t.id].s || null;
    out.bed = E('castleLay')(Q)[Object.keys(Q.rooms).find(i => Q.rooms[i].use === 'bed')].filter(p => p.pl).map(p => p.pl[0]).join(''); out.halls = E('castleLay')(Q).hall.filter(p => p.pl).length; return out; });
  assert.equal(r.stranger, 0); assert.deepEqual(r.offer, ['The Marble Head', 'The Lion']); assert.deepEqual(r.hook, ['The Mill']); assert.deepEqual([r.wrong, r.nowhere, r.notmine, r.clean], [false, false, false, '{}'], J(r)); assert.deepEqual(Object.values(r.s), ['bust']); assert.deepEqual(r.left, ['lion', 'mill']); assert.deepEqual(r.filled, ['The Marble Head', 'Take down']); assert.equal(r.taken, false);
  assert.ok(Math.abs(r.at[0]) < 0.01 && Math.abs(r.at[1]) < 0.02 && Math.abs(r.at[2]) < 0.01, J(r.at)); assert.equal(r.seen, true); assert.equal(r.below, false, 'not drawn from the vault'); assert.deepEqual(r.home, [2, ['bust', 'lion', 'mill']]); assert.equal(r.none, null); assert.equal(r.shown, 1); assert.deepEqual(r.down, ['bust', 'lion', 'mill']); assert.equal(r.empty, null); assert.ok((r.bed.match(/p/g) || []).length >= 7 && (r.bed.match(/h/g) || []).length === 3, 'the bedchamber’s places: ' + r.bed); assert.equal(r.halls, 2); assert.deepEqual(errors, []);
});

test('it is all kept: with the world what is taken and shown, with the player what is carried; death takes none of it; a save from before has none of it', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, out = {}, t = K.of(realmstead.cities[0]), C = E('colony'), room = Object.keys(t.plan.rooms).find(id => t.plan.rooms[id].use === 'trophy'), p = room + '.' + E('castleLay')(t.plan)[room].find(p => /^p/.test(p.pl || '')).pl; C.finds = ['lion', 'mill', 'bust']; out.up = E('keepDo')({ id: t.id, a: 'up', p, k: 'bust' }, E('MY_ID')); E('die')('a test'); out.dead = [...E('colony').finds].sort(); realmstead.player.alive = true; realmstead.player.hp = 100; const all = () => JSON.stringify(Object.entries(E('keepGot')(E('KEEP').got)).sort()), got = all(), save = JSON.parse(JSON.stringify(E('serialize')()));
    E('loadGame')(save); __pump(3); out.got = all() === got && got.length > 60; out.s = Object.values(E('KEEP').m[t.id].s || {}); out.mine = [...E('colony').finds].sort(); const old = JSON.parse(JSON.stringify(save)); delete old.finds; delete old.keep; delete old.colony.finds; delete old.colony.fdn; E('loadGame')(old); __pump(3); out.old = [JSON.stringify(E('KEEP').got), JSON.stringify(E('KEEP').m), E('findsMine')().length]; out.clean = E('keepGot')({ cat: [3, 'x'.repeat(99)], moon: [1, ''], horse: 'x', whale: ['a', 5] }); return out; });
  assert.ok(r.up); assert.deepEqual(r.dead, ['lion', 'mill']); assert.ok(r.got); assert.deepEqual(r.s, ['bust']); assert.deepEqual(r.mine, ['lion', 'mill']); assert.deepEqual(r.old, ['{}', '{}', 0]); assert.deepEqual(r.clean, { whale: [0, '', ''], cat: [3, 'x'.repeat(24), ''] }); assert.deepEqual(errors, []);
});
