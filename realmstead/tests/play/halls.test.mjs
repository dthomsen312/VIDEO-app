// A town's market hall and guild hall (edits196, parts/halls.js; the owner on 29 December: "I really don't love all these simple assets that
// you make. I think they need to be much more detailed, much more realistic.", and on 28 December: "I want all windows in the game to be
// see-through"). The market hall was a box floor under two plain prisms, with coloured balls on blocks; nothing in it could be bought. The
// guild hall's windows were painted on its walls, its tables and fire were blocks.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/halls.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { FIND } from './levelfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = v => JSON.stringify(v);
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
  await page.evaluate(HELP); await page.evaluate(FIND);
  await page.evaluate(() => {
    const R = realmstead, E = __E, H = window.__HL = {}; R.INTRO.on = false;
    for (const c of R.cities) E('townNamed')(c);
    H.all = kind => R.cities.flatMap(c => c.houses.filter(h => h.kind === kind).map(h => ({ c, h })));
    // one of each size of a kind
    H.sizes = kind => { const S = new Map(); for (const q of H.all(kind)) { const k = q.h.w + 'x' + q.h.d; if (!S.has(k)) S.set(k, q); } return [...S.values()]; };
    // a hall's own parts as they are made, in its frame
    H.parts = (h, floor) => { const L = [], put = (B, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { L.push({ g, c, surf: E('PSURF'), pane: E('PANE'), hid, x, y, z, ry: ry || 0, K: [sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz], rx: rx || 0, m: E('TRS')(x, y, z, ry || 0, sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz, rx || 0), at: '', at2: '' }); return {}; };
      if (floor) E('houseParts')(h, new THREE.Matrix4(), put, '#7a2430'); else E(h.kind === 'guild' ? 'guildParts' : 'marketHallParts')(h, new THREE.Matrix4(), put, '#7a2430'); return L; };
    H.tris = L => L.reduce((n, p) => n + (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3, 0);
    H.stands = c => (c.stalls || []).filter(s => s.hall);
    H.loc = (h, x, z) => { const C = Math.cos(h.ry), S = Math.sin(h.ry), dx = x - h.x, dz = z - h.z; return [dx * C - dz * S, dx * S + dz * C]; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('a market hall is built of worked parts: flagstones, posts on stone, a framed roof of tiles; no bare block or ball', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, H = __HL, G = E('CGEO'), plain = new Set([G.box, G.fbox, G.cyl, G.cyl8, G.ball, G.cone, G.cone4, G.prism, G.prismN]), out = [];
    for (const { h } of H.sizes('markethall')) { const L = H.parts(h), size = p => { p.g.computeBoundingBox(); const b = p.g.boundingBox; return Math.max((b.max.x - b.min.x) * p.K[0], (b.max.y - b.min.y) * p.K[1], (b.max.z - b.min.z) * p.K[2]); };
      out.push({ size: h.w + 'x' + h.d, parts: L.length, tris: H.tris(L), plain: L.filter(p => plain.has(p.g) && size(p) > 0.3).map(p => [p.c, +size(p).toFixed(2)]), nan: L.filter(p => p.g.attributes.position.array.some(v => !isFinite(v))).length, surf: [...new Set(L.map(p => p.surf === undefined ? 'none' : Math.floor(p.surf)))].sort() }); } return out; });
  assert.ok(r.length >= 2, 'both sizes of hall: ' + J(r));
  for (const q of r) { assert.deepEqual(q.plain, [], q.size + ': plain shapes'); assert.equal(q.nan, 0, 'broken corners ' + J(q)); assert.ok(q.tris > 3000 && q.tris < 22000, 'triangles ' + J(q)); assert.ok(q.surf.length >= 3, 'of more than two stuffs ' + J(q)); }
});

test('no two faces of a market hall lie in one plane', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const H = __HL, V = __LV, out = []; let n = 0; for (const { h } of H.sizes('markethall')) { const L = H.parts(h, true); n += L.length; for (const q of V.find(L, { min: 0.0009 })) out.push([h.w, L[q.a].c, L[q.b].c, q.C.map(v => +v.toFixed(3)), +(q.w || q.A || 0).toFixed(4)]); } return { n, out }; });
  assert.ok(r.n > 20, 'parts looked at ' + r.n); assert.deepEqual(r.out.slice(0, 12).map(J), [], r.out.length + ' pairs in one plane');
});

test('from no side, from the street or from under its roof, does one look into a hall through the back of a face', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, H = __HL, T = THREE, rd = R.renderer, W = 320, Hh = 200, RT = new T.WebGLRenderTarget(W, Hh), px = new Uint8Array(W * Hh * 4), out = [];
    // (a back counts where it shows both when set back by its slope and when set back 4 cm along the look: the first alone errs on long thin boards, the second on the rims of far slats)
    const mat = (c, side, far) => new T.ShaderMaterial({ side, depthWrite: side !== T.BackSide, polygonOffset: side === T.BackSide && !far, polygonOffsetFactor: 4, polygonOffsetUnits: 8, vertexShader: 'void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); ' + (far ? 'p.xyz*=1.0+0.04/max(0.2,length(p.xyz)); ' : '') + 'gl_Position=projectionMatrix*p; }', fragmentShader: 'void main(){ gl_FragColor=vec4(' + c + ',1.0); }' }), G = mat('0.0,1.0,0.0', T.FrontSide), B = mat('1.0,0.0,0.0', T.BackSide), B2 = mat('1.0,0.0,0.0', T.BackSide, 1), p2 = new Uint8Array(W * Hh * 4), cam = new T.PerspectiveCamera(70, W / Hh, 0.05, 80);
    for (const kind of ['markethall', 'guild']) for (const { h } of H.sizes(kind)) { const S = new T.Scene(), gr = new T.Mesh(new T.PlaneGeometry(90, 90), G); gr.rotation.x = -Math.PI / 2; gr.updateMatrixWorld(); S.add(gr);
      const M = H.parts(h, true).filter(p => !p.pane).map(p => { const m = new T.Mesh(p.g, G); m.matrixAutoUpdate = false; m.frustumCulled = false; m.matrix.copy(p.m); S.add(m); return m; }), V = [], a = h.w / 2, b = h.d / 2;
      for (let i = 0; i < 16; i++) { const t = i * 0.3927 + 0.1; for (const [k, y, ty] of [[1.9, 1.7, 3.5], [1.5, 9, 4], [1.25, 0.6, 5]]) V.push([Math.sin(t) * a * k, y, Math.cos(t) * a * k, 0, ty, 0]); }
      for (const [x, z] of [[0, 0], [a * 0.6, 0], [-a * 0.6, 0], [0, b * 0.7], [a * 0.8, -b * 0.7]]) for (let i = 0; i < 6; i++) { const t = i * 1.0472; V.push([x, 1.75, z, x + Math.sin(t) * 2, 1.75, z + Math.cos(t) * 2]); V.push([x, 1.75, z, x + Math.sin(t) * 2, 4.4, z + Math.cos(t) * 2]); }
      let worst = [], all = 0; for (const v of V) { cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.updateMatrixWorld(); const ac = rd.autoClear; rd.setRenderTarget(RT); rd.setClearColor(0x000000, 1); rd.clear(); rd.autoClear = false; for (const m of M) m.material = G; gr.visible = true; rd.render(S, cam); for (const m of M) m.material = B; gr.visible = false; rd.render(S, cam); rd.readRenderTargetPixels(RT, 0, 0, W, Hh, px); rd.clear(true, false, false); for (const m of M) m.material = B2; rd.render(S, cam); rd.readRenderTargetPixels(RT, 0, 0, W, Hh, p2); rd.autoClear = ac; let n = 0, X = 0, Y = 0; for (let k = 0; k < W * Hh; k++) if (px[k * 4] > 128 && p2[k * 4] > 128) { n++; X += k % W; Y += Math.floor(k / W); } all += n; if (n > 9) worst.push({ n, eye: v.slice(0, 3).map(q => +q.toFixed(1)), to: v.slice(3).map(q => +q.toFixed(1)), x: Math.round(X / n), y: Math.round(Y / n) }); } rd.setRenderTarget(null);
      out.push({ kind, size: h.w + 'x' + h.d, all, views: V.length, worst: worst.sort((p, q) => q.n - p.n).slice(0, 4) }); }
    return out; });
  assert.ok(r.length >= 3, J(r)); assert.deepEqual(r.filter(q => q.worst.length).map(J), [], 'looked into from behind');
});

test('the stands in a market hall are the trades its square lacks: open shops with their own goods, one place for each', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, H = __HL, out = [];
    for (const { c, h } of H.all('markethall')) { const S = H.stands(c), sq = c.stalls.filter(s => !s.hall).map(s => s.kind), st = E('cityStations')(c).filter(s => s.stall), L = E('shopList')(c).filter(s => s.stall), places = E('hallStalls')(h);
      out.push({ i: R.cities.indexOf(c), places: places.length, stands: S.map(s => s.kind), twice: S.filter(s => sq.includes(s.kind)).map(s => s.kind), dup: S.length - new Set(S.map(s => s.kind)).size,
        shops: S.filter(s => st.some(q => q.shop === s.kind && Math.hypot(q.x - s.work.x, q.z - s.work.z) < 0.01) && L.some(q => q.kind === s.kind && q.k === E('shopKey')(s.x, s.z))).length, keys: new Set(L.map(q => q.k)).size === L.length,
        goods: S.map(s => E('stallSet')(s).L.length), floor: S.filter(s => Math.abs(s.y - h.y - E('FLOOR_TOP')()) > 0.01).length,
        // it stands at its old place, its buyer before it on the inner side, with room to stand
        off: S.filter(s => { const [x, z] = H.loc(h, s.x, s.z); return !places.some(([a, b]) => Math.abs(a - x) < 0.02 && Math.abs(b - z) < 0.3); }).length, shut: S.filter(s => (E('cityColsAt')(s.work.x, s.work.z) || []).some(w => E('colHit')(w, s.work.x, s.work.z, 0.42))).length,
        inside: S.filter(s => { const [x, z] = H.loc(h, s.work.x, s.work.z); return !(Math.abs(x) < h.w / 2 && Math.abs(z) < h.d / 2 - 1); }).length }); } return out; });
  assert.ok(r.length >= 4, 'halls ' + J(r));
  for (const q of r) { assert.equal(q.stands.length, q.places, 'a stand at each place ' + J(q)); assert.deepEqual([q.twice, q.dup, q.keys], [[], 0, true], 'no trade twice in a market ' + J(q)); assert.equal(q.shops, q.places, 'each a shop one can buy at, and buy ' + J(q)); assert.ok(Math.min(...q.goods) >= 4, 'goods on each ' + J(q)); assert.deepEqual([q.floor, q.off, q.shut, q.inside], [0, 0, 0, 0], 'on the floor, in place, with room before it ' + J(q)); }
});

test('what one sees of a market hall holds one, and a town counts no more walls than before', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, H = __HL, out = []; for (const { c, h } of H.sizes('markethall')) { const W = E('houseWalls')(h), P = E('hallPosts')(h), S = E('hallStalls')(h), bad = []; const held = (x, z, y) => { const p = E('rotL')(h.x, h.z, h.ry, x, z); return (E('cityColsAt')(p[0], p[1]) || []).some(w => (w.hi === undefined || w.hi > h.y + y) && E('colHit')(w, p[0], p[1], 0.3)); };
      for (const [x, z] of P) if (!held(x, z, 1)) bad.push(['post', x, z]); for (const [x, z] of S) for (const e of [-0.9, 0, 0.9]) { if (!held(x + e, z, 0.7)) bad.push(['counter', x + e, z]); if (!held(x + e, z + (z < 0 ? -0.7 : 0.7), 0.7)) bad.push(['behind it', x + e, z]); }
      // the way through the middle and out between the posts stays open
      for (let x = -h.w / 2 + 0.9; x < h.w / 2 - 0.8; x += 0.3) if (held(x, 0, 0.7)) bad.push(['aisle', +x.toFixed(1)]);
      out.push({ size: h.w + 'x' + h.d, plain: W.filter(w => !w[6]).length, want: P.length + S.length, bad }); } return out; });
  for (const q of r) { assert.equal(q.plain, q.want, 'bumps without the fittings’ mark ' + J(q)); assert.deepEqual(q.bad, [], q.size); }
});

test('lanterns hang in a market hall from its beams and light it after dark; what stands behind the stands touches the floor and nothing else', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, H = __HL, F = __F, out = [];
    for (const { c, h } of H.sizes('markethall')) { const L = H.parts(h), T = L.map(p => F.tri(p.g, p.x, p.y, p.z, p.ry, ...p.K)), lamps = [], glow = []; E('HGLOW=[]'); E('marketHallParts')(h, new THREE.Matrix4(), () => ({}), '#7a2430'); for (const p of E('HGLOW')) if (p.lamp !== undefined) { const v = new THREE.Vector3().setFromMatrixPosition(p.m); lamps.push([v.x, v.y, v.z]); } E('HGLOW=null');
      const hang = lamps.map(([x, y, z]) => { let up = 1e9; for (const t of T) for (let i = 0; i < t.v.length; i += 3) if (Math.abs(t.v[i] - x) < 0.35 && Math.abs(t.v[i + 2] - z) < 0.35 && t.v[i + 1] > y + 1.1) up = Math.min(up, t.v[i + 1]); let over = 1e9; for (const p of L) { if (!p.beam && !(p.surf >= 2 && p.surf < 3)) continue; const t = F.tri(p.g, p.x, p.y, p.z, p.ry, ...p.K); for (let i = 0; i < t.ix.length; i += 3) { const A = t.ix[i] * 3, B = t.ix[i + 1] * 3, C = t.ix[i + 2] * 3, V = t.v, d = (V[B + 2] - V[C + 2]) * (V[A] - V[C]) + (V[C] - V[B]) * (V[A + 2] - V[C + 2]); if (Math.abs(d) < 1e-9) continue; const l1 = ((V[B + 2] - V[C + 2]) * (x - V[C]) + (V[C] - V[B]) * (z - V[C + 2])) / d, l2 = ((V[C + 2] - V[A + 2]) * (x - V[C]) + (V[A] - V[C]) * (z - V[C + 2])) / d; if (l1 < 0 || l2 < 0 || l1 + l2 > 1) continue; const yy = l1 * V[A + 1] + l2 * V[B + 1] + (1 - l1 - l2) * V[C + 1]; if (yy > y + 0.4) over = Math.min(over, yy); } } return +over.toFixed(2); });
      const S = H.stands(c).flatMap((s, i) => E('hallBack')(E('backOf')(s, i)).L.map(p => { const [x, z] = H.loc(h, s.x, s.z), a = s.ry - h.ry, C = Math.cos(a), N = Math.sin(a), q = Object.assign({}, p, { x: x + p.x * C + p.z * N, y: p.y + E('FLOOR_TOP')(), z: z - p.x * N + p.z * C, ry: (p.ry || 0) + a }); return Object.assign({}, F.shape(q), { p: q }); })), bad = [], St = H.stands(c).map(s => { const [x, z] = H.loc(h, s.x, s.z), q = []; E('stallParts')(s, null, (B, g, X, y, Z, ry, sx, sy, sz) => { q.push([g, X, y, Z, ry || 0, sx, sy, sz]); return {}; }); return q.map(([g, X, y, Z, ry, sx, sy, sz]) => { const a = s.ry - h.ry, C = Math.cos(a), N = Math.sin(a); return F.tri(g, x + X * C + Z * N, y + E('FLOOR_TOP')(), z - X * N + Z * C, ry + a, sx, sy, sz); }); }).flat();
      for (let i = 0; i < S.length; i++) { const a = S[i], up = F.shape(Object.assign({}, a.p, { y: a.p.y + 0.005 })), at = [a.p.k, +a.p.x.toFixed(2), +a.p.z.toFixed(2)]; if (Math.abs(a.lo[1] - E('FLOOR_TOP')()) > 0.006 && !a.p.on && !a.p.pile) bad.push(['floats', ...at, +a.lo[1].toFixed(3)]); for (let j = i + 1; j < S.length; j++) { const x = F.cross(up, S[j]); if (x && !(a.p.pile && S[j].p.pile)) bad.push(['cuts', S[j].p.k, ...at]); } for (const t of [...T, ...St]) { const x = F.cross(up, t); if (x) { bad.push(['into', ...at, x.map(v => +v.toFixed(2))]); break; } } }
      out.push({ size: h.w + 'x' + h.d, lamps: lamps.length, y: lamps.map(l => +l[1].toFixed(2)), hang, pieces: S.length, bad }); } return out; });
  for (const q of r) { assert.ok(q.lamps >= 2, 'lanterns ' + J(q)); assert.ok(q.hang.every(v => v > 3.8 && v < 4.5) && q.y.every(y => y > 2.3 && y < 3.4), 'each under a beam, over one’s head ' + J(q)); assert.ok(q.pieces >= 8, 'what the traders keep behind them ' + J(q)); assert.deepEqual(q.bad, [], q.size); }
});

test('no errors on the page', async () => { assert.deepEqual(errors, []); });
