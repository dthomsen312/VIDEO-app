// What the realms build in the country, as it is drawn. A part's surface picture (laid stone, timber, plaster) is chosen
// by its colour where none is given (`surfOf`): grey is stone, so a mine's spoil heaps and the ore in its cart, lumps of
// rock, were drawn as coursed masonry, a heap of bricks on the hillside (seed 31337, the mine at 1378,374).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/country.test.mjs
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
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 31337);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
});
after(async () => { if (browser) await browser.close(); });

test('a mine\'s spoil heaps and the ore in its cart are rock, drawn plain, not laid stone', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player;
    // a mine of the nearest realm's, set down beside the player as a realm sets one (a shaft: no hillside to cut into)
    const f = R.factions.find(q => q.id && !q.player) || R.factions[0];
    R.mp.addStruct('mine', P.x + 14, P.z + 6, { fac: f && f.id, workers: [], ores: { iron: true } });
    for (let k = 0; k < 10; k++) __pump(2, 33);
    const mines = R.structs.filter(s => s.type === 'mine'), out = { mines: mines.length, heap: 0, laid: 0, other: [] };
    // (since edits162 its heap is a mound of earth, `K.spoil`, with stones on it, `K.stone`, and the ore in the cart scanned lumps: read by place, 3.7 and 1.7 m from its middle)
    for (const s of mines) {
      if (!s.group) continue; const cs = Math.cos(s.rot || 0), sn = Math.sin(s.rot || 0), X = s.x + 3.7 * cs + 1.7 * sn, Z = s.z - 3.7 * sn + 1.7 * cs, v = new THREE.Vector3(); s.group.updateMatrixWorld(true);
      s.group.traverse(o => { const g = o.geometry; if (!g || !g.attributes.surf || !g.attributes.position) return; const P = g.attributes.position, S = g.attributes.surf;
        for (let i = 0; i < S.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (Math.hypot(v.x - X, v.z - Z) > 1.2 || v.y > R.groundAt(v.x, v.z) + 1.4) continue;
          const q = S.getX(i); out.heap++; if (q > 0.95 && q < 1.45) out.laid++; else if (q !== 0 && out.other.length < 3) out.other.push(q); } });
    }
    return out;
  });
  console.log('mines', JSON.stringify(r));
  assert.ok(r.mines >= 1 && r.heap > 100, 'a mine with its heaps was read (' + JSON.stringify(r) + ')');
  assert.equal(r.laid, 0, 'points of a spoil heap or a cart\'s ore drawn as laid stone: ' + r.laid + ' of ' + r.heap);
  assert.deepEqual(errors, []);
});
