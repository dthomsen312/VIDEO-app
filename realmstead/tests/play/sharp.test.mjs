// The picture gathered over frames at the screen's own pixels (edits142; the owner, 26 December: "I don't see the quality of the game
// going through the roof with every prompt update"). The world is drawn at a share of the screen's pixels where the card needs it, and a
// screen with more (the owner's laptop, 1.8 to one) had it stretched over them by the browser, softly. The canvas now has the screen's own
// pixels, and each frame, drawn a fraction of a pixel off the last, adds to a picture of that size (`fxTAA`).
// - One still view drawn at the screen's full size, at half its pixels a side gathered by the game, and the same stretched by the
//   browser: the game's keeps far more of the full picture's edges, and lies nearer to it.
// - A villager walking over the grass is seen whole and leaves no trail (they were mixed with the grass that had been there and all but
//   vanished, on the live game too), and a walking player's own figure is.
// - Your shadow on the grass goes with you as you walk (it all but went out, 0.58 of it there, and came back as you stood; edits148).
// - At the sizes a laptop's card settles at (the owner, 27 December: "a little bit less grainy and noisy") the picture is gathered too: it
//   lies nearer the full picture than the plain small one stretched by the browser, and its edges do not crawl (edits150).
// - The canvas's size at every drawing size, and with the effects off.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = readFileSync(new globalThis.URL('../init.js', import.meta.url), 'utf8');
let browser;
before(async () => { browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] }); });
after(async () => { await browser?.close(); });
async function world(dpr, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); await ctx.addInitScript(INIT);
  const page = await ctx.newPage(); page.errs = []; page.on('pageerror', e => page.errs.push(String(e).slice(0, 300)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(window.realmstead && (!realmstead.ART || realmstead.ART.ready)))) break; await new Promise(r => setTimeout(r, 500)); }
  await page.evaluate(() => { document.getElementById('seed').value = '4242'; window.__noDraw = true; document.getElementById('start').click(); });
  for (let k = 0; k < 60; k++) { await page.evaluate(() => window.__pump(20, 33)); if (await page.evaluate(() => !document.getElementById('hud').hidden && !!realmstead.player)) break; }
  return page;
}

test('drawn at half the screen’s pixels a side, the picture is nearer the full one than the browser’s stretching, and crisper', { timeout: 900000 }, async () => {
  const page = await world(2, 480, 270);
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, Q = R.QUAL, rd = R.renderer, gl = rd.getContext(), t = R.towers.filter(t => t.fac && t.tier >= 2).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    P.x = t.x + 16; P.z = t.z + 12; P.y = R.groundAt(P.x, P.z) + 0.1; R.cam.yaw = Math.atan2(-(t.x - P.x), -(t.z - P.z)) + Math.PI; R.setTime(Math.floor(R.time) + 0.45); window.__pump(300, 16.7); P.hp = 100; window.__noDraw = false;
    // one still view (nothing moves between the pictures), drawn 20 times so the picture has settled
    const still = (share, browserStretch) => { Q.steps[0][0] = share; Q.lvl = 0; Q.block = 1e9; R.applyQuality(); if (browserStretch) rd.setDrawingBufferSize(480, 270, 1); for (let i = 0; i < 48; i++) R.renderFrame(1, 0);
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px, drawn: [R.POST.W, R.POST.H] }; };
    window.__pump(2, 16.7);
    const full = still(4 / 3), game = still(2 / 3), soft = still(2 / 3, true);
    // the browser's own stretching of the small picture, as a canvas is stretched on the page
    const c0 = document.createElement('canvas'); c0.width = soft.W; c0.height = soft.H; c0.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(soft.px), soft.W, soft.H), 0, 0);
    const c1 = document.createElement('canvas'); c1.width = full.W; c1.height = full.H; const g1 = c1.getContext('2d'); g1.imageSmoothingEnabled = true; g1.imageSmoothingQuality = 'low'; g1.drawImage(c0, 0, 0, full.W, full.H); const st = { W: full.W, H: full.H, px: g1.getImageData(0, 0, full.W, full.H).data };
    const err = a => { let e = 0, n = 0; for (let i = 0; i < full.px.length; i++) { if (i % 4 === 3) continue; const d = a.px[i] - full.px[i]; e += d * d; n++; } return e / n; };
    const edge = a => { let e = 0, n = 0; for (let y = 0; y < full.H - 1; y++) for (let x = 0; x < full.W - 1; x++) { const i = (y * full.W + x) * 4; e += Math.abs(a.px[i + 1] - a.px[i + 5]) + Math.abs(a.px[i + 1] - a.px[i + 1 + full.W * 4]); n++; } return e / n; };
    const png = a => { const c = document.createElement('canvas'); c.width = full.W; c.height = full.H; const g = c.getContext('2d'), I = g.createImageData(full.W, full.H); for (let y = 0; y < full.H; y++) I.data.set(a.px.subarray ? a.px.subarray((full.H - 1 - y) * full.W * 4, (full.H - y) * full.W * 4) : a.px.slice((full.H - 1 - y) * full.W * 4, (full.H - y) * full.W * 4), y * full.W * 4); for (let i = 3; i < I.data.length; i += 4) I.data[i] = 255; g.putImageData(I, 0, 0); return c.toDataURL('image/png').split(',')[1]; };
    return { full: [full.W, full.H, ...full.drawn], game: [game.W, game.H, ...game.drawn], soft: [soft.W, soft.H, ...soft.drawn], mse: [err(game), err(st)], edges: [edge(full), edge(game), edge(st)], pics: { full: png(full), game: png(game), soft: png(st) } };
  });
  if (process.env.SHOTS) for (const k in r.pics) writeFileSync(process.env.SHOTS + '/' + k + '.png', Buffer.from(r.pics[k], 'base64'));
  delete r.pics; console.log(JSON.stringify(r));
  assert.deepEqual(r.full, [960, 540, 960, 540], 'the full picture'); assert.deepEqual(r.game, [960, 540, 480, 270], 'drawn at half, shown at the screen’s own pixels'); assert.deepEqual(r.soft, [480, 270, 480, 270]);
  assert.ok(r.mse[0] < r.mse[1] * 0.85, 'nearer the full picture than the browser’s stretching: ' + r.mse);
  assert.ok(r.edges[1] > r.edges[2] * 1.5 && r.edges[1] > r.edges[0] * 0.6, 'and far crisper: ' + r.edges);
  assert.deepEqual(page.errs, []);
  await page.context().close();
});

test('a villager walking over the grass is seen whole and leaves no trail, and so is a player as they walk', { timeout: 900000 }, async () => {
  const page = await world(1, 640, 360);
  const r = await page.evaluate(async shots => {
    const R = realmstead, P = R.player, Q = R.QUAL, gl = R.renderer.getContext(), out = {}, pics = {};
    // (edits167: no cloud's shade over the place: your shadow is faint in it, and where it lies is chance)
    { const cloud = R.PAINTU.cloud.value; Object.defineProperty(cloud, 'z', { get: () => 0, set() {}, configurable: true }); }
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z) + 0.1; R.setTime(Math.floor(R.time) + 0.45); R.weather.kind = 'clear'; R.weather.amt = 0; R.weather.until = R.time + 9; window.__pump(200, 16.7);
    const grab = () => { const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
    const png = a => { const c = document.createElement('canvas'); c.width = a.W; c.height = a.H; const g = c.getContext('2d'), I = g.createImageData(a.W, a.H); for (let y = 0; y < a.H; y++) I.data.set(a.px.subarray((a.H - 1 - y) * a.W * 4, (a.H - y) * a.W * 4), y * a.W * 4); for (let i = 3; i < I.data.length; i += 4) I.data[i] = 255; g.putImageData(I, 0, 0); return c.toDataURL('image/png').split(',')[1]; };
    // (how much of them is there: the picture taken as they moved, over the picture of the same instant gathered while all stood still, both less
    // the picture without them, within a box round where they stand; how far the two pictures of them lie apart, in levels of the three colours
    // together: the first number falls as well when the grass behind is nearer their clothes in colour; and what is left of them outside their
    // outline, a step to either side)
    const seen = (A, T, B, x, y, z) => { const V = THREE.Vector3, C = R.camera, side = new V(1, 0, 0).applyQuaternion(C.quaternion), at = (h, w) => { const p = new V(x, y + h, z).addScaledVector(side, w).project(C); return [(p.x + 1) / 2 * A.W, (p.y + 1) / 2 * A.H]; };
      const W = A.W, H = A.H, on = new Uint8Array(W * H), c = (v, a, b) => Math.max(a, Math.min(b, Math.round(v))), y0 = c(at(0.1, 0)[1], 3, H - 4), y1 = c(at(1.95, 0)[1], 3, H - 4), X = [at(0.9, -0.55)[0], at(0.9, 0.55)[0], at(0.9, -1.2)[0], at(0.9, 1.2)[0]].map(v => c(v, 3, W - 4)); let s = 0, n = 0, tr = 0, tn = 0, px = 0, er = 0;
      for (let v = y0; v <= y1; v++) for (let u = X[0]; u <= X[1]; u++) { const q = (v * W + u) * 4, d = Math.abs(T.px[q] - B.px[q]) + Math.abs(T.px[q + 1] - B.px[q + 1]) + Math.abs(T.px[q + 2] - B.px[q + 2]); if (d > 60) { px++; on[v * W + u] = 1; for (let k = 0; k < 3; k++) { const a = A.px[q + k] - B.px[q + k], t = T.px[q + k] - B.px[q + k]; s += a * t; n += t * t; er += Math.abs(a - t); } } }
      for (let v = y0; v <= y1; v++) for (let u = X[2]; u <= X[3]; u++) { let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (on[(v + dy) * W + u + dx]) { near = true; break; } if (near) continue; const q = (v * W + u) * 4; for (let k = 0; k < 3; k++) { tr += Math.abs(A.px[q + k] - B.px[q + k]); tn++; } }
      return { there: +(s / n).toFixed(3), off: +(er / px).toFixed(1), px, tall: y1 - y0, trail: +(tr / tn).toFixed(2) }; };
    // your shadow on the grass: what the still picture has darker with you than without, outside the box you stand in (over nine pixels a side,
    // so a blade drawn a hair apart does not count), and how much of it was there as you walked
    const shade = (A, T, B, x, y, z) => { const V = THREE.Vector3, C = R.camera, side = new V(1, 0, 0).applyQuaternion(C.quaternion), W = A.W, H = A.H, at = (h, w) => { const p = new V(x, y + h, z).addScaledVector(side, w).project(C); return [(p.x + 1) / 2 * W, (p.y + 1) / 2 * H]; };
      const x0 = at(0.9, -0.6)[0] - 5, x1 = at(0.9, 0.6)[0] + 5, y0 = at(0.12, 0)[1] - 5, y1 = at(2.1, 0)[1] + 5, l = (F, q) => 0.2126 * F.px[q] + 0.7152 * F.px[q + 1] + 0.0722 * F.px[q + 2];
      const less = F => { const I = new Float64Array((W + 1) * (H + 1)); for (let v = 0; v < H; v++) { let r = 0; for (let u = 0; u < W; u++) { r += l(F, (v * W + u) * 4) - l(B, (v * W + u) * 4); I[(v + 1) * (W + 1) + u + 1] = I[v * (W + 1) + u + 1] + r; } } return (u, v) => (I[(v + 5) * (W + 1) + u + 5] - I[(v - 4) * (W + 1) + u + 5] - I[(v + 5) * (W + 1) + u - 4] + I[(v - 4) * (W + 1) + u - 4]) / 81; }, dT = less(T), dA = less(A);
      let s = 0, n = 0, px = 0; for (let v = 6; v < H - 6; v++) for (let u = 6; u < W - 6; u++) { if (u > x0 && u < x1 && v > y0 && v < y1) continue; const d = dT(u, v); if (d > -14) continue; s += dA(u, v) * d; n += d * d; px++; } return { shade: +(s / n).toFixed(2), dark: px }; };
    // (the wind held still while a picture with them is set against one without: the grass swayed on between the two, seconds apart here, and
    // counted as part of them. Its clock is the one every leaf's shader shares)
    const wind = on => { let u = null; R.scene.traverse(o => { for (const m of [].concat(o.material || [])) { const q = R.renderer.properties.get(m).uniforms; if (q && q.uTime && q.uWdir) u = q.uTime; } }); const v = u.value; Object.defineProperty(u, 'value', on ? { configurable: true, get: () => v, set() {} } : { configurable: true, writable: true, value: v }); };
    const calm = () => { for (const q of [...R.mobs.map(m => m.rig), P.rig]) if (q) q.mov = false; for (const q of [...R.PPL_POOL, P.rig]) { q.mov = false; if (Array.isArray(q.mat)) for (const x of q.mat) if (!x.transparent) x.opacity = 1; } for (const m of R.mobs) if (m.rig && m.rig.mesh && m.rig.mesh.material === R.rigMov) m.rig.mesh.material = R.rigMat; };
    // (their figures in one draw each, as play has them once its shaders are made behind the loading card)
    for (let i = 0; i < 100 && !R.pplArrBuild(); i++) await new Promise(r => setTimeout(r, 100));
    for (const [name, share] of [['full', 1], ['half', 0.55]]) {
      Q.steps[0][0] = share; Q.lvl = 0; Q.block = 1e9; Q.clock = 0; R.applyQuality();
      // a villager crossing 9 m before the camera at a walk, whatever they had in mind
      const f = [Math.sin(R.cam.yaw), Math.cos(R.cam.yaw)], c = R.camera.position, X0 = c.x + f[0] * 9, Z0 = c.z + f[1] * 9; let k = -0.9;
      for (const m of R.mobs) if (Math.hypot(m.x - X0, m.z - Z0) < 40) { m.dead = true; m.hidden = true; R.scene.remove(m.rig.g); }
      // (the same villager in the same clothes each time: one all in the lawn's own green reads as less of them)
      const r0 = Math.random; let sd = 14; Math.random = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; let m; try { m = R.spawnUnit('villager', R.factions.find(q => q.id !== 'outlaws').id, X0, Z0, 'idle'); } finally { Math.random = r0; }
      Object.defineProperty(m, 'x', { get: () => X0 + f[1] * k, set() {} }); Object.defineProperty(m, 'z', { get: () => Z0 - f[0] * k, set() {} }); Object.defineProperty(m, 'moving', { get: () => true, set() {} }); Object.defineProperty(m, 'face', { get: () => R.cam.yaw + Math.PI / 2, set() {} });
      window.__pump(40, 16.7); window.__noDraw = false; for (let i = 0; i < 36; i++) { k += 1.5 * 0.0167; window.__pump(1, 16.7); P.hp = 100; } const A = grab();
      wind(true); calm(); for (let i = 0; i < 40; i++) R.renderFrame(1, 0); const T = grab();
      const hide = [m.rig.g, m.ppl && m.ppl.g].filter(g => g && g.visible); for (const g of hide) g.visible = false; for (let i = 0; i < 40; i++) R.renderFrame(1, 0); const B = grab(); window.__noDraw = true; for (const g of hide) g.visible = true;
      out[name] = seen(A, T, B, m.x, m.y, m.z); if (shots) { pics[name] = png(A); pics[name + '-still'] = png(T); }
      wind(false); m.dead = true; m.hidden = true; R.scene.remove(m.rig.g); window.__pump(30, 16.7);
      // and the player as they walk, the camera behind them
      window.__noDraw = false; R.keys.KeyW = true; for (let i = 0; i < 36; i++) { window.__pump(1, 16.7); P.hp = 100; } R.keys.KeyW = false; const A2 = grab(); wind(true); calm(); const again = () => { for (let i = 0; i < 40; i++) { R.renderer.shadowMap.needsUpdate = true; R.renderFrame(1, 0); } return grab(); }, T2 = again(); P.rig.g.visible = false; const B2 = again(); P.rig.g.visible = true; wind(false); window.__noDraw = true;
      out[name + 'You'] = { ...seen(A2, T2, B2, P.x, P.y, P.z), ...shade(A2, T2, B2, P.x, P.y, P.z) }; if (shots) { pics[name + 'You'] = png(A2); pics[name + 'You-still'] = png(T2); }
    }
    return { out, pics };
  }, !!process.env.SHOTS);
  for (const k in r.pics) writeFileSync(process.env.SHOTS + '/walk-' + k + '.png', Buffer.from(r.pics[k], 'base64'));
  console.log(JSON.stringify(r.out)); const o = r.out, why = JSON.stringify(o);
  for (const k of ['full', 'half']) { assert.ok(o[k].px > 100 && o[k + 'You'].px > 100, 'both in view: ' + why); assert.ok(o[k].there > 0.7 && o[k].off < 45, 'the villager is there: ' + why); assert.ok(o[k + 'You'].there > 0.7 && o[k + 'You'].off < 45, 'and you are: ' + why); assert.ok(o[k + 'You'].dark > 150 && o[k + 'You'].shade > 0.82, 'your shadow goes with you: ' + why); assert.ok(o[k].trail < 9, 'and no trail of them: ' + why); }
  assert.deepEqual(page.errs, []);
  await page.context().close();
});

test('at a slow card’s small sizes the picture is gathered too: nearer the full one than the small one stretched, and still as the view creeps', { timeout: 900000 }, async () => {
  const page = await world(2, 480, 270);
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, Q = R.QUAL, rd = R.renderer, gl = rd.getContext(), t = R.towers.filter(t => t.fac && t.tier >= 2).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    P.x = t.x + 16; P.z = t.z + 12; P.y = R.groundAt(P.x, P.z) + 0.1; R.cam.yaw = Math.atan2(-(t.x - P.x), -(t.z - P.z)) + Math.PI; R.setTime(Math.floor(R.time) + 0.45); window.__pump(300, 16.7); P.hp = 100; window.__noDraw = false; window.__pump(2, 16.7);
    const read = () => { const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
    const c1 = document.createElement('canvas'); c1.width = 960; c1.height = 540; const g1 = c1.getContext('2d', { willReadFrequently: true });
    const shown = a => { const c0 = document.createElement('canvas'); c0.width = a.W; c0.height = a.H; c0.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a.px), a.W, a.H), 0, 0); g1.imageSmoothingEnabled = true; g1.imageSmoothingQuality = 'low'; g1.drawImage(c0, 0, 0, 960, 540); return g1.getImageData(0, 0, 960, 540).data; };
    const mse = (a, b) => { let e = 0, n = 0; for (let i = 0; i < a.length; i++) { if (i % 4 === 3) continue; const d = a[i] - b[i]; e += d * d; n++; } return +(e / n).toFixed(1); };
    Q.block = 1e9; Q.steps[0][0] = 4 / 3; Q.lvl = 0; R.applyQuality(); for (let i = 0; i < 40; i++) R.renderFrame(1, 0); const full = shown(read()), out = {};
    for (const l of [4, 5]) { Q.lvl = l; R.applyQuality(); for (let i = 0; i < 40; i++) R.renderFrame(1, 0); const a = read(), g = shown(a), k = Q.steps[l][0] * 1.5;
      // the same small picture as it was before: drawn once, stretched
      R.POST.gather = false; rd.setDrawingBufferSize(Math.round(480 * k), Math.round(270 * k), 1); R.renderFrame(1, 0); R.renderFrame(1, 0); const b = read(), p = shown(b); out[l] = { canvas: [a.W, a.H], drawn: [b.W, b.H], game: mse(g, full), plain: mse(p, full) };
      // the view turned by a tenth of a small dot, five times over: how much the shown picture changes at each
      const y0 = R.cam.yaw, creep = () => { let was = null, d = 0; for (let i = 0; i < 6; i++) { R.cam.yaw = y0 + i * 0.0004; window.__pump(1, 0.01); const c = shown(read()); if (was) d += mse(c, was); was = c; } R.cam.yaw = y0; window.__pump(1, 0.01); return +(d / 5).toFixed(1); };
      out[l].creepPlain = creep(); R.applyQuality(); for (let i = 0; i < 24; i++) R.renderFrame(1, 0); out[l].creepGame = creep(); }
    return out;
  });
  console.log(JSON.stringify(r));
  for (const l of [4, 5]) { assert.ok(r[l].canvas[0] > r[l].drawn[0] * 1.5, 'shown larger than drawn: ' + JSON.stringify(r[l])); assert.ok(r[l].game < r[l].plain * 0.9, 'nearer the full picture: ' + JSON.stringify(r[l])); assert.ok(r[l].creepGame < r[l].creepPlain * 0.7, 'calmer as the view creeps: ' + JSON.stringify(r[l])); }
  assert.deepEqual(page.errs, []);
  await page.context().close();
});

test('the canvas has the screen’s own pixels at the four largest drawing sizes, fewer where the card is slower but always more than one a point, and the drawing size with the effects off', { timeout: 300000 }, async () => {
  const page = await world(1.8, 1600, 902);
  const r = await page.evaluate(() => { const R = realmstead, Q = R.QUAL, gl = R.renderer.getContext(), at = () => [gl.drawingBufferWidth, gl.drawingBufferHeight, +R.POST.pr.toFixed(3)], out = { samples: gl.getContextAttributes().antialias, lv: [] };
    for (let l = 0; l < Q.steps.length; l++) { Q.lvl = l; R.applyQuality(); out.lv.push(at()); }
    Q.lvl = 2; R.applyQuality(); document.getElementById('fx-toggle').click(); out.off = at(); document.getElementById('fx-toggle').click(); out.on = at(); return out; });
  console.log(JSON.stringify(r));
  for (let l = 0; l < 4; l++) assert.deepEqual(r.lv[l].slice(0, 2), [2880, 1624], 'level ' + l);
  assert.deepEqual(r.lv[2][2], 1.05); assert.deepEqual(r.lv.slice(3), [[2880, 1624, 0.825], [2400, 1353, 0.705], [2000, 1128, 0.6], [1760, 992, 0.495]]);
  assert.deepEqual(r.off, [1680, 947, 1.05], 'the effects off: drawn straight to the canvas at the drawing size'); assert.deepEqual(r.on, [2880, 1624, 1.05]);
  assert.equal(r.samples, false, 'one sample a pixel: only a finished sheet is drawn to it');
  await page.context().close();
});

// (a picture seen aslant is read up to six times a dot, which the two smallest sizes cannot pay for; the pictures come late over a slow line)
test('surfaces are read twice a dot aslant where the picture is drawn smallest, also the ones that arrive after the size was chosen', { timeout: 180000 }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } }); await ctx.addInitScript(INIT); let let_go; const held = new Promise(r => { let_go = r; });
  await ctx.route('**/art/groundn.jpg*', async r => { await held; await r.continue(); });
  const page = await ctx.newPage(); await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  const was = await page.evaluate(() => { const R = realmstead; window.__noDraw = true; R.QUAL.lvl = 5; R.applyQuality(); return { ready: R.ART.ready, w: R.TEXU.tN.value.image.width }; }); assert.deepEqual(was, { ready: false, w: 1 }, 'the relief is still on its way');
  let_go(); for (let i = 0; i < 120; i++) { if (await page.evaluate(() => realmstead.ART.ready)) break; await new Promise(r => setTimeout(r, 250)); }
  const at = l => page.evaluate(l => { const R = realmstead; if (l >= 0) { R.QUAL.lvl = l; R.applyQuality(); } return [R.TEXU.tA.value.anisotropy, R.TEXU.tN.value.anisotropy, R.TEXU.tN.value.image.width]; }, l);
  assert.deepEqual([await at(-1), await at(0), await at(2), await at(4), await at(6)], [[2, 2, 512], [6, 6, 512], [4, 4, 512], [4, 4, 512], [2, 2, 512]]);
  await ctx.close();
});
