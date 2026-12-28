// A river through a town, at its walls and at the water's edge (edits165). The owner, 28 December: "the tunnels that go out from the
// city under the wall don't really make sense ... It should be a great, like a metal fence or a wire fence that stops people from swimming
// through the water into the city. And I also want that bridge to follow the perimeter of the wall so that someone's able to walk along the
// edge of the wall and easily cross over the water." "I don't want steps that just go into the water completely. I kind of want a platform
// there, so that someone can go down the steps, walk on a platform, and then go into the water." "chains as guardrails between the posts
// that stand at the water's edge". So: under the wall the river is seen to run on, through bars no one fits between; the quays run up to the
// bridge that carries the wall, and you walk over it beside the wall from bank to bank; river steps end on a landing over the water, off
// which you step into the river and onto which you climb out of it; along the water's edge stand posts with chains hung from one to the
// next, which hold whoever walks and let a jump over; the stone is wet and dark just over the water, with no white line round it; and
// nothing of all this is seen from behind.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/quays.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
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
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(HELP);
  await page.evaluate(() => {
    const E = __E, R = realmstead, K = R.keys, Q = window.__Q = {}; R.INTRO.on = false; __pump(5);
    Q.towns = () => R.cities.filter(c => c.rv24);
    Q.gates = () => { const L = []; for (const c of Q.towns()) for (const o of c.outsk) if (o.t === 'wgate') L.push([c, o]); return L; };
    Q.name = c => c.kind + ' at ' + Math.round(c.x) + ',' + Math.round(c.z);
    Q.of = o => ({ x: o.x, z: o.z, s: Math.sin(o.ry), q: Math.cos(o.ry) });                                      // a piece's own frame ...
    Q.wor = (f, x, z) => [f.x + x * f.q + z * f.s, f.z - x * f.s + z * f.q]; Q.loc = (f, X, Z) => { const dx = X - f.x, dz = Z - f.z; return [dx * f.q - dz * f.s, dx * f.s + dz * f.q]; };
    Q.at = (c, p, t) => { const v = c.rv24; return [c.x + v.nx * (v.p0 + p) + v.ux * t, c.z + v.nz * (v.p0 + p) + v.uz * t]; };   // ... and the river's: p metres across it, t along it
    Q.pt = (c, X, Z) => { const v = c.rv24, dx = X - c.x, dz = Z - c.z; return [dx * v.nx + dz * v.nz - v.p0, dx * v.ux + dz * v.uz]; };
    // the river's stonework near a place (and the wall's, with wall), triangles in the world
    Q.parts = (c, x, z, r, wall) => { const L = [], V = new THREE.Vector3(), TRS = E('TRS'), M4 = E('M4');
      const put = (B, g, lx, ly, lz, lry, sx, sy, sz, col, hid, rx) => { const m = M4().multiplyMatrices(B, TRS(lx, ly, lz, lry, sx, sy, sz, rx)); if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, k = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)); V.copy(s.center).applyMatrix4(m); if (Math.hypot(V.x - x, V.z - z) - s.radius * k > r) return {};
        const A = g.attributes.position, I = g.index, n = I ? I.count : A.count, v = []; for (let i = 0; i < n; i++) { V.fromBufferAttribute(A, I ? I.getX(i) : i).applyMatrix4(m); v.push(V.x, V.y, V.z); } L.push({ v, col: String(col), surf: E('PSURF') }); return {}; };
      for (const o of c.outsk) if (['quay', 'bridge', 'wgate'].includes(o.t) && Math.hypot(o.x - x, o.z - z) < r + 16) E('riverParts24')(o, TRS(o.x, R.groundAt(o.x, o.z), o.z, o.ry, 1, 1, 1), put);
      if (wall) E('wallParts')(c, put, '#aa3333', (X, y, Z, ry) => TRS(X, y, Z, ry || 0, 1, 1, 1)); return L; };
    // stand somewhere until the land round there is laid
    Q.go = (x, z, y) => { const P = R.player; Object.assign(P, { x, z, y: y === undefined ? R.groundAt(x, z) + 0.05 : y, vx: 0, vy: 0, vz: 0, lpx: undefined, lpz: undefined, grounded: true, jumped: false, hp: 100, food: 100, warm: 100, sit: null, rung: null }); P.peakY = P.y; for (const k in K) K[k] = false; };
    Q.land = (x, z, y) => { Q.go(x, z, y); for (let i = 0; i < 12; i++) { __pump(20, 16.7); Q.go(x, z, y); } };
    // the land as it is drawn within a box of a piece's frame: triangles in the world
    Q.ground = (f, hx, hz) => { const out = [], seen = new Set(), CH = E('CHUNK'); for (let a = -1; a <= 1; a += 0.25) for (let b = -1; b <= 1; b += 0.25) { const [x, z] = Q.wor(f, a * hx, b * hz), c = E('chunks').get(E('ck')(Math.floor(x / CH), Math.floor(z / CH))); if (!c || seen.has(c)) continue; seen.add(c); if (!c.terrain) { out.missing = true; continue; }
        const p = c.terrain.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 9) { let on = false; for (let k = 0; k < 9; k += 3) { const [X, Z] = Q.loc(f, p[i + k], p[i + k + 2]); if (Math.abs(X) < hx + 2 && Math.abs(Z) < hz + 2) on = true; } if (on) for (let k = 0; k < 9; k++) out.push(p[i + k]); } } return out; };
    // the first triangle a line meets (a, b: its ends), or null
    Q.hit = (T, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; let best = 1.0001, at = -1; for (let i = 0; i < T.length; i += 9) { const e1x = T[i + 3] - T[i], e1y = T[i + 4] - T[i + 1], e1z = T[i + 5] - T[i + 2], e2x = T[i + 6] - T[i], e2y = T[i + 7] - T[i + 1], e2z = T[i + 8] - T[i + 2];
        const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-10) continue; const iv = 1 / det, tx = a[0] - T[i], ty = a[1] - T[i + 1], tz = a[2] - T[i + 2], u = (tx * px + ty * py + tz * pz) * iv; if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w = (d[0] * qx + d[1] * qy + d[2] * qz) * iv; if (w < 0 || u + w > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * iv; if (t > 0 && t < best) { best = t; at = i; } } return at < 0 ? null : best; };
    // walk toward a place with the W key for at most s seconds, until done()
    Q.walk = (x, z, s, done, o = {}) => { const P = R.player, r = { y0: 1e9, y1: -1e9, wet: false, ok: false, t: 0 }; K.KeyW = true; for (let i = 0; i < s * 60; i++) { R.cam.yaw = Math.atan2(x - P.x, z - P.z); R.step(1, 1 / 60); r.y0 = Math.min(r.y0, P.y); r.y1 = Math.max(r.y1, P.y); if (P.swimming) r.wet = true; r.t = i / 60; P.hp = Math.max(P.hp, 90); if (done ? done() : Math.hypot(x - P.x, z - P.z) < 0.35) { r.ok = true; break; } } K.KeyW = false; return r; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('under a town wall the river is seen to run on, from one side to the other', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = [];
    for (const [c, o] of __Q.gates()) { const f = __Q.of(o), v = c.rv24; __Q.land(...__Q.wor(f, 0, o.hz + 9), c.h + 0.06);
      const G = __Q.ground(f, o.hx, o.hz), [P0, T0] = __Q.pt(c, o.x, o.z); if (G.missing || !G.length) { out.push({ who: __Q.name(c), missing: true }); continue; }
      // the land under the gate as it is drawn: the river's bed all the way
      let high = -99; for (let p = -v.W + 0.6; p <= v.W - 0.6; p += 0.7) for (let t = -8; t <= 8; t += 0.7) { const [x, z] = __Q.at(c, p, T0 + t), y = 6, k = __Q.hit(G, [x, y, z], [x, y - 12, z]); if (k !== null) high = Math.max(high, y - 12 * k); }
      // looks along the river just over the water, from one side of the gate to the other: what share comes through its stone and iron
      const T = []; for (const p of __Q.parts(c, o.x, o.z, 14, true)) T.push(...p.v); for (const g of G) T.push(g); let n = 0, open = 0;
      for (let p = -v.W + 0.17; p < v.W; p += 0.193) for (const y of [0.25, 0.7, 1.1]) { n++; const [x0, z0] = __Q.at(c, p, T0 - 9), [x1, z1] = __Q.at(c, p, T0 + 9); if (__Q.hit(T, [x0, y, z0], [x1, y, z1]) === null) open++; }
      out.push({ who: __Q.name(c), high: +high.toFixed(2), open: +(open / n).toFixed(2), n }); }
    return out; });
  console.log('# under the wall ' + JSON.stringify(r)); assert.ok(r.length >= 2, 'no river gate to look at');
  for (const g of r) { assert.ok(!g.missing, g.who + ': its land was never laid'); assert.ok(g.high < -1.5, `${g.who}: the land drawn under the wall stands ${g.high} m over the water's level, where the river should run`); assert.ok(g.open > 0.4, `${g.who}: only ${Math.round(g.open * 100)}% of the looks along the river come through under the wall`); }
  assert.deepEqual(errors, []);
});

test('iron bars close every arch under the wall, on both sides, too near one another to swim between', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = [];
    for (const [c, o] of __Q.gates()) { const f = __Q.of(o), v = c.rv24, T = []; for (const p of __Q.parts(c, o.x, o.z, 14)) T.push(...p.v);
      for (const side of [-1, 1]) for (const y of [-1.2, -0.5, 0.4, 1.0]) { let run = 0, gap = 0;   // the widest clear way across the arches' line, within the last metre before each face
        for (let x = -o.hx + 0.02; x < o.hx; x += 0.02) { const a = __Q.wor(f, x, side * (o.hz + 0.05)), b = __Q.wor(f, x, side * (o.hz - 0.9)); if (__Q.hit(T, [a[0], y, a[1]], [b[0], y, b[1]]) === null) { run += 0.02; gap = Math.max(gap, run); } else run = 0; }
        // and somewhere there is a way for the eye: bars, not a wall
        out.push({ who: __Q.name(c), side, y, gap: +gap.toFixed(2) }); } }
    return out; });
  console.log('# bars ' + JSON.stringify(r)); assert.ok(r.length >= 8);
  const bad = r.filter(q => q.gap > 0.34 || q.gap < 0.08); assert.deepEqual(bad, [], 'a way wide enough to swim through, or none to look through');
});

test('the quays run up to the bridge that carries the wall, and you walk beside the wall from one bank to the other', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, out = [];
    const stand = (c, x, z) => { let y = R.groundAt(x, z); for (const w of c.cols) { if (!w.walk || w.post || w.hi === undefined) continue; const cs = Math.cos(w.rot), sn = Math.sin(w.rot), dx = x - w.x, dz = z - w.z; if (Math.abs(dx * cs - dz * sn) <= w.hx && Math.abs(dx * sn + dz * cs) <= w.hz) y = Math.max(y, w.hi); } return y; };
    for (const [c, o] of __Q.gates()) { const f = __Q.of(o), v = c.rv24, T0 = __Q.pt(c, o.x, o.z)[1], sd = Math.sign(T0), who = __Q.name(c) + (sd > 0 ? ' down' : ' up') + ' the river'; __Q.land(...__Q.wor(f, 0, o.hz + 9), c.h + 0.06);
      // the quay's edge, from the last length of it on to the bridge under the wall: town level all the way
      let open = 0; for (const ps of [-1, 1]) for (let t = Math.abs(T0) - 16; t < Math.abs(T0); t += 0.25) { const [x, z] = __Q.at(c, ps * (v.W + 0.3), sd * t), l = __Q.loc(f, x, z); if (l[1] < o.hz) break; if (stand(c, x, z) < c.h - 0.1) open += 0.25; }
      // room between the bridge's rail and the wall, along the whole of it
      const wall = c.cols.filter(w => w.wall && Math.hypot(w.x - o.x, w.z - o.z) < o.hx + 4), rail = c.cols.filter(w => !w.walk && w.hi !== undefined && w.hi > c.h + 0.8 && w.hi < c.h + 1.3 && Math.hypot(w.x - o.x, w.z - o.z) < o.hx && __Q.loc(f, w.x, w.z)[1] > 1); let room = 99, bend = 0;
      const S = c.segs.filter(s => Math.abs(__Q.pt(c, s.x, s.z)[0]) < v.W + 1 && Math.hypot(s.x - o.x, s.z - o.z) < o.hx); for (const s of S) bend += Math.sin(s.ry - o.ry) / S.length;
      for (let x = -o.Wx; x <= o.Wx; x += 0.25) { let a = 0, b = 0, z = o.hz + 0.2; const on = (L, z) => { const [X, Z] = __Q.wor(f, x, z); return L.some(w => __E('colHit')(w, X, Z, 0)); }; for (z = o.hz; z > 0 && on(rail, z - 0.02); z -= 0.02); b = z; for (z = b; z > -3 && !on(wall, z); z -= 0.02); a = z; room = Math.min(room, b - a); }
      // on foot, both ways
      const go = dir => { const a = __Q.at(c, -dir * (v.W + 2.4), T0 - sd * 13), m = __Q.at(c, -dir * (v.W + 2.4), T0 - sd * 8.5), q = __Q.wor(f, 0, 3.9), z0 = __Q.pt(c, ...q); __Q.go(a[0], a[1], c.h + 0.1); const L = [];
        L.push(__Q.walk(...m, 6)); for (const p of [-dir * (v.W + 1), 0, dir * (v.W + 1)]) { const k = -(f.s * v.nx + f.q * v.nz) / (f.q * v.nx - f.s * v.nz), x = p / (f.q * v.nx - f.s * v.nz) + k * 3.9; L.push(__Q.walk(...__Q.wor(f, x, 3.9), 7)); } const e = __Q.at(c, dir * (v.W + 2.4), T0 - sd * 13); L.push(__Q.walk(...e, 8));
        return { ok: L.map(q => q.ok ? 1 : 0).join(''), low: +(Math.min(...L.map(q => q.y0)) - c.h).toFixed(2), wet: L.some(q => q.wet) }; };
      out.push({ who, open, room: +room.toFixed(2), rails: rail.length, bend: +bend.toFixed(2), there: go(1), back: go(-1) }); }
    return out; });
  console.log('# beside the wall ' + JSON.stringify(r)); assert.ok(r.length >= 2);
  for (const g of r) { assert.ok(g.open < 0.3, `${g.who}: ${g.open} m of open bank between the quays and the bridge under the wall`); assert.ok(g.rails > 0, g.who + ': no rail over the water'); assert.ok(g.room > 1.6, `${g.who}: only ${g.room} m to walk in between the wall and the rail`); assert.ok(Math.abs(g.bend) < 0.12, `${g.who}: the bridge does not follow the wall (${g.bend} off its line)`);
    for (const w of [g.there, g.back]) { assert.equal(w.ok, '11111', `${g.who}: stopped on the way (${JSON.stringify(w)})`); assert.ok(w.low > -0.3 && !w.wet, `${g.who}: dropped ${w.low} m, or got wet`); } }
  assert.deepEqual(errors, []);
});

test('river steps end on a landing over the water; you step off it into the river, and climb out onto it again', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, out = [];
    for (const c of __Q.towns()) for (const o of c.outsk.filter(o => o.t === 'quay' && o.st)) { const v = c.rv24, f = __Q.of(o), top = c.h + 0.06; __Q.land(o.x, o.z, top + 0.05);
      const [pq, tq] = __Q.pt(c, o.x, o.z), ps = Math.sign(pq), ts = Math.sign(tq), away = ts;   // (the steps climb toward the bridge)
      // the height you stand at, along the steps' middle line from their head outward
      const h = (p, t) => { const [x, z] = __Q.at(c, p, t), e = { x, z, y: top + 0.1, r: 0.42, standTop: -1e9 }; for (const q of c.ramps) { const cs = Math.cos(q.rot), sn = Math.sin(q.rot), dx = x - q.x, dz = z - q.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; if (Math.abs(lx) <= q.hx + 0.01 && Math.abs(lz) <= q.hz + 0.01) e.standTop = Math.max(e.standTop, q.y0 + (q.y1 - q.y0) * (lx + q.hx) / (2 * q.hx)); } return e.standTop; };
      const t0 = tq - away * (o.L / 2), prof = []; for (let s = 0.1; s < o.L; s += 0.2) prof.push(+h(ps * (v.W + 0.85), t0 + away * s).toFixed(2));
      const flat = prof.filter(y => y > -1e8 && Math.abs(y - Math.min(...prof.filter(y => y > -1e8))) < 0.03).length * 0.2, low = Math.min(...prof.filter(y => y > -1e8)); let wide = 0; for (let d = -3; d < 2; d += 0.1) if (Math.abs(h(ps * (v.W + d), tq + away * (o.L / 2 - 1.2)) - low) < 0.03) wide += 0.1;
      // no bare rock in the cut: the land is drawn lower than the water all over it
      const G = __Q.ground(f, o.L / 2 + 1, o.w / 2 + 2); let rock = -99; for (let d = 0.15; d < 1.65; d += 0.25) for (let s = 0.2; s < o.L; s += 0.4) { const [x, z] = __Q.at(c, ps * (v.W + d), t0 + away * s), k = __Q.hit(G, [x, 6, z], [x, -6, z]); if (k !== null) rock = Math.max(rock, 6 - 12 * k); }
      // down the steps on foot, onto the landing, and off it into the water, never jumping
      const head = __Q.at(c, ps * (v.W + 0.85), t0 - away * 1.2), mid = __Q.at(c, ps * (v.W + 0.6), t0 + away * (o.L - 1.3)), off = __Q.at(c, ps * (v.W - 4), t0 + away * (o.L - 1.3)); __Q.go(head[0], head[1], top + 0.05);
      const a = __Q.walk(...mid, 6), onIt = +P.y.toFixed(2), dry = !P.swimming, b = __Q.walk(...off, 5, () => P.swimming && P.y < -0.5), swam = +P.y.toFixed(2);
      // and out again: a swimmer makes for the landing, then up
      const back = __Q.walk(...mid, 8, () => P.grounded && !P.swimming && P.y > 0), out1 = +P.y.toFixed(2), m2 = __Q.walk(...mid, 4), up = __Q.walk(...head, 8), end = +(P.y - top).toFixed(2);
      out.push({ who: __Q.name(c) + ' ps ' + ps + ' ts ' + ts, rock: +rock.toFixed(2), low, flat: +flat.toFixed(1), wide: +wide.toFixed(1), a: a.ok, onIt, dry, b: b.ok, swam, back: back.ok, out1, up: up.ok, end }); }
    return out; });
  console.log('# landings ' + JSON.stringify(r)); assert.ok(r.length >= 4, 'river stairs to try: ' + r.length);
  for (const s of r) { assert.ok(s.low > 0.1 && s.low < 0.6, `${s.who}: the steps' foot lies ${s.low} m over the water`); assert.ok(s.rock > -90 && s.rock < 0, `${s.who}: bare rock up to ${s.rock} m stands in the cut of the steps`); assert.ok(s.flat >= 2.4 && s.wide >= 2, `${s.who}: the landing is ${s.flat} by ${s.wide} m`);
    assert.ok(s.a && s.dry && Math.abs(s.onIt - s.low) < 0.1, `${s.who}: walking down ended at ${s.onIt} m (${JSON.stringify(s)})`); assert.ok(s.b && s.swam < -0.5, `${s.who}: could not step off into the water (${JSON.stringify(s)})`); assert.ok(s.back && s.up && s.end > -0.3, `${s.who}: could not climb out (${JSON.stringify(s)})`); }
  assert.deepEqual(errors, []);
});

test('posts stand along the water\'s edge with chains hung from one to the next', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = [], R = realmstead;
    for (const c of __Q.towns()) { const C = c.chains || [], v = c.rv24, who = __Q.name(c), top = c.h + 0.06; if (!C.length) { out.push({ who, spans: 0 }); continue; }
      // the edge of either quay, a metre at a time: a chain within half a metre of it, but for the landing's open side, the stairs' head and the ends
      let bare = 0, n = 0; const near = (x, z) => { let d = 9; for (const s of C) { const ax = s.a[0], az = s.a[2], bx = s.b[0], bz = s.b[2], L = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L)); d = Math.min(d, Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z)); } return d; };
      for (const o of c.outsk.filter(o => o.t === 'quay')) { const f = __Q.of(o), ps = o.ps, zw = -ps * o.w / 2 + (o.st ? ps * 1.7 : 0); for (let x = -o.L / 2 + 0.5; x < o.L / 2 - 0.4; x += 0.5) { n++; if (near(...__Q.wor(f, x, zw)) > 0.75) bare++; } }
      // each span: its ends at posts drawn there, its middle hanging lower, no longer than a stride or three
      const len = C.map(s => Math.hypot(s.b[0] - s.a[0], s.b[2] - s.a[2])), P = []; for (const o of c.outsk.filter(o => o.t === 'quay')) for (const p of __Q.parts(c, o.x, o.z, o.L / 2 + 4)) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.v.length; i += 3) { x0 = Math.min(x0, p.v[i]); x1 = Math.max(x1, p.v[i]); y0 = Math.min(y0, p.v[i + 1]); y1 = Math.max(y1, p.v[i + 1]); z0 = Math.min(z0, p.v[i + 2]); z1 = Math.max(z1, p.v[i + 2]); } if (x1 - x0 < 0.6 && z1 - z0 < 0.6 && y1 > top + 0.6 && y0 < top + 0.1) P.push([(x0 + x1) / 2, (z0 + z1) / 2, y1]); }
      const lost = C.filter(s => [s.a, s.b].some(e => !P.some(p => Math.hypot(p[0] - e[0], p[1] - e[2]) < 0.3 && e[1] < p[2] && e[1] > top + 0.5))).length;
      // drawn: near you every span is there, link by link; further off as plainer ones
      const s = C[C.length >> 1], m = [(s.a[0] + s.b[0]) / 2, (s.a[2] + s.b[2]) / 2]; let D = null; if (typeof __E('typeof chainsTick') === 'string' && __E('typeof chainsTick') === 'function') { __Q.go(m[0], m[1], top + 0.1); Object.assign(R.cam, { dist: 6, pitch: 0.4 }); __pump(6, 16.7); D = __E('({near:CHAINS.near.count,far:CHAINS.far.count,links:CHAINS.near.geometry.attributes.position.count})'); }
      out.push({ who, spans: C.length, bare, n, long: +Math.max(...len).toFixed(2), short: +Math.min(...len).toFixed(2), posts: P.length, lost, D }); }
    return out; });
  console.log('# chains ' + JSON.stringify(r)); assert.ok(r.length >= 1);
  for (const t of r) { assert.ok(t.spans > 8, `${t.who}: ${t.spans} chains along its quays`); assert.ok(t.bare / t.n < 0.06, `${t.who}: ${t.bare} of ${t.n} places on the quays' edge have no chain`); assert.ok(t.long < 2.9 && t.short > 0.5, `${t.who}: chains from ${t.short} to ${t.long} m`); assert.equal(t.lost, 0, `${t.who}: ${t.lost} chains hang from no post`); assert.ok(t.D && t.D.near >= 2 && t.D.links > 300, `${t.who}: drawn near you: ${JSON.stringify(t.D)}`); }
  assert.deepEqual(errors, []);
});

test('the chains hold whoever walks at them, and a jump clears them', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, out = [];
    for (const c of __Q.towns()) { const v = c.rv24, top = c.h + 0.06, o = c.outsk.filter(o => o.t === 'quay' && !o.st && o.k >= 3)[0], f = __Q.of(o), ps = o.ps; __Q.land(o.x, o.z, top + 0.05);
      const a = __Q.wor(f, 0.4, -ps * o.w / 2 + ps * 2.4), b = __Q.wor(f, 0.4, -ps * o.w / 2 - ps * 5), p = () => ps * __Q.pt(c, P.x, P.z)[0] - v.W;
      __Q.go(a[0], a[1], top + 0.05); __Q.walk(...b, 3, () => P.swimming); const held = { p: +p().toFixed(2), y: +(P.y - top).toFixed(2), railed: P.railed !== undefined && R.time - P.railed < 0.01 };
      // someone else, walking into it
      const m = { x: a[0], z: a[1], y: top, r: 0.42, kind: 'soldier', standTop: -1e9 }; for (let i = 0; i < 80; i++) { m.x += (b[0] - a[0]) / 80 * 0.8; m.z += (b[1] - a[1]) / 80 * 0.8; __E('pushOut')(m, false); } const other = +(ps * __Q.pt(c, m.x, m.z)[0] - v.W).toFixed(2);
      // with a run and a jump
      __Q.go(a[0], a[1], top + 0.05); let i = 0; R.keys.KeyW = true; for (; i < 180 && !P.swimming; i++) { R.cam.yaw = Math.atan2(b[0] - P.x, b[1] - P.z); if (p() < 1.5) R.keys.Space = true; R.step(1, 1 / 60); } R.keys.KeyW = R.keys.Space = false; out.push({ who: __Q.name(c), held, other, jumped: P.swimming, at: +p().toFixed(2) }); }
    return out; });
  console.log('# held ' + JSON.stringify(r)); assert.ok(r.length >= 1);
  for (const t of r) { assert.ok(t.held.p > 0.3 && t.held.y > -0.1 && !t.held.railed, `${t.who}: walking at the edge ended ${t.held.p} m from it (${JSON.stringify(t.held)})`); assert.ok(t.other > 0.3, `${t.who}: someone else got to ${t.other} m from the edge`); assert.ok(t.jumped, `${t.who}: a jump did not clear the chain`); }
  assert.deepEqual(errors, []);
});

test('from the quays, the landings, the bridge by the wall and the water at its bars nothing is seen from behind', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const out = {}, g = realmstead.groundAt; let n = 0;
    const look = (c, x, z, eyes, who) => { n++; const T = { v: [], c: [] }, add = (v, name) => { for (let i = 0; i < v.length; i += 9) { let near = false; for (let k = 0; k < 9; k += 3) if (Math.hypot(v[i + k] - x, v[i + k + 2] - z) < 19) near = true; if (!near) continue; for (let k = 0; k < 9; k += 3) T.v.push(v[i + k] - x, v[i + k + 1], v[i + k + 2] - z); T.c.push(name); } };
      for (const p of __Q.parts(c, x, z, 17, true)) add(p.v, p.col + ' ' + p.surf); add(__Q.ground({ x, z, s: 0, q: 1 }, 17, 17), 'land');
      for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, b = (k + 1) / 24 * 6.2832, R = 16.5, p = (q, y) => [Math.cos(q) * R, y, Math.sin(q) * R]; T.v.push(...p(a, -30), ...p(b, -30), ...p(b, 40), ...p(a, -30), ...p(b, 40), ...p(a, 40)); T.c.push('round it', 'round it'); }
      const b = __F.behind(T, eyes.map(e => [e[0] - x, e[1], e[2] - z]), 420); for (const k in b) if (k !== 'land') { const q = out[k] || (out[k] = Object.assign({ who, eye: b[k].eye.map(v => +v.toFixed(1)), at: b[k].at.map(v => +v.toFixed(1)) }, { n: 0 })); q.n += b[k].n; } };
    for (const [c, o] of __Q.gates()) { const f = __Q.of(o), top = c.h + 0.06; __Q.land(...__Q.wor(f, 0, o.hz + 6), top); const v = c.rv24, k = -(f.s * v.nx + f.q * v.nz) / (f.q * v.nx - f.s * v.nz), wx = (p, z) => p / (f.q * v.nx - f.s * v.nz) + k * z;   // (x across the platform of a place in the river, p from its middle)
      const E = [[wx(-3, o.hz + 1.6), o.hz + 1.6, 0.75], [wx(2, o.hz + 3), o.hz + 3, 0.75], [wx(0, -o.hz - 1.6), -o.hz - 1.6, 0.75], [wx(3, -o.hz - 3), -o.hz - 3, 0.75], [0, 3.6, top + 1.6], [6, 3.2, top + 1.6], [-6, 3.4, top + 1.6], [0, -3, top + 1.6]].map(([a, b, y]) => { const [X, Z] = __Q.wor(f, a, b); return [X, y, Z]; }); look(c, o.x, o.z, E, __Q.name(c) + ' gate'); }
    for (const c of __Q.towns()) { const S = c.outsk.filter(o => o.t === 'quay' && o.st)[0], f = __Q.of(S), v = c.rv24, top = c.h + 0.06, ps = S.ps, zw = -ps * S.w / 2; __Q.land(S.x, S.z, top);
      const on = x => { const [X, Z] = __Q.wor(f, x, zw + ps * 0.8), e = { x: X, z: Z, y: top + 0.1, r: 0.42, standTop: -1e9 }; for (const q of c.ramps) { const cs = Math.cos(q.rot), sn = Math.sin(q.rot), dx = X - q.x, dz = Z - q.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; if (Math.abs(lx) <= q.hx && Math.abs(lz) <= q.hz) e.standTop = Math.max(e.standTop, q.y0 + (q.y1 - q.y0) * (lx + q.hx) / (2 * q.hx)); } return Math.max(0, e.standTop) + 1.6; };   // (an eye's height on the steps and the landing)
      look(c, S.x, S.z, [[0, zw + ps * 3, top + 1.6], [-3, zw + ps * 2.6, top + 1.6], [3, zw + ps * 2.6, top + 1.6], [-2.4, zw + ps * 0.8, on(-2.4)], [2.4, zw + ps * 0.8, on(2.4)], [0, zw - ps * 4, 0.7], [-4, zw - ps * 3, 0.7], [4, zw - ps * 3, 0.7]].map(([a, b, y]) => { const [X, Z] = __Q.wor(f, a, b); return [X, y, Z]; }), __Q.name(c) + ' stairs');
      const B = c.outsk.find(o => o.t === 'bridge'), h = __Q.of(B); __Q.land(B.x, B.z, top); look(c, B.x, B.z, [[0, 0, top + 1.6], [-7, 1, top + 1.6], [0, 8, 0.7], [2, -8, 0.7], [2 * v.W / v.n * 0.5 * (v.n % 2 ? 0 : 1), 1.5, 0.75]].map(([a, b, y]) => { const [X, Z] = __Q.wor(h, a, b); return [X, y, Z]; }), __Q.name(c) + ' bridge'); }
    return { n, out }; });
  console.log('# from behind ' + JSON.stringify(r)); assert.ok(r.n >= 4); assert.deepEqual(Object.keys(r.out), [], 'seen from behind: ' + JSON.stringify(r.out).slice(0, 1500));
});

test('at the river\'s stone there is no white line: the wall is wet and dark just over the water', { timeout: 400000 }, async () => {
  const at = await page.evaluate(() => { const R = realmstead, c = __Q.towns()[0], v = c.rv24, top = c.h + 0.06, o = c.outsk.filter(o => o.t === 'quay' && !o.st && o.k >= 3 && o.k <= 6)[0], t = __Q.pt(c, o.x, o.z)[1], ps = o.ps; window.__at = { c, v, top, t, ps }; const [x, z] = __Q.at(c, -ps * (v.W + 1.2), t); __Q.land(x, z, top + 0.05); return { t, ps }; });
  await page.evaluate(() => { window.__noDraw = false; __E('prewarm')(); });
  for (let i = 0; i < 40; i++) { await page.evaluate(() => { const { c, v, top, t, ps } = window.__at, R = realmstead, P = R.player, [x, z] = __Q.at(c, -ps * (v.W + 1.2), t), [bx, bz] = __Q.at(c, ps * v.W, t); __Q.go(x, z, top + 0.02); R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 5; w.amt = 0; __E('CAMV').always = true; R.cam.dist = 0.01; R.cam.yaw = Math.atan2(bx - x, bz - z); R.cam.pitch = 0.36; __pump(6, 16.7); }); await sleep(60); }
  const r = await page.evaluate(() => { const { c, v, t, ps } = window.__at, R = realmstead, cam = R.camera, rd = R.renderer, gl = rd.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; __pump(1, 16.7); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const V = new THREE.Vector3(), see = (p, dt, y) => { const [x, z] = __Q.at(c, p, t + dt); V.set(x, y, z).project(cam); const i = Math.round((V.x + 1) / 2 * W), j = Math.round((V.y + 1) / 2 * H); if (i < 0 || j < 0 || i >= W || j >= H) return null; const k = (j * W + i) * 4; return 0.28 * px[k] + 0.62 * px[k + 1] + 0.1 * px[k + 2]; };
    const med = L => L.filter(q => q !== null).sort((a, b) => a - b), row = (p, y) => { const L = med(Array.from({ length: 41 }, (_, i) => see(p, -3 + i * 0.15, y))); return { mid: L[L.length >> 1], top: L[Math.floor(L.length * 0.9)], n: L.length }; };
    const wall = [1.9, 1.5].map(y => row(ps * v.W, y)), wet = [0.1, 0.18].map(y => row(ps * v.W, y)), rim = [0.03, 0.08, 0.14, 0.2, 0.27].map(d => row(ps * (v.W - d), 0)), out = [1.2, 1.6].map(d => row(ps * (v.W - d), 0)); return { wall, wet, rim, out, W, H }; });
  console.log('# the edge ' + JSON.stringify(r)); const m = L => L.reduce((a, q) => a + q.mid, 0) / L.length, top = L => Math.max(...L.map(q => q.top));
  assert.ok(r.wall[0].n > 20 && r.rim[0].n > 20, 'the far quay is not in the picture'); assert.ok(m(r.wet) < m(r.wall) * 0.86, `the stone just over the water is ${m(r.wet).toFixed(0)}, higher up ${m(r.wall).toFixed(0)}: not wet`);
  assert.ok(top(r.rim) < Math.max(top(r.out), m(r.wet)) * 1.12 + 6, `the water's edge is ${top(r.rim).toFixed(0)} bright, the water beside it ${top(r.out).toFixed(0)}, the stone over it ${m(r.wet).toFixed(0)}: a white line`);
  assert.deepEqual(errors, []);
});
