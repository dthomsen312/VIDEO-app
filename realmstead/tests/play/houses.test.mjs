// Houses read as one built whole (the owner, 19 December: "sometimes the walls of parts of buildings dont fit together
// seamlessly or as a larger totality. they feel like shapes put into the form of a house"). A home's gable, the
// triangle of wall under each end of its roof, is wall: in the wall's own plane and colour, not a roof-coloured end of
// the roof standing out past the wall beneath it.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/houses.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady, sleep } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
const SEED = 909;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.length))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  await page.evaluate(() => { if (realmstead.INTRO) realmstead.INTRO.on = false; realmstead.cam.dist = 8; });
});
after(async () => { if (browser) await browser.close(); });

test('a home\'s gable is wall: in the plane and colour of the wall beneath it, not the roof\'s', { timeout: 600000 }, async () => {
  // Rays along each home's ridge, from 8 m out, at its gable (just above the top of its walls) and at the wall just
  // below: the gable is met where the wall is met, in a wall's colour and surface. The roof's own surfaces are tiled (4)
  // and thatch (5). A ray that meets something well short of the wall (a chimney, a neighbour) reads nothing.
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, out = [], d0 = c => Math.hypot(c.x - P.x, c.z - P.z);
    const towns = R.cities.filter(c => c.houses.some(h => h.kind === 'house' && !h.hall)).sort((a, b) => d0(a) - d0(b)).slice(0, 3);
    for (const c of towns) {
      P.x = c.x + 3; P.z = c.z + 3; P.y = R.groundAt(P.x, P.z) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30); R.scene.updateMatrixWorld(true);
      const town = []; R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid) town.push(o); });
      const ray = new THREE.Raycaster();
      for (const h of c.houses.filter(h => h.kind === 'house' && !h.hall).slice(0, 14)) {
        const jet = h.fl >= 2 && h.style === 'jetty', ow = jet ? h.w + 0.5 : h.w, od = jet ? h.d + 0.5 : h.d;
        const wh = h.fl >= 4 ? 11.4 : h.fl === 3 ? 8.6 : h.fl === 2 ? 5.8 : 3.0, rh = h.fl === 1 ? Math.min(od * 0.55 + 0.4, 4.6) : od * 0.55 + 0.4, cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0);
        for (const s of [-1, 1]) {
          // (local x across the front, z out of it; the ridge runs along x)
          const cast = (a, y) => { const lx = s * (ow / 2 + 8), o = new THREE.Vector3(h.x + lx * cs + a * sn, h.y + y, h.z - lx * sn + a * cs), d = new THREE.Vector3(-s * cs, 0, s * sn);
            ray.set(o, d); ray.far = 12; const k = ray.intersectObjects(town, false)[0]; if (!k) return null;
            const g = k.object.geometry, i = k.face.a, C = g.attributes.color, S = g.attributes.surf;
            return { d: +k.distance.toFixed(3), c: [C.getX(i), C.getY(i), C.getZ(i)].map(v => +v.toFixed(3)), s: S ? +S.getX(i).toFixed(1) : null }; };
          const wall = [-0.3, -0.2, 0, 0.2, 0.3].map(f => cast(f * od, wh - 0.45)).filter(k => k && Math.abs(k.d - 8) < 0.45);
          if (wall.length < 3) continue;
          const wd = wall.map(k => k.d).sort((a, b) => a - b)[wall.length >> 1];
          const key = k => k.c.join(','), n = {}; for (const k of wall) n[key(k)] = (n[key(k)] || 0) + 1;
          const wc = Object.keys(n).sort((a, b) => n[b] - n[a])[0].split(',').map(Number);
          const gab = [-0.22, -0.11, 0, 0.11, 0.22].map(f => cast(f * od, wh + rh * 0.22)).filter(k => k && k.d > wd - 0.5 && k.d < wd + 0.3);
          if (gab.length < 3) continue;
          out.push({ town: c.name, h: [Math.round(h.x), Math.round(h.z)], fl: h.fl, style: h.style, side: s, wd, wc, gab });
        }
      }
    }
    return out;
  });
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.02);
  const bad = r.filter(o => o.gab.some(k => Math.abs(k.d - o.wd) > 0.1 || k.s === 4 || k.s === 5 || !near(k.c, o.wc)));
  console.log('gables read', r.length, 'wrong', bad.length, JSON.stringify(bad.slice(0, 3)));
  assert.ok(r.length >= 8, 'too few gables seen clearly to judge: ' + r.length);
  assert.deepEqual(bad.map(o => [o.town, o.h, o.side, o.gab.map(k => [k.d - o.wd, k.s])]), [], 'gables that are not the wall beneath them');
  assert.deepEqual(errors, []);
});

// (the owner, 19 December: "fix things that looks weird or off or low quality") A timber-framed home's walls are plaster
// between its timbers: a grey wall colour is drawn as stone (surface 1), and studs and braces laid over rubble read as
// a mistake (seed 4242: a three-storey home all rubble, half-timbering over the ground floor's stones).
test('a timber-framed home\'s walls are plaster between its timbers, not stone', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, out = { n: 0, stone: [] };
    for (const c of R.cities) for (const h of c.houses || []) { if (h.kind !== 'house' || (h.style !== 'timber' && h.style !== 'jetty')) continue; out.n++;
      if (R.surfOf({ userData: {} }, R.homeWall(h)) === 1) out.stone.push([c.name, Math.round(h.x), Math.round(h.z), h.wallC]); }
    return out; });
  console.log('timber-framed homes', r.n, 'walled in stone', r.stone.length, JSON.stringify(r.stone.slice(0, 4)));
  assert.ok(r.n >= 20, 'too few timber-framed homes to judge: ' + r.n);
  assert.deepEqual(r.stone, [], 'timber-framed homes whose walls are drawn as stone');
});

// A guild hall's stepped gable caps the end of its roof: seen from the street nothing of the roof shows beside the
// steps (its ridge ran across the front, so the steps stood as a row of slabs before a roof sloping up behind them).
test('nothing of a guild hall\'s roof shows beside its stepped gable', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, out = [], ray = new THREE.Raycaster();
    const halls = []; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'guild') halls.push({ c, h });
    for (const { c, h } of halls.slice(0, 4)) {
      const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), w = h.w, d = h.d, g = 5.6, at = (lx, lz) => [h.x + lx * cs + lz * sn, h.z - lx * sn + lz * cs];
      const [px, pz] = at(0, d / 2 + 6); P.x = px; P.z = pz; P.y = R.groundAt(px, pz) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30); R.scene.updateMatrixWorld(true);
      const town = []; R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid) town.push(o); });
      // straight on from the street, over the whole front from below the eaves to above the top step: the roof is
      // never the first thing met (the gable hides it all)
      const hits = [];
      for (let yy = -0.6; yy <= 7.2; yy += 0.2) for (let lx = -(w / 2 + 1.6); lx <= w / 2 + 1.6; lx += 0.2) { const [ox, oz] = at(lx, d / 2 + 25);
        ray.set(new THREE.Vector3(ox, h.y + g + yy, oz), new THREE.Vector3(-sn, 0, -cs)); ray.far = 25 + d + 0.5;
        const q = ray.intersectObjects(town, false)[0]; if (!q) continue; const S = q.object.geometry.attributes.surf, sf = S ? S.getX(q.face.a) : null;
        // (the hall's own roof: where its slope or eave is, falling as (1-u)^1.32 to a lip 0.575 of its 12.4 m span out;
        // a neighbour's eave leaning over the hall's side is not it)
        const ddx = q.point.x - h.x, ddz = q.point.z - h.z, hx = ddx * cs - ddz * sn, hz = ddx * sn + ddz * cs, RX = 0.575 * (w + 0.4), u = Math.min(1, Math.abs(hx) / RX);
        const own = Math.abs(hx) <= RX + 0.1 && Math.abs(hz) <= d / 2 + 0.6 && Math.abs(q.point.y - h.y - g - 6.4 * (Math.pow(1 - u, 1.32) - 0.075 * Math.pow(u, 6))) < 0.45;
        if ((sf === 4 || sf === 5) && own) hits.push([+lx.toFixed(1), +yy.toFixed(1), +(q.distance - 25).toFixed(2)]); }
      out.push({ at: [Math.round(h.x), Math.round(h.z)], hits });
    }
    return out; });
  console.log('guild halls', JSON.stringify(r));
  assert.ok(r.length >= 1, 'no guild hall in the world');
  assert.deepEqual(r.filter(o => o.hits.length), [], 'guild halls whose roof shows beside or over the stepped gable (across, height, how far behind the front)');
});

// A guild hall's round window and a chapel's windows are set in their walls, facing out: the guild's round window lay
// flat, a dark disc 1.4 m across sticking out of its gable 8.8 m up (from the street a dark hole); a chapel's windows
// were dark slabs on its plaster, with no surround, sill or head.
test('a guild hall\'s round window and a chapel\'s windows are set in their walls, facing out', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, ray = new THREE.Raycaster(), nrm = new THREE.Vector3(), out = { guild: [], chapel: [] };
    // the town's meshes drawn from afar: not the details (drawn only within 58 m), so the glass must be drawn as far
    // as the wall it is set in
    const town = () => { const L = []; R.scene.updateMatrixWorld(true); R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid && !o.userData.detail) L.push(o); }); return L; };
    // what a ray from 1 m out (a neighbour's eave stands 1.85 m behind one chapel), straight at a wall's
    // face (zs: +1 the front, -1 the back), meets first: its surface (0 dark glass, 1 stone, 3 plaster), how far in front
    // of the face (+) or behind it, and whether it faces the ray
    const meet = (h, T, lx, y, zs) => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), lz = zs * (h.d / 2 + 1);
      ray.set(new THREE.Vector3(h.x + lx * cs + lz * sn, y, h.z - lx * sn + lz * cs), new THREE.Vector3(-zs * sn, 0, -zs * cs)); ray.far = 2 + h.d;
      const q = ray.intersectObjects(T, false)[0]; if (!q) return null; const S = q.object.geometry.attributes.surf;
      nrm.copy(q.face.normal).transformDirection(q.object.matrixWorld);
      return { s: S ? S.getX(q.face.a) : null, off: +(1 - q.distance).toFixed(2), facing: nrm.dot(ray.ray.direction) < -0.8 }; };
    const go = h => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), lz = h.d / 2 + 6, px = h.x + lz * sn, pz = h.z + lz * cs;
      P.x = px; P.z = pz; P.y = R.groundAt(px, pz) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30); return town(); };
    const all = []; for (const c of R.cities) for (const h of c.houses || []) all.push(h);
    for (const h of all.filter(h => h.kind === 'guild').slice(0, 4)) { const T = go(h), y0 = h.y + 5.6 + 3.2, bad = [];
      for (const dx of [-0.3, 0, 0.3]) for (const dy of [-0.3, 0, 0.3]) { const m = meet(h, T, dx, y0 + dy, 1); if (!m || m.s !== 0 || !m.facing || Math.abs(m.off) > 0.2) bad.push([dx, dy, m]); }
      out.guild.push({ at: [Math.round(h.x), Math.round(h.z)], bad }); }
    for (const h of all.filter(h => h.kind === 'chapel').slice(0, 4)) { const T = go(h), bad = [];
      for (const zs of [1, -1]) for (const x of [-h.w * 0.3, h.w * 0.3]) {
        // beside the glass: its surround of stone, standing a little proud of the plaster
        for (const e of [-0.36, 0.36]) { const m = meet(h, T, x + e, h.y + 2.6, zs); if (!m || m.s !== 1 || m.off < 0) bad.push(['side', zs, +x.toFixed(1), e, m]); }
        // its head is round: glass at the top of its middle, stone at the corners where a slab's square top was
        { const m = meet(h, T, x, h.y + 3.62, zs); if (!m || m.s !== 0) bad.push(['head', zs, +x.toFixed(1), m]); }
        for (const e of [-0.24, 0.24]) { const m = meet(h, T, x + e, h.y + 3.62, zs); if (!m || m.s === 0) bad.push(['corner', zs, +x.toFixed(1), e, m]); }
      }
      out.chapel.push({ at: [Math.round(h.x), Math.round(h.z)], bad }); }
    return out; });
  console.log('round window and windows', JSON.stringify(r).slice(0, 3000));
  assert.ok(r.guild.length >= 1 && r.chapel.length >= 1, 'a guild hall and a chapel to look at: ' + JSON.stringify(r).slice(0, 300));
  assert.deepEqual(r.guild.filter(o => o.bad.length), [], 'guild halls whose round window is not glass in the gable, facing out');
  assert.deepEqual(r.chapel.filter(o => o.bad.length), [], 'chapels whose windows have no stone surround or no round head');
});

// (the owner, 19 December: "find better assets for a lot of these things, like the lamps") A street lamp's light is a
// lantern: its glass framed at the corners, a roof over it and a tray under it, hung from a bracket on an iron post.
// It was a bare box of light hung under two plates on a square post.
test('a street lamp\'s light is a lantern: framed glass with a roof over it and a tray under it', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, ray = new THREE.Raycaster(), V = new THREE.Vector3(), out = { town: [], fire: [] };
    const d0 = c => Math.hypot(c.x - P.x, c.z - P.z);
    // a lamp's glass (the points of the glowing meshes within r of its post) and what rays at it meet first: from above
    // and below its middle, toward each of its four upright edges and toward the middle of each face
    const judge = (glows, T, x, z, r) => {
      const pts = []; for (const m of glows) { const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { V.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (Math.hypot(V.x - x, V.z - z) < r) pts.push(V.clone()); } }
      if (!pts.length) return null;
      const y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y)), ym = (y0 + y1) / 2, cn = [];
      for (const p of pts) if (!cn.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 0.003)) cn.push(p);
      const cx = cn.reduce((s, p) => s + p.x, 0) / cn.length, cz = cn.reduce((s, p) => s + p.z, 0) / cn.length;
      const first = (o, dir) => { ray.set(o, dir.normalize()); ray.far = 1.5; const q = ray.intersectObjects(T, false)[0]; return q ? (glows.includes(q.object) ? 'glass' : 'frame') : 'none'; };
      const c4 = cn.slice(0, 4);
      return { at: [+x.toFixed(1), +z.toFixed(1)], corners: cn.length,
        above: first(new THREE.Vector3(cx, y1 + 0.5, cz), new THREE.Vector3(0, -1, 0)),
        below: first(new THREE.Vector3(cx, y0 - 0.5, cz), new THREE.Vector3(0, 1, 0)),
        edges: c4.map(p => { const ex = p.x - cx, ez = p.z - cz, L = Math.hypot(ex, ez); return first(new THREE.Vector3(cx + ex / L * 0.6, ym, cz + ez / L * 0.6), new THREE.Vector3(-ex, 0, -ez)); }),
        faces: c4.map(p => { const q = c4.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[1];
          const mx = (p.x + q.x) / 2 - cx, mz = (p.z + q.z) / 2 - cz, L = Math.hypot(mx, mz); return first(new THREE.Vector3(cx + mx / L * 0.6, ym, cz + mz / L * 0.6), new THREE.Vector3(-mx, 0, -mz)); }) }; };
    let SLM = null;
    // the street lamps of the three towns nearest the start
    for (const c of R.cities.filter(c => c.mesh && (c.decor || []).some(o => o.k === 'lamp')).sort((a, b) => d0(a) - d0(b)).slice(0, 3)) {
      c.mesh.updateMatrixWorld(true);
      const glow = c.mesh.children.find(o => o.isMesh && o.material && o.material.type === 'MeshBasicMaterial'), T = c.mesh.children.filter(o => o.isMesh);
      if (!glow) { out.town.push({ town: c.name, noGlow: true }); continue; } SLM = glow.material;
      for (const d of c.decor.filter(o => o.k === 'lamp').slice(0, 8)) { const j = judge([glow], T, d.x, d.z, 1.2); if (j) out.town.push(j); }
    }
    // the lamp posts round the realms' fires (a fire's square), lit by the same glass
    for (const t of R.towers.filter(t => t.group && (t.lamps || []).length).sort((a, b) => d0(a) - d0(b)).slice(0, 4)) {
      t.group.updateMatrixWorld(true); const T = [], glows = []; t.group.traverse(o => { if (o.isMesh) { T.push(o); if (o.material === SLM) glows.push(o); } });
      for (const l of t.lamps.slice(0, 4)) { const j = judge(glows, T, l.x, l.z, 0.6); out.fire.push(j || { at: [l.x, l.z], none: true }); }
    }
    return out; });
  console.log('lamps', r.town.length, r.fire.length, JSON.stringify(r.town.slice(0, 2)), JSON.stringify(r.fire.slice(0, 2)));
  assert.ok(r.town.length >= 6 && !r.town.some(o => o.noGlow), 'too few street lamps to judge: ' + JSON.stringify(r.town).slice(0, 300));
  assert.ok(r.fire.length >= 3, 'too few lamps round the fires to judge: ' + JSON.stringify(r.fire).slice(0, 300));
  const bare = o => o.none || o.corners !== 4 || o.above === 'glass' || o.below === 'glass' || o.edges.some(e => e !== 'frame') || o.faces.some(e => e !== 'glass');
  assert.deepEqual(r.town.filter(bare).slice(0, 4), [], 'street lamps whose glass is bare: not roofed, not closed below, not framed at its corners, or hidden at its faces');
  assert.deepEqual(r.fire.filter(bare).slice(0, 4), [], 'lamps round a fire whose light is a bare globe, not a lantern');
});

// A one-storey home's roof rises no more than half again the height of its walls above them (a deep cottage's roof
// stood near twice its walls' height: a great roof on a little box).
test('a one-storey home\'s roof is in proportion to its walls', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, out = [], ray = new THREE.Raycaster(), d0 = c => Math.hypot(c.x - P.x, c.z - P.z);
    const towns = R.cities.filter(c => c.houses.some(h => h.kind === 'house' && h.fl === 1 && !h.hall)).sort((a, b) => d0(a) - d0(b)).slice(0, 3);
    for (const c of towns) {
      P.x = c.x + 3; P.z = c.z + 3; P.y = R.groundAt(P.x, P.z) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30); R.scene.updateMatrixWorld(true);
      const town = []; R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid) town.push(o); });
      for (const h of c.houses.filter(h => h.kind === 'house' && h.fl === 1 && !h.hall && !h.shop).slice(0, 12)) {
        // straight down on the ridge's middle: the top of the ridge roll, the walls 3 m tall
        // (the first roof surface, tiled or thatch, within 15 m over the floor: what hangs higher is not this home)
        ray.set(new THREE.Vector3(h.x, h.y + 30, h.z), new THREE.Vector3(0, -1, 0)); ray.far = 40;
        const q = ray.intersectObjects(town, false).find(k => { const S = k.object.geometry.attributes.surf, sf = S ? S.getX(k.face.a) : null; return (sf === 4 || sf === 5) && k.point.y < h.y + 15; }); if (!q) continue;
        out.push({ town: c.name, h: [Math.round(h.x), Math.round(h.z)], d: h.d, rise: +(q.point.y - h.y - 3.0).toFixed(2) }); }
    }
    return out; });
  const tall = r.filter(o => o.rise > 4.6 + 0.35);
  console.log('one-storey roofs', r.length, 'too tall', tall.length, JSON.stringify(tall.slice(0, 4)));
  assert.ok(r.length >= 8, 'too few one-storey homes to judge: ' + r.length);
  assert.deepEqual(tall, [], 'one-storey homes whose roof rises over 4.6 m above their walls');
});

// (the owner, 19 December: "the staircases usually start at the wall with no space for the user to walk in the front of
// the staircase and then walk up it ... make sure it's not the case that the fireplace sits right behind the
// staircase") A home's stair has room before its foot to stand in and walk straight up from, and its hearth is not
// behind it (in line with it at the back wall, where the stair's top end stood before the fire).
test('a home\'s stair has room before its foot to walk straight up it, and no hearth behind it', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, G = R.HOUSE_G, HT = R.HT || 0.28, drew = window.__noDraw, out = [], hearths = new Map();
    window.__noDraw = true;
    const homes = []; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house' && h.fl >= 2 && !h.hall) homes.push([c, h]);
    // every home with a workbench, then the others, up to 24
    homes.sort((a, b) => !!b[1].bench - !!a[1].bench);
    for (const [c, h] of homes.slice(0, 24)) {
      const cs = Math.cos(h.ry), sn = Math.sin(h.ry), w = (lx, lz) => ({ x: h.x + lx * cs + lz * sn, z: h.z - lx * sn + lz * cs });
      const loc = (x, z) => { const dx = x - h.x, dz = z - h.z; return [dx * cs - dz * sn, dx * sn + dz * cs]; };
      const S = R.stairOf(h), mid = (S.x0 + S.x1) / 2;
      // the hearth, by the place one stands at it (its station, just before it), and the stair's foot
      if (!hearths.has(c)) hearths.set(c, R.cityStations(c).filter(s => s.kind === 'hearth'));
      const hs = hearths.get(c).map(s => loc(s.x, s.z)).find(([x, z]) => Math.abs(x) < h.w / 2 && Math.abs(z) < h.d / 2);
      const behind = !!hs && hs[0] + 0.72 > S.x0 && hs[0] - 0.72 < S.x1;
      // nothing else on the floor stands in the hearth or the workbench (boxes: [x, z, half-width, half-depth, bottom, top])
      const HB = R.houseWalls(h).filter(b => b.length >= 5 && b[4] === undefined), hit = (a, b) => Math.abs(a[0] - b[0]) < a[2] + b[2] - 0.01 && Math.abs(a[1] - b[1]) < a[3] + b[3] - 0.01;
      const hb = HB.find(b => Math.abs(b[1] + h.d / 2 - 0.62) < 0.01 && Math.abs(b[2] - 0.72) < 0.01), bb = h.bench ? HB.find(b => b[0] === h.benchX && Math.abs(b[2] - 0.75) < 0.01) : null;
      const clash = [hb, bb].filter(Boolean).flatMap(a => HB.filter(b => b !== a && hit(a, b)).map(b => b.slice(0, 4).map(v => +v.toFixed(2))));
      const A = w(mid, S.zb + 0.45), e = { x: A.x, z: A.z, y: h.y + 0.13, r: P.r || 0.4 }; R.pushOut(e, true);
      // stand before the foot and walk straight up
      P.x = A.x; P.z = A.z; P.y = h.y + 0.13; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; R.step(3, 1 / 30);
      const T = w(mid, S.zt + 0.4); R.keys.KeyW = true;
      for (let i = 0; i < 180 && P.y < h.y + G - 0.3; i++) { R.cam.yaw = Math.atan2(T.x - P.x, T.z - P.z); R.step(1, 1 / 30); }
      R.keys.KeyW = false;
      out.push({ at: [Math.round(h.x), Math.round(h.z)], fl: h.fl, d: +h.d.toFixed(2), room: +(h.d / 2 - HT - S.zb).toFixed(2), pushed: +Math.hypot(e.x - A.x, e.z - A.z).toFixed(2),
        up: P.y >= h.y + G - 0.3, stair: [S.x0, S.x1, S.zb, S.zt].map(v => +v.toFixed(2)), hearth: hs ? hs.map(v => +v.toFixed(2)) : null, behind, clash, bench: h.bench ? +h.benchX.toFixed(2) : null });
    }
    window.__noDraw = drew;
    return { n: homes.length, out };
  });
  console.log(JSON.stringify(r.out.slice(0, 3)));
  assert.ok(r.n >= 4, 'homes with an upper floor in this world: ' + r.n);
  const bad = r.out.filter(o => o.room < 0.85 || o.pushed > 0.05 || !o.up || !o.hearth || o.behind || o.clash.length);
  assert.deepEqual(bad, [], 'homes whose stair has no room before it, cannot be walked straight up, or has the hearth behind it: ' + JSON.stringify(bad.slice(0, 5)));
  assert.deepEqual(errors, []);
});
