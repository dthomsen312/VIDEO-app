// Time run fast (T: 10x, 60x) in a world of your own. People walk in real seconds while the clock runs 60 times faster,
// and the timers of their walking were kept on the game's clock: a worker's way to its work lasted 300 game seconds (5
// real seconds at 60x) and was planned again from where it stood, so a worker 150-700 m from its farm walked to and
// fro and never got there (the critic's survey: at 10x and 60x workers walk in real seconds and the AI realms starve).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/timespeed.test.mjs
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
  await sleep(1000); await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
});
after(async () => { await browser?.close(); });

// the kingdoms' realms and the garrisons they began with
const KINGDOMS = () => page.evaluate(() => { const R = realmstead;
  window.__ai = R.factions.filter(f => f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws' && R.towers.some(t => t.fac === f.id));
  window.__g0 = Object.fromEntries(__ai.map(f => [f.id, f.garrison || 0]));
  window.__toDay = d => { const P = R.player; let n = 0; while (__E('time') < d && n < 4000) { P.hp = 100; P.food = 90; R.step(1, 0.1); n++; } return n; };
  window.__ways = () => { const ws = __E('workSpot'), m = new Map();
    for (const F of __ai) for (const v of __E('facVillagers')(F.id)) { if (!v.job || v.working) continue; const s = v.job, sp = ws(s, Math.max(0, (s.workers || []).indexOf(v)), v); m.set(v, { job: s, d: Math.hypot(sp.x - v.x, sp.z - v.z) }); }
    return m; };
  return __ai.length; });

test('at 60x a worker keeps its way to its work (it is not planned afresh every few seconds)', { timeout: 300000 }, async () => {
  assert.ok(await KINGDOMS() >= 3, 'the kingdoms of seed 4242');
  const r = await page.evaluate(() => {
    __E('timeSpeed=60'); __toDay(1.1);
    // twenty seconds of walking (two days at 60x): the ways each worker on its way is given, while its work stays the same
    const ways = new Map(), job0 = new Map(), P = realmstead.player;
    for (let k = 0; k < 200; k++) { P.hp = 100; P.food = 90; realmstead.step(1, 0.1);
      for (const F of __ai) for (const v of __E('facVillagers')(F.id)) { if (!v.job) continue;
        if (!job0.has(v)) job0.set(v, v.job); else if (job0.get(v) !== v.job) { job0.set(v, null); continue; }
        if (v.cpath) { let s = ways.get(v); if (!s) ways.set(v, s = new Set()); s.add(v.cpath); } } }
    const n = [...ways].filter(([v]) => job0.get(v) && !v.dead).map(([, s]) => s.size).sort((x, y) => x - y);
    return { day: +__E('time').toFixed(2), walkers: n.length, median: n.length ? n[n.length >> 1] : null, n };
  });
  console.log('ways:', JSON.stringify(r));
  assert.ok(r.walkers >= 8, `workers walking a way to their work: ${JSON.stringify(r)}`);
  assert.ok(r.median <= 2, `in twenty seconds each is given its way once or twice, not every few seconds: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
});

test('at 60x the kingdoms keep fed and keep their garrisons', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    __E('timeSpeed=60'); __toDay(9.1); __E('timeSpeed=1');
    const out = {};
    for (const F of __ai) out[F.id] = { hungry: !!F.hungry, grain: Math.round((F.stock || {}).grain || 0), garrison: Math.round(F.garrison || 0), was: Math.round(__g0[F.id]) };
    return { day: +__E('time').toFixed(2), out };
  });
  console.log('fed:', JSON.stringify(r));
  const starved = Object.entries(r.out).filter(([, o]) => o.hungry).map(([k]) => k);
  assert.ok(starved.length <= 1, `at most one kingdom hungry nine days on: ${JSON.stringify(starved)} ${JSON.stringify(r.out)}`);
  for (const [k, o] of Object.entries(r.out)) assert.ok(o.garrison >= o.was * 0.7, `${k} keeps its garrison: ${o.was} → ${o.garrison}`);
  assert.deepEqual(errors, []);
});
