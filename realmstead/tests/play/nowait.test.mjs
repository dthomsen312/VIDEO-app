// The way up never waits (edits149; the owner, 26 December: "a lot of social mobility and upward mobility for the player to
// navigate ... even if you're starting at the bottom with nothing. You'll be able to figure it out"). A bot that played three
// worlds from nothing, doing what the path asks, stood still where the path did: seven minutes for a dawn, for ever for a school
// no scholar came to (its hands all took the second places at the lumber camp), for ever for a horse where none lives, and its
// first chest was 39 m under a hill. What comes by itself is now passed over and paid for when it comes.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/nowait.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
const errors = [];
const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };

const HELP = () => {
  const R = realmstead;
  // the path with every goal before this one done and it and all after it not; put back by the function given
  window.__upto = id => { const p = R.pth(), was = Object.assign({}, p.done), put = () => { for (const k in p.done) delete p.done[k]; Object.assign(p.done, was); };
    for (const k in p.done) delete p.done[k]; out: for (const C of R.CHAPTERS) for (const g of C.g) { if (g.id === id) break out; p.done[g.id] = 1; } return put; };
  window.__goal = id => R.CHAPTERS.flatMap(C => C.g).find(g => g.id === id);
  window.__now = () => { const c = R.curGoal(); return c && c.g.id; };
  window.__path = n => { for (let i = 0; i < (n || 1); i++) __E('pathTick')(1); };
  window.__put = (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; };
  window.__work = (type, dx, dz) => __E('buildFor')(__E('MY_ID'), R.player.fac, { type, x: __fire.x + dx, z: __fire.z + dz, face: 0 });
  window.__folk = (n, x, z) => { for (let i = 0; i < n; i++) __E('spawnUnit')('villager', R.player.fac, x + i, z); };
  window.__clearFolk = () => { for (const m of R.mobs) if (m.kind === 'villager' && m.fac === R.player.fac) m.dead = true; };
};

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(800); await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
  await page.evaluate(HELP);
  // a fire lit where the world began and raised to the Campfire; the clock held, so nothing comes by itself but what a test lets come
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player; __put(R.spawn.x, R.spawn.z);
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 1) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; __E('timeSpeed=0'); R.step(3, 1 / 30); return { tier: t.tier, x: t.x, z: t.z };
  });
});
after(async () => { if (browser) await browser.close(); });

test('the path never waits on a dawn: the Hearth is asked for next, and the dawn is paid for when it comes', { timeout: 60000 }, async () => {
  assert.ok(T && T.tier === 1, 'a realm of your own at the Campfire: ' + JSON.stringify(T));
  const r = await ev(() => {
    const R = realmstead, p = R.pth(), c = p.c, put = __upto('dawn'), d0 = c.dawn, coins0 = __E('inv').coins || 0, out = {};
    try { delete c.dawn; out.asks = __now(); __path(2); out.done0 = !!p.done.dawn; const n = __E('inv').coins || 0;
      c.dawn = 1; __path(1); out.done1 = !!p.done.dawn; out.paid = (__E('inv').coins || 0) - n; out.still = __now(); }
    finally { put(); if (d0 === undefined) delete c.dawn; else c.dawn = d0; __E('inv').coins = coins0; }
    return out;
  });
  assert.equal(r.asks, 'hearth', 'after the meat is cooked: ' + JSON.stringify(r));
  assert.equal(r.done0, false, 'no dawn yet'); assert.equal(r.done1, true, 'the dawn is marked'); assert.equal(r.paid, 10); assert.equal(r.still, 'hearth');
});

test('while your scholars are at a subject the path moves on, and it is paid for when they have it', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, C = __E('colony'), p = R.pth(), tech = Object.assign({}, C.tech), put = __upto('learn'), out = {}, G = __goal('learn'), val = __E('val');
    const s = __work('school', 16, 6); C.tech = {}; C.research = null; C.rp = 0; const coins0 = __E('inv').coins || 0;
    try {
      out.ask0 = __now(); out.n0 = G.n !== undefined ? val(G.n) : 0;
      C.research = 'agriculture'; C.rp = 6.4; out.empty = __now(); out.t = val(G.t); out.n = G.n !== undefined ? val(G.n) : 0; out.v = G.v ? G.v() : null;
      __clearFolk(); __folk(1, s.x, s.z + 3); __E('assignJobs')(R.player.fac); out.hands = s.workers.length; out.busy = __now();
      __path(2); out.done0 = !!p.done.learn; C.rp = 15; R.colonyTick(); out.has = !!C.tech.agriculture; const n = __E('inv').coins || 0; __path(1); out.done1 = !!p.done.learn; out.paid = (__E('inv').coins || 0) - n; out.after = __now();
    } finally { put(); C.tech = tech; C.research = null; C.rp = 0; __E('inv').coins = coins0; __clearFolk(); __E('removeStruct')(s); }
    return out;
  });
  assert.equal(r.ask0, 'learn', 'no subject chosen: the path asks for one: ' + JSON.stringify(r)); assert.equal(r.n0, 0, 'and has nothing to count');
  assert.equal(r.empty, 'learn', 'a subject and nobody to study it: still asked for'); assert.match(r.t, /Agriculture/i); assert.equal(r.n, 15); assert.equal(r.v, 6);
  assert.equal(r.hands, 1); assert.equal(r.busy, 'barracks', 'a scholar at it: the next thing to do is asked for');
  assert.equal(r.done0, false); assert.equal(r.has, true); assert.equal(r.done1, true, 'learned: marked'); assert.equal(r.paid, 30); assert.equal(r.after, 'barracks');
});

test('each of your workplaces has one pair of hands before any has two; an empty one takes a hand from where there are two', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, fac = R.player.fac, go = () => __E('assignJobs')(fac), L = [], at = () => L.map(s => (s.workers || []).filter(m => !m.dead && m.job === s).length), out = {};
    try {
      __clearFolk(); L.push(__work('lumber', 14, 0)); __folk(2, __fire.x + 12, __fire.z); go(); out.camp = at();
      L.push(__work('farm', -22, 0), __work('school', 0, 26)); out.built = L.filter(Boolean).length;
      go(); out.one = at(); go(); out.two = at(); go(); out.same = at();   // (one a tick)
      __folk(1, __fire.x + 12, __fire.z); go(); out.third = at(); __folk(1, __fire.x + 12, __fire.z); go(); out.fourth = at(); go(); out.settled = at();
      out.tools = L[2].workers.map(m => !!m.toolMesh); out.trees = L[2].workers.map(m => !!m.tree);
    } finally { __clearFolk(); for (const s of L) if (s) __E('removeStruct')(s); }
    return out;
  });
  assert.equal(r.built, 3, JSON.stringify(r)); assert.deepEqual(r.camp, [2], 'both at the camp while it is all there is');
  assert.deepEqual(r.one, [1, 1, 0], 'one goes to the empty farm'); assert.deepEqual(r.two, r.one, 'nobody left with a mate to spare'); assert.deepEqual(r.same, r.one);
  assert.deepEqual(r.third, [1, 1, 1], 'the next settler goes to the school, not to the nearer camp');
  assert.equal(r.fourth.reduce((a, b) => a + b), 4); assert.deepEqual(r.settled, r.fourth, 'and there it rests'); assert.deepEqual(r.tools, [false], 'a scholar carries no axe'); assert.deepEqual(r.trees, [false]);
});

test('a realm no player rules fills its workplaces as it did: the nearest first', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, F = R.factions.find(f => !f.fallen && f.ruler === 'ai' && f.id !== 'out'), own = __E('facVillagers')(F.id), out = {}, X = __fire.x + 60, Z = __fire.z + 60;
    const keep = own.map(m => [m, m.fac]); for (const [m] of keep) m.fac = null; const was = __E('structs').filter(s => s.fac === F.id && __E('WORK_IDS').has(s.type)); for (const s of was) s.fac = 'nobody';
    const a = { type: 'lumber', fac: F.id, x: X, z: Z, id: -91, workers: [] }, b = { type: 'farm', fac: F.id, x: X + 30, z: Z, id: -92, workers: [] }; __E('structs').push(a, b); const n0 = R.mobs.length;
    try { for (let i = 0; i < 2; i++) __E('spawnUnit')('villager', F.id, X + i, Z + 2); __E('assignJobs')(F.id); __E('assignJobs')(F.id); out.a = a.workers.length; out.b = b.workers.length; }
    finally { for (const m of R.mobs.slice(n0)) m.dead = true; const S = __E('structs'); S.splice(S.indexOf(a), 1); S.splice(S.indexOf(b), 1); for (const s of was) s.fac = F.id; for (const [m, f] of keep) m.fac = f; }
    return out;
  });
  assert.deepEqual(r, { a: 2, b: 0 });
});

test('with no wild horse about, the path points at a stable and asks its hire; with one, at the horse and asks grain', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, G = __goal('horse'), was = [], home = [P.x, P.z], out = {}, n = __E('INNS').length; for (const m of R.mobs) if (m.kind === 'horse' && !m.dead) { was.push(m); m.dead = true; }
    try {
      const c = __E('nearTown()'), a = G.at(); out.at = !!a; out.need = G.need(); if (a) out.gate = a === __E('gateOf')(c) || __E('INNS').some(i => i.stations.includes(a));
      __put(c.anchor.x, c.anchor.z); const b = G.at(); out.in = b && (b.kind || 'gate'); __put(...home);
      R.spawnAnimal('horse', P.x + 20, P.z); const m = R.mobs[R.mobs.length - 1], h = G.at(); out.wild = h === m; out.needWild = G.need(); m.dead = true;
    } finally { for (const m of was) m.dead = false; __put(...home); }
    return out;
  });
  assert.equal(r.at, true, 'an arrow all the same: ' + JSON.stringify(r)); assert.equal(r.gate, true, 'the gate of the nearest town, or an inn on the road'); assert.deepEqual(r.need, { coins: 5 });
  assert.ok(['coach', 'stable'].includes(r.in), 'inside the walls: where horses are hired (' + r.in + ')'); assert.equal(r.wild, true); assert.deepEqual(r.needWild, { grain: 2 });
});

test('the first chest asked for stands in the open; later ones count the way down, and a cave is shown by its mouth', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, a = __goal('chest').at(), near = R.nearChest(900), g = a && R.groundAt(a.x, a.z), L = __E('chestsNear(900)');
    const cost = c => { const w = c.m || c; return Math.hypot(w.x - P.x, w.z - P.z) + (c.m ? 6 * Math.max(0, c.m.y - c.y) : 0); }, best = L.slice().sort((p, q) => cost(p) - cost(q))[0], b = __goal('three').at();
    const cave = L.filter(c => c.m).sort((p, q) => cost(p) - cost(q))[0], taken = R.pth().ch, was = Object.assign({}, taken); for (const c of L) if (c !== cave) taken[c.k] = 1; const m = __goal('three').at(), f = __goal('chest').at(); for (const k in taken) delete taken[k]; Object.assign(taken, was);
    return { nearCave: !!near.m, open: !!a && !a.m && Math.abs((a.y === undefined ? g : a.y) - g) < 2.5, three: b === (best.m || best), mouth: m === cave.m, onlyCave: f === cave.m };
  });
  assert.equal(r.nearCave, true, 'on this seed the nearest chest is in a cave'); assert.equal(r.open, true, 'the first asked for is not: ' + JSON.stringify(r));
  assert.equal(r.three, true); assert.equal(r.mouth, true, 'a cave by its way in'); assert.equal(r.onlyCave, true, 'and with nothing else about, the first one too');
});

test('a sword: the arrow is on what is short, then on an anvil', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, inv = __E('inv'), was = { wood: inv.wood, iron: inv.iron }, home = [P.x, P.z], G = __goal('sword'), out = {};
    try {
      Object.assign(inv, { wood: 60, iron: 0 }); const a = G.at(), s = __E('shortAt')({ wood: 6, iron: 6 }); out.short = !!a && a === s;
      Object.assign(inv, { wood: 6, iron: 6 }); const b = G.at(), c = __E('CITIES').filter(c => c.t && c.t.fac && __E('cityStations')(c).some(q => q.kind === 'anvil')).sort((p, q) => Math.hypot(p.x - P.x, p.z - P.z) - Math.hypot(q.x - P.x, q.z - P.z))[0];
      out.gate = !!b && b === __E('gateOf')(c); __put(c.anchor.x, c.anchor.z); const d = G.at(); out.in = d && d.kind;
    } finally { Object.assign(inv, was); __put(...home); }
    return out;
  });
  assert.deepEqual(r, { short: true, gate: true, in: 'anvil' });
});

test('from the second fire to the strongest realm there is always a next thing: Plenty, Riches, then The great game', { timeout: 60000 }, async () => {
  const r = await ev(() => { const R = realmstead, L = R.CHAPTERS.filter(C => ['Strength', 'Plenty', 'Riches', 'The great game', 'Legend'].includes(C.n)).map(C => [C.n, C.g.map(g => g.id)]), all = R.CHAPTERS.flatMap(C => C.g.map(g => g.id)), W = __E('WORK').concat(__E('BUILD')), eff = __E('effCost');
    const cost = { mine: 'mine', market: 'market', bakery: 'bakery', warroom: 'warroom' }, wrong = []; for (const id in cost) { const g = __goal(id), w = W.find(w => w.id === cost[id]); if (!g || JSON.stringify(g.need()) !== JSON.stringify(eff(w.cost))) wrong.push(id); }
    const card = __E('GOAL_CARD'), cards = ['mine', 'market', 'homes', 'bakery', 'warroom', 'sawmill', 'claypit', 'kiln', 'forge'].map(id => card[id]); return { L, once: new Set(all).size === all.length, wrong, cards, paid: R.CHAPTERS.flatMap(C => C.g).every(g => g.rw[0] > 0 && g.rw[1] > 0) }; });
  assert.deepEqual(r.L, [['Strength', ['barracks', 'troops', 'shops', 'two']], ['Plenty', ['mine', 'market', 'homes', 'bakery', 'sell', 'learn3', 'folk', 'happy']], ['Riches', ['shops5', 'fine', 'sawmill', 'claypit', 'kiln', 'center']], ['The great game', ['outgrow', 'warroom', 'forge', 'army']], ['Legend', ['peak', 'egg', 'fly', 'win', 'beacon', 'crown']]]);
  assert.equal(r.once, true, 'no goal twice'); assert.deepEqual(r.wrong, [], 'each asks what the thing costs'); assert.deepEqual(r.cards, ['mine', 'market', 'hut', 'bakery', 'warroom', 'sawmill', 'claypit', 'kiln', 'forge'], 'and its card is on the wheel'); assert.equal(r.paid, true);
});

// (bots at minute 80 held 249 wood and 231 grain they had never sold, and had 800 coins at minute 17 they put into nothing: the two things
// a realm grows rich by, and the path named neither. Then a Grand Beacon's 900 coins of bricks and steel stood for an hour)
test('what a realm makes is sold: the coins are counted, and the arrow is on a trading post', { timeout: 60000 }, async () => {
  const r = await ev(() => { const R = realmstead, P = R.player, put = __upto('sell'), c = __E('nearTown')(), g = __goal('sell'), was = [P.x, P.z], n0 = R.pth().c.sold; R.pth().c.sold = 0;
    try { __path(); const out = { now: __now(), n: g.n, v0: g.v(), far: __E('PT').at && Math.round(Math.hypot(__E('PT').at.x - c.x, __E('PT').at.z - c.z) - c.R) }; R.give('wood', 30); const c0 = R.inv.coins; __E('marketDo')(c, 'wood', 20, false); out.got = R.inv.coins - c0; out.v = g.v();
      R.give('coins', 50); const v = g.v(); __E('marketDo')(c, 'wood', 3, true); out.bought = g.v() - v; const m = __E('townSpots')(c).find(s => s.kind === 'market'); __put(c.anchor.x, c.anchor.z); __path(2); out.in = Math.round(Math.hypot(__E('PT').at.x - m.x, __E('PT').at.z - m.z)); return out; }
    finally { put(); R.pth().c.sold = n0; __put(...was); } });
  assert.equal(r.now, 'sell'); assert.equal(r.n, 60); assert.equal(r.v0, 0); assert.ok(r.far < 30, 'the nearest town: ' + JSON.stringify(r)); assert.ok(r.got >= 20); assert.equal(r.v, r.got, 'the coins got are counted'); assert.equal(r.bought, 0, 'buying is not selling'); assert.equal(r.in, 0, 'and in town, the trading post itself');
});

test('coins go into shops: five of them, then one made the finest, each with where and how much', { timeout: 60000 }, async () => {
  const r = await ev(() => { const R = realmstead, S = R.SHOPS, was = JSON.stringify(S), rec = __E('colony').shops, L = R.shopList(__E('nearTown')()).filter(s => !S[s.k]).slice(0, 2), put = __upto('shops5'), out = {}; const g5 = __goal('shops5'), gf = __goal('fine'); out.n = g5.n; out.w5 = !!(g5.when && 1); out.at = !!g5.at(); out.at3 = !!(__goal('shops').at && __goal('shops').at());
    __E('colony').shops = {}; for (const [i, s] of L.entries()) { S[s.k] = { o: __E('MY_ID'), lv: 1 + i }; __E('colony').shops[s.k] = { lv: 1 + i, t: 0, st: {}, at: __E('time'), w: 25 }; }
    out.need = gf.need().coins; out.want = __E('shopPrice')(L[1], 3); out.ok1 = gf.ok(); out.near = Math.round(Math.hypot(gf.at().x - L[1].cx, gf.at().z - L[1].cz)); S[L[1].k].lv = 3; out.ok2 = gf.ok();
    for (const s of L) delete S[s.k]; __E('colony').shops = rec; put(); out.same = JSON.stringify(S) === was; return out; });
  assert.equal(r.n, 5); assert.equal(r.w5, true, 'only when your step lets you hold five'); assert.equal(r.at, true); assert.equal(r.at3, true, 'the third shop has an arrow too'); assert.equal(r.need, r.want, 'the next size of the one nearest its finest'); assert.equal(r.near, 0); assert.equal(r.ok1, false); assert.equal(r.ok2, true); assert.equal(r.same, true);
});

test('a workshop that needs a subject: the subject first, passed over while scholars are at one, then the place and its goods', { timeout: 60000 }, async () => {
  const r = await ev(() => { const R = realmstead, C = __E('colony'), was = [C.tech, C.research, C.rp], put = __upto('sawmill'), g = __goal('sawmill'), f = __goal('forge'), out = {}, eff = __E('effCost'), W = id => __E('WORK').find(w => w.id === id).cost, val = __E('val'); let s = null;
    try { C.tech = {}; C.research = null; out.a = [val(g.t), g.key, g.need(), __now()]; s = __work('school', 14, 5); __clearFolk(); __folk(1, __fire.x + 12, __fire.z + 5); __E('assignJobs')(R.player.fac); C.research = 'agriculture'; out.b = __now(); C.research = null; C.tech = { carpentry: 1 }; out.c = [val(g.t), g.key, JSON.stringify(g.need()) === JSON.stringify(eff(W('sawmill'))), __now()];
      C.tech = {}; out.f = [val(f.t)]; C.tech = { masonry: 1 }; out.f.push(val(f.t)); C.tech = { masonry: 1, smelting: 1 }; out.f.push(val(f.t)); C.tech = {}; for (const G of R.CHAPTERS) for (const q of G.g) R.pth().done[q.id] = 1; delete R.pth().done.peak; const h = __E('pathPage')(); out.list = ['Raise a sawmill', 'Raise a kiln', 'Raise a forge'].filter(w => h.includes('>' + w + '<')); return out; }
    finally { [C.tech, C.research, C.rp] = was; put(); __clearFolk(); if (s) __E('removeStruct')(s); } });
  assert.deepEqual(r.list, ['Raise a sawmill', 'Raise a kiln', 'Raise a forge'], 'the list of chapters names the places, not a subject twice');
  assert.deepEqual(r.a, ['Learn Carpentry', 'K', null, 'sawmill']); assert.notEqual(r.b, 'sawmill', 'scholars at work: the path goes on'); assert.deepEqual(r.c, ['Raise a sawmill', 'B', true, 'sawmill']); assert.deepEqual(r.f, ['Learn Masonry', 'Learn Smelting', 'Raise a forge']);
});

test('a clay pit and a kiln are asked for only where red clay lies on your land, and the arrow is on the clay', { timeout: 60000 }, async () => {
  const r = await ev(() => { const R = realmstead, put = __upto('claypit'), g = __goal('claypit'), k = __goal('kiln'), t = __fire, out = {}, about = () => { __E('ROCKG.at=-1e9'); return [!!g.when(), !!k.when()]; }, reg = __E('regionAt'), was = [], C = __E('colony'), tech = C.tech; C.tech = {};
    for (const o of __E('objsNear')(t.x, t.z, t.r + 20)) if (o.t === 13 && o.alive) { o.alive = false; was.push(o); } const c = __E('chunkAt')(Math.floor((t.x + 6) / 48), Math.floor(t.z / 48)), o = { t: 13, x: t.x + 6, z: t.z, y: 0, alive: true, s: 1, hp: 4, c };
    try { out.none = about(); R.give('wood', 60); __E('regionAt=()=>1'); c.objs.push(o); out.some = about(); out.now = __now(); __path(); const at = __E('PT').at; out.at = at && Math.round(Math.hypot(at.x - o.x, at.z - o.z)); __E('regionAt=()=>0'); out.not = about(); return out; }
    finally { window.__reg = reg; __E('regionAt=window.__reg'); const i = c.objs.indexOf(o); if (i >= 0) c.objs.splice(i, 1); for (const q of was) q.alive = true; __E('ROCKG.at=-1e9'); C.tech = tech; put(); } });
  assert.deepEqual(r.none, [false, false]); assert.deepEqual(r.some, [true, true]); assert.equal(r.now, 'claypit'); assert.equal(r.at, 0); assert.deepEqual(r.not, [false, false], 'a clay bank by a river is no clay flat');
});

// (a bot with all a City Center costs followed the arrow to its second fire, a new Torch: the nearest of its fires, not the one to be raised)
test('with several fires, what is built or raised at home is shown at the greatest of them', { timeout: 60000 }, async () => {
  const r = await ev(() => { const R = realmstead, t = __fire, put = __upto('center'), was = [R.player.x, R.player.z], out = {}; let s = null; for (const k in R.TIERS[4].cost) R.give(k, R.TIERS[4].cost[k]);
    try { s = __E('buildFor')(__E('MY_ID'), R.player.fac, { type: 'torch', x: t.x + 120, z: t.z, hutN: 2 }) || R.towers.find(q => q !== t && q.fac === R.player.fac); out.n = R.towers.filter(q => q.fac === R.player.fac).length; __put(t.x + 114, t.z); __path(2); const at = __E('PT').at; out.now = __now(); out.home = Math.round(Math.hypot(at.x - t.x, at.z - t.z)); const h = __goal('farm').at(); out.farm = Math.round(Math.hypot(h.x - t.x, h.z - t.z)); return out; }
    finally { put(); if (s) __E('removeStruct')(s); __put(...was); } });
  assert.equal(r.n, 2); assert.equal(r.now, 'center'); assert.equal(r.home, 0, 'the fire to be raised'); assert.equal(r.farm, 0);
});

// (what earns comes before what costs: a City Center is 500 coins of bricks, planks and iron, asked for before any stall but the first, and one
// world's bot saved half an hour for it; and 31337's land has no rock within 24 m of anywhere, so the mine asked for could not be built)
test('a mine may stand where rock is within a walk, and gives the iron and coal within it; where there is none it is not asked for', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, rock = o => o.alive && [3, 4, 8, 12, 21, 22].includes(o.t), out = {}, gone = [], home = [P.x, P.z], yaw = R.cam.yaw, t = __fire, put = __upto('mine'); let p = null, q = null;
    const near = (x, z, d) => __E('objsNear')(x, z, d).filter(o => rock(o) && Math.hypot(o.x - x, o.z - z) < d), ctr = o => Math.hypot(o.x - p.x, o.z - p.z);
    R.give('wood', 200); R.give('stone', 200);
    try {
      for (let ring = 0; ring < 4 && !p; ring++) for (let a = 0; a < 16 && !p; a++) { const g = a * Math.PI / 8 + ring * 0.2; __put(t.x + Math.sin(g) * (7 + ring * 2), t.z + Math.cos(g) * (7 + ring * 2)); R.cam.yaw = g + Math.PI; q = __E('placementSpot')('mine'); if ((q.ok || /rock/.test(q.why)) && !(q.mine && q.mine.adit)) p = { x: q.x, z: q.z }; }
      if (!p) return { none: true };
      for (const o of near(p.x, p.z, 30)) { o.alive = false; gone.push(o); } let far = near(p.x, p.z, 78);
      if (far.length < 3) { const mk = __E('mkObj'), c = __E('chunkAt')(Math.floor((p.x + 55) / 48), Math.floor(p.z / 48)); for (let i = 0; i < 3; i++) { const o = mk(3, p.x + 55 + i, p.z + i * 2, R.groundAt(p.x + 55, p.z), 900 + i, 7, c); o.alive = true; o.cleared = false; c.objs.push(o); gone.push(Object.assign(o, { mine: 1 })); } far = near(p.x, p.z, 78); }
      out.far = far.length; q = __E('placementSpot')('mine'); out.ok = q.ok; out.why = q.why; out.asked = __now();
      const iron = { t: 4, x: p.x + 50, z: p.z, y: 0, alive: true, s: 1, hp: 6 }, c2 = __E('chunkAt')(Math.floor(iron.x / 48), Math.floor(iron.z / 48)); c2.objs.push(iron); const m = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'mine', x: p.x, z: p.z, face: 0 }); out.ores = m && m.ores; if (m) __E('removeStruct')(m); c2.objs.splice(c2.objs.indexOf(iron), 1);
      for (const o of near(p.x, p.z, 130)) { o.alive = false; gone.push(o); } __E('ROCKG.at=-1e9'); out.q2 = __E('placementSpot')('mine').ok; out.not = __now();
    } finally { put(); for (const o of gone) { if (o.mine) { o.c.objs.splice(o.c.objs.indexOf(o), 1); } else o.alive = true; } __put(...home); R.cam.yaw = yaw; __E('ROCKG.at=-1e9'); }
    return out;
  });
  assert.equal(r.none, undefined, 'a level place on your own land'); assert.ok(r.far >= 3); assert.equal(r.ok, true, 'rock within 80 m will do: ' + JSON.stringify(r)); assert.equal(r.asked, 'mine'); assert.equal(r.ores.iron, true, 'and the iron within it is dug');
  assert.equal(r.q2, false, 'with none it may not stand'); assert.equal(r.not, 'market', 'and the path passes on');
});

test('homes, settlers, learning and contentment are counted; what comes by itself is passed over until it stops coming', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, C = __E('colony'), fac = R.player.fac, out = {}, S = [], keep = { tech: C.tech, rs: C.research, rp: C.rp, court: C.court && C.court.mood }, t0 = __fire.tier, G = id => __goal(id); let put = __upto('homes');
    try {
      out.homes0 = G('homes').v(); S.push(__work('hut', 20, 10), __work('hut', -20, 14)); out.homes2 = G('homes').v(); out.homesN = G('homes').n; put();
      put = __upto('learn3'); C.tech = { agriculture: true }; C.research = null; out.idle = __now(); out.k = G('learn3').v();
      S.push(__work('school', 16, -14)); __clearFolk(); __folk(1, __fire.x + 14, __fire.z - 12); __E('assignJobs')(fac); C.research = 'carpentry'; out.busy = __now(); put();
      put = __upto('folk'); C.research = null; __clearFolk(); __folk(2, __fire.x + 5, __fire.z); __fire.tier = 2; out.folkN = G('folk').n; out.folk = G('folk').v(); out.room = __E('newcomerRoom')(fac, 2); out.coming = __now(); __folk(4, __fire.x + 5, __fire.z + 2); out.room2 = __E('newcomerRoom')(fac, 2); out.full = __now(); put();
      put = __upto('happy'); const m = __E('courtState')(); C.court.mood = 41.6; out.mood = G('happy').v(); out.sad = __now(); C.court.mood = 60; __path(1); out.glad = !!R.pth().done.happy;
    } finally { put(); __fire.tier = t0; C.tech = keep.tech; C.research = keep.rs; C.rp = keep.rp; if (keep.court !== undefined) C.court.mood = keep.court; __clearFolk(); for (const s of S) if (s) __E('removeStruct')(s); }
    return out;
  });
  assert.equal(r.homes0, 0); assert.equal(r.homes2, 2, JSON.stringify(r)); assert.equal(r.homesN, 3);
  assert.equal(r.idle, 'learn3', 'scholars with nothing to study: the path asks for a subject'); assert.equal(r.k, 1); assert.equal(r.busy, 'folk', 'scholars at work: passed over');
  assert.equal(r.folkN, 8); assert.equal(r.folk, 2); assert.equal(r.room, 4); assert.equal(r.coming, 'happy', 'room for settlers: they come by themselves'); assert.equal(r.room2, 0); assert.equal(r.full, 'folk', 'no room left: asked for');
  assert.equal(r.mood, 42); assert.equal(r.sad, 'happy'); assert.equal(r.glad, true);
});

// (the glow round "Choose a gift" was a growing shadow: painted again every frame for as long as the gift waits)
test('what moves on the screen without end is only faded or moved, never painted again', { timeout: 60000 }, async () => {
  const r = await ev(() => { const out = [], b = document.getElementById('giftbtn'), was = b.hidden; b.hidden = false;
    for (const S of [...document.styleSheets].filter(S => !S.href)) for (const R of S.cssRules) { if (!R.style || R.style.animationIterationCount !== 'infinite') continue;
      const K = [...S.cssRules].find(q => q.type === CSSRule.KEYFRAMES_RULE && q.name === R.style.animationName), P = new Set(); for (const k of K.cssRules) for (let i = 0; i < k.style.length; i++) P.add(k.style[i]); out.push([R.selectorText, [...P].filter(p => !['opacity', 'transform', 'filter'].includes(p))]); }
    const g = document.getAnimations().find(a => a.effect.target === b); const res = { out, glow: !!g && (g.effect.pseudoElement || '') }; b.hidden = was; return res; });
  assert.ok(r.out.length >= 4, JSON.stringify(r)); assert.deepEqual(r.out.filter(q => q[1].length), []); assert.equal(r.glow, '::after', 'a gift that waits still glows');
});

test('no page errors', () => { assert.deepEqual(errors, []); });
