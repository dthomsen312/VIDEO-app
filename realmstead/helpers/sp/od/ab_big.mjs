// time of the main scene (and of the whole picture) at eight places, first person, noon: node ab.mjs <url> [lvl] [shots dir]
import { openGame, sleep } from '../open.mjs';
import { writeFileSync } from 'node:fs';
const [url, lvl = '4', dir = ''] = process.argv.slice(2);
const { page, browser } = await openGame(url, { seed: 4242, w: 1280, h: 720 });
try {
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => { __pump(1); return !!(__E('CROWD').ok && __E('BEASTS').ready); })) break; await sleep(250); }
  await page.evaluate(([l]) => { const R = realmstead; __E('CAMV').always = true; R.cam.dist = 0.01; window.__lv = +l; }, [lvl]);
  const spots = [['start', 0, 0, 2.2], ['meadow', 30, 60, 2.2], ['pines', null, [-1150, 800], 1.6], ['jungle', null, [-450, -150], 1.6], ['river town', null, [-413, -2141], 0], ['river town 2', null, [-401, -2155], 3.1], ['capital', null, [-212.4, 1134.4], -2.35], ['peak', null, [-74, -1176], 0.79]];
  for (const s of spots) { const r = await page.evaluate(async ([name, a, b, yaw]) => { const R = realmstead, E = __E, P = R.player, rd = R.renderer, gl = rd.getContext(), wait = ms => new Promise(r => setTimeout(r, ms)); const x = a === null ? b[0] : R.spawn.x + a, z = a === null ? b[1] : R.spawn.z + b;
      R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; R.QUAL.lvl = window.__lv; R.QUAL.easy = R.QUAL.slow = R.QUAL.chk = 0; R.applyQuality();
      R.cam.yaw = yaw; R.cam.pitch = 0.2; const go = () => { P.x = x; P.z = z; P.y = R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02; P.vy = 0; P.peakY = P.y; P.lpx = undefined; }; window.__noDraw = true; for (let i = 0; i < 60; i++) { go(); __pump(12, 16.7); await wait(2); }
      window.__noDraw = false; go(); __pump(2, 16.7); window.__noDraw = true; E('pplLodTick')(); E('wallCull')(); const PO = E('POST'), px = new Float32Array(4), T = [], W = []; const by = new Uint8Array(4);
      for (let i = 0; i < 4; i++) { const t = performance.now(); rd.setRenderTarget(PO.rt); rd.render(R.scene, R.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, px); T.push(performance.now() - t); }
      window.__noDraw = false; for (let i = 0; i < 4; i++) { const t = performance.now(); R.renderFrame(1, 0); rd.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, by); W.push(performance.now() - t); } window.__noDraw = true; T.sort((a, b) => a - b); W.sort((a, b) => a - b);
      return { name, lvl: R.QUAL.lvl, scene: Math.round((T[0] + T[1]) / 2), picture: Math.round((W[0] + W[1]) / 2), dots: PO.W * PO.H, tri: Math.round(PO.tri / 1000), dc: PO.dc }; }, s);
    console.log(JSON.stringify(r)); }
} finally { await browser.close(); }
