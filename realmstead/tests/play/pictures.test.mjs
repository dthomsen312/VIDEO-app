// No big pictures sent to the graphics card in play (the owner, 20 December: "It's literally unplayable because it's so choppy and
// so laggy ... It needs to play smooth as possible"). A picture is sent to the graphics card the first time something is drawn with
// it, and the frame waits while it is unpacked and sent: the artist's people wear 512 and 256 pixel pictures, and only the player's
// were sent behind the loading card, so the first townsfolk, the first woman and the first soldier one came near each cost a frame
// 2.3 to 7.3 ms longer per picture (software graphics, seed 4242: eleven pictures at the nearest town, three more at the next).
// Six of the pictures are the same in two or three bodies and were sent once for each.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/pictures.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => {   // every picture sent to the graphics card once play has begun, and how big
    const P = WebGL2RenderingContext.prototype, o = P.texImage2D; window.__TX = { on: false, list: [] };
    P.texImage2D = function () { const r = o.apply(this, arguments); if (window.__TX.on) { const a = arguments, s = a[a.length - 1];
      const w = (s && s.width) || (typeof a[3] === 'number' ? a[3] : 0), h = (s && s.height) || (typeof a[4] === 'number' ? a[4] : 0);
      window.__TX.list.push({ w, h, kb: Math.round((s && s.byteLength || w * h * 4) / 1024), at: window.__TX.at || '', src: s && s.src ? String(s.src).slice(-24) : s ? s.constructor.name : 'empty' }); } return r; };
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => __pump(3, 33));
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
  await page.evaluate(() => { __TX.on = true; });
});
after(async () => { if (browser) await browser.close(); });

test('each of the people\'s pictures is one picture, sent to the graphics card behind the loading card', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, B = R.PEOPLE.bodies, texs = new Set(), srcs = new Set(), notSent = [];
    for (const k in B) for (const t of B[k].texs.concat(Object.values(B[k].alt || {}))) { if (!t) continue; texs.add(t); srcs.add(t.image.src); }
    for (const t of texs) if (!R.renderer.properties.get(t).__webglTexture) notSent.push(t.image.width + 'x' + t.image.height);
    return { bodies: Object.keys(B).length, texs: texs.size, srcs: srcs.size, notSent };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.bodies >= 4 && r.srcs >= 10, 'the people\'s bodies and pictures are there');
  assert.equal(r.texs, r.srcs, 'one picture for each of the people\'s pictures, however many bodies wear it');
  assert.deepEqual(r.notSent, [], 'pictures not yet sent to the graphics card when play begins');
  assert.deepEqual(errors, []);
});

test('the first towns send no big pictures to the graphics card: the people\'s were all sent behind the loading card', { timeout: 900000 }, async () => {
  const towns = await page.evaluate(() => realmstead.cities.map((c, i) => ({ i, d: Math.hypot(c.x - realmstead.player.x, c.z - realmstead.player.z), R: c.R }))
    .sort((a, b) => a.d - b.d));
  const near = towns[0], big = towns.find(t => t.R > 60 && t.i !== near.i);
  for (const [label, i] of [[`the nearest town (${near.i})`, near.i], [`a bigger town (${big.i})`, big.i]]) {
    const n = await page.evaluate(([label, i]) => {   // go there unseen, let the town and its people come in round you, then look round it, drawn
      const R = realmstead, P = R.player, c = R.cities[i]; __TX.at = label; window.__noDraw = true;
      P.x = c.x + 5; P.z = c.z + 5; P.y = R.groundAt(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; R.cam.dist = 8; R.cam.pitch = 0.32;
      for (let k = 0; k < 6; k++) __pump(30, 33);
      window.__noDraw = false; for (let k = 0; k < 24; k++) { __pump(1, 16.7); if (k % 6 === 5) R.cam.yaw += Math.PI / 2; } window.__noDraw = true;
      return R.PPL_POOL.filter(F => F.m).length;
    }, [label, i]);
    console.log(label + ': ' + n + ' of the artist\'s people drawn');
  }
  const L = await page.evaluate(() => __TX.list);
  // (256 KB and up: the map of dry places round you, sent when you go far, is a byte a dot, 64 KB)
  const bigs = L.filter(t => t.kb >= 256).map(t => `${t.at}: ${t.w}x${t.h} ${t.kb} KB ${t.src}`);
  console.log('pictures sent in play: ' + L.length + ', big: ' + bigs.length + (bigs.length ? '\n   ' + bigs.join('\n   ') : ''));
  assert.deepEqual(bigs, [], 'big pictures sent to the graphics card in play');
  assert.deepEqual(errors, []);
});
