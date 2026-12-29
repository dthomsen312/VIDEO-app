// What a castle's ruler makes of it (edits189). The owner, 29 December: "I want the player to be able to choose what happens in these castles, what
// happens in the rooms, what these rooms are dedicated for. A player should be able to buy a vault if they want, so they don't have to keep their money in
// the bank. And if they feel it's going to be safer in the kingdom, they can keep it in the kingdom. A player should also be able to have a bedroom that
// they can customize with their trophies and totems and random things that they find around the world."
// So: a sign by the door of every room that can be changed, cards at it for the ruler, a room furnished anew where one stands, something small and real
// from each use; a vault bought in steps that death cannot touch and a thief or a conqueror can; places for what one finds; all of it kept with the world.
// Run: serve a build, then URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/castleuse.test.mjs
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
const say = L => J(L.slice(0, 8)) + (L.length > 8 ? ' and ' + (L.length - 8) + ' more' : '');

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
  page = await ctx.newPage(); page.setDefaultTimeout(240000);
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(CASTLE);
  // the player stands in the castle of the empire's capital, not yet its ruler
  await page.evaluate(() => { const K = __K, E = __E; K.t = K.of(realmstead.cities[0]); K.F = E('facById')[K.t.fac]; K.rec = () => E('KEEP').m[K.t.id] || {}; K.Q = () => K.t.plan;
    // stand at a station and see what E offers there (known by its name and place: a realm's fire that rises a tier meanwhile makes the castle's stations anew)
    K.at = s => { K.put(s.x, s.y, s.z); __pump(2); return E('getActions')().filter(a => a.of === s || a.of && a.of.kind === s.kind && a.of.pl === s.pl && a.of.room === s.room && Math.abs(a.of.x - s.x) + Math.abs(a.of.z - s.z) < 0.01); };
    K.st = (kind, f) => K.t.stations.filter(s => s.kind === kind && (!f || f(s)));
    K.rich = o => Object.assign(E('inv'), { coins: 5000, planks: 500, iron: 500, steel: 200, wood: 300, stone: 300 }, o); });
});
after(async () => { if (browser) await browser.close(); });

test('a sign hangs by the door of every room that can be given a use, clear of all else; only the ruler is offered the cards', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, Q = K.Q(), bad = [], S = E('castleSigns')(Q), can = Object.values(Q.rooms).filter(E('casCan')), L = E('castleLay')(Q);
    for (const c of can) { const g = S.find(g => g.id === c.id); if (!g) { bad.push(c.id + ' has no sign'); continue; } if (!Q.doors.some(d => (d.a === c.id || d.b === c.id) && Math.abs(d.u - g.u) < d.w / 2 + 1.7 && (d.a === g.at || d.b === g.at))) bad.push(c.id + ' sign is not by its door');
      for (const w of Q.wins) if (w.a === g.at && w.ax === g.ax && Math.abs(w.u - g.u) < w.w / 2 + 0.2 && (Math.abs(w.p0 - g.wa) < 0.1 || Math.abs(w.p1 - g.wa) < 0.1) && g.y + 0.2 > w.y && g.y - 0.2 < w.y + w.h) bad.push(c.id + ' sign hangs in a window');
      for (const p of L[g.at] || []) { if (p.flat) continue; const c1 = Math.abs(Math.cos(p.ry)), k = Math.abs(Math.sin(p.ry)), hx = (p.w * c1 + p.d * k) / 2, hz = (p.w * k + p.d * c1) / 2; if (p.y + p.h > g.y - 0.2 && p.y < g.y + 0.2 && Math.abs(p.x - g.x) < hx + 0.1 && Math.abs(p.z - g.z) < hz + 0.1) bad.push(c.id + ' sign behind a ' + p.k); } }
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) if (Math.hypot(S[i].x - S[j].x, S[i].z - S[j].z) < 0.4 && Math.abs(S[i].y - S[j].y) < 0.45) bad.push('two signs in one place ' + S[i].id + ' ' + S[j].id);
    const s = K.st('csign', s => s.room === 'L4b')[0], before = K.at(s).length; E('becomeRuler')(K.F, 'test'); __pump(3); E('casApply')(K.t); K.rich(); const after = K.at(s).map(a => [a.say, a.ok, a.key]);
    return { bad, n: S.length, rooms: can.length, before, after, rules: E('playerRules')() }; });
  assert.deepEqual(r.bad, [], say(r.bad)); assert.ok(r.rooms >= 30 && r.n >= r.rooms, J(r)); assert.equal(r.before, 0, 'a stranger is offered nothing'); assert.ok(r.rules); assert.deepEqual(r.after, [['Guest room', true, 'E']]);
});

test('a room given a use is paid for and furnished anew where it stands: its pieces, what holds you, its seats and its shape; what stood there is gone', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, Q = K.Q(), out = {}; const s = K.st('csign', s => s.room === 'L4b')[0], a = K.at(s)[0]; a.run(); const body = document.getElementById('keep-body');
    out.open = !document.getElementById('keep').hidden; out.cards = body.querySelectorAll('.tc').length; out.words = Math.max(...[...body.querySelectorAll('.tc')].map(c => c.textContent.split(/\\s+/).length));
    const room = Q.rooms.L4b, was = { use: room.use, kinds: [...new Set(Q.lay.L4b.map(p => p.k))], boxes: t.cols.filter(b => b.rm === 'L4b').length, others: t.cols.filter(b => b.rm !== 'L4b').length, st: t.stations.filter(q => q.rm === 'L4b').length }, P = E('casPrice')(room, 'library'), purse = E('inv').coins, wood = E('inv').planks;
    body.querySelector('[data-keep="use:library"]').click(); __pump(2);
    out.shut = document.getElementById('keep').hidden; out.paid = [purse - E('inv').coins, wood - E('inv').planks]; out.price = P; out.was = was; out.now = { use: room.use, kinds: [...new Set(Q.lay.L4b.map(p => p.k))], others: t.cols.filter(b => b.rm !== 'L4b').length }; out.rec = K.rec().u;
    // nothing of the old room holds one: a body fits where the bed stood, and the new cases hold one
    const L = Q.lay.L4b, C = L.filter(p => p.k === 'case'), hold = p => { const e = { r: 0.4, x: t.x + p.x, y: t.y + p.y, z: t.z + p.z }; const x = e.x, z = e.z; K.hold(t, e); return Math.hypot(e.x - x, e.z - z) > 0.05; }; out.cases = C.length; out.held = C.filter(hold).length; out.lect = K.st('cread', q => q.rm === 'L4b').length;
    const F = K.flood(t, t.city.castle); out.traps = F.L.filter((q, i) => !F.ok[i]).length; out.reach = F.L.filter(q => { const r = E('castleRoomAt')(Q, q.p[0] - t.x, q.p[1] - t.y, q.p[2] - t.z, 0); return r && r.id === 'L4b'; }).length; return out; });
  assert.ok(r.open && r.cards >= 10 && r.cards <= 12, J(r)); assert.ok(r.shut); assert.equal(r.was.use, 'guest'); assert.equal(r.now.use, 'library'); assert.deepEqual(r.paid, [r.price.coins, r.price.planks || 0]); assert.ok(r.price.coins >= 100 && r.price.planks >= 5, J(r.price));
  assert.ok(r.now.kinds.includes('case') && r.now.kinds.includes('lectern') && !r.now.kinds.includes('gbed'), J(r.now)); assert.equal(r.now.others, r.was.others, 'other rooms are as they were'); assert.equal(r.held, r.cases, 'the bookcases hold one'); assert.equal(r.lect, 1);
  assert.equal(r.traps, 0); assert.ok(r.reach > 100, 'one walks in the new room: ' + r.reach); assert.deepEqual(r.rec, { L4b: 'library' }); assert.deepEqual(errors, []);
});

test('the shape of a changed room and of the one its sign hangs in is made again, the old one standing till the new one is ready', async () => {
  const r = await page.evaluate(async () => { const E = __E, K = __K, t = K.t, Q = K.Q(), C = E('CAS'), out = {}; const s = K.st('csign', s => s.room === 'L4b')[0], g = Q.signs.find(g => g.id === 'L4b'), r = Q.rooms.L4b; K.put(t.x + (r.x0 + r.x1) / 2, t.y + r.y0, t.z + (r.z0 + r.z1) / 2); C.force = true; const cam = E('camera');
    const look = () => { cam.position.set(t.x + (r.x0 + r.x1) / 2, t.y + r.y0 + 1.6, t.z + (r.z0 + r.z1) / 2); E('castleTick')(1 / 60); }; const until = f => { for (let i = 0; i < 9000; i++) { look(); if (f()) return i; } return -1; };
    until(() => C.R.get('L4b') && C.R.get('L4b').m && C.R.get(g.at) && C.R.get(g.at).m); const m0 = C.R.get('L4b').m, n0 = C.R.get(g.at).m, v0 = m0.geometry.attributes.position.count; E('keepDo')({ id: t.id, a: 'use', r: 'L4b', u: 'armoury' }, E('MY_ID')); let gap = 0; const n = until(() => { const q = C.R.get('L4b'); if (!q || !q.m) gap++; return q && q.m && q.m !== m0 && C.R.get(g.at).m !== n0 && !C.redo.size && !C.job; });
    out.n = n; out.gap = gap; out.changed = C.R.get('L4b').m.geometry.attributes.position.count !== v0; out.fit = C.R.get('L4b').L === Q.lay.L4b; out.old = E('scene').children.includes(m0); out.lit = !!C.R.get('L4b').m.geometry.attributes.lit; C.force = false; return out; });
  assert.ok(r.n >= 0, 'made again'); assert.equal(r.gap, 0, 'never empty'); assert.ok(r.changed && r.fit && r.lit); assert.equal(r.old, false, 'the old shape is gone'); assert.deepEqual(errors, []);
});

test('it is refused without the coins, for rooms that are fixed, and to one who does not rule there', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, ask = (r, u, c) => E('keepAsk')({ id: t.id, a: 'use', r, u }, c || E('casPrice')(t.plan.rooms[r], u)), out = {}; K.rich({ coins: 10 }); out.poor = ask('L4b', 'guest'); out.kept = E('inv').coins; K.rich(); out.hall = ask('hall', 'guest', {}); out.vault = ask('R0b', 'library', {}); out.none = ask('L4b', 'palace', {});
    out.other = E('keepDo')({ id: K.of(realmstead.cities.find(c => c.castle === 24 && K.of(c))).id, a: 'use', r: 'L1a', u: 'library' }, E('MY_ID')); out.guest = E('keepDo')({ id: t.id, a: 'use', r: 'L4b', u: 'guest' }, 'somebody'); out.use = t.plan.rooms.L4b.use; out.coins = E('inv').coins; return out; });
  assert.deepEqual([r.poor, r.hall, r.vault, r.none, r.other, r.guest], [false, false, false, false, false, false], J(r)); assert.equal(r.use, 'armoury'); assert.equal(r.kept, 10); assert.equal(r.coins, 5000);
});

test('each use gives what its card says, no more than it can, and a room that was built so gives nothing until it is paid for', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, Q = K.Q(), f = t.fac, id = E('MY_ID'), out = {}, set = (r, u) => E('keepDo')({ id: t.id, a: 'use', r, u }, id), n = u => { E('KEEP').cn = null; return E('casCount')(f, u); };
    out.built = Object.values(Q.rooms).filter(r => r.use === 'barracks').length; out.none = n('barracks');
    const free = Object.values(Q.rooms).filter(r => E('casCan')(r) && r.id !== 'L4b').map(r => r.id), give = (u, k) => { let c = 0; for (const r of free.slice()) { if (c >= k) break; if (E('casFits')(Q, r, u) && set(r, u)) { free.splice(free.indexOf(r), 1); c++; } } return c; };
    // learning: a tenth more for each library
    const sk = E('skills'), xp = () => { const a = sk.mining; E('addXp')('mining', 10); return sk.mining - a; }; out.xp0 = xp(); give('library', 2); n('library'); out.xp2 = +xp().toFixed(3);
    const mood = () => E('contentParts')(f).acts; const m0 = mood(); give('oratory', 1); give('feast', 1); n('feast'); out.mood = mood() - m0;
    const cap = u => { const s = E('structs').filter(s => s.type === 'barracks' && s.fac === f).length * 30; return s; }; give('barracks', 2); out.men = n('barracks') * 8;
    const tax = () => { const inv = E('inv'); inv.coins = 0; E('courtDay')(); return inv.coins; }; const c0 = E('courtState')(); c0.mood = 60; c0.tax = 1; const t0 = tax(); give('guest', 3); n('guest'); c0.mood = 60; const t1 = tax(); out.guests = t1 - t0; give('study', 3); n('study'); c0.mood = 60; out.tax = [t1, tax()];
    const hit = () => E('hitMult')({ kind: 'soldier', fac: f, x: 0, z: 0, y: 0 }, { kind: 'soldier', x: 0, z: 1, y: 0, hp: 50 }, false); const h0 = hit(); give('armoury', 2); n('armoury'); out.hit = +(hit() / h0).toFixed(3); out.arm = E('casCount')(f, 'armoury');
    for (const r of ['L1a', 'R1b', 'R1c', 'L2a', 'R2a', 'R2b', 'R2c', 'L3a', 'L3b']) set(r, 'library'); out.most = n('library'); out.bench = 0; set('L3b', 'workshop'); out.bench = K.st('bench', s => s.rm === 'L3b').length; K.rich(); return out; });
  assert.ok(r.built >= 1); assert.equal(r.none, 0, 'as built it is only furniture'); assert.equal(r.xp0, 10); assert.equal(r.xp2, 12); assert.equal(r.mood, 5); assert.equal(r.men, 16); assert.equal(r.guests, 24); assert.ok(r.tax[1] > r.tax[0], 'taxes ' + J(r.tax)); assert.equal(r.arm, 3); assert.equal(r.hit, 1.02 * 1.02 > 1 ? +(1.06 / 1.02).toFixed(3) : 0); assert.equal(r.most, 3); assert.equal(r.bench, 1); assert.deepEqual(errors, []);
});

test('one reads once a day at the lectern, eats once a day at the long table; the bedchamber is hung in the cloth one chooses', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, Q = K.Q(), P = realmstead.player, out = {}; const lib = Object.keys(K.rec().u).find(r => K.rec().u[r] === 'library' && r !== 'fore5'), s = K.st('cread', q => q.rm === lib)[0]; const a = K.at(s), sum = () => { const k = E('skills'); return Object.values(k).reduce((p, v) => p + (typeof v === 'number' && isFinite(v) ? v : 0), 0); }, s0 = sum(); out.read = a.map(q => q.say); a[0].run(); out.learnt = sum() - s0; out.again = K.at(s).length;
    E('keepDo')({ id: t.id, a: 'use', r: 'fore5', u: 'feast' }, E('MY_ID')); const f = K.st('cmeal')[0]; const b = K.at(f); P.food = 20; out.eat = b.map(q => q.say); b[0].run(); out.food = P.food; out.twice = K.at(f).length;
    const bed = Object.values(Q.rooms).find(r => r.use === 'bed'), g = K.st('csign', q => q.room === bed.id)[0], c = K.at(g); out.bed = c.map(q => q.say); c[0].run(); out.cloths = document.querySelectorAll('#keep-body .tc').length; const purse = E('inv').coins; document.querySelector('[data-keep="cloth:2"]').click(); __pump(2); out.paid = purse - E('inv').coins; const q = Q.lay[bed.id].find(p => p.k === 'gbed'); out.col = q && q.c; out.want = E('CASCLOTH')[2][1]; out.taps = Q.lay[bed.id].filter(p => p.k === 'tap').every(p => p.tc === E('CASCLOTH')[2][2]); return out; });
  assert.deepEqual(r.read, ['Read']); assert.ok(r.learnt > 5, 'learnt ' + r.learnt); assert.equal(r.again, 0); assert.deepEqual(r.eat, ['Eat']); assert.equal(r.food, 80); assert.equal(r.twice, 0); assert.deepEqual(r.bed, ['Bedchamber']); assert.equal(r.cloths, 6); assert.equal(r.paid, 25); assert.equal(r.col, r.want); assert.ok(r.taps); assert.deepEqual(errors, []);
});

test('it is kept with the world: saved, loaded, there again when the castle is built anew; what is not such a thing is not taken from a save', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, t = K.t, out = {}; const before = JSON.stringify(E('KEEP').m), save = JSON.parse(JSON.stringify(E('serialize')())); out.saved = JSON.stringify(save.keep) === before; const uses = JSON.parse(before)[t.id].u;
    E('buildTowerMesh')(t); __pump(1); out.rebuilt = Object.keys(uses).filter(r => t.plan.rooms[r].use !== uses[r]); out.boxes = Object.keys(uses).filter(r => !t.cols.some(b => b.rm === r));
    const c = E('keepClean')({ [t.id]: { u: { L4b: 'library', L4a: 'moon', '__proto__x': 'guest' }, v: { n: 99, c: -5, d: 1 }, c: 77 }, abc: { u: { L1a: 'guest' } }, 12: 'x' }); out.clean = c[t.id]; out.keys = Object.keys(c);
    E('loadGame')(save); __pump(5); const t2 = E('structById').get(t.id); K.t = t2; out.same = JSON.stringify(E('KEEP').m) === before; __pump(40); out.after = Object.keys(uses).filter(r => t2.plan.rooms[r].use !== uses[r]); return out; });
  assert.ok(r.saved); assert.deepEqual(r.rebuilt, []); assert.deepEqual(r.boxes, []); assert.deepEqual(r.keys, [r.keys[0]]); assert.deepEqual(r.clean.u, { L4b: 'library' }); assert.deepEqual([r.clean.v.n, r.clean.v.c, r.clean.v.d], [4, 0, 1]); assert.ok(r.same); assert.deepEqual(r.after, []); assert.deepEqual(errors, []);
});

test('when its town grows the castle stays as it stands: not planned anew, nothing about you gone for a moment; under new colours its rooms stay what they were made', async () => {
  const r = await page.evaluate(() => { const E = __E, K = __K, R = realmstead, t = K.of(R.cities[0]), c = t.city, Q = t.plan, st = t.stations, out = {}, A = E('CAS'), cam = E('camera'), P = R.player, m = Q.rooms.L4a, rooms = () => [...A.R.values()].filter(q => q.m).length; A.force = true;
    K.put(t.x + (m.x0 + m.x1) / 2, t.y + m.y0, t.z + (m.z0 + m.z1) / 2); const look = () => { cam.position.set(P.x, P.y + 1.6, P.z); E('castleTick')(1 / 60); }; for (let i = 0; i < 120; i++) { if (i < 30) __pump(1); look(); } out.at = A.at; out.had = rooms(); out.min = out.had;
    E('(()=>{ const f=towerSoon; towerSoon=function(t){ (window.__soon=window.__soon||[]).push(t.id); return f(t); }; })()'); const marks = () => JSON.stringify([c.throne, c.feast, c.bed, c.keepRoute, c.wingDoor]), m0 = marks();
    // (where a foot can stand and what bars it, every half metre across the storey you are on, before and after)
    const nav = E('navStep'), feel = () => { let n = '', k = 0; for (let x = Q.X * -1; x <= Q.X; x += 0.5) for (let z = Q.Z0; z <= Q.Z1; z += 0.5) { const q = nav(t.x + x, t.z + z, t.y + m.y0, null); n += q ? Math.round((q.y - t.y) * 20) + ' ' : '. '; if (q) k++; } return [n, k]; }, f0 = feel(); R.growCity(c); let n = 0; const W = () => R.wallsState(); while ((R.growJob || E('towerJobs').size || W().job || W().wallsFor !== W().v) && n < 3000) { R.step(1); look(); out.min = Math.min(out.min, rooms()); n++; } for (let i = 0; i < 40; i++) { R.step(1); look(); out.min = Math.min(out.min, rooms()); }
    out.grew = (window.__soon || []).includes(t.id); out.same = [t.plan === Q, t.stations === st, marks() === m0]; const f1 = feel(); out.feel = [f0[1] > 300, f1[1] === f0[1], f1[0] === f0[0], Math.abs(P.y - t.y - m.y0) < 0.02];
    // under another realm: the walls in its colours, the plan and what was chosen as they were
    const was = t.fac, o = E('factions').find(f => f.id !== was && f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws'), u = Object.keys(Q.rooms).find(i => E('casCan')(Q.rooms[i]) && Q.rooms[i].use !== 'library' && E('casFits')(Q, i, 'library')); E('keepRec')(t.id, 1).u = Object.assign({}, (E('keepRec')(t.id) || {}).u, { [u]: 'library' }); E('casApply')(t); E('captureTower')(t, o.id); out.colours = [t.plan === Q, t.plan.rooms[u].use, t.stations.some(s => s.rm === u && s.kind === 'cread'), marks() === m0];
    // and one made for the first time comes a part a frame
    t.plan = null; t.ckey = null; const G = E('towerPrep')(t); let k = 0; while (!G.next().done) k++; out.parts = k; out.again = t.plan.rooms[u].use; A.force = false; return out; });
  assert.equal(r.at, 'L4a'); assert.ok(r.had >= 5, J(r)); assert.ok(r.grew, 'its town grew: ' + J(r)); assert.deepEqual(r.same, [true, true, true]); assert.deepEqual(r.feel, [true, true, true, true], J(r)); assert.ok(r.min >= r.had, 'rooms gone: ' + J(r)); assert.deepEqual(r.colours, [true, 'library', true, true], J(r)); assert.ok(r.parts >= 6, J(r)); assert.equal(r.again, 'library'); assert.deepEqual(errors, []);
});
