// Silver and gold veins in the caves give silver and gold (the owner, 23 December: "they should never feel stumped, like
// they need an item they can't receive or find anywhere in the world"). The walls of the deep caves show their ore,
// silver and gold among the iron and coal, more and richer the deeper, but striking a silver or gold vein with a pickaxe
// broke it and gave nothing: hand gathering knew iron and coal and not them. The high fires need gold, and silver is
// what a mint strikes coins from.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/veins.test.mjs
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
  // (the caves' ore and hand gathering are the game's own, inside its block: a door to them for the test)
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

// a vein of the kind in a cave wall: the player beside it with a stone pickaxe, striking it until it breaks
const STRIKE = `async (kind) => {
  const T = __E(kind), feats = __E('features'), P = realmstead.player, wait = () => new Promise(r => setTimeout(r, 0));
  let ore = null, f0 = null;
  for (const f of feats) { if (!f.ores) continue; const p = f.ores.find(q => q.t === T); if (p) { ore = p; f0 = f; break; } }
  if (!ore) return { none: true };
  P.x = ore.x + 1; P.z = ore.z + 1; P.y = ore.y + 0.2; P.vy = 0;
  let o = null;
  for (let i = 0; i < 60 && !o; i++) { __pump(1, 16.7); if (i % 10 === 9) await wait(); o = __E('objsNear')(ore.x, ore.z, 1.5).find(q => q.t === T && q.alive); }
  if (!o) return { notMade: true, ore };
  __E('inv').pickaxe = 1; P.sel = __E('TOOLS').indexOf('pickaxe');
  const res = __E('inv'), item = kind === 'SILVERV' ? 'silver' : 'gold', had = res[item] || 0, hp0 = o.hp, tool = __E('curTool')();
  let strikes = 0; while (o.alive && strikes < 20) { __E('gather')(o); strikes++; }
  return { item, tool, hp0, strikes, broke: !o.alive, got: (res[item] || 0) - had, deep: !!f0.deep };
}`;

for (const kind of ['SILVERV', 'GOLDV']) {
  test(`a ${kind === 'SILVERV' ? 'silver' : 'gold'} vein in a cave, struck with a pickaxe until it breaks, gives ${kind === 'SILVERV' ? 'silver' : 'gold'}`, { timeout: 300000 }, async () => {
    const r = await page.evaluate(`(${STRIKE})(${JSON.stringify(kind)})`);
    console.log(kind, JSON.stringify(r));
    assert.ok(!r.none, 'seed 4242 has such a vein in a cave wall');
    assert.ok(!r.notMade, 'its land was made with the player beside it: ' + JSON.stringify(r));
    assert.equal(r.tool, 'pickaxe', 'a pickaxe in hand');
    assert.ok(r.broke, 'the vein broke: ' + JSON.stringify(r));
    assert.ok(r.got >= r.hp0, `at least one ${r.item} a strike, ${r.hp0} strikes: ` + JSON.stringify(r));
    assert.deepEqual(errors, []);
  });
}
