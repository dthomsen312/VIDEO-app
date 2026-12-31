// The well one can look down, barrels, stacked wood, haystacks and thatch from below (the owner, 29 December: "There's no way to
// actually look down the well. It doesn't look realistic ... I really don't love all these simple assets that you make. I think
// they need to be much more detailed, much more realistic"; "It just looks like a random circle"; "the texture on the underside of
// the thatched roofs just looks sloppy"). What is measured is the shapes themselves and what the player can do, not the code.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/wells.test.mjs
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
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false;
    window.__T = {
      // what a builder draws: every shape with its place, its size as it stands and its surface
      drawn(f) { const L = [], E = __E; f(new THREE.Matrix4(), (B, g, x, y, z, ry, sx, sy, sz, c, hid, rx) => { const m = B.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, 0, 'YXZ')), new THREE.Vector3(sx, sy, sz))); L.push({ g, m, s: E('PSURF') }); }); return L; },
      tris(g, m, f) { const p = g.attributes.position, I = g.index, v = [0, 1, 2].map(() => new THREE.Vector3()); for (let i = 0; i < (I ? I.count : p.count); i += 3) { const k = [0, 1, 2].map(j => I ? I.getX(i + j) : i + j); k.forEach((q, j) => { v[j].fromBufferAttribute(p, q); if (m) v[j].applyMatrix4(m); }); f(v, k); } },
      box(g, m) { const b = new THREE.Box3(); __T.tris(g, m, v => v.forEach(q => b.expandByPoint(q))); return b; } }; });
});
after(async () => { if (browser) await browser.close(); });

test('a well is a round shaft with dark water six to eight metres down, not a lid under its rim', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, W = E('WELLV'), L = __T.drawn(E('wellParts')), out = { water: W.deep + W.top, lid: 0, tiles: 0, shapes: L.length, high: 0, wide: 0 };
    for (const o of L) { if (o.s >= 3.9 && o.s < 5) out.tiles++; __T.tris(o.g, o.m, v => { const c = v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1 / 3), a = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])), up = Math.abs(a.y) / (a.length() || 1); if (up > 0.7 && a.length() > 0.004 && c.y > W.cup && c.y < 1.2 && Math.hypot(c.x, c.z) < 0.7) out.lid++; }); const b = __T.box(o.g, o.m); out.high = Math.max(out.high, b.max.y); out.wide = Math.max(out.wide, b.max.x, b.max.z); }
    // near one, the shaft is drawn where the well stands
    const R = realmstead, P = R.player, w = R.cities.filter(c => c.well)[0].well; P.x = w.x + 2; P.z = w.z + 2; P.y = R.groundAt(P.x, P.z); __pump(6); W.t = 0; E('wellTick')(0.5); const m = W.im.instanceMatrix.array; let d = 99; for (let i = 0; i < W.im.count; i++) d = Math.min(d, Math.hypot(m[i * 16 + 12] - w.x, m[i * 16 + 14] - w.z, m[i * 16 + 13] - w.y)); out.at = d; out.shown = W.im.visible; return out; });
  console.log(JSON.stringify(r)); assert.ok(r.water > 6 && r.water < 8, 'how deep: ' + r.water); assert.equal(r.lid, 0, 'nothing lies across its mouth'); assert.ok(r.shown && r.at < 0.05, 'the shaft is drawn in it: ' + r.at);
  assert.equal(r.tiles, 0, 'no tiles on its gables'); assert.ok(r.high > 2.8 && r.high < 3.4 && r.wide < 1.6, 'its size (with what slopped over beside it): ' + r.high + ', ' + r.wide);
});

test('you walk up to it, lean over it and look down between its posts, and step back again', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, P = R.player, W = E('WELLV'), w = R.cities.filter(c => c.well)[0].well, out = { stop: [], over: [], word: [], back: [] };
    for (const a of [0, 0.7, 2.4, Math.PI, 3.9, 5.6]) { let x = w.x + Math.sin(a) * 4, z = w.z + Math.cos(a) * 4; const e = { x, z, r: 0.42, y: w.y, kind: 'probe' }; for (let i = 0; i < 40; i++) { const d = Math.hypot(e.x - w.x, e.z - w.z); if (d < 0.2) break; e.x += (w.x - e.x) / d * 0.1; e.z += (w.z - e.z) / d * 0.1; R.pushOut(e, true); } const d = Math.hypot(e.x - w.x, e.z - w.z); out.stop.push(+d.toFixed(2));
      Object.assign(P, { x: e.x, z: e.z, y: R.groundAt(e.x, e.z), vx: 0, vz: 0, vy: 0, riding: null }); R.cam.pitch = 0.3; W.look = null; const L = E('getActions')(), b = L.find(q => /Look down the well/.test(q.label)); out.word.push(!!b); if (!b) continue; b.run();
      let k = 0; for (let i = 0; i < 90; i++) { E('FPON=wellLook()'); k = E('wellLean')(1 / 30); } const ex = P.x + W.dx - w.x, ez = P.z + W.dz - w.z; out.over.push([+k.toFixed(2), +Math.hypot(ex, ez).toFixed(2), +R.cam.pitch.toFixed(2), +Math.abs(ez).toFixed(2)]);
      const s = E('getActions')().find(q => /Step back/.test(q.label)); s && s.run(); for (let i = 0; i < 60; i++) { E('FPON=wellLook()'); k = E('wellLean')(1 / 30); } out.back.push([k, +R.cam.pitch.toFixed(2)]); }
    return out; });
  console.log(JSON.stringify(r)); for (const d of r.stop) assert.ok(d > 1.3 && d < 1.8, 'he stops at its ring: ' + d); assert.ok(r.word.every(Boolean), 'the key is offered: ' + r.word);
  for (const [k, d, p, z] of r.over) { assert.ok(k > 0.9, 'he leans out: ' + k); assert.ok(d < 0.86, 'his eyes are over the mouth: ' + d); assert.ok(p > 1.05, 'and look down: ' + p); assert.ok(z > 0.3, 'clear of the rope and the windlass: ' + z); } for (const [k, p] of r.back) { assert.ok(k < 0.05, 'and he stands back: ' + k); assert.equal(p, 0.3); }
});

test('a barrel is staves with a belly, hoops and a head let into them, in yards and in a home’s wing', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, g = E('tunG')(), out = { bands: [0, 0.5, 1].map(() => 0), head: 9, sides: 0, yard: 0, wing: 0, off: 0, foot: [] }; const A = new Set();
    __T.tris(g, null, v => v.forEach(q => { const d = Math.hypot(q.x, q.z); [0, 0.5, 1].forEach((y, i) => { if (Math.abs(q.y - y) < 0.04) out.bands[i] = Math.max(out.bands[i], d); }); if (Math.abs(q.y - 0.5) < 0.02) A.add(Math.atan2(q.z, q.x)); }));
    __T.tris(g, null, v => { const c = v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1 / 3), a = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])); if (c.y > 0.6 && Math.abs(a.y) > a.length() * 0.9 && Math.hypot(c.x, c.z) < 0.34) out.head = Math.min(out.head, 1 - c.y); }); { const w = [...A].sort((x, y) => x - y); out.sides = w.filter((x, i) => x - (i ? w[i - 1] : w[w.length - 1] - 2 * Math.PI) > 0.1).length; }   /* (the staves: the wide steps from one corner to the next round it) */ out.hoops = E('tunHoops')().attributes.position.count;
    for (const c of R.cities) { for (const o of c.outsk || []) if (o.t === 'barrels') { const L = E('tunSet')(o).L; if (L.length === 3 && L.every(p => p.k === 'barrel')) out.yard++; else out.off++; } for (const h of c.houses) if (h.wing && !h.dead) { const o = E('wingTun')(h), L = E('tunSet')(o).L; if (L.length === 1 && L[0].k === 'barrel') out.wing++; else out.off++; } }
    return out; });
  console.log(JSON.stringify(r)); assert.ok(r.bands[1] > r.bands[0] * 1.12 && r.bands[1] > r.bands[2] * 1.12, 'its belly: ' + r.bands); assert.ok(r.head > 0.02 && r.head < 0.09, 'its head is let in: ' + r.head); assert.ok(r.sides >= 12 && r.hoops > 60, 'staves ' + r.sides); assert.ok(r.yard > 5 && r.wing > 5 && r.off === 0, JSON.stringify(r));
});

test('stacked wood: each piece its own thickness, lying on two others or on one and the stake; none hovers, none goes through its neighbour', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, out = { piles: 0, logs: 0, hover: [], through: [], same: 0, out: [], bark: 0 };
    const look = (who, L, w, y0, top, heap) => { out.piles++; out.logs += L.length; const R = L.map(p => p[2]); if (Math.max(...R) - Math.min(...R) < 0.12 * Math.max(...R)) out.same++;
      L.forEach((p, i) => { let under = 0; if (Math.abs(p[1] - p[2] - y0) < 2e-3) under = 2; else for (const q of L) if (q !== p && q[1] < p[1] && Math.abs(Math.hypot(q[0] - p[0], q[1] - p[1]) - q[2] - p[2]) < 2e-3) under++; if (under < 2 && !heap && (Math.abs(p[0] - p[2] + w / 2) < 2e-3 || Math.abs(p[0] + p[2] - w / 2) < 2e-3)) under++; if (under < 2) out.hover.push(who + ' ' + i); if (p[1] + p[2] > top + 1e-3 || Math.abs(p[0]) + p[2] > w / 2 + 2e-3) out.out.push(who + ' ' + i);
        for (let j = 0; j < i; j++) if (Math.hypot(L[j][0] - p[0], L[j][1] - p[1]) < L[j][2] + p[2] - 2e-3) out.through.push(who + ' ' + i + ',' + j); }); };
    for (let k = 0; k < 12; k++) { const q = E('mulberry')(k * 91 + 7), w = 0.8 + q() * 1.4, t = 0.5 + q() * 0.4; look('stack ' + k, E('logRows')(-w / 2, w / 2, 0.07, t, 0.052, 0.095, q), w, 0.07, t); } for (let k = 0; k < 6; k++) { const r = 0.2 + k * 0.03, n = 3 + k % 3; look('heap ' + k, E('logRows')(-n * r, n * r, 0, r * 5.6, r * 0.8, r * 1.02, E('mulberry')(k + 3), true), n * r * 2, 0, r * 5.6, true); }
    // the shapes made of them stay where the wood was laid, and the bark of a log meets itself (a face over which its picture stood still was drawn out into streaks)
    const G = E('woodStack')('test', 1.3, 0.79, 0.47, 0.052, 0.095, { whole: 0.4, n: 9, stakes: [-1, 1], foot: 0.2 }), b = new THREE.Box3(); for (const g of [...G.bark, G.pale]) b.union(__T.box(g)); out.box = [b.min.y, b.max.y, b.max.x, b.max.z].map(v => +v.toFixed(3)); out.sides = E('CGEO').log.parameters.radialSegments; return out; });
  console.log(JSON.stringify({ ...r, hover: r.hover.length, through: r.through.length })); assert.ok(r.piles === 18 && r.logs > 300, 'enough of them: ' + r.logs); assert.deepEqual(r.hover, []); assert.deepEqual(r.through, []); assert.deepEqual(r.out, []); assert.equal(r.same, 0); assert.equal(r.sides % 2, 0, 'an even number of sides'); assert.ok(r.box[0] > 0.05 && r.box[1] < 0.82 && r.box[2] < 0.67, 'inside its stakes: ' + r.box);
});

test('a haystack is laid up in courses round a pole, slumped, some cut into, with straw hanging out of it; no smooth cone, and no wider than what holds you', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, out = []; for (let k = 0; k < 4; k++) { const g = E('hayG')(k), low = E('hayG')(k, true), n = 24, o = { k, tris: g.index.count / 3, rough: 0, back: 0, wide: 0, bite: 9 }; const prof = [], p = g.attributes.position; for (let j = 0; j < n; j++) prof.push([]);
      // how far it stands out round about at a third of its height, and up its side
      const ring = Array(24).fill(0); __T.tris(g, null, v => { const c = v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1 / 3), a = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length() / 2, d = Math.hypot(c.x, c.z); if (c.y > 0) for (const q of v) if (q.y > 0.05) o.wide = Math.max(o.wide, Math.hypot(q.x, q.z)); if (a < 0.0015) { o.tufts = (o.tufts || 0) + 1; return; } if (Math.abs(c.y - 0.42) < 0.13) { const i = Math.floor((Math.atan2(c.z, c.x) / 6.28319 + 1) % 1 * 24); ring[i] = Math.max(ring[i], d); } });
      const R = ring.filter(v => v); o.bite = +Math.min(...R).toFixed(2); o.most = +Math.max(...R).toFixed(2); o.wide = +o.wide.toFixed(2); const P = E('HAY_P'); for (let i = 1; i < P.length; i++) if (P[i][1] < P[i - 1][1]) o.back++; const a = __T.box(g), b = __T.box(low); o.far = +Math.max(Math.abs(a.max.y - b.max.y), 0).toFixed(2); out.push(o); } return out; });
  console.log(JSON.stringify(r)); for (const o of r) { assert.ok(o.back >= 4, 'courses that hang over: ' + o.back); assert.ok(o.tufts > 400, 'loose straw: ' + o.tufts); assert.ok(o.most < 0.98 && o.wide < 0.98, 'no wider than what holds you: ' + o.most + ', ' + o.wide); assert.ok(o.far < 0.12, 'from afar as high'); if (o.k % 2 === 0) assert.ok(o.bite < o.most - 0.22, 'cut into: ' + o.bite + ' of ' + o.most); }
});

test('thatch from below: straw down the slope at its own scale, nowhere drawn out, over battens and rafters', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, out = []; const rd = E('ridgeRoof'), rp = E('roofPieces'), CUT = E('typeof CUT_S') === 'number' ? E('CUT_S') : 0;   // (the cut ends round its edge carry no picture laid by the metre: edits214, stablelook.test)
    for (const [who, R] of [['a home', rd(7, 6, 2.6, { f: 0.5, b: 0.5, l: 0.4, r: 0.4 })], ['a wide one', rd(11, 8, 3.4, { f: 0.6, b: 0.6, l: 0.5, r: 0.5 })], ['an open shed', rd(5, 3.4, 1.4, { f: 0.45, b: 0.45, l: 0.3, r: 0.3, open: true })]]) { const g = rp(R, true, 1), w = g.skin.userData.wd, o = { who, low: 0, still: 0, bad: 0, cut: 0, sizes: [9, 0], feet: 0, in: 0 }; if (!w) { out.push(o); continue; }
      // a corner's place in the picture, in metres
      const num = i => { const k = Math.round((w.s[i] - 5) * 32768), e = k % 4096, su = 0.25 * 2 ** ((e >> 3) & 7), sv = 0.25 * 2 ** (e & 7); return { c: Math.floor(k / 4096), u: w.u[i] / 256 * su, v: w.v[i] / 256 * sv }; };
      __T.tris(g.skin, null, (v, k) => { const a = v[1].clone().sub(v[0]), b = v[2].clone().sub(v[0]), A = a.clone().cross(b).length() / 2, q = k.map(num), T = Math.abs((q[1].u - q[0].u) * (q[2].v - q[0].v) - (q[2].u - q[0].u) * (q[1].v - q[0].v)) / 2; if (A < 0.004) return; if (Math.abs(w.s[k[0]] - CUT) < 0.004) { o.cut += A; return; } const s = T / A; if (q[0].c >= 2) { o.low += A; o.sizes = [Math.min(o.sizes[0], s), Math.max(o.sizes[1], s)]; } if (s < 0.25) { o.still += A; o.bad++; } });
      if (g.feet) { o.feet = g.feet.index.count / 3; __T.tris(g.feet, null, v => { for (const p of v) if (p.y > R.Y(p.x, p.z) - 0.02) o.in++; }); } o.still = +o.still.toFixed(3); o.low = +o.low.toFixed(2); out.push(o); } return out; });
  console.log(JSON.stringify(r)); for (const o of r) { assert.ok(o.low > 2, o.who + ': its underside has its own straw: ' + o.low); assert.ok(o.still < 0.1, o.who + ': straw drawn out over ' + o.still + ' m2'); assert.ok(o.feet > 100, o.who + ': battens and rafters: ' + o.feet); assert.equal(o.in, 0, o.who + ': none comes out through the straw'); }
});

test('no errors', () => { assert.deepEqual(errors, []); });
