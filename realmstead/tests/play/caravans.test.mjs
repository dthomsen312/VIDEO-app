// Caravans (edits191; the owner, 29 December: "I also want you to find a better way for the caravans on the horses. They look stupid and I don't want the caravans to
// go off mountain tops. They'll be traveling between cities or through cities to go to other places or towns where they are giving merchandise ...").
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/caravans.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = v => JSON.stringify(v), T = { timeout: 240000 };
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await chromium.launch({ args: ARGS }); const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  // every road laid; and hands for the checks: C.wipe (no caravan or traveller left), C.gone (what is new since)
  await page.evaluate(() => { const E = __E, R = realmstead, C = window.C = {}; let k = 0; R.INTRO.on = false; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50);
    C.wipe = () => { for (const m of R.mobs) if (m.kind === 'caravan' || m.traffic || m.role === 'escort') { m.dead = true; R.scene.remove(m.rig.g); } for (let i = R.mobs.length - 1; i >= 0; i--) if (R.mobs[i].dead) R.mobs.splice(i, 1); };
    C.stand = (x, z) => Object.assign(R.player, { x, z, y: R.groundAt(x, z) + 0.1, peakY: R.groundAt(x, z), vx: 0, vy: 0, vz: 0, lpx: undefined, hp: 100, food: 100, warm: 100 });
    // how far a place is from the nearest road between towns
    C.off = (x, z) => { let b = 1e9; if (R.cityOf(x, z, 14)) return 0; for (const r of E('roads')) if (!r.mtn) for (const p of r.pts) b = Math.min(b, Math.hypot(p[0] - x, p[1] - z)); return b; };
    k = 0; while (E('typeof wagTrips') === 'function' && !(E('wagTrips')(50) && E('wagJobs')(50)) && k++ < 900); });
});
after(async () => { if (browser) await browser.close(); });

test('no caravan and no traveller is ever sent up a mountain path', T, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, out = { paths: 0, sent: 0, up: [] };
    for (const q of E('roads').filter(r => r.mtn)) { out.paths++; const p = q.pts[q.pts.length >> 1]; C.stand(p[0], p[1]); C.wipe();
      for (let i = 0; i < 25; i++) { const n = R.mobs.length; E('spawnTraffic')({ x: p[0], z: p[1] }); for (const m of R.mobs.slice(n)) { if (!m.route || !m.trafficLead) continue; out.sent++; if (m.route.some(o => C.off(o[0], o[1]) > 6)) out.up.push(m.kind + ' to ' + Math.round(Math.max(...m.route.map(o => R.groundAt(o[0], o[1])))) + ' m'); } C.wipe(); } }
    return out; });
  assert.ok(r.paths > 5, 'mountain paths in this world: ' + r.paths); assert.ok(r.sent > 20, 'parties sent out near them: ' + r.sent); assert.equal(r.up.length, 0, r.up.length + ' of ' + r.sent + ' went up a mountain: ' + J(r.up.slice(0, 6)));
});

test('nothing broke on the way', T, () => { assert.deepEqual(errors, []); });
