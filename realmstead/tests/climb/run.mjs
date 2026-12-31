// Plays the way up from nothing, as a player who does what the path asks, and prints when each reward came (minutes of play).
// Not a pass or fail test: a clock on the climb, to see where it stands still. 60 minutes of play take about 6 real ones.
// Run: serve a build, then   node tests/climb/run.mjs http://127.0.0.1:8125/ 4242 60 > /tmp/climb.txt
// OPEN=1 before it: the Town Square with open land, as a player has it (without it the old town that grew by itself).
// Two or three side by side at most (each page takes 1 to 2 GB). At its end: the longest waits between rewards.
import { readFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { launch, waitReady, sleep } from '../online/harness.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), [url, seed, mins] = [process.argv[2], +process.argv[3] || 4242, +process.argv[4] || 60];
const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
await ctx.addInitScript({ path: join(HERE, '..', 'init.js') });
await ctx.route(u => { const p = new URL(u).pathname; return p === '/' || p === '/index.html'; }, async rt => { // (a hand inside the page: __E evaluates in the game's own scope)
  const res = await rt.fetch(); let t = await res.text(); const i = t.lastIndexOf('requestAnimationFrame(frame);'); t = t.slice(0, i) + '\n;window.__E=s=>eval(s);\n' + t.slice(i);
  const h = res.headers(); delete h['content-length']; delete h['content-encoding']; await rt.fulfill({ status: 200, headers: h, body: t }); });
const page = await ctx.newPage(), at = [], errors = [];
page.on('pageerror', e => { errors.push(String(e)); console.log('PAGEERROR', String(e && e.stack || e).slice(0, 500)); });
page.on('console', m => { const s = m.text(); if (!s.startsWith('@')) return; const l = s.slice(1); console.log(l); const q = l.match(/^\s*([\d.]+)m (GOAL|STEP)\s+(\S+)/); if (q) at.push([+q[1], q[3]]); });
await page.goto(url, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
await page.evaluate(s => { window.__noDraw = true; document.getElementById('seed').value = s; document.getElementById('start').click(); }, seed);
for (let i = 0; i < 300; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && document.getElementById('loading').hidden))) break; await sleep(500); }
await page.evaluate(s => { for (let i = 0; i < 6000 && __E('INTRO.on'); i++) __pump(1, 33); return __E(s); }, readFileSync(join(HERE, 'bot.js'), 'utf8'));
// (OPEN=1: with the open land round one's own Town Square, as a player has it; the tests' pages keep the town that grew by itself)
if (process.env.OPEN) await page.evaluate(() => { __E('OWL').all = true; });
page.setDefaultTimeout(0); console.log('REPORT', JSON.stringify(await page.evaluate(m => CLIMB.run(m), mins)));
const gaps = at.map((a, i) => [+(a[0] - (i ? at[i - 1][0] : 0)).toFixed(1), i ? at[i - 1][1] : 'start', a[1], a[0]]).sort((a, b) => b[0] - a[0]);
console.log(at.length + ' rewards by minute ' + (at.length ? at[at.length - 1][0] : 0) + '; longest waits: ' + gaps.slice(0, 6).map(g => g[0] + ' min (' + g[1] + ' to ' + g[2] + ', till ' + g[3] + ')').join(', ') + (errors.length ? '; PAGE ERRORS ' + errors.length : ''));
await browser.close(); process.exit(0);
