// Small bridges meet their path, and what else stood wrong in the owner's pictures of 30 December ("fix"): a bridge in a swamp whose deck
// began with an upright front of boards a metre over the bank, the path running past it, a rail ending over the water; the stairs up a
// realm's wall, seen as a handrail hanging in the air; a black bracket in the air (a signpost far off, without the game's light and haze);
// a willow's twigs as dark upright rectangles. The ends of bridges are measured from what is walked and from the ground, the stairs with
// rays through the stones as drawn, not from the code that lays them.
// WORLDS=4242,2024,31337,7,909,993368,27182,90210 measures the bridges of eight worlds (about 40 s each) in place of three.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/bridgewall.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', WORLDS = (process.env.WORLDS || '4242,993368,27182').split(',').map(Number), J = v => JSON.stringify(v);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

async function open(seed) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(seed + ': ' + String(e && e.stack || e).slice(0, 400)));
  await pg.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(pg);
  await pg.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, seed);
  for (let i = 0; i < 240; i++) { if (await pg.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  // every road of the world laid, and the walls and decks with them
  await pg.evaluate(async () => { const E = __E; realmstead.INTRO.on = false; for (let k = 0; k < 9000 && (E('roadQueue').length || !E('roadsSmoothed')); k++) { E('processRoads')(40); __pump(1, 1 / 60); if (k % 40 === 0) await new Promise(r => setTimeout(r, 0)); } E('rebuildWalls()'); });
  return pg;
}
// both ends of every small bridge: how far its walk ends over the ground (at its middle, and at its two corners), how far its middle is from the
// middle of the path there, how steep it climbs, and whether ground stands through it
const ENDS = () => { const R = realmstead, g = R.groundAt, out = [], rd = v => Math.round(v * 100) / 100;
  const off = (x, z) => { let m = 1e9; for (const q of R.roads) for (let i = 0; i + 1 < q.pts.length; i++) { const a = q.pts[i], b = q.pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  for (const b of R.bridges) { let poke = 0; for (const r of b.ramps) { if (r.st) continue; const c = Math.cos(r.rot), s = Math.sin(r.rot); for (let u = -1; u <= 1.001; u += 0.1) for (const v of [-0.9, 0, 0.9]) { const lx = u * r.hx, lz = v * r.hz; poke = Math.max(poke, g(r.x + lx * c + lz * s, r.z - lx * s + lz * c) - (r.y0 + (r.y1 - r.y0) * (u + 1) / 2)); } }
    for (const e of [0, 1]) { const r = b.ramps[e ? b.ramps.length - 1 : 0], c = Math.cos(r.rot), s = Math.sin(r.rot), k = e ? 1 : -1, y = e ? r.y1 : r.y0, at = (al, la) => [r.x + k * (r.hx + al) * c + la * s, r.z - k * (r.hx + al) * s + la * c], X = at(0.12, 0);
      const o = { at: b.kind + ' ' + Math.round(b.x) + ',' + Math.round(b.z) + ' ' + 'AB'[e], mid: rd(y - g(...at(0, 0))), side: rd(Math.max(...[1, -1].map(q => y - g(...at(0, q * (r.hz - 0.1)))))), off: rd(off(...at(0, 0))), slope: rd(Math.abs(r.y1 - r.y0) / (2 * r.hx)), poke: rd(poke), steps: !!r.st };
      if (Math.abs(R.deckAt(X[0], X[1]) - y) < 0.06) Object.assign(o, { mid: 0, side: 0, off: 0, on: true });   // it goes on into the next bridge's deck
      out.push(o); } }
  return out; };

before(async () => {
  browser = await launch(); page = await open(WORLDS[0]);
  await page.evaluate(() => {
    const R = realmstead, E = __E, ray = new THREE.Raycaster(), V = (x, y, z) => new THREE.Vector3(x, y, z), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); mat.skinning = false;
    window.__BW = {
      // walks from one point of a line to its end with the keys, looking a stride ahead: how far it got, the greatest rise in one step, whether it got wet
      go(L, y0) { const P = R.player, A = L[0], B = L[L.length - 1]; P.x = A[0]; P.z = A[1]; P.y = (y0 === undefined ? Math.max(R.groundAt(...A), R.deckAt(...A)) : y0) + 0.05; Object.assign(P, { vx: 0, vy: 0, vz: 0, hp: 100, food: 100 }); R.step(4, 1 / 30);
        let up = 0, wet = false, was = P.y, i = 0, n = 0; R.keys.KeyW = true; for (; n < 900 && Math.hypot(P.x - B[0], P.z - B[1]) > 0.7; n++) { while (i < L.length - 1 && Math.hypot(P.x - L[i][0], P.z - L[i][1]) < 1.1) i++; R.cam.yaw = Math.atan2(L[i][0] - P.x, L[i][1] - P.z); R.step(1, 1 / 30); up = Math.max(up, P.y - was); was = P.y; if (P.y < -0.25) wet = true; } R.keys.KeyW = false;
        return { left: +Math.hypot(P.x - B[0], P.z - B[1]).toFixed(1), up: +up.toFixed(2), wet, y: P.y }; },
      // the road's own line over a bridge, from 5 m before what is walked of it to 5 m past it, half a metre at a time
      line(b) { let best = null, bd = 1e9; for (const r of R.roads) for (let i = 0; i + 1 < r.pts.length; i++) { const a = r.pts[i], c = r.pts[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(1, ((b.x - a[0]) * dx + (b.z - a[1]) * dz) / l / l)), d = Math.hypot(b.x - a[0] - dx * t, b.z - a[1] - dz * t) + 5 * (1 - Math.abs(dx / l * b.ux + dz / l * b.uz)); if (d < bd) { bd = d; best = [r, i, t]; } }
        const [r, i0, t0] = best, P = []; let half = 0; for (const q of b.ramps) half = Math.max(half, Math.hypot(q.x - b.x, q.z - b.z) + q.hx); half += 5;
        for (const s of [-1, 1]) { const o = []; let i = i0, t = t0, left = half, p = [r.pts[i0][0] + (r.pts[i0 + 1][0] - r.pts[i0][0]) * t0, r.pts[i0][1] + (r.pts[i0 + 1][1] - r.pts[i0][1]) * t0]; while (left > 0) { const q = r.pts[s > 0 ? i + 1 : i]; if (!q) break; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.5) { i += s; if (i < 0 || i + 1 >= r.pts.length) break; if (l < 1e-6) continue; p = [q[0], q[1]]; left -= l; } else { p = [p[0] + (q[0] - p[0]) * 0.5 / l, p[1] + (q[1] - p[1]) * 0.5 / l]; left -= 0.5; } o.push(p); } if (s < 0) P.push(...o.reverse()); else P.push(...o); }
        return { P, whole: P.length > half * 3.4 }; },
      // the parts of the walls as drawn, near a place, and a ray through them: how far to the first
      parts(x, z, r) { const L = []; for (const m of E('wallMeshes')) { const c = m.userData.wc; if (!c || m.name || m.material === E('gateFlagMat')) continue; for (let j = 0; j < c.M0.length; j += 16) if (Math.hypot(c.M0[j + 12] - x, c.M0[j + 14] - z) < r) { const q = new THREE.Mesh(m.geometry, mat); q.matrixAutoUpdate = false; q.matrixWorld.fromArray(c.M0, j); L.push(q); } } return L; },
      hit(L, p, d, far) { ray.set(V(...p), V(...d)); ray.near = 0; ray.far = far; const h = ray.intersectObjects(L)[0]; return h ? h.distance : null; },
      flights() { return E('wallDebug').steps.filter(s => s.rail); } };
  });
});
after(async () => { if (browser) await browser.close(); });

test('every small bridge begins and ends on its path: no step, no gap, no corner over the water', { timeout: 540000 }, async () => {
  const all = []; for (const w of WORLDS) { const pg = w === WORLDS[0] ? page : await open(w); for (const e of await pg.evaluate(ENDS)) all.push({ w, ...e }); if (pg !== page) await pg.context().close(); }
  const bad = f => all.filter(f), say = L => L.length + ' of ' + all.length + ': ' + L.slice(0, 8).map(J).join('\n  '); console.log('ends', all.length, 'with steps', all.filter(e => e.steps).length, 'into another deck', all.filter(e => e.on).length);
  assert.ok(all.length >= 70, 'the small bridges of these worlds ' + all.length);
  const step = bad(e => Math.abs(e.mid) > 0.2); assert.equal(step.length, 0, 'ends whose middle stands over the ground or under it, ' + say(step));
  const side = bad(e => e.side > 0.45 && !e.steps); assert.ok(side.length <= all.length * 0.02, 'ends with a corner in the air, ' + say(side));
  const off = bad(e => e.off > 0.7); assert.equal(off.length, 0, 'ends beside their path, ' + say(off));
  const steep = bad(e => e.slope > 0.3 && !e.steps); assert.equal(steep.length, 0, 'ends too steep, ' + say(steep));
  const poke = bad(e => e.poke > 0.03); assert.equal(poke.length, 0, 'bridges with ground through their boards, ' + say(poke));
});

test('one walks along the path onto every bridge and over it, from either side, without a jump', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => { const o = []; for (const b of realmstead.bridges) { const { P, whole } = __BW.line(b); if (!whole) { o.push({ at: b.key, short: true }); continue; } for (const L of [P, P.slice().reverse()]) o.push({ at: b.kind + ' ' + b.key, ...__BW.go(L) }); } return o; });
  const w = r.filter(q => !q.short); console.log('walks', w.length, J(w.slice(0, 4))); assert.ok(w.length >= 12, 'bridges walked ' + J(r));
  assert.deepEqual(w.filter(q => q.left > 0.8 || q.wet), [], 'walks that were stopped or ended in the water');
  assert.deepEqual(w.filter(q => q.up > 0.32), [], 'walks with a step up of more than a foot at once');
});

test('the stairs up a realm’s wall are solid stone: closed to the ground at their side, the rail standing on them', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, A = __BW.flights(), o = { n: A.length, looked: 0, open: 0, under: 0, bare: 0, posts: 0, eg: [] };
    for (const s of A.filter((q, i) => i % Math.ceil(A.length / 10) === 0)) { const c = Math.cos(s.rot), n = Math.sin(s.rot), L = __BW.parts(s.x, s.z, 14), top = u => s.y0 + (s.y1 - s.y0) * (u + s.hx) / (2 * s.hx);
      for (let u = -s.hx + 0.8; u < s.hx - 0.2; u += 0.45) { const x = s.x + u * c, z = s.z - u * n;
        // from the side, a man's length away, at every height between the grass and the tread: stone, no farther off than the stair is wide
        for (let y = R.groundAt(x + n * 0.95, z + c * 0.95) + 0.2; y < top(u) - 0.25; y += 0.3) { o.looked++; const d = __BW.hit(L, [x + n * 3, y, z + c * 3], [-n, 0, -c], 6); if (d === null || 3 - d < 0.8) { o.open++; if (o.eg.length < 4) o.eg.push([Math.round(x), Math.round(z), +y.toFixed(1), d && +(3 - d).toFixed(2)]); } }
        // under the rail's line there is a tread to stand on
        o.posts++; const d = __BW.hit(L, [x + n * 0.86, top(u) + 0.42, z + c * 0.86], [0, -1, 0], 6); if (d === null || d > 0.65) o.bare++; } }
    return o; });
  console.log('stairs', J(r)); assert.ok(r.n > 20 && r.looked > 300, 'the flights of stairs looked at ' + J(r));
  assert.ok(r.open <= r.looked * 0.01, 'places at a stair’s side where one sees in under its steps ' + J(r)); assert.ok(r.bare <= r.posts * 0.02, 'places where the rail stands beside the steps ' + J(r));
});

test('one walks up those stairs onto the wall and down again', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const A = __BW.flights(), o = []; for (const s of [0.1, 0.4, 0.7].map(q => A[Math.floor(A.length * q)])) { const c = Math.cos(s.rot), n = Math.sin(s.rot), L = []; for (let u = -s.hx - 0.7; u < s.hx - 0.25; u += 0.5) L.push([s.x + u * c, s.z - u * n]); const up = __BW.go(L), dn = __BW.go(L.slice().reverse(), up.y); o.push({ at: [Math.round(s.x), Math.round(s.z)], up: +(up.y - s.y0).toFixed(1), want: +(s.y1 - s.y0).toFixed(1), left: up.left, dn: +(dn.y - s.y0).toFixed(1), back: dn.left }); } return o; });
  for (const q of r) assert.ok(q.left < 0.8 && q.up > q.want * 0.8 && q.back < 0.8 && q.dn < 0.7, 'up and down the stairs ' + J(r));
});

test('signposts stand in the game’s own light and haze, and a willow’s twigs are thin and end in a tip', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead; for (let i = 0; i < 3000 && (!R.signs || R.signJob || !R.signs.children.length); i++) __pump(1, 16.7);
    const S = R.signs, plain = S.children.filter(o => o.material.type === 'MeshLambertMaterial' || o.material.type === 'MeshBasicMaterial').length, o = { signs: S.userData.posts, things: S.children.length, plain, twigs: [] };
    for (const g of E('FLORA').willow.slice(0, 2)) { const P = g.attributes.position, U = g.attributes.uv, L = g.attributes.fl, I = g.index.array, rows = new Map(); let n = 0, wide = 0, blunt = 0; const across = new Map();
      // each strand is a ladder of rungs, two points at one height; it ends where no further length hangs from a rung
      for (let i = 0; i < P.count; i++) if (L.getX(i) === 5) { const k = P.getY(i).toFixed(3) + '|' + L.getY(i).toFixed(3); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(i); }
      const rung = []; for (const q of rows.values()) for (let a = 0; a + 1 < q.length; a += 2) { const [i, j] = [q[a], q[a + 1]]; rung.push({ w: Math.hypot(P.getX(i) - P.getX(j), P.getZ(i) - P.getZ(j)), i, j }); } n = rung.length; wide = Math.max(...rung.map(q => q.w));
      // the lowest rung of each: the one whose points are only ever the lower ones of their faces
      const lower = new Set(), upper = new Set(); for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (L.getX(v[0]) !== 5) continue; const top = Math.max(...v.map(q => P.getY(q))); for (const q of v) (P.getY(q) > top - 1e-6 ? upper : lower).add(q); }
      const at = new Map(); for (const q of upper) at.set(P.getX(q).toFixed(2) + ',' + P.getY(q).toFixed(2) + ',' + P.getZ(q).toFixed(2), 1); const tips = rung.filter(q => lower.has(q.i) && !upper.has(q.i) && !at.has(P.getX(q.i).toFixed(2) + ',' + P.getY(q.i).toFixed(2) + ',' + P.getZ(q.i).toFixed(2))); blunt = tips.filter(q => q.w > 0.12).length; o.twigs.push({ n, wide: +wide.toFixed(2), tips: tips.length, blunt }); }
    return o; });
  console.log('signs and twigs', J(r)); assert.ok(r.signs >= 5, 'signposts in this world ' + J(r)); assert.equal(r.plain, 0, 'parts of signposts without the game’s light and haze ' + J(r)); assert.ok(r.things <= r.signs * 2, 'things drawn for the signposts ' + J(r));
  for (const q of r.twigs) assert.ok(q.tips > 50 && q.wide < 0.4 && q.blunt === 0, 'a willow’s twigs: their greatest width, how many end, how many of them cut off square ' + J(r.twigs));
});

test('one never sees through between the squares of land that are loaded and the land beyond, also while a square is missing', { timeout: 240000 }, async () => {
  const r = await page.evaluate(async () => {
    const E = __E, R = realmstead, P = R.player, F = E('FARL'), H = E('heightAt'), C = 48, chunks = E('chunks'), X = 208, Z = 281, W = 480, Hh = 270;
    for (let k = 0; k < 14; k++) { P.x = X; P.z = Z; P.y = Math.max(R.groundAt(X, Z), 0); P.vx = P.vy = P.vz = 0; P.hp = 100; __pump(30, 1 / 60); await new Promise(q => setTimeout(q, 0)); }
    // the far land's own cut, out of its shader's text, on a plain material: all else of that shader is only its look. (Both kinds of land show the side the game
    // shows and no other: with their undersides drawn too, the crack is filled and the check sees nothing.)
    const sh = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }; F.mat.onBeforeCompile(sh); const f = sh.fragmentShader, at = f.indexOf('{ vec2 mu=(vClayP.xz-maskO)/maskS;'); let end = at, deep = 0; do { if (f[end] === '{') deep++; if (f[end] === '}') deep--; end++; } while (deep); const cut = f.slice(at, end);
    const cv = document.createElement('canvas'), ren = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true }); ren.setPixelRatio(1); ren.setSize(W, Hh, false); ren.setClearColor(0xff00ff, 1);
    const V = 'varying vec3 vClayP; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vClayP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', far = new THREE.ShaderMaterial({ side: F.mat.side, uniforms: { mask: F.U.mask, maskO: F.U.maskO, maskS: F.U.maskS }, vertexShader: V, fragmentShader: 'varying vec3 vClayP; uniform sampler2D mask; uniform vec2 maskO; uniform float maskS; void main(){ ' + cut + ' gl_FragColor=vec4(0.1,0.2,0.4,1.0); }' });
    const gl = ren.getContext(), px = new Uint8Array(W * Hh * 4), cam = new THREE.PerspectiveCamera(24, W / Hh, 0.5, 4000), sc = new THREE.Scene(), T = new Map(), mg = (a, b) => { const k = (b * W + a) * 4; return px[k] > 230 && px[k + 1] < 25 && px[k + 2] > 230; };
    F.mesh.updateMatrixWorld(); for (const m of [F.mesh, F.inn]) { const g = m.geometry.clone(); g.clearGroups(); g.setDrawRange(0, Infinity); const q = new THREE.Mesh(g, far); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
    for (const c of chunks.values()) if (c.group && c.terrain) { c.terrain.updateMatrixWorld(); const q = new THREE.Mesh(c.terrain.geometry, new THREE.MeshBasicMaterial({ color: '#5f7050', side: c.terrain.material.side })); q.matrixAutoUpdate = false; q.matrix.copy(c.terrain.matrixWorld); q.frustumCulled = false; sc.add(q); T.set(c, q); }
    const D = F.maskData, O = F.U.maskO.value, pcx = Math.floor(X / C), pcz = Math.floor(Z / C), L = []; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const d = Math.hypot(i, j), c = chunks.get(E('ck')(pcx + i, pcz + j)); if (d < 2.5 || d > 5.2 || !T.has(c)) continue; const x = (pcx + i + 0.5) * C, z = (pcz + j + 0.5) * C, l = Math.hypot(x - X, z - Z), h0 = H(x - (x - X) / l * 24, z - (z - Z) / l * 24), h1 = H(x + (x - X) / l * 30, z + (z - Z) / l * 30); if (h0 > 0.5 && h1 - h0 > 4) L.push([h1 - h0, c, x, z]); }
    L.sort((a, b) => b[0] - a[0]); const out = { cut: cut.length, loaded: T.size, squares: 0, land: 1e9, through: 0, worst: null };
    for (const [, c, x, z] of L.slice(0, 8)) { const o = ((Math.floor(z / C) - Math.round(O.y / C)) * F.MN + Math.floor(x / C) - Math.round(O.x / C)) * 4, was = D.slice(o, o + 4); for (let q = 0; q < 4; q++) D[o + q] = 0; F.maskTex.needsUpdate = true; T.get(c).visible = false; out.squares++;
      cam.position.set(X, P.y + 1.7, Z); cam.lookAt(x, H(x, z) + 2, z); cam.updateMatrixWorld(); ren.render(sc, cam); gl.readPixels(0, 0, W, Hh, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0, land = 0;
      for (let a = 0; a < W; a++) { let top = Hh - 1; while (top >= 0 && mg(a, top)) top--; land += top + 1; for (let b = 0; b < top; b++) if (mg(a, b)) n++; } out.through += n; out.land = Math.min(out.land, land); if (!out.worst || n > out.worst[2]) out.worst = [Math.round(x), Math.round(z), n];
      T.get(c).visible = true; for (let q = 0; q < 4; q++) D[o + q] = was[q]; F.maskTex.needsUpdate = true; }
    ren.dispose(); return out; });
  console.log('through the land', J(r)); assert.ok(r.squares >= 5 && r.loaded > 40 && r.land > 20000, 'land looked at ' + J(r)); assert.ok(r.through <= 40, 'dots of the picture one sees through between the land that is loaded and the land beyond ' + J(r));
});

test('no page errors', () => assert.deepEqual(errors, []));
