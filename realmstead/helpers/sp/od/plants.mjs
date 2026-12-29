// triangles of the plants in view by kind and level, at the six places: node plants.mjs <url> [lvl]
import { openGame, sleep } from '../open.mjs';
const [url, lvl = '4', seed = '4242'] = process.argv.slice(2);
const { page, browser } = await openGame(url, { seed: +seed, w: 640, h: 360 });
try {
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => { __pump(1); return !!(__E('CROWD').ok && __E('BEASTS').ready); })) break; await sleep(250); }
  await page.evaluate(([l]) => { const R = realmstead; R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; __E('CAMV').always = true; R.cam.dist = 0.01; R.QUAL.lvl = +l; R.applyQuality(); }, [lvl]);
  const spots = [['start', 0, 0, 2.2], ['meadow', 30, 60, 2.2], ['pines', null, [-1150, 800], 1.6], ['jungle', null, [-450, -150], 1.6], ['river town', null, [-413, -2141], 0], ['river town 2', null, [-401, -2155], 3.1]];
  for (const s of spots) { const r = await page.evaluate(async ([name, a, b, yaw]) => { const R = realmstead, E = __E, P = R.player, wait = ms => new Promise(r => setTimeout(r, ms)); const x = a === null ? b[0] : R.spawn.x + a, z = a === null ? b[1] : R.spawn.z + b;
      R.cam.yaw = yaw; R.cam.pitch = 0.35; const go = () => { P.x = x; P.z = z; P.y = R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02; P.vy = 0; P.peakY = P.y; P.lpx = undefined; }; window.__noDraw = true; for (let i = 0; i < 60; i++) { go(); __pump(12, 16.7); await wait(2); }
      const F = E('FOREST').m, by = {}, lv = [0, 0, 0, 0], nl = [0, 0, 0, 0]; let all = 0, dr = 0; for (const k in F) { const m = F[k]; if (!m.visible || !m.count) continue; const g = m.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3 * m.count; by[k] = [m.count, Math.round(t / 1000)]; all += t; dr++; lv[+k.slice(-1)] += Math.round(t / 1000); nl[+k.slice(-1)] += m.count; }
      const top = Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).slice(0, 14).map(([k, v]) => k + ':' + v.join('x')).join(' '); return { name, draws: dr, k: Math.round(all / 1000), byLevel: lv, n: nl, top }; }, s);
    console.log(JSON.stringify(r)); }
} finally { await browser.close(); }
