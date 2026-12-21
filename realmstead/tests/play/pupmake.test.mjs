// The host's people new on a friend's page, made a few a frame (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy ... It needs to play smooth as possible"). A friend's page is sent the host's people and animals four times a
// second (`applyMobs`), and each one new to it was made there and then (`makePuppet`: a soldier a whole jointed figure, about
// 0.7 ms), in the message's handler: an army of 30 coming within reach of the host's soldiers, or a city's garrison, was made in one
// go between two frames. The page here is played alone and handed the messages a host would send.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/pupmake.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, F;
const errors = [];

// a host's message: n soldiers of realm f in a column 20 m off the player, from id0 on; dx moves them all along x
const MSG = `([f, id0, n, dx]) => { const P = realmstead.player, L = [];
  for (let i = 0; i < n; i++) { const x = P.x + 20 + (i % 5) * 1.5 + dx, z = P.z + 20 + Math.floor(i / 5) * 1.6; L.push([id0 + i, 0, f, Math.round(x * 10), Math.round(z * 10), 0, 90, 0, 0]); }
  return L; }`;
// pumps frames one at a time until done() or n frames; the ms spent making the host's people in each frame that made any
// (each call's time kept: a frame's time before its last one began is what the frame chose to spend; the last one is made whole)
const FRAMES = `(n, done) => { const per = []; let i = 0; for (; i < n; i++) { window.__pm.ms = 0; const k = window.__pm.n; __pump(1, 16.7);
  if (window.__pm.n > k) { const c = window.__pm.calls.slice(k); per.push({ i, ms: +window.__pm.ms.toFixed(2), n: window.__pm.n - k, last: +c[c.length - 1].toFixed(2) }); } if (done()) break; } return { per, frames: i + 1 }; }`;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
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
  F = await page.evaluate(() => { realmstead.INTRO && (realmstead.INTRO.on = false); __pump(5);
    window.__pm = { ms: 0, n: 0, calls: [] };
    __E('makePuppet=(f=>function(){ const t=performance.now(), m=f.apply(this,arguments), d=performance.now()-t; window.__pm.ms+=d; window.__pm.n++; window.__pm.calls.push(d); return m; })(makePuppet)');
    const f = realmstead.factions.find(f => f.id !== realmstead.player.fac && f.id !== 'outlaws' && !f.fallen); return f && f.id; });
});
after(async () => { if (browser) await browser.close(); });

test('the host\'s 30 soldiers new to a friend\'s page are made a few a frame, each where the newest message puts it', { timeout: 180000 }, async () => {
  const r = await page.evaluate(([f, MSG, FRAMES]) => { const msg = eval(MSG), frames = eval(FRAMES), MP = realmstead.mp.MP, id0 = 9000001, ts = Math.round(performance.now());
    window.__pm.ms = 0; window.__pm.n = 0; window.__pm.calls = [];
    __E('applyMobs')(msg([f, id0, 30, 0]), [], ts);
    const call = { ms: +window.__pm.ms.toFixed(2), n: window.__pm.n, last: window.__pm.n ? +window.__pm.calls[window.__pm.n - 1].toFixed(2) : 0 };
    const have = () => { let k = 0; for (let i = 0; i < 30; i++) if (MP.pups.has(id0 + i)) k++; return k; };
    // a frame later the next message: every one 5 m on
    const a = frames(1, () => false);
    __E('applyMobs')(msg([f, id0, 30, 5]), [], ts + 250);
    const b = frames(60, () => have() >= 30);
    const P = realmstead.player, off = [];
    for (let i = 0; i < 30; i++) { const m = MP.pups.get(id0 + i); if (m) off.push(Math.abs(m.tx - Math.round((P.x + 20 + (i % 5) * 1.5 + 5) * 10) / 10)); }
    const per = a.per.concat(b.per.map(p => ({ ...p, i: p.i + 1 }))), ms = per.map(p => p.ms).sort((x, y) => y - x);
    const before = Math.max(call.ms - call.last, ...per.map(p => p.ms - p.last));
    return { per: per.map(p => p.i + ':' + p.ms + '/' + p.n).join(' '), call, have: have(), frames: 1 + b.frames, making: per.length, slowest: ms.slice(0, 4), median: ms.length ? ms[ms.length >> 1] : 0, before: +before.toFixed(2), last: per.length ? per[per.length - 1].i : -1, off: off.length ? Math.max(...off) : -1 }; }, [F, MSG, FRAMES]);
  console.log(JSON.stringify(r));
  assert.equal(r.have, 30, 'all 30 made');
  assert.ok(r.off >= 0 && r.off < 0.05, 'each where the newest message puts it: ' + r.off);
  assert.ok(r.last <= 40, 'all made within 40 frames: ' + r.last);
  // (one made takes 0.5 to 1 ms, now and then 2 to 10 with no memory cleared: a figure is made whole, so what a frame chose is
  // the time it spent before its last one began)
  assert.ok(r.before <= 2.2, 'neither the message nor any frame begins one past 2 ms spent making them: ' + r.before + ' ms before the last began (the message ' + r.call.ms + ' ms, ' + r.call.n + ' made; frames ' + JSON.stringify(r.slowest) + ')');
  assert.ok(r.median <= 2, 'about 2 ms a frame at most: the median frame making them ' + r.median + ' ms');
});

test('one that leaves before it is made is never made', { timeout: 120000 }, async () => {
  const r = await page.evaluate(([f, MSG, FRAMES]) => { const msg = eval(MSG), frames = eval(FRAMES), MP = realmstead.mp.MP, id0 = 9000101, ts = Math.round(performance.now());
    __E('applyMobs')(msg([f, id0, 10, 0]), [], ts);
    __E('applyMobs')([], [[id0 + 1, 0], [id0 + 3, 1], [id0 + 5, 0], [id0 + 7, 0], [id0 + 9, 1]], ts + 250);
    frames(40, () => false);
    const live = id => realmstead.mobs.some(m => m.pup && m.id === id && !m.dead);
    return { kept: [0, 2, 4, 6, 8].filter(i => MP.pups.has(id0 + i) && live(id0 + i)).length, gone: [1, 3, 5, 7, 9].filter(i => MP.pups.has(id0 + i) || live(id0 + i)).length }; }, [F, MSG, FRAMES]);
  console.log(JSON.stringify(r));
  assert.equal(r.kept, 5, 'the five still sent are made');
  assert.equal(r.gone, 0, 'the five gone are not');
});

test('no page errors', () => { assert.deepEqual(errors, []); });
