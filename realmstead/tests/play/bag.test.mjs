// Your bag (edits242; the owner, 31 December: "I also want you to invent a way so that the player can look inside their inventory and see what they have of each
// thing. If they don't have anything of that item, don't even show the item, but only show the inventory that they do have multiples, or that they do have singles
// of."): I opens a page with one card for each thing you carry and how many of it, and nothing else; food is eaten there, a tool taken in hand.
// Run: serve a build, then URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/bag.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openOwn } from './ownhelp.mjs';

let G, page, ev;
const HELP = () => {
  const S = __S, $ = id => document.getElementById(id), E = __E;
  S.only = o => { const I = E('inv'); for (const k in I) I[k] = 0; Object.assign(I, o); const c = E('colony'); c.finds = []; c.eggs = []; const p = realmstead.pth(); p.kit = {}; E('buildHotbar')(); E('renderRes')(); };
  S.open = () => { if ($('bag') && $('bag').hidden) S.key('KeyI'); __pump(3, 16.7); };
  S.shut = () => { if ($('bag') && !$('bag').hidden) S.key('KeyI'); __pump(2, 16.7); };
  // what stands in it: {name: the number on it}
  S.bag = () => { const b = $('bag'); if (!b || b.hidden) return null; const o = {}; for (const c of $('bag-body').querySelectorAll('.tc')) { const n = c.querySelector('.n'), v = c.querySelector('.v'); o[n ? n.textContent : '?'] = v ? v.textContent.replace(/\s/g, '') : ''; } return o; };
  S.card = n => [...$('bag-body').querySelectorAll('.tc')].find(c => c.querySelector('.n') && c.querySelector('.n').textContent === n) || null;
  S.bar = () => [...$('res').querySelectorAll('.r')].map(e => e.title + ' ' + e.textContent.replace(/\D/g, ''));
};
before(async () => { G = await openOwn(); ({ page, ev } = G); await page.setViewportSize({ width: 1600, height: 902 }); await page.evaluate(HELP); }, { timeout: 420000 });
after(async () => { if (G) await G.browser.close(); });

test('I opens the bag: one card for each thing you have, with how many of it; what you have none of is not there', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, o = {}; S.only({ wood: 128, stone: 41, berries: 3, coins: 260, hatchet: 1 }); S.open(); o.bag = S.bag(); o.pics = [...document.querySelectorAll('#bag-body .tc')].every(c => c.querySelector('.pic svg')); o.gold = !!S.card('Coins'); S.shut(); o.gone = S.bag();
    S.only({ iron: 1 }); S.open(); o.one = S.bag(); S.shut(); return o; });
  assert.deepEqual(r.bag, { Berries: '3', Wood: '128', Stone: '41', Coins: '260', 'Stone Hatchet': '1' }, 'just those five'); assert.ok(r.pics, 'each with its picture'); assert.equal(r.gone, null, 'the same key shuts it');
  assert.deepEqual(r.one, { Iron: '1' }, 'a single one is there too');
});

test('every kind of good there is has its card, its name and its number', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, L = E('RES').concat(E('RES').includes('fish') ? [] : ['fish']), o = {}; L.forEach((k, i) => { o[k] = i + 2; }); S.only(o); S.open(); const b = S.bag(), N = E('RES_NAME'), bad = L.filter(k => b[N[k]] !== String(o[k])); S.shut(); return { n: L.length, cards: Object.keys(b).length, bad }; });
  assert.deepEqual(r.bad, []); assert.equal(r.cards, r.n, 'and nothing twice');
});

test('it follows while it is open: what is used up goes, what comes in is there at once; the row of goods on the screen shows no noughts either', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, o = {}; S.only({ wood: 5, clay: 2 }); S.open(); o.a = S.bag(); E('pay')({ clay: 2, wood: 1 }); E('renderRes')(); o.b = S.bag(); realmstead.give('gold', 3); __pump(4, 16.7); o.c = S.bag(); S.shut(); o.bar = S.bar(); S.only({}); __pump(3, 16.7); o.none = S.bar(); return o; });
  assert.deepEqual(r.a, { Wood: '5', Clay: '2' }); assert.deepEqual(r.b, { Wood: '4' }); assert.deepEqual(r.c, { Wood: '4', Gold: '3' }); assert.deepEqual(r.bar.sort(), ['Gold 3', 'Wood 4']); assert.deepEqual(r.none, []);
});

test('food is eaten there, the one you choose, one at a time; the last one takes its card with it', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, P = realmstead.player, I = __E('inv'), o = {}; S.only({ bread: 2, berries: 2, wood: 9 }); P.food = 40; S.open(); const b = S.card('Berries'), go = b && (b.matches('button') ? b : b.querySelector('button')); o.can = !!go; if (go) go.click(); __pump(2, 16.7); o.after = { bread: I.bread, berries: I.berries, food: Math.round(P.food), bag: S.bag() };
    const c = S.card('Berries'), g2 = c && (c.matches('button') ? c : c.querySelector('button')); if (g2) g2.click(); __pump(2, 16.7); o.last = S.bag(); const w = S.card('Wood'); o.wood = !!(w && (w.matches('button') || w.querySelector('button'))); o.say = document.getElementById('bag-title') ? document.getElementById('bag-title').innerText : '';
    // by its number too
    S.key('Digit1'); __pump(2, 16.7); o.key = I.bread; S.shut(); return o; });
  assert.ok(r.can, 'a card of food can be pressed'); assert.equal(r.after.berries, 1); assert.equal(r.after.bread, 2, 'the bread is left alone'); assert.ok(r.after.food > 40, 'and it fills you: ' + r.after.food); assert.equal(r.after.bag.Berries, '1');
  assert.ok(!('Berries' in r.last), 'none left, no card'); assert.equal(r.wood, false, 'wood cannot be eaten'); assert.match(r.say, /\d/, 'how full you are stands above: ' + r.say); assert.equal(r.key, 1, 'its number eats it too');
});

test('a tool is taken in hand there; what you wear, your rare finds, eggs and keys are in it too', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, P = realmstead.player, o = {}; S.only({ hatchet: 1, pickaxe: 2, sword: 1, wood: 1 }); P.sel = 0; const p = realmstead.pth(); p.kit = { arm: 2, feet: 1 }; const F = Object.keys(E('FINDS'))[0]; E('colony').finds = [F]; E('colony').eggs = [0, 0, 1]; const K = E('factions').find(f => !f.fallen && f.ruler === 'ai'); const kh = K.keyHeld; K.keyHeld = true;
    S.open(); o.bag = S.bag(); o.find = E('FINDS')[F].n; o.egg = E('DRAGON_COLS').slice(0, 2).map(c => c.name); o.key = Object.keys(o.bag).find(n => n.includes(K.name.replace(/^The /, ''))) || null; const c = S.card('Iron Sword'), go = c && (c.matches('button') ? c : c.querySelector('button')); if (go) go.click(); __pump(2, 16.7); o.tool = E('curTool')(); o.shut = !!document.getElementById('bag') && document.getElementById('bag').hidden; S.shut(); K.keyHeld = kh; p.kit = {}; E('colony').finds = []; E('colony').eggs = []; return o; });
  assert.equal(r.bag['Iron Pickaxe'], '1', 'the better pickaxe by its name, and it is one: ' + JSON.stringify(r.bag)); assert.equal(r.bag['Iron Sword'], '1'); assert.equal(r.tool, 'sword'); assert.ok(r.shut, 'a tool taken in hand shuts the bag');
  assert.ok(Object.keys(r.bag).includes('Tempered blade') && Object.keys(r.bag).includes('Stout boots'), 'what you wear: ' + Object.keys(r.bag)); assert.ok(r.find in r.bag, 'a rare find'); assert.ok(Object.entries(r.bag).some(([n, v]) => n.toLowerCase().includes(r.egg[0].toLowerCase()) && v === '2') && Object.entries(r.bag).some(([n, v]) => n.toLowerCase().includes(r.egg[1].toLowerCase()) && v === '1'), 'eggs by their colour: ' + JSON.stringify(r.bag)); assert.ok(r.key, 'a key you took');
});

test('it is the first card under Tab; I, E and Esc shut it; Y puts the goals away now', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, $ = id => document.getElementById(id), E = __E, o = {}; S.only({ wood: 3 }); S.key('Tab'); __pump(2, 16.7); const b = $('menu-body').querySelector('button'); o.first = b ? b.innerText.replace(/\s+/g, ' ').trim() : ''; if (b) b.click(); __pump(2, 16.7); o.open = !!S.bag(); o.menu = $('menu').hidden; S.key('KeyE'); o.e = S.bag(); S.open(); S.key('Escape'); o.esc = S.bag(); o.pause = $('pause').hidden; S.open(); S.key('Tab'); o.tab = S.bag();
    const g0 = E('GOALS').off; S.key('KeyY'); o.y = E('GOALS').off !== g0; S.key('KeyY'); o.back = E('GOALS').off === g0; S.key('KeyI'); o.i = E('GOALS').off === g0; o.any = E('anyOverlay')(); S.shut(); o.hint = $('goalx') ? $('goalx').textContent : ''; o.row = !!$('res').querySelector('kbd') && $('res').querySelector('kbd').textContent; return o; });
  assert.match(r.first, /^Bag\b.*I$/, 'first under Tab, with its letter: ' + r.first); assert.ok(r.open && r.menu, 'opens it'); assert.equal(r.e, null, 'E shuts it'); assert.equal(r.esc, null, 'Esc shuts it'); assert.ok(r.pause, 'and does not pause the game at the same time'); assert.equal(r.tab, null, 'Tab shuts it'); assert.ok(r.y && r.back, 'Y: goals away and back'); assert.ok(r.i && r.any, 'I leaves the goals alone and opens the bag, which counts as a page that is open'); if (r.hint) assert.match(r.hint, /Y/); assert.equal(r.row, 'I', 'its letter stands by the goods on the screen');
});

test('everything there is fits on a laptop’s screen without scrolling; nothing is cut off sideways on a small one; an empty bag says so', { timeout: 120000 }, async () => {
  const look = () => ev(() => { const S = __S, b = document.getElementById('bag-body'); if (!b) return null; const R = b.getBoundingClientRect(), L = [...b.querySelectorAll('.tc')], cut = L.filter(c => { const q = c.getBoundingClientRect(); return q.left < R.left - 1 || q.right > R.right + 1 || q.width < 60; }).length, over = L.flatMap(c => [...c.querySelectorAll('.n,.v')]).filter(e => e.scrollWidth > e.clientWidth + 1).length; return { n: L.length, scroll: b.scrollHeight - b.clientHeight, cut, over, w: R.width, vw: innerWidth, font: Math.min(...[...b.querySelectorAll('.n')].map(e => parseFloat(getComputedStyle(e).fontSize))) }; });
  await ev(() => { const S = __S, E = __E, o = {}; for (const k of E('RES').concat('fish')) o[k] = 1234; for (const k of ['hatchet', 'sword', 'shovel', 'gear', 'glider']) o[k] = 1; o.pickaxe = 2; S.only(o); realmstead.pth().kit = { arm: 3, hide: 3, feet: 2 }; S.open(); });
  const a = await look(); const more = await ev(() => { const S = __S, E = __E, N = [...Array(12)].map((_, i) => 'try' + i); S.shut(); for (const k of N) { E('RES').push(k); E('RES_NAME')[k] = 'Cornflower'; E('inv')[k] = 9; } S.open(); const b = document.getElementById('bag-body'), o = { n: b.querySelectorAll('.tc').length, scroll: b.scrollHeight - b.clientHeight, font: Math.min(...[...b.querySelectorAll('.n')].map(e => parseFloat(getComputedStyle(e).fontSize))) }; S.shut(); for (const k of N) { E('RES').splice(E('RES').indexOf(k), 1); delete E('RES_NAME')[k]; delete E('inv')[k]; } S.open(); return o; }); await page.setViewportSize({ width: 900, height: 640 }); await ev(() => { __S.shut(); __S.open(); }); const b = await look(); await page.setViewportSize({ width: 1600, height: 902 });
  const e = await ev(() => { const S = __S; S.shut(); S.only({}); S.open(); const t = document.getElementById('bag-body') ? document.getElementById('bag-body').innerText.trim() : ''; S.shut(); return t; });
  console.log(JSON.stringify({ a, more, b, e })); assert.ok(a.n >= 30, 'all of it: ' + a.n); assert.ok(more.n === a.n + 12 && more.scroll <= 1, 'a dozen kinds more: ' + JSON.stringify(more)); assert.ok(Math.min(a.font, more.font) >= 12.5, 'names one can read'); assert.ok(a.scroll <= 1, 'no scrolling: ' + a.scroll); assert.equal(a.cut + a.over + b.cut + b.over, 0, JSON.stringify([a, b])); assert.match(e, /empty/i);
});

test('shut it costs nothing; open, a change is drawn in a moment; no errors', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, o = {}; for (const k of E('RES')) o[k] = 55; S.shut(); S.only(o); const b = document.getElementById('bag-body'); const mo = new MutationObserver(() => {}); if (b) mo.observe(b, { childList: true, subtree: true, attributes: true }); for (let i = 0; i < 20; i++) E('renderRes')(); const shut = b ? mo.takeRecords().length : -1; S.open(); const T = []; for (let i = 0; i < 30; i++) { E('inv').wood++; const t = performance.now(); E('renderRes')(); T.push(performance.now() - t); } T.sort((x, y) => x - y); S.shut(); return { shut, ms: T[15] }; });
  console.log(JSON.stringify(r)); assert.equal(r.shut, 0, 'nothing drawn while it is shut'); assert.ok(r.ms > 0 && r.ms < 6, 'half of them under ' + r.ms); assert.deepEqual(G.errors, []);
});
