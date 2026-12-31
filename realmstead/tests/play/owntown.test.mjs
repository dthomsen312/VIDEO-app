// Your town's land stays yours (edits225, parts/ownland.js). The owner, 31 December: "They shouldn't just be random stands next to the fire ...
// They should be things that somebody can buy that will be added to their land wherever they place them ... a player should be able to add or
// construct their city or town or buildings however they want." A fire raised to a Town Square used to grow a whole town of its own round it, that
// filled the middle of your land. It makes none any more: the ground, the trees and the space stay, the land is yours out to ninety metres and
// further with each greater fire, and the realm's wall stands at its edge. What the grown town had on its square is yours to buy and set down: a
// notice board, a coach stand, a guild table, and your market is a trading post. A town that grew in an older world stays and grows on.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/owntown.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { openOwn } from './ownhelp.mjs';

const J = v => JSON.stringify(v), OLD = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'realm-minute46.json');
let browser, page, T, ev; const errors = [];
const near = (a, b, d, m) => assert.ok(Math.abs(a - b) <= d, m + ': ' + a + ' against ' + b);

before(async () => {
  const o = await openOwn(); browser = o.browser; page = o.page; T = o.T; ev = o.ev; errors.push(...o.errors); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await ev(() => { const S = __S, E = __E, R = realmstead;
    // raise the fire by one stage, as you do at it
    S.raise = t => { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); t.upPending = 0; R.upgradeTower(t); R.step(6, 1 / 30); return t.tier; };
    // where a house could be set down: every four metres of your land asked, as the preview asks
    S.free = (id = 'hut') => { const t = window.__fire, L = [], P = R.player, x0 = P.x, z0 = P.z; P.x = t.x + 400; P.z = t.z; for (let x = -92; x <= 92; x += 4) for (let z = -92; z <= 92; z += 4) if (x * x + z * z < 92 * 92 && !E('setBad')(id, t.x + x, t.z + z, 0)) L.push([t.x + x, t.z + z]); P.x = x0; P.z = z0; return L; };
    // stand before a thing of yours and look at it
    S.at = (s, d = 1.9, h = 1.1) => { const f = s.face !== undefined ? s.face : s.ry || 0; S.put(s.x + Math.sin(f) * d, s.z + Math.cos(f) * d); S.fp(true); R.cam.yaw = f + Math.PI; const P = R.player; R.cam.pitch = Math.atan2(P.y + 1.82 - (R.groundAt(s.x, s.z) + h), d) + 0.35; P.face = R.cam.yaw; __pump(9, 16.7); };
    // the page that stands open: its head and its cards
    S.page = () => { const w = document.getElementById('town'); return w.hidden ? null : { head: document.getElementById('town-title').innerText.replace(/\s+/g, ' ').trim(), cards: [...document.querySelectorAll('#town-body .tc, #town-body .tr')].map(e => e.innerText.replace(/\s+/g, ' ').trim()) }; };
    S.press = sel => { const b = document.querySelector('#town-body ' + sel); if (b) b.click(); __pump(2, 16.7); return !!b; };
    S.shut = () => { E('hideOverlay')('town'); __pump(2, 16.7); };
    return true; });
}, { timeout: 480000 });
after(async () => { if (browser) await browser.close(); });

test('a fire raised to a Town Square makes no town of its own: ground and trees stay as they are, and the land is yours out to ninety metres', { timeout: 120000 }, async () => {
  assert.ok(T && T.tier === 2, 'a realm at the Hearth: ' + J(T));
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = __fire, out = {}, G = []; for (let d = 14; d <= 100; d += 4) for (let a = 0; a < 6.28; a += 0.35) { const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d; G.push([x, z, R.groundAt(x, z), d]); }
    const trees = () => E('objsNear')(t.x, t.z, 90).filter(o => o.alive && !o.cleared && Math.hypot(o.x - t.x, o.z - t.z) > 13).length; out.trees0 = trees(); out.towns0 = E('CITIES').length; out.free0 = S.free().length;
    out.tier = S.raise(t); out.towns = E('CITIES').length; out.city = !!t.city; out.trees = trees(); out.ground = Math.max(...G.map(g => Math.abs(R.groundAt(g[0], g[1]) - g[2]))); out.r = t.r; out.why = t.noTownNote || 0;
    // whose is it? (a town or fire of another realm keeps what is nearer to it)
    const I = G.filter(g => g[3] <= 88); out.mine = I.filter(g => E('ownerAt')(g[0], g[1]) === R.player.fac).length / I.length; out.free = S.free().length; return out; });
  console.log(J(r)); assert.equal(r.tier, 3, 'raised'); assert.ok(!r.city && r.towns === r.towns0, 'no town grew'); assert.equal(r.ground, 0, 'the ground as it was'); assert.equal(r.trees, r.trees0, 'each tree and stone beyond the square'); assert.ok(r.r >= 90 && r.r < 96, 'it reaches ' + r.r);
  assert.ok(r.mine > 0.97, 'yours: ' + r.mine); assert.ok(r.free > 260 && r.free > r.free0 * 3, 'room for houses, by a grid of four metres: ' + J([r.free0, r.free]));
});

test('the realm’s wall stands at the edge of it, with its gates; nothing walls you in nearer', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = __fire, out = {}; E('rebuildWalls')(); const W = R.claimWalls.tall.filter(w => w.fac === t.fac), D = W.map(w => Math.hypot(w.x - t.x, w.z - t.z)); out.n = W.length; out.d = [Math.min(...D), Math.max(...D)]; out.gates = E('gates').filter(g => g.tower === t).length;
    // all the way round: wall, or a gate, or what no wall stands on (water; another's land)
    let gap = 0, open = []; for (let a = 0; a < 6.283; a += 0.02) { const x = t.x + Math.cos(a) * (t.r - 1.1), z = t.z + Math.sin(a) * (t.r - 1.1), ok = W.some(w => Math.hypot(w.x - x, w.z - z) < 12 && Math.abs(Math.sin((Math.atan2(w.z - t.z, w.x - t.x) - a) / 2)) < 0.02) || E('gates').some(g => Math.hypot(g.x - x, g.z - z) < 5) || R.groundAt(x, z) < 0.4 || E('ownerAt')(t.x + Math.cos(a) * (t.r + 3), t.z + Math.sin(a) * (t.r + 3)); if (!ok) { gap++; if (open.length < 6) open.push(+a.toFixed(2)); } } out.gap = gap / 315; out.open = open; return out; });
  console.log(J(r)); assert.ok(r.n > 120, 'stretches of wall ' + r.n); assert.ok(r.d[0] > 78 && r.d[1] < 97, 'at the edge ' + J(r.d)); assert.ok(r.gates >= 2, 'gates ' + r.gates); assert.ok(r.gap < 0.03, 'closed all round: ' + J([r.gap, r.open]));
});

test('low on wood the land stays as wide; a greater fire reaches further; no nearer than twenty metres to another’s town', { timeout: 60000 }, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, t = __fire, out = {}, cap = R.TIERS[t.tier].cap, f0 = t.fuel, r0 = t.r, ask = (n, f) => { const q = t.tier, g = t.fuel; t.tier = n; t.fuel = f === undefined ? R.TIERS[n].cap : f; const v = E('claimRadius')(t); t.tier = q; t.fuel = g; return v; };
    out.low = [r0, ask(3, cap * 0.05), ask(3, cap * 0.5), ask(3, 0)]; out.up = [3, 4, 5, 6, 8, 12].map(n => ask(n)); const c = E('CITIES')[2], x0 = t.x, z0 = t.z, at = d => { t.x = c.x + c.R + d; t.z = c.z; const v = ask(3); t.x = x0; t.z = z0; return v; }; out.by = [at(60), at(90), at(20)]; out.T = R.TIERS[3].radius; return out; });
  console.log(J(r)); assert.ok(r.low[1] === r.low[0] && r.low[2] === r.low[0] && r.low[3] === 0, 'as wide while it burns ' + J(r.low)); for (let i = 1; i < 4; i++) assert.ok(r.up[i] >= r.up[i - 1] + 6, 'further with each stage ' + J(r.up)); assert.ok(r.up[5] <= 145, 'and not without end');
  assert.ok(r.by[0] <= 40 && r.by[0] >= r.T && r.by[1] <= 70, 'it ends before a town ' + J(r.by)); assert.equal(r.by[2], r.T, 'though never less than any such fire has');
});

test('the wheel’s Town page sells what the square had: a notice board, a coach stand, a guild table; they wait for the Town Square', { timeout: 90000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = __fire, out = {}, B = document.getElementById('w-items'), can = () => [...B.querySelectorAll('[data-w]')].filter(e => !e.disabled).map(e => e.dataset.w); S.put(t.x + 6, t.z + 6); __pump(2, 16.7); S.key('KeyB'); __pump(1, 16.7); const tab = document.getElementById('tab-town'); if (tab) tab.click();
    out.can = can(); t.tier = 2; E('renderWheel')(); out.low = can(); t.tier = 3; E('renderWheel')(); out.say = ['t_board', 't_coach', 't_guild'].map(k => { const e = B.querySelector('[data-w="' + k + '"]'); return e && e.innerText.replace(/\s+/g, ' ').trim(); }); S.key('KeyB'); __pump(1, 16.7); return out; });
  console.log(J(r.say)); for (const k of ['t_board', 't_coach', 't_guild']) { assert.ok(r.can.includes(k), k + ' to buy ' + J(r.can)); assert.ok(!r.low.includes(k), k + ' not at the Hearth'); } assert.ok(/Notice board/i.test(r.say[0]) && /Coach/i.test(r.say[1]) && /Guild/i.test(r.say[2]), J(r.say));
});

test('a notice board set down where you like gives work, and work done there is paid', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}, I = E('inv'); S.fp(true); const L = S.free('t_board').filter(q => Math.hypot(q[0] - __fire.x, q[1] - __fire.z) > 30)[7]; if (!L) return { none: 1 }; const a = S.set('t_board', L[0], L[1], 45, 0, 9); out.p = a.p; if (!a.s) return out; window.__board = a.s; out.s = [a.s.type, a.s.face - a.p.face, !!a.s.group];
    // it holds you, and stands on the ground
    const b = new THREE.Box3().setFromObject(a.s.group), g = R.groundAt(a.s.x, a.s.z); out.box = [b.min.y - g, b.max.y - g, b.max.x - b.min.x, b.max.z - b.min.z]; S.at(a.s); out.acts = S.acts(); out.say = document.getElementById('target').innerText; S.key('KeyE'); __pump(2, 16.7); out.page = S.page(); out.jobs = E('jobsState')().jobs.length;
    const c = E('setTown')(a.s), Q = E('jobsFor')(c), i = Q.findIndex(j => j.kind === 'gather'); out.kinds = Q.map(j => j.kind); const j = Q[i]; out.ok = S.press('[data-take="' + i + '"]'); out.took = E('jobsState')().jobs.map(j => j.kind); if (!j) return out; const c0 = I.coins; I[j.what] = (I[j.what] || 0) + j.n; E('renderTown')(); out.hand = S.press('[data-hand="0"]'); out.paid = [I.coins - c0, j.reward]; out.left = E('jobsState')().jobs.length; S.shut();
    // each town's work is its own: no job of yours is one of another's
    const ids = new Set(); let n = 0; for (const o of [c, ...E('CITIES')]) for (const j of E('jobsFor')(o)) { ids.add(j.id); n++; } out.ids = [ids.size, n]; return out; });
  console.log(J(r)); assert.ok(!r.none && r.p.ok, 'room for it: ' + J(r.p)); assert.ok(r.s && r.s[0] === 't_board' && Math.abs(r.s[1]) < 0.01 && r.s[2], 'it stands as you set it ' + J(r.s)); assert.ok(r.box[0] < 0.05 && r.box[1] > 1.9 && r.box[1] < 3.6, 'on the ground ' + J(r.box));
  assert.ok(r.acts.some(a => a.key === 'E' && /Notices/.test(a.label)), 'E, Notices: ' + J(r.acts)); assert.ok(r.page && /Notice board/i.test(r.page.head) && r.page.cards.length >= 3, 'its page ' + J(r.page)); assert.ok(r.kinds.includes('gather') && r.kinds.length >= 3, 'work ' + J(r.kinds)); assert.ok(r.ok && r.took.length === r.jobs + 1, 'taken'); assert.ok(r.hand && r.paid[0] === r.paid[1] && r.left === r.jobs, 'paid ' + J(r.paid)); assert.equal(r.ids[0], r.ids[1], 'no two alike ' + J(r.ids));
});

test('your market is a trading post: its middle stand buys and sells', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}, I = E('inv'); S.fp(true); const L = S.free('market').filter(q => Math.hypot(q[0] - __fire.x, q[1] - __fire.z) > 26)[12]; if (!L) return { none: 1 }; const a = S.set('market', L[0], L[1], 0, 0, 13); out.p = a.p; if (!a.s) return out; window.__market = a.s; const s = a.s; s.face = s.ry; S.at(s, 2.1); out.acts = S.acts(); S.key('KeyE'); __pump(2, 16.7); out.page = S.page(); if (!out.page) return out; out.page.cards = out.page.cards.length;
    const c0 = I.coins, w0 = I.iron; out.b = S.press('[data-buy="iron"]'); out.buy = [c0 - I.coins, I.iron - w0]; const c1 = I.coins, w1 = I.wood; out.s = S.press('[data-sell="wood"]'); out.sell = [I.coins - c1, w1 - I.wood]; S.shut(); const q = E('postAt')(); out.goal = q && Math.hypot(q.x - s.x, q.z - s.z); return out; });
  console.log(J(r)); assert.ok(!r.none && r.p.ok, 'room for it ' + J(r.p)); assert.ok(r.acts.some(a => a.key === 'E' && /Trade/.test(a.label)), 'E, Trade: ' + J(r.acts)); assert.ok(r.page && /Trading post/i.test(r.page.head) && r.page.cards > 10, J(r.page)); assert.ok(r.b && r.buy[0] > 0 && r.buy[1] === 1, 'bought ' + J(r.buy)); assert.ok(r.s && r.sell[0] > 0 && r.sell[1] === 1, 'sold ' + J(r.sell)); assert.ok(r.goal !== null && r.goal < 4, 'the path sends you to your own ' + r.goal);
});

test('your coach stand takes you to a town you know, and its coach brings you home', { timeout: 120000 }, async () => {
  const r = await ev(async () => { const S = __S, E = __E, R = realmstead, P = R.player, out = {}, ST = E('jobsState')(), ride = async () => { await new Promise(f => setTimeout(f, 900)); __pump(10, 33); };   // (the picture goes dark for half a second by the clock)
    S.fp(true); const L = S.free('t_coach').filter(q => Math.hypot(q[0] - __fire.x, q[1] - __fire.z) > 34)[20]; if (!L) return { none: 1 }; const a = S.set('t_coach', L[0], L[1], 0, 0, 9); out.p = a.p; if (!a.s) return out; window.__coach = a.s;
    const C = E('CITIES')[1]; if (!ST.visited.includes(1)) ST.visited.push(1); S.at(a.s); out.acts = S.acts(); S.key('KeyE'); __pump(2, 16.7); out.page = S.page(); if (!out.page) return out; out.page.cards = out.page.cards.length; const c0 = E('inv').coins; out.go = S.press('[data-coach="1"]'); await ride(); out.there = Math.hypot(P.x - C.anchor.x, P.z - C.anchor.z); out.fare = c0 - E('inv').coins;
    const own = E('setTown')(a.s); E('openTown')(C, 'travel'); __pump(1, 16.7); out.list = S.page().cards.length; out.home = S.press('[data-coach="' + E('cityIdx')(own) + '"]'); await ride(); out.back = Math.hypot(P.x - a.s.x, P.z - a.s.z); S.shut(); return out; });
  console.log(J(r)); assert.ok(!r.none && r.p.ok, 'room for it ' + J(r.p)); assert.ok(r.acts.some(a => a.key === 'E' && /Stable/.test(a.label)), 'E: ' + J(r.acts)); assert.ok(r.page && r.go, 'its page ' + J(r.page)); assert.ok(r.there < 30 && r.fare > 0, 'there ' + J([r.there, r.fare])); assert.ok(r.home, 'home is on their list'); assert.ok(r.back < 5, 'and back at your own stand ' + r.back);
});

test('saved and loaded it is the same open land, with all that stands on it', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}, was = [__board, __market, __coach].map(s => [s.type, s.x, s.z]), towns = E('CITIES').length, r0 = __fire.r; E('jobsState')().jobs.length = 0; E('openTown')(E('setTown')(__board), 'jobs'); const q = E('jobsFor')(E('setTown')(__board)); E('takeJob')(E('setTown')(__board), q[0]); S.shut(); const d = JSON.parse(JSON.stringify(E('serialize')())); E('loadGame')(d); __pump(20, 33);
    const t = window.__fire = R.towers.find(t => t.fac === R.player.fac); out.t = [t.tier, !!t.city, t.r, r0]; out.towns = [E('CITIES').length, towns]; out.all = was.map(w => E('structs').some(s => s.type === w[0] && Math.hypot(s.x - w[1], s.z - w[2]) < 0.05)); const j = E('jobsState')().jobs[0]; out.job = [j && j.id === q[0].id, j && !!E('cityBy')(j.city)]; return out; });
  console.log(J(r)); assert.deepEqual([r.t[0], r.t[1]], [3, false], J(r.t)); near(r.t[2], r.t[3], 0.01, 'as wide'); assert.equal(r.towns[0], r.towns[1], 'no town came of it'); assert.deepEqual(r.all, [true, true, true], 'all of it stands'); assert.deepEqual(r.job, [true, true], 'the job is still your board’s');
});

test('an enemy army comes in by a gate of its wall and stands at the fire; none of its men goes through the wall', { timeout: 400000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, t = __fire, out = {}; E('hurtPlayer=function(){}'); S.shut(); E('rebuildWalls')(); const F = R.factions.find(f => f.id !== P.fac && f.ruler === 'ai' && !f.fallen && R.towers.some(q => q.fac === f.id)); if (!F) return { none: 1 };
    const G = E('gates').filter(g => g.tower === t), wrap = v => Math.abs(((v + 9.4248) % 6.2832) - 3.1416);
    // from where no gate is near, sixty metres outside, straight at the fire
    let from = null, best = -1; for (let a = 0; a < 6.28; a += 0.1) { const x = t.x + Math.cos(a) * (t.r + 60), z = t.z + Math.sin(a) * (t.r + 60); let dry = 1; for (let d = t.r - 6; d < t.r + 62; d += 4) if (R.groundAt(t.x + Math.cos(a) * d, t.z + Math.sin(a) * d) < 1.2) dry = 0; const q = Math.min(...G.map(g => wrap(g.a - a))); if (dry && q > best) { best = q; from = { x, z, a }; } } if (!from) return { none: 2 };
    for (const a of R.armies) a.gone = true; __pump(10, 33); R.setWar(P.fac, F.id, true, true); const a = R.raiseArmy(F.id, from, t, 12, 0, { ram: 0, treb: 0 }); a.route = [[from.x, from.z], [t.x, t.z]]; a.idx = 1; a._rj = null; const n0 = Math.floor(a.n);
    S.put(t.x + Math.cos(from.a) * 45, t.z + Math.sin(from.a) * 45); const was = new Map(); out.gate = +best.toFixed(2); out.through = []; out.in = 0; let k = 0; const ring = t.r - 1.1;
    for (; k < 5000; k++) { __pump(1, 33); if (k % 30 === 0) S.noon(); P.hp = 100; for (const m of a.vis || []) { const d = Math.hypot(m.x - t.x, m.z - t.z), w = was.get(m); if (w && w[0] > ring && d <= ring) { out.in++; const q = Math.min(...G.map(g => Math.hypot(g.x - m.x, g.z - m.z))); if (q > 4.5) out.through.push([+q.toFixed(1), +Math.hypot(m.x - w[1], m.z - w[2]).toFixed(2)]); } was.set(m, [d, m.x, m.z]); } if (a.state === 'siege' || a.gone) break; }
    out.state = a.state; out.secs = Math.round(k * 0.033); out.vis = (a.vis || []).length; out.at = Math.round(Math.hypot(a.x - t.x, a.z - t.z)); out.n = [n0, Math.floor(a.n)]; for (const q of R.armies) q.gone = true; R.setWar(P.fac, F.id, false, true); __pump(10, 33); return out; });
  console.log(J(r)); assert.ok(!r.none, 'a realm to fight and ground to come over'); assert.equal(r.state, 'siege', 'it stands before the fire: ' + J(r)); assert.ok(r.at < 40, 'and near it ' + r.at); assert.ok(r.in >= 6, 'its men came in ' + J(r)); assert.deepEqual(r.through, [], 'by the gate');
});

test('raised further, the fire stands on steps in a wider place: the well and the benches stay, one walks up to it, nothing grows or is built in it', { timeout: 240000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, t = __fire, P = R.player, out = []; S.noon();
    const look = () => { const o = { tier: t.tier, top: +t.top.toFixed(2), well: !!t.well, kinds: (t.stations || []).map(s => s.kind).sort().join() }; S.fp(true);
      // straight at it from eight sides: how high one comes over the ground, and how near
      o.up = []; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.6; S.put(t.x + Math.cos(a) * 15, t.z + Math.sin(a) * 15); R.cam.yaw = Math.atan2(t.x - P.x, t.z - P.z); R.keys.KeyW = true; __pump(95, 33); R.keys.KeyW = false; __pump(6, 33); o.up.push([+(P.y - R.groundAt(P.x, P.z)).toFixed(2), +Math.hypot(P.x - t.x, P.z - t.z).toFixed(2)]); }
      o.acts = S.acts().map(a => a.key + ' ' + a.label); const L = E('objsNear')(t.x, t.z, 11).filter(q => q.alive && !q.cleared); o.wild = L.length; __pump(60, 33); let n = 0, all = 0; for (const c of R.chunks.values()) for (const k in c.decorList || {}) for (const q of c.decorList[k]) { all++; if (Math.hypot(q.x - t.x, q.z - t.z) < 10.2) n++; } o.flowers = [n, all];
      const x0 = P.x, z0 = P.z; P.x = t.x + 200; o.bad = []; for (let i = 0; i < 8; i++) { const a = i * 0.785; o.bad.push(E('setBad')('t_board', t.x + Math.cos(a) * 9, t.z + Math.sin(a) * 9, 0) || 'free'); } P.x = x0; P.z = z0; o.free = S.free('hut').length; return o; };
    while (t.tier < 8) { S.raise(t); if (t.tier === 4 || t.tier === 5 || t.tier === 8) out.push(look()); } return out; });
  for (const o of r) { console.log(J(o)); assert.ok(o.well && o.kinds === 'seat,seat,seat,well', 'its well and benches ' + J([o.tier, o.kinds])); assert.ok(o.up.every(q => q[0] > 0.7 && q[1] < 4), 'up its steps to the foot ' + J(o.up)); assert.ok(o.up.every(q => q[1] > 1.4), 'not into the stone ' + J(o.up));
    assert.equal(o.wild, 0, 'no tree or stone in it'); assert.ok(o.flowers[1] > 40 && o.flowers[0] === 0, 'no flowers in the paving ' + J(o.flowers)); assert.ok(o.bad.every(b => /fire|road/i.test(b)) && o.bad.filter(b => /fire/i.test(b)).length >= 6, 'its room is kept ' + J(o.bad)); assert.ok(o.free > 200, 'and the rest is free ' + o.free); }
  assert.ok(r[0].top > 3 && r[1].top > r[0].top + 4 && r[2].top > r[1].top + 1, 'higher with each stage ' + J(r.map(o => o.top)));
});

test('a town that grew round your fire in an older world stays, and grows on with it', { timeout: 200000 }, async () => {
  const d = JSON.parse(readFileSync(OLD, 'utf8'));
  const r = await ev(d => { const E = __E, R = realmstead, S = __S, out = {}; E('loadGame')(d); R.INTRO.on = false; __pump(20, 33); const t = R.towers.filter(t => t.fac === R.player.fac && t.city).sort((a, b) => b.tier - a.tier)[0]; if (!t) return { none: 1 }; out.was = [t.tier, t.city.houses.length, t.r, t.city.R]; S.raise(t); for (let k = 0; k < 400 && (E('growJob') || E('growQ').length); k++) __pump(5, 33); out.now = [t.tier, t.city.houses.length, t.r, t.city.R]; out.own = E('setTowns')().filter(c => c.t === t).length; return out; }, d);
  console.log(J(r)); assert.ok(!r.none, 'an older realm with its town'); assert.equal(r.now[0], r.was[0] + 1, 'raised'); assert.ok(r.now[1] >= r.was[1] && r.now[2] >= r.was[3] + 15, 'its town stands and the land with it ' + J(r));
});

test('nothing went wrong', () => { assert.deepEqual(errors, []); });
