// What people hold and wear (the owner, 27 December, with pictures: "a lot of these things look very fake and plastic", and
// "the way the crown sits on the king's head. It just feels off"). The crown was a flat yellow hoop with hair standing through
// it, the sword a plank held crosswise, axes and picks had the cobblestone picture on their heads, helms were bowls with a
// plate hanging behind, a spear ran through its bearer's forearm, the fairest faces burnt out white and the neck ended above
// the collar. Now they are made to measure: metal that shines as metal, edges that lead the blow, a crown that fits.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/arms.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 800, height: 450 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(500); }
  await page.evaluate(async () => { const R = realmstead, E = __E; window.__noDraw = true; __pump(20, 16.7); R.INTRO.on = false;
    const V = (x, y, z) => new THREE.Vector3(x, y, z), wait = ms => new Promise(ok => setTimeout(ok, ms));
    const A = window.__A = { wait, V,
      fine: () => { R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 5; w.amt = 0; },
      // a shape's corners as [x,y,z,…], moved by a matrix
      pts: (g, M) => { const P = g.attributes.position, o = [], v = V(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (M) v.applyMatrix4(M); o.push(v.x, v.y, v.z); } return o; },
      tris: g => (g.index ? g.index.count : g.attributes.position.count) / 3,
      surfs: g => { const s = g.attributes.surf, o = {}; if (s) for (let i = 0; i < s.count; i++) { const k = s.getX(i).toFixed(2); o[k] = (o[k] || 0) + 1; } return o; },
      // where a line from `o` along `d` first meets a shape (and last), or null
      ray: (P, o, d) => { let near = 1e9, far = -1; const e1 = V(), e2 = V(), p = V(), t = V(), q = V(), a = V(), b = V(), c = V();
        for (let i = 0; i < P.length; i += 9) { a.fromArray(P, i); b.fromArray(P, i + 3); c.fromArray(P, i + 6); e1.subVectors(b, a); e2.subVectors(c, a); p.crossVectors(d, e2); const det = e1.dot(p); if (Math.abs(det) < 1e-12) continue;
          t.subVectors(o, a); const u = t.dot(p) / det; if (u < -1e-6 || u > 1 + 1e-6) continue; q.crossVectors(t, e1); const v = d.dot(q) / det; if (v < -1e-6 || u + v > 1 + 1e-6) continue; const s = e2.dot(q) / det; if (s > 1e-6) { near = Math.min(near, s); far = Math.max(far, s); } }
        return far < 0 ? null : [near, far]; },
      // a body's head as made, in the frame a crown and a helm hang in: its hair and its skin
      head: key => { const S = E('CROWD').sk[E('CROWD_SK')[key]], B = E('PEOPLE').bodies[key], inv = S.hold.head.M.clone().invert(), P = B.geo.attributes.position, I = B.geo.index.array, v = V(), o = { hair: [], skin: [] };
        for (const g of B.groups) { const t = /Hair/.test(g.k) ? 'hair' : /Superhero/.test(g.k) ? 'skin' : null; if (!t) continue; for (const i of new Set(I.subarray(g.s, g.s + g.c))) { v.fromBufferAttribute(P, i).applyMatrix4(inv); if (v.y > -0.03) o[t].push([v.x, v.y, v.z]); } } return o; },
      // where a joint's frame stands at a moment of a clip (parts/crowd.js)
      hold: (S, clip, t, h) => { const C = S.clip[clip], f = Math.min(C.n - 1, Math.max(0, t * C.r)), a = Math.floor(f), H = S.hold[h]; return E('crowdBone')(S, C.s + a, C.s + Math.min(C.n - 1, a + 1), f - a, H.b, new THREE.Matrix4()).multiply(H.M); },
      make: (kind, x, z, face, o, extra) => { const fid = R.factions.find(q => q.id !== R.player.fac && q.id !== 'outlaws' && (!o || !o.style || __E('styleOf')(q.id).helm === o.style)).id, m = R.spawnUnit(kind, fid, x, z, 'idle', extra || {}); m.x = x; m.z = z; m.y = R.groundAt(x, z); m.face = m.faceS = face; return m; },
      drop: m => { m.dead = true; m.hidden = true; R.scene.remove(m.rig.g); if (m.ppl) E('pplTake')(m.ppl); const i = R.mobs.indexOf(m); if (i >= 0) R.mobs.splice(i, 1); },
      // everything carried by the crowd in one turn of its work: who, what, where
      carried: m => { const L = [], was = E('gearAdd'); window.__gA = (o, k, at) => { if (at) L.push({ g: o.geometry, M: at.clone() }); }; E('gearAdd=(...a)=>window.__gA(...a)'); const C = E('CROWD'), l = C.list; C.list = [m]; try { E('crowdThings')(); } finally { C.list = l; window.__gW = was; E('gearAdd=window.__gW'); } return L; } };
    A.fine(); });
});
after(async () => { if (browser) await browser.close(); });

test('the crown sits on the ruler\'s head all round: no gap to see through, no hair standing through it', async () => {
  const r = await page.evaluate(() => { const A = __A, E = __E, P = realmstead.player, m = A.make('king', P.x + 4, P.z, 0), key = m.rig.pl ? m.rig.pl.key : E('pplAdopt')(m).key;
    const c = E('pplGear')(m).find(q => q.bone === 'head').mesh; c.updateMatrix(); const g = c.geometry, own = g.index ? g.toNonIndexed() : g, T = A.pts(own, c.matrix), H = A.head(key), all = H.hair.concat(H.skin);
    // the band's own frame: up along the crown, from its lowest edge
    const up = A.V(0, 1, 0).transformDirection(c.matrix), inv = c.matrix.clone().invert(), k = c.scale.y; if (!g.boundingBox) g.computeBoundingBox(); const lo = g.boundingBox.min.y * k;
    const mid = A.V((g.boundingBox.min.x + g.boundingBox.max.x) / 2, 0, (g.boundingBox.min.z + g.boundingBox.max.z) / 2);
    const L = all.map(p => A.V(...p).applyMatrix4(inv)).map(v => [(v.x - mid.x) * c.scale.x, v.y * k - lo, (v.z - mid.z) * c.scale.z]), W = A.pts(own).map((v, i) => i % 3 === 0 ? (v - mid.x) * c.scale.x : i % 3 === 1 ? v * k - lo : (v - mid.z) * c.scale.z);
    const gap = [], poke = []; const hs = [0.006, 0.013, 0.02, 0.027];
    for (let s = 0; s < 24; s++) { const a = s * Math.PI / 12, d = A.V(Math.sin(a), 0, Math.cos(a)); let g0 = 1e9, p0 = -1e9;
      for (const y of hs) { const h = A.ray(W, A.V(0, y, 0), d); if (!h) { p0 = Math.max(p0, 0.5); continue; } let r = 0; for (const q of L) if (Math.abs(q[1] - y) < 0.006) { const da = Math.atan2(q[0], q[2]) - a; if (Math.cos(da) > 0.985) r = Math.max(r, Math.hypot(q[0], q[2])); } if (!r) continue; g0 = Math.min(g0, h[0] - r); p0 = Math.max(p0, r - h[1]); }
      if (g0 < 1e8) gap.push(g0); poke.push(p0); }
    // how high it sits: its lower edge at the brow, over the eyes and under the top of the head
    const front = T.filter((v, i) => i % 3 === 1).length && (() => { let y = 1e9; for (let i = 0; i < T.length; i += 3) if (T[i + 2] > 0.06 && Math.abs(T[i]) < 0.03) y = Math.min(y, T[i + 1]); return y; })(), top = Math.max(...all.map(p => p[1])), brow = Math.max(...H.hair.filter(p => p[2] > 0.09 && p[1] < 0.088 && Math.abs(p[0]) < 0.05).map(p => p[1])), out = { key, brow, gap: { max: Math.max(...gap), mean: gap.reduce((a, b) => a + b, 0) / gap.length }, poke: Math.max(...poke), front, top, tris: A.tris(g), low: g.userData.low ? A.tris(g.userData.low()) : null, h: (g.boundingBox.max.y - g.boundingBox.min.y) * k, tilt: Math.acos(up.y) }; A.drop(m); return out; });
  console.log(J(r));
  assert.ok(r.poke < 0.0025, 'no hair or skin outside the band anywhere round it: ' + r.poke);
  assert.ok(r.gap.max < 0.016 && r.gap.mean < 0.008, 'the band lies on the hair all round: ' + J(r.gap));
  assert.ok(r.brow > 0.03 && r.front > r.brow + 0.008 && r.front < r.top - 0.075, 'over the brows, not perched on top: ' + J([r.brow, r.front, r.top]));
  assert.ok(r.h > 0.05 && r.h < 0.095, 'a band with points, not a tower: ' + r.h);
  assert.ok(r.low !== null && r.low < 260 && r.tris < 5000, 'and a plainer one from afar: ' + J([r.tris, r.low]));
});

test('blades, axes and picks are the size of real ones, and none wears a wall\'s stones', async () => {
  const r = await page.evaluate(() => { const A = __A, RG = __E('RG'), o = {}; for (const k of ['sword', 'spear', 'hatchet', 'pickaxe', 'ipick', 'shovel']) { const g = RG[k]; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; o[k] = { lo: b.min.toArray(), hi: b.max.toArray(), surf: A.surfs(g), tris: A.tris(g), low: g.userData.low ? A.tris(g.userData.low()) : null }; }
    // the blade at its middle: how wide and how thick, and the guard's length and way
    const P = A.pts(RG.sword), at = z => { let x = 0, y = 0; for (const s of [-1, 1]) { const h = A.ray(P, A.V(0.0002, 0.0003, z), A.V(s, 0, 0)), i = A.ray(P, A.V(0.0002, 0.0003, z), A.V(0, s, 0)); if (h) x += h[1]; if (i) y += i[1]; } return [x, y]; };
    o.blade = at(0.4); let gx = 0, gy = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 2] > 0.02 && P[i + 2] < 0.1) { gx = Math.max(gx, Math.abs(P[i])); gy = Math.max(gy, Math.abs(P[i + 1])); } o.guard = [2 * gx, 2 * gy];
    // which way an axe's edge looks: its furthest corners from the haft, the sharp side
    for (const k of ['hatchet']) { const Q = A.pts(RG[k]); let y = 0; for (let i = 1; i < Q.length; i += 3) if (Math.abs(Q[i]) > Math.abs(y)) y = Q[i]; o.edge = y; } return o; });
  for (const k in r) console.log(k, J(r[k]).slice(0, 260));
  const len = k => r[k].hi[2] - r[k].lo[2];
  assert.ok(len('sword') > 0.85 && len('sword') < 1.02, 'a sword of its proper length: ' + len('sword'));
  assert.ok(r.blade[1] > 0.032 && r.blade[1] < 0.06, 'its blade four or five centimetres across: ' + r.blade);
  assert.ok(r.blade[0] > 0.002 && r.blade[0] < 0.009, 'and thin: ' + r.blade);
  assert.ok(r.guard[1] > 0.14 && r.guard[1] < 0.24 && r.guard[0] < 0.05, 'the guard lies in the blade\'s plane: ' + r.guard);
  assert.ok(len('hatchet') > 0.6 && len('hatchet') < 0.9, 'an axe for one hand: ' + len('hatchet'));
  assert.ok(r.edge < -0.09 && r.edge > -0.2, 'its edge on the side that leads the blow: ' + r.edge);
  assert.ok(r.pickaxe.hi[1] - r.pickaxe.lo[1] > 0.3 && r.pickaxe.hi[1] - r.pickaxe.lo[1] < 0.75, 'a pick with two arms');
  assert.ok(len('spear') > 1.8 && len('spear') < 2.3, 'a spear taller than a man: ' + len('spear'));
  for (const k of ['sword', 'spear', 'hatchet', 'pickaxe', 'ipick', 'shovel']) { for (const s in r[k].surf) assert.ok(!(+s > 0.6 && +s < 1.95), k + ' wears no wall\'s stones: ' + J(r[k].surf)); assert.ok(r[k].tris < 2600, k + ' not too dear: ' + r[k].tris); assert.ok(r[k].low !== null && r[k].low < 200, k + ' plainer from afar: ' + r[k].low); }
  for (const k of ['sword', 'spear', 'ipick', 'shovel']) assert.ok(Object.keys(r[k].surf).some(s => +s > 0.2 && +s < 0.5), k + ' has metal in it: ' + J(r[k].surf));
});

test('a blow lands with the edge: a sword, an axe and a pick lead with it, for soldiers, workers and you', async () => {
  const r = await page.evaluate(async () => { const A = __A, E = __E, R = realmstead, P = R.player, o = {};
    // a tool's own path through a strike: how squarely the edge (its -y side) leads, at its fastest
    const lead = F => { let best = 0, at = null; for (let i = 1; i < F.length; i++) { const p = A.V(0, 0, 0.55), v = p.clone().applyMatrix4(F[i]).sub(p.clone().applyMatrix4(F[i - 1])), q = v.length(); if (q <= best) continue; const M = F[i - 1], y = A.V(0, 1, 0).transformDirection(M), x = A.V(1, 0, 0).transformDirection(M), z = A.V(0, 0, 1).transformDirection(M); v.addScaledVector(z, -v.dot(z)).normalize(); best = q; at = { edge: +(-v.dot(y)).toFixed(2), flat: +Math.abs(v.dot(x)).toFixed(2) }; } return at; };
    const noLend = E('pplPick'); window.__pk = noLend; E('pplPick=()=>{}');
    for (const [k, el] of [['sword', true], ['spear', false]]) { const m = A.make('soldier', P.x + 30, P.z, 0, null, { elite: el }), F = []; m.swing = 0; for (let i = 0; i < 6; i++) { E('crowdBegin')(); m.rig.g.position.set(m.x, m.y, m.z); E('crowdStep')(m, 1 / 60); } const g = __E('RG')[k];
      m.swing = 1; for (let i = 0; i < 30; i++) { E('crowdBegin')(); E('crowdStep')(m, 1 / 60); m.swing = Math.max(0, m.swing - 1 / 60 / 0.32); const q = A.carried(m).find(t => t.g === g || t.g === (g.userData.low && g.userData.low())); if (q) F.push(q.M); } o[k] = F.length > 20 ? lead(F) : 'not carried ' + F.length; A.drop(m); }
    // a woodcutter at the tree (two whole strokes: one lasts 0.97 s, and a shorter look can miss the blow and see only the axe going back up)
    { const m = A.make('villager', P.x + 30, P.z + 4, 0); m.toolMesh = new THREE.Mesh(__E('RG').hatchet, E('vcMat')); m.rig.handR.add(m.toolMesh); m.working = true; m.job = { type: 'lumber' }; const F = []; for (let i = 0; i < 140; i++) { E('crowdBegin')(); m.rig.g.position.set(m.x, m.y, m.z); E('crowdStep')(m, 1 / 60); const g = __E('RG').hatchet, q = A.carried(m).find(t => t.g === g || t.g === (g.userData.low && g.userData.low())); if (q && i > 20) F.push(q.M); } o.woodcutter = F.length ? lead(F) : 'none'; m.job = null; A.drop(m); }
    E('pplPick=window.__pk');
    // you, with each tool
    const inv = E('inv'), was = E('curTool'); for (const t of ['sword', 'hatchet', 'pickaxe']) { window.__ct = t; E('curTool=()=>window.__ct'); inv[t] = Math.max(1, inv[t] || 0); const F = []; P.swing = 0; __pump(20, 16.7); P.swing = 1; for (let i = 0; i < 26; i++) { __pump(1, 16.7); const T = P.tools[t]; T.updateWorldMatrix(true, false); F.push(T.matrixWorld.clone().premultiply(new THREE.Matrix4().makeTranslation(-P.x, -P.y, -P.z))); } o['you ' + t] = lead(F); }
    window.__ct0 = was; E('curTool=window.__ct0'); return o; });
  console.log(J(r));
  for (const k in r) { assert.ok(r[k] && r[k].edge !== undefined, k + ': ' + J(r[k])); if (k === 'spear') continue; assert.ok(r[k].edge > 0.6, k + ' cuts with its edge: ' + J(r[k])); }
  assert.ok(r['you sword'].flat < 0.6 && r.sword.flat < 0.6, 'a sword does not slap with its flat');
});

test('at rest nothing is in the ground or through a leg, and the haft goes through the fist', { timeout: 200000 }, async () => {
  const r = await page.evaluate(async () => { const A = __A, E = __E, R = realmstead, P = R.player, o = {}; window.__pk = E('pplPick'); E('pplPick=()=>{}'); const RG = E('RG');
    for (const [name, kind, extra, g, wk] of [['sword', 'soldier', { elite: true }, RG.sword], ['spear', 'soldier', {}, RG.spear], ['king', 'king', {}, null], ['axe', 'villager', {}, RG.hatchet, 1]]) for (const go of [0, 1]) {
      const m = A.make(kind, P.x + 30, P.z, 0, null, extra), W0 = { low: 1e9, leg: 1e9, arm: 1e9, off: 0, near: 1e9 }; if (wk) { m.toolMesh = E("typeof armMesh") === 'function' ? E('armMesh')('hatchet') : new THREE.Mesh(g, E('vcMat')); m.rig.handR.add(m.toolMesh); }
      const key = (m.rig.pl || E('pplAdopt')(m)).key, B = E('PEOPLE').bodies[key], pos = B.geo.attributes.position, si = B.geo.attributes.skinIndex, sw = B.geo.attributes.skinWeight, names = B.names; let z = m.z;
      // some corners of the legs and of the forearm, to keep clear of
      const legs = [], arm = []; for (let i = 0; i < pos.count; i += 3) { let b = 0, w = -1; for (let q = 0; q < 4; q++) { const k = sw.array[i * 4 + q]; if (k > w) { w = k; b = si.array[i * 4 + q]; } } if (/thigh|calf/.test(names[b])) legs.push(i); else if (/lowerarm_r|upperarm_r/.test(names[b])) arm.push(i); }
      for (let i = 0; i < 90; i++) { E('crowdBegin')(); m.moving = !!go; if (go) z += 1.4 / 60; m.rig.g.position.set(m.x, m.y, z); m.rig.g.rotation.y = 0; E('crowdStep')(m, 1 / 60); if (i < 40 || i % 5) continue;
        const L = A.carried(m), T = L.find(t => g ? t.g === g || t.g === (g.userData.low && g.userData.low()) : A.surfs(t.g) && t.M && Math.abs(t.M.elements[13] - m.y - 0.9) < 0.45 && (() => { if (!t.g.boundingBox) t.g.computeBoundingBox(); const b = t.g.boundingBox; return b.max.z - b.min.z > 0.7; })()); if (!T) { W0.none = 1; continue; }
        const W = m.cw, S = W.S, sc = m.rig.pl.sc, H = A.hold(S, 'Idle_Loop', 0, 'handR'), hand = E('crowdBone')(S, W.a, W.b, W.k, S.hold.handR.b, new THREE.Matrix4()).multiply(S.hold.handR.M).premultiply(new THREE.Matrix4().makeScale(sc, sc, sc)).premultiply(new THREE.Matrix4().makeTranslation(m.x, m.y, z));
        // the haft's line and the fist
        const a = A.V(0, 0, 0).applyMatrix4(T.M), d = A.V(0, 0, 1).transformDirection(T.M), f = A.V(0, 0, 0).applyMatrix4(hand), q = f.clone().sub(a); W0.off = Math.max(W0.off, q.addScaledVector(d, -q.dot(d)).length());
        // its corners: how low, and how far from legs and arm (its own thickness taken off)
        const Q = A.pts(T.g, T.M); for (let k = 1; k < Q.length; k += 3) W0.low = Math.min(W0.low, Q[k] - m.y);
        const c = A.V(), v = A.V(), M = [], bone = b => M[b] || (M[b] = E('crowdBone')(S, W.a, W.b, W.k, b, new THREE.Matrix4())); const g2 = T.g; if (!g2.boundingBox) g2.computeBoundingBox(); const z0 = g2.boundingBox.min.z, z1 = g2.boundingBox.max.z;
        const far = (list, from) => { let best = 1e9; for (const i of list) { c.set(0, 0, 0); for (let k = 0; k < 4; k++) { const w = sw.array[i * 4 + k] / 255; if (w) c.addScaledVector(v.fromBufferAttribute(pos, i).applyMatrix4(bone(si.array[i * 4 + k])), w); } c.multiplyScalar(sc); c.x += m.x; c.y += m.y; c.z += z; const u = c.clone().sub(a), k = Math.max(z0, Math.min(z1, u.dot(d))); if (Math.abs(k) < from) continue; best = Math.min(best, u.addScaledVector(d, -k).length()); } return best; };
        W0.leg = Math.min(W0.leg, far(legs, 0.12)); W0.arm = Math.min(W0.arm, far(arm, 0.12)); }
      o[name + (go ? ' walking' : ' standing')] = W0; m.job = null; A.drop(m); }
    E('pplPick=window.__pk'); return o; });
  for (const k in r) console.log(k, J(r[k]));
  for (const k in r) { const q = r[k]; assert.ok(!q.none, k + ' carries it'); assert.ok(q.off < 0.03, k + ': the haft goes through the fist: ' + q.off); assert.ok(q.low > (/spear/.test(k) ? -0.02 : 0.05), k + ': clear of the ground: ' + q.low); assert.ok(q.leg > 0.012, k + ': clear of the legs: ' + q.leg); assert.ok(q.arm > 0.012, k + ': not through the arm: ' + q.arm); }
});

test('a helm sits on the head: nothing of the head outside it, no bowl standing off it', async () => {
  const r = await page.evaluate(() => { const A = __A, E = __E, P = realmstead.player, H = A.head('soldier_m'), o = {};
    for (const st of ['spike', 'plume', 'gilt', 'leather', 'plain']) { const m = A.make('soldier', P.x + 30, P.z, 0); m.rig.look.helm = st; m.pplGear = null; const h = E('pplGear')(m).filter(q => q.bone === 'head')[0].mesh; h.updateMatrix(); const T = A.pts(h.geometry, h.matrix);
      // from the middle of the head outward: the skin must lie inside the steel wherever there is steel over the brow
      let poke = -1, gap = 0, n = 0; const c = A.V(0, 0.12, 0.005); for (const p of H.skin) { if (p[1] < 0.15) continue; const d = A.V(p[0], p[1], p[2]).sub(c), L = d.length(); d.normalize(); const q = A.ray(T, c, d); if (!q) { poke = 9; continue; } poke = Math.max(poke, L - q[1]); gap = Math.max(gap, q[0] - L); n++; }
      let w = 0, back = 0; for (let i = 0; i < T.length; i += 3) { w = Math.max(w, Math.abs(T[i])); }
      o[st] = { poke, gap, n, w: 2 * w, surf: A.surfs(h.geometry), tris: A.tris(h.geometry), low: h.geometry.userData.low ? A.tris(h.geometry.userData.low()) : null }; A.drop(m); } return o; });
  for (const k in r) { console.log(k, J(r[k])); assert.ok(r[k].n > 30 && r[k].poke < 0.002, k + ': no skin through it: ' + r[k].poke); assert.ok(r[k].gap < 0.05, k + ': close to the head: ' + r[k].gap); assert.ok(r[k].w < 0.3, k + ' no wider than a helm: ' + r[k].w); if (k !== 'leather') assert.ok(Object.keys(r[k].surf).some(s => +s > 0.2 && +s < 0.5), k + ' is of metal: ' + J(r[k].surf)); assert.ok(r[k].low < 220, k + ' plainer from afar: ' + r[k].low); }
});

test('metal looks like metal: a blade held still brightens and darkens as you walk round it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => { const A = __A, E = __E, R = realmstead, rd = R.renderer, P = R.player; window.__noDraw = false; E('prewarm')(); __pump(6, 16.7); A.fine(); __pump(30, 16.7);
    const S = new THREE.Scene(); S.fog = R.scene.fog; R.scene.traverse(o => { if (o.isLight && o.type !== 'PointLight') { const c = o.clone(); c.castShadow = false; c.intensity *= 0.22; if (o.target) c.target = o.target; S.add(c); } }); const sun = R.sun, L = sun.position.clone().sub(sun.target.position).normalize();
    const cam = new THREE.PerspectiveCamera(20, 1, 0.05, 50), rt = new THREE.WebGLRenderTarget(64, 64), px = new Uint8Array(64 * 64 * 4), at = A.V(P.x, P.y + 40, P.z);
    const look = (g, z) => { const m = new THREE.Mesh(g, E('vcMat')); S.add(m); // its flat (x) turned up toward the light, a little aside
        const n = L.clone().add(A.V(0.25, 0.35, 0.1)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(A.V(1, 0, 0), n); m.quaternion.copy(q); m.position.copy(at).sub(A.V(0, 0, z).applyQuaternion(q)); const o = [];
        const u = A.V(0, 1, 0).cross(n).normalize(), v = n.clone().cross(u); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, d = n.clone().multiplyScalar(0.8).addScaledVector(u, Math.cos(a) * 0.6).addScaledVector(v, Math.sin(a) * 0.6).normalize(); cam.position.copy(at).addScaledVector(d, 0.9); cam.fov = 1.2; cam.updateProjectionMatrix(); cam.lookAt(at); cam.updateMatrixWorld(); const old = rd.getRenderTarget(), sh = rd.shadowMap.enabled; rd.setRenderTarget(rt); rd.clear(); rd.render(S, cam); rd.readRenderTargetPixels(rt, 0, 0, 64, 64, px); rd.setRenderTarget(old); let s = 0; for (let i = 24 * 64 * 4; i < 40 * 64 * 4; i += 4) s += px[i] + px[i + 1] + px[i + 2]; o.push(Math.round(s / (16 * 64 * 3))); } S.remove(m); return o; };
    const RG = E('RG'), out = { blade: look(RG.sword, 0.4), crown: null }; // and something not of metal, to compare: a plain grey plate
    { const g = E('merge')([{ g: new THREE.BoxGeometry(0.01, 0.3, 0.3), c: '#9aa3ad', surf: 0 }]); out.plate = look(g, 0); } window.__noDraw = true; return out; });
  console.log(J(r)); const rng = a => Math.max(...a) / Math.max(1, Math.min(...a));
  assert.ok(rng(r.plate) < 1.25, 'a dull plate looks the same from all sides: ' + rng(r.plate));
  assert.ok(rng(r.blade) > 1.45, 'a blade does not: ' + rng(r.blade));
});

test('the fairest face in the noon sun keeps its colour', { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => { const A = __A, E = __E, R = realmstead, P = R.player, o = []; window.__noDraw = false; E('prewarm')(); A.fine(); const gl = R.renderer.getContext(), cv = R.renderer.domElement;
    // someone of each skin, facing the sun, in the game's own picture; the corners of the face that look at you are read back
    const sd = E('TEXU').uSunD.value, yaw = Math.atan2(sd.x, sd.z), SK = E('SKIN'), spot = [P.x + 3, P.z + 3], body = E('PEOPLE').bodies.peasant_m, S = E('CROWD').sk.peasant_m, face = A.head('peasant_m').skin.filter(p => p[2] > 0.085 && Math.abs(p[0]) < 0.055 && p[1] > -0.03 && p[1] < 0.115 && !(p[1] > 0.03 && p[1] < 0.075 && Math.abs(p[0]) > 0.012));
    window.__pk = E('pplPick'); E('pplPick=()=>{}'); const at0 = [P.x, P.z];
    for (const skin of SK) { const m = A.make('villager', spot[0], spot[1], yaw), L = m.rig.pl || E('pplAdopt')(m); L.key = 'peasant_m'; L.alt = false; L.skin = skin; const s = new THREE.Color(skin), sb = new THREE.Color(E('PPL_TONE').peasant_m.head.skin[1]), cl = E('clamp'); L.skinT = new THREE.Color(cl(s.r / sb.r, 0.3, 2.4), cl(s.g / sb.g, 0.3, 2.4), cl(s.b / sb.b, 0.3, 2.4)); L.sc = 0.92; m.nearK = undefined;
      const c = R.camera, hd = new THREE.Matrix4(), at = v => v.applyMatrix4(hd).multiplyScalar(0.92).applyAxisAngle(A.V(0, 1, 0), yaw).add(A.V(m.x, m.y, m.z)); window.__noDraw = true; __pump(2, 16.7); window.__noDraw = false; R.POST.reset = true;
      for (let i = 0; i < 6; i++) { m.x = spot[0]; m.z = spot[1]; m.y = R.groundAt(m.x, m.z); m.face = m.faceS = yaw; m.moving = false; m.rig.g.position.set(m.x, m.y, m.z); m.rig.g.rotation.y = yaw; E('crowdBegin')(); E('crowdAdd')(m, 0); E('crowdSend')(); const W = m.cw; hd.copy(E('crowdBone')(S, W.a, W.b, W.k, S.hold.head.b, new THREE.Matrix4())).multiply(S.hold.head.M);
        c.position.copy(at(A.V(0.02, 0.05, 1.5))); c.up.set(0, 1, 0); c.lookAt(at(A.V(0, 0.06, 0.1))); c.zoom = 2.4; c.updateProjectionMatrix(); c.updateMatrixWorld(); R.renderer.shadowMap.needsUpdate = true; R.renderFrame(1 / 60, 0); }
      const px = new Uint8Array(cv.width * cv.height * 4); gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px); let hot = 0, n = 0; const c3 = [[], [], []]; for (const p of face) { const v = at(A.V(...p)).project(c), x = Math.round((v.x + 1) / 2 * cv.width), y = Math.round((v.y + 1) / 2 * cv.height), k = (y * cv.width + x) * 4; if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) continue; n++; for (let q = 0; q < 3; q++) c3[q].push(px[k + q]); if (px[k] >= 252 && px[k + 1] >= 235) hot++; }
      const med = l => l.sort((a, b) => a - b)[Math.floor(l.length / 2)]; o.push({ skin, n, rgb: c3.map(med), hot }); c.zoom = 1; c.updateProjectionMatrix(); A.drop(m); }
    E('pplPick=window.__pk'); window.__noDraw = true; return o; });
  for (const q of r) console.log(J(q));
  for (const q of r) { assert.ok(q.n > 60 && q.hot < q.n * 0.02, 'no part of the face burnt white: ' + J(q)); assert.ok((q.rgb[0] - q.rgb[2]) / q.rgb[0] > 0.17, 'and warm, as skin is: ' + J(q)); }
  assert.ok(Math.max(...r.map(q => q.rgb[0])) < 246, 'the fairest too');
  assert.ok(Math.max(...r.map(q => q.rgb[0])) - Math.min(...r.map(q => q.rgb[0])) > 45, 'and people are of different skins');
});

test('every neck goes down into its collar', async () => {
  const r = await page.evaluate(() => { const A = __A, E = __E, o = {}; for (const key of ['peasant_m', 'peasant_f', 'soldier_m', 'ranger_m']) { const B = E('PEOPLE').bodies[key], P = B.geo.attributes.position, I = B.geo.index.array, at = i => [P.getX(i), P.getY(i), P.getZ(i)], id = i => at(i).map(v => Math.round(v * 2e4)).join(), female = key === 'peasant_f', yN = female ? 1.5 : 1.55, cz = -0.032;
    // the cloth round the neck, and the open edge of the skin there: sides only one triangle has, corners in one place taken as one
    const cloth = [], n = new Map(), pt = new Map(); for (const g of B.groups) { if (/Peasant|Ranger/.test(g.k)) { for (let q = g.s; q < g.s + g.c; q += 3) { const t = [0, 1, 2].map(e => at(I[q + e])); if (t.some(p => Math.abs(p[1] - yN) < 0.14 && Math.hypot(p[0], p[2] - cz) < 0.2)) cloth.push(...t[0], ...t[1], ...t[2]); } continue; }
      if (!/Superhero/.test(g.k)) continue; for (let q = g.s; q < g.s + g.c; q += 3) for (let e = 0; e < 3; e++) { const a = I[q + e], b = I[q + (e + 1) % 3], ka = id(a), kb = id(b); if (ka === kb) continue; pt.set(ka, at(a)); pt.set(kb, at(b)); const k = ka < kb ? ka + '|' + kb : kb + '|' + ka; n.set(k, (n.get(k) || 0) + 1); } }
    const edge = new Map(); for (const [k, c] of n) if (c === 1) for (const q of k.split('|')) { const p = pt.get(q); if (Math.abs(p[1] - yN) < 0.13 && Math.hypot(p[0], p[2] - cz) < 0.16) edge.set(q, p); }
    // from the middle of the neck out: is there cloth past the edge, there and a centimetre higher?
    const out = (p, up) => { const d = A.V(p[0], 0, p[2] - cz), r = d.length(), h = A.ray(cloth, A.V(0, p[1] + up, cz), d.normalize()); return h ? h[0] - r : -1; };
    let bare = 0, near = 1, poke = -1, m = 0; for (const p of edge.values()) { const a = out(p, 0), b = out(p, 0.01); if (b < -0.9 || a < 0) bare++; near = Math.min(near, a); }
    // and no corner of the neck outside the cloth beside it, but where the collar stands open at the throat
    const seen = new Set(); for (const g of B.groups) if (/Superhero/.test(g.k)) for (let q = g.s; q < g.s + g.c; q++) { const k = id(I[q]); if (seen.has(k)) continue; seen.add(k); const p = at(I[q]); if (Math.abs(p[1] - yN) > 0.07 || Math.hypot(p[0], p[2] - cz) > 0.15 || (p[2] - cz > 0.02 && Math.abs(p[0]) < 0.03)) continue; const a = out(p, 0); if (a < -0.9) continue; m++; poke = Math.max(poke, -a); }
    o[key] = { edge: edge.size, bare, near: +near.toFixed(4), poke: +poke.toFixed(4), m }; } return o; });
  for (const k in r) console.log(k, J(r[k]));
  for (const k in r) { assert.ok(r[k].edge > 24, k + ': the neck\'s open edge found: ' + J(r[k])); assert.equal(r[k].bare, 0, k + ': all of it behind the collar, a centimetre or more down: ' + J(r[k])); assert.ok(r[k].m > 20 && r[k].poke < 0.0005, k + ': and the neck nowhere outside the cloth: ' + J(r[k])); }
});

test('soldiers stand with the shield up and the spear upright in the fist, and strike with the point', async () => {
  const r = await page.evaluate(() => { const A = __A, E = __E, R = realmstead, P = R.player, RG = E('RG'); window.__pk = E('pplPick'); E('pplPick=()=>{}'); const m = A.make('soldier', P.x + 30, P.z, 0, null, {}), o = {}; const step = () => { E('crowdBegin')(); m.rig.g.position.set(m.x, m.y, m.z); m.rig.g.rotation.y = 0; E('crowdStep')(m, 1 / 60); };
    for (let i = 0; i < 30; i++) step(); const L = A.carried(m), sp = L.find(t => t.g === RG.spear || t.g === (RG.spear.userData.low && RG.spear.userData.low())), sh = L.find(t => t !== sp && Math.abs(t.M.elements[12] - m.x) > 0.02 && t.M.elements[13] - m.y < 1.4);
    if (sp) { const d = A.V(0, 0, 1).transformDirection(sp.M); o.up = +d.y.toFixed(3); const H = E('crowdBone')(m.cw.S, m.cw.a, m.cw.b, m.cw.k, m.cw.S.hold.handR.b, new THREE.Matrix4()).multiply(m.cw.S.hold.handR.M); o.fist = +Math.abs(A.V(0, 0, 1).transformDirection(H).dot(d)).toFixed(3); }
    if (sh) { const c = A.V(); if (!sh.g.boundingBox) sh.g.computeBoundingBox(); sh.g.boundingBox.getCenter(c); c.applyMatrix4(sh.M); o.shield = [c.x - m.x, c.y - m.y, c.z - m.z].map(v => +v.toFixed(2)); }
    // the blow: how far the point goes forward, and how level
    const tip = () => { const t = A.carried(m).find(t => t.g === RG.spear || t.g === (RG.spear.userData.low && RG.spear.userData.low())); if (!t) return null; if (!t.g.boundingBox) t.g.computeBoundingBox(); return [A.V(0, 0, t.g.boundingBox.max.z).applyMatrix4(t.M).sub(A.V(m.x, m.y, m.z)), A.V(0, 0, 1).transformDirection(t.M)]; }; m.swing = 1; let far = -9, dir = null, y = 0; for (let i = 0; i < 40; i++) { step(); m.swing = Math.max(0, m.swing - 1 / 60 / 0.32); const q = tip(); if (q && q[0].z > far) { far = q[0].z; dir = q[1].toArray().map(v => +v.toFixed(2)); y = q[0].y; } } o.reach = +far.toFixed(2); o.dir = dir; o.tipY = +y.toFixed(2); A.drop(m); E('pplPick=window.__pk'); return o; });
  console.log(J(r));
  assert.ok(r.up > 0.97, 'the spear upright: ' + r.up); assert.ok(r.fist > 0.85, 'along the fist, not across it: ' + r.fist);
  assert.ok(r.shield && r.shield[1] > 0.85 && r.shield[2] > 0.12 && Math.abs(r.shield[0]) < 0.42, 'the shield held up before them: ' + r.shield);
  assert.ok(r.reach > 1.35 && r.dir[2] > 0.9, 'a thrust, point first: ' + J([r.reach, r.dir])); assert.ok(r.tipY > 0.8 && r.tipY < 1.6, 'at the height of a chest: ' + r.tipY);
});

test('archers aim down the arrow, bow upright in the left hand', async () => {
  const r = await page.evaluate(() => { const A = __A, E = __E, R = realmstead, P = R.player; window.__pk = E('pplPick'); E('pplPick=()=>{}'); const m = A.make('soldier', P.x + 30, P.z, 0, null, { archer: true }), o = {}; m.enemy = { x: m.x, y: m.y, z: m.z + 20, kind: 'soldier' }; m.moving = false; for (let i = 0; i < 40; i++) { E('crowdBegin')(); m.rig.g.position.set(m.x, m.y, m.z); m.rig.g.rotation.y = 0; E('crowdStep')(m, 1 / 60); }
    const S = m.cw.S, h = k => E('crowdBone')(S, m.cw.a, m.cw.b, m.cw.k, S.hold[k].b, new THREE.Matrix4()).multiply(S.hold[k].M), l = A.V().setFromMatrixPosition(h('handL')), q = A.V().setFromMatrixPosition(h('handR')); o.left = l.toArray().map(v => +v.toFixed(2)); o.right = q.toArray().map(v => +v.toFixed(2)); const L = A.carried(m), b = L.map(t => { if (!t.g.boundingBox) t.g.computeBoundingBox(); return [t.g.boundingBox.max.z - t.g.boundingBox.min.z, t]; }).sort((a, b) => b[0] - a[0])[0]; o.bow = b ? { len: +b[0].toFixed(2), up: +Math.abs(A.V(0, 0, 1).transformDirection(b[1].M).y).toFixed(2) } : null; m.enemy = null; A.drop(m); E('pplPick=window.__pk'); return o; });
  console.log(J(r));
  assert.ok(r.left[2] > 0.45 && r.left[1] > 1.2, 'the bow arm out before them: ' + r.left); assert.ok(r.right[1] > 1.3 && r.right[2] < 0.25 && Math.abs(r.right[0]) < 0.3, 'the string drawn to the cheek: ' + r.right);
  assert.ok(r.bow && r.bow.len > 1.1 && r.bow.len < 1.7 && r.bow.up > 0.93, 'a bow of its length, upright: ' + J(r.bow));
});

test("a plumed helm's crest stands up from it, in its realm's colour, and a gilt one's ridge", async () => {
  const r = await page.evaluate(() => { const top = (st, low) => { const P = __E('armHelm')(st, '#6a3fa6', low), hi = q => { q[0].computeBoundingBox(); return q[0].boundingBox.max.y; }; const dome = hi(P[0]); return { up: +(Math.max(...P.slice(1).map(hi)) - dome).toFixed(4), hair: +(Math.max(-1, ...P.filter(q => q[1] === '#6a3fa6').map(hi)) - dome).toFixed(4) }; }; return { plume: top('plume'), far: top('plume', true), gilt: top('gilt'), leather: top('leather') }; });
  console.log(J(r));
  assert.ok(r.plume.hair > 0.04 && r.plume.hair < 0.11, 'horsehair over the crown of it: ' + J(r)); assert.ok(r.far.hair > 0.04, 'from afar too: ' + J(r)); assert.ok(r.gilt.up > 0.018, 'the gilt ridge: ' + J(r)); assert.ok(r.leather.up < 0.01, 'a leather cap is plain: ' + J(r));
});

test("a soldier won over carries his new realm's shield, and your pickaxe is the iron one once you have forged it", async () => {
  const r = await page.evaluate(() => { const A = __A, E = __E, R = realmstead, P = R.player, RG = E('RG'), SH = E('PPL_SHIELD'), style = E('styleOf'), o = {}; window.__pk = E('pplPick'); E('pplPick=()=>{}'); const m = A.make('soldier', P.x + 30, P.z, 0, null, {});
    const of = () => { for (let i = 0; i < 3; i++) { E('crowdBegin')(); m.rig.g.position.set(m.x, m.y, m.z); E('crowdStep')(m, 1 / 60); } const L = A.carried(m); return [...SH].filter(q => L.some(t => t.g === q[1])).map(q => q[0].split('|')[0]); };
    const F = R.factions.find(f => f.id !== P.fac && f.id !== 'outlaws' && style(f.id).a !== style(m.fac).a); o.first = style(m.fac).a; o.was = of(); E('setUnitFaction')(m, F.id); o.then = style(F.id).a; o.now = of(); A.drop(m); E('pplPick=window.__pk');
    const inv = E('inv'), had = inv.pickaxe, sel = P.sel; P.sel = E('TOOLS').indexOf('pickaxe'); inv.pickaxe = 1; __pump(3, 16.7); o.stone = P.tools.pickaxe.visible && P.tools.pickaxe.geometry === RG.pickaxe; inv.pickaxe = 2; __pump(3, 16.7); o.iron = P.tools.pickaxe.visible && P.tools.pickaxe.geometry === RG.ipick; inv.pickaxe = had; P.sel = sel; __pump(3, 16.7); return o; });
  console.log(J(r));
  assert.deepEqual(r.was, [r.first], 'his first realm\'s shield'); assert.deepEqual(r.now, [r.then], 'and the new one\'s'); assert.ok(r.stone && r.iron, 'stone first, then iron: ' + J(r));
});

test('nothing went wrong on the way', () => { assert.deepEqual(errors, []); });
