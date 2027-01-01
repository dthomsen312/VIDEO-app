// Posts, poles and the standards of lamps (edits230). The owner, 31 December: "I want you to give more texture to the wood posts that are around the map. All the
// wood just looks like regular brown sticks poking out of the ground, super straight, like street lamps and lanterns." A lamp in the street stood on a turned iron
// column of 1880, a lamp by a fire on a cylinder with the lantern set on its top, a flag on another cylinder, and every post of every fence was one and the same.
// Everything here is measured on what the game draws: the town's parts are heard as its mesh is made, a fire's are cut across as they stand in the world.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/posts.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openOwn } from './ownhelp.mjs';

const J = v => JSON.stringify(v).slice(0, 900);
let browser, page, errors, ev;

before(async () => {
  ({ browser, page, errors, ev } = await openOwn());
  await ev(() => {
    const R = realmstead, E = __E, G = window.__G = {}, V = new THREE.Vector3();
    // the triangles of a part {g, m} as they lie in the world: nine numbers each
    G.tris = p => { if (p._t) return p._t; const A = p.g.attributes.position, I = p.g.index, n = I ? I.count : A.count, T = new Float64Array(n * 3); for (let i = 0; i < n; i++) { V.fromBufferAttribute(A, I ? I.getX(i) : i).applyMatrix4(p.m); T[i * 3] = V.x; T[i * 3 + 1] = V.y; T[i * 3 + 2] = V.z; } return p._t = T; };
    // cut across at height Y, or, for a piece that lies, at a place along its way: where the cut's middle is and how far its edge from there, all the way round
    G.cut = (T, Y, ax = 1) => { const S = [], [a, b] = ax === 1 ? [0, 2] : ax === 2 ? [0, 1] : [2, 1]; for (let i = 0; i < T.length; i += 9) { const q = []; for (let k = 0; k < 3; k++) { const u = i + k * 3, v = i + (k + 1) % 3 * 3, d = T[u + ax] - Y, e = T[v + ax] - Y; if ((d < 0) !== (e < 0)) { const f = d / (d - e); q.push(T[u + a] + (T[v + a] - T[u + a]) * f, T[u + b] + (T[v + b] - T[u + b]) * f); } } if (q.length === 4) S.push(q); }
      if (S.length < 3) return null; let l = 0, x = 0, z = 0; for (const q of S) { const d = Math.hypot(q[2] - q[0], q[3] - q[1]); l += d; x += d * (q[0] + q[2]) / 2; z += d * (q[1] + q[3]) / 2; } x /= l; z /= l;
      const r = []; for (let i = 0; i < 36; i++) { const t = i / 36 * Math.PI * 2 + 0.01, c = Math.cos(t), s = Math.sin(t); let m = 0; for (const q of S) { const ex = q[2] - q[0], ez = q[3] - q[1], D = c * ez - s * ex; if (Math.abs(D) < 1e-12) continue; const px = q[0] - x, pz = q[1] - z, w = (px * ez - pz * ex) / D, f = (px * s - pz * c) / D; if (w > 0 && f >= -1e-9 && f <= 1 + 1e-9) m = Math.max(m, w); } r.push(m); } return { x, z, r, m: r.reduce((a, b) => a + b, 0) / 36 }; };
    // what a stick looks like between two heights: how far its middle strays from the straight line, how much thinner it ends, how its outline changes on the way, how far that is from a circle
    G.look = (T, y0, y1, ax = 1) => { const C = []; for (let i = 0; i <= 10; i++) { const c = G.cut(T, y0 + (y1 - y0) * i / 10, ax); if (c) C.push(c); } if (C.length < 8) return null; const A = C[0], Z = C[C.length - 1]; let bend = 0, turn = 0, ring = 0;
      C.forEach((c, i) => { const f = i / (C.length - 1); bend = Math.max(bend, Math.hypot(c.x - A.x - (Z.x - A.x) * f, c.z - A.z - (Z.z - A.z) * f)); if (i) turn = Math.max(turn, c.r.reduce((s, r, k) => s + Math.abs(r / c.m - A.r[k] / A.m), 0) / 36); ring = Math.max(ring, (Math.max(...c.r) - Math.min(...c.r)) / c.m); });
      return { bend: +bend.toFixed(4), thin: +((A.m + C[1].m + C[2].m) / (Z.m + C[C.length - 2].m + C[C.length - 3].m)).toFixed(3), turn: +turn.toFixed(4), ring: +ring.toFixed(3), lean: +(Math.atan2(Math.hypot(Z.x - A.x, Z.z - A.z), y1 - y0) * 57.3).toFixed(2), m: C.map(c => +c.m.toFixed(4)) }; };
    G.box = T => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < T.length; i++) { const k = i % 3; b[k] = Math.min(b[k], T[i]); b[k + 3] = Math.max(b[k + 3], T[i]); } return b; };
    // the town made again, and what is handed over for each of its lamps and fences listened to
    G.hear = c => { if (c._heard) return c._heard; const H = window.__H = { lamps: [], fences: [] };
      E(`(()=>{ const A=lampParts, Y=yardParts, tap=(put,L)=>function(B,g,x,y,z,ry,sx,sy,sz,c,hid,rx){ const m=TRS(x,y,z,ry||0,sx,sy,sz,rx||0); if(B) m.premultiply(B); L.push({g,m,c,surf:PSURF,near:!!(g.userData.near||g.userData.mid)}); return put.apply(this,arguments); }; window.__undo=()=>{ lampParts=A; yardParts=Y; };
        lampParts=function(B,put){ const L=[], q=[].slice.call(arguments), e=B.elements; q[1]=tap(put,L); __H.lamps.push({x:e[12],y:e[13],z:e[14],ax:e[0],az:e[2],L}); return A.apply(this,q); };
        yardParts=function(o,B,put){ if(o.t!=='fence') return Y.apply(this,arguments); const L=[], q=[].slice.call(arguments); q[2]=tap(put,L); __H.fences.push({o,L}); return Y.apply(this,q); }; })()`);
      try { E('townNow')(c); } finally { __undo(); } return c._heard = H; };
    // the part of a lamp that stands in the ground and bears the rest
    // the post itself: of what stands from the ground to over one's head the piece with the most to it (seen from far off there may be a plainer one)
    G.stand = q => q.L.map(p => ({ p, b: G.box(G.tris(p)), n: G.tris(p).length })).filter(o => o.b[1] < q.y + 0.45 && o.b[4] > q.y + 2).sort((a, b) => b.n - a.n)[0];
    G.ground = (x, z, r) => { let lo = 1e9; for (let i = 0; i < 8; i++) lo = Math.min(lo, R.groundAt(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r)); return Math.min(lo, R.groundAt(x, z)); };
    // everything a thing of the world draws near a place, as one heap of triangles
    G.near = (grp, x, z, r, body) => { const out = []; grp.updateMatrixWorld(true); grp.traverse(m => { if (!m.isMesh || !m.geometry.attributes.position || (body && !m.castShadow) || m.isInstancedMesh) return; const T = G.tris({ g: m.geometry, m: m.matrixWorld }); for (let i = 0; i < T.length; i += 9) { let ok = true; for (let k = 0; k < 9 && ok; k += 3) ok = Math.hypot(T[i + k] - x, T[i + k + 2] - z) < r; if (ok) for (let k = 0; k < 9; k++) out.push(T[i + k]); } }); return out; };
    G.towns = R.cities.filter(c => (c.decor || []).filter(d => d.k === 'lamp').length > 11 && c.R < 90).slice(0, 3);
    G.tier = n => { const t = window.__fire; if (t.tier !== n || t.builtTier !== n) { t.tier = n; E('buildTowerMesh')(t); } return t; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('a street lamp stands on a post that grew: its line bends, it thins upward, its outline changes on the way and is no circle', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, out = []; for (const c of G.towns) for (const q of G.hear(c).lamps) { const s = G.stand(q); if (!s) { out.push(null); continue; } const T = G.tris(s.p), l = G.look(T, q.y + 0.3, q.y + 2.1); out.push(l && Object.assign(l, { surf: s.p.surf, m: undefined })); } return out; });
  console.log('# lamps', r.length, J(r.slice(0, 3))); assert.ok(r.length > 30, 'lamps heard: ' + r.length); const bad = f => r.filter(q => !q || f(q));
  assert.equal(bad(q => !(q.surf >= 2 && q.surf < 2.5)).length, 0, 'not of wood: ' + J(r[0]));
  assert.equal(bad(q => q.bend < 0.008).length, 0, 'as straight as a rule: ' + J(bad(q => q.bend < 0.008)));
  assert.equal(bad(q => q.thin < 1.08 || q.thin > 1.9).length, 0, 'the same thickness from foot to head: ' + J(bad(q => q.thin < 1.08 || q.thin > 1.9)));
  assert.equal(bad(q => q.turn < 0.008 || q.ring < 0.14).length, 0, 'an outline of the lathe: ' + J(bad(q => q.turn < 0.008 || q.ring < 0.14)));
  assert.equal(bad(q => q.lean > 3.6).length, 0, 'it falls over: ' + J(bad(q => q.lean > 3.6)));
});

test('no two neighbours are alike: lamps along a street, posts along a fence, rails one over the other', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, out = { lamps: 0, twins: 0, posts: 0, pt: 0, shapes: 0, rails: 0, rt: 0 }, same = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.0015);
    for (const c of G.towns) { const L = G.hear(c).lamps.map(q => { const s = G.stand(q), l = s && G.look(G.tris(s.p), q.y + 0.4, q.y + 2.5); return { x: q.x, z: q.z, s: l ? [...l.m, s.b[4] - q.y] : [] }; }); for (const a of L) { const b = L.filter(o => o !== a).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; out.lamps++; if (same(a.s, b.s)) out.twins++; } }
    // a fence: its upright parts are its posts, the lying ones its rails
    const F = G.hear(G.towns[0]).fences, P = [], K = new Set(); for (const f of F) { const R2 = []; for (const p of f.L) { const b = G.box(G.tris(p)); if (b[4] - b[1] > 1.1 && Math.max(b[3] - b[0], b[5] - b[2]) < 0.6) { const l = G.look(G.tris(p), b[1] + 0.45, b[4] - 0.12); if (l) { P.push({ x: (b[0] + b[3]) / 2, z: (b[2] + b[5]) / 2, s: [...l.m, b[4] - b[1]] }); K.add(l.m.map(v => Math.round(v * 500)).join()); } } else if (!p.near) R2.push(p.g); } if (R2.length > 1) { out.rails++; if (R2[0] === R2[1]) out.rt++; } }
    for (const a of P) { const b = P.filter(o => o !== a).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; if (!b) continue; out.posts++; if (same(a.s, b.s)) out.pt++; } out.shapes = K.size; return out; });
  console.log('# neighbours', J(r)); assert.equal(r.twins, 0, 'lamps like the one beside them: ' + J(r)); assert.ok(r.posts > 100 && r.shapes >= 6, 'posts of a fence cut to one pattern: ' + J(r));
  assert.ok(r.pt < r.posts * 0.04, 'posts like the one beside them: ' + J(r)); assert.ok(r.rt === 0, 'two rails of one shape in a bay: ' + J(r));
});

test('a fence is riven: a post thins, leans and has no turned outline, a rail bends and shows its cut end', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, out = { posts: [], rails: [] }; for (const f of G.hear(G.towns[0]).fences.slice(0, 60)) for (const p of f.L) { if (p.near) continue; const T = G.tris(p), b = G.box(T); if (b[4] - b[1] > 1.1 && Math.max(b[3] - b[0], b[5] - b[2]) < 0.6) { const l = G.look(T, b[1] + 0.45, b[4] - 0.14), g = G.ground((b[0] + b[3]) / 2, (b[2] + b[5]) / 2, 0.08); if (l) out.posts.push([l.bend, l.ring, l.turn, +(g - b[1]).toFixed(2)]); }
      else { const I = p.g.index, n = (I ? I.count : p.g.attributes.position.count) / 3, A = p.g.attributes.position; let far = 0; for (let i = 0; i < A.count; i++) far = Math.max(far, A.getZ(i)); let end = 0; for (let i = 0; i < n; i++) if ([0, 1, 2].every(k => A.getZ(I ? I.getX(i * 3 + k) : i * 3 + k) > far - 0.02)) end++; const L = { g: p.g, m: new THREE.Matrix4() }, l = G.look(G.tris(L), 0.06, 0.94, 2); out.rails.push([l ? l.bend : 0, end, l ? l.turn : 0]); } } return out; });
  console.log('# fence', J([r.posts.slice(0, 4), r.rails.slice(0, 4)])); assert.ok(r.posts.length > 20 && r.rails.length > 40, J([r.posts.length, r.rails.length]));
  assert.ok(r.posts.every(p => p[1] > 0.22), 'a post as round as if turned: ' + J(r.posts.filter(p => !(p[1] > 0.2)).slice(0, 4))); assert.ok(r.posts.every(p => p[3] >= 0.33), 'a foot too near the top of the ground: ' + J(r.posts.filter(p => p[3] < 0.33).slice(0, 4)));
  assert.ok(r.posts.every(p => p[0] > 0.0015 && p[2] > 0.004), 'a post straight as a rod: ' + J(r.posts.filter(p => !(p[0] > 0.0015 && p[2] > 0.004)).slice(0, 4)));
  assert.ok(r.rails.every(p => p[0] > 0.004 && p[2] > 0.01), 'a rail with one outline from end to end: ' + J(r.rails.filter(p => !(p[0] > 0.004 && p[2] > 0.01)).slice(0, 4))); assert.ok(r.rails.every(p => p[1] >= 3), 'rails open at their ends: ' + J(r.rails.filter(p => p[1] < 3).slice(0, 4)));
});

test('every foot is at least a third of a metre in the ground, on a slope too, and stones are rammed round it', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, out = []; for (const c of G.towns) for (const q of G.hear(c).lamps) { const s = G.stand(q); if (!s) { out.push([0, 0, 0]); continue; } const lo = G.ground(q.x, q.z, 0.15), st = q.L.filter(p => p !== s.p && !(p.surf >= 2 && p.surf < 3)).map(p => G.box(G.tris(p))).filter(b => b[1] < lo && b[4] > q.y + 0.03 && b[4] < q.y + 0.4 && Math.hypot((b[0] + b[3]) / 2 - q.x, (b[2] + b[5]) / 2 - q.z) < 0.3); out.push([+(lo - s.b[1]).toFixed(2), st.length, +(Math.max(0, ...st.map(b => Math.max(b[3] - b[0], b[5] - b[2])))).toFixed(2)]); } return out; });
  console.log('# feet', J(r.slice(0, 6))); assert.ok(r.every(q => q[0] >= 0.35), 'feet that stand on the ground, not in it: ' + J(r.filter(q => !(q[0] >= 0.35)).slice(0, 6))); assert.ok(r.every(q => q[1] >= 1 && q[2] > 0.3), 'nothing rammed round it: ' + J(r.filter(q => !(q[1] >= 1 && q[2] > 0.3)).slice(0, 5)));
});

test('a lantern hangs plumb on its hook under an arm that a brace carries, clear of its post, and its light is where its glass is: in a street and by a fire', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, E = __E, out = { town: [], fire: [] };
    for (const c of G.towns.slice(0, 2)) for (const q of G.hear(c).lamps) { const f = q.L.find(p => p.g === E('lampShape')('street')); if (!f) { out.town.push([9, 9, 0]); continue; } const e = f.m.elements, x = e[12], z = e[14], top = e[13] + 0.426; let lo = 1e9; for (const p of q.L) { if (p === f || p.surf >= 20) continue; const T = G.tris(p); for (let i = 0; i < T.length; i += 3) if (Math.hypot(T[i] - x, T[i + 2] - z) < 0.05 && T[i + 1] > e[13] + 0.3) lo = Math.min(lo, T[i + 1]); }
      // the timber over it; and out from the post toward it, whether one meets two timbers with air between them, the arm and its brace (a forked tree has the one limb)
      let over = 1e9; const W = q.L.filter(p => p.surf >= 2 && p.surf < 2.5 && G.box(G.tris(p))[4] > q.y + 3 && G.tris(p).length > 1300), U = [0.1, 0.14, 0.18, 0.22, 0.26, 0.3, 0.34], Y = U.map(() => []);
      for (const p of W) { const T = G.tris(p); for (let i = 0; i < T.length; i += 9) { const u = [0, 3, 6].map(k => (T[i + k] - q.x) * q.ax + (T[i + k + 2] - q.z) * q.az), y = [1, 4, 7].map(k => T[i + k]);
        U.forEach((v, j) => { const c = [0, 1, 2].filter(k => (u[k] < v) !== (u[(k + 1) % 3] < v)).map(k => { const m = (k + 1) % 3; return y[k] + (y[m] - y[k]) * (v - u[k]) / (u[m] - u[k]); }); if (c.length === 2 && Math.min(...c) > q.y + 2.4) Y[j].push([Math.min(...c), Math.max(...c)]); });
        if (Math.min(...u) < 0.56 && Math.max(...u) > 0.56) over = Math.min(over, Math.min(...y) - top); } }
      const n = Math.max(...Y.map(L => { L.sort((a, b) => a[0] - b[0]); let n = 0, end = -1e9; for (const [a, b] of L) { if (a > end + 0.02) n++; end = Math.max(end, b); } return n; }));
      out.town.push([+Math.hypot(e[4], e[6]).toFixed(3), +(lo - top).toFixed(3), n, +over.toFixed(3)]); }
    for (const n of [2, 3]) { const t = G.tier(n), glass = []; t.group.updateMatrixWorld(true); t.group.traverse(m => { if (m.isMesh && m.material === E('streetLampMat')) { const T = G.tris({ g: m.geometry, m: m.matrixWorld }); for (let i = 0; i < T.length; i += 72) { let s = [0, 0, 0]; for (let k = 0; k < 72; k++) s[k % 3] += T[i + k] / 24; glass.push(s); } } });
      for (const l of t.lamps) { const y = l.ly + 2.39, d = Math.min(...glass.map(g => Math.hypot(g[0] - l.x, g[1] - y, g[2] - l.z))), T = G.near(t.group, l.x, l.z, 0.9, true); let under = 0, wood = 0; for (let i = 0; i < T.length; i += 3) { const q = Math.hypot(T[i] - l.x, T[i + 2] - l.z); if (T[i + 1] < y - 0.35 && T[i + 1] > t.y + 0.6 && q < 0.2) under++; if (T[i + 1] > y && q > 0.25) wood++; } out.fire.push([n, +d.toFixed(3), under, wood]); } }
    return out; });
  console.log('# hangs', J(r.town.slice(0, 4)), J(r.fire)); assert.ok(r.town.length > 20 && r.town.every(q => q[0] < 0.01 && Math.abs(q[1]) < 0.07), 'a lantern off its hook: ' + J(r.town.filter(q => !(q[0] < 0.01 && Math.abs(q[1]) < 0.07)).slice(0, 5)));
  assert.ok(r.town.every(q => q[2] >= 1 && q[3] > 0.04 && q[3] < 0.4), 'no arm of wood over it: ' + J(r.town.filter(q => !(q[2] >= 1 && q[3] > 0.04 && q[3] < 0.4)).slice(0, 5))); assert.ok(r.town.filter(q => q[2] >= 2).length > r.town.length * 0.55, 'arms without a brace: ' + J(r.town.map(q => q[2]))); assert.ok(r.fire.length >= 5 && r.fire.every(q => q[1] < 0.06), 'light beside the glass: ' + J(r.fire)); assert.ok(r.fire.every(q => q[2] === 0 && q[3] > 0), 'a lantern set on the top of its post: ' + J(r.fire));
});

test('the wood is seen to be wood: cracks run along it, much of it is still in its bark, and one post is not coloured as the next', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, out = { lamps: [], posts: [] }, kinds = g => { const w = g.userData.wd, k = new Set(); if (w) for (const v of w.s) if (v > 1.9 && v < 2.5) k.add(Math.floor((Math.round((v - 2) * 32768)) / 4096)); return [...k].sort().join(''); };
    for (const c of G.towns.slice(0, 2)) { const Q = G.hear(c); for (const q of Q.lamps) { const b = q.L.filter(p => p.surf >= 2 && p.surf < 2.5 && G.tris(p).length > 1300); out.lamps.push([b.map(p => kinds(p.g)).join(','), b[0] ? String(b[0].c) : '']); }
      for (const f of Q.fences) for (const p of f.L) { if (p.near) continue; const b = G.box(G.tris(p)); if (b[4] - b[1] > 1.1 && Math.max(b[3] - b[0], b[5] - b[2]) < 0.6) out.posts.push([kinds(p.g), String(p.c)]); } }
    return out; });
  // (0 split along a seam: a crack; 1 whole; 2 bark; 3 a sawn end)
  const has = (L, k) => L.filter(q => q[0].includes(k)).length / Math.max(1, L.length), cols = L => new Set(L.map(q => q[1])).size;
  console.log('# skins', J({ lamps: r.lamps.length, crack: has(r.lamps, '0'), bark: has(r.lamps, '2'), cols: cols(r.lamps), posts: r.posts.length, pcrack: has(r.posts, '0'), pbark: has(r.posts, '2'), pcols: cols(r.posts) }));
  // (the two forked ones stand in their bark as far as the fork: no crack is seen there)
  assert.ok(r.lamps.length > 20 && r.lamps.every(q => /[02]/.test(q[0])) && has(r.lamps, '0') > 0.5 && has(r.lamps, '2') > 0.4 && cols(r.lamps) >= 3, 'lamp posts without a crack or a scrap of bark: ' + J(r.lamps.slice(0, 6)));
  assert.ok(r.posts.length > 40 && has(r.posts, '0') > 0.6 && has(r.posts, '2') > 0.3 && cols(r.posts) >= 3, 'fence posts without a crack or a scrap of bark: ' + J(r.posts.slice(0, 6)));
});

test('a flag flies from a spar: thinner to its head, not quite straight, its foot held in the ground, and the cloth at the pole', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, R = realmstead, out = []; for (const n of [1, 2, 3, 4]) { const t = G.tier(n); t.flagDefs.forEach((d, k) => { const x = t.x + d.x, z = t.z + d.z, T = G.near(t.group, x, z, 0.3, true), b = G.box(T), g = R.groundAt(x, z), l = G.look(T, g + 1.4, t.y + d.y); const c = G.cut(T, t.y + d.y); out.push({ n, k, h: +(b[4] - g).toFixed(2), low: +(G.ground(x, z, 0.1) - b[1]).toFixed(2), off: c ? +Math.hypot(c.x - x, c.z - z).toFixed(3) : 9, ...(l || {}), m: l && [l.m[0], l.m[10]] }); }); } return out; });
  console.log('# poles', J(r)); assert.ok(r.length >= 9); assert.ok(r.every(q => q.thin >= 1.22), 'no thinner at its head: ' + J(r.filter(q => !(q.thin >= 1.22)).slice(0, 3))); assert.ok(r.every(q => q.bend >= 0.006 && q.bend < 0.09), 'straight as a pipe: ' + J(r.filter(q => !(q.bend >= 0.006 && q.bend < 0.09)).slice(0, 3)));
  assert.ok(r.every(q => q.low >= 0.35), 'a pole set on the ground: ' + J(r.filter(q => !(q.low >= 0.35)).slice(0, 3))); assert.ok(r.every(q => q.off < 0.03), 'cloth in the air beside its pole: ' + J(r.filter(q => !(q.off < 0.03)).slice(0, 3)));
});

test('the finger posts on the roads and the post of a hanging sign are hewn, not turned', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, R = realmstead, E = __E, out = { road: [], sign: [] }, grp = new THREE.Group(), s = R.spawn; for (let i = 0; i < 8; i++) { const x = s.x + i * 7.3, z = s.z - i * 5.1; E('signMake')(grp, x, R.groundAt(x, z), z, [{ text: 'Oakford', hx: 1, hz: 0 }, { text: 'Mill End', hx: 0.6, hz: 0.8 }]); } const L = grp.children.filter(m => m.isMesh && m.castShadow); for (const m of L) { m.updateMatrixWorld(true); const x = m.position.x, z = m.position.z, T = G.near(m, x, z, 0.2, true), l = G.look(T, m.position.y + 0.3, m.position.y + 1.05), b = G.box(T); out.road.push(l && [l.bend, l.turn, l.ring, +(G.ground(x, z, 0.1) - b[1]).toFixed(2)]); }
    for (const h of [2.8, 3.2, 3.6]) { const Q = E('signPost')(h, 0.3).filter(q => q[2] >= 2 && q[2] < 2.5 && !q[0].userData.near), T = [].concat(...Q.map(q => [...G.tris({ g: q[0], m: new THREE.Matrix4() })])); const l = G.look(T, 0.3, h - 0.9); out.sign.push(l && [l.bend, l.turn, l.ring]); } return out; });
  console.log('# signs', J(r)); assert.ok(r.road.length >= 5 && r.road.every(q => q && q[1] > 0.006 && q[2] > 0.14 && q[3] >= 0.35), 'on the roads: ' + J(r.road)); assert.ok(r.sign.every(q => q && q[0] > 0.004 && q[1] > 0.006), 'before a shop: ' + J(r.sign));
});

test('what stalls, boards, racks and yards stand on is worked by hand too: cracked or in its bark, and neither ruled nor turned', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, E = __E, I = new THREE.Matrix4(), out = []; // [its name, where one of its uprights stands, between which heights]
    for (const [n, x, z, a, b] of [['SQ.stall', 1, 0.5, 0.3, 1.6], ['SQ.board', 1.13, 0, 0.2, 1.9], ['SQ.rail', 0.98, -0.36, 0.1, 0.95], ['WELLG.frame', 0.95, 0, 1, 2.1], ['YD.tiltpost', 0, 0, 0.1, 1.2], ['YD.lych', 1.03, 0, 0.2, 1.4], ['YD.rack', 0.9, 0, 0.2, 1.3], ['YD.quint', 0, 0, 0.95, 2], ['YD.dumwood', 0, 0, 0.7, 1.4], ['YD.crow', 0, 0, 0.1, 1.4], ['YD.bannerpole', 0, 0, 0.3, 4.5], ['YD.maypole', 0, 0, 0.3, 6.4], ['YD27.post', 0, 0, 0.2, 1.7]]) {
      const g = E(n)(), T = G.tris({ g, m: I }), S = []; for (let i = 0; i < T.length; i += 9) { let ok = true; for (let k = 0; k < 9; k += 3) if (Math.abs(T[i + k] - x) > 0.16 || Math.abs(T[i + k + 2] - z) > 0.16) ok = false; if (ok) S.push(...T.slice(i, i + 9)); }
      const w = g.userData.wd, K = new Set(); if (w) for (const v of w.s) K.add(Math.floor(Math.round((v - 2) * 32768) / 4096)); const l = G.look(S, a, b); out.push([n, l ? l.bend : 0, l ? l.turn : 0, K.has(0) || K.has(2)]); }
    return out; });
  console.log('# frames', J(r)); assert.ok(r.every(q => q[3]), 'neither a crack nor bark: ' + J(r.filter(q => !q[3]).map(q => q[0]))); assert.ok(r.every(q => q[1] > 0.0012 || q[2] > 0.03), 'as if ruled: ' + J(r.filter(q => !(q[1] > 0.0012 || q[2] > 0.03))));
  const tall = { 'YD.bannerpole': 0.03, 'YD.maypole': 0.04 }; assert.ok(r.every(q => !(tall[q[0]] > q[1])), 'a tall pole straight as a pipe: ' + J(r.filter(q => tall[q[0]] > q[1]))); // (five and seven metres: a bend one sees from across the square)
});

test('what one builds oneself stands on such posts, and a stall’s go on down to the ground where it falls away', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, R = realmstead, E = __E, s = R.spawn, out = {}, mk = (type, f) => { const o = { type, x: s.x + 6, z: s.z + 6, y: R.groundAt(s.x + 6, s.z + 6), ry: 0, id: 990001, lvl: 1, hp: 100 }; return f(o); };
    out.post = mk('woodstore', o => { const g = new THREE.Group(), K = E('builtKit')(o, g, 0); K.thing(); K.post(0, 0, K.gy(0, 0) + 2.2, 0.15, '#6f5a45'); K.done(); const T = G.near(g, 0, 0, 0.3), b = G.box(T), l = G.look(T, b[1] + 0.6, b[4] - 0.2); return { look: l && { bend: l.bend, turn: l.turn }, low: +(K.gy(0, 0) - b[1]).toFixed(2), high: +(b[4] - K.gy(0, 0)).toFixed(3) }; });
    // a stall and the legs under it: every corner of a post's foot is a corner of its leg
    const I = new THREE.Matrix4(), pts = (g, y) => { const T = G.tris({ g, m: I }), S = new Set(); for (let i = 0; i < T.length; i += 3) if (Math.abs(T[i + 1] - y) < 0.002 && Math.abs(Math.abs(T[i]) - 1) < 0.06 && Math.abs(Math.abs(T[i + 2]) - 0.5) < 0.06) S.add(Math.round(T[i] * 200) + ',' + Math.round(T[i + 2] * 200)); return S; };
    const a = pts(E('SQ.stall')(), 0.08), b = pts(E('stallLegs')(0.6), 0.08); out.legs = { post: a.size, leg: b.size, both: [...a].filter(k => b.has(k)).length };
    return out; });
  console.log('# built', J(r)); assert.ok(r.post.look && (r.post.look.bend > 0.0012 || r.post.look.turn > 0.03) && r.post.low >= 0.35 && Math.abs(r.post.high - 2.2) < 0.02, 'a shed’s post: ' + J(r.post));
  assert.ok(r.legs.post >= 16 && r.legs.both > r.legs.post * 0.8, 'a stall’s posts and its legs: ' + J(r.legs));
});

test('it holds you where you see it: a fire’s lamp posts and flag poles stop you at their wood, and a step beside them you pass', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, E = __E, R = realmstead, P = R.player, out = []; for (const n of [2, 3]) { const t = G.tier(n), S = []; for (const d of t.flagDefs) S.push([t.x + d.x, t.z + d.z, 'flag']); for (const l of t.lamps) { const T = G.near(t.group, l.x, l.z, 0.95, true), c = G.cut(T, l.ly + 1.2); if (c && c.m < 0.3) S.push([c.x, c.z, 'lamp']); }
      for (const [x, z, k] of S) { const y = R.groundAt(x, z), at = a => { Object.assign(P, { x: x + Math.cos(a) * 0.2, z: z + Math.sin(a) * 0.2, y: y + 0.02, vx: 0, vy: 0, vz: 0 }); E('pushOut')(P, true); return Math.hypot(P.x - x, P.z - z) - P.r; }, D = [0.3, 1.9, 3.4, 5].map(at); out.push([n, k, +Math.min(...D).toFixed(3), +Math.max(...D).toFixed(3)]); } } return out; });
  console.log('# holds', J(r)); assert.ok(r.filter(q => q[1] === 'lamp').length >= 5 && r.filter(q => q[1] === 'flag').length >= 5, 'posts found: ' + J(r)); assert.ok(r.every(q => q[2] > 0.05 && q[3] < 0.36), 'you walk through a post, or it holds you from afar: ' + J(r.filter(q => !(q[2] > 0.05 && q[3] < 0.36))));
});

test('it costs little: a lamp far off fewer triangles than the iron one had, near a thousand at most; a fence’s bay about what it was; a fire no more than two draws more', { timeout: 600000 }, async () => {
  const r = await ev(() => { const G = __G, E = __E, n = g => (g.index ? g.index.count : g.attributes.position.count) / 3, out = { far: [], near: [], bay: [], fire: [] }; const L = G.hear(G.towns[0]); for (const q of L.lamps) { const W = q.L.filter(p => p.surf < 20 && ![E('lampShape')('street'), E('lampShape')('font'), E('lampShape')('wick')].includes(p.g)); out.far.push(W.filter(p => !p.near).reduce((s, p) => s + n(p.g), 0)); out.near.push(W.reduce((s, p) => s + n(p.g), 0)); } for (const f of L.fences) out.bay.push(f.L.reduce((s, p) => s + n(p.g), 0)); for (const k of [2, 3, 4]) { const t = G.tier(k); let d = 0, tr = 0; t.group.traverse(m => { if (m.isMesh) { d++; tr += n(m.geometry); } }); out.fire.push([k, d, Math.round(tr)]); }
    const mx = a => Math.max(...a), av = a => Math.round(a.reduce((s, v) => s + v, 0) / a.length); return { far: mx(out.far), near: mx(out.near), bay: [av(out.bay), mx(out.bay)], fire: out.fire }; });
  console.log('# weight', J(r)); assert.ok(r.far <= 130, 'a lamp far off: ' + J(r)); assert.ok(r.near <= 1100, 'a lamp close by: ' + J(r)); assert.ok(r.bay[0] <= 190, 'a bay of fence: ' + J(r)); assert.ok(r.fire.every(q => q[1] <= 14), 'draws of a fire: ' + J(r.fire));
});

test('no errors', async () => { assert.deepEqual(errors, []); });
