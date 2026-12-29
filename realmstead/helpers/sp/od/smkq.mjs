// the first village's plumes from 400 m with the wind, the weather, the hour and the plumes' own clock held still: node smk.mjs <url>
import { openGame, sleep } from '../open.mjs';
import { readFileSync } from 'node:fs';
const src = readFileSync('/home/user/VIDEO-app/realmstead/tests/play/smoke.test.mjs', 'utf8');
const NEAREST = src.match(/const NEAREST = `([^`]*)`/)[1], LOOK = src.match(/const LOOK = `([\s\S]*?)`;/)[1];
const { page, browser } = await openGame(process.argv[2], { seed: 4242, draw: false, w: 480, h: 270 });
try {
  const r = await page.evaluate(async ([N, L]) => { const R = realmstead, E = __E, P = R.player, S = R.smoke, near = (0, eval)(N), look = (0, eval)('(' + L + ')'), X = R.spawn.x, Z = R.spawn.z, c = near(R, X, Z);
    window.__q = true; window.__noDraw = true; for (let i = 0; i < 60 && !(c.smoke && c.smoke.length); i++) { P.x = c.x + 70; P.z = c.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vy = 0; __pump(20, 16.7); await new Promise(r => setTimeout(r, 5)); } const s = c.smoke.slice().sort((a, b) => Math.hypot(a.x - X, a.z - Z) - Math.hypot(b.x - X, b.z - Z))[0], a0 = Math.atan2(Z - s.z, X - s.x); let at = null;
    for (let k = 0; k < 24 && !at; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.13, x = s.x + Math.cos(a) * 400, z = s.z + Math.sin(a) * 400, g = R.groundAt(x, z); if (g < 1) continue; const ey = Math.max(g, 0) + 30; let open = true; for (let f = 0.03; f < 0.98 && open; f += 0.01) open = R.groundAt(x + (s.x - x) * f, z + (s.z - z) * f) < ey + (s.y + 4 - ey) * f - 2; if (!open) continue; P.x = x; P.z = z; P.y = g + 0.1; at = { x, y: ey, z }; }
    const out = [], still = () => { R.setTime(Math.floor(R.time) + 0.3); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; E('windDir=0.7'); S.U.uT.value = 100; };
    const was = { t: R.time, w: { ...R.weather }, wd: E('windDir'), n: c.smoke.length }; for (let i = 0; i < 40; i++) { still(); __pump(10, 16.7); } const F = R.structs.filter(q => q.flames); for (const q of F) q.firePl = { x: 1e7, y: 0, z: 1e7, s: 0, h: null, k: 1, g: 1, of: q.flames };
    for (const s of c.smoke.slice()) { for (const t of R.cities) if (t.smoke) t.smoke = []; c.smoke = [s]; S.dirty = true; still(); __pump(1); still(); E('smokeTick')(0); if (window.__q) { for (let i = 1; i < S.aP.length; i += 4) S.aP[i] *= 0.25; S.attP.needsUpdate = true; } const r = look([at, { x: s.x, y: s.y, z: s.z }, 8, 16]); out.push([r.k10, r.k20, r.n, S.n, r.mx]); }
    return { was, out, lvl: R.QUAL.lvl }; }, [NEAREST, LOOK]);
  console.log(JSON.stringify(r));
} finally { await browser.close(); }
