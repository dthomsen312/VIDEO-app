// What you build yourself (edits162, parts/build.js; the owner on 27 December: "a lot of these things look very fake and plastic", "the side of
// a log should look like a tree that got chopped down", "nothing really clips"). It is made of what the towns are made of: real homes with
// glass, roofs and furniture, jointed timber, logs with their bark on, goods on the stalls. Nothing in it is a bare drum, ball, cone or
// block; nothing cuts through anything else; you walk in where the door is and reach what stands inside; on a slope every post stands in
// the ground; and it is made in a few milliseconds and drawn in a few pieces.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/built.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { CUTS } from './cutfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = v => JSON.stringify(v);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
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
  await page.evaluate(() => {
    const R = realmstead, E = __E, T = THREE, B = window.__B = { s: {}, cap: {} }; window.J = v => JSON.stringify(v); R.INTRO.on = false; __pump(5);
    // what a building is made of, caught on its way into the scene: its parts as they are joined, and the pieces drawn apart
    window.__cap = null; const note = 'P=>{ if(window.__cap) for(const p of P) window.__cap.push({g:p.g,m:p.m.clone(),c:String(p.c),surf:p.surf,house:p.by!==undefined,pn:!!p.pn,th:p.th}); }';
    E('merge=((f,n)=>function(P){ n(P); return f.apply(this,arguments); })(merge,' + note + ')'); E('mergeIdx=((f,n)=>function(P){ n(P); return f.apply(this,arguments); })(mergeIdx,' + note + ')');
    E('bakeGroup=(f=>function(g,keep){ if(window.__cap){ g.updateMatrixWorld(true); const I=new THREE.Matrix4().copy(g.matrixWorld).invert(); g.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||!o.geometry||o.geometry.attributes.color) return; if([FLAME.outer,FLAME.inner,FLAME.gasO,FLAME.gasI].includes(o.material)) return; window.__cap.push({g:o.geometry,m:new THREE.Matrix4().multiplyMatrices(I,o.matrixWorld),c:"#"+(o.material.color?o.material.color.getHexString():""),apart:true}); }); } return f.apply(this,arguments); })(bakeGroup)');
    B.make = (type, x, z, o) => { window.__cap = []; const s = E('addStruct')(type, x, z, Object.assign({ fac: R.player.fac || null, owner: E('MY_ID'), face: 0, workers: [] }, o || {})); const cap = window.__cap; window.__cap = null; s.group.updateMatrixWorld(true); return { s, cap }; };
    B.size = p => { if (!p.g.boundingBox) p.g.computeBoundingBox(); const b = p.g.boundingBox, e = p.m.elements; return [(b.max.x - b.min.x) * Math.hypot(e[0], e[1], e[2]), (b.max.y - b.min.y) * Math.hypot(e[4], e[5], e[6]), (b.max.z - b.min.z) * Math.hypot(e[8], e[9], e[10])]; };
    // the buildings, on level, dry, open land, 34 m apart: [name, type, more]
    B.LIST = [['campfire', 'campfire'], ['hut', 'hut'], ['woodstore', 'woodstore'], ['farm', 'farm', { field: true }], ['pasture', 'pasture', { lvl: 3 }], ['lumber', 'lumber'], ['shaft', 'mine', { ores: { iron: true } }], ['cavemine', 'cavemine', { ores: { iron: true } }], ['market', 'market'], ['bakery', 'bakery']];
    const lot = 34, nx = 4, nz = 3, g = R.groundAt, city = E('cityOf'); let best = null;
    for (let ox = -900; ox <= 900; ox += 50) for (let oz = -900; oz <= 900; oz += 50) { let lo = 1e9, hi = -1e9, bad = 0; for (let i = 0; i <= nx * 2 && !bad; i++) for (let j = 0; j <= nz * 2 && !bad; j++) { const x = ox + i * lot / 2, z = oz + j * lot / 2, y = g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); if (y < 1.5 || city(x, z, 20)) bad++; } if (bad) continue; let sl = 0; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) sl += R.slopeAt(ox + (i + 0.5) * lot, oz + (j + 0.5) * lot); const q = hi - lo + sl * 2; if (!best || q < best.q) best = { ox, oz, q }; }
    B.LIST.forEach(([n, type, o], k) => { const { s, cap } = B.make(type, best.ox + ((k % nx) + 0.5) * lot, best.oz + (Math.floor(k / nx) + 0.5) * lot, o); B.s[n] = s; B.cap[n] = cap; });
    // an adit goes into a hillside: the first place whose slope is right
    { const plan = E('planMine'); let P = null; for (let r = 60; r < 1400 && !P; r += 30) for (let a = 0; a < 6.28 && !P; a += 0.35) { const x = best.ox + Math.cos(a) * r, z = best.oz + Math.sin(a) * r; if (g(x, z) < 3 || city(x, z, 30)) continue; const p = plan(x, z, 0); if (p.adit) P = { x, z, p }; }
      if (P) { const { s, cap } = B.make('mine', P.x, P.z, { face: P.p.face, adit: true, aditZ: P.p.aditZ, ores: { iron: true } }); B.s.adit = s; B.cap.adit = cap; } }
    const P = R.player; P.x = best.ox + 60; P.z = best.oz + 50; P.y = P.peakY = g(P.x, P.z); P.lpx = undefined; __pump(30, 33);
    // a place in a building's own frame, in the world; and standing there, looking along yaw (its own frame)
    B.at = (s, x, z) => E('rotL')(s.x, s.z, s.ry || 0, x, z);
    B.stand = (s, x, z, yaw, y, n = 60) => { const p = B.at(s, x, z), fy = R.floorAt(p[0], (y === undefined ? s.y + 0.6 : y), p[1]); for (let i = 0; i < n; i++) { Object.assign(P, { x: p[0], z: p[1], y: fy, vx: 0, vy: 0, vz: 0, peakY: fy, lpx: undefined, hp: 100, food: 100, warm: 100 }); R.cam.yaw = (s.ry || 0) + yaw; R.cam.pitch = 0; R.cam.dist = 0.01; E('CAMV').fp = true; __pump(1, 33); } };
    B.home = s => s.mini && s.mini.houses && s.mini.houses[0] || null;
    // the final shapes' triangles round a building, in its own frame: f(x,y,z of the three corners, their surfaces, their colours)
    B.tris = (s, f) => { const v = [0, 1, 2].map(() => new T.Vector3()); for (const m of s.group.children) { if (!m.isMesh || m.isInstancedMesh || !m.geometry || !m.geometry.attributes.position) continue; m.updateMatrix(); const A = m.geometry.attributes, ix = m.geometry.index, n = ix ? ix.count : A.position.count; for (let i = 0; i < n; i += 3) { const k = [0, 1, 2].map(j => ix ? ix.getX(i + j) : i + j); k.forEach((q, j) => v[j].fromBufferAttribute(A.position, q).applyMatrix4(m.matrix)); f(v, k, A, m); } } };
    // where a person may stand round a building: a grid in its frame, filled from a place
    B.walk = (s, from, half = 11, step = 0.2) => { const n = Math.round(half * 2 / step) + 1, Y = new Float32Array(n * n).fill(NaN), e = { r: 0.42, fac: s.fac, x: 0, z: 0, y0: 0 }, X = i => -half + i * step, push = E('pushOut');
      // (how high one stands there, coming from height y: the ground, or a floor or step no more than a stride up; null where something stands in the way)
      const free = (i, j, y) => { const p = B.at(s, X(i), X(j)); e.x = p[0]; e.z = p[1]; e.y0 = y === undefined ? R.floorAt(p[0], s.y + 0.5, p[1]) : y; push(e, 2); if (Math.hypot(e.x - p[0], e.z - p[1]) >= 0.03) return null; const top = e.standTop > -1e8 && e.standTop <= e.y0 + 0.76 ? e.standTop : -1e9; return Math.max(R.floorAt(p[0], e.y0 + 0.5, p[1]), top); };
      const near = (x, z, r) => { let b = null; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = Math.hypot(X(i) - x, X(j) - z); if (d < r && (!b || d < b[2])) { const y = free(i, j); if (y !== null) b = [i, j, d, y]; } } return b; };
      const seen = new Uint8Array(n * n), a = near(from[0], from[1], 1); if (!a) return { none: true, to: () => 99 }; let Q = [a]; seen[a[0] * n + a[1]] = 1; Y[a[0] * n + a[1]] = a[3];
      while (Q.length) { const N = []; for (const [i, j] of Q) for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + u, K = j + w; if (I < 0 || K < 0 || I >= n || K >= n || seen[I * n + K]) continue; const y = free(I, K, Y[i * n + j]); if (y === null) continue; seen[I * n + K] = 1; Y[I * n + K] = y; N.push([I, K]); } Q = N; }
      return { to: (x, z) => { let b = 99; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (seen[i * n + j]) b = Math.min(b, Math.hypot(X(i) - x, X(j) - z)); return +b.toFixed(2); } }; };
  });
}, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

test('nothing you build is a bare drum, ball, cone, lump or block', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, out = {}, n = {};
    for (const k in B.cap) { n[k] = B.cap[k].length; for (const p of B.cap[k]) { if (p.house) continue; const t = p.g.type, s = B.size(p), hi = Math.max(...s), lo = Math.min(...s), log = p.g.userData.log && (p.surf === undefined || p.surf === 2.25);
      const what = /^(Cylinder|Sphere|Cone|Icosahedron|Dodecahedron|Octahedron|Polyhedron)Geometry$/.test(t) ? (!log && hi > 0.3 && lo > 0.03 ? t.replace('Geometry', '').toLowerCase() : null) : t === 'BoxGeometry' && lo > 0.3 ? 'block' : null;
      if (what) { const q = k + ': ' + what; out[q] = (out[q] || 0) + 1; } } }
    return { n, out }; });
  assert.ok(Object.keys(r.n).length >= 11 && Object.values(r.n).every(v => v > 0), 'every building was made and its parts seen: ' + J(r.n));
  assert.deepEqual(r.out, {}, 'plain shapes');
});

test('firewood, the fuel store and the lumber camp are logs with their bark on and sawn ends', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const out = {}; for (const k of ['campfire', 'woodstore', 'lumber']) { let bark = 0, ends = 0; __B.tris(__B.s[k], (v, i, A) => { if (!A.surf) return; const q = i.reduce((a, j) => a + A.surf.getX(j), 0) / 3; if (q >= 2.25 && q < 2.375) bark++; else if (q >= 2.375 && q < 2.5) ends++; }); out[k] = { bark, ends }; } return out; });
  assert.ok(r.campfire.bark > 30 && r.campfire.ends > 20, 'the campfire\'s logs ' + J(r)); assert.ok(r.woodstore.bark > 150 && r.woodstore.ends > 100, 'the fuel store\'s ' + J(r)); assert.ok(r.lumber.bark > 150 && r.lumber.ends > 100, 'the lumber camp\'s ' + J(r));
});

test('a hut is a home like the towns\' homes: glass in its windows, the room seen through them, and it is yours', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, s = B.s.hut, h = B.home(s); if (!h) return { house: false };
    const W = E('homeWins')(h), f = W.front.filter(o => !o.door), panes = B.cap.hut.filter(p => p.pn).length; if (!f.length) return { house: true, front: 0 };
    B.stand(s, f[0].c, h.d / 2 + 2.4, Math.PI); const out = { house: true, front: f.length, others: W.left.length + W.right.length + W.back.length, panes, glass: E('WINS').n, seen: 0, inside: !!realmstead.player.inHouse };
    const L = new Set(E('homeFurn')(h)); for (const k of E('FURN').ids) for (const p of E('FURN').q[k]) if (L.has(p)) out.seen++;
    B.stand(s, h.doorX, 0.6, Math.PI); out.mine = E('homeMine')(); out.in = realmstead.player.inHouse === h; return out; });
  assert.ok(r.house, 'the hut is a house of the towns\' kind'); assert.ok(r.front >= 1 && r.others >= 1 && r.panes >= 2, 'its windows ' + J(r)); assert.ok(r.glass >= 1, 'glass to see through ' + J(r)); assert.ok(!r.inside && r.seen >= 1, 'what is in the room is seen from outside ' + J(r)); assert.ok(r.in && r.mine, 'inside, it is your own home ' + J(r));
});

test('in the hut stand a real hearth, bed, table and chest, and each can be used', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, R = realmstead, s = B.s.hut, h = B.home(s); if (!h) return null; E('inv').meat = 3;
    B.stand(s, h.doorX, 0.6, Math.PI); const F = E('FURN'), out = { cut: E('SEE').cut.value, drawn: {}, acts: {}, st: (s.stations || []).map(q => q.kind) }; for (const k of F.ids) if (F.n[k]) out.drawn[k] = F.n[k];
    const c = Math.cos(h.ry), n = Math.sin(h.ry), W = E('houseWalls')(h), free = (x, z) => Math.abs(x) < h.w / 2 - 0.72 && Math.abs(z) < h.d / 2 - 0.72 && !W.some(b => (b[4] === undefined || b[4] < 1.7) && (b[5] === undefined || b[5] > 0.3) && Math.abs(x - b[0]) < b[2] + 0.43 && Math.abs(z - b[1]) < b[3] + 0.43);
    for (const q of s.stations || []) { const dx = q.x - h.x, dz = q.z - h.z, lx = dx * c - dz * n, lz = dx * n + dz * c; let b = null; for (let x = -h.w / 2; x < h.w / 2; x += 0.1) for (let z = -h.d / 2; z < h.d / 2; z += 0.1) if (free(x, z)) { const d = Math.hypot(x - lx, z - lz); if (!b || d < b[2]) b = [x, z, d]; }
      if (!b) { out.acts[q.kind] = 'no place to stand'; continue; } B.stand(s, b[0], b[1], 0, undefined, 4); out.acts[q.kind] = [+b[2].toFixed(2), ...R.getActionsX().map(a => a.label)]; }
    return out; });
  assert.ok(r, 'the hut is a house of the towns\' kind'); assert.ok(r.cut > 0, 'you are in it ' + J(r)); for (const k of ['bed', 'chest', 'lid', 'candle']) assert.ok(r.drawn[k] >= 1, k + ' drawn: ' + J(r.drawn)); assert.ok(r.drawn.table || r.drawn.round, 'a table: ' + J(r.drawn));
  const has = (k, re) => assert.ok(Array.isArray(r.acts[k]) && r.acts[k][0] < 1.6 && r.acts[k].slice(1).some(l => re.test(l)), k + ': ' + J(r.acts)); has('hearth', /Cook at the hearth/); has('bench', /Work at the workbench/); has('bed', /rest|Sleep/); has('chest', /[Cc]hest|away/);
});

test('in what you build nothing cuts through anything else', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, F = __F, C = __CW, out = [], n = { homes: 0, pieces: 0, things: 0 };
    for (const k in B.s) { const s = B.s[k], M = s.mini; for (const h of M && M.houses || []) { n.homes++; const L = E('homeFurn')(h).concat(...['_go'].map(q => h[q] ? h[q].L : [])); n.pieces += L.length; for (const b of F.intoHouse(h, E('homeFurn')(h))) out.push(k + ': ' + J(b)); for (const b of F.intoEach(h)) out.push(k + ': ' + J(b)); }
      // one thing (a fence, a cart, a house, a pile) and another: by the triangles of their parts
      const T = new Map(); for (const p of B.cap[k]) if (p.th !== undefined) { let o = T.get(p.th); if (!o) T.set(p.th, o = C.own(k, String(p.th), 0, 0)); C.put(o)(p.m, p.g, 0, 0, 0, 0, 1, 1, 1, p.c); }
      const L = [...T.values()]; n.things += L.length; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const c = C.cross(L[i], L[j]); if (c && c.len > 0.02) out.push(k + ': ' + L[i].n + ' x ' + L[j].n + ' ' + c.len.toFixed(2) + ' m at ' + c.at.map(v => v.toFixed(2)).join(',') + ' ' + c.p.c + ' ' + c.q.c); } }
    return { n, out }; });
  assert.ok(r.n.homes >= 4 && r.n.pieces > 40 && r.n.things > 30, 'looked at ' + J(r.n)); assert.deepEqual(r.out, [], 'cuts (' + r.out.length + ')');
});

test('you walk in at the door and reach what stands inside; those who work there find a place outside', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, out = { far: [], inside: [], n: 0 }, from = { hut: [0, 4.6], bakery: [0, 4.6], lumber: [0, 1.4], pasture: [0, 12], farm: [0, 10], shaft: [-4.2, 3.2] };
    for (const k in from) { const s = B.s[k], w = B.walk(s, from[k], k === 'pasture' || k === 'farm' ? 15 : 9); for (const q of s.stations || []) { const c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0), dx = q.x - s.x, dz = q.z - s.z, d = w.to(dx * c - dz * n, dx * n + dz * c); out.n++; if (d > (q.kind === 'seat' ? 0.9 : 0.75)) out.far.push(k + ' ' + q.kind + ' ' + d); }
      // the farm's barn, the pasture's house and the shaft's shed can be gone into
      for (const h of s.mini && s.mini.houses || []) { const l = __CW.loc({ x: s.x, z: s.z, ry: s.ry || 0 }, h.x, h.z), d = w.to(l[0], l[1] + 0.3); out.n++; if (d > 0.9) out.far.push(k + ' the middle of its house ' + d); } }
    const V = E('spawnUnit')('villager', realmstead.player.fac, B.s.hut.x + 9, B.s.hut.z); for (const k in B.s) { if (!['farm', 'pasture', 'lumber', 'shaft', 'adit', 'cavemine', 'market', 'bakery'].includes(k)) continue; const s = B.s[k]; for (let i = 0; i < 3; i++) { const p = E('workSpot')(s, i, V), e = { x: p.x, z: p.z, r: 0.42, y0: s.y, fac: s.fac }; E('pushOut')(e, 2); if (Math.hypot(e.x - p.x, e.z - p.z) > 0.1) out.inside.push(k + ' ' + i); for (const h of s.mini && s.mini.houses || []) if (E('insideBox')(p.x, p.z, h.x, h.z, h.ry, h.w / 2, h.d / 2)) out.inside.push(k + ' ' + i + ' in the house'); } }
    E('killMob')(V, false); return out; });
  assert.ok(r.n >= 9, 'places looked at ' + J(r)); assert.deepEqual(r.far, [], 'cannot be reached'); assert.deepEqual(r.inside, [], 'workers stuck');
});

test('on a slope each post stands in the ground, no floor is under the grass, and the door can be stepped into', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, R = realmstead, out = { air: [], under: [], step: [], posts: 0, stones: 0, slopes: [] }, g = R.groundAt;
    // a steady slope of about one in four, dry and open
    let S = null; const o = B.s.hut; for (let r = 80; r < 1500 && !S; r += 25) for (let a = 0; a < 6.28 && !S; a += 0.2) { const x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; if (g(x, z) < 3 || E('cityOf')(x, z, 30)) continue; const L = [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].map(([u, w]) => R.slopeAt(x + u, z + w)); if (Math.min(...L) > 0.2 && Math.max(...L) < 0.34) S = { x, z, s: L[0] }; }
    if (!S) return out; out.slopes.push(+S.s.toFixed(2));
    for (const k of ['campfire', 'hut', 'woodstore', 'farm', 'pasture', 'lumber', 'shaft', 'cavemine', 'market', 'bakery']) for (const face of [0, 2.2]) { const D = B.LIST.find(q => q[0] === k), { s } = B.make(D[1], S.x, S.z, Object.assign({ face, noClear: true }, D[2]));
      // each upright, slim stick (its triangles joined at their corners): its foot against the ground there
      const id = new Map(), up = [], find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, box = []; B.tris(s, v => { const q = v.map(p => { const key = Math.round(p.x * 500) + ',' + Math.round(p.y * 500) + ',' + Math.round(p.z * 500); let i = id.get(key); if (i === undefined) { i = up.length; id.set(key, i); up.push(i); box.push([p.x, p.y, p.z]); } return find(i); }); up[q[1]] = q[0]; up[find(q[2])] = find(q[0]); });
      const G = new Map(); box.forEach((p, i) => { const r = find(i); let b = G.get(r); if (!b) G.set(r, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], p[a]); b[a + 3] = Math.max(b[a + 3], p[a]); } });
      // the stones round a campfire: each let into its own ground, and showing
      if (k === 'campfire') for (const b of G.values()) { const x = (b[0] + b[3]) / 2, z = (b[2] + b[5]) / 2, r = Math.hypot(x, z); if (r < 0.55 || r > 0.8 || Math.max(b[3] - b[0], b[5] - b[2]) > 0.6) continue; const p = B.at(s, x, z), y = g(p[0], p[1]) - s.y; out.stones++; if (b[1] - y > 0 || b[4] - y < 0.05) out.air.push('campfire stone ' + x.toFixed(2) + ',' + z.toFixed(2) + ': from ' + (b[1] - y).toFixed(2) + ' to ' + (b[4] - y).toFixed(2)); }
      for (const b of G.values()) { const w = Math.max(b[3] - b[0], b[5] - b[2]), t = b[4] - b[1]; if (w > 0.45 || t < 0.9 || t < w * 3) continue; const p = B.at(s, (b[0] + b[3]) / 2, (b[2] + b[5]) / 2), over = s.y + b[1] - g(p[0], p[1]); if (over > 0.9) continue;   /* (a post on something: a sill, a cart, a table) */ out.posts++; if (over > 0.03 && !(s.mini && s.mini.houses || []).some(h => E('insideBox')(p[0], p[1], h.x, h.z, h.ry, h.w / 2 + 0.6, h.d / 2 + 0.6))) out.air.push(k + ' ' + (b[0]).toFixed(1) + ',' + (b[2]).toFixed(1) + ' over by ' + over.toFixed(2)); }
      for (const h of s.mini && s.mini.houses || []) { const c = Math.cos(h.ry), n = Math.sin(h.ry), W = (x, z) => [h.x + x * c + z * n, h.z - x * n + z * c]; let hi = -9; for (let x = -h.w / 2 + 0.3; x <= h.w / 2 - 0.29; x += 0.5) for (let z = -h.d / 2 + 0.3; z <= h.d / 2 - 0.29; z += 0.5) { const p = W(x, z); hi = Math.max(hi, g(p[0], p[1]) - h.y - 0.13); } if (hi > 0.02) out.under.push(k + ' ' + face + ': the ground stands ' + hi.toFixed(2) + ' over its floor');
        // walk in from three metres before the door
        const P = R.player, D = E('houseDoor')(h), a = W(D.dx, h.d / 2 + 3), b = W(D.dx, 0.2); Object.assign(P, { x: a[0], z: a[1], y: g(a[0], a[1]), vx: 0, vy: 0, vz: 0, hp: 100 }); P.peakY = P.y; P.lpx = undefined; __pump(3, 33); R.keys.KeyW = true; let d = 9; for (let i = 0; i < 240 && d > 0.7; i++) { R.cam.yaw = Math.atan2(b[0] - P.x, b[1] - P.z); R.step(1, 1 / 60); d = Math.hypot(b[0] - P.x, b[1] - P.z); } R.keys.KeyW = false; if (d > 0.7 || Math.abs(P.y - h.y - 0.13) > 0.2) out.step.push(k + ' ' + face + ': stopped ' + d.toFixed(1) + ' m short, ' + (P.y - h.y).toFixed(2) + ' m up'); }
      E('removeStruct')(s); }
    return out; });
  assert.ok(r.slopes.length && r.posts > 40 && r.stones >= 18, 'a slope, and posts and stones on it ' + J([r.slopes, r.posts, r.stones])); assert.deepEqual(r.air, [], 'posts in the air'); assert.deepEqual(r.under, [], 'floors under the ground'); assert.deepEqual(r.step, [], 'doors one cannot step into');
});

test('a field has furrows, and grass grows where it is not ploughed', { timeout: 100000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, s = B.s.farm, H = new Map(), C = new THREE.Color(); let green = 0, n = 0; const g = realmstead.groundAt;
    B.tris(s, (v, k, A) => { if (!A.color) return; for (let j = 0; j < 3; j++) { const p = v[j]; if (Math.abs(p.x) > 6.05 || p.z < -3.05 || p.z > 7.55 || p.y > 0.6) continue; const w = B.at(s, p.x, p.z), y = s.y + p.y - g(w[0], w[1]); if (y < -0.25 || y > 0.4) continue; n++; C.fromBufferAttribute(A.color, k[j]); if (C.g > C.r * 1.03) green++; if (p.z > 1.5 && p.z < 3.5) { const q = Math.round(p.x * 10); const b = H.get(q) || [9, -9]; b[0] = Math.min(b[0], y); b[1] = Math.max(b[1], y); H.set(q, b); } } });
    // ridge and furrow across the strip: how often the top of the soil rises and falls by a hand's breadth
    const L = [...H].filter(([q]) => q >= -57 && q <= -33).sort((a, b) => a[0] - b[0]).map(e => e[1][1]); let turns = 0, dir = 0, last = L[0]; for (const y of L) { if (y > last + 0.05 && dir !== 1) { dir = 1; turns++; last = y; } else if (y < last - 0.05 && dir !== -1) { dir = -1; turns++; last = y; } else if (dir === 1 && y > last || dir === -1 && y < last) last = y; }
    return { n, green, turns, wheat: s.crops ? s.crops.reduce((a, m) => a + m.count, 0) : 0 }; });
  assert.ok(r.n > 100, 'the soil was seen ' + J(r)); assert.equal(r.green, 0, 'painted grass in the field ' + J(r)); assert.ok(r.turns >= 6, 'furrows across a strip ' + J(r)); assert.ok(r.wheat > 80, 'wheat ' + J(r));
});

test('there are goods on the market\'s stalls and bread in the bakery, drawn as you come near', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, F = E('FURN'), n = () => { const o = {}; for (const k of F.ids) if (F.n[k]) o[k] = F.n[k]; return o; }, out = {}; B.stand(B.s.market, 0, 3.4, Math.PI); out.market = n(); out.stalls = B.s.market.mini && B.s.market.mini.stalls ? B.s.market.mini.stalls.length : 0; B.stand(B.s.market, 0, 60, Math.PI, B.s.market.y + 4); out.far = n(); const b = B.s.bakery; B.stand(b, 0, 0.9, Math.PI); out.bakery = n(); return out; });
  assert.equal(r.stalls, 3, 'three stalls ' + J(r)); assert.ok(Object.keys(r.market).length >= 4 && Object.values(r.market).reduce((a, b) => a + b, 0) > 25, 'goods on them ' + J(r.market)); assert.ok((r.bakery.loaf || 0) + (r.bakery.long || 0) >= 4 && (r.bakery.sack || 0) >= 2, 'bread and flour ' + J(r.bakery));
});

test('each is made in a few milliseconds, drawn in a few pieces, and gives its shapes back when it is taken down', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, out = { slow: [], heavy: [], calls: [], kept: [], cost: {} };
    for (const [k, type, o] of B.LIST) { const s0 = B.s[k], t = [], x = s0.x + 3, z = s0.z + 3; let s = null, tri = 0, corn = 0, calls = 0; for (let i = 0; i < 5; i++) { const a = performance.now(); s = E('addStruct')(type, x, z, Object.assign({ fac: null, owner: 'x', face: 0, workers: [], noClear: true }, o || {})); t.push(performance.now() - a); if (i < 4) E('removeStruct')(s); } t.sort((a, b) => a - b);
      const shapes = []; s.group.traverse(m => { if (!m.isMesh || !m.geometry) return; const G = m.geometry; calls++; const n = (G.index ? G.index.count : G.attributes.position.count) / 3; if (m.isInstancedMesh) corn += n * m.count; else tri += n; if (G.attributes.color && (G.attributes.surf || G.attributes.pave)) { const e = { gone: false }; G.addEventListener('dispose', () => { e.gone = true; }); shapes.push(e); } });
      out.cost[k] = [+t[2].toFixed(1), Math.round(tri), calls, corn]; if (t[2] > 9) out.slow.push(k); if (tri > 12000 || corn > 6000) out.heavy.push(k); if (calls > 7) out.calls.push(k); E('removeStruct')(s); if (!shapes.length || shapes.some(e => !e.gone)) out.kept.push(k); }
    return out; });
  console.log(J(r.cost)); assert.deepEqual([r.slow, r.heavy, r.calls], [[], [], []], 'ms, triangles, pieces drawn, the corn: ' + J(r.cost)); assert.deepEqual(r.kept, [], 'shapes left on the card');
});

test('a saved world gives the same buildings back', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, R = realmstead, key = s => { let n = 0, v = 0; s.group.traverse(m => { if (m.isMesh && m.geometry) { n++; v += m.geometry.attributes.position.count; } }); return [s.type, n, v, (s.stations || []).length, (s.cols || []).length].join(); }, was = {}; for (const k in B.s) was[B.s[k].id] = key(B.s[k]); const d = JSON.parse(JSON.stringify(R.serialize())); const bad = d.structs.filter(q => q.mini || q.homes || typeof q.h === 'object').length; R.loadGame(d); const out = { bad, diff: [], n: 0 }; for (const s of E('structs')) if (was[s.id]) { out.n++; if (was[s.id] !== key(s)) out.diff.push([was[s.id], key(s)]); } return out; });
  assert.equal(r.bad, 0, 'a built house is worked out again, not saved'); assert.ok(r.n >= 11, 'loaded ' + J(r)); assert.deepEqual(r.diff, []);
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
