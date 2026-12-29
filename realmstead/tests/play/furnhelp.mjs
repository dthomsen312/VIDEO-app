// What the furniture and goods tests look at a home's pieces with (evaluated on the page as `__F`): every home, every part of a house as a
// box, a piece's corners where the game draws it, whether a piece reaches into a box and whether two pieces cut into each other.
export const HELP = `(() => {
  const R = realmstead, E = __E, T = THREE;
  const F = window.__F = {};
  F.homes = () => { const L = []; for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house') L.push(h); return L; };
  F.name = h => (h.hall ? 'hall' : h.shop || 'home') + ' fl' + h.fl + (h.rooms ? ' rooms' : '') + (h.bench ? ' bench' : '') + ' ' + h.w.toFixed(2) + 'x' + h.d.toFixed(2) + ' door ' + (h.doorX || 0).toFixed(2) + ' at ' + Math.round(h.x) + ',' + Math.round(h.z);
  // every part of the house itself (walls, frames, stairs, hearth, workbench, craft, shelves, a shop's own things; not its roofs, see roofs.js) as a box in the house's frame
  F.parts = h => { const L = [], C = E('CGEO'), round = new Set([C.cyl, C.cyl8, C.post8, C.ball, C.pot, E('SHOP_BALL')]), skip = new Set([C.prism, C.prismO, C.prismN, C.cone, C.cone4]);
    const put = (B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, k = round.has(g) ? 0.92 : 1;
      if (!skip.has(g) && !g.userData.shell) L.push({ x, y, z, ry: ry || 0, rx: rx || 0, a: [b.min.x * sx * k, b.min.y * sy, b.min.z * sz * k], b: [b.max.x * sx * k, b.max.y * sy, b.max.z * sz * k], col, pk: E('PK'), glass: E('PSURF') >= 5.5 && E('PSURF') < 7.5, unit: g === C.box || g === C.fbox, fine: g.userData.fine ? F.tri(g, x, y, z, ry || 0, sx, sy, sz) : null }); return {}; };
    E('homeParts')(h, null, put, '#aa3333'); return L; };
  // the things in it that are joined of many timbers (a tavern's counter, shelves, stillage), by their triangles
  F.joined = h => { const L = []; E('homeParts')(h, null, (B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => { if (g.userData.shell && !rx) { const q = F.tri(g, x, y, z, ry || 0, sx, sy, sz); if (q.lo[1] < 5.8) L.push(q); } return {}; }, '#aa3333'); return L; };
  // a shape with gaps between its parts (a plant, a round of water): looked at by its triangles, not as a box
  F.tri = (g, x, y, z, ry, sx, sy, sz) => { const A = g.attributes.position, c = Math.cos(ry), s = Math.sin(ry), v = new Float32Array(A.count * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < A.count; i++) { const X = A.getX(i) * sx, Y = A.getY(i) * sy, Z = A.getZ(i) * sz, q = [x + X * c + Z * s, y + Y, z - X * s + Z * c]; for (let k = 0; k < 3; k++) { v[i * 3 + k] = q[k]; lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); } } return { v, ix: g.index ? g.index.array : Uint32Array.from({ length: A.count }, (_, i) => i), lo, hi }; };
  // a piece's corners in the house's frame (one that is turned over: by the game's own reckoning of where it is drawn)
  const shp = new Map(), put3 = (p, S) => { const n = S.p.length, o = new Float32Array(n), cs = Math.cos(p.ry), sn = Math.sin(p.ry), kx = p.s[0] / S.sz[0], ky = p.s[1] / S.sz[1], kz = p.s[2] / S.sz[2], a = p.open || 0, hg = S.hinge, ca = Math.cos(a), sa = Math.sin(a);
    if (p.rx || p.rz) { const m = E('furnM')({ x: 0, y: 0, z: 0, ry: 0 }, Object.assign({}, p, { _m: null, _o: undefined })); for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) o[i + k] = m[k] * S.p[i] + m[4 + k] * S.p[i + 1] + m[8 + k] * S.p[i + 2] + m[12 + k]; return o; }
    for (let i = 0; i < n; i += 3) { let X = S.p[i] * kx, Y = S.p[i + 1] * ky, Z = S.p[i + 2] * kz; if (hg) { const dy = Y - hg[0] * ky, dz = Z - hg[1] * kz; Y = hg[0] * ky + dy * ca - dz * sa; Z = hg[1] * kz + dy * sa + dz * ca; } o[i] = p.x + X * cs + Z * sn; o[i + 1] = p.y + Y; o[i + 2] = p.z - X * sn + Z * cs; } return o; };
  F.shape = p => { const S = E('furnShape')(p.k), key = [p.k, p.x, p.y, p.z, p.ry, p.s, p.open || 0, p.rx || 0, p.rz || 0].join(); let q = shp.get(key); if (!q) { const v = put3(p, S), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[i + k]); hi[k] = Math.max(hi[k], v[i + k]); } q = { v, ix: S.ix, lo, hi }; if (shp.size > 600) shp.clear(); shp.set(key, q); } return q; };
  // does any triangle of shape q reach into the box P (in its own frame), shrunk by e?
  F.cuts = (q, P, e) => { const cy = Math.cos(P.ry), sy = Math.sin(P.ry), cx = Math.cos(P.rx), sx = Math.sin(P.rx), c = [0, 1, 2].map(k => (P.a[k] + P.b[k]) / 2), H = [0, 1, 2].map(k => (P.b[k] - P.a[k]) / 2 - e); if (H.some(v => v <= 0)) return false;
    const n = q.v.length / 3, t = new Float32Array(q.v.length); for (let i = 0; i < n; i++) { const X = q.v[i * 3] - P.x, Y = q.v[i * 3 + 1] - P.y, Z = q.v[i * 3 + 2] - P.z, x1 = X * cy - Z * sy, z1 = X * sy + Z * cy; t[i * 3] = x1 - c[0]; t[i * 3 + 1] = Y * cx + z1 * sx - c[1]; t[i * 3 + 2] = -Y * sx + z1 * cx - c[2]; }
    for (let i = 0; i < q.ix.length; i += 3) if (triBox(t, q.ix[i] * 3, q.ix[i + 1] * 3, q.ix[i + 2] * 3, H)) return true; return false; };
  function triBox(t, a, b, c, H) {
    for (let k = 0; k < 3; k++) { const p = t[a + k], q = t[b + k], r = t[c + k]; if (Math.min(p, q, r) > H[k] || Math.max(p, q, r) < -H[k]) return false; }
    const E3 = [[t[b] - t[a], t[b + 1] - t[a + 1], t[b + 2] - t[a + 2]], [t[c] - t[b], t[c + 1] - t[b + 1], t[c + 2] - t[b + 2]], [t[a] - t[c], t[a + 1] - t[c + 1], t[a + 2] - t[c + 2]]];
    const ax = (x, y, z) => { const p = x * t[a] + y * t[a + 1] + z * t[a + 2], q = x * t[b] + y * t[b + 1] + z * t[b + 2], r = x * t[c] + y * t[c + 1] + z * t[c + 2], R = H[0] * Math.abs(x) + H[1] * Math.abs(y) + H[2] * Math.abs(z); return Math.min(p, q, r) > R || Math.max(p, q, r) < -R; };
    for (const e of E3) if (ax(0, -e[2], e[1]) || ax(e[2], 0, -e[0]) || ax(-e[1], e[0], 0)) return false;
    const u = E3[0], v = E3[1]; return !ax(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); }
  // do two shapes' surfaces cross (an edge of one through a face of the other, reaching deep metres or more to either side)?
  F.cross = (p, q, deep = 0.004) => { const lo = [0, 1, 2].map(k => Math.max(p.lo[k], q.lo[k])), hi = [0, 1, 2].map(k => Math.min(p.hi[k], q.hi[k])); if (lo.some((v, k) => hi[k] - v < 0.003)) return null;
    const pick = s => { const o = []; for (let i = 0; i < s.ix.length; i += 3) { const a = s.ix[i] * 3, b = s.ix[i + 1] * 3, c = s.ix[i + 2] * 3; let ok = true; for (let k = 0; k < 3 && ok; k++) { const x = s.v[a + k], y = s.v[b + k], z = s.v[c + k]; if (Math.min(x, y, z) > hi[k] || Math.max(x, y, z) < lo[k]) ok = false; } if (ok) o.push([a, b, c]); } return o; };
    const A = pick(p), B = pick(q);
    const seg = (s, i, j, t, f) => { const v = t.v, a = f[0], b = f[1], c = f[2], e1 = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], e2 = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) return null;
      const d0 = ((s.v[i] - v[a]) * n[0] + (s.v[i + 1] - v[a + 1]) * n[1] + (s.v[i + 2] - v[a + 2]) * n[2]) / l, d1 = ((s.v[j] - v[a]) * n[0] + (s.v[j + 1] - v[a + 1]) * n[1] + (s.v[j + 2] - v[a + 2]) * n[2]) / l; if (d0 * d1 >= 0 || Math.min(Math.abs(d0), Math.abs(d1)) < deep) return null;
      const u = d0 / (d0 - d1), x = [0, 1, 2].map(k => s.v[i + k] + (s.v[j + k] - s.v[i + k]) * u), w = [0, 1, 2].map(k => x[k] - v[a + k]), dot = (m, o) => m[0] * o[0] + m[1] * o[1] + m[2] * o[2], d00 = dot(e1, e1), d01 = dot(e1, e2), d11 = dot(e2, e2), d20 = dot(w, e1), d21 = dot(w, e2), D = d00 * d11 - d01 * d01, b1 = (d11 * d20 - d01 * d21) / D, b2 = (d00 * d21 - d01 * d20) / D; return b1 > 0.001 && b2 > 0.001 && b1 + b2 < 0.999 ? x : null; };
    for (const [s, S, t, U] of [[p, A, q, B], [q, B, p, A]]) for (const f of S) for (const [i, j] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) for (const g of U) { const x = seg(s, i, j, t, g); if (x) return x.map(v => +v.toFixed(3)); }
    return null; };
  F.FY = L => [E('FLOOR_TOP')(), 3.0, 5.8, 8.6][L];
  // the pieces of a home that stand in its floor or cut into the house itself (P: its parts, L: its pieces)
  F.intoHouse = (h, L = E('homeAll')(h), P = F.parts(h)) => { const out = []; for (const p of L) { const q = F.shape(p);
      const fy = p.wing ? 0.06 : F.FY(p.L); if (q.lo[1] < fy - 0.0005) out.push({ what: p.k + ' in the floor', by: +(fy - q.lo[1]).toFixed(3), h: F.name(h) });
      for (const b of P) { if (p.cord && b.b[0] - b.a[0] < 0.02 && b.b[2] - b.a[2] < 0.02) continue;   /* (the cord it hangs by) */ const r = Math.hypot(Math.max(-b.a[0], b.b[0]), Math.max(-b.a[1], b.b[1]), Math.max(-b.a[2], b.b[2])); if (q.lo[0] > b.x + r || q.hi[0] < b.x - r || q.lo[1] > b.y + r || q.hi[1] < b.y - r || q.lo[2] > b.z + r || q.hi[2] < b.z - r) continue;
        if (b.fine ? F.cross(q, b.fine) : F.cuts(q, b, p.pile ? 0.012 : 0.003)) out.push({ what: p.k + ' L' + p.L + ' + ' + [b.b[0] - b.a[0], b.b[1] - b.a[1], b.b[2] - b.a[2]].map(v => v.toFixed(2)).join('x') + ' ' + b.col, at: [p.x, p.y, p.z].map(v => +v.toFixed(2)), part: [b.x, b.y, b.z].map(v => +v.toFixed(2)), h: F.name(h) }); } } return out; };
  // the pieces of a home that cut into each other, a lid open or shut (seen: a map to keep what was looked at already)
  F.intoEach = (h, seen = new Map(), P = E('homeAll')(h)) => { const out = [], L = P.slice(); for (const p of P) if (p.k === 'lid') L.push(Object.assign({}, p, { open: E('LID_OPEN'), alt: p }));
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.L !== b.L || a.alt === b || b.alt === a) continue;
        const ra = Math.hypot(...a.s), rb = Math.hypot(...b.s); if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > ra + rb) continue;
        const key = [a.k, a.s, a.ry - b.ry, a.open || 0, b.open || 0, b.k, b.s, a.rx, a.rz, b.rx, b.rz, ...(() => { const cs = Math.cos(a.ry), sn = Math.sin(a.ry), dx = b.x - a.x, dz = b.z - a.z; return [dx * cs - dz * sn, b.y - a.y, dx * sn + dz * cs].map(v => v.toFixed(3)); })()].join('|');
        const up = p => Object.assign({}, p, { y: p.y + 0.004 });   // what stands on another touches it, and may sink 4 mm into a rug's pile
        let r = seen.get(key); if (r === undefined) { r = F.cross(F.shape(a.y > b.y + 0.001 ? up(a) : a), F.shape(b.y > a.y + 0.001 ? up(b) : b), a.pile || b.pile ? 0.016 : 0.004); seen.set(key, r); }
        if (r) out.push({ what: a.k + (a.alt ? ' (open)' : '') + ' + ' + b.k + (b.alt ? ' (open)' : ''), at: r, h: F.name(h) }); } return out; };
  // Looking about from the eyes: what shows its back? A face turned away from you is not drawn, so you would look through it. T: { v: the corners
  // of its triangles, one after another, c: what each triangle is }. Gives, for each thing whose back is seen, how many looks met it, and one of them.
  // (A patch laid on something hides nothing: what is drawn lies close behind it.)
  F.behind = (T, eyes, n = 180) => { const V = T.v, N = V.length / 9, out = {};
    for (const e of eyes) { const L = []; let inside = 0;
      for (let i = 0; i < n; i++) { const dy = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - dy * dy), a = i * 2.399963, dx = r * Math.cos(a), dz = r * Math.sin(a); let best = 1e9, b = -1, front = 1e9, touch = false, wf = 1e9, wb = 1e9;
        for (let t = 0, o = 0; t < N; t++, o += 9) { const ax = V[o], ay = V[o + 1], az = V[o + 2], ux = V[o + 3] - ax, uy = V[o + 4] - ay, uz = V[o + 5] - az, vx = V[o + 6] - ax, vy = V[o + 7] - ay, vz = V[o + 8] - az, px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz;
          if (det > -1e-10 && det < 1e-10) continue; const k = 1 / det, tx = e[0] - ax, ty = e[1] - ay, tz = e[2] - az, u = (tx * px + ty * py + tz * pz) * k; if (u < 0 || u > 1) continue; const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, v = (dx * qx + dy * qy + dz * qz) * k; if (v < 0 || u + v > 1) continue;
          const w = (vx * qx + vy * qy + vz * qz) * k; if (w > 0) { if (det > 0) { if (w < wf) wf = w; } else if (w < wb) wb = w; } if (w < 0.12) { if (w > -0.02) touch = true; continue; } if (det > 0) { if (w < front) front = w; } else if (w < best) { best = w; b = t; } }
        if (wb < wf && wb < 0.7) inside++; if (b >= 0 && !touch && best < front - 0.06) L.push([T.c[b], [e[0] + dx * best, e[1] + dy * best, e[2] + dz * best]]); }
      if (inside > n * 0.5) continue;   // (an eye inside something)
      for (const [c, p] of L) { const q = out[c] || (out[c] = { n: 0, eye: e.map(v => +v.toFixed(1)), at: p.map(v => +v.toFixed(2)) }); q.n++; } }
    return out; };
})()`;
