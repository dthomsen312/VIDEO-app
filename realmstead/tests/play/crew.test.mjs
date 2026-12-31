// What a reading of the builders' and the set-down shops' code found (edits224, after its first eight checks were green; raise.test has those): who builds
// and who does not, what comes back from a site taken down, whose it is when the fire beside it changes hands, how you stop hammering, what holds you in
// a house half built, and a tavern of your own with an upper floor one can reach.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/crew.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openOwn } from './ownhelp.mjs';

const J = v => JSON.stringify(v);
let browser, page, T, ev; const errors = [];

before(async () => {
  const o = await openOwn({ raise: true }); browser = o.browser; page = o.page; T = o.T; ev = o.ev; errors.push(...o.errors); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await ev(() => { const S = __S, E = __E, R = realmstead;
    S.crew = s => E('mobs').filter(m => !m.dead && m.bld === s.id);
    // a site begun at a place as the host begins it; seconds of play go by with noon kept
    S.site = (id, l, more) => E('buildFor')(E('MY_ID'), R.player.fac, Object.assign({ type: id, x: l.x, z: l.z, face: 0, hutN: 2 }, more || {}));
    S.secs = (n, f) => { const P = R.player; for (let i = 0; i < n; i++) { S.noon(); P.food = P.warm = P.hp = 100; __pump(20, 50); if (f && f(i)) return i + 1; } return n; };
    S.away = L => { for (const s of L) if (s && E('structs').includes(s)) E('removeStruct')(s); for (const m of E('mobs')) if (m.bhire) m.dead = true; };
    // what the host says to friends, for a moment: this page plays the friend's part
    S.guest = f => { const n = E('net'), g = n.guest, q = n.req, out = []; n.guest = () => true; n.req = d => out.push(d); try { f(out); } finally { n.guest = g; n.req = q; } return out; };
    S.skill = (id, l) => { const k = E('skills'), v = k[id]; k[id] = 12 * (l - 1) * (l - 1) + 1; return () => { k[id] = v; }; };
    return true; });
}, { timeout: 480000 });
after(async () => { if (browser) await browser.close(); });

test('open work elsewhere does not call the builders away; one of yours who goes to a job takes its tool, not the hammer', { timeout: 200000 }, async () => {
  assert.ok(T && T.tier === 2 && T.lots > 3, 'a realm at the Hearth: ' + J(T));
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; for (const m of E('mobs')) if (m.kind === 'villager' && m.fac === R.player.fac) m.dead = true; __pump(3, 33);
    // a farm with nobody to work on it, and a shop to be built
    const F = S.lots(10, 3)[0]; if (!F) return { none: 'farm' }; const farm = window.__farm = E('addStruct')('farm', F.x, F.z, { owner: E('MY_ID'), fac: R.player.fac, face: 0, workers: [] }); const L = S.lots(8, 3)[0]; if (!L) return { none: 'lot' }; const s = window.__s = S.site('s_butcher', L); S.put(s.x, s.z + 14); S.look(s.x, s.z);
    out.t = S.secs(40, () => S.crew(s).length >= 2 && S.crew(s).every(m => m.atw)); const A = S.crew(s).map(m => m.id); let gone = 0, jobs = 0, z = s.rz, most = 0; S.secs(40, () => { const C = S.crew(s); if (A.some(i => !C.some(m => m.id === i))) gone++; if (E('mobs').some(m => m.bhire && m.job)) jobs++; most = Math.max(most, E('mobs').filter(m => m.bhire && !m.dead).length); }); out.n = A.length; out.gone = gone; out.jobs = jobs; out.most = most; out.rate = (z - s.rz) / 40; out.farm = farm.workers.filter(m => m.bhire).length;
    // one of your own, free, helps at the site; then there is work for them
    farm.workers = []; farm.fac = null; const m = E('spawnUnit')('villager', R.player.fac, s.x + 6, s.z + 8, 'patrol'); S.secs(10); out.own = [m.bld === s.id, !!m.bham]; farm.fac = R.player.fac; S.secs(3); out.job = [m.job === farm, m.bld === undefined, !!m.toolMesh, !!m.bham]; out.mouths = E('myVillagers')().filter(q => q.bhire).length; S.away([s, farm]); m.dead = true; __pump(3, 33); return out; });
  console.log(J(r)); assert.ok(!r.none, 'room for both ' + r.none); assert.equal(r.n, 2, 'two at work after ' + r.t); assert.deepEqual([r.gone, r.jobs, r.farm], [0, 0, 0], 'they stay at it: ' + J(r)); assert.ok(r.most <= 2, 'and no others are sent for ' + r.most); assert.ok(r.rate > 1.1, 'two builders’ work, but for the steps from place to place ' + r.rate);
  assert.deepEqual(r.own, [true, true], 'your own help too'); assert.deepEqual(r.job, [true, true, true, false], 'at the farm with a sickle ' + J(r.job)); assert.equal(r.mouths, 0, 'hired hands are no mouths of yours');
});

test('all who work at a site stay at its walls: nobody walks into the half-built house nor through another, and their work goes on all the while', { timeout: 260000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, out = []; S.away(E('structs').filter(s => s.rz !== undefined)); S.secs(3); const L = S.lots(8, 3);
    for (const [i, id, f, own] of [[0, 's_cobbler', 1.2, 0], [1, 'hut', 2.4, 4], [2, 's_butcher', 0.3, 4], [3, 'florist', 4, 3]]) { const l = L[i % L.length], s = S.site(id, l, { face: f }), N = Math.max(2, own); E('rseWhole')(s); for (const m of E('mobs')) if (m.kind === 'villager' && m.fac === P.fac) m.dead = true; S.put(s.x + 9, s.z + 13); S.look(s.x, s.z); const V = [], W = Math.round(110 / N); for (let k = 0; k < own; k++) V.push(E('spawnUnit')('villager', P.fac, s.x + 7 * Math.cos(k * 1.7), s.z + 7 * Math.sin(k * 1.7), 'patrol'));   // (own: that many of your own, free)
      const t = S.secs(40, () => S.crew(s).length >= N && S.crew(s).every(m => m.atw)); let inside = 0, near = 9, n = 0, far = 0; const z = s.rz; for (let k = 0; k < W; k++) { S.noon(); P.food = P.warm = P.hp = 100; __pump(12, 50); const C = S.crew(s); n++; for (const m of C) { const d = E('rseOff')(s, m.x, m.z); if (d < 0.1) inside++; if (d > 2) far++; } for (const a of C) for (const b of C) if (a.id < b.id) near = Math.min(near, Math.hypot(a.x - b.x, a.z - b.z)); }
      out.push({ id, N, t, rate: +((z - s.rz) / (W * 0.6)).toFixed(2), inside, far, near: +near.toFixed(2), men: S.crew(s).length }); S.away([s]); for (const m of V) m.dead = true; S.secs(1); } return out; });
  console.log(J(r)); for (const q of r) { assert.ok(q.men === q.N && q.t < 40, 'so many at work ' + J(q)); assert.equal(q.inside, 0, 'nobody in the walls or behind them ' + J(q)); assert.equal(q.far, 0, 'nor away from it ' + J(q)); assert.ok(q.rate > 0.95 * q.N && q.rate < 1.05 * q.N, 'each one’s work ' + J(q)); assert.ok(q.near > 0.8, 'nobody through the other ' + J(q)); }
});

test('a site taken down gives back no more than was paid for it', { timeout: 90000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, I = E('inv'), out = {}, back = S.skill('building', 9); S.rich(); const was = {}, L = S.lots(8, 3)[0]; for (const k of ['wood', 'stone', 'iron', 'planks', 'coins']) was[k] = I[k]; const x0 = E('skills').building;
    const q = S.set('barracks', L.x, L.z, 0, 0, 13); if (!q.s) { back(); return { q }; } const s = q.s; out.paid = {}; for (const k in was) if (was[k] !== I[k]) out.paid[k] = was[k] - I[k]; out.xp = E('skills').building - x0;
    const D = E('damageStruct'); for (let i = 0; i < 40 && E('structs').includes(s); i++) D(s, 30, null); out.gone = !E('structs').includes(s); out.lost = {}; for (const k in was) if (was[k] !== I[k]) out.lost[k] = was[k] - I[k]; out.more = Object.keys(was).filter(k => I[k] > was[k]); back(); return out; });
  console.log(J(r)); assert.ok(r.paid && r.paid.wood > 0 && r.gone, 'set down and struck down ' + J(r)); assert.deepEqual(r.more, [], 'nothing gained by it: ' + J(r.lost)); assert.ok(Object.values(r.lost).every(v => v >= 0 && v <= 4), 'and hardly anything lost at once ' + J(r.lost)); assert.equal(r.xp, 0, 'a building teaches you when it stands');
});

test('a shop that is done is welcomed each time: a word, renown, a line in the chronicle; once', { timeout: 200000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = []; S.rich(); S.secs(8); for (const lag of [0.02, 0.17, 0.33, 0.48]) { const L = S.lots(8, 3)[0], s = S.site('s_cobbler', L), k = E('shopKey')(s.x, s.z), n0 = E('chronicle').length, r0 = E('pth')().renown || 0; let cheer = 0; window.__sc = E('shopCheer'); window.__ch = 0; E('shopCheer=function(){ window.__ch++; return window.__sc.apply(this,arguments); }'); __pump(30, 33); s.rz = 0.4; for (let i = 0; i < 40 && s.rz > 0.12; i++) __pump(1, 16.7); E('SHOPR').t = lag; __pump(90, 33); E('shopCheer=window.__sc'); out.push({ lag, there: E('structs').some(q => q.type === 's_cobbler' && Math.abs(q.x - s.x) < 0.02), rec: !!S.rec(k), cheer: window.__ch, left: E('SDN').news.size }); S.away(E('structs').filter(q => q.type === 's_cobbler')); for (let i = 0; i < 5; i++) E('shopTick(9)'); __pump(4, 33); } return out; });
  console.log(J(r)); for (const q of r) assert.deepEqual([q.there, q.rec, q.cheer, q.left], [true, true, 1, 0], 'welcomed once ' + J(q));
});

test('whoever takes the fire takes a half-built shop with it, however far out; a fallen realm’s site waits; a shop won back is as big as it was', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, out = {}, t = __fire, me = P.fac, F = E('facById')[me], ai = E('factions').find(f => f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws'); S.noon();
    // a finished shop and a site, both beyond the fire's own circle (as further land of yours would have them)
    const L = S.lots(8, 3), a = S.site('s_cobbler', L[0]), b = S.site('s_potter', L[1]); E('rseDone')(a); const shop = E('structs').find(s => s.type === 's_cobbler'), k = E('shopKey')(shop.x, shop.z); for (let i = 0; i < 3; i++) E('shopTick(9)'); const q = E('SHOPS')[k]; if (!q) return { none: 'shop' }; q.lv = 3; E('shopRecs')()[k].lv = 3; for (let i = 0; i < 2; i++) E('shopTick(9)');
    const at = b.x; b.x = t.x + 60; b.sx = 1; const T0 = [t.fac, t.isCapital, t.hp, t.fuel]; t.isCapital = false; const gone = E('mobs').length; E('captureTower')(t, ai.id); out.taken = [shop.fac === ai.id, b.fac === ai.id]; b.x = at; for (let i = 0; i < 6; i++) E('shopTick(9)'); out.held = [E('SHOPS')[k] || null, S.rec(k)];
    // (won back)
    E('captureTower')(t, me); F.fallen = false; shop.fac = b.fac = me; t.fac = me; E('updateClaim')(t, true); P.fac = me; for (let i = 0; i < 4; i++) E('shopTick(9)'); out.back = [E('SHOPS')[k] && E('SHOPS')[k].lv, (S.rec(k) || {}).lv]; out.kept = shop.lvl;
    // a realm that has fallen builds no more
    S.put(b.x, b.z + 14); __pump(30, 33); F.fallen = true; const z = b.rz; for (let i = 0; i < 40; i++) E('rseTick')(0.1); out.wait = z - b.rz; out.men = S.crew(b).filter(m => !m.dead).length; F.fallen = false; for (let i = 0; i < 40; i++) E('rseTick')(0.1); out.on = z - b.rz; S.away([shop, b]); t.isCapital = T0[1]; t.hp = t.maxHp; t.fuel = R.TIERS[t.tier].cap; for (let i = 0; i < 6; i++) E('shopTick(9)'); __pump(4, 33); return out; });
  console.log(J(r)); assert.ok(!r.none, r.none); assert.deepEqual(r.taken, [true, true], 'the shop and the site go with it'); assert.ok(!r.held[0], 'nobody’s meanwhile'); assert.deepEqual(r.back, [3, 3], 'as big as it was ' + J([r.back, r.kept])); assert.ok(r.wait < 0.01 && r.men === 0, 'nothing is built for a fallen realm ' + J([r.wait, r.men])); assert.ok(r.on > 1, 'and then goes on ' + r.on);
});

test('a site makes the land round it yours at once, as the building does; when it is done neither the claims, the walls nor the flowers are made again', { timeout: 90000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}, ids = E('ALLB').map(b => b.id).filter(id => E('rseWay')(id)), D = E('DISTRICT_TYPES'); out.miss = ids.filter(id => D.has(id) && !D.has('~' + id)); const L = S.lots(8, 3)[0], v0 = E('claimVersion'), s = S.site('s_cobbler', L); out.site = E('claimVersion') - v0; out.circle = E('claimCircles')().some(c => Math.hypot(c.x - s.x, c.z - s.z) < 0.05); E('rseWhole')(s); S.put(s.x, s.z + 14); __pump(90, 33);
    const C = [...E('chunks').values()].filter(c => c.decor && Math.abs(c.cx * 48 + 24 - s.x) < 40 && Math.abs(c.cz * 48 + 24 - s.z) < 40), was = C.map(c => c.decor), v = E('claimVersion'); E('rseDone')(s); out.done = E('claimVersion') - v; out.decor = [C.length, C.filter((c, i) => c.decor === was[i]).length]; const b = E('structs').find(q => q.type === 's_cobbler'); out.there = !!b; const v1 = E('claimVersion'); E('removeStruct')(b); out.gone = E('claimVersion') - v1; S.away([]); return out; });
  console.log(J(r)); assert.deepEqual(r.miss, [], 'the site counts as such a building'); assert.ok(r.site > 0 && r.circle, 'from the first ' + J(r)); assert.ok(r.there, 'done'); assert.equal(r.done, 0, 'the claims stay as they are'); assert.ok(r.decor[0] > 0 && r.decor[1] === r.decor[0], 'flowers and ferns stay ' + J(r.decor)); assert.ok(r.gone > 0, 'taken away it is counted no more');
});

test('E again stops you; so do your tool’s own key, and a blow at a tree', { timeout: 90000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, out = {}, L = S.lots(8, 3)[0], s = S.site('s_cobbler', L); E('RSE').none = true; S.fp(true); const D = E('BSIZE').s_cobbler, px = s.x + D[0] / 2 + 1.5; E('inv').hatchet = 1; P.sel = E('TOOLS').indexOf('hatchet'); E('buildHotbar')(); const go = () => { S.put(px, s.z); S.look(s.x, s.z); __pump(12, 33); }, on = () => { S.key('KeyE'); __pump(4, 33); return P.rsb === s.id; };
    go(); out.a = on(); out.acts = S.acts(); S.key('KeyE'); __pump(4, 33); out.e = P.rsb || null; go(); out.b = on(); S.key('Digit' + (P.sel + 1)); __pump(2, 33); out.key = P.rsb || null; out.sel = E('curTool')();
    go(); out.c = on(); window.__pt = E('pickTarget'); const o = { t: 0 }; let g = 0; window.__ga = E('gather'); window.__gn = 0; E("pickTarget=()=>({kind:'struct',s:window.__none,d:1})"); P.cd = 0; E('primary')(); out.own = P.rsb === s.id; const T = E('objsNear')(P.x, P.z, 200).find(o => o.alive && E('isWoody')(o.t)); window.__tr = T; E("pickTarget=()=>({kind:'obj',obj:window.__tr,d:1.5})"); P.cd = 0; P.swing = 0; E('primary')(); out.tree = [P.rsb || null, P.swing > 0]; E('pickTarget=window.__pt'); E('RSE').none = false; S.away([s]); S.fp(false); return out; });
  console.log(J(r)); assert.ok(r.a && r.b && r.c, 'at work each time ' + J(r)); assert.ok(r.acts.some(a => a.key === 'E' && /^Stop$/.test(a.label)), 'E: Stop ' + J(r.acts)); assert.equal(r.e, null, 'E again and you stop'); assert.equal(r.key, null, 'your own tool’s key'); assert.equal(r.sel, 'hatchet'); assert.ok(r.own, 'a click at the building does not strike it'); assert.deepEqual(r.tree, [null, true], 'at a tree you swing your own tool');
});

test('in a house half built nothing holds you that cannot be seen: no table, no bed, no counter yet', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; E('RSE').still = true; for (const id of ['s_butcher', 'hut', 's_tavern']) { const L = S.lots(9, 3)[0], s = S.site(id, L); E('rseWhole')(s); const h = s.rg.h, c = Math.cos(s.ry), n = Math.sin(s.ry); const o = out[id] = {};
      for (const f of [0.03, 0.2, 0.6, 0.93]) { s.rz = s.rn * (1 - f); E('rseDraw')(s);
        // every place on its floor and before its front asked: does something push you aside there?
        let bad = 0, all = 0, side = 0; const H = [], FT = h.y + E('FLOOR_TOP')(); for (let u = -h.w / 2 + 0.75; u <= h.w / 2 - 0.75; u += 0.4) for (let v = -h.d / 2 + 0.75; v <= h.d / 2 - 0.75; v += 0.4) { const x = s.x + u * c + v * n, z = s.z - u * n + v * c, e = { x, z, r: 0.35, y: FT + 0.02 }; E('pushOut')(e, 0); all++; if (Math.hypot(e.x - x, e.z - z) > 0.03) { bad++; if (H.length < 3) H.push([+u.toFixed(1), +v.toFixed(1)]); } }
        for (const u of [-h.w / 2 - 0.05, h.w / 2 + 0.05]) { const x = s.x + u * c, z = s.z - u * n, e = { x, z, r: 0.35, y: FT + 0.02 }; E('pushOut')(e, 0); if (Math.hypot(e.x - x, e.z - z) > 0.05) side++; } o[f] = { bad, all, side, H }; }
      E('rseDone')(s); const q = E('structs').find(q => q.type === id && Math.abs(q.x - s.x) < 0.02); o.cols = q.cols.length; S.away([q]); for (const m of E('mobs')) if (m.hut === q) m.dead = true; } E('RSE').still = false; return out; });
  console.log(J(r)); for (const id in r) { for (const f of [0.03, 0.2, 0.6]) assert.equal(r[id][f].bad, 0, id + ' at ' + f + ': free to walk in ' + J(r[id][f])); for (const f of [0.2, 0.6, 0.93]) assert.equal(r[id][f].side, 2, id + ' at ' + f + ': its walls hold you ' + J(r[id][f])); assert.ok(r[id].cols > 8, id + ' furnished at last'); }
});

test('a tavern of your own: up its stair to the rooms above, and a floor there that holds you', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, out = {}, L = S.lots(9, 3)[0]; const s = S.site('s_tavern', L, { face: 0.4 }); E('rseDone')(s); const q = E('structs').find(q => q.type === 's_tavern'), h = q.mini.houses[0], G = E('HOUSE_G'), Q = E('stairOf')(h), at = (a, b) => { const p = E('rotL')(h.x, h.z, h.ry, a, b); return p; }; __pump(6, 33);
    // up the stair: from its foot toward its head, as one walks
    const mx = (Q.x0 + Q.x1) / 2, foot = at(mx, Q.zb + 0.45), head = at(mx, Q.zt - 0.35); S.put(foot[0], foot[1]); P.y = h.y + E('FLOOR_TOP')() + 0.02; P.peakY = P.y; const y0 = P.y - h.y; let top = 0; for (let i = 0; i < 150; i++) { R.cam.yaw = Math.atan2(head[0] - P.x, head[1] - P.z); if (Math.hypot(head[0] - P.x, head[1] - P.z) < 0.3) break; R.keys.KeyW = true; __pump(1, 33); top = Math.max(top, P.y - h.y); } R.keys.KeyW = false; __pump(15, 33); out.y0 = y0; out.up = +(P.y - h.y).toFixed(2); out.G = G;
    // every step of the upper floor holds
    let hold = 0, n = 0; for (let u = -h.w / 2 + 0.5; u < h.w / 2 - 0.4; u += 0.5) for (let v = -h.d / 2 + 0.5; v < h.d / 2 - 0.4; v += 0.5) { if (u < Q.x1 + 0.4 && v > Q.zt - 0.3 && v < Q.zb + 0.4) continue; const p = at(u, v), e = { x: p[0], z: p[1], r: 0.35, y: h.y + G + 0.1 }; E('pushOut')(e, 0); n++; if (Math.abs(e.standTop - (h.y + G)) < 0.05) hold++; } out.floor = [hold, n];
    // and what is up there can be used from there
    const up = (q.stations || []).filter(t => t.y - h.y > 2); out.rooms = up.map(t => t.kind).slice(0, 6); S.away([q]); for (const m of E('mobs')) if (m.kp && Math.hypot(m.x - q.x, m.z - q.z) < 12) m.dead = true; for (let i = 0; i < 5; i++) E('shopTick(9)'); return out; });
  console.log(J(r)); assert.ok(Math.abs(r.up - r.G) < 0.12, 'up the stair to ' + r.up + ' of ' + r.G); assert.ok(r.floor[1] > 40 && r.floor[0] === r.floor[1], 'a floor all over ' + J(r.floor));
});

test('on a friend’s page: two buildings cannot be set into one another before the first is seen; a hammer is put away; a shop another has taken is not paid back', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, I = E('inv'), out = {}; S.rich(); const L = S.lots(8, 3)[0]; R.keys.ShiftLeft = false;
    const Q = S.guest(() => { S.put(L.x, L.z + 12); P.build = 's_cobbler'; __pump(2, 16.7); S.look(L.x, L.z); __pump(9, 16.7); const p = E('placementSpot')('s_cobbler'); out.first = p.ok; E('tryPlace')('s_cobbler'); out.again = E('setBad')('s_cobbler', p.x, p.z, p.face); out.beside = E('setBad')('s_cobbler', p.x + 1.5, p.z, p.face); P.build = null; }); out.sent = Q.filter(d => d.op === 'build').length;
    // the last site gone from a friend's page: whoever built puts the hammer away
    const M = S.lots(8, 3)[1], s = S.site('s_cobbler', M), m = E('spawnUnit')('villager', P.fac, s.x + 5, s.z + 6, 'patrol'); m.jobId = s.id; E('RSE').mine.clear(); S.guest(() => { E('RSE').t = 0; E('rseTick')(0.6); out.ham = !!m.bham && !!m.toolMesh; E('removeStruct')(s); m.jobId = 0; E('RSE').mine.clear(); E('rseTick')(0.6); E('rseTick')(0.6); out.free = !m.toolMesh && !m.bham; }); m.dead = true;
    // the host's bits: a hired builder goes when the host does
    const b = E('spawnUnit')('villager', P.fac, s.x + 5, s.z + 6, 'builder', { traffic: true, bhire: true }), v = E('spawnUnit')('villager', P.fac, s.x + 7, s.z + 6, 'patrol'); out.bits = [E('encMob')(b)[7] & 256, E('encMob')(v)[7] & 256]; b.dead = v.dead = true;
    // your shop, taken: the list says so a moment before the building does
    const N = S.site('s_cobbler', M); E('rseDone')(N); const w = E('structs').find(q => q.type === 's_cobbler'), k = E('shopKey')(w.x, w.z); for (let i = 0; i < 3; i++) E('shopTick(9)'); const rec = !!S.rec(k), c0 = I.coins; S.guest(() => { E('SHOPS')[k] = { o: 'u_other', lv: 1, s: 1 }; E('shopAgree')(); out.race = [rec, I.coins - c0, !!S.rec(k)]; const f = w.fac; w.fac = E('factions').find(f => f.ruler === 'ai').id; E('OWNT').v = -1; for (let i = 0; i < 6; i++) E('shopAgree')(); out.after = [I.coins - c0, !!S.rec(k)]; w.fac = f; }); delete E('SHOPS')[k]; S.away([w]); for (let i = 0; i < 5; i++) E('shopTick(9)'); __pump(3, 33); return out; });
  console.log(J(r)); assert.ok(r.first && r.sent === 1, 'the first is asked for ' + J(r)); assert.ok(/in the way/.test(r.again) && /in the way/.test(r.beside), 'no second into it ' + J([r.again, r.beside])); assert.ok(r.ham && r.free, 'the hammer ' + J([r.ham, r.free])); assert.deepEqual(r.bits, [256, 0], 'marked as hired'); assert.ok(r.race[0] && r.race[1] === 0 && r.race[2], 'not paid back ' + J(r.race)); assert.ok(r.after[0] === 0 && !r.after[1], 'its record closed ' + J(r.after));
});

test('on a friend’s page a site never goes back while the host’s page is a little slower: it waits for it', { timeout: 60000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}; S.away(E('structs').filter(s => s.rz !== undefined)); S.secs(2); const s = S.site('s_cobbler', S.lots(8, 3)[0]); E('rseWhole')(s); const told = E('rseTold'), tick = E('rseTick');
    // the host plays at four fifths of this page’s pace, and tells its count once a second
    let h = s.rz, back = 0, last = s.rz, most = 0; S.guest(() => { for (let i = 0; i < 400; i++) { tick(0.1); h -= 2 * 0.1 * 0.8; if (i % 10 === 0) told(s, { rr: 2, rz: h }); if (s.rz > last + 1e-6) back++; last = s.rz; most = Math.max(most, h - s.rz); } }); out.back = back; out.lead = +most.toFixed(1); out.end = +(h - s.rz).toFixed(1); out.did = +(s.rn - s.rz).toFixed(0);
    // another host, whose count is far behind: taken as it is; and one ahead of this page too
    S.guest(() => { told(s, { rr: 2, rz: s.rz + 60 }); out.far = +(s.rz - last).toFixed(1); told(s, { rr: 2, rz: s.rz - 20 }); out.on = +(s.rz - last).toFixed(1); }); S.away([s]); return out; });
  console.log(J(r)); assert.equal(r.back, 0, 'never back ' + J(r)); assert.ok(r.lead < 4 && Math.abs(r.end) < 3 && r.did > 55, 'and never far from the host’s count ' + J(r)); assert.deepEqual([r.far, r.on], [60, 40], 'a count far off is taken as told');
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
