// The vault below a castle (edits189). The owner, 29 December: "A player should be able to buy a vault if they want, so they don't have to keep their
// money in the bank. And if they feel it's going to be safer in the kingdom, they can keep it in the kingdom."
// So: chests bought in steps, the more the more they hold; a door and guards; coins that death does not take and soldiers may be paid from; and what can
// reach them all the same: a thief in the night, who walks in from the street and out again, and whoever takes the castle.
// Run: serve a build, then URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/castlevault.test.mjs   (about 3 minutes: a thief is followed all the way)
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
  page = await ctx.newPage(); page.setDefaultTimeout(280000);
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(CASTLE);
  // the player rules the empire and stands in its capital's castle; the small castle of another realm is there for the thief
  await page.evaluate(() => { const K = __K, E = __E; K.t = K.of(realmstead.cities[0]); K.small = K.of(realmstead.cities.find(c => c.castle === 24 && K.of(c))); K.v = t => (E('KEEP').m[(t || K.t).id] || {}).v; E('becomeRuler')(E('facById')[K.t.fac], 'test'); __pump(3);
    K.at = s => { K.put(s.x, s.y, s.z); __pump(2); return E('getActions')().filter(a => a.of === s || a.of && a.of.kind === s.kind && a.of.pl === s.pl && a.of.room === s.room && Math.abs(a.of.x - s.x) + Math.abs(a.of.z - s.z) < 0.01); };
    K.press = k => { const b = document.querySelector('#keep-body [data-keep="vault:' + k + '"]'); if (!b || b.disabled) return false; const q = () => JSON.stringify([K.v(), E('inv').coins]), was = q(); b.click(); return q() !== was; };   // did it do anything
    // the dice, one after another, then the last for good
    K.dice = (L, f) => { const r = Math.random; let i = 0; Math.random = () => L[Math.min(i++, L.length - 1)]; try { return f(); } finally { Math.random = r; } };
    K.notes = f => { const L = [], n0 = E('noteFac'); E('noteFac=(id,t)=>{ window.__nt.push(t); }'); window.__nt = L; try { f(); } finally { window.__n0 = n0; E('noteFac=window.__n0'); } return L; }; });
});
after(async () => { if (browser) await browser.close(); });

test('at its coffer the ruler buys chests, then a door and guards, each for its price; coins go in up to what the chests hold and out again', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, out = {}, inv = E('inv'); const s = t.stations.find(s => s.kind === 'cvault'); Object.assign(inv, { coins: 100, iron: 5, planks: 0, steel: 0 }); out.say = K.at(s).map(a => [a.key, a.say]); K.at(s)[0].run();
    const card = n => [...document.querySelectorAll('#keep-body .tc')].map(c => c.textContent.replace(/\s+/g, ' ').trim()).find(x => x.includes(n)); out.first = [...document.querySelectorAll('#keep-body .tc')].length; out.poor = K.press('n'); out.none = K.v();
    inv.coins = 5000; inv.iron = 100; inv.planks = 100; inv.steel = 100; E('renderKeep')(); out.off = [K.press('d'), K.press('g')]; out.buy = K.press('n'); out.paid = [5000 - inv.coins, 100 - inv.iron]; out.v1 = { ...K.v() }; out.cards = document.querySelectorAll('#keep-body .tc').length; out.purse = card('Your purse');
    K.press('in10'); out.ten = [K.v().c, inv.coins]; K.press('inall'); out.all = [K.v().c, inv.coins]; out.full = K.press('in10'); K.press('out10'); out.back = [K.v().c, inv.coins]; K.press('n'); out.two = K.v().n; K.press('inall'); out.more = [K.v().c, inv.coins]; K.press('outall'); out.out = [K.v().c, inv.coins];
    K.press('d'); K.press('d'); out.d = K.v().d; out.d3 = K.press('d'); K.press('g'); K.press('g'); out.g = K.v().g; out.g3 = K.press('g'); K.press('n'); K.press('n'); out.n = K.v().n; out.n5 = K.press('n'); out.words = Math.max(...[...document.querySelectorAll('#keep-body .tc')].map(c => c.textContent.trim().split(/\s+/).length)); E('hideOverlay')('keep'); return out; });
  assert.deepEqual(r.say, [['E', 'Vault']]); assert.equal(r.first, 3, 'chests, a door, guards'); assert.equal(r.poor, false, 'not without its price'); assert.equal(r.none, undefined); assert.deepEqual(r.off, [false, false], 'no door to nothing'); assert.ok(r.buy); assert.deepEqual(r.paid, [150, 10]); assert.deepEqual(r.v1, { n: 1, d: 0, g: 0, c: 0 }); assert.equal(r.cards, 5);
  assert.deepEqual(r.ten, [10, 4840]); assert.deepEqual(r.all, [2000, 2850]); assert.equal(r.full, false, 'full'); assert.deepEqual(r.back, [1990, 2860]); assert.equal(r.two, 2); assert.deepEqual(r.more, [4450, 0]); assert.deepEqual(r.out, [0, 4450]); assert.equal(r.d, 2); assert.equal(r.d3, false); assert.equal(r.g, 2); assert.equal(r.g3, false); assert.equal(r.n, 4); assert.equal(r.n5, false);
  assert.ok(r.words <= 16, 'few words: ' + r.words); assert.deepEqual(errors, []);
});

test('only its ruler is offered it; what stands in it grows with the coins', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, out = {}; const n = () => t.plan.lay.R0b.length, look = c => { K.v().c = c; E('casApply')(t); return JSON.stringify(t.plan.vl) + n(); }; out.looks = [0, 300, 6000, 40000].map(look); const f = K.small.stations.find(s => s.kind === 'cvault'); out.other = f ? K.at(f).length : -1; out.host = E('keepDo')({ id: K.small.id, a: 'vup', k: 'n' }, E('MY_ID')); out.guest = E('keepDo')({ id: t.id, a: 'vout', n: 50 }, 'somebody'); out.neg = [E('keepDo')({ id: t.id, a: 'vin', n: -5 }, E('MY_ID')), E('keepDo')({ id: t.id, a: 'vout', n: -5 }, E('MY_ID')), E('keepDo')({ id: t.id, a: 'vup', k: 'constructor' }, E('MY_ID'))]; out.c = K.v().c; return out; });
  assert.equal(new Set(r.looks).size, 4, 'four looks: ' + J(r.looks)); assert.equal(r.other, 0, 'a stranger is offered nothing'); assert.equal(r.host, false); assert.equal(r.guest, false); assert.deepEqual(r.neg, [false, false, false]); assert.equal(r.c, 40000);
});

test('death takes the purse and leaves the vault; soldiers are paid from the purse, then the vault, then the bank', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, inv = E('inv'), out = {}; K.v().c = 500; inv.coins = 90; K.put(K.t.x, K.t.y, K.t.z + 60); __pump(1); E('die')('a test'); out.purse = inv.coins || 0; out.vault = K.v().c; realmstead.player.alive = true; realmstead.player.hp = 100;
    const C = E('colony'); inv.coins = 3; C.bank = 100; K.v().c = 40; C.payDebt = 10; const day = E('menOf')(realmstead.player.fac) * E('ARMY_PAY') / 25, owed = Math.floor(10 + day); E('payTick')(C); out.pay = [inv.coins, K.v().c, C.bank]; out.want = [0, 40 - (owed - 3), 100]; C.payDebt = 60; E('payTick')(C); out.dry = [inv.coins, K.v().c]; out.bank = C.bank; return out; });
  assert.ok(r.purse < 90, 'the purse is lost: ' + r.purse); assert.equal(r.vault, 500); assert.deepEqual(r.pay, r.want); assert.deepEqual(r.dry, [0, 0]); assert.ok(r.bank < 100, 'then the bank'); assert.deepEqual(errors, []);
});

test('at night, with nobody near, a thief may come: not by day, not for a few coins, not two nights running; a door and guards make it rarer', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, out = {}; K.put(t.x + 900, 60, t.z); const v = K.v(); Object.assign(v, { n: 4, d: 0, g: 0, c: 1000 }); delete v.t; const night = (u, dice) => { E('KEEP').nt = null; E('time=' + u); return K.notes(() => K.dice(dice, () => { E('vaultNight')(t, v); E('time=' + (u + 0.15)); E('vaultNight')(t, v); })); };
    out.day = [40.05, 40.25, 40.5, 40.95].flatMap(u => { E('KEEP').nt = null; E('time=' + u); return K.notes(() => K.dice([0], () => E('vaultNight')(t, v))); }); out.c0 = v.c; out.luck = night(40.7, [0, 0.9]); out.c1 = v.c; out.first = night(40.7, [0, 0.05, 0.99, 0.5]); out.c2 = v.c; out.soon = night(41.7, [0, 0.05, 0.99, 0.5]); out.c3 = v.c; v.c = 99; out.few = night(50.7, [0, 0.05, 0.99, 0.5]); v.c = 1000; out.caught = night(60.7, [0, 0.05, 0.01]); out.c4 = v.c;
    v.d = 2; v.g = 2; out.door = night(70.7, [0, 0.15, 0.99, 0.5]); out.c5 = v.c; Object.assign(v, { d: 0, g: 0, c: 50000 }); delete v.t; night(80.7, [0, 0.05, 0.99, 0.99]); out.most = 50000 - v.c; return out; });
  assert.deepEqual([r.day, r.c0], [[], 1000], 'not by day'); assert.deepEqual([r.luck, r.c1], [[], 1000], 'not every night'); assert.equal(r.first.length, 1); assert.ok(r.c2 < 1000 && r.c2 >= 800, 'a tenth or two: ' + r.c2); assert.deepEqual([r.soon, r.c3], [[], r.c2], 'not two nights running'); assert.deepEqual(r.few, [], 'not for a few coins');
  assert.equal(r.caught.length, 1); assert.match(r.caught[0], /caught/); assert.equal(r.c4, 1000); assert.deepEqual([r.door, r.c5], [[], 1000], 'a strong door and two guards'); assert.equal(r.most, 400, 'never more than he can carry'); assert.deepEqual(errors, []);
});

test('near you he walks in from the street, by the gate and the rooms below, to the coffer, and out again with his bag; nobody takes him for a thief on his way', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.small, P = realmstead.player, out = { log: [] }; E('becomeRuler')(E('facById')[t.fac], 'test'); const Q = t.plan, rm = Object.values(Q.rooms).find(r => r.k === 'l' && r.n === 2) || Object.values(Q.rooms).find(r => r.n === 2 && !r.out); K.put(t.x + (rm.x0 + rm.x1) / 2, t.y + rm.y0, t.z + (rm.z0 + rm.z1) / 2); __pump(3); E('time=100.75'); E('KEEP').m[t.id] = { f: t.fac, v: { n: 2, d: 0, g: 0, c: 2000, t: 101 } };
    const m = E('vaultSend')(t), h = m && m.vth; if (!m) return out; const at = () => { const q = E('castleRoomAt')(Q, m.x - t.x, (m.y === undefined ? 0 : m.y) - t.y, m.z - t.z, 0.4); return q ? q.id : 'out'; }; let n = 0, last = ''; const hp = m.hp; while (n < 60 * 200 && !m.dead && m.vth) { if (n % 30 === 0) P.hp = 100; realmstead.step(1, 1 / 60); n++; if (n % 12 === 0) { const a = at(); if (a !== last) { last = a; out.log.push(a); } } }
    out.s = n / 60; out.gone = m.dead && !m.killed; out.hurt = hp - m.hp; out.bag = h.bag; out.left = E('KEEP').m[t.id].v.c; E('KEEP').th = null; return out; });
  const way = r.log.filter(a => a !== 'out').filter((a, i, L) => a !== L[i - 1]).join(' '); assert.ok(r.gone, 'he got away: ' + J(r)); assert.equal(r.hurt, 0, 'nobody struck him'); assert.ok(/front0 R0a R0b R0a front0/.test(way), 'by the rooms below: ' + way); assert.ok(r.bag >= 200 && r.bag <= 400, 'bag ' + r.bag); assert.equal(r.left, 2000 - r.bag); assert.ok(r.s < 150, 'in ' + r.s + ' s'); assert.deepEqual(errors, []);
});

test('a hired guard stands at the strong door, knows the thief there and falls upon him; struck down, what he took is back in the vault', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.small, P = realmstead.player, Q = t.plan, out = {}; const v = E('KEEP').m[t.id].v = { n: 2, d: 0, g: 2, c: 2000, t: 101 }; for (let i = 0; i < 6; i++) E('vaultMen')(t, v); const G = t.vg || []; out.men = G.length; const D = E('casDoorAt')(t, 'R0a', 'R0b'); out.by = G.map(m => +Math.hypot(m.x - D.x, m.z - D.z).toFixed(1)); out.inR0a = G.every(m => (E('castleRoomAt')(Q, m.x - t.x, m.y - t.y, m.z - t.z, 0.3) || {}).id === 'R0a'); __pump(30); out.stay = G.every(m => Math.hypot(m.x - m.post.x, m.z - m.post.z) < 0.8);
    const m = E('vaultSend')(t); if (!m) return out; const h = m.vth, L = h.L; h.i = 7; h.P = null; m.x = L[6][0]; m.z = L[6][1]; m.y = t.y + 0.12; let n = 0; const N = K.notes(() => { while (n < 60 * 40 && !m.dead && m.vth) { if (n % 30 === 0) P.hp = 100; realmstead.step(1, 1 / 60); n++; } __pump(60); }); out.seen = h.seen; out.dead = !!m.killed; out.s = n / 60; out.c = E('KEEP').m[t.id].v.c; out.notes = N;
    // one who has the bag already and falls on his way out
    v.c = 1000; E('KEEP').th = null; const q = E('vaultSend')(t); if (q) { q.vth.bag = 150; q.vth.out = true; v.c = 850; out.more = K.notes(() => { q.lastHitFac = t.fac; E('killMob')(q, false); E('KEEP').t = 0; E('keepTick')(0.6); }); out.back = v.c; } return out; });
  assert.equal(r.men, 2); assert.ok(r.by.every(d => d < 3.2), 'by the door ' + J(r.by)); assert.ok(r.inR0a && r.stay); assert.ok(r.seen, 'known at the door'); assert.equal(r.dead, true, 'and struck down: ' + J(r)); assert.equal(r.c, 2000); assert.ok(r.notes.some(n => /thief is at your vault/i.test(n))); assert.equal(r.back, 1000); assert.ok(r.more.some(n => /150 coins are back/.test(n)), J(r.more)); assert.deepEqual(errors, []);
});

test('a castle that changes hands: a lord takes half the coins and sends the guards away; a player who takes one finds its lord’s vault; a crown inherited begins bare', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.small, out = {}, keep = E('keepHands'); const me = t.fac, F = E('factions').find(f => f.id !== me && !f.fallen && !f.outlaw && f.id !== 'outlaws' && !E('rulesFac')(f.id)); E('KEEP').m[t.id] = { f: me, v: { n: 2, d: 1, g: 2, c: 1001 } }; t.kf = me; keep(t); t.fac = F.id; keep(t); keep(t); out.lord = { ...K.v(t) };
    delete E('KEEP').m[t.id]; t.kf = F.id; keep(t); out.bare = K.v(t) || null; t.fac = me; out.notes = K.notes(() => { keep(t); keep(t); }); out.won = { ...K.v(t) }; const s = JSON.parse(JSON.stringify(E('serialize')())); out.saved = s.keep[t.id]; const M = E('keepClean')(s.keep); out.clean = M[t.id]; delete E('KEEP').m[t.id]; t.kf = undefined; keep(t); out.crown = K.v(t) || null; return out; });
  assert.deepEqual([r.lord.c, r.lord.g, r.lord.n, r.lord.d], [500, 0, 2, 1]); assert.equal(r.bare, null, 'a lord’s vault is not counted'); assert.deepEqual([r.won.n, r.won.c], [1, 150]); assert.equal(r.notes.length, 1); assert.deepEqual(r.clean, r.saved); assert.equal(r.crown, null); assert.deepEqual(errors, []);
});
