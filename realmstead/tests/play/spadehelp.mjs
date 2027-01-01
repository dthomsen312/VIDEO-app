// The hands of a player who shapes the land, on top of ownhelp.mjs (`window.__S`): a tool in hand, a press of either mouse button, a stroke at a place, open meadow
// to dig in, how steep and how much earth lies there. Used by toolwork.test.mjs here and online.
export const MORE = () => {
  const S = __S, E = __E, R = realmstead, P = new Proxy({}, { get: (_, k) => R.player[k], set: (_, k, v) => { R.player[k] = v; return true; } });   // (whoever plays now: a world loaded makes a new one)
  S.tool = k => { E('inv')[k] = Math.max(1, E('inv')[k] || 0); P.build = null; P.sel = E('TOOLS').indexOf(k); };
  S.bag = () => { const I = E('inv'), o = {}; for (const k of E('RES')) if (I[k]) o[k] = I[k]; return o; };
  S.more = (a, b) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = Math.round(((b[k] || 0) - (a[k] || 0)) * 100) / 100; if (d) o[k] = d; } return o; };
  S.calm = () => { for (const m of E('mobs')) if (!m.dead && m.fac !== P.fac && Math.hypot(m.x - P.x, m.z - P.z) < 90 && (E('beast')(m) || !m.fac || E('hostileToPlayer')(m.fac, m))) m.dead = true; };
  // the right mouse button, as the game hears it, held for so many frames
  S.right = (n = 2) => { const c = E('cvs'), e = t => new MouseEvent(t, { button: 2, buttons: 2, bubbles: true, cancelable: true }); E('LOOKM').free = true; E('LOOKM').out = false; c.dispatchEvent(e('mousedown')); __pump(n, 16.7); window.dispatchEvent(e('mouseup')); __pump(1, 16.7); };
  S.left = (n = 2) => { const c = E('cvs'), e = t => new MouseEvent(t, { button: 0, buttons: 1, bubbles: true, cancelable: true }); E('LOOKM').free = true; E('LOOKM').out = false; c.dispatchEvent(e('mousedown')); __pump(n, 16.7); window.dispatchEvent(e('mouseup')); __pump(1, 16.7); };
  // a stroke at a place: stand `d` metres south of it, look at it, one press of that button
  S.at = (x, z, d = 2.6, a = 0) => { const y0 = P.y; S.put(x + Math.sin(a) * d, z + Math.cos(a) * d); S.look(x, z); __pump(3, 16.7); };
  S.stroke = b => { P.cd = 0; (b ? S.right : S.left)(2); };
  // the land as it was when the check began
  S.keep = () => { S.land0 = new Map(E('terra')); }; S.back = () => { const M = E('terra'); M.clear(); for (const [k, v] of S.land0) M.set(k, v); E('hcache').clear(); };
  // open flat meadow in your own land or nobody's: no slope, road, town, building, cave or trunk within r metres
  S.open = (n, r = 9, gap = 26, from = 40) => { const s = window.__fire, out = [], gA = R.groundAt; for (let d = from; d < 700 && out.length < n; d += 5) for (let a = 0; a < 40 && out.length < n; a++) { const x = s.x + Math.cos(a / 40 * 6.283 + d) * d, z = s.z + Math.sin(a / 40 * 6.283 + d) * d, g = gA(x, z); if (g < 4 || g > 30 || out.some(p => Math.hypot(p.x - x, p.z - z) < gap)) continue; let ok = true; for (let u = -r; u <= r && ok; u += 1.5) for (let v = -r; v <= r && ok; v += 1.5) if (R.slopeAt(x + u, z + v) > 0.13 || R.featAt(x + u, z + v) || R.onRoad(x + u, z + v, 3) || gA(x + u, z + v) < 3.5) ok = false; const o = E('ownerAt')(x, z); if (!ok || R.cityOf(x, z, 20) || o && o !== P.fac || R.structs.some(q => Math.hypot(q.x - x, q.z - z) < 24) || R.objsNear(x, z, r).some(q => q.alive && E('OBJ')[q.t].col > 0)) continue; out.push({ x, z, h: gA(x, z) }); } return out; };
  // the steepest step between neighbouring points of the land round a place, and the steepest ground met there
  S.steep = (x, z, r) => { const g = E('gridH'); let m = 0, s = 0; for (let i = Math.floor((x - r) / 2); i <= (x + r) / 2; i++) for (let j = Math.floor((z - r) / 2); j <= (z + r) / 2; j++) { const h = g(i, j); m = Math.max(m, Math.abs(g(i + 1, j) - h) / 2, Math.abs(g(i, j + 1) - h) / 2, Math.abs(g(i + 1, j + 1) - h) / 2.83, Math.abs(g(i + 1, j - 1) - h) / 2.83); } for (let u = -r; u <= r; u += 0.5) for (let v = -r; v <= r; v += 0.5) s = Math.max(s, R.slopeAt(x + u, z + v)); return [+m.toFixed(3), +s.toFixed(3)]; };
  // how much earth lies there more or less than when `land0` was kept (cubic metres), the deepest and the highest
  S.vol = (x, z, r) => { const g = E('gridH'), T = E('terra'), gk = E('gk'); let v = 0, lo = 0, hi = 0; for (let i = Math.floor((x - r) / 2); i <= (x + r) / 2; i++) for (let j = Math.floor((z - r) / 2); j <= (z + r) / 2; j++) { const k = gk(i, j), d = (T.get(k) || 0) - (S.land0.get(k) || 0); v += d * 4; lo = Math.min(lo, d); hi = Math.max(hi, d); } return { v: +v.toFixed(2), lo: +lo.toFixed(2), hi: +hi.toFixed(2) }; };
  S.walk = (yaw, secs) => { const y0 = P.y; let top = P.y; R.keys.KeyW = true; for (let i = 0; i < secs * 30; i++) { R.cam.yaw = yaw; R.step(1, 1 / 30); top = Math.max(top, P.y); } R.keys.KeyW = false; return { y: +(P.y - y0).toFixed(2), top: +(top - y0).toFixed(2) }; };
  S.says = () => E('floats').map(f => f.t);
  // the ring where the next stroke goes: how high it lies over the ground round its way, the least and the most (null: none to be seen)
  S.ring = () => { __pump(2, 16.7); const T = E('THREE'), m = [E('digRing'), E('typeof MOU==="undefined"?null:MOU').rm].find(m => m && m.visible); if (!m) return null; m.updateMatrixWorld(true); const a = m.geometry.attributes.position, v = new T.Vector3(); let lo = 99, hi = -99; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); const d = v.y - R.groundAt(v.x, v.z); lo = Math.min(lo, d); hi = Math.max(hi, d); } return [+lo.toFixed(3), +hi.toFixed(3)]; };
};
