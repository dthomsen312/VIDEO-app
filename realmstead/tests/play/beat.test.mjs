// (edits218) A browser that shows only thirty pictures a second. The owner's reports of 31 December, 02:03 to 02:13: 900 frames in every half minute, each 33.3 ms (the quickest
// 32.2, the longest 34), the game's own work at 8 to 12 ms: a battery saver. The chooser took it for a card that is too slow, put the card's clock away as one that tells nonsense
// and drew ten minutes at the second smallest size, to no use at all.
// The chooser is played frame by frame, as in quality.test: a card like the owner's (it slows down when it has little to do), a browser that gives a picture every sixtieth of a
// second, or every thirtieth while `cap(t)` says so. A frame in which nothing is drawn (`QUAL.hush`) costs the card nothing.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = readFileSync(new globalThis.URL('../init.js', import.meta.url), 'utf8');
const J = JSON.stringify;
let browser, page; const errors = [];
before(async () => {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 902 }, deviceScaleFactor: 1.8 }); await ctx.addInitScript(INIT); page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  await page.route('**/index.html*', r => r.continue());
  await page.route(u => new globalThis.URL(u).pathname === '/', async r => { const a = await r.fetch(), b = (await a.text()).replace('window.realmstead={', 'window.__E=c=>eval(c); window.realmstead={'); await r.fulfill({ response: a, body: b }); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(window.realmstead && (!realmstead.ART || realmstead.ART.ready)))) break; await new Promise(r => setTimeout(r, 500)); }
  await page.evaluate(() => { document.getElementById('seed').value = '4242'; window.__noDraw = true; document.getElementById('start').click(); });
  for (let k = 0; k < 60; k++) { await page.evaluate(() => window.__pump(20, 33)); if (await page.evaluate(() => !document.getElementById('hud').hidden && !!realmstead.player)) break; }
  await page.evaluate(() => {
    let sh = false; const tell = ms => { sh = !sh; realmstead.clkTake(ms * (sh ? 1.1 : 0.9), sh); };
    // secs of play. X(pixel ratio): what a picture takes the card at full speed, ms; own(t): the game's own work; cap(t): does the browser give thirty a second now?
    window.__play = (secs, X, own, from, o = {}) => { const R = realmstead, Q = R.QUAL, C = R.CLK, V = 1000 / 60, S = o.even ? [1] : [0.31, 0.41, 0.56, 0.72, 0.88, 1], g = new Function('pr', 't', 'return ' + X), w0 = new Function('t', 'return ' + own), cap = new Function('t', 'return ' + (o.cap || 'false'));
      if (Q.V) __E('qualBeatSet')(V); C.on = o.clock !== false; C.seen = 6; C.shK = 0.5; Q.lvl = from; Q.base = o.base === undefined ? -1 : o.base; Q.clock = Q.block = Q.fail = Q.easy = Q.chk = Q.okG = Q.odd = 0; Q.wait = 6; Q.no = []; Q.S.length = 0; Q.tw = 0; Q.pbAt = 0; Q.asks = 1; R.applyQuality();
      let t = 0, n = 0, s = 2463534242, sp = 0, top = 0, held = 0, was = Q.lvl, wv = 0, late = 0, ln = 0; const at = {}, steps = [], beats = [], u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967295 * 2 - 1; };
      while (t < secs * 1000) { const T = t / 1000, B = cap(T) ? 2 * V : V, still = Q.hush > 0, x = still ? 0 : g(R.POST.pr, T) * (1 + 0.1 * u()), y = x / S[sp], w = w0(T) * (1 + 0.2 * u()), d = Math.ceil(Math.max(y, w + 1.5) / B - 1e-9) * B;
        if (still) held++; top = Math.max(top, x); if (++n % 6 === 0) { while (sp < S.length - 1 && top / S[sp] > 0.95 * B) sp++; while (sp > 0 && top / S[sp - 1] < 0.85 * B) sp--; top = 0; }
        if (n % 20 === 0 && C.on && !still) tell(y * 1.3); if (o.move) realmstead.cam.yaw += 0.02;
        R.qualityTick(d + 0.9 * u(), w, still ? 0 : Math.min(w, 2)); t += d; at[Q.lvl] = (at[Q.lvl] || 0) + d; if (T > (o.after || 0)) { ln++; if (d > 1.5 * B) late++; }
        if (Q.lvl !== was) { steps.push([Math.round(T), was, Q.lvl]); was = Q.lvl; } const v = Math.round(Q.V || 0); if (v !== wv) { beats.push([+T.toFixed(1), v]); wv = v; } }
      for (const k in at) at[k] = +(at[k] / t).toFixed(3); return { lvl: Q.lvl, at, steps, beats, held, late: +(late / Math.max(1, ln)).toFixed(4), clock: C.on, kept: localStorage.getItem('realmstead.qual7') }; };
  });
});
after(async () => { await browser?.close(); });
const play = (...a) => page.evaluate(a => __play(...a), a);
const M1 = '2+14*pr*pr';   // 5.7 ms at the smallest size, 11.7 at the fourth, 17.4 at the third, 33.5 at the first

test('thirty pictures a second for want of more is known within five seconds, and the picture is not made smaller for it', async () => {
  const r = await play(120, M1, '9', 3, { base: 3, cap: 'true' }); console.log(J(r));
  const b = r.beats.find(q => q[1] === 33); assert.ok(b && b[0] <= 5, 'known: ' + J(r.beats)); assert.equal(r.beats[r.beats.length - 1][1], 33, 'and held to');
  assert.ok(r.steps.every(q => q[2] <= 3), 'never smaller than it was: ' + J(r.steps)); assert.ok(r.held <= 18, 'a tenth of a second without a new picture, then one each half minute: ' + r.held);
});

test('it is a size sharper then, for the time each picture has, and no more than one', async () => {
  const r = await play(120, M1, '9', 3, { base: 3, cap: 'true' }); assert.equal(r.lvl, 2, J(r)); assert.ok((r.at[2] || 0) > 0.7, J(r.at)); assert.ok(!r.at[0] && !r.at[1], 'the card stays cool: ' + J(r.at)); assert.ok(r.late < 0.01, 'and none comes late: ' + r.late);
  assert.ok(r.clock, 'the card’s clock is believed'); assert.ok(!r.kept || +r.kept.split(',')[0] >= 3, 'a size found so is not remembered for the next visit: ' + r.kept);
});

test('sunk before it was known, the picture is back at its size at once', async () => {
  // the first ten seconds the player turns about and the game’s own work is long: the question is put off
  const r = await play(60, M1, 't<12?16:9', 3, { base: 3, cap: 'true', clock: false }); console.log(J(r)); assert.ok(r.lvl <= 3, J(r)); assert.ok((r.at[4] || 0) + (r.at[5] || 0) + (r.at[6] || 0) < 0.12, J(r.at));
});

test('nothing known of the card yet: the size stays near the one the visit began with', async () => {
  const r = await play(60, M1, '9', 4, { cap: 'true', clock: false }); console.log(J(r)); assert.ok(r.beats.some(q => q[1] === 33), J(r.beats)); assert.ok(!r.at[0] && !r.at[1] && !r.at[2], 'not three sizes sharper at a blow: ' + J(r)); assert.ok(r.lvl === 3 || r.lvl === 4, J(r));
});

test('when sixty come again (the charger is in) it is known within forty seconds of standing still, and they come in time', async () => {
  const r = await play(200, M1, '9', 3, { base: 3, cap: 't<80', after: 125 }); console.log(J(r));
  const k = r.beats.map(q => q[1]).lastIndexOf(17), b = r.beats[k]; assert.ok(k > 0 && k === r.beats.length - 1 && b[0] >= 80 && b[0] <= 120, 'known: ' + J(r.beats)); assert.ok(r.late < 0.03, 'in time: ' + r.late); assert.ok(r.lvl >= 2 && r.lvl <= 4, 'at a size for sixty: ' + J(r));
});

test('a card too slow for sixty is not taken for such a browser, whatever its size: the picture is made smaller, as ever', async () => {
  // every frame takes two sixtieths, as evenly as with a battery saver: at any size (a card that cannot), and at all but the small ones (one that can)
  const a = await play(90, '19+6*pr*pr', '8', 3, { base: 3, even: true }), b = await play(90, '8+13*pr*pr', '8', 2, { base: 2, even: true, clock: false }); console.log(J(a)); console.log(J(b));
  for (const r of [a, b]) { assert.ok(!r.beats.some(q => q[1] === 33), 'not taken for one: ' + J(r.beats)); assert.ok(r.held <= 12, 'hardly a frame lost to the question: ' + r.held); }
  assert.ok(b.lvl >= 4, 'smaller until it is in time: ' + J(b)); assert.ok((b.at[2] || 0) < 0.15, J(b.at));
});

test('while the question is put nothing is drawn, the world goes on, and the picture stands', async () => {
  const r = await page.evaluate(() => { const E = __E, Q = realmstead.QUAL, P = realmstead.player; let n = 0; const f = E('renderFrame'); window.__cnt = () => { n++; }; E('renderFrame=(a,b)=>{ window.__cnt(); }'); window.__noDraw = false; const go = () => { n = 0; const t = realmstead.time; window.__pump(1, 33); return [n, realmstead.time > t]; };
    const out = { on: go() }; Q.hush = 1; out.off = go(); Q.hush = 0; out.again = go(); const m = document.getElementById('mapview'); Q.hush = 1; m.hidden = false; realmstead.qualityTick(17, 5, 2); m.hidden = true; out.map = Q.hush; Q.hush = 1; realmstead.qualityTick(900, 5, 2); out.long = Q.hush; window.__f = f; E('renderFrame=window.__f'); window.__noDraw = true; return out; });
  console.log(J(r)); assert.deepEqual(r, { on: [1, true], off: [0, true], again: [1, true], map: 0, long: 0 }, 'and the question is dropped when a page opens or a frame hangs');
});

test('the land, towns and walls are made in the time there is: as much a second at thirty as at sixty', async () => {
  const r = await page.evaluate(() => { const E = __E, Q = realmstead.QUAL, J = E('JOB'); window.__noDraw = false; const at = V => { E('qualBeatSet')(V); J.t0 = performance.now(); J.end = 0; J.after = 4; return E('jobMs')(6, 0); }; const a = at(1000 / 60), b = at(1000 / 30); E('qualBeatSet')(1000 / 60); window.__noDraw = true; return { a: +a.toFixed(2), b: +b.toFixed(2) }; });
  console.log(J(r)); assert.ok(r.a > 5 && r.a <= 6, J(r)); assert.ok(r.b > 9.5 && r.b <= 12, J(r));
});

test('what has moved on fades from the picture as quickly as at sixty', async () => {
  // the share each new picture has in the gathered one: at thirty a second it is half as many pictures that have to clear the old
  const r = await page.evaluate(() => { const E = __E, k = V => { E('qualBeatSet')(V); window.__noDraw = false; const o = []; const c = E('camera'); for (let i = 0; i < 3; i++) { c.rotation.y += 0.05; c.updateMatrixWorld(); E('renderFrame')(1, 0); o.push(E('fxTAA').uniforms.k.value); } window.__noDraw = true; return +o[2].toFixed(3); }; const a = k(1000 / 60), b = k(1000 / 30); E('qualBeatSet')(1000 / 60); return { a, b }; });
  console.log(J(r)); assert.equal(r.a, 0.2); assert.ok(r.b >= 0.3 && r.b <= 0.36, J(r));
});

test('the pause menu says so, and the frame reports tell of it', async () => {
  const r = await page.evaluate(() => { const E = __E, show = () => { E('pauseBeat')(); const e = document.getElementById('beat'); return e && !e.hidden ? e.textContent : ''; }; const out = {}; E('qualBeatSet')(1000 / 30); out.thirty = show(); E('qualBeatSet')(1000 / 60); out.sixty = show(); return out; });
  console.log(J(r)); assert.match(r.thirty, /Battery saver.*30 pictures a second/); assert.equal(r.sixty, ''); assert.deepEqual(errors, []);
});
