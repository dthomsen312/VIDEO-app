// A road is laid again as it was laid (the online join test caught a friend's copy of the host's road 55 points short).
// Laying a road joins it to the bridges near it and straightens it over the water (bridgeJoin, bridgeStraighten, edits19),
// in place; a road laid again from a save, or from the host on a friend's game, was joined and straightened a second time,
// which can change it (seed 1234: a winding road 200 m out over water, 408 points as laid, 253 after a second pass).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/roadsave.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (laying a road a slice at a time is the game's own, inside its block: a door to it for the second test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 1234);
  // (the world of the seed, once it has started: before, the title's own world, of a seed of its own, has a player too)
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
});
after(async () => { if (browser) await browser.close(); });

test('winding roads laid over water come back from a save, and reach a friend, exactly as they were laid', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, laid = [];
    for (const [ox, oz] of [[40.37, 30.61], [-60.2, 20.3], [10.1, -80.7], [120.4, 60.2], [-150.3, -40.1], [200.7, -120.3]]) {
      const pts = []; for (let i = 0; i < 600; i++) pts.push([P.x + ox + i * 0.37, P.z + oz + Math.sin(i / 9) * 6.13]);
      laid.push(R.addRoad(pts, null).pts.map(p => [p[0], p[1]]));
    }
    const same = (a, b) => a.length === b.length && b.every((p, i) => Math.hypot(p[0] - a[i][0], p[1] - a[i][1]) < 0.011);
    const like = L => R.roads.filter(x => x.pts.length > 1 && Math.hypot(x.pts[0][0] - L[0][0], x.pts[0][1] - L[0][1]) < 0.02).map(x => x.pts.map(p => [p[0], p[1]]));
    // saved and loaded (as the site keeps a world, and as a friend joining is sent it)
    R.loadGame(JSON.parse(JSON.stringify(R.serialize())));
    const back = laid.map(L => { const c = like(L); return { n: L.length, back: c.map(x => x.length), same: c.some(x => same(x, L)) }; });
    // sent to a friend's game as the host sends a road it lays ('rd'), laid there a slice a frame: a road the friend has
    // already is not laid twice (edits133, roadHave); one the friend has not is laid exactly as it was laid
    const MP = R.mp.MP, L = laid[5], send = () => { MP.rdQ.push({ t: 'rd', i: 99999, p: L.flat().map(v => Math.round(v * 100) / 100), f: null });
      for (let i = 0; i < 600 && (MP.rdQ.length || MP.rdJob); i++) __pump(1, 16); };
    send(); const twice = like(L).length;
    const k = R.roads.findIndex(x => same(x.pts.map(p => [p[0], p[1]]), L)); if (k >= 0) R.roads.splice(k, 1);
    send(); const copies = like(L);
    return { back, twice, copies: copies.map(x => x.length), copiesSame: copies.filter(x => same(x, L)).length, laid: L.length };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.back.some(b => b.n < 600), 'some of these roads cross water (straightened as laid): ' + JSON.stringify(r.back));
  assert.deepEqual(r.back.filter(b => !b.same), [], 'roads after a save and load');
  assert.equal(r.twice, 1, 'a road the friend has already is not laid again: ' + JSON.stringify(r));
  assert.equal(r.copies.length, 1, 'one the friend has not is laid once: ' + JSON.stringify(r));
  assert.equal(r.copiesSame, 1, 'the friend\'s copy of the road is the road: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// A friend's game is sent each road the host lays as it appears in the roads ('rd', looked for once a second), once. Since
// edits73 a road's line was joined to the bridges near it and straightened over the water over several slices after it was
// in the roads, so a road sent in between went to the friend as its line was before (seed 4242: 6 of a new world's first 36
// roads moved by it, one across frames). A road goes into the roads once its line is final now.
test('a road is in the roads only with its points as laid, so a friend is never sent it half joined to its bridges', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, addRoadGen = __E('addRoadGen'), out = [];
    for (const [ox, oz] of [[40.37, 30.61], [-60.2, 20.3], [10.1, -80.7], [120.4, 60.2], [-150.3, -40.1], [200.7, -120.3]]) {
      const pts = []; for (let i = 0; i < 600; i++) pts.push([P.x + ox + i * 0.37, P.z + oz + 7 + Math.sin(i / 9) * 6.13]);
      const j0 = JSON.stringify(pts), g = addRoadGen(pts, null); let first = null, steps = 0, res;
      do { res = g.next(); steps++; if (first === null && R.roads.some(x => x.pts === pts)) first = { step: steps, j: JSON.stringify(pts) }; } while (!res.done && steps < 100000);
      const j1 = JSON.stringify(pts);
      out.push({ steps, firstStep: first ? first.step : -1, n: pts.length, moved: j1 !== j0, same: !!first && first.j === j1 });
    }
    return out;
  });
  console.log('roads as they went into the roads', JSON.stringify(r));
  assert.ok(r.every(x => x.firstStep > 0), 'a road laid was never in the roads: ' + JSON.stringify(r));
  assert.ok(r.some(x => x.moved), 'no road was joined to a bridge or straightened as it was laid, so this cannot tell: ' + JSON.stringify(r));
  assert.deepEqual(r.filter(x => !x.same), [], 'roads in the roads with their line not yet final (as a friend would be sent them)');
  assert.deepEqual(errors, []);
});
