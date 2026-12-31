// Rain and snow (edits217, parts/rain.js; the owner's pictures and recording of 31 December: rain hung in the air as white balls, in rooms and stables too).
// It falls as thin streaks, bursts on what it meets, keeps out of every room, and the land is dark with it for a while after.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/rain.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = x => JSON.stringify(x), T = { timeout: 200000 };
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
  await page.evaluate(async () => {
    const R = realmstead, E = __E, P = R.player, N = window.__N = {}, wait = ms => new Promise(r => setTimeout(r, ms)), Q = R.QUAL, cvs = R.renderer.domElement; R.INTRO.on = false; N.wait = wait;
    N.is = E('typeof RAIN') === 'object';
    N.pin = (l = 1) => { if (Q.lvl !== l) { Q.lvl = l; R.applyQuality(); } Q.easy = Q.slow = Q.chk = 0; Q.block = Q.wait = 1e9; };
    { const w = E('windU'); Object.defineProperty(w.strength, 'value', { get: () => 0, set() {}, configurable: true }); }
    E('streetTick=()=>{}');
    // you stand here, seeing with your own eyes, in the forenoon; amt: how hard it rains
    N.at = (x, y, z, yaw, pitch) => { N.o = [x, y, z, yaw, pitch]; };
    N.hold = (amt, kind = 'rain') => { const [x, y, z, yaw, pitch] = N.o; Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 90, warm: 100, face: yaw }); E('CAMV').always = true; R.cam.yaw = yaw; R.cam.pitch = pitch; R.setTime(Math.floor(R.time) + 0.2); const w = R.weather; w.kind = amt > 0 ? kind : 'clear'; w.until = R.time + 9; w.amt = amt; };
    N.run = async (n, amt, dt = 16.7) => { for (let i = 0; i < n; i++) { N.hold(amt); __pump(1, dt); if (i % 20 === 19) await wait(1); } };
    // the picture as it stands on the canvas, drawn once more with the drops or without them
    N.shoot = drops => { const nd = window.__noDraw; window.__noDraw = false; const PO = R.POST, g = PO.gather; PO.gather = false; PO.reset = true; if (N.is) E('RAIN').shown = drops && R.weather.amt > 0.02 && !P.under; else E('wPts').visible = drops && R.weather.amt > 0.02 && !P.under; R.renderFrame(1, 0);
      const c = document.createElement('canvas'), W = c.width = cvs.width, H = c.height = cvs.height, q = c.getContext('2d'); q.drawImage(cvs, 0, 0); const d = q.getImageData(0, 0, W, H).data; PO.gather = g; window.__noDraw = nd; return { W, H, d }; };
    // where the two differ: share of the picture, and each mark's length and breadth in dots
    N.marks = () => { const A0 = N.shoot(false), A = N.shoot(false), B = N.shoot(true), { W, H } = A, on = new Uint8Array(W * H), own = new Uint8Array(W * H); let n = 0; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x, o = i * 4; if (Math.max(Math.abs(A.d[o] - A0.d[o]), Math.abs(A.d[o + 1] - A0.d[o + 1]), Math.abs(A.d[o + 2] - A0.d[o + 2])) > 3) for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) own[i + v * W + u] = 1; } for (let i = 0; i < W * H; i++) { if (own[i]) continue; const o = i * 4, e = Math.max(Math.abs(A.d[o] - B.d[o]), Math.abs(A.d[o + 1] - B.d[o + 1]), Math.abs(A.d[o + 2] - B.d[o + 2])); if (e > 9) { on[i] = 1; n++; } }
      const M = [], st = []; for (let i = 0; i < W * H; i++) { if (on[i] !== 1) continue; st.push(i); on[i] = 2; let k = 0, x = 0, y = 0, xx = 0, yy = 0, xy = 0; while (st.length) { const j = st.pop(), a = j % W, b = (j / W) | 0; k++; x += a; y += b; xx += a * a; yy += b * b; xy += a * b; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const c = a + u, d = b + v; if (c < 0 || d < 0 || c >= W || d >= H) continue; const m = d * W + c; if (on[m] === 1) { on[m] = 2; st.push(m); } } }
        if (k < 4) continue; x /= k; y /= k; xx = xx / k - x * x; yy = yy / k - y * y; xy = xy / k - x * y; const t = (xx + yy) / 2, r = Math.hypot((xx - yy) / 2, xy); M.push([Math.sqrt(12 * (t + r)) + 1, Math.sqrt(12 * Math.max(0, t - r)) + 1, x, y]); }
      return { share: n / (W * H), M, W, H }; };
    // does the look through this dot leave the home by one of its windows or its door?
    N.pane = (h, m, W, H) => { const V = E('THREE'), o = R.camera.position, q = new V.Vector3((m[2] + 0.5) / W * 2 - 1, 1 - (m[3] + 0.5) / H * 2, 0.5).unproject(R.camera).sub(o), c = Math.cos(h.ry), s = Math.sin(h.ry), ox = (o.x - h.x) * c - (o.z - h.z) * s, oz = (o.x - h.x) * s + (o.z - h.z) * c, dx = q.x * c - q.z * s, dz = q.x * s + q.z * c;
      const tx = ((dx > 0 ? 1 : -1) * h.w / 2 - ox) / dx, tz = ((dz > 0 ? 1 : -1) * h.d / 2 - oz) / dz, t = Math.min(tx, tz), y = o.y + q.y * t - h.y, a = tz < tx ? ox + dx * t : oz + dz * t, K = E('homeWins')(h), L = (tz < tx ? (dz > 0 ? [K.front] : [K.back]) : [K.left, K.right, K.side, K.sides]).filter(Array.isArray).flat(); return L.some(w => y > w.b - 0.15 && y < w.t + 0.15 && Math.min(Math.abs(a - w.c), Math.abs(a + w.c)) < w.w / 2 + 0.15); };
    N.mid = L => L.slice().sort((a, b) => a - b)[Math.floor(L.length / 2)];
    N.light = (P, y0 = 0.55) => { let s = 0, n = 0; for (let y = Math.floor(P.H * y0); y < P.H; y++) for (let x = 0; x < P.W; x++) { const o = (y * P.W + x) * 4; s += P.d[o] + P.d[o + 1] + P.d[o + 2]; n += 3; } return s / n; };
    // a home of one floor in a village, and open ground before its town
    const c = R.cities[8], h = N.h = c.houses.filter(h => h.kind === 'house' && (h.fl || 1) === 1 && h.w > 5 && !h.shop).sort((a, b) => b.w * b.d - a.w * a.d)[0]; N.c = c; const g = c.gates && c.gates[0], a = Math.atan2(h.x - c.x, h.z - c.z); N.out = [c.x + Math.sin(a) * (c.R + 26), c.z + Math.cos(a) * (c.R + 26), a];
    N.go = async (x, y, z, yaw, pitch) => { N.at(x, y, z, yaw, pitch); N.pin(); for (let i = 0; i < 40; i++) { N.hold(0); __pump(10, 16.7); await wait(3); } window.__noDraw = false; for (let i = 0; i < 6; i++) { N.hold(0); __pump(1, 16.7); await wait(120); } window.__noDraw = true; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('rain falls in thin streaks, many and faint, never as balls', T, async () => {
  const r = await page.evaluate(async () => { const N = __N, [x, z, a] = N.out; await N.go(x, realmstead.groundAt(x, z) + 0.02, z, a, 0.02); await N.run(60, 1); const m = N.marks(), long = m.M.map(q => q[0]), wide = m.M.map(q => q[1]); return { share: +m.share.toFixed(4), n: m.M.length, long: +N.mid(long).toFixed(1), wide: +N.mid(wide).toFixed(1), most: +Math.max(...wide).toFixed(1), thin: +(m.M.filter(q => q[0] > 2.5 * q[1]).length / m.M.length).toFixed(2) }; });
  console.log(J(r));
  assert.ok(r.n > 60, 'one sees it rain: ' + J(r)); assert.ok(r.thin > 0.7, 'streaks: ' + J(r)); assert.ok(r.wide < 3, 'thin: ' + J(r)); assert.ok(r.share < 0.12, 'and faint: ' + J(r)); assert.deepEqual(errors, []);
});

test('no drop falls in a room; from its door you see it rain', T, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, N = __N, h = N.h, D = E('houseDoor')(h), c = Math.cos(h.ry), s = Math.sin(h.ry), at = (lx, lz) => [h.x + lx * c + lz * s, h.z - lx * s + lz * c], out = {}, [x, z] = at(0, -0.3), y = R.floorAt(x, h.y + 0.5, z) + 0.02; await N.go(x, y, z, 0, 0.02); await N.run(90, 1); out.in = R.player.indoors;
    // round the room, three pictures each way: every drop one sees falls outside, before a window
    const L = []; for (let i = 0; i < 8; i++) { N.o[3] = i * Math.PI / 4; for (let j = 0; j < 3; j++) { await N.run(3, 1); const m = N.marks(); for (const q of m.M) L.push([i, Math.round(q[2]), Math.round(q[3]), N.pane(h, q, m.W, m.H)]); } } out.room = L; out.keys = Object.keys(E('homeWins')(h));
    // just inside the open door, looking out
    const hd = h.door || { x: 0, z: 0 }, q = Math.atan2(hd.x - h.x, hd.z - h.z); out.door = [hd.x, hd.z]; const dx = Math.sin(q), dz = Math.cos(q), px = hd.x - dx * 1.1, pz = hd.z - dz * 1.1; N.at(px, R.floorAt(px, h.y + 0.5, pz) + 0.02, pz, q, 0.02); for (const d of E('DOORL').get(h) || []) d.open = d.want = 1; await N.run(60, 1); out.see = +(N.marks().share * 100).toFixed(2); return out; });
  console.log(J(r)); assert.equal(r.in, true); assert.ok(r.room.every(q => q[3]), 'dry round the room, but for what falls before a window: ' + J(r.room)); assert.ok(r.see > 0.05, 'seen from the door: ' + J(r)); assert.deepEqual(errors, []);
});

test('drops burst on the ground and on water, and under no roof', T, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, N = __N; if (!N.is) return null; const M = E('RAINM'), out = {}, look = () => { const A = M.a[M.k], L = []; for (let j = 0; j < M.n; j++) for (let i = 0; i < M.n; i++) { const o = (j * M.n + i) * 4; L.push({ x: M.cx + (i + 0.5 - M.n / 2) * M.c, z: M.cz + (j + 0.5 - M.n / 2) * M.c, top: A[o], y: A[o + 1], k: A[o + 2] }); } return L; };
    const h = N.h, dx = Math.sin(h.ry), dz = Math.cos(h.ry), x = h.x + dx * (h.d / 2 + 5), z = h.z + dz * (h.d / 2 + 5); await N.go(x, R.floorAt(x, h.y + 1, z) + 0.02, z, h.ry + Math.PI, 0.1); await N.run(80, 1); let L = look(); const c = Math.cos(h.ry), s = Math.sin(h.ry), loc = p => { const a = p.x - h.x, b = p.z - h.z; return [Math.abs(a * c - b * s), Math.abs(a * s + b * c)]; };
    const under = L.filter(p => { const [u, v] = loc(p); return u < h.w / 2 - 0.1 && v < h.d / 2 - 0.1; }), open = L.filter(p => p.y > -900); out.cells = under.length; out.roofed = under.filter(p => p.top > h.y + 2.7 && p.top < h.y + 9).length; out.bursts = under.filter(p => p.k > 0 && p.y > -900).length; out.open = open.length; out.off = +Math.max(...open.map(p => Math.abs(p.y - Math.max(R.groundAt(p.x, p.z), E('deckAt')(p.x, p.z))))).toFixed(3);
    // by the nearest water
    let b = [1e9]; for (let i = 0; i < 4000; i++) { const a = i * 2.39996, q = i * 0.4, wx = R.player.x + Math.cos(a) * q, wz = R.player.z + Math.sin(a) * q; if (R.groundAt(wx, wz) < -0.6 && E('waterHere')(wx, -0.02, wz) && !R.cityOf(wx, wz, 10)) { b = [q, wx, wz]; break; } } out.water = Math.round(b[0]); await N.go(b[1], 0.4, b[2], 0, 0.3); await N.run(80, 1); L = look().filter(p => p.k > 0.95); out.wet = L.length; out.level = L.every(p => Math.abs(p.y) < 0.02 && R.groundAt(p.x, p.z) < 0); return out; });
  console.log(J(r)); assert.ok(r, 'a map of what is over the places round you'); assert.ok(r.cells > 20 && r.roofed === r.cells, 'its roof keeps it off: ' + J(r)); assert.equal(r.bursts, 0); assert.ok(r.open > 300 && r.off < 0.3, 'they burst on what one walks on: ' + J(r)); assert.ok(r.wet > 100 && r.level, 'rings on the water: ' + J(r)); assert.deepEqual(errors, []);
});

test('the land is dark after a shower, and dries', T, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, N = __N, x = N.c.x + 3, z = N.c.z + 26; await N.go(x, R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02, z, Math.PI, 0.5); const sky = (k, n) => { for (let i = 0; i < n; i++) { N.hold(k); E('updateWeather')(0.5); } N.hold(0); }, pic = () => +N.light(N.shoot(false)).toFixed(1); sky(0, 400); const out = { dry: pic() }; sky(1, 90); out.wet = pic(); sky(0, 40); out.half = pic(); sky(0, 360); out.again = pic(); return out; });
  console.log(J(r)); assert.ok(r.wet < r.dry * 0.9, 'darker: ' + J(r)); assert.ok(r.half > r.wet && r.half < r.dry, 'it dries by and by: ' + J(r)); assert.ok(Math.abs(r.again - r.dry) < r.dry * 0.02, 'and is as it was: ' + J(r)); assert.deepEqual(errors, []);
});

test('it costs next to nothing, and nothing at all in fair weather', T, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, N = __N, c = N.c; if (!N.is) return null; await N.go(c.x, R.floorAt(c.x, c.y + 3, c.z) + 0.02, c.z, 0, 0.1); const f = E('rainTick'), t = amt => { const L = []; N.hold(amt); for (let i = 0; i < 400; i++) { R.camera.position.x += Math.sin(i / 60) * 0.19; const t0 = performance.now(); f(0.0167); L.push(performance.now() - t0); } return [+(L.reduce((a, b) => a + b, 0) / L.length).toFixed(3), +Math.max(...L).toFixed(2)]; }; const wet = t(1), dry = t(0); return { wet, dry, shown: E('RAIN').shown }; });
  console.log(J(r)); assert.ok(r, 'the rain has a part of its own'); assert.ok(r.wet[0] < 0.5, 'ms a frame: ' + J(r)); assert.ok(r.dry[0] < 0.02 && r.shown === false, 'fair: ' + J(r)); assert.deepEqual(errors, []);
});
