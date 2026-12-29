// the scene's shaders as they are sent to the card: node dump.mjs <url> <dir>
import { openGame, sleep } from '../open.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const [url, dir] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const patch = () => { const G = WebGL2RenderingContext.prototype, ss = G.shaderSource; G.shaderSource = function (sh, src) { sh.__src = src; return ss.call(this, sh, src); }; };
const { page, browser } = await openGame(url, { seed: 4242, w: 320, h: 180, init: patch });
try { for (let i = 0; i < 240; i++) { if (await page.evaluate(() => { __pump(1); return !!(__E('CROWD').ok && __E('BEASTS').ready); })) break; await sleep(250); }
  await page.evaluate(() => { window.__noDraw = false; __E('prewarm')(); __pump(6, 16.7); });
  const L = await page.evaluate(() => realmstead.renderer.info.programs.map(p => ({ id: p.id, name: p.name, key: (p.cacheKey || '').slice(-160), v: p.vertexShader.__src, f: p.fragmentShader.__src })));
  for (const p of L) { writeFileSync(`${dir}/${p.id}.vert`, p.v || ''); writeFileSync(`${dir}/${p.id}.frag`, p.f || ''); console.log(p.id, (p.v || '').length, (p.f || '').length, p.name, p.key.replace(/\n/g, ' ').slice(-110)); }
} finally { await browser.close(); }
