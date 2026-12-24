// The imperial capital keeps a garrison (the critic's war survey, A1): its city is of the 'empire' kind, which the
// garrison table never named, so its realm's garrison began undefined. Its posts and wall towers stood empty (the
// ruler alone held it), the garrison never regrew and the realm never sent out an army. Now it keeps a garrison above a
// great city's, shown at its posts as you come near, regrowing while fed, and sends armies out at war as others do.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/garrison.test.mjs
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
    // the realm whose capital is an imperial city, that city and its fire
    const city = __E('CITIES').find(c => c.kind === 'empire' && c.t && c.t.isCapital && c.t.fac);
    window.__emp = city ? { city, t: city.t, F: R.factions.find(f => f.id === city.t.fac) } : null; });
});
after(async () => { await browser?.close(); });

test('the imperial capital keeps a garrison above a great city\'s, its soldiers at its posts as you come near', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    if (!__emp) return { none: true };
    const R = realmstead, P = R.player, { city, t, F } = __emp, G = __E('GARRISON_OF');
    const g0 = F.garrison;
    // stand outside its wall, near enough for its garrison to be shown
    const a = 0.4, d = city.R + 30; P.x = city.x + Math.sin(a) * d; P.z = city.z + Math.cos(a) * d; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    for (let k = 0; k < 8; k++) { __E('garrisonTick')(); __play(15); }
    const shown = (city.garr || []).filter(m => !m.dead).length;
    return { fac: F.id, kind: city.kind, g0, grand: G.grand, shown, wallH: !!city.K.wallH };
  });
  assert.ok(!r.none, 'seed 4242 has an imperial capital');
  assert.ok(Number.isFinite(r.g0) && r.g0 > r.grand, `its realm keeps a garrison above a great city's (${r.grand}): ${JSON.stringify(r)}`);
  assert.ok(r.shown >= 12, `its soldiers stand at its posts and towers as you come near: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('its garrison regrows while its granaries are full, and at war it sends out an army', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    if (!__emp) return { none: true };
    const R = realmstead, { F } = __emp, econ = __E('econTick'), atWar = __E('atWar');
    const g1 = F.garrison;
    // at war with another realm, nothing of its own out in the field: on such a tick an army sets out
    // an enemy realm's fire within an army's march (900 m of the capital), on dry open ground
    const C = __emp.t, foe = R.factions.find(f => f.id !== F.id && f.ruler === 'ai' && !f.fallen && R.towers.some(t => t.fac === f.id));
    let T = null;
    for (let k = 0; k < 24 && !T; k++) { const a = k * 0.26, x = C.x + Math.sin(a) * 520, z = C.z + Math.cos(a) * 520;
      if (R.groundAt(x, z) > 0.4 && !__E('CITIES').some(c => Math.hypot(c.x - x, c.z - z) < c.R + 40)) T = R.mp.addStruct('tower', x, z, { fac: foe.id, tier: 1, noClear: true }); }
    if (!T) return { noSpot: true };
    const foeAt = Math.round(Math.hypot(T.x - C.x, T.z - C.z));
    if (!atWar(F.id, foe.id)) R.setWar(F.id, foe.id, true);
    const out0 = __E('armies').filter(a => a.fac === F.id && !a.gone).length;
    const M = Math.random; Math.random = () => 0.05; try { econ(); } finally { Math.random = M; }
    const raised = __E('armies').filter(a => a.fac === F.id && !a.gone);
    const last = raised.length > out0 ? raised[raised.length - 1] : null, army = last ? last.n : 0, target = last ? last.target === T.id : false;
    // its armies called home and the garrison cut low: fed, it grows back
    for (const a of __E('armies')) if (a.fac === F.id) a.gone = true;
    F.garrison = 10; F.hungry = false; F.stock = F.stock || {}; F.stock.grain = 999; F.stock.iron = 999;
    for (let i = 0; i < 12; i++) { F.hungry = false; F.stock.grain = 999; F.stock.iron = 999; econ(); }
    return { fac: F.id, foe: foe.id, foeAt, g1, out0, army, target, regrown: F.garrison };
  });
  assert.ok(!r.none, 'seed 4242 has an imperial capital');
  assert.ok(!r.noSpot && r.foeAt < 900, `an enemy fire within an army's march: ${JSON.stringify(r)}`);
  assert.ok(r.army >= 20 && r.target, `at war it sends out an army from its garrison, on that fire: ${JSON.stringify(r)}`);
  assert.ok(r.regrown > 10, `its garrison regrows while fed: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});
