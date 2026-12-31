// Teaching through play (docs/critique/2026-12-17-critic-playthrough.md, F2–F8): the game never takes your next
// click, and each thing is met when it matters.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/teach.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  // the critic's seed, started from the title as a player would
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 993368);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
});
after(async () => { if (browser) await browser.close(); });

// turns the player round until the thing fits ahead of them; how many were built
const PLACE = `(id, tries) => { const R = realmstead, n0 = R.structs.length; for (let a = 0; a < tries && R.structs.length === n0; a++) { R.cam.yaw = a * Math.PI / 8; R.player.build = id; R.tryPlace(id); } return R.structs.length - n0; }`;

// F7: on minute 2 the menus showed the whole game (gas well, windmill, dragon roost, siege works, climbing gear,
// paraglider). A card now shows once you have held everything it is made of, so its coming is the lesson; the torch
// and the first two tools are there from the start. F2: the torch's meaning showed only on hover
// (runs first: the player here is new, with nothing held and no realm)
test('the menus grow with you: a card comes the first time you hold what it is made of', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, inv = R.inv, shown = tab => { R.toggleWheel(tab); const L = [...document.querySelectorAll('#w-items .witem')].map(b => b.id.slice(2) + (b.classList.contains('new') ? '*' : '')); R.toggleWheel(tab); return L; };
    for (const k in inv) inv[k] = 0;
    const out = { fac: !!R.player.fac, land0: shown('land'), craft0: shown('craft') };
    R.toggleWheel('land'); out.info0 = document.getElementById('w-info').textContent; R.toggleWheel('land');
    R.give('wood', 3); out.land1 = shown('land'); out.land1b = shown('land');
    R.give('stone', 3); R.give('fiber', 3); R.give('iron', 3); out.craft2 = shown('craft');
    for (const k in inv) inv[k] = 0; out.craft3 = shown('craft'); out.land3 = shown('land');
    return out;
  });
  const info = JSON.stringify(r);
  assert.equal(r.fac, false, 'a new player: ' + info);
  assert.deepEqual(r.land0, ['torch'], 'at first the land menu holds the torch alone: ' + info);
  assert.deepEqual(r.craft0, ['hatchet', 'pickaxe'], 'and the craft menu the first two tools: ' + info);
  assert.match(r.info0, /fire your realm grows from/, 'the torch says what it is without a hover: ' + info);
  for (const id of ['wall*', 'block_wood*', 'ladder*']) assert.ok(r.land1.includes(id), id + ' comes, marked new, with the first wood: ' + info);
  for (const id of ['hut', 'gaswell', 'roost', 'ram', 'trebuchet']) assert.ok(!r.land1.some(s => s.startsWith(id)), id + ' waits for its makings: ' + info);
  assert.ok(r.land1b.includes('wall') && !r.land1b.some(s => s.endsWith('*')), 'a card is new only the first time the menu shows it: ' + info);
  for (const id of ['gear', 'glider', 'shovel', 'sword']) assert.ok(r.craft2.some(s => s.startsWith(id)), id + ' comes with fiber, stone and iron: ' + info);
  assert.ok(!r.craft2.some(s => s.startsWith('bread')), 'bread waits for flour: ' + info);
  assert.deepEqual(r.craft3.map(s => s.replace('*', '')), r.craft2.map(s => s.replace('*', '')), 'a card once come stays when its makings are spent: ' + info);
  assert.ok(r.land3.some(s => s.startsWith('gaswell')) && r.land3.some(s => s.startsWith('hut')), 'iron and stone, once held, show what they make: ' + info);
  assert.deepEqual(errors, []);
});

test('a player from before the path (a seasoned save) sees every card, none marked new', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, p = R.pth(); p.vet = 1;
    try { R.toggleWheel('land'); return [...document.querySelectorAll('#w-items .witem')].map(b => b.id.slice(2) + (b.classList.contains('new') ? '*' : '')); }
    finally { R.toggleWheel('land'); delete p.vet; }
  });
  assert.equal(r.length, 16, JSON.stringify(r));   // (edits215: the tree house too; edits223: a hitching rail)
  assert.ok(!r.some(s => s.endsWith('*')), JSON.stringify(r));
});

test('the card the path asks for is there before its makings are held', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, p = R.pth(), done0 = Object.assign({}, p.done);
    const craft = () => { R.toggleWheel('craft'); const L = [...document.querySelectorAll('#w-items .witem')].map(b => b.id.slice(2).replace('*', '')); R.toggleWheel('craft'); return L; };
    try {
      const before = craft();   // (no meat held yet)
      outer: for (const C of R.CHAPTERS) for (const g of C.g) { if (g.id === 'cook') break outer; p.done[g.id] = 1; }
      delete p.done.cook;
      const G = R.curGoal();
      return { before, goal: G && G.g.id, during: craft() };
    } finally { for (const k in p.done) delete p.done[k]; Object.assign(p.done, done0); }
  });
  assert.ok(!r.before.includes('cook'), 'cooking waits for meat: ' + JSON.stringify(r));
  assert.equal(r.goal, 'cook');
  assert.ok(r.during.includes('cook'), 'but shows while the path asks for it: ' + JSON.stringify(r));
});

// F3: with wood for two torches, placing the first one left build mode on, and the next click at a rock tried to
// place a second torch ("Something is in the way") instead of mining
test('placing a torch puts the build away, so the next click mines again', { timeout: 120000 }, async () => {
  const r = await page.evaluate(src => { const R = realmstead; R.inv.wood = 40; R.inv.stone = 40; const n = (0, eval)('(' + src + ')')('torch', 16); return { n, build: R.player.build, fac: !!R.player.fac }; }, PLACE);
  assert.equal(r.n, 1, 'a torch was placed');
  assert.equal(r.fac, true);
  assert.equal(r.build, null, 'build mode is off after placing');
});

test('a wall stays in hand for the next piece (walls are laid in lines)', { timeout: 120000 }, async () => {
  const r = await page.evaluate(src => { const R = realmstead; R.inv.wood = 60; const n = (0, eval)('(' + src + ')')('wall', 16); return { n, build: R.player.build }; }, PLACE);
  assert.equal(r.n, 1, 'a wall was placed');
  assert.equal(r.build, 'wall');
});

test('holding Shift keeps any build in hand', { timeout: 120000 }, async () => {
  const r = await page.evaluate(src => { const R = realmstead; R.inv.wood = 60; R.inv.stone = 60; R.keys.ShiftLeft = true; const n = (0, eval)('(' + src + ')')('campfire', 16); R.keys.ShiftLeft = false; return { n, build: R.player.build }; }, PLACE);
  assert.equal(r.n, 1, 'a campfire was placed');
  assert.equal(r.build, 'campfire');
  assert.deepEqual(errors, []);
});

// F2: the stones that mark a small realm's edge were short grey pillars that read as gravestones; each now wears a
// band of its realm's colour
test("the stones round a realm's edge wear a band of its colour", { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead; R.rebuildWalls();
    const M = R.wallsState().meshes, st = M.find(m => m.name === 'claim-stones'), bd = M.find(m => m.name === 'claim-bands');
    if (!st || !bd) return { st: st && st.count, bd: !!bd };
    const c3 = R.mp.facById[R.player.fac].col3, A = bd.instanceColor.array; let mine = 0;
    for (let i = 0; i < bd.count; i++) if (Math.abs(A[i * 3] - c3.r) + Math.abs(A[i * 3 + 1] - c3.g) + Math.abs(A[i * 3 + 2] - c3.b) < 0.01) mine++;
    return { st: st.count, bd: bd.count, mine };
  });
  assert.ok(r.st > 0, 'a realm has standing stones: ' + JSON.stringify(r));
  assert.equal(r.bd, r.st, 'every stone has its band: ' + JSON.stringify(r));
  assert.ok(r.mine > 0, "the player's own stones wear the player's colour: " + JSON.stringify(r));
});

// F5: on five of eight seeds the first chest lies in a cave, and its marker pointed at the chest itself: 62 m
// under a mountain on this seed, "walk into this cliff". The marker shows the way in first
test('a chest in a cave is shown by the way in, then by the chest once you are inside', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, G = R.CHAPTERS[0].g.find(g => g.id === 'chest'), home = { x: P.x, z: P.z, y: P.y };
    const c = R.nearChest(900); if (!c) return { none: true };
    const t1 = G.at(), y1 = t1.y !== undefined ? t1.y : R.groundAt(t1.x, t1.z);
    const out = { cave: c.k[0] === 'c', chestDepth: +(R.groundAt(c.x, c.z) - c.y).toFixed(1), depth1: +(R.groundAt(t1.x, t1.z) - y1).toFixed(1), far1: Math.round(Math.hypot(t1.x - P.x, t1.z - P.z)) };
    P.x = c.x + 1.5; P.z = c.z; P.y = c.y + 0.1;   // in the cave, a step from the chest
    const t2 = G.at(); out.onChest2 = !!t2 && Math.hypot(t2.x - c.x, t2.z - c.z) < 0.5;
    Object.assign(P, home);
    return out;
  });
  assert.equal(r.none, undefined, 'there is a chest to find');
  assert.equal(r.cave, true, 'on this seed the nearest chest is in a cave');
  assert.ok(r.chestDepth > 10, 'and it lies deep under the hill (' + r.chestDepth + ' m)');
  assert.ok(r.depth1 < 3, 'from outside, the marker stands on open ground at the way in, not inside the hill (' + r.depth1 + ' m under)');
  assert.equal(r.onChest2, true, 'inside the cave the marker is on the chest');
});

// F4: food runs out about 12 minutes in (starving kills in 100 s) and the first night falls about 5 minutes in, but
// berries were goal 6 of 7. The path now meets food third, right after the first fire
test('the path meets food right after the first fire', { timeout: 60000 }, async () => {
  const ids = await page.evaluate(() => realmstead.CHAPTERS[0].g.map(g => g.id));
  assert.deepEqual(ids.slice(0, 3), ['wood', 'torch', 'berries']);
  assert.equal(ids.length, 7, 'nothing is lost from the first chapter');
});

// F6: the open road began with "Make an ally" (no marker, odds of 5–19%, gifts at 15 coins each), and "Get paid" had
// no marker for a hunt job. The road now starts at the town, its board and a job, so you have coins before diplomacy,
// and a hunt job's marker stands on the nearest animal of the kind wanted
test('the open road starts at the town; a stall of your own and an ally come once you have earned coins', { timeout: 60000 }, async () => {
  const ids = await page.evaluate(() => realmstead.CHAPTERS.find(C => C.n === 'The open road').g.map(g => g.id));
  assert.deepEqual(ids.slice(0, 5), ['town', 'job', 'paid', 'stall', 'ally']);
  assert.equal(ids.length, 9, 'nothing is lost from the chapter');
});

// (18 Dec, the visual pass) the path's page put a lone "Nothing" beside your level before your first gift, which reads
// as nothing at all: the gifts' place stays empty until there is one
test('the path page says nothing beside your level before your first gift', { timeout: 60000 }, async () => {
  const key = c => page.evaluate(c => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true })); __pump(2); }, c);
  await key('KeyK');
  const r = await page.evaluate(() => { const o = document.getElementById('colony'), g = o && o.querySelector('.plg');
    return { open: !!o && !o.hidden, level: o && (o.querySelector('.plv b') || {}).textContent, gifts: g ? g.querySelectorAll('.pg').length : -1, words: g ? g.textContent.trim() : null }; });
  await key('KeyK');
  assert.ok(r.open && r.level, 'the path page did not open: ' + JSON.stringify(r));
  assert.equal(r.gifts, 0, 'this player already has a gift: ' + JSON.stringify(r));
  assert.equal(r.words, '', 'words where the gifts go: ' + JSON.stringify(r));
});

test("a hunt job's marker is on the nearest animal of the kind wanted", { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, S = R.jobsState(), G = R.CHAPTERS.find(C => C.n === 'The open road').g.find(g => g.id === 'paid'), P = R.player;
    const kind = 'boar', saved = S.jobs.slice();
    R.spawnAnimal(kind, P.x + 24, P.z + 6);   // (a boar out in the open, as a hunt job wants)
    S.jobs.length = 0; S.jobs.push({ id: 'jtest', kind: 'hunt', what: kind, n: 3, got: 0, city: 0, exp: 9999, title: 'Hunt 3' });
    let t = null; try { t = G.at(); } finally { S.jobs.length = 0; S.jobs.push(...saved); }
    let best = null, bd = 1e12; for (const m of R.mobs) { if (m.dead || m.tamed || m.kind !== kind) continue; const d = (m.x - P.x) ** 2 + (m.z - P.z) ** 2; if (d < bd) { bd = d; best = m; } }
    return { kind, marked: !!t, onNearest: !!t && t === best };
  });
  assert.equal(r.marked, true, 'the marker shows (it was missing for hunt jobs)');
  assert.equal(r.onNearest, true, 'on the nearest ' + r.kind);
});

// F8: "Hunt 3 Wild boars" showed a wolf: a hunt's card shows the beast it asks for
test('a hunt shows the beast it asks for', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, out = [];
    for (const c of R.cities) for (const j of R.jobsFor(c) || []) if (j.kind === 'hunt') out.push([j.what, j.icon]);
    return out;
  });
  const ICON = { wolf: '🐺', bear: '🐻', tiger: '🐅', lion: '🦁', snake: '🐍', boar: '🐗' };
  assert.ok(r.length > 0, 'the towns have hunts on their boards');
  for (const [what, icon] of r) assert.equal(icon, ICON[what], 'a hunt for ' + what);
});

// (the owner, 29 December: "If they want to use the tutorial at the top, they can, but if they want to not use it, they can also press a button that will get
// rid of it for them")
test('the goals at the top are put away with one key or a click, their arrows with them, and stay away; the pause menu or the key brings them back', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, $ = id => document.getElementById(id), o = {}, P = R.player, key = c => window.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })), p = R.pth(), done0 = { ...p.done };
    for (const k in p.done) delete p.done[k]; P.hp = 100; const look = () => { __pump(60); const b = $('goals').getBoundingClientRect(); return { shown: !$('goals').hidden && b.width > 40, arrow: +getComputedStyle($('mark')).opacity > 0.5 || $('mark').style.opacity === '1', menu: $('goals-toggle') ? $('goals-toggle').textContent : null }; };
    o.first = look(); const x = $('goalx'); o.button = x ? x.textContent : null; key('KeyI'); o.key = look(); o.kept = localStorage.getItem('realmstead.goals');
    // what they ask for still pays while they are away, without a word about the next chapter
    R.inv.wood = 0; for (const k in p.done) delete p.done[k]; __pump(40); $('banner').classList.remove('in'); const c0 = R.inv.coins || 0; R.give('wood', 12); __pump(80); o.paid = (R.inv.coins || 0) - c0; o.words = $('banner').classList.contains('in');
    for (const k in p.done) delete p.done[k]; key('KeyI'); o.again = look();   // (the first goal again: it has a place to point at)
     $('goalx').dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); o.click = look(); $('goals-toggle').click(); o.menu = look(); $('goals-toggle').click(); o.off = look(); for (const k in p.done) delete p.done[k]; Object.assign(p.done, done0); return o; });
  console.log(JSON.stringify(r)); assert.ok(r.first.shown && r.first.arrow, 'there to begin with: ' + JSON.stringify(r.first)); assert.match(r.button || '', /I/, 'a button on it, with its key'); assert.ok(!r.key.shown && !r.key.arrow, 'one key: gone, and its arrow: ' + JSON.stringify(r.key)); assert.equal(r.kept, 'off');
  assert.ok(r.paid >= 5, 'a goal met still pays: ' + r.paid); assert.equal(r.words, false, 'without a banner'); assert.ok(r.again.shown && r.again.arrow, 'the key again: back'); assert.ok(!r.click.shown, 'a click on it does the same'); assert.ok(r.menu.shown && /on/.test(r.menu.menu), 'the pause menu brings it back: ' + JSON.stringify(r.menu)); assert.ok(!r.off.shown && /off/.test(r.off.menu));
  // the next visit
  const next = await page.context().newPage(); await next.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(next); await next.evaluate(() => document.getElementById('start').click()); for (let i = 0; i < 120; i++) { if (await next.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined))) break; await sleep(500); }
  await sleep(1000); const n = await next.evaluate(() => { realmstead.INTRO.on = false; __pump(80); return { hidden: document.getElementById('goals').hidden, menu: document.getElementById('goals-toggle').textContent }; }); await next.close(); console.log(JSON.stringify(n)); assert.ok(n.hidden && /off/.test(n.menu), 'still away on the next visit: ' + JSON.stringify(n));
  await page.evaluate(() => { document.getElementById('goals-toggle').click(); }); assert.deepEqual(errors, []);
});

// Played over and over (two friends for eight minutes): "🛡 +3 soldiers · V orders: follow, hold, charge" came with
// every recruit, 75 times. The orders key is told with the first soldiers; after that the note is just the soldiers
// (the troops line by the map keeps its (V)). Runs last: it makes the player a ruler.
test('the orders key is told with the first soldiers, not every time', { timeout: 60000 }, async () => {
  const notes = await page.evaluate(async () => {
    const R = realmstead; R.forceRule();
    const seen = [], box = document.getElementById('notes');
    const mo = new MutationObserver(() => { for (const d of box.querySelectorAll('div.new')) if (!seen.includes(d.textContent)) seen.push(d.textContent); });
    mo.observe(box, { childList: true });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    R.recruit(3, false, {}); await wait(30); R.recruit(3, false, {}); await wait(30); R.recruit(3, true, {}); await wait(30);
    mo.disconnect();
    return seen.filter(t => t.includes('🛡'));
  });
  assert.equal(notes.length >= 2, true, 'the recruits were told: ' + notes.join(' | '));
  assert.match(notes[0], /V orders/, 'the first soldiers come with the orders key');
  for (const t of notes.slice(1)) assert.doesNotMatch(t, /V orders/, 'not again: ' + t);
  assert.deepEqual(errors, []);
});
