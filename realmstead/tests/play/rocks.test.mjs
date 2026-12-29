// Real rock in the caves and in the open (the owner, 29 December: "you don't need beams in the caves. They don't look realistic ...
// find better resources for like the clay and the gold ... I do like the little flowers. I just don't like ... the tall ones ...
// these like crystal ores don't look good. These stalagmites and stalactites, the spikes that hang from the tops and bottoms of
// the cave, don't look good ... find way better assets for all of them. Ones that actually make sense"). Iron, coal, silver, gold
// and clay are drawn as scanned stone with the ore in it, a cave holds dripstone and fallen stone (art/rocks.*, parts/rocks.js).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/rocks.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [], J = JSON.stringify;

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
    const R = realmstead, E = __E, P = R.player; __pump(5); R.INTRO.on = false;
    const S = window.__S = { V: (x, y, z) => new THREE.Vector3(x, y, z),
      go(x, y, z, n) { Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 100, lpx: undefined, peakY: y }); for (let i = 0; i < (n || 160); i++) { P.hp = 100; P.x = x; P.y = y; P.z = z; P.vy = 0; P.peakY = y; __pump(1, 16.7); } },
      // the deep caves, the nearest first
      caves: () => E('features').filter(f => f.deep && f.S).sort((a, b) => Math.hypot(a.mouth.x - 0, a.mouth.z + 300) - Math.hypot(b.mouth.x, b.mouth.z + 300)),
      solid: (x, y, z) => E('sField')(x, y, z) > 0,
      veins(f) { const L = []; for (let i = Math.floor(f.x0 / 48); i <= Math.floor(f.x1 / 48); i++) for (let j = Math.floor(f.z0 / 48); j <= Math.floor(f.z1 / 48); j++) for (const o of R.chunkAt(i, j).objs) if (o.ore && o.x > f.x0 && o.x < f.x1 && o.z > f.z0 && o.z < f.z1) L.push(o); return L; },
      size(o) { const m = E('objMatrix')(o, 'main').elements; return Math.hypot(m[4], m[5], m[6]) * Math.hypot(m[0], m[1], m[2]); } };
  });
});
after(async () => { if (browser) await browser.close(); });

test('no beam, crystal, cone or glowing cap stands in a cave: what stands and hangs there is dripstone and fallen stone, all of the scanned kind', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, C = S.caves().slice(0, 5), out = { caves: C.length, bad: [], pieces: [], draws: [], kinds: {} };
    for (const f of C) { const a = f.S[Math.min(3, f.S.length - 1)].a; S.go(a[0], a[2] + 0.2, a[1], 170); const g = E('CAVES23').get(f); if (!g) { out.bad.push('not dressed'); continue; } let n = 0, d = 0;
      g.traverse(m => { if (!m.isMesh || !m.visible) return; d++; const k = m.geometry.type + ' ' + (m.geometry.parameters ? 'made of a plain form' : ''), rox = m.material === E('ROX').mat; if (!rox && m.material !== E('pool23')) out.bad.push(k + ' ' + m.material.type); if (rox) n += m.count; }); out.pieces.push(n); out.draws.push(d); for (const o of g.userData.I) out.kinds[o.k] = (out.kinds[o.k] || 0) + 1; }
    return out; }).catch(e => ({ err: String(e).slice(0, 300) })); console.log(J(r));
  assert.ok(!r.err, r.err); assert.ok(r.caves >= 4); assert.deepEqual(r.bad, []); assert.ok(r.pieces.every(n => n >= 12), 'each cave has its stone: ' + J(r.pieces)); assert.ok(r.draws.every(n => n <= 26), 'in few drawings: ' + J(r.draws));
  for (const k of ['stag', 'stal', 'stub', 'colm', 'curt', 'rubble']) assert.ok(r.kinds[k] > 0, k + ' is there: ' + J(r.kinds)); assert.deepEqual(errors, []);
});

test('what hangs comes out of the roof, what stands comes out of the floor, a column does both, and none bars the way, a vein or the chest', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, S = __S, C = S.caves().slice(0, 5), out = { n: 0, loose: [], near: [], stuck: [] }, F = S.solid;
    for (const f of C) { const g = E('CAVES23').get(f) || E('caveDress23')(f); E('dressRun')(g, 1e9); const I = g.userData.I;
      for (const o of I) { out.n++; const up = o.k === 'stal' || o.k === 'curt', top = o.k === 'colm' ? o.m[5] * 4 : 0, any = (y, q) => { for (const [a, b] of [[0, 0], [q, 0], [-q, 0], [0, q], [0, -q]]) if (F(o.x + a, y, o.z + b)) return true; return false; };
        if (up && !any(o.y + 0.3, 0.4)) out.loose.push(o.k + ' hangs from nothing at ' + [o.x, o.y, o.z].map(v => v.toFixed(1))); if (!up && !any(o.y - 0.45, 0.2)) out.loose.push(o.k + ' stands on nothing at ' + [o.x, o.y, o.z].map(v => v.toFixed(1))); if (o.k === 'colm' && !any(o.y + top + 0.3, 0.4)) out.loose.push('a column ends in the air at ' + [o.x, o.y, o.z].map(v => v.toFixed(1)));
        if (!up) for (const q of [...f.ores, ...(f.ch ? [f.ch] : [])]) if (Math.hypot(q.x - o.x, q.z - o.z) < 1.05) out.near.push(o.k); }
      // you walk the length of it by the middle of its ways
      const P = realmstead.player; for (const s of f.S) { const n = Math.ceil(Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / 0.5); for (let i = 0; i <= n; i++) { const t = i / n, e = { x: s.a[0] + (s.b[0] - s.a[0]) * t, z: s.a[1] + (s.b[1] - s.a[1]) * t, y: s.a[2] + (s.b[2] - s.a[2]) * t + 0.1, r: 0.42, kind: 'probe' }, x = e.x, z = e.z; for (const o of g.userData.hold) { E('holdBy')(e, o, e.y, true); } if (Math.hypot(e.x - x, e.z - z) > 0.9) out.stuck.push([x.toFixed(1), z.toFixed(1)]); } } }
    out.loose = out.loose.slice(0, 12); return out; }).catch(e => ({ err: String(e).slice(0, 300) })); console.log(J(r));
  assert.ok(!r.err, r.err); assert.ok(r.n > 100, 'enough of them: ' + r.n); assert.ok(r.loose.length <= r.n * 0.02, r.loose.join('; ')); assert.deepEqual(r.near, []); assert.deepEqual(r.stuck, []);
});

test('each ore is its own stone and told by its colour: rust-red iron, black coal, grey silver, gold bright in white quartz; none is made of plain forms', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => { const E = __E, OBJ = E('OBJ'), OK = E('OREK'), X = E('ROX'), out = { on: X.on, k: {} }, im = await createImageBitmap(await (await fetch('art/rocks.webp')).blob()), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data;
    for (const k of E('ROXK')) { const L = X.G[k], U = L[0].attributes.uv.array, I = L[0].index.array, Q = L[0].attributes.position.array; let r = 0, gg = 0, b = 0, w = 0, y = 0, v = 0;
      for (let t = 0; t < I.length; t += 3) for (let s = 0; s < 24; s++) { let a = Math.sqrt((s * 0.618) % 1), e = (s * 0.7549) % 1; const u0 = 1 - a, u1 = a * (1 - e), u2 = a * e, P = i => [Q[I[t + i] * 3], Q[I[t + i] * 3 + 1], Q[I[t + i] * 3 + 2]], A = P(0), B = P(1), C = P(2), ar = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(new THREE.Vector3(C[0] - A[0], C[1] - A[1], C[2] - A[2])).length();
        const x = Math.floor((U[I[t] * 2] * u0 + U[I[t + 1] * 2] * u1 + U[I[t + 2] * 2] * u2) * c.width), z = Math.floor((U[I[t] * 2 + 1] * u0 + U[I[t + 1] * 2 + 1] * u1 + U[I[t + 2] * 2 + 1] * u2) * c.height), p = (z * c.width + x) * 4, R = (D[p] / 255) ** 2.2, G = (D[p + 1] / 255) ** 2.2, Bl = (D[p + 2] / 255) ** 2.2; r += R * ar; gg += G * ar; b += Bl * ar; w += ar; if (R > 0.35 && G > 0.2 && Bl < G * 0.5) y += ar; if (R > 0.3 && Bl > R * 0.6) v += ar; }
      out.k[k] = { tris: L.map(q => q.index.count / 3), rgb: [r / w, gg / w, b / w].map(q => +q.toFixed(3)), gold: +(y / w).toFixed(3), white: +(v / w).toFixed(3) }; }
    out.kinds = Object.keys(OK).map(t => OBJ[t].name + ' ' + OK[t].join('/')); return out; }).catch(e => ({ err: String(e).slice(0, 300) })); console.log(J(r));
  assert.ok(!r.err, r.err); assert.equal(r.on, true); const lum = k => r.k[k].rgb.reduce((a, b) => a + b) / 3;
  for (const k in r.k) { const t = r.k[k].tris; assert.ok(t[0] >= 200 && t[0] <= 1300 && t[1] <= t[0] * 0.6 && t[2] <= t[1], k + ' slim, slimmer far off: ' + t); }
  for (const k of ['iron0', 'iron1']) assert.ok(r.k[k].rgb[0] > r.k[k].rgb[1] * 1.7, k + ' is rust red: ' + r.k[k].rgb); for (const k of ['coal0', 'coal1']) assert.ok(lum(k) < 0.05, k + ' is black: ' + r.k[k].rgb);
  for (const k of ['silv0', 'silv1']) { const [a, b, c] = r.k[k].rgb; assert.ok(Math.max(a, b, c) < Math.min(a, b, c) * 1.25 && lum(k) > 0.07 && lum(k) < 0.3, k + ' is grey: ' + r.k[k].rgb); } for (const k of ['gold0', 'gold1']) assert.ok(r.k[k].gold > 0.012 && r.k[k].white > 0.02, k + ' has gold in white quartz: ' + J(r.k[k]));
  for (const k of ['iron0', 'iron1', 'coal0', 'coal1', 'silv0', 'silv1', 'stag', 'rubble']) assert.ok(r.k[k].gold < 0.004, 'no gold in ' + k + ': ' + r.k[k].gold);
});

test('a vein in a cave has its back to the rock and its face to the open; each blow takes some of it, the last leaves its broken stone, and it comes back whole', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, C = S.caves().slice(0, 5), OBJ = E('OBJ'), out = { n: 0, back: [], blows: [] };
    for (const f of C) for (const o of S.veins(f)) { const q = E('veinAt')(o), reach = a => { let r = 0.4; while (r < 6 && !S.solid(o.x + Math.sin(a) * r, o.y + 0.9, o.z + Math.cos(a) * r)) r += 0.2; return r; }; out.n++; let near = 9; for (let i = 0; i < 16; i++) near = Math.min(near, reach(i * 0.3927)); if (near < 3 && reach(q.a) < Math.min(2.4, reach(q.a + Math.PI) * 0.8)) out.back.push(OBJ[o.t].name + ' ' + [o.x, o.y, o.z].map(v => v.toFixed(1)) + ' ' + reach(q.a).toFixed(1) + ' ' + reach(q.a + Math.PI).toFixed(1)); }
    const f = C[0]; for (const t of [4, 12, 21, 22]) { const o = S.veins(f).find(o => o.t === t && o.alive); if (!o) continue; S.go(o.x + 1.6, o.y + 0.3, o.z, 60); const c = R.chunkAt(Math.floor(o.x / 48), Math.floor(o.z / 48)), hp = o.hp, z = [S.size(o)], bare = () => { const e = c.objM.rubble, i = o.ri * 16; return Math.hypot(e[i], e[i + 1], e[i + 2]) > 0.1; }, b0 = bare();
      while (o.hp > 1) { o.hp--; E('writeObj')(o); z.push(S.size(o)); } o.hp = 0; o.alive = false; o.respawnAt = 1e12; E('writeObj')(o); const m = c.objM[E('meshKey')(o)], i = o.mi * 16, gone = Math.hypot(m[i], m[i + 1], m[i + 2]) < 0.001, b1 = bare(); o.alive = true; o.hp = hp; E('writeObj')(o); out.blows.push({ k: OBJ[t].name, hp, shrinks: z.every((v, i) => !i || v < z[i - 1] - 1e-4), left: +(z[z.length - 1] / z[0]).toFixed(2), gone, b0, b1, b2: bare() }); }
    return out; }).catch(e => ({ err: String(e).slice(0, 300) })); console.log(J(r));
  assert.ok(!r.err, r.err); assert.ok(r.n >= 20, 'enough of them: ' + r.n); assert.ok(r.back.length <= r.n * 0.06, r.back.join('; ')); assert.ok(r.blows.length >= 3);
  for (const b of r.blows) { assert.ok(b.shrinks && b.left < 0.75, 'smaller with every blow: ' + J(b)); assert.deepEqual([b.gone, b.b0, b.b1, b.b2], [true, false, true, false], 'broken stone only when it is spent: ' + J(b)); }
});

test('a clay bank lies with its cut face to the lowest ground beside it, leans with the slope, and is worn low when it is dug out', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, L = [], P = R.player, out = { n: 0, bad: [], high: [], worn: [] };
    for (let j = -30; j <= 30 && L.length < 60; j++) for (let i = -30; i <= 30 && L.length < 60; i++) { const x = P.x + i * 48, z = P.z + j * 48, y = R.groundAt(x, z); if (y < 0.3 || y > 12) continue; const c = R.chunkAt(Math.floor(x / 48), Math.floor(z / 48)); L.push(...c.objs.filter(o => o.t === 13)); }
    for (const o of L) { out.n++; const q = E('veinAt')(o), g = a => R.groundAt(o.x + Math.sin(a) * 4.5, o.z + Math.cos(a) * 4.5); let lo = 1e9, hi = -1e9; for (let i = 0; i < 16; i++) { lo = Math.min(lo, g(i * 0.3927)); hi = Math.max(hi, g(i * 0.3927)); } if (hi - lo > 0.5 && g(q.a) > lo + (hi - lo) * 0.45) out.bad.push([o.x.toFixed(0), o.z.toFixed(0), g(q.a).toFixed(1), lo.toFixed(1), hi.toFixed(1)].join(' ')); const m = E('objMatrix')(o, 'main').elements, h0 = Math.hypot(m[4], m[5], m[6]), h1 = Math.hypot(...[4, 5, 6].map(i => E('oreSpent')(o).elements[i])); out.high.push(+(h0 / o.s).toFixed(2)); out.worn.push(+(h1 / h0).toFixed(2)); }
    out.high = [Math.min(...out.high), Math.max(...out.high)]; out.worn = [Math.min(...out.worn), Math.max(...out.worn)]; return out; }).catch(e => ({ err: String(e).slice(0, 300) })); console.log(J(r));
  assert.ok(!r.err, r.err); assert.ok(r.n >= 8, 'enough of them: ' + r.n); assert.ok(r.bad.length <= r.n * 0.1, r.bad.join('; ')); assert.ok(r.worn[1] < 0.4, 'worn low: ' + r.worn);
});

test('the tall made-up spires of flowers are gone from every country, and the little flowers stand in their meadows', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, out = { places: 0, tall: 0, flowers: 0, high: 0 }; const T = [[R.player.x, R.player.z], [-43, -596], [-1150, 800], [600, -500], [300, 900], [-900, -300]];
    for (const [x, z] of T) { S.go(x, R.groundAt(x, z), z, 200); out.places++; for (const c of R.chunks.values()) if (c.decorList) { out.tall += (c.decorList.spike || []).length; for (const o of c.decorList.flower || []) { out.flowers++; } } }
    const g = E('GEO').flower; g.computeBoundingBox(); out.high = +g.boundingBox.max.y.toFixed(2); return out; }).catch(e => ({ err: String(e).slice(0, 300) })); console.log(J(r));
  assert.ok(!r.err, r.err); assert.equal(r.tall, 0); assert.ok(r.flowers > 200, 'little flowers: ' + r.flowers); assert.ok(r.high < 0.75, 'and little they are: ' + r.high);
});

test('no errors', { timeout: 60000 }, async () => { assert.deepEqual(errors, []); });
