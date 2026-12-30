// Taverns as a check needs them (tests/play/tavern.test.mjs, inns.test.mjs): `await page.evaluate(TAV)` after furnhelp's HELP and cutfind's CUTS
// gives the page window.__T: the towns' taverns (T.all), one of any size (T.fake, T.sizes), the places in it (T.st), standing and walking there
// (T.stand, T.walk, T.go), how someone sits (T.sits, T.wrong), what you are offered (T.acts, T.act).
export const TAV = () => {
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
  // (edits204: of someone dressed the body as the artist made it, in its plain shape for the distance, not the skirts and capes a figure may wear, which lie over a seat's edge)
  { const mk = who => { const B = E('PEOPLE').bodies[who], e = E('CROWD').set[who], L = e.L[1], S = L.S, q0 = B.w && far()[who][0], g = q0 ? B.geo : L.g, of = q0 ? E('pplB64')(q0.v, Uint16Array) : null, N = q0 ? q0.n : g.attributes.position.count,
        P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, c = S.clip.Sitting_Idle_Loop, row = c.s + 12, D = S.data, nb = S.nb, v = new Float32Array(N * 3);
      for (let n = 0; n < N; n++) { const i = of ? of[n] : n, p = [P.getX(i), P.getY(i), P.getZ(i)], q = [0, 0, 0]; let w = 0; for (let k = 0; k < 4; k++) { const ws = [W.getX(i), W.getY(i), W.getZ(i), W.getW(i)][k]; if (!ws) continue; const o = (row * nb + [I.getX(i), I.getY(i), I.getZ(i), I.getW(i)][k]) * 12; w += ws; for (let j = 0; j < 3; j++) q[j] += ws * (D[o + j * 4] * p[0] + D[o + j * 4 + 1] * p[1] + D[o + j * 4 + 2] * p[2] + D[o + j * 4 + 3]); } for (let j = 0; j < 3; j++) v[n * 3 + j] = q[j] / w; }
      return { v, ix: q0 ? E('pplB64')(q0.x, Uint16Array) : g.index.array }; }, made = {};
    let shapes = null; const far = () => { if (!shapes) { const r = new XMLHttpRequest(); r.open('GET', 'art/crowd.json', false); r.send(); shapes = JSON.parse(r.responseText); } return shapes; };
    T.body = who => made[who] || (made[who] = mk(who)); }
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
};
