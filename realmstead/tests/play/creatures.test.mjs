// Fish and dragons as they are made (the owner, 19 December: "find some better assets for the dragons and the fish ...
// Right now they feel very limited"). A fish was an egg with a flat pyramid for a tail; each is drawn here alone, in
// silhouette, from the side and from above.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/creatures.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 31337);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
});
after(async () => { if (browser) await browser.close(); });

// a rig drawn alone, white on black, by a camera of our own looking along `dir` at its middle; its bones at rest
const SIL = `(R0, dir, up, half) => {
  const R = realmstead, T = THREE, g = R0.g, par = g.parent, keep = { p: g.position.clone(), q: g.quaternion.clone(), s: g.scale.clone() };
  const S2 = new T.Scene(); S2.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff, skinning: true });
  S2.add(g); g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.set(1, 1, 1);
  const rest = []; g.traverse(o => { if (o.isBone || o === R0.inner) { rest.push([o, o.rotation.clone(), o.position.clone()]); o.rotation.set(0, 0, 0); } if (o.isMesh) o.frustumCulled = false; });
  if (R0.inner) R0.inner.position.y = 0;
  g.updateMatrixWorld(true);
  const shown = g.visible; g.visible = true;   // (one out of the game's own picture is not in the scene: edits212)
  const hid = []; g.traverse(o => { if (o.visible && o.matrixWorld.elements.some(v => !isFinite(v))) { o.visible = false; hid.push(o); } });   // a part with no size (NaN) is not drawn in the game either
  const box = new T.Box3(), mid = new T.Vector3(); g.traverseVisible(o => { if (o.isMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } }); box.getCenter(mid);
  const W = R.renderer.getContext().drawingBufferWidth, H = R.renderer.getContext().drawingBufferHeight, a = W / H;
  const C = new T.OrthographicCamera(-half * a, half * a, half, -half, 0.01, 100); C.position.copy(mid).addScaledVector(new T.Vector3(...dir), -20); C.up.set(...up); C.lookAt(mid); C.updateMatrixWorld();
  const cc = new T.Color(); R.renderer.getClearColor(cc); const ca = R.renderer.getClearAlpha();
  R.renderer.setRenderTarget(null); R.renderer.setClearColor(0x000000, 1); R.renderer.clear(true, true, true); R.renderer.render(S2, C);
  const gl = R.renderer.getContext(), px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  R.renderer.setClearColor(cc, ca);
  for (const [o, r, p] of rest) { o.rotation.copy(r); o.position.copy(p); } for (const o of hid) o.visible = true; g.visible = shown;
  par.add(g); g.position.copy(keep.p); g.quaternion.copy(keep.q); g.scale.copy(keep.s); g.updateMatrixWorld(true);
  const m = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) m[i] = px[i * 4] > 128 ? 1 : 0;
  return { W, H, m };
}`;

// fish in the water near the start: the player set down over a lake or the sea, and time let run till some come
async function fish() {
  return page.evaluate(() => {
    const R = realmstead, P = R.player;
    if (!window.__fishAt) {
      let best = null;
      // (fish come where the water is over 1.8 m deep, 14 to 50 m from the player)
      for (let r = 40; r < 3000 && !best; r += 30) for (let k = 0; k < 48 && !best; k++) { const a = k / 48 * 6.283, x = R.spawn.x + Math.cos(a) * r, z = R.spawn.z + Math.sin(a) * r;
        if (R.groundAt(x, z) > -2.2) continue; let ok = true; for (let j = 0; j < 8 && ok; j++) { const b = j / 8 * 6.283; if (R.groundAt(x + Math.cos(b) * 14, z + Math.sin(b) * 14) > -1.8) ok = false; } if (ok) best = { x, z }; }
      window.__fishAt = best;
    }
    const at = window.__fishAt; if (!at) return { none: true };
    P.x = at.x; P.z = at.z; P.y = 0; P.vx = P.vy = P.vz = 0;
    for (let k = 0; k < 40; k++) { __pump(45, 33); P.x = at.x; P.z = at.z; if (R.mobs.filter(m => m.kind === 'fish' && !m.dead && m.rig && m.rig.g).length >= 4) break; }
    return { at, n: R.mobs.filter(m => m.kind === 'fish' && !m.dead && m.rig && m.rig.g).length };
  });
}

test('a fish is shaped as a fish: deepest a third of the way back, a narrow stalk before its tail, a forked tail (seen from the side)', { timeout: 600000 }, async () => {
  const w = await fish();
  assert.ok(!w.none && w.n >= 3, 'fish were found in the water (' + JSON.stringify(w) + ')');
  const r = await page.evaluate(SH => {
    const sil = eval(SH), R = realmstead, out = [];
    for (const m of R.mobs.filter(m => m.kind === 'fish' && !m.dead && m.rig && m.rig.g).slice(0, 6)) {
      // from its right side (looking along -x): its head to the left
      const { W, H, m: M } = sil(m.rig, [-1, 0, 0], [0, 1, 0], 0.3);
      const span = [], runs = []; let xs = -1, xe = -1;
      for (let x = 0; x < W; x++) { let lo = -1, hi = -1, rn = 0, prev = 0; for (let y = 0; y < H; y++) { const v = M[y * W + x]; if (v) { if (lo < 0) lo = y; hi = y; if (!prev) rn++; } prev = v; }
        span.push(lo < 0 ? 0 : hi - lo + 1); runs.push(rn); if (lo >= 0) { if (xs < 0) xs = x; xe = x; } }
      const len = xe - xs + 1; let mx = 0, mi = 0; for (let x = xs; x <= xe; x++) if (span[x] > mx) { mx = span[x]; mi = x; }
      // the head is the end the deepest point is nearer
      const headLeft = mi - xs < xe - mi, fr = x => headLeft ? (x - xs) / len : (xe - x) / len;
      let stalk = 1e9, fork = 0; for (let x = xs; x <= xe; x++) { const f = fr(x); if (f >= 0.66 && f <= 0.9) stalk = Math.min(stalk, span[x]); if (f >= 0.95 && runs[x] >= 2) fork++; }
      out.push({ v: m.v, len, deep: +fr(mi).toFixed(2), stalk: +(stalk / mx).toFixed(2), fork });
    }
    return out;
  }, SIL);
  console.log('fish', JSON.stringify(r));
  for (const f of r) {
    assert.ok(f.len > 40, 'the fish was drawn (' + JSON.stringify(f) + ')');
    assert.ok(f.deep >= 0.2 && f.deep <= 0.48, 'a fish deepest ' + Math.round(f.deep * 100) + '% of the way back (' + JSON.stringify(f) + ')');
    assert.ok(f.stalk <= 0.42, 'a fish whose tail stalk is ' + Math.round(f.stalk * 100) + '% of its depth, not narrow (' + JSON.stringify(f) + ')');
    assert.ok(f.fork >= 2, 'a fish whose tail is not forked (' + JSON.stringify(f) + ')');
  }
  assert.deepEqual(errors, []);
});

test('a fish\'s body bends as one as it swims: most of its points share their weight between two bones', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, out = [];
    for (const m of R.mobs.filter(m => m.kind === 'fish' && !m.dead && m.rig && m.rig.mesh).slice(0, 6)) {
      const W = m.rig.mesh.geometry.attributes.skinWeight; let two = 0; for (let i = 0; i < W.count; i++) if (W.getY(i) > 0.05) two++;
      out.push({ v: m.v, pts: W.count, two: +(two / W.count).toFixed(2) });
    }
    return out;
  });
  console.log('bend', JSON.stringify(r));
  assert.ok(r.length >= 3, 'fish were read (' + JSON.stringify(r) + ')');
  for (const f of r) assert.ok(f.two >= 0.2, 'a fish whose body is pieces each on one bone: ' + Math.round(f.two * 100) + '% of its points between two (' + JSON.stringify(f) + ')');
  assert.deepEqual(errors, []);
});

// a dragon made 40 m off, full grown, looked at and taken away again
const DRAGON = `(col) => { const R = realmstead, P = R.player; return R.spawnDragon(P.x + 40, P.z, undefined, { col, age: 99 }); }`;
const GONE = `(m) => { m.dead = true; realmstead.scene.remove(m.rig.g); }`;

test('a dragon\'s wings are skin stretched between finger bones: the trailing edge of each scalloped between its fingers (seen from above)', { timeout: 300000 }, async () => {
  const r = await page.evaluate(([SH, DR, GO]) => {
    const sil = eval(SH), mk = eval(DR), gone = eval(GO), m = mk(0);
    // from above, its head up the picture; 14 m from the picture's foot to its top
    const { W, H, m: M } = sil(m.rig, [0, -1, 0], [0, 0, 1], 7); gone(m);
    let x0 = W, x1 = -1; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (M[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; break; }
    const cx = (x0 + x1) / 2, ppm = H / 14, out = [];
    for (const sd of [-1, 1]) {
      // the wing alone: the picture from 1.3 m out from the body's middle (clear of its legs) to its edge
      const xa = sd < 0 ? 0 : Math.round(cx + 1.3 * ppm), xb = sd < 0 ? Math.round(cx - 1.3 * ppm) : W - 1, inR = (x, y) => x >= xa && x <= xb && y >= 0 && y < H && M[y * W + x] === 1;
      let sx = -1, sy = -1; for (let y = 0; y < H && sx < 0; y++) for (let x = xa; x <= xb; x++) if (inR(x, y)) { sx = x; sy = y; break; }
      if (sx < 0) { out.push({ bays: 0, span: 0 }); continue; }
      // its outline, traced round
      const O = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]], C = []; let px = sx, py = sy, bx = sx - 1, by = sy;
      for (let it = 0; it < 60000; it++) { C.push([px, py]); const k0 = O.findIndex(o => o[0] === bx - px && o[1] === by - py); if (k0 < 0) break; let mv = false;
        for (let i = 1; i <= 8; i++) { const k = (k0 + i) % 8, qx = px + O[k][0], qy = py + O[k][1]; if (inR(qx, qy)) { const kb = (k + 7) % 8; bx = px + O[kb][0]; by = py + O[kb][1]; px = qx; py = qy; mv = true; break; } }
        if (!mv || (px === sx && py === sy)) break; }
      // its convex hull; a bay: the outline between two corners of the hull dipping 6 px (0.3 m) or more inside it, two bays
      // where it rises 4 px or more between two such dips (a finger reaching back short of the hull)
      const P = C.map((q, i) => [q[0], q[1], i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
      for (const q of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
      for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
      const hull = lo.slice(0, -1).concat(hi.slice(0, -1)).map(q => q[2]).sort((a, b) => a - b), deep = []; let d = 0;
      for (let h = 0; h < hull.length; h++) { const ia = hull[h], ib = h + 1 < hull.length ? hull[h + 1] : hull[0] + C.length, A = C[ia], Bq = C[ib % C.length], L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]) || 1; let d = 0;
        let st = 0, mn = 0, pk = 0;
        for (let i = ia + 1; i <= ib; i++) { const q = C[i % C.length], v = Math.abs((Bq[0] - A[0]) * (A[1] - q[1]) - (A[0] - q[0]) * (Bq[1] - A[1])) / L;
          if (st === 0) { if (v >= 6 && v >= mn + 4) { st = 1; pk = v; } else mn = Math.min(mn, v); }
          else { pk = Math.max(pk, v); if (v <= pk - 4) { deep.push(+(pk / ppm).toFixed(2)); st = 0; mn = v; } } }
        if (st === 1) deep.push(+(pk / ppm).toFixed(2)); }
      out.push({ bays: deep.length, deep, span: +((xb - xa + 1) / ppm).toFixed(1) });
    }
    return { out };
  }, [SIL, DRAGON, GONE]);
  console.log('wings', JSON.stringify(r));
  for (const w of r.out) assert.ok(w.bays >= 4, 'each wing\'s edge dips into four bays or more between its fingers (' + JSON.stringify(r.out) + ')');
});

test('a dragon is one skin from snout to tail, its neck, head and tail bending it, shared between bones where they meet', { timeout: 300000 }, async () => {
  const r = await page.evaluate(([DR, GO]) => {
    const mk = eval(DR), gone = eval(GO), m = mk(1), R0 = m.rig;
    let sk = null; R0.g.traverse(o => { if (o.isSkinnedMesh && !sk) sk = o; });
    const out = { skinned: !!sk };
    if (sk) { const w = sk.geometry.attributes.skinWeight, B = sk.skeleton.bones; let two = 0; for (let i = 0; i < w.count; i++) if (w.getY(i) > 0.05) two++;
      Object.assign(out, { n: w.count, share: +(two / w.count).toFixed(3), bones: B.length, neck: B.includes(R0.neck), head: B.includes(R0.head), tail: R0.tail.length >= 5 && R0.tail.every(b => B.includes(b)) }); }
    gone(m); return out;
  }, [DRAGON, GONE]);
  console.log('skin', JSON.stringify(r));
  assert.ok(r.skinned, 'the dragon is drawn as one skinned body');
  assert.ok(r.neck && r.head && r.tail, 'its neck, head and tail are bones of that skin (' + JSON.stringify(r) + ')');
  assert.ok(r.share >= 0.2, 'a fifth of its points or more shared between two bones (' + r.share + ')');
});

test('a dragon folds its wings along its body on the ground, spreads them and beats them in flight, and is drawn without fault', { timeout: 300000 }, async () => {
  const e0 = errors.length;
  const r = await page.evaluate(([DR, GO]) => {
    const R = realmstead, P = R.player, mk = eval(DR), gone = eval(GO), m = mk(2);
    // how far its skin reaches out to its side, as it is drawn now (its bones as they are)
    const half = () => { let sk = null; m.rig.g.traverse(o => { if (o.isSkinnedMesh && !sk) sk = o; }); if (!sk) return null; m.rig.g.updateMatrixWorld(true); sk.skeleton.update();
      const v = new THREE.Vector3(); let mx = 0; for (let i = 0; i < sk.geometry.attributes.position.count; i++) { sk.boneTransform(i, v); mx = Math.max(mx, Math.abs(v.x)); } return +mx.toFixed(2); };
    window.__noDraw = false;
    // a tame one walks about on the ground
    m.tamed = true; for (let k = 0; k < 45; k++) __pump(1, 33);
    const ground = half();
    // a wild one keeps the air (80 m from you, so it does not come for you)
    m.tamed = false; m.wild = true; m.x = P.x + 80; m.z = P.z; m.y += 20;
    let fly = 0; const rz = [];
    for (let k = 0; k < 48; k++) { __pump(1, 33); if (k > 8 && k % 3 === 0) { fly = Math.max(fly, half()); rz.push(m.rig.wings[1].rotation.z); } }
    window.__noDraw = true; const out = { ground, fly, beat: +(Math.max(...rz) - Math.min(...rz)).toFixed(2), flying: m.flying }; gone(m); return out;
  }, [DRAGON, GONE]);
  console.log('poses', JSON.stringify(r));
  assert.ok(r.ground !== null && r.ground < 2.8, 'on the ground its wings lie folded along its body: it reaches ' + r.ground + ' m to its side');
  assert.ok(r.flying && r.fly > 6, 'in flight they are spread: ' + r.fly + ' m to its side');
  assert.ok(r.beat > 0.6, 'and they beat (' + r.beat + ' rad)');
  assert.equal(errors.length, e0, 'no fault while it was drawn: ' + errors.slice(e0).join(' | '));
});
