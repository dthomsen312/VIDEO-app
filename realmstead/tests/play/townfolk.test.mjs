// A town's folk made a few a frame as you come near (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy ... It needs to play smooth as possible"). Townsfolk appear as you come within a town's reach and 95 m (`cityTick`, every
// 1.5 s, on every page), and all of them were made in that one frame (`spawnFolk`: up to 52 in a capital and four guards, each a
// whole jointed figure, `makeCitizen`, about 0.7 ms).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/townfolk.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// pumps frames one at a time until done() or n frames; the ms spent making townsfolk in each frame that made any, and the last
// one's (a figure is made whole, so what a frame chose to spend is its time before its last one began)
const FRAMES = `(n, done) => { const per = []; let i = 0; for (; i < n; i++) { window.__cz.ms = 0; const k = window.__cz.made.length; __pump(1, 16.7);
  if (window.__cz.made.length > k) per.push({ i, ms: +window.__cz.ms.toFixed(2), n: window.__cz.made.length - k, last: +window.__cz.made[window.__cz.made.length - 1].ms.toFixed(2) }); if (done()) break; } return { per, frames: i + 1 }; }`;
const stats = per => { const ms = per.map(p => p.ms).sort((a, b) => b - a); return { slowest: ms.slice(0, 4), median: ms.length ? ms[ms.length >> 1] : 0, before: per.length ? +Math.max(...per.map(p => p.ms - p.last)).toFixed(2) : 0, making: per.length, first: per.length ? per[0].i : -1, last: per.length ? per[per.length - 1].i : -1 }; };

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
  await page.evaluate(() => { realmstead.INTRO && (realmstead.INTRO.on = false); __pump(5); __E('armWarm')();   // (their gear, made behind the loading card in play; pictures are off here)
    window.__cz = { ms: 0, made: [] };
    __E('makeCitizen=(f=>function(c,job,fac,x,z,home){ const t=performance.now(), m=f.apply(this,arguments), d=performance.now()-t; window.__cz.ms+=d; window.__cz.made.push({ c, job, home, m, ms: d }); return m; })(makeCitizen)'); });
});
after(async () => { if (browser) await browser.close(); });

// the town with the most folk whose realm stands; the player set far from it until its folk are gone
const SETUP = `(most = 99) => { const R = realmstead, P = R.player;
  const C = R.cities.filter(c => c.K.folk <= most && c.t && c.t.fac && !R.factions.find(f => f.id === c.t.fac).fallen && c.houses.some(h => h.kind === 'house') && c.nodes.length).sort((a, b) => b.K.folk - a.K.folk);
  const c = C[0]; if (!c) return null;
  P.x = c.x + c.R + 400; P.z = c.z; P.y = R.groundAt(P.x, P.z) + 0.2; __pump(100, 16.7);
  window.__town = c; return { name: R.townName(c), folk: c.K.folk, guards: Math.min(4, c.guardPosts.length) + __E('drillers27')(c).length, keeper: c.houses.some(h => h.shop === 'tavern' && h.fl === 2) ? 1 : 0, R: c.R, spawned: !!c.spawned, have: c.folk.filter(m => !m.dead).length }; }`;
const NEAR = `(off) => { const R = realmstead, P = R.player, c = window.__town; window.__cz.made = [];
  P.x = c.x + (off === undefined ? c.R + 80 : off); P.z = c.z; P.y = R.groundAt(P.x, P.z) + 0.2; R.setTime(0.25); }`;   // noon: (0.25*24+6)%24 = 12h

test('a town\'s folk are made a few a frame as you come near, the same trades and homes in the same order as made at once', { timeout: 240000 }, async () => {
  const c0 = await page.evaluate(`(${SETUP})(25)`);   // (a town that holds everybody; of a great one's many those near you: the next check)
  assert.ok(c0, 'a town with folk');
  assert.equal(c0.have, 0, 'no folk while you are far');
  await page.evaluate(`(${NEAR})()`);
  const want = c0.folk + c0.guards + c0.keeper;   // (and the one behind the tavern's bar, last of all: edits169)
  const r = await page.evaluate(`(${FRAMES})(400, () => window.__cz.made.filter(s => s.c === window.__town).length >= ${want} && !window.__town.folkQ)`);
  const out = await page.evaluate(() => { const c = window.__town, mine = window.__cz.made.filter(s => s.c === c), J = __E('folkJobs')(c), homes = c.houses.filter(h => h.kind === 'house'), L = __E('typeof dayNames') === 'function' ? __E('dayNames')(c).L : null;   // (edits202: each lives where dayNames has them)
    const n = c.K.folk, K = c.houses.some(h => h.shop === 'tavern' && h.fl === 2) ? mine.length - 1 : -1, jobsOk = mine.every((s, i) => i < n ? s.job === J[i % J.length] : s.job === (i === K ? 'keeper' : 'guard')), homesOk = mine.every((s, i) => i < n ? s.home === (L ? L[i].home : homes[(i * 5) % homes.length]) : s.home === null || !!s.m.st27);
    return { made: mine.length, live: c.folk.filter(m => !m.dead).length, jobsOk, homesOk, jobs: mine.slice(0, 6).map(s => s.job) }; });
  const st = stats(r.per);
  console.log(JSON.stringify({ ...c0, ...st, ...out, frames: r.frames }));
  assert.equal(out.made, want, 'all ' + want + ' made');
  assert.equal(out.live, want, 'all in the town\'s folk');
  assert.ok(out.jobsOk, 'their trades in the order made at once: ' + JSON.stringify(out.jobs));
  assert.ok(out.homesOk, 'their homes in the order made at once');
  assert.ok(st.last - st.first <= 80, 'all made within 80 frames of the first: ' + JSON.stringify(st));
  // (one made takes about 0.7 ms, now and then several: each is made whole)
  assert.ok(st.before <= 2.2, 'no frame begins one past 2 ms spent making townsfolk: ' + st.before + ' ms before the last began (frames ' + JSON.stringify(st.slowest) + ')');
  assert.ok(st.median <= 2, 'about 2 ms a frame at most: the median frame making them ' + st.median + ' ms');
});

test('of a great town’s many people those near you are made a few a frame, each with the trade and home their name has', { timeout: 240000 }, async () => {
  const c0 = await page.evaluate(`(${SETUP})()`); assert.ok(c0 && c0.folk >= 26, 'a great town'); assert.equal(c0.have, 0, 'no folk while you are far');
  await page.evaluate(`(${NEAR})(40)`);
  const r = await page.evaluate(`(${FRAMES})(400, () => { const c = window.__town, max = __E('typeof folkMax') === 'function' ? __E('folkMax')(c) : c.K.folk; return !c.folkQ && c.folk.filter(m => !m.dead && m.nm && !m.st27).length >= max * 0.9; })`);
  const out = await page.evaluate(() => { const c = window.__town, L = __E('dayNames')(c).L, mine = window.__cz.made.filter(s => s.c === c && s.m.nm && !s.m.st27 && !s.m.kp); return { made: mine.length, right: mine.every(s => { const q = L.find(q => q.i === s.m.nm.i); return q && q.job === s.job && q.home === s.home; }), once: new Set(mine.map(s => s.m.nm.i)).size === mine.length }; });
  const st = stats(r.per); console.log(JSON.stringify({ ...c0, ...st, ...out, frames: r.frames }));
  assert.ok(out.made >= 40, 'made: ' + out.made); assert.ok(out.right && out.once, 'each once, with their own trade and home: ' + JSON.stringify(out));
  assert.ok(st.before <= 2.2, 'no frame begins one past 2 ms spent making townsfolk: ' + st.before + ' ms before the last began (frames ' + JSON.stringify(st.slowest) + ')');
  assert.ok(st.median <= 2, 'about 2 ms a frame at most: the median frame making them ' + st.median + ' ms');
});

test('leaving a town before its folk are all made makes no more and leaves none of them behind', { timeout: 240000 }, async () => {
  const c0 = await page.evaluate(`(${SETUP})()`);
  assert.equal(c0.have, 0, 'no folk while you are far');
  await page.evaluate(`(${NEAR})()`);
  // until the first of them is made, then four frames more, then far off again
  await page.evaluate(`(${FRAMES})(200, () => window.__cz.made.some(s => s.c === window.__town))`);
  await page.evaluate(`(${FRAMES})(4, () => false)`);
  const r = await page.evaluate(`(() => { const R = realmstead, P = R.player, c = window.__town;
    P.x = c.x + c.R + 400; P.z = c.z; P.y = R.groundAt(P.x, P.z) + 0.2; const k = window.__cz.made.filter(s => s.c === c).length;
    (${FRAMES})(150, () => false);
    return { before: k, after: window.__cz.made.filter(s => s.c === c).length, live: R.mobs.filter(m => m.kind === 'citizen' && m.city === c && !m.dead).length, folk: c.folk.filter(m => !m.dead).length }; })()`);
  console.log(JSON.stringify(r));
  assert.equal(r.after, r.before, 'none made once you are out of its reach: ' + JSON.stringify(r));
  assert.equal(r.live, 0, 'none of its folk left alive: ' + JSON.stringify(r));
  assert.equal(r.folk, 0, 'its folk list empty');
});

test('no page errors', () => { assert.deepEqual(errors, []); });
