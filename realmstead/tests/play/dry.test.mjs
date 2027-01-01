// Dry ground (edits153, the owner on 27 December: "make sure that when I'm digging down, I don't see water at water level if I'm on
// land. That would be annoying if a person was just trying to dig a hole and they were just constantly swimming in water or looking at
// water ... Maybe make it so that the water is only generated where water should be generated"). Water stands at one level all over the
// world, so whatever goes under it on dry land (a pit, a cellar, a cave) showed water and held you up in it. Now a pit on dry land is
// dry, to look at and to stand in, and so is a cave however deep; water runs into ground dug open from a river or the sea, as far as a
// way leads under its level, and you swim there; a bank left standing holds it back.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/dry.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = o => JSON.stringify(o);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

const HELP = `(() => {
  const R = realmstead, E = __E, D = window.__W = {}, G = R.groundAt, r2 = v => Math.round(v * 100) / 100;
  const clear = (x, z, r) => !R.cityOf(x, z, 20) && !R.onRoad(x, z, 2) && !R.featAt(x, z) && !R.structs.some(o => Math.hypot(o.x - x, o.z - z) < r);
  // low dry land, at most 2.6 m over the water, none of it under 0.5 m within 14 m, well away from the last one
  D.low = (from, away) => { const s = R.spawn; for (let r = 30; r < 1500; r += 9) for (let a = 0; a < 6.28; a += 9 / r) { const x = Math.round((s.x + Math.cos(a) * r) / 2) * 2, z = Math.round((s.z + Math.sin(a) * r) / 2) * 2, g = G(x, z);
    if (g < 0.8 || g > 2.6 || (from || []).some(p => Math.hypot(p.x - x, p.z - z) < (away || 40)) || !clear(x, z, 20)) continue; let ok = true; for (let q = 0; q < 16 && ok; q++) for (const d of [4, 8, 11, 14]) if (!(G(x + Math.cos(q * 0.3927) * d, z + Math.sin(q * 0.3927) * d) > 0.5)) { ok = false; break; } if (ok) return { x, z, g }; } return null; };
  // a bank: deep water on one side, on the other low land for 30 m; u: the way inland
  D.bank = () => { const s = R.spawn; for (let r = 20; r < 1800; r += 7) for (let a = 0; a < 6.28; a += 7 / r) { const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r, g = G(x, z); if (g < 0.4 || g > 1.5 || !clear(x, z, 40)) continue;
    for (let q = 0; q < 16; q++) { const ux = Math.cos(q * 0.3927), uz = Math.sin(q * 0.3927); let ok = true; for (const d of [6, 8, 10, 12]) if (!(G(x - ux * d, z - uz * d) < -1.7)) { ok = false; break; } if (!ok) continue;
      for (let d = 2; d <= 30 && ok; d += 2) for (const w of [-7, -3.5, 0, 3.5, 7]) { const h = G(x + ux * d - uz * w, z + uz * d + ux * w); if (!(h > 0.5 && h < 9)) { ok = false; break; } } if (ok) return { x, z, ux, uz, g }; } } return null; };
  D.at = (b, d) => [b.x + b.ux * d, b.z + b.uz * d];
  // a shaft from the open air down to about 3.4 m under the water's level
  D.shaft = (x, z) => { for (let y = G(x, z) + 0.8; y > -1.5; y -= 1.3) E('carve')(x, y, z, 1.9, false); E('carve')(x, -1.5, z, 1.9, false); };
  D.trench = (b, d0, d1) => { for (let d = d0; d <= d1; d += 1.2) D.shaft(...D.at(b, d)); };
  D.pack = (x, z) => { for (let y = -4; y <= 1.2; y += 1.2) for (const [a, c] of [[0, 0], [1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]]) E('carve')(x + a, y, z + c, 1.9, true); };
  // someone set down there: where they come to rest, over what floor
  D.stand = (x, z, y, n) => { const P = R.player; Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, hp: 100, food: 100, warm: 100, riding: null, boat: null, sit: null, gliding: false, wetT: 0, peakY: y, lpx: undefined }); P.grounded = false; if (!P.alive) throw new Error('the player died'); for (let i = 0; i < (n || 45); i++) { P.x = x; P.z = z; R.step(1, 1 / 30); } return { y: r2(P.y), floor: r2(R.floorAt(x, Math.min(P.y, -1), z)), swim: !!P.swimming, on: !!P.grounded }; };
})()`;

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
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  for (let i = 0; i < 60; i++) { if (!await page.evaluate(() => { __pump(20, 33); return realmstead.INTRO.on; })) break; }
  // the roads laid (they reshape the land), so the ground dug in is final
  for (let i = 0; i < 60; i++) { const left = await page.evaluate(() => { const R = realmstead, t = performance.now(); while (performance.now() - t < 2500 && (R.roadQueue.length || !R.roadsSmoothed)) R.processRoads(50); return R.roadQueue.length || !R.roadsSmoothed; }); if (!left) break; }
  await page.evaluate(h => { eval(h); }, HELP);
});
after(async () => { if (browser) await browser.close(); });

test('a pit dug on dry land is dry: you stand on its floor, in winter too, and so does an animal', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, D = __W, out = [], from = [];
    for (let n = 0; n < 3; n++) { const s = D.low(from, 60); if (!s) break; from.push(s); D.shaft(s.x, s.z); const o = { g: +s.g.toFixed(2), a: D.stand(s.x, s.z, -1.5) };
      const S = E('SB'), w = S.w; S.w = 1; o.ice = D.stand(s.x, s.z, -1.5); S.w = w; o.deer = +E('mobY')({ x: s.x, z: s.z, y: o.a.floor + 0.05, r: 0.5, kind: 'deer' }).toFixed(2); out.push(o); }
    window.__pits = from; return out; });
  assert.equal(r.length, 3, 'three low dry places found: ' + J(r));
  for (const o of r) { assert.ok(o.a.floor < -2.6, 'dug well under the water\'s level: ' + J(o)); assert.ok(Math.abs(o.a.y - o.a.floor) < 0.12 && !o.a.swim && o.a.on, 'you stand on its floor: ' + J(o)); assert.ok(Math.abs(o.ice.y - o.ice.floor) < 0.12, 'no ice in it in winter: ' + J(o)); assert.ok(Math.abs(o.deer - o.a.floor) < 0.2, 'an animal stands there too: ' + J(o)); }
});

test('caves are walked on their own floors however far they run under the water\'s level', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, D = __W, s = R.spawn, bad = []; let n = 0, deep = 0;
    const C = E('featuresIn')(s.x - 900, s.x + 900, s.z - 900, s.z + 900).filter(f => f.kind === 'cave' && f.S && f.low < -6).slice(0, 6);
    for (const f of C) for (const S of f.S) { if (Math.max(S.a[2], S.b[2]) > -2) continue; const x = (S.a[0] + S.b[0]) / 2, z = (S.a[1] + S.b[1]) / 2, y0 = (S.a[2] + S.b[2]) / 2, fl = R.floorAt(x, y0 + 0.8, z); if (Math.abs(fl - y0) > 1.5) continue; n++; deep = Math.min(deep, fl);
      const o = D.stand(x, z, fl + 0.1, 12); if (Math.abs(R.player.y - fl) > 0.4 || o.swim) bad.push([Math.round(x), Math.round(z), +fl.toFixed(1), o.y, o.swim]); }
    return { caves: C.length, n, deep: +deep.toFixed(1), bad: bad.length, some: bad.slice(0, 5) }; });
  assert.ok(r.n > 40 && r.deep < -12, 'enough of them tried: ' + J(r)); assert.equal(r.bad, 0, 'held off the floor: ' + J(r));
});

test('water runs into a trench dug from it, as far as the way leads; a bank left standing holds it; packed shut, it is dry again', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const D = __W, b = D.bank(), out = {}; if (!b) return { none: true }; window.__bank = b;
    out.river = D.stand(...D.at(b, -9), -1);
    D.trench(b, -7, 10); D.shaft(...D.at(b, 20)); out.near = D.stand(...D.at(b, 2), -1); out.far = D.stand(...D.at(b, 9), -1); out.pit = D.stand(...D.at(b, 20), -1);
    const S = __E('SB'), w = S.w; S.w = 1; out.ice = D.stand(...D.at(b, 9), 0.3); S.w = w;
    D.trench(b, 11, 19); out.through = D.stand(...D.at(b, 20), -1);
    D.pack(...D.at(b, 13)); D.pack(...D.at(b, 14.5)); out.dammed = D.stand(...D.at(b, 20), -1); out.still = D.stand(...D.at(b, 9), -1); return out; });
  assert.ok(!r.none, 'a bank found'); const swims = o => o.swim && Math.abs(o.y + 1.05) < 0.12;
  assert.ok(swims(r.river), 'you swim in the river as ever: ' + J(r)); assert.ok(swims(r.near) && swims(r.far), 'and in the trench dug from it: ' + J(r));
  assert.ok(Math.abs(r.ice.y) < 0.12, 'frozen over in winter: ' + J(r));
  assert.ok(!r.pit.swim && Math.abs(r.pit.y - r.pit.floor) < 0.12 && r.pit.floor < -2.6, 'the pit behind the bank is dry: ' + J(r));
  assert.ok(swims(r.through), 'dug through to it, the water comes in: ' + J(r)); assert.ok(!r.dammed.swim && Math.abs(r.dammed.y - r.dammed.floor) < 0.12, 'packed shut, it is dry again: ' + J(r)); assert.ok(swims(r.still), 'and the rest of the trench is not: ' + J(r));
});

test('every page works the same water out: dug on another\'s page, and after a save and a load', { timeout: 180000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, D = __W, b = window.__bank; if (!E('typeof DRY!=="undefined"')) return { none: true };
    const sig = () => [...E('DRY').wet].sort((x, y) => x - y).join(), all = [...E('edits')].map(([k, v]) => { const g = Math.floor(k / 1024), ij = E('gkDecode')(g); return [ij[0], k - g * 1024 - 512, ij[1], v]; }), a = sig(), n = E('DRY').wet.size;
    E('edits.clear();editCols.clear();psCache.clear();DRY.wet.clear()'); for (let i = 0; i < all.length; i += 150) E('applyDigs')(all.slice(i, i + 150)); const told = sig();
    const d = JSON.parse(JSON.stringify(R.serialize())); R.loadGame(d); for (let i = 0; i < 30; i++) R.step(1, 1 / 30); const loaded = sig(); return { n, told: told === a, loaded: loaded === a, far: D.stand(...D.at(b, 9), -1), pit: D.stand(window.__pits[0].x, window.__pits[0].z, -1.5) }; });
  assert.ok(!r.none, 'the game knows where water has run'); assert.ok(r.n > 20, J(r)); assert.ok(r.told, 'the same on a friend\'s page: ' + J(r)); assert.ok(r.loaded, 'the same once loaded: ' + J(r)); assert.ok(r.far.swim && !r.pit.swim, J(r));
});

test('a clay pit on low land stays dry', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => { const D = __W, E = __E, s = D.low(window.__pits, 60); if (!s) return { none: true }; const t = E('terra'), gk = E('gk'), dug = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const c = [Math.round(s.x / 2) + i, Math.round(s.z / 2) + j]; t.set(gk(...c), -3.4); dug.push(c); } E('hcache.clear()'); E('wetCols')(dug);
    // (told where it was dug, as the game itself does: a pit it does not know of is found only if the roads are finished after it is made, so this check came out by turns)
    E('dirtyGround')(s.x - 5, s.x + 5, s.z - 5, s.z + 5, false); E('digSettle')(s.x - 5, s.x + 5, s.z - 5, s.z + 5);
    window.__clay = s; return { g: realmstead.groundAt(s.x, s.z), a: D.stand(s.x, s.z, -0.5), near: Math.min(...Object.values(E('waterMix')(s.x, s.z).near)) }; });
  assert.ok(!r.none, 'a place found'); assert.ok(r.g < -0.7, J(r)); assert.ok(!r.a.swim && Math.abs(r.a.y - r.g) < 0.15, 'you stand on its floor: ' + J(r)); assert.ok(r.near > 0, 'no water to hear underfoot: ' + J(r));
});

test('no water is drawn in a pit on dry land; it is in the trench and in the river', { timeout: 480000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, D = __W, P = R.player, b = window.__bank, wait = ms => new Promise(ok => setTimeout(ok, ms)); R.setTime(Math.floor(R.time) + 0.3); R.weather.kind = 'clear'; R.weather.amt = 0; window.__noDraw = false; R.QUAL.lvl = 3; R.applyQuality(); R.QUAL.block = 1e9; E('prewarm')();
    const V = new THREE.Vector3(), W = E('WATR'); let slow = 0;
    // how much of what is under the water's level, close by, is covered by the water's own picture, seen from above
    // (set down far off, the map of the dry places is worked out anew a slice of a millisecond a frame: looked at once it is
    // there, which on a machine busy with other work takes more frames)
    const still = () => { const d = E('DRY'); return !d.gen && !d.full && !d.job && !d.q.length; };
    const see = async (x, z) => { P.x = x; P.z = z; P.y = 6; let i = 0; for (; i < 24 || i < 400 && !still(); i++) { __pump(1, 33); await wait(4); } slow = Math.max(slow, i); const cam = E('camera'), T = E('POST'), rd = R.renderer, k = [cam.position.clone(), cam.quaternion.clone()], cam0 = E('camera');
      cam.position.set(x + 0.6, 9, z + 0.8); cam.up.set(0, 0, 1); cam.lookAt(x, -2, z); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); E('renderFrame')(1, 0);
      const w = T.w.width, h = T.w.height, A = new Uint16Array(w * h * 4), B = new Uint16Array(w * h * 4); rd.readRenderTargetPixels(T.rt, 0, 0, w, h, A); rd.readRenderTargetPixels(T.w, 0, 0, w, h, B); let n = 0, m = 0;
      // (the middle of the picture: about a stride round the shaft's own middle)
      for (let yy = Math.round(h * 0.42); yy < h * 0.58; yy++) for (let xx = Math.round(w * 0.44); xx < w * 0.56; xx++) { const q = (yy * w + xx) * 4; m++; if (A[q] !== B[q] || A[q + 1] !== B[q + 1] || A[q + 2] !== B[q + 2]) n++; }
      cam.position.copy(k[0]); cam.quaternion.copy(k[1]); cam.up.set(0, 1, 0); return +(n / m).toFixed(3); };
    const o = { err: R.renderer.getContext().getError() }; o.pit = await see(window.__pits[0].x, window.__pits[0].z); o.pit2 = await see(window.__pits[1].x, window.__pits[1].z); o.clay = await see(window.__clay.x, window.__clay.z); o.trench = await see(...D.at(b, 9)); o.dammed = await see(...D.at(b, 20)); o.river = await see(...D.at(b, -10)); o.frames = slow; window.__noDraw = true; return o; }); console.log('water', J(r));
  assert.ok(r.river > 0.95, 'the river is drawn: ' + J(r)); assert.ok(r.trench > 0.75, 'and the trench dug from it: ' + J(r)); assert.ok(r.pit === 0 && r.pit2 === 0 && r.clay === 0, 'none in a pit on dry land: ' + J(r)); assert.equal(r.dammed, 0, 'nor where it was packed shut: ' + J(r));
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
