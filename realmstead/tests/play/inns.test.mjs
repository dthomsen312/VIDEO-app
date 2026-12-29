// The inns along the roads (edits172). The owner, 28 December: "The taverns still look outdated, the windows don't work, the layout doesn't make
// sense. I want there to be 2 floors. And you're able to rent a room for the night on the 2nd floor. If you pay for it.", "The player should be
// able to close and open all doors in the game", "I want all windows in the game to be see-through". The towns' taverns had it (edits169); the
// inns by the roads were still one room of boxes: painted windows, a gap for a door, two beds in the bar, nobody there, and a roof on four posts
// for a stable with no horse in it.
// So: every inn stands where it stood, and is a tavern as the towns have them, with a keeper and travellers, three rooms above, steps up to its
// door that never reach the road, and a stable where the horse stands that you hire.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/inns.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { CUTS } from './cutfind.mjs';
import { TAV } from './tavhelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
// where the inns of the world stood before they were houses (two or three roads of a new world are not laid alike each time, and an inn beside one stands
// some metres off or is another inn; in a saved world the roads are kept, and the inns with them)
const WAS = { 4242: 'Green Anvil 541 -1750|Crooked Crown 110 -861|Merry Wheel 191 -1125|Green Crown 281 0|Old Kettle 176 542|Crooked Hound 320 1066|Drowned Hound 501 1304|Sleeping Ferryman -332 -946|Laughing Crown -956 -1327|Crooked Kettle -709 -1217|Old Lantern 1199 -999|Sleeping Harp 942 -865|Merry Kettle -1081 -1932|Drowned Wheel -1080 -1636|Crooked Stag 783 -93|Old Harp 764 -409' };
let browser, page;
const errors = [];
const say = L => J(L.slice(0, 8)) + (L.length > 8 ? ' and ' + (L.length - 8) + ' more' : '');

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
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
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok && __E('BEASTS').ready))) break; await sleep(250); }
  await page.evaluate(HELP); await page.evaluate(CUTS); await page.evaluate(TAV);
  await page.evaluate(() => {
    const E = __E, R = realmstead, T = __T, K = R.keys, N = window.__N = {};
    // the roads laid to the last, the inns beside them
    N.lay = () => { let k = 0; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50); E('innScan')(); E('innGridBuild')(); }; N.lay();
    N.all = () => R.INNS.map(n => ({ n, h: n.houses && n.houses[0] || null })).filter(o => o.h);
    N.name = n => n.name + ' at ' + Math.round(n.x) + ',' + Math.round(n.z);
    N.at = (n, x, z) => E('rotL')(n.x, n.z, n.face, x, z);
    // before its door, on the road's side; there, its people made, for a while
    N.go = (n, x = 1, z = 11.5) => { const p = N.at(n, x, z); T.put(p[0], R.groundAt(p[0], p[1]), p[1]); R.cam.yaw = n.face + Math.PI; };
    N.wake = (n, x, z) => { N.go(n, x, z); for (let i = 0; i < 80 && !(n.mesh && n.folk && n.folk.length && !n.folkQ); i++) { R.step(6, 1 / 60); __pump(1, 16.7); N.go(n, x, z); } };
    // how high someone stands at a place of an inn's own frame, coming from height y (nothing where something is in the way)
    const e = { r: 0.42, fac: null, x: 0, z: 0, y0: 0 }, push = E('pushOut');
    N.free = (n, x, z, y) => { const p = N.at(n, x, z); e.x = p[0]; e.z = p[1]; e.y0 = y === undefined ? R.groundAt(p[0], p[1]) : y; push(e, 2); if (Math.hypot(e.x - p[0], e.z - p[1]) >= 0.03) return null; const top = e.standTop > -1e8 && e.standTop <= e.y0 + 0.76 ? e.standTop : -1e9; return Math.max(R.groundAt(p[0], p[1]), top); };
    // a way from one place to another, a fifth of a metre at a step, the ground, the steps and the house as they are; and how high one stands on it
    N.way = (n, from, to, r = 0.3, box = [-9, 14, -8, 13]) => { const G = 0.2, nx = Math.round((box[1] - box[0]) / G) + 1, nz = Math.round((box[3] - box[2]) / G) + 1, X = i => box[0] + (i % nx) * G, Z = i => box[2] + Math.floor(i / nx) * G, id = (x, z) => Math.round((z - box[2]) / G) * nx + Math.round((x - box[0]) / G), prev = new Int32Array(nx * nz).fill(-2), Y = new Float32Array(nx * nz);
      const a = id(...from), y0 = N.free(n, X(a), Z(a)); if (y0 === null) return null; const Q = [a]; prev[a] = -1; Y[a] = y0;
      for (let k = 0; k < Q.length; k++) { const i = Q[k]; if (Math.hypot(X(i) - to[0], Z(i) - to[1]) < r && (to[2] === undefined || Math.abs(Y[i] - to[2]) < 0.4)) { const L = []; for (let j = i; j >= 0; j = prev[j]) L.push([X(j), Z(j)]); return { way: L.reverse(), y: Y[i] }; }
        const ix = i % nx, iz = Math.floor(i / nx); for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const jx = ix + u, jz = iz + w; if (jx < 0 || jz < 0 || jx >= nx || jz >= nz) continue; const j = jz * nx + jx; if (prev[j] !== -2) continue; const y = N.free(n, X(j), Z(j), Y[i]); if (y === null) continue; if (Y[i] - y > 1) continue; prev[j] = i; Y[j] = y; Q.push(j); } }
      return null; };
    // everything an inn is made of, as it goes into its shape: {g, m, c, surf, th: which of its things, house: of the house itself}
    N.parts = n => { const G = E('innShape')(n); let r; do r = G.next(); while (!r.done); return r.value.big.concat(r.value.sm).map(p => Object.assign(p, { house: p.by !== undefined })); };
  });
});
after(async () => { if (browser) await browser.close(); });

test('every inn stands where it stood, by the same name: a tavern of two floors with three rooms, its door to the road, a stable beside it', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, out = { is: [], bad: [], n: R.INNS.length };
    for (const n of R.INNS) { out.is.push(n.name.slice(4) + ' ' + Math.round(n.x) + ' ' + Math.round(n.z)); const no = w => out.bad.push(N.name(n) + ': ' + w), h = n.houses && n.houses[0]; const s = n.stations; if (s[0].kind !== 'inn' || s[1].kind !== 'stable') no('stations'); const q = N.at(n, 9.6, 1.6); if (Math.hypot(s[1].x - q[0], s[1].z - q[1]) > 0.05) no('the stable is elsewhere');
      if (!h) { no('no house'); continue; } if (h.kind !== 'house' || h.shop !== 'tavern' || h.fl !== 2) no(h.kind + ' ' + h.shop + ' ' + h.fl); if (Math.hypot(h.x - n.x, h.z - n.z) > 0.1 || Math.abs(Math.sin(h.ry - n.face)) > 1e-6 || Math.cos(h.ry - n.face) < 0) no('not on its place, or not to the road');
      const beds = T.st(n, h, 'bed'), ch = T.st(n, h, 'chest'); if (beds.length !== 3 || beds.some(b => !b.L) || new Set(beds.map(b => b.s.room)).size !== 3) no('rooms ' + beds.map(b => b.L + ':' + b.s.room)); if (ch.length !== 3) no('chests ' + ch.length); if (T.st(n, h, 'shop').length !== 1) no('bars ' + T.st(n, h, 'shop').length); if (T.st(n, h, 'hearth').length !== 1) no('no fire'); if (T.st(n, h, 'seat').length < 8) no('seats ' + T.st(n, h, 'seat').length); }
    return out; });
  console.log(r.n + ' inns'); if (WAS[SEED]) { const gone = WAS[SEED].split('|').filter(w => !r.is.includes(w)); assert.ok(gone.length < 5, 'not where they stood: ' + gone); } assert.ok(r.n > 8); assert.equal(r.bad.length, 0, say(r.bad));
});

test('from the road one walks up to the door, in, to the bar, up to a room and down and out again, on level ground and on a slope; no step reaches the road', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, out = { walks: [], bad: [], steps: [], A: N.all().length }, high = o => { const D = E('houseDoor')(o.h).dx, p = N.at(o.n, D, o.h.d / 2 + 0.6); return o.h.y - R.groundAt(p[0], p[1]); }; T.hour(0.25);
    // each: a way over the ground and the steps to its door, and the steps clear of the road
    for (const { n, h } of N.all()) { const D = E('houseDoor')(h).dx, w = N.way(n, [1, 11.6], [D, h.d / 2 - 0.8, h.y + 0.13]); if (!w) out.bad.push(N.name(n) + ': no way in from the road, its door ' + high({ n, h }).toFixed(2) + ' up'); let k = 0; for (const q of n.ramps || []) { const c = Math.cos(q.rot), s = Math.sin(q.rot); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const x = q.x + a * q.hx * c + b * q.hz * s, z = q.z - a * q.hx * s + b * q.hz * c, [lx, lz] = T.loc(h, x, z); if (lz < h.d / 2) continue; k = Math.max(k, lz); if (E('onRoad')(x, z, 0.3)) out.bad.push(N.name(n) + ': its steps lie on the road at ' + lx.toFixed(1) + ',' + lz.toFixed(1)); } } out.steps.push(+k.toFixed(1)); }
    const L = N.all().sort((a, b) => high(a) - high(b)); for (const { n, h } of L.length ? [L[0], L[Math.floor(L.length / 2)], L[L.length - 1]] : []) { const o = { n: N.name(n), up: +high({ n, h }).toFixed(2) }, P = R.player, D = E('houseDoor')(h).dx, S = E('stairOf')(h), sx = (S.x0 + S.x1) / 2, foot = () => T.loc(h, P.x, P.z).map(v => Math.round(v * 10) / 10); out.walks.push(o); N.wake(n); T.away(h); N.go(n); const w = N.way(n, [1, 11.6], [D, h.d / 2 - 0.8, h.y + 0.13]); if (!w) continue;
      o.in = T.go(h, w.way, 20); o.y = +(P.y - h.y).toFixed(2); T.away(h); const bar = T.st(n, h, 'shop')[0]; o.bar = T.go(h, T.walk(h, 0, foot()).way(bar.lx, bar.lz, 0.4)); o.foot = T.go(h, T.walk(h, 0, foot()).way(sx, S.zb + 0.5, 0.2)); o.up1 = T.go(h, [[sx, S.zb], [sx, S.zt - 0.5]]); const U = T.walk(h, 1, [sx, S.zt - 0.5]), b = T.st(n, h, 'bed')[2], v = U.way(b.lx, b.lz, 0.4); o.bed = T.go(h, v); o.yb = +(P.y - h.y).toFixed(2); o.back = T.go(h, v.slice().reverse()); o.down = T.go(h, [[sx, S.zt + 0.1], [sx, S.zb + 0.5]]); T.away(h);
      const W2 = T.walk(h, 0, foot()); o.door = T.go(h, W2.way(D, h.d / 2 - 0.8, 0.3)); o.out = T.go(h, w.way.slice().reverse(), 20); o.yo = +(P.y - R.groundAt(P.x, P.z)).toFixed(2); }
    return out; });
  console.log('the furthest step before the house: ' + r.steps + '\n' + r.walks.map(J).join('\n'));
  assert.ok(r.A > 8, 'inns with a house: ' + r.A); assert.equal(r.bad.length, 0, say(r.bad)); assert.equal(r.walks.length, 3);
  for (const o of r.walks) { assert.ok(o.in && Math.abs(o.y - 0.13) < 0.08, 'in by its door: ' + J(o)); assert.ok(o.bar && o.foot && o.up1 && o.bed && Math.abs(o.yb - 3) < 0.1, 'to the bar and up to a bed: ' + J(o)); assert.ok(o.back && o.down && o.door && o.out && Math.abs(o.yo) < 0.1, 'and out to the road: ' + J(o)); }
  assert.deepEqual(errors, []);
});

test('its walls, floors and stable hold whoever comes there, also where it is not drawn', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, bad = [], e = { r: 0.4, fac: null }, push = E('pushOut'); let n0 = 0; const P = R.player, sp = R.spawn; T.put(sp.x, R.groundAt(sp.x, sp.z), sp.z); __pump(3, 16.7);
    for (const { n, h } of N.all().filter(o => Math.hypot(o.n.x - P.x, o.n.z - P.z) > 620)) { n0++; if (n.mesh) bad.push(N.name(n) + ' is drawn from ' + Math.round(Math.hypot(n.x - P.x, n.z - P.z)) + ' m');
      for (const [x, z] of [[-h.w / 2, 0], [h.w / 2, 0], [0, -h.d / 2], [-1.5, h.d / 2]]) { const p = N.at(n, x, z); Object.assign(e, { x: p[0], z: p[1], y0: h.y + 0.13 }); push(e, 2); if (Math.hypot(e.x - p[0], e.z - p[1]) < 0.1) bad.push(N.name(n) + ': through its wall at ' + x.toFixed(1) + ',' + z.toFixed(1)); }
      for (const [x, z, y] of [[0.6, 0.4, 0.13], [0.6, 0.4, 3.0]]) { const p = N.at(n, x, z); Object.assign(e, { x: p[0], z: p[1], y0: h.y + y }); push(e, 2); if (Math.abs(e.standTop - h.y - y) > 0.06) bad.push(N.name(n) + ': its floor at ' + y + ' holds you at ' + (e.standTop - h.y).toFixed(2)); }
      const p = N.at(n, 9.4, -3.55); Object.assign(e, { x: p[0], z: p[1], y0: R.groundAt(p[0], p[1]) }); push(e, 2); if (Math.hypot(e.x - p[0], e.z - p[1]) < 0.1) bad.push(N.name(n) + ': through the back of its stable'); }
    return { bad, n: n0 }; });
  console.log(r.n + ' inns far off'); assert.ok(r.n >= 5); assert.equal(r.bad.length, 0, say(r.bad));
});

test('nothing in it or by it stands in anything else, hangs in the air or lies under the ground', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, F = __F, CW = __CW, R = realmstead, bad = [], seen = new Map(), n0 = { pieces: 0, things: 0, posts: 0 }, V = new THREE.Vector3();
    for (const { n, h } of N.all()) { const no = w => bad.push(N.name(n) + ': ' + w), L = E('homeFurn')(h); n0.pieces += L.length; for (const o of F.intoHouse(h)) no(o.what + (o.at ? ' at ' + o.at.join() : '')); for (const o of F.intoEach(h, seen)) no(o.what + (o.at ? ' at ' + o.at.join() : ''));
      const Pt = N.parts(n), M = new Map(), dy = h.y - n.y; for (const p of Pt) { let o = M.get(p.th); if (!o) M.set(p.th, o = CW.own('thing', String(p.th), 0, 0)); if (p.house) o.house = true; CW.put(o)(p.m, p.g, 0, 0, 0, 0, 1, 1, 1, p.c); } const A = [...M.values()]; n0.things += A.length;
      for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const c = CW.cross(A[i], A[j]); if (c && c.len > 0.02) no('thing ' + A[i].n + ' x ' + A[j].n + ' ' + c.len.toFixed(2) + ' m at ' + c.at.map(v => v.toFixed(2)) + ' ' + c.p.c + ' ' + c.q.c); }
      // what stands before the front (a bench, a cask), on its own ground
      for (const p of E('boardSet')(h).L) if (!p.sign && /table|barrel/.test(p.k)) { const q = F.shape(p), [x, z] = T.wor(h, p.x, p.z), g = R.groundAt(x, z) - h.y; if (Math.abs(q.lo[1] - g) > 0.1) no('the ' + p.k + ' outside ' + (q.lo[1] - g).toFixed(2) + ' over the ground'); }
      // the ground comes up through no floor, and the house and all that stands on the ground goes down into it
      let hi = -9; for (let x = -h.w / 2 + 0.3; x < h.w / 2 - 0.2; x += 0.4) for (let z = -h.d / 2 + 0.3; z < h.d / 2 - 0.2; z += 0.4) { const p = N.at(n, x, z); hi = Math.max(hi, R.groundAt(p[0], p[1]) - h.y - 0.13); } if (hi > 0.02) no('the ground ' + hi.toFixed(2) + ' over its floor');
      const G = (x, z) => { const p = N.at(n, x, z); return R.groundAt(p[0], p[1]) - n.y; };
      // round the house's foot, every quarter of a metre: from outside something of it is met just over the ground
      const H = A.find(o => o.house); const W = h.w / 2, D = h.d / 2; for (const [ax, az, bx, bz, ox, oz] of [[-W, D, W, D, 0, 1], [-W, -D, W, -D, 0, -1], [-W, -D, -W, D, -1, 0], [W, -D, W, D, 1, 0]]) for (let t = 0.03; t < 1; t += 0.06) { const x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = G(x + ox * 0.25, z + oz * 0.25) + 0.05; if (y > dy + 0.1) continue; let met = false; for (const o of A) { const c = CW.eye(o, [x + ox * 1.6, y, z + oz * 1.6], [x - ox * 0.35, y, z - oz * 0.35]); if (c && c.t < 1) { met = true; break; } } if (!met) { no('one sees under the house at ' + x.toFixed(1) + ',' + z.toFixed(1) + ', ' + (dy + 0.1 - y).toFixed(2) + ' under its floor'); break; } }
      // upright posts: their feet in the ground
      for (const o of A) if (!o.house) for (const p of o.parts) { const b = p.bx; if (b[3] - b[0] > 0.4 || b[5] - b[2] > 0.4 || b[4] - b[1] < 1.2) continue; n0.posts++; const g = G((b[0] + b[3]) / 2, (b[2] + b[5]) / 2); if (b[1] > g + 0.02 && b[1] - g < 0.9) no('a post ' + (b[1] - g).toFixed(2) + ' over the ground at ' + b[0].toFixed(1) + ',' + b[2].toFixed(1)); } }
    return { bad, n0, N: N.all().length }; });
  console.log(r.N + ' inns: ' + J(r.n0)); assert.ok(r.N > 8 && r.n0.things > r.N * 4, 'looked at: ' + r.N + ' ' + J(r.n0)); assert.equal(r.bad.length, 0, say(r.bad));
});

test('its door and the doors of its rooms open and shut by your hand, and you see in and out by every window', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, CW = __CW, R = realmstead, out = { bad: [], w: 0, d: [] }; const met = (o, a, b) => { const e = CW.eye(o, a, b); return !!e && e.t < 1; };
    for (const { n, h } of N.all()) { const D = E('doorsOf')(h); if (D.length !== 4 || D.some(d => d.no)) out.bad.push(N.name(n) + ': doors ' + D.map(d => d.k + (d.no ? ' stuck' : ''))); const o = CW.house(h), W = E('homeWins')(h), U = W.up[1];
      const see = (c, y, X, s, half, w) => { out.w++; for (const [u, v] of [[-0.14, 0.17], [0.14, 0.17], [-0.14, -0.17], [0.14, -0.17]]) { const at = q => X ? CW.wor(h, c + u, y + v, s * (half + q)) : CW.wor(h, s * (half + q), y + v, c + u); if (met(o, at(-0.95), at(2.6)) || met(o, at(2.6), at(-0.95))) { out.bad.push(N.name(n) + ': ' + w + ' at ' + c.toFixed(2)); return; } } };
      for (const q of W.front) if (!q.door) see(q.c, (q.b + q.t) / 2, true, 1, h.d / 2, 'front'); for (const q of W.back) see(q.c, (q.b + q.t) / 2, true, -1, h.d / 2, 'back'); for (const q of W.left) see(q.c, (q.b + q.t) / 2, false, -1, h.w / 2, 'left'); for (const q of W.right) see(q.c, (q.b + q.t) / 2, false, 1, h.w / 2, 'right'); U[0].forEach(q => see(q.c, (q.b + q.t) / 2, true, 1, h.d / 2, 'front above')); U[1].forEach(q => see(q.c, (q.b + q.t) / 2, true, -1, h.d / 2, 'back above')); U[2].forEach(q => see(q.c, (q.b + q.t) / 2, false, -1, h.w / 2, 'left above')); U[3].forEach(q => see(q.c, (q.b + q.t) / 2, false, 1, h.w / 2, 'right above')); }
    const q = N.all()[1]; if (q) { const { n, h } = q; T.hour(0.25); N.wake(n); T.away(h); const D = E('doorsOf')(h); for (const d of [D.find(d => d.k === 'front'), D.find(d => d.k === 'room')]) { const [lx, lz] = T.loc(h, d.wx, d.wz), z = d.L ? lz : lz - 1.1, x = d.L ? lx - 1.1 : lx; T.stand(h, x, z, d.L, d.L ? Math.PI / 2 : 0); R.step(20, 1 / 60); T.stand(h, x, z, d.L, d.L ? Math.PI / 2 : 0); const a = T.act(/🚪/), o = { k: d.k, was: d.to, a: a && a.label }; out.d.push(o); if (!a) continue; a.run(); R.step(90, 1 / 60); o.now = +d.a.toFixed(2); T.stand(h, x, z, d.L, d.L ? Math.PI / 2 : 0); R.step(4, 1 / 60); const b = T.act(/🚪/); if (b) b.run(); R.step(90, 1 / 60); o.back = +d.a.toFixed(2); } }
    return out; });
  console.log(r.w + ' windows; ' + J(r.d)); assert.ok(r.w >= 90, 'windows looked through: ' + r.w); assert.equal(r.bad.length, 0, say(r.bad)); assert.equal(r.d.length, 2); for (const o of r.d) assert.ok(o.a && Math.abs(o.now - o.was) > 0.95 && Math.abs(o.back - o.was) < 0.05, J(r.d));
});

test('a keeper stands behind the bar and travellers sit at the tables, each on their seat; far off nobody is kept', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, out = []; for (const i of [1, 2]) { const q = N.all()[i]; if (!q) continue; const { n, h } = q, o = { n: N.name(n) }; out.push(o); T.hour(0.5); N.go(n, 0, 260); for (let k = 0; k < 24; k++) { R.step(6, 1 / 60); N.go(n, 0, 260); } N.wake(n); const bar = T.st(n, h, 'shop')[0], by = () => T.stand(h, bar.lx, bar.lz, 0, Math.PI); for (let k = 0; k < 30; k++) { by(); R.step(6, 1 / 60); } __pump(2, 16.7);
      const F = (n.folk || []).filter(m => !m.dead), K = F.filter(m => m.job === 'keeper'), G = F.filter(m => m.job !== 'keeper'); o.keepers = K.length; o.guests = G.length; o.lands = new Set(G.map(m => m.fac)).size; o.sit = G.filter(m => m.pose === 'sit' && !m.hidden).length; o.wrong = [];
      for (const m of G) if (m.pose === 'sit') { const s = m.rig.g.scale.y || 1, w = T.wrong(T.sits(h, [m.x, m.lift, m.z, m.face], 1, m.lift > h.y + 2 ? 1 : 0), 1); if (w.length) o.wrong.push(w.join()); } for (const a of G) for (const b of G) if (a !== b && a.pose && b.pose && Math.hypot(a.x - b.x, a.z - b.z) < 0.6) o.wrong.push('two on one seat');
      const k = K[0]; if (k) { const [x, z] = T.loc(h, k.x, k.z); o.keeper = { x: +x.toFixed(2), z: +z.toFixed(2), y: +(k.y - h.y).toFixed(2), looks: +Math.cos(k.face - h.ry).toFixed(2), hid: !!k.hidden }; o.plan = E('tavPlan')(h).bar.c; by(); __pump(2, 16.7); by(); R.floats.length = 0; E('updateHUD')(); o.says = document.getElementById('target').textContent; }
      N.go(n, 0, 260); for (let k = 0; k < 40; k++) { R.step(6, 1 / 60); N.go(n, 0, 260); } o.left = (n.folk || []).filter(m => !m.dead).length; o.kept = R.mobs.filter(m => m.city === n && !m.dead).length; }
    return out; });
  console.log(r.map(J).join('\n')); assert.equal(r.length, 2);
  for (const o of r) { assert.equal(o.keepers, 1, J(o)); assert.ok(o.guests >= 2 && o.guests <= 6 && o.sit >= 2, 'guests of an evening: ' + J(o)); assert.deepEqual(o.wrong, []); assert.ok(o.keeper && !o.keeper.hid && Math.abs(o.keeper.x - o.plan) < 0.6 && o.keeper.looks > 0.8 && Math.abs(o.keeper.y - 0.13) < 0.06, 'behind the bar: ' + J(o)); assert.ok(o.says.startsWith('Innkeeper of ' + o.n.split(' at ')[0]), 'who they are: ' + J(o)); assert.equal(o.left + o.kept, 0, 'nobody kept far off: ' + J(o)); }
  assert.deepEqual(errors, []);
});

test('at its bar: a drink with the news and work from the nearest town, a hot meal, dice, and a room for three coins, its bed and chest yours till noon', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, o = {}, q = N.all()[1]; if (!q) return o; const { n, h } = q, I = E('inv'); delete E('pth')().inn; E('jobsState')().jobs.length = 0; T.hour(0.75); N.wake(n); T.away(h); const bar = T.st(n, h, 'shop')[0], beds = T.st(n, h, 'bed'), chests = T.st(n, h, 'chest'), at = q => { T.by(h, q); T.away(h); __pump(1, 16.7); return T.acts(); }, room = L => L.find(a => /room for the night/i.test(a.label));
    T.coins(2); o.poor = room(at(bar)); T.coins(60); const A = at(bar); o.acts = A.map(a => a.key + ' ' + a.label); o.keys = A.map(a => a.key).filter(Boolean); o.sale = A.some(a => /Buy it/.test(a.label)); o.offer = room(A); o.before = beds.map(q => at(q).find(a => /🛏/.test(a.label)));
    at(bar); const d = T.act(/drink/i); if (d) { const j0 = E('jobsState')().jobs.length; d.run(); o.drink = 60 - I.coins; o.jobs = E('jobsState')().jobs.length - j0; } R.player.food = 20; at(bar); R.player.food = 20; const m = T.act(/hot meal/i); if (m) { m.run(); o.food = R.player.food; }
    T.coins(20); at(bar); const g = T.act(/room for the night/i); if (!g) return o; g.run(); o.paid = 20 - I.coins; const X = E('pth')().inn; o.rec = X && { i: X.i, left: +(X.t - R.time).toFixed(2) }; o.beds = beds.map(q => ({ room: q.s.room, ok: (at(q).find(a => /🛏/.test(a.label)) || {}).ok })); o.chest = chests.map(q => ({ room: q.s.room, own: at(q).some(a => /Put your goods/.test(a.label)) }));
    delete E('pth')().inn; const c = R.cities.map(c => c.houses.find(h => h.shop === 'tavern')).filter(Boolean)[0]; o.town = c && E('rentFee') ? E('rentFee')(c) : null; return o; });
  console.log(J(r));
  assert.ok(r.poor && !r.poor.ok && /3/.test(r.poor.label), 'three coins, not two: ' + J(r.poor)); assert.ok(r.offer && r.offer.ok && !r.offer.key, 'behind the bar’s one line'); assert.equal(new Set(r.keys).size, r.keys.length, 'no key asked for twice: ' + r.keys); assert.ok(!r.sale, 'an inn is not for sale'); assert.ok(r.before.length === 3 && r.before.every(a => a && !a.ok), 'no bed before it is paid for: ' + J(r.before));
  assert.equal(r.drink, 2); assert.equal(r.jobs, 1, 'the talk brings work: ' + J(r)); assert.equal(r.food, 100); assert.equal(r.paid, 3); assert.ok(r.rec && r.rec.left > 0.2 && r.rec.left < 1.3, J(r.rec)); assert.deepEqual(r.beds.filter(b => b.ok).map(b => b.room), [r.rec.i]); assert.deepEqual(r.chest.filter(b => b.own).map(b => b.room), [r.rec.i]); assert.equal(r.town, 5, 'in a town as before');
  assert.deepEqual(errors, []);
});

test('the chests of guests’ rooms, in inns and in towns, are empty as often as not and never hold a rich man’s goods; a theft there is a theft', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, o = { n: 0, empty: 0, worth: 0, best: 0 }; const L = N.all().flatMap(({ n, h }) => T.st(n, h, 'chest').map(q => q.s)).concat(T.all().flatMap(({ c, h }) => T.st(c, h, 'chest').map(q => q.s))), t0 = R.time;
    for (let k = 0; k < 6; k++) { R.setTime(Math.floor(t0) + k * 4 + 0.3); for (const s of L) { o.n++; const g = E('homeGoods')(s); if (!g) { o.empty++; continue; } const w = E('goodsWorth')(g); o.worth += w; o.best = Math.max(o.best, w); } } R.setTime(t0); o.chests = L.length; if (!N.all().length) return o; o.worth = +(o.worth / o.n).toFixed(1);
    // seen by the keeper through no wall: from below nobody sees you above
    const { n, h } = N.all()[2]; T.hour(0.5); N.wake(n); const q = T.st(n, h, 'chest').find(q => { R.player; return true; }); T.by(h, q); R.step(3, 1 / 60); T.by(h, q); o.act = T.acts().find(a => /Steal|Empty/.test(a.label)); o.eyes = E('watchers')().length; o.mine = E('homeMine')(); return o; });
  console.log(J(r)); assert.ok(r.chests > 60 && r.n > 300); const e = r.empty / r.n; assert.ok(e > 0.4 && e < 0.7, 'empty: ' + e.toFixed(2)); assert.ok(r.worth < 12 && r.best <= 40, 'worth ' + r.worth + ' on the whole, ' + r.best + ' at best'); assert.ok(r.act && r.eyes === 0 && !r.mine, J(r)); assert.deepEqual(errors, []);
});

test('horses stand in the stable; the one you hire is the one that stood there, and you are set down on free ground before it', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, out = []; for (const i of [1, 3, 9]) { const q = N.all()[i]; if (!q) continue; const { n, h } = q, o = { n: N.name(n) }; out.push(o); T.hour(0.3); const wake = () => { N.wake(n, 9.6, 4.5); for (let k = 0; k < 12; k++) { R.step(6, 1 / 60); __pump(1, 16.7); N.go(n, 9.6, 4.5); } }; wake(); const Hs = () => (n.horses || []).filter(m => m.rig && m.rig.g.parent && m.rig.g.visible !== false); o.n0 = Hs().length; o.mobs = R.mobs.filter(m => (n.horses || []).includes(m)).length;
      o.at = Hs().map(m => { const [x, z] = T.loc(n.houses[0], m.x, m.z); return [+x.toFixed(2), +z.toFixed(2), +(m.y - R.groundAt(m.x, m.z)).toFixed(2), +Math.cos(m.face - n.face).toFixed(2)]; }); const coats = Hs().map(m => m.coat);
      const s = n.stations[1]; T.coins(20); T.put(s.x, R.groundAt(s.x, s.z), s.z); __pump(1, 16.7); const a = T.act(/Hire a horse/), b = T.act(/Buy a horse/); o.acts = [!!a && a.ok, !!b]; if (!a) continue; const m0 = R.mobs.length; a.run(); const H = R.player.riding; o.paid = 20 - E('inv').coins; o.ride = !!H; if (!H) continue; o.coat = coats.includes(H.coat); o.left = Hs().length; o.till = +(H.rentedTill - R.time).toFixed(2); const [x, z] = T.loc(h, H.x, H.z); o.set = [+x.toFixed(2), +z.toFixed(2)];
      const e = { x: H.x, z: H.z, r: 0.5, y0: H.y, fac: null }; E('pushOut')(e, 2); o.free = +Math.hypot(e.x - H.x, e.z - H.z).toFixed(2);
      // off it goes along the road
      const p0 = [R.player.x, R.player.z]; R.cam.yaw = n.face; R.keys.KeyW = true; R.step(40, 1 / 60); R.keys.KeyW = false; o.rode = +Math.hypot(R.player.x - p0[0], R.player.z - p0[1]).toFixed(1); E('dismount')(); H.dead = true; R.scene.remove(H.rig.g); N.go(n, 0, 300); R.step(60, 1 / 60); wake(); o.again = Hs().length; N.go(n, 0, 300); for (let k = 0; k < 30; k++) { R.step(6, 1 / 60); N.go(n, 0, 300); } o.far = Hs().length; }
    return out; });
  console.log(r.map(J).join('\n')); assert.equal(r.length, 3);
  for (const o of r) { assert.ok(o.n0 >= 1 && o.mobs === 0, 'a horse in its stall, no beast of the wild: ' + J(o)); for (const [x, z, y, f] of o.at) assert.ok(x > 7 && x < 11.9 && z > -3.6 && z < 0.4 && Math.abs(y) < 0.05 && f > 0.9, 'in the stable, on its ground, looking out: ' + J(o.at)); assert.ok(o.acts[0] && o.acts[1] && o.paid === 5 && o.ride && o.coat && o.left === o.n0 - 1 && o.till > 0.9, 'hired: ' + J(o)); assert.ok(o.free < 0.05 && o.set[1] > 1 && o.rode > 3, 'on free ground, and off: ' + J(o)); assert.ok(o.again === o.n0 && o.far === 0, 'another by the time you are back; none far off: ' + J(o)); }
  assert.deepEqual(errors, []);
});

test('no one digs or builds in it; no grass, tree or stone stands in its house, its stable or its yard', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, o = { bad: [], n: 0 }; for (const { n, h } of N.all()) { N.go(n); __pump(1, 16.7); if (!n.mesh) E('innNow')(n); const no = w => o.bad.push(N.name(n) + ': ' + w); for (const [x, z] of [[0, 0], [3, -3], [9.4, -1.6], [2, 5.4], [8.5, 1.8]]) { const p = N.at(n, x, z); o.n++; if (!E('innFoot')(p[0], p[1])) no('grass at ' + x + ',' + z); }
        for (const [x, z] of [[0, 0], [3, 4.4], [9.4, -1.6]]) { const p = N.at(n, x, z); if (!E('digAllowed')(p[0], R.groundAt(p[0], p[1]), p[1])) no('one can dig at ' + x + ',' + z); }
        for (const q of R.objsNear(n.x, n.z, 16)) { if (!q.alive) continue; const D = E('OBJ')[q.t]; if (!D.col) continue; const [x, z] = T.loc(h, q.x, q.z), r = D.col * q.s; if ((Math.abs(x) < h.w / 2 + r + 0.3 && Math.abs(z) < h.d / 2 + r + 0.3) || (x > 6.6 - r && x < 12.2 + r && z > -4 - r && z < 2.6 + r) || (x > -3 && x < 9 && z > h.d / 2 && z < 7.5)) no('a ' + q.t + ' stands at ' + x.toFixed(1) + ',' + z.toFixed(1)); } }
      const q = N.all()[6]; if (q) { const { n } = q; o.build = []; T.coins(500); for (const id of ['hut', 'farm', 'market']) { E('inv').wood = E('inv').stone = 500; N.go(n, 0, 9.5); R.cam.yaw = n.face + Math.PI; __pump(1, 16.7); const s = E('placementSpot')(id); o.build.push([id, s && s.ok, s && s.why]); } }
      return o; });
  console.log(r.n + ' places; ' + J(r.build)); assert.ok(r.n > 60); assert.equal(r.bad.length, 0, say(r.bad)); assert.ok(r.build.every(b => !b[1]), J(r.build));
});

test('it is made as you come near, a little at a time, and let go when you are far', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, o = { made: 0, slow: [], n: [], t: [] }; if (!N.all().length) return o; const far = n => { N.go(n, 0, 900); for (let k = 0; k < 6; k++) { R.step(20, 1 / 60); __pump(2, 16.7); N.go(n, 0, 900); } }; const { n } = N.all()[4]; far(n); o.far = !!n.mesh; o.kept = R.INNS.filter(q => q.mesh).length;
    N.go(n, 0, 240); let k = 0; for (; k < 400 && !n.mesh; k++) { __pump(1, 16.7); N.go(n, 0, 240); } o.after = k; o.near = !!n.mesh; const tris = () => { let t = 0; n.mesh.traverse(m => { if (m.isMesh && m.geometry && !m.isInstancedMesh) t += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return t; }; o.tris = n.mesh ? Math.round(tris()) : 0; const gone = []; if (n.mesh) n.mesh.traverse(m => { if (m.isMesh && m.geometry && !m.isInstancedMesh) { const e = { x: false }; m.geometry.addEventListener('dispose', () => { e.x = true; }); gone.push(e); } }); far(n); o.let = !n.mesh; o.freed = gone.length > 0 && gone.every(e => e.x);
    // the longest step of the making, three times over
    for (const { n } of N.all().slice(5, 9)) { let worst = 1e9, steps = 0; for (let t = 0; t < 3; t++) { const G = E('innShape')(n, true); let w = 0, s = 0, r; do { const a = performance.now(); r = G.next(); w = Math.max(w, performance.now() - a); s++; } while (!r.done); worst = Math.min(worst, w); steps = s; } o.t.push(+worst.toFixed(1)); o.n.push(steps); }
    // arrived at once (a coach, a rising again): it is there with you
    far(N.all()[7].n); const b = N.all()[7].n; N.go(b, 0, 40); __pump(2, 16.7); o.now = !!b.mesh; return o; });
  console.log(J(r)); assert.ok(!r.far && r.near && r.after >= 2 && r.after < 300, 'made in slices on the way there: ' + J(r)); assert.ok(r.let && r.freed && r.kept === 0, 'let go: ' + J(r)); assert.ok(r.tris > 3000 && r.tris < 60000, 'triangles: ' + r.tris); assert.ok(r.n.every(n => n >= 4) && Math.max(...r.t) < 30, 'steps ' + r.n + ', the longest ' + r.t + ' ms'); assert.ok(r.now, 'there when you are put down before it'); assert.deepEqual(errors, []);
});

test('in it you are at home indoors, below and above; saved and loaded it is the same inn', async () => {
  const r = await page.evaluate(() => { const E = __E, T = __T, N = __N, R = realmstead, o = {}, q = N.all()[2]; if (!q) return o; const { n, h } = q; N.wake(n); T.away(h); T.stand(h, 0.6, 0.4, 0, 0); R.step(3, 1 / 60); __pump(1, 16.7); o.below = R.player.inHouse === h && R.player.indoors; T.stand(h, 0.6, 0.4, 1, 0); R.step(3, 1 / 60); __pump(1, 16.7); o.above = R.player.inHouse === h && R.player.indoors && Math.abs(R.player.y - h.y - 3) < 0.1;
    const list = () => R.INNS.map(n => { const h = n.houses[0]; return [n.name, n.x.toFixed(2), n.z.toFixed(2), h.w.toFixed(3), h.d.toFixed(3), h.y.toFixed(3), h.style, h.wallC, n.stations.length, n.cols.length, E('homeKey')(n.stations.find(s => s.kind === 'chest'))].join(' '); }).sort(); const a = list(), d = JSON.parse(JSON.stringify(R.serialize())); o.saved = /inns?"/i.test(Object.keys(d).join('"')); R.loadGame(d); return Object.assign(o, { a }); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(250); }
  const s = await page.evaluate(() => { realmstead.INTRO.on = false; __N.lay(); const E = __E, R = realmstead; return { b: R.INNS.filter(n => n.houses).map(n => { const h = n.houses[0]; return [n.name, n.x.toFixed(2), n.z.toFixed(2), h.w.toFixed(3), h.d.toFixed(3), h.y.toFixed(3), h.style, h.wallC, n.stations.length, n.cols.length, E('homeKey')(n.stations.find(s => s.kind === 'chest'))].join(' '); }).sort() }; });
  assert.ok(r.below && r.above, 'indoors: ' + J({ ...r, a: 0 })); assert.ok(r.a.length > 8); assert.deepEqual(s.b, r.a); assert.deepEqual(errors, []);
});
