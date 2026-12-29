// Taverns (edits169). The owner, 28 December: "I'm also not a huge fan of the people sitting through the floor or sitting through the bench at
// the bars ... The taverns still look outdated, the windows don't work, the layout doesn't make sense. I want there to be 2 floors. And you're
// able to rent a room for the night on the 2nd floor. If you pay for it." and "I don't like how the bed is in the bar. I want it to be on the
// second floor". Until then a tavern was one room: a bed in the corner, a long table across the way in, and people who had been placed for the
// old block figures, so they sat beside their benches and in the floor.
// So: every town's tavern has a bar below (a counter with its keeper, a fire, tables and benches) and a gallery with two or three rooms above,
// each with a bed, a chest, a window and a door; one can walk to all of it; whoever sits, sits ON the seat, their feet on the floor, in homes
// too; you see in and out by the windows; a room is paid for at the bar and is yours till the next noon.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/tavern.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { CUTS } from './cutfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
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
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(HELP); await page.evaluate(CUTS);
  await page.evaluate(() => {
    const E = __E, R = realmstead, K = R.keys, T = window.__T = {}; R.INTRO.on = false; __pump(5);
    T.all = () => { const L = []; for (const c of R.cities) for (const h of c.houses || []) if (h.shop === 'tavern') L.push({ c, h }); return L; };
    T.name = h => h.shop + ' ' + h.w.toFixed(2) + 'x' + h.d.toFixed(2) + (h.wing ? ' wing' : '') + ' at ' + Math.round(h.x) + ',' + Math.round(h.z);
    // a tavern of any size, standing where a real one does; and a town of that one house, to ask for its stations
    T.fake = (w, d, style = 'timber') => { const { h } = T.all()[0]; return { kind: 'house', shop: 'tavern', fl: h.fl, x: h.x, y: h.y, z: h.z, ry: h.ry, w, d, style, wallC: h.wallC, roofC: h.roofC, beamC: h.beamC, shutC: h.shutC, flowerC: h.flowerC, bench: false, doorX: w / 2 - 1.1, hid: 9001, door: h.door, zone: h.zone }; };
    T.sizes = (step = 1) => { const L = []; let k = 0; for (const w of [6.08, 6.4, 6.8, 7.2, 7.6, 8.0, 8.35, 8.8]) for (const d of [7.0, 7.4, 7.8, 8.2, 8.6, 9.0, 9.4, 9.8]) if (k++ % step === 0) L.push(T.fake(w, d, ['timber', 'stone', 'plain'][k % 3])); return L; };
    T.town = h => Object.assign(Object.create(T.all()[0].c), { houses: [h], stations: null, stalls: [], outsk: [], well: null });
    T.loc = (h, x, z) => { const a = x - h.x, b = z - h.z, c = Math.cos(h.ry), s = Math.sin(h.ry); return [a * c - b * s, a * s + b * c]; };
    T.wor = (h, x, z) => { const c = Math.cos(h.ry), s = Math.sin(h.ry); return [h.x + x * c + z * s, h.z - x * s + z * c]; };
    // the places of a house where something can be done: {kind, lx, lz, L: the storey, s: the station}
    T.st = (c, h, kind) => E('cityStations')(c).filter(s => !kind || s.kind === kind).map(s => { const [lx, lz] = T.loc(h, s.x, s.z); return { kind: s.kind, lx, lz, L: s.y > h.y + 1.5 ? 1 : 0, s }; }).filter(q => Math.abs(q.lx) < h.w / 2 && Math.abs(q.lz) < h.d / 2 && Math.abs(q.s.y - h.y) < 4);
    T.put = (x, y, z) => { const P = R.player; Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, lpz: undefined, grounded: true, jumped: false, hp: 100, food: 100, warm: 100, sit: null, rung: null, alive: true }); for (const k in K) K[k] = false; };
    T.stand = (h, lx, lz, L = 0, yaw) => { const [x, z] = T.wor(h, lx, lz); T.put(x, h.y + (L ? 3.02 : 0.14), z); if (yaw !== undefined) R.cam.yaw = h.ry + yaw; R.cam.pitch = 0.2; };
    T.hour = t => R.setTime(Math.floor(R.time) + t);
    // in the town, its folk made, everyone kept off the player's way
    T.wake = (c, h) => { T.stand(h, h.doorX, h.d / 2 - 1.0); for (let i = 0; i < 60 && !(c.folk && c.folk.length && !c.folkQ); i++) { R.step(6, 1 / 60); T.stand(h, h.doorX, h.d / 2 - 1.0); } };
    T.away = h => { for (const m of R.mobs) if (!m.dead && m.job !== 'keeper' && Math.hypot(m.x - h.x, m.z - h.z) < 30) { m.x += 90; m.z += 40; m.hidden = false; m.pose = null; m.poseH = null; m.lift = undefined; m.goal = null; m.path = null; m.waitT = 999; } };
    // what stands in your way on a storey: the house's own walls and bumps as boxes, and its doors as they hang open
    T.bars = (h, L) => { const y0 = L ? 3.0 : 0.13, B = E('houseWalls')(h).filter(b => (b[4] === undefined || b[4] < y0 + 1.7) && (b[5] === undefined || b[5] > y0 + 0.12)), D = []; for (const d of E('doorsOf')(h)) if (d.L === L && !d.no) for (let i = 0; i < d.leaf.length; i++) { const e = E('doorM')(d, i, 1).elements, g = E('doorShape')(d, i); if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, x = Math.abs(b.max.x) > Math.abs(b.min.x) ? b.max.x : b.min.x; D.push([T.loc(h, e[12], e[14]), T.loc(h, e[12] + e[0] * x, e[14] + e[2] * x)]); } return { B, D }; };
    const seg = (x, z, [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
    T.free = (q, x, z, r = 0.42) => { for (const b of q.B) { const dx = Math.max(0, Math.abs(x - b[0]) - b[2]), dz = Math.max(0, Math.abs(z - b[1]) - b[3]); if (dx * dx + dz * dz < r * r - 1e-6) return false; } for (const s of q.D) if (seg(x, z, s) < 0.33) return false; return true; };
    // every place on a storey one can walk to from a point, in steps of a tenth of a metre: {ok(x, z, reach), way(x, z, reach)}
    T.walk = (h, L, from) => { const q = T.bars(h, L), G = 0.1, W = h.w / 2 + 0.6, Dz = h.d / 2 + 1.6, nx = Math.round(2 * W / G), nz = Math.round(2 * Dz / G), prev = new Int32Array(nx * nz).fill(-2), S = E('stairOf')(h), cell = (x, z) => Math.round((z + Dz) / G) * nx + Math.round((x + W) / G), at = i => [(i % nx) * G - W, Math.floor(i / nx) * G - Dz];
      const okc = (x, z) => { if (L) { if (Math.abs(x) > h.w / 2 || Math.abs(z) > h.d / 2) return false; if (x < S.x1 + 0.07 && z > S.zt && z < S.zb + 0.05) return false; } return T.free(q, x, z); };
      const Q = [cell(...from)]; prev[Q[0]] = -1; for (let k = 0; k < Q.length; k++) { const i = Q[k], ix = i % nx, iz = Math.floor(i / nx); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const jx = ix + a, jz = iz + b; if (jx < 0 || jz < 0 || jx >= nx || jz >= nz) continue; const j = jz * nx + jx; if (prev[j] !== -2) continue; const [x, z] = at(j); if (!okc(x, z)) { prev[j] = -3; continue; } prev[j] = i; Q.push(j); } }
      const best = (x, z, r) => { let b = -1, bd = r; for (const i of Q) { const [X, Z] = at(i), d = Math.hypot(X - x, Z - z); if (d < bd) { bd = d; b = i; } } return b; };
      return { n: Q.length, start: okc(...from), ok: (x, z, r) => best(x, z, r) >= 0, way: (x, z, r) => { const L2 = []; for (let i = best(x, z, r); i >= 0; i = prev[i]) L2.push(at(i)); return L2.reverse(); } }; };
    // walk a way with the keys, looking where one goes: how long it took, or null
    T.go = (h, way, secs = 14) => { const P = R.player; let k = 0; K.KeyW = true; for (let i = 0; i < secs * 60; i++) { while (k < way.length - 1 && Math.hypot(...(([x, z]) => [x - way[k][0], z - way[k][1]])(T.loc(h, P.x, P.z))) < 0.35) k++; const [x, z] = T.wor(h, ...way[k]); R.cam.yaw = Math.atan2(x - P.x, z - P.z); R.step(1, 1 / 60); if (k === way.length - 1 && Math.hypot(x - P.x, z - P.z) < 0.3) { K.KeyW = false; return i / 60; } } K.KeyW = false; return null; };
    // the figure as it sits (feet at nothing, looking along +z), every corner of it, as large as life
    { const mk = who => { const e = E('CROWD').set[who], L = e.L[1], g = L.g, S = L.S, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, c = S.clip.Sitting_Idle_Loop, row = c.s + 12, D = S.data, nb = S.nb, v = new Float32Array(P.count * 3);
        for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)], q = [0, 0, 0]; let w = 0; for (let k = 0; k < 4; k++) { const ws = [W.getX(i), W.getY(i), W.getZ(i), W.getW(i)][k]; if (!ws) continue; const o = (row * nb + [I.getX(i), I.getY(i), I.getZ(i), I.getW(i)][k]) * 12; w += ws; for (let j = 0; j < 3; j++) q[j] += ws * (D[o + j * 4] * p[0] + D[o + j * 4 + 1] * p[1] + D[o + j * 4 + 2] * p[2] + D[o + j * 4 + 3]); } for (let j = 0; j < 3; j++) v[i * 3 + j] = q[j] / w; }
        return { v, ix: g.index.array }; }, made = {}; T.body = who => made[who] || (made[who] = mk(who)); }
    // someone sitting in a house: what of them is in the wood, how their thighs lie on what is under them, where their feet are. (root: [x, y, z, face] in the world)
    T.sits = (h, [x, y, z, face], k, L = 0, who = 'peasant_m') => { const F = __F, b = T.body(who), a = face - h.ry, cs = Math.cos(a), sn = Math.sin(a), [lx, lz] = T.loc(h, x, z), ly = y - h.y, n = b.v.length, o = new Float32Array(n), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (let i = 0; i < n; i += 3) { const X = b.v[i] * k, Y = b.v[i + 1] * k, Z = b.v[i + 2] * k, q = [lx + X * cs + Z * sn, ly + Y, lz - X * sn + Z * cs]; for (let j = 0; j < 3; j++) { o[i + j] = q[j]; lo[j] = Math.min(lo[j], q[j]); hi[j] = Math.max(hi[j], q[j]); } }
      const S = { v: o, ix: b.ix, lo, hi }, out = [], P = E('homeFurn')(h).filter(p => p.L === L && Math.hypot(p.x - lx, p.z - lz) < 0.6 + Math.hypot(...p.s) && !p.flat);
      for (const p of P) { if (p.y - F.FY(L) > 1.9) continue; const c = F.cross(S, F.shape(p), 0.022); if (c) out.push('in the ' + p.k + ' at ' + c.map(v => v.toFixed(2)).join()); }
      for (const p of h._pt || (h._pt = F.parts(h))) { if (Math.hypot(p.x - lx, p.z - lz) > 5 || p.y + p.b[1] < F.FY(L) + 0.02 || p.y + p.a[1] > F.FY(L) + 1.6) continue; if (F.cuts(S, p, 0.03)) out.push('in the house ' + p.col + ' at ' + [p.x, p.y, p.z].map(v => v.toFixed(2)).join()); }
      // thighs: the lowest of them over the seat
      const top = (px, pz) => { let best = -9; for (const p of P) { if (Math.abs(p.x - px) > 1.5 || Math.abs(p.z - pz) > 1.5) continue; const q = F.shape(p), v = q.v; if (px < q.lo[0] || px > q.hi[0] || pz < q.lo[2] || pz > q.hi[2]) continue; for (let i = 0; i < q.ix.length; i += 3) { const A = q.ix[i] * 3, B = q.ix[i + 1] * 3, C = q.ix[i + 2] * 3, d = (v[B + 2] - v[C + 2]) * (v[A] - v[C]) + (v[C] - v[B]) * (v[A + 2] - v[C + 2]); if (Math.abs(d) < 1e-10) continue; const s = ((v[B + 2] - v[C + 2]) * (px - v[C]) + (v[C] - v[B]) * (pz - v[C + 2])) / d, t = ((v[C + 2] - v[A + 2]) * (px - v[C]) + (v[A] - v[C]) * (pz - v[C + 2])) / d; if (s >= 0 && t >= 0 && s + t <= 1) { const Y = s * v[A + 1] + t * v[B + 1] + (1 - s - t) * v[C + 1]; if (Y < ly + 0.66 * k && Y > best) best = Y; } } } return best; };
      let gap = 9, seen = 0; for (let i = 0; i < n; i += 3) { const Z = b.v[i + 2], Y = b.v[i + 1]; if (Z < -0.38 || Z > -0.16 || Y > 0.52 || Math.abs(b.v[i]) > 0.24) continue; const t = top(o[i], o[i + 2]); if (t < -1) continue; seen++; gap = Math.min(gap, o[i + 1] - t); }
      return { out, gap: seen ? +gap.toFixed(3) : null, foot: +(lo[1] - F.FY(L)).toFixed(3) }; };
    T.wrong = (r, k) => r.out.concat(r.gap === null ? ['nothing under them'] : r.gap > 0.035 ? ['hovers ' + r.gap] : r.gap < -0.035 ? ['sunk ' + r.gap] : []).concat(k === 1 ? (Math.abs(r.foot) > 0.035 ? ['feet at ' + r.foot] : []) : r.foot < -0.02 ? ['feet in the floor ' + r.foot] : []);
    T.coins = n => { E('inv').coins = n; };
    T.acts = () => R.getActionsX().map(a => ({ key: a.key, label: a.label.replace(/<[^>]*>/g, ''), ok: a.ok }));
    T.act = re => R.getActionsX().find(a => re.test(a.label));
    // stand by a station, looking at it
    T.by = (h, q) => { T.stand(h, q.lx, q.lz, q.L); __pump(2, 16.7); T.stand(h, q.lx, q.lz, q.L); };
  });
});
after(async () => { if (browser) await browser.close(); });

test('every town has its tavern: two floors, no bed in the bar, and above it rooms with a bed, a chest, a window and a door each', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, bad = [], n = {}; let N = 0;
    const look = (c, h) => { N++; const no = w => bad.push(T.name(h) + ': ' + w), F = E('homeFurn')(h); if (h.fl !== 2) return no(h.fl + ' floors');
      if (F.some(p => /bed/.test(p.k) && !p.L)) no('a bed in the bar'); if (T.st(c, h, 'bed').some(q => !q.L)) no('a bed to lie in below');
      const beds = F.filter(p => p.k === 'bed' && p.L === 1), rooms = new Set(T.st(c, h, 'bed').map(q => q.s.room)); n[beds.length] = (n[beds.length] || 0) + 1;
      if (beds.length < 2 || beds.length > 3) no(beds.length + ' beds above'); if (rooms.size !== beds.length || rooms.has(undefined)) no('rooms by their beds: ' + [...rooms]);
      const ch = T.st(c, h, 'chest'); if (ch.length !== beds.length || ch.some(q => !q.L || q.s.h !== h) || new Set(ch.map(q => q.s.room)).size !== rooms.size) no('chests ' + ch.map(q => q.L + ':' + q.s.room)); if (F.filter(p => p.k === 'chest' && p.L === 1).length !== beds.length) no('chests to see');
      const D = E('doorsOf')(h).filter(d => d.L === 1 && d.k === 'room'); if (D.length !== beds.length || D.some(d => d.no)) no(D.length + ' doors above, ' + D.filter(d => d.no).length + ' cannot swing');
      // each room its own four walls: no way from one bed to the next but by the doors
      const q = T.bars(h, 1), U = E('homeWins')(h).up[1], W = [...U[0].map(o => [o.c, h.d / 2 - 0.5]), ...U[1].map(o => [o.c, -h.d / 2 + 0.5]), ...U[2].map(o => [-h.w / 2 + 0.5, o.c]), ...U[3].map(o => [h.w / 2 - 0.5, o.c])];
      for (const s of T.st(c, h, 'bed')) { const G = 0.1, seen = new Set(), Q = [[Math.round(s.lx / G), Math.round(s.lz / G)]]; let out = false; const shut = D.map(d => { const [a, b] = T.loc(h, d.wx, d.wz); return [a, b, d.w / 2 + 0.1]; }); seen.add(Q[0].join()); const B = q.B;
        while (Q.length) { const [i, j] = Q.pop(); if (Math.hypot(i * G - s.lx, j * G - s.lz) > 5.5) { out = true; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + a) * G, z = (j + b) * G, k = (i + a) + ',' + (j + b); if (seen.has(k) || Math.abs(x) > h.w / 2 || Math.abs(z) > h.d / 2 || B.some(b => (b[5] === undefined || b[5] > 5) && Math.abs(x - b[0]) < b[2] + 1e-3 && Math.abs(z - b[1]) < b[3] + 1e-3) || shut.some(d => Math.hypot(x - d[0], z - d[1]) < d[2] && T.loc && Math.min(Math.abs(x - d[0]), Math.abs(z - d[1])) < 0.12)) continue; seen.add(k); Q.push([i + a, j + b]); } }
        if (out) { no('room ' + s.s.room + ' is not shut off'); continue; } const A = seen.size * G * G; if (A < 3.2) no('room ' + s.s.room + ' only ' + A.toFixed(1) + ' m2'); const S = [...seen].map(k => k.split(',').map(v => v * G)); if (!W.some(([x, z]) => S.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.3))) no('room ' + s.s.room + ' has no window'); }
    };
    for (const { c, h } of T.all()) look(c, h); for (const h of T.sizes()) look(T.town(h), h);
    return { N, n, bad, towns: realmstead.cities.length, taverns: T.all().length };
  });
  console.log(J(r.n) + ' ' + r.N + ' taverns, ' + r.taverns + ' in ' + r.towns + ' towns');
  assert.equal(r.taverns, r.towns); assert.equal(r.bad.length, 0, say(r.bad));
});

test('one can walk to all of it: from the street to the bar, the fire and every seat, up the stair, and to every bed and chest', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, bad = []; let N = 0, low = 9;
    const look = (c, h) => { N++; const no = w => bad.push(T.name(h) + ': ' + w), S = E('stairOf')(h), sx = (S.x0 + S.x1) / 2, G = T.walk(h, 0, [h.doorX, h.d / 2 + 0.9]); if (!G.start) return no('the door is blocked');
      for (const q of T.st(c, h)) if (!q.L) { const reach = q.kind === 'seat' ? 0.95 : 0.35; if (!G.ok(q.lx, q.lz, reach)) no('no way to the ' + q.kind + ' at ' + q.lx.toFixed(2) + ',' + q.lz.toFixed(2)); }
      if (!T.st(c, h, 'shop').length) no('no bar'); if (!T.st(c, h, 'hearth').length) no('no hearth'); if (!T.st(c, h, 'seat').length) no('no seat');
      if (!G.ok(sx, S.zb + 0.42, 0.2)) return no('no way to the stair');
      const q0 = T.bars(h, 0), q1 = T.bars(h, 1); for (let z = S.zb + 0.3; z > S.zt - 0.4; z -= 0.1) { const y = 3 * Math.max(0, Math.min(1, (S.zb - z) / (S.zb - S.zt))), B = E('houseWalls')(h).filter(b => (b[4] === undefined || b[4] < y + 1.7) && (b[5] === undefined || b[5] > y + 0.12)); if (!T.free({ B, D: y > 1.5 ? q1.D : q0.D }, sx, z, 0.41)) { no('the stair is blocked at ' + z.toFixed(1)); break; } }
      const U = T.walk(h, 1, [sx, S.zt - 0.5]); if (!U.start) return no('the stair’s head is blocked'); for (const q of T.st(c, h)) if (q.L && !U.ok(q.lx, q.lz, q.kind === 'seat' ? 0.95 : 0.35)) no('no way to the ' + q.kind + ' above at ' + q.lx.toFixed(2) + ',' + q.lz.toFixed(2)); low = Math.min(low, U.n / 100);
      if (!U.ok(-h.w / 2 + 1.0, h.d / 2 - 0.9, 0.4)) no('no way to the gallery'); };
    for (const { c, h } of T.all()) look(c, h); for (const h of T.sizes()) look(T.town(h), h);
    return { N, bad, low };
  });
  console.log(r.N + ' taverns; the least to walk on above: ' + r.low.toFixed(1) + ' m2');
  assert.equal(r.bad.length, 0, say(r.bad));
});

test('with the keys: in from the street, to the bar, up the stair, through a room’s door to the bed, and down and out again', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, out = [], A = T.all().sort((p, q) => p.h.w * p.h.d - q.h.w * q.h.d); T.hour(0.25);
    for (const { c, h } of [A[0], A[A.length - 1]]) { const S = E('stairOf')(h), sx = (S.x0 + S.x1) / 2, o = { h: T.name(h) }; out.push(o); if (h.fl < 2) continue; const from = [h.doorX, h.d / 2 + 1.1]; T.wake(c, h); T.away(h);
      { const [x, z] = T.wor(h, ...from); T.put(x, R.floorAt(x, h.y + 1, z), z); } const G = T.walk(h, 0, from), bar = T.st(c, h, 'shop')[0]; o.bar = T.go(h, G.way(bar.lx, bar.lz, 0.4)); const G2 = T.walk(h, 0, T.loc(h, R.player.x, R.player.z).map(v => Math.round(v * 10) / 10));
      o.foot = T.go(h, G2.way(sx, S.zb + 0.5, 0.2)); o.up = T.go(h, [[sx, S.zb], [sx, S.zt - 0.5]]); o.y = +(R.player.y - h.y).toFixed(2);
      const U = T.walk(h, 1, [sx, S.zt - 0.5]), beds = T.st(c, h, 'bed').filter(q => q.L); o.beds = []; for (const b of beds) { const w = U.way(b.lx, b.lz, 0.4), a = T.go(h, w), y = +(R.player.y - h.y).toFixed(2), z = T.go(h, w.slice().reverse()); o.beds.push([b.s.room, a, y, z]); }
      o.down = T.go(h, [[sx, S.zt + 0.1], [sx, S.zb + 0.5]]); const G3 = T.walk(h, 0, [Math.round(sx * 10) / 10, Math.round((S.zb + 0.5) * 10) / 10]); o.out = T.go(h, G3.way(...from, 0.4)); o.yo = +(R.player.y - R.floorAt(R.player.x, h.y + 1, R.player.z)).toFixed(2); }
    return out;
  });
  console.log(J(r));
  for (const o of r) { assert.ok(o.bar && o.foot && o.up, 'to the bar and up: ' + J(o)); assert.ok(Math.abs(o.y - 3) < 0.1, 'stands on the upper floor: ' + J(o)); assert.ok(o.beds.length >= 2 && o.beds.every(b => b[1] && Math.abs(b[2] - 3) < 0.1 && b[3]), 'into each room and out of it: ' + J(o)); assert.ok(o.down && o.out && Math.abs(o.yo) < 0.1, 'down and out: ' + J(o)); }
  assert.deepEqual(errors, []);
});

test('in every size of tavern nothing stands in anything else: pieces, walls, stair, rail, doors', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, F = __F, bad = [], seen = new Map(); let N = 0, P = 0; const cap = (L, h) => { for (const o of L) bad.push(T.name(h) + ': ' + o.what + (o.at ? ' at ' + o.at.join() : '')); };
    for (const h of T.sizes(2).concat(T.all().map(o => o.h))) { N++; const L = E('homeFurn')(h); P += L.length; cap(F.intoHouse(h), h); cap(F.intoEach(h, seen), h);
      for (const d of E('doorsOf')(h)) for (let i = 0; i < d.leaf.length; i++) for (const a of [0, 0.5, 1]) { const M = E('doorM')(d, i, a).elements, g = E('doorShape')(d, i), A = g.attributes.position, cs = Math.cos(h.ry), sn = Math.sin(h.ry), v = new Float32Array(A.count * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (let k = 0; k < A.count; k++) { const x = A.getX(k), y = A.getY(k), z = A.getZ(k), X = M[0] * x + M[4] * y + M[8] * z + M[12] - h.x, Y = M[1] * x + M[5] * y + M[9] * z + M[13] - h.y, Z = M[2] * x + M[6] * y + M[10] * z + M[14] - h.z, q = [X * cs - Z * sn, Y, X * sn + Z * cs]; for (let j = 0; j < 3; j++) { v[k * 3 + j] = q[j]; lo[j] = Math.min(lo[j], q[j]); hi[j] = Math.max(hi[j], q[j]); } }
        const S = { v, ix: g.index ? g.index.array : Uint32Array.from({ length: A.count }, (_, k) => k), lo, hi }; for (const p of L) if (p.L === d.L) { const c = F.cross(S, F.shape(p), 0.006); if (c) bad.push(T.name(h) + ': the ' + d.k + ' door in the ' + p.k + ' at ' + c.map(v => v.toFixed(2)).join()); } } }
    // before its front: a bench, a cask with a jug and a cup, on the ground as it lies, clear of the house and out of the door's way
    let out = 0; for (const { h } of T.all()) { const L = E('boardSet')(h).L.filter(p => !p.sign), H = F.parts(h); for (const p of L) { out++; const q = F.shape(p); for (const b of H) if (F.cuts(q, b, 0.004)) bad.push(T.name(h) + ': outside, the ' + p.k + ' in ' + b.col); if (q.hi[0] > h.doorX - 0.95) bad.push(T.name(h) + ': the ' + p.k + ' before the door'); if (/table|barrel/.test(p.k)) { const [x, z] = T.wor(h, p.x, p.z), g = realmstead.groundAt(x, z) - h.y; if (Math.abs(q.lo[1] - g) > 0.08) bad.push(T.name(h) + ': the ' + p.k + ' outside ' + (q.lo[1] - g).toFixed(2) + ' over the ground'); } } cap(F.intoEach({ x: h.x, y: h.y, z: h.z, ry: h.ry, w: h.w, d: h.d, kind: 'house' }, new Map(), L), h); }
    return { N, P, bad, out };
  });
  assert.ok(r.out >= 40, 'things before their fronts: ' + r.out); console.log(r.N + ' taverns, ' + r.P + ' pieces'); assert.equal(r.bad.length, 0, say(r.bad));
});

test('whoever sits, sits on the seat: thighs on it, feet on the floor, nothing of them in the wood; in taverns and at home', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, bad = []; let guests = 0, home = 0, square = 0;
    // guests: as many as there are places, each put where the game puts them
    for (const { c, h } of T.all()) { const own = c.folk, F = c.folk = []; for (let i = 0; i < 40; i++) { const m = { kind: 'citizen', job: 'townsfolk', city: c, home: null, x: 0, z: 0, y: h.y, roll: 0, rig: { g: { scale: { y: 1 } } } }; F.push(m); if (!E('tavernSeat')(m)) { F.pop(); break; } }
      for (const m of F) { guests++; const w = T.wrong(T.sits(h, [m.x, m.lift, m.z, m.face], 1, 0, guests % 2 ? 'peasant_m' : 'peasant_f'), 1); if (w.length) bad.push(T.name(h) + ': guest ' + m.seat + ' ' + w.join(', ')); } c.folk = own; }
    // at home: at the table, a grown one and a child
    const H = __F.homes().filter(h => E('homeSpot')(h, 'sit', 1)); for (let i = 0; i < H.length; i += 5) for (const k of [1, 0.64]) { const h = H[i], s = E('homeSpot')(h, 'sit', k); home++; const w = T.wrong(T.sits(h, [s.x, s.y, s.z, s.face], k), k); if (w.length) bad.push(__F.name(h) + ': ' + (k === 1 ? 'grown' : 'a child') + ' ' + w.join(', ')); }
    return { guests, home, bad };
  });
  console.log(r.guests + ' guests in taverns, ' + r.home + ' at home; wrong: ' + r.bad.length);
  assert.ok(r.guests >= 60 && r.home > 100, 'enough looked at: ' + r.guests + ', ' + r.home); assert.equal(r.bad.length, 0, say(r.bad));
});

test('of an evening each guest has a seat of their own, and not one is in another’s lap or in the keeper’s way', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, bad = [], n = []; for (const { c, h } of T.all()) { const own = c.folk, F = c.folk = []; let full = false; for (let i = 0; i < 40; i++) { const m = { kind: 'citizen', job: 'townsfolk', city: c, home: null, x: 0, z: 0, y: h.y, roll: 0, rig: { g: { scale: { y: 1 } } } }; F.push(m); if (!E('tavernSeat')(m)) { F.pop(); full = true; break; } }
      const S = T.st(c, h, 'seat').filter(q => !q.L); n.push(F.length); if (!full) bad.push(T.name(h) + ': never full'); if (new Set(F.map(m => m.seat)).size !== F.length) bad.push(T.name(h) + ': two on one seat');
      for (const a of F) { for (const b of F) if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 0.6) bad.push(T.name(h) + ': ' + a.seat + ' and ' + b.seat + ' ' + Math.hypot(a.x - b.x, a.z - b.z).toFixed(2) + ' m apart'); if (!S.some(q => Math.hypot(q.s.x - a.x, q.s.z - a.z) < 0.4)) bad.push(T.name(h) + ': guest ' + a.seat + ' where there is no seat for you'); }
      c.folk = own; }
    return { n, bad };
  });
  console.log('guests by tavern: ' + r.n); assert.ok(Math.min(...r.n) >= 6, 'at least six: ' + r.n); assert.equal(r.bad.length, 0, say(r.bad));
});

test('you sit as they do, on a bench in the bar, at home, on the square, in what you built; your eyes are as high as someone’s who sits, and you get up where you were', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, P = () => R.player, out = [], A = T.all(), sit = (h, q, what) => { const a = T.act(/Sit down/), o = { what }; out.push(o); if (!a) { o.no = true; return; } const x0 = P().x, z0 = P().z; a.run(); for (let i = 0; i < 40; i++) { R.step(1, 1 / 60); __pump(1, 16.7); } const g = P().rig.g, p = g.position; o.eye = +(R.camera.position.y - (h ? h.y + 0.13 : q.y)).toFixed(2); o.fp = +E('FPK').toFixed(2);
      if (h) { const w = T.wrong(T.sits(h, [p.x, p.y, p.z, P().sit.face], 1), 1); if (w.length) o.wrong = w; } else { o.off = +Math.hypot(p.x - q.x, p.z - q.z).toFixed(2); o.y = +(p.y - q.y).toFixed(2); }
      const b = T.act(/Stand up/); if (b) b.run(); __pump(2, 16.7); o.back = +Math.hypot(P().x - x0, P().z - z0).toFixed(2); };
    T.hour(0.3); const { c, h } = A[0]; T.wake(c, h); T.away(h); const S = T.st(c, h, 'seat').filter(q => !q.L), G = T.walk(h, 0, [h.doorX, h.d / 2 + 0.9]);
    for (const q of [S[0], S[S.length - 1]]) { const w = G.way(q.lx, q.lz, 1.1), e = w[w.length - 1]; T.stand(h, e[0], e[1]); __pump(2, 16.7); T.stand(h, e[0], e[1]); T.away(h); sit(h, q, 'tavern'); }
    const b = c.houses.find(o => o.kind === 'house' && !o.shop && !o.hall && E('homeSt')(o).seat); if (b) { const s = E('homeSt')(b).seat, G = T.walk(b, 0, [b.doorX || 0, b.d / 2 + 0.9]), w = G.way(s.x, s.z, 1.1), e = w[w.length - 1]; T.stand(b, e[0], e[1]); __pump(2, 16.7); T.stand(b, e[0], e[1]); T.away(b); sit(b, null, 'home'); }
    let sq = null; for (const c of R.cities) { const q = E('cityStations')(c).find(s => s.kind === 'seat' && s.two); if (q) { sq = q; break; } } if (sq) { const a = sq.face, x = sq.x + Math.sin(a) * 0.8, z = sq.z + Math.cos(a) * 0.8; T.put(x, R.floorAt(x, sq.y + 1, z), z); __pump(3, 16.7); for (const m of R.mobs) if (Math.hypot(m.x - x, m.z - z) < 20) m.x += 60; T.put(x, R.floorAt(x, sq.y + 1, z), z); __pump(1, 16.7); sit(null, sq, 'square'); }
    // and in what you built yourself, on level ground near where you began
    { const sp = R.spawn, level = (x, z) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < 25; i++) { const y = R.groundAt(x + (i % 5) * 2 - 4, z + Math.floor(i / 5) * 2 - 4); lo = Math.min(lo, y); hi = Math.max(hi, y); } return lo > 1 ? hi - lo : 9; }; let at = null; for (let i = 0; i < 4000 && !at; i++) { const a = i * 2.4, d = 12 + i * 0.05, x = Math.round((sp.x + Math.cos(a) * d) / 2) * 2, z = Math.round((sp.z + Math.sin(a) * d) / 2) * 2; if (level(x, z) < 0.3) at = [x, z]; }
      T.put(at[0] + 6, R.groundAt(at[0] + 6, at[1]), at[1]); __pump(20, 16.7);
      for (const k of ['hut', 'pasture', 'healer', 'library', 'barracks', 'mint']) { const s = E('addStruct')(k, at[0], at[1], { fac: P().fac || null, owner: E('MY_ID'), face: 0, workers: [] }); __pump(3, 16.7); const b = E('builtHomes')(at[0], at[1], 16).find(b => E('homeSt')(b).seat), q = E('homeSt')(b).seat, x = q.x - Math.sin(q.f) * 0.75, z = q.z - Math.cos(q.f) * 0.75; T.stand(b, x, z); __pump(8, 16.7); sit(b, null, k); E('removeStruct')(s); __pump(2, 16.7); } }
    return out;
  });
  console.log(J(r));
  assert.ok(r.length >= 10 && r.every(o => !o.no), 'a seat taken in the bar, at home, on the square, in all you build: ' + J(r)); for (const o of r) { assert.ok(!o.wrong, o.what + ': ' + J(o)); assert.ok(o.back < 0.05, 'up where you were: ' + J(o)); if (o.what === 'square') assert.ok(o.off > 0.1 && o.off < 0.45 && Math.abs(o.y) < 0.12, 'on the square’s bench: ' + J(o)); else assert.ok(o.fp > 0.98 && o.eye > 1.05 && o.eye < 1.4, 'the eyes of someone sitting: ' + J(o)); }
  assert.deepEqual(errors, []);
});

test('the keeper stands behind the bar, day and night, and looks into the room; the bar is one counter, and it is where you deal', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, out = []; for (const i of [1, 4]) { const { c, h } = T.all()[i], o = { h: T.name(h) }; out.push(o); T.hour(0.25); T.wake(c, h); const K = (c.folk || []).filter(m => m.job === 'keeper' && !m.dead); o.n = K.length; o.bars = T.st(c, h, 'shop').length; if (!K.length) continue; const m = K[0], bar = T.st(c, h, 'shop')[0]; o.at = [];
      for (const t of [0.25, 0.55, 0.8]) { T.hour(t); T.stand(h, bar.lx, bar.lz, 0, Math.PI); for (let k = 0; k < 20; k++) { R.step(6, 1 / 60); T.stand(h, bar.lx, bar.lz, 0, Math.PI); } __pump(2, 16.7); const [x, z] = T.loc(h, m.x, m.z); o.at.push({ t, x: +x.toFixed(2), z: +z.toFixed(2), y: +(m.y - h.y).toFixed(2), looks: +Math.cos(m.face - h.ry).toFixed(2), hid: !!m.hidden || !m.rig.g.visible && !m.ppl, d: +Math.hypot(x - bar.lx, z - bar.lz).toFixed(2) }); }
      T.stand(h, bar.lx, bar.lz, 0, Math.PI); __pump(2, 16.7); T.stand(h, bar.lx, bar.lz, 0, Math.PI); R.floats.length = 0; E('updateHUD')(); o.says = document.getElementById('target').textContent;   // what is written of them when you look at them
      // a counter between you and them, and nothing of them in it
      const B = E('houseWalls')(h), [kx, kz] = T.loc(h, m.x, m.z); o.between = B.some(b => b[5] > 0.9 && b[5] < 1.4 && Math.abs(b[0] - (kx + bar.lx) / 2) < b[2] && b[1] - b[3] > kz && b[1] + b[3] < bar.lz); o.free = B.every(b => Math.hypot(Math.max(0, Math.abs(kx - b[0]) - b[2]), Math.max(0, Math.abs(kz - b[1]) - b[3])) > 0.24 || (b[4] !== undefined && b[4] > 1.7)); }
    return out;
  });
  console.log(J(r));
  for (const o of r) { assert.equal(o.n, 1, 'one keeper: ' + J(o)); assert.equal(o.bars, 1, 'one counter: ' + J(o)); assert.ok(o.at.every(a => !a.hid && a.looks > 0.8 && Math.abs(a.y - 0.13) < 0.06 && a.d < 2.0 && Math.hypot(a.x - o.at[0].x, a.z - o.at[0].z) < 0.6), J(o)); assert.ok(o.between && o.free, 'behind the counter: ' + J(o)); assert.match(o.says, /^Innkeeper of /, 'who they are: ' + J(o)); }
  assert.deepEqual(errors, []);
});

test('a room for the night: paid for at the bar, its bed and its chest yours till the next noon, sleep and breakfast; no one else’s', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, o = {}, { c, h } = T.all()[4], I = E('inv'); delete E('pth')().inn; T.wake(c, h); T.away(h); T.hour(0.75); const bar = T.st(c, h, 'shop')[0], beds = T.st(c, h, 'bed').filter(q => q.L), chests = T.st(c, h, 'chest'), at = q => { T.by(h, q); T.away(h); __pump(1, 16.7); return T.acts(); }, room = L => L.find(a => /room for the night/i.test(a.label));
    T.coins(3); o.poor = room(at(bar)); o.before = beds.map(q => at(q).find(a => /🛏/.test(a.label))); o.steal = chests.map(q => at(q).some(a => /Steal|Empty/.test(a.label)));
    T.coins(20); const a0 = at(bar); o.offer = room(a0); o.keys = a0.map(a => a.key).filter(Boolean); const go = T.act(/room for the night/i); if (!go) return o; go.run(); o.coins = I.coins; const N = E('pth')().inn; o.rec = N && { i: N.i, left: +(N.t - R.time).toFixed(2), at: +(N.t % 1).toFixed(2) }; o.again = room(at(bar));
    o.beds = beds.map(q => ({ room: q.s.room, a: at(q).find(a => /🛏/.test(a.label)) })); o.chest = chests.map(q => ({ room: q.s.room, own: at(q).some(a => /Put your goods/.test(a.label)) }));
    // asleep till morning, and breakfast
    const mine = beds.find(q => N && q.s.room === N.i); if (mine) { at(mine); R.player.hp = 40; R.player.food = 50; const t0 = R.time, z = T.act(/Sleep/); if (z) { z.run(); } o.slept = !!z; }
    return o;
  });
  await sleep(1500);
  const s = await page.evaluate(() => { __pump(80, 33); const T = __T, R = realmstead, { c, h } = T.all()[4], beds = T.st(c, h, 'bed').filter(q => q.L), N = __E('pth')().inn, mine = N && beds.find(q => q.s.room === N.i), at = q => { T.by(h, q); T.away(h); __pump(1, 16.7); return T.acts().find(a => /🛏/.test(a.label)); }; const o = { tod: +(R.time % 1).toFixed(3), hp: Math.round(R.player.hp), food: Math.round(R.player.food) }; if (!mine) return o; o.morning = at(mine); T.hour(0.3); o.noon = at(mine); const bar = T.st(c, h, 'shop')[0]; T.by(h, bar); T.away(h); __pump(1, 16.7); o.anew = T.acts().find(a => /room for the night/i.test(a.label)); return o; });
  console.log(J(r) + '\n' + J(s));
  assert.ok(r.poor && !r.poor.ok && /5/.test(r.poor.label), 'offered at its price, not to a pocket with 3 coins: ' + J(r.poor)); assert.ok(r.before.length >= 2 && r.before.every(a => a && !a.ok), 'no bed before it is paid for: ' + J(r.before)); assert.ok(r.steal.every(Boolean), 'the chests are the guests’');
  assert.ok(r.offer && r.offer.ok && r.offer.key, J(r.offer)); assert.equal(new Set(r.keys).size, r.keys.length, 'no key asked for twice: ' + r.keys); assert.equal(r.coins, 15); assert.ok(r.rec && Math.abs(r.rec.at - 0.25) < 0.01 && r.rec.left > 0.4 && r.rec.left < 1.3, 'till the next noon: ' + J(r.rec)); assert.ok(!r.again || !r.again.ok, 'one room is enough: ' + J(r.again));
  assert.equal(r.beds.filter(b => b.a && b.a.ok).length, 1); assert.ok(r.beds.find(b => b.room === r.rec.i).a.ok); assert.deepEqual(r.chest.filter(q => q.own).map(q => q.room), [r.rec.i], 'the chest of your own room keeps your things');
  assert.ok(r.slept && s.tod < 0.1 && s.hp === 100 && s.food >= 75, 'morning, rested and fed: ' + J(s)); assert.ok(s.morning && s.morning.ok && s.noon && !s.noon.ok, 'till noon: ' + J(s)); assert.ok(s.anew && s.anew.ok, 'and another night can be paid for');
  assert.deepEqual(errors, []);
});

test('in a tavern you own a room costs nothing, its bar is yours, and customers come in by its door', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, o = {}, { c, h } = T.all()[4]; delete E('pth')().inn; T.wake(c, h); T.away(h); T.hour(0.3); const bar = T.st(c, h, 'shop')[0]; E('for(const k in SHOPS) delete SHOPS[k]; colony.shops={};'); const own = window.__sw0 || (window.__sw0 = E('standWays')); window.__sw = () => ({ work: 100, trade: 0, land: 0, service: 0, war: 0, renown: 0 }); E('standWays=window.__sw'); E('STAND.at=-1e9'); T.coins(9999); T.by(h, bar); __pump(1, 16.7);
    const s = E('shopList')(c).find(q => q.kind === 'tavern'); o.sale = T.acts().some(a => /Buy it/.test(a.label)); o.bought = E('shopBuy')(s); T.coins(100); T.by(h, bar); __pump(1, 16.7); const L = T.acts(); o.till = L.some(a => /till/.test(a.label)); const a = T.act(/room for the night/i); o.room = a && { l: a.label, ok: a.ok }; if (a) a.run(); o.coins = E('inv').coins; o.keys = L.map(a => a.key).filter(Boolean);
    // where its customers stand: outside, on free ground, near the door
    const [cx, cz] = T.loc(h, s.cx, s.cz); o.at = [+(cx - h.doorX).toFixed(2), +(cz - h.d / 2).toFixed(2)]; o.free = !E('colsHit')(s.cx, s.cz, 0.35);
    // its dress at each size: nothing of it across the doorway, nor in the wall
    o.dress = [1, 2, 3].map(lv => { const D = E('shopDress')(s, lv, '#3f86e0'), V = new THREE.Vector3(); let bad = null; for (const p of D.P) { const A = p.g.attributes.position; for (let i = 0; i < A.count && !bad; i++) { V.fromBufferAttribute(A, i).applyMatrix4(p.m); if (Math.abs(V.x - h.doorX) < 0.7 && V.y < 2.3 && V.z > h.d / 2 - 0.1) bad = 'across the door at ' + V.toArray().map(v => v.toFixed(2)); else if (V.z < h.d / 2 - 0.3 && Math.abs(V.x) < h.w / 2 - 0.3 && V.y < 5) bad = 'inside at ' + V.toArray().map(v => v.toFixed(2)); } } return { n: D.P.length, fl: D.fl.length, bad }; });
    window.__sw = own; E('standWays=window.__sw'); E('for(const k in SHOPS) delete SHOPS[k]; colony.shops={};'); delete E('pth')().inn; return o;
  });
  console.log(J(r));
  assert.ok(r.sale && r.bought && r.till, 'bought at the bar: ' + J(r)); assert.ok(r.room && r.room.ok && !/🪙/.test(r.room.l), 'your own room for nothing: ' + J(r.room)); assert.equal(r.coins, 100); assert.equal(new Set(r.keys).size, r.keys.length, 'no key twice: ' + r.keys);
  assert.ok(r.free && Math.abs(r.at[0]) < 1.4 && r.at[1] > 0.5 && r.at[1] < 2.2, 'before the door: ' + J(r.at)); for (const d of r.dress) assert.ok(!d.bad && d.fl >= 1, J(r.dress)); assert.ok(r.dress[1].n > r.dress[0].n && r.dress[2].n > r.dress[1].n, 'more to see at each size: ' + J(r.dress));
  assert.deepEqual(errors, []);
});

test('a room a friend has taken is not given to you, nor is their bed yours', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, o = {}, { c, h } = T.all()[4], N = E('net'); delete E('pth')().inn; T.wake(c, h); T.away(h); T.hour(0.6); const bar = T.st(c, h, 'shop')[0], beds = T.st(c, h, 'bed').filter(q => q.L), rent = () => { T.coins(50); T.by(h, bar); T.away(h); __pump(1, 16.7); const a = T.act(/room for the night/i); if (!a || !a.ok) return a ? a.label : null; a.run(); const q = E('pth')().inn; return q ? q.i : null; };
    // what your page tells the others when you pay, sent back as if a friend had said it
    const said = [], ev0 = N.ev; N.ev = d => { said.push(JSON.parse(JSON.stringify(d))); }; o.first = rent(); N.ev = ev0; const d = said.find(q => q.t === 'room'); o.said = d; if (!d) return o; delete E('pth')().inn; o.got = []; for (let k = 0; k < beds.length; k++) { E('onWorldEv')(Object.assign({}, d, { i: o.got.length ? o.got[o.got.length - 1] : o.first, by: 'friend' + k })); const q = rent(); o.got.push(q); if (typeof q !== 'number') break; delete E('pth')().inn; }
    o.beds = beds.length; T.hour(1.4); const later = rent(); o.later = typeof later === 'number'; delete E('pth')().inn; return o;
  });
  console.log(J(r));
  assert.ok(r.said && typeof r.first === 'number', 'told to the others: ' + J(r)); const n = r.got.filter(q => typeof q === 'number'); assert.equal(n.length, r.beds - 1, 'a room for each friend: ' + J(r)); assert.ok(![r.first].concat(n).some((q, i, L) => L.indexOf(q) !== i), 'no room twice: ' + J(r)); assert.ok(typeof r.got[r.got.length - 1] !== 'number', 'then the house is full'); assert.ok(r.later, 'the next day they are free again');
  assert.deepEqual(errors, []);
});

test('the rail round the stair holds you, and you see out by every window and in from the street', async () => {
  const r = await page.evaluate(() => {
    const E = __E, T = __T, R = realmstead, CW = __CW, K = R.keys, out = { fell: [], n: 0, dark: [], w: 0, front: [] };
    for (const { c, h } of T.all().slice(3, 6)) { if (h.fl < 2) { out.fell.push('no upper floor'); break; } const S = E('stairOf')(h); T.wake(c, h); T.away(h); const q = T.bars(h, 1);
      const spots = []; for (let z = S.zt + 0.6; z < S.zb; z += 0.8) spots.push([S.x1 + 0.62, z, -Math.PI / 2]); spots.push([(S.x0 + S.x1) / 2, S.zb + 0.65, Math.PI]);
      for (const [x, z, a] of spots) { if (!T.free(q, x, z, 0.42)) continue; T.stand(h, x, z, 1, a); out.n++; K.KeyW = true; for (let i = 0; i < 90; i++) { R.cam.yaw = h.ry + a; R.step(1, 1 / 60); } K.KeyW = false; if (R.player.y < h.y + 2.85) out.fell.push(T.name(h) + ' at ' + x.toFixed(2) + ',' + z.toFixed(2) + ' to ' + (R.player.y - h.y).toFixed(2)); } }
    // through a quarter of each window, from a man's eye inside to three metres outside, and back
    for (const { h } of T.all()) { if (h.fl < 2) continue; const o = CW.house(h), W = E('homeWins')(h), U = W.up[1], met = (o, a, b) => { const e = CW.eye(o, a, b); return !!e && e.t < 1; }, see = (c, y, alongX, s, half) => { out.w++; for (const [u, v] of [[-0.14, 0.17], [0.14, 0.17], [-0.14, -0.17], [0.14, -0.17]]) { const at = n => alongX ? CW.wor(h, c + u, y + v, s * (half + n)) : CW.wor(h, s * (half + n), y + v, c + u); if (met(o, at(-0.95), at(2.6)) || met(o, at(2.6), at(-0.95))) return false; } return true; };
      const say = (w, o2) => out.dark.push(T.name(h) + ' ' + w + ' at ' + o2.c.toFixed(2)); out.front.push(W.front.filter(o => !o.door && !o.shop).length); for (const q of W.front) if (!q.door && !see(q.c, (q.b + q.t) / 2, true, 1, h.d / 2)) say('front', q); for (const q of W.back) if (!see(q.c, (q.b + q.t) / 2, true, -1, h.d / 2)) say('back', q); for (const q of W.left) if (!see(q.c, (q.b + q.t) / 2, false, -1, h.w / 2)) say('left', q); for (const q of W.right) if (!see(q.c, (q.b + q.t) / 2, false, 1, h.w / 2)) say('right', q);
      U[0].forEach(q => see(q.c, (q.b + q.t) / 2, true, 1, h.d / 2) || say('front above', q)); U[1].forEach(q => see(q.c, (q.b + q.t) / 2, true, -1, h.d / 2) || say('back above', q)); U[2].forEach(q => see(q.c, (q.b + q.t) / 2, false, -1, h.w / 2) || say('left above', q)); U[3].forEach(q => see(q.c, (q.b + q.t) / 2, false, 1, h.w / 2) || say('right above', q)); }
    return out;
  });
  console.log(r.n + ' tries at the rail, ' + r.w + ' windows; in front ' + r.front);
  assert.ok(r.n >= 6, 'tried: ' + r.n); assert.deepEqual(r.fell, []); assert.ok(r.w >= 60 && r.front.every(n => n >= 2), 'windows, at least two on the street: ' + r.w + ' ' + r.front); assert.equal(r.dark.length, 0, say(r.dark));
});

test('saved towns stand as they did: a tavern’s old bumps are as many as before, all that is new carries the fittings’ mark', async () => {
  const r = await page.evaluate(() => { const T = __T; return T.all().map(o => o.h).concat(T.sizes(5)).map(h => __E('houseWalls')(h).filter(b => !b[6]).length); });
  console.log('without the mark: ' + [...new Set(r)]); assert.deepEqual([...new Set(r)], [8]);
});
