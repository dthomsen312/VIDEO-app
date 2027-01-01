// The bank's men (edits241; the owner, 31 December: "if people take a loan from the bank and they don't pay it back in 3 days, then they have people that constantly
// try to chase them around the map and try to kill them. You can kill them, but they'll come back every 20 minutes with more and more people until you pay what you
// owe or you die. And they take all your money."): three days after the loan the first three come, out of sight and on foot, and never lose you; every twenty minutes
// of play a larger gang; it ends when you pay, at the bank or to one of them, or when they kill you and take your purse and your savings.
// Run: serve a build, then URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/debt.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openOwn } from './ownhelp.mjs';

let G, page, ev;
const HELP = () => {
  const S = __S, E = __E, R = realmstead, P = R.player, col = () => E('colony');
  S.men = () => R.mobs.filter(m => !m.dead && m.collector && !m.gone && m.off === undefined);
  S.near = () => S.men().reduce((a, m) => Math.min(a, Math.hypot(m.x - P.x, m.z - P.z)), 1e9);
  // everybody of theirs gone, no debt, an empty purse
  S.clean = () => { for (const m of R.mobs) if (m.collector && !m.dead) { m.dead = true; if (m.rig) R.scene ? R.scene.remove(m.rig.g) : m.rig.g.parent && m.rig.g.parent.remove(m.rig.g); } const c = col(); c.loan = null; c.badCredit = 0; c.bank = 0; const H = S.get('DBT'); if (H) { H.H.clear(); if (H.q) H.q.length = 0; } E('inv').coins = 0; for (let i = E('SPN.length') - 1; i >= 0; i--) E('SPN').pop(); E('HURTS').length = 0; if (!P.alive) E('respawn')(); P.hp = 100; for (const o of ['death', 'town', 'bag']) { const e = document.getElementById(o); if (e) e.hidden = true; } };
  S.lend = n => { E('bankDo')('loan', n); E('inv').coins = 0; return col().loan && col().loan.owe; };
  // play goes on for so many seconds, you stay alive; `f` every tenth of a second
  S.play = (s, f) => { for (let i = 0; i < s * 10; i++) { if (!S.mortal) P.hp = 100; P.food = 100; P.warm = 100; R.step(3, 1 / 30); if (f && f(i) === false) return i / 10; } return s; };
  S.noise = () => { for (const m of R.mobs) if (!m.dead && !m.collector && (E('beast')(m) || m.fac === 'outlaws') && Math.hypot(m.x - P.x, m.z - P.z) < 120) { m.dead = true; if (m.rig && m.rig.g.parent) m.rig.g.parent.remove(m.rig.g); } };
  S.clock = t => { R.setTime(t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; };
  // wide open ground, away from towns and from your own fire
  S.wide = (x0, z0, d0, d1, no) => { for (let d = d0; d < d1; d += 14) for (let a = 0; a < 6.28; a += 0.19) { const x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (E('cityOf')(x, z, 40) || E('facTowers')(P.fac).some(t => Math.hypot(t.x - x, t.z - z) < 90) || no && Math.hypot(no[0] - x, no[1] - z) < 190) continue; let ok = true; for (const r of [0, 14, 28, 44, 60]) { for (let b = 0; b < 6.28 && ok; b += 0.52) { const u = x + Math.cos(b) * r, v = z + Math.sin(b) * r; if (R.groundAt(u, v) < 1.2 || E('slopeAt')(u, v) > 0.42 || E('featAt')(u, v)) ok = false; } if (!ok) break; } if (ok) return [x, z]; } return null; };
  S.notes = () => window.__notes.splice(0);
  // what they have done to you so far (blows of one cause in a row are one entry of HURTS)
  S.hit = () => E('HURTS').filter(h => /bank/i.test(h.cause)).reduce((a, h) => a + h.dmg, 0);
  // a town at peace with you that has this house; you stand in it, there (its own frame, metres from its middle)
  S.peace = f => R.cities.find(c => c.t && c.t.fac !== P.fac && !E('hostileToPlayer')(c.t.fac) && c.houses.some(f));
  S.inside = (h, lx, lz, up) => { const p = E('rotL')(h.x, h.z, h.ry, lx, lz), y = h.y + 0.16 + (up || 0) * 2.8; Object.assign(P, { x: p[0], z: p[1], y, peakY: y, lpx: undefined, vx: 0, vz: 0, vy: 0 }); S.play(0.5); S.why = [P.inHouse ? P.inHouse.shop || P.inHouse.kind : null, +(P.y - y).toFixed(2), h.hid || 0, +(P.x - p[0]).toFixed(2), +(P.z - p[1]).toFixed(2), P.alive ? 1 : 0, P.sit ? 1 : 0]; return !!P.inHouse && Math.hypot(P.inHouse.x - h.x, P.inHouse.z - h.z) < 0.5 && Math.abs(P.y - y) < 0.7; };   // (by its place: a town built afresh while you play has new houses in the old places)
};
before(async () => {
  G = await openOwn(); ({ page, ev } = G); await page.evaluate(HELP);
  await ev(() => { const E = __E; window.SPN = []; window.__notes = []; E('var SPN=window.SPN'); const own = E('spawnUnit'); window.__sp = (...a) => { const m = own(...a), P = realmstead.player; SPN.push({ k: a[0], f: a[1], d: Math.hypot(m.x - P.x, m.z - P.z), seen: E('ctrSeen')(m.x, m.z, 160), t: E('simT') }); return m; }; E('spawnUnit=window.__sp'); const nt = E('note'); window.__nt = (t, ...a) => { __notes.push(String(t)); return nt(t, ...a); }; E('note=window.__nt');
    const S = __S, t = window.__fire; window.__A = S.wide(t.x, t.z, 110, 420); window.__B = window.__A && S.wide(__A[0], __A[1], 200, 520, __A); return { A: window.__A, B: window.__B }; }).then(r => console.log('# places ' + JSON.stringify(r)));
}, { timeout: 420000 });
after(async () => { if (G) await G.browser.close(); });

test('three days after the loan the bank’s men come: a word the day before, then three, one of them their leader, out of your sight and far enough to run; they find you and strike', { timeout: 180000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = {}; S.clean(); S.put(...__A); S.clock(Math.floor(R.time) + 1.27); S.noise(); S.play(1); S.notes(); o.owe = S.lend(100); const t0 = R.time;
    S.clock(t0 + 1.9); S.put(...__A); S.play(3); o.early = [S.men().length, S.notes().filter(n => /due/.test(n)).length];
    S.clock(t0 + 2.2); S.put(...__A); S.play(4); o.warn = [S.men().length, S.notes().filter(n => /115/.test(n) && /tomorrow/.test(n)).length]; S.play(3); o.again = S.notes().filter(n => /tomorrow/.test(n)).length;
    S.clock(t0 + 3.02); S.put(...__A); S.noise(); SPN.length = 0; S.play(4); const M = S.men(); o.n = M.length; o.fac = [...new Set(M.map(m => m.fac))]; o.lead = M.filter(m => m.elite).length; o.from = SPN.filter(s => s.f === (M[0] && M[0].fac)).map(s => [Math.round(s.d), s.seen]); o.news = S.notes().filter(n => /bank/i.test(n)).length; o.realm = R.factions.some(f => o.fac.includes(f.id));
    E('HURTS').length = 0; o.came = S.play(40, () => !(S.near() < 2 && E('HURTS').some(h => /bank/i.test(h.cause)))); o.hurt = E('HURTS').map(h => h.cause).slice(0, 2); return o; });
  console.log('# ' + JSON.stringify(r)); assert.equal(r.owe, 115); assert.deepEqual(r.early, [0, 0], 'nothing before'); assert.deepEqual(r.warn, [0, 1], 'one word, the day before'); assert.equal(r.again, 0, 'said once');
  assert.equal(r.n, 3, 'three men'); assert.ok(!r.fac.includes('outlaws') && r.fac.length === 1 && !r.realm, 'the bank’s own men, no outlaws and no realm’s soldiers: ' + r.fac); assert.equal(r.lead, 1, 'one of them leads'); assert.ok(r.news >= 1, 'you are told');
  assert.equal(r.from.length, 3); for (const [d, seen] of r.from) assert.ok(d >= 45 && d <= 125 && !seen, 'out of sight and at a distance: ' + JSON.stringify(r.from)); assert.ok(r.came < 40, 'they reach you and strike: ' + JSON.stringify(r.hurt));
});

test('they never lose you: at a walk they are at your heels; on horseback you leave them behind, and where you stop they are with you again', { timeout: 180000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, o = {}; S.clean(); S.put(...__A); S.noise(); S.lend(100); __E('colony').loan.due = R.time - 0.001; S.play(14);
    const [ax, az] = __A; let a = Math.atan2(P.z - az, P.x - ax), hits = 0, near = 1e9; __E('HURTS').length = 0;
    // round a ring of 34 m at a walk, 6.2 m a second
    P.x = ax + 34; P.z = az; a = 0; S.play(36, i => { a += 0.62 / 34; P.x = ax + Math.cos(a) * 34; P.z = az + Math.sin(a) * 34; P.y = P.peakY = R.groundAt(P.x, P.z); P.lpx = undefined; if (i > 200) near = Math.min(near, S.near()); }); o.walk = +near.toFixed(1); o.hits = __E('HURTS').length;
    const [bx, bz] = __B, x0 = P.x, z0 = P.z, L = Math.hypot(bx - x0, bz - z0), T = Math.ceil(L / 1.7); o.way = Math.round(L); let k = 0, most = 0; S.play(T / 10, () => { k = Math.min(1, k + 1 / T); P.x = x0 + (bx - x0) * k; P.z = z0 + (bz - z0) * k; P.y = P.peakY = R.groundAt(P.x, P.z); P.lpx = undefined; most = Math.max(most, S.near()); }); o.left = Math.round(most); S.noise(); S.put(bx, bz);
    SPN.length = 0; o.back = S.play(110, () => S.near() > 2.5); o.seen = SPN.filter(s => s.k === 'soldier' && s.seen).length; o.n = S.men().length; return o; });
  console.log('# ' + JSON.stringify(r)); assert.ok(r.walk < 3 && r.hits > 0, 'a walk does not shake them off: ' + r.walk); assert.ok(r.left > 60, 'a horse does: ' + r.left); assert.ok(r.back < 110 && r.back > r.way * 0.02, 'they come after you: ' + r.back); assert.equal(r.seen, 0, 'nobody appears before your eyes'); assert.equal(r.n, 3, 'all of them');
});

test('they are after you alone: the town’s people and its guards let them be, and your blows at them anger no realm; your own soldiers stand by you', { timeout: 240000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = {}; S.clean(); const c = R.cities.find(c => c.kind === 'village' && c.t && c.t.fac !== P.fac && E('hostileToPlayer')(c.t.fac) === false); const a = c.anchor; S.put(a.x + 2, a.z + 2); S.clock(Math.floor(R.time) + 1.27); S.play(8); S.noise(); o.folk = R.mobs.filter(m => m.kind === 'citizen' && !m.dead && Math.hypot(m.x - a.x, m.z - a.z) < 60).length;
    const guard = R.spawnUnit('soldier', c.t.fac, a.x + 4, a.z + 1, 'garrison'); guard.post = { x: guard.x, z: guard.z }; S.lend(100); E('colony').loan.due = R.time - 0.001; const rel0 = JSON.stringify(E('rel')); let bad = new Set(), foes = 0; E('HURTS').length = 0;
    o.t = S.play(60, () => { for (const m of S.men()) if (m.enemy && m.enemy !== P) bad.add(m.enemy.kind); if (guard.enemy) foes++; return S.hit() < 30; }); o.hurt = Math.round(S.hit()); o.bad = [...bad]; o.foes = foes; o.dead = R.mobs.filter(m => m.kind === 'citizen' && m.killed).length; o.guard = guard.hp === guard.maxHp;
    const m = S.men()[0]; if (m) { P.sel = 0; for (let i = 0; i < 3; i++) E('hurtMob')(m, 5, true); E('aggressionBy')(P, m.fac, m); } S.play(1); o.grudge = R.factions.filter(f => E('grudgeOf')(f, E('MY_ID')) > R.time).length; o.war = JSON.stringify(E('rel')) === rel0; o.shut = !!(c.gates || []).find(g => g.shutBy); guard.dead = true; guard.rig.g.parent && guard.rig.g.parent.remove(guard.rig.g);
    // at home
    S.clean(); const t = window.__fire; S.put(t.x + 9, t.z + 9); S.play(2); S.noise(); const G = [0, 1, 2].map(i => R.spawnUnit('soldier', P.fac, t.x + 11 + i, t.z + 10, 'garrison')); for (const g of G) g.post = { x: g.x, z: g.z }; S.lend(100); E('colony').loan.due = R.time - 0.001; o.help = S.play(60, () => !G.some(g => g.enemy && g.enemy.collector)); for (const g of G) { g.dead = true; g.rig.g.parent && g.rig.g.parent.remove(g.rig.g); } return o; });
  console.log('# ' + JSON.stringify(r)); assert.ok(r.folk > 3 && r.hurt >= 30, 'they come to you in a town: ' + r.hurt); assert.deepEqual(r.bad, [], 'they want nobody else'); assert.equal(r.foes, 0, 'the guard lets them be'); assert.ok(r.guard && r.dead === 0, 'nobody else is hurt'); assert.equal(r.grudge, 0, 'no realm minds'); assert.ok(r.war, 'and no war'); assert.ok(r.help < 60, 'your own soldiers go for them');
});

test('you can kill them, and every twenty minutes of play more come: 3, 5, 7, never more than twenty at a time, and the debt grows with each gang', { timeout: 240000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = { n: [], owe: [] }; S.clean(); S.put(...__A); S.clock(Math.floor(R.time) + 1.27); S.noise(); S.lend(100); const L = E('colony').loan; L.due = R.time - 0.001; S.play(3); o.n.push(S.men().length); o.owe.push(L.owe);
    for (const m of S.men()) { m.mor = 100; E('hurtMob')(m, 9999, true); } S.play(1); o.none = S.men().length; S.play(50); o.quiet = S.men().length;
    R.setTime(R.time + 1.8); S.put(...__A); S.play(4); o.soon = S.men().length; R.setTime(R.time + 0.21); S.put(...__A); S.noise(); S.play(4); o.n.push(S.men().length); o.owe.push(L.owe);
    // three of five fall; the next gang is a whole one
    S.men().slice(0, 3).forEach(m => E('hurtMob')(m, 9999, true)); S.play(2); o.left = S.men().length; R.setTime(R.time + 2.01); S.put(...__A); S.noise(); S.play(40); o.n.push(S.men().length); o.owe.push(L.owe);
    for (let i = 0; i < 9; i++) { R.setTime(R.time + 2.01); S.put(...__A); S.play(2); } S.play(60); o.most = S.men().length; o.arch = S.men().filter(m => m.archer).length; S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); assert.deepEqual(r.n, [3, 5, 7], 'more each time'); assert.ok(r.none === 0 && r.quiet === 0 && r.soon === 0, 'and peace between: ' + [r.none, r.quiet, r.soon]); assert.equal(r.left, 2); assert.ok(r.most > 12 && r.most <= 20, 'at most twenty: ' + r.most); assert.ok(r.arch > 0, 'some with bows');
  assert.ok(r.owe[0] >= 115 && r.owe[1] > r.owe[0] && r.owe[2] > r.owe[1] && r.owe[2] < 200, 'the debt grows a little each time: ' + r.owe);
});

test('paying ends it, at the bank or straight to one of them: they turn round and go, and nobody comes again', { timeout: 240000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = {}; const run = how => { S.clean(); S.put(...__A); S.noise(); S.lend(100); const L = E('colony').loan; L.due = R.time - 0.001; S.play(40, () => S.near() > 3); const q = {}; q.near = S.near() < 3; q.n = S.men().length;
      if (how === 'bank') { E('inv').coins = L.owe + 7; E('bankDo')('repay', 0); q.paid = !E('colony').loan && E('inv').coins === 7; }
      else { const I = E('inv'); S.fp(true); const see = () => { const m = S.men().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], d = Math.hypot(m.x - P.x, m.z - P.z); R.cam.yaw = P.face = Math.atan2(m.x - P.x, m.z - P.z); R.cam.pitch = Math.atan2(P.y + 1.82 - (m.y + 1.25), d) + 0.35; __pump(2, 16.7); return E('AIM').acts || []; };
        I.coins = 20; let A = see(); q.poor = A.filter(a => /Pay/.test(a.label)).map(a => [a.key, !!a.ok]); I.coins = L.owe + 7; P.hp = 100; let got = null; for (let i = 0; i < 20 && !got; i++) { A = see(); got = A.find(a => /Pay/.test(a.label)); P.hp = 100; } q.label = got && got.label; q.owe = L.owe; S.key('KeyE'); __pump(3, 16.7); q.paid = !E('colony').loan && I.coins === 7; S.fp(false); }
      E('HURTS').length = 0; q.left = S.men().length; S.play(25); q.struck = E('HURTS').filter(h => /bank/i.test(h.cause)).length; q.far = R.mobs.filter(m => m.collector && !m.dead && Math.hypot(m.x - P.x, m.z - P.z) < 30).length; S.play(60); q.still = R.mobs.filter(m => m.collector && !m.dead).length; R.setTime(R.time + 2.1); S.put(...__A); S.play(5); q.again = S.men().length; return q; };
    o.bank = run('bank'); o.man = run('man'); return o; });
  console.log('# ' + JSON.stringify(r)); for (const k of ['bank', 'man']) { const q = r[k]; assert.ok(q.near && q.n === 3, k); assert.ok(q.paid, k + ': paid, to the coin'); assert.equal(q.left, 0, k + ': the hunt is off at once'); assert.equal(q.struck, 0, k + ': no blow after that'); assert.equal(q.far, 0, k + ': they go'); assert.equal(q.still, 0, k + ': and are gone'); assert.equal(q.again, 0, k + ': for good'); }
  assert.ok(r.man.poor.every(a => a[1] === false), 'not with too little in your purse'); assert.ok(r.man.label && r.man.label.includes(String(r.man.owe)), 'the sum is on it: ' + r.man.label);
});

test('if they kill you they take all your money, purse and savings, and the debt is settled; what else you carried lies where you fell; the bank lends you nothing for some days', { timeout: 180000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = {}; S.clean(); S.put(...__A); S.noise(); const I = E('inv'), C = E('colony'); S.lend(100); const L = C.loan; L.due = R.time - 0.001; S.play(2); I.coins = 77; I.wood = 12; C.bank = 40; const p0 = (C.pouches || []).length; S.mortal = true; P.hp = 100;
    o.t = S.play(60, () => P.alive); S.mortal = false; o.dead = !P.alive; __pump(3, 16.7); o.why = document.getElementById('death-why').textContent; o.coins = I.coins; o.bank = C.bank; o.loan = !!C.loan; const Q = E('pouchList')(), q = Q[Q.length - 1]; o.pouch = q && q.goods; E('respawn')(); S.play(5); o.men = S.men().length; I.coins = 0; E('bankDo')('loan', 50); o.no = !C.loan; R.setTime(R.time + 2.1); S.play(4); o.later = S.men().length; R.setTime(R.time + 3.1); S.play(1); E('bankDo')('loan', 50); o.yes = !!C.loan; S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); assert.ok(r.dead, 'they can kill you'); assert.match(r.why, /bank/i, 'whose work it was'); assert.match(r.why, /117/, 'and what they took'); assert.ok(r.coins === 0 && r.bank === 0, 'purse and savings are gone'); assert.equal(r.loan, false, 'the debt is settled');
  assert.ok(r.pouch && r.pouch.wood === 12 && !r.pouch.coins, 'the rest lies where you fell: ' + JSON.stringify(r.pouch)); assert.ok(r.men === 0 && r.later === 0, 'they are done with you'); assert.ok(r.no && r.yes, 'no loan for five days');
});

test('a death they had no hand in settles nothing', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = {}, C = E('colony'); S.clean(); S.put(...__A); S.noise(); S.lend(100); C.loan.due = R.time - 0.001; S.play(2); for (const m of S.men()) E('hurtMob')(m, 9999, true); S.play(1); const owe = C.loan.owe; C.bank = 0; E('hurtPlayer')(999, 'You starved.'); o.dead = !P.alive; o.same = !!C.loan && C.loan.owe === owe; o.why = document.getElementById('death-why').textContent; E('respawn')(); S.play(1); R.setTime(R.time + 2.05); S.put(...__A); S.play(4); o.n = S.men().length; S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); assert.ok(r.dead && r.same, 'you still owe it'); assert.ok(!/bank/i.test(r.why)); assert.equal(r.n, 5, 'and the next gang comes');
});

test('saved and loaded, the hunt goes on: as many as were left, and the next gang at its hour', { timeout: 180000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, E = __E, o = {}; S.clean(); S.put(...__A); S.noise(); S.lend(100); let C = E('colony'); C.loan.due = R.time - 0.001; S.play(3); R.setTime(R.time + 2.01); S.put(...__A); S.play(4); S.men().slice(0, 3).forEach(m => E('hurtMob')(m, 9999, true)); S.play(1); o.left = S.men().length; o.owe = C.loan.owe; const d = JSON.parse(JSON.stringify(E('serialize')())); o.inSave = JSON.stringify(d).includes('collector');
    E('loadGame')(d); __pump(20, 33); window.__fire = R.towers.find(t => t.fac === R.player.fac); return o; });
  const q = await ev(() => { const S = __S, R = realmstead, E = __E, P = R.player, o = {}; const men = () => R.mobs.filter(m => !m.dead && m.collector && m.off === undefined); for (let i = 0; i < 450; i++) { P.hp = 100; R.step(3, 1 / 30); if (men().length >= 2) break; } o.n = men().length; o.owe = E('colony').loan && E('colony').loan.owe; for (let i = 0; i < 100; i++) { P.hp = 100; R.step(3, 1 / 30); } o.still = men().length; R.setTime(R.time + 2.01); for (let i = 0; i < 400; i++) { P.hp = 100; R.step(3, 1 / 30); if (men().length >= 7) break; } o.next = men().length; return o; });
  console.log('# ' + JSON.stringify([r, q])); assert.equal(r.left, 2); assert.equal(r.inSave, false, 'the men themselves are not in the save'); assert.equal(q.n, 2, 'the two who were left are there again'); assert.equal(q.still, 2, 'and no more'); assert.equal(q.owe, r.owe); assert.equal(q.next, 7, 'the next gang is the third');
  await page.evaluate(HELP);
});

test('a house is no hiding place: they come in by the door, leap the table you stand behind, and take the stair when you are upstairs', { timeout: 300000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = []; const c = S.peace(h => h.shop === 'tavern'), T = c.houses.find(h => h.shop === 'tavern'), spots = h => [[0, 0], [h.w / 2 - 1.3, 1.4 - h.d / 2], [1.4 - h.w / 2, h.d / 2 - 1.4]], W = c.houses.filter(h => h.kind === 'house' && !h.shop && (h.fl || 1) === 1).slice(0, 12).find(h => spots(h).some(([x, z]) => S.inside(h, x, z, 0)));
    S.clean(); S.clock(Math.floor(R.time) + 1.27); S.put(c.anchor.x, c.anchor.z); S.play(6);
    for (const [n, h, up, A] of [['tavern, between its tables', T, 0, [[0, 0]]], ['tavern, upstairs', T, 1, [[T.w / 2 - 1.5, T.d / 2 - 1.5], [T.w / 2 - 1.5, 0], [T.w / 2 - 1.6, 1.6 - T.d / 2]]], ['a home', W, 0, spots(W)]]) {
      S.clean(); S.noise(); if (!A.some(([x, z]) => S.inside(h, x, z, up))) { o.push([n, 'no place to stand', S.why]); continue; } const x = P.x, z = P.z; S.lend(100); E('colony').loan.due = R.time - 0.001; E('HURTS').length = 0; const t = S.play(70, () => { P.x = x; P.z = z; return S.hit() < 1; }); o.push([n, t, S.men().map(m => [+Math.hypot(m.x - x, m.z - z).toFixed(1), +(m.y - P.y).toFixed(1), m.inH === h])]); }
    S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); for (const [n, t] of r) assert.ok(t < 70, n + ': ' + JSON.stringify(r));
});

test('in the greatest city they come along its streets, and up to whichever floor you are on', { timeout: 400000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, P = R.player, E = __E, o = []; const c = R.cities.filter(c => c.t && !E('hostileToPlayer')(c.t.fac)).sort((a, b) => b.R - a.R)[0], H = f => c.houses.find(h => h.kind === 'house' && !h.shop && !h.hall && (h.fl || 1) >= f);
    S.clean(); S.clock(Math.floor(R.time) + 1.27); S.put(c.anchor.x, c.anchor.z); S.play(6); const M = (h, q) => [[h.w / 2 - 1.5, h.d / 2 - 1.5], [h.w / 2 - 1.5, 0], [0, 0], [h.w / 2 - 1.6, 1.6 - h.d / 2], [0, h.d / 2 - 1.5]];
    for (const [n, h, up, A] of [['tavern', c.houses.find(h => h.shop === 'tavern'), 0, [[0, 0]]], ['bank', c.bank, 0, [[0, 2], [1.5, 2], [-1.5, 2]]], ['a home’s upper floor', H(2), 1], ['a tall house’s top floor', H(3), 2]]) { if (!h) { o.push([n, 'none']); continue; }
      S.clean(); S.noise(); if (!(A || M(h)).some(([x, z]) => S.inside(h, x, z, up))) { o.push([n, 'no place to stand', S.why]); continue; } const x = P.x, z = P.z; S.lend(100); E('colony').loan.due = R.time - 0.001; E('HURTS').length = 0; const t = S.play(60, () => { P.x = x; P.z = z; return S.hit() < 1; }); o.push([n, t, S.men().map(m => [+Math.hypot(m.x - x, m.z - z).toFixed(1), +(m.y - P.y).toFixed(1), m.inH === h])]); }
    S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); for (const [n, t] of r) if (t !== 'none') assert.ok(t < 60, n + ': ' + JSON.stringify(r));
});

test('the screen says what you owe while they are after you, and the bank’s page does not call your savings safe then', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, E = __E, o = {}; S.clean(); S.put(...__A); S.noise(); __pump(10, 16.7); const chip = () => { S.play(1.2); __pump(12, 16.7); const e = document.getElementById('owechip'); return !e || e.hidden ? null : e.textContent.replace(/\s+/g, ' ').trim(); }; o.none = chip(); S.lend(100); o.lent = chip(); const C = E('colony'); const page = () => E('bankCards')(R.cities[0]).map(c => typeof c === 'string' ? c : c.h || '').join(' ').replace(/<[^>]+>/g, ' '); o.safe0 = /Always safe/.test(page()); C.loan.due = R.time - 0.001; S.play(2); o.late = chip(); o.owe = C.loan.owe; o.page = page(); o.over = /Overdue/.test(o.page) && /Taken if you don/.test(o.page); o.safe1 = /Always safe/.test(o.page); E('inv').coins = 900; E('bankDo')('repay', 0); o.paid = chip(); o.page = undefined; S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); assert.equal(r.none, null); assert.equal(r.lent, null, 'nothing on the screen for a loan that is not due'); assert.ok(r.late && r.late.includes(String(r.owe)), 'the sum: ' + r.late); assert.ok(r.over && !r.safe1, 'overdue, and savings not safe'); assert.equal(r.paid, null, 'gone once you paid');
});

test('a page that hands the world on to another player forgets whom it hunted: each debtor tells the new one', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, o = {}; S.clean(); S.put(...__A); S.noise(); S.lend(100); const C = E('colony'), D = E('DBT'); C.loan.due = realmstead.time - 0.001; S.play(1); D.H.set('u_friend00000000', Object.assign({}, [...D.H.values()][0], { uid: 'u_friend00000000', u: 'u_friend00000000' })); o.had = D.H.size;
    E('becomeGuest')(); o.left = [D.H.size, D.q.length]; E('becomeHost')(); __pump(40, 50); o.mine = D.H.size; S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); assert.equal(r.had, 2, 'two debtors known'); assert.deepEqual(r.left, [0, 0], 'none any more'); assert.equal(r.mine, 1, 'its own debt is hunted again once it runs the world again');
});

test('it costs next to nothing, twenty men on your heels too; no errors', { timeout: 180000 }, async () => {
  const r = await ev(() => { const S = __S, R = realmstead, E = __E, o = {}, med = L => L.sort((a, b) => a - b)[L.length >> 1]; S.clean(); S.put(...__A); S.noise(); S.lend(100); const C = E('colony'); C.loan.due = R.time - 0.001; S.play(1); C.loan.g = 8; C.loan.at = R.time - 0.001; S.play(30); o.n = S.men().length; const L = []; for (let i = 0; i < 60; i++) { const t = performance.now(); E('dbtHunts')(1); L.push(performance.now() - t); } o.hunt = +med(L).toFixed(3); const A = []; for (let i = 0; i < 60; i++) { const t = performance.now(); for (const m of S.men()) E('dbtFoe')(m); A.push(performance.now() - t); } o.foe = +med(A).toFixed(3); S.clean(); return o; });
  console.log('# ' + JSON.stringify(r)); assert.ok(r.n >= 18, 'twenty of them: ' + r.n); assert.ok(r.hunt < 1, 'a second’s work: ' + r.hunt); assert.ok(r.foe < 2, 'their choice of whom to strike: ' + r.foe); assert.deepEqual(G.errors, []);
});
