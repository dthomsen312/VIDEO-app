// every home near the start: on its ground floor, can a walker (0.3 m) reach each piece of furniture from the door, and
// do pieces overlap?  URL=<build> node reach.mjs <seed>
import { createRequire } from 'node:module';
const require = createRequire('/home/user/VIDEO-app/realmstead/tests/online/harness.mjs');
const { chromium } = require('playwright');
const URL = process.env.URL, SEED = +(process.argv[2] || 31337);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
p.setDefaultTimeout(0);
await p.addInitScript({ path: '/home/user/VIDEO-app/realmstead/tests/init.js' });
await p.goto(URL, { waitUntil: 'load', timeout: 180000 });
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => window.realmstead && (!realmstead.ART || realmstead.ART.ready))) break; await p.waitForTimeout(500); }
await p.evaluate(S => { document.getElementById('seed').value = S; document.getElementById('start').click(); }, SEED);
for (let i = 0; i < 120; i++) { if (await p.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await p.waitForTimeout(500); }
await p.evaluate(() => { window.__noDraw = true; __pump(3); });
const res = await p.evaluate(() => {
  const R = realmstead, P = R.player, out = [], RAD = 0.3, CS = 0.1;
  let homes = 0, bad = 0, over = 0;
  for (const c of R.cities) if (Math.hypot(c.x - P.x, c.z - P.z) < 2500) for (const h of c.houses) {
    if (h.kind !== 'house') continue; homes++;
    const W = R.houseWalls(h), w = h.w, d = h.d;
    // ground floor: anything whose bottom is under 1 m and top over 0.25 m (or open)
    const ob = W.map((q, i) => ({ i, x: q[0], z: q[1], hw: q[2], hd: q[3], lo: q[4], hi: q[5], fx: q[6] })).filter(q => (q.lo === undefined || q.lo < 1) && (q.hi === undefined || q.hi > 0.25));
    const walls = ob.slice(0, 5).filter(q => q.hw < 0.2 || q.hd < 0.2), furn = ob.filter(q => !(q.hw <= 0.16 || q.hd <= 0.16) || (q.hi !== undefined && q.hi < 2));
    const nx = Math.ceil(w / CS), nz = Math.ceil(d / CS), free = new Uint8Array(nx * nz);
    for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
      const x = -w / 2 + (ix + 0.5) * CS, z = -d / 2 + (iz + 0.5) * CS; let ok = 1;
      for (const q of ob) { const dx = Math.max(0, Math.abs(x - q.x) - q.hw), dz = Math.max(0, Math.abs(z - q.z) - q.hd); if (dx * dx + dz * dz < RAD * RAD) { ok = 0; break; } }
      free[iz * nx + ix] = ok;
    }
    // flood from just inside the door
    const fw = W.filter(q => q[3] < 0.2 && Math.abs(q[1] - (d / 2 - q[3])) < 0.05 && q[4] === undefined).sort((a, b) => a[0] - b[0]);
    let dx0 = 0; if (fw.length >= 2) dx0 = (fw[0][0] + fw[0][2] + fw[1][0] - fw[1][2]) / 2; else if (fw.length === 1) dx0 = fw[0][0] < 0 ? (fw[0][0] + fw[0][2] + w / 2) / 2 : (-w / 2 + fw[0][0] - fw[0][2]) / 2;
    const seen = new Uint8Array(nx * nz), st = [];
    let sx = Math.floor((dx0 + w / 2) / CS), sz = Math.floor((d / 2 - 0.55 + d / 2) / CS);
    let found = false; for (let r = 0; r < 8 && !found; r++) for (let k = -r; k <= r && !found; k++) { const ix = sx + k, iz = sz - r; if (ix >= 0 && ix < nx && iz >= 0 && iz < nz && free[iz * nx + ix]) { sx = ix; sz = iz; found = true; } }
    if (!found) { bad++; out.push({ h: [Math.round(h.x), Math.round(h.z)], fl: h.fl, why: 'door blocked' }); continue; }
    st.push(sz * nx + sx); seen[sz * nx + sx] = 1;
    while (st.length) { const k = st.pop(), ix = k % nx, iz = (k / nx) | 0; for (const [a, bb] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const jx = ix + a, jz = iz + bb; if (jx < 0 || jz < 0 || jx >= nx || jz >= nz) continue; const j = jz * nx + jx; if (!seen[j] && free[j]) { seen[j] = 1; st.push(j); } } }
    let freeN = 0, reachN = 0; for (let k = 0; k < free.length; k++) { freeN += free[k]; reachN += seen[k]; }
    const unreach = [];
    for (const q of ob) { if (q.hw < 0.17 && q.hd > 1) continue; if (q.hd < 0.17 && q.hw > 1) continue;   // walls
      if (Math.abs(q.x) > w / 2 || Math.abs(q.z) > d / 2) continue;   // out in the street (a shop's counter, an outside stair)
      let near = false; for (let iz = 0; iz < nz && !near; iz++) for (let ix = 0; ix < nx && !near; ix++) { if (!seen[iz * nx + ix]) continue; const x = -w / 2 + (ix + 0.5) * CS, z = -d / 2 + (iz + 0.5) * CS, ddx = Math.max(0, Math.abs(x - q.x) - q.hw), ddz = Math.max(0, Math.abs(z - q.z) - q.hd); if (ddx * ddx + ddz * ddz < 0.5 * 0.5) near = true; }
      if (!near) unreach.push([+q.x.toFixed(2), +q.z.toFixed(2), +q.hw.toFixed(2), +q.hd.toFixed(2)]); }
    const ov = [];
    const fo = ob.filter(q => !((q.hw < 0.17 && q.hd > 1) || (q.hd < 0.17 && q.hw > 1)));
    for (let i = 0; i < fo.length; i++) for (let j = i + 1; j < fo.length; j++) { const A = fo[i], B = fo[j]; const ox = A.hw + B.hw - Math.abs(A.x - B.x), oz = A.hd + B.hd - Math.abs(A.z - B.z); if (ox > 0.02 && oz > 0.02) ov.push([[+A.x.toFixed(2), +A.z.toFixed(2)], [+B.x.toFixed(2), +B.z.toFixed(2)], +Math.min(ox, oz).toFixed(2)]); }
    const lost = freeN - reachN;
    if (unreach.length || ov.length || lost > 40) { bad++; if (ov.length) over++; out.push({ h: [Math.round(h.x), Math.round(h.z)], w: +w.toFixed(2), d: +d.toFixed(2), fl: h.fl, rooms: !!h.rooms, shop: h.shop || '', hall: !!h.hall, bench: !!h.bench, unreach, ov, lostM2: +(lost * CS * CS).toFixed(2) }); }
  }
  return { homes, bad, over, out: out.slice(0, 40) };
});
console.log('homes', res.homes, 'with a fault', res.bad, 'with overlaps', res.over);
for (const o of res.out) console.log(JSON.stringify(o));
await b.close();
