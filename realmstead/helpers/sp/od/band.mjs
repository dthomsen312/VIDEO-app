// how bright the thick grass is against the bare land under it, at several places of a meadow: node band.mjs <url> [seed] [lvl]
import { openGame, sleep } from '../open.mjs';
import { readFileSync } from 'node:fs';
const src = readFileSync('/home/user/VIDEO-app/realmstead/tests/play/boot.test.mjs', 'utf8'), BAND = src.match(/const BAND = `([\s\S]*?)`;/)[1];
const [url, seed = '777', lvl = '0'] = process.argv.slice(2);
const { page, browser } = await openGame(url, { seed: +seed, w: 480, h: 270 });
try {
  const sp = await page.evaluate(() => { const R = realmstead, P = R.player, L = []; for (let r = 0; r <= 120 && L.length < 8; r += 40) for (let a = 0; a < 6.28 && L.length < 8; a += r ? 1.05 : 9) { const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (R.featAt && 0) continue; if (R.groundAt(x, z) > 1.5 && !R.cityOf(x, z, 10) && !R.onRoad(x, z, 6)) L.push([x, z]); } return L; });
  const A = [];
  for (const [x, z] of sp) for (const day of [0.25, 0.45]) {
    await page.evaluate(([x, z, l]) => { const R = realmstead, P = R.player; R.QUAL.lvl = +l; R.applyQuality(); P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vy = 0; P.peakY = P.y; P.lpx = undefined; R.cam.yaw = 0.7; window.__noDraw = true; __pump(200, 16.7); const M = R.MDW; for (let i = 0; i < 4000 && M.ptr < M.off.length; i++) __pump(1, 16.7); }, [x, z, lvl]);
    const r = await page.evaluate(`(${BAND})(${day})`); A.push({ x: Math.round(x), z: Math.round(z), day, k: +(r.grass / r.bare).toFixed(3), g: r.grass, b: r.bare }); }
  for (const d of [0.25, 0.45]) { const L = A.filter(q => q.day === d).map(q => q.k), m = L.reduce((a, b) => a + b, 0) / L.length; console.log('day', d, 'mean', m.toFixed(3), 'all', L.join(' ')); }
} finally { await browser.close(); }
