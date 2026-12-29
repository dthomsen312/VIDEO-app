import { openGame, sleep } from '../open.mjs';
import fs from 'node:fs';
const url = process.argv[2] || 'http://127.0.0.1:8605/', out = process.argv[3] || '/tmp/claude-0/s/077322899320/scratchpad/riv/plan.json';
const { page, browser } = await openGame(url, { seed: 4242 });
const r = await page.evaluate(() => {
  const R = realmstead, res = [];
  R.cities.forEach((c, ci) => { if (!c.rv24) return; const v = c.rv24, o = { ci, kind: c.kind, x: c.x, z: c.z, h: c.h, R: c.R, v, outsk: c.outsk.filter(q => ['quay', 'bridge', 'wgate'].includes(q.t)).map(q => { const o = {}; for (const k in q) if (typeof q[k] !== 'object') o[k] = q[k]; return o; }), segs: c.segs.map(s => ({ x: s.x, z: s.z, ry: s.ry, len: s.len, y: s.y, top: s.top })), towers: c.wtowers.map(t => ({ x: t.x, z: t.z, r: t.r, y: t.y })), ramps: (c.ramps || []).map(q => ({ x: q.x, z: q.z, rot: q.rot, hx: q.hx, hz: q.hz, y0: q.y0, y1: q.y1, qs: q.qs, deck: q.deck, ws: q.ws })), nodes: c.nodes.map(n => ({ x: n.x, z: n.z })), houses: c.houses.map(h => ({ x: h.x, z: h.z, ry: h.ry, w: h.w, d: h.d })), streets: (c.streets || c.st || []).map(s => ({ k: s.k, w: s.w, p: s.p })), H: [] };
    for (let i = -(c.R + 14); i <= c.R + 14; i += 1) { const row = []; for (let j = -(c.R + 14); j <= c.R + 14; j += 1) row.push(+R.groundAt(c.x + j, c.z + i).toFixed(2)); o.H.push(row); }
    res.push(o); });
  return { res, keys: Object.keys(R.cities[6]) };
});
fs.writeFileSync(out, JSON.stringify(r)); console.log(r.keys.join(' ')); for (const c of r.res) console.log(c.ci, c.kind, c.x, c.z, 'h', c.h, 'R', c.R, JSON.stringify(c.v), c.outsk.length, c.streets.length, JSON.stringify(c.outsk.filter(o => o.t !== 'quay')), JSON.stringify(c.outsk.filter(o => o.st)));
await browser.close();
