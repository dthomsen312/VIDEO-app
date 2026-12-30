// Armies that fight out of anyone's sight (the critic's war survey, #87): in the half-second step that reckons a field
// battle no one sees, the army raised first lost men by its foe's full numbers and the foe then lost men by the first
// army's numbers already cut, so of two equal armies the one raised second always won; and an army's archers never fell
// (not in the field, not at a siege, not when one was cut down in sight), so a beaten army's archers outnumbered its men
// and its blows grew harder as it died. Now both armies of a fight lose men by the numbers they had as the step began,
// and an army's archers fall with it: in proportion when it is reckoned, one for one when an archer is cut down.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/fieldbattle.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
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
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false;
    const R = realmstead, P = R.player;
    window.__play = n => { for (let i = 0; i < n; i++) { P.hp = 100; P.food = 90; R.step(1, 1 / 30); } P.hp = 100; };
    // two AI realms at war with each other, each with a fire
    const L = R.factions.filter(f => f.ruler === 'ai' && !f.fallen && R.towers.some(t => t.fac === f.id));
    const A = L[0], B = L[1]; if (!__E('atWar')(A.id, B.id)) R.setWar(A.id, B.id, true);
    window.__AB = { A, B, tA: R.towers.find(t => t.fac === A.id), tB: R.towers.find(t => t.fac === B.id) };
    // raise an army of realm F against a fire, set down at (x, z) with its march done
    window.__army = (F, from, T, n, arch, x, z) => { const a = R.raiseArmy(F.id, from, T, n, arch, { ram: 0, treb: 0 }); a.x = x; a.z = z; a.route = [[x, z]]; a.idx = 1; a._rj = null; return a; };
    // a spot on dry ground d m from you
    window.__spot = d => { for (let k = 0; k < 36; k++) { const a = k * 0.17, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; if (R.groundAt(x, z) > 0.4) return { x, z }; } return { x: P.x + d, z: P.z }; };
  });
});
after(async () => { await browser?.close(); });

test('two equal armies meeting out of sight fight it out evenly, whichever was raised first; their archers fall with them', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const { A, B, tA, tB } = __AB, tick = __E('armyTick'), s = __spot(700);
    const a = __army(A, tA, tB, 30, 8, s.x, s.z), b = __army(B, tB, tA, 30, 8, s.x + 12, s.z);
    // (edits139) where every realm's soldiers have arms of their own (armsOf), the same arms for both
    let arms0; try { arms0 = __E('armsOf'); } catch (e) { }
    if (typeof arms0 === 'function') { window.__sw = () => ({ hp: 1, dm: 1 }); __E('armsOf=window.__sw'); }
    // every roll the same for both: only the numbers decide
    const M = Math.random; Math.random = () => 0.5; const seen = [];
    try { for (let i = 0; i < 400; i++) { tick(0.5); if (a.state !== 'battle' && b.state !== 'battle' && i > 2) break; } }
    finally { Math.random = M; if (typeof arms0 === 'function') { window.__sw = arms0; __E('armsOf=window.__sw'); } }
    const out = { a: { n: +a.n.toFixed(3), arch: +(a.arch || 0).toFixed(3), state: a.state }, b: { n: +b.n.toFixed(3), arch: +(b.arch || 0).toFixed(3), state: b.state } };
    a.gone = b.gone = true; tick(0.5);
    return out;
  });
  assert.ok(r.a.n < 30 && r.b.n < 30, `they fought: ${JSON.stringify(r)}`);
  assert.ok(Math.abs(r.a.n - r.b.n) < 0.01, `equal armies, equal losses, whichever was raised first: ${JSON.stringify(r)}`);
  assert.equal(r.a.state, r.b.state, `neither stands while the other breaks: ${JSON.stringify(r)}`);
  for (const k of ['a', 'b']) assert.ok(Math.abs(r[k].arch / r[k].n - 8 / 30) < 0.02, `its archers fell with it, in proportion: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('an archer of an army cut down in sight takes one from its archers; a man of its foot takes none', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, { A, B, tA, tB } = __AB, s = __spot(30);
    const a = __army(A, tA, tB, 20, 6, s.x, s.z);
    const one = f => a.vis.some(m => !m.archer === f && !m.dead && !m.elite);   // (who of an army is shown first is chance: until one of each is)
    for (let i = 0; i < 80 && !(a.vis.length >= 8 && one(false) && one(true)); i++) __play(5);
    const archer = a.vis.find(m => m.archer && !m.dead && !m.elite), foot = a.vis.find(m => !m.archer && !m.dead && !m.elite);
    if (!archer || !foot) return { shown: a.vis.length };
    const n0 = a.n, arch0 = a.arch;
    R.hurtMob(archer, 99999, false); __play(2);
    const n1 = a.n, arch1 = a.arch;
    R.hurtMob(foot, 99999, false); __play(2);
    const out = { n0, arch0, n1, arch1, n2: a.n, arch2: a.arch };
    a.gone = true; __play(3);
    return out;
  });
  assert.ok(r.n0 !== undefined, `the army shown near you, archers and foot: ${JSON.stringify(r)}`);
  assert.equal(r.n1, r.n0 - 1, `an archer cut down: one man fewer: ${JSON.stringify(r)}`);
  assert.equal(r.arch1, r.arch0 - 1, `and one archer fewer: ${JSON.stringify(r)}`);
  assert.equal(r.n2, r.n1 - 1, `a man of its foot cut down: one man fewer: ${JSON.stringify(r)}`);
  assert.equal(r.arch2, r.arch1, `and its archers as they were: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('your army: sent with no archers it has none, and its archers come home as archers', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, tick = __E('armyTick');
    if (!P.fac) __E('foundRealm')();
    const s = __spot(60), home = R.mp.addStruct('tower', s.x, s.z, { fac: P.fac, tier: 1, noClear: true });
    const T = __AB.tA; R.setWar(P.fac, T.fac, true);
    const TP = R.mp.troopsOf(P.fac); TP.army = 60; TP.archers = 0;
    const a1 = __E('marchFor')(P.fac, home, T, 30);
    const out = { a1: a1 && { n: a1.n, arch: a1.arch } };
    if (a1) a1.gone = true;
    TP.archers = 8;
    const a2 = __E('marchFor')(P.fac, home, T, 20);
    out.a2 = a2 && { n: a2.n, arch: a2.arch }; out.tp2 = { army: TP.army, archers: TP.archers };
    if (!a2) return out;
    // it comes home whole
    a2.state = 'home'; a2.x = home.x; a2.z = home.z; a2.route = [[home.x, home.z]]; a2.idx = 1; a2._rj = null;
    tick(0.5);
    out.tp3 = { army: TP.army, archers: TP.archers }; out.gone = !!a2.gone;
    return out;
  });
  assert.ok(r.a1 && r.a2, `your armies set out: ${JSON.stringify(r)}`);
  assert.equal(r.a1.arch, 0, `sent with no archers, it has none: ${JSON.stringify(r)}`);
  assert.equal(r.a2.arch, 8, `sent with 8 archers, it has 8: ${JSON.stringify(r)}`);
  assert.ok(r.gone, `it came home: ${JSON.stringify(r)}`);
  assert.equal(r.tp3.army, r.tp2.army + 20, `its men all back in your host: ${JSON.stringify(r)}`);
  assert.equal(r.tp3.archers, r.tp2.archers + 8, `and its archers back as archers: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

// (the critic's survey A12) your army on the march was lost with a save: the save folded an AI realm's armies back into
// its garrison and a friend's into their host, but not yours into your own; and a world begun or loaded anew kept the
// armies of the one before
test('your army on the march when the game is saved: loaded again, its men and archers are home in your host, and no army of the world before is left', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player;
    if (!P.fac) __E('foundRealm')();
    const s = __spot(60), home = R.mp.addStruct('tower', s.x, s.z, { fac: P.fac, tier: 1, noClear: true });
    const T = __AB.tA; R.setWar(P.fac, T.fac, true);
    const TP = R.mp.troopsOf(P.fac); TP.army = 50; TP.archers = 10;
    const a = __E('marchFor')(P.fac, home, T, 30);
    const out = { sent: a && { n: a.n, arch: a.arch }, left: { army: TP.army, archers: TP.archers } };
    // a friend's realm's army out, as a shared world's host would save it (its host of 12 and 3 archers, 9 and 4 of them marching)
    const G = R.factions.find(f => f.id !== P.fac && f.id !== T.fac && f.ruler === 'ai' && !f.fallen && R.towers.some(t => t.fac === f.id));
    G.tp = { army: 12, archers: 3 }; const gt = R.towers.find(t => t.fac === G.id);
    const ga = __E('raiseArmy')(G.id, gt, T, 9, 4, { ram: 0, treb: 0 });
    out.friend = ga && { n: ga.n, arch: ga.arch };
    out.before = __E('armies').filter(x => !x.gone).length;
    const d = JSON.parse(JSON.stringify(__E('serialize')()));
    out.friendSaved = (d.factions.find(f => f.id === G.id) || {}).tp;
    R.loadGame(d);
    const TP2 = R.mp.troopsOf(R.player.fac);
    out.after = { army: TP2.army, archers: TP2.archers, armies: __E('armies').length };
    return out;
  });
  console.log('save:', JSON.stringify(r));
  assert.ok(r.sent && r.sent.n === 30 && r.sent.arch === 10, `your army of 30 with its 10 archers set out: ${JSON.stringify(r)}`);
  assert.equal(r.after.army, r.left.army + r.sent.n, `loaded again, its men are home in your host: ${JSON.stringify(r)}`);
  assert.equal(r.after.archers, r.left.archers + r.sent.arch, `and its archers home as archers: ${JSON.stringify(r)}`);
  assert.ok(r.friend && r.friendSaved, `a friend's army out and their host saved: ${JSON.stringify(r)}`);
  assert.equal(r.friendSaved.army, 12 + 9, `a friend's marching men saved home in their host: ${JSON.stringify(r)}`);
  assert.equal(r.friendSaved.archers, 3 + 4, `and their archers as archers: ${JSON.stringify(r)}`);
  assert.ok(r.before >= 2, `armies were out before the load: ${JSON.stringify(r)}`);
  assert.equal(r.after.armies, 0, `the world loaded has none of the armies of the one before: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});
