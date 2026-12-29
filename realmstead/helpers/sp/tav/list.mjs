import { openGame } from '../open.mjs';
const url = process.argv[2], seeds = process.argv.slice(3).map(Number);
for (const seed of seeds) {
  const { page, browser } = await openGame(url, { seed, w: 320, h: 180 });
  const L = await page.evaluate(() => { const E = window.__E; try { __townsAll(); } catch (e) {} return E('CITIES').map((c, i) => { const h = c.houses.find(h => h.shop === 'tavern'); return h ? [i, c.kind, c.t ? c.t.tier : null, +h.w.toFixed(2), +h.d.toFixed(2), h.style, h.fl, h.wing ? 'wing' : '', h.zone, h.chim ? 'chim' : '', +h.y.toFixed(1), Math.round(h.x), Math.round(h.z), h.banner ? 'banner' : '', h.flowers ? 'flowers' : '', c.houses.length, c.folk.length] : [i, c.kind, 'none', c.houses.length]; }); });
  console.log(seed); for (const l of L) console.log('  ', l.join(' '));
  await browser.close();
}
