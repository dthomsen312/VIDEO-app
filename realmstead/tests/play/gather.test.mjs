// The picture on a laptop's screen (the owner, 28 December, with twenty pictures of their play: signs "you can't read", everything soft and jagged; the reports of that
// play: an Apple laptop of 1600x902 points at 1.8 dots to one, drawn at half and less of that). The game draws a small picture a frame, each a little beside the last, and
// gathers them on a canvas. (edits173) What thirty-two small pictures hold between them is more than was shown: every surface was read from its photograph as coarsely
// as one small picture needs, so stone, tiles and boards were blurred before they were gathered; the canvas had 1.4 dots to a point, which the browser stretched over
// the screen's 1.8; and the gathering worked out for every dot of the canvas what holds for each drawn one alike, a third of a frame there.
// Software drawing, at a third of such a screen; a minute or two each. Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/gather.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify, W = 576, H = 325, DPR = 1.8;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(() => { window.__noDraw = true; __pump(5); const R = realmstead, E = __E, Q = R.QUAL, w = R.weather, rd = R.renderer, gl = rd.getContext(), P = R.player, cloud = R.PAINTU.cloud.value; R.INTRO.on = false; E('CAMV').always = true; R.cam.dist = 0.01; document.getElementById('hud').style.display = 'none';
    Q.block = 1e9; Q.wait = 1e9; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; Object.defineProperty(cloud, 'z', { get: () => 0, set() { }, configurable: true });
    const stand = ([x, z, y, p]) => { P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vx = P.vz = P.vy = 0; P.peakY = P.y; P.lpx = undefined; R.cam.yaw = P.face = y; R.cam.pitch = p; };
    const G = window.__G = { at: null,
      // at a place in first person, everything there made; then n pictures of it with wind, clouds and people held still
      go: (x, z, y, p) => { window.__noDraw = true; G.at = [x, z, y, p]; for (let i = 0; i < 240; i++) { stand(G.at); R.setTime(Math.floor(R.time) + 0.3); __pump(1, 16.7); } },
      run: n => { window.__noDraw = false; const now = performance.now; performance.now = () => 9e4; try { for (let i = 0; i < n; i++) { stand(G.at); __pump(1, 0.001); } } finally { performance.now = now; window.__noDraw = true; } },
      // (the pictures of a size are made as the first one is drawn at it)
      size: l => { Q.lvl = l; Q.easy = Q.slow = Q.chk = 0; R.applyQuality(); if (!G.at) G.at = [P.x, P.z, 0, 0.3]; G.run(1); const PO = R.POST; return { W: PO.W, H: PO.H, gW: PO.gW, gH: PO.gH }; },
      // one picture more, the canvas from a tenth to seven tenths of its height (the street, the walls, no sky), its green
      shot: () => { G.run(1); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, y = Math.floor(h * 0.1), n = Math.floor(h * 0.6), d = new Uint8Array(w * n * 4), g = new Float32Array(w * n); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, d); rd.state.bindFramebuffer && rd.state.bindFramebuffer(gl.FRAMEBUFFER, null); for (let i = 0; i < g.length; i++) g[i] = d[i * 4 + 1]; return { w, h: n, g }; },
      // laid out on the screen's own dots, as the browser stretches a smaller canvas
      stretch: s => { const w = Math.round(innerWidth * devicePixelRatio); if (s.w === w) return s; const h = Math.round(s.h * w / s.w), g = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = Math.max(0, Math.min(s.w - 1.001, (i + 0.5) * s.w / w - 0.5)), y = Math.max(0, Math.min(s.h - 1.001, (j + 0.5) * s.h / h - 0.5)), a = x | 0, b = y | 0, f = x - a, k = y - b, q = b * s.w + a; g[j * w + i] = (s.g[q] * (1 - f) + s.g[q + 1] * f) * (1 - k) + (s.g[q + s.w] * (1 - f) + s.g[q + s.w + 1] * f) * k; } return { w, h, g }; },
      // how much a dot differs from its neighbours (edges) and from the mean of the four round it (fine)
      detail: s => { let e = 0, f = 0, n = 0; const { w, h, g } = s; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i; e += Math.abs(g[q] - g[q + 1]) + Math.abs(g[q] - g[q + w]); f += Math.abs(4 * g[q] - g[q - 1] - g[q + 1] - g[q - w] - g[q + w]); n++; } return { edges: e / n / 2, fine: f / n }; } }; });
});
after(async () => { if (browser) await browser.close(); });
const STREET = [-212.4, 1134.4, -2.35, 0.36], go = (...a) => page.evaluate(a => __G.go(...a), a), size = l => page.evaluate(l => __G.size(l), l), run = async n => { for (; n > 0; n -= 8) await page.evaluate(n => __G.run(n), Math.min(8, n)); };

test('from the fourth size up the canvas has every dot of the screen, and the smaller ones have more than they drew', async () => {
  const out = []; for (let l = 0; l < 7; l++) out.push(await size(l));
  console.log(J(out)); for (let l = 0; l < 4; l++) assert.ok(out[l].gW >= Math.floor(W * DPR) - 1, 'size ' + l + ': ' + J(out[l]));
  for (let l = 4; l < 7; l++) assert.ok(out[l].gW > out[l].W * 1.9 && out[l].gW < out[l - 1].gW, 'size ' + l + ': ' + J(out[l]));
});

test('a street of stone, tiles and paving comes out nearly as fine at the fourth size as in full, and shimmers no more as you turn and walk', { timeout: 500000 }, async () => {
  await go(...STREET); const out = {};
  for (const l of [0, 3]) { const s = await size(l); await run(40); out[l] = { ...s, ...await page.evaluate(() => __G.detail(__G.stretch(__G.shot()))), still: 0, turn: 0, walk: 0 };
    for (const how of ['still', 'turn', 'walk']) out[l][how] = await page.evaluate(how => { const at = __G.at.slice(); let was = null, d = 0, n = 0; for (let i = 0; i < 10; i++) { if (how === 'turn') __G.at[2] += 0.0015; if (how === 'walk') { __G.at[0] += Math.sin(at[2]) * 0.02; __G.at[1] += Math.cos(at[2]) * 0.02; } const s = __G.stretch(__G.shot()); if (was && i > 3) { for (let q = 0; q < s.g.length; q++) d += Math.abs(s.g[q] - was.g[q]); n += s.g.length; } was = s; } __G.at = at; __G.run(4); return +(d / n).toFixed(2); }, how); }
  const k = { edges: +(out[3].edges / out[0].edges).toFixed(3), fine: +(out[3].fine / out[0].fine).toFixed(3) }; console.log(J(k), J(out));
  assert.ok(k.fine > 0.72 && k.edges > 0.8, 'as fine: ' + J(k)); assert.ok(k.fine < 1.15, 'and no grain in it that is not there in full: ' + J(k));
  assert.ok(out[3].turn <= out[0].turn * 1.05 && out[3].walk <= out[0].walk * 1.05, 'no more shimmer in motion than in full: ' + J(out)); assert.ok(out[3].still <= out[0].still + 0.4, 'nor standing: ' + J(out));
});

test('a picture gathered in two passes is much the one gathered in one, on the very same frames, and no more work', { timeout: 500000 }, async () => {
  await size(3); assert.ok(await page.evaluate(() => { try { return !!__E('gatherPass') && !!realmstead.POST.s; } catch (e) { return false; } }), 'there are two');
  const r = await page.evaluate(async () => {
    const R = realmstead, E = __E, P = R.player, rd = R.renderer, gl = rd.getContext(), T = E('THREE'), out = [], PO = R.POST, gp = E('gatherPass'); let A = null; const pump = n => { window.__noDraw = false; for (let i = 0; i < n; i++) __pump(1, 16.7); window.__noDraw = true; };
    const mk = () => new T.WebGLRenderTarget(PO.gW, PO.gH, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: PO.hf, depthBuffer: false, stencilBuffer: false });
    // the old one beside it, with a history of its own
    window.__both = () => { const s = PO.s, h0 = PO.h0, h1 = PO.h1; if (!A) A = [mk(), mk()]; gp(); PO.s = null; PO.h0 = A[0]; PO.h1 = A[1]; gp(); A.reverse(); PO.s = s; PO.h0 = h0; PO.h1 = h1; }; E('gatherPass=()=>window.__both()');
    const T16 = new Float32Array(65536); for (let v = 0; v < 65536; v++) { const e = v >> 10 & 31, f = v & 1023; T16[v] = (v & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + f / 1024) : 2 ** -14 * f / 1024); }
    const read = t => { const a = new Uint16Array(t.width * t.height * 4); rd.setRenderTarget(t); gl.readPixels(0, 0, t.width, t.height, gl.RGBA, gl.HALF_FLOAT, a); rd.setRenderTarget(null); return a; };
    const cmp = () => { const a = read(PO.h0), b = read(A[0]); let e = 0, n = 0, big = 0, al = 0, ea = 0, eb = 0; for (let i = 0; i + 5 < a.length; i += 4) { for (let c = 0; c < 3; c++) { const d = Math.abs(T16[a[i + c]] - T16[b[i + c]]); e += d * d; if (d > 4 / 255) big++; n++; } if (Math.abs(Math.min(1, T16[a[i + 3]]) - Math.min(1, T16[b[i + 3]])) > 0.05) al++; ea += Math.abs(T16[a[i + 1]] - T16[a[i + 5]]); eb += Math.abs(T16[b[i + 1]] - T16[b[i + 5]]); } return { psnr: +(-10 * Math.log10(e / n)).toFixed(1), off: +(big / n * 100).toFixed(3), tag: +(al / (n / 3) * 100).toFixed(3), edges: +(ea / eb).toFixed(4) }; };
    try { const c = R.cities.find(c => c.name === 'Elderfield'), cam = E('CAMV'); for (const [name, x, z, y] of [['wild', R.spawn.x + 30, R.spawn.z + 60, 2.2], ['town', c.x, c.z + 6, 3.1]]) { __G.go(x, z, y, 0.2);
        pump(24); out.push([name, 'still', cmp()]); for (let i = 0; i < 12; i++) { R.cam.yaw += 0.012; pump(1); } out.push([name, 'turning', cmp()]); for (let i = 0; i < 10; i++) { R.cam.yaw += 0.1; pump(1); } out.push([name, 'turning fast', cmp()]);
        R.cam.dist = 6; cam.always = false; R.keys.KeyW = true; pump(24); out.push([name, 'walking, seen', cmp()]); R.keys.KeyW = false; cam.always = true; R.cam.dist = 0.01; } } finally { window.__one = gp; E('gatherPass=window.__one'); }
    const sync = () => { rd.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }, s = PO.s, one = () => { PO.s = null; gp(); PO.s = s; }, tm = f => { sync(); const t = performance.now(); for (let i = 0; i < 8; i++) f(); sync(); return (performance.now() - t) / 8; }, a = [], b = [];
    for (let i = 0; i < 7; i++) { a.push(tm(one)); b.push(tm(gp)); } return { out, ms: [Math.min(...a), Math.min(...b)].map(v => +v.toFixed(1)) }; });
  console.log(J(r.ms)); for (const o of r.out) console.log(J(o));
  // (since edits207 the two passes count what each dot holds and take this frame's dots along an edge: no longer the same picture, but never far from it. How clean its edges are: edges.test.mjs)
  for (const [place, how, q] of r.out) { assert.ok(q.psnr > 37 && q.off < 8 && q.tag < 1.5 && Math.abs(q.edges - 1) < 0.1, place + ', ' + how + ': ' + J(q)); }
  assert.ok(r.ms[1] < r.ms[0], 'more work: ' + J(r.ms));
});

test('no errors', () => { assert.deepEqual(errors, []); });
