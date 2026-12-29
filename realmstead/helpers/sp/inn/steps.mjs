import { openGame } from '/tmp/claude-0/s/077322899320/scratchpad/open.mjs';
const [url, ...seeds] = process.argv.slice(2);
for (const seed of seeds) {
  const { page, browser } = await openGame(url, { seed: +seed });
  const r = await page.evaluate(() => {
    const E = __E, R = realmstead; let k = 0; while (E('roadQueue').length && k++ < 4000) E('processRoads')(50); E('innScan')();
    const out = []; for (const n of E('INNS')) { const V = k => E('hash2')(Math.round(n.x * 3), Math.round(n.z * 3), k), W = 8.35 + 0.4 * V(1), D = 9.15 + 0.4 * V(2), dx = W / 2 - 1.1, FT = 0.13, at = (a, b) => { const p = E('rotL')(n.x, n.z, n.face, a, b); return R.groundAt(p[0], p[1]) - n.y; };
      let hi = -9; for (let a = -W / 2 + 0.2; a <= W / 2 - 0.19; a += 0.4) for (let b = -D / 2 + 0.2; b <= D / 2 - 0.19; b += 0.4) hi = Math.max(hi, at(a, b));
      const hy = Math.min(Math.max(at(0, 0), hi - FT + 0.03), at(dx, D / 2 + 0.4) + 2.4), top = hy + FT; let a = D / 2 + 0.115 + 0.55, j = 0; while (j < 20) { const y = top - (j + 1) * 0.19; if (y < at(dx, a + 0.15) + 0.05) break; j++; a += 0.29; }
      const side = s => { let x = dx + s * 0.92, j = 0; while (j < 20) { const y = top - (j + 1) * 0.19; if (y < at(x + s * 0.15, D / 2 + 0.87) + 0.05) break; j++; x += s * 0.29; } return [j, +x.toFixed(1)]; };
      const Y = []; for (let x = 7; x <= 11.81; x += 0.4) for (let z = -3.6; z <= 0.3; z += 0.4) Y.push(at(x, z)); const cx = [7, 9.4, 11.8].map(x => (at(x, 0.2) - at(x, -3.6)).toFixed(2));
      out.push([n.name.slice(4).padEnd(20), 'straight ' + j + ' to z ' + a.toFixed(1), 'left ' + side(-1), 'right ' + side(1), 'stable ' + Math.min(...Y).toFixed(2) + '..' + Math.max(...Y).toFixed(2), 'front-back ' + cx, 'house y ' + hy.toFixed(2), 'trough ' + at(6.6, 1).toFixed(2) + ' ' + at(6.6, 3).toFixed(2)].join(' | ')); }
    return out; });
  console.log('seed ' + seed + '\n' + r.join('\n')); await browser.close();
}
