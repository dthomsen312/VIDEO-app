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
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.length))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  await page.evaluate(() => { if (realmstead.INTRO) realmstead.INTRO.on = false; realmstead.cam.dist = 8; __townsAll(); });   // (these look at homes all over the world)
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
    // face (zs: +1 the front, -1 the back), meets first: its surface (0 dark glass, 9.7 coloured, 1 to 1.5 stone, 3 plaster), how far in front
    // of the face (+) or behind it, and whether it faces the ray
    const meet = (h, T, lx, y, zs) => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), lz = zs * (h.d / 2 + 1);
      ray.set(new THREE.Vector3(h.x + lx * cs + lz * sn, y, h.z - lx * sn + lz * cs), new THREE.Vector3(-zs * sn, 0, -zs * cs)); ray.far = 2 + h.d;
      const q = ray.intersectObjects(T, false)[0]; if (!q) return null; const S = q.object.geometry.attributes.surf;
      nrm.copy(q.face.normal).transformDirection(q.object.matrixWorld);
      return { s: S ? S.getX(q.face.a) : null, off: +(1 - q.distance).toFixed(2), facing: nrm.dot(ray.ray.direction) < -0.8 }; };
    const go = h => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), lz = h.d / 2 + 6, px = h.x + lz * sn, pz = h.z + lz * cs;
      P.x = px; P.z = pz; P.y = R.groundAt(px, pz) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30); return town(); };
    const stone = m => m && m.s >= 1 && m.s < 1.5, all = []; for (const c of R.cities) for (const h of c.houses || []) all.push(h);
    for (const h of all.filter(h => h.kind === 'guild').slice(0, 4)) { const T = go(h), y0 = h.y + 5.6 + 3.2, bad = [];
      for (const dx of [-0.3, 0, 0.3]) for (const dy of [-0.3, 0, 0.3]) { const m = meet(h, T, dx, y0 + dy, 1); if (!m || m.s !== 0 || !m.facing || Math.abs(m.off) > 0.2) bad.push([dx, dy, m]); }
      out.guild.push({ at: [Math.round(h.x), Math.round(h.z)], bad }); }
    for (const h of all.filter(h => h.kind === 'chapel').slice(0, 4)) { const T = go(h), bad = [];
      for (const zs of [1, -1]) for (const x of [-h.w * 0.3, h.w * 0.3]) {
        // beside the glass: its surround of stone, standing a little proud of the plaster
        for (const e of [-0.36, 0.36]) { const m = meet(h, T, x + e, h.y + 2.6, zs); if (!stone(m) || m.off < 0) bad.push(['side', zs, +x.toFixed(1), e, m]); }
        // its head is pointed: glass at the top of its middle, stone at the corners where a slab's square top was
        { const m = meet(h, T, x, h.y + 3.62, zs); if (!m || !(m.s === 0 || m.s > 9.5)) bad.push(['head', zs, +x.toFixed(1), m]); }
        for (const e of [-0.28, 0.28]) { const m = meet(h, T, x + e, h.y + 3.62, zs); if (!stone(m)) bad.push(['corner', zs, +x.toFixed(1), e, m]); }
        // and no look goes past the edge of the glass, through the wall
        for (const e of [-0.333, 0.333]) { const m = meet(h, T, x + e, h.y + 2.6, zs); if (!m || m.off < -0.3) bad.push(['slit', zs, +x.toFixed(1), e, m]); }
      }
      out.chapel.push({ at: [Math.round(h.x), Math.round(h.z)], bad }); }
    return out; });
  console.log('round window and windows', JSON.stringify(r).slice(0, 3000));
  assert.ok(r.guild.length >= 1 && r.chapel.length >= 1, 'a guild hall and a chapel to look at: ' + JSON.stringify(r).slice(0, 300));
  assert.deepEqual(r.guild.filter(o => o.bad.length), [], 'guild halls whose round window is not glass in the gable, facing out');
  assert.deepEqual(r.chapel.filter(o => o.bad.length), [], 'chapels whose windows have no stone surround or no pointed head');
});

// A guild hall's tall windows down its sides lay inside its walls (glass 17 cm thick in a wall of 28, 3 cm in from either
// face): its long walls stood blank. Its front windows' bars were thin trim drawn only within 58 m, so from across a
// square they were bare blue slabs on the plaster. Each window is glass in a timber surround now, two panes across, its
// bars and surround drawn as far as the wall, on the inside of the long walls as well.
test('a guild hall\'s windows show in its sides and front: glass in a timber frame, drawn as far as its walls', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, ray = new THREE.Raycaster(), nrm = new THREE.Vector3(), out = [];
    const town = () => { const L = []; R.scene.updateMatrixWorld(true); R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid && !o.userData.detail) L.push(o); }); return L; };
    // what a ray from 1 m out (from 1 m in with io -1) straight at a face meets: on a long wall (ax 'x', side ±1) at u
    // along it, on the front (ax 'z') at u across it; its colour read as glass (blue), frame (dark, not blue) or wall
    const meet = (h, T, ax, side, u, y, io = 1) => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0);
      const lx = ax === 'x' ? side * (h.w / 2 - 0.14 + io * 1.14) : u, lz = ax === 'x' ? u : h.d / 2 + 1;
      const dx = ax === 'x' ? -side * io : 0, dz = ax === 'x' ? 0 : -1;
      ray.set(new THREE.Vector3(h.x + lx * cs + lz * sn, y, h.z - lx * sn + lz * cs), new THREE.Vector3(dx * cs + dz * sn, 0, -dx * sn + dz * cs)); ray.far = 3;
      const q = ray.intersectObjects(T, false)[0]; if (!q) return null; const C = q.object.geometry.attributes.color;
      const c = C ? [C.getX(q.face.a), C.getY(q.face.a), C.getZ(q.face.a)] : [1, 1, 1];
      nrm.copy(q.face.normal).transformDirection(q.object.matrixWorld);
      return { kind: c[2] > c[0] + 0.04 ? 'glass' : Math.max(...c) < 0.45 ? 'frame' : 'wall', off: +(1 - q.distance).toFixed(2), facing: nrm.dot(ray.ray.direction) < -0.8 }; };
    const go = h => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), lz = h.d / 2 + 6, px = h.x + lz * sn, pz = h.z + lz * cs;
      P.x = px; P.z = pz; P.y = R.groundAt(px, pz) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30); return town(); };
    const all = []; for (const c of R.cities) for (const h of c.houses || []) all.push(h);
    const want = (bad, tag, m, kind) => { if (!m || m.kind !== kind || (kind === 'glass' && (!m.facing || Math.abs(m.off) > 0.2))) bad.push([tag, m]); };
    for (const h of all.filter(h => h.kind === 'guild').slice(0, 4)) { const T = go(h), bad = [], y = h.y;
      for (const sx of [-1, 1]) for (let z = -h.d / 2 + 1.6; z < h.d / 2 - 1; z += 2.2) for (const io of [1, -1]) {
        const tag = (io > 0 ? 'side ' : 'in ') + sx + ' ' + z.toFixed(1);
        // (inside, the fireplace on the left wall may stand before a window)
        if (io < 0 && sx < 0 && z > -1.7 && z < 0.7) continue;
        for (const e of [-0.22, 0.22]) for (const yy of [2.8, 3.95]) want(bad, tag + ' pane', meet(h, T, 'x', sx, z + e, y + yy, io), 'glass');
        want(bad, tag + ' bar', meet(h, T, 'x', sx, z, y + 2.8, io), 'frame');
        for (const e of [-0.49, 0.49]) want(bad, tag + ' surround', meet(h, T, 'x', sx, z + e, y + 3.2, io), 'frame');
      }
      for (const sx of [-1, 1]) { const xc = (sx * (h.w / 2 - 0.15) + sx * h.w / 4) / 2, xu = sx * (h.w / 8 + 0.35);
        for (const e of [-0.24, 0.24]) want(bad, 'front pane ' + sx, meet(h, T, 'z', 0, xc + e, y + 2.0), 'glass');
        want(bad, 'front bar ' + sx, meet(h, T, 'z', 0, xc, y + 2.0), 'frame');
        for (const e of [-0.54, 0.54]) want(bad, 'front surround ' + sx, meet(h, T, 'z', 0, xc + e, y + 2.25), 'frame');
        for (const x of [xc, xu]) { for (const e of [-0.2, 0.2]) want(bad, 'upper pane ' + sx, meet(h, T, 'z', 0, x + e, y + 4.6), 'glass');
          want(bad, 'upper bar ' + sx, meet(h, T, 'z', 0, x, y + 4.6), 'frame');
          for (const e of [-0.46, 0.46]) want(bad, 'upper surround ' + sx, meet(h, T, 'z', 0, x + e, y + 4.6), 'frame'); } }
      out.push({ at: [Math.round(h.x), Math.round(h.z)], w: h.w, d: h.d, n: bad.length, bad: bad.slice(0, 8) }); }
    return out; });
  console.log('# guild windows', JSON.stringify(r).slice(0, 3000));
  assert.ok(r.length >= 1, 'a guild hall to look at');
  assert.deepEqual(r.filter(o => o.n), [], 'guild halls whose windows are not glass framed in timber, drawn as far as the walls');
});

// A cathedral's west front was a flat face: a square doorway under four flat bars, black slits for its towers'
// windows, a rose window of coloured squares on a dark disc (a clock face). Its doorway is arched now, shafts at its
// jambs; its towers' windows round-headed in stone surrounds; its rose window stone spokes round a boss.
test('a cathedral\'s west front is built: an arched doorway with shafts, round-headed tower windows, a rose of tracery', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, ray = new THREE.Raycaster(), out = [];
    const all = []; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'cathedral') all.push(h);
    for (const h of all.slice(0, 3)) {
      const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), W = (lx, lz) => [h.x + lx * cs + lz * sn, h.z - lx * sn + lz * cs];
      const [px, pz] = W(0, h.d / 2 + 14); P.x = px; P.z = pz; P.y = R.groundAt(px, pz) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30);
      // (every part, the details too: with drawing off, which details are shown is not kept up as one moves)
      const T = []; R.scene.updateMatrixWorld(true); R.scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.hid) T.push(o); });
      // what a ray from 2 m before the front, straight at it, meets: how far in front of the face (+), light or dark
      const meet = (lx, y) => { const [ox, oz] = W(lx, h.d / 2 + 2); ray.set(new THREE.Vector3(ox, h.y + y, oz), new THREE.Vector3(-sn, 0, -cs)); ray.far = 40;
        const q = ray.intersectObjects(T, false)[0]; if (!q) return null; const C = q.object.geometry.attributes.color;
        const c3 = C ? [C.getX(q.face.a), C.getY(q.face.a), C.getZ(q.face.a)] : [1, 1, 1];
        return { off: +(2 - q.distance).toFixed(2), dark: Math.max(...c3) < 0.35 }; };
      const bad = [], tx = h.w / 2 - 1.6;
      // the doorway's head is arched: stone at its upper corners, open below its crown
      for (const sx of [-1, 1]) { const m = meet(sx * 1.45, 4.6); if (!m || m.off < -0.7) bad.push(['door corner', sx, m]); }
      { const m = meet(0, 4.3); if (!m || m.off > -1) bad.push(['door crown', m]); }
      // shafts at its jambs, standing before the wall
      for (const sx of [-1, 1]) { const m = meet(sx * 1.75, 1.6); if (!m || m.off < 0.08) bad.push(['shaft', sx, m]); }
      // each tower's window: round-headed glass in a stone surround proud of the wall
      for (const sx of [-1, 1]) { const x = sx * tx; const hd = meet(x, 8.55); if (!hd || !hd.dark) bad.push(['tower head', sx, hd]);
        for (const e of [-0.55, 0.55]) { const m = meet(x + e, 7.1); if (!m || m.dark || m.off < 0.02) bad.push(['tower surround', sx, e, m]); } }
      // the rose window: stone spokes between dark glass, round a stone boss
      let st = 0, dk = 0; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, m = meet(Math.cos(a) * 1.3, 8.6 + Math.sin(a) * 1.3); if (m && m.dark) dk++; else if (m && !m.dark && m.off > -0.1) st++; }
      if (st < 8 || dk < 8) bad.push(['rose', st, dk]);
      { const m = meet(0, 8.6); if (!m || m.dark) bad.push(['boss', m]); }
      out.push({ at: [Math.round(h.x), Math.round(h.z)], w: h.w, d: h.d, bad });
    }
    return out; });
  console.log('# cathedrals', JSON.stringify(r).slice(0, 3000));
  assert.ok(r.length >= 1, 'a cathedral to look at');
  assert.deepEqual(r.filter(o => o.bad.length), [], 'cathedrals whose west front is not built');
});

// A street lamp's arm pointed whichever way its place's hash said, so a lamp by a house could hang its lantern in the
// house's eaves (seed 909, Hollycrown: a slate roof through the glass). Every lamp of every town: no house's wall or roof
// within 35 cm of its glass, along eight ways round it and from above and below.
test('a street lamp\'s lantern hangs clear of the houses: no wall or eave within 35 cm of its glass', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, ray = new THREE.Raycaster(), V = new THREE.Vector3(), bad = []; let n = 0, towns = 0;
    for (const c of R.cities) { if (!c.mesh || !(c.decor || []).some(o => o.k === 'lamp')) continue;
      c.mesh.updateMatrixWorld(true); const T = c.mesh.children.filter(o => o.isMesh), glow = T.find(o => o.material && o.material.type === 'MeshBasicMaterial');
      if (!glow) { bad.push({ town: c.name, noGlow: true }); continue; } towns++;
      const pos = glow.geometry.attributes.position, P = []; for (let i = 0; i < pos.count; i++) P.push(V.fromBufferAttribute(pos, i).applyMatrix4(glow.matrixWorld).clone());
      for (const d of c.decor) { if (d.k !== 'lamp') continue; const pts = P.filter(p => Math.hypot(p.x - d.x, p.z - d.z) < 1.2); if (!pts.length) continue; n++;
        const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length, cy = pts.reduce((s, p) => s + p.y, 0) / pts.length, cz = pts.reduce((s, p) => s + p.z, 0) / pts.length;
        const near = [];
        const look = (ox, oy, oz) => { ray.set(new THREE.Vector3(cx + ox, cy + oy, cz + oz), new THREE.Vector3(-ox, -oy, -oz)); ray.far = 2;
          for (const q of ray.intersectObjects(T, false)) { const H = q.object.geometry.attributes.hid, hid = H ? H.getX(q.face.a) : 0;
            if (hid && Math.abs(q.distance - 1) < 0.35) { near.push([+ox.toFixed(2), +oy.toFixed(2), +oz.toFixed(2), +(q.distance - 1).toFixed(2), hid]); break; } } };
        for (let k = 0; k < 8; k++) look(Math.sin(k * Math.PI / 4), 0, Math.cos(k * Math.PI / 4));
        look(0, 1, 0); look(0, -1, 0);
        if (near.length) bad.push({ town: c.name, at: [+d.x.toFixed(1), +d.z.toFixed(1)], near: near.slice(0, 3) }); } }
    return { towns, n, bad }; });
  console.log('# lamps clear', r.towns, r.n, JSON.stringify(r.bad).slice(0, 2500));
  assert.ok(r.n >= 20, 'street lamps to look at: ' + r.n);
  assert.deepEqual(r.bad, [], 'street lamps whose lantern hangs in or against a house');
});

// A market hall's lantern on its ridge was a white box under a pyramid, and the lamp in the hall a yellow box on a rod
// that stopped short of the beams. The lantern is louvred now, dark within behind light slats, under a cornice and a
// pyramid roof with a finial; the lamp is a lantern hung from a beam, its glass lit at dusk as the street lamps' is.
test('a market hall\'s ridge lantern is louvred under a roof with a finial, and a lit lantern hangs in the hall from a beam', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, ray = new THREE.Raycaster(), out = [], v = new THREE.Vector3();
    const all = []; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'markethall') all.push([c, h]);
    const d0 = ([c, h]) => Math.hypot(h.x - P.x, h.z - P.z);
    for (const [c, h] of all.sort((a, b) => d0(a) - d0(b)).slice(0, 4)) {
      const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), W = (lx, lz) => [h.x + lx * cs + lz * sn, h.z - lx * sn + lz * cs];
      const [px, pz] = W(0, h.d / 2 + 8); P.x = px; P.z = pz; P.y = R.groundAt(px, pz) + 0.05; P.vx = P.vz = P.vy = 0; R.step(10, 1 / 30);
      const T = []; R.scene.updateMatrixWorld(true); R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid) T.push(o); });
      const hit = (o, dir) => { ray.set(o, dir); ray.far = 6; const q = ray.intersectObjects(T, false)[0]; if (!q) return null; const C = q.object.geometry.attributes.color;
        const c3 = C ? [C.getX(q.face.a), C.getY(q.face.a), C.getZ(q.face.a)] : [1, 1, 1]; return { y: q.point.y - h.y, lum: Math.max(...c3) }; };
      const y0 = __E('hallRidge')(h);   // the ridge, over the hall's floor (edits196: worked out from its roof)
      // from the side at the lantern's middle: dark within, between light slats
      const seq = []; for (let yy = y0 + 0.4; yy <= y0 + 1.06; yy += 0.03) { const [ox, oz] = W(0, 3); const m = hit(new THREE.Vector3(ox, h.y + yy, oz), new THREE.Vector3(-sn, 0, -cs)); seq.push(m ? (m.lum < 0.3 ? 'd' : m.lum > 0.6 ? 'l' : 'm') : '-'); }
      const s = seq.join(''), flips = (s.match(/dl|ld/g) || []).length;
      // from above at its middle: a finial standing over the roof's point
      const [tx, tz] = W(0, 0), top = hit(new THREE.Vector3(tx, h.y + y0 + 5, tz), new THREE.Vector3(0, -1, 0));
      // in the hall: the lantern's glass among the town's lit glass, and a beam it hangs from over it
      let lamp = null; const glow = c.mesh && c.mesh.children.find(o => o.isMesh && o.material && o.material.type === 'MeshBasicMaterial');
      if (glow) { glow.updateMatrixWorld(true); const pa = glow.geometry.attributes.position; let n = 0, sx = 0, sz = 0, ty = -1e9;
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(glow.matrixWorld); const dx = v.x - h.x, dz = v.z - h.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs, ly = v.y - h.y;
          if (Math.abs(lx) < h.w / 2 - 0.5 && Math.abs(lz) < h.d / 2 - 0.5 && ly > 1.8 && ly < 3.6 && !(n && Math.hypot(lx - sx / n, lz - sz / n) > 0.5)) { n++; sx += lx; sz += lz; ty = Math.max(ty, ly); } }
        if (n) lamp = { lx: +(sx / n).toFixed(2), lz: +(sz / n).toFixed(2), top: +ty.toFixed(2) }; }
      let hung = null; if (lamp) { const [ax, az] = W(lamp.lx, lamp.lz); const m = hit(new THREE.Vector3(ax, h.y + lamp.top + 0.3, az), new THREE.Vector3(0, 1, 0)); hung = m && +m.y.toFixed(2); }
      // (edits164) the finial stands on the roof's point: neither over it in the air nor sunk in it (the hall's own parts, before they are gathered)
      let tip = -1e9, ball = null, rod = null; { const K = __E('CGEO'), put = (B, g, x, y, z, ry, sx, sy, sz, col) => { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, lo = y + b.min.y * sy, hi = y + b.max.y * sy; if (Math.abs(x) < 0.01 && Math.abs(z) < 0.01 && y > y0 - 0.01) { if (g === __E('HALLG').cap()) tip = Math.max(tip, hi); else if (g === K.ball) ball = [lo, hi]; else if (g === __E('HALLG').vane()) rod = [lo, hi]; } return {}; };
        __E('marketHallParts')(h, null, put, '#aa3333'); }
      const fin = ball && rod ? [+(ball[0] - tip).toFixed(2), +(rod[0] - ball[1]).toFixed(2), +(rod[1] - tip).toFixed(2)] : null;
      out.push({ at: [Math.round(h.x), Math.round(h.z)], s, flips, top: top && +(top.y - y0).toFixed(2), fin, lamp, hung });
    }
    return out; });
  console.log('# market halls', JSON.stringify(r).slice(0, 3000));
  assert.ok(r.length >= 1, 'a market hall to look at');
  assert.deepEqual(r.filter(o => o.flips < 3), [], 'market halls whose ridge lantern is not louvred, dark within between light slats');
  assert.deepEqual(r.filter(o => !(o.top > 1.5)), [], 'market halls whose ridge lantern has no roof');
  assert.deepEqual(r.filter(o => !(o.fin && o.fin[0] < 0.005 && o.fin[0] > -0.1 && o.fin[1] < 0.005 && o.fin[2] > 0.3)), [], 'market halls whose ridge lantern has no finial standing on its roof (gap under the ball, gap under the rod, height over the roof)');
  assert.deepEqual(r.filter(o => !o.lamp || !(o.hung > 3.9 && o.hung < 4.4)), [], 'market halls with no lit lantern hung from a beam');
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

// A smithy is a forge (the owner: "A lot of the builds that you make feel very blockish"): its chimney stands over its
// hearth and rises past the roof, a hood over the coals draws the smoke into it, and the anvil stands on a stump at a
// smith's working height, solid. The chimney stood at the far end of the roof from the hearth, the hearth was a box with
// an orange slab on it and nothing over it, and the anvil was two dark blocks one walked through.
test('a smithy\'s chimney stands over its hearth, a hood over the coals, its anvil solid at working height', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, ray = new THREE.Raycaster(), out = [], d0 = c => Math.hypot(c.x - P.x, c.z - P.z), g = 2.9;
    for (const c of R.cities.filter(c => c.mesh && c.houses.some(h => h.kind === 'smithy')).sort((a, b) => d0(a) - d0(b)).slice(0, 4)) {
      c.mesh.updateMatrixWorld(true); const T = c.mesh.children.filter(o => o.isMesh);
      for (const h of c.houses.filter(h => h.kind === 'smithy')) {
        const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), W = (lx, lz) => [h.x + lx * cs + lz * sn, h.z - lx * sn + lz * cs];
        const hit = (lx, y, lz, dy) => { const [x, z] = W(lx, lz); ray.set(new THREE.Vector3(x, h.y + y, z), new THREE.Vector3(0, dy, 0)); ray.far = 30;
          const q = ray.intersectObjects(T, false)[0]; if (!q) return null; const S = q.object.geometry.attributes.surf; return { s: S ? S.getX(q.face.a) : null, y: +(q.point.y - h.y).toFixed(2) }; };
        const fx = -h.w / 2 + 1.1, fz = -h.d / 2 + 0.9;
        const top = hit(fx, 25, fz, -1), hood = hit(fx, 1.05, fz, 1), A = __E('smithSet')(h).L.find(p => p.k === 'anvil'), stump = A && hit(A.x, A.y + 0.1, A.z, -1);
        const anvil = A && { foot: +(A.y - (stump ? stump.y : -9)).toFixed(3), top: +(A.y + A.s[1]).toFixed(3), long: +A.s[0].toFixed(2) };   // (the real anvil: furniture, on its stump)
        const solid = R.houseWalls(h).some(b => Math.abs(b[0] - 0.6) < b[2] && Math.abs(b[1] - 0.2) < b[3] && (b[5] === undefined || b[5] > 0.5));
        out.push({ town: c.name, at: [Math.round(h.x), Math.round(h.z)], top, hood, anvil, solid });
      }
    }
    return out; });
  console.log('smithies', r.length, JSON.stringify(r.slice(0, 4)));
  assert.ok(r.length >= 2, 'too few smithies to judge: ' + r.length);
  // the chimney over the hearth, its top above the ridge (the walls 2.9 m, the roof 1.9 m over them); stone under the
  // ceiling over the coals; the anvil's face 0.78-0.9 m up, standing on its stump; and something one cannot walk through at the anvil
  const bad = r.filter(o => !o.top || o.top.s !== 1 || o.top.y < 2.9 + 1.9 || !o.hood || o.hood.s !== 1 || o.hood.y > 2.9 - 0.1 || !o.anvil || Math.abs(o.anvil.foot) > 0.02 || o.anvil.top < 0.78 || o.anvil.top > 0.9 || o.anvil.long < 0.5 || !o.solid);
  assert.deepEqual(bad.slice(0, 4), [], 'smithies whose chimney is not over the hearth, with no hood over the coals, or whose anvil is not solid at working height');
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

// Homes differ (the owner, 19 December: "I want different types of houses. They shouldn't all be the exact same"). Their
// limewash comes in colours, as it did: white, cream and ochre, pink, a pale sage. Each is still plaster (never taken for
// stone), and no one colour is most of a town's homes.
test('homes are limewashed in several colours, each still plaster', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, fam = {}, stone = []; let n = 0; const C = new THREE.Color(), hsl = {};
    for (const c of R.cities) for (const h of c.houses || []) { if (h.kind !== 'house' || h.style === 'stone') continue; const col = R.homeWall(h); if (!col) continue; n++;
      C.set(col); const mx = Math.max(C.r, C.g, C.b), chroma = mx - Math.min(C.r, C.g, C.b); C.getHSL(hsl); const hue = hsl.h * 360;
      const f = chroma < 0.1 ? 'white' : hue < 28 || hue >= 330 ? 'pink' : hue < 55 ? 'ochre' : hue < 150 ? 'green' : 'blue'; fam[f] = (fam[f] || 0) + 1;
      if (R.surfOf({ userData: {} }, col) !== 3) stone.push([c.name, Math.round(h.x), Math.round(h.z), col]); }
    return { n, fam, stone }; });
  console.log('limewashed homes', r.n, JSON.stringify(r.fam));
  assert.ok(r.n >= 40, 'too few homes to judge: ' + r.n);
  const big = Object.entries(r.fam).filter(([, v]) => v >= r.n * 0.08);
  assert.ok(big.length >= 3, 'colours with at least 8% of the homes: ' + JSON.stringify(r.fam));
  assert.ok(Math.max(...Object.values(r.fam)) <= r.n * 0.6, 'one colour is most of the homes: ' + JSON.stringify(r.fam));
  assert.deepEqual(r.stone.slice(0, 4), [], 'limewashed homes not drawn as plaster');
});

// Things by a home's walls (the owner, 19 December: "with different things around them"). In a new world a home may have
// a woodpile against a side wall under its eaves, a water butt at a corner, a bench beside its door, barrels: each solid,
// none in front of a door, on a street, or closing the way between two homes. Only new worlds: yards are worked out
// again on every load, so an older world's are left as they were.
test('a home in a new world has things by its walls: woodpiles, water butts, benches by doors, barrels; solid, and clear of doors, streets and passages', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, K = new Set(['woodpile', 'wbutt', 'dbench', 'barrels']), ray = new THREE.Raycaster(), out = { gen: R.GEN, homes: 0, props: 0, owners: 0, kinds: {}, bad: [] };
    const door = h => h.kind === 'markethall' || h.kind === 'smithy' ? null : h.kind === 'guild' ? { dx: 0, dw: 2.2 } : h.kind === 'cathedral' ? { dx: 0, dw: 3.2 } : h.kind === 'chapel' ? { dx: 0, dw: 1.9 } : { dx: h.doorX || 0, dw: 1.4 };
    // every mesh of every town (a detail mesh of yard things alone carries no house numbers, so no 'hid')
    const T = []; R.scene.updateMatrixWorld(true); for (const c of R.cities) if (c.mesh) c.mesh.traverse(o => { if (o.isMesh && o.geometry && !(o.material && o.material.type === 'MeshBasicMaterial')) T.push(o); });
    const rect = h => { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0); return { x: h.x, z: h.z, cs, sn, hx: h.hx, hz: h.hz }; };
    const corners = b => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x + i * b.hx * b.cs + j * b.hz * b.sn, b.z - i * b.hx * b.sn + j * b.hz * b.cs]);
    const ptDist = (b, x, z) => { const dx = x - b.x, dz = z - b.z, u = Math.abs(dx * b.cs - dz * b.sn) - b.hx, v = Math.abs(dx * b.sn + dz * b.cs) - b.hz; return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v, 0); };
    const boxDist = (a, b) => Math.min(...corners(a).map(([x, z]) => ptDist(b, x, z)), ...corners(b).map(([x, z]) => ptDist(a, x, z)));
    for (const c of R.cities) { if (!c.v23) continue;
      const homes = c.houses.filter(h => h.kind === 'house'), P = R.plots23(c), HB = c.houses.map(h => rect({ x: h.x, z: h.z, ry: h.ry, hx: h.w / 2, hz: h.d / 2 }));
      const sd = (x, z) => { const L = P.L, n = P.n, u = x - c.x + L, v = z - c.z + L; if (u < 0 || v < 0 || u >= n - 1 || v >= n - 1) return 9; const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * n + i, S = P.sd; return (S[k] * (1 - f) + S[k + 1] * f) * (1 - g) + (S[k + n] * (1 - f) + S[k + n + 1] * f) * g; };
      out.homes += homes.length; const own = new Set();
      for (const o of c.outsk || []) { if (!K.has(o.t)) continue; out.props++; out.kinds[o.t] = (out.kinds[o.t] || 0) + 1;
        const b = rect({ x: o.x, z: o.z, ry: o.ry, hx: o.hx, hz: o.hz }), why = [];
        // against a home's wall
        const d = HB.map(h => boxDist(b, h)), k = d.indexOf(Math.min(...d)), h = c.houses[k]; own.add(h);
        if (d[k] > 0.12) why.push('off the wall ' + d[k].toFixed(2));
        // the way between it and any other home is open
        for (let i = 0; i < HB.length; i++) if (i !== k && d[i] < 1.0) why.push('passage ' + d[i].toFixed(2));
        // no door before it
        for (const h2 of c.houses) { const D = door(h2); if (!D) continue; const cs = Math.cos(h2.ry || 0), sn = Math.sin(h2.ry || 0);
          for (const e of [0.3, 0.9, 1.5]) { const lx = D.dx, lz = h2.d / 2 + e, x = h2.x + lx * cs + lz * sn, z = h2.z - lx * sn + lz * cs; if (ptDist(b, x, z) < Math.max(0.25, D.dw / 2)) why.push('door'); } }
        // off the streets
        if (Math.min(...corners(b).map(([x, z]) => sd(x, z)), sd(o.x, o.z)) < 0.2) why.push('street');
        // solid
        const L = R.cityColsAt(o.x, o.z); if (!(L && L.some(w => R.colHit(w, o.x, o.z, 0.01)))) why.push('not solid');
        // drawn: a ray at it from 60 cm before its face, toward its wall, meets it at its face
        const g = R.groundAt(o.x, o.z), sn = Math.sin(o.ry), cs = Math.cos(o.ry), y = g + (o.t === 'dbench' ? 0.44 : 0.5);
        let q = null; for (const e of [0, 0.03]) { ray.set(new THREE.Vector3(o.x + sn * (o.hz + 0.6) + cs * e, y, o.z + cs * (o.hz + 0.6) - sn * e), new THREE.Vector3(-sn, 0, -cs)); ray.far = 3; const h = ray.intersectObjects(T, false)[0]; if (h && (!q || h.distance < q.distance)) q = h; }   // (two, 3 cm apart: a barrel has joints between its staves, and one ray can go through)
        if (!q || Math.abs(q.distance - 0.6) > 0.25) why.push('drawn ' + (q ? q.distance.toFixed(2) : 'none'));
        if (why.length) out.bad.push({ t: o.t, town: c.name, at: [o.x, o.z], why: [...new Set(why)] }); }
      out.owners += homes.filter(h => own.has(h)).length; }
    return out; });
  console.log('world version', r.gen, 'homes', r.homes, 'things by their walls', r.props, 'homes with one', r.owners, JSON.stringify(r.kinds));
  const tally = {}; for (const b of r.bad) for (const w of b.why) { const k = b.t + ' ' + w.split(' ')[0]; tally[k] = (tally[k] || 0) + 1; }
  console.log('failing', JSON.stringify(tally), JSON.stringify(r.bad.filter(b => b.t !== 'woodpile').slice(0, 8)), JSON.stringify(r.bad.slice(0, 2)));
  assert.ok(r.gen >= 26, 'a new world');
  assert.ok(r.owners >= r.homes * 0.25, 'homes with something by their walls: ' + r.owners + ' of ' + r.homes);
  assert.ok(Object.keys(r.kinds).length >= 4, 'kinds of things by the walls: ' + JSON.stringify(r.kinds));
  assert.deepEqual(r.bad.slice(0, 6), [], 'things by a home\'s walls that are off the wall, close a passage, stand before a door or on a street, are not solid or not drawn');
});

// A lantern by the door: about a third of the homes have one on the wall beside the door, its glass lit at dusk with the
// street lamps' (the town's lit glass). Looks only, every world.
test('about a third of the homes have a lantern on the wall by the door, lit at dusk', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, out = { homes: 0, lit: 0 }, v = new THREE.Vector3();
    const door = h => h.kind === 'markethall' || h.kind === 'smithy' ? null : h.kind === 'guild' ? { dx: 0, dw: 2.2 } : h.kind === 'cathedral' ? { dx: 0, dw: 3.2 } : h.kind === 'chapel' ? { dx: 0, dw: 1.9 } : { dx: h.doorX || 0, dw: 1.4 };
    for (const c of R.cities) { if (!c.mesh) continue; const G = c.mesh.children.find(o => o.isMesh && o.material && o.material.type === 'MeshBasicMaterial'); if (!G) continue;
      G.updateMatrixWorld(true); const pos = G.geometry.attributes.position, pts = []; for (let i = 0; i < pos.count; i += 3) { v.fromBufferAttribute(pos, i).applyMatrix4(G.matrixWorld); pts.push([v.x, v.y, v.z]); }
      for (const h of c.houses) { if (h.kind !== 'house') continue; const D = door(h); if (!D) continue; out.homes++; const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0);
        if (pts.some(([x, y, z]) => { const dx = x - h.x, dz = z - h.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; return Math.abs(lx - D.dx) < D.dw / 2 + 1.0 && lz > h.d / 2 && lz < h.d / 2 + 0.5 && y - h.y > 1.8 && y - h.y < 2.6; })) out.lit++; } }
    return out; });
  console.log('homes with a door', r.homes, 'with a lantern by it', r.lit);
  assert.ok(r.homes >= 40, 'too few homes to judge: ' + r.homes);
  assert.ok(r.lit >= r.homes * 0.22 && r.lit <= r.homes * 0.5, 'homes with a lantern by the door: ' + r.lit + ' of ' + r.homes);
  assert.deepEqual(errors, []);
});

// A thatched home is thatch all over its roof. The darker layer under its eaves, its door hood's little roof and its
// dormers' roofs took their surface from their colour, and a thatch darkened or aged past straw is taken for tiles: the
// tile picture, which keeps little of a part's own colour and has moss on it, drew a green streak under every eave.
test('a thatched home is thatch all over its roof: no straw-coloured part of it drawn as tiles', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, homes = new Map(), seen = new Map(), C = new THREE.Color(), hsl = {};
    for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house' && h.hid) homes.set(h.hid, h);
    for (const c of R.cities) if (c.mesh) c.mesh.traverse(o => { if (!o.isMesh || !o.geometry) return; const A = o.geometry.attributes; if (!A.surf || !A.hid) return;
      for (let i = 0; i < A.surf.count; i++) { const id = Math.floor(Math.abs(A.hid.getX(i))); if (!homes.has(id)) continue; const s = A.surf.getX(i);
        const e = seen.get(id) || { thatch: 0, tile: 0 }; if (s > 4.5 && s < 5.5) e.thatch++;
        else if (s > 3.5 && s < 4.5 && A.color) { C.setRGB(A.color.getX(i), A.color.getY(i), A.color.getZ(i)).getHSL(hsl); if (hsl.h > 0.07 && hsl.h < 0.17 && hsl.s > 0.2) e.tile++; }   // straw drawn as tiles (a brick chimney, 14° of hue, is brick)
        seen.set(id, e); } });
    const thatched = [...seen.entries()].filter(([, e]) => e.thatch > 0), mixed = thatched.filter(([, e]) => e.tile > 0).map(([id, e]) => { const h = homes.get(id); return [Math.round(h.x), Math.round(h.z), e.thatch, e.tile]; });
    return { thatched: thatched.length, mixed: mixed.length, some: mixed.slice(0, 4) }; });
  console.log('thatched homes', r.thatched, 'with tiles', r.mixed);
  assert.ok(r.thatched >= 30, 'too few thatched homes to judge: ' + r.thatched);
  assert.deepEqual(r.some, [], r.mixed + ' thatched homes with straw-coloured parts drawn as tiles');
  assert.deepEqual(errors, []);
});

// A market stall is a stall (the owner, 19 December: "A lot of the builds that you make feel very blockish ... I want it to
// feel more real"). Its awning was three slabs 10 cm thick, flat, rounded by the clay look into cushions, and its fish were
// pale blue blobs. Its awning is cloth now: thin, sloping down to the front from the taller back posts, in stripes; a
// fishmonger's fish are silver-grey.
test('a market stall has a cloth awning, thin, sloping to the front and striped; a fishmonger\'s has fish', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, ray = new THREE.Raycaster(), C = new THREE.Color(), hsl = {}, out = { stalls: 0, bad: [], fish: [] };
    const T = []; R.scene.updateMatrixWorld(true); for (const c of R.cities) if (c.mesh) c.mesh.traverse(o => { if (o.isMesh && o.geometry && !(o.material && o.material.type === 'MeshBasicMaterial')) T.push(o); });
    const colOf = q => { const A = q.object.geometry.attributes.color; return A ? C.setRGB(A.getX(q.face.a), A.getY(q.face.a), A.getZ(q.face.a)) : null; };
    const cast = (x, y, z, dy) => { ray.set(new THREE.Vector3(x, y, z), new THREE.Vector3(0, dy, 0)); ray.far = 4; return ray.intersectObjects(T, false)[0]; };
    for (const c of R.cities) for (const s of c.stalls || []) { if (out.stalls >= 24) break; out.stalls++;
      const cs = Math.cos(s.ry), sn = Math.sin(s.ry), W = (lx, lz) => [s.x + lx * cs + lz * sn, s.z - lx * sn + lz * cs];
      // the awning's top met from above, its underside from below, at the back and the front of its middle
      const top = lz => { const [x, z] = W(-0.25, lz); const q = cast(x, s.y + 4, z, -1); return q ? q.point.y - s.y : null; };
      const under = lz => { const [x, z] = W(-0.25, lz); const q = cast(x, s.y + 1.4, z, 1); return q ? q.point.y - s.y : null; };
      const tb = top(-0.3), tf = top(0.3), ub = under(-0.3);
      // stripes: the colour of the awning's top across its width
      const cols = []; for (let i = 0; i < 12; i++) { const [x, z] = W(-1.0 + i * (2.0 / 11), 0); const q = cast(x, s.y + 4, z, -1); const k = q && colOf(q); cols.push(k ? k.getHexString() : '-'); }
      let changes = 0; for (let i = 1; i < cols.length; i++) if (cols[i] !== cols[i - 1]) changes++;
      const thick = tb !== null && ub !== null ? tb - ub : 9, slope = tb !== null && tf !== null ? tb - tf : 0;
      if (!(thick < 0.05) || !(slope > 0.06) || changes < 4) out.bad.push({ kind: s.kind, thick: +thick.toFixed(3), slope: +slope.toFixed(3), changes });
      if (s.kind === 'fishmonger') out.fish.push(__E('stallWares')(s).filter(p => p.k === 'fish').length); }
    return out; });
  console.log('stalls', r.stalls, 'bad', r.bad.length, JSON.stringify(r.bad.slice(0, 3)), 'fish', JSON.stringify(r.fish.slice(0, 6)));
  assert.ok(r.stalls >= 8, 'too few stalls to judge: ' + r.stalls);
  assert.deepEqual(r.bad.slice(0, 4), [], 'stalls whose awning is not thin cloth sloping to the front in stripes');
  assert.ok(r.fish.length >= 1 && r.fish.every(n => n >= 6), 'too few fish on a fishmonger\'s stall: ' + r.fish);
  assert.deepEqual(errors, []);
});

// Transitions (the owner, 19 December: "the quality of transitions"). A town's small details (shutters, trims, the yard's
// things) are drawn within 58 m or 115 m of the camera, a 30 m square of them at a time: they came on all at once, a pop.
// They dissolve in now as one comes near, and out as one goes, over about half a second, through a fine dither.
test('a town\'s details dissolve in as you come near and out as you go, over about half a second', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, cam = R.camera || (() => { let k; R.scene.traverse(o => { if (!k && o.isCamera) k = o; }); return k; })();
    let m = null, c0 = null;
    for (const c of R.cities) { if (!c.mesh || c.houses.length < 20) continue; for (const o of c.mesh.children) if (o.userData.detail && o.userData.dr === 58 && o.geometry.attributes.position.count > (m ? m.geometry.attributes.position.count : 500)) { m = o; c0 = c; } if (m) break; }   // (the square with the most of them)
    if (!m) return { none: true };
    const fade = () => (m.material.userData && m.material.userData.uFade) ? (m.visible ? m.material.userData.uFade.value : 0) : (m.visible ? 1 : 0);
    const a = Math.atan2(m.userData.cz - c0.z, m.userData.cx - c0.x);
    const at = d => { P.x = m.userData.cx + Math.cos(a) * d; P.z = m.userData.cz + Math.sin(a) * d; P.y = R.groundAt(P.x, P.z) + 0.05; P.vx = P.vz = P.vy = 0; };
    const camD = () => Math.hypot(cam.position.x - m.userData.cx, cam.position.z - m.userData.cz);
    at(95); for (let i = 0; i < 40; i++) __pump(1, 33);
    const before = { f: fade(), d: camD() };
    at(30); const inn = []; for (let i = 0; i < 45; i++) { __pump(1, 33); inn.push(+fade().toFixed(3)); }
    const mid = camD();
    at(95); const out = []; for (let i = 0; i < 45; i++) { __pump(1, 33); out.push(+fade().toFixed(3)); }
    // drawn: at full, at half and at nothing, the same view each time, from 28 m over the tile (from the side a
    // great city's wall stood between the camera and the tile)
    at(30); for (let i = 0; i < 45; i++) __pump(1, 33);
    const G = R.groundAt(m.userData.cx, m.userData.cz);
    cam.position.set(m.userData.cx + Math.cos(a) * 12, G + 28, m.userData.cz + Math.sin(a) * 12); cam.lookAt(m.userData.cx, G, m.userData.cz); cam.updateMatrixWorld(true);
    // the material a detail is drawn with while it fades (at rest it is the town's own)
    const FM = m.userData.fm || m.material, gl = R.renderer.getContext(), U = FM.userData && FM.userData.uFade;
    const draw = f => { m.visible = f > 0 || !U; if (U) { m.material = FM; U.value = f; } R.renderer.setRenderTarget(null); R.renderer.render(R.scene, cam); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const A = draw(1), B = draw(0.5), Z = (() => { if (U) return draw(0); m.visible = false; R.renderer.setRenderTarget(null); R.renderer.render(R.scene, cam); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; })();
    const diff = (X, Y) => { let n = 0; for (let i = 0; i < X.length; i += 4) if (Math.abs(X[i] - Y[i]) + Math.abs(X[i + 1] - Y[i + 1]) + Math.abs(X[i + 2] - Y[i + 2]) > 24) n++; return n; };
    if (U) { U.value = 1; m.material = R.cityMat; } m.visible = true;
    return { before, inn, out, mid, dAZ: diff(A, Z), dBZ: diff(B, Z) };
  });
  assert.ok(!r.none, 'no town detail mesh found');
  console.log('fade', JSON.stringify(r.before), 'in', r.inn.join(' '), '| out', r.out.join(' '), '| drawn', r.dAZ, r.dBZ, 'cam', r.mid.toFixed(1));
  assert.equal(r.before.f, 0, 'details drawn from 95 m');
  const first = r.inn.findIndex(f => f > 0);
  assert.ok(first >= 0 && r.inn[first] < 0.35, 'details came on at once: ' + r.inn.join(' '));
  const full = r.inn.findIndex(f => f >= 0.999);
  assert.ok(full >= 0 && full <= 38, 'details not fully in within 1.2 s: ' + r.inn.join(' '));
  assert.ok(r.inn.filter(f => f > 0 && f < 1).length >= 4, 'details came on in under four frames: ' + r.inn.join(' '));
  for (let i = 1; i < r.inn.length; i++) assert.ok(r.inn[i] >= r.inn[i - 1], 'fade went back while coming near: ' + r.inn.join(' '));
  assert.ok(r.out.filter(f => f > 0 && f < 1).length >= 4 && r.out[r.out.length - 1] === 0, 'details went at once, or stayed: ' + r.out.join(' '));
  assert.ok(r.dAZ > 40, 'the details are not in view to judge the drawing: ' + r.dAZ);
  assert.ok(r.dBZ > r.dAZ * 0.25 && r.dBZ < r.dAZ * 0.75, 'at half faded the details are not drawn as about half: ' + r.dBZ + ' of ' + r.dAZ);
  assert.deepEqual(errors, []);
});

// (the owner, 19 Dec: "fix things that looks weird or off or low quality"): a fishmonger's shop kept the pale blue blobs the
// market stalls had before edits28. (The towns' trees, balls on a stick until edits29, are the forest's since edits145: see surfaces.)
test('a fishmonger\'s shop\'s fish are silver', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, out = { shops: 0, few: [] }, hsl = {}, C = new THREE.Color();
    for (const c of R.cities) for (const h of c.houses) { if (h.shop !== 'fishmonger') continue; out.shops++; const n = __E('wares')(h).filter(p => p.k === 'fish').length; if (n < 6) out.few.push(n); }
    // what a fish is painted with: the furniture's picture at the fish's corners
    const img = await createImageBitmap(await (await fetch('art/furn.webp')).blob()), uv = __E('furnGeo')('fish').attributes.uv, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); let s = 0, l = 0, k = 0;
    for (let i = 0; i < uv.count; i++) { const d = g.getImageData(Math.floor(uv.getX(i) * img.width), Math.floor(uv.getY(i) * img.height), 1, 1).data; C.setRGB(d[0] / 255, d[1] / 255, d[2] / 255).getHSL(hsl); s += hsl.s; l += hsl.l; k++; } return Object.assign(out, { s: +(s / k).toFixed(3), l: +(l / k).toFixed(3), k }); });
  console.log('fishmongers', JSON.stringify(r));
  assert.ok(r.shops >= 1 && !r.few.length, 'a fishmonger\'s board with few fish: ' + JSON.stringify(r));
  assert.ok(r.s < 0.25 && r.l > 0.3 && r.l < 0.8, 'fish that are not silver-grey (saturation, lightness): ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('no window box stands on a shop\'s counter among its goods', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, ray = new THREE.Raycaster(), C = new THREE.Color(), out = { shops: 0, boxed: [] };
    const T = []; R.scene.updateMatrixWorld(true); for (const c of R.cities) if (c.mesh) c.mesh.traverse(o => { if (o.isMesh && o.geometry && !(o.material && o.material.type === 'MeshBasicMaterial')) T.push(o); });
    for (const c of R.cities) for (const h of c.houses) {
      if (!h.shop || !h.flowers || h.shop === 'tavern') continue; out.shops++;
      // a home's window box (planks under a row of flowers of its colour, its top 1.19 m up) stood on the first opening of
      // its front that is not a door: in a shop, the shop window, so on the counter among the goods
      const cs = Math.cos(h.ry), sn = Math.sin(h.ry), sx = -(h.w / 2 - 1.25), want = new THREE.Color(h.flowerC).getHexString(); let n = 0;
      for (let i = 0; i < 13; i++) { const lx = sx - 0.3 + i * 0.05, lz = h.d / 2 + 0.2, x = h.x + lx * cs + lz * sn, z = h.z - lx * sn + lz * cs;
        ray.set(new THREE.Vector3(x, h.y + 1.6, z), new THREE.Vector3(0, -1, 0)); ray.far = 1.2; const q = ray.intersectObjects(T, false)[0];
        if (!q || Math.abs(q.point.y - h.y - 1.19) > 0.02) continue; const A = q.object.geometry.attributes.color; if (!A) continue;
        if (C.setRGB(A.getX(q.face.a), A.getY(q.face.a), A.getZ(q.face.a)).getHexString() === want) n++; }
      if (n >= 3) out.boxed.push(h.shop + ' ' + n);
    }
    return out; });
  console.log('shops with window boxes', r.shops, 'boxed counters', JSON.stringify(r.boxed));
  assert.ok(r.shops >= 3, 'too few shops whose home has window boxes to judge: ' + r.shops);
  assert.deepEqual(r.boxed, [], 'shops with a window box on the counter');
  assert.deepEqual(errors, []);
});

test('a home\'s banner hangs from a bracket by a front corner, out at right angles to the wall, clear of its windows and door', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, ray = new THREE.Raycaster(), C = new THREE.Color(), out = { homes: 0, hung: 0, bad: [] };
    const T = []; R.scene.updateMatrixWorld(true); for (const c of R.cities) if (c.mesh) c.mesh.traverse(o => { if (o.isMesh && o.geometry && !(o.material && o.material.type === 'MeshBasicMaterial')) T.push(o); });
    const cast = (h, lx, ly, lz, dir, far) => { const cs = Math.cos(h.ry), sn = Math.sin(h.ry); ray.set(new THREE.Vector3(h.x + lx * cs + lz * sn, h.y + ly, h.z - lx * sn + lz * cs), dir === 'down' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(-sn, 0, -cs)); ray.far = far; return ray.intersectObjects(T, false)[0]; };
    const col = q => { const A = q.object.geometry.attributes.color; return A ? C.setRGB(A.getX(q.face.a), A.getY(q.face.a), A.getZ(q.face.a)).getHexString() : ''; };
    for (const c of R.cities) for (const h of c.houses) {
      if (!h.banner || out.homes >= 60) continue; out.homes++;
      if (!h._ban) continue; out.hung++;
      const bx = h._ban.x, shut = new THREE.Color(h.shutC || '#5a7a4a').getHexString(), why = [];
      // the cloth, met from just under its bracket by rays down from near the wall to near the bracket's end (a low house's is shorter, and hangs under its eaves)
      let cloth = 0; for (const u of [0.27, 0.43, 0.58, 0.74, 0.85]) { const q = cast(h, bx, h._ban.y - 0.02, h.d / 2 + u * h._ban.out, 'down', 0.3); if (q && q.distance < 0.03) cloth++; }
      if (cloth < 4) why.push('cloth ' + cloth);
      // above head height: no cloth met by rays along the wall's face 1.85 m up, from 0.2 to 0.85 m out
      for (const lz of [0.25, 0.5, 0.8]) { const q = cast(h, bx, 1.85, h.d / 2 + lz, 'down', 0.02); const q2 = (() => { const cs = Math.cos(h.ry), sn = Math.sin(h.ry), o = new THREE.Vector3(h.x + (bx - 0.4) * cs + (h.d / 2 + lz) * sn, h.y + 1.85, h.z - (bx - 0.4) * sn + (h.d / 2 + lz) * cs); ray.set(o, new THREE.Vector3(cs, 0, -sn)); ray.far = 0.8; return ray.intersectObjects(T, false)[0]; })();
        if (q2 && Math.abs(q2.distance - 0.4) < 0.06) { why.push('cloth at head height'); break; } }
      // between the wall and the cloth: the wall, not a window's glass or shutter, nor an opening
      let open = 0; for (const ly of [2.0, 2.2, 2.45, 2.7]) for (const dx of [-0.06, 0, 0.06]) { const q = cast(h, bx + dx, ly, h.d / 2 + 0.13, 'in', 0.6);
        const s = q && q.object.geometry.attributes.surf ? q.object.geometry.attributes.surf.getX(q.face.a) : 0; if (!q || q.distance > 0.2 || s === 6 || s === 7 || col(q) === shut) open++; }
      if (open) why.push('over an opening or shutter ' + open);
      if (why.length) out.bad.push((h.shop || 'home') + ' w' + h.w.toFixed(1) + ': ' + why.join(', '));
    }
    return out; });
  console.log('bannered homes', r.homes, 'hung', r.hung, 'bad', JSON.stringify(r.bad.slice(0, 8)));
  assert.ok(r.homes >= 8, 'too few homes with banners to judge: ' + r.homes);
  assert.ok(r.hung >= r.homes * 0.7, 'banners with nowhere to hang: ' + (r.homes - r.hung) + ' of ' + r.homes);
  assert.deepEqual(r.bad, [], 'banners not out from the wall on a bracket, or over a window, shutter or opening');
  assert.deepEqual(errors, []);
});

test('no two pieces of a home\'s furniture stand in each other: a workbench clear of the hearth, a library\'s shelves clear of it', { timeout: 300000 }, async () => {
  // Every home of every town: its furniture as it stands on each floor (houseWalls, the boxes the drawing is made to: [x,
  // z, half-width, half-depth, bottom, top]) and its inner walls; the outer walls and anything out in the street (a shop's
  // counter, an outside stair) left out. A household's craft stood in the second bed upstairs of a two-storey home with
  // two bedrooms, and in the settle of a short one-storey home. A home cut down to one storey after its workbench was placed kept the workbench where a two-storey home's
  // goes, in the corner where a one-storey home's hearth stands; a library's left bookcase ran 10 cm into its hearth.
  const r = await page.evaluate(() => {
    const R = realmstead, out = []; let homes = 0;
    for (const c of R.cities) for (const h of c.houses || []) {
      if (h.kind !== 'house') continue; homes++;
      const w = h.w, d = h.d, t = R.HT || 0.28, B = R.houseWalls(h).filter(b => !(b[2] < 0.17 && Math.abs(Math.abs(b[0]) - (w / 2 - t / 2)) < 0.03) && !(b[3] < 0.17 && Math.abs(Math.abs(b[1]) - (d / 2 - t / 2)) < 0.03) && Math.abs(b[0]) < w / 2 && Math.abs(b[1]) < d / 2);
      const lo = b => b[4] === undefined ? -1 : b[4], hi = b => b[5] === undefined ? 99 : b[5];
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j], ox = a[2] + b[2] - Math.abs(a[0] - b[0]), oz = a[3] + b[3] - Math.abs(a[1] - b[1]), oy = Math.min(hi(a), hi(b)) - Math.max(lo(a), lo(b));
        if (ox > 0.02 && oz > 0.02 && oy > 0.05) out.push({ at: [Math.round(h.x), Math.round(h.z)], fl: h.fl, shop: h.shop || '', a: a.slice(0, 4).map(v => +v.toFixed(2)), b: b.slice(0, 4).map(v => +v.toFixed(2)) });
      }
    }
    return { homes, out };
  });
  assert.ok(r.homes >= 100, 'too few homes to judge: ' + r.homes);
  const kinds = {}; for (const o of r.out) { const k = o.fl + (o.shop ? ' ' + o.shop : '') + ' ' + JSON.stringify(o.a.slice(2)) + '+' + JSON.stringify(o.b.slice(2)); kinds[k] = (kinds[k] || 0) + 1; }
  assert.equal(r.out.length, 0, r.out.length + ' pairs of furniture standing in each other (storeys, shop, the two boxes\' half sizes: count): ' + JSON.stringify(kinds) + ' e.g. ' + JSON.stringify(r.out.slice(0, 3)));
  assert.deepEqual(errors, []);
});
