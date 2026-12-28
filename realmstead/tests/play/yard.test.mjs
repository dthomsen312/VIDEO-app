// What stands round a town (edits161, parts/yard.js; the owner on 27 December: "a lot of these things look very fake and plastic"): hay, carts,
// troughs, fences, churchyards, the lists and the yard where soldiers drill, tents, the windmill, statues. None of them is a bare drum, ball,
// cone or block any more; two lengths of fence share one post; a cart stands on its wheels and shafts; what stops you is where you see it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/yard.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { CUTS } from './cutfind.mjs';
import { HELP } from './furnhelp.mjs';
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
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => { __pump(1); return !!(__E('CROWD').ok && __E('BEASTS').ready); })) break; await sleep(250); }   // (the statues are cut from the people and the animals)
  await page.evaluate(HELP); await page.evaluate(CUTS);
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
    const out = { n: 0, bad: [] }; for (const t of ['hay', 'stone', 'gwall', 'fence', 'mill', 'statue', 'stable', 'lych', 'quintain', 'dummy', 'butt', 'rack', 'tent', 'stand']) for (const { o, d } of __Y.all(t)) { out.n++; let low = 1e9, w = -9;
      __Y.pts(d, (x, y, z) => { if (y < low) low = y; }); if (['quintain', 'dummy', 'rack', 'fence', 'butt', 'tent', 'lych'].includes(t)) { w = 9; __Y.pts(d, (x, y, z) => { w = Math.min(w, y - realmstead.groundAt(x, z)); }); if (t === 'fence' && !d.parts.some(p => p.bx[4] - p.bx[1] > 0.9)) continue; }   // (these stand on feet: the lowest of them)
      else __Y.pts(d, (x, y, z) => { if (y < low + 0.05) w = Math.max(w, y - realmstead.groundAt(x, z)); }); if (w > 0.03 && out.bad.length < 10) out.bad.push([t, Math.round(o.x), Math.round(o.z), +w.toFixed(2)]); }
    return out;
  });
  assert.ok(r.n > 60, 'looked at ' + r.n);
  assert.deepEqual(r.bad, [], 'things with air under them (what, place, metres)');
});

test('what stops you round a town is where you see it', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, colHit = __E('colHit'), out = { n: 0, bad: {} };
    for (const c of R.cities) for (const o of c.outsk || []) { if (!['hay', 'cart', 'trough', 'butt', 'dummy', 'stone', 'tomb', 'tent', 'mill', 'stable', 'gwall', 'fence', 'yew', 'statue', 'scarecrow', 'stand', 'maypole', 'rack', 'quintain'].includes(o.t)) continue; const g = __Y.g(o), C = c.cols.filter(w => Math.hypot(w.x - o.x, w.z - o.z) < (w.r || Math.hypot(w.hx || 0, w.hz || 0)) + 8), d = __CW.out(o); if (!C.length) continue; out.n++; let far = 0;
      // the farthest it stands out of its bump between your knee and your chest (a cart's shafts, a scarecrow's arms and what hangs over you left out)
      __Y.pts(d, (x, y, z, p) => { const h = y - g; if (h < 0.35 || h > (o.t === 'scarecrow' ? 1.1 : 1.3)) return; if (o.t === 'cart') { const cs = Math.cos(o.ry), sn = Math.sin(o.ry), lx = (x - o.x) * cs - (z - o.z) * sn; if (lx > 1.2) return; } let k = 0; while (k < 1.2 && !C.some(w => colHit(w, x, z, k))) k += 0.05; if (k > far) { far = k; at = d.parts.indexOf(p) + ' at ' + h.toFixed(2); } });
      if (far > 0.4 && !(out.bad[o.t] && out.bad[o.t][0] >= far)) out.bad[o.t] = [+far.toFixed(2), 'part ' + at]; }
    return out;
  });
  assert.ok(r.n > 100, 'looked at ' + r.n);
  assert.deepEqual(r.bad, {}, 'metres a thing stands out of what stops you');
});

test('a bench is as high as you sit', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const L = __Y.all('bench'), out = { n: L.length, tops: new Set() }; for (const { o, d } of L) { const top = Math.max(...d.parts.map(p => p.bx[4])); out.tops.add(+(top - __Y.g(o)).toFixed(2)); } return { n: out.n, tops: [...out.tops] }; });
  assert.ok(r.n > 10, 'benches ' + r.n); assert.deepEqual(r.tops, [0.46], 'the height of their seats');
});

test('a statue is a figure cut in stone, on its foot; a town drawn before the figures came is drawn again', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const L = __Y.all('statue'), out = { n: L.length, kinds: {}, bad: [] };
    for (let k = 0; k < 8; k++) { const o = L[0].o, d = __CW.out({ ...o, k }), g = __Y.g(o), top = Math.max(...d.parts.map(p => p.bx[4])) - g, fig = d.parts.map(p => p.g.attributes.position.count).sort((a, b) => b - a)[0]; let foot = 9; for (const p of d.parts) if (p.g.attributes.position.count === fig) foot = p.bx[1] - g;
      out.kinds[k] = [fig, +top.toFixed(2), +foot.toFixed(2)]; if (k !== 5 && (fig < 900 || top < 3 || top > 6.6 || Math.abs(foot - 1.95) > 0.06)) out.bad.push(k); }
    // the art not there yet: blocks, and the town is down to be drawn again
    const C = __E('CROWD'), W = __E('YWAIT'), was = C.ok, c = L[0].c; W.clear(); C.ok = false; const old = __CW.out({ ...L[0].o, k: 0 }).parts.length; out.wait = W.has(c); C.ok = was; out.old = old;
    __townsAll(); const J = __E('meshJobs'); J.delete(c); __E('(()=>{ ywT=0; })()'); __E('statuesTick')(0.1); out.again = J.has(c) || !!c._mjob; out.left = W.size; __E('townStop')(c); __E('townNow')(c);
    return out;
  });
  assert.deepEqual(r.bad, [], 'statues that are no figure (corners, top, feet): ' + J(r.kinds));
  assert.ok(r.wait && r.old > 5 && r.again && r.left === 0, 'before the art has come ' + J([r.wait, r.old, r.again, r.left]));
});

test("the mill's sails turn, clear of its tower and of your head", { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    __townsAll(); __pump(3); __E('(()=>{ MILL.t=0; })()'); __pump(2); const M = __E('MILL'), L = __Y.all('mill'), out = { mills: L.length, on: M.on.size };
    if (!M.on.size) return out; const [o, G] = [...M.on][0], m = G.userData.sails, a = m.rotation.z; __pump(60, 16.7); out.turned = Math.abs(m.rotation.z - a); G.updateMatrixWorld(true);
    const P = m.geometry.attributes.position, v = new THREE.Vector3(); let low = 9, gap = 9; const cap = [[2.03, 7.05], [2.03, 7.27], [1.94, 7.56], [1.7, 8.02], [1.32, 8.55], [0.86, 9.05], [0.4, 9.42], [0.02, 9.6]]; for (let q = 0; q < 8; q++) { m.rotation.z = q * 0.19635; G.updateMatrixWorld(true); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); low = Math.min(low, v.y - realmstead.groundAt(v.x, v.z)); const y = v.y - __Y.g(o), r = Math.hypot(v.x - o.x, v.z - o.z); if (y < 7.05) gap = Math.min(gap, r - (y < 3 ? 2.09 - 0.0682 * (y - 0.8) : 1.94 - 0.0718 * (y - 3))); else if (Math.hypot(P.getX(i), P.getY(i)) > 0.6) { let R = 0; for (let j = 0; j + 1 < cap.length; j++) if (y >= cap[j][1] && y < cap[j + 1][1]) R = Math.max(cap[j][0], cap[j + 1][0]); gap = Math.min(gap, r - R); } } } out.low = +low.toFixed(2); out.gap = +gap.toFixed(2);
    return out;
  });
  assert.ok(r.mills > 0 && r.on === r.mills, 'mills with sails ' + J(r)); assert.ok(r.turned > 0.2, 'turned in a second ' + J(r)); assert.ok(r.low > 1.5, 'lowest reach over the ground ' + J(r)); assert.ok(r.gap > 0.08, 'clear of the tower and its cap ' + J(r));
});

test('low things near you cast a shadow; far off they cast none', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, { o, c } = __Y.all('cart')[0]; const out = {}, go = d => { P.x = o.x + d; P.z = o.z + 1.5; P.y = R.groundAt(P.x, P.z) + 0.1; P.vx = P.vy = P.vz = 0; Object.assign(P, { peakY: P.y, lpx: undefined }); Object.assign(R.cam, { dist: 6, pitch: 0.3 }); __pump(60, 16.7); };
    const mesh = () => { let best = null, bd = 1e9; const cx = o.cx === undefined ? o.x : o.cx, cz = o.cz === undefined ? o.z : o.cz; for (const m of c.mesh.children) if (m.userData.key[0] === 'y') { const d = Math.hypot(m.userData.cx - cx, m.userData.cz - cz); if (d < bd) { bd = d; best = m; } } return best; };
    go(2); __townsAll(); const m = mesh(); out.has = !!m; if (!m) return out; __pump(60, 16.7); const now = mesh(); out.near = [now.visible, now.castShadow]; go(100); out.far = [mesh().castShadow]; return out;
  });
  assert.ok(r.has, 'low things have squares of their own'); assert.deepEqual(r.near, [true, true], 'near'); assert.deepEqual(r.far, [false], 'a hundred metres off');
});

test("fruit hangs in its own tree's crown", { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const out = { trees: 0, fruit: 0, off: 0, bad: [] }, v = new THREE.Vector3(), M = new THREE.Matrix4(), GEO = __E('GEO');
    for (const c of realmstead.cities) { const L = (c.outsk || []).filter(o => o.t === 'tree'); if (!L.length) continue; const T = __E('townTrees')(c);
      for (const o of L) { let i = -1; for (let j = 0; j < T.n; j++) if (T.K[j][1] && Math.hypot(T.M[j * 16 + 12] - o.x, T.M[j * 16 + 14] - o.z) < 0.02) i = j; if (i < 0) continue; out.trees++; M.fromArray(T.M, i * 16); const A = GEO[T.K[i][0]].attributes.position, C = []; for (let k = 0; k < A.count; k++) { v.fromBufferAttribute(A, k).applyMatrix4(M); C.push([v.x - o.x, v.y, v.z - o.z]); }
        for (const p of __CW.out(o).parts) { const b = p.bx, x = (b[0] + b[3]) / 2 - o.x, y = (b[1] + b[4]) / 2, z = (b[2] + b[5]) / 2 - o.z, r = Math.hypot(x, z); out.fruit++; let R = 0; for (const q of C) if (Math.abs(q[1] - y) < 0.3) { const l = Math.hypot(q[0], q[2]); if ((q[0] * x + q[2] * z) > 0.8 * l * r && l > R) R = l; } if (r > R + 0.07) { out.off++; if (out.bad.length < 6) out.bad.push([Math.round(o.x), Math.round(o.z), +r.toFixed(2), +R.toFixed(2)]); } } } }
    return out;
  });
  assert.ok(r.trees > 40 && r.fruit > 200, 'fruit trees ' + J(r)); assert.ok(r.off < r.fruit * 0.02, 'fruit outside its crown (tree, how far out, the crown there) ' + J(r));
});

test('things no town of this world has are whole too: a maypole, a chest tomb', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const { o } = __Y.all('stone')[0], g = __Y.g(o), out = {}; for (const [t, x] of [['maypole', {}], ['tomb', { hx: 1.2, hz: 0.6 }]]) { const d = __CW.out({ t, x: o.x, z: o.z, ry: 0.3, k: 0, cx: o.cx, cz: o.cz, ...x }), b = d.parts.reduce((m, p) => [0, 1, 2].map(i => Math.min(m[i], p.bx[i])).concat([3, 4, 5].map(i => Math.max(m[i], p.bx[i]))), [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); const G = __E('CGEO'); out[t] = { parts: d.parts.length, low: +(b[1] - g).toFixed(2), top: +(b[4] - g).toFixed(2), wide: +Math.max(b[3] - b[0], b[5] - b[2]).toFixed(2), plain: d.parts.filter(p => p.g === G.box || p.g === G.cyl || p.g === G.cyl8 || p.g === G.cone).length }; } return out; });
  assert.ok(r.maypole.parts > 5 && r.maypole.low < 0 && r.maypole.top > 6.9 && r.maypole.top < 7.6 && r.maypole.plain === 0, 'maypole ' + J(r.maypole)); assert.ok(r.tomb.parts > 1 && r.tomb.low < 0 && r.tomb.top > 0.7 && r.tomb.top < 1.4 && r.tomb.plain === 0, 'tomb ' + J(r.tomb));
});

test('standing by any of it, or under its roof, you never look through the back of anything', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, F = __F, out = { bad: [], n: {} }, seen = {}, push = E('pushOut');
    for (const c of R.cities) for (const q of c.outsk || []) { const k = q.t + (q.k ? ' ' + q.k : ''); if ((seen[k] = (seen[k] || 0) + 1) > 2 || ['tree', 'bed', 'quay', 'bridge'].includes(q.t)) continue;   // (nobody stands inside a quay)
      const o = __CW.out(q), T = { v: [], c: [] }, eyes = [];
      for (const p of o.parts) for (let i = 0; i < p.V.length; i += 9) { for (let j = 0; j < 9; j += 3) T.v.push(p.V[i + j] - q.x, p.V[i + j + 1], p.V[i + j + 2] - q.z); T.c.push(p.c); }
      const hx = Math.max(q.x - o.bx[0], o.bx[3] - q.x) + 0.9, hz = Math.max(q.z - o.bx[2], o.bx[5] - q.z) + 0.9, sx = Math.max(0.9, hx / 6), sz = Math.max(0.9, hz / 6);
      for (let a = -hx; a <= hx; a += sx) for (let b = -hz; b <= hz; b += sz) { const x = q.x + a, z = q.z + b, y = R.floorAt(x, R.groundAt(x, z) + 0.6, z), e = { x, z, r: 0.42, y0: y }; push(e, 2); if (Math.hypot(e.x - x, e.z - z) < 0.05) eyes.push([a, y + 1.66, b]); }
      out.n[k] = eyes.length; const f = F.behind(T, eyes, 140); for (const m in f) if (f[m].n > 2) out.bad.push(k + ' at ' + q.x.toFixed(0) + ',' + q.z.toFixed(0) + ': ' + m + ', ' + f[m].n + ' looks, from ' + f[m].eye + ' at ' + f[m].at + ' turned ' + (q.ry || 0).toFixed(1)); }
    return out; });
  console.log(J(r.n)); assert.deepEqual(r.bad, []);
});

test('no page errors', () => { assert.deepEqual(errors, []); });
