// The thick grass round you goes to the graphics card only when it changes (the owner, 20 December: "It's literally
// unplayable because it's so choppy and so laggy"). Each frame 40 of its 22,500 cells were looked at again, and a cell
// counted as changed unless it was empty with the very same place (a 32-bit store never equals the 64-bit place, so nearly
// every cell counted): both its buffers, 720 KB, went to the graphics card nearly every frame, standing still. Now a cell
// counts as changed only if what it holds changed, and only the span of cells that changed is sent.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/grass.test.mjs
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
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; __pump(300, 33); });
});
after(async () => { if (browser) await browser.close(); });

test('standing still the grass is not sent again; walking, the cells that changed are within what is sent; worked out again, nothing changes', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const M = realmstead.MDW, R = realmstead, fill = () => { for (let i = 0; i < 4000 && M.ptr < M.off.length; i++) __pump(1, 16.7); __pump(5, 16.7); };
    // (the grass has the tone of its ground: a world just begun still colours its land)
    for (let i = 0, q = 0, was = ''; i < 1500 && q < 90; i++) { __pump(1, 16.7); const now = [...R.chunks.values()].filter(c => Math.abs((c.cx + 0.5) * 48 - R.player.x) < 62 && Math.abs((c.cz + 0.5) * 48 - R.player.z) < 62).map(c => c.colorKey).join(); q = now === was && !now.split(',').includes('') && M.ptr >= M.off.length ? q + 1 : 0; was = now; }
    fill();
    for (let i = 0; i < 600; i++) __pump(1, 16.7);   // (each cell is looked at once again: the ground's last colours are through)
    // standing still for two seconds
    // (the grass is kept in blocks, each its own drawing over its own part of the arrays: its cells k0..k0+n-1)
    const parts = M.blocks || [{ aP: M.aP, aC: M.aC, k0: 0, n: M.n }], ver = () => parts.reduce((s, b) => s + b.aP.version, 0);
    let v0 = ver(); for (let i = 0; i < 120; i++) __pump(1, 16.7); const still = ver() - v0;
    // walking a few metres: every cell whose grass changed lies in the span to be sent (nothing is drawn here, so nothing goes)
    const p0 = M.p4.slice(), c0 = M.c4.slice(); for (const b of parts) { b.aP.updateRange.count = -1; b.aC.updateRange.count = -1; }
    const P = R.player; for (let i = 0; i < 40; i++) { P.x += 0.15; P.y = R.groundAt(P.x, P.z); P.vy = 0; __pump(1, 16.7); } fill();
    // (each block's span is counted from its own first cell)
    const span = (A, b) => A.updateRange.count === -1 ? [0, b.n * 4] : [A.updateRange.offset, A.updateRange.offset + A.updateRange.count];
    let moved = 0, covered = true; for (const b of parts) { let lo = 1e9, hi = -1;
      for (let k = b.k0; k < b.k0 + b.n; k++) { const o = k * 4; if (p0[o] !== M.p4[o] || p0[o + 1] !== M.p4[o + 1] || p0[o + 2] !== M.p4[o + 2] || p0[o + 3] !== M.p4[o + 3] || c0[o] !== M.c4[o] || c0[o + 1] !== M.c4[o + 1] || c0[o + 2] !== M.c4[o + 2] || c0[o + 3] !== M.c4[o + 3]) { const l = k - b.k0; if (l < lo) lo = l; if (l > hi) hi = l; moved++; } }
      const sP = span(b.aP, b), sC = span(b.aC, b); if (hi >= 0 && !(sP[0] <= lo * 4 && sP[1] >= hi * 4 + 4 && sC[0] <= lo * 4 && sC[1] >= hi * 4 + 4)) covered = false; }
    // all of it worked out again from nothing: the same grass, and nothing to send
    const p1 = M.p4.slice(), c1 = M.c4.slice(); v0 = ver(); M.key = ''; fill();
    let diff = 0; for (let k = 0; k < M.n * 4; k++) if (p1[k] !== M.p4[k] || (M.p4[(k >> 2) * 4 + 3] > 0 && c1[k] !== M.c4[k])) diff++;
    return { still, moved, covered, again: ver() - v0, diff };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.still <= 2, 'standing still two seconds, the grass is sent at most twice: ' + JSON.stringify(r));
  assert.ok(r.moved > 0 && r.covered, 'walking, the cells that changed are within what is sent: ' + JSON.stringify(r));
  assert.equal(r.diff, 0, 'worked out again, the same grass');
  assert.ok(r.again <= 1, 'worked out again, nothing changed and almost nothing is sent: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
