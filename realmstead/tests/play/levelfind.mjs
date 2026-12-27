// The finder of level faces (tests/play/level.test.mjs), kept on a page as window.__LV. A thing's parts are caught as they are
// put (LV.put), each with its matrix, colour, surface and the place in the page that made it. LV.find gives the pairs of faces
// that look the same way, lie within 3 mm of one plane, overlap, and are not inside another solid part; LV.seen tells whether a
// place can be seen from any of a list of eyes.
export const FIND = () => {
  const E = __E, T = THREE, LV = window.__LV = {}, gc = new Map();
  const tri = g => { let q = gc.get(g); if (q) return q; const P = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : P.count, o = new Float64Array(n * 3); for (let i = 0; i < n; i++) { const k = ix ? ix[i] : i; o[i * 3] = P.getX(k); o[i * 3 + 1] = P.getY(k); o[i * 3 + 2] = P.getZ(k); } gc.set(g, o); return o; };
  LV.put = out => (B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => {
    Error.stackTraceLimit = 5; const st = (new Error().stack || '').split('\n').slice(2).map(l => (l.match(/:(\d+):(\d+)\)?$/) || []).slice(1).join(':'));
    const m = new T.Matrix4().multiplyMatrices(B || new T.Matrix4(), E('TRS')(x, y, z, ry, sx, sy, sz, rx));
    const o = { g, m, c: typeof col === 'string' ? col : String(col), hid, surf: E('PSURF'), glass: E('PANE'), at: (st[0] || '?') + '<' + (st[1] || ''), at2: st[2] || '' }; out.push(o); return o; };
  LV.find = (parts, o) => {
    o = o || {}; const eps = o.eps || 0.003, minA = o.min || 0.0002, CS = o.cs || 0.6; let n = 0; const TT = parts.map(p => { const t = tri(p.g); n += t.length / 9; return t; });
    // every part's triangles: corners, unit normal, distance of its plane, whose it is
    const V = new Float64Array(n * 9), N = new Float64Array(n * 4), Pt = new Int32Array(n), conv = []; let k = 0;
    parts.forEach((p, pi) => {
      const e = p.m.elements, t = TT[pi], neg = p.m.determinant() < 0, k0 = k, bx = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (let i = 0; i < t.length; i += 9) {
        const q = k * 9;
        for (let j = 0; j < 3; j++) { const jj = neg ? 2 - j : j, X = t[i + jj * 3], Y = t[i + jj * 3 + 1], Z = t[i + jj * 3 + 2]; for (let a = 0; a < 3; a++) { const v = e[a] * X + e[4 + a] * Y + e[8 + a] * Z + e[12 + a]; V[q + j * 3 + a] = v; if (v < bx[a]) bx[a] = v; if (v > bx[a + 3]) bx[a + 3] = v; } }
        const ax = V[q + 3] - V[q], ay = V[q + 4] - V[q + 1], az = V[q + 5] - V[q + 2], cx = V[q + 6] - V[q], cy = V[q + 7] - V[q + 1], cz = V[q + 8] - V[q + 2];
        let nx = ay * cz - az * cy, ny = az * cx - ax * cz, nz = ax * cy - ay * cx; const L = Math.hypot(nx, ny, nz); if (L < 1e-7) continue; nx /= L; ny /= L; nz /= L;
        N[k * 4] = nx; N[k * 4 + 1] = ny; N[k * 4 + 2] = nz; N[k * 4 + 3] = nx * V[q] + ny * V[q + 1] + nz * V[q + 2]; Pt[k] = pi; k++;
      }
      conv.push({ a: k0, b: k, bx });
    }); n = k;
    // a part that bulges everywhere is a solid: a point can be asked whether it lies inside
    for (const c of conv) { c.solid = c.b - c.a >= 4; if (!c.solid) continue; const s = [0, 0, 0]; let m = 0; for (let i = c.a; i < c.b; i++) for (let j = 0; j < 9; j += 3) { for (let a = 0; a < 3; a++) s[a] += V[i * 9 + j + a]; m++; } for (let i = c.a; i < c.b && c.solid; i++) if ((N[i * 4] * s[0] + N[i * 4 + 1] * s[1] + N[i * 4 + 2] * s[2]) / m - N[i * 4 + 3] > -1e-6) c.solid = false; }
    const inside = (x, y, z) => { for (const c of conv) { const b = c.bx; if (!c.solid || x < b[0] || y < b[1] || z < b[2] || x > b[3] || y > b[4] || z > b[5]) continue; let ok = true; for (let i = c.a; i < c.b && ok; i++) if (N[i * 4] * x + N[i * 4 + 1] * y + N[i * 4 + 2] * z - N[i * 4 + 3] > -1e-4) ok = false; if (ok) return true; } return false; };
    // the triangles by cells of space
    const cells = new Map(), key = (a, b, c) => (a + 4000) * 64000000 + (b + 4000) * 8000 + (c + 4000);
    for (let i = 0; i < n; i++) {
      const q = i * 9, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], e = 0.004; for (let j = 0; j < 9; j++) { const a = j % 3, v = V[q + j]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
      const A = lo.map(v => Math.floor((v - e) / CS)), Z = hi.map(v => Math.floor((v + e) / CS)), h = CS * 0.87 + e, one = A.every((v, a) => v === Z[a]);
      for (let a = A[0]; a <= Z[0]; a++) for (let b = A[1]; b <= Z[1]; b++) for (let c = A[2]; c <= Z[2]; c++) { if (!one && Math.abs(N[i * 4] * (a + 0.5) * CS + N[i * 4 + 1] * (b + 0.5) * CS + N[i * 4 + 2] * (c + 0.5) * CS - N[i * 4 + 3]) > h) continue; const K = key(a, b, c); let L = cells.get(K); if (!L) cells.set(K, L = []); L.push(i); }
    }
    // the area two triangles of one plane share, and its middle
    const P2 = [new Float64Array(40), new Float64Array(40)];
    const share = (i, j) => {
      const nn = [0, 1, 2].map(a => Math.abs(N[i * 4 + a])), ax = nn[0] >= nn[1] && nn[0] >= nn[2] ? 0 : nn[1] >= nn[2] ? 1 : 2, u = (ax + 1) % 3, v = (ax + 2) % 3, f = 1 / nn[ax]; let a = P2[0], b = P2[1], m = 3;
      for (let q = 0; q < 3; q++) { a[q * 2] = V[i * 9 + q * 3 + u]; a[q * 2 + 1] = V[i * 9 + q * 3 + v]; }
      const B = [0, 1, 2].map(q => [V[j * 9 + q * 3 + u], V[j * 9 + q * 3 + v]]), s = Math.sign((B[1][0] - B[0][0]) * (B[2][1] - B[0][1]) - (B[1][1] - B[0][1]) * (B[2][0] - B[0][0])) || 1;
      for (let q = 0; q < 3 && m; q++) { const [x0, y0] = B[q], [x1, y1] = B[(q + 1) % 3], dx = x1 - x0, dy = y1 - y0; let r = 0; for (let w = 0; w < m; w++) { const w2 = (w + 1) % m, px = a[w * 2], py = a[w * 2 + 1], qx = a[w2 * 2], qy = a[w2 * 2 + 1], d0 = s * (dx * (py - y0) - dy * (px - x0)), d1 = s * (dx * (qy - y0) - dy * (qx - x0)); if (d0 >= 0) { b[r * 2] = px; b[r * 2 + 1] = py; r++; } if ((d0 >= 0) !== (d1 >= 0)) { const t = d0 / (d0 - d1); b[r * 2] = px + (qx - px) * t; b[r * 2 + 1] = py + (qy - py) * t; r++; } } m = r; const t = a; a = b; b = t; }
      if (m < 3) return null; let A = 0, cx = 0, cy = 0; for (let w = 0; w < m; w++) { const w2 = (w + 1) % m, c = a[w * 2] * a[w2 * 2 + 1] - a[w2 * 2] * a[w * 2 + 1]; A += c; cx += (a[w * 2] + a[w2 * 2]) * c; cy += (a[w * 2 + 1] + a[w2 * 2 + 1]) * c; } if (Math.abs(A) < 1e-9) return null;
      const C = [0, 0, 0]; C[u] = cx / (3 * A); C[v] = cy / (3 * A); C[ax] = (N[i * 4 + 3] - N[i * 4 + u] * C[u] - N[i * 4 + v] * C[v]) / N[i * 4 + ax]; return { A: Math.abs(A) / 2 * f, C };
    };
    const seen = new Set(), res = new Map();
    for (const L of cells.values()) for (let a = 0; a < L.length; a++) {
      const i = L[a], nx = N[i * 4], ny = N[i * 4 + 1], nz = N[i * 4 + 2], d = N[i * 4 + 3];
      for (let b = a + 1; b < L.length; b++) {
        const j = L[b]; if (Pt[i] === Pt[j] || nx * N[j * 4] + ny * N[j * 4 + 1] + nz * N[j * 4 + 2] < 0.99996) continue;
        const q = j * 9; let far = true; for (let w = 0; w < 9 && far; w += 3) if (Math.abs(nx * V[q + w] + ny * V[q + w + 1] + nz * V[q + w + 2] - d) < eps + 0.01) far = false; if (far) continue;
        const K = i * n + j; if (seen.has(K)) continue; seen.add(K); const c = share(i, j); if (!c || c.A < 1e-5) continue;
        const C = c.C, gap = Math.abs(N[j * 4] * C[0] + N[j * 4 + 1] * C[1] + N[j * 4 + 2] * C[2] - N[j * 4 + 3]); if (gap > eps || inside(C[0] + nx * 0.004, C[1] + ny * 0.004, C[2] + nz * 0.004)) continue;
        const pk = Pt[i] * parts.length + Pt[j]; let r = res.get(pk); if (!r) res.set(pk, r = { a: Pt[i], b: Pt[j], A: 0, gap, C, n: [nx, ny, nz], w: 0 }); r.A += c.A; if (c.A > r.w) { r.w = c.A; r.C = C; r.n = [nx, ny, nz]; r.gap = gap; }
      }
    }
    // does anything but glass stand between two points?
    const blocked = (a, b) => {
      const D = [0, 1, 2].map(k => b[k] - a[k]), I = a.map(v => Math.floor(v / CS)), Z = b.map(v => Math.floor(v / CS)), S = D.map(Math.sign), step = D.map((v, k) => S[k] ? CS / Math.abs(v) : 9), t = D.map((v, k) => S[k] ? (S[k] > 0 ? (I[k] + 1) * CS - a[k] : a[k] - I[k] * CS) / Math.abs(v) : 9);
      for (let g = 0; g < 400; g++) {
        const Q = cells.get(key(I[0], I[1], I[2]));
        if (Q) for (const i of Q) {
          if (parts[Pt[i]].glass) continue; const q = i * 9, ax = V[q + 3] - V[q], ay = V[q + 4] - V[q + 1], az = V[q + 5] - V[q + 2], bx = V[q + 6] - V[q], by = V[q + 7] - V[q + 1], bz = V[q + 8] - V[q + 2], px = D[1] * bz - D[2] * by, py = D[2] * bx - D[0] * bz, pz = D[0] * by - D[1] * bx, det = ax * px + ay * py + az * pz; if (Math.abs(det) < 1e-12) continue;
          const f = 1 / det, sx = a[0] - V[q], sy = a[1] - V[q + 1], sz = a[2] - V[q + 2], u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = f * (D[0] * qx + D[1] * qy + D[2] * qz); if (v < 0 || u + v > 1) continue; const w = f * (bx * qx + by * qy + bz * qz); if (w > 1e-6 && w < 1) return true;
        }
        if (I.every((v, k) => v === Z[k])) return false; const k = t[0] < t[1] && t[0] < t[2] ? 0 : t[1] < t[2] ? 1 : 2; if (t[k] > 1) return false; I[k] += S[k]; t[k] += step[k];
      } return false;
    };
    LV.seen = (r, eyes) => { const p = [0, 1, 2].map(k => r.C[k] + r.n[k] * 0.004); return eyes.some(e => (e[0] - p[0]) * r.n[0] + (e[1] - p[1]) * r.n[1] + (e[2] - p[2]) * r.n[2] > 0.02 && !blocked(p, e)); };
    return [...res.values()].filter(r => r.A > minA);
  };
  const r3 = v => v.map(q => +q.toFixed(3));
  LV.size = p => { const g = p.g; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, e = p.m.elements; return r3([(b.max.x - b.min.x) * Math.hypot(e[0], e[1], e[2]), (b.max.y - b.min.y) * Math.hypot(e[4], e[5], e[6]), (b.max.z - b.min.z) * Math.hypot(e[8], e[9], e[10])]); };
  // the pairs of one thing added to a list R, those made by the same two places in the page counted together
  LV.sum = (name, parts, R, eyes, o) => { for (const r of LV.find(parts, o).sort((p, q) => q.w - p.w)) { if (eyes && !LV.seen(r, eyes)) continue; let a = parts[r.a], b = parts[r.b]; if (a.at > b.at) { const t = a; a = b; b = t; } const same = a.c === b.c && a.surf === b.surf, k = [a.at, b.at, same ? 'same' : ''].join('|'); let q = R.get(k); if (!q) R.set(k, q = { k, same, n: 0, A: 0, mx: 0, ex: null }); q.n++; q.A += r.A; if (r.A > q.mx) { q.mx = r.A; q.ex = { name, A: +r.A.toFixed(4), gap: +(r.gap * 1000).toFixed(2), C: r3(r.C), n: r3(r.n), a: [a.c, a.surf, LV.size(a), a.at2], b: [b.c, b.surf, LV.size(b), b.at2] }; } } };
  // where one may stand and look from: twenty ways round at two distances and four heights, and all over each floor inside
  LV.eyes = (hw, hd, floors) => { const L = [], D = Math.hypot(hw, hd); for (const s of [3, 11]) for (const y of [1.7, 4.5, 9, 17]) for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 + 0.13; L.push([Math.cos(a) * (D + s), y, Math.sin(a) * (D + s)]); } for (const f of floors || []) for (const e of [1.72, 1.0, 2.4]) for (let x = -hw + 0.5; x <= hw - 0.5; x += 0.75) for (let z = -hd + 0.5; z <= hd - 0.5; z += 0.75) L.push([x, f + e, z]); return L; };
  LV.floors = h => [0.13, 3.0, 5.8, 8.6].slice(0, h.kind === 'house' ? h.fl : 1);
  // `per` houses of each kind there is in the world, from the smallest to the largest
  LV.kinds = per => { const M = new Map(); for (const c of realmstead.cities) for (const h of c.houses || []) { const k = [h.kind, h.fl, h.style, h.shop || '', h.hall ? 'hall' : '', h.rooms ? 'rooms' : '', h.wing ? 'wing' : '', h.bench ? 'bench' : ''].join(' ').replace(/ +/g, ' '); let L = M.get(k); if (!L) M.set(k, L = []); L.push(h); } const out = []; for (const [k, L] of M) { L.sort((a, b) => a.w * a.d - b.w * b.d); const n = Math.min(per, L.length), S = new Set(); for (let i = 0; i < n; i++) S.add(L[Math.round(i * (L.length - 1) / Math.max(1, n - 1))]); for (const h of S) out.push({ k, h }); } return out; };
  LV.house = h => { const L = []; E('houseParts')(h, new T.Matrix4(), LV.put(L), '#aa3333'); return L; };
  // what is seen first from point a toward point b: the nearest face that looks that way ({t: how far along, p, n, part}), or null
  LV.rays = (parts, cs) => {
    cs = cs || 1.5; const n = parts.reduce((k, p) => k + tri(p.g).length / 9, 0), V = new Float64Array(n * 9), Pt = new Int32Array(n), stamp = new Int32Array(n), cells = new Map(); let k = 0, turn = 0;
    parts.forEach((p, pi) => { const e = p.m.elements, t = tri(p.g), neg = p.m.determinant() < 0; for (let i = 0; i < t.length; i += 9) { const q = k * 9; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let j = 0; j < 3; j++) { const jj = neg ? 2 - j : j, X = t[i + jj * 3], Y = t[i + jj * 3 + 1], Z = t[i + jj * 3 + 2]; for (let a = 0; a < 3; a++) V[q + j * 3 + a] = e[a] * X + e[4 + a] * Y + e[8 + a] * Z + e[12 + a]; const x = V[q + j * 3], z = V[q + j * 3 + 2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      Pt[k] = pi; for (let a = Math.floor(x0 / cs); a <= Math.floor(x1 / cs); a++) for (let b = Math.floor(z0 / cs); b <= Math.floor(z1 / cs); b++) { const K = a * 100003 + b; let L = cells.get(K); if (!L) cells.set(K, L = []); L.push(k); } k++; } });
    return (a, b) => { const D = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; let best = null; turn++;
      for (let i = Math.floor(Math.min(a[0], b[0]) / cs); i <= Math.floor(Math.max(a[0], b[0]) / cs); i++) for (let j = Math.floor(Math.min(a[2], b[2]) / cs); j <= Math.floor(Math.max(a[2], b[2]) / cs); j++) for (const f of cells.get(i * 100003 + j) || []) {
        if (stamp[f] === turn) continue; stamp[f] = turn; const q = f * 9, ax = V[q + 3] - V[q], ay = V[q + 4] - V[q + 1], az = V[q + 5] - V[q + 2], bx = V[q + 6] - V[q], by = V[q + 7] - V[q + 1], bz = V[q + 8] - V[q + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, d = -(nx * D[0] + ny * D[1] + nz * D[2]); if (d <= 1e-12) continue;
        const sx = a[0] - V[q], sy = a[1] - V[q + 1], sz = a[2] - V[q + 2], t = (nx * sx + ny * sy + nz * sz) / d; if (t < 0 || t > 1 || (best && t >= best.t)) continue; const cx = sy * D[2] - sz * D[1], cy = sz * D[0] - sx * D[2], cz = sx * D[1] - sy * D[0], u = (bx * cx + by * cy + bz * cz) / d, v = -(ax * cx + ay * cy + az * cz) / d; if (u < -1e-9 || v < -1e-9 || u + v > 1 + 1e-9) continue;
        const l = Math.hypot(nx, ny, nz); best = { t, p: [a[0] + D[0] * t, a[1] + D[1] * t, a[2] + D[2] * t], n: [nx / l, ny / l, nz / l], part: parts[Pt[f]] }; }
      return best; };
  };
  // walk the player from a place through a list of points by the game's own steps; how near the last one came, the lowest and highest the feet were
  LV.walk = (from, pts, secs) => { const R = realmstead, P = R.player; Object.assign(P, { x: from[0], y: from[1], z: from[2], vx: 0, vy: 0, vz: 0, peakY: from[1], lpx: undefined, hp: 100, food: 100 }); R.step(3, 1 / 60); const o = { lo: P.y, hi: P.y, got: 0, near: 1e9 };
    for (const q of pts) { let ok = false; o.near = 1e9; R.keys.KeyW = true; for (let i = 0; i < (secs || 6) * 60 && !ok; i++) { R.cam.yaw = Math.atan2(q[0] - P.x, q[1] - P.z); R.step(1, 1 / 60); P.hp = 100; const d = Math.hypot(q[0] - P.x, q[1] - P.z); o.near = Math.min(o.near, d); o.lo = Math.min(o.lo, P.y); o.hi = Math.max(o.hi, P.y); ok = d < 0.3; } R.keys.KeyW = false; R.step(2, 1 / 60); if (!ok) break; o.got++; }
    o.at = r3([P.x, P.y, P.z]); o.near = +o.near.toFixed(2); o.lo = +o.lo.toFixed(2); o.hi = +o.hi.toFixed(2); return o; };
  LV.list = R => [...R.values()].sort((a, b) => (a.same - b.same) || b.A - a.A).map(q => (q.same ? 'same look ' : 'two looks ') + q.k.replace(/\|(same)?$/, '') + ' ' + q.n + ' times ' + q.A.toFixed(2) + ' m2 | ' + q.ex.name + ' at ' + q.ex.C + ' facing ' + q.ex.n + ' gap ' + q.ex.gap + ' mm | ' + q.ex.a.slice(0, 3).join(' ') + ' | ' + q.ex.b.slice(0, 3).join(' '));
};
