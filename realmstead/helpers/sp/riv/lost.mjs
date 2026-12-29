import { openGame, sleep } from '../open.mjs';
import fs from 'node:fs';
const { page, browser } = await openGame(process.argv[2], { seed: 4242 });
const src = fs.readFileSync('/home/user/VIDEO-app/realmstead/tests/play/quays.test.mjs', 'utf8');
const a = src.indexOf('window.__Q'); console.log(src.slice(0, a).split('\n').length);
const r = await page.evaluate(() => { const E = __E, out = []; for (const c of E('CITIES')) { if (!c.rv24) continue; const at = (p, t) => { const v = c.rv24; return [c.x + v.nx * (v.p0 + p) + v.ux * t, c.z + v.nz * (v.p0 + p) + v.uz * t]; };
  const P = []; for (const o of c.outsk) if (o.t === 'quay') for (const [x, d] of o.posts || []) { const z = o.ps * (d - o.w / 2), cs = Math.cos(o.ry), sn = Math.sin(o.ry); P.push([o.x + x * cs + z * sn, o.z - x * sn + z * cs, o]); }
  const lost = []; for (const s of c.chains) for (const e of [s.a, s.b]) { let b = 9, q = null; for (const p of P) { const d = Math.hypot(p[0] - e[0], p[1] - e[2]); if (d < b) { b = d; q = p; } } if (b > 0.2) lost.push({ e: e.map(v => +v.toFixed(2)), b: +b.toFixed(2), o: q && { k: q[2].k, ts: q[2].ts, ps: q[2].ps, L: +q[2].L.toFixed(2), xe: q[2].xe } }); }
  out.push({ x: c.x, n: c.chains.length, posts: P.length, lost, x: P.filter(p => { const o = p[2]; return Math.max(...o.posts.map(q => Math.abs(q[0]))) > o.L / 2 + 0.05; }).map(p => { const o = p[2]; return [o.k, o.ts, o.ps, +o.L.toFixed(2), o.posts.map(q => +q[0].toFixed(2)).join('/')]; }) }); } return out; });
console.log(JSON.stringify(r, null, 1).slice(0, 3000)); await browser.close();
