// Builders raise what you set down (edits224, parts/raise.js). The owner, 31 December, asked how a bought shop goes up: "Builders raise it": you pay, mark
// the spot, and people build it over a few minutes; helping makes it faster. So what you click down is a building site first: a footing with stacks of
// timber and stone beside it; two builders walk up, and it rises piece by piece as houses do: footing, posts and beams, rafters, walls course by course,
// the roof from the eaves up, chimney, and last windows, shutters and door. Nobody lives, sells or works there before it stands. Look at it, press E, and
// you hammer along till you step away. Saved as far as it stands; far from you the work goes on by the clock.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/raise.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openOwn } from './ownhelp.mjs';

const J = v => JSON.stringify(v);
let browser, page, T, ev; const errors = [];

const MORE = () => {
  const S = __S, E = __E, R = realmstead;
  // what of a site shows: how high, and what it is made of (its triangles' share of plaster and stone in walls, of tiles or thatch), its pieces and which hang in the air
  S.seen = s => { E('rseWhole')(s); const M = s.rg && s.rg.mesh, G = M.geometry, I = G.index.array, P = G.attributes.position.array, sf = G.attributes.surf ? G.attributes.surf.array : null, n = G.drawRange.count === Infinity ? I.length : G.drawRange.count, o = { n, of: I.length, top: -9, wall: 0, roof: 0, wood: 0, stone: 0 };
    for (let i = 0; i < n; i += 3) { const a = I[i]; for (let k = 0; k < 3; k++) o.top = Math.max(o.top, P[I[i + k] * 3 + 1]); const f = sf ? sf[a] : 0; if (f >= 3 && f < 4) o.wall++; else if (f >= 1 && f < 2) o.stone++; else if (f >= 4 && f < 5.6) o.roof++; else if (f >= 2 && f < 3) o.wood++; } o.top = +o.top.toFixed(2); return o; };
  // the pieces shown, each a box: those that touch neither the ground nor, through others, anything that does
  S.loose = s => { E('rseWhole')(s); const G = s.rg.mesh.geometry, I = G.index.array, P = G.attributes.position.array, n = G.drawRange.count, U = s.rg.U.filter(u => u.e <= n), B = []; let b = 0; for (const u of U) { const q = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (let i = u.b; i < u.e; i++) for (let k = 0; k < 3; k++) { const v = P[I[i] * 3 + k]; q[k * 2] = Math.min(q[k * 2], v); q[k * 2 + 1] = Math.max(q[k * 2 + 1], v); } B.push(q); b = u.e; }
    const m = 0.09, hit = (a, c) => a[0] - m < c[1] && c[0] - m < a[1] && a[2] - m < c[3] && c[2] - m < a[3] && a[4] - m < c[5] && c[4] - m < a[5], on = B.map(q => q[2] < 0.2); let grew = true; while (grew) { grew = false; for (let i = 0; i < B.length; i++) if (!on[i]) for (let j = 0; j < B.length; j++) if (on[j] && hit(B[i], B[j])) { on[i] = grew = true; break; } }
    return { n: B.length, out: B.filter((q, i) => !on[i]).map(q => q.map(v => +v.toFixed(2))).slice(0, 4), many: on.filter(q => !q).length }; };
  // as far as f of the work
  S.till = (s, f) => { E('rseWhole')(s); s.rz = s.rn * (1 - f); E('rseDraw')(s); };
  S.crew = s => E('mobs').filter(m => !m.dead && m.bld === s.id);
  // how far from a building's walls, by its own ground plan
  S.off = (s, m) => { const id = s.type.replace('~', ''), B = E('BSIZE')[id], a = s.face || 0, c = Math.cos(a), n = Math.sin(a), dx = m.x - s.x, dz = m.z - s.z, u = Math.abs(dx * c - dz * n) - B[0] / 2, v = Math.abs(dx * n + dz * c) - B[1] / 2; return Math.max(u, v) > 0 ? Math.hypot(Math.max(u, 0), Math.max(v, 0)) : Math.max(u, v); };
  S.site = id => E('structs').filter(s => s.type === '~' + id);
};

before(async () => { const o = await openOwn({ raise: true }); browser = o.browser; page = o.page; T = o.T; ev = o.ev; errors.push(...o.errors); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400))); await page.evaluate(MORE); }, { timeout: 480000 });
after(async () => { if (browser) await browser.close(); });

test('what you set down is a building site first: paid for, but nobody sells, lives or works there yet', { timeout: 90000 }, async () => {
  assert.ok(T && T.tier === 2 && T.lots > 3, 'a realm at the Hearth with open land: ' + J(T));
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; if (!S.get('RSE')) return { none: 1 }; const L = S.lots(8, 3)[0], c0 = E('inv').coins, w0 = E('inv').wood, q = S.set('s_butcher', L.x, L.z, 0, 0, 12); if (!q.s) return { q }; const s = window.__a = q.s, k = E('shopKey')(s.x, s.z);
    __pump(30, 33); out.type = s.type; out.coins = c0 - E('inv').coins; out.wood = w0 - E('inv').wood; out.rn = s.rn; out.left = s.rz / s.rn; out.home = !!s.mini; out.shop = E('SHOPS')[k] || null; out.rec = S.rec(k); out.st = (s.stations || []).length; out.kind = E('ownTowns')().length; out.at = [s.x - q.p.x, s.z - q.p.z, s.face - q.p.face];
    // a house too: its people come when it stands
    const M = S.lots(6, 3).find(l => Math.hypot(l.x - s.x, l.z - s.z) > 14), n0 = E('citizensOf')(R.player.fac).length, v0 = E('mobs').filter(m => m.hut).length; __fire.tier = 3; const h = S.set('hut', M.x, M.z, 0, 0, 11); __fire.tier = 2; window.__h = h.s; __pump(3, 33); out.hut = h.s ? h.s.type : h.p; out.folk = [E('citizensOf')(R.player.fac).length - n0, E('mobs').filter(m => m.hut).length - v0]; return out; });
  console.log(J(r)); assert.ok(!r.none, 'builders are in the game'); assert.equal(r.type, '~s_butcher', J(r)); assert.ok(r.coins > 50 && r.wood > 10, 'its price is paid at once ' + J([r.coins, r.wood])); assert.ok(r.rn >= 120 && r.rn <= 600, 'a few minutes for two: ' + r.rn); assert.ok(r.left > 0.95, 'hardly begun ' + r.left);
  assert.ok(!r.home && !r.shop && !r.rec && !r.st && !r.kind, 'no counter, no till, no trader yet ' + J(r)); assert.ok(r.at.every(d => Math.abs(d) < 0.02), 'where it was marked ' + J(r.at)); assert.equal(r.hut, '~hut', J(r)); assert.deepEqual(r.folk, [0, 0], 'nobody moves into a footing');
});

test('two builders walk up and hammer at it, and it rises by itself in a few minutes; then they go', { timeout: 300000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, s = window.__a, out = { log: [], first: [] }; if (!s) return { none: 1 }; if (window.__h) { E('removeStruct')(window.__h); window.__h = null; }
    // (a frame of the game is never longer than a twentieth of a second: twenty of them are a second. Who was about before may be one of your own with nothing to do)
    const k = E('shopKey')(s.x, s.z), at = [s.x, s.z, s.face], old = new Set(E('mobs').map(m => m.id)); S.put(s.x, s.z + 13); S.look(s.x, s.z); const met = new Set(); let t = 0, hits = 0, near = 0, hammer = 0, done = 0, was = -1, back = 0;
    for (; t < 330 && !done; t++) { S.noon(); P.food = P.warm = P.hp = 100; __pump(20, 50); const C = S.crew(s); for (const m of C) { if (!met.has(m.id)) { met.add(m.id); if (!old.has(m.id)) out.first.push(+Math.hypot(m.x - P.x, m.z - P.z).toFixed(1)); } if (S.off(s, m) < 2.6 && S.off(s, m) > -0.2) { near++; if (m.toolMesh) hammer++; } if (m.swing > 0) hits++; } const f = 1 - s.rz / s.rn; if (f < was) back++; was = f; if (t % 15 === 0) out.log.push([t, +f.toFixed(2), C.length, S.seen(s).n]); done = E('structs').find(q => q.type === 's_butcher' && Math.hypot(q.x - at[0], q.z - at[1]) < 0.02) || 0; }
    out.t = t; out.met = met.size; out.near = near; out.hammer = hammer; out.hits = hits; out.back = back; out.done = done ? [done.face - at[2], !!done.mini, done.hp / done.maxHp] : null; out.site = E('structs').includes(s); __pump(20, 33); window.__b = done; out.shop = E('SHOPS')[k] || null; out.rec = S.rec(k); out.me = P.uid || E('MY_ID');
    for (let i = 0; i < 60; i++) { S.put(at[0], at[1] + 13); __pump(20, 50); } out.left = E('mobs').filter(m => !m.dead && met.has(m.id) && (m.bld || !old.has(m.id)) && Math.hypot(m.x - at[0], m.z - at[1]) < 22).length; return out; });
  console.log(J(r)); assert.ok(!r.none, 'no site'); assert.ok(r.done, 'it stands: ' + J(r)); assert.ok(r.t >= 90 && r.t <= 240, 'in a few minutes: ' + r.t); assert.ok(r.met >= 2 && r.met <= 4, 'two builders, or your own with nothing to do ' + r.met); assert.ok(r.first.every(d => d > 16), 'they do not appear beside you ' + J(r.first)); assert.ok(r.near > 60 && r.hits > 20, 'they work at its walls ' + J([r.near, r.hits])); assert.ok(r.hammer > r.near * 0.95, 'hammer in hand'); assert.equal(r.back, 0, 'it never goes back');
  assert.ok(Math.abs(r.done[0]) < 0.01 && r.done[1] && r.done[2] === 1 && !r.site, 'the building itself in its place ' + J(r.done)); assert.ok(r.shop && r.shop.o === r.me && r.rec && r.rec.pd >= 55, 'and now it is your shop: ' + J([r.shop, r.rec])); assert.equal(r.left, 0, 'the builders have gone');
});

test('it goes up as houses do: footing, timber frame, rafters, walls, roof from the eaves, chimney, then windows and doors; at no moment does a piece hang in the air', { timeout: 240000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; if (!S.get('RSE')) return { none: 1 }; E('RSE').still = true;
    for (const id of ['s_butcher', 's_tavern', 'hut', 'school']) { const L = S.lots(id === 's_tavern' ? 9 : 8, 3); let s = null; for (const l of L.slice(0, 6)) { s = E('buildFor')(E('MY_ID'), R.player.fac, { type: id, x: l.x, z: l.z, face: 0.3 }); break; } if (!s) { out[id] = 'no room'; continue; } const o = out[id] = { type: s.type, at: {}, loose: {} };
      for (const f of [0.02, 0.09, 0.2, 0.29, 0.41, 0.55, 0.65, 0.76, 0.85, 0.89, 0.96, 1]) { S.till(s, f === 1 ? 0.99999 : f); o.at[f] = S.seen(s); const l = S.loose(s); if (l.many) o.loose[f] = [l.many, l.out]; } o.units = s.rg.U.length; E('removeStruct')(s); } E('RSE').still = false; return out; });
  assert.ok(!r.none, 'builders are in the game');
  for (const id in r) { const o = r[id]; console.log(id, J(o)); assert.equal(o.type, '~' + id, J(o)); const a = o.at, two = id === 's_tavern', eaves = two ? 5.8 : 3; assert.ok(o.units >= 40, id + ': pieces ' + o.units);
    assert.ok(a[0.02].n > 0 && a[0.09].top < 1, id + ': first its footing ' + J(a[0.09])); assert.ok(!a[0.29].wall && !a[0.29].roof && a[0.29].wood && a[0.29].top > eaves - 0.7 && a[0.29].top < eaves + 0.7, id + ': then posts and beams ' + J(a[0.29]));
    assert.ok(!a[0.41].wall && !a[0.41].roof && a[0.41].top > eaves + 1.5, id + ': the rafters ' + J(a[0.41])); assert.ok(a[0.55].wall && !a[0.55].roof && a[0.65].wall > a[0.55].wall, id + ': the walls between them ' + J([a[0.55], a[0.65]])); assert.ok(a[0.76].roof && a[0.85].roof > a[0.76].roof && a[0.85].wall === a[0.76].wall, id + ': the roof ' + J([a[0.76], a[0.85]])); assert.equal(a[1].n, a[1].of, id + ': all of it at last');
    assert.deepEqual(o.loose, {}, id + ': nothing hangs in the air'); }
});

test('look at it, press E, and you hammer along till you step away; it goes faster by as much as three', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, out = {}; if (!S.get('RSE')) return { none: 1 }; const L = S.lots(8, 3)[0], q = S.set('s_pieshop', L.x, L.z, 0, 0, 12), s = window.__a = q.s; if (!s) return { q };
    // (without the two: they have not come yet, or are sent off)
    E('RSE').none = true; for (const m of S.crew(s)) m.dead = true; S.fp(true); const c = Math.cos(s.face), n = Math.sin(s.face), D = E('BSIZE').s_pieshop, side = D[0] / 2 + 1.5; const px = s.x + c * side, pz = s.z - n * side; S.put(px, pz); S.look(s.x, s.z); __pump(20, 16.7); out.acts = S.acts(); const z0 = s.rz; __pump(60, 33); out.idle = (z0 - s.rz) / 2;
    S.key('KeyE'); __pump(12, 33); out.on = P.rsb === s.id; const z1 = s.rz; let hits = 0, sw = 0; for (let i = 0; i < 120; i++) { S.noon(); __pump(1, 33); if (P.swing > sw + 0.05) hits++; sw = P.swing; } out.rate = (z1 - s.rz) / 3.96; out.hits = hits; out.hand = E('HANDS').name; out.say = document.getElementById('target').innerText; S.fp(false); __pump(10, 33); out.held = Object.keys(P.tools).filter(t => P.tools[t].visible);
    S.put(px + c * 7, pz - n * 7); __pump(12, 33); out.off = P.rsb || null; const z2 = s.rz; __pump(60, 33); out.after = (z2 - s.rz) / 2; out.tools = Object.keys(P.tools).filter(t => P.tools[t].visible); E('RSE').none = false; return out; });
  console.log(J(r)); assert.ok(!r.none, 'builders are in the game'); assert.ok(r.acts && r.acts.some(a => a.key === 'E' && a.ok && /^Build$/.test(a.label)), 'E at a site: ' + J(r.acts)); assert.ok(r.idle < 0.5, 'nobody there: hardly anything happens ' + r.idle); assert.ok(r.on, 'you are at work'); assert.ok(r.rate > 2.4 && r.rate < 3.8, 'three of a builder ' + r.rate); assert.ok(r.hits >= 4, 'blow after blow ' + r.hits); assert.equal(r.hand, 'hammer', 'a hammer in your hand');
  assert.deepEqual(r.held, ['hammer'], 'also seen from behind'); assert.equal(r.off, null, 'a step away and you stop'); assert.ok(r.after < 0.5, J(r.after)); assert.ok(!r.tools.includes('hammer'), 'put away again'); assert.ok(/%/.test(r.say), 'how far it is: ' + r.say);
});

test('from the first one stands on its floor; the frame’s posts and walls hold you, its doorway stays open', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, s = window.__a, out = {}; if (!s) return { none: 1 }; E('RSE').still = true; const c = Math.cos(s.face), n = Math.sin(s.face), D = E('BSIZE').s_pieshop, at = (a, b) => [s.x + a * c + b * n, s.z - a * n + b * c], door = E('houseDoor')(s.rg.h).dx;
    // from (a,b) in the building's frame walking toward (e,f): where one gets to in three seconds
    const go = (a, b, e, f) => { const p = at(a, b), q = at(e, f); S.put(p[0], p[1]); P.y = E('floorAt')(p[0], R.groundAt(p[0], p[1]) + 1.2, p[1]); R.cam.yaw = Math.atan2(q[0] - p[0], q[1] - p[1]); let far = 0; for (let i = 0; i < 90; i++) { R.cam.yaw = Math.atan2(q[0] - P.x, q[1] - P.z); if (Math.hypot(q[0] - P.x, q[1] - P.z) < 0.35) { far = 1; break; } R.keys.KeyW = true; __pump(1, 33); } R.keys.KeyW = false; __pump(3, 33); const dx = P.x - s.x, dz = P.z - s.z; return [+(dx * c - dz * n).toFixed(2), +(dx * n + dz * c).toFixed(2), +(P.y - s.rg.h.y).toFixed(2), far]; };
    for (const f of [0.05, 0.25, 0.6, 0.95]) { S.till(s, f); __pump(2, 33); out[f] = { side: go(D[0] / 2 + 2, -0.6, 0, -0.6), door: go(door, D[1] / 2 + 2.4, door, 0.6) }; } out.hw = D[0] / 2; E('RSE').still = false; return out; });
  console.log(J(r)); assert.ok(!r.none, 'no site'); for (const f of [0.05, 0.25, 0.6, 0.95]) { assert.ok(r[f].door[3] && r[f].door[2] > 0.05 && r[f].door[2] < 0.3, f + ': in by its doorway, onto its floor ' + J(r[f].door)); if (f > 0.2) assert.ok(!r[f].side[3] && r[f].side[0] > r.hw - 0.6, f + ': not through its side ' + J(r[f].side)); }
});

test('saved as far as it stands, and built on from there; far from you the work goes on by the clock', { timeout: 240000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; let s = window.__a; if (!s) return { none: 1 }; S.till(s, 0.5); s.rz = s.rn * 0.5; out.n0 = S.seen(s).n; const was = [s.x, s.z, s.face, s.rn], k = E('shopKey')(s.x, s.z), d = JSON.parse(JSON.stringify(E('serialize')())); E('loadGame')(d); __pump(20, 33); s = E('structs').find(q => q.type === '~s_pieshop'); out.back = s ? [s.x - was[0], s.z - was[1], s.face - was[2], s.rn - was[3], +(s.rz / s.rn).toFixed(2), s.owner === E('MY_ID')] : null; if (!s) return out;
    const P = R.player, t = R.towers.find(t => t.fac === P.fac); window.__fire = t; S.rich(); S.rank(100); S.noon(); out.seen = S.seen(s); __pump(60, 50); out.crew = S.crew(s).length;
    // four hundred metres off
    S.put(s.x + 400, s.z); __pump(40, 50); const z0 = s.rz; __pump(200, 50); out.far = (z0 - s.rz) / 10; out.crewFar = S.crew(s).length; for (let i = 0; i < 24 && E('structs').includes(s); i++) { S.noon(); __pump(200, 50); } const q = E('structs').find(q => q.type === 's_pieshop' && Math.hypot(q.x - was[0], q.z - was[1]) < 0.02); out.done = !!q; __pump(20, 33); for (let i = 0; i < 3; i++) E('shopTick(9)'); out.rec = S.rec(k); return out; });
  console.log(J(r)); assert.ok(!r.none, 'no site'); assert.ok(r.back && r.back.slice(0, 4).every(v => Math.abs(v) < 0.02) && Math.abs(r.back[4] - 0.5) < 0.03 && r.back[5], 'as far as it stood ' + J(r.back)); assert.ok(r.seen.stone > 1200 && !r.seen.roof && r.seen.n >= r.n0 && r.seen.n < r.n0 * 1.2, 'and looks it: stone walls, no roof ' + J([r.n0, r.seen])); assert.ok(r.crew >= 2, 'the builders are back ' + r.crew); assert.ok(r.far > 1.7 && r.far < 2.3, 'two builders’ work by the clock ' + r.far); assert.equal(r.crewFar, 0, 'nobody is moved about for it out there'); assert.ok(r.done && r.rec && r.rec.pd >= 40, 'and it is done, and yours ' + J([r.done, r.rec]));
});

test('every building you set down so goes up like that, and is then the very building it would have been', { timeout: 300000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; if (!S.get('RSE')) return { none: 1 }; const RS = E('RSE'); RS.still = true; const ids = E('ALLB').map(b => b.id).filter(id => E('rseWay')(id)), box = g => { const B = new THREE.Box3(), b = new THREE.Box3(); g.updateMatrixWorld(true); g.traverse(m => { if (m.isMesh && m.geometry.attributes.position && !(m.userData && m.userData.rs)) { m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); B.union(b); } }); return [B.min.x, B.max.x, B.min.y, B.max.y, B.min.z, B.max.z]; };
    out.ids = ids; out.not = E('ALLB').map(b => b.id).filter(id => !E('rseWay')(id)); out.bad = []; out.ms = {}; const L = S.lots(9, 4).concat(S.lots(7, 3)); __fire.tier = 4;
    for (const id of ids) { const l = L[0], d = { type: id, x: l.x, z: l.z, face: 0.4, hutN: 2 }; let s = null, best = 1e9; for (let i = 0; i < 3; i++) { if (s) E('removeStruct')(s); const t = performance.now(); s = E('buildFor')(E('MY_ID'), R.player.fac, d); best = Math.min(best, performance.now() - t); } out.ms[id] = +best.toFixed(1); if (!s || s.type !== '~' + id) { out.bad.push([id, 'no site', s && s.type]); continue; } E('rseWhole')(s); if (!s.rg || !s.rg.U || s.rg.U.length < 8) { out.bad.push([id, 'pieces', s.rg && s.rg.U.length]); E('removeStruct')(s); continue; }
      const loose = {}; for (const f of [0.05, 0.2, 0.35, 0.5, 0.62, 0.75, 0.88, 0.95]) { S.till(s, f); const o = S.loose(s); if (o.many) loose[f] = [o.many, o.out[0]]; } if (Object.keys(loose).length) out.bad.push([id, 'in the air', loose]); S.till(s, 0.99999); const a = box(s.group), n0 = E('structs').length; E('rseDone')(s); const q = E('structs').find(q => q.type === id && Math.hypot(q.x - l.x, q.z - l.z) < 0.02); if (!q) { out.bad.push([id, 'not there']); continue; } const b = box(q.group); if ([2, 3].some(i => Math.abs(a[i] - b[i]) > 0.35) || [0, 1, 4, 5].some(i => Math.abs(a[i] - b[i]) > 0.7)) out.bad.push([id, 'another size', a.map(v => +v.toFixed(1)), b.map(v => +v.toFixed(1))]); if (E('structs').length !== n0) out.bad.push([id, 'left something', E('structs').length - n0]); E('removeStruct')(q); for (const m of E('mobs')) if (m.hut === q) m.dead = true; }
    __fire.tier = 2; RS.still = false; return out; });
  console.log(J(r)); assert.ok(!r.none, 'builders are in the game'); assert.ok(r.ids.length >= 26 && r.ids.includes('hut') && r.ids.includes('bakery') && r.ids.includes('s_smith') && r.ids.includes('barracks'), 'what is raised so: ' + J(r.ids)); assert.ok(!r.ids.some(id => /torch|farm|mine|ladder|ram|wall|campfire|lumber|claypit/.test(id)), 'the rest stands at once ' + J(r.ids)); assert.deepEqual(r.bad, []); const slow = Object.entries(r.ms).filter(([k, v]) => v > 15); assert.deepEqual(slow, [], 'its first piece in a moment');
});

test('many sites cost next to nothing a frame, and nothing went wrong meanwhile', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; if (!S.get('RSE')) return { none: 1 }; const L = S.lots(6, 4), M = []; for (const l of L) if (M.length < 4 && M.every(m => Math.hypot(m.x - l.x, m.z - l.z) > 14)) M.push(l); const Q = M.map(l => E('buildFor')(E('MY_ID'), R.player.fac, { type: 's_cobbler', x: l.x, z: l.z, face: 0 })); S.put(__fire.x + 6, __fire.z + 8); __pump(60, 33); const f = E('rseTick'); let t = 0, n = 0; window.__rt = f; E('rseTick=function(d){ const a=performance.now(); window.__rt(d); window.__tt=(window.__tt||0)+performance.now()-a; }'); window.__tt = 0; for (let i = 0; i < 10; i++) { S.noon(); __pump(60, 33); n += 60; } out.ms = window.__tt / n; E('rseTick=window.__rt'); out.n = Q.length; for (const s of Q) if (E('structs').includes(s)) E('removeStruct')(s); return out; });
  console.log(J(r)); assert.ok(!r.none, 'builders are in the game'); assert.ok(r.n >= 3, 'sites ' + r.n); assert.ok(r.ms < 0.25, 'a frame ' + r.ms); assert.deepEqual(errors, []);
});
