// The great wall round a realm (edits158 part 13; the owner on 27 December: nothing may cut through something else or lie level with it).
// Each stretch ends where the next begins, at the corner between them; the battlement stands on the outer side and keeps you on the
// walk; a gateway is as wide as it looks, between two pillars, and wherever the wall ends (a road, a shore) it ends in a pillar; no tree,
// rock or bush stands in the wall or its gateways. The stretches are drawn as many of one shape, their ends cut by two slopes that each
// one's colour carries (green, blue: tallMat), so the test cuts them the same way.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/greatwall.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { FIND } from './levelfind.mjs';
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
  await page.evaluate(FIND);
  await page.evaluate(() => {
    const E = __E, R = realmstead, T = THREE, GW = window.__GW = {}; R.INTRO.on = false;
    // the stretches as drawn: {m, g, x, z, ends: [[outer corner, inner corner] at either end], w: the stretch itself}
    GW.all = () => { const W = R.claimWalls.tall, me = R.wallsState().meshes.find(m => m.userData.wc && m.userData.wc.M0.length === W.length * 16 && m.geometry.attributes.position.count > 24), { M0, C0 } = me.userData.wc, cut = !!me.material.userData.cut, near = new Map(), key = (x, z) => Math.round(x) * 100003 + Math.round(z), L = [];
      for (const w of W) { const k = key(w.x, w.z); if (!near.has(k)) near.set(k, []); near.get(k).push(w); }
      for (let j = 0; j < W.length; j++) { const m = new T.Matrix4().fromArray(M0, j * 16), k0 = cut ? C0[j * 3 + 1] : 0, k1 = cut ? C0[j * 3 + 2] : 0, x = M0[j * 16 + 12], z = M0[j * 16 + 14]; let w = null, bd = 2.5; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (const q of near.get(key(x + a, z + b)) || []) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; w = q; } }
        const at = (px, pz) => { const v = new T.Vector3(px + pz * (px > 0 ? k1 : k0), 0, pz).applyMatrix4(m); return [v.x, v.z]; };
        L.push({ j, m, k0, k1, w, x, z, src: me.geometry, ends: [-1.25, 1.25].map(e => [at(e, -0.75), at(e, 0.75)]) }); }
      return L; };
    GW.part = s => { const g = new T.BufferGeometry(), P = s.src.attributes.position, A = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { A[i * 3] = P.getX(i) + P.getZ(i) * (P.getX(i) > 0 ? s.k1 : s.k0); A[i * 3 + 1] = P.getY(i); A[i * 3 + 2] = P.getZ(i); } g.setAttribute('position', new T.BufferAttribute(A, 3)); if (s.src.index) g.setIndex(s.src.index); return { g, m: s.m, c: 'stone', hid: 0, surf: 1, at: 'stretch', at2: '' }; };
    // everything else that is drawn of the walls near a place: pillars, arches, steps, rails
    GW.rest = (x, z, r) => { const L = []; for (const m of R.wallsState().meshes) { const c = m.userData.wc; if (!c || m.material.userData.cut || m.name || m.material === E('gateFlagMat')) continue; for (let j = 0; j < c.M0.length; j += 16) if (Math.hypot(c.M0[j + 12] - x, c.M0[j + 14] - z) < r) L.push({ g: m.geometry, m: new T.Matrix4().fromArray(c.M0, j), c: 'other', hid: 0, surf: 1, at: 'mesh of ' + m.geometry.attributes.position.count, at2: '' }); } return L; };
    // a ring's middle: the realm's circle this stretch stands on
    GW.ring = w => { let b = null, bd = 12; for (const c of E('claimCircles')()) { if (c.fac !== w.fac || E('circleTier')(c) < 3) continue; const d = Math.abs(Math.hypot(w.x - c.x, w.z - c.z) - c.r + 1.1); if (d < bd) { bd = d; b = c; } } return b; };
    GW.posts = () => { const me = R.wallsState().meshes.filter(m => m.material === E('postMat')), L = []; for (const m of me) { const M = m.userData.wc ? m.userData.wc.M0 : m.instanceMatrix.array; for (let j = 0; j < M.length; j += 16) L.push([M[j + 12], M[j + 14]]); } return L; };
    GW.go = (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.1; Object.assign(P, { vx: 0, vy: 0, vz: 0, peakY: P.y, lpx: undefined, hp: 100, food: 100 }); for (let k = 0; k < 10; k++) { P.x = x; P.z = z; __pump(20, 16.7); } };
  });
});
after(async () => { if (browser) await browser.close(); });

test('a great wall is one wall: each stretch ends where the next begins, and none lies level with another', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const A = __GW.all(), out = { n: A.length, joined: 0, free: 0, open: [], level: null }, grid = new Map(), key = (x, z) => Math.floor(x / 2) * 100003 + Math.floor(z / 2);
    A.forEach(s => s.ends.forEach((e, k) => { const q = [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2, s, k, e]; const K = key(q[0], q[1]); if (!grid.has(K)) grid.set(K, []); grid.get(K).push(q); }));
    for (const s of A) s.ends.forEach((e, k) => { const x = (e[0][0] + e[1][0]) / 2, z = (e[0][1] + e[1][1]) / 2; let b = null, bd = 0.9; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const q of grid.get(key(x + a * 2, z + c * 2)) || []) { if (q[2] === s || q[3] === k) continue; const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; b = q; } }
      if (!b) { out.free++; return; } const d = Math.max(Math.hypot(e[0][0] - b[4][0][0], e[0][1] - b[4][0][1]), Math.hypot(e[1][0] - b[4][1][0], e[1][1] - b[4][1][1])); if (d < 0.01) out.joined++; else if (out.open.length < 8) out.open.push([Math.round(x), Math.round(z), +d.toFixed(3)]); });
    const M = new Map(); let k = 0; for (const w0 of A.filter((s, i) => i % 211 === 5)) { const L = A.filter(s => Math.hypot(s.x - w0.x, s.z - w0.z) < 26).map(s => __GW.part(s)).concat(__GW.rest(w0.x, w0.z, 26)); k += L.length; __LV.sum('wall at ' + Math.round(w0.x) + ',' + Math.round(w0.z), L, M, null, { min: 0.005 }); } 
    for (const g of realmstead.wallsState().gates.filter(g => g.tower && A.some(s => Math.hypot(s.x - g.x, s.z - g.z) < 6))) { const L = A.filter(s => Math.hypot(s.x - g.x, s.z - g.z) < 8).map(s => __GW.part(s)).concat(__GW.rest(g.x, g.z, 8)); k += L.length; __LV.sum('gate at ' + Math.round(g.x) + ',' + Math.round(g.z), L, M, null, { min: 0.005 }); }
    out.level = { n: k, list: __LV.list(M) }; return out;
  });
  assert.ok(r.n > 1500 && r.joined > 2 * r.n * 0.9, 'the joints of the world\'s great walls ' + J({ ...r, level: 0 }));
  assert.deepEqual(r.open, [], 'two that stand next to each other meet at both faces (place, metres apart)');
  assert.equal(r.level.list.length, 0, r.level.n + ' stretches, faces that share a plane:\n  ' + r.level.list.slice(0, 6).join('\n  '));
});

test('its battlement stands on the outer side, and keeps you on the walk', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, A = __GW.all(), out = { n: 0, inside: 0, walks: [] }, T = __E('TALL_WALL'), v = new THREE.Vector3();
    const top = (() => { const P = A[0].src.attributes.position; let z = 0, n = 0; for (let i = 0; i < P.count; i++) if (P.getY(i) > T + 0.3) { z += P.getZ(i); n++; } return z / n; })();
    for (const s of A) { const C = __GW.ring(s.w); if (!C) continue; out.n++; v.set(0, 0, top).applyMatrix4(s.m); if (Math.hypot(v.x - C.x, v.z - C.z) < Math.hypot(s.x - C.x, s.z - C.z)) out.inside++; }
    // out on the walk, pushing at the edge
    const flat = A.filter(s => s.w && s.w.hi - R.groundAt(s.x, s.z) > 3); for (const i of [0.13, 0.37, 0.58, 0.81]) { const s = flat[Math.floor(flat.length * i)], C = __GW.ring(s.w), l = Math.hypot(s.x - C.x, s.z - C.z), ox = (s.x - C.x) / l, oz = (s.z - C.z) / l; __GW.go(s.x - ox * 4, s.z - oz * 4);
      const w = __LV.walk([s.x - ox * 0.2, s.w.hi + 0.02, s.z - oz * 0.2], [[s.x + ox * 9, s.z + oz * 9]], 1.6), P = R.player, see = __LV.rays(A.filter(q => Math.hypot(q.x - s.x, q.z - s.z) < 6).map(__GW.part)), q = see([P.x, P.y + 0.5, P.z], [P.x + ox * 2, P.y + 0.5, P.z + oz * 2]);
      out.walks.push({ at: [Math.round(s.x), Math.round(s.z)], up: +(w.lo - s.w.hi).toFixed(2), stone: q ? +(q.t * 2).toFixed(2) : null }); }
    return out;
  });
  assert.ok(r.n > 1500, 'the world\'s great walls ' + J(r)); assert.equal(r.inside, 0, 'battlements on the town\'s side of the wall, of ' + r.n);
  for (const w of r.walks) assert.ok(w.up > -0.9 && w.stone > 0.36 && w.stone < 0.6, 'pushing outward you stay up on the walk, against its stone: ' + J(r.walks));
});

test('no tree, rock or bush stands in a great wall or its gateways, on land that was there or is made later', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, W = R.claimWalls.tall, OBJ = __E('OBJ'), out = { places: 0, stretches: 0, seen: 0, bad: [] };
    const look = () => { const P = R.player, gates = R.wallsState().gates.filter(g => W.some(w => Math.hypot(w.x - g.x, w.z - g.z) < 8)); out.places++;
      const chk = (x, z, rot, hx, hz, what) => { for (const o of R.objsNear(x, z, hx + 2.5)) { out.seen++; const c = Math.cos(rot), s = Math.sin(rot), dx = o.x - x, dz = o.z - z, u = Math.max(0, Math.abs(dx * c - dz * s) - hx), v = Math.max(0, Math.abs(dx * s + dz * c) - hz), rad = Math.max(0.25, (OBJ[o.t].col || 0) * o.s); if (Math.hypot(u, v) < rad) { const t = OBJ[o.t].name + ' in ' + what + ' at ' + Math.round(o.x) + ',' + Math.round(o.z); if (!out.bad.includes(t)) out.bad.push(t); } } };
      for (const w of W) if (Math.hypot(w.x - P.x, w.z - P.z) < 90) { out.stretches++; chk(w.x, w.z, w.rot, w.hx, 0.75, 'the wall'); } for (const g of gates) if (Math.hypot(g.x - P.x, g.z - P.z) < 90) chk(g.x, g.z, -g.a - Math.PI / 2, 1.5, 0.9, 'a gateway'); };
    for (const i of [0.02, 0.21, 0.44, 0.63, 0.87]) { const w = W[Math.floor(W.length * i)], C = __GW.ring(w), l = Math.hypot(w.x - C.x, w.z - C.z); __GW.go(w.x - (w.x - C.x) / l * 5, w.z - (w.z - C.z) / l * 5); look(); }
    return out;
  });
  assert.ok(r.stretches > 200, 'stretches of wall looked at ' + J({ ...r, bad: r.bad.length }));
  assert.equal(r.bad.length, 0, r.bad.length + ' things grow or lie in walls:\n  ' + r.bad.slice(0, 12).join('\n  '));
});

test('a gateway is as wide as it looks, and wherever the wall ends it ends in a pillar', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, A = __GW.all(), posts = __GW.posts(), out = { gates: 0, narrow: [], ends: 0, bare: [] }, W = R.claimWalls.tall, near = new Map(), key = (x, z) => Math.floor(x / 2) * 100003 + Math.floor(z / 2);
    for (const s of A) for (const e of s.ends) { const x = (e[0][0] + e[1][0]) / 2, z = (e[0][1] + e[1][1]) / 2, K = key(x, z); if (!near.has(K)) near.set(K, []); near.get(K).push([x, z, s]); }
    for (const g of R.wallsState().gates) { if (g.road || !g.tower || !posts.some(p => Math.hypot(p[0] - g.x, p[1] - g.z) < 3.4)) continue; const L = A.filter(s => Math.hypot(s.x - g.x, s.z - g.z) < 6); if (!L.length) continue; out.gates++;
      // the stone nearest the gate's middle, along the wall
      const tx = -Math.sin(g.a), tz = Math.cos(g.a); for (const s of L) for (const e of s.ends) for (const p of e) { const u = Math.abs((p[0] - g.x) * tx + (p[1] - g.z) * tz); if (u < 1.9 && Math.abs((p[0] - g.x) * tz - (p[1] - g.z) * tx) < 1.5 && out.narrow.length < 8) out.narrow.push([Math.round(g.x), Math.round(g.z), +u.toFixed(2)]); } }
    for (const s of A) for (const e of s.ends) { const x = (e[0][0] + e[1][0]) / 2, z = (e[0][1] + e[1][1]) / 2; let nb = false; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const q of near.get(key(x + a * 2, z + c * 2)) || []) if (q[2] !== s && Math.hypot(q[0] - x, q[1] - z) < 0.9) nb = true; if (nb) continue; out.ends++; if (!posts.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.75) && out.bare.length < 8) out.bare.push([Math.round(x), Math.round(z)]); }
    return out;
  });
  assert.ok(r.gates >= 5 && r.ends >= 20, 'the gateways and ends of the world\'s great walls ' + J(r));
  assert.deepEqual(r.narrow, [], 'stone that stands inside a gateway (place, metres from its middle)');
  assert.deepEqual(r.bare, [], 'ends of the wall without a pillar');
});

// (edits161) One fire is moved round another, near and far: the walls of the two circles end at the one point where their lines cross, under
// one pillar, and no gate opens where a wall ends or another fire's wall comes to it.
test('where two walled fires meet, their walls end at one pillar and no wall ends in a gateway', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, E = __E, L = R.towers.filter(t => t.r > 0), A = L.find(t => t.tier === 3 && t.r < 40) || L.find(t => t.tier === 2 && t.r < 40), B = L.find(t => t !== A && t.tier <= 2 && t.fac === A.fac), was = [A, B].map(t => [t, { x: t.x, z: t.z, r: t.r, tier: t.tier, fac: t.fac }]);
    const out = { sets: 0, gates: 0, meets: 0, noGate: 0, gateway: [], twice: [], bare: [], open: [], over: [] }, say = (l, v) => { if (l.length < 6) l.push(v); l.n = (l.n || 0) + 1; }, r1 = v => Math.round(v * 10) / 10;
    const square = (p, q, e) => { for (const [a, b] of [[p, q], [q, p]]) { const c = Math.cos(a.rot), s = Math.sin(a.rot), dx = b.x - a.x, dz = b.z - a.z, d = b.rot - a.rot, w = 0.92 * (1 + Math.abs(Math.cos(d)) + Math.abs(Math.sin(d))) - e; if (Math.abs(dx * c - dz * s) > w || Math.abs(dx * s + dz * c) > w) return false; } return true; };
    const n0 = E('pillarGeo')().attributes.position.count;
    const look = tag => { E('(()=>{ claimVersion++; })()'); R.rebuildWalls(); out.sets++; const near = (o, d) => Math.hypot(o.x - A.x, o.z - A.z) < d, P = [];
      for (const m of R.wallsState().meshes) if (m.userData.wc && m.geometry.attributes.position.count === n0) { const M = m.userData.wc.M0; for (let j = 0; j < M.length; j += 16) { const p = { x: M[j + 12], z: M[j + 14], rot: Math.atan2(-M[j + 2], M[j]) }; if (near(p, 115)) P.push(p); } }
      const S = __GW.all().filter(s => near(s, 110)), ends = []; S.forEach(s => s.ends.forEach(e => ends.push({ x: (e[0][0] + e[1][0]) / 2, z: (e[0][1] + e[1][1]) / 2, s })));
      const G = R.wallsState().gates.filter(g => !g.road && (g.tower === A || g.tower === B && B.tier >= 3)); if (!G.length) out.noGate++;
      for (const g of G) { out.gates++; const tx = -Math.sin(g.a), tz = Math.cos(g.a), uv = p => [Math.abs((p.x - g.x) * tx + (p.z - g.z) * tz), Math.abs((p.x - g.x) * tz - (p.z - g.z) * tx)], own = P.filter(p => { const [u, v] = uv(p); return u < 4.4 && v < 2; }).map(p => r1(uv(p)[0]));
        if (own.length !== 2 || own.some(u => u < 2.4)) say(out.gateway, tag + ' gate ' + r1(g.x) + ',' + r1(g.z) + ' pillars at ' + own.join(' ')); for (const e of ends) { const [u, v] = uv(e); if (u < 2.2 && v < 1.5) say(out.gateway, tag + ' gate ' + r1(g.x) + ',' + r1(g.z) + ' a wall ends ' + r1(u) + ' m from its middle'); } }
      for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(P[i].x - P[j].x, P[i].z - P[j].z) < 2.7 && square(P[i], P[j], 0.02)) say(out.twice, tag + ' ' + r1(P[i].x) + ',' + r1(P[i].z) + ' and ' + r1(P[j].x) + ',' + r1(P[j].z));
      for (const e of ends) if (near(e, 100) && !ends.some(q => q.s !== e.s && Math.hypot(q.x - e.x, q.z - e.z) < 0.9) && !P.some(p => Math.hypot(p.x - e.x, p.z - e.z) < 0.75)) say(out.bare, tag + ' ' + r1(e.x) + ',' + r1(e.z));
      // the points the two rings share, where nothing else claims the land outside
      if (B.tier >= 3) { const ra = A.r - 1.1, rb = B.r - 1.1, dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz); for (const s of S) for (const [o, ro] of [[A, ra], [B, rb]]) if (Math.hypot(s.x - o.x, s.z - o.z) < ro - 1.6) say(out.over, tag + ' ' + r1(s.x) + ',' + r1(s.z) + ' stands ' + r1(ro - Math.hypot(s.x - o.x, s.z - o.z)) + ' m inside');
        if (d < ra + rb - 0.05 && d > Math.abs(ra - rb) + 0.05) { const a = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(ra * ra - a * a); for (const k of [-1, 1]) { const x = A.x + (dx * a - k * dz * h) / d, z = A.z + (dz * a + k * dx * h) / d, ox = x - A.x + (x - B.x), oz = z - A.z + (z - B.z), l = Math.hypot(ox, oz) || 1; if (R.groundAt(x, z) < 2 || E('ownerAt')(x + ox / l * 3, z + oz / l * 3) !== null) continue; let road = false; for (let q = 0; q < 24; q++) if (R.onRoad(x + Math.cos(q * 0.2618) * (q % 3 + 1) * 6, z + Math.sin(q * 0.2618) * (q % 3 + 1) * 6, 4)) road = true; if (road) continue;
          // (a wall that comes to a shore, or to a third holding, within seven stretches of here is too short to be built)
          let short = false; for (const [o, ro, u, ru] of [[A, ra, B, rb], [B, rb, A, ra]]) { const a0 = Math.atan2(z - o.z, x - o.x), way = Math.hypot(o.x + Math.cos(a0 + 0.02) * ro - u.x, o.z + Math.sin(a0 + 0.02) * ro - u.z) < ru ? -1 : 1; for (let q = 0; q < 9; q++) { const b = a0 + way * q * 2.2 / ro, X = o.x + Math.cos(b) * ro, Z = o.z + Math.sin(b) * ro; if (R.groundAt(X, Z) < 0.5 || E('claimCircles')().some(c => c.t !== A && c.t !== B && Math.hypot(c.x - X, c.z - Z) < c.r + 3)) short = true; } } if (short) continue; out.meets++;
          const e = ends.filter(e => Math.hypot(e.x - x, e.z - z) < 0.35).length, p = P.filter(p => Math.hypot(p.x - x, p.z - z) < 0.5).length; if (e !== 2 || p !== 1) say(out.open, tag + ' at ' + r1(x) + ',' + r1(z) + ': ' + e + ' walls end there, ' + p + ' pillars'); } } } };
    const claim = E('claimCircles')().filter(c => c.t !== A && c.t !== B); for (let i = 0; i < 6000; i++) { const x = (E('hash2')(i, 1, 61) - 0.5) * 4600, z = (E('hash2')(i, 2, 61) - 0.5) * 4600; if (claim.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 150)) continue; let ok = true; for (let q = 0; q < 60 && ok; q++) { const a = q * 0.5236, d = 20 * (1 + Math.floor(q / 12)); if (R.groundAt(x + Math.cos(a) * d, z + Math.sin(a) * d) < 2 || R.onRoad(x + Math.cos(a) * d, z + Math.sin(a) * d, 12)) ok = false; } if (ok) { A.x = x; A.z = z; out.at = [Math.round(x), Math.round(z)]; break; } }
    A.tier = 3; for (const [ra, rb, tb] of [[36, 36, 3], [36, 28, 3], [28, 28, 3], [36, 28, 2]]) for (const d of [17, 25, 38, 54]) for (let q = 0; q < 12; q++) { const an = q / 12 * 6.2832 + 0.05 + d * 0.1; A.r = ra; B.x = A.x + Math.cos(an) * d; B.z = A.z + Math.sin(an) * d; B.r = rb; B.tier = tb; look([ra, rb, tb, d, q].join('/')); }
    for (const [t, o] of was) Object.assign(t, o); E('(()=>{ claimVersion++; })()'); R.rebuildWalls(); for (const k in out) if (Array.isArray(out[k])) out[k] = { n: out[k].n || 0, of: out[k].slice() }; return out;
  });
  console.log(J({ ...r, gateway: r.gateway.n, twice: r.twice.n, bare: r.bare.n, open: r.open.n, over: r.over.n }));
  assert.ok(r.at && r.sets > 150 && r.gates > 300 && r.meets > 60, 'the gates and meeting points looked at ' + J({ at: r.at, sets: r.sets, gates: r.gates, meets: r.meets }));
  assert.equal(r.gateway.n, 0, 'stone in a gateway (radii, rank, distance, direction):\n  ' + r.gateway.of.join('\n  '));
  assert.equal(r.open.n, 0, 'where two walls meet:\n  ' + r.open.of.join('\n  '));
  assert.equal(r.over.n, 0, 'wall that runs on inside the other circle:\n  ' + r.over.of.join('\n  '));
  assert.equal(r.twice.n, 0, 'two pillars in one place:\n  ' + r.twice.of.join('\n  '));
  assert.equal(r.bare.n, 0, 'ends without a pillar:\n  ' + r.bare.of.join('\n  '));
});

test('no page errors', () => { assert.deepEqual(errors, []); });
