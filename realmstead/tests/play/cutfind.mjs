// The finder of things that cut into each other (tests/play/cuts.test.mjs), kept on a page as window.__CW. A thing (a house, a stall, a
// lamp, a shed ...) is an owner with all its parts' triangles where they stand in the world (CW.put, CW.city). CW.cross tells where the
// edges of one pass through the faces of the other; CW.world goes through every pair of near things in every town. CW.eye looks along a
// line at one thing: what it meets first, and whether it is met from behind, which is seen as a hole.
export const CUTS = () => {
  const E = __E, T = THREE, R = realmstead, CW = window.__CW = {}, gc = new Map(), r2 = v => +v.toFixed(2);
  const tri = g => { let q = gc.get(g); if (q) return q; const P = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : P.count, o = new Float64Array(n * 3); for (let i = 0; i < n; i++) { const k = ix ? ix[i] : i; o[i * 3] = P.getX(k); o[i * 3 + 1] = P.getY(k); o[i * 3 + 2] = P.getZ(k); } gc.set(g, o); return o; };
  const at = (x, y, z, ry) => E('TRS')(x, y, z, ry, 1, 1, 1), BX = () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  CW.own = (k, n, x, z) => ({ k, n, x, z, parts: [], bx: BX() });
  CW.put = o => (B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => {
    const m = new T.Matrix4().multiplyMatrices(B || new T.Matrix4(), E('TRS')(x, y, z, ry, sx, sy, sz, rx)), t = tri(g), e = m.elements, V = new Float64Array(t.length), bx = BX(), neg = m.determinant() < 0;
    for (let i = 0; i < t.length; i += 3) { const j = neg ? (i % 9 === 0 ? i + 6 : i % 9 === 6 ? i - 6 : i) : i; for (let a = 0; a < 3; a++) { const v = e[a] * t[i] + e[4 + a] * t[i + 1] + e[8 + a] * t[i + 2] + e[12 + a]; V[j + a] = v; if (v < bx[a]) bx[a] = v; if (v > bx[a + 3]) bx[a + 3] = v; } }
    const p = { V, bx, c: typeof col === 'string' ? col : String(col), surf: E('PSURF'), glass: E('PANE'), g, lp: [x, y, z], s: [sx, sy, sz], hid, what: E("typeof PWHAT!=='undefined'?PWHAT:''") }; o.parts.push(p);
    for (let a = 0; a < 3; a++) { o.bx[a] = Math.min(o.bx[a], bx[a]); o.bx[a + 3] = Math.max(o.bx[a + 3], bx[a + 3]); } return p; };
  CW.house = h => { const o = CW.own('house', [h.kind, h.fl, h.style, h.shop || ''].join(' '), h.x, h.z); o.h = h; E('houseParts')(h, at(h.x, h.y, h.z, h.ry), CW.put(o), '#aa3333'); return o; };
  CW.out = q => { const o = CW.own('out', q.t, q.x, q.z); o.o = q; E('outskirtParts')(q, at(q.x, R.groundAt(q.x, q.z), q.z, q.ry), CW.put(o), '#aa3333'); return o; };
  CW.city = c => { const L = []; for (const h of c.houses) L.push(CW.house(h)); E('townNamed')(c);
    for (const s of c.stalls) { const o = CW.own('stall', s.kind, s.x, s.z); E('stallParts')(s, at(s.x, s.y, s.z, s.ry), CW.put(o)); L.push(o); }
    if (c.well) { const o = CW.own('well', '', c.well.x, c.well.z); E('wellParts')(at(c.well.x, c.well.y, c.well.z, 0), CW.put(o)); L.push(o); }
    for (const q of c.outsk || []) L.push(CW.out(q));
    for (const d of c.decor || []) if (d.k === 'lamp') { const o = CW.own('lamp', '', d.x, d.z), h = E('hash2')(Math.round(d.x * 5), Math.round(d.z * 5), 77); E('lampParts')(at(d.x, R.groundAt(d.x, d.z), d.z, E('lampAng')(c, d, h * 6.28)), CW.put(o), []); L.push(o); }
    // (a town's wall by its parts, each an owner of its own, so that what is near is found quickly)
    const W = CW.own('wall', '', c.x, c.z); E('wallParts')(c, CW.put(W), '#aa3333', at); for (const p of W.parts) L.push({ k: 'wall', n: '', x: (p.bx[0] + p.bx[3]) / 2, z: (p.bx[2] + p.bx[5]) / 2, parts: [p], bx: p.bx });
    return L.filter(o => o.parts.length); };
  const seg = (A, i, j, B, k, out) => {   // does the edge i-j of A cross triangle k of B?
    const ax = A[i], ay = A[i + 1], az = A[i + 2], dx = A[j] - ax, dy = A[j + 1] - ay, dz = A[j + 2] - az, x0 = B[k], y0 = B[k + 1], z0 = B[k + 2], e1x = B[k + 3] - x0, e1y = B[k + 4] - y0, e1z = B[k + 5] - z0, e2x = B[k + 6] - x0, e2y = B[k + 7] - y0, e2z = B[k + 8] - z0;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) return; const f = 1 / det, sx = ax - x0, sy = ay - y0, sz = az - z0, u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) return;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) return; const t = f * (e2x * qx + e2y * qy + e2z * qz); if (t <= 0 || t >= 1) return; out.push([ax + dx * t, ay + dy * t, az + dz * t]); };
  const meet = (a, b) => [0, 1, 2].every(i => a[i] <= b[i + 3] && a[i + 3] >= b[i]);
  // where two parts cross: how long the cut is, and its middle
  CW.parts = (p, q) => { if (!meet(p.bx, q.bx)) return null; const lo = [0, 1, 2].map(i => Math.max(p.bx[i], q.bx[i]) - 1e-6), hi = [0, 1, 2].map(i => Math.min(p.bx[i + 3], q.bx[i + 3]) + 1e-6);
    const near = V => { const r = []; for (let k = 0; k < V.length; k += 9) { let ok = true; for (let i = 0; i < 3 && ok; i++) if (Math.min(V[k + i], V[k + 3 + i], V[k + 6 + i]) > hi[i] || Math.max(V[k + i], V[k + 3 + i], V[k + 6 + i]) < lo[i]) ok = false; if (ok) r.push(k); } return r; };
    const X = near(p.V), Y = near(q.V), out = []; if (X.length * Y.length > 400000) return null;
    for (const i of X) for (const j of Y) { for (const [s, t] of [[0, 3], [3, 6], [6, 0]]) { seg(p.V, i + s, i + t, q.V, j, out); seg(q.V, j + s, j + t, p.V, i, out); } if (out.length > 400) break; }
    if (!out.length) return null; const bb = BX(); for (const o of out) for (let i = 0; i < 3; i++) { bb[i] = Math.min(bb[i], o[i]); bb[i + 3] = Math.max(bb[i + 3], o[i]); }
    return { len: Math.hypot(bb[3] - bb[0], bb[4] - bb[1], bb[5] - bb[2]), at: [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2, (bb[2] + bb[5]) / 2] }; };
  CW.cross = (a, b) => { if (!meet(a.bx, b.bx)) return null; const A = a.parts.filter(p => meet(p.bx, b.bx)), B = b.parts.filter(p => meet(p.bx, a.bx)); let r = null; for (const p of A) for (const q of B) { const c = CW.parts(p, q); if (c && (!r || c.len > r.len)) r = Object.assign(c, { p, q }); } return r; };
  // every two things of a town that cut into each other
  CW.pairs = L => { const G = new Map(), cs = 12, out = [], seen = new Set(); L.forEach((o, i) => { for (let a = Math.floor(o.bx[0] / cs); a <= Math.floor(o.bx[3] / cs); a++) for (let b = Math.floor(o.bx[2] / cs); b <= Math.floor(o.bx[5] / cs); b++) { const k = a * 100003 + b; let l = G.get(k); if (!l) G.set(k, l = []); l.push(i); } });
    for (const l of G.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = Math.min(l[i], l[j]), b = Math.max(l[i], l[j]), k = a * 1e6 + b; if (seen.has(k)) continue; seen.add(k); if (L[a].k === 'wall' && L[b].k === 'wall') continue; const r = CW.cross(L[a], L[b]); if (r) out.push({ A: L[a], B: L[b], r }); } return out; };
  CW.world = () => { const out = []; for (const c of R.cities) out.push(...CW.pairs(CW.city(c))); return out; };
  CW.name = o => o.k + (o.n ? ' ' + o.n : '') + ' (' + r2(o.x) + ',' + r2(o.z) + ')';
  CW.say = w => CW.name(w.A) + ' x ' + CW.name(w.B) + ': ' + r2(w.r.len) + ' m at ' + w.r.at.map(r2).join(',') + ' [' + w.r.p.c + ' ' + (w.r.p.surf || '') + ' x ' + w.r.q.c + ' ' + (w.r.q.surf || '') + ']';
  // what an eye at a, looking to b and on, meets first of a thing: { t, back: met from behind, p }
  CW.eye = (o, a, b) => { const d = [0, 1, 2].map(i => b[i] - a[i]); let best = null; const lo = [0, 0, 0], inv = d.map(v => 1 / (Math.abs(v) < 1e-9 ? 1e-9 : v));
    for (const p of o.parts) { if (p.glass) continue; let t0 = 0, t1 = best ? best.t : 1e9; for (let i = 0; i < 3 && t0 <= t1; i++) { let u = (p.bx[i] - 1e-6 - a[i]) * inv[i], v = (p.bx[i + 3] + 1e-6 - a[i]) * inv[i]; if (u > v) { const w = u; u = v; v = w; } if (u > t0) t0 = u; if (v < t1) t1 = v; } if (t0 > t1) continue;
      const V = p.V; for (let q = 0; q < V.length; q += 9) { const ax = V[q + 3] - V[q], ay = V[q + 4] - V[q + 1], az = V[q + 5] - V[q + 2], bx = V[q + 6] - V[q], by = V[q + 7] - V[q + 1], bz = V[q + 8] - V[q + 2], px = d[1] * bz - d[2] * by, py = d[2] * bx - d[0] * bz, pz = d[0] * by - d[1] * bx, det = ax * px + ay * py + az * pz; if (Math.abs(det) < 1e-12) continue;
        const f = 1 / det, sx = a[0] - V[q], sy = a[1] - V[q + 1], sz = a[2] - V[q + 2], u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < 0 || u + v > 1) continue; const t = f * (bx * qx + by * qy + bz * qz); if (t > 1e-6 && (!best || t < best.t - 1e-7 || (best.back && det > 0 && t < best.t + 1e-7))) best = { t, back: det < 0, p }; } }
    return best; };
  // a home's own frame, and back
  CW.loc = (h, x, z) => { const c = Math.cos(h.ry), s = Math.sin(h.ry), dx = x - h.x, dz = z - h.z; return [dx * c - dz * s, dx * s + dz * c]; };
  CW.wor = (h, x, y, z) => { const c = Math.cos(h.ry), s = Math.sin(h.ry); return [h.x + x * c + z * s, h.y + y, h.z - x * s + z * c]; };
  CW.eaves = h => h.fl >= 4 ? 11.4 : h.fl === 3 ? 8.6 : h.fl === 2 ? 5.8 : 3.0;
  CW.homes = () => R.cities.flatMap(c => c.houses.filter(h => h.kind === 'house'));
};
