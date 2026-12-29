// the old way of gathering the picture and the new on the very same frames: node same.mjs <url> [lvl] [dpr] [w] [h]
import { openGame, sleep } from '../open.mjs'; import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const [url, lvl = 3, dpr = 1.8, w = 640, h = 360] = process.argv.slice(2).map((v, i) => i ? +v : v);
const { page, browser } = await openGame(url, { seed: 4242, draw: true, w, h, log: true });
const r = await page.evaluate(async ([lvl, dpr]) => {
  const R = realmstead, E = __E, P = R.player, Q = R.QUAL, rd = R.renderer, gl = rd.getContext(), T = E('THREE'), out = [];
  Object.defineProperty(window, 'devicePixelRatio', { get: () => dpr, configurable: true }); Q.lvl = lvl; Q.block = 1e9; Q.wait = 1e9; R.applyQuality(); window.dispatchEvent(new Event('resize')); __pump(2, 16.7);
  const PO = R.POST; const info = { W: PO.W, H: PO.H, gW: PO.gW, gH: PO.gH, s: !!PO.s }; if (!PO.s) return { info };
  let A = null; const mk = () => new T.WebGLRenderTarget(PO.gW, PO.gH, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: PO.hf, depthBuffer: false, stencilBuffer: false });
  // the old one beside it, with a history of its own
  window.__gp = E('gatherPass'); window.__first = true; window.__cmp = null; window.__old = () => { const s = PO.s, h0 = PO.h0, h1 = PO.h1, rs = PO.reset; if (!A || A[0].width !== PO.gW) A = [mk(), mk()];
    window.__gp(); const k = E('fxTAA').uniforms; PO.s = null; PO.h0 = A[0]; PO.h1 = A[1]; window.__gp(); A.reverse(); PO.s = s; PO.h0 = h0; PO.h1 = h1; };
  E('gatherPass=()=>window.__old()');
  const f16 = v => { const s = v & 0x8000 ? -1 : 1, e = v >> 10 & 31, f = v & 1023; return e ? s * 2 ** (e - 15) * (1 + f / 1024) : s * 2 ** -14 * f / 1024; }, T16 = new Float32Array(65536); for (let i = 0; i < 65536; i++) T16[i] = f16(i);
  const read = t => { const a = new Uint16Array(t.width * t.height * 4); rd.setRenderTarget(t); gl.readPixels(0, 0, t.width, t.height, gl.RGBA, gl.HALF_FLOAT, a); rd.setRenderTarget(null); return a; };
  const cmp = () => { const a = read(PO.h0), b = read(A[0]); let e = 0, mx = 0, n = 0, big = 0, al = 0, ea = 0, eb = 0; const W = PO.gW; for (let i = 0; i < a.length; i += 4) { for (let c = 0; c < 3; c++) { const d = Math.abs(T16[a[i + c]] - T16[b[i + c]]); e += d * d; if (d > mx) mx = d; if (d > 4 / 255) big++; n++; } if (Math.abs(T16[a[i + 3]] - T16[b[i + 3]]) > 0.05) al++; if (i + 4 < a.length) { ea += Math.abs(T16[a[i + 1]] - T16[a[i + 5]]); eb += Math.abs(T16[b[i + 1]] - T16[b[i + 5]]); } } return { psnr: +(-10 * Math.log10(e / n)).toFixed(1), max: +(mx * 255).toFixed(0), over4: +(big / n * 100).toFixed(3), tag: +(al / (n / 3) * 100).toFixed(3), edges: +(ea / eb).toFixed(4) }; };
  const c = R.cities.find(c => c.name === 'Elderfield') || R.cities[6]; const go = (x, z, y) => { window.__noDraw = true; P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.1; P.vy = 0; P.peakY = P.y; P.lpx = undefined; R.cam.yaw = y; for (let i = 0; i < 260; i++) __pump(1, 16.7); window.__noDraw = false; };
  E('CAMV').always = true; R.cam.dist = 0.01; const places = [['wild', P.x + 30, P.z + 60, 2.2], ['town', c.x, c.z + 6, 3.1]];
  for (const [name, x, z, y] of places) { go(x, z, y); R.setTime(Math.floor(R.time) + 0.3);
    for (let i = 0; i < 40; i++) __pump(1, 16.7); out.push([name, 'still', cmp()]);
    for (let i = 0; i < 16; i++) { R.cam.yaw += 0.012; __pump(1, 16.7); } out.push([name, 'turning', cmp()]);
    for (let i = 0; i < 16; i++) { R.cam.yaw += 0.1; __pump(1, 16.7); } out.push([name, 'turning fast', cmp()]);
    R.keys.KeyW = true; for (let i = 0; i < 30; i++) __pump(1, 16.7); out.push([name, 'walking', cmp()]); R.keys.KeyW = false;
    R.cam.dist = 6; E('CAMV').always = false; R.keys.KeyW = true; for (let i = 0; i < 40; i++) __pump(1, 16.7); out.push([name, 'walking, seen', cmp()]); R.keys.KeyW = false; E('CAMV').always = true; R.cam.dist = 0.01; }
  // what each costs on this machine
  const sync = () => { rd.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }, tm = f => { sync(); const t = performance.now(); for (let i = 0; i < 12; i++) f(); sync(); return (performance.now() - t) / 12; }; const s = PO.s;
  const old = () => { PO.s = null; window.__gp(); PO.s = s; }, nw = () => window.__gp(); const a = [], b = []; for (let i = 0; i < 5; i++) { a.push(tm(old)); b.push(tm(nw)); } a.sort((x, y) => x - y); b.sort((x, y) => x - y);
  return { info, out, ms: { old: +a[2].toFixed(1), now: +b[2].toFixed(1) } };
}, [lvl, dpr]);
console.log(JSON.stringify(r.info), JSON.stringify(r.ms)); for (const o of r.out || []) console.log(o[0].padEnd(6), o[1].padEnd(14), JSON.stringify(o[2])); await browser.close();
