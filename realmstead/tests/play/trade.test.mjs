// Everything a realm's ladder asks for can be bought (the owner, 23 December: "they should never feel stumped, like they need an
// item they can't receive or find anywhere in the world"). Every town's trading post sells wood, stone, iron, coal, grain, flax,
// meat, bread, planks, bricks, silver, gold and fish, without limit (the price rising as one buys); but steel, which every fire
// from the Grand Beacon up asks for, and clay, which a kiln is built of and fires, were sold nowhere: only a riverside forge made
// steel and only red clay flats gave clay.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/trade.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];
// the goods as they were sold before, in their order: a town's price for each is hashed from its place in the list
const OLD = ['wood', 'stone', 'iron', 'coal', 'grain', 'fiber', 'meat', 'bread', 'planks', 'bricks', 'silver', 'gold', 'fish'];

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the market and the costs are the game's own, inside its block: a door to them for the test)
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
  await sleep(1000);
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
});
after(async () => { if (browser) await browser.close(); });

test('every material a fire, a workplace, a building or a realm stat asks for is sold at a trading post', async () => {
  const r = await page.evaluate(() => {
    const GOODS = __E('GOODS'), need = new Map();
    const add = (cost, what) => { for (const k in cost || {}) if (k !== 'coins') { if (!need.has(k)) need.set(k, []); need.get(k).push(what); } };
    __E('TIERS').forEach(t => add(t.cost, t.name));
    __E('WORK').forEach(w => add(w.cost, w.id));
    __E('BUILD').forEach(b => add(b.cost, b.id));
    __E('STAT_COST').forEach((c, i) => add(c, 'stat level ' + (i + 1)));
    const missing = [...need.keys()].filter(k => !GOODS.includes(k)).map(k => k + ' (' + need.get(k).slice(0, 3).join(', ') + ')');
    return { missing, goods: GOODS.slice() };
  });
  console.log(JSON.stringify(r));
  assert.deepEqual(r.missing, [], 'sold nowhere: ' + r.missing.join('; '));
  assert.deepEqual(r.goods.slice(0, OLD.length), OLD, 'the goods sold before keep their places, so their prices stay as they were');
});

test('at the nearest trading post\'s market steel and clay are bought for coins with its own buttons, the price rising', async () => {
  const r = await page.evaluate(() => {
    const P = realmstead.player, CITIES = __E('CITIES'), inv = __E('inv');
    const c = CITIES.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    if (!c) return { noTown: true };
    __E('openTown')(c, 'market');
    const out = {};
    for (const k of ['steel', 'clay']) {
      inv.coins = 1000; const had = inv[k] || 0, p0 = __E('buyPrice')(c, k); let clicks = 0;
      for (let i = 0; i < 3; i++) { const b = document.querySelector('#town-body [data-buy="' + k + '"]'); if (!b) break; b.click(); clicks++; }
      out[k] = { clicks, p0, p1: __E('buyPrice')(c, k), got: (inv[k] || 0) - had, spent: 1000 - inv.coins };
    }
    document.getElementById('town').hidden = true;
    return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.noTown, 'a town on seed 4242');
  for (const k of ['steel', 'clay']) {
    assert.equal(r[k].clicks, 3, `the market shows a buy button for ${k}: ` + JSON.stringify(r[k]));
    assert.equal(r[k].got, 3, `3 ${k} bought: ` + JSON.stringify(r[k]));
    assert.ok(r[k].spent >= 3 && r[k].spent <= 120, `paid for in coins at a price of its own: ` + JSON.stringify(r[k]));
    assert.ok(r[k].p1 >= r[k].p0, 'the price rises as one buys: ' + JSON.stringify(r[k]));
  }
  assert.deepEqual(errors, []);
});
