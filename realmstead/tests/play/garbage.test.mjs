// Less garbage (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy ... It needs to play
// smooth as possible"). Whatever the game throws away is cleared by the browser while a frame waits: in a new world's first
// minutes it threw away about 3.9 MB a frame standing still (seed 4242), so memory was cleared every eight frames or so, 1
// to 4 ms each on this machine, and a full clearing of 12 to 25 ms every few seconds. Over half of it was the land's noise
// boxing the numbers its calls handed back. Pinned by the heap's growth over frames in which nothing was cleared (the heap
// read exactly), and by the land's noise being the same to the last bit.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/garbage.test.mjs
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
  browser = await chromium.launch({ args: [...ARGS, '--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // the game's own functions, for the noise test (as the other tests reach them)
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
  await page.evaluate(() => __pump(120, 16.7));
});
after(async () => { await browser?.close(); });

// the mean growth of the heap over frames in which nothing was cleared (a frame whose heap shrank is left out)
async function garbage(frames) {
  const kb = []; let cleared = 0;
  for (let f = 0; f < frames; f += 30) {
    const r = await page.evaluate(() => { const kb = []; let cl = 0;
      for (let i = 0; i < 30; i++) { const h0 = performance.memory.usedJSHeapSize; __pump(1, 16.7); const h1 = performance.memory.usedJSHeapSize; if (h1 >= h0) kb.push((h1 - h0) / 1024); else cl++; }
      return { kb, cl }; });
    kb.push(...r.kb); cleared += r.cl;
  }
  return { frames, cleared, meanKB: Math.round(kb.reduce((a, b) => a + b, 0) / kb.length) };
}

// Standing at the start of a new world (seed 4242), its first minutes' work going on round you (the roads, the ground, the
// mountain paths): 3.9 MB a frame before (the noise 1.4 MB of it), 2.9 after.
test('standing in a new world\'s first minutes the game throws away under 3.3 MB a frame', { timeout: 600000 }, async () => {
  const r = await garbage(300);
  console.log('garbage', JSON.stringify(r));
  assert.ok(r.frames - r.cleared > 200, 'too few frames without a clearing to tell: ' + JSON.stringify(r));
  assert.ok(r.meanKB < 3300, r.meanKB + ' KB thrown away a frame: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// The land is made from its noise: worked out without the calls that boxed their answers, it must be the very same, to the
// last bit, at 40,000 points each (digests of the build before: edits73).
test('the land\'s noise and heights are the same to the last bit', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const F = new Float64Array(1), U = new Uint32Array(F.buffer);
    const dig = f => { let h = 2166136261 >>> 0, seed = 12345;
      const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
      for (let k = 0; k < 40000; k++) { const x = (rnd() - 0.5) * 9000, z = (rnd() - 0.5) * 9000; F[0] = f(x, z, k); h = Math.imul(h ^ U[0], 16777619) >>> 0; h = Math.imul(h ^ U[1], 16777619) >>> 0; }
      return h.toString(16); };
    const vnoise = __E('vnoise'), fbm = __E('fbm'), ridged26 = __E('ridged26'), rawH26 = __E('rawH26');
    return {
      vnoise: dig((x, z, k) => vnoise(x / 37.3, z / 41.1, k % 97)),
      fbm3: dig((x, z, k) => fbm(x / 130, z / 130, k % 211, 3)),
      fbm5: dig((x, z) => fbm(x / 1250, z / 1250, 11, 5)),
      ridged26: dig((x, z) => ridged26(x / 340, z / 340, 6, 4)),
      rawH26: dig((x, z) => rawH26(x, z)),
    };
  });
  assert.deepEqual(r, { vnoise: '24680f78', fbm3: '1ee5c38a', fbm5: 'd46d4b68', ridged26: '4b32e695', rawH26: 'ab68e6d0' });
});
