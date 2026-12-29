// A fire burns wood you can see and count (the owner, 29 December: "I also don't like the fires. They look stupid and not
// realistic. There's no coal or logs underneath it. I want a player to be able to visually see how much fuel they have left and
// then add to the stacks. I think there should be 4 levels or 4 variations of the wood. One being a mountain with a lot of wood on
// fire, one being a little bit less, and then a little bit less. So that the player can see when they're running low. Then they can
// add more wood."). It was a smooth cone of flame over three logs that never changed. Everything here is measured on what is drawn:
// the triangles of wood by the fire's middle, taken apart into logs, and the picture itself.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/logs.test.mjs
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
    const R = realmstead, E = __E, P = R.player, g = R.groundAt, T = E('TIERS'); __pump(5); R.INTRO.on = false; window.__keepNight = 1;
    // a dry, open, level place away from the towns
    let best = null; for (let x = P.x - 700; x <= P.x + 700; x += 35) for (let z = P.z - 700; z <= P.z + 700; z += 35) { if (g(x, z) < 2 || R.cityOf(x, z, 60) || R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 70)) continue; let lo = 1e9, hi = -1e9; for (let i = 0; i < 12; i++) for (const r of [2, 9, 22]) { const y = g(x + Math.cos(i * 0.52) * r, z + Math.sin(i * 0.52) * r); lo = Math.min(lo, y); hi = Math.max(hi, y); } if (lo > 1.5 && (!best || hi - lo < best.d)) best = { x, z, d: hi - lo }; }
    const fac = P.fac || Object.keys(E('facById'))[0];
    const S = window.__L = { at: best, fac, T,
      make(tier, share, dx, dz) { const x = best.x + (dx || 0), z = best.z + (dz || 0); const s = E('addStruct')('tower', x, z, { tier, fac, owner: 'test', fuel: Math.round(T[tier].cap * share) }); s.warned = 1; return s; },
      sky(t) { R.setTime(Math.floor(R.time) + t); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; __pump(3, 33); },
      drop(s) { E('removeStruct')(s); },
      stand(s, d, a) { const x = s.x + Math.sin(a || 0.6) * d, z = s.z + Math.cos(a || 0.6) * d; P.x = x; P.z = z; P.y = g(x, z) + 0.02; P.vx = P.vy = P.vz = 0; P.peakY = P.y; R.cam.yaw = Math.atan2(s.x - x, s.z - z); R.cam.pitch = 0.2; R.cam.dist = 4; __pump(2, 33); },
      // the wood drawn within r of a fire's middle, taken apart into logs: each with its triangles and how high it reaches
      logs(s, r, y0) { const L = [], V = new THREE.Vector3(); s.group.updateMatrixWorld(true); const foot = s.y + (y0 || 0); s.group.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.visible) return; for (let o = m; o; o = o.parent) if (!o.visible) return; const A = m.geometry.attributes, I = m.geometry.index; if (!A.surf) return; const n = I ? I.count : A.position.count, id = new Map(), up = [], tri = [], find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
        for (let k = 0; k < n; k += 3) { const q = [0, 1, 2].map(j => I ? I.getX(k + j) : k + j); if (!q.every(i => A.surf.getX(i) >= 2 && A.surf.getX(i) < 2.5)) continue; const v = q.map(i => { V.fromBufferAttribute(A.position, i).applyMatrix4(m.matrixWorld); return [V.x - s.x, V.y - foot, V.z - s.z]; }); if (v.some(p => Math.hypot(p[0], p[2]) > r)) continue;
          const c = v.map(p => { const key = p.map(e => Math.round(e * 2000)).join(); let i = id.get(key); if (i === undefined) { i = up.length; id.set(key, i); up.push(i); } return i; }); up[find(c[1])] = find(c[0]); up[find(c[2])] = find(c[0]); tri.push([v, c[0]]); }
        const G = new Map(); for (const [v, i] of tri) { const f = find(i); if (!G.has(f)) G.set(f, []); G.get(f).push(v); } for (const t of G.values()) if (t.length > 8) L.push({ t, top: Math.max(...t.flat().map(p => p[1])), low: Math.min(...t.flat().map(p => p[1])) }); }); return L; },
      top: L => L.length ? +Math.max(...L.map(l => l.top)).toFixed(3) : 0,
      // the picture of a fire from d metres off, at eye height: with something hidden and without
      shot(s, d, up, hide) { const rr = R.renderer, gl = rr.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, C = R.camera.clone(); C.fov = 40; C.aspect = W / H; C.updateProjectionMatrix(); C.position.set(s.x + d * 0.8, s.y + 1.5, s.z + d * 0.6); C.up.set(0, 1, 0); C.lookAt(s.x, s.y + up, s.z); C.updateMatrixWorld(); const was = hide.map(o => o.visible); for (const o of hide) o.visible = false; rr.setRenderTarget(null); rr.clear(true, true, true); rr.render(R.scene, C); hide.forEach((o, i) => o.visible = was[i]); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { px, W, H, C, m: 2 * Math.tan(20 * Math.PI / 180) * d / H }; } };
  });
}, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

test('a campfire’s wood is a mountain when it is full, less at three quarters, at half and at a quarter, and burnt out when there is none', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const L = __L, out = []; for (const f of [1, 0.6, 0.35, 0.1, 0]) { const s = L.make(1, f); if (!f) { s.fac = null; s.fuel = 0; __E('buildTowerMesh')(s); } L.stand(s, 5); __pump(12, 33); const w = L.logs(s, 1.2); out.push({ f, n: w.length, top: L.top(w), flame: s.flames[0].visible, sum: Math.round(w.reduce((a, l) => a + (l.top - l.low), 0) * 100) }); L.drop(s); } return out; });
  console.log(J(r)); const [a, b, c, d, e] = r;
  assert.ok(a.top > 1.1 && a.top < 1.45 && a.n >= 15, 'a mountain: ' + J(a));
  assert.ok(a.top - b.top > 0.15 && b.top - c.top > 0.15 && c.top - d.top > 0.15, 'each lower than the last by a hand: ' + J(r));
  assert.ok(a.n - b.n >= 4 && b.n - c.n >= 3 && c.n - d.n >= 3 && d.n >= 2 && d.n <= 3, 'and fewer logs: ' + J(r));
  assert.ok(e.top < 0.25 && !e.flame && d.flame, 'out: charred ends, no flame: ' + J(e));
});

test('every log lies on others or on the ground, and none runs through another', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const L = __L, out = [], g = realmstead.groundAt, V = p => new THREE.Vector3(...p), T3 = new THREE.Triangle(), q = new THREE.Vector3(), ray = new THREE.Ray(), h = new THREE.Vector3();
    for (const f of [1, 0.6, 0.35, 0.1]) { const s = L.make(1, f); L.stand(s, 5); __pump(12, 33); const W = L.logs(s, 1.2).map(l => { const t = l.t.map(v => v.map(V)), P = [...new Map(l.t.flat().map(p => [p.map(e => Math.round(e * 1e3)).join(), p])).values()]; return { t, P, b: new THREE.Box3().setFromPoints(P.map(V)) }; }); let far = 0, deep = 0;
      for (const A of W) { let near = 9; for (const p of A.P) { const y = p[1] + s.y - g(s.x + p[0], s.z + p[2]); near = Math.min(near, y - 0.06); }   /* (its bed of coals is a few centimetres thick) */
        for (const B of W) { if (B === A || !A.b.clone().expandByScalar(0.05).intersectsBox(B.b)) continue; for (const p of A.P) { const v = V(p); if (B.b.distanceToPoint(v) > 0.05) continue; let d = 9; for (const t of B.t) { T3.set(t[0], t[1], t[2]); T3.closestPointToPoint(v, q); d = Math.min(d, q.distanceTo(v)); } if (B.b.containsPoint(v) && d > 0.004) { ray.set(v, h.set(0.31, 0.83, 0.46).normalize()); let n = 0; for (const t of B.t) if (ray.intersectTriangle(t[0], t[1], t[2], false, q)) n++; if (n % 2) { deep = Math.max(deep, d); d = 0; } } near = Math.min(near, d); }
          // (a log can also be touched between two points of its own: by a point of the other)
          for (const p of B.P) { const v = V(p); if (A.b.distanceToPoint(v) > 0.04) continue; for (const t of A.t) { T3.set(t[0], t[1], t[2]); T3.closestPointToPoint(v, q); near = Math.min(near, q.distanceTo(v)); } } }
        far = Math.max(far, near); }
      out.push({ f, n: W.length, far: +far.toFixed(3), deep: +deep.toFixed(3) }); L.drop(s); } return out; });
  console.log(J(r)); assert.ok(r[0].n >= 15, 'logs were looked at: ' + J(r));
  for (const o of r) { assert.ok(o.far < 0.03, 'a log rests on nothing: ' + J(o)); assert.ok(o.deep < 0.02, 'a log runs through another: ' + J(o)); }
});

test('wood you add goes on at once, falling onto the heap with sparks, and it is a size bigger; as it burns down the heap sinks, it does not jump', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const L = __L, R = realmstead, E = __E, inv = E('inv'), out = {}; const s = L.make(1, 0.35); L.stand(s, 4); __pump(20, 33); const top = () => L.top(L.logs(s, 1.2, 0)), shape = () => { let h = 0; for (const l of L.logs(s, 1.2)) for (const v of l.t) h += v[0][1] * 7 + v[1][0] + v[2][2] * 3; return +h.toFixed(2); }, sparks = () => E('plist').length;
    const watch = () => { const a = shape(), seen = [a]; let moved = 0, last = 0, sp = 0; for (let i = 0; i < 100; i++) { __pump(1, 33); const q = shape(); sp = Math.max(sp, sparks()); if (q !== seen[seen.length - 1]) { moved++; last = i; seen.push(q); } } return { moved, secs: +(last * 0.033).toFixed(2), sparks: sp }; };
    E('plist').length = 0; inv.wood = 60; out.was = top(); E('fuelTower')(s); E('fuelTower')(s); out.fuel = s.fuel; out.up = watch(); out.now = top();
    E('plist').length = 0; s.fuel = 40; __pump(120, 33); E('plist').length = 0; s.fuel = 38; __pump(20, 33); out.few = watch(); s.fuel = 29; E('plist').length = 0; out.down = watch(); out.after = top();
    // the same size, but wood is laid on: that shows too
    s.fuel = 21; __pump(60, 33); E('plist').length = 0; inv.wood = 6; E('fuelTower')(s); out.same = watch(); out.end = s.fuel; L.drop(s); return out; });
  console.log(J(r)); assert.ok(r.now > r.was + 0.15, 'the heap is bigger after wood is laid on: ' + J(r));
  assert.ok(r.up.moved >= 15 && r.up.secs > 0.5 && r.up.secs < 3 && r.up.sparks > 0, 'the logs are seen to fall on, with sparks: ' + J(r.up));
  assert.equal(r.few.moved, 0, 'burning on within a size nothing moves: ' + J(r.few));
  assert.ok(r.down.moved >= 12 && r.down.secs > 0.35 && r.down.secs < 3 && r.down.sparks > 0 && r.after < r.now + 0.4, 'and it is seen to sink: ' + J(r.down));
  assert.ok(r.same.moved >= 5 && r.same.sparks > 0, 'wood laid on that does not make it a size bigger is seen to fall on: ' + J(r.same));
});

test('the flames are as tall as the wood, and the light goes with them; coals glow under the logs, and an old fire is black and cold', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const L = __L, R = realmstead, E = __E, out = []; L.sky(0.7); for (const f of [1, 0.6, 0.35, 0.1, 0]) { const s = L.make(1, f); if (!f) { s.fac = null; s.fuel = 0; E('buildTowerMesh')(s); } L.stand(s, 5); __pump(60, 33); let hi = 0, li = 0; const fl = s.flames.slice(0, 2), lit = fl[0].visible, halo = []; s.group.traverse(o => { if (o.userData.halo) halo.push(o); });
      for (let k = 0; k < 10; k++) { __pump(3, 33); const l = E('fireLights')[0]; if (Math.hypot(l.position.x - s.x, l.position.z - s.z) < 2) li += l.intensity / 10; if (!lit) continue; const A = L.shot(s, 7, 1, halo), B = L.shot(s, 7, 1, fl); let top = 0; for (let y = 0; y < A.H; y++) { let n = 0; for (let x = 0; x < A.W; x++) { const i = (y * A.W + x) * 4; if (A.px[i] - B.px[i] > 40) n++; } if (n > 1) top = y; } hi = Math.max(hi, (top - A.H / 2) * A.m + 1); }
      // what glows without its flames: red, far more than blue, bright in the dark
      const Q = L.shot(s, 3.2, 0.3, [...s.flames, ...halo, E('EMBERS').P]); let glow = 0; for (let y = Q.H * 0.15 | 0; y < Q.H * 0.8; y++) for (let x = Q.W * 0.3 | 0; x < Q.W * 0.7; x++) { const i = (y * Q.W + x) * 4; if (Q.px[i] > 130 && Q.px[i] > Q.px[i + 2] * 2.4) glow++; }
      out.push({ f, tall: +hi.toFixed(2), light: +li.toFixed(2), glow }); L.drop(s); __pump(3, 33); } L.sky(0.3); return out; });
  console.log(J(r)); const [a, b, c, d, e] = r;
  assert.ok(a.tall > 1.6 && a.tall > b.tall + 0.15 && b.tall > c.tall + 0.15 && c.tall > d.tall + 0.2 && d.tall > 0.2, 'flames by the wood: ' + J(r));
  assert.ok(a.light > b.light && b.light > c.light && c.light > d.light && d.light > 0.1 && e.light < d.light * 0.6, 'light by the wood: ' + J(r));
  assert.ok(Math.min(a.glow, b.glow, c.glow, d.glow) > 60 && e.glow === 0, 'coals glow, and are out when it is out: ' + J(r));
});

test('from afar a slimmer heap of the same size, one drawing; no light more than there were; the same wood always shows the same heap', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const L = __L, R = realmstead, E = __E, out = {}, count = s => { let t = 0, n = 0; s.group.traverse(m => { if (m.isMesh && m.visible && m.geometry.attributes.burn) { n++; t += m.geometry.index.count / 3; } }); return [t, n]; }; let pl = 0; R.scene.traverse(o => { if (o.isPointLight) pl++; }); out.lights = pl;
    const s = L.make(1, 1); L.stand(s, 5); __pump(20, 33); out.near = [...count(s), L.top(L.logs(s, 1.2)), +R.camera.position.distanceTo(new THREE.Vector3(s.x, s.y, s.z)).toFixed(1)]; L.stand(s, 45); __pump(20, 33); out.far = [...count(s), L.top(L.logs(s, 1.2))];
    // two pages know a fire's wood to the nearest whole piece only: the heap goes by that
    const lv = v => { s.fuel = v; __pump(12, 33); return L.logs(s, 1.2).length; }; out.round = [[29.6, 30], [19.7, 20], [9.6, 10], [29.4, 29]].map(([a, b]) => [lv(a), lv(b)]); L.drop(s); return out; });
  console.log(J(r)); assert.ok(r.near[0] > 1500 && r.far[0] > 100 && r.far[0] < 1300, 'fine from near, slim from afar: ' + J(r)); assert.ok(r.near[1] === 1 && r.far[1] === 1, 'one drawing: ' + J(r)); assert.ok(Math.abs(r.near[2] - r.far[2]) < 0.05, 'as high: ' + J(r)); assert.ok(r.lights <= 7, 'lights: ' + J(r));
  for (const [a, b] of r.round) assert.equal(a, b, 'the same heap: ' + J(r.round));
});

test('a torch holds more or fewer sticks, the greater fires carry great heaps in their pit or bowl, and a campfire you build, a camp of outlaws and a hearth burn wood too', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const L = __L, R = realmstead, E = __E, P = R.player, out = { torch: [], great: [] };
    for (const f of [1, 0.6, 0.35, 0.1]) { const s = L.make(0, f); L.stand(s, 3); __pump(12, 33); out.torch.push(L.logs(s, 0.32, 2.42).filter(l => l.low > -0.06).length); L.drop(s); }
    for (const t of [2, 3, 4, 5]) { const s = L.make(t, 1); L.stand(s, 9 + t); __pump(12, 33); let base = 1e9; s.group.traverse(m => { if (m.isMesh && m.geometry.attributes.burn) base = m.position.y; }); const w = L.logs(s, 2.6, base).filter(l => l.low > -0.1); out.great.push([t, w.length, L.top(w)]); L.drop(s); }
    const c = E('addStruct')('campfire', L.at.x, L.at.z, { fac: null, owner: 'test', face: 0 }); L.stand(c, 4); __pump(12, 33); out.built = [L.logs(c, 0.7).length, L.top(L.logs(c, 0.7))]; L.drop(c);
    const j = { id: 'testcamp', to: { x: L.at.x, z: L.at.z } }; E('buildCampProp')(j); const m = j.prop, camp = { x: m.position.x, y: m.position.y, z: m.position.z, group: m }; L.stand(camp, 5); __pump(12, 33); let fl = 0; m.traverse(o => { if (o.material === E('FLAME').outer && o.visible) fl++; }); out.camp = [L.logs(camp, 0.8).length, fl]; R.scene.remove(m); __pump(3, 33);
    // the hearth of a home: you stand in it
    let h = null; for (const q of R.cities) { h = q.houses && q.houses.find(o => o.kind === 'house' && !o.cold && !o.shop && !o.trip); if (h) break; } const p = E('rotL')(h.x, h.z, h.ry, E('hearthX')(h), -h.d / 2 + 2.0); P.x = p[0]; P.z = p[1]; P.y = h.y + 0.2; P.vx = P.vy = P.vz = 0; E('FURN').dirty = true; __pump(20, 33); const q = E('rotL')(h.x, h.z, h.ry, E('hearthX')(h), -h.d / 2 + 0.6); let n = 0; R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry.attributes.burn && Math.hypot(o.position.x - q[0], o.position.z - q[1]) < 0.5) n++; }); out.hearth = [n, !!P.inHouse]; return out; });
  console.log(J(r)); const t = r.torch; assert.ok(t[0] > t[1] && t[1] > t[2] && t[2] > t[3] && t[3] >= 2, 'a torch’s sticks: ' + J(t));
  assert.ok(r.great.every(([, n, h]) => n >= 15 && h > 1.3) && r.great[3][2] > r.great[0][2] * 1.5, 'the greater the fire the greater the heap: ' + J(r.great));
  assert.ok(r.built[0] >= 8 && r.built[1] > 0.35 && r.built[1] < 0.8, 'the campfire you build: ' + J(r.built)); assert.ok(r.camp[0] >= 8 && r.camp[1] === 1, 'a camp’s fire: ' + J(r.camp)); assert.ok(r.hearth[1] && r.hearth[0] === 1, 'a home’s hearth: ' + J(r.hearth));
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
