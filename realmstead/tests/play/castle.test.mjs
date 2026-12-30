// The castle as one real building (edits186). The owner, 28 December: "I like how big the castle is but the layout should be planned and
// modeled and walkable throughout the entire thing, the spaces should be connected by rooms and hallways and walkways and ways to walk down
// the stairs you came up on in the tower." and "I really want you to plan out the inside of it and make it so that players can really walk
// throughout the castle and it feels magnificent. Like a real castle, where you can go into different rooms." Until then a castle was a
// courtyard with a few open halls against its walls and one tower whose floors ended under a roof.
// So: a gatehouse, a court, a great hall with galleries, and round, over and under it some fifty to ninety rooms, joined by doors, passages
// and stairs that go up AND down; round towers with a stair of their own; walks on the walls; nowhere one cannot walk back from; doors that
// open and shut by hand; the ruler, the guards, a feast and a siege at home in it; and old worlds, places and sizes as they were.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/castle.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { CASTLE } from './castlehelp.mjs';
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
  page = await ctx.newPage(); page.setDefaultTimeout(240000);
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(CASTLE);
  // the castle of the empire's capital and that of a small city, each walked through once
  await page.evaluate(() => { const K = __K; K.big = K.of(realmstead.cities[0]); K.small = K.of(realmstead.cities.find(c => c.castle === 24 && K.of(c))); for (const t of [K.small, K.big]) t._F = K.flood(t, t.city.castle); });
});
after(async () => { if (browser) await browser.close(); });

test('one can walk from the gate to every room of a castle, every floor of its towers, its roofs and its wall walks, and back from each of them', async () => {
  const r = await page.evaluate(() => {
    const E = __E, K = __K, bad = [], n = [];
    for (const t of [K.small, K.big]) { const F = t._F, H = t.city.castle, Q = t.plan, name = 'H' + H; let trap = 0; F.L.forEach((q, i) => { if (!F.ok[i]) trap++; }); if (trap) bad.push(name + ': ' + trap + ' places one cannot get back from'); if (!Q) { bad.push(name + ': no rooms, ' + t.floors.length + ' floors'); continue; }
      const seen = {}; for (const q of F.L) { const r = E('castleRoomAt')(Q, q.p[0] - t.x, q.p[1] - t.y, q.p[2] - t.z, 0); if (r) seen[r.id] = (seen[r.id] || 0) + 1; }
      const R = Object.values(Q.rooms).filter(r => !r.out); for (const r of R) { const a = (r.round ? Math.PI * r.ri * r.ri : (r.x1 - r.x0) * (r.z1 - r.z0)) - r.holes.reduce((s, h) => s + (h.x1 - h.x0) * (h.z1 - h.z0), 0), got = (seen[r.id] || 0) * 0.1296; if (!got) bad.push(name + ' ' + r.id + ' (' + r.use + ') cannot be reached'); else if (got < a * 0.25 && !r.well) bad.push(name + ' ' + r.id + ' (' + r.use + ') only ' + Math.round(got / a * 100) + '% of it'); }
      const at = (w, x, y, z) => { if (F.near(t.x + x, t.y + y, t.z + z, 1.7) < 0) bad.push(name + ' ' + w + ' cannot be reached'); }; at('the roof', Q.X - 2, Q.RF, Q.Z1 - 2); at('the top of the great tower', Q.gt.x1 - 1.2, Q.KH, Q.gt.z1 - 1.2); for (const s of [-1, 1]) { at('a wall walk', s * (H - 1), Q.W, s * H / 2); at('the front wall walk', s * ((Q.gw + H) / 2 + 2), Q.W, H - 1); } at('the back wall walk', Q.X - 1, Q.W, -H + 1); for (const w of Q.towers) at('the top of tower ' + w.id, w.x, w.h, w.z);
      n.push({ H, rooms: R.length, uses: new Set(R.map(r => r.use)).size, towers: Q.towers.length, places: F.L.length, storeys: Q.nt }); }
    return { bad, n };
  });
  console.log('#', J(r.n));
  assert.deepEqual(r.bad, [], say(r.bad)); assert.ok(r.n[0].rooms >= 45 && r.n[1].rooms >= 80 && r.n[0].towers >= 7, J(r.n)); assert.ok(r.n[1].uses >= 15, 'rooms of many kinds'); assert.deepEqual(errors, []);
});

test('two ways lead to most rooms, and passages, doors and stairs are wide enough to walk', async () => {
  const r = await page.evaluate(() => {
    const K = __K, bad = [], n = []; for (const t of [K.small, K.big]) { const Q = t.plan, H = t.city.castle; if (!Q) { bad.push('no plan'); continue; } const to = {}, link = (a, b) => { (to[a] = to[a] || new Set()).add(b); (to[b] = to[b] || new Set()).add(a); }; for (const d of Q.doors) link(d.a, d.b); for (const w of Q.towers) for (const d of w.doors) link(w.id + d.k, d.to);
      const R = Object.values(Q.rooms).filter(r => !r.out && !r.round && !r.cell); let two = 0; for (const r of R) { const k = (to[r.id] || new Set()).size; if (!k && !r.well) bad.push('H' + H + ' ' + r.id + ' has no door'); if (k > 1) two++; } n.push(two + ' of ' + R.length); if (two < R.length * 0.55) bad.push('H' + H + ' only ' + two + ' of ' + R.length + ' rooms have two ways');
      for (const d of Q.doors) if (d.w < (d.bars ? 0.95 : 1.1) || d.h < 2.0) bad.push('H' + H + ' door ' + d.a + '-' + d.b + ' ' + d.w.toFixed(2) + 'x' + d.h.toFixed(2)); for (const r of R) if (/^back|^front/.test(r.id) && Math.min(r.x1 - r.x0, r.z1 - r.z0) < 2.2) bad.push('H' + H + ' ' + r.id + ' too narrow'); if (Q.gate.pw * 2 < 4) bad.push('the gate'); }
    return { bad, n }; });
  console.log('#', J(r.n)); assert.deepEqual(r.bad, [], say(r.bad)); assert.deepEqual(errors, []);
});

test('the player walks it with the keys: gate to throne, up a tower by its stair and down again, up to the roof and back', async () => {
  const r = await page.evaluate(() => {
    const K = __K, t = K.small, F = t._F, Q = t.plan, H = t.city.castle, W = (x, y, z) => F.near(t.x + x, t.y + y, t.z + z, 1.7), o = []; if (!Q) return [{ w: 'no castle to walk', ok: false }]; for (const m of realmstead.mobs) if (!m.dead && Math.hypot(m.x - t.x, m.z - t.z) < 70) { m.x += 300; m.lift = undefined; }
    const go = (w, a, b) => { if (a < 0 || b < 0) { o.push({ w, ok: false, why: 'no place' }); return; } const L = K.way(F, a, b); if (!L) { o.push({ w, ok: false, why: 'no way' }); return; } o.push(Object.assign({ w, m: Math.round(L.length * 0.36) }, K.walk(L, F))); };
    const T = Q.towers.find(w => w.id === 'FL'), S = Q.towers.find(w => w.id === 'SL'), gate = F.near(t.x, t.y + 0.12, t.z + H + 5, 2), C = t.city, throne = F.near(C.throne.x, C.throne.y + 0.5, C.throne.z + 1.2, 2, 0.9), court = F.near(C.court.x, t.y + 0.12, C.court.z, 2);
    go('gate to throne', gate, throne); go('throne to the court', throne, court); go('court to the top of a corner tower', court, W(T.x, T.h, T.z)); go('down again to the wall walk', W(T.x, T.h, T.z), W(-H + 1, Q.W, H / 2)); go('along the wall, down by the next tower to the court', W(-H + 1, Q.W, H / 2), court); go('up to the roof', court, W(Q.X - 2, Q.RF, Q.Z1 - 2)); go('and down to the cellars', W(Q.X - 2, Q.RF, Q.Z1 - 2), W((Q.rooms.cellar.x0 + Q.rooms.cellar.x1) / 2, Q.rooms.cellar.y0, Q.rooms.cellar.z1 - 1.5)); return o; });
  for (const q of r) console.log('#', q.w, J(q)); assert.deepEqual(r.filter(q => !q.ok).map(q => q.w), []); assert.ok(r.every(q => q.fall < 0.6), 'a fall on the way'); assert.deepEqual(errors, []);
});

test('wherever one walks there is a floor to be seen under foot and room for the head', async () => {
  const r = await page.evaluate(() => {
    const K = __K, t = K.small, Q = t.plan; if (!Q) return { bad: ['no plan'], n: 0 }; const at = K.mesh(Q), bad = [], F = t._F; let n = 0, air = 0, low = 0; for (let i = 0; i < F.L.length; i += 5) { const p = F.L[i].p, x = p[0] - t.x, y = p[1] - t.y, z = p[2] - t.z; if (Math.abs(x) > Q.H - 0.3 || Math.abs(z) > Q.H - 0.3) continue; n++; const h = at(x, z); let f = 9, c = 9; for (const v of h) { if (Math.abs(v - y) < Math.abs(f)) f = v - y; if (v - y > 0.45) c = Math.min(c, v - y); } const id = (__E('castleRoomAt')(Q, x, y, z, 0) || {}).id, w = [x, y, z].map(v => v.toFixed(2)).join(' '); if (Math.abs(f) > 0.2) { air++; if (air < 9) bad.unshift('no floor at ' + w + ' (' + id + ', ' + f.toFixed(2) + ')'); } if (c < 1.8) { low++; if (low < 9) bad.push('head at ' + w + ' (' + id + ', ' + c.toFixed(2) + ')'); } } return { bad, n, air, low }; });
  console.log('#', J({ n: r.n, air: r.air, low: r.low })); assert.ok(r.air + r.low <= r.n * 0.002, say(r.bad)); assert.deepEqual(errors, []);
});

test('from outside there is stone from the ground up all round, under its towers too, but where a door is', async () => {
  // (the owner’s castle showed the court beneath its side towers: their lower five metres were not drawn)
  const r = await page.evaluate(() => { const K = __K, E = __E, out = []; for (const t of [K.small, K.big]) { const Q = t.plan, H = Q.H, bad = []; let n = 0; const g = E('mergeIdx')(E('castleShell')(Q, '#7d2f2a')), T = [];
      // its faces, by the metre of height
      for (const q of [].concat(g)) { const P = q.attributes.position.array, I = q.index ? q.index.array : null, m = I ? I.length : P.length / 3; for (let i = 0; i < m; i += 3) { const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3, lo = Math.min(P[a + 1], P[b + 1], P[c + 1]), hi = Math.max(P[a + 1], P[b + 1], P[c + 1]); if (hi < 0 || lo > 7) continue; T.push([P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2], lo, hi]); } }
      const at = {}, doors = []; for (const w of Q.towers) for (const d of w.doors) if (d.y < 7) doors.push([w.x + Math.cos(d.dir) * w.r, w.z + Math.sin(d.dir) * w.r, d.w / 2 + 0.7]); if (Q.gate) doors.push([0, Q.gate.z1, Q.gate.pw + 1.2]); const ro = Math.max(...Q.towers.map(w => w.r));
      const first = (x, y, z, dx, dz) => { let best = 1e9; for (const q of at[y] || (at[y] = T.filter(q => q[9] <= y && q[10] >= y))) { const e1 = [q[3] - q[0], q[4] - q[1], q[5] - q[2]], e2 = [q[6] - q[0], q[7] - q[1], q[8] - q[2]], h = [-dz * e2[1], dz * e2[0] - dx * e2[2], dx * e2[1]], a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(a) < 1e-9) continue; const f = 1 / a, s = [x - q[0], y - q[1], z - q[2]], u = f * (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]); if (u < -1e-4 || u > 1.0001) continue; const k = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = f * (dx * k[0] + dz * k[2]); if (v < -1e-4 || u + v > 1.0001) continue; const l = f * (e2[0] * k[0] + e2[1] * k[1] + e2[2] * k[2]); if (l > 0 && l < best) best = l; } return best; };
      const far = H + ro + 4; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let u = -H - ro + 0.5; u <= H + ro - 0.5; u += 0.75) { const x = dx ? -dx * far : u, z = dz ? -dz * far : u; if (doors.some(d => Math.abs((dx ? d[1] : d[0]) - u) < d[2] && (dx ? d[0] * -dx : d[1] * -dz) > H - 1.5)) continue; for (const y of [0.35, 1.7, 3.1, 4.4, 5.6]) { n++; const lim = far - H + 0.7 + (Math.abs(u) > H - 1 ? ro : 0), look = o => first(x + (dz ? o : 0), y, z + (dx ? o : 0), dx, dz), l = Math.min(look(-0.25), look(0.25)); /* (an arrow loop is narrower than the two lines) */ if (l > lim) bad.push([dx ? 'x' : 'z', dx || dz, +u.toFixed(1), y, l > 1e8 ? 'nothing' : +l.toFixed(1)].join(' ')); } }
      out.push({ H, n, faces: T.length, bad }); } return out; });
  console.log('#', J(r.map(o => ({ H: o.H, n: o.n, faces: o.faces, bad: o.bad.length })))); for (const o of r) assert.equal(o.bad.length, 0, 'one sees in at ' + say(o.bad)); });

test('its doors open and shut by hand, swing away from whoever opens them, and hold when shut; cells and the vault are kept shut', async () => {
  const r = await page.evaluate(() => {
    const E = __E, K = __K, R = realmstead, P = R.player, t = K.small, bad = [], kinds = {}; if (!t.plan) return { bad: ['no doors in this castle'], kinds, n: 0 }; const L = E('castleDoorList')(t), pick = {}; for (const h of L) { const k = h.W.key + '|' + h.W.k + '|' + h.W.w.toFixed(1); (pick[k] = pick[k] || []).push(h); } R.INTRO.on = false; R.setTime(Math.floor(R.time) + 0.5);
    for (const k in pick) { const h = pick[k][0], D = E('doorsOf')(h); if (!D || D.length !== 1) { bad.push(k + ': ' + (D && D.length) + ' leaves'); continue; } const d = D[0]; kinds[k] = pick[k].length; if (d.no) { bad.push(k + ' cannot swing'); continue; }
      const wor = (u, n) => [d.wx + u * d.cs + n * d.sn, d.wz - u * d.sn + n * d.cs]; for (const s of [1, -1]) { const [x, z] = wor(0, 1.25 * s), stand = () => { K.put(x, d.wy + 0.14, z); R.cam.yaw = Math.atan2(d.wx - x, d.wz - z); R.cam.pitch = 0.1; }; stand(); R.step(3, 1 / 60); stand(); R.step(1, 1 / 60); stand(); d.to = d.a = 0; d.man = E('simT'); const act = () => R.getActionsX().find(a => a.door === d);
        const a = act(); if (!a) { bad.push(k + ' cannot be opened from side ' + s); continue; } a.run(); for (let i = 0; i < 100; i++) { stand(); R.step(1, 1 / 60); } if (d.a < 0.95) bad.push(k + ' did not open'); const e = E('doorM')(d, 0, d.a).elements, B = (g => { if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; })(E('doorShape')(d, 0)), tip = Math.abs(B.max.x) > Math.abs(B.min.x) ? B.max.x : B.min.x, tx = e[12] + e[0] * tip - d.wx, tz = e[14] + e[2] * tip - d.wz, side = tx * d.sn + tz * d.cs; if (side * s > 0.05) bad.push(k + ' swings into whoever opens it');
        stand(); const b = act(); if (!b) { bad.push(k + ' cannot be shut from side ' + s); continue; } b.run(); for (let i = 0; i < 100; i++) { stand(); R.step(1, 1 / 60); } if (d.a > 0.05) bad.push(k + ' did not shut'); stand(); R.keys.KeyW = true; R.step(14, 1 / 60); R.keys.KeyW = false; const q = (P.x - d.wx) * d.sn + (P.z - d.wz) * d.cs; if (q * s < 0.2) bad.push(k + ' does not hold, side ' + s + ' ' + q.toFixed(2)); } }
    for (const h of L) { const s = h.src; if (s.bars || s.strong) { const d = E('doorsOf')(h)[0]; if (E('doorHours')(d) !== null) bad.push('a cell or the vault stands open'); } }
    return { bad, kinds, n: L.length }; });
  console.log('#', r.n, 'doors', J(r.kinds)); assert.deepEqual(r.bad, [], say(r.bad)); assert.ok(r.n >= 40, r.n + ' doors'); assert.deepEqual(errors, []);
});

test('the ruler, the guards, a feast, prisoners and a siege find their places: the way to the throne, the bed, the table, the posts, the cells', async () => {
  const r = await page.evaluate(() => {
    const K = __K, bad = [], n = []; for (const t of [K.small, K.big]) { const F = t._F, H = 'H' + t.city.castle, e = { r: 0.4 }, at = (w, q, d = 1.5) => { if (!q) { bad.push(H + ' no ' + w); return; } if (F.near(q.x, q.y === undefined ? t.y + 0.12 : q.y, q.z, d, 0.9) < 0) bad.push(H + ' ' + w + ' cannot be reached'); };
      // straight from each point of the ruler's way to the next, as people walk
      const leg = (w, a, b) => { e.x = a.x; e.z = a.z; e.y = a.y; for (let i = 0; i < 900; i++) { const dx = b.x - e.x, dz = b.z - e.z, l = Math.hypot(dx, dz); if (l < 0.5) return Math.abs(e.y - b.y) < 0.9 || bad.push(H + ' ' + w + ' ends at another height'); e.x += dx / l * 0.1; e.z += dz / l * 0.1; K.hold(t, e); const f = Math.max(e.standTop, t.y); if (f < e.y - 0.8) return bad.push(H + ' ' + w + ' falls'); e.y = f; } bad.push(H + ' ' + w + ' is stopped at ' + [e.x - t.x, e.y - t.y, e.z - t.z].map(v => v.toFixed(1))); };
      const Y = q => ({ x: q.x, z: q.z, y: q.y === undefined ? t.y + 0.12 : q.y }), c = t.city, L = c.keepRoute.map(p => { let b = null; for (const q of [c.throne.y, c.keepY, t.y + 0.12]) if (!b) { const i = F.near(p.x, q, p.z, 0.8, 1.2); if (i >= 0) b = { x: p.x, z: p.z, y: F.L[i].p[1] }; } return b || Y(p); }); at('throne', c.throne, 2.2); at('court', c.court); at('feast', { x: c.feast.x, z: c.feast.z, y: c.keepY }, 2.4); at('bed', c.bed, 2.4); for (let i = 0; i + 1 < L.length; i++) leg('way ' + i + ' of ' + L.length, L[i], L[i + 1]); for (let i = L.length - 1; i > 0; i--) leg('way back ' + i, L[i], L[i - 1]);
      for (const s of t.stations) { if (!s.aim || !['x', 'z', 'y0', 'y1', 'hx', 'hz'].every(k => Number.isFinite(s.aim[k])) || Math.hypot(s.aim.x - s.x, s.aim.z - s.z) > 3.2 || s.aim.y0 > s.y + (s.kind === 'csign' ? 1.4 : 1.3) || s.aim.y1 < s.y) bad.push(H + ' ' + s.kind + ' has no box to look at'); at(s.kind + ' ' + (s.cell === undefined ? '' : s.cell), s, 1.7); }
      const C = {}; for (const s of t.stations) C[s.kind] = (C[s.kind] || 0) + 1; for (const k of ['throne', 'warmap', 'altar', 'jail', 'anvil', 'furnace', 'bench', 'seat']) if (k !== 'throne' && !C[k]) bad.push(H + ' no ' + k); if (C.cell !== 5) bad.push(H + ' ' + C.cell + ' cells'); n.push(Object.assign({ H, way: L.length }, C)); }
    return { bad, n }; });
  for (const q of r.n) console.log('#', J(q)); assert.deepEqual(r.bad, [], say(r.bad)); assert.deepEqual(errors, []);
});

test('castles stand where they stood and are as large as they were, of every size and make; a world from before keeps its own', async () => {
  const r = await page.evaluate(() => {
    const E = __E, R = realmstead, bad = [], size = P => { const g = E('mergeIdx')(P); g.computeBoundingBox(); const b = g.boundingBox; return [Math.max(-b.min.x, b.max.x), -b.min.z, b.max.z, b.max.y]; }, n = []; const c = R.cities[0], d = R.cities.find(c => c.castle === 24); if (Math.hypot(c.x + 118.19, c.z - 1024.27) > 0.02 || c.castle !== 46) bad.push('the capital has moved ' + [c.x, c.z, c.castle]); if (Math.hypot(d.x - 23.08, d.z + 1764.7) > 0.02) bad.push('the small city has moved ' + [d.x, d.z]);
    for (const [H, style] of [[24, 'fairy'], [34, 'fairy'], [34, 'concentric'], [34, 'water'], [46, 'fairy']]) { const old = E('castleParts')(H, '#7d2f2a', 5, style), t = { x: 0, y: 0, z: 0, tier: 5, city: { castle: H, cstyle: style, v23: 1 } }; if (!old.boxes) { bad.push('no old castle to measure'); continue; } const now = E('castleMade')(t, { H, style }), a = size(old.parts), b = size(now.parts); n.push([H, style, a.map(v => +v.toFixed(1)), b.map(v => +v.toFixed(1)), +old.top.toFixed(1), +now.top.toFixed(1)]); if (!now.plan) bad.push(H + style + ' has no plan'); for (const i of [0, 1, 2]) if (b[i] > a[i] + 0.7 || b[i] < a[i] - 1.5) bad.push(H + style + ' reaches ' + b[i].toFixed(2) + ', was ' + a[i].toFixed(2)); if (Math.abs(a[3] - b[3]) > 8) bad.push(H + style + ' is ' + b[3].toFixed(1) + ' high, was ' + a[3].toFixed(1));
      const past = E('castleMade')({ x: 0, y: 0, z: 0, tier: 5, city: { castle: H, cstyle: style } }, { H, style }); if (past.plan || past.boxes.length !== old.boxes.length || past.top !== old.top) bad.push('a world from before does not keep its castle ' + H + style); }
    return { bad, n }; });
  console.log('#', J(r.n)); assert.deepEqual(r.bad, [], say(r.bad)); assert.deepEqual(errors, []);
});

test('whoever saved the game in the castle as it was wakes up in its court, not in a wall or in the air; whoever stands on a floor stays there', async () => {
  const r = await page.evaluate(() => {
    const E = __E, K = __K, bad = [], n = {}; for (const [w, t] of [['small', K.small], ['big', K.big]]) { const Q = t.plan, C = t.city; if (!Q) { bad.push('no plan'); continue; } const h = Q.rooms.hall, put = (k, x, y, z, free) => { const e = { x: t.x + x, y: t.y + y, z: t.z + z, r: 0.4 }, a = [e.x, e.y, e.z], m = E('casSafe')(e), moved = Math.hypot(e.x - a[0], e.z - a[2]) > 0.01; n[w + ' ' + k] = m; if (free ? m || moved : !m || Math.hypot(e.x - C.court.x, e.z - C.court.z) > 0.5 || Math.abs(e.y - t.y) > 1) bad.push(w + ': ' + k + (free ? ' is moved' : ' is left')); };
      put('inside the terrace', (Q.X + Q.wk.b) / 2, 1.5, h.z0 + 3, false); put('in the hall\'s side wall', h.x1 + Q.ti / 2, Q.Y0 + 0.2, h.z0 + 2.2, false); put('in the air of the hall', 0, Q.Y0 + 9, (h.z0 + h.z1) / 2, false);
      put('on the floor of the hall', 0, Q.Y0, h.z0 + 9, true); put('in the court', 3, 0.12, Q.SF + 2, true); put('on the wall', -Q.H, Q.W, Q.H / 2, true); put('on the roof', Q.X - 2, Q.RF, Q.Z1 - 2, true); } return { bad, n }; });
  console.log('#', J(r.n)); assert.deepEqual(r.bad, [], say(r.bad)); assert.deepEqual(errors, []);
});

test('only what one can see of it is drawn: next to nothing from the town, the rooms in view from the hall', async () => {
  const r = await page.evaluate(() => {
    const E = __E, K = __K, R = realmstead, t = K.big, Q = t.plan; if (!Q) return { bad: ['no rooms'] }; const C = E('CAS'), cam = E('camera'), bad = [], n = {}; C.force = true; const look = (w, x, y, z, tx, ty, tz) => { K.put(t.x + x, t.y + y, t.z + z); cam.position.set(t.x + x, t.y + y + 1.6, t.z + z); cam.lookAt(t.x + tx, t.y + ty, t.z + tz); cam.updateMatrixWorld(); for (let i = 0; i < 900; i++) { cam.position.set(t.x + x, t.y + y + 1.6, t.z + z); C.dirty = true; E('castleTick')(0.016); if (i > 40 && !C.job && [...C.vis.keys()].every(id => C.R.get(id) && C.R.get(id).m)) break; } let v = 0, tri = 0; for (const [, q] of C.R) if (q.m && q.m.visible) { v++; tri += q.m.geometry.index.count / 3; } n[w] = [v, Math.round(tri)]; return [v, tri]; };
    const a = look('town', 30, 0, Q.H + 45, 0, 12, 0), b = look('hall', 0, Q.Y0, Q.rooms.hall.z1 - 6, 0, 8, Q.rooms.hall.z0), c = look('tower', Q.towers[0].x, Q.towers[0].fl ? Q.lv(1) : 4, Q.towers[0].z, Q.towers[0].x + 3, 6, Q.towers[0].z); C.force = false; if (a[0] > 12 || a[1] > 60000) bad.push(a[0] + ' rooms drawn from the town, ' + a[1]); if (b[0] < 3 || b[1] > 420000) bad.push('from the hall ' + b); if (c[0] < 1 || c[1] > 160000) bad.push('from a tower room ' + c); return { bad, n, of: Object.values(Q.rooms).filter(r => !r.out).length }; });
  console.log('#', J(r.n), 'of', r.of); assert.deepEqual(r.bad, []); assert.deepEqual(errors, []);
});
