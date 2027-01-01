// The first moments of play without a freeze (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy ... It needs to play smooth as possible"). The game's first steps were taken in the first frames of play, after the loading
// card had gone: in a new world on seed 4242 the first frame took 100 to 200 ms (the soldiers' first rounds, the herds round you
// made and drawn for the first time), the second 60 (each villager's first way to work), and for the next 30 frames the thick
// grass round you was grown 5 ms a frame. Now the first two steps of the game and the whole of the grass are done behind the
// loading card (edits85), before its two unseen frames are drawn.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/firstframes.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, atCard, frames;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  // the game's own work alone: three.js does all it does, but nothing is drawn (the graphics here are software)
  await ctx.addInitScript(() => { for (const P of [WebGL2RenderingContext.prototype, WebGLRenderingContext.prototype]) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements', 'clear']) if (P[k]) P[k] = function () {}; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => __pump(3, 33));
  // per frame of play: the thick grass's cells worked out, and the time the game's step (update) took
  await page.evaluate(() => { window.__C = { cells: 0, upd: 0 }; window.__REC = false;
    __E(`mdwCell=(o=>function(){ if(window.__REC) __C.cells++; return o.apply(this,arguments); })(mdwCell)`);
    __E(`update=(o=>function(){ if(!window.__REC) return o.apply(this,arguments); const t=performance.now(); try{ return o.apply(this,arguments); } finally { __C.upd+=performance.now()-t; } })(update)`); });
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
  // as the loading card goes, before any frame of play
  atCard = await page.evaluate(() => __E(`(()=>{ const M=MDW, P=player;
    return { whole: M.ptr>=M.off.length&&M.key===SB.key+SEED&&M.ci===Math.round(P.x/M.S)&&M.cj===Math.round(P.z/M.S), ptr: M.ptr, n: M.off.length,
      herd: mobs.filter(m=>!m.dead&&!m.fac&&FAUNA[m.kind]&&Math.hypot(m.x-P.x,m.z-P.z)<160).length }; })()`));
  frames = await page.evaluate(() => { const out = []; window.__noDraw = false; window.__REC = true;
    for (let i = 0; i < 60; i++) { __C.cells = 0; __C.upd = 0; const t = performance.now(); __pump(1, 16.7); out.push({ ms: +(performance.now() - t).toFixed(1), upd: +__C.upd.toFixed(1), cells: __C.cells }); }
    window.__REC = false; return out; });
});

after(async () => { if (browser) await browser.close(); });

test('the thick grass round you is grown whole behind the loading card, none grown in the first frames of play', async () => {
  console.log('at the card:', JSON.stringify(atCard), ' cells worked out a frame:', JSON.stringify(frames.map(f => f.cells)));
  assert.ok(atCard.whole, `the grass round you whole as the card goes (${atCard.ptr} of ${atCard.n} cells)`);
  const most = Math.max(...frames.map(f => f.cells));
  // (edits246: where wild flowers of a further square come to stand, the few dozen cells beside them are laid anew in the frame after: a frame or two)
  const more = frames.filter(f => f.cells > 40).length; assert.ok(more <= 4 && most <= 190, `but for a few frames none of the first 60 works out more than its 40 cells looked at again (${more} frames, most ${most})`);
});

test('the game\'s first steps are taken behind the loading card: none long as play begins', async () => {
  console.log('first frames (ms, the step):', JSON.stringify(frames.slice(0, 12).map(f => [f.ms, f.upd])), ' slowest of 60:', Math.max(...frames.map(f => f.ms)));
  assert.ok(atCard.herd > 0, `the herds round you there as the card goes (${atCard.herd} animals within 160 m)`);
  // the build before: 41, 13, 16, 19 and 17 ms (what is left of those frames is drawing what comes into view as the camera comes
  // down, and the land being made round you, each worked on by other edits)
  const first = Math.max(...frames.slice(0, 5).map(f => f.upd));
  assert.ok(first <= 12, `the first five frames' steps each within 12 ms (${frames.slice(0, 5).map(f => f.upd).join(', ')} ms)`);
  assert.deepEqual(errors, []);
});
