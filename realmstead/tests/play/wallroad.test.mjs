// A realm's tall wall where a road runs along its ring (edits140). A town's roads keep clear of the town by its size and
// 14 m, and a town seat's tall wall stands at its size and 14.9 m: a road that goes round a town runs right along the
// wall's line, and every stretch it touched was left open as a 'road gate' (on seed 4242 your tier-3 town lost 106 of
// its 260 stretches, 37 road gates from -86 to +83 degrees). Now the wall is moved in off a road that runs along it
// (never more than about 10 m, never onto the town's works, a house or a building, in a gentle bend), and a road gate is
// left only where a road truly crosses the ring. These tests play the world's first road pass on seed 4242 (your fire
// raised to the Town Square), then look at every tall wall in the world.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/wallroad.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
const errors = [];
const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };
const J = o => JSON.stringify(o);
const HELP = `(() => {
  const R = realmstead;
  window.__play = n => { const P = R.player; for (let i = 0; i < n; i++) { P.hp = 100; P.food = 90; R.step(1, 1 / 30); } P.hp = 100; };
  window.__midday = () => __E('time=Math.floor(time)+0.3; lastDay=Math.floor(time); lastEcon=Math.floor(time/0.04);');
  window.__kill = (...L) => { for (const m of L.flat()) if (m && !m.dead) { m.dead = true; if (m.rig && m.rig.g) R.scene.remove(m.rig.g); } };
  window.__peace = fid => { for (const f of R.factions) if (f.id !== fid && f.id !== 'outlaws') R.setWar(fid, f.id, false, true); };
  // the wall pieces (wall: true) within a wall-grid cell of a point
  window.__wallsAt = (x, z) => { const WG = __E('WG'), G = __E('wallGrid'), out = [], i0 = Math.floor(x / WG), j0 = Math.floor(z / WG);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = G.get((i0 + a + 5000) * 10007 + (j0 + b + 5000)); if (L) for (const w of L) if (w.wall) out.push(w); } return out; };
  // a fire's tall ring, as the wall job lays it out: its radius, stretches, and which stretches should be wall (on the
  // realm's edge in a run long enough, on dry ground, not a planned gate's gap); and for each, the wall piece that stands
  // on its line (the radial line at its angle, from 13 m in to 1.5 m out), if any
  window.__ring = t => {
    const C = __E('claimCircles')().find(c => c.t === t); if (!C || __E('circleTier')(C) < 3) return null;
    const edge = __E('wallEdge'), hash2 = __E('hash2'), colHit = __E('colHit'), gnd = R.groundAt;
    const r = C.r - 1.1, n = Math.max(12, Math.ceil(Math.PI * 2 * r / 2.2)), da = 6.2832 / n;
    const ng = 2 + Math.floor(Math.min(t.tier, 8) / 2), g0 = hash2(Math.round(C.x), Math.round(C.z), 61) * 6.283, gapHalf = 2.3 / r, gateA = [];
    for (let i = 0; i < ng; i++) gateA.push(g0 + i * 6.283 / ng);
    const live = new Uint8Array(n), runLen = new Uint16Array(n); let liveN = 0;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; live[i] = (edge(C, a) || edge(C, a - da * 0.5) || edge(C, a + da * 0.5)) && gnd(C.x + Math.cos(a) * r, C.z + Math.sin(a) * r) >= 0.3 ? 1 : 0; liveN += live[i]; }
    if (liveN === n) runLen.fill(n);
    else if (liveN) { let s = 0; while (live[s]) s++; for (let k = 0; k < n;) { if (!live[(s + k) % n]) { k++; continue; } let L = 0; while (L < n && live[(s + k + L) % n]) L++; for (let q = 0; q < L; q++) runLen[(s + k + q) % n] = L; k += L; } }
    const S = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283, x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r;
      let gd = 9; for (const ga of gateA) gd = Math.min(gd, Math.abs(((a - ga) % 6.283 + 9.425) % 6.283 - 3.1416));
      const want = live[i] && runLen[i] >= 7 && gnd(x, z) >= 0.3 && gd >= gapHalf;
      // (this ring's own pieces: centred no more than 3.2 m out from its line and 11 m in, and running along it within 40
      // degrees, not a piece of a neighbouring ring of the same realm)
      let w = null, rad = null; const rot0 = -a - Math.PI / 2;
      for (let d = 3.2; d >= -13 && !w; d -= 0.5) { const px = C.x + Math.cos(a) * (r + d), pz = C.z + Math.sin(a) * (r + d);
        for (const q of __wallsAt(px, pz)) { const qr = Math.hypot(q.x - C.x, q.z - C.z);
          if (q.fac === t.fac && qr <= r + 3.2 && qr >= r - 11 && Math.abs(Math.sin(q.rot - rot0)) < 0.64 && colHit(q, px, pz, 0.05)) { w = q; rad = qr; break; } } }
      S.push({ i, a, want: !!want, w, rad });
    }
    return { C, r, n, da, S };
  };
  // how whole a ring's wall is: the stretches that should be wall, those that are, the longest run of open ones, the
  // open ones in all
  window.__whole = t => {
    const g = __ring(t); if (!g) return null; const { n, S } = g;
    let want = 0, walled = 0, open = 0, longest = 0, cur = 0, first = -1;
    for (const s of S) if (s.want) { want++; if (s.w) walled++; else open++; }
    // the longest run of open stretches, round the ring (a stretch that need not be wall ends a run)
    for (let k = 0; k < 2 * n; k++) { const s = S[k % n]; if (s.want && !s.w) { cur++; if (cur > longest) longest = Math.min(cur, n); } else cur = 0; }
    return { r: +g.r.toFixed(1), n, want, walled, open, longest, share: want ? +(walled / want).toFixed(3) : 1 };
  };
  window.__tall = () => R.towers.filter(t => t.fac && t.r > 0 && __ring(t));
})()`;

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  // a fire lit where the world began, raised to the Town Square (a town grows round it, and its claim is walled)
  T = await page.evaluate(h => {
    eval(h);
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 3) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    R.step(3, 1 / 30);
    __peace(P.fac); __midday();
    return { fac: P.fac, tier: t.tier, x: t.x, z: t.z, r: t.r, town: !!t.city };
  }, HELP);
  // the world's first road pass (about a minute of play: the roads between towns and fires, then a spur from each town
  // gate with no road), and the walls laid again round the roads
  let last = -1, same = 0;
  for (let k = 0; k < 60; k++) {
    const s = await ev(() => { __play(150); return { roads: __E('roads').length, q: __E('roadQueue').length, busy: !!(__E('mtnLay') || __E('relayJob')), walls: __E('wallsFor') === __E('claimVersion') && !__E('wallJob') }; });
    if (s.roads === last && !s.q && !s.busy && s.walls) same++; else { same = 0; last = s.roads; }
    if (same >= 3) break;
  }
});
after(async () => { if (browser) await browser.close(); });

test('your town\'s tall wall stands whole where a road runs along its ring, open only where roads cross it', { timeout: 300000 }, async () => {
  assert.ok(T && T.tier === 3 && T.town, 'your fire is a town at the Town Square ' + J(T));
  const r = await ev(() => {
    const R = realmstead, t = R.towers.find(o => o.fac === R.player.fac && o.tier >= 3), out = { roads: __E('roads').length };
    out.whole = __whole(t);
    out.roadGates = __E('gates').filter(g => g.tower === t && g.road).length;
    return out;
  });
  assert.ok(r.roads >= 40, 'the world\'s roads are laid ' + J(r));
  assert.ok(r.whole && r.whole.want >= 200, 'your ring is walled ' + J(r));
  assert.ok(r.whole.share >= 0.93, 'at least 93% of the stretches that should be wall are wall (a crossing leaves 5-7 open) ' + J(r));
  assert.ok(r.whole.longest <= 10, 'no open run longer than a road crossing (10 stretches, 22 m) ' + J(r));
  assert.ok(r.roadGates <= 8, 'a road gate only where a road crosses the ring ' + J(r));
});

test('every realm\'s tall wall in the world stands whole where roads run along it', { timeout: 300000 }, async () => {
  const r = await ev(() => __tall().map(t => Object.assign({ id: t.id, fac: t.fac, tier: t.tier, town: !!t.city }, __whole(t))));
  assert.ok(r.length >= 5, 'the tall walls of the world ' + J(r));
  const want = r.reduce((s, q) => s + q.want, 0), walled = r.reduce((s, q) => s + q.walled, 0);
  assert.ok(walled / want >= 0.95, 'at least 95% of the world\'s tall-wall stretches are wall ' + J({ want, walled, rings: r }));
  for (const q of r) {
    assert.ok(q.share >= 0.9, 'each ring at least 90% wall ' + J(q));
    assert.ok(q.longest <= 12, 'no open run in a ring longer than a road crossing (12 stretches) ' + J(q));
  }
});

test('no wall stands on a road: every road is clear of every wall where it passes a tall ring', { timeout: 300000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, colHit = __E('colHit'), rings = __tall().map(t => { const C = __E('claimCircles')().find(c => c.t === t); return { x: C.x, z: C.z, r: C.r - 1.1 }; });
    let samples = 0; const hits = [];
    for (const rd of __E('roads')) { const P = rd.pts; if (!P || P.length < 2) continue;
      for (let k = 1; k < P.length; k++) { const L = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]), m = Math.max(1, Math.ceil(L));
        for (let q = 0; q <= m; q++) { const x = P[k - 1][0] + (P[k][0] - P[k - 1][0]) * q / m, z = P[k - 1][1] + (P[k][1] - P[k - 1][1]) * q / m;
          if (!rings.some(g => { const d = Math.hypot(x - g.x, z - g.z); return d > g.r - 14 && d < g.r + 2; })) continue;
          samples++; for (const w of __wallsAt(x, z)) if (colHit(w, x, z, 0.6)) { if (hits.length < 8) hits.push([+x.toFixed(1), +z.toFixed(1), w.fac]); break; } } } }
    return { samples, hits };
  });
  assert.ok(r.samples > 200, 'the roads pass the rings ' + J(r));
  assert.deepEqual(r.hits, [], 'no wall on a road ' + J(r));
});

test('the wall is one built line: neighbouring stretches meet, and a stretch moved in bends in gently', { timeout: 300000 }, async () => {
  const r = await ev(() => {
    const colHit = __E('colHit'), out = { joints: 0, open: [], steep: [], moved: 0, out: 0, deepest: 0, crossings: 0, unbarred: [] };
    const WG = __E('WG'), G = __E('wallGrid'), barAt = (x, z) => { const i0 = Math.floor(x / WG), j0 = Math.floor(z / WG);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = G.get((i0 + a + 5000) * 10007 + (j0 + b + 5000)); if (L) for (const w of L) if (w.animal && colHit(w, x, z, 0.3)) return true; } return false; };
    // (a gateway's pillar stands in that stretch's place: nothing is open there, edits158)
    const pillar = (g, a) => { for (let d = 3.2; d >= -13; d -= 0.5) { const px = g.C.x + Math.cos(a) * (g.r + d), pz = g.C.z + Math.sin(a) * (g.r + d), i0 = Math.floor(px / WG), j0 = Math.floor(pz / WG);
      for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const w of G.get((i0 + u + 5000) * 10007 + (j0 + v + 5000)) || []) if (w.top !== undefined && w.fac === g.C.fac && !w.wall && colHit(w, px, pz, 0.05)) return true; } return false; };
    for (const t of __tall()) { const g = __ring(t), { n, S, r } = g;
      for (let i = 0; i < n; i++) { const A = S[i], B = S[(i + 1) % n]; if (!A.w) continue;
        if (r - A.rad > 0.5) { out.moved++; out.deepest = Math.max(out.deepest, +(r - A.rad).toFixed(2)); }
        if (A.rad - r > 0.4) out.out++;
        // an open stretch (a crossing) beside one moved: a bar against animals at the joint between them, from the ring to
        // the moved stretch's line (the band the move left is closed to animals)
        for (const [O, W] of [[S[(i + n - 1) % n], -1], [B, 1]]) { if (O.w || !O.want || Math.abs(r - A.rad) < 0.6 || pillar(g, O.a)) continue; out.crossings++;
          const aj = A.a + W * g.da / 2, mid = (r + A.rad) / 2, px = g.C.x + Math.cos(aj) * mid, pz = g.C.z + Math.sin(aj) * mid;
          if (!barAt(px, pz) && out.unbarred.length < 6) out.unbarred.push([t.id, i, W, +(r - A.rad).toFixed(2)]); }
        if (!B.w || A.w === B.w) continue;
        out.joints++;
        // the line from one stretch's middle to the next stays within the wall all the way
        let ok = true; for (let q = 0; q <= 20 && ok; q++) { const x = A.w.x + (B.w.x - A.w.x) * q / 20, z = A.w.z + (B.w.z - A.w.z) * q / 20; if (!colHit(A.w, x, z, 0.02) && !colHit(B.w, x, z, 0.02)) ok = false; }
        if (!ok && out.open.length < 6) out.open.push([t.id, i, +A.rad.toFixed(2), +B.rad.toFixed(2)]);
        // (the bend's own 0.8 m a stretch, and up to half a metre more where something stands in a stretch's place)
        if (Math.abs(A.rad - B.rad) > 1.4 && out.steep.length < 6) out.steep.push([t.id, i, +A.rad.toFixed(2), +B.rad.toFixed(2)]);
      } }
    return out;
  });
  assert.ok(r.joints > 1000, 'the joints of the world\'s tall walls ' + J(r));
  assert.deepEqual(r.open, [], 'every two neighbouring stretches meet ' + J(r));
  assert.deepEqual(r.steep, [], 'no stretch is more than 1.4 m in or out from the next ' + J(r));
  assert.ok(r.moved > 0 && r.deepest <= 10.5, 'stretches moved in off roads, by 10.5 m at most ' + J(r));
  assert.deepEqual(r.unbarred, [], 'beside a crossing, the band a moved stretch left is barred to animals ' + J(r));
});

// (edits161) wherever a walled fire stands by a road: its gateways stand on straight wall, as wide as any other, and one pillar in one place
test('a wall that bends round a road has whole gateways, and one pillar where it ends', { timeout: 300000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, E = __E, A = R.towers.find(t => t.r > 0 && t.fac !== R.player.fac && !t.city) || R.towers.find(t => t.r > 0 && t.fac !== R.player.fac), was = { x: A.x, z: A.z, r: A.r, tier: A.tier }, n0 = E('pillarGeo')().attributes.position.count;
    const cells = []; for (const rd of E('roads')) for (const p of rd.pts || []) cells.push(p); const out = { places: 0, bent: 0, gates: 0, narrow: [], twice: [] }, r1 = v => Math.round(v * 10) / 10, h = E('hash2');
    for (let i = 0; i < 60; i++) { const [px, pz] = cells[Math.floor(cells.length * (i + 0.5) / 60)], an = h(i, 3, 7) * 6.283, d = [34.9, 33, 36.5, 30, 20][i % 5]; if (R.groundAt(px, pz) < 2) continue;
      A.x = px + Math.cos(an) * d; A.z = pz + Math.sin(an) * d; A.r = 36; A.tier = 3; E('(()=>{ claimVersion++; })()'); R.rebuildWalls(); out.places++;
      if (R.claimWalls.tall.some(w => { const q = Math.hypot(w.x - A.x, w.z - A.z); return q < 45 && Math.abs(q - 34.9) > 0.4; })) out.bent++;
      const P = []; for (const m of R.wallsState().meshes) if (m.userData.wc && m.geometry.attributes.position.count === n0) { const M = m.userData.wc.M0; for (let j = 0; j < M.length; j += 16) if (Math.hypot(M[j + 12] - A.x, M[j + 14] - A.z) < 50) P.push([M[j + 12], M[j + 14]]); }
      for (let a = 0; a < P.length; a++) for (let b = 0; b < a; b++) { const D = Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); if (D < 1.84 && out.twice.length < 8) out.twice.push([r1(P[a][0]), r1(P[a][1]), +D.toFixed(2)]); }
      for (const g of R.wallsState().gates) { if (g.road || g.tower !== A) continue; const own = P.filter(p => Math.hypot(p[0] - g.x, p[1] - g.z) < 4.2); out.gates++; const D = own.length === 2 ? Math.hypot(own[0][0] - own[1][0], own[0][1] - own[1][1]) : 0; if ((D < 5.2 || D > 6) && out.narrow.length < 8) out.narrow.push([r1(g.x), r1(g.z), own.length, +D.toFixed(2)]); } }
    Object.assign(A, was); E('(()=>{ claimVersion++; })()'); R.rebuildWalls(); return out;
  });
  assert.ok(r.places > 40 && r.bent > 25 && r.gates > 60, 'walls looked at by roads ' + J({ ...r, narrow: 0, twice: 0 }));
  assert.deepEqual(r.narrow, [], 'gateways that are not whole (place, pillars, metres between them) ' + J(r));
  assert.deepEqual(r.twice, [], 'two pillars in one place (place, metres apart) ' + J(r));
});

test('no page errors', () => {
  assert.deepEqual(errors, []);
});
