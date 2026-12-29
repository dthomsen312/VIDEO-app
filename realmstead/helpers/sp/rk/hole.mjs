import { openGame } from '../open.mjs';
const { page, browser } = await openGame(process.argv[2], {}); const X = +process.argv[3], Z = +process.argv[4], A = JSON.parse(process.argv[5] || '[1]');
const r = await page.evaluate(([X, Z, A]) => { const R = realmstead, E = __E, P = R.player; R.INTRO.on = false; const out = []; Object.assign(P, { x: X + 20, z: Z, y: R.groundAt(X + 20, Z), peakY: 1e3, lpx: undefined }); __pump(60);
  let o = null; for (const c of E('chunks').values()) for (const q of c.objs || []) if (E('OBJ')[q.t].col > 0 && Math.hypot(q.x - X, q.z - Z) < 2.5) o = q; if (!o) return 'none'; const g = (x, z) => R.groundAt(x, z), S = E('holdShape')(o);
  out.push({ s: o.s, y: o.y, g: g(o.x, o.z), lo: S.lo, hi: S.hi, R: S.R, bare: S.bare, feat: !!E('featAt')(o.x, o.z), t: E('OBJ')[o.t].n });
  for (const i of A) { const a = i / 12 * 6.2832 + 0.05, D = S.R + 2; let x = o.x + Math.sin(a) * D, z = o.z + Math.cos(a) * D, y = g(x, z), L = []; const ux = -Math.sin(a), uz = -Math.cos(a);
    for (let k = 0; k < D / 0.5; k++) { x += ux * 0.5; z += uz * 0.5; y = g(x, z); const kk = Math.ceil((y + 0.4) * 8 - 1e-6), r = E('holdRing')(S, kk); let q = null, over = null; const an = Math.atan2(z - o.z - (r ? r.z : 0), x - o.x - (r ? r.x : 0)); if (r) { const n = r.q.length / 2, j = Math.floor(((an / 6.283185) % 1 + 1) % 1 * n) % n; q = Math.hypot(r.q[j * 2] - r.x, r.q[j * 2 + 1] - r.z); }
      const top = E('holdTop')(S, x - o.x, z - o.z, 1e9); L.push([+(D - (k + 1) * 0.5).toFixed(1), 'y', +y.toFixed(2), 'ring', r ? +q.toFixed(2) : null, 'mid', r ? [+r.x.toFixed(1), +r.z.toFixed(1)].join() : null, 'd', r ? +Math.hypot(x - o.x - r.x, z - o.z - r.z).toFixed(2) : null, 'top', top > -1e8 ? +(top - y).toFixed(2) : null].join(' ')); }
    out.push({ side: i, L }); }
  return out; }, [X, Z, A]);
console.log(JSON.stringify(r, null, 1).slice(0, 7000)); await browser.close();
