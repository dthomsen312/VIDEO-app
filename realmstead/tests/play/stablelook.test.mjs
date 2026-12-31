// The stable and the drying green (the owner's pictures of 31 December, with one word: "fix"). A horse's rump stood out of the boards at
// the back of a stable and another's muzzle through the same boards; the thatch's edge was a strip of brown and white squares like a
// film's; the straw in the boxes was a bright patchwork and shone through the half doors in yellow lines; the sawn ends of boards glowed
// orange; the wash hung half a hand under its rope, its hem cut into stairs. Walls, ropes and straw are measured here on the shapes that
// are drawn, a beast by how far it reaches before and behind its middle.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/stablelook.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
const J = JSON.stringify;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, T = THREE, P = R.player; __pump(5); R.INTRO.on = false; P.god = 1;
    window.J = JSON.stringify;
    const has = n => E('typeof ' + n) !== 'undefined', lum = c => { const q = new T.Color(c); return q.r * q.r * 0.28 + q.g * q.g * 0.62 + q.b * q.b * 0.1; };
    window.__K = {
      has, lum,
      go(x, z, n) { for (let i = 0; i < (n || 4); i++) { Object.assign(P, { x, z, y: R.groundAt(x, z), vx: 0, vz: 0, vy: 0, hp: 100, food: 90, peakY: 1e3 }); __pump(2); } },
      // an outskirt piece as it is drawn, in its own frame: each part's shape, place, surface and colour
      parts(o) { const L = []; E('yardParts')(o, new T.Matrix4(), (B, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { const m = new T.Matrix4().multiplyMatrices(B, E('TRS')(x, y, z, ry || 0, sx, sy, sz, rx)); L.push({ g, m, c, surf: E('PSURF') }); }, x => x); return L; },
      // every corner of a part's triangles, three and three
      tris(p, f) { const A = p.g.attributes.position, I = p.g.index, n = I ? I.count : A.count, v = [new T.Vector3(), new T.Vector3(), new T.Vector3()]; for (let i = 0; i + 2 < n; i += 3) { for (let k = 0; k < 3; k++) { const j = I ? I.getX(i + k) : i + k; v[k].set(A.getX(j), A.getY(j), A.getZ(j)).applyMatrix4(p.m); } f(v[0], v[1], v[2]); } },
      // how a kind stands out from its middle: nose, rump, half its width there and at its flanks (measured on the drawn beasts, standing and walking)
      BODY: { horse: [1.42, 1.1, 0.12, 0.2, 0.28], cow: [1.78, 1.18, 0.16, 0.22, 0.38], deer: [0.98, 0.76, 0.08, 0.15, 0.22], sheep: [0.84, 0.58, 0.1, 0.2, 0.26] },
      corners(k, x, z, a) { const b = K.BODY[k], s = Math.sin(a), c = Math.cos(a), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]; return [at(-b[2], b[0]), at(b[2], b[0]), at(-b[3], -b[1]), at(b[3], -b[1]), at(-b[4], b[0] * 0.35), at(b[4], b[0] * 0.35), at(-b[4], -b[1] * 0.6), at(b[4], -b[1] * 0.6)]; },
    }; const K = window.__K;
    window.__shot = (obj, dir, up, W, H, ppm) => {   // (as photos.test.mjs: a thing by itself, seen square on, a sun behind the eye's shoulder)
      const S = new T.Scene(), D = new T.Vector3(...dir), U = new T.Vector3(...up); S.add(obj); obj.frustumCulled = false; obj.updateMatrixWorld(true);
      S.add(new T.HemisphereLight(0xffffff, 0xffffff, 0.7)); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.copy(D).multiplyScalar(12).addScaledVector(U, 5); S.add(sun); S.add(sun.target);
      const w = Math.round(W * ppm), h = Math.round(H * ppm), rt = new T.WebGLRenderTarget(w, h), cam = new T.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 60); cam.position.copy(D).multiplyScalar(20); cam.up.copy(U); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      const r = R.renderer, cut = E('SEE'), n0 = cut.n.value, r0 = cut.r.value; cut.n.value = 0; cut.r.value = 0; const px = new Uint8Array(w * h * 4);
      r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(true, true, true); r.render(S, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); cut.n.value = n0; cut.r.value = r0; rt.dispose();
      const m = [0, 0, 0]; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) { m[0] += px[i]; m[1] += px[i + 1]; m[2] += px[i + 2]; n++; } return m.map(v => v / Math.max(1, n));
    };
  });
});

after(async () => { if (browser) await browser.close(); });

test('a town’s horses stand whole in their boxes, on the boards, by night; no part of one is in a wall or a shut door on its way out, in or round, and by day they are in the paddock', { timeout: 500000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, E = __E, K = __K, out = [];
    const box = E('YD').stall(); box.computeBoundingBox(); const bb = box.boundingBox;   // the box as it is drawn
    for (const t of [4, 6]) { const c = R.cities[t], l = c.l27, S = l && l.stable; if (!S) continue; { const b = S.bay[2], dx = l.pad.x - b.x, dz = l.pad.z - b.z, d = Math.hypot(dx, dz); K.go(l.pad.x + dx / d * (l.pad.hx + 4), l.pad.z + dz / d * (l.pad.hx + 4), 10); } E('cityTick')();   // (you stand beyond the paddock, in nobody's way)
       for (let i = 0; i < 60 && !c.spawned; i++) __pump(2); E('running=false');
      const o = c.outsk.filter(o => o.t === 'stable').sort((a, b) => Math.hypot(a.x - S.bay[2].x, a.z - S.bay[2].z) - Math.hypot(b.x - S.bay[2].x, b.z - S.bay[2].z))[0], cs = Math.cos(o.ry), sn = Math.sin(o.ry), loc = (x, z) => [(x - o.x) * cs - (z - o.z) * sn, (x - o.x) * sn + (z - o.z) * cs], y0 = R.groundAt(o.x, o.z);
      const q = { town: t, n: 0, steps: 0, wall: 0, back: 0, door: 0, jump: 0, sunk: 0, night: 0, day: 0, turned: 0, trips: 0, ex: [] }, door = i => K.has('mewDoor') ? E('mewDoor')(o).a[i] : 0;
      const run = (T, n) => { for (let i = 0; i < n; i++) { E('time=Math.floor(time)+' + T); E('land27Tick')(0.05); for (const m of c.steeds || []) { q.steps++; const was = m._was; if (was && Math.hypot(m.x - was[0], m.z - was[1]) > 0.35) q.jump++; m._was = [m.x, m.z]; const bi = m.i, bx = -5.6 + bi * 2.8, [u, v] = loc(m.x, m.z);
          if (v < 1.9 && Math.abs(u) < 7 && Math.abs(m.y - y0 - 0.27) > 0.06) q.sunk++;   // (the straw lies on boards a hand over the ground)
          if (Math.abs(u) > 9 || Math.abs(v) > 5) continue; let bad = '';
          for (const [x, z] of K.corners('horse', m.x, m.z, m.faceS)) { const [a, b] = loc(x, z); if (Math.abs(a) > 7.05 || b < -2.5 || b > 2.5) { if (v < 2.4 && Math.abs(u) < 7 && b <= 2.5) bad = 'through the outer wall'; continue; } if (b > bb.max.z - 0.005) { if (Math.abs(a - bx) > 0.66) bad = 'in the front wall'; else if (door(bi) < 0.9) bad = 'through its shut door'; } else if (Math.abs(a - bx) > bb.max.x + 0.02) bad = 'in a side wall'; else if (b < bb.min.z - 0.02) bad = 'behind the back wall'; }
          if (bad) { q[bad[0] === 'b' ? 'back' : bad.includes('door') ? 'door' : 'wall']++; if (q.ex.length < 6 && !q.ex.some(e => e[0] === bad)) q.ex.push([bad, 'box ' + bi, m.at, +(u - bx).toFixed(2), +v.toFixed(2), +(m.faceS - o.ry).toFixed(2)]); } } } };
      run(0.3, 200); q.n = (c.steeds || []).length; run(0.7, 5200); q.night = c.steeds.filter(m => m.at === 'stall').length; q.shutN = [0, 1, 2, 3, 4].filter(i => door(i) < 0.01).length; run(0.3, 5200); q.day = c.steeds.filter(m => m.at === 'pad').length; q.shutD = [0, 1, 2, 3, 4].filter(i => door(i) < 0.01).length; out.push(q); E('running=true'); }
    return out; });
  console.log(r.map(J).join('\n')); assert.ok(r.length >= 2, 'two stables looked at');
  for (const q of r) { const say = 'town ' + q.town + ': ' + J(q); assert.ok(q.n >= 4, say); assert.equal(q.back, 0, 'a horse stands through the back wall. ' + say); assert.equal(q.wall, 0, 'a horse is in a wall. ' + say); assert.equal(q.door, 0, 'a horse goes through a shut door. ' + say); assert.equal(q.sunk, 0, 'a horse stands in the floor. ' + say); assert.equal(q.jump, 0, say); assert.equal(q.night, q.n, 'all are in by night. ' + say); assert.ok(q.day >= q.n - 1, 'all but one are out by day. ' + say); assert.equal(q.shutN + q.shutD, 10, 'the doors are shut again. ' + say); }
});

test('a horse, a cow, a deer and a sheep beside a house, walking and turning on the spot, keep nose, rump and flanks out of its walls', { timeout: 500000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, E = __E, K = __K, c = R.cities[4], out = {}, H = c.houses.filter(h => !h.hall && h.w > 4).slice(0, 40), rnd = E('mulberry')(77); K.go(c.x, c.z, 12);
    const inW = (w, x, z) => { if (w.gate || w.under || w.off || w.animal || (w.lo !== undefined && w.lo > R.groundAt(x, z) + 1.4)) return false; const dx = x - w.x, dz = z - w.z; if (w.post) return Math.hypot(dx, dz) < w.pr - 0.04; const a = w.rot || 0, u = dx * Math.cos(a) - dz * Math.sin(a), v = dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(u) < w.hx - 0.04 && Math.abs(v) < w.hz - 0.04; };
    for (const m of R.mobs) if (E('FAUNA')[m.kind]) m.dead = true; __pump(1); const L = []; let k = 0;
    for (const kind of ['horse', 'cow', 'deer', 'sheep']) for (let i = 0; i < 9; i++) { const h = H[(k++ * 7) % H.length], s = i % 4, b = K.BODY[kind], ca = Math.cos(h.ry), sa = Math.sin(h.ry), off = E('FAUNA')[kind].r + 0.12, u = s < 2 ? (rnd() - 0.5) * h.w * 0.7 : (s === 2 ? 1 : -1) * (h.w / 2 + off), v = s < 2 ? (s ? 1 : -1) * (h.d / 2 + off) : (rnd() - 0.5) * h.d * 0.7, x = h.x + u * ca + v * sa, z = h.z - u * sa + v * ca, m = E('spawnAnimal')(kind, x, z, { tamed: true }); m.t0 = [x, z]; m.home = null; m.turn = (i % 2 ? 1 : -1) * (0.8 + rnd()); L.push(m); }
    const q = { frames: 0, looked: 0, inside: 0, by: {}, ex: [] }; const mid = [H[0].x, H[0].z];
    // (each stands where its own ring just lets it, a wall beside it, and turns; now and then it takes some steps toward the wall. The player stands by, moving from house to house)
    for (let f = 0; f < 260; f++) { const w = L[Math.floor(f / 65) * 9 % L.length]; Object.assign(R.player, { x: w.x + 6, z: w.z + 6, y: R.groundAt(w.x + 6, w.z + 6), vx: 0, vz: 0, hp: 100 });
      for (const m of L) { if (m.dead) { m.dead = false; } m.hp = m.maxHp; m.flee = 0; m.goal = null; m.think = 9; m.stay = true; m.face = m.face + m.turn * 0.05; if (f % 40 > 28) { m.x += Math.sin(m.face) * 0.05; m.z += Math.cos(m.face) * 0.05; R.pushOut(m, false); } }
      __pump(1); q.frames++; if (f < 12) continue;   // (they come to rest where there is room)
      for (const m of L) { if (m.dead || !R.mobs.includes(m) || Math.hypot(m.x - R.player.x, m.z - R.player.z) > 55) continue; q.looked++; for (const [x, z] of K.corners(m.kind, m.rig.g.position.x, m.rig.g.position.z, m.rig.g.rotation.y)) { const w = E('colsNear')(x, z).find(w => inW(w, x, z)); if (w) { q.inside++; q.by[m.kind] = (q.by[m.kind] || 0) + 1; if (q.ex.length < 8) { const s = Math.sin(m.rig.g.rotation.y), c = Math.cos(m.rig.g.rotation.y), dx = x - m.x, dz = z - m.z; q.ex.push([m.kind, L.indexOf(m), f, 'corner ' + (dx * c - dz * s).toFixed(2) + ',' + (dx * s + dz * c).toFixed(2), J({ hx: w.hx, hz: w.hz, post: w.pr, at: [+(w.x - m.x).toFixed(2), +(w.z - m.z).toFixed(2)], y: w.y0, h: w.hh })]); } break; } } } }
    for (const m of L) { m.dead = true; } __pump(1); return q; });
  console.log(J(r)); assert.ok(r.looked > 1500, 'they were looked at: ' + J(r)); assert.equal(r.inside, 0, 'part of a beast is in a wall: ' + J(r));
});

test('the wash hangs on its rope: the rope runs from post to post, each piece’s upper edge on it all along; its hem is one line without steps, its folds are soft; you see nobody through it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, E = __E, K = __K, V = (g, m, i) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, i).applyMatrix4(m), out = { lines: 0, cloths: 0, off: 0, step: 0, hem: 0, fold: 0, post: 0, seen: 0, blocked: 0, beside: 0, ex: [] };
    const all = R.cities.flatMap(c => (c.outsk || []).filter(o => o.t === 'dryline')); for (const o of all) { const L = K.parts(o), YC = E('YC'); out.lines++;
      const pts = p => { const a = []; for (let i = 0; i < p.g.attributes.position.count; i++) a.push(V(p.g, p.m, i)); return a; }, span = a => { let lo = 1e9, hi = -1e9; for (const p of a) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); } return [lo, hi]; };
      const rope = L.filter(p => p.c === YC.rope).map(pts).sort((a, b) => (span(b)[1] - span(b)[0]) - (span(a)[1] - span(a)[0]))[0], [r0, r1] = span(rope); out.post = Math.max(out.post, Math.abs(r0 + 2.6), Math.abs(r1 - 2.6));
      const xs = [...new Set(rope.map(p => Math.round(p.x * 500)))].sort((a, b) => a - b), ringed = []; for (const x of xs) { const a = rope.filter(p => Math.abs(p.x - x / 500) < 0.03), y = a.reduce((s, p) => s + p.y, 0) / a.length; if (!ringed.length || x / 500 - ringed[ringed.length - 1][0] > 0.05) ringed.push([x / 500, y]); }
      const ropeY = x => { for (let i = 0; i + 1 < ringed.length; i++) if (x <= ringed[i + 1][0] || i + 2 === ringed.length) { const [a, b] = [ringed[i], ringed[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } };
      for (const p of L.filter(p => p.surf > 3.55 && p.surf < 3.95)) { out.cloths++; const a = pts(p), [x0, x1] = span(a), n = Math.round((x1 - x0 - 0.06) / 0.05); let last = null;
        // (its edges between two of its own points: what the eye sees there)
        const top = [], hem = []; for (let i = 0; i <= n; i++) { const x = x0 + 0.03 + (x1 - x0 - 0.06) * i / n; let hi = -1e9, lo = 1e9; K.tris(p, (A, B, C) => { for (const [q, w] of [[A, B], [B, C], [C, A]]) if ((q.x - x) * (w.x - x) <= 0 && Math.abs(q.x - w.x) > 1e-6) { const y = q.y + (w.y - q.y) * (x - q.x) / (w.x - q.x); hi = Math.max(hi, y); lo = Math.min(lo, y); } }); top.push(hi - ropeY(x)); hem.push(lo - ropeY(x)); }
        const d = Math.max(...top.map(Math.abs)); if (d > out.off) { out.off = d; out.ex = [o.x, o.z, p.c, +d.toFixed(3)]; } for (let i = 1; i < hem.length; i++) out.step = Math.max(out.step, Math.abs(hem[i] - hem[i - 1])); out.hem = Math.max(out.hem, Math.max(...hem) - Math.min(...hem));
        // how sharply its light turns from one point to the next
        const N = p.g.attributes.normal, I = p.g.index, at = i => new THREE.Vector3().fromBufferAttribute(N, i); for (let i = 0; i < I.count; i += 3) for (const [q, w] of [[0, 1], [1, 2], [2, 0]]) { const a = I.getX(i + q), b = I.getX(i + w), A = p.g.attributes.position; if (Math.abs(A.getY(a) - A.getY(b)) > 0.02 || A.getY(a) > -0.06) continue; out.fold = Math.max(out.fold, at(a).angleTo(at(b)) * 57.3); } }
      // someone behind a sheet, and beside it
      if (out.lines % 6 === 1) { const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), W = (u, v) => [o.x + u * c + v * s, o.z - u * s + v * c], y0 = R.groundAt(o.x, o.z), sheets = L.filter(p => p.surf > 3.55 && p.surf < 3.95).map(p => span(pts(p))); for (const [a, b] of sheets) { const m = (a + b) / 2, [x, z] = W(m, 1.5), [X, Z] = W(m, -1.5); out.seen++; if (E('doorBar')(x, y0 + 1.6, z, X, y0 + 1.5, Z)) out.blocked++; } const [x, z] = W(2.45, 1.5), [X, Z] = W(2.45, -1.5); if (E('doorBar')(x, y0 + 1.6, z, X, y0 + 1.5, Z)) out.beside++; } }
    for (const k of ['off', 'step', 'hem', 'fold', 'post']) out[k] = +out[k].toFixed(3); return out; });
  console.log(J(r)); assert.ok(r.lines > 20 && r.cloths > 60, 'lines of washing: ' + J(r));
  assert.ok(r.off <= 0.02, 'its upper edge lies on the rope, to two centimetres: ' + J(r)); assert.ok(r.post <= 0.06, 'the rope reaches both posts: ' + J(r)); assert.ok(r.step <= 0.012 && r.hem <= 0.04, 'the hem is one line: ' + J(r)); assert.ok(r.fold <= 30, 'its folds are soft: ' + J(r));
  assert.ok(r.seen > 5 && r.blocked === r.seen && r.beside === 0, 'a sheet hides who stands behind it: ' + J(r));
});

test('the straw in a box is as dark as its boards, lies in one piece from wall to wall and stops short of the door; through a half door nothing bright is seen', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, E = __E, K = __K, o = R.cities[4].outsk.find(o => o.t === 'stable'), YD = E('YD'), L = K.parts(o), T = THREE, stall = YD.stall(), bed = L.filter(p => p.g === YD.stallbed()), wall = L.find(p => p.g === stall), out = { beds: bed.length, wall: +K.lum(wall.c).toFixed(3), bed: +Math.max(...bed.map(p => K.lum(p.c))).toFixed(3) };
    const b = new T.Box3().setFromBufferAttribute(bed[0].g.attributes.position), s = new T.Box3().setFromBufferAttribute(stall.attributes.position); out.short = +(2.42 - b.max.z).toFixed(3); out.sides = +Math.max(b.min.x - s.min.x, s.max.x - b.max.x, b.min.z - s.min.z).toFixed(3);
    // looked at from outside, a millimetre at a time, across a shut half door: what is seen between its boards
    const door = K.has('mewLow') ? { g: E('mewLow')(), m: new T.Matrix4().makeTranslation(-5.6 + E('MEW').hx, 0.28, E('MEW').hz), c: E('YC').old } : null, ray = new T.Raycaster(), mat = new T.MeshBasicMaterial({ side: T.DoubleSide }), M = L.concat(door ? [door] : []).map(p => { const m = new T.Mesh(p.g, mat); m.matrixAutoUpdate = false; m.matrix.copy(p.m); m.matrixWorld.copy(p.m); m.c = p.c; return m; });
    let n = 0, gap = 0, bright = 0, run = 0, wide = 0; for (const y of [0.42, 0.85, 1.05]) for (let x = -0.6; x <= 0.6; x += 0.001) { ray.set(new T.Vector3(-5.6 + x, y, 6), new T.Vector3(0, 0, -1)); const h = ray.intersectObjects(M)[0]; n++; if (h && h.point.z > 2.4) { run = 0; continue; } gap++; run++; wide = Math.max(wide, run); if (h && K.lum(h.object.c) > 0.1) bright++; } Object.assign(out, { n, gap: +(gap / n).toFixed(3), wide, bright }); return out; });
  console.log(J(r)); assert.equal(r.beds, 5); assert.ok(r.bed < r.wall * 2.4, 'the straw is as dark as the boards behind it: ' + J(r)); assert.ok(r.short >= 0.1, 'it stops short of the door: ' + J(r)); assert.ok(r.sides <= 0.03, 'it reaches the walls: ' + J(r)); assert.ok(r.wide <= 4 && r.gap < 0.03, 'the gaps between a door’s boards are thin: ' + J(r)); assert.equal(r.bright, 0, 'nothing bright shows through them: ' + J(r));
});

test('over each half door its upper leaf stands open: as wide as the doorway, clear of the wall by a gap one sees, on hinges at the door’s post', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, K = __K, o = R.cities[4].outsk.find(o => o.t === 'stable'), YD = E('YD'); if (!YD.stableleaf) return { n: 0 }; const L = K.parts(o), leaf = L.filter(p => p.g === YD.stableleaf()), out = { n: leaf.length, wide: [], gap: [], post: [], tris: 0 };
    leaf.forEach((p, i) => { const b = new THREE.Box3(), v = new THREE.Vector3(), A = p.g.attributes.position; let far = null; for (let j = 0; j < A.count; j++) { v.fromBufferAttribute(A, j).applyMatrix4(p.m); b.expandByPoint(v); } out.wide.push(+(b.max.x - b.min.x).toFixed(2)); out.gap.push(+(b.min.z - 2.475).toFixed(3)); out.post.push(+(-5.6 + i * 2.8 - b.max.x).toFixed(2)); });
    for (const p of L) out.tris += (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3; return out; });
  console.log(J(r)); assert.equal(r.n, 5, 'five leaves: ' + J(r)); assert.ok(r.wide.every(v => v > 1.15), 'as wide as a door: ' + J(r)); assert.ok(r.gap.every(v => v > 0.02 && v < 0.12), 'a gap to the wall: ' + J(r)); assert.ok(r.post.every(v => v > 0.55 && v < 0.75), 'hung at the post: ' + J(r)); assert.ok(r.tris < 7900, 'no more triangles than a few hundred over what a stable was (7320): ' + J(r));
});

test('a sawn end is its own board’s colour, a little paler and greyer, whatever the timber', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, T = THREE, S = E('roofShell')(); S.stick([-0.15, 0, 0], [0.15, 0, 0], 0.3, 0.3, 5); const g = S.geo('stablelook-end', true), out = [];
    const of = (c, d, u) => { const G = E('mergeIdx')([{ g, c, surf: 2, m: new T.Matrix4() }]), m = new T.Mesh(G, E('cityMat')), q = __shot(m, d, u, 0.26, 0.26, 500); G.dispose(); return q; };
    for (const c of [E('YC').old, E('YC').elm, E('YC').oak || '#6b5238', '#5a4a33', '#a08a68']) { const side = of(c, [0, 0, 1], [0, 1, 0]), end = of(c, [1, 0, 0], [0, 1, 0]), L = q => q[0] * 0.3 + q[1] * 0.6 + q[2] * 0.1, sat = q => (q[0] - q[2]) / (q[0] + q[2]); out.push({ c, light: +(L(end) / L(side)).toFixed(2), sat: +(sat(end) / sat(side)).toFixed(2), end: end.map(Math.round), side: side.map(Math.round) }); }
    return out; });
  console.log(r.map(J).join('\n')); for (const q of r) { assert.ok(q.light > 0.95 && q.light < 1.3, 'as light as its side, or a little lighter: ' + J(q)); assert.ok(q.sat < 1.12, 'no more orange than its side: ' + J(q)); }
});

test('round a thatch’s edge its straw keeps its size, and where it is cut one sees cut ends', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = E('ridgeRoof')(14.1, 5.04, 2.0, { f: 0.5, b: 0.5, l: 0.34, r: 0.34, open: true }), g = E('roofPieces')(R, true).skin, W = g.userData.wd, A = g.attributes.position, I = g.index, out = { edges: 0, off: 0, worst: 1, cut: 0, face: 0 }; if (!W) return { none: true };
    // the picture's own metres of each point that is numbered as straw lying on the roof
    const uv = i => { const s = W.s[i]; if (!(s >= 5 && s < 5.125) || !W.u[i]) return null; const k = Math.round((s - 5) * 32768) % 4096, ev = k % 8, eu = (k >> 3) % 8; return [(W.u[i] - 1) / 256 * 0.25 * 2 ** eu, (W.v[i] - 1) / 256 * 0.25 * 2 ** ev]; };
    const x1 = R.w / 2 + R.r, z1 = R.d / 2 + R.f, V = i => [A.getX(i), A.getY(i), A.getZ(i)], down = p => R.Y(p[0], p[2]) - p[1];
    for (let t = 0; t < I.count; t += 3) { const k = [0, 1, 2].map(j => I.getX(t + j)), p = k.map(V), edge = p.every(q => Math.abs(q[0]) > x1 - 0.14 || Math.abs(q[2]) > z1 - 0.14) && p.some(q => down(q) > 0.004); if (!edge) continue; const n = k.map(uv), deep = Math.min(...p.map(down)); if (deep > 0.045 && deep < 0.2) { out.face++; if (k.every(i => W.s[i] >= 5.375 && W.s[i] < 5.5)) out.cut++; }
      if (n.some(q => !q)) continue; for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const l = Math.hypot(...[0, 1, 2].map(j => p[a][j] - p[b][j])), m = Math.hypot(n[a][0] - n[b][0], n[a][1] - n[b][1]); if (l < 0.02) continue; out.edges++; const q = m / l; if (q < 0.7 || q > 1.4) { out.off++; if (Math.abs(Math.log(Math.max(q, 0.01))) > Math.abs(Math.log(out.worst))) out.worst = +Math.max(q, 0.01).toFixed(2); } } }
    return out; });
  console.log(J(r)); assert.ok(r.edges > 40, 'the edge’s faces were read: ' + J(r)); assert.ok(r.off <= r.edges * 0.07 && r.worst > 0.4 && r.worst < 2.5, 'the straw round the edge is neither drawn out nor squeezed: ' + J(r)); assert.ok(r.face > 20 && r.cut === r.face, 'the cut face shows cut ends: ' + J(r));
});

test('no errors', () => { assert.deepEqual(errors, []); });
