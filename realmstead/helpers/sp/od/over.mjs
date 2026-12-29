// how many times each dot of the picture is worked out in a town: node over.mjs <url> [river|big|town index] [t]
import { openGame, sleep } from '../open.mjs';
import { chromium } from '/home/user/VIDEO-app/realmstead/tests/online/harness.mjs';
const [url, town = 'river', tm = '0.25', seed = '4242'] = process.argv.slice(2);
// every shader's colour is replaced by a one in the channel of its kind; every draw adds up
const patch = () => {
  const G = WebGL2RenderingContext.prototype, ss = G.shaderSource; window.__cnt = false;
  G.shaderSource = function (sh, src) {
    if (this.getShaderParameter(sh, this.SHADER_TYPE) === this.FRAGMENT_SHADER && src.includes('pc_fragColor')) {
      const ch = src.includes('uCutN') ? 'vec4(1.0,0.0,0.0,0.0)' : src.includes('vGrow') || src.includes('uPave') || src.includes('vPave') ? 'vec4(0.0,1.0,0.0,0.0)' : src.includes('isLeaf()') ? 'vec4(0.0,0.0,1.0,0.0)' : 'vec4(0.0,0.0,0.0,1.0)';
      const post = src.includes('uniform sampler2D tDn0') || src.includes('pVP') || /varying vec2 vUv;\s*void main/.test(src) || src.includes('texture2D(t,vUv');
      if (!post) { const i = src.lastIndexOf('}'); src = src.slice(0, i) + '\npc_fragColor=' + ch + ';\n' + src.slice(i); }
    }
    return ss.call(this, sh, src); };
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = G[k]; G[k] = function (...a) { if (window.__cnt) { this.enable(this.BLEND); this.blendEquation(this.FUNC_ADD); this.blendFunc(this.ONE, this.ONE); } return o.apply(this, a); }; }
  const cc = G.clearColor; G.clearColor = function (r, g, b, a) { return window.__cnt ? cc.call(this, 0, 0, 0, 0) : cc.call(this, r, g, b, a); };
};
const { page, browser } = await openGame(url, { seed: +seed, w: 480, h: 270, init: patch });
try {
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => { __pump(1); return !!(__E('CROWD').ok && __E('BEASTS').ready); })) break; await sleep(250); }
  const info = await page.evaluate(async ([town, tm]) => { const R = realmstead, P = R.player, E = __E, wait = ms => new Promise(r => setTimeout(r, ms)); R.setTime(Math.floor(R.time) + tm); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0;
    const T = R.cities.slice(), c = town === 'big' ? T.sort((a, b) => b.houses.length - a.houses.length)[0] : town === 'river' ? T[6] : T[+town];
    window.__c = c; E('CAMV').always = true; R.cam.dist = 0.01; const L = (c.nodes || []).filter(n => Math.hypot(n.x - c.x, n.z - c.z) < 60).map(n => [n.x, n.z]); window.__L = L;
    const go = (x, z) => { P.x = x; P.z = z; P.y = R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02; P.vy = 0; P.peakY = P.y; P.lpx = undefined; }; window.__go = go; go(L[0][0], L[0][1]);
    for (let i = 0; i < 60; i++) { __pump(20, 16.7); go(L[0][0], L[0][1]); await wait(4); } return { kind: c.kind, houses: c.houses.length, nodes: L.length, mobs: R.mobs.length }; }, [town, +tm]);
  console.log(JSON.stringify(info));
  await page.evaluate(() => { window.__noDraw = false; __E('prewarm')(); __pump(40, 16.7); });
  const out = await page.evaluate(async () => { const R = realmstead, E = __E, P = R.player, rd = R.renderer, gl = rd.getContext(), POST = R.POST, res = [], wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 6; k++) { const n = __L[Math.floor(k * __L.length / 6)]; R.cam.yaw = k * 1.05; R.cam.pitch = 0.35; window.__noDraw = false; for (let i = 0; i < 14; i++) { __go(n[0], n[1]); __pump(2, 16.7); await wait(2); }
      window.__cnt = true; E('pplLodTick')(); E('wallCull')(); rd.setRenderTarget(POST.rt); rd.render(R.scene, R.camera); const W = POST.W, H = POST.H, B = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, B); window.__cnt = false;
      const s = [0, 0, 0, 0]; let bare = 0; for (let i = 0; i < B.length; i += 4) { let t = 0; for (let j = 0; j < 4; j++) { s[j] += B[i + j]; t += B[i + j]; } if (t < 0.5) bare++; } const N = W * H;
      res.push({ at: [Math.round(n[0]), Math.round(n[1])], W, H, city: +(s[0] / N).toFixed(2), land: +(s[1] / N).toFixed(2), plants: +(s[2] / N).toFixed(2), rest: +(s[3] / N).toFixed(2), all: +((s[0] + s[1] + s[2] + s[3]) / N).toFixed(2), bare: +(bare / N).toFixed(2), dc: rd.info.render.calls, tri: rd.info.render.triangles }); }
    return res; });
  for (const o of out) console.log(JSON.stringify(o));
} finally { await browser.close(); }
