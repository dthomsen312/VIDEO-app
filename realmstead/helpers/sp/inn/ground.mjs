import { openGame } from '/tmp/claude-0/s/077322899320/scratchpad/open.mjs';
const [url, ...seeds] = process.argv.slice(2);
for (const seed of seeds) {
  const { page, browser } = await openGame(url, { seed: +seed });
  const r = await page.evaluate(() => {
    const E = __E, R = realmstead; let k = 0; while (E('roadQueue').length && k++ < 4000) E('processRoads')(50); E('innScan')();
    const out = []; for (const n of E('INNS')) { const W = 8.6, D = 9.35, dx = W / 2 - 1.1, dw = 1.35, FT = 0.13, at = (a, b) => { const p = E('rotL')(n.x, n.z, n.face, a, b); return R.groundAt(p[0], p[1]) - n.y; };
      let hi = -9, lo = 9; for (let a = -W / 2 + 0.2; a <= W / 2 - 0.19; a += 0.4) for (let b = -D / 2 + 0.2; b <= D / 2 - 0.19; b += 0.4) { const v = at(a, b); hi = Math.max(hi, v); lo = Math.min(lo, v); }
      const hy = Math.min(Math.max(at(0, 0), hi - FT + 0.03), at(dx, D / 2 + 0.4) + 2.4), hs = 0.92; let a = D / 2 + 0.115 + 0.55, j = 0; const top = hy + FT; while (j < 13) { j++; const y = top - j * 0.19; if (y < at(dx, a + 0.15) + 0.05) break; a += 0.29; }
      const S = [[7, 0.2], [11.8, 0.2], [7, -3.6], [11.8, -3.6], [9.4, -1.7], [9.6, 1.6]].map(([x, z]) => +at(x, z).toFixed(2)); let road = 0; for (let z = 3; z < 14; z += 0.25) { const p = E('rotL')(n.x, n.z, n.face, 0, z); if (R.onRoad(p[0], p[1], 0)) { road = z; break; } } let rd2 = 0; for (let z = 3; z < 14; z += 0.25) { const p = E('rotL')(n.x, n.z, n.face, dx, z); if (R.onRoad(p[0], p[1], 0)) { rd2 = z; break; } }
      out.push(n.name.padEnd(24) + ' lo ' + lo.toFixed(2) + ' hi ' + hi.toFixed(2) + ' floor ' + (hy + FT).toFixed(2) + ' high side ' + (hy + FT - lo).toFixed(2) + ' steps ' + (j - 1) + ' end z ' + a.toFixed(2) + ' road at ' + road + '/' + rd2 + ' stable ' + S.join(' ') + ' left ' + [[-5.4, 3], [-5.4, -3], [-5.4, 0]].map(([x, z]) => at(x, z).toFixed(2)).join(' ')); }
    return out; });
  console.log('seed ' + seed + '\n' + r.join('\n')); await browser.close();
}
