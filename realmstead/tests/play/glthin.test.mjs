// Fewer calls to the graphics card (edits141; the owner, 26 December: "I also want it to not be laggy, not buffer. I want it to be a
// smooth experience to play"). A frame sent some 3,900 calls to the card and nearly half only repeated what it already had: three.js
// r128 sets every vertex attribute of an instanced mesh again at each drawing of it. A thin layer on the page's drawing context
// (`glThin`) remembers what each vertex array holds and leaves the repeats out. Here: the picture is the same to the pixel, far fewer
// calls reach the card, and, in thousands of steps taken by chance, the card's own state never differs from that of a context without it.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = readFileSync(new globalThis.URL('../init.js', import.meta.url), 'utf8');
let browser, page;
before(async () => {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } }); await ctx.addInitScript(INIT);
  // what reaches the card is counted under the layer, on the browser's own functions
  await ctx.addInitScript(() => { const N = window.__gl = {}, P = WebGL2RenderingContext.prototype;
    for (const k of ['vertexAttribPointer', 'bindBuffer', 'bindVertexArray', 'drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced']) { const o = P[k]; P[k] = function (...a) { N[k] = (N[k] || 0) + 1; return o.apply(this, a); }; } });
  page = await ctx.newPage(); page.errs = []; page.on('pageerror', e => page.errs.push(String(e).slice(0, 300)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(window.realmstead && (!realmstead.ART || realmstead.ART.ready)))) break; await new Promise(r => setTimeout(r, 500)); }
  await page.evaluate(() => { document.getElementById('seed').value = '4242'; window.__noDraw = true; document.getElementById('start').click(); });
  for (let k = 0; k < 60; k++) { await page.evaluate(() => window.__pump(20, 33)); if (await page.evaluate(() => !document.getElementById('hud').hidden && !!realmstead.player)) break; }
});
after(async () => { await browser?.close(); });

test('by chance, step by step: the card holds just what it would hold without the layer', async () => {
  const r = await page.evaluate(() => {
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 4; return c.getContext('webgl2'); };
    const A = mk(), B = mk(); realmstead.glThin(A);   // the same steps on both; A through the layer
    let s = 88172645; const u = n => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; };
    const G = [A, B], buf = [[], []], vao = [[null], [null]], dead = new Set(); let abNow = null, vNow = 0, steps = 0, bad = null, draws = 0;
    const both = f => G.forEach((g, i) => f(g, i));
    const newBuf = () => { const n = buf[0].length; both((g, i) => { const b = g.createBuffer(); buf[i].push(b); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(64).fill(n + 1), g.STATIC_DRAW); }); abNow = n; };
    const live = () => { const L = []; for (let i = 0; i < buf[0].length; i++) if (!dead.has(i)) L.push(i); return L; };
    const idx = (i, b) => b ? buf[i].indexOf(b) : -1;
    const state = i => { const g = G[i], o = []; for (let a = 0; a < 6; a++) o.push(idx(i, g.getVertexAttrib(a, g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)), g.getVertexAttrib(a, g.VERTEX_ATTRIB_ARRAY_SIZE), g.getVertexAttrib(a, g.VERTEX_ATTRIB_ARRAY_TYPE), +g.getVertexAttrib(a, g.VERTEX_ATTRIB_ARRAY_NORMALIZED), +g.getVertexAttrib(a, g.VERTEX_ATTRIB_ARRAY_INTEGER), g.getVertexAttrib(a, g.VERTEX_ATTRIB_ARRAY_STRIDE), g.getVertexAttribOffset(a, g.VERTEX_ATTRIB_ARRAY_POINTER));
      o.push(idx(i, g.getParameter(g.ELEMENT_ARRAY_BUFFER_BINDING))); return o.join(); };
    const E = [[], []];   // buffers for indices are their own kind
    for (let i = 0; i < 4; i++) newBuf();
    both((g, i) => { for (let k = 0; k < 3; k++) { g.bindVertexArray(null); const b = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(8), g.STATIC_DRAW); E[i].push(b); } });
    for (steps = 0; steps < 6000 && !bad; steps++) {
      const k = u(20), L = live();
      if (k < 7) { const a = u(6), b = L[u(L.length)], n = 1 + u(4), t = [5126, 5121, 5123][u(3)], z = !!u(2), st = [0, 16, 32][u(3)], o = [0, 4, 16][u(3)];   // an attribute set as three.js sets it: its buffer bound, then its pointer
        abNow = b; both((g, i) => { g.bindBuffer(g.ARRAY_BUFFER, buf[i][b]); if (n === 4 && t !== 5126 && u.int) g.vertexAttribIPointer(a, n, t, st, o); else g.vertexAttribPointer(a, n, t, z, st, o); }); }
      else if (k < 9) { if (abNow !== null) { const a = u(6), n = 1 + u(4); both(g => { for (let q = 0; q < 2; q++) g.vertexAttribPointer((a + q) % 6, n, 5126, false, 32, 4 * q); }); } }   // several from one buffer
      else if (k === 9) { const a = u(6), b = L[u(L.length)]; abNow = b; both((g, i) => { g.bindBuffer(g.ARRAY_BUFFER, buf[i][b]); g.vertexAttribIPointer(a, 2, 5123, 8, 4); }); }
      else if (k < 13) { const v = u(vao[0].length); vNow = v; both((g, i) => g.bindVertexArray(vao[i][v])); }
      else if (k === 13) { if (vao[0].length < 7) { both((g, i) => { const v = g.createVertexArray(); vao[i].push(v); g.bindVertexArray(v); }); vNow = vao[0].length - 1; } }
      else if (k === 14) { const e = u(4); both((g, i) => g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e < 3 ? E[i][e] : null)); }
      else if (k === 15) { const b = L[u(L.length)], q = u(200); abNow = b; both((g, i) => { g.bindBuffer(g.ARRAY_BUFFER, buf[i][b]); g.bufferSubData(g.ARRAY_BUFFER, u(1) * 8, new Uint8Array(16).fill(q)); }); }
      else if (k === 16) newBuf();
      else if (k === 17) { if (L.length > 3) { const b = L[u(L.length)]; dead.add(b); if (abNow === b) abNow = null; both((g, i) => g.deleteBuffer(buf[i][b])); } }
      else if (k === 18) { if (vao[0].length > 3 && u(3) === 0) { const v = 1 + u(vao[0].length - 1); both((g, i) => { g.deleteVertexArray(vao[i][v]); vao[i].splice(v, 1); }); if (vNow === v) vNow = 0; else if (vNow > v) vNow--; } }
      else { draws++; const a = state(0), b = state(1); if (a !== b) bad = { step: steps, a, b };   // where a drawing would come
        const L2 = live(), c = L2[u(L2.length)]; const by = G.map((g, i) => { g.bindBuffer(g.ARRAY_BUFFER, buf[i][c]); const d = new Uint8Array(64); g.getBufferSubData(g.ARRAY_BUFFER, 0, d); return d.join(); }); abNow = c; if (by[0] !== by[1]) bad = { step: steps, buffer: c, a: by[0].slice(0, 60), b: by[1].slice(0, 60) }; }
      const ea = A.getError(), eb = B.getError(); if (ea !== eb) bad = { step: steps, k, ea, eb };
    }
    return { steps, draws, bad, bufs: buf[0].length, vaos: vao[0].length };
  });
  console.log(JSON.stringify(r));
  assert.equal(r.bad, null, 'no difference: ' + JSON.stringify(r.bad));
  assert.ok(r.draws > 200 && r.steps === 6000, 'compared often: ' + JSON.stringify(r));
});

test('the picture is the same to the pixel, and far fewer calls reach the card', { timeout: 600000 }, async () => {
  const spots = await page.evaluate(() => { const R = realmstead, P = R.player, t = R.towers.filter(t => t.fac && t.tier >= 2).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; return [{ n: 'the start', x: P.x, z: P.z }, { n: 'a town', x: t.x + 14, z: t.z + 10 }]; });
  for (const s of spots) {
    await page.evaluate(s => { const R = realmstead, P = R.player; P.x = s.x; P.z = s.z; P.y = R.groundAt(s.x, s.z) + 0.1; P.vx = P.vz = P.vy = 0; P.hp = 100; R.setTime(Math.floor(R.time) + 0.45); window.__noDraw = true; window.__pump(240, 16.7); P.hp = 100; window.__noDraw = false; window.__pump(3, 16.7); R.keys.KeyW = true; window.__pump(6, 16.7); R.keys.KeyW = false; }, s);
    const r = await page.evaluate(() => { const R = realmstead, G = R.GLT, N = window.__gl, gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, out = {};
      const shot = on => { G.on = on; for (const k in N) N[k] = 0; R.renderer.shadowMap.needsUpdate = true; R.renderer.setRenderTarget(null); R.renderer.render(R.scene, R.camera); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { px, n: { ...N } }; };
      const same = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
      shot(true); const a = shot(true), b = shot(false), c = shot(true), e = shot(false); G.on = true;
      const cols = new Set(); for (let i = 0; i < a.px.length; i += 404) cols.add(a.px[i] >> 3 | (a.px[i + 1] >> 3) << 5 | (a.px[i + 2] >> 3) << 10);
      const calls = n => n.vertexAttribPointer + n.bindBuffer, draws = n => (n.drawElements || 0) + (n.drawElementsInstanced || 0) + (n.drawArrays || 0) + (n.drawArraysInstanced || 0);
      return { diff: [same(a.px, b.px), same(a.px, c.px), same(b.px, e.px)], with: calls(a.n), without: calls(b.n), draws: [draws(a.n), draws(b.n)], colours: cols.size, err: gl.getError() }; });
    console.log(s.n + ' ' + JSON.stringify(r));
    assert.deepEqual(r.diff, [0, 0, 0], s.n + ': the same picture to the pixel');
    assert.ok(r.colours > 60, 'a drawn picture');
    assert.equal(r.draws[0], r.draws[1], 'the same drawings');
    assert.ok(r.with < r.without * 0.2, s.n + ': the repeats are left out: ' + r.with + ' of ' + r.without);
    assert.equal(r.err, 0);
  }
  assert.deepEqual(page.errs, []);
});
