// Opens the game and puts up what you build, one of each on open land, for built.test.mjs and works.test.mjs: `const { page, browser, errors } =
// await openBuilt({ list, lot, nx, nz, adit })`, list: [[name, type, more], ...]. On the page `window.__B` then holds B.s[name] (the building),
// B.cap[name] (its parts as they were joined) and the hands of the checks: make, size, at, stand, home, tris, walk.
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { CUTS } from './cutfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');

export async function openBuilt({ list, lot = 34, nx = 4, nz = 3, adit = false }) {
  const errors = [], browser = await launch(); let page;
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
  await page.evaluate(HELP); await page.evaluate(CUTS);
  await page.evaluate(([LIST, lot, nx, nz, adit]) => {
    const R = realmstead, E = __E, T = THREE, B = window.__B = { s: {}, cap: {} }; window.J = v => JSON.stringify(v); R.INTRO.on = false; __pump(5);
    // what a building is made of, caught on its way into the scene: its parts as they are joined, and the pieces drawn apart
    window.__cap = null; const note = 'P=>{ if(window.__cap) for(const p of P) window.__cap.push({g:p.g,m:p.m.clone(),c:String(p.c),surf:p.surf,house:p.by!==undefined,pn:!!p.pn,th:p.th}); }';
    E('merge=((f,n)=>function(P){ n(P); return f.apply(this,arguments); })(merge,' + note + ')'); E('mergeIdx=((f,n)=>function(P){ n(P); return f.apply(this,arguments); })(mergeIdx,' + note + ')');
    E('bakeGroup=(f=>function(g,keep){ if(window.__cap){ g.updateMatrixWorld(true); const I=new THREE.Matrix4().copy(g.matrixWorld).invert(); g.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||!o.geometry||o.geometry.attributes.color) return; if([FLAME.outer,FLAME.inner,FLAME.gasO,FLAME.gasI].includes(o.material)) return; window.__cap.push({g:o.geometry,m:new THREE.Matrix4().multiplyMatrices(I,o.matrixWorld),c:"#"+(o.material.color?o.material.color.getHexString():""),apart:true}); }); } return f.apply(this,arguments); })(bakeGroup)');
    B.make = (type, x, z, o) => { window.__cap = []; const s = E('addStruct')(type, x, z, Object.assign({ fac: R.player.fac || null, owner: E('MY_ID'), face: 0, workers: [] }, o || {})); const cap = window.__cap; window.__cap = null; s.group.updateMatrixWorld(true); return { s, cap }; };
    B.size = p => { if (!p.g.boundingBox) p.g.computeBoundingBox(); const b = p.g.boundingBox, e = p.m.elements; return [(b.max.x - b.min.x) * Math.hypot(e[0], e[1], e[2]), (b.max.y - b.min.y) * Math.hypot(e[4], e[5], e[6]), (b.max.z - b.min.z) * Math.hypot(e[8], e[9], e[10])]; };
    // the buildings, on level, dry, open land, `lot` metres apart: [name, type, more]
    B.LIST = LIST;
    const g = R.groundAt, city = E('cityOf'); let best = null;
    for (let ox = -900; ox <= 900; ox += 50) for (let oz = -900; oz <= 900; oz += 50) { let lo = 1e9, hi = -1e9, bad = 0; for (let i = 0; i <= nx * 2 && !bad; i++) for (let j = 0; j <= nz * 2 && !bad; j++) { const x = ox + i * lot / 2, z = oz + j * lot / 2, y = g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); if (y < 1.5 || city(x, z, 20)) bad++; } if (bad) continue; let sl = 0; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) sl += R.slopeAt(ox + (i + 0.5) * lot, oz + (j + 0.5) * lot); const q = hi - lo + sl * 2; if (!best || q < best.q) best = { ox, oz, q }; }
    B.LIST.forEach(([n, type, o], k) => { const { s, cap } = B.make(type, best.ox + ((k % nx) + 0.5) * lot, best.oz + (Math.floor(k / nx) + 0.5) * lot, o); B.s[n] = s; B.cap[n] = cap; });
    // an adit goes into a hillside: the first place whose slope is right
    if (adit) { const plan = E('planMine'); let P = null; for (let r = 60; r < 1400 && !P; r += 30) for (let a = 0; a < 6.28 && !P; a += 0.35) { const x = best.ox + Math.cos(a) * r, z = best.oz + Math.sin(a) * r; if (g(x, z) < 3 || city(x, z, 30)) continue; const p = plan(x, z, 0); if (p.adit) P = { x, z, p }; }
      if (P) { const { s, cap } = B.make('mine', P.x, P.z, { face: P.p.face, adit: true, aditZ: P.p.aditZ, ores: { iron: true } }); B.s.adit = s; B.cap.adit = cap; } }
    const P = R.player; P.x = best.ox + 60; P.z = best.oz + 50; P.y = P.peakY = g(P.x, P.z); P.lpx = undefined; __pump(30, 33);
    // a place in a building's own frame, in the world; and standing there, looking along yaw (its own frame)
    B.at = (s, x, z) => E('rotL')(s.x, s.z, s.ry || 0, x, z);
    B.stand = (s, x, z, yaw, y, n = 60) => { const p = B.at(s, x, z), fy = R.floorAt(p[0], (y === undefined ? s.y + 0.6 : y), p[1]); for (let i = 0; i < n; i++) { Object.assign(P, { x: p[0], z: p[1], y: fy, vx: 0, vy: 0, vz: 0, peakY: fy, lpx: undefined, hp: 100, food: 100, warm: 100 }); R.cam.yaw = (s.ry || 0) + yaw; R.cam.pitch = 0; R.cam.dist = 0.01; E('CAMV').fp = true; __pump(1, 33); } };
    B.home = s => s.mini && s.mini.houses && s.mini.houses[0] || null;
    // the final shapes' triangles round a building, in its own frame: f(x,y,z of the three corners, their surfaces, their colours)
    B.tris = (s, f) => { const v = [0, 1, 2].map(() => new T.Vector3()); for (const m of s.group.children) { if (!m.isMesh || m.isInstancedMesh || !m.geometry || !m.geometry.attributes.position) continue; m.updateMatrix(); const A = m.geometry.attributes, ix = m.geometry.index, n = ix ? ix.count : A.position.count; for (let i = 0; i < n; i += 3) { const k = [0, 1, 2].map(j => ix ? ix.getX(i + j) : i + j); k.forEach((q, j) => v[j].fromBufferAttribute(A.position, q).applyMatrix4(m.matrix)); f(v, k, A, m); } } };
    // faces of it that lie on one level: in one plane, looking the same way, less than 4.5 mm apart, one over the other (they flicker as one walks past). Only what somebody can
    // see counts: from the ground round it, from its floors, from a wall or a roof beside it; nor do two straws of a haystack, nor trodden soil that overlaps itself (one patch in one colour)
    B.level = s => { const L = [], out = new Map(); B.tris(s, (t, i, A, m) => { if (m.material.transparent) return; const v = t.map(p => p.clone()), n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])), ar = n.length() / 2; if (ar < 1e-7) return; n.normalize();
        L.push({ ar, n, d: n.dot(v[0]), c: v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1 / 3), t: v, sf: A.surf ? A.surf.getX(i[0]) : -1, A, i: i[0] }); });
      const G = new Map(), key = q => [Math.round(q.n.x * 20), Math.round(q.n.y * 20), Math.round(q.n.z * 20), Math.round(q.d * 40)].join(), hay = q => q.sf >= 5 && q.sf < 5.5; for (const q of L) if (q.ar >= 0.004) { const k = key(q); (G.get(k) || G.set(k, []).get(k)).push(q); }
      const inT = (p, q) => { const [a, b, c] = q.t, f = (u, w) => w.clone().sub(u).cross(p.clone().sub(u)).dot(q.n); return f(a, b) > 1e-4 && f(b, c) > 1e-4 && f(c, a) > 1e-4; };
      const F = new Float32Array(L.length * 9); L.forEach((q, i) => q.t.forEach((v, j) => F.set([v.x, v.y, v.z], i * 9 + j * 3))); const box = new T.Box3(); for (const q of L) for (const v of q.t) box.expandByPoint(v);
      const eyes = []; for (let k = 0; k < 16; k++) for (const [d, y] of [[2, 1.8], [6, 1.8], [14, 1.8], [7, 7]]) eyes.push([(box.min.x + box.max.x) / 2 + Math.cos(k * 0.3927) * ((box.max.x - box.min.x) / 2 + d), y, (box.min.z + box.max.z) / 2 + Math.sin(k * 0.3927) * ((box.max.z - box.min.z) / 2 + d)]); for (const y of [1.95, 4.95]) if (y < box.max.y) for (let x = box.min.x + 0.7; x < box.max.x; x += 1.1) for (let z = box.min.z + 0.7; z < box.max.z; z += 1.1) eyes.push([x, y, z]);
      const free = (o, e) => { const dx = e[0] - o.x, dy = e[1] - o.y, dz = e[2] - o.z; for (let i = 0; i < F.length; i += 9) { const ax = F[i], ay = F[i + 1], az = F[i + 2], ux = F[i + 3] - ax, uy = F[i + 4] - ay, uz = F[i + 5] - az, vx = F[i + 6] - ax, vy = F[i + 7] - ay, vz = F[i + 8] - az, px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, D = ux * px + uy * py + uz * pz; if (Math.abs(D) < 1e-12) continue;
            const sx = o.x - ax, sy = o.y - ay, sz = o.z - az, a = (sx * px + sy * py + sz * pz) / D; if (a < 0 || a > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, b = (dx * qx + dy * qy + dz * qz) / D; if (b < 0 || a + b > 1) continue; const t = (vx * qx + vy * qy + vz * qz) / D; if (t > 0 && t < 1) return false; } return true; };
      const seen = q => { const o = q.c.clone().addScaledVector(q.n, 0.0047); for (const e of eyes) { const dx = e[0] - o.x, dy = e[1] - o.y, dz = e[2] - o.z, l = Math.hypot(dx, dy, dz); if (dx * q.n.x + dy * q.n.y + dz * q.n.z > l * 0.06 && free(o, e)) return true; } return false; };
      const col = q => q.A.color ? '#' + [0, 1, 2].map(j => { const v = [q.A.color.getX(q.i), q.A.color.getY(q.i), q.A.color.getZ(q.i)][j]; return Math.round(v > 1.01 ? v : v * 255).toString(16).padStart(2, '0'); }).join('') + '/' + q.sf.toFixed(1) : '-';
      for (const Q of G.values()) for (let i = 0; i < Q.length; i++) for (let j = 0; j < Q.length; j++) { const a = Q[i], b = Q[j], g = Math.abs(b.n.dot(a.c) - b.d); if (i === j || a.n.dot(b.n) <= 0.999 || g >= 0.0045 || hay(a) && hay(b) || a.sf === -1 && b.sf === -1 || !inT(a.c, b)) continue;
        const k = key(a) + a.sf.toFixed(1) + b.sf.toFixed(1); let w = out.get(k); if (!w) out.set(k, w = { n: 0, g: 9, at: '', no: 0 }); if (!w.n && w.no > 14 || w.n > 40 || !seen(a)) { w.no++; continue; } w.n++; if (g < w.g) { w.g = g; w.at = col(a) + ' on ' + col(b) + ' at ' + a.c.toArray().map(v => v.toFixed(2)).join(',') + ' facing ' + a.n.toArray().map(v => v.toFixed(1)).join(','); } }
      return [...out.values()].filter(w => w.n).map(w => w.n + ' x, ' + (w.g * 1000).toFixed(1) + ' mm: ' + w.at); };
    // where a person may stand round a building: a grid in its frame, filled from a place
    B.walk = (s, from, half = 11, step = 0.2) => { const n = Math.round(half * 2 / step) + 1, Y = new Float32Array(n * n).fill(NaN), e = { r: 0.42, fac: s.fac, x: 0, z: 0, y0: 0 }, X = i => -half + i * step, push = E('pushOut');
      // (how high one stands there, coming from height y: the ground, or a floor or step no more than a stride up; null where something stands in the way)
      const free = (i, j, y) => { const p = B.at(s, X(i), X(j)); e.x = p[0]; e.z = p[1]; e.y0 = y === undefined ? R.floorAt(p[0], s.y + 0.5, p[1]) : y; push(e, 2); if (Math.hypot(e.x - p[0], e.z - p[1]) >= 0.03) return null; const top = e.standTop > -1e8 && e.standTop <= e.y0 + 0.76 ? e.standTop : -1e9; return Math.max(R.floorAt(p[0], e.y0 + 0.5, p[1]), top); };
      const near = (x, z, r) => { let b = null; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = Math.hypot(X(i) - x, X(j) - z); if (d < r && (!b || d < b[2])) { const y = free(i, j); if (y !== null) b = [i, j, d, y]; } } return b; };
      const seen = new Uint8Array(n * n), a = near(from[0], from[1], 1); if (!a) return { none: true, to: () => 99 }; let Q = [a]; seen[a[0] * n + a[1]] = 1; Y[a[0] * n + a[1]] = a[3];
      while (Q.length) { const N = []; for (const [i, j] of Q) for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + u, K = j + w; if (I < 0 || K < 0 || I >= n || K >= n || seen[I * n + K]) continue; const y = free(I, K, Y[i * n + j]); if (y === null) continue; seen[I * n + K] = 1; Y[I * n + K] = y; N.push([I, K]); } Q = N; }
      return { to: (x, z) => { let b = 99; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (seen[i * n + j]) b = Math.min(b, Math.hypot(X(i) - x, X(j) - z)); return +b.toFixed(2); } }; };
    // ---- what every building is asked (each gives back what it found) ----
    // parts that are a plain solid of some size
    B.plain = () => { const B = __B, out = {}, n = {};
    for (const k in B.cap) { n[k] = B.cap[k].length; for (const p of B.cap[k]) { if (p.house) continue; const t = p.g.type, s = B.size(p), hi = Math.max(...s), lo = Math.min(...s), log = p.g.userData.log && (p.surf === undefined || p.surf === 2.25);
      const what = /^(Cylinder|Sphere|Cone|Icosahedron|Dodecahedron|Octahedron|Polyhedron)Geometry$/.test(t) ? (!log && hi > 0.3 && lo > 0.03 ? t.replace('Geometry', '').toLowerCase() : null) : t === 'BoxGeometry' && lo > 0.3 ? 'block' : null;
      if (what) { const q = k + ': ' + what; out[q] = (out[q] || 0) + 1; } } }
    return { n, out }; };
    // what cuts through what: furniture and the house round it, and one thing standing by another
    B.cuts = () => { const B = __B, E = __E, F = __F, C = __CW, out = [], n = { homes: 0, pieces: 0, things: 0 };
    for (const k in B.s) { const s = B.s[k], M = s.mini; for (const h of M && M.houses || []) { n.homes++; const L = E('homeFurn')(h).concat(...['_go'].map(q => h[q] ? h[q].L : [])); n.pieces += L.length; for (const b of F.intoHouse(h, E('homeFurn')(h))) out.push(k + ': ' + J(b)); for (const b of F.intoEach(h)) out.push(k + ': ' + J(b)); }
      // one thing (a fence, a cart, a house, a pile) and another: by the triangles of their parts
      const T = new Map(); for (const p of B.cap[k]) if (p.th !== undefined) { let o = T.get(p.th); if (!o) T.set(p.th, o = C.own(k, String(p.th), 0, 0)); C.put(o)(p.m, p.g, 0, 0, 0, 0, 1, 1, 1, p.c); }
      const L = [...T.values()]; n.things += L.length; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const c = C.cross(L[i], L[j]); if (c && c.len > 0.02) out.push(k + ': ' + L[i].n + ' x ' + L[j].n + ' ' + c.len.toFixed(2) + ' m at ' + c.at.map(v => v.toFixed(2)).join(',') + ' ' + c.p.c + ' ' + c.q.c); } }
    return { n, out }; };
    // standing in and round a building and looking about, up under its roof too: whose back is seen (a face turned away is not drawn: you would look through it)
    B.behind = kinds => { const B = __B, E = __E, R = realmstead, out = [], n = {}, C = new THREE.Color(), push = E('pushOut'); for (const k of kinds) { const s = B.s[k], T = { v: [], c: [] }, Z = E('BSIZE')[s.type] || [4, 4], eyes = [];
      B.tris(s, (t, i, A, m) => { if (m.material.side === 2 || m.material.transparent) return; for (const p of t) T.v.push(p.x, p.y, p.z); if (A.color) C.setRGB(A.color.getX(i[0]), A.color.getY(i[0]), A.color.getZ(i[0])); else C.setRGB(0, 0, 0); if (C.r > 1.01 || C.g > 1.01 || C.b > 1.01) C.multiplyScalar(1 / 255); T.c.push('surface ' + (A.surf ? A.surf.getX(i[0]).toFixed(1) : '-') + ' #' + C.getHexString().replace(/(.)./g, '$1')); });
      // (the land round it stops the eye too)
      const S = E('CELL'), i0 = Math.round(s.x / S), j0 = Math.round(s.z / S), I = new THREE.Matrix4().copy(s.group.matrixWorld).invert(), w = new THREE.Vector3(); if (!s.adit) for (let i = i0 - 7; i < i0 + 7; i++) for (let j = j0 - 7; j < j0 + 7; j++) for (const L of [[[0, 0], [0, 1], [1, 0]], [[1, 0], [0, 1], [1, 1]]]) { for (const [a, b] of L) { const X = (i + a) * S, Y = (j + b) * S; w.set(X, R.groundAt(X, Y), Y).applyMatrix4(I); T.v.push(w.x, w.y, w.z); } T.c.push('land'); }
      for (let x = -Z[0] / 2; x <= Z[0] / 2; x += 1.15) for (let z = -Z[1] / 2; z <= Z[1] / 2; z += 1.15) { const p = B.at(s, x, z), y = R.floorAt(p[0], s.y + 0.9, p[1]), e = { x: p[0], z: p[1], r: 0.42, y0: y, fac: s.fac }; push(e, 2); if (Math.hypot(e.x - p[0], e.z - p[1]) < 0.05) eyes.push([x, y - s.y + 1.66, z]); }
      n[k] = eyes.length; const F = __F.behind(T, eyes); for (const c in F) if (F[c].n > 1) out.push(k + ': the back of ' + c + ', ' + F[c].n + ' looks, from ' + F[c].eye + ' at ' + F[c].at); }
    return { n, out }; };
    // the worn earth round a building lies on the land: what part of it lies under it
    B.soil = kinds => { const B = __B, g = realmstead.groundAt, out = {}; for (const k of kinds) { const s = B.s[k], v = new THREE.Vector3(), P = [0, 1, 2].map(() => new THREE.Vector3()); let all = 0, low = 0; s.group.updateMatrixWorld(true); s.group.traverse(m => { if (!m.isMesh || m.material !== __E('terrainMat')) return; const A = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : A.count; for (let i = 0; i < n; i += 3) { P.forEach((p, j) => p.fromBufferAttribute(A, I ? I.getX(i + j) : i + j).applyMatrix4(m.matrixWorld)); const a = Math.abs((P[1].x - P[0].x) * (P[2].z - P[0].z) - (P[1].z - P[0].z) * (P[2].x - P[0].x)) / 2; for (const [x, y, z] of [[0.34, 0.33, 0.33], [0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7], [0.46, 0.46, 0.08], [0.08, 0.46, 0.46], [0.46, 0.08, 0.46]]) { v.set(0, 0, 0).addScaledVector(P[0], x).addScaledVector(P[1], y).addScaledVector(P[2], z); all += a / 7; if (v.y < g(v.x, v.z) + 0.001) low += a / 7; } } }); if (all) out[k] = { area: +all.toFixed(1), under: +(low / all).toFixed(3) }; }
    return out; };
    // the same buildings on a slope of about one in four (or between the two given), turned two ways
    B.slope = (kinds, least = 0.2, most = 0.34) => { const B = __B, E = __E, R = realmstead, out = { air: [], under: [], step: [], posts: 0, stones: 0, slopes: [] }, g = R.groundAt;
    // a steady slope, dry and open
    let S = null; const o = B.s.hut || B.s[B.LIST[0][0]]; for (let r = 80; r < 1500 && !S; r += 25) for (let a = 0; a < 6.28 && !S; a += 0.2) { const x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; if (g(x, z) < 3 || E('cityOf')(x, z, 30)) continue; const L = [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].map(([u, w]) => R.slopeAt(x + u, z + w)); if (Math.min(...L) > least && Math.max(...L) < most) S = { x, z, s: L[0] }; }
    if (!S) return out; out.slopes.push(+S.s.toFixed(2));
    for (const k of kinds) for (const face of [0, 2.2]) { const D = B.LIST.find(q => q[0] === k), { s } = B.make(D[1], S.x, S.z, Object.assign({ face, noClear: true }, D[2]));
      // each upright, slim stick (its triangles joined at their corners): its foot against the ground there
      const id = new Map(), up = [], tri = [], find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, box = []; B.tris(s, v => { const q = v.map(p => { const key = Math.round(p.x * 500) + ',' + Math.round(p.y * 500) + ',' + Math.round(p.z * 500); let i = id.get(key); if (i === undefined) { i = up.length; id.set(key, i); up.push(i); box.push([p.x, p.y, p.z]); } return find(i); }); tri.push([v.map(p => [p.x, p.y, p.z]), q[0]]); up[q[1]] = q[0]; up[find(q[2])] = find(q[0]); });
      const G = new Map(); box.forEach((p, i) => { const r = find(i); let b = G.get(r); if (!b) G.set(r, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0, 0]); if (p[1] < b[1]) { b[6] = p[0]; b[7] = p[2]; } for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], p[a]); b[a + 3] = Math.max(b[a + 3], p[a]); } });
      // the stones round a campfire: each let into its own ground, and showing
      if (k === 'campfire') for (const b of G.values()) { const x = (b[0] + b[3]) / 2, z = (b[2] + b[5]) / 2, r = Math.hypot(x, z); if (r < 0.55 || r > 0.8 || Math.max(b[3] - b[0], b[5] - b[2]) > 0.6) continue; const p = B.at(s, x, z), y = g(p[0], p[1]) - s.y; out.stones++; if (b[1] - y > 0 || b[4] - y < 0.05) out.air.push('campfire stone ' + x.toFixed(2) + ',' + z.toFixed(2) + ': from ' + (b[1] - y).toFixed(2) + ' to ' + (b[4] - y).toFixed(2)); }
      // does it stand on something of the building (a foot, a sill, a step) that itself reaches the ground?
      const rests = (b, me) => { const x = b[6], z = b[7]; for (const [[p, q, r], i] of tri) { const o = find(i); if (o === me) continue; const D = (q[2] - r[2]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[2] - r[2]); if (Math.abs(D) < 1e-9) continue; const u = ((q[2] - r[2]) * (x - r[0]) + (r[0] - q[0]) * (z - r[2])) / D, w = ((r[2] - p[2]) * (x - r[0]) + (p[0] - r[0]) * (z - r[2])) / D; if (u < 0 || w < 0 || u + w > 1) continue; const y = u * p[1] + w * q[1] + (1 - u - w) * r[1]; if (y < b[1] - 0.06 || y > b[1] + 0.12) continue; const B2 = G.get(o), c = B.at(s, (B2[0] + B2[3]) / 2, (B2[2] + B2[5]) / 2); if (s.y + B2[1] - g(c[0], c[1]) <= 0.03) return true; } return false; };
      for (const [me, b] of G) { const w = Math.max(b[3] - b[0], b[5] - b[2]), t = b[4] - b[1]; if (w > 0.45 || t < 0.9 || t < w * 3) continue; const p = B.at(s, b[6], b[7]), over = s.y + b[1] - g(p[0], p[1]); if (over > 0.9) continue;   /* (a post on something: a sill, a cart, a table) */ out.posts++; if (over > 0.03 && !rests(b, me) && !(s.mini && s.mini.houses || []).some(h => E('insideBox')(p[0], p[1], h.x, h.z, h.ry, h.w / 2 + 0.6, h.d / 2 + 0.6))) out.air.push(k + ' ' + (b[0]).toFixed(1) + ',' + (b[2]).toFixed(1) + ' over by ' + over.toFixed(2)); }
      for (const h of s.mini && s.mini.houses || []) { const c = Math.cos(h.ry), n = Math.sin(h.ry), W = (x, z) => [h.x + x * c + z * n, h.z - x * n + z * c]; let hi = -9; for (let x = -h.w / 2 + 0.3; x <= h.w / 2 - 0.29; x += 0.5) for (let z = -h.d / 2 + 0.3; z <= h.d / 2 - 0.29; z += 0.5) { const p = W(x, z); hi = Math.max(hi, g(p[0], p[1]) - h.y - 0.13); } if (hi > 0.02) out.under.push(k + ' ' + face + ': the ground stands ' + hi.toFixed(2) + ' over its floor');
        // walk in from before the door, the foot of its steps
        const P = R.player, D = E('houseDoor')(h) || { dx: 0 }, a = W(D.dx, h.d / 2 + 4.6), b = W(D.dx, h.d / 2 - 0.9); Object.assign(P, { x: a[0], z: a[1], y: g(a[0], a[1]), vx: 0, vy: 0, vz: 0, hp: 100 }); P.peakY = P.y; P.lpx = undefined; __pump(3, 33); R.keys.KeyW = true; let d = 9; for (let i = 0; i < 300 && d > 0.25; i++) { R.cam.yaw = Math.atan2(b[0] - P.x, b[1] - P.z); R.step(1, 1 / 60); d = Math.hypot(b[0] - P.x, b[1] - P.z); } R.keys.KeyW = false; if (d > 0.25 || Math.abs(P.y - h.y - 0.13) > 0.2) out.step.push(k + ' ' + face + ': stopped ' + d.toFixed(1) + ' m short, ' + (P.y - h.y).toFixed(2) + ' m up'); }
      E('removeStruct')(s); }
    return out; };
    // how long each takes to make, its triangles and pieces, and whether its shapes are given back
    B.cost = () => { const B = __B, E = __E, out = { slow: [], heavy: [], calls: [], kept: [], cost: {} };
    for (const [k, type, o] of B.LIST) { const s0 = B.s[k], t = [], x = s0.x + 3, z = s0.z + 3; let s = null, tri = 0, corn = 0, calls = 0; for (let i = 0; i < 5; i++) { const a = performance.now(); s = E('addStruct')(type, x, z, Object.assign({ fac: null, owner: 'x', face: 0, workers: [], noClear: true }, o || {})); t.push(performance.now() - a); if (i < 4) E('removeStruct')(s); } t.sort((a, b) => a - b);
      const shapes = []; s.group.traverse(m => { if (!m.isMesh || !m.geometry) return; const G = m.geometry; calls++; const n = (G.index ? G.index.count : G.attributes.position.count) / 3; if (m.isInstancedMesh) corn += n * m.count; else tri += n; if (G.attributes.color && (G.attributes.surf || G.attributes.pave)) { const e = { gone: false }; G.addEventListener('dispose', () => { e.gone = true; }); shapes.push(e); } });
      out.cost[k] = [+t[2].toFixed(1), Math.round(tri), calls, corn, +t[0].toFixed(1)];   /* (the median of five, …, the least of them) */
      if (t[2] > 9) out.slow.push(k); if (tri > 20000 || corn > 6000) out.heavy.push(k); if (calls > 7) out.calls.push(k); E('removeStruct')(s); if (!shapes.length || shapes.some(e => !e.gone)) out.kept.push(k); }
    return out; };
  }, [list, lot, nx, nz, adit]);
  return { page, browser, errors };
}
