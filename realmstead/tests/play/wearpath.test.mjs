// Ways worn by feet (edits222; the owner, 31 December: "Pathways should form naturally in the land"): where people walk again and
// again earth shows through the grass, a narrow soft-edged way; a few walks leave nothing much, three days unused it is grass again;
// people's ways draw together on it; it is kept in a save and told to friends; counting sixty walkers' steps costs next to nothing.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/wearpath.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = x => JSON.stringify(x), T = { timeout: 280000 };
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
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
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, P = R.player, N = window.__N = {}, wait = ms => new Promise(r => setTimeout(r, ms)); __pump(5); R.INTRO.on = false;
    // a level meadow near the start, with no road, home or tree on it; you stand beside it, in clear weather, by day
    N.x = -94.2; N.z = -576.9; N.at = (u, v) => [N.x + u, N.z + v];
    N.hold = () => { const x = N.x + 4, z = N.z + 13; Object.assign(P, { x, z, y: E('floorAt')(x, R.groundAt(x, z) + 1, z) + 0.02, vx: 0, vy: 0, vz: 0, hp: 100, food: 90, warm: 100 }); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; };
    // (no beast or robber about: whoever is chased runs all over the meadow)
    N.calm = () => { for (const b of E('mobs')) if (!b.dead && !b.wayTest && Math.abs(b.x - N.x) < 130 && Math.abs(b.z - N.z) < 130 && b.kind !== 'villager' && b.kind !== 'citizen') { b.dead = true; if (b.rig && b.rig.g) E('scene').remove(b.rig.g); } };
    N.step = async sec => { for (let s = 0; s < sec; s += 1) { N.hold(); N.calm(); R.step(20, 1 / 20); if (s % 20 === 0) await wait(0); } };
    N.fresh = () => { if (E('typeof TROD') !== 'undefined') E('trodReset')(); for (const m of E('mobs')) if (m.wayTest) m.dead = true; };
    // `n` walks in all between the places of a round, by people of the game's own who are sent along it (`who` of them, one setting out after the other)
    N.walk = async (rounds, who, laps, o = {}) => { const L = []; for (let i = 0; i < who; i++) { const pts = rounds[i % rounds.length], k0 = (i / rounds.length | 0) % pts.length, route = [], w = ((i * 0.618) % 1 - 0.5) * 0.5, at = k => [pts[(k0 + k) % pts.length][0], pts[(k0 + k) % pts.length][1] + w]; for (let k = 1; k <= laps; k++) route.push(at(k)); const m = R.spawnUnit('villager', P.fac || R.factions[0].id, ...at(0), 'traveler'); m.wayTest = 1; m.route = route; m.idx = 0; m.lane = 0; L.push(m); await N.step(o.gap || 1.7); } for (let t = 0; t < 400 && L.some(m => !m.dead); t += 4) await N.step(4); return L.filter(m => !m.dead).length; };
    N.raw = (u, v) => E('typeof trodRaw') === 'undefined' ? 0 : E('trodRaw')(N.x + u, N.z + v);
    // the ground itself, seen from straight above, without what grows on it: a sheet of the game's own ground laid at that place, `ppm` dots a metre
    N.sheet = (u, v, W, H, ppm = 40, wear) => { const T = THREE, g = new T.PlaneGeometry(W, H), n = 4, put = (k, a) => g.setAttribute(k, new T.BufferAttribute(new Float32Array([].concat(...Array(n).fill(a))), a.length)), c = new T.Color('#577743'); put('color', [c.r, c.g, c.b]); put('pave', [0]); put('grow', [1]);
      const m = new T.Mesh(g, E('terrainMat')); m.position.set(N.x + u, 10, N.z + v); m.rotation.x = -Math.PI / 2; m.frustumCulled = false; m.updateMatrixWorld(); const S = new T.Scene(); S.fog = E('scene').fog; S.add(m); S.add(new T.HemisphereLight(0xffffff, 0xffffff, 0.7)); const sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.set(6, 12, 5).add(m.position); sun.target.position.copy(m.position); S.add(sun); S.add(sun.target);
      const w = Math.round(W * ppm), h = Math.round(H * ppm), rt = new T.WebGLRenderTarget(w, h), cam = new T.PerspectiveCamera(2 * Math.atan(H / 2 / 20) * 180 / Math.PI, W / H, 5, 60); cam.position.copy(m.position); cam.position.y += 20; cam.up.set(0, 0, -1); cam.lookAt(m.position); cam.updateMatrixWorld();
      const r = R.renderer, cut = E('SEE'), n0 = cut.n.value, r0 = cut.r.value, px = new Uint8Array(w * h * 4); cut.n.value = 0; cut.r.value = 0; r.setRenderTarget(rt); r.clear(true, true, true); r.render(S, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); cut.n.value = n0; cut.r.value = r0; rt.dispose(); g.dispose();
      // how much of earth's colour a dot has: red against green (row 0 is the south edge)
      const e = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const a = (px[i * 4] / 255) ** 2, b = (px[i * 4 + 1] / 255) ** 2; e[i] = a / Math.max(b, 1e-4); } return { w, h, e }; };
    // of a way that runs along x: for each tenth of a metre of its length where its earth begins and ends
    N.edges = (s, ppm, at) => { const st = Math.round(ppm / 10), L = []; for (let x = 0; x + st <= s.w; x += st) { let a = -1, b = -1; const col = y => { let t = 0; for (let i = 0; i < st; i++) t += s.e[y * s.w + x + i]; return t / st; }; for (let y = 0; y < s.h; y++) if (col(y) > at) { if (a < 0) a = y; b = y; } if (a >= 0) L.push([a / ppm, b / ppm]); } return L; };
    N.mapped = async () => { for (let i = 0; i < 80; i++) { N.hold(); __pump(1, 33); if (i % 20 === 0) await wait(0); } window.__noDraw = false; N.hold(); __pump(2, 16.7); window.__noDraw = true; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('thirty walks between a hut and the woodstore wear a way through the grass, five do not', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, A = N.at(-13, 0), B = N.at(13, 0), o = {}; N.hold(); await N.step(2);
    const F = R.player.fac || R.factions[0].id; N.hut = E('addStruct')('hut', ...N.at(-16.5, 0), { fac: F, noClear: true }); N.store = E('addStruct')('woodstore', ...N.at(16.5, 0), { fac: F, noClear: true });
    const mid = () => { let t = 0, w = 0; for (let u = -8; u <= 8; u += 0.5) { let b = 0; for (let v = -1.5; v <= 1.5; v += 0.25) b = Math.max(b, E('typeof trodAt') === 'undefined' ? 0 : E('trodAt')(N.x + u, N.z + v)); t += b; w++; } return +(t / w).toFixed(2); };
    // how red the ground is along the middle against ground two metres off it
    const look = () => { const s = N.sheet(0, 0, 12, 5, 30), row = v => { let t = 0; const y = Math.round((2.5 + v) * 30); for (let x = 0; x < s.w; x++) t += s.e[y * s.w + x]; return t / s.w; }; let m = 0; for (let v = -0.4; v <= 0.4; v += 0.1) m = Math.max(m, row(v)); return [+m.toFixed(2), +((row(-2.1) + row(2.1)) / 2).toFixed(2)]; };
    N.fresh(); o.left5 = await N.walk([[A, B]], 5, 1); o.v5 = mid(); await N.mapped(); o.look5 = look();
    N.fresh(); o.left30 = await N.walk([[A, B]], 6, 5); o.v30 = mid(); await N.mapped(); o.look30 = look(); return o; });
  console.log(J(r)); assert.equal(r.left5 + r.left30, 0, 'all of them got there: ' + J(r));
  assert.ok(r.v5 < 0.3 && r.v30 > 0.75, 'worn by thirty, hardly by five: ' + J(r)); assert.ok(r.look5[0] < 1 && r.look5[1] < 1, 'after five it is green: ' + J(r)); assert.ok(r.look30[0] > 1.25 && r.look30[1] < 1, 'after thirty earth, and grass beside it: ' + J(r));
});

test('the way is narrow and its edge is soft and broken, no ruler’s line', T, async () => {
  const r = await page.evaluate(() => { const N = __N, s = N.sheet(0, 0, 14, 4, 50), L = N.edges(s, 50, 1.05), W = L.map(e => e[1] - e[0]), mean = a => a.reduce((p, q) => p + q, 0) / Math.max(1, a.length), sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
    // how far its edge strays from a straight line, over two metres of it; and over how much ground earth turns to grass
    let stray = 0, k = 0; for (let i = 0; i + 20 <= L.length; i += 10) { stray += sd(L.slice(i, i + 20).map(e => e[0])); k++; }
    let soft = 0, n = 0; for (let x = 10; x < s.w; x += 25) { const c = []; for (let y = 0; y < s.h; y++) { let t = 0; for (let i = 0; i < 10; i++) t += s.e[y * s.w + Math.min(s.w - 1, x + i)]; c.push(t / 10); } const hi = Math.max(...c); if (hi < 1.2) continue; const y1 = c.findIndex(v => v > hi * 0.9), y0 = c.findIndex(v => v > 0.9); if (y0 >= 0 && y1 > y0) { soft += (y1 - y0) / 50; n++; } }
    return { along: +(L.length / 140).toFixed(2), wide: +mean(W).toFixed(2), most: +Math.max(...W).toFixed(2), varies: +sd(W).toFixed(3), stray: +(stray / Math.max(1, k)).toFixed(3), soft: +(soft / Math.max(1, n)).toFixed(3) }; });
  console.log(J(r)); assert.ok(r.along > 0.9, 'earth all along it: ' + J(r)); assert.ok(r.wide > 0.4 && r.wide < 1.05 && r.most < 1.6, 'half a metre to a metre wide: ' + J(r));
  assert.ok(r.varies > 0.04 && r.stray > 0.02, 'its edge strays: ' + J(r)); assert.ok(r.soft > 0.08, 'and is soft: ' + J(r));
});

test('the thick grass and the flowers give way to it, lower at its rim', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, M = E('MDW'), near = [0, 0, 0, 0], big = [0, 0, 0, 0]; for (let i = 0; i < 900; i++) { N.hold(); __pump(1, 16.7); if (i % 100 === 0) await new Promise(r => setTimeout(r, 0)); }
    let d = 0; const at = M.at, p4 = M.p4; for (let k = 0; k < p4.length / 4; k++) { const x = p4[k * 4] - N.x, z = p4[k * 4 + 2] - N.z, s = p4[k * 4 + 3]; if (!(s > 0) || Math.abs(x) > 9 || Math.abs(z) > 4) continue; const e = Math.abs(z), b = e < 0.3 ? 0 : e < 0.8 ? 1 : e > 2 && e < 2.5 ? 2 : 3; near[b]++; big[b] += s; }
    let on = 0; for (const c of E('chunks').values()) for (const L of Object.values(c.decorList || {})) for (const it of L) if (it.x !== undefined && E('typeof trodV') !== 'undefined' && E('trodV')(it.x, it.z) > 0.5) on++;
    return { near, size: big.map((v, i) => +(v / Math.max(1, near[i])).toFixed(3)), on }; }).catch(e => ({ error: String(e).slice(0, 300) }));
  console.log(J(r)); assert.ok(r.near, J(r)); assert.ok(r.near[2] > 12, 'thick grass beside it: ' + J(r)); assert.ok(r.near[0] <= r.near[2] * 0.25, 'none to speak of on it: ' + J(r)); assert.ok(r.size[1] < r.size[2] * 0.75, 'and lower at its rim: ' + J(r)); assert.equal(r.on, 0, 'no flowers on it: ' + J(r));
});

test('people choose the worn way when it is hardly longer, and their ways draw together', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, o = {}, D = E('TROD'), area = () => { let n = 0; for (let u = -20; u <= 20; u += 0.5) for (let v = -9; v <= 9; v += 0.5) if (E('trodV')(N.x + u + 0.25, N.z + v + 0.25) > 0.2) n++; return n / 4; };
    // two huts and a well: three people from each, each with a place of his own at the door and round the well
    const ring = [0, 1, 2, 3, 4, 5].map(i => [N.at(-13 + (i % 3), (i < 3 ? -3 : 3) + (i % 3) * 0.8 - 0.8), N.at(13 + Math.cos(i * 2.4) * 1.7, Math.sin(i * 2.4) * 1.7)]), pull = D.pull; for (const [k, p] of [['without', 0], ['with', pull]]) { D.pull = p; N.fresh(); o['left' + k] = await N.walk(ring, 12, 6); o[k] = area(); } D.pull = pull;
    // someone whose straight way runs a metre and a half beside a clear one takes the clear one; five metres off he does not
    const way = v => { const g = E('trodWayGen')(...N.at(-13, v), ...N.at(13, v)); let r; do r = g.next(); while (!r.done); const L = r.value.pts; let len = 0, off = 0; for (let i = 1; i < L.length; i++) len += Math.hypot(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z); for (const p of L) off = Math.max(off, Math.abs(p.z - N.z)); return { n: L.length, longer: +(len / 26).toFixed(3), to: +Math.min(...(L.length ? L.map(p => Math.abs(p.z - N.z)) : [99])).toFixed(1) }; };
    N.fresh(); const m = { kind: 'villager', speedNow: 2.6, x: 0, z: 0 }; for (let k = 0; k < 40; k++) for (let i = 0; i <= 600; i++) { [m.x, m.z] = N.at((k & 1 ? 1 : -1) * (15 - i / 20), 0); E('trodStep')(m); } o.near = way(1.5); o.far = way(6); return o; });
  console.log(J(r)); assert.equal(r.leftwith + r.leftwithout, 0, 'all of them got there: ' + J(r)); assert.ok(r.with < r.without * 0.88, 'less ground worn for as many walks: ' + J(r));
  assert.ok(r.near.n > 2 && r.near.to < 0.6 && r.near.longer < 1.15, 'over to the way close by: ' + J(r)); assert.equal(r.far.n, 0, 'not to one far off: ' + J(r));
});

test('you go a little faster on a clear way; roads, paving, floors and water wear none', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, P = R.player, D = E('TROD'), o = {}; const run = v => { N.hold(); const [x, z] = N.at(-9, v); Object.assign(P, { x, z, y: R.groundAt(x, z) + 0.02, vx: 0, vz: 0 }); R.cam.yaw = Math.PI / 2; const K = E('keys'); let c = 0; for (const s of [1, -1]) { R.cam.yaw = s * Math.PI / 2; Object.assign(P, { x, z, vx: 0, vz: 0 }); K.KeyW = true; R.step(40, 1 / 60); const x0 = P.x, z0 = P.z; R.step(90, 1 / 60); K.KeyW = false; const d = Math.hypot(P.x - x0, P.z - z0); if (P.x > x) c = d; } return c; };
    o.on = run(0); o.off = run(7); o.fast = +(o.on / o.off).toFixed(3);
    const tread = (a, b, n) => { const m = { kind: 'villager', speedNow: 2.6, x: a[0], z: a[1] }, d = Math.hypot(b[0] - a[0], b[1] - a[1]), k0 = Math.ceil(d / 0.05); let top = 0; for (let k = 0; k < n; k++) for (let i = 0; i <= k0; i++) { const t = k & 1 ? 1 - i / k0 : i / k0; m.x = a[0] + (b[0] - a[0]) * t; m.z = a[1] + (b[1] - a[1]) * t; m.y = E('floorAt')(m.x, E('groundAt')(m.x, m.z) + 1.5, m.z); E('trodStep')(m); } for (let t = 0; t <= 1; t += 0.02) top = Math.max(top, E('trodRaw')(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); return +top.toFixed(1); };
    E('trodReset')(); let road = null; for (const k of E('trails')) { const [i, j] = E('gkDecode')(k); if ([-2, -1, 0, 1, 2].every(d => E('trails').has(E('gk')(i + d, j)))) { road = [i * 2, j * 2]; break; } } o.road = tread([road[0] - 3, road[1]], [road[0] + 3, road[1]], 20);
    const c = R.cities[1], S = E('paveOne'); let st = null; for (let i = 0; i < 4000 && !st; i++) { const a = i * 2.4, d = 20 + i * 0.02, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if ([-3, -1.5, 0, 1.5, 3].every(e => S(c, x + e, z))) st = [x, z]; } o.street = st ? tread([st[0] - 2, st[1]], [st[0] + 2, st[1]], 20) : 'none';
    o.meadow = tread(N.at(-6, 3), N.at(6, 3), 20); return o; });
  console.log(J(r)); assert.ok(r.fast > 1.05 && r.fast < 1.11, 'eight in a hundred faster: ' + J(r)); assert.equal(r.road, 0, 'a road stays a road: ' + J(r)); assert.equal(r.street, 0, 'a street stays paved: ' + J(r)); assert.ok(r.meadow > 14, J(r));
});

test('saved and loaded it is the same, small, and a save from before it loads', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, D = E('TROD'), o = {}; N.fresh(); const m = { kind: 'villager', speedNow: 2.6, x: 0, z: 0 }, go = (a, b, n) => { for (let k = 0; k < n; k++) for (let i = 0; i <= 500; i++) { const t = k & 1 ? 1 - i / 500 : i / 500; m.x = a[0] + (b[0] - a[0]) * t; m.z = a[1] + (b[1] - a[1]) * t; E('trodStep')(m); } };
    go(N.at(-13, 0), N.at(13, 0), 30); go(N.at(-13, 0), N.at(10, 7), 12); go(N.at(300, 40), N.at(312, 40), 30);   // (the last one far from anything built)
    const see = () => { const L = []; for (let u = -14; u <= 14; u += 0.5) for (let v = -2; v <= 8; v += 0.5) L.push(E('trodV')(N.x + u + 0.1, N.z + v + 0.1)); return L; }, a = see(); const d = JSON.parse(JSON.stringify(E('serialize')())); o.size = JSON.stringify(d.trod || []).length; o.squares = (d.trod || []).length; o.most = E('TROD').sq.size;
    N.fresh(); o.gone = Math.max(...see()); E('loadGame')(d); __pump(2, 16.7); const b = see(); o.off = +Math.max(...a.map((v, i) => Math.abs(v - b[i]))).toFixed(3); o.top = +Math.max(...b).toFixed(2);
    // a realm where every square of its land is worn all over: still within the limit
    for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) { const q = E('trodSq')(Math.floor(N.x / 16) + i, Math.floor(N.z / 16) + j, true); for (let c = 0; c < 1024; c++) { q.n[c] = Math.floor(Math.random() * 9000); q.t[c] = E('trodNow')(); } q.big = 9000; } for (let i = 0; i < 9; i++) E('addStruct')('hut', ...N.at(-120 + i * 30, 60), { fac: R.factions[0].id, noClear: true }); o.full = JSON.stringify(E('serialize')().trod || []).length;
    const old = JSON.parse(JSON.stringify(d)); delete old.trod; E('loadGame')(old); __pump(2, 16.7); o.old = E('TROD').sq.size; const odd = JSON.parse(JSON.stringify(d)); odd.trod = [5, null, ['a', 1, 'z'], [1e9, 0, 'F'], [1, 2, { a: 1 }], [3, 4, 'zzFFFF'.repeat(900)]]; E('loadGame')(odd); __pump(2, 16.7); o.odd = E('TROD').sq.size; E('trodReset')(); return o; });
  console.log(J(r)); assert.ok(r.top > 0.75 && r.off < 0.13, 'the same ways: ' + J(r)); assert.ok(r.size > 50 && r.size < 3000 && r.squares < r.most, 'small, and only the land lived on: ' + J(r)); assert.ok(r.full < 21000, 'never more than some 20 KB: ' + J(r)); assert.equal(r.old, 0, J(r)); assert.ok(r.odd <= 1, 'nonsense is left out: ' + J(r));
});

test('three days without anybody and it is grass again; a day later it is still there', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, o = {}; N.fresh(); const m = { kind: 'villager', speedNow: 2.6, x: 0, z: 0 }; for (let k = 0; k < 30; k++) for (let i = 0; i <= 600; i++) { [m.x, m.z] = N.at((k & 1 ? 1 : -1) * (15 - i / 20), 0); E('trodStep')(m); }
    const v = () => { let t = 0; for (let u = -8; u <= 8; u += 0.5) { let b = 0; for (let w = -1; w <= 1; w += 0.25) b = Math.max(b, E('trodAt')(N.x + u, N.z + w)); t += b / 33; } return +t.toFixed(2); }, red = () => { const s = N.sheet(0, 0, 10, 0.4, 30); let t = 0; for (const e of s.e) t += e; return +(t / s.e.length).toFixed(2); };
    o.new = v(); await N.mapped(); o.red0 = red(); const t0 = R.time; for (const [k, d] of [['day1', 1], ['day2', 2.2], ['day3', 3.05]]) { R.setTime(t0 + d); o[k] = v(); } for (let i = 0; i < 60; i++) { N.hold(); __pump(10, 33); if (i % 10 === 0) await new Promise(r => setTimeout(r, 0)); } await N.mapped(); o.red3 = red(); let left = 0; for (const q of E('TROD').sq.values()) if (Math.abs(q.i * 16 - N.x) < 40 && Math.abs(q.j * 16 - N.z) < 24) left++; o.left = left; R.setTime(t0); return o; });
  console.log(J(r)); assert.ok(r.day1 > r.new * 0.8, 'a day later: ' + J(r)); assert.ok(r.day2 < r.new * 0.7 && r.day2 > 0.05, 'going: ' + J(r)); assert.equal(r.day3, 0, J(r)); assert.ok(r.red0 > 1.2 && r.red3 < 1, 'earth, then grass: ' + J(r)); assert.equal(r.left, 0, 'and nothing of it is kept: ' + J(r));
});

test('a friend’s page is told of the ways and shows the same', T, async () => {
  const r = await page.evaluate(() => { const N = __N, E = __E, o = {}; N.fresh(); const D = E('TROD'), sent = window.__sent = []; const was = E('mpSend'); E('mpSend=(...a)=>{ __sent.push(JSON.parse(JSON.stringify(a))); }'); window.__was = was;
    const m = { kind: 'villager', speedNow: 2.6, x: 0, z: 0 }, walk = n => { for (let k = 0; k < n; k++) for (let i = 0; i <= 600; i++) { [m.x, m.z] = N.at((k & 1 ? 1 : -1) * (15 - i / 20), 0); E('trodStep')(m); } }; walk(24);
    D.clock += 11; for (let i = 0; i < 12; i++) E('trodSend')(); o.first = sent.length; o.bytes = JSON.stringify(sent).length; for (let i = 0; i < 12; i++) E('trodSend')(); o.again = sent.length - o.first; walk(2); for (let i = 0; i < 12; i++) E('trodSend')(); o.soon = sent.length - o.first; D.clock += 11; for (let i = 0; i < 12; i++) E('trodSend')(); o.later = sent.length - o.first;
    const see = () => { const L = []; for (let u = -14; u <= 14; u += 0.5) for (let v = -1; v <= 1; v += 0.5) L.push(E('trodV')(N.x + u + 0.1, N.z + v + 0.1)); return L; }, a = see(); N.fresh(); o.bare = Math.max(...see()); const L = sent.slice(); E('mpSend=window.__was'); for (const x of L) E('trodTake')(x[1].q); const b = see(); o.off = +Math.max(...a.map((v, i) => Math.abs(v - b[i]))).toFixed(3); o.top = +Math.max(...b).toFixed(2); o.kind = [...new Set(L.map(x => x[0] + ' ' + x[1].t))]; E('trodTake')([[1, 2], 7, null, ['x', 0, 'F']]); return o; });
  console.log(J(r)); assert.ok(r.first > 0 && r.bytes < 4000 && r.kind.length === 1 && r.kind[0] === 'h trod', 'told once: ' + J(r)); assert.equal(r.again, 0, 'and not again while nobody walks: ' + J(r)); assert.equal(r.soon, 0, 'nor sooner than after ten seconds: ' + J(r)); assert.ok(r.later > 0, J(r)); assert.ok(r.bare === 0 && r.top > 0.75 && r.off < 0.13, 'the same on both pages: ' + J(r));
});

test('counting the steps of sixty walkers takes next to nothing of a frame, and the map goes to the card square by square', T, async () => {
  const r = await page.evaluate(() => { const N = __N, E = __E, o = {}; N.fresh(); const L = []; for (let i = 0; i < 60; i++) L.push({ kind: 'villager', speedNow: 2.6, a: N.at(-13, (i % 12) - 6), k: i * 5 }); const step = E('trodStep'), tick = E('trodTick'); let n = 0; const go = f => { let t = 0; for (let k = 0; k < 1500; k++) { for (const m of L) { const u = ((m.k + k) % 1040) / 520, w = u > 1 ? 2 - u : u; m.x = m.a[0] + w * 26; m.z = m.a[1]; } const t0 = performance.now(); if (f) for (const m of L) step(m); t += performance.now() - t0; } return t / 1500; }; go(true); o.count = +Math.min(go(true), go(true), go(true)).toFixed(4);
    const gl = E('renderer').getContext(), sub = gl.texSubImage2D, full = gl.texImage2D; let bytes = 0, calls = 0, whole = 0; window.__noDraw = false; N.hold(); __pump(2, 16.7); gl.texSubImage2D = function (...a) { if (a.length >= 9 && a[4] === 32 && a[5] === 32) { calls++; bytes += 1024; } return sub.apply(this, a); }; gl.texImage2D = function (...a) { if (a[3] === 512 && a[4] === 512) whole++; return full.apply(this, a); }; window.__noDraw = true;
    let t = 0; for (let k = 0; k < 600; k++) { N.hold(); for (const m of L) { const u = ((m.k + k) % 1040) / 520, w = u > 1 ? 2 - u : u; m.x = m.a[0] + w * 26; step(m); } const t0 = performance.now(); tick(1 / 60); t += performance.now() - t0; } o.tick = +(t / 600).toFixed(4); o.perFrame = +(calls / 600).toFixed(3); o.whole = whole; gl.texSubImage2D = sub; gl.texImage2D = full; return o; });
  console.log(J(r)); assert.ok(r.count < 0.2, 'milliseconds a frame for sixty walkers: ' + J(r)); assert.ok(r.tick < 0.3, 'and for the map and the rest: ' + J(r)); assert.ok(r.perFrame > 0 && r.perFrame < 1.5, 'squares of a kilobyte sent a frame: ' + J(r)); assert.equal(r.whole, 0, J(r));
});

test('no errors', T, async () => { assert.deepEqual(errors, []); });
