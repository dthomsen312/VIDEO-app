// what a dot costs in the wild and in a town: how many times each kind of thing is worked out for a dot, thrown-away ones counted too: node wild.mjs <url> [t]
import { openGame, sleep } from '../open.mjs';
const [url, tm = '0.25', seed = '4242'] = process.argv.slice(2);
const patch = () => {
  const G = WebGL2RenderingContext.prototype, ss = G.shaderSource; window.__cnt = false;
  G.shaderSource = function (sh, src) {
    if (this.getShaderParameter(sh, this.SHADER_TYPE) === this.FRAGMENT_SHADER && src.includes('pc_fragColor')) {
      const post = src.includes('uniform sampler2D tDn0') || src.includes('pVP') || /varying vec2 vUv;\s*void main/.test(src) || src.includes('texture2D(t,vUv');
      if (!post) { const i = src.lastIndexOf('}'); src = src.slice(0, i) + '\nif(uKind.x+uKind.y+uKind.z+uKind.w>0.0) pc_fragColor=uKind;\n' + src.slice(i); src = src.replace(/\bdiscard;/g, '{ if(uNoD<0.5) discard; }').replace('out highp vec4 pc_fragColor;', 'out highp vec4 pc_fragColor; uniform highp vec4 uKind; uniform highp float uNoD;'); }
    }
    sh.__src = src; return ss.call(this, sh, src); };
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = G[k]; G[k] = function (...a) { if (window.__cnt) { this.enable(this.BLEND); this.blendEquation(this.FUNC_ADD); this.blendFunc(this.ONE, this.ONE); if (window.__cnt === 2) { this.depthMask(false); this.depthFunc(this.LEQUAL); this.enable(this.DEPTH_TEST); } } return o.apply(this, a); }; }
  const cc = G.clearColor; G.clearColor = function (r, g, b, a) { return window.__cnt ? cc.call(this, 0, 0, 0, 0) : cc.call(this, r, g, b, a); };
  const cl = G.clear; G.clear = function (m) { return cl.call(this, window.__cnt === 2 ? m & ~this.DEPTH_BUFFER_BIT : m); };
};
const { page, browser } = await openGame(url, { seed: +seed, w: 480, h: 270, init: patch });
try {
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => { __pump(1); return !!(__E('CROWD').ok && __E('BEASTS').ready); })) break; await sleep(250); }
  await page.evaluate(([tm]) => { const R = realmstead; R.setTime(Math.floor(R.time) + tm); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; __E('CAMV').always = true; R.cam.dist = 0.01; window.__noDraw = false; __E('prewarm')(); __pump(10, 16.7);
    window.__kind = () => { const rd = R.renderer, gl = rd.getContext(), K = {}; for (const p of rd.info.programs) { const n = (p.name || '') + ' ' + (p.cacheKey || '').slice(0, 4000), src = p.fragmentShader.__src || ''; const k = src.includes('uCutN') ? 0 : /isLeaf\(\)/.test(src) ? 2 : /vGrow|vPave/.test(src) ? 1 : 3; K[p.id] = k; } return K; };
    window.__set = (nd, on, map) => { const rd = R.renderer, gl = rd.getContext(), cur = gl.getParameter(gl.CURRENT_PROGRAM); for (const p of rd.info.programs) { const u = gl.getUniformLocation(p.program, 'uKind'); if (!u) continue; gl.useProgram(p.program); const v = [0, 0, 0, 0]; if (on) v[map(p)] = 1; gl.uniform4f(u, ...v); gl.uniform1f(gl.getUniformLocation(p.program, 'uNoD'), nd); } gl.useProgram(cur); }; }, [+tm]);
  const spots = [['start', 0, 0, 2.2], ['meadow', 30, 60, 2.2], ['pines', null, [-1150, 800], 1.6], ['jungle', null, [-450, -150], 1.6], ['river town', null, [-413, -2141], 0], ['river town 2', null, [-401, -2155], 3.1]];
  for (const s of spots) { const r = await page.evaluate(async ([name, a, b, yaw]) => { const R = realmstead, E = __E, P = R.player, rd = R.renderer, gl = rd.getContext(), POST = R.POST, wait = ms => new Promise(r => setTimeout(r, ms)); const x = a === null ? b[0] : R.spawn.x + a, z = a === null ? b[1] : R.spawn.z + b;
      R.cam.yaw = yaw; R.cam.pitch = 0.35; const go = () => { P.x = x; P.z = z; P.y = R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02; P.vy = 0; P.peakY = P.y; P.lpx = undefined; }; window.__noDraw = true; for (let i = 0; i < 60; i++) { go(); __pump(12, 16.7); await wait(2); } window.__noDraw = false; for (let i = 0; i < 16; i++) { go(); __pump(2, 16.7); await wait(2); }
      const K = {}, src = {}; const names = ['town', 'land', 'trees', 'grass', 'sky', 'farland', 'water', 'rest']; const kindOf = p => { if (src[p.id] !== undefined) return src[p.id]; const t = p.fragmentShader.__src || ''; return src[p.id] = t.includes('uCutN') ? 0 : /vGrow|vPave|pave/.test(t) ? 1 : /isLeaf\(\)/.test(t) ? 2 : /t\.a<0\.42/.test(t) ? 3 : /moonDir/.test(t) ? 4 : /farland|uFar/i.test(t) ? 5 : /ssr/.test(t) ? 6 : 7; };
      const W = POST.W, H = POST.H, N = W * H, tot = {}, inv = {}; const read = (set) => { const B = new Float32Array(N * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, B); const s = [0, 0, 0, 0]; for (let i = 0; i < B.length; i++) s[i & 3] += B[i]; for (let j = 0; j < 4; j++) if (set[j] !== undefined) K[names[set[j]]] = (K[names[set[j]]] || 0); return s.map(v => +(v / N).toFixed(2)); };
      E('pplLodTick')(); E('wallCull')();
      const out = {}; for (const set of [[0, 1, 2, 3], [4, 5, 6, 7]]) { for (const mode of [1, 2]) { __set(mode === 2 ? 1 : 0, true, p => { const i = set.indexOf(kindOf(p)); return i < 0 ? 3 : i; });
          // a kind outside this set adds nothing: count it in no channel
          { const cur = gl.getParameter(gl.CURRENT_PROGRAM); for (const p of rd.info.programs) { if (set.includes(kindOf(p))) continue; const u = gl.getUniformLocation(p.program, 'uKind'); if (!u) continue; gl.useProgram(p.program); gl.uniform4f(u, 1e-6, 0, 0, 0); } gl.useProgram(cur); }
          window.__cnt = mode; rd.setRenderTarget(POST.rt); rd.render(R.scene, R.camera); const s = read(set); set.forEach((k, j) => { const o = out[names[k]] || (out[names[k]] = []); o.push(s[j]); }); window.__cnt = false; rd.setRenderTarget(null); rd.state.reset(); } }
      __set(0, false, () => 0); rd.setRenderTarget(null); rd.state.reset(); return { name, dc: rd.info.render.calls, tri: rd.info.render.triangles, out }; }, s);
    console.log(r.name, 'draws', r.dc, 'triangles', r.tri, '| kind: [drawn in order, all before the last seen]', Object.entries(r.out).filter(([k, v]) => v[0] + v[1] > 0.005).map(([k, v]) => k + ' ' + v.join('/')).join(', ')); }
} finally { await browser.close(); }
