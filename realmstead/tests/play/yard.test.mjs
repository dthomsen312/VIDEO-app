// What stands round a town (edits161, parts/yard.js; the owner on 27 December: "a lot of these things look very fake and plastic"): hay, carts,
// troughs, fences, churchyards, the lists and the yard where soldiers drill, tents, the windmill, statues. None of them is a bare drum, ball,
// cone or block any more; two lengths of fence share one post; a cart stands on its wheels and shafts; what stops you is where you see it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/yard.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { CUTS } from './cutfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = v => JSON.stringify(v);
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(CUTS);
  await page.evaluate(() => {
    const R = realmstead, Y = window.__Y = {}; R.INTRO.on = false;
    // every thing of a kind in the world, its parts where they stand
    Y.all = t => R.cities.flatMap(c => (c.outsk || []).filter(o => o.t === t).map(o => ({ o, c, d: __CW.out(o) })));
    Y.g = o => R.groundAt(o.x, o.z);
    Y.pts = (d, f) => { for (const p of d.parts) for (let i = 0; i < p.V.length; i += 3) f(p.V[i], p.V[i + 1], p.V[i + 2], p); };
  });
});
after(async () => { if (browser) await browser.close(); });

test('nothing round a town is a bare drum, ball, cone or block', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const G = __E('CGEO'), round = new Map([[G.cyl, 'cylinder'], [G.cyl8, 'cylinder'], [G.ball, 'ball'], [G.cone, 'cone']]), out = { n: 0, bad: {} };
    for (const c of realmstead.cities) for (const o of c.outsk || []) { if (['quay', 'bridge', 'wgate', 'bed', 'shed', 'woodpile', 'wbutt', 'barrels', 'tree'].includes(o.t)) continue; out.n++;
      for (const p of __CW.out(o).parts) { const w = round.get(p.g), s = w === 'cylinder' || w === 'cone' ? [p.s[0] * 2, p.s[1], p.s[2] * 2] : w === 'ball' ? p.s.map(v => v * 2) : p.s; if (w ? Math.max(...s) > 0.3 && Math.min(...s) > 0.03 : p.g === G.box && Math.min(...s) > 0.3) { const k = o.t + ': ' + (w || 'block'); out.bad[k] = (out.bad[k] || 0) + 1; } } }
    return out;
  });
  assert.ok(r.n > 150, 'things round the towns ' + r.n);
  assert.deepEqual(r.bad, {}, 'plain shapes, of ' + r.n + ' things');
});

test('two lengths of fence, of churchyard wall or of the barrier in the lists share one post', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const out = {}; for (const t of ['fence', 'tilt', 'gwall']) { const L = __Y.all(t), q = out[t] = { lengths: L.length, joints: 0, ends: 0, bad: [] }, E = [];
      for (const { o, d } of L) for (const e of [-1, 1]) E.push({ o, x: o.x + e * (o.L - 0.04) / 2 * Math.cos(o.ry), z: o.z - e * (o.L - 0.04) / 2 * Math.sin(o.ry) });
      // what stands upright there, slim and tall: one part of it, or a pillar
      const P = []; for (const { d } of L) for (const p of d.parts) { const b = p.bx, w = Math.max(b[3] - b[0], b[5] - b[2]); if (b[4] - b[1] > 0.95 && w < 0.75) P.push([(b[0] + b[3]) / 2, (b[2] + b[5]) / 2]); }
      const seen = []; for (const e of E) { if (seen.some(s => Math.hypot(s.x - e.x, s.z - e.z) < 0.6)) continue; seen.push(e); const M = E.filter(f => Math.hypot(f.x - e.x, f.z - e.z) < 0.6), turn = M.length < 2 || M.some(m => Math.abs(Math.sin(m.o.ry - e.o.ry)) > 0.3); if (M.length > 1) q.joints++; else q.ends++;
        const n = P.filter(p => Math.hypot(p[0] - e.x, p[1] - e.z) < 0.42).length, want = t === 'gwall' && !turn ? 0 : 1; if (n !== want && q.bad.length < 6) q.bad.push([+e.x.toFixed(1), +e.z.toFixed(1), n + ' posts, ' + want + ' wanted']); if (n !== want) q.n = (q.n || 0) + 1; } }
    return out;
  });
  for (const t of ['fence', 'gwall', 'tilt']) { assert.ok(r[t].joints > 3, t + ' joints ' + J(r[t])); assert.equal(r[t].n || 0, 0, t + ': ' + J(r[t])); }
});

test('a cart stands on its wheels and its shafts, and you see through its wheels', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const L = __Y.all('cart'), out = { n: L.length, bad: [], open: 0, looks: 0 };
    for (const { o, d } of L) { const c = Math.cos(o.ry), s = Math.sin(o.ry), low = [9, 9, 9], at = [];
      __Y.pts(d, (x, y, z) => { const dx = x - o.x, dz = z - o.z, lx = dx * c - dz * s, lz = dx * s + dz * c, k = lx > 1.6 ? 2 : lz > 0.55 ? 0 : lz < -0.55 ? 1 : -1; if (k < 0) return; const h = y - realmstead.groundAt(x, z); if (h < low[k]) low[k] = h; });
      if (low.some(v => v > 0.09 || v < -0.2)) { if (out.bad.length < 6) out.bad.push([Math.round(o.x), Math.round(o.z), low.map(v => +v.toFixed(2)).join(' ')]); out.k = (out.k || 0) + 1; }
      // a line through a wheel from the side, at half its radius: between two spokes it goes on to the other wheel, or past it
      const hub = [o.x + 0.12 * c, o.z - 0.12 * s], y = __Y.g(o) + 0.55; for (let q = 0; q < 24; q++) { const a = q / 24 * 6.283, lx = Math.cos(a) * 0.32, ly = Math.sin(a) * 0.32, wx = (z) => [hub[0] + lx * c + z * s, y + ly, hub[1] - lx * s + z * c], e = __CW.eye(d, wx(1.4), wx(0.62)); out.looks++; if (!e || e.t > 1.06) out.open++; } }
    return out;
  });
  assert.ok(r.n >= 8, 'carts ' + r.n);
  assert.equal(r.k || 0, 0, 'carts whose wheels or shafts are off the ground or deep in it (place; left, right, shafts): ' + J(r.bad));
  assert.ok(r.open > r.looks * 0.4, 'looks between the spokes ' + J({ open: r.open, looks: r.looks }));
});

test('hay, stones and pillars stand in their ground all round, on a slope too', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const out = { n: 0, bad: [] }; for (const t of ['hay', 'stone', 'tomb', 'gwall', 'fence', 'mill']) for (const { o, d } of __Y.all(t)) { out.n++; const M = new Array(8).fill(9); let cx = o.x, cz = o.z;
      if (t === 'fence') { let lo = 9; __Y.pts(d, (x, y, z) => { lo = Math.min(lo, y - realmstead.groundAt(x, z)); }); if (lo > 0.02 && d.parts.some(p => p.bx[4] - p.bx[1] > 0.9)) out.bad.push([t, Math.round(o.x), Math.round(o.z), +lo.toFixed(2)]); continue; }
      __Y.pts(d, (x, y, z) => { const k = Math.floor((Math.atan2(z - cz, x - cx) / 6.2832 + 1) * 8) % 8; if (Math.hypot(x - cx, z - cz) > 0.05) M[k] = Math.min(M[k], y - realmstead.groundAt(x, z)); }); const w = Math.max(...M.filter(v => v < 9)); if (w > 0.03 && out.bad.length < 10) out.bad.push([t, Math.round(o.x), Math.round(o.z), +w.toFixed(2)]); }
    return out;
  });
  assert.ok(r.n > 60, 'looked at ' + r.n);
  assert.deepEqual(r.bad, [], 'things with air under them (what, place, metres)');
});

test('what stops you round a town is where you see it', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, colHit = __E('colHit'), out = { n: 0, bad: {} };
    for (const c of R.cities) for (const o of c.outsk || []) { if (!['hay', 'cart', 'trough', 'butt', 'dummy', 'stone', 'tomb', 'tent', 'mill', 'stable', 'gwall', 'fence', 'yew', 'statue', 'scarecrow', 'stand', 'maypole', 'rack', 'quintain'].includes(o.t)) continue; const g = __Y.g(o), C = c.cols.filter(w => Math.hypot(w.x - o.x, w.z - o.z) < (w.r || Math.hypot(w.hx || 0, w.hz || 0)) + 8), d = __CW.out(o); if (!C.length) continue; out.n++; let far = 0;
      // the farthest it stands out of its bump between your knee and your chest (a cart's shafts and what hangs over you left out)
      __Y.pts(d, (x, y, z) => { const h = y - g; if (h < 0.35 || h > 1.3) return; if (o.t === 'cart') { const cs = Math.cos(o.ry), sn = Math.sin(o.ry), lx = (x - o.x) * cs - (z - o.z) * sn; if (lx > 1.2) return; } let k = 0; while (k < 1.2 && !C.some(w => colHit(w, x, z, k))) k += 0.05; if (k > far) far = k; });
      if (far > 0.4) out.bad[o.t] = Math.max(out.bad[o.t] || 0, +far.toFixed(2)); }
    return out;
  });
  assert.ok(r.n > 100, 'looked at ' + r.n);
  assert.deepEqual(r.bad, {}, 'metres a thing stands out of what stops you');
});

test('a bench is as high as you sit', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const L = __Y.all('bench'), out = { n: L.length, tops: new Set() }; for (const { o, d } of L) { const top = Math.max(...d.parts.map(p => p.bx[4])); out.tops.add(+(top - __Y.g(o)).toFixed(2)); } return { n: out.n, tops: [...out.tops] }; });
  assert.ok(r.n > 10, 'benches ' + r.n); assert.deepEqual(r.tops, [0.46], 'the height of their seats');
});

test('no page errors', () => { assert.deepEqual(errors, []); });
