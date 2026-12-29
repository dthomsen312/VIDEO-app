// What stands near you, made as you come and let go when you leave (edits147): a new world holds the shapes of the towns near
// you and not of every town; coming up to a great capital, standing in it and turning round, no frame sends the graphics card
// much, and the town stands before it can be seen; a gate broken in a siege does not stop the game; a town left far behind is
// let go; one you are set down beside stands there at once; one that changes hands far away costs nothing until you come.
// The card's drawing calls are stubbed (its sums would take minutes in software); what is sent to it is real.
import { test, before, after } from 'node:test';
import assert from 'node:assert';
import { launch, waitReady, sleep } from '../online/harness.mjs';
const URL_ = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
let browser, page; const errs = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: new URL('../init.js', import.meta.url).pathname });
  await ctx.addInitScript(() => {
    window.__noDraw = false; window.__stub = true; window.__up = { b: 0, prog: 0, L: [] };
    const g0 = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...a) {
      const g = g0.call(this, k, ...a); if (!g || !/webgl/.test(k) || g.__h) return g; g.__h = 1;
      const wrap = (f, fn) => { const o = g[f]; if (o) g[f] = function (...q) { fn(q); return o.apply(this, q); }; };
      wrap('bufferData', q => { const n = typeof q[1] === 'number' ? 0 : q[1] ? q[1].byteLength : 0; window.__up.b += n; if (n > 1e5) window.__up.L.push([n, q[1]]); });
      wrap('bufferSubData', q => { window.__up.b += q.length > 4 && q[4] ? q[4] * q[2].BYTES_PER_ELEMENT : q[2] ? q[2].byteLength : 0; });
      wrap('linkProgram', () => { window.__up.prog++; });
      for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = g[f]; g[f] = function (...q) { if (!window.__stub) return o.apply(this, q); }; }
      return g;
    };
  });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await page.goto(URL_, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => __E('ART').ready)) break; await sleep(250); }
  await page.evaluate(() => { __pump(60, 16.7); window.__noDraw = true; });
  await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false; R.setTime(Math.floor(R.time) + 0.4);
    window.__put = (x, z, yaw) => { P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vx = P.vz = P.vy = 0; P.hp = 100; P.food = 90; P.warm = 100; R.cam.dist = 4; R.cam.pitch = 0.12; if (yaw !== undefined) R.cam.yaw = P.face = yaw; };
    // one frame: what it sent to the card, the shaders it made, how long it took
    window.__one = draw => { window.__noDraw = !draw; __up.b = 0; __up.prog = 0; __up.L.length = 0; const t = performance.now(); __pump(1, 16.7); const ms = performance.now() - t; window.__noDraw = true; return { mb: __up.b / 1e6, prog: __up.prog, ms }; };
    window.__geoB = o => { let b = 0; const seen = new Set(); o.traverse(m => { const g = m.geometry; if (!g || !g.attributes) return; for (const k in g.attributes) { const a = g.attributes[k], r = a.array || a.data.array; if (!seen.has(r)) { seen.add(r); b += r.byteLength; } } if (g.index) b += g.index.array.byteLength; }); return b; };
    // whose points the last frame's large sendings were
    window.__what = () => { const M = new Map(); R.scene.traverse(o => { const g = o.geometry; if (!g || !g.attributes) return; let p = o; while (p.parent && p.parent !== R.scene) p = p.parent; const c = R.cities.findIndex(q => q.mesh === p), n = (c >= 0 ? 'town' + c : __E('towers').some(t => t.group === p) ? 'castle' : o.type) + (o.visible && p.visible ? '' : '-') + ':' + (o.name || (o.material && o.material.type) || ''); for (const k in g.attributes) { const a = g.attributes[k]; M.set(a.data ? a.data.array : a.array, n + '.' + k); } if (g.index) M.set(g.index.array, n + '.index'); if (o.instanceMatrix) M.set(o.instanceMatrix.array, n + '.im'); });
      const S = {}; for (const [n, a] of __up.L) { const k = M.get(a) || 'other'; S[k] = (S[k] || 0) + n / 1e6; } return Object.entries(S).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', '); };
    window.__rest = () => new Promise(r => setTimeout(r, 0));
    window.__great = () => R.cities.slice().sort((a, b) => b.houses.length - a.houses.length)[0];
    window.__sees = c => Math.hypot(c.x - R.camera.position.x, c.z - R.camera.position.z) < Math.min(R.scene.fog.far, 520) + c.R + 20;
  });
}, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); assert.deepStrictEqual(errs, [], 'no page errors'); });

test('a new world holds the shapes of the towns near you, not of every town', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => { const P = realmstead.player; for (let i = 0; i < 30; i++) { __one(false); if (i % 10 === 0) await __rest(); }
    const o = { near: 0, far: 0, towns: realmstead.cities.length, made: 0, seen: 0, seenMade: 0 };
    for (const c of realmstead.cities) { const b = c.mesh ? __geoB(c.mesh) / 1e6 : 0, d = Math.hypot(c.x - P.x, c.z - P.z) - c.R; if (d > 1150) o.far += b; else o.near += b; if (b) o.made++; if (__sees(c)) { o.seen++; if (b) o.seenMade++; } } return o; });
  console.log(JSON.stringify(r));
  assert.ok(r.seen >= 1 && r.seenMade === r.seen, 'every town in sight stands: ' + JSON.stringify(r));
  assert.ok(r.far === 0, 'none far away is kept: ' + JSON.stringify(r));
  assert.ok(r.near < 60, 'under 60 MB of shapes: ' + JSON.stringify(r));
});

test('coming up to the great capital: it stands before it can be seen, and no frame sends much', { timeout: 400000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, c = __great(), P = R.player, a = Math.atan2(P.x - c.x, P.z - c.z), d0 = c.R + 940, L = [], o = { name: c.kind, houses: c.houses.length, bare: 0, top: [], prog: 0 };
    const at = d => [c.x + Math.sin(a) * d, c.z + Math.cos(a) * d];
    for (let i = 0; i < 240; i++) { __put(...at(d0), a + Math.PI); __one(false); if (i % 20 === 0) await __rest(); } for (let i = 0; i < 20; i++) { __put(...at(d0), a + Math.PI); __one(true); }
    // at the pace of a gallop, to 60 m inside the wall
    let d = d0, i = 0; o.big = []; while (d > c.R - 60) { d -= 14 / 60; __put(...at(d), a + Math.PI); const f = __one(true); L.push(f); if (__sees(c) && (!c.mesh || c.bare)) o.bare++; o.prog += f.prog; if (f.mb > 2) o.big.push([Math.round(d - c.R), +f.mb.toFixed(1), __what()]); if (++i % 40 === 0) await __rest(); }
    o.big = o.big.sort((x, y) => y[1] - x[1]).slice(0, 6);
    o.frames = L.length; o.top = L.map(f => +f.mb.toFixed(2)).sort((x, y) => y - x).slice(0, 8); o.sum = +L.reduce((s, f) => s + f.mb, 0).toFixed(0); o.ms = L.map(f => +f.ms.toFixed(1)).sort((x, y) => y - x).slice(0, 8); return o; });
  console.log(JSON.stringify(r));
  assert.ok(r.bare === 0, 'it stood in every frame it was in sight: ' + JSON.stringify(r));
  assert.ok(r.top[0] <= 3, 'no frame sent more than 3 MB: ' + JSON.stringify(r));
  assert.ok(r.prog === 0, 'no shader was made on the way: ' + JSON.stringify(r));
});

test('turning round in it: no frame sends much', { timeout: 200000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, c = __great(), n = c.nodes.slice().sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z)).find(q => Math.hypot(q.x - c.x, q.z - c.z) > c.castle * 1.5 + 10) || c.nodes[0];
    for (let i = 0; i < 400; i++) { __put(n.x, n.z, 0); __one(i % 40 === 39); if (i % 20 === 0) await __rest(); }
    const L = []; for (let i = 0; i < 120; i++) { __put(n.x, n.z, (i + 1) / 120 * 6.283); L.push(__one(true)); if (i % 10 === 0) await __rest(); }
    return { top: L.map(f => +f.mb.toFixed(2)).sort((x, y) => y - x).slice(0, 8), sum: +L.reduce((s, f) => s + f.mb, 0).toFixed(0), prog: L.reduce((s, f) => s + f.prog, 0) }; });
  console.log(JSON.stringify(r));
  assert.ok(r.top[0] <= 3, 'no frame sent more than 3 MB: ' + JSON.stringify(r));
});

test('a gate broken in its siege does not stop the game', { timeout: 200000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, c = __great(), g = c.gates[0]; for (let i = 0; i < 60; i++) { __put(g.x, g.z, 0); __one(true); if (i % 10 === 0) await __rest(); }
    const old = c.mesh, kids = new Set(old.children), t = performance.now(); __E('damageGate')(c, 0, 1e6); const call = performance.now() - t, L = []; let done = -1;
    for (let i = 0; i < 300 && done < 0; i++) { __put(g.x, g.z, 0); L.push(__one(true)); if (c.mesh !== old) done = i; if (i % 10 === 0) await __rest(); } for (let i = 0; i < 10; i++) { __put(g.x, g.z, 0); L.push(__one(true)); }
    return { broken: !!g.broken, call: +call.toFixed(1), done, kept: c.mesh.children.filter(m => kids.has(m)).length, of: kids.size, ms: L.map(f => +f.ms.toFixed(1)).sort((x, y) => y - x).slice(0, 6), mb: L.map(f => +f.mb.toFixed(2)).sort((x, y) => y - x).slice(0, 4) }; });
  console.log(JSON.stringify(r));
  assert.ok(r.broken, 'the gate is broken');
  assert.ok(r.call < 12, 'the blow itself takes no time: ' + JSON.stringify(r));
  assert.ok(r.done >= 0, 'the town shows it within five seconds: ' + JSON.stringify(r));
  assert.ok(r.kept > r.of * 0.8, 'what did not change is kept as it was: ' + JSON.stringify(r));
  assert.ok(r.mb[0] <= 3, 'no frame sent more than 3 MB: ' + JSON.stringify(r));
});

test('a town left far behind is let go; one you are set down beside stands there at once', { timeout: 200000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, c = __great(), far = R.cities.slice().sort((a, b) => Math.hypot(b.x - c.x, b.z - c.z) - Math.hypot(a.x - c.x, a.z - c.z))[0], o = { had: !!c.mesh, geo0: R.renderer.info.memory.geometries, d: Math.round(Math.hypot(far.x - c.x, far.z - c.z)) };
    __put(far.x + far.R + 40, far.z, 0); __one(false); __one(false); o.there = !!far.mesh; for (let i = 0; i < 90; i++) { __put(far.x + far.R + 40, far.z, 0); __one(i % 30 === 29); if (i % 20 === 0) await __rest(); }
    o.kept = !!c.mesh; o.geo1 = R.renderer.info.memory.geometries; return o; });
  console.log(JSON.stringify(r));
  assert.ok(r.had && r.there, 'the town you are set down beside stands: ' + JSON.stringify(r));
  assert.ok(!r.kept, 'the one left behind is let go: ' + JSON.stringify(r));
});

test('a town that changes hands far away costs nothing until you come', { timeout: 200000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, c = __great(), o = {}, fac = __E('Object.keys(facById)').find(k => k !== c.t.fac && k !== R.player.fac), was = c.t.fac; c.t.fac = fac; const t = performance.now(); __E('cityTick')(); o.ms = +(performance.now() - t).toFixed(1); o.named = c.builtFac === fac; o.made = !!c.mesh;
    __put(c.x + c.R + 60, c.z, -Math.PI / 2); __one(false); __one(false); const col = new THREE.Color(__E('facById')[fac].color), hit = [col.r, col.g, col.b].map(v => Math.round(v * 255)); let n = 0;
    if (c.mesh) c.mesh.traverse(m => { const a = m.geometry && m.geometry.attributes.color; if (!a) return; const A = a.array || a.data.array, s = a.data ? a.data.stride : 3, k = A instanceof Float32Array ? 255 : 1; for (let i = 0; i < A.length; i += s * 8) if (Math.abs(A[i] * k - hit[0]) < 1.5 && Math.abs(A[i + 1] * k - hit[1]) < 1.5 && Math.abs(A[i + 2] * k - hit[2]) < 1.5) n++; });
    o.stands = !!c.mesh; o.colours = n; c.t.fac = was; return o; });
  console.log(JSON.stringify(r));
  assert.ok(r.named && !r.made && r.ms < 12, 'only its name changes: ' + JSON.stringify(r));
  assert.ok(r.stands && r.colours > 20, 'and its new banners fly when you come: ' + JSON.stringify(r));
});

test('the ground you dig shows the hole in the frame it is made', { timeout: 200000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, o = {}, s = R.spawn; __put(s.x, s.z, 0); for (let i = 0, q = 0; i < 1500 && q < 60; i++) { __one(false); q = __E('gJob') || R.dJob ? 0 : q + 1; if (i % 20 === 0) await __rest(); } for (let i = 0; i < 30; i++) __one(true);
    R.give('shovel', 1); P.sel = P.inv && P.inv.findIndex ? Math.max(0, P.inv.findIndex(q => q && q.id === 'shovel')) : 4; P.dig = 'dig'; R.cam.pitch = 1.25; __one(true); __one(true); P.cd = 0;
    const near = () => { const C = [], cx = Math.floor(P.x / 48), cz = Math.floor(P.z / 48); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) C.push(R.chunkAt(cx + i, cz + j)); return C; }, was = new Map(near().map(c => [c, c.terrain]));
    R.digAim(false); let c = null; for (let i = 0; i < 60 && !c; i++) { c = near().find(q => q.terrainDirty) || null; if (!c) __one(true); } o.dug = !!c; if (!c) return o;
    // (the clock stands still: the piece is made whole in the first frame that turns to it, on any machine)
    const now = performance.now, T = performance.now(); performance.now = () => T; let n = 0, mb = 0; try { while (c.terrain === was.get(c) && n < 60) { mb = Math.max(mb, __one(true).mb); n++; } } finally { performance.now = now; } o.frames = n; o.mb = +mb.toFixed(2); return o; });
  console.log(JSON.stringify(r));
  assert.ok(r.dug, 'the spade opened the ground');
  assert.equal(r.frames, 1, 'it shows at once: ' + JSON.stringify(r));
});

test("a realm's wagon coming by, its load on it, makes no shader", { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, F = R.factions.filter(f => f.id !== 'outlaws'), x = R.spawn.x, z = R.spawn.z; let prog = 0, n = 0, seen = 0;
    __put(x, z, 0); for (let i = 0; i < 40; i++) { __one(false); if (i % 10 === 0) await __rest(); }
    for (const [i, size] of ['cart', 'wagon', 'strong'].entries()) { const X = x - 5 + i * 5, Z = z + 16; __E('spawnCaravan')(F[i % F.length].id, [[X, Z], [X, Z + 40]], 0, { grain: 4 }, null, { size, escorts: 0 }); n++; }
    for (let i = 0; i < 40; i++) { __put(x, z, 0); prog += __one(true).prog; await __rest(); }
    for (const m of R.mobs) if (m.kind === 'caravan' && m.rig.wag && m.rig.wag.on && m.rig.wag.g.visible && (m.size === 'strong' || m.rig.wag.load.length)) seen++;
    return { prog, n, seen }; });
  console.log(JSON.stringify(r));
  assert.ok(r.n === 3 && r.seen >= 3, 'wagons with their loads to look at: ' + JSON.stringify(r)); assert.equal(r.prog, 0, 'a shader was made as it came by');
});
