// Boulders and logs hold you where you see them (the owner, 29 December: "able to walk through a boulder. I need to fix the
// hitboxes on some of these big boulders. Not so much the stones ... the boulders don't really work a lot of the time. I gotta
// walk through them. Same with parts of the log ... Bushes I should be able to walk through. I like that"). A stone is drawn
// stretched and tilted, up to twenty metres across on the high slopes, but held you as a plain circle with a flat top, looked
// for only within 4 m of its middle and not at all from ground 3 m over its foot; a log 2.9 long held you at its middle only.
// Each is measured here against the shape that is drawn (rays through its own triangles), not against the code that holds you.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/boulders.test.mjs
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
    const R = realmstead, E = __E, OBJ = E('OBJ'), ray = new THREE.Raycaster(), V = (x, y, z) => new THREE.Vector3(x, y, z), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); __pump(5); R.INTRO.on = false;
    const S = window.__S = {
      // the squares round a place, each thing in them numbered as it is when the square is drawn
      land(x, z, r) { const L = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const c = R.chunkAt(Math.floor(x / 48) + i, Math.floor(z / 48) + j); if (!c.meshes) { const n = {}; for (const o of c.objs) { const k = E('meshKey')(o); if (k) { o.mi = n[k] || 0; n[k] = o.mi + 1; } } } L.push(...c.objs.filter(o => o.alive)); } return L; },
      solid: o => !!(OBJ[o.t].col && OBJ[o.t].top),
      free(o) { return !R.cityOf(o.x, o.z, 30) && !R.structs.some(s => Math.hypot(s.x - o.x, s.z - o.z) < 24) && !E('featuresIn')(o.x - 14, o.x + 14, o.z - 14, o.z + 14).length && R.groundAt(o.x, o.z) > 0.6; },
      alone(o, L, d) { return S.free(o) && !L.some(q => q !== o && OBJ[q.t].col && Math.hypot(q.x - o.x, q.z - o.z) < d + q.s * 1.5); },
      // the stone as it is drawn
      mesh(o) { const m = new THREE.Mesh(E('GEO')[E('meshKey')(o)], mat); m.matrixAutoUpdate = false; m.matrix.copy(E('objMatrix')(o, 'main')); m.matrixWorld.copy(m.matrix); return m; },
      hits(m, p, d, far) { ray.set(p, d); ray.near = 0; ray.far = far || 60; return ray.intersectObject(m); },
      // is a point within the stone: most ways out of it end at the inner side of a face
      within(m, x, y, z) { let n = 0; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.1, d = V(Math.sin(a), 0, Math.cos(a)), h = S.hits(m, V(x, y, z), d)[0]; if (h && h.face.normal.clone().transformDirection(m.matrixWorld).dot(d) > 0) n++; } return n >= 7; },
      // how near the stone comes to the middle of someone standing there, between the height they step over and their head
      near(m, x, y, z) { let b = 99; for (let h = 0.45; h <= 1.75; h += 0.1) for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, q = S.hits(m, V(x, y + h, z), V(Math.sin(a), 0, Math.cos(a)), 6)[0]; if (q && q.distance < b) b = q.distance; } return b; },
      // the stone under someone's feet: its highest face not over their knee
      under(m, x, y, z) { let b = -1e9; for (const h of S.hits(m, V(x, y + 0.6, z), V(0, -1, 0), 40)) if (h.point.y > b) b = h.point.y; return b; },
      // you walk from (x0,z0) toward (x1,z1), a tenth of a metre at a time, by the game's own rule for what stops you
      walk(o, x0, z0, x1, z1) {
        const m = S.mesh(o), L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, e = R.player, was = [e.x, e.y, e.z], n = Math.ceil((L + 2) / 0.1); e.x = x0; e.z = z0; e.y = R.groundAt(x0, z0); let deep = 0, sunk = 0, still = 0, stop = null, at = 0;
        for (let i = 0; i < n; i++) { const px = e.x, pz = e.z; e.x += ux * 0.1; e.z += uz * 0.1; R.pushOut(e, true); const g = R.groundAt(e.x, e.z); e.y = Math.max(g, e.standTop > -1e8 ? e.standTop : -1e9);
          if (Math.hypot(e.x - o.x, e.z - o.z) < o.s * 1.9 + 0.6) { if (S.within(m, e.x, e.y + 0.9, e.z) || S.within(m, e.x, e.y + 1.4, e.z)) deep++; const u = S.under(m, e.x, e.y, e.z); if (u > e.y + 0.06 && u > g + 0.06) { sunk = Math.max(sunk, u - e.y); } }
          if (Math.hypot(e.x - px, e.z - pz) < 0.03) { if (++still > 4) { stop = { d: S.near(m, e.x, e.y, e.z), up: e.y - g }; break; } } else still = 0; at = i; }
        const ex = e.x, ez = e.z; [e.x, e.y, e.z] = was; return { deep, sunk: +sunk.toFixed(2), stop, along: +(((ex - x0) * ux + (ez - z0) * uz) / L).toFixed(2) }; },
      // one thing by itself: whatever else grows or lies near it put away while f looks at it
      only(o, L, f) { const A = L.filter(q => q !== o && OBJ[q.t].col && Math.hypot(q.x - o.x, q.z - o.z) < o.s * 3 + q.s * 1.5 + 8); for (const q of A) q.alive = false; try { return f(); } finally { for (const q of A) q.alive = true; } },
      say: o => OBJ[o.t].name + (o.crag ? ' (crag)' : '') + ' ' + o.s.toFixed(1) + ' at ' + o.x.toFixed(0) + ',' + o.z.toFixed(0) };
  });
});

after(async () => { if (browser) await browser.close(); });

// n of a kind standing free, walked at from twelve sides
const siege = (x, z, r, pick, n) => page.evaluate(({ x, z, r, pick, n }) => {
  const S = __S, OBJ = __E('OBJ'), L = S.land(x, z, r), f = eval(pick), A = L.filter(o => S.solid(o) && f(o) && S.free(o)), out = { of: A.length, n: 0, walks: 0, through: 0, deep: [], sunk: [], early: [], stops: 0, worst: 0 };
  for (const o of A.sort((a, b) => b.s - a.s).filter((o, i) => i % Math.max(1, Math.floor(A.length / n)) === 0).slice(0, n)) { out.n++; const D = o.s * 1.7 + 2;
    S.only(o, L, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.05, x0 = o.x + Math.sin(a) * D, z0 = o.z + Math.cos(a) * D; if (Math.abs(realmstead.groundAt(x0, z0)) < 0.5) continue; const w = S.walk(o, x0, z0, o.x, o.z); out.walks++;
      // (a step taken before the ground under it is known may touch: put right in the next)
      out.worst = Math.max(out.worst, w.deep); if (w.deep > 2) out.deep.push(S.say(o) + ' from ' + i + ': ' + w.deep + ' steps inside'); if (w.sunk > 0.3) out.sunk.push(S.say(o) + ' from ' + i + ': feet ' + w.sunk + ' in it'); if (w.stop) { out.stops++; if (w.stop.d > 0.95) out.early.push(S.say(o) + ' from ' + i + ': stopped ' + w.stop.d.toFixed(2) + ' off'); } else if (w.along > 0.97) out.through++; } }); }
  return out; }, { x, z, r, pick, n });
const tell = (what, r) => console.log(what + ':', r.of, 'found,', r.n, 'walked at,', r.walks, 'walks,', r.stops, 'stopped; inside', r.deep.length, 'sunk', r.sunk.length, 'early', r.early.length, '|', r.deep.slice(0, 3).join('; '), '|', r.sunk.slice(0, 3).join('; '), '|', r.early.slice(0, 3).join('; '));

test('a great boulder on a mountain slope stops you at the stone you see, from every side, uphill and down', { timeout: 300000 }, async () => {
  const r = await siege(-74, -1176, 7, 'o=>o.t===8&&o.crag', +process.env.CRAGS || 16); tell('crags', r);
  assert.ok(r.n >= 10 && r.stops > r.walks * 0.3, 'enough of them: ' + r.n + ', ' + r.stops + ' stops'); // (where a crag drops off steeply a step may brush it: one walk in fifty at most, for no more than half a metre)
  assert.ok(r.deep.length <= r.walks * 0.02 && r.worst <= 5, 'nobody walks into one: ' + r.worst + ' steps; ' + r.deep.join('; ')); assert.ok(r.sunk.length <= r.walks * 0.026, 'nobody’s feet go into one: ' + r.sunk.join('; ')); assert.ok(r.early.length <= r.stops * 0.06, 'you are stopped by the stone, not before it: ' + r.early.join('; ')); assert.deepEqual(errors, []);
});

test('a boulder, a stone and a vein in open country stop you, or are stepped onto, where they are seen', { timeout: 300000 }, async () => {
  const b = await siege(-1150, 800, 7, 'o=>o.t===8&&!o.crag', 14), s = await siege(-1150, 800, 5, 'o=>o.t!==8&&o.t!==11', 14); tell('boulders', b); tell('stones', s);
  for (const r of [b, s]) { assert.ok(r.n >= 5, 'enough of them: ' + r.n); assert.deepEqual(r.deep, [], 'nobody walks into one'); assert.deepEqual(r.sunk, [], 'nobody’s feet go into one'); assert.ok(r.early.length <= r.walks * 0.04, 'not before it: ' + r.early.join('; ')); }
  assert.ok(b.stops > b.walks * 0.4, 'a boulder stops you: ' + b.stops + ' of ' + b.walks); assert.deepEqual(errors, []);
});

test('a fallen log is solid along the whole of its length, and no wider than it looks', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const S = __S, L = S.land(-1150, 800, 8), A = L.filter(o => o.t === 11 && S.free(o)).slice(0, 14), out = { n: A.length, walks: 0, over: 0, stops: 0, bad: [] };
    for (const o of A) S.only(o, L, () => { for (const k of [-1.3, -0.9, -0.4, 0, 0.5, 1, 1.3]) for (const side of [1, -1]) { const cx = o.x + Math.cos(o.rot) * k * o.s, cz = o.z - Math.sin(o.rot) * k * o.s, nx = Math.sin(o.rot) * side, nz = Math.cos(o.rot) * side, w = S.walk(o, cx + nx * 2.4, cz + nz * 2.4, cx - nx * 2.4, cz - nz * 2.4), m = S.mesh(o); out.walks++;
      // over its middle line you stood on it, or it stopped you
      if (w.deep || w.sunk) out.bad.push(S.say(o) + ' at ' + k + ': inside ' + w.deep + ', feet ' + w.sunk + ' in it'); if (w.stop) { out.stops++; if (w.stop.d > 0.95) out.bad.push(S.say(o) + ' at ' + k + ': stopped ' + w.stop.d.toFixed(2) + ' off'); } else out.over++; } });
    return out; }); console.log('logs:', JSON.stringify({ ...r, bad: r.bad.length }), r.bad.slice(0, 6).join('; '));
  assert.ok(r.n >= 6, 'enough of them: ' + r.n); assert.deepEqual(r.bad, []); assert.deepEqual(errors, []);
});

test('you jump onto a boulder and stand on the stone itself, walk about on it and step off its edge; walking at a great one with the keys you stay out of it', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = R.player, S = __S, L = S.land(-1150, 800, 7), o = L.filter(o => o.t === 8 && !o.crag && S.alone(o, L, 8)).sort((a, b) => a.s - b.s)[0]; P.x = o.x + 14; P.z = o.z; P.y = R.groundAt(P.x, P.z); P.lpx = undefined; P.peakY = P.y; __pump(200, 16.7);
    const m = S.mesh(o), top = S.under(m, o.x, o.y + 9, o.z), out = { who: S.say(o), high: +(top - R.groundAt(o.x, o.z)).toFixed(2) }; Object.assign(P, { x: o.x, z: o.z, y: top + 0.8, vx: 0, vz: 0, vy: 0, grounded: false, lpx: undefined, peakY: top + 0.8 });
    for (let i = 0; i < 60; i++) R.step(1, 1 / 60); out.stand = +(P.y - S.under(m, P.x, P.y, P.z)).toFixed(3); out.firm = P.grounded; out.off = +Math.hypot(P.x - o.x, P.z - o.z).toFixed(2);
    // off its edge, with no rail to hold you there
    R.keys.KeyW = true; R.cam.yaw = Math.atan2(P.x - o.x, P.z - o.z); const y0 = P.y; for (let i = 0; i < 150; i++) R.step(1, 1 / 60); R.keys.KeyW = false; for (let i = 0; i < 30; i++) R.step(1, 1 / 60); out.gone = +Math.hypot(P.x - o.x, P.z - o.z).toFixed(1); out.down = P.y < y0 - 0.5; out.hp = Math.round(P.hp);
    // and at the greatest near the peak
    const L2 = S.land(-74, -1176, 7), c = L2.filter(o => o.crag && S.free(o)).sort((a, b) => b.s - a.s)[0]; let cm; out.crag = S.say(c); out.in = 0; out.near = 99;
    for (const a of [0.3, 1.9, 3.4, 5]) { const D = c.s * 1.6 + 3; Object.assign(P, { x: c.x + Math.sin(a) * D, z: c.z + Math.cos(a) * D, vx: 0, vz: 0, vy: 0, hp: 100, lpx: undefined }); P.y = P.peakY = R.groundAt(P.x, P.z); P.grounded = true; __pump(a === 0.3 ? 260 : 20, 16.7); cm = S.mesh(c); R.keys.KeyW = true; for (let i = 0; i < 200; i++) { R.cam.yaw = Math.atan2(c.x - P.x, c.z - P.z); P.hp = 100; R.step(1, 1 / 60); if (S.within(cm, P.x, P.y + 0.9, P.z)) out.in++; } R.keys.KeyW = false; out.near = Math.min(out.near, S.near(cm, P.x, P.y, P.z)); }
    out.near = +out.near.toFixed(2); return out; }); console.log(JSON.stringify(r));
  assert.ok(Math.abs(r.stand) < 0.06 && r.firm, 'on the stone: ' + JSON.stringify(r)); assert.ok(r.gone > 3 && r.down, 'and off again'); assert.equal(r.in, 0, 'never in the crag'); assert.ok(r.near > 0.3 && r.near < 0.9, 'right up to it: ' + r.near); assert.deepEqual(errors, []);
});

test('bushes, flax and mushrooms are walked through; people and beasts go round a boulder in their way, never through it', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, L = S.land(-1150, 800, 7), out = { soft: 0, held: 0, round: [] };
    for (const o of L.filter(o => [5, 9, 10].includes(o.t) && S.alone(o, L, 4)).slice(0, 20)) { const e = { x: o.x + 0.1, z: o.z, r: 0.42, kind: 'probe', y: R.groundAt(o.x, o.z) }; R.pushOut(e, true); out.soft++; if (Math.hypot(e.x - o.x - 0.1, e.z - o.z) > 0.001 || e.standTop > e.y) out.held++; }
    const P = R.player, B = L.filter(o => o.t === 8 && !o.crag && S.alone(o, L, 9)).slice(0, 4);
    for (const o of B) for (const kind of ['deer', 'soldier']) for (const a of [0.4, 2.6]) { P.x = o.x + 20; P.z = o.z + 20; P.y = R.groundAt(P.x, P.z); const D = o.s * 1.4 + 5, m = { kind, x: o.x + Math.sin(a) * D, z: o.z + Math.cos(a) * D, r: kind === 'deer' ? 0.5 : 0.42, stuck: 0, hp: 9, fac: null }; m.y = R.groundAt(m.x, m.z); const gx = o.x - Math.sin(a) * D, gz = o.z - Math.cos(a) * D, M = S.mesh(o); let deep = 0, t = 0;
      for (; t < 14 && Math.hypot(m.x - gx, m.z - gz) > 1; t += 1 / 30) { E('moveMob')(m, gx, gz, 4, 1 / 30); m.y = E('mobY')(m); if (S.within(M, m.x, m.y + 0.8, m.z)) deep++; } out.round.push([kind, S.say(o), +t.toFixed(1), deep]); }
    return out; }); console.log(JSON.stringify(r));
  assert.ok(r.soft >= 8, 'enough of them: ' + r.soft); assert.equal(r.held, 0, 'none of them holds you'); for (const [k, who, t, deep] of r.round) { assert.equal(deep, 0, k + ' in ' + who); assert.ok(t < 13, k + ' gets round ' + who + ' (' + t + ' s)'); } assert.deepEqual(errors, []);
});

test('no boulder lies across a road or a mountain path', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, trails = E('trails'), out = { cells: trails.size, squares: 0, boulders: 0, in: [] }; let k = 0; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50);
    const sq = new Map();
    // the squares a road crosses, the highest first (there the great boulders lie)
    const seen = new Set(); for (const T of R.towers) for (let a = 0; a < 64; a++) for (let d = 10; d < 260; d += 6) { const x = T.x + Math.sin(a / 64 * 6.2832) * d, z = T.z + Math.cos(a / 64 * 6.2832) * d; if (!R.onRoad(x, z, 0.5)) continue; const c = Math.floor(x / 48) + ',' + Math.floor(z / 48); if (!seen.has(c)) { seen.add(c); sq.set(c, R.groundAt(x, z)); } }
    const V = [...sq].sort((a, b) => b[1] - a[1]).slice(0, 220); for (const [c] of V) { const [cx, cz] = c.split(',').map(Number); out.squares++; for (const o of S.land(cx * 48 + 24, cz * 48 + 24, 0)) { if (o.t !== 8 || o.ore) continue; out.boulders++; const m = S.mesh(o), n = Math.ceil(o.s * 1.5 / 2); let hit = 0; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = (Math.round(o.x / 2) + i) * 2, z = (Math.round(o.z / 2) + j) * 2; if (!R.onRoad(x, z, 0.5)) continue; const g = R.groundAt(x, z), u = S.hits(m, new THREE.Vector3(x, g + 30, z), new THREE.Vector3(0, -1, 0), 60)[0]; if (u && u.point.y > g + 0.4) hit++; } if (hit) out.in.push(S.say(o) + ': ' + hit); } }
    return out; }); console.log(JSON.stringify({ ...r, in: r.in.length }), r.in.slice(0, 8).join('; '));
  assert.ok(r.squares >= 60 && r.boulders >= 40, 'enough of them: ' + r.squares + ' squares, ' + r.boulders + ' boulders'); assert.deepEqual(r.in, []); assert.deepEqual(errors, []);
});
