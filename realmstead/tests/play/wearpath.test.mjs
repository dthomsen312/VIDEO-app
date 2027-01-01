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
    // the steps alone, by the game's own counting: somebody goes to and fro `n` times between two places (metres from the meadow's middle)
    N.tread = (a, b, n, o = {}) => { const m = { kind: 'villager', speedNow: 2.6, ...o, x: a[0], z: a[1] }, d = Math.hypot(b[0] - a[0], b[1] - a[1]), K = Math.ceil(d / 0.05); for (let k = 0; k < n; k++) for (let i = 0; i <= K; i++) { const t = k & 1 ? 1 - i / K : i / K; m.x = a[0] + (b[0] - a[0]) * t; m.z = a[1] + (b[1] - a[1]) * t; m.y = E('floorAt')(m.x, E('groundAt')(m.x, m.z) + 1.5, m.z); E('trodStep')(m); } let top = 0; for (let t = 0; t <= 1; t += 0.02) top = Math.max(top, E('trodRaw')(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); return +top.toFixed(1); };
    N.raw = (u, v) => E('typeof trodRaw') === 'undefined' ? 0 : E('trodRaw')(N.x + u, N.z + v);
    // the ground itself, seen from straight above, without what grows on it: a sheet of the game's own ground laid at that place, `ppm` dots a metre
    N.sheet = (u, v, W, H, ppm = 40, wear) => { const T = THREE, g = new T.PlaneGeometry(W, H), n = 4, put = (k, a) => g.setAttribute(k, new T.BufferAttribute(new Float32Array([].concat(...Array(n).fill(a))), a.length)), c = new T.Color('#577743'); put('color', [c.r, c.g, c.b]); put('pave', [0]); put('grow', [1]);
      const m = new T.Mesh(g, E('terrainMat')); m.position.set(N.x + u, 10, N.z + v); m.rotation.x = -Math.PI / 2; m.frustumCulled = false; m.updateMatrixWorld(); const S = new T.Scene(); S.fog = E('scene').fog; S.add(m); S.add(new T.HemisphereLight(0xffffff, 0xffffff, 0.7)); const sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.set(6, 12, 5).add(m.position); sun.target.position.copy(m.position); S.add(sun); S.add(sun.target);
      const w = Math.round(W * ppm), h = Math.round(H * ppm), rt = new T.WebGLRenderTarget(w, h), cam = new T.PerspectiveCamera(2 * Math.atan(H / 2 / 20) * 180 / Math.PI, W / H, 5, 60); cam.position.copy(m.position); cam.position.y += 20; cam.up.set(0, 0, -1); cam.lookAt(m.position); cam.updateMatrixWorld();
      const r = R.renderer, cut = E('SEE'), n0 = cut.n.value, r0 = cut.r.value, px = new Uint8Array(w * h * 4); cut.n.value = 0; cut.r.value = 0; r.setRenderTarget(rt); r.clear(true, true, true); r.render(S, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); cut.n.value = n0; cut.r.value = r0; rt.dispose(); g.dispose();
      // how much of earth's colour a dot has: red against green (row 0 is the south edge)
      const e = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const a = (px[i * 4] / 255) ** 2, b = (px[i * 4 + 1] / 255) ** 2; e[i] = a / Math.max(b, 1e-4); } return { w, h, e }; };
    // of a way that runs along x: for each tenth of a metre of its length where its earth begins and ends, and how much of it is earth
    N.edges = (s, ppm, at) => { const st = Math.round(ppm / 10), L = []; for (let x = 0; x + st <= s.w; x += st) { let a = -1, b = -1; const col = y => { let t = 0; for (let i = 0; i < st; i++) t += s.e[y * s.w + x + i]; return t / st; }; let n = 0; for (let y = 0; y < s.h; y++) if (col(y) > at) { if (a < 0) a = y; b = y; n++; } if (a >= 0) L.push([a / ppm, b / ppm, n / ppm]); } return L; };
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
  assert.ok(r.v5 < 0.3 && r.v30 > 0.75, 'worn by thirty, hardly by five: ' + J(r)); assert.ok(r.look5[0] < 1 && r.look5[1] < 1, 'after five it is green: ' + J(r)); assert.ok(r.look30[0] > 1.15 && r.look30[0] > r.look30[1] * 1.8 && r.look30[1] < 1, 'after thirty earth, and grass beside it: ' + J(r));   // (1.25 to 1.31 in four runs: nobody walks the very same steps twice)
});

test('the way is narrow and its edge is soft and broken, no ruler’s line', T, async () => {
  const r = await page.evaluate(() => { const N = __N, s = N.sheet(0, 0, 14, 4, 50), L = N.edges(s, 50, 1.05), W = L.map(e => e[2]), mean = a => a.reduce((p, q) => p + q, 0) / Math.max(1, a.length), sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
    // how far its edge strays from a straight line, over two metres of it; and over how much ground earth turns to grass
    let stray = 0, k = 0; for (let i = 0; i + 20 <= L.length; i += 10) { stray += sd(L.slice(i, i + 20).map(e => e[0])); k++; }
    let soft = 0, n = 0; for (let x = 10; x < s.w; x += 25) { const c = []; for (let y = 0; y < s.h; y++) { let t = 0; for (let i = 0; i < 10; i++) t += s.e[y * s.w + Math.min(s.w - 1, x + i)]; c.push(t / 10); } const hi = Math.max(...c); if (hi < 1.2) continue; const y1 = c.findIndex(v => v > hi * 0.9), y0 = c.findIndex(v => v > 0.9); if (y0 >= 0 && y1 > y0) { soft += (y1 - y0) / 50; n++; } }
    return { along: +(L.length / 140).toFixed(2), wide: +mean(W).toFixed(2), most: +Math.max(...W).toFixed(2), varies: +sd(W).toFixed(3), stray: +(stray / Math.max(1, k)).toFixed(3), soft: +(soft / Math.max(1, n)).toFixed(3) }; });
  console.log(J(r)); assert.ok(r.along > 0.9, 'earth all along it: ' + J(r)); assert.ok(r.wide > 0.45 && r.wide < 0.95 && r.most < 1.55, 'half a metre to nine tenths wide: ' + J(r));
  assert.ok(r.varies > 0.04 && r.stray > 0.02, 'its edge strays: ' + J(r)); assert.ok(r.soft > 0.08, 'and is soft: ' + J(r));
});

test('the thick grass and the flowers give way to it, lower at its rim', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, M = E('MDW'), near = [0, 0, 0], cells = [0, 0, 0], big = [0, 0, 0]; for (let i = 0; i < 900; i++) { N.hold(); __pump(1, 16.7); if (i % 100 === 0) await new Promise(r => setTimeout(r, 0)); }
    // each half metre by how worn it is: a clear way, its rim, the meadow beside it
    const p4 = M.p4, V = (x, z) => E('typeof trodAt') === 'undefined' ? 0 : E('trodAt')(x, z); for (let k = 0; k < p4.length / 4; k++) { const x = p4[k * 4], z = p4[k * 4 + 2], s = p4[k * 4 + 3]; if (Math.abs(x - N.x) > 9 || Math.abs(z - N.z) > 4) continue; const v = V(x, z), b = v > 0.75 ? 0 : v > 0.12 && v < 0.6 ? 1 : v === 0 && Math.abs(z - N.z) > 2 ? 2 : -1; if (b < 0) continue; cells[b]++; if (s > 0) { near[b]++; big[b] += s; } }
    let on = 0; for (const c of E('chunks').values()) for (const L of Object.values(c.decorList || {})) for (const it of L) if (it.x !== undefined && E('typeof trodV') !== 'undefined' && E('trodV')(it.x, it.z) > 0.5) on++;
    return { cells, near, share: near.map((n, i) => +(n / Math.max(1, cells[i])).toFixed(2)), size: big.map((v, i) => +(v / Math.max(1, near[i])).toFixed(3)), on }; }).catch(e => ({ error: String(e).slice(0, 300) }));
  console.log(J(r)); assert.ok(r.near, J(r)); assert.ok(r.cells[0] > 20 && r.near[2] > 40, 'a clear way, thick grass beside it: ' + J(r)); assert.ok(r.share[0] < r.share[2] * 0.1, 'none to speak of on it: ' + J(r)); assert.ok(r.size[1] < r.size[2] * 0.75, 'and lower at its rim: ' + J(r)); assert.equal(r.on, 0, 'no flowers on it: ' + J(r));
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

test('you go a little faster on a clear way; roads, paving, sand, crops and floors wear none', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, P = R.player, D = E('TROD'), o = {}; const run = v => { N.hold(); const [x, z] = N.at(-9, v); Object.assign(P, { x, z, y: R.groundAt(x, z) + 0.02, vx: 0, vz: 0 }); R.cam.yaw = Math.PI / 2; const K = E('keys'); let c = 0; for (const s of [1, -1]) { R.cam.yaw = s * Math.PI / 2; Object.assign(P, { x, z, vx: 0, vz: 0 }); K.KeyW = true; R.step(40, 1 / 60); const x0 = P.x, z0 = P.z; R.step(90, 1 / 60); K.KeyW = false; const d = Math.hypot(P.x - x0, P.z - z0); if (P.x > x) c = d; } return c; };
    o.on = run(0); o.off = run(7); o.fast = +(o.on / o.off).toFixed(3);
    const tread = N.tread; E('trodReset')(); let road = null; for (const k of E('trails')) { const [i, j] = E('gkDecode')(k); if ([-2, -1, 0, 1, 2].every(d => E('trails').has(E('gk')(i + d, j)))) { road = [i * 2, j * 2]; break; } } o.road = tread([road[0] - 3, road[1]], [road[0] + 3, road[1]], 20);
    const c = R.cities[1], S = E('paveOne'); let st = null; for (let i = 0; i < 4000 && !st; i++) { const a = i * 2.4, d = 20 + i * 0.02, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if ([-3, -1.5, 0, 1.5, 3].every(e => S(c, x + e, z))) st = [x, z]; } o.street = st ? tread([st[0] - 2, st[1]], [st[0] + 2, st[1]], 20) : 'none';
    // sand, a town's crops and the floor of a building
    const spiral = (ok, x0, z0, r1) => { for (let i = 0; i < 9000; i++) { const a = i * 2.39996, d = 10 + r1 * i / 9000, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (ok(x - 1.5, z) && ok(x, z) && ok(x + 1.5, z)) return [x, z]; } return null; };
    const land = (x, z) => { const g = E('groundAt')(x, z); return g > 2 && !E('onRoad')(x, z, 2) && !R.cityOf(x, z, 8) ? E('biomeAt')(x, z, g, E('moistAt')(x, z), 0) : -1; }, line = p => p ? tread([p[0] - 1.5, p[1]], [p[0] + 1.5, p[1]], 20) : 'none';
    o.sand = line(spiral((x, z) => land(x, z) === E('B_DESERT'), N.x, N.z, 700)); o.crops = line(spiral((x, z) => { const f = land(x, z) >= 0 && E('fieldAt')(x, z); return !!(f && f.B); }, R.cities[8].x, R.cities[8].z, 160));
    const s = N.store || N.hut; o.floor = s ? tread([s.x - 0.8, s.z], [s.x + 0.8, s.z], 20) : 'none';
    o.meadow = tread(N.at(-6, 3), N.at(6, 3), 20);
    // once across a meadow nobody sees; a horse wears it more, a wagon leaves two ruts, a deer nothing
    E('trodReset')(); tread(N.at(-6, 3), N.at(6, 3), 2); o.twice = Math.max(...[-4, 0, 4].map(u => E('trodAt')(N.x + u, N.z + 3))); const all = (v, m) => { const w = E('trodReset')(); tread(N.at(-6, v), N.at(6, v), 6, m); let t = 0; for (let u = -4; u <= 4; u += 0.5) for (let e = -2; e <= 2; e += 0.5) t += E('trodRaw')(N.x + u, N.z + v + e); return +t.toFixed(1); }; o.man = all(-4, {}); o.horse = all(-7, { kind: 'horse', ridden: 1 }); o.deer = tread(N.at(-6, 6), N.at(6, 6), 9, { kind: 'deer' });
    E('trodReset')(); tread(N.at(-6, 0), N.at(6, 0), 6, { kind: 'caravan' }); const at = v => { let t = 0; for (let u = -4; u <= 4; u += 0.5) t += E('trodAt')(N.x + u, N.z + v); return +(t / 17).toFixed(2); }; o.ruts = [at(-0.72), at(0), at(0.72)]; return o; });
  console.log(J(r)); assert.ok(r.fast > 1.05 && r.fast < 1.11, 'eight in a hundred faster: ' + J(r)); assert.equal(r.road, 0, 'a road stays a road: ' + J(r)); assert.equal(r.street, 0, 'a street stays paved: ' + J(r)); assert.deepEqual([r.sand, r.crops, r.floor], [0, 0, 0], 'sand, crops and floors: ' + J(r)); assert.ok(r.meadow > 14, J(r));
  assert.ok(r.twice < 0.05, 'one who crosses it and comes back leaves nothing one sees: ' + J(r)); assert.ok(r.horse > r.man * 2 && r.deer === 0, J(r)); assert.ok(r.ruts[0] > 0.4 && r.ruts[2] > 0.4 && r.ruts[1] < r.ruts[0] * 0.6, 'two ruts: ' + J(r));
});

test('saved and loaded it is the same, small, and a save from before it loads', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, D = E('TROD'), o = {}; N.fresh(); if (!R.structs.some(s => Math.hypot(s.x - N.x, s.z - N.z) < 25)) E('addStruct')('hut', ...N.at(-17, 0), { fac: R.factions[0].id, noClear: true }); const m = { kind: 'villager', speedNow: 2.6, x: 0, z: 0 }, go = (a, b, n) => { for (let k = 0; k < n; k++) for (let i = 0; i <= 500; i++) { const t = k & 1 ? 1 - i / 500 : i / 500; m.x = a[0] + (b[0] - a[0]) * t; m.z = a[1] + (b[1] - a[1]) * t; E('trodStep')(m); } };
    go(N.at(-13, 0), N.at(13, 0), 30); go(N.at(-13, 0), N.at(10, 7), 12); let far = null; for (let i = 0; i < 6000 && !far; i++) { const a = i * 2.39996, d = 160 + i / 10, x = N.x + Math.cos(a) * d, z = N.z + Math.sin(a) * d; if ([0, 3, 6, 9, 12].every(e => E('trodFree')(x + e, z)) && !E('claimCircles')().some(c => Math.hypot(c.x - x, c.z - z) < c.r + 40) && !E('structs').some(s => Math.hypot(s.x - x, s.z - z) < 60)) far = [x, z]; } o.far = !!far; go(far, [far[0] + 12, far[1]], 30);   // (the last one far from anything built)
    const see = () => { const L = []; for (let u = -14; u <= 14; u += 0.5) for (let v = -2; v <= 8; v += 0.5) L.push(E('trodV')(N.x + u + 0.1, N.z + v + 0.1)); return L; }, a = see(); const d = JSON.parse(JSON.stringify(E('serialize')())); o.size = JSON.stringify(d.trod || []).length; o.squares = (d.trod || []).length; o.most = E('TROD').sq.size;
    N.fresh(); o.gone = Math.max(...see()); E('loadGame')(d); __pump(2, 16.7); const b = see(); o.off = +Math.max(...a.map((v, i) => Math.abs(v - b[i]))).toFixed(3); o.top = +Math.max(...b).toFixed(2);
    // a realm where every square of its land is worn all over: still within the limit
    for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) { const q = E('trodSq')(Math.floor(N.x / 16) + i, Math.floor(N.z / 16) + j, true); for (let c = 0; c < 1024; c++) { q.n[c] = Math.floor(Math.random() * 9000); q.t[c] = E('trodNow')(); } q.big = 9000; } for (let i = 0; i < 9; i++) E('addStruct')('hut', ...N.at(-120 + i * 30, 60), { fac: R.factions[0].id, noClear: true }); o.full = JSON.stringify(E('serialize')().trod || []).length;
    const old = JSON.parse(JSON.stringify(d)); delete old.trod; E('loadGame')(old); __pump(2, 16.7); o.old = E('TROD').sq.size; const odd = JSON.parse(JSON.stringify(d)); odd.trod = [5, null, ['a', 1, 'z'], [1e9, 0, 'F'], [1, 2, { a: 1 }], [3, 4, 'zzFFFF'.repeat(900)]]; E('loadGame')(odd); __pump(2, 16.7); o.odd = E('TROD').sq.size; E('trodReset')(); return o; });
  console.log(J(r)); assert.ok(r.top > 0.75 && r.off < 0.13, 'the same ways: ' + J(r)); assert.ok(r.size > 50 && r.size < 3000 && r.far && r.squares < r.most, 'small, and only the land lived on: ' + J(r)); assert.ok(r.full < 21000, 'never more than some 20 KB: ' + J(r)); assert.equal(r.old, 0, J(r)); assert.ok(r.odd <= 1, 'nonsense is left out: ' + J(r));
});

test('three days without anybody and it is grass again; a day later it is still there', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, o = {}; N.fresh(); const m = { kind: 'villager', speedNow: 2.6, x: 0, z: 0 }; for (let k = 0; k < 30; k++) for (let i = 0; i <= 600; i++) { [m.x, m.z] = N.at((k & 1 ? 1 : -1) * (15 - i / 20), 0); E('trodStep')(m); }
    const v = () => { let t = 0; for (let u = -8; u <= 8; u += 0.5) { let b = 0; for (let w = -1; w <= 1; w += 0.25) b = Math.max(b, E('trodAt')(N.x + u, N.z + w)); t += b / 33; } return +t.toFixed(2); }, red = () => { const s = N.sheet(0, 0, 10, 0.4, 30); let t = 0; for (const e of s.e) t += e; return +(t / s.e.length).toFixed(2); };
    o.new = v(); await N.mapped(); o.red0 = red(); const t0 = R.time; for (const [k, d] of [['day1', 1], ['day2', 2.2], ['day3', 3.05]]) { R.setTime(t0 + d); o[k] = v(); } for (let i = 0; i < 60; i++) { N.hold(); __pump(10, 33); if (i % 10 === 0) await new Promise(r => setTimeout(r, 0)); } await N.mapped(); o.red3 = red(); let left = 0; for (const q of E('TROD').sq.values()) if (Math.abs(q.i * 16 - N.x) < 40 && Math.abs(q.j * 16 - N.z) < 24) left++; o.left = left; R.setTime(t0); return o; });
  console.log(J(r)); assert.ok(r.day1 > r.new * 0.8, 'a day later: ' + J(r)); assert.ok(r.day2 < r.new * 0.7 && r.day2 > 0.05, 'going: ' + J(r)); assert.equal(r.day3, 0, J(r)); assert.ok(r.red0 > 1.2 && r.red3 < 1, 'earth, then grass: ' + J(r)); assert.equal(r.left, 0, 'and nothing of it is kept: ' + J(r));
});

test('a friend’s page is told of the ways and shows the same', T, async () => {
  const r = await page.evaluate(() => { const N = __N, E = __E, o = {}; N.fresh(); const D = E('TROD'), sent = window.__sent = []; const was = E('mpSend'); E('mpSend=(...a)=>{ __sent.push(JSON.parse(JSON.stringify(a))); }'); window.__was = was;
    const m = { kind: 'villager', speedNow: 2.6, x: 0, z: 0 }, walk = n => { for (let k = 0; k < n; k++) for (let i = 0; i <= 600; i++) { [m.x, m.z] = N.at((k & 1 ? 1 : -1) * (15 - i / 20), 0); E('trodStep')(m); } }; walk(24); const net = E('net'), av = net.avatars; net.avatars = [{ x: N.x + 900, z: N.z }]; D.clock += 11; for (let i = 0; i < 12; i++) E('trodSend')(); o.away = sent.length; net.avatars = [{ x: N.x + 20, z: N.z }];
    D.clock += 11; for (let i = 0; i < 12; i++) E('trodSend')(); o.first = sent.length; o.bytes = JSON.stringify(sent).length; for (let i = 0; i < 12; i++) E('trodSend')(); o.again = sent.length - o.first; walk(2); for (let i = 0; i < 12; i++) E('trodSend')(); o.soon = sent.length - o.first; D.clock += 11; for (let i = 0; i < 12; i++) E('trodSend')(); o.later = sent.length - o.first; D.who = 'somebody new'; const k = sent.length; for (let i = 0; i < 12; i++) E('trodSend')(); o.newcomer = sent.slice(k).reduce((n, x) => n + x[1].q.length, 0) - sent[0][1].q.length; net.avatars = av;
    const see = () => { const L = []; for (let u = -14; u <= 14; u += 0.5) for (let v = -1; v <= 1; v += 0.5) L.push(E('trodV')(N.x + u + 0.1, N.z + v + 0.1)); return L; }, a = see(); N.fresh(); o.bare = Math.max(...see()); const L = sent.slice(); E('mpSend=window.__was'); for (const x of L) E('trodTake')(x[1].q); const b = see(); o.off = +Math.max(...a.map((v, i) => Math.abs(v - b[i]))).toFixed(3); o.top = +Math.max(...b).toFixed(2); o.kind = [...new Set(L.map(x => x[0] + ' ' + x[1].t))]; E('trodTake')([[1, 2], 7, null, ['x', 0, 'F']]); return o; });
  console.log(J(r)); assert.ok(r.first > 0 && r.bytes < 4000 && r.kind.length === 1 && r.kind[0] === 'h trod', 'told once: ' + J(r)); assert.equal(r.again, 0, 'and not again while nobody walks: ' + J(r)); assert.equal(r.soon, 0, 'nor sooner than after ten seconds: ' + J(r)); assert.ok(r.later > 0, J(r)); assert.equal(r.away, 0, 'nobody far away is told: ' + J(r)); assert.ok(r.newcomer >= 0, 'who has just come hears all of it: ' + J(r)); assert.ok(r.bare === 0 && r.top > 0.75 && r.off < 0.13, 'the same on both pages: ' + J(r));
});

test('counting the steps of sixty walkers takes next to nothing of a frame, and the map goes to the card square by square', T, async () => {
  const r = await page.evaluate(() => { const N = __N, E = __E, o = {}; N.fresh(); const L = []; for (let i = 0; i < 60; i++) L.push({ kind: 'villager', speedNow: 2.6, a: N.at(-13, (i % 12) - 6), k: i * 5 }); const step = E('trodStep'), tick = E('trodTick'); let n = 0; const go = f => { let t = 0; for (let k = 0; k < 1500; k++) { for (const m of L) { const u = ((m.k + k) % 1040) / 520, w = u > 1 ? 2 - u : u; m.x = m.a[0] + w * 26; m.z = m.a[1]; } const t0 = performance.now(); if (f) for (const m of L) step(m); t += performance.now() - t0; } return t / 1500; }; go(true); o.count = +Math.min(go(true), go(true), go(true)).toFixed(4);
    const gl = E('renderer').getContext(), sub = gl.texSubImage2D, full = gl.texImage2D; let bytes = 0, calls = 0, whole = 0; window.__noDraw = false; N.hold(); __pump(2, 16.7); gl.texSubImage2D = function (...a) { if (a.length >= 9 && a[4] === 32 && a[5] === 32) { calls++; bytes += 1024; } return sub.apply(this, a); }; gl.texImage2D = function (...a) { if (a[3] === 512 && a[4] === 512) whole++; return full.apply(this, a); }; window.__noDraw = true;
    let t = 0; for (let k = 0; k < 600; k++) { N.hold(); for (const m of L) { const u = ((m.k + k) % 1040) / 520, w = u > 1 ? 2 - u : u; m.x = m.a[0] + w * 26; step(m); } const t0 = performance.now(); tick(1 / 60); t += performance.now() - t0; } o.tick = +(t / 600).toFixed(4); o.perFrame = +(calls / 600).toFixed(3); o.whole = whole; gl.texSubImage2D = sub; gl.texImage2D = full; return o; });
  console.log(J(r)); assert.ok(r.count < 0.2, 'milliseconds a frame for sixty walkers: ' + J(r)); assert.ok(r.tick < 0.3, 'and for the map and the rest: ' + J(r)); assert.ok(r.perFrame > 0 && r.perFrame < 1.5, 'squares of a kilobyte sent a frame: ' + J(r)); assert.equal(r.whole, 0, J(r));
});

test('the hands of one farm go to the fire and home by one way, each from a spot of his own', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, o = {}; N.fresh(); const at = N.at(-8, 18), farm = E('addStruct')('farm', at[0], at[1], { fac: R.factions[0].id, noClear: true }), [fx, fz] = N.at(-2, -3), fire = { x: fx, z: fz }, x = farm.x, z = farm.z;
    const way = (a, b, A, B) => { const g = E('trodWayGen')(...a, ...b, 0.05, 1.6, false, [A.x, A.z, B.x, B.z, A, B]); let r; do r = g.next(); while (!r.done); return r.value.pts; };
    // where each of them is halfway between the farm and the fire (its place beside the line between the two)
    const mid = L => { const h = (z + fz) / 2; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if ((a.z - h) * (b.z - h) <= 0 && a.z !== b.z) return +(a.x + (b.x - a.x) * (h - a.z) / (b.z - a.z)).toFixed(2); } return null; };
    const W = [way([x + 2.4, z - 1.5], [fx - 2.5, fz + 4], farm, fire), way([x - 2.2, z + 0.5], [fx + 3.4, fz + 2.5], farm, fire), way([fx - 4, fz - 1], [x + 1, z + 1], fire, farm)]; o.points = W.map(L => L.length); o.mid = W.map(mid);
    o.through = W.map(L => L.slice(1, -1).filter(p => E('structFootAt')(p.x, p.z, 0.3)).length); let most = 0; for (const L of W) for (let i = 2; i < L.length - 1; i++) { const a = Math.atan2(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z), b = Math.atan2(L[i + 1].x - L[i].x, L[i + 1].z - L[i].z); most = Math.max(most, Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))); } o.bend = +most.toFixed(2);
    E('removeStruct')(farm); return o; }).catch(e => ({ error: String(e).slice(0, 300) }));
  console.log(J(r)); assert.ok(r.points && r.points.every(n => n > 3), 'each has a way, out of the farm and into it: ' + J(r)); assert.ok(Math.max(...r.mid) - Math.min(...r.mid) < 0.6, 'and it is one: ' + J(r)); assert.deepEqual(r.through, [0, 0, 0], 'round the farm, not through it: ' + J(r)); assert.ok(r.bend < 1.1, 'no sharp corner: ' + J(r));
});

test('a building set down on a way, or its site: under it the way is gone, and people wear a new one round it', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, E = __E, R = realmstead, fac = R.factions[0].id, o = {}; N.fresh(); for (const s of R.structs.filter(s => s.type !== 'tower' && Math.hypot(s.x - N.x, s.z - N.z) < 40)) E('removeStruct')(s); const at = E('trodAt'), raw = E('trodRaw'), foot = E('structFootAt'), A = N.at(-15, 0), B = N.at(15, 0), c = N.at(0, 0);
    const best = (u, a, b) => { let m = 0, w = 0; for (let v = a; v <= b; v += 0.1) { const q = at(N.x + u, N.z + v); if (q > m) { m = q; w = v; } } return [+m.toFixed(2), +w.toFixed(1)]; };
    const under = s => { let n = 0; for (let u = -9; u <= 9; u += 0.25) for (let v = -9; v <= 9; v += 0.25) if (raw(N.x + u, N.z + v) > 0.2 && foot(N.x + u, N.z + v, -0.4) === s) n++; return n; };
    N.tread(A, B, 24); o.was = best(0, -2, 2)[0];
    // the site of one, where builders raise what is set down (edits224)
    if (E('typeof rseBegin') !== 'undefined') { const q = E('rseBegin')(E('MY_ID'), fac, { type: 'hut', x: c[0], z: c[1], face: 0 }); o.site = [q.type, under(q), best(0, -2, 2)[0]]; E('removeStruct')(q); N.fresh(); N.tread(A, B, 24); }
    const hut = E('addStruct')('hut', c[0], c[1], { fac, face: 0 }); o.under = under(hut); o.rest = best(-9, -2, 2)[0];
    // the same people go on to and fro
    o.left = await N.walk([[A, B]], 4, 6); o.stillUnder = under(hut); const L = []; for (let u = -11; u <= 11; u++) L.push(best(u, -8, 8)); o.least = Math.min(...L.map(e => e[0])); o.beside = L[11][1]; o.wall = +[...Array(60)].map((_, i) => 1 + i * 0.1).find(v => foot(N.x, N.z + Math.sign(o.beside) * v) !== hut).toFixed(1); E('removeStruct')(hut);
    // a broad one: a farm of 13 by 17 metres
    N.fresh(); const farm = E('addStruct')('farm', c[0], c[1], { fac, face: 0 }), g = E('trodWayGen')(N.x - 22, N.z, N.x + 22, N.z + 1, 0.05, 1.6, false, null); let q; do q = g.next(); while (!q.done); const P = q.value.pts; let len = 0, hit = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(b.x - a.x, b.z - a.z); len += d; for (let t = 0; t <= 1; t += 0.05) if (foot(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) hit += d * 0.05; } o.broad = [P.length, +(len / 44).toFixed(2), +hit.toFixed(2)]; E('removeStruct')(farm);
    return o; }).catch(e => ({ error: String(e).slice(0, 300) }));
  console.log(J(r)); assert.ok(r.was > 0.9, 'a clear way to begin with: ' + J(r)); assert.ok(!r.site || r.site[0] === '~hut' && r.site[1] === 0 && r.site[2] === 0, 'gone under a site: ' + J(r)); assert.ok(r.under === 0 && r.stillUnder === 0 && r.rest > 0.9, 'gone under the house, and only there: ' + J(r));
  assert.ok(r.left === 0 && r.least > 0.4, 'worn all along, round the house: ' + J(r)); assert.ok(Math.abs(r.beside) >= r.wall && Math.abs(r.beside) < r.wall + 2.5, 'close by its walls: ' + J(r)); assert.ok(r.broad[0] > 5 && r.broad[1] < 1.4 && r.broad[2] < 0.6, 'round a farm too, not through it (metres on its beds): ' + J(r));
});

test('no errors', T, async () => { assert.deepEqual(errors, []); });
