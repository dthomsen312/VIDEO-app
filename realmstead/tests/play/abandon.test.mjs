// Abandon your realm. The owner, playing on 20 December: "Right now, I don't know if there's a way to abandon my realm,
// period. I want you to be able to abandon your realm."
// Ruling a realm of your own, P (or the Kingdoms page) asks once, and asked again gives it up: every fire of it goes out
// and its land lies open (dark fires anyone may light again), its soldiers and people go, its wars end, and you belong
// to no realm, keeping all you carry. A torch lit after that founds a realm of yours again. Wearing a kingdom's crown,
// you step down instead: the kingdom stands, its fires and soldiers its own, and in a day it crowns a ruler of its own.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/abandon.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// lights a torch for the player's realm at or near a point; the fire's id
const LIGHT = `(at) => { const R = realmstead, P = R.player, mine = () => R.towers.filter(t => t.fac && t.fac === P.fac);
  for (const [dx, dz] of [[0, 0], [12, 0], [0, 12], [-12, 0], [0, -12], [24, 24], [-24, 24], [24, -24], [-24, -24], [40, 0], [0, 40], [-40, 0], [0, -40]]) {
    const x = at.x + dx, z = at.z + dz; if (R.groundAt(x, z) < 1.5) continue;
    P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.1; R.give('wood', 40);
    const n0 = mine().length;
    for (let a = 0; a < 16; a++) { R.cam.yaw = a * Math.PI / 8; P.build = 'torch'; R.tryPlace('torch'); if (mine().length > n0) { P.build = null; return mine().sort((a, b) => b.id - a.id)[0].id; } }
  }
  P.build = null; return null; }`;
// what you carry, the realm you belong to, and how its fires and people stand
const STATE = `(ids) => { const R = realmstead, P = R.player, F = P.fac && R.factions.find(f => f.id === P.fac), inv = __E('inv');
  return { fac: P.fac || null, fallen: F ? !!F.fallen : null, inv: Object.fromEntries(Object.entries(inv).filter(([k, v]) => typeof v === 'number')),
    fires: ids.map(id => { const t = R.structById.get(id); return { id, fac: t.fac || null, fuel: +(+t.fuel || 0).toFixed(2) }; }),
    people: R.mobs.filter(m => !m.dead && P.fac && m.fac === P.fac).length }; }`;
const press = async () => { await page.keyboard.press('KeyP'); await page.evaluate(() => __pump(2)); };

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
    // (every note shown on this page, as it is shown)
    window.__notes = []; __E('note=(f=>function(t,c,b){ window.__notes.push(String(t)); return f(t,c,b); })(note)'); });
});
after(async () => { await browser?.close(); });

test('ruling a realm of your own, P asks once and then abandons it: its fires go out and its land lies open, its people go, its wars end, and you keep all you carry', { timeout: 180000 }, async () => {
  const set = await page.evaluate(async ([L]) => { const R = realmstead, P = R.player, light = eval(L);
    R.forceRule(); const S = R.spawn, any = L => { for (const [dx, dz] of L) { const id = light({ x: S.x + dx, z: S.z + dz }); if (id) return id; } return null; };
    const a = any([[70, 30], [-60, 50], [50, -70]]), b = any([[-110, -40], [130, 60], [20, 140], [-40, -140], [150, -40]]);
    __E('spawnUnit')('soldier', P.fac, P.x + 2, P.z + 2, 'guard'); __E('spawnUnit')('soldier', P.fac, P.x - 2, P.z + 2, 'guard');
    const W = R.factions.find(f => f.id !== P.fac && f.id !== 'outlaws' && !f.fallen && R.towers.some(t => t.fac === f.id));
    R.setWar(P.fac, W.id, true, true); R.give('coins', 25); R.give('iron', 3); __pump(3);
    return { a, b, fac: P.fac, name: R.factions.find(f => f.id === P.fac).name, war: W.id, atWar: R.atWar(P.fac, W.id) }; }, [LIGHT]);
  assert.ok(set.a && set.b, 'two fires of your own: ' + JSON.stringify(set));
  assert.ok(set.atWar, 'at war with a realm');
  const ids = [set.a, set.b];
  const was = await page.evaluate(`(${STATE})(${JSON.stringify(ids)})`);
  assert.equal(was.fac, set.fac);
  assert.deepEqual(was.fires.map(f => f.fac), [set.fac, set.fac], 'both fires burn for your realm: ' + JSON.stringify(was.fires));
  assert.ok(was.people >= 2, 'your soldiers about: ' + was.people);
  const n0 = await page.evaluate(() => __notes.length);
  // P once: asked, nothing given up yet
  await press();
  const asked = await page.evaluate(`(${STATE})(${JSON.stringify(ids)})`);
  const said = await page.evaluate(n => __notes.slice(n), n0);
  assert.equal(asked.fac, set.fac, 'one press gives up nothing');
  assert.deepEqual(asked.fires.map(f => f.fac), [set.fac, set.fac], 'the fires still burn');
  assert.ok(said.some(t => /Abandon/.test(t) && t.includes(set.name)), 'you are asked, by the realm\'s name: ' + JSON.stringify(said));
  // a second press at once (a double tap) is not an answer
  await press();
  assert.equal(await page.evaluate(() => realmstead.player.fac), set.fac, 'a double tap gives up nothing');
  await sleep(700); await press();
  const now = await page.evaluate(`(${STATE})(${JSON.stringify(ids)})`);
  const r = await page.evaluate(([fac, w, ids]) => { const R = realmstead, F = R.factions.find(f => f.id === fac);
    return { fallen: !!F.fallen, people: R.mobs.filter(m => !m.dead && m.fac === fac).length, atWar: R.atWar(fac, w), rel: R.atWar(w, fac),
      land: ids.map(id => { const t = R.structById.get(id); return __E('ownerAt')(t.x + 3, t.z + 3) || null; }), troops: __E('troopsOf')(fac).army || 0 }; }, [set.fac, set.war, ids]);
  assert.equal(now.fac, null, 'you belong to no realm');
  assert.deepEqual(now.fires.map(f => [f.fac, f.fuel]), [[null, 0], [null, 0]], 'every fire of it is out');
  assert.deepEqual(r.land, [null, null], 'its land lies open');
  assert.equal(r.fallen, true, 'the realm is gone');
  assert.equal(r.people, 0, 'its soldiers and people are gone');
  assert.equal(r.troops, 0, 'no soldiers kept for it');
  assert.equal(r.atWar, false, 'its war is over');
  for (const k in was.inv) assert.ok((now.inv[k] || 0) >= was.inv[k], 'you keep your ' + k + ': ' + was.inv[k] + ' → ' + now.inv[k]);
  const told = await page.evaluate(n => __notes.slice(n), n0);
  assert.ok(told.some(t => /abandon/i.test(t) && t.includes(set.name)), 'told: ' + JSON.stringify(told));
  assert.ok(!told.some(t => /Light a new torch/.test(t)), 'no hint after: ' + JSON.stringify(told));
  assert.deepEqual(errors, []);
});

test('a torch lit after founds a realm of yours again; the Kingdoms page offers the same way out, asking once more', { timeout: 180000 }, async () => {
  const set = await page.evaluate(async ([L]) => { const R = realmstead, P = R.player, light = eval(L), S = R.spawn;
    const old = R.towers.filter(t => !t.fac && Math.hypot(t.x - S.x, t.z - S.z) < 200).map(t => t.id);
    const c = light({ x: S.x - 90, z: S.z + 80 }); __pump(3);
    const F = P.fac && R.factions.find(f => f.id === P.fac);
    return { c, fac: P.fac || null, fallen: F ? !!F.fallen : null, name: F && F.name, oldLit: old.filter(id => R.structById.get(id).fac).length }; }, [LIGHT]);
  assert.ok(set.c, 'a torch lit');
  assert.ok(set.fac, 'it founded a realm of yours');
  assert.equal(set.fallen, false);
  assert.equal(set.oldLit, 0, 'the fires you left stay out');
  const btn = () => page.evaluate(() => { const b = [...document.querySelectorAll('#realm-body button')].find(b => /Abandon/.test(b.textContent)); return b ? b.textContent : null; });
  const click = () => page.evaluate(() => { [...document.querySelectorAll('#realm-body button')].find(b => /Abandon/.test(b.textContent)).click(); __pump(2); });
  await page.keyboard.press('KeyR');
  assert.equal(await page.evaluate(() => document.getElementById('realm').hidden), false, 'the Kingdoms page is open');
  const b0 = await btn();
  assert.ok(b0 && b0.includes(set.name), 'a button to abandon ' + set.name + ': ' + b0);
  await click();
  assert.equal(await page.evaluate(() => realmstead.player.fac), set.fac, 'one click gives up nothing');
  const b1 = await btn();
  assert.ok(b1 && b1 !== b0, 'it asks once more: ' + b1);
  await sleep(700); await click();
  const now = await page.evaluate(`(${STATE})(${JSON.stringify([set.c])})`);
  assert.equal(now.fac, null, 'you belong to no realm');
  assert.deepEqual(now.fires.map(f => f.fac), [null], 'its fire is out');
  assert.equal(await btn(), null, 'no realm, nothing to abandon');
  await page.keyboard.press('KeyR');
  assert.deepEqual(errors, []);
});

test('wearing a kingdom\'s crown, you step down: the kingdom stands with its fires and soldiers, and in a day crowns a ruler of its own', { timeout: 180000 }, async () => {
  const set = await page.evaluate(() => { const R = realmstead, P = R.player;
    const F = R.factions.find(f => f.ruler === 'ai' && !f.fallen && R.towers.some(t => t.fac === f.id && t.isCapital));
    __E('becomeRuler')(F); __pump(3);
    return { fac: F.id, name: F.name, mine: P.fac === F.id && F.ruler === R.mp.MY_ID, fires: R.towers.filter(t => t.fac === F.id).length,
      soldiers: R.mobs.filter(m => !m.dead && m.fac === F.id && m.kind === 'soldier').length }; });
  assert.ok(set.mine, 'you wear the crown of ' + set.name);
  const n0 = await page.evaluate(() => __notes.length);
  await press();
  assert.equal(await page.evaluate(() => realmstead.player.fac), set.fac, 'one press gives up nothing');
  await sleep(700); await press();
  const r = await page.evaluate(f => { const R = realmstead, F = R.factions.find(x => x.id === f);
    return { fac: R.player.fac || null, ruler: F.ruler, fallen: !!F.fallen, fires: R.towers.filter(t => t.fac === f).length,
      soldiers: R.mobs.filter(m => !m.dead && m.fac === f && m.kind === 'soldier').length }; }, set.fac);
  assert.equal(r.fac, null, 'you belong to no realm');
  assert.equal(r.ruler, 'ai', 'the kingdom rules itself again');
  assert.equal(r.fallen, false, 'it stands');
  assert.equal(r.fires, set.fires, 'its fires its own');
  // (a few may march off or take a post in those frames; a realm that falls loses every one)
  assert.ok(r.soldiers > set.soldiers * 0.75, 'its soldiers its own: ' + set.soldiers + ' → ' + r.soldiers);
  const said = await page.evaluate(n => __notes.slice(n), n0);
  assert.ok(said.some(t => t.includes(set.name)), 'told: ' + JSON.stringify(said));
  // a day on, a ruler of its own
  const king = await page.evaluate(f => { const R = realmstead; R.setTime(R.time + 1.2); for (let i = 0; i < 40; i++) { __pump(1, 100); if (R.mobs.some(m => m.kind === 'king' && m.fac === f && !m.dead)) return true; } return false; }, set.fac);
  assert.ok(king, 'a day on, it crowns a ruler of its own');
  assert.deepEqual(errors, []);
});
