// Shops of your own (edits144; the owner, 26 December: "a tycoon that genuinely feels like there is a lot of social mobility
// and upward mobility for the player to navigate ... even if you're starting at the bottom with nothing"): every counter in a
// town can be bought, from a market stall for the pay of one job to a tavern. The till fills day by day, stock from your own
// farms and mines sells there at twice its worth, three sizes each seen from the street, people come to the counter and pay.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/shops.test.mjs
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
const near = (a, b, d, m) => assert.ok(Math.abs(a - b) <= d, m + ': ' + a + ' against ' + b);

const HELP = () => {
  const R = realmstead;
  window.__get = n => { try { return __E(n); } catch (e) { return undefined; } };
  window.__put = (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; };
  window.__noon = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  window.__acts = () => __E('getActions')().map(a => ({ key: a.key, label: a.label, ok: a.ok }));
  window.__key = c => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c })); };
  // every shop there is, and the nearest of a sort to the player
  window.__shops = f => __E('CITIES').flatMap(c => __E('shopList')(c)).filter(f || (() => true));
  window.__at = s => { __put(s.cx, s.cz); __pump(2, 16.7); };
  window.__wipe = () => { __E('for(const k in SHOPS) delete SHOPS[k]; colony.shops={};'); };
  window.__step = n => { const own = window.__own || (window.__own = __get('standWays')); window.__sw = n === null ? own : () => ({ work: n, trade: 0, land: 0, service: 0, war: 0, renown: 0 }); __E('standWays=window.__sw'); __E('STAND.at=-1e9'); };
  // the clock put forward by part of a day, with the shops told of it
  window.__days = d => { R.setTime(R.time + d); __E('shopTick(9)'); };
  window.__coins = n => { if (n !== undefined) __E('inv').coins = n; return __E('inv').coins || 0; };
  window.__rec = k => JSON.parse(JSON.stringify(__E('colony').shops[k] || null));
  // a town at peace with you, big enough to have shops of its own
  window.__town = () => { const A = __E('atWar'), P = R.player; return __E('CITIES').filter(c => c.t && c.t.fac && !(P.fac && A(P.fac, c.t.fac))).map(c => [__E('shopList')(c).filter(s => !s.stall).length, c]).sort((a, b) => b[0] - a[0])[0][1]; };
};

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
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

test('every trade in every town has a counter to buy, each its own place, worth more in a greater town; a library and a school are nobody’s to sell', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    const L = __shops(), W = __E('shopWorth'), T = __E('shopTake'), out = { n: L.length, keys: new Set(L.map(s => s.k)).size, kinds: [...new Set(L.map(s => s.kind))].sort(), stalls: L.filter(s => s.stall).length };
    // the counter you stand at belongs to the shop, and so does a tavern's bar
    out.st = L.slice(0, 400).filter(s => !__E('cityStations')(s.c).some(q => q.kind === 'shop' && q.sk === s.k)).length;
    const tav = L.find(s => s.kind === 'tavern'); out.tav = tav ? __E('cityStations')(tav.c).filter(q => q.sk === tav.k && q.kind === 'shop').length : -1;
    out.back = L.filter(s => (__E('shopBy')(s.k) || {}).k !== s.k).length;
    out.by = {}; for (const s of L) { const q = (s.stall ? 'stall' : s.kind) + '/' + s.c.kind; out.by[q] = W(s); }
    const v = L.find(s => s.stall && s.c.kind === 'village') || L.find(s => s.stall); out.v = [W(v), v.c.kind, T(v, 1), T(v, 2), T(v, 3)];
    return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shopList(town): the shops of a town');
  assert.ok(r.n > 60 && r.stalls > 20, r.n + ' shops, ' + r.stalls + ' of them stalls'); assert.equal(r.keys, r.n, 'each its own place');
  assert.ok(!r.kinds.includes('library') && !r.kinds.includes('school'), 'not for sale: ' + r.kinds); assert.ok(r.kinds.includes('tavern') && r.kinds.length >= 12, r.kinds.join());
  assert.deepEqual([r.st, r.tav, r.back], [0, 1, 0], 'counters that know their shop; a tavern’s bar; every shop found again by its place');
  const F = { village: 1, town: 1.25, city: 1.6, grand: 1.9, empire: 2.2 }, base = { stall: 25, tavern: 220, jeweller: 160, baker: 55, smith: 70 };
  for (const q in r.by) { const [k, c] = q.split('/'); if (base[k]) assert.equal(r.by[q], Math.round(base[k] * F[c]), q); }
  near(r.v[2], 3.2 * Math.pow(r.v[0], 0.6), 0.01, 'a day’s takings'); near(r.v[3] / r.v[2], 1.8, 0.01, 'the second size'); near(r.v[4] / r.v[2], 3, 0.01, 'the third');
});

test('a stall for the pay of one job: the guild of its town sells it, and its counter is yours; one shop is all a Stranger may hold', { timeout: 120000 }, async () => {
  const a = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(0); const c = __town(), g = __E('guildAt')(c), body = document.getElementById('town-body'); __coins(0); __E('openTown')(c, 'guild'); const b0 = body.querySelector('[data-shopbuy]'), s = __E('shopBy')(b0.dataset.shopbuy), w = __E('shopWorth')(s); window.__s = s; __coins(w - 1);
    document.getElementById('town').hidden = true; __at(s); const out = { w, stall: !!s.stall, near: Math.hypot(g.x - c.x, g.z - c.z) < 400, acts: __acts() }; __put(g.x + 0.5, g.z + 0.5); realmstead.player.y = g.y; __pump(2, 16.7); __key('KeyE'); __pump(2, 16.7);
    out.open = !document.getElementById('town').hidden; const q = () => body.querySelector('[data-shopbuy="' + s.k + '"]'); out.text = q().innerText; out.poor = q().disabled;
    __coins(w + 5); __E('renderTown')(); out.rich = q().disabled; q().click(); __pump(2, 16.7);
    out.coins = __coins(); out.mine = __E('shopsMine')(); out.rec = __rec(s.k); out.world = __E('SHOPS')[s.k]; out.k = s.k;
    __key('KeyE'); out.shut = document.getElementById('town').hidden; __at(s); out.now = __acts(); __key('KeyE'); out.books = !document.getElementById('shop').hidden; __key('KeyE'); out.books2 = !document.getElementById('shop').hidden;
    // a second is refused to a Stranger, open to a Hand
    const s2 = __E('shopList')(c).find(q => q.stall && q.k !== s.k); __coins(500); out.no = __E('shopBuy')(s2); out.n1 = __E('shopsMine')().length; __step(4); out.yes = __E('shopBuy')(s2); out.n2 = __E('shopsMine')().length; out.left = __coins(); out.w2 = __E('shopWorth')(s2);
    // each step holds more
    out.lim = __E('STEPS').map((q, i) => { __step(q.at); return __E('shopLimit')(); }); __step(null);
    return out;
  });
  console.log(JSON.stringify(a).slice(0, 1600));
  assert.ok(!a.none, 'shops');
  assert.deepEqual(a.acts.filter(x => x.key && x.key !== 'P').map(x => x.key + ' ' + x.label), ['E Trade'], 'one line at a counter'); assert.ok(a.acts.filter(x => !x.key).length > 1, 'its trades behind it: ' + JSON.stringify(a.acts));
  assert.ok(a.open && a.stall && a.text.includes(String(a.w)), 'the guild sells it, at its price: ' + a.text); assert.equal(a.poor, true, 'a coin short'); assert.equal(a.rich, false);
  assert.equal(a.coins, 5, 'paid'); assert.deepEqual(a.mine, [a.k]); assert.deepEqual(a.world, { o: 'player', lv: 1 }); assert.ok(a.rec && a.rec.t < 0.05, 'an empty till: ' + JSON.stringify(a.rec));
  assert.ok(a.shut, 'E shuts it again'); assert.deepEqual([a.books, a.books2], [true, false], 'E opens and shuts its panel'); assert.ok(a.now.some(x => x.key === 'E' && /^Your shop/.test(x.label)) && a.now.some(x => /till/i.test(x.label)), 'yours, and its till behind the line: ' + JSON.stringify(a.now));
  assert.deepEqual([a.no, a.n1, a.yes, a.n2, a.left], [false, 1, true, 2, 500 - a.w2]);
  assert.deepEqual(a.lim, [1, 2, 3, 5, 8, 12, 20]);
});

test('the till fills with the day, stops when full, and E, 1 empties it into your purse', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const s = __E('shopList')(__town()).find(q => q.stall); __coins(1000); __E('shopBuy')(s); const day = __E('shopTake')(s, 1), out = { day, cap: __E('shopCap')(s, 1) };
    __days(0.5); out.half = __rec(s.k).t; __days(0.5); out.one = __rec(s.k).t; __days(9); out.full = __rec(s.k).t;
    __at(s); const e = __acts().find(a => /till/i.test(a.label)); out.label = e && e.label; __coins(0); __key('KeyE'); __key('Digit1'); __key('KeyE'); out.coins = __coins(); out.left = __rec(s.k).t; const e2 = __acts().find(a => /till/i.test(a.label)); out.empty = e2 && e2.ok;
    out.feed = [...document.querySelectorAll('#feed *')].map(x => x.textContent).join('|'); __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  near(r.half, r.day / 2, 0.05, 'half a day'); near(r.one, r.day, 0.05, 'a day'); near(r.cap, r.day * 2, 0.01, 'the till holds two days'); near(r.full, r.cap, 0.01, 'and no more');
  assert.equal(r.coins, Math.floor(r.cap), 'E'); assert.ok(r.left < 1 && r.left >= 0, 'what is left is less than a coin'); assert.equal(r.empty, false, 'nothing to take'); assert.ok(r.label.includes(String(Math.floor(r.cap))), r.label);
});

test('stock from your own farms sells there at twice its worth, on top of the shop’s own trade', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const s = __shops(q => q.kind === 'baker' && !q.stall)[0]; __coins(9999); __E('shopBuy')(s); const day = __E('shopTake')(s, 1), inv = __E('inv'), out = { day, goods: __E('SHOP_GOODS').baker };
    for (const k in inv) if (typeof inv[k] === 'number' && k !== 'coins') inv[k] = 0;
    __at(s); const none = __acts().find(a => /^. ?It sells/u.test(a.label)); out.none = none && none.ok; inv.flour = 25; const g = __acts().find(a => /Stock it/.test(a.label)); out.label = g && g.label; __key('KeyE'); __key('Digit2'); __key('KeyE'); out.left = inv.flour; out.st = __rec(s.k).st;
    __days(0.5); const q = __rec(s.k); out.t = q.t; out.sold = 20 - q.st.flour; out.each = 2 * __E('VALUE').flour;
    __days(8); const z = __rec(s.k); out.z = z; out.cap = __E('shopCap')(s, 1); __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  assert.equal(r.none, false); assert.ok(r.goods.includes('flour')); assert.deepEqual([r.left, r.st.flour], [5, 20], 'room for 20 at the first size');
  near(r.sold, r.day / 2 / r.each, 0.02, 'sold no faster than the shop trades'); near(r.t, r.day, 0.1, 'half a day brings a day’s worth');
  near(r.z.t, r.cap, 0.01, 'a full till'); assert.ok((r.z.st.flour || 0) >= 0 && r.z.st.flour < 20 - r.sold + 0.01, 'and stock is not sold into a full till: ' + r.z.st.flour);
});

test('three sizes: each costs more and takes more, the third brings its takings to you at dawn; sold back at seven tenths', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const s = __shops(q => q.kind === 'smith' && !q.stall)[0], w = __E('shopWorth')(s), out = { w };
    __coins(w * 6); __E('shopBuy')(s); out.a = __coins(); __E('shopGrow')(s); out.b = __coins(); out.lv2 = __E('SHOPS')[s.k].lv; __E('shopGrow')(s); out.c = __coins(); out.lv3 = __E('SHOPS')[s.k].lv; out.more = __E('shopGrow')(s); out.d = __coins();
    // a night: what the till holds comes to you at dawn
    __coins(0); __put(s.cx + 300, s.cz + 300); __days(0.4); out.pre = __coins(); const t = __rec(s.k).t; __days(0.5); out.dawn = __coins(); out.t = t; out.day = __E('shopTake')(s, 3); out.after = __rec(s.k).t;
    __coins(0); out.sold = __E('shopSell')(s); out.back = __coins(); out.mine = __E('shopsMine')().length; out.rec = __rec(s.k); __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  assert.equal(r.a, r.w * 5); near(r.a - r.b, r.w * 1.5, 1, 'the second size'); near(r.b - r.c, r.w * 3, 1, 'the third'); assert.deepEqual([r.lv2, r.lv3, r.more, r.d], [2, 3, false, r.c], 'three is the most');
  assert.equal(r.pre, 0, 'not before dawn'); near(r.t, r.day * 0.4, 0.2, 'till'); near(r.dawn, r.day * 0.9, 1.2, 'at dawn it comes to your purse'); assert.ok(r.after < 1);
  assert.ok(r.sold); near(r.back, r.w * 5.5 * 0.7, 2, 'sold back at seven tenths, with what was in the till'); assert.equal(r.mine, 0); assert.equal(r.rec, null);
});

test('shut while you are at war with the realm that holds the town, or its fire is out; a shop the town has built over is paid for', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const c = __town(), s = __E('shopList')(c)[0], P = realmstead.player, f0 = P.fac, out = {}; __coins(9999); __E('shopBuy')(s);
    const foe = c.t.fac, me = __E('factions').find(f => f.id !== foe && !f.fallen && f.id !== 'outlaws'); out.shut0 = __E('shopShut')(s); P.fac = me.id; const was = __E('atWar')(me.id, foe); __E('rel')[[me.id, foe].sort().join('|')] = 1;
    out.war = __E('atWar')(me.id, foe); out.shut = __E('shopShut')(s); const t0 = __rec(s.k).t; __days(0.5); out.grew = __rec(s.k).t - t0; __at(s); out.acts = __acts().filter(a => a.key === 'L').map(a => a.label);
    if (!was) delete __E('rel')[[me.id, foe].sort().join('|')]; out.peace = __E('shopShut')(s); P.fac = f0; __days(0.1); out.again = __rec(s.k).t - t0;
    const fac = c.t.fac; c.t.fac = null; out.ruin = __E('shopShut')(s); c.t.fac = fac;
    // the town laid out anew without it
    __coins(0); const w = __E('shopWorth')(s), k = '777,-777'; __E('SHOPS')[k] = { o: 'player', lv: 1 }; __E('colony').shops[k] = { t: 3, st: {}, at: realmstead.time, w }; // (nothing is given up while some town is still being laid out: the world is let finish first)
    for (let i = 0; i < 600 && __E('SHOPS')[k]; i++) { __pump(1, 16.7); __E('shopTick(9)'); } out.gone = !__E('SHOPS')[k] && !__E('colony').shops[k]; out.paid = __coins(); out.w = w; __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  assert.equal(r.shut0, ''); assert.ok(r.war, 'the test’s war'); assert.equal(r.shut, 'war'); assert.ok(r.grew < 0.01, 'no takings in war'); assert.equal(r.peace, ''); assert.ok(r.again > 0.5, 'and trade again after: ' + r.again); assert.equal(r.ruin, 'out');
  assert.ok(r.gone, 'a shop that is not there any more is not kept'); assert.equal(r.paid, r.w + 3, 'its worth and its till paid out');
});

test('people of the town come to your counter, and the till rings as each pays', { timeout: 240000 }, async () => {
  const r = await ev(async () => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const P0 = realmstead.player, c = __E('CITIES').filter(q => q.kind === 'village' && q.t && q.t.fac && q.stalls.length).sort((a, b) => Math.hypot(a.x - P0.x, a.z - P0.z) - Math.hypot(b.x - P0.x, b.z - P0.z))[0], s = __E('shopList')(c).filter(q => q.stall)[0]; __coins(9999); __E('shopBuy')(s); const out = {};
    let n = 0; for (let i = 0; i < 400; i++) if (__E('strollPoint')(c).sk === s.k) n++; out.share = n / 400;
    __put(s.cx + Math.sin(s.face) * 5, s.cz + Math.cos(s.face) * 5); const paid0 = __E('SHOPR').paid; let first = -1, stood = 1e9;
    for (let i = 0; i < 200 && __E('SHOPR').paid - paid0 < 2; i++) { __noon(); realmstead.player.hp = 100; realmstead.player.food = 90; realmstead.player.warm = 90;
      for (const m of c.folk || []) if (!m.dead && m.job !== 'guard' && m.job !== 'child' && m.waitT > 6) m.waitT = 1;
      __pump(30, 33); if (i % 12 === 11) await new Promise(q => setTimeout(q, 0)); // (seldom: with no graphics card each pause may take seconds)
      for (const m of c.folk || []) if (m.tgt && m.tgt.sk === s.k && !m.path) stood = Math.min(stood, Math.hypot(m.x - s.cx, m.z - s.cz)); if (first < 0 && __E('SHOPR').paid > paid0) first = i; }
    out.paid = __E('SHOPR').paid - paid0; out.first = first; out.stood = stood; out.folk = (c.folk || []).length; __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  assert.ok(r.share > 0.3 && r.share < 0.8, 'of those out for a stroll, a good share come by: ' + r.share); assert.ok(r.paid >= 2, r.paid + ' paid'); assert.ok(r.stood < 2.2, 'they stand at the counter: ' + r.stood);
});

test('each size is seen from the street: your colours, an awning, a gilded sign with lamps; a coin turns over a till half full', { timeout: 180000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const out = {}, M = __E('SHOPM');
    for (const stall of [true, false]) { const s = __shops(q => stall ? q.stall : q.kind === 'baker' && !q.stall)[0], L = []; __coins(9999); __put(s.cx + 12, s.cz + 12); __E('shopBuy')(s);
      for (let lv = 1; lv <= 3; lv++) { if (lv > 1) __E('shopGrow')(s); for (let i = 0; i < 6; i++) __E('shopTick(9)'); const m = M.get(s.k); m.g.updateMatrixWorld(true); const g = m.g.geometry ? m.g : m.g.children.find(o => o.geometry), b = new THREE.Box3().setFromObject(m.g); L.push({ n: g.geometry.attributes.position.count, top: +(b.max.y - s.y).toFixed(2), low: +(b.min.y - s.y).toFixed(2), flags: m.fl.length, shown: !!m.g.parent }); }
      out[stall ? 'stall' : 'shop'] = L; __E('colony').shops[s.k].t = 0; __E('shopTick(9)'); const c0 = __E('SHOPR').coins; __E('colony').shops[s.k].t = __E('shopCap')(s, 3) * 0.7; __E('shopTick(9)'); out[stall ? 'coinS' : 'coinH'] = [c0, __E('SHOPR').coins];
      __put(s.cx + 200, s.cz); __E('shopTick(9)'); out[stall ? 'farS' : 'farH'] = M.has(s.k) && !!M.get(s.k).g.parent; __wipe(); __E('shopTick(9)'); }
    out.left = M.size; __step(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  for (const q of ['stall', 'shop']) { const L = r[q]; assert.ok(L.every(o => o.shown && o.flags >= 1), q + ': shown, a pennant in your colours'); assert.ok(L[1].n > L[0].n * 1.3 && L[2].n > L[1].n * 1.2, q + ': more to see at each size: ' + L.map(o => o.n)); }
  assert.deepEqual(r.coinS, [0, 1]); assert.deepEqual(r.coinH, [0, 1]); assert.equal(r.farS, false, 'put away 200 m off'); assert.equal(r.farH, false); assert.equal(r.left, 0);
});

test('shops add to your place in the world, and "Your place" lists them; the plate over a counter says whose it is', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const c = __town(), L = __E('shopList')(c), st = L.find(s => s.stall), sh = L.find(s => !s.stall && s.kind !== 'tavern' && s.kind !== 'jeweller'), tv = __shops(s => s.kind === 'tavern')[0], T = __E('tradePt'), out = { zero: T() }; __coins(99999);
    __E('shopBuy')(st); out.stall = T(); __E('shopBuy')(sh); out.shop = T(); __E('shopGrow')(sh); out.big = T(); __E('shopBuy')(tv); out.tav = T(); out.row = __E('tradeRow')();
    __step(null); document.getElementById('place').hidden = true; __key('KeyL'); __put(0, 0); if (document.getElementById('place').hidden) __key('KeyL'); __E('renderPlace')();
    out.cards = [...document.querySelectorAll('#place-body [data-goshop]')].map(e => e.innerText.replace(/\s+/g, ' ')); const g = document.querySelector('#place-body [data-goshop]'); const wp0 = __E('pth')().wp; if (g) g.click(); out.wp = __E('pth')().wp; __E('pth')().wp = wp0; document.getElementById('place').hidden = true; document.getElementById('shop').hidden = true;
    out.first = { x: st.x, z: st.z }; const q = __E('cityStations')(c).find(o => o.sk === st.k); out.plate = __E('plateOf')(q); __wipe(); __coins(0); __E('STAND.at=-1e9'); out.poor = __E('plateOf')(q).b; __coins(999); out.sale = __E('plateOf')(q).b; out.w = __E('shopWorth')(st); __coins(0); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  assert.deepEqual([r.zero, r.stall, r.shop, r.big, r.tav], [0, 2, 6, 10, 16], 'a stall 2, a shop 4, times its size, a tavern 6');
  assert.ok(/3 shops/.test(r.row[0]) && /a day/.test(r.row[0]), r.row[0]); assert.equal(r.cards.length, 3, JSON.stringify(r.cards)); assert.ok(r.wp && isFinite(r.wp.x), 'a click shows the way');
  assert.equal(r.plate.b, 'Yours'); assert.equal(r.poor, '', 'nothing said of a price you cannot pay'); assert.ok(r.sale.includes(String(r.w)), 'for sale, once you can: ' + r.sale);
});

test('saved with your world, and again when it is opened', { timeout: 240000 }, async () => {
  const r = await ev(async () => {
    if (!__get('shopList')) return { none: true };
    __wipe(); __noon(); __step(100); const L = __E('shopList')(__town()), s = L.find(q => q.stall); __coins(9999); __E('shopBuy')(s); __E('shopGrow')(s); __days(0.3); const c = __E('colony'); c.shops[s.k].st = { [__E('SHOP_GOODS')[s.kind][0]]: 7 };
    const d = JSON.parse(JSON.stringify(__E('serialize')())), out = { k: s.k, was: __rec(s.k), top: d.shops }; __step(null); __E('loadGame')(d); __pump(4, 16.7); out.now = __rec(s.k); out.world = __E('SHOPS')[s.k]; out.found = !!__E('shopBy')(s.k);
    // a world from before shops, and one with nonsense in it
    const d2 = JSON.parse(JSON.stringify(d)); delete d2.shops; delete d2.colony.shops; __E('loadGame')(d2); __pump(2, 16.7); out.old = [Object.keys(__E('SHOPS')).length, __E('shopsMine')().length, __E('tradePt')()];
    d2.shops = { 'x': { o: 'player', lv: 9 }, '1,2': 5, '3,4': { o: 7 }, '__proto__': { o: 'a', lv: 1 } }; __E('loadGame')(d2); __pump(2, 16.7); out.bad = Object.keys(__E('SHOPS')).length; return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops');
  assert.deepEqual(r.top[r.k], { o: 'player', lv: 2 }); assert.deepEqual(r.world, { o: 'player', lv: 2 }); assert.ok(r.found); near(r.now.t, r.was.t, 0.3, 'the till'); assert.deepEqual(Object.values(r.now.st).map(Math.round), [7], 'the stock');
  assert.deepEqual(r.old, [0, 0, 0], 'an older world has none'); assert.equal(r.bad, 0, 'nonsense is left out');
});

test('the path asks for a stall once you have been paid, and shows the way to one', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    if (!__get('shopList')) return { none: true };
    __wipe(); const C = __E('CHAPTERS').find(c => c.n === 'The open road'), i = C.g.findIndex(g => g.id === 'stall'), g = C.g[i]; if (!g) return { goal: false }; const out = { after: C.g[i - 1].id, t: typeof g.t === 'function' ? g.t() : g.t, need: g.need(), ok0: !!g.ok(), at: g.at() };
    const s = __E('stallNear')(); __put(s.c.anchor.x, s.c.anchor.z); out.at = g.at(); const gd = __E('guildAt')(s.c); out.stall = Math.hypot(gd.x - out.at.x, gd.z - out.at.z) < 3; out.w = s && __E('shopWorth')(s); __coins(999); if (s) __E('shopBuy')(s); out.ok1 = !!g.ok(); __wipe(); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'shops'); assert.notEqual(r.goal, false, 'the goal'); assert.equal(r.after, 'paid'); assert.equal(r.ok0, false); assert.ok(r.stall, 'in its town the way leads to the guild, where it is sold'); assert.deepEqual(r.need, { coins: r.w }); assert.equal(r.ok1, true);
  assert.deepEqual(errors, [], 'no errors on the page');
});

test('then the path asks for a bigger one, and once you are somebody for more of them', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    __wipe(); const all = __E('CHAPTERS').flatMap(c => c.g), g = all.find(q => q.id === 'grow'), m = all.find(q => q.id === 'shops'); if (!g || !m) return { goal: false };
    const out = { off: !!g.when(), offM: !!m.when() }, s = __shops(q => q.stall)[0]; __coins(9999); __E('shopBuy')(s); out.on = !!g.when(); out.ok0 = !!g.ok(); out.need = g.need(); out.want = __E('shopPrice')(s, 2); out.at = g.at(); out.s = [s.cx, s.cz]; out.t = g.t();
    __E('shopGrow')(s); out.ok1 = !!g.ok(); __step(100); out.onM = !!m.when(); out.v = m.v(); out.n = m.n; __wipe(); return out;
  });
  assert.notEqual(r.goal, false, 'the goals'); assert.deepEqual([r.off, r.offM, r.on, r.ok0, r.ok1, r.onM], [false, false, true, false, true, true], JSON.stringify(r));
  assert.deepEqual(r.need, { coins: r.want }); assert.deepEqual([r.at.x, r.at.z], r.s, 'the way leads to your shop'); assert.match(r.t, /stall bigger/); assert.deepEqual([r.v, r.n], [1, 3]);
  assert.deepEqual(errors, [], 'no errors on the page');
});
