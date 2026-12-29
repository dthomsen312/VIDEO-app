// Nothing cuts through (edits160, the owner on 27 December: "I want to make sure that these things don't clip anymore, period. I see a lot
// of textures that clip between each other", "I want you to make sure that all the textures in the game interact with each other, period,
// and nothing really clips"). cutfind.mjs takes every house, stall, lamp, shed and wall of every town as whole things and finds where one
// passes through another: there is none in the world but where pieces are joined (quays, bridges, fences, tilts and garden walls at their
// ends, a water gate in its wall). A roof is a closed thing with a thickness, seen from the street, from under its eaves and from above;
// where a neighbour stands close it is cut shorter and still covers its walls. The hood over a door hangs on the wall below the floor
// above, and a low house has its eaves instead. A corner has one post, a window's shutters keep clear of the door, a banner of the eaves.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/cuts.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { CUTS } from './cutfind.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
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
  await page.evaluate(CUTS);
  await page.evaluate(() => { realmstead.INTRO.on = false;
    // homes of every make: storeys, style, straw or tile, a jetty, a wing, a shop; and those with a neighbour close by
    const CW = __CW, E = __E; CW.sorts = per => { const m = new Map(); for (const h of CW.homes()) { const k = [h.fl, h.style, E('isThatchC')(E('roofColor')(h, '#aa3333')) ? 'straw' : 'tile', h.wing ? 'wing' : '', h.shop ? 'shop' : '', h.hall ? 'hall' : ''].join(' '); const L = m.get(k) || []; if (L.length < per) L.push({ k, h }); m.set(k, L); } return [...m.values()].flat(); };
    CW.close = () => { const out = []; for (const c of realmstead.cities) { const H = c.houses.filter(h => h.kind === 'house'); for (const a of H) for (const b of H) if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < (a.w + b.w + a.d + b.d) / 4 + 2.4) { out.push(a); break; } } return out; }; });
});
after(async () => { if (browser) await browser.close(); });
const some = (L, n = 12) => L.length + ':\n  ' + L.slice(0, n).join('\n  ');

test('the finder finds a planted cut and a planted hole, and only those', async () => {
  const r = await page.evaluate(() => {
    const CW = __CW, C = __E('CGEO').fbox, P = __E('CGEO').prismN, two = (a, b, g) => { const o = CW.own('t', '', 0, 0), p = CW.put(o); p(null, C, ...a, '#888888'); p(null, g || C, ...b, '#888888'); return o.parts; };
    const x = CW.parts(...two([0, 0, 0, 0, 1, 1, 1], [0.4, 0.4, 0, 0, 1, 1, 0.5])), y = CW.parts(...two([0, 0, 0, 0, 1, 1, 1], [1.01, 0, 0, 0, 1, 1, 1]));
    const o = CW.own('t', '', 0, 0); CW.put(o)(null, C, 0, 0, 0, 0, 1, 1, 1, '#888888'); const h = CW.own('t', '', 0, 0), g = new THREE.PlaneGeometry(1, 1); CW.put(h)(null, g, 0, 0, 0, 0, 1, 1, 1, '#888888');
    return { cut: !!x && x.len > 0.5, apart: y, box: CW.eye(o, [0, 0, 5], [0, 0, 0]).back, front: CW.eye(h, [0, 0, 5], [0, 0, 0]).back, behind: CW.eye(h, [0, 0, -5], [0, 0, 0]).back };
  });
  assert.deepEqual(r, { cut: true, apart: null, box: false, front: false, behind: true });
});

test('a roof is a closed thing: from the street, from under the eaves and from above no hole is seen in a home', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => {
    const CW = __CW, bad = new Map(); let n = 0; const S = CW.sorts(2).concat(CW.close().slice(0, 30).map(h => ({ k: 'close', h })));
    for (const { k, h } of S) { const o = CW.house(h), W = h.w / 2, D = h.d / 2, e = CW.eaves(h), top = e + h.d * 0.55 + 0.4, T = [];
      // points along the eaves' edges, up the verges and along the ridge
      for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) for (const u of [0.35, 0.8, 1.02]) for (const v of [-0.35, 0]) T.push([i / 6 * W * 1.04, e + v, s * (D + u)]);
      for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) for (const u of [0.2, 0.6]) T.push([s * (W + u), e + (top - e) * (1 - Math.abs(i) / 5) * 0.9 - 0.1, i / 5 * D]);
      for (let i = -4; i <= 4; i++) T.push([i / 4 * W, top - 0.1, 0]);
      const eyes = []; for (let a = 0; a < 10; a++) { const t = a * 0.6283 + 0.2; for (const [d, y] of [[1.6, 1.8], [5, 1.8], [14, 2.2], [16, 13]]) { const k = 1 / Math.max(Math.abs(Math.sin(t)), Math.abs(Math.cos(t))); eyes.push([Math.sin(t) * k * (W + d), y, Math.cos(t) * k * (D + d)]); } }
      for (const E of eyes) { const a = CW.wor(h, ...E); for (let i = 0; i < T.length; i++) { if ((i + n) % 5) continue; const m = CW.eye(o, a, CW.wor(h, ...T[i])); if (m && m.back) { const q = CW.name(o) + ' ' + k + ' at ' + T[i].map(v => v.toFixed(2)) + ' from ' + E.map(v => v.toFixed(1)) + ' ' + m.p.c; if (!bad.has(o)) bad.set(o, [q, 0]); bad.get(o)[1]++; } } n++; } }
    return { homes: S.length, bad: [...bad.values()].map(b => b[1] + ' rays: ' + b[0]) };
  });
  assert.ok(r.homes > 20, JSON.stringify(r.homes)); assert.equal(r.bad.length, 0, 'of ' + r.homes + ' homes, see-through ' + some(r.bad));
});

test('a roof reaches past every wall, a full pace over the street where nothing stands close', async () => {
  const r = await page.evaluate(() => {
    const CW = __CW, short = []; let full = 0, all = 0; for (const h of CW.homes()) { const o = CW.house(h), W = h.w / 2, D = h.d / 2, e = CW.eaves(h), j = h.style === 'jetty' && h.fl > 1 ? 0.25 : 0, far = [0, 0, 0, 0];
      for (const p of o.parts) for (let i = 0; i < p.V.length; i += 3) { if (p.V[i + 1] < h.y + e - 0.75 || p.V[i + 1] > h.y + e + h.d * 0.55 + 0.6) continue; const q = CW.loc(h, p.V[i], p.V[i + 2]); if (Math.abs(q[0]) < W + j && q[1] > far[0]) far[0] = q[1]; if (Math.abs(q[0]) < W + j && -q[1] > far[1]) far[1] = -q[1]; if (!h.wing && Math.abs(q[1]) < D && q[0] > far[2]) far[2] = q[0]; if (Math.abs(q[1]) < D && -q[0] > far[3]) far[3] = -q[0]; }
      const over = [far[0] - D - j, far[1] - D - j, h.wing ? 1 : far[2] - W - j, far[3] - W - j]; if (Math.min(...over) < 0.07) short.push(CW.name(o) + ' ' + over.map(v => v.toFixed(2))); all++; if (over[0] > 0.9) full++; }
    return { short, all, full }; });
  assert.equal(r.short.length, 0, 'walls without a roof over them ' + some(r.short)); assert.ok(r.full > r.all * 0.85, r.full + ' of ' + r.all + ' with a full eave to the street');
});

test('the hood over a door hangs on the wall under the floor above; a low house has none', async () => {
  const r = await page.evaluate(() => {
    const CW = __CW, bad = []; let n = 0, low = 0; for (const h of CW.homes()) { const D = __E('houseDoor')(h); if (!D || h.hall) continue; const o = CW.house(h), z0 = h.d / 2;
      for (const p of o.parts) { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.V.length; i += 3) { const q = CW.loc(h, p.V[i], p.V[i + 2]), v = [q[0], p.V[i + 1] - h.y, q[1]]; for (let k = 0; k < 3; k++) { if (v[k] < a[k]) a[k] = v[k]; if (v[k] > b[k]) b[k] = v[k]; } }
        const w = b[0] - a[0]; if (w < D.dw + 0.5 || w > D.dw + 2 || Math.abs((a[0] + b[0]) / 2 - D.dx) > 0.1 || b[1] - a[1] < 0.3 || a[1] < 2.2 || a[1] > 3 || b[2] < z0 + 0.6) continue;   // a covering just over the door, standing out from the wall
        n++; if (h.fl === 1) { low++; if (low < 4) bad.push('on a low house: ' + CW.name(o)); } else if (b[1] > 3.0 || a[2] < z0 - 0.08) bad.push(CW.name(o) + ' from ' + a.map(v => v.toFixed(2)) + ' to ' + b.map(v => v.toFixed(2)) + ', wall ' + z0.toFixed(2)); } }
    return { n, low, bad }; });
  assert.ok(r.n > 60, r.n + ' hoods'); assert.equal(r.bad.length, 0, 'of ' + r.n + ' hoods (' + r.low + ' on low houses), wrong ' + some(r.bad));
});

test('a corner has one post, square with the walls; shutters, sills and flower boxes keep clear of the door; a banner of the eaves', async () => {
  const r = await page.evaluate(() => {
    const CW = __CW, posts = [], shut = [], ban = []; let nb = 0; for (const h of CW.homes()) { const D = __E('houseDoor')(h), o = CW.house(h), W = h.w / 2, Z = h.d / 2, F = __E('homeWins')(h).front;
      const B = o.parts.map(p => { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.V.length; i += 3) { const q = CW.loc(h, p.V[i], p.V[i + 2]), v = [q[0], p.V[i + 1] - h.y, q[1]]; for (let k = 0; k < 3; k++) { if (v[k] < a[k]) a[k] = v[k]; if (v[k] > b[k]) b[k] = v[k]; } } return { p, a, b, c: a.map((v, k) => (v + b[k]) / 2), s: a.map((v, k) => b[k] - v) }; });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const L = B.filter(q => q.a[1] < 1 && q.s[1] > 1.8 && q.s[0] < 0.75 && q.s[2] < 0.75 && Math.hypot(q.c[0] - sx * W, q.c[2] - sz * Z) < 0.24); if (L.length !== 1 && !(h.wing && sx > 0) && !(h.ostair && sx < 0)) posts.push(CW.name(o) + ' corner ' + sx + ',' + sz + ': ' + L.length + ' posts'); }
      if (D && !h.hall) { const J = B.filter(q => Math.abs(Math.abs(q.c[0] - D.dx) - D.dw / 2 - 0.094) < 0.02 && q.s[1] > D.dh - 0.1 && q.s[0] < 0.3 && q.b[2] > Z + 0.1); for (const q of B) { if (q.b[2] < Z + 0.03 || q.c[1] < 0.8 || q.c[1] > 2.4 || q.s[1] > 1.9 || J.includes(q) || !F.some(w => !w.door && !w.shop && Math.abs(q.c[0] - w.c) < w.w / 2 + 0.32 && q.s[0] < w.w + 0.6)) continue; for (const j of J) if (CW.parts(q.p, j.p)) { shut.push(CW.name(o) + ': ' + q.p.c + ' ' + q.s.map(v => v.toFixed(2))); break; } } }
      if (h._ban) { nb++; const e = CW.eaves(h), cl = B.filter(q => Math.abs(q.c[0] - h._ban.x) < 0.2 && q.b[2] > Z + 0.05 && q.a[1] > 1.6 && q.b[1] < 3.2 && q.s[0] < 0.2), rf = B.filter(q => q.s[0] > h.w && q.b[1] > e - 0.6); for (const q of cl) if (rf.some(t => CW.parts(q.p, t.p))) { ban.push(CW.name(o) + ': ' + q.p.c); break; } } }
    return { posts, shut: [...new Set(shut)], ban, nb }; });
  const wrong = [['corners', r.posts], ['in the door posts', r.shut], ['banners in the eaves', r.ban]].filter(w => w[1].length);
  assert.equal(wrong.length, 0, wrong.map(w => w[0] + ' ' + some(w[1], 6)).join('\n')); assert.ok(r.nb > 10, r.nb + ' banners');
});

// (the straws of two haystacks side by side may touch: under 3 cm)
test('no two things in the world pass through each other, but where they are joined', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const CW = __CW, joined = new Set(['quay|quay', 'bridge|quay', 'quay|wgate', 'fence|fence', 'gwall|gwall', 'tilt|tilt']), L = CW.world(), bad = [], kinds = {}; let n = 0;
    for (const w of L) { const k = [w.A.k === 'out' ? w.A.n : w.A.k, w.B.k === 'out' ? w.B.n : w.B.k].sort().join('|'); if (joined.has(k) || k === 'wall|wgate' || k === 'hay|hay' && w.r.len < 0.03) { n++; continue; } kinds[k] = (kinds[k] || 0) + 1; bad.push([w.r.len, CW.say(w)]); }
    return { n, kinds, bad: bad.sort((a, b) => b[0] - a[0]).map(b => b[1]) }; });
  assert.equal(r.bad.length, 0, JSON.stringify(r.kinds) + ' (' + r.n + ' joints left out) ' + some(r.bad, 20));
});

test('a tree\'s crown stands clear of walls and roofs', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, G = E('GEO'), M = new THREE.Matrix4(), v = new THREE.Vector3(), bad = []; let n = 0;
    for (const c of realmstead.cities) { if (!c.houses) continue; const T = E('townTrees')(c); for (let i = 0; i < T.n; i++) { const k = T.K[i], g = G[k[0]]; if (!g || !k[1]) continue; n++; M.fromArray(T.M, i * 16); const p = g.attributes.position, tx = T.M[i * 16 + 12], tz = T.M[i * 16 + 14];
      for (const h of c.houses) { if (h.kind !== 'house' || Math.hypot(h.x - tx, h.z - tz) > (h.w + h.d) / 2 + 5) continue; const cs = Math.cos(h.ry), sn = Math.sin(h.ry), W = h.w / 2 + E('homeJet')(h), D = h.d / 2 + E('homeJet')(h), top = E('homeEaves')(h), F = E('roofOf')(h); let q = 0;
        for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(M); const dx = v.x - h.x, dz = v.z - h.z, x = dx * cs - dz * sn, z = dx * sn + dz * cs, y = v.y - h.y - top; if (Math.abs(x) < W && Math.abs(z) < D && y < 0) q++; else if (x > -W - F.l && x < W + F.r && z > -D - F.b && z < D + F.f) { const s = F.Y(x, z); if (y < s && y > (Math.abs(x) < W && Math.abs(z) < D ? 0 : s - 0.12)) q++; } }
        if (q) bad.push(k[0] + ' (' + tx.toFixed(1) + ',' + tz.toFixed(1) + ') in the house at (' + h.x.toFixed(1) + ',' + h.z.toFixed(1) + '): ' + q + ' of ' + p.count + ' points'); } } }
    return { n, bad }; });
  assert.ok(r.n > 200, r.n + ' trees'); assert.equal(r.bad.length, 0, 'of ' + r.n + ' trees ' + some(r.bad));
});

test('what stands by a wall still stands where it stops you', async () => {
  const r = await page.evaluate(() => { const CW = __CW, bad = []; let n = 0; for (const c of realmstead.cities) for (const q of c.outsk || []) { if (!q.hx || !/woodpile|wbutt|dbench|barrels/.test(q.t)) continue; n++; const o = CW.out(q); let a = [1e9, 1e9], b = [-1e9, -1e9]; for (const p of o.parts) for (let i = 0; i < p.V.length; i += 3) { if (p.V[i + 1] > realmstead.groundAt(q.x, q.z) + 1.05) continue; const v = CW.loc(q, p.V[i], p.V[i + 2]); for (let k = 0; k < 2; k++) { a[k] = Math.min(a[k], v[k]); b[k] = Math.max(b[k], v[k]); } }
    if (b[1] > q.hz + 0.13 || a[1] < -q.hz - 0.03 || b[0] > q.hx + 0.12 || a[0] < -q.hx - 0.12) bad.push(CW.name(o) + ' ' + a.map(v => v.toFixed(2)) + ' to ' + b.map(v => v.toFixed(2)) + ' against ' + q.hx + ' by ' + q.hz); } return { n, bad }; });
  assert.ok(r.n > 500, r.n); assert.equal(r.bad.length, 0, some(r.bad));
});

test('nothing without a picture floats before your eyes: no bare squares in the air or on the water', async () => {   // (the stars are a dot wide at any distance)
  const r = await page.evaluate(() => { const L = []; realmstead.scene.traverse(o => { if (o.isPoints && o.material.sizeAttenuation !== false && !(o.material && (o.material.map || o.material.isShaderMaterial))) L.push('points of ' + o.material.size + ' m, ' + o.geometry.attributes.position.count + ' of them'); }); return L; });
  assert.deepEqual(r, []);
});

test('no errors on the page', () => { assert.deepEqual(errors, []); });
