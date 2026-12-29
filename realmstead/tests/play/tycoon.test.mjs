// The tycoon side (edits185, parts/tycoon.js; the owner: "Players can invest in resource gathering. They can invest in workers. Those workers can
// gather resources quicker and faster, so long as they're happy and their needs are met … And if they don't, they will suffer the repercussions").
// A work site takes tools, carts, a second shift and a foreman, and what its card says a day will give is what a day then gives; its people have
// hours; the restless chance a day is made of parts one can read; restless people work slowly, stand talking in the square, then down tools and at
// last go away; a feast (tables, food, people sitting, music), a day of rest or shorter hours bring them back; the market sells what is too much;
// two panels of cards (L at a site, Work under K); all of it saved, with old saves loading; realms the game runs are as they were.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/tycoon.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { openBuilt } from './builthelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
const J = v => JSON.stringify(v);
let browser, page, T;
const errors = [];
const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 700 } });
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
  await sleep(1000); await page.evaluate(() => __pump(5));
  // a fire lit where the world began and raised to the Hearth; a lumber camp, a mine, a bakery and a market round it, three to six people
  T = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = window.__E; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    window.__fire = t; R.step(3, 1 / 30);
    const taken = [], lot = (d0, r) => { let best = null; for (let d = d0; d < d0 + 40; d += 5) for (let a = 0; a < 6.28; a += 0.26) { const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, h = R.groundAt(x, z); if (h < 1 || E('onRoad')(x, z, r)) continue;
      let w = 0; for (let b = 0; b < 6.28; b += 0.79) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * r, z + Math.sin(b) * r) - h));
      if (E('structs').some(s => Math.hypot(s.x - x, s.z - z) < 14) || taken.some(q => Math.hypot(q.x - x, q.z - z) < 17)) continue; if (!best || w + d * 0.01 < best.w) best = { x, z, w: w + d * 0.01 }; } taken.push(best); return best; };
    window.__S = {}; for (const type of ['lumber', 'mine', 'bakery', 'market']) { const p = lot(24, 7); __S[type] = E('addStruct')(type, p.x, p.z, { fac: P.fac, owner: E('MY_ID'), face: 0, workers: [], ores: type === 'mine' ? { iron: true } : undefined }); }
    // the clock at ten in the morning of the day after, no settlers on their way
    window.__at = h => E('time=Math.floor(time)+1+' + ((h - 6) / 24) + '; lastDay=Math.floor(time); lastEcon=Math.floor(time/0.04);'); __at(10);
    window.__fed = () => { const inv = E('inv'); inv.bread = 400; inv.coins = Math.max(inv.coins || 0, 400); E('colony').foodDebt = 0; E('colony').hungry = false; };
    window.__mood = m => { E('courtState')().mood = m; const F = E('facById')[P.fac]; F.md = m; };
    window.__folk = n => { const L = []; for (let i = 0; i < n; i++) { const a = i * 1.1; L.push(R.spawnUnit('villager', P.fac, t.x + Math.cos(a) * 6, t.z + Math.sin(a) * 6)); } return L; };
    window.__play = (sec, f) => { for (let i = 0; i < sec * 30; i++) { P.hp = 100; P.food = 90; P.warm = 100; if (f) f(); R.step(1, 1 / 30); } };
    // so many people at that site and nowhere else, standing at their work
    window.__crew = (s, n) => { const mobs = E('mobs'); for (const q of E('structs')) if (q.workers) q.workers = []; for (const m of mobs) if (m.kind === 'villager' && m.fac === P.fac) { m.dead = true; R.scene.remove(m.rig.g); }
      const L = __folk(n); L.forEach((m, i) => { m.job = s; s.workers.push(m); const p = E('workSpot')(s, i, m); m.x = p.x; m.z = p.z; m.working = true; }); return L; };
    // the one site the realm has for a while (people go by themselves to a site with nobody), or all four again
    window.__alone = s => { for (const k in __S) __S[k].fac = !s || __S[k] === s ? P.fac : null; };
    __fed(); __mood(62);
    return { tier: t.tier, fac: P.fac, S: Object.keys(__S).map(k => __S[k].type) };
  });
}, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

// a day of a site's work through the game's own tick (twenty-five of them), what the stores gained and lost
const DAY = `(s, stock) => { const E = __E, st = Object.assign({ wood: 1000, stone: 1000, iron: 1000, coal: 1000, flour: 1000, grain: 1000, planks: 1000, coins: 0 }, stock || {}), a = Object.assign({}, st), C = E('colony'); s.acc = null; for (let i = 0; i < 25; i++) E('runWork')(s, 1, st, C.stats, C.tech); const o = {}; for (const k in st) if (st[k] !== (a[k] || 0)) o[k] = st[k] - (a[k] || 0); return o; }`;

test('without investment, at the usual hours and in an ordinary mood, a site gives exactly what it always gave', { timeout: 60000 }, async () => {
  assert.ok(T && T.tier === 2 && T.S.length === 4, 'a realm at the Hearth with its sites: ' + J(T));
  const r = await ev(DAY => { const day = eval(DAY), o = {}; __fed(); __mood(62); for (const k of ['lumber', 'mine', 'bakery']) { __crew(__S[k], k === 'bakery' ? 1 : 2); o[k] = day(__S[k]); } return o; }, DAY);
  assert.deepEqual(r.lumber, { wood: 65 }); assert.equal(r.mine.stone, 55); assert.equal(r.mine.iron, 17); assert.deepEqual(r.bakery, { flour: -50, bread: 50 });
});

test('a site takes tools, carts, a second shift and a foreman: each costs more than the one before, and gives what its card said it would', { timeout: 120000 }, async () => {
  const r = await ev(DAY => {
    const E = __E, day = eval(DAY), inv = E('inv'), out = { cost: {}, say: [], got: [], bad: [] }; const s = __S.lumber; __fed(); __mood(62); __crew(s, 2);
    for (const k in inv) inv[k] = 0; out.poor = E('tyInvest')(s, 't'); out.iv0 = E('tyIv')(s);
    const V = c => { let v = 0; for (const k in c) v += c[k] * (E('VALUE')[k] || 1); return v; };
    for (const k of ['t', 'c', 'h', 'f']) { const L = out.cost[k] = []; for (let i = 0; i < 9; i++) { const c = E('tyCost')(s, k); if (!c) break; L.push(Math.round(V(c)));
      const was = E('tyDay')(s), next = E('tyDay')(s, { up: k }); for (const g in c) inv[g] = c[g]; if (!E('tyInvest')(s, k)) { out.bad.push(k + i); break; }
      for (const g in c) if (inv[g]) out.bad.push('not paid ' + g); const now = E('tyDay')(s), ran = day(s); out.say.push([k + (i + 1), was.wood, next.wood, now.wood]); out.got.push(ran.wood); } }
    out.iv = E('tyIv')(s); out.slots = E('tySlots')(s); s.iv = undefined; out.slots0 = E('tySlots')(s); return out; }, DAY);
  assert.equal(r.poor, false); assert.deepEqual(r.iv0, { t: 0, c: 0, h: 0, f: 0 }); assert.deepEqual(r.bad, []); assert.deepEqual(r.iv, { t: 5, c: 3, h: 1, f: 1 });
  for (const k of ['t', 'c']) for (let i = 1; i < r.cost[k].length; i++) { const x = r.cost[k][i] / r.cost[k][i - 1]; assert.ok(x >= 1.5 && x <= 2.05, 'a level of ' + k + ' costs x' + x.toFixed(2) + ' the one before: ' + J(r.cost)); }
  r.say.forEach(([k, was, next, now], i) => { assert.ok(k[0] === 'h' ? next >= was : next > was, k + ' gives more: ' + J(r.say)); assert.equal(now, next, k + ' said ' + next + ', then says ' + now); assert.ok(Math.abs(r.got[i] - now) <= 1, k + ' said ' + now + ' a day and gave ' + r.got[i]); });
  assert.equal(r.slots, 2 * r.slots0, 'a second shift: as many places again');
});

test('a works that turns one thing into another does more of it with better tools, and uses more', { timeout: 60000 }, async () => {
  const r = await ev(DAY => { const E = __E, day = eval(DAY), s = __S.bakery; __crew(s, 1); __fed(); __mood(62); s.iv = { t: 1, c: 0, h: 0, f: 0 }; const said = E('tyDay')(s), got = day(s); s.iv = undefined; return { said, got }; }, DAY);
  assert.ok(r.got.bread > 58 && r.got.bread < 70 && r.got.flour === -r.got.bread, 'thirty in a hundred more: ' + J(r)); assert.ok(Math.abs(r.said.bread - r.got.bread) <= 1 && Math.abs(r.said.flour - r.got.flour) <= 2, J(r));
});

test('hours: each longer step gives more but adds less, and long hours lower the mood while short ones lift it', { timeout: 60000 }, async () => {
  const r = await ev(() => { const E = __E, s = __S.lumber; __crew(s, 2); __fed(); __mood(62); s.iv = undefined; const o = { wood: [], aim: [] }; for (let h = 0; h < 4; h++) { E('tyHours')(s, h); o.wood.push(E('tyDay')(s).wood); o.aim.push(E('contentAim')(realmstead.player.fac)); } E('tyHours')(null, 1); o.all = E('structs').filter(q => q.fac === realmstead.player.fac && E('TY').SITES.has(q.type)).map(q => q.hr === undefined ? 1 : q.hr); o.H = E('TY').HOURS.map(h => [h.a, h.b]); return o; });
  const [a, b, c, d] = r.wood; assert.ok(a < b && b < c && c < d, J(r.wood)); assert.equal(b, 65); assert.ok(d - c < c - b && c - b < b - a + 1, 'each step adds less: ' + J(r.wood));
  assert.ok(r.aim[0] > r.aim[1] && r.aim[1] > r.aim[2] && r.aim[2] > r.aim[3], 'the mood they tend to: ' + J(r.aim)); assert.ok(r.all.every(h => h === 1) && r.all.length === 4, 'all at once: ' + J(r.all));
  assert.ok(r.H.every(([x, y], i) => !i || (x <= r.H[i - 1][0] && y >= r.H[i - 1][1])), J(r.H));
});

test('content people work faster and discontent ones slower; realms the game runs are as they were', { timeout: 60000 }, async () => {
  const r = await ev(DAY => { const E = __E, day = eval(DAY), s = __S.lumber, o = {}; __crew(s, 2); for (const m of [95, 62, 30, 8]) { __mood(m); o[m] = day(s).wood; } __mood(62);
    // the same camp in an AI realm, whatever is written on it and whatever its people feel
    const F = E('factions').find(f => f.id !== 'outlaws' && !E('humanRealm')(f) && !f.fallen), md = F.md; s.fac = F.id; s.iv = { t: 5, c: 3, h: 1, f: 1 }; s.hr = 3; s.ur = 3; F.md = 5; o.ai = day(s).wood; o.slots = E('tySlots')(s); F.md = md; s.fac = realmstead.player.fac; s.iv = s.hr = s.ur = undefined; return o; }, DAY);
  assert.ok(r[95] > r[62] && r[62] > r[30] && r[30] > r[8] && r[62] === 65, J(r)); assert.equal(r.ai, 65); assert.equal(r.slots, 2);
});

test('the restless chance a day: nothing when fed at usual hours; more with hours, hunger, no roof and a low mood; less with a chapel, a library, carts, a foreman and a feast; its parts add up', { timeout: 60000 }, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, P = R.player, s = __S.lumber, C = E('colony'), risk = () => E('tyRisk')(s), o = {}, bad = []; __crew(s, 2); __fed(); __mood(62); s.iv = undefined;
    const q = (k, f, g) => { f(); const v = risk(), sum = v.parts.reduce((a, p) => a + p[1], 0); if (Math.abs(Math.max(0, Math.min(E('TY').MAX, sum)) - v.p) > 0.6) bad.push(k + J(v)); o[k] = v.p; if (g) g(); }; const J = JSON.stringify;
    q('usual', () => E('tyHours')(s, 1)); q('long', () => E('tyHours')(s, 2)); q('night', () => E('tyHours')(s, 3)); E('tyHours')(s, 3);
    q('hungry', () => { C.hungry = true; }, () => { C.hungry = false; }); q('low', () => __mood(30), () => __mood(62)); q('high', () => __mood(95), () => __mood(62));
    const more = __folk(14); q('crowded', () => {}, () => { for (const m of more) { m.dead = true; R.scene.remove(m.rig.g); } });
    q('foreman', () => { s.iv = { t: 0, c: 0, h: 0, f: 1 }; }); q('carts', () => { s.iv = { t: 0, c: 3, h: 0, f: 0 }; }, () => { s.iv = undefined; });
    const t = __fire, add = k => E('addStruct')(k, t.x + 60 + (k === 'library' ? 14 : 0), t.z + 60, { fac: P.fac, owner: E('MY_ID'), face: 0, workers: [] }), ch = add('chapel'); q('chapel', () => {}); const li = add('library'); q('library', () => {});
    E('removeStruct')(ch); E('removeStruct')(li); q('again', () => {}); E('inv').coins = 500; o.feast0 = E('tyCure')('feast'); q('feast', () => {}); E('facById')[P.fac].cu = undefined; for (const f of E('structs').filter(x => x.type === 'feast')) E('removeStruct')(f); E('tyHours')(s, 1); q('hungryUsual', () => { C.hungry = true; }, () => { C.hungry = false; });
    return { o, bad }; });
  const o = r.o; assert.deepEqual(r.bad, [], 'the parts add up'); assert.equal(o.usual, 0); assert.ok(o.long >= 5 && o.long < o.night && o.night <= 40, J(o)); assert.ok(o.hungry > o.night + 8 && o.low > o.night && o.high < o.night && o.crowded > o.night, J(o));
  assert.ok(o.foreman < o.night && o.carts < o.night && o.chapel < o.night && o.library < o.chapel && o.again === o.night, J(o)); assert.ok(o.feast0 === true && o.feast < o.night - 10, 'a feast: ' + J(o)); assert.ok(o.hungryUsual > 0, J(o));
});

test('tired: every day of long hours makes them more restless; usual and short hours, rest and a feast undo it; while they feast nobody works, and the cards still tell an ordinary day', { timeout: 60000 }, async () => {
  const r = await ev(() => { const E = __E, F = E('facById')[realmstead.player.fac], s = __S.lumber, o = {}, C = E('colony'), t0 = E('time'), day = n => { for (let i = 0; i < 25 * n; i++) { E('tyTick')(); s.ur = s.us = undefined; } }, p = () => E('tyRisk')(s).p, part = k => (E('tyRisk')(s).parts.find(q => q[0] === k) || [0, 0])[1], work = () => { s.acc = null; const st = {}; for (let i = 0; i < 25; i++) E('runWork')(s, 1, st, C.stats, C.tech); return st.wood || 0; };
    F.cu = undefined; __alone(s); __crew(s, 2); __fed(); __mood(62); s.iv = undefined; s.td = undefined; E('tyHours')(s, 3); o.p0 = p(); day(1); o.p1 = p(); day(2); o.p3 = p(); o.tired = part('Tired'); day(12); o.max = p(); E('tyHours')(s, 1); o.usual = p(); day(3); o.rested = p(); day(6); o.fresh = p();
    s.td = 5; o.t5 = part('Tired'); F.cu = { rest: E('time') }; day(0.5); F.cu = undefined; o.afterRest = part('Tired'); s.td = 5; E('inv').coins = 400; E('courtState')().feastDay = -1; const full = E('tyDay')(s).wood; o.ok = E('tyCure')('feast'); o.afterFeast = part('Tired'); o.at = work(); o.status = s.status; o.card = E('tyDay')(s).wood / full; F.cu = { feast: E('time') - 0.3 }; o.after = work() / full; for (const f of E('structs').filter(x => x.type === 'feast')) E('removeStruct')(f);
    // it is kept in a save, and nonsense is held to what there is
    s.td = 4.2; o.saved = JSON.parse(JSON.stringify(E('serialize')())).structs.find(q => q.id === s.id).td; o.bad = [E('tyClean')({ td: 99 }).td, E('tyClean')({ td: 'x' }).td, E('tyClean')({ td: -3 }).td]; s.td = undefined; F.cu = undefined; E('tyHours')(s, 1); __alone(); return o; });
  assert.ok(r.p0 >= 8 && r.p1 > r.p0 + 3 && r.p3 > r.p1 + 6 && r.max > r.p3 && r.max <= 60, 'longer and longer: ' + J(r)); assert.ok(r.tired > 0); assert.ok(r.usual < r.max && r.usual > 0 && r.rested < r.usual && r.fresh === 0, 'and well again: ' + J(r)); assert.ok(r.t5 > 0 && r.afterRest < r.t5 * 0.4 && r.afterFeast < r.t5, J(r));
  assert.equal(r.ok, true); assert.equal(r.at, 0, 'they feast: ' + J(r)); assert.match(r.status, /feast/i); assert.ok(Math.abs(r.card - 1) < 0.02 && r.after > 0.9, J(r)); assert.ok(Math.abs(r.saved - 4.2) < 0.06, J(r)); assert.deepEqual(r.bad, [10, null, null]);
});

test('restless people work slowly, then half of them stand talking in the square, then all down tools; the dice fall as often as the panel says', { timeout: 200000 }, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, s = __S.lumber, o = { wood: [], at: [], st: [], n: [] }; for (const f of E('structs').filter(x => x.type === 'feast')) E('removeStruct')(f); E('facById')[R.player.fac].cu = undefined; __alone(s); const L = __crew(s, 2); __fed(); __mood(62); __at(10); s.iv = undefined; E('tyHours')(s, 1);
    const sq = E('tySquare')(R.player.fac); o.sq = !!sq && Math.hypot(sq.x - __fire.x, sq.z - __fire.z) < 40; o.d0 = Math.min(...L.map(m => Math.hypot(m.x - sq.x, m.z - sq.z)));
    for (const u of [0, 1, 2, 3]) { E('tyStage')(s, u); __play(u > 1 ? 45 : 4, () => { E('colony').foodDebt = 0; if (s.ur !== u && u) E('tyStage')(s, u); }); o.wood.push(E('tyDay')(s).wood); o.at.push(L.filter(m => Math.hypot(m.x - sq.x, m.z - sq.z) < sq.r + 3).length); o.n.push(L.filter(m => m.working).length); E('runWork')(s, 1, {}, E('colony').stats, E('colony').tech); o.st.push(s.status); }
    // the dice: at a chance of p a day, ten thousand hours of it
    E('tyStage')(s, 0); E('tyHours')(s, 3); s.td = undefined; o.p = E('tyRisk')(s).p; let hit = 0; const N = 10000; for (let i = 0; i < N; i++) { s.td = undefined; E('tyTick')(); if (s.ur) { hit++; E('tyStage')(s, 0); } } o.seen = hit / (N / 25) * 100; E('tyHours')(s, 1); let calm = 0; for (let i = 0; i < 3000; i++) { E('tyTick')(); if (s.ur) calm++; } o.calm = calm; __alone(); return o; });
  assert.ok(r.sq, 'a square by the fire: ' + J(r)); assert.equal(r.wood[0], 65); assert.ok(r.wood[1] < 60 && r.wood[2] < r.wood[1] && r.wood[3] === 0, 'what they give: ' + J(r.wood)); assert.ok(r.at[0] === 0 && r.at[2] === 1 && r.at[3] === 2, 'in the square: ' + J(r)); assert.equal(r.n[3], 0, 'nobody at work'); assert.match(r.st[3], /down/i);
  assert.ok(Math.abs(r.seen - r.p) < r.p * 0.35 + 1, 'said ' + r.p + ' in a hundred a day, seen ' + r.seen.toFixed(1)); assert.equal(r.calm, 0, 'at usual hours, fed: none');
});

test('left with their tools down they go away for good; shorter hours, a feast or a day of rest bring them back', { timeout: 200000 }, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, s = __S.lumber, o = {}, folk = () => E('citizensOf')(R.player.fac).length, P = R.player, F = E('facById')[P.fac]; F.cu = undefined;
    __crew(s, 2); __fed(); __mood(62); E('tyHours')(s, 3); E('tyStage')(s, 3); s.us = E('time') - 2.2; o.n0 = folk(); for (let i = 0; i < 40; i++) E('tyTick')(); o.n1 = folk(); o.still = s.ur; __play(50); o.gone = E('mobs').filter(m => m.leaves && !m.dead).length;
    __crew(s, 2); E('tyStage')(s, 3); E('tyHours')(s, 1); for (let i = 0; i < 30 && s.ur; i++) E('tyTick')(); o.short = s.ur || 0;
    E('tyHours')(s, 3); E('tyStage')(s, 3); E('inv').coins = 200; o.feast = E('tyCure')('feast'); o.paid = 200 - E('inv').coins; o.after = s.ur || 0; o.twice = E('tyCure')('feast');
    F.cu = undefined; E('tyStage')(s, 2); o.rest = E('tyCure')('rest'); o.afterRest = s.ur || 0; o.idle = Object.keys(E('tyDay')(s)).length; const st = {}; for (let i = 0; i < 5; i++) E('runWork')(s, 1, st, E('colony').stats, E('colony').tech); o.restWood = st.wood || 0; F.cu = undefined; E('tyHours')(s, 1); for (const f of E('structs').filter(x => x.type === 'feast')) E('removeStruct')(f); return o; });
  assert.ok(r.n1 < r.n0 && r.still === 3, 'some leave: ' + J(r)); assert.equal(r.gone, 0, 'and are gone'); assert.equal(r.short, 0, 'usual hours and food: back to work ' + J(r)); assert.ok(r.feast === true && r.paid >= 40 && r.after === 0 && r.twice === false, 'a feast, once a day: ' + J(r)); assert.ok(r.rest === true && r.afterRest === 0 && r.restWood === 0, 'a day of rest: ' + J(r));
});

test('a feast stands in the square: tables, benches, food and lights, people sitting and standing there, you may sit too, and it is cleared away', { timeout: 300000 }, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, P = R.player, F = E('facById')[P.fac], o = {}; F.cu = undefined; __fed(); __mood(62); __at(16); for (const q of E('structs')) if (q.workers) q.workers = []; __crew(__S.lumber, 2); const more = __folk(9); E('inv').coins = 300; o.ok = E('tyCure')('feast'); const f = E('structs').find(x => x.type === 'feast'); if (!f) return o;
    o.kinds = {}; for (const k of f.mini && f.mini.outsk || []) for (const p of k._go ? k._go.L : []) o.kinds[p.k] = (o.kinds[p.k] || 0) + 1; o.seats = (f.stations || []).filter(q => q.kind === 'seat').length; o.cols = (f.cols || []).length;
    __play(45); const mine = E('mobs').filter(m => m.kind === 'villager' && !m.dead && m.fac === P.fac), near = mine.filter(m => Math.hypot(m.x - f.x, m.z - f.z) < 12); o.n = mine.length; o.near = near.length; o.sit = near.filter(m => m.pose === 'sit').length; o.rest = mine.filter(m => m.pose !== 'sit').map(m => [+Math.hypot(m.x - f.x, m.z - f.z).toFixed(1), m.fq ? m.fq.seat === undefined ? 'stands' : 'seat ' + m.fq.seat : 'no place', m.fq ? +Math.hypot(m.fq.x - m.x, m.fq.z - m.z).toFixed(2) : null, +(m.stuck || 0).toFixed(1), m.threat ? 'afraid' : ''].join(' ')); o.at = [f.x, f.z, f.face];
    // everyone who sits is on a seat of it, over the ground, and no two on one
    const S = f.stations.filter(q => q.kind === 'seat'), used = new Set(); o.badSeat = near.filter(m => m.pose === 'sit').filter(m => { const i = S.findIndex(q => Math.hypot(q.x - m.x, q.z - m.z) < 0.45); if (i < 0 || used.has(i)) return true; used.add(i); return m.y < R.groundAt(m.x, m.z) - 0.05; }).length;
    // a person stands clear of every table
    o.inside = near.filter(m => m.pose !== 'sit' && (f.cols || []).some(c => E('insideBox')(m.x, m.z, c.x, c.z, c.rot, c.hx + 0.2, c.hz + 0.2))).length;
    P.x = S[0].x; P.z = S[0].z; P.y = R.groundAt(P.x, P.z); const free = S.find((q, i) => !used.has(i)); if (free) { P.x = free.x; P.z = free.z + 0.3; R.step(1, 1 / 30); o.you = E('getActions')().some(a => /Sit down/.test(a.label)); } P.x = f.x + 40; P.z = f.z;
    o.tune = typeof E('tyTune') === 'function'; E('time=time+0.3'); __play(2); o.left = E('structs').filter(x => x.type === 'feast').length; o.sat = mine.filter(m => !m.dead && m.pose === 'sit').length; return o; });
  assert.ok(r.ok, J(r)); assert.ok(r.seats >= 12 && r.cols >= 2, 'places to sit: ' + J(r)); const food = ['loaf', 'ham', 'cheese', 'bowl', 'jug', 'goblet', 'apple', 'pie', 'plate'].reduce((a, k) => a + (r.kinds[k] || 0), 0); assert.ok(food >= 20, 'food and drink on the tables: ' + J(r.kinds));
  assert.ok(r.near >= r.n * 0.8 && r.sit >= 5, 'people come and sit: ' + J(r)); assert.equal(r.badSeat, 0, J(r)); assert.equal(r.inside, 0, J(r)); assert.ok(r.you, 'you may sit: ' + J(r)); assert.ok(r.left === 0 && r.sat === 0, 'cleared away: ' + J(r));
});

test('they go home when their hours are done, and the second shift comes on at night; a day gives what it said all the same', { timeout: 200000 }, async () => {
  const r = await ev(() => { const E = __E, s = __S.mine, o = {}, inv = E('inv'); E('facById')[realmstead.player.fac].cu = undefined; __fed(); __mood(62); s.iv = { t: 0, c: 0, h: 1, f: 0 }; E('tyHours')(s, 1); __alone(s); const L = __crew(s, 6); const away = () => { for (const m of E('mobs')) if (m.kind !== 'villager' && !m.dead && m.fac !== s.fac) { m.dead = true; if (m.rig) realmstead.scene.remove(m.rig.g); } }, calm = () => { __fed(); away(); s.ur = undefined; };   // (nobody restless meanwhile: they have no houses here; and nothing to run from)
    const busy = () => { const n = L.map(() => 0); for (let k = 0; k < 10; k++) { __play(1, calm); L.forEach((m, i) => { if (m.working) n[i]++; }); } return n.map(q => q > 5 ? 1 : 0).join(''); };   // who is at it, over ten seconds: they change places now and then
    __at(12); __play(16, calm); o.noon = busy(); __at(23); __play(16, calm); o.night = busy(); E('tyHours')(s, 3); __play(16, calm); o.all = busy(); const at = L.map((m, i) => E('workSpot')(s, i, m)); o.apart = Math.min(...at.flatMap((a, i) => at.slice(i + 1).map(q => Math.hypot(a.x - q.x, a.z - q.z))));
    o.slow = []; for (let k = 0; k < 40; k++) { __play(1, () => { __fed(); away(); s.ur = 1; }); if (k > 15) o.slow.push(L.filter(m => m.working).length); } s.ur = undefined; E('tyHours')(s, 1); o.say = E('tyDay')(s).stone;
    __at(6); __play(1, __fed); s.acc = null; const a = inv.stone || 0; for (let i = 0; i < 25; i++) { E('time=(lastEcon+1.5)*0.04'); __play(0.4, calm); }
    o.got = (inv.stone || 0) - a; s.iv = undefined; __alone(); return o; });
  assert.equal(r.noon, '111000', 'at noon the first shift: ' + J(r)); assert.equal(r.night, '000111', 'at night the second'); assert.equal(r.all, '111111', 'day and night: all'); assert.ok(r.apart > 1.4, 'each has a place of their own: ' + r.apart); const slow = r.slow.reduce((a, q) => a + q, 0) / r.slow.length; assert.ok(Math.min(...r.slow) >= 1 && slow > 2 && slow < 5, 'restless they are slow, some at it and some standing, never all standing: ' + J(r.slow)); assert.ok(Math.abs(r.got - r.say) <= r.say * 0.1, 'a day said ' + r.say + ' and gave ' + r.got);
});

test('the market sells what the stores hold too much of, for coins, once it has stalls; what you need is left', { timeout: 60000 }, async () => {
  const r = await ev(DAY => { const E = __E, day = eval(DAY), s = __S.market; __crew(s, 1); __fed(); __mood(62); s.iv = undefined; const o = { none: day(s, { wood: 600, coins: 0 }) }; s.iv = { t: 2, c: 0, h: 0, f: 0 }; o.got = day(s, { wood: 600, stone: 20, iron: 0, coal: 0, flour: 0, grain: 0, planks: 0, coins: 0 }); o.low = day(s, { wood: 60, stone: 20, iron: 0, coal: 0, flour: 0, grain: 0, planks: 0, coins: 0 }); const inv = E('inv'), was = inv.wood; inv.wood = 900; s.iv = undefined; o.back = [E('tyBack')(s, 't')]; s.iv = { t: 1, c: 0, h: 0, f: 0 }; o.back.push(E('tyBack')(s, 't'), E('tyBack')(s, 'h')); inv.wood = was; s.iv = undefined; return o; }, DAY);
  assert.ok(r.back[0] >= 5 && r.back[0] <= 60 && r.back[1] > r.back[0] && r.back[2] > 0, 'when a stall has paid for itself, in coins: ' + J(r)); assert.deepEqual(r.none, {}); assert.ok(r.got.coins > 10 && r.got.wood < 0 && r.got.stone === undefined && r.got.coins < -r.got.wood, 'sold under its worth: ' + J(r)); assert.deepEqual(r.low, {}, 'little is kept');
});

test('one action at a site opens its cards, and Work under K the whole realm\'s; the buttons do what they say, and a thing too dear is dim', { timeout: 120000 }, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, P = R.player, $ = i => document.getElementById(i), s = __S.lumber, inv = E('inv'), o = {}; E('facById')[P.fac].cu = undefined; __crew(s, 2); __fed(); __mood(62); __at(10); E('tyHours')(null, 1); s.iv = undefined; for (const k in inv) if (k !== 'bread') inv[k] = 0;
    P.x = s.x + 5; P.z = s.z + 5; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; const a = E('getActions')().find(a => a.of === s); o.act = a && a.label; o.key = a && a.key; o.say = a && a.say; if (!a) return o; a.run(); o.open = !$('site').hidden; const el = $('site-body'), but = k => el.querySelector('[data-ty="' + k + '"]');
    o.cards = [...el.querySelectorAll('[data-ty]')].map(b => b.dataset.ty); o.dim = but('t').disabled; const c = E('tyCost')(s, 't'); for (const k in c) inv[k] = c[k]; E('renderSite')(); o.lit = !but('t').disabled; o.text0 = el.textContent; but('t').click(); o.t = E('tyIv')(s).t; o.text1 = el.textContent; but('h2').click(); o.hr = s.hr; o.long = el.textContent;
    E('hideOverlay')('site'); inv.coins = 200; E('toggleOverlay')('colony'); document.querySelector('[data-ptab="work"]').click(); const B = $('colony-body'); o.work = B.textContent; o.keys = [...B.querySelectorAll('[data-ty]')].map(b => b.dataset.ty + (b.disabled ? '-' : '')); B.querySelector('[data-ty="h1"]').click(); o.back = s.hr === undefined ? 1 : s.hr; B.querySelector('[data-ty="feast"]').click(); o.feast = E('structs').some(q => q.type === 'feast'); o.words = Math.max(...[...B.querySelectorAll('.tc')].map(q => q.textContent.trim().split(/\s+/).length));
    E('hideOverlay')('colony'); for (const f of E('structs').filter(x => x.type === 'feast')) E('removeStruct')(f); E('facById')[P.fac].cu = undefined; s.iv = undefined; return o; });
  assert.ok(/Lumber Camp/.test(r.act) && r.open, J(r)); for (const k of ['t', 'c', 'h', 'f', 'h0', 'h1', 'h2', 'h3']) assert.ok(r.cards.includes(k), k + ' in ' + J(r.cards)); assert.ok(r.dim && r.lit && r.t === 1 && r.hr === 2, J(r)); assert.ok(/65/.test(r.text0) && /85/.test(r.text0) && /85/.test(r.text1), 'before and after: ' + r.text0 + ' | ' + r.text1); assert.match(r.long, /%/);
  for (const k of ['feast', 'rest', 'h0', 'h3']) assert.ok(r.keys.some(q => q.replace('-', '') === k), k + ' in ' + J(r.keys)); assert.ok(r.back === 1 && r.feast, J(r)); assert.ok(r.words <= 22, 'few words on a card: ' + r.words);
});

test('what is invested stands at the site: a cart, tools, lamps, a bell, clear of what is there', { timeout: 200000 }, async () => {
  const r = await ev(() => { const E = __E, o = { few: [], out: [] }; for (const type of Object.keys(__S)) { const s = __S[type]; s.iv = undefined; E('rebuildStruct')(s); const a = (s.cols || []).length, n0 = s.dress ? s.dress.length : 0; s.iv = { t: 5, c: 3, h: 1, f: 1 }; E('rebuildStruct')(s); const D = s.dress || [], K = D.map(d => d.k); for (const k of ['cart', 'tools', 'lamp', 'bell']) if (!K.includes(k)) o.few.push(type + ' ' + k); o[type] = [n0, K.join(), a, (s.cols || []).length]; for (const d of D) if (Math.hypot(d.x, d.z) > 16) o.out.push(type + ' ' + d.k); s.iv = undefined; E('rebuildStruct')(s); } return o; });
  assert.deepEqual(r.few, [], J(r)); assert.deepEqual(r.out, []); for (const k of T.S) assert.ok(r[k][0] === 0 && r[k][3] > r[k][2], k + ': ' + J(r));
});

test('nothing at the tables or at a site with everything in it goes through anything else, and you can walk up to it all', { timeout: 300000 }, async () => {
  const kinds = ['lumber', 'mine', 'claypit', 'icecut', 'farm', 'pasture', 'sawmill', 'windmill', 'kiln', 'forge', 'bakery', 'market'], iv = { t: 5, c: 3, h: 1, f: 1 };
  const { page: p, browser: b, errors: e } = await openBuilt({ list: [...kinds.map(k => [k, k, { iv }]), ['feast', 'feast', {}], ['feast2', 'feast', { lvl: 2 }]], lot: 34, nx: 4, nz: 4 });
  try { const r = await p.evaluate(() => { const B = __B, E = __E, out = { far: [], room: [], dressed: 0 }, c = B.cuts(), q = B.plain(); for (const k in B.s) { const s = B.s[k], L = (s.dress || []).map(d => [d.k, d.x, d.z]); out.dressed += L.length; for (const d of s.dress || []) { const q = B.at(s, d.x, d.z); for (const h of s.mini && s.mini.houses || []) if (E('insideBox')(q[0], q[1], h.x, h.z, h.ry, h.w / 2, h.d / 2)) out.room.push(k + ' ' + d.k); }
      for (const t of s.type === 'feast' ? s.stations : []) { const n = Math.cos(s.ry || 0), m = Math.sin(s.ry || 0), dx = t.x - s.x, dz = t.z - s.z; L.push([t.kind, dx * n - dz * m, dx * m + dz * n]); }
      if (!L.length) continue; const w = B.walk(s, [0, (s.type === 'feast' ? 6.5 : 13)], 15, 0.3); for (const [n, x, z] of L) { const d = w.to(x, z); if (d > (n === 'seat' ? 0.9 : 2.1)) out.far.push(k + ' ' + n + ' ' + d); } } return Object.assign(out, { cuts: c.out, n: c.n, plain: q.out }); });
    assert.ok(r.dressed >= 90 && r.n.things > 100, J([r.dressed, r.n])); assert.deepEqual([r.cuts, r.plain, r.far, r.room], [[], {}, [], []], 'cuts, plain shapes, what cannot be reached, what stands in a room'); assert.deepEqual(e, []); } finally { await b.close(); }
});

test('sites close together keep out of each other\'s yards, and of trees; a building put up on a yard moves it aside', { timeout: 300000 }, async () => {
  const kinds = ['lumber', 'bakery', 'kiln', 'claypit', 'mine', 'sawmill', 'forge', 'market', 'icecut'], iv = { t: 5, c: 3, h: 1, f: 1 };
  const { page: p, browser: b, errors: e } = await openBuilt({ list: kinds.map(k => [k, k, { iv }]), lot: 13, nx: 3, nz: 3 });
  try { const r = await p.evaluate(() => { const B = __B, E = __E, R = realmstead, C = __CW, o = { cuts: [], tree: [], n: 0 }, all = () => E('structs').filter(s => s.dress);
      // everything that stands there, in the world, and what goes through what of another site
      const look = tag => { const T = []; for (const s of E('structs').filter(s => E('BSIZE')[s.type] && Math.hypot(s.x - B.s.mine.x, s.z - B.s.mine.z) < 60)) { window.__cap = []; E('rebuildStruct')(s); const cap = window.__cap; window.__cap = null; s.group.updateMatrixWorld(true); const M = new Map(); for (const q of cap) { const k = q.th === undefined ? -1 : q.th; let w = M.get(k); if (!w) M.set(k, w = C.own(s.type, s.id + ':' + k, s.x, s.z)); C.put(w)(new THREE.Matrix4().multiplyMatrices(s.group.matrixWorld, q.m), q.g, 0, 0, 0, 0, 1, 1, 1, q.c); } for (const w of M.values()) T.push(Object.assign(w, { s })); }
        for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (T[i].s !== T[j].s) { const c = C.cross(T[i], T[j]); if (c && c.len > 0.05) o.cuts.push(tag + ' ' + T[i].k + ' ' + T[i].n + ' x ' + T[j].k + ' ' + T[j].n + ' ' + c.len.toFixed(2)); } return T.length; };
      __pump(400, 33); o.things = look('together'); for (const s of all()) for (const d of s.dress) { o.n++; const q = B.at(s, d.x, d.z); for (const t of E('objsNear')(q[0], q[1], 1.2)) if (E('OBJ')[t.t].col > 0) o.tree.push(s.type + ' ' + d.k); }
      // a bakery put up clear of every building, but over things of a yard
      const f = E('footR'), ok = (x, z) => E('structs').every(s => !E('BSIZE')[s.type] || Math.hypot(s.x - x, s.z - z) >= f(s.type) + f('bakery') - 0.4), D = all().flatMap(s => s.dress.map(d => ({ s, d, q: B.at(s, d.x, d.z) }))); let P = null;
      for (let r = 6; r < 40 && !P; r += 1) for (let a = 0; a < 6.28 && !P; a += 0.1) { const x = B.s.mine.x + Math.cos(a) * r, z = B.s.mine.z + Math.sin(a) * r, u = D.filter(v => Math.hypot(v.q[0] - x, v.q[1] - z) < 3.6); if (u.length && ok(x, z)) P = { x, z, u }; }
      o.over = P && P.u.map(v => v.s.type + ' ' + v.d.k); E('addStruct')('bakery', P.x, P.z, { fac: P.u[0].s.fac, face: 0, workers: [] }); __pump(700, 33); look('put up'); return o; });
    assert.ok(r.n > 45 && r.things > 60 && r.over.length, J(r)); assert.deepEqual([r.cuts, r.tree], [[], []], 'through each other, in trees'); assert.deepEqual(e, []); } finally { await b.close(); }
});

test('saved and loaded: levels, hours, trouble, the feast\'s day; a world saved before loads as it was', { timeout: 200000 }, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, P = R.player, s = __S.lumber, F = E('facById')[P.fac]; s.iv = { t: 2, c: 1, h: 1, f: 1 }; s.hr = 2; s.ur = 1; s.us = 3.5; F.cu = { feast: 4.25 }; const sv = JSON.parse(JSON.stringify(E('serialize')())), id = s.id; const old = JSON.parse(JSON.stringify(sv)); for (const q of old.structs) { delete q.iv; delete q.hr; delete q.ur; delete q.us; } for (const f of old.factions) delete f.cu;
    const bad = JSON.parse(JSON.stringify(sv)); const b = bad.structs.find(q => q.type === 'lumber' && q.iv); b.iv = { t: 99, c: -4, h: 'x', f: 7 }; b.hr = 12; b.ur = 'q';
    const look = () => { const s = E('structs').find(q => q.type === 'lumber' && q.fac === E('player').fac); return { iv: E('tyIv')(s), hr: s.hr, ur: s.ur, us: s.us, cu: E('facById')[E('player').fac].cu, day: E('tyDay')(s).wood !== undefined || true }; };
    const o = {}; E('loadGame')(sv); __pump(2); o.now = look(); E('loadGame')(bad); __pump(2); o.bad = look(); E('loadGame')(old); __pump(2); o.old = look(); return o; });
  assert.deepEqual(r.now.iv, { t: 2, c: 1, h: 1, f: 1 }); assert.equal(r.now.hr, 2); assert.equal(r.now.ur, 1); assert.equal(r.now.us, 3.5); assert.equal(r.now.cu.feast, 4.25);
  assert.deepEqual(r.bad.iv, { t: 5, c: 0, h: 0, f: 1 }, 'nonsense is held to what there is'); assert.ok(r.bad.hr === undefined || r.bad.hr <= 3); assert.ok(!r.bad.ur); assert.deepEqual(r.old.iv, { t: 0, c: 0, h: 0, f: 0 }); assert.ok(!r.old.ur && !r.old.cu, J(r.old));
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
