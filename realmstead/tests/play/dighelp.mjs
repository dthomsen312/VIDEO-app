// The digging tests' helpers, kept on a page as window.__D (tests/play/dig.test.mjs, tests/online/dig.test.mjs).
// helpers kept on the page (window.__D): only hooks the game had before digging was changed, so the same file shows
// what an older build does
export const HELP = () => {
  const R = realmstead, P = R.player, CELL = 2, CHUNK = 48, D = window.__D = {};
  D.put = (x, z, y) => { P.x = x; P.z = z; P.y = y === undefined ? R.groundAt(x, z) : y; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 100; };
  // the land as made, as the 3D field draws it in a reshaped cell: the triangles on the (i,j)-(i+1,j+1) diagonal of the
  // cell's corner heights (groundAt splits a cell on the other diagonal, so in a dug cell its height is not the surface)
  D.nat = (x, z) => { const gx = x / CELL, gz = z / CELL, i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, G = (a, b) => R.groundAt(a * CELL, b * CELL), a = G(i, j), d = G(i + 1, j + 1);
    if (fx >= fz) { const b = G(i + 1, j); return a + (b - a) * fx + (d - b) * fz; } const b = G(i, j + 1); return a + (b - a) * fz + (d - b) * fx; };
  // open, flat meadow near the start: no slope, road, town, building, cave or tree within 9 m, each spot far from the others
  D.spots = (n, gap) => {
    const s = R.spawn, out = [], TALL = [1, 2, 6, 7, 8, 15, 16, 18, 19];   // trees, the dead tree, boulders, palms, jungle trees, willows, acacias
    for (let r = 14; r < 700 && out.length < n; r += 5) for (let a = 0; a < 40 && out.length < n; a++) {
      const x = s.x + Math.cos(a / 40 * 6.283 + r) * r, z = s.z + Math.sin(a / 40 * 6.283 + r) * r, g = R.groundAt(x, z);
      if (g < 3 || g > 30 || out.some(p => Math.hypot(p.x - x, p.z - z) < gap)) continue;
      let ok = true;
      for (let dx = -9; dx <= 9 && ok; dx += 1.5) for (let dz = -9; dz <= 9 && ok; dz += 1.5) { const xx = x + dx, zz = z + dz; if (R.slopeAt(xx, zz) > 0.15 || R.featAt(xx, zz) || R.onRoad(xx, zz, 1) || R.groundAt(xx, zz) < 2.5) ok = false; }
      if (!ok || R.cityOf(x, z, 15) || R.structs.some(o => Math.hypot(o.x - x, o.z - z) < 20)) continue;
      if (R.objsNear(x, z, 9).some(o => TALL.includes(o.t))) continue;
      out.push({ x, z });
    }
    return out;
  };
  // everything that stands on the ground round a point: the thick grass's blades, the flowers, ferns, reeds, shrubs and
  // spikes of a chunk's ground cover, and the world's objects (trees, bushes, wheat, rocks ...) still standing
  D.things = (x, z, r) => {
    const out = [], M = R.MDW;
    for (let k = 0; k < M.n; k++) { if (!(M.p4[k * 4 + 3] > 0)) continue; const bx = M.p4[k * 4], bz = M.p4[k * 4 + 2]; if (Math.hypot(bx - x, bz - z) < r) out.push({ k: 'blade', x: bx, y: M.p4[k * 4 + 1] + 0.03, z: bz }); }
    for (let cx = Math.floor((x - r) / CHUNK); cx <= Math.floor((x + r) / CHUNK); cx++) for (let cz = Math.floor((z - r) / CHUNK); cz <= Math.floor((z + r) / CHUNK); cz++) {
      const c = R.chunkAt(cx, cz);
      if (c.decorList) for (const kind of ['flower', 'fern', 'reed', 'shrub', 'spike']) for (const it of c.decorList[kind] || []) if (Math.hypot(it.x - x, it.z - z) < r) out.push({ k: kind, x: it.x, y: it.y, z: it.z });
      for (const o of c.objs || []) if (o.alive && Math.hypot(o.x - x, o.z - z) < r) out.push({ k: 'obj' + o.t, x: o.x, y: o.y, z: o.z });
    }
    return out;
  };
  const r2 = v => Math.round(v * 100) / 100;
  // things standing off the real floor (floating over it or sunk in it), and things standing on ground that was dug away
  D.offFloor = L => L.map(t => ({ ...t, f: R.floorAt(t.x, t.y + 0.5, t.z) })).filter(t => Math.abs(t.y - t.f) > 0.08).map(t => [t.k, r2(t.x), r2(t.z), 'off by ' + r2(t.y - t.f)]);
  D.onDug = L => L.filter(t => R.featAt(t.x, t.z)).map(t => ({ ...t, f: R.floorAt(t.x, t.y + 0.5, t.z) })).filter(t => Math.abs(t.f - D.nat(t.x, t.z)) > 0.12).map(t => [t.k, r2(t.x), r2(t.z), 'dug ' + r2(D.nat(t.x, t.z) - t.f)]);
  D.settle = (n) => { for (let i = 0; i < n; i++) { __pump(1, 33); if (i > 8 && !R.groundState().job && !R.dJob && R.MDW.ptr >= R.MDW.off.length) break; } };
  // a pit dug straight down with the shovel until your feet are `depth` below the land
  D.pit = (sp, depth) => {
    D.put(sp.x, sp.z); R.step(3, 1 / 30);
    R.give('shovel', 1); P.sel = 4; P.dig = 'dig';
    const rim = R.groundAt(sp.x, sp.z);
    for (let d = 0; d < 5 && rim - P.y < depth; d++) { R.cam.pitch = 1.25; R.cam.yaw = 0; R.step(2, 1 / 30); P.cd = 0; R.digAim(false); for (let i = 0; i < 30; i++) R.step(1, 1 / 30); }
    return { rim, bx: P.x, bz: P.z, by: P.y, depth: rim - P.y };
  };
  // out of the pit: back on the land as it was, away from the hole
  D.out = b => R.player.y > b.rim - 0.6 && Math.hypot(P.x - b.bx, P.z - b.bz) > 3 && Math.abs(P.y - R.groundAt(P.x, P.z)) < 0.35;
  D.walk = (b, yaw, secs, fps) => {
    D.put(b.bx, b.bz, b.by); R.step(3, 1 / fps);
    R.keys.KeyW = true; for (let i = 0; i < secs * fps; i++) { R.cam.yaw = yaw; R.step(1, 1 / fps); } R.keys.KeyW = false;
    return { out: D.out(b), y: r2(P.y - b.by), d: r2(Math.hypot(P.x - b.bx, P.z - b.bz)) };
  };
};
