// One place for each thing in a town, and cards for all there is to buy, build and raise (edits181; the owner, 29 December:
// "make sure that there's only one place to do each thing ... so that they can see what upgrades they're allowed to have, what
// it needs, what it takes. And then there also should be cards with question marks on them that tell you either what level or
// what rank your fire has to be at or your realm has to be at in order for you to upgrade"; and: "there should be an E for interact
// button", "make this game run with as minimal amount of buttons as possible").
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/places.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];
const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };

const HELP = () => {
  const R = realmstead, $ = id => document.getElementById(id);
  window.__get = n => { try { return __E(n); } catch (e) { return undefined; } };
  window.__put = (x, z, y) => { const P = R.player; P.x = x; P.z = z; P.y = y === undefined ? R.groundAt(x, z) : y; P.vx = P.vz = P.vy = 0; };
  window.__noon = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  window.__key = c => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c })); };
  window.__none = () => { for (const i of ['wheel', 'realm', 'colony', 'mapview', 'town', 'court', 'place', 'shop']) $(i).hidden = true; R.player.build = null; };
  window.__open = () => ['wheel', 'realm', 'colony', 'mapview', 'town', 'court', 'place', 'shop'].filter(i => !$(i).hidden);
  window.__acts = () => __E('getActions')().map(a => ({ key: a.key, label: a.label, ok: a.ok, more: a.more }));
  window.__inv = o => { const I = __E('inv'); for (const k in I) if (typeof I[k] === 'number') I[k] = 0; Object.assign(I, o || {}); return I; };
  // your place in the world put at a number of points (null: as it is)
  window.__step = n => { const own = window.__own || (window.__own = __get('standWays')); window.__sw = n === null ? own : () => ({ work: n, trade: 0, land: 0, service: 0, war: 0, renown: 0 }); __E('standWays=window.__sw'); __E('STAND.at=-1e9'); };
  window.__spot = (c, k) => { const s = __E('cityStations')(c).find(s => s.kind === k); if (s) __put(s.x + 0.5, s.z + 0.5, s.y + 0.1); return s; };
  window.__shopAt = (c, kind, stall) => { const s = __E('shopList')(c).find(s => s.kind === kind && (stall === undefined || !!s.stall === stall)); if (!s) return null; const q = __E('cityStations')(c).find(q => q.sk === s.k && q.kind === 'shop'); __put(q.x, q.z, q.y + 0.1); return s; };
  // what stands at the foot of the picture now (else it is looked at ten times a second)
  window.__hud = () => { __pump(1, 16.7); __E('updateHUD')(1); };
  window.__shop = () => { __E('renderShop')(); return [...document.querySelectorAll('#shop-body .tc')].map(__card); };
  // a card as it is read at a glance
  window.__card = e => ({ k: e.className, n: (e.querySelector('.n') || {}).innerText || '', q: !!e.querySelector('.q'), why: ((e.querySelector('.why') || {}).innerText || '').replace(/\s+/g, ' ').trim(), miss: [...e.querySelectorAll('.tcc.no em')].map(x => x.innerText), cost: [...e.querySelectorAll('.tcc')].map(x => x.innerText.replace(/\s+/g, '')), dis: e.disabled === true });
};

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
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
});
after(async () => { if (browser) await browser.close(); });

test('work, goods, money, horses and the guild each have one spot in every town, and each panel holds its own kind of thing and nothing else', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    __none(); __noon(); __inv({ coins: 500, wood: 9 }); const out = { towns: 0, spots: {}, mixed: [], tabs: 0, n: {} };
    const OWN = { board: ['take', 'drop', 'hand'], market: ['buy', 'buy5', 'sell', 'sellall', 'crate', 'crsell'], bank: ['bank', 'loan'], coach: ['horse', 'cart', 'coach'], guild: ['learn', 'hire', 'shopbuy'] };
    for (const c of __E('CITIES')) { out.towns++; for (const k in OWN) { const L = __E('cityStations')(c).filter(s => s.kind === k); const q = out.spots[k] || (out.spots[k] = {}); q[L.length] = (q[L.length] || 0) + 1; if (!L.length) { (out.none || (out.none = [])).push(k + ' ' + c.kind); continue; }
      __noon(); if (k === 'bank') realmstead.setTime(Math.floor(realmstead.time) + 0.1);   // (half past eight: later in the day the banker is out for two minutes, edits243)
      __spot(c, k); const e = __E('getActions')().find(a => a.key === 'E'); if (!e) { out.mixed.push('no E at the ' + k + ' of ' + c.name); continue; } e.run(); const B = [...document.querySelectorAll('#town-body button')]; out.n[k] = (out.n[k] || 0) + B.length; out.tabs += document.querySelectorAll('#town [data-ttab]').length;
      for (const b of B) for (const a of Object.keys(b.dataset)) if (a !== 'n' && a !== 'on' && !OWN[k].includes(a)) out.mixed.push(k + ' has ' + a); __none(); } }
    out.mixed = [...new Set(out.mixed)]; return out;
  });
  console.log(JSON.stringify(r));
  for (const k of ['board', 'market', 'coach', 'guild']) assert.deepEqual(r.spots[k], { 1: r.towns }, 'one ' + k + ' in every town');
  assert.ok((r.none || []).every(q => q === 'bank village'), 'only villages have no bank: ' + r.none);
  assert.deepEqual(r.mixed, [], 'nothing in a panel that belongs to another'); assert.equal(r.tabs, 0, 'and no tabs: a place is one thing');
  for (const k in r.n) assert.ok(r.n[k] > 5, k + ': ' + r.n[k]);
});

test('nothing is sold in two places of a town, and all that could be had before still can', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('tradesAt')) return { none: true };
    __none(); __noon(); const T = __E('SHOP_TRADE'), out = { two: [], lost: [], unsold: [] }, all = __E('CITIES'), I = __inv({ coins: 9999 }), GOODS = __E('GOODS');
    const FOOD = ['berries', 'mushrooms', 'cooked', 'bread', 'fish', 'eggs', 'flour'], posted = c => { __E('openTown')(c, 'market'); const L = [...document.querySelectorAll('#town-body [data-buy]')].map(b => b.dataset.buy); __none(); return L; };
    for (const c of all) { const kinds = [...new Set(__E('cityStations')(c).filter(s => s.kind === 'shop').map(s => s.shop))], by = {}, P = posted(c);
      for (const k of kinds) for (const t of __E('tradesAt')(k, c)) for (const g of Object.keys(t.get || t.xp || { talk: 1 })) (by[g] || (by[g] = new Set())).add(k); for (const g of P) (by[g] || (by[g] = new Set())).add('the trading post');
      // a hot meal and a hot pie are two dishes of two houses
      for (const g in by) if (by[g].size > 1 && !(g === 'food' && [...by[g]].sort().join() === 'pieshop,tavern')) out.two.push(c.name + ': ' + g + ' at ' + [...by[g]].join(' and '));
      for (const g of GOODS) if (!by[g]) out.lost.push(c.name + ' ' + g);
      for (const k of ['coins', ...GOODS]) I[k] = 5; __E('openTown')(c, 'market'); const S = new Set([...document.querySelectorAll('#town-body [data-sell]')].map(b => b.dataset.sell)); for (const g of GOODS) if (!S.has(g)) out.unsold.push(c.name + ' ' + g); __none(); }
    const any = new Set(Object.keys(T).flatMap(k => T[k].flatMap(t => Object.keys(t.get || t.xp || { talk: 1 })))); out.world = ['food', 'warmth', 'health', 'talk', 'combat', 'athletics', 'intrigue', 'building', ...FOOD].filter(g => !any.has(g));
    out.barter = Object.keys(T).flatMap(k => T[k]).filter(t => Object.keys(t.give).join() !== 'coins').map(t => t.label); __inv(); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'tradesAt(trade, town): what a trade sells in a town'); assert.deepEqual(r.two, [], 'sold twice in one town');
  assert.deepEqual(r.lost, [], 'goods that could be bought in a town'); assert.deepEqual(r.unsold, [], 'goods that could be sold there'); assert.deepEqual(r.world, [], 'a meal, warmth, health, talk, skills, food'); assert.deepEqual(r.barter, [], 'a shop sells: goods are sold at the trading post');
});

test('at a counter, a board, a bank or a craft one line stands on the screen, E and a word or two; it opens all there is to do there as cards, picked with 1 to 9 or the arrows and Enter', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    if (!__get('counterActs')) return { none: true };
    __none(); __noon(); __step(0); const c = __E('CITIES').find(c => __E('shopList')(c).some(s => s.kind === 'baker')), I = __inv({ coins: 40 }), out = {}; __shopAt(c, 'baker'); __hud();
    out.line = [...document.querySelectorAll('#prompt .card')].map(e => e.innerText.replace(/\s+/g, ' ').trim()); __key('KeyE'); out.open = __open(); out.name = document.getElementById('shop-title').innerText.replace(/\s+/g, ' ').trim(); out.cards = __shop().map(q => q.n + ' ' + q.cost.join());
    __key('Digit1'); out.one = [I.bread, I.coins]; __key('Enter'); out.enter = [I.bread, I.coins]; __key('ArrowRight'); __key('Enter'); out.right = [I.bread, I.coins]; __key('ArrowLeft'); __key('Enter'); out.left = [I.bread, I.coins]; __key('KeyE'); out.shut = __open();
    // everywhere in the world: one line each, first of that place's, on E, two words at most; the rest behind it, each of which can be found and run
    out.bad = []; out.n = {}; const say = (s, w) => { __put(s.x, s.z, s.y + 0.1); const L = __E('getActions')().filter(a => a.of && a.of.kind === s.kind), top = L.filter(a => !a.more), n = w + ' ' + s.kind + (s.shop || s.craft || ''); out.n[s.kind] = (out.n[s.kind] || 0) + 1;
      if (top.length !== 1 || L[0] !== top[0] || top[0].key !== 'E' || top[0].label.replace(/ · .*/, '').split(' ').length > 2 || L.some(a => a.more && a.key)) out.bad.push(n + ': ' + JSON.stringify(L.map(a => [a.key, a.label, a.more]))); else (out.words || (out.words = {}))[top[0].label] = 1; if (L.some(a => a.card)) out.bad.push(n + ': a card on the screen'); };
    for (const c of __E('CITIES')) { const seen = new Set(); for (const s of __E('cityStations')(c)) { if (!['board', 'market', 'bank', 'coach', 'guild', 'shop', 'craft', 'bench', 'anvil'].includes(s.kind)) continue; const k = s.kind + (s.shop || s.craft || '') + (s.stall || ''); if (seen.has(k)) continue; seen.add(k); say(s, c.name); } }
    out.bad = out.bad.slice(0, 6); out.words = Object.keys(out.words || {}); __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'the panel of a counter'); assert.deepEqual(r.line.filter(l => !/^P Join/.test(l)), ['E Trade'], 'one line (that of the realm whose land it is stands wherever you are in it)'); assert.deepEqual(r.open, ['shop']); assert.match(r.name, /^Bake/); assert.deepEqual(r.cards.slice(0, 2), ['Bread 3', '5 loaves 14']);
  assert.deepEqual(r.one, [1, 37], '1: a loaf'); assert.deepEqual(r.enter, [2, 34], 'Enter: the card it is on'); assert.deepEqual(r.right, [7, 20], 'the arrow goes to the next'); assert.deepEqual(r.left, [8, 17]); assert.deepEqual(r.shut, [], 'E shuts it'); assert.deepEqual(r.bad, []); for (const k of ['board', 'market', 'bank', 'coach', 'guild', 'shop', 'craft']) assert.ok(r.n[k] > 1, k + ': ' + r.n[k]);
});

test('three looks: yours to buy, too dear with what is missing, and a dark ? that names the rank; it turns over when you reach it, and then you gather its price', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('tcard')) return { none: true };
    __none(); __noon(); __step(0); const c = __E('CITIES').find(c => __E('shopList')(c).some(s => s.kind === 'smith' && !s.stall)), S = __E('STEPS'), I = __inv({ coins: 10 }), out = { rank: S[2].n }; delete __E('pth')().kit; __shopAt(c, 'smith', false); __key('KeyE');
    const L = __shop; out.poor = L(); Object.assign(I, { coins: 100, iron: 40 }); out.rich = L(); out.arm0 = __E('boon')('arm'); __key('Digit1'); out.arm1 = __E('boon')('arm'); out.paid = [I.coins, I.iron]; out.shut = L();
    // no key opens a locked one
    __key('Digit1'); __key('Enter'); out.still = [I.coins, I.iron, __E('kit')('arm')]; __step(S[2].at); out.turn = L(); I.coins = 0; out.next = L(); __none(); __step(null); return out;
  });
  console.log(JSON.stringify(r).slice(0, 2400));
  assert.ok(!r.none, 'cards');
  assert.match(r.poor[0].k, /\bdear\b/); assert.deepEqual(r.poor[0].miss, ['−4', '−4'], 'how much is missing of each: ' + JSON.stringify(r.poor[0])); assert.match(r.poor[1].k, /\block\b/); assert.ok(r.poor[1].q && r.poor[1].why.includes(r.rank), 'a ? and the rank: ' + r.poor[1].why); assert.deepEqual(r.poor[1].cost, [], 'no price on what cannot be had');
  assert.match(r.rich[0].k, /\bcan\b/); assert.deepEqual(r.rich[0].miss, []); assert.ok(r.arm1 > r.arm0, 'your blows are the harder for it'); assert.deepEqual(r.paid, [86, 36]);
  assert.match(r.shut[0].k, /\block\b/); assert.deepEqual(r.still, [86, 36, 1], 'locked is locked'); assert.match(r.turn[0].k, /\bturn\b/, 'it turns over'); assert.ok(!r.turn[0].q && r.turn[0].n, 'and shows what it is'); assert.match(r.next[0].k, /\bdear\b/, 'then its price is gathered'); assert.equal(r.next[0].miss.length > 0, true);
});

test('the fire’s next height stands in the build cards, and the one after it as a ? that names the fire it needs', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('fireCards')) return { none: true };
    __none(); __noon(); const P = realmstead.player, out = {}; let ok = null; __inv({ wood: 60, stone: 30 });
    for (let i = 0; i < 4000 && !ok; i++) { const a = i * 0.7, d = 120 + i * 0.6, c = __E('CITIES')[2], x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (realmstead.groundAt(x, z) < 2 || __E('ownerAt')(x, z)) continue; __put(x, z); const s = __E('placementSpot')('torch'); if (s.ok) ok = s; }
    if (!ok) return { spot: false }; __E('tryPlace')('torch'); __pump(2, 16.7); const T = __E('TIERS'), own = () => __E('ownFires')()[0]; out.tier = own() && own().tier; __put(own().x + 1.6, own().z); __key('KeyB'); out.open = __open();
    const fire = () => [...document.querySelectorAll('#w-items .tc')].filter(e => e.dataset.fire || e.querySelector('.q')).slice(0, 2).map(__card); out.two = fire(); out.names = [T[1].name, T[2].name]; __key('Digit1'); __pump(4, 16.7); out.up = own().tier; out.three = fire(); __key('KeyB'); out.shut = __open();
    return out;
  });
  console.log(JSON.stringify(r).slice(0, 2400));
  assert.ok(!r.none, 'the fire’s cards'); assert.notEqual(r.spot, false, 'a place for a torch'); assert.equal(r.tier, 0); assert.deepEqual(r.open, ['wheel']);
  assert.equal(r.two[0].n, r.names[0]); assert.match(r.two[0].k, /\bcan\b/); assert.ok(r.two[1].q && r.two[1].why.includes(r.names[0]), 'the next but one names the fire: ' + r.two[1].why);
  assert.equal(r.up, 1, 'B then 1 raises it'); assert.equal(r.three[0].n, r.names[1], 'and its place is taken by the next'); assert.ok(r.three[1].why.includes(r.names[1])); assert.deepEqual(r.shut, []);
});

test('two presses for a job, a horse, a lesson, a tool, a thing to build: the panel and its number, or Enter for the first; E shuts it', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('cardKeys')) return { none: true };
    __none(); __noon(); __step(0); const c = __E('CITIES')[2], I = __inv({ coins: 60, wood: 40, stone: 20 }), J = __E('jobsState')(), out = {}; J.jobs = [];
    __spot(c, 'board'); __key('KeyE'); out.board = __open(); __key('Digit1'); out.job = J.jobs.length; __key('KeyE'); out.shut = __open(); J.jobs = []; __key('KeyE'); __key('Enter'); out.job2 = J.jobs.length; __none(); J.jobs = [];
    __spot(c, 'coach'); __key('KeyE'); __key('Digit1'); out.horse = !!realmstead.player.riding || __E('mounts').length > 0; out.paid = I.coins; out.left = __open(); realmstead.player.riding = null;
    __none(); __key('KeyC'); const h = document.querySelector('#w-items [data-n="1"]'); out.tool = h && h.dataset.w; __key('Digit1'); out.made = I.wood < 40; __key('KeyC');
    __key('KeyB'); const b = document.querySelector('#w-items [data-w][data-n]'); out.b = b && b.dataset.w; if (b) __key('Digit' + b.dataset.n); out.build = realmstead.player.build; __none();
    __spot(c, 'guild'); I.coins = 9; const x0 = JSON.stringify(__E('skills')); __key('KeyE'); const l = document.querySelector('#town-body [data-learn]'); if (l) __key('Digit' + l.dataset.n); out.lesson = [!!l && +l.dataset.n, I.coins, JSON.stringify(__E('skills')) !== x0]; __none(); __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'numbers press the cards'); assert.deepEqual(r.board, ['town']); assert.equal(r.job, 1, 'E, 1: a job'); assert.equal(r.job2, 1, 'E, Enter: a job'); assert.deepEqual(r.shut, [], 'E shuts it');
  assert.ok(r.horse, 'E, 1: a horse'); assert.equal(r.paid, 55); assert.deepEqual(r.left, []); assert.ok(r.made, 'C, 1: ' + r.tool); assert.equal(r.build, r.b, 'B and its number: ready to place'); assert.ok(r.lesson[0] > 0 && r.lesson[1] === 4 && r.lesson[2], 'a lesson at the guild, E and its number: ' + r.lesson);
});

test('L is your place in the world, at a shop’s counter too; shops are bought at the guild, where the path sends you, and hands are hired there', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    if (!__get('guildCards')) return { none: true };
    __none(); __noon(); __step(0); __E('for(const k in SHOPS) delete SHOPS[k]; colony.shops={};'); const out = {}, c = __E('CITIES')[2]; __inv({ coins: 200 }); __shopAt(c, 'grocer', true); __pump(2, 16.7); __key('KeyL'); out.l = __open(); __key('KeyL'); out.l2 = __open();
    // the path's stall: its way leads to a town, and in the town to the guild
    const g = __E('CHAPTERS').flatMap(c => c.g).find(g => g.id === 'stall'), at = g.at(), q = __E('guildAt')(c); out.at = [Math.round(Math.hypot(at.x - q.x, at.z - q.z))]; __spot(c, 'guild'); __key('KeyE'); out.open = __open();
    const b = document.querySelector('#town-body [data-shopbuy]'); out.first = b && __card(b); const k = b && b.dataset.shopbuy; if (b) b.click(); out.mine = __E('shopsMine')(); out.k = k; out.ok = !!g.ok(); out.wp = !!__E('pth')().wp; __pump(1, 16.7);
    const L = [...document.querySelectorAll('#town-body .shp')].map(__card); out.full = L.map(q => [q.q, q.why]); out.rank = __E('STEPS')[1].n; __none();
    // its own counter: one line, and behind it till, stock and size
    const s = __E('shopBy')(k), st = __E('cityStations')(c).find(o => o.sk === k && o.kind === 'shop'); __put(st.x, st.z, st.y + 0.1); __E('colony').shops[k].t = 6; out.own = __acts().filter(a => /shop|till|stock|bigger/i.test(a.label)); const c0 = __E('inv').coins; __key('KeyE'); out.books = __open(); out.has = [...document.querySelectorAll('#shop-body [data-shop]')].map(b => b.dataset.shop); __key('Digit1'); out.till = __E('inv').coins - c0; __key('KeyE'); out.books2 = __open();
    // a worker, for one press at the guild once you have a fire of your own
    out.fire = __E('ownFires')().length; __spot(c, 'guild'); __key('KeyE'); const h = document.querySelector('#town-body [data-hire]'), n0 = __E('facVillagers')(realmstead.player.fac).length; out.hire = h && __card(h); if (h) { h.click(); __pump(3, 16.7); } out.hands = __E('facVillagers')(realmstead.player.fac).length - n0; __none(); __step(null); __E('for(const k in SHOPS) delete SHOPS[k]; colony.shops={};'); return out;
  });
  console.log(JSON.stringify(r).slice(0, 2600));
  assert.ok(!r.none, 'the guild’s cards'); assert.deepEqual(r.l, ['place'], 'L at a counter'); assert.deepEqual(r.l2, []); assert.ok(r.at[0] < 3, 'the way to the guild: ' + r.at + ' m off'); assert.deepEqual(r.open, ['town']);
  assert.match(r.first.k, /\bcan\b/); assert.deepEqual(r.mine, [r.k]); assert.ok(r.ok && r.wp, 'the goal is reached, and your shop is marked'); assert.ok(r.full.length > 0 && r.full.every(q => q[0] && q[1].includes(r.rank)), 'one is all a Stranger may hold: ' + JSON.stringify(r.full));
  assert.ok(r.own[0].key === 'E' && /^Your shop/.test(r.own[0].label) && r.own.slice(1).every(a => a.more && !a.key) && r.own.some(a => /till/.test(a.label)), JSON.stringify(r.own)); assert.equal(r.till, 6, 'E, 1: the till'); assert.equal(r.has[0], 'till'); assert.ok(r.has.includes('grow') && r.has.includes('sell'), 'its size and its sale in the same panel: ' + r.has); assert.deepEqual(r.books, ['shop']); assert.deepEqual(r.books2, []);
  assert.ok(r.fire > 0, 'a fire of your own (the check before)'); assert.ok(r.hire, 'a worker for hire'); assert.equal(r.hands, 1, 'comes to your land');
});

test('an open panel is drawn once: standing before it changes nothing, and a purchase only what it touched', { timeout: 120000 }, async () => {
  const r = await ev(async () => {
    if (!__get('tcDraw')) return { none: true };
    __none(); __noon(); __inv({ coins: 60, wood: 12 }); if (__get('turnAll')) __E('turnAll')(); /* what the leap in time set going, or the realms' stores, and with them the prices, change while the panel is open */ const c = __E('CITIES')[2], out = {}; __spot(c, 'market'); __key('KeyE'); __pump(3, 16.7); const box = document.getElementById('town-body'); out.rows = box.children.length; const seen = new Set(), O = new MutationObserver(L => { for (const m of L) seen.add([...box.children].find(e => e === m.target || e.contains(m.target)) || box); }); O.observe(box, { childList: true, subtree: true, attributes: true, characterData: true });
    const wait = () => new Promise(q => setTimeout(q, 0)); __pump(120, 16.7); await wait(); out.idle = seen.size; seen.clear(); const row = box.querySelector('[data-sell="wood"]').closest('.tr'); box.querySelector('[data-sell="wood"]').click(); __pump(3, 16.7); await wait(); out.touched = seen.size; out.row = seen.has(row) && row.isConnected; seen.clear();
    __E('inv').coins = 0; __pump(60, 16.7); await wait(); out.poor = box.querySelectorAll('[data-buy]:not(.no)').length; O.disconnect(); __none(); __spot(c, 'board'); const t = performance.now(); for (let i = 0; i < 50; i++) { __E('openTown')(c, ['jobs', 'market', 'bank', 'travel', 'guild'][i % 5]); void document.getElementById('town-body').offsetHeight; } out.ms = (performance.now() - t) / 50; __none(); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'tcDraw'); assert.ok(r.rows > 12); assert.equal(r.idle, 0, 'two seconds, nothing touched'); assert.ok(r.row && r.touched <= 2, 'one sale, its row: ' + r.touched); assert.equal(r.poor, 0, 'a purse gone empty is seen at once'); assert.ok(r.ms < 25, 'a panel opens in ' + r.ms.toFixed(1) + ' ms');
});

test('what you had made better is saved with you, and a world from before opens as it was; no errors', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    if (!__get('kitUp')) return { none: true };
    __none(); __noon(); __step(100); __inv({ coins: 400, wood: 60, iron: 30, planks: 30 }); const out = {}; delete __E('pth')().kit; out.up = [__E('kitUp')('arm'), __E('kitUp')('arm')]; const J = __E('jobsState')(); J.cart = { x: realmstead.player.x + 3, z: realmstead.player.z, yaw: 0, hitched: false, crates: [] }; out.six = __E('cartMax')(); out.grow = __E('cartGrow')(); out.nine = __E('cartMax')();
    const d = JSON.parse(JSON.stringify(__E('serialize')())); __step(null); __E('loadGame')(d); __pump(4, 16.7); out.kit = __E('kit')('arm'); out.cart = __E('cartMax')();
    const old = JSON.parse(JSON.stringify(d)); for (const k of ['kit', 'lk', 'ls']) { const p = (old.skills && old.skills.path) || (old.player && old.player.skills && old.player.skills.path); if (p) delete p[k]; } __E('loadGame')(old); __pump(4, 16.7); out.none0 = __E('kit')('arm'); __E('openTown')(__E('CITIES')[2], 'guild'); __pump(2, 16.7); out.open = __open(); __none(); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'what you carry, made better'); assert.deepEqual(r.up, [true, true]); assert.deepEqual([r.six, r.grow, r.nine], [6, true, 9], 'a cart for six crates, then nine'); assert.equal(r.kit, 2); assert.equal(r.cart, 9); assert.equal(r.none0, 0, 'an older world has none of it'); assert.deepEqual(r.open, ['town']);
  assert.deepEqual(errors, [], 'no errors on the page');
});
