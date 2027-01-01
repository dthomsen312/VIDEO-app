// Things sit on the ground. The owner, playing on 20 December: "I don't like the way that the campfire doesn't sit on the
// ground sometimes, period. I need you to work with the physics in this game and make sure that things actually touch the
// ground, make contact with the ground, don't look like they're floating, don't look like they're sinking, but actually
// look like they exist in a world that has real gravity."
// A realm's fire is built round its middle: on a slope its stones, logs, benches, lamps and flags were laid level with
// the ground at the middle, so downhill they hung in the air and uphill they were buried. Each part now rests on the
// ground under it (or on the fire's own paving, where it stands on that), and a fire's plinth or paved square reaches
// down to the lowest ground under its edge. The same for the campfire you build.
// The buildings you place (a hut, a mine, a farm, a sawmill and the rest) were built level at their middle too: downhill
// their footings, fences, rails, carts and heaps hung in the air. Each now stands on the ground: loose things and heaps
// lie on it, fences and rails follow it piece by piece, and footings reach down to the lowest ground under them.
// Each part is read as it is built, before the parts are merged into one mesh: a part that should stand on the ground
// (its foot at the foot of the fire or building) floats if its foot is more than 5 cm above the ground under it, and a
// small part of a fire (under 1.2 m tall) is sunk if more than 60% of it is under the ground at its middle. A building is
// read against the same building built at the same spot on level ground (held level for it), so a curve or a gap of its
// own design (a wheel's round, a sign hung on posts) is not counted, only what the slope adds. Last, no grass grows up
// through a fire's paving.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/grounded.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(800);
  await page.evaluate(() => {
    window.__noDraw = true; realmstead.INTRO.on = false; __pump(10);
    // the parts of what is built, as they are just before they are merged into one mesh
    window.__pre = [];
    __E("bakeGroup=(f=>function(g,keep){ window.__pre.push({g, parts: g.children.filter(m=>m.isMesh&&!keep.has(m)).map(m=>{ m.updateMatrix(); if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return {geo:m.geometry, mx:m.matrix.clone()}; })}); return f(g,keep); })(bakeGroup)");
    const groundAt = __E('groundAt'), slopeAt = __E('slopeAt'), cityOf = __E('cityOf'), R = realmstead, S = R.spawn, used = [];
    // a spot of a given slope, the same across 8 m round it, on land, out of towns and away from other things
    window.__spot = (lo, hi) => { for (let r = 40; r < 900; r += 9) for (let a = 0; a < 6.28; a += 0.13) { const x = S.x + Math.cos(a) * r, z = S.z + Math.sin(a) * r;
      if (groundAt(x, z) < 2) continue; const sl = slopeAt(x, z); if (sl < lo || sl > hi) continue;
      let ok = true; for (const [dx, dz] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const s2 = slopeAt(x + dx, z + dz); if (s2 < lo * 0.6 || s2 > hi * 1.4 || groundAt(x + dx, z + dz) < 1.5) ok = false; }
      if (!ok || cityOf(x, z, 30) || used.some(u => Math.hypot(u.x - x, u.z - z) < 40) || R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 30)) continue;
      used.push({ x, z }); return { x, z, slope: +sl.toFixed(2) }; } return null; };
    const box = new THREE.Box3(), M = new THREE.Matrix4(), ray = new THREE.Raycaster(), DN = new THREE.Vector3(0, -1, 0), O = new THREE.Vector3();
    const probe = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); probe.matrixAutoUpdate = false;
    // which parts stand on the ground: those whose foot is at the thing's foot when it is built on level ground (the same
    // thing built on level ground has the same parts in the same order). Where each meets the ground is looked at: a
    // standing or leaning post or block at its lower end, anything else from above along its own two widest level axes
    // (a log along its length, and a little to each side), where the look reaches its underside. At each place: how far
    // that is above the ground (a sheet laid on the ground, met only once, counts from 0.1 m below its face), unless
    // another part of the thing is under it there or it is inside one (it rests on that); and how much of a small one is
    // under the ground at its middle
    const UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Wv = new THREE.Vector3();
    const design = parts => parts.map(p => { if (!p.g.boundingBox) p.g.computeBoundingBox(); const lb = box.copy(p.g.boundingBox).applyMatrix4(p.mx); return lb.min.y <= 0.08 && lb.max.y >= -0.05 && lb.max.y - lb.min.y >= 0.02; });
    const rowsOf = (parts, W, onGround, gAt) => { const rows = [];
      const probes = parts.map(p => { if (!p.g.boundingBox) p.g.computeBoundingBox(); if (!p.g.boundingSphere) p.g.computeBoundingSphere();
        const m = new THREE.Mesh(p.g, probe.material); m.matrixAutoUpdate = false; m.matrixWorld.multiplyMatrices(W, p.mx); return m; });
      const held = (i, x, y, z) => { const others = probes.filter((q, j) => j !== i);
        ray.set(O.set(x, y + 0.03, z), DN); ray.far = 0.15; if (ray.intersectObjects(others, false).length) { ray.far = Infinity; return true; }
        ray.far = Infinity; ray.set(O.set(x, y - 0.002, z), UP); const n = new Map(); for (const q of ray.intersectObjects(others, false)) n.set(q.object, (n.get(q.object) || 0) + 1);
        for (const c of n.values()) if (c % 2) return true; return false; };
      parts.forEach((p, i) => { if (!onGround[i]) return;
        const Mw = probes[i].matrixWorld; box.copy(p.g.boundingBox).applyMatrix4(Mw);
        const yb = box.min.y, h = box.max.y - box.min.y, cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, hx = (box.max.x - box.min.x) / 2, hz = (box.max.z - box.min.z) / 2;
        const e = Mw.elements, bb = p.g.boundingBox, C0 = bb.getCenter(new THREE.Vector3()), S = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5), Sa = [S.x, S.y, S.z];
        const wa = [0, 1, 2].map(k => new THREE.Vector3(e[4 * k], e[4 * k + 1], e[4 * k + 2]).multiplyScalar(Sa[k]));
        const t = p.g.type, pole = h > 1.5 && h > 6 * Math.max(2 * hx, 2 * hz), solid = pole || t === 'BoxGeometry' || t === 'CylinderGeometry', kL = [0, 1, 2].sort((a, b) => wa[b].length() - wa[a].length())[0];
        const gs = [];
        if (solid && Math.abs(wa[kL].y) / wa[kL].length() > 0.57) {   // standing or leaning: its lower end
          const [ka, kb] = [0, 1, 2].filter(k => k !== kL), sg = wa[kL].y > 0 ? -1 : 1, far = t === 'CylinderGeometry' ? 0.65 : 0.85;
          for (const [f1, f2] of [[0, 0], [0.45, 0], [-0.45, 0], [far, 0], [-far, 0], [0, 0.45], [0, -0.45], [0, far], [0, -far]]) {
            const q = [C0.x, C0.y, C0.z]; q[kL] += sg * Sa[kL]; q[ka] += f1 * Sa[ka]; q[kb] += f2 * Sa[kb];
            V.set(q[0], q[1], q[2]).applyMatrix4(Mw); gs.push(held(i, V.x, V.y, V.z) ? null : V.y - gAt(V.x, V.z)); }
        } else {   // lying, round or laid: from above along its two widest level axes
          probe.geometry = p.g; probe.matrixWorld.copy(Mw); const Cw = C0.clone().applyMatrix4(Mw);
          const ax = wa.map(v => [v.x, v.z]).sort((a, b) => Math.hypot(b[0], b[1]) - Math.hypot(a[0], a[1]));
          for (const [f1, f2] of [[0, 0], [0.45, 0], [-0.45, 0], [0.85, 0], [-0.85, 0], [0, 0.45], [0, -0.45]]) { const x = Cw.x + f1 * ax[0][0] + f2 * ax[1][0], z = Cw.z + f1 * ax[0][1] + f2 * ax[1][1];
            ray.set(O.set(x, box.max.y + 1, z), DN); const hits = ray.intersectObject(probe, false); if (!hits.length) { gs.push(null); continue; }
            let lo = Infinity; for (const q of hits) lo = Math.min(lo, q.point.y);
            if (held(i, x, lo, z)) { gs.push(null); continue; }
            const faces = new Set(hits.map(q => Math.round(q.point.y * 50))).size;   // (a ray through a corner meets each face there)
            gs.push(lo - gAt(x, z) - (faces === 1 ? 0.1 : 0)); }
        }
        const std = solid || t === 'IcosahedronGeometry' || t === 'SphereGeometry';
        rows.push({ i, t: t.replace('Geometry', ''), w: +Math.max(2 * hx, 2 * hz).toFixed(2), h: +h.toFixed(2), gs, sunk: std ? +((gAt(cx, cz) - yb) / h).toFixed(2) : 0, x: +cx.toFixed(1), z: +cz.toFixed(1) });
      });
      return rows; };
    const judge = (rows, sinks) => { const fl = rows.filter(r => r.gap > 0.05), sk = sinks ? rows.filter(r => r.h < 1.2 && r.sunk > 0.6) : [];
      return { parts: rows.length, floating: fl.length, sunk: sk.length, fl: fl.slice(0, 4), sk: sk.slice(0, 4) }; };
    // a fire's parts as they go to be merged; a building's parts as they go to be merged into one mesh (its own parts list,
    // and its separate pieces)
    const fireParts = s => { const rec = window.__pre.filter(r => r.g === s.group).pop(); return rec ? rec.parts.map(q => ({ g: q.geo, mx: q.mx })) : []; };
    __E("merge=(f=>function(P){ if(window.__capM) window.__capM.push(P.map(p=>({g:p.g, mx:(p.m||new THREE.Matrix4()).clone()}))); return f(P); })(merge)");
    const build = (type, p, o) => { window.__capM = []; const s = __E('addStruct')(type, p.x, p.z, Object.assign({ noClear: true, fac: R.player.fac || null }, o || {})); const cap = window.__capM; window.__capM = null;
      s.group.updateMatrixWorld(true); return { s, parts: type === 'tower' ? fireParts(s) : cap.flat().filter(q => !q.g.attributes.color) }; };
    // build one on level ground and one on a slope; judge the sloped one's ground parts
    // the same thing built in the same place on ground held level (nothing dug), then taken away again: which of its
    // parts stand at its foot
    const flatBuild = (type, p, o) => { window.__fy = groundAt(p.x, p.z);
      __E("window.__gA=groundAt; window.__dW=digWorks; groundAt=()=>window.__fy; digWorks=function(){}");
      try { const A = build(type, p, o); R.scene.remove(A.s.group); const k = R.structs.indexOf(A.s); if (k >= 0) R.structs.splice(k, 1); return A; }
      finally { __E("groundAt=window.__gA; digWorks=window.__dW"); } };
    // a building's parts are judged against the same building on level ground (base): at each place, how much further above
    // the ground a part is than it is there on level ground (a wheel's own curve, or a cart standing a hand above the ground
    // on its rails, is how it was made; a thing left in the air by the slope is not). A fire's parts are judged as they are
    window.__place = (type, lo, hi, o, sinks, base) => { const p = window.__spot(lo, hi); if (!p) return { none: [lo, hi] };
      const A = flatBuild(type, p, o), fy = window.__fy, Bq = build(type, p, o); if (A.parts.length !== Bq.parts.length) return { mismatch: [A.parts.length, Bq.parts.length] };
      const on = design(A.parts), ra = rowsOf(A.parts, A.s.group.matrixWorld, on, () => fy), rb = rowsOf(Bq.parts, Bq.s.group.matrixWorld, on, groundAt);
      rb.forEach((r, k) => { const g0 = ra[k].gs; let gap = -9; r.gs.forEach((v, s) => { if (v !== null) gap = Math.max(gap, v - (base ? Math.max(0, g0[s] === null || g0[s] === undefined ? 0 : g0[s]) : 0)); });
        r.gap = +gap.toFixed(2); r.lvl = +Math.max(-9, ...g0.filter(v => v !== null)).toFixed(2); delete r.gs; });
      return Object.assign({ type, tier: Bq.s.tier, slope: p.slope }, judge(rb, sinks !== false)); };
  });
});
after(async () => { await browser?.close(); });

const place = (type, lo, hi, o) => page.evaluate(([type, lo, hi, o]) => window.__place(type, lo, hi, o, true, false), [type, lo, hi, o]);
const rests = (r, what) => {
  assert.ok(r && !r.none && r.parts > 0, what + ': placed and read: ' + JSON.stringify(r));
  assert.equal(r.floating, 0, what + ' on a slope of ' + r.slope + ': parts in the air: ' + JSON.stringify(r.fl));
  assert.equal(r.sunk, 0, what + ' on a slope of ' + r.slope + ': parts sunk in the ground: ' + JSON.stringify(r.sk));
};

test('a campfire on a hillside: its stones, logs and benches rest on the ground, none in the air, none sunk', { timeout: 120000 }, async () => {
  for (const [lo, hi] of [[0.12, 0.2], [0.25, 0.35], [0.38, 0.5]]) rests(await place('tower', lo, hi, { tier: 1 }), 'a campfire');
  assert.deepEqual(errors, []);
});

test('a hearth and a town square on a hillside: their benches, lamps and flags rest on the ground or the paving, their plinths reach the ground', { timeout: 120000 }, async () => {
  for (const [lo, hi] of [[0.12, 0.2], [0.25, 0.35]]) {
    rests(await place('tower', lo, hi, { tier: 2 }), 'a hearth');
    rests(await place('tower', lo, hi, { tier: 3 }), 'a town square');
  }
  assert.deepEqual(errors, []);
});

test('a great fire\'s dais and the grand beacon\'s plaza reach the ground on a hillside', { timeout: 120000 }, async () => {
  rests(await place('tower', 0.1, 0.18, { tier: 4 }), 'a great fire');
  rests(await place('tower', 0.1, 0.18, { tier: 5 }), 'the grand beacon');
  assert.deepEqual(errors, []);
});

// (everything else you build is made of the towns' own parts and read by built.test.mjs and works.test.mjs: its stones and posts on a slope,
// its floors, the steps to its door)
test('buildings you place on a hillside stand on the ground: nothing of them in the air', { timeout: 300000 }, async () => {
  const bad = [];
  for (const type of ['roost']) {
    const r = await page.evaluate(t => window.__place(t, 0.2, 0.32, null, false, true), type);
    assert.ok(r && !r.none && r.parts > 0, type + ': placed and read: ' + JSON.stringify(r));
    if (r.floating) bad.push(type + ' (slope ' + r.slope + '): ' + JSON.stringify(r.fl));
  }
  assert.deepEqual(bad, []);
  assert.deepEqual(errors, []);
});

test('on level ground a fire is built as it always was', { timeout: 120000 }, async () => {
  for (const tier of [1, 2, 3]) {
    const r = await place('tower', 0, 0.04, { tier });
    rests(r, 'a fire of tier ' + tier + ' on level ground');
  }
  assert.deepEqual(errors, []);
});

// no tuft of the thick grass grows up through a fire's paving or out of its pit (on a slope the paving lies on the ground,
// a hand above it, where the grass grew through: the old flat slab stood above it on the low side and hid it)
test('no grass grows up through a fire\'s paving', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, groundAt = __E('groundAt'), M = __E('MDW'), out = [];
    for (const [tier, lo, hi, rad] of [[3, 0.1, 0.2, 7.9], [1, 0.1, 0.25, 0.6]]) { const p = window.__spot(lo, hi); if (!p) { out.push({ tier, none: 1 }); continue; }
      __E('addStruct')('tower', p.x, p.z, { noClear: true, tier, fac: R.player.fac || null });
      P.x = p.x + 3; P.z = p.z + 3; P.y = groundAt(P.x, P.z) + 0.1; window.__noDraw = true; __pump(60, 33);
      let n = 0; for (let k = 0; k < M.p4.length / 4; k++) { if (!(M.p4[k * 4 + 3] > 0)) continue; if (Math.hypot(M.p4[k * 4] - p.x, M.p4[k * 4 + 2] - p.z) < rad) n++; }
      out.push({ tier, slope: p.slope, tufts: n }); }
    return out; });
  for (const q of r) { assert.ok(!q.none, 'a spot for a fire of tier ' + q.tier); assert.equal(q.tufts, 0, 'tufts of grass on the paving of a fire of tier ' + q.tier + ' (slope ' + q.slope + ')'); }
  assert.deepEqual(errors, []);
});

// the City Centre's fire stands on three steps, each narrower than the last: one climbed two of them on nothing one could see
test('each step up to a City Centre’s fire is there to see where you stand on it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, p = window.__spot(0, 0.06); if (!p) return null;
    const s = __E('addStruct')('tower', p.x, p.z, { noClear: true, tier: 4, fac: R.player.fac || null }), ray = new THREE.Raycaster(), D = new THREE.Vector3(0, -1, 0), out = [];
    const L = []; s.group.updateMatrixWorld(true); s.group.traverse(m => { if (m.isMesh) L.push(m); });
    s.dais.forEach((d, i) => { const inner = s.dais[i + 1] ? s.dais[i + 1].r : 1.6, q = (d.r + inner) / 2;
      for (const a of [0.39, 1.96, 4.3]) { ray.set(new THREE.Vector3(s.x + Math.cos(a) * q, s.y + d.top + 0.6, s.z + Math.sin(a) * q), D); const h = ray.intersectObjects(L, false)[0]; out.push({ step: i, stands: d.top, seen: h ? +(h.point.y - s.y).toFixed(3) : null }); } });
    return out; });
  assert.ok(r && r.length === 9, 'a City Centre with three steps: ' + JSON.stringify(r));
  for (const q of r) assert.ok(q.seen !== null && Math.abs(q.seen - q.stands) < 0.06, 'the step one stands on is drawn at that height: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
