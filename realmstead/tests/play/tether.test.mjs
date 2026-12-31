// Tying your horse to a post, a second horse on the rope with goods on its back, rails of your own, and taking what others have tied
// (edits223, parts/tether.js; the owner, 31 December: "lead to tie up horses at specified stables or posts around the map"; asked with
// examples he picked all four). A tied horse stays whatever its levels say; the rope runs from its head collar to the ring; a led one
// comes as fast as you go and is never in you; its packs hold sixty pieces and go where it goes; a stranger's horse taken is a theft.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/tether.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = v => JSON.stringify(v);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// (runs in the page)
const HANDS = () => {
  const R = realmstead, E = __E, S = window.__S = {};
  S.has = () => { try { return !!E('TTH'); } catch (e) { return false; } };
  S.go = (x, z) => { const P = R.player; Object.assign(P, { x, z, y: Math.max(R.groundAt(x, z), E('deckAt')(x, z)), vx: 0, vy: 0, vz: 0, lpx: undefined, hp: 100, food: 100, warm: 100 }); P.peakY = P.y; if (P.riding) { P.riding.x = x; P.riding.z = z; } };
  S.acts = () => E('getActions')().map(a => a.label);
  S.act = re => E('getActions')().find(a => re.test(a.label)) || null;
  S.run = re => { const a = S.act(re); if (!a || a.ok === false) return false; a.run(); return true; };
  S.fit = () => Object.assign(R.player, { hp: 100, food: 100, warm: 100 });
  S.wait = s => { for (let i = 0; i < Math.ceil(s * 2); i++) { R.step(15, 1 / 30); S.fit(); } };
  // a horse of yours beside you, of these levels (swim, jump, speed, health, armour, bond)
  S.horse = (x, z, l) => { const m = E('spawnAnimal')('horse', x, z, { tamed: true, owner: E('MY_ID') }); E('horseRec')(m).l = (l || [0, 0, 0, 0, 0, 0]).slice(); E('horseFit')(m); return m; };
  S.clear = () => { if (R.player.riding) E('dismount')(); for (const m of E('mobs')) if (m.kind === 'horse' && m.tamed) { E('horseGone')(m); m.dead = true; if (m.rig.beast) E('beastDrop')(m.rig); E('scene').remove(m.rig.g); } E('tthList')(); };
  // posts: the nearest town's, and the one a check uses: by the wayside, nobody about
  S.towns = () => E('CITIES').filter(c => c.houses && c.houses.length);
  S.town = c => E('tthTown')(c);
  S.stranger = p => { const H = E('tthDay')(p, E('tthFolk')()); return !!(H && (H.M.get(p.k) || []).length); };   // (somebody else's horse is tied there today)
  S.lay = () => { let k = 0; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50); E('innScan')(); E('innGridBuild')(); };
  S.gate = () => { let b = null, bd = 1e9; for (const c of S.towns()) for (const p of S.town(c)) if (p.t === 'gate' && !S.stranger(p)) { const d = Math.hypot(p.x - R.spawn.x, p.z - R.spawn.z); if (d < bd) { bd = d; b = p; } } return b; };
  S.rail = () => { for (const c of S.towns()) { const p = S.town(c).find(p => p.t === 'tavern' && p.n > 1); if (p) return p; } return null; };
  // an inn with its houses up, laid out now if no check before has been to one
  S.inn = () => { const f = () => R.INNS.find(n => n.houses && n.stations.some(s => s.kind === 'stable')); if (f()) return f(); S.lay(); for (const n of R.INNS) { let k = 0; S.go(n.x + 30, n.z); while (!n.houses && k++ < 40) R.step(6, 1 / 30); if (f()) return f(); } return null; };
  S.at = (p, u, v) => E('rotL')(p.x, p.z, p.ry, u, v);
  S.held = (m, s) => { const t = m.tth; for (let i = 0; i < s * 2 && m.tth && m.tth.go; i++) { R.step(15, 1 / 30); S.fit(); } return !!(m.tth && m.tth.k && !m.tth.go); };
  // the middle of one ring of a rope's tube
  S.ring = (r, i) => { const q = E('TTHR'), A = q.m.geometry.attributes.position.array, n = q.S + 1, o = (r * q.V + i * n) * 3, c = [0, 0, 0]; for (let s = 0; s < q.S; s++) for (let k = 0; k < 3; k++) c[k] += A[o + s * 3 + k] / q.S; return c; };
};

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('BEASTS').ready))) break; await sleep(250); }
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; __E('HTHIEF').every = 1e12; }); await page.evaluate(HANDS);
  if (!await page.evaluate(() => __S.has())) throw new Error('there is no post to tie a horse to in this build');
});
after(async () => { if (browser) await browser.close(); });

test('every tavern and every inn has a rail, in three worlds; none stands in a door, a way or a wall, or too near a trader', { timeout: 500000 }, async () => {
  for (const seed of [4242, 2024, 11]) {
    const r = await page.evaluate(seed => {
      const R = realmstead, E = __E, S = __S, out = { towns: 0, taverns: 0, rails: 0, inns: 0, innRails: 0, pools: 0, posts: 0, bad: [] }; if (seed !== 4242) { R.newWorld(seed); R.INTRO.on = false; } R.step(4, 1 / 30); if (seed === 4242) S.lay();
      const inBox = (x, z, b, r) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ry), s = Math.sin(b.ry); return Math.abs(dx * c - dz * s) < b.w / 2 + r && Math.abs(dx * s + dz * c) < b.d / 2 + r; };
      const seg = (x, z, a, b) => { const ux = b[0] - a[0], uz = b[1] - a[1], l = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / l)); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t); };
      // (whoever stands at a stand of the square: between them and a rail, a trough or a tied horse there is room to pass)
      const traders = c => E('ctrSpots')(c).filter(q => !q.h), room = (p, K, no) => { const L = p.one ? 0.1 : p.n * 0.6; for (const k of K) { let d = 99; for (let u = -L; u <= L + 0.01; u += L / 4) for (const v of [0, 0.7, 1.4, 2.1, 2.6]) { const [x, z] = S.at(p, u, v); d = Math.min(d, Math.hypot(x - k.x, z - k.z)); } if (p.tr) for (const u of [0.3, 1.28, 2.2]) { const [x, z] = S.at(p, p.tr * (L + 0.06 + u), 0.1); d = Math.min(d, Math.hypot(x - k.x, z - k.z)); } if (d < 1.4) no('no way past the ' + k.kind + '’s trader, ' + d.toFixed(2)); } };
      const look = (p, houses, nodes) => { out.posts++; const L = p.one ? 0.1 : p.n * 0.6, no = w => out.bad.push(seed + ' ' + p.k + ' ' + p.t + ': ' + w);
        for (let u = -L; u <= L + 0.01; u += L / 4) for (const v of p.t === 'inn' ? [0] : [0, 1.2, 2.6]) { const [x, z] = S.at(p, u, v); for (const h of houses) if (inBox(x, z, h, 0.02)) no('in a house of kind ' + (h.shop || h.kind) + ' ' + v); if (R.groundAt(x, z) < 0.2) no('in the water'); }
        for (const h of houses) { const D = E('houseDoor')(h); if (!D) continue; const a = E('rotL')(h.x, h.z, h.ry, D.dx, h.d / 2 + 0.1), b = E('rotL')(h.x, h.z, h.ry, D.dx, h.d / 2 + 1.5); for (let u = -L; u <= L + 0.01; u += L / 6) { const [x, z] = S.at(p, u, 0); const d = seg(x, z, a, b); if (d < 0.7) no('before a door, ' + d.toFixed(2)); } }
        if (nodes) for (let i = 0; i < nodes.length; i++) for (const e of nodes[i].adj) if (e[0] > i) { const A = nodes[i].at || nodes[i], B = nodes[e[0]].at || nodes[e[0]], W = [A, ...(e[2] || []), B]; for (let k = 1; k < W.length; k++) for (const u of [-L, 0, L]) { const [x, z] = S.at(p, u, 0), d = seg(x, z, [W[k - 1].x, W[k - 1].z], [W[k].x, W[k].z]); if (d < 0.3) no('on a way, ' + d.toFixed(2)); } } };
      for (const c of S.towns()) { out.towns++; const P = S.town(c), T = c.houses.filter(h => h.shop === 'tavern'); out.taverns += T.length; for (const h of T) { const p = P.find(p => p.t === 'tavern' && p.h === h); if (p && Math.hypot(p.x - h.x, p.z - h.z) < 26) out.rails++; else out.bad.push(seed + ': a tavern without one at ' + Math.round(h.x) + ',' + Math.round(h.z)); } const K = traders(c); out.traders = (out.traders || 0) + K.length; for (const p of P) { look(p, c.houses, c.nodes); room(p, K, w => out.bad.push(seed + ' ' + p.k + ' ' + p.t + ': ' + w)); } }
      if (seed === 4242) for (const n of R.INNS) { if (!n.houses) { let k = 0; S.go(n.x + 30, n.z); while (!n.houses && k++ < 40) R.step(6, 1 / 30); } if (!n.houses) continue; out.inns++; const p = E('tthInn')(n); E('tthOn')(p); out.innRails++; look(p, n.houses, null); S.go(n.x + 14, n.z + 12); S.wait(1); if (p.tr) { out.pools++; for (let u = -1; u <= 1; u += 0.5) for (const v of [-0.3, 0.3]) { const [x, z] = S.at(p, p.tr * (p.n * 0.6 + 0.06 + 1.28) + u, 0.1 + v); if (E('onRoad')(x, z, 0.5)) out.bad.push(p.k + ': its trough in the road'); for (const h of n.houses) if (inBox(x, z, h, 0.02)) out.bad.push(p.k + ': its trough in the house'); if (Math.abs(R.groundAt(x, z) - p.y) > 0.4) out.bad.push(p.k + ': its trough aslant'); } } }
      return out; }, seed);
    assert.ok(r.traders >= 10, 'traders at the stands ' + J(r));
    assert.ok(r.towns >= 5 && r.taverns >= 5 && r.rails === r.taverns, 'a rail at every tavern of world ' + seed + ': ' + J(r));
    if (seed === 4242) assert.ok(r.inns > 5 && r.innRails === r.inns && r.pools * 3 >= r.inns, 'and at every inn, a trough beside many: ' + J(r));
    assert.deepEqual(r.bad, [], 'none in the way in world ' + seed);
  }
  await page.evaluate(() => { const R = realmstead; R.newWorld(4242); R.INTRO.on = false; R.step(5, 1 / 30); __S.lay(); });
});

test('a horse that has learnt nothing stays where it is tied, a day and a half on; untied it is what it was', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, p = S.gate(), out = {}; S.clear(); S.go(...S.at(p, 0.6, 5.5)); R.step(10, 1 / 30); const m = S.horse(P.x + 1.2, P.z); S.run(/Ride/); out.up = P.riding === m; S.go(...S.at(p, 0.6, 3.6)); R.step(3, 1 / 30);
    out.offer = S.acts().filter(l => /^Tie/.test(l)); out.tied = S.run(/^Tie/); out.down = !P.riding; out.held = S.held(m, 25); const q = E('tthSpot')(p, 0), off = () => +Math.hypot(m.x - q[0], m.z - q[1]).toFixed(2); out.near = [off(), +Math.abs(Math.sin((m.face - q[2]) / 2)).toFixed(3)];
    S.wait(20); out.by = off(); S.go(p.x + 330, p.z + 40); S.wait(6); E('time=time+1.5'); S.wait(12); out.away = off(); S.go(...S.at(p, 0.5, 5.2)); S.wait(3); out.after = [off(), !!(m.tth && m.tth.k)];
    S.go(...S.at(p, 1.3, 2.4)); R.step(4, 1 / 30); out.un = S.run(/^Untie/); out.free = !m.tth; S.go(p.x + 40, p.z + 90); E('horseRec')(m); for (let i = 0; i < 120 && off() < 6; i++) S.wait(1); out.gone = off(); return out; });
  assert.ok(r.up && r.offer.length === 1 && r.tied && r.down, 'ridden up to it, tied, and you stand beside it: ' + J(r));
  assert.ok(r.held && r.near[0] < 0.06 && r.near[1] < 0.03, 'it walks to its place and turns to the post: ' + J(r));
  assert.ok(r.by < 0.5 && r.away < 0.5 && r.after[0] < 0.5 && r.after[1], 'still there after a day and a half: ' + J(r));
  assert.ok(r.un && r.free && r.gone > 3, 'untied, it wanders as an untaught horse does: ' + J(r));
});

test('the rope runs from under its chin to the ring, to three centimetres, and never through the ground', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, r0 = S.rail(), out = { ends: [], low: 9, L: [] }; S.clear(); S.go(...S.at(r0, 0, 5.6)); let p = r0; for (let i = 0; i < 40; i++) { S.wait(0.5); p = E('TTH').by.get(r0.k); if (i > 5 && p && p.g) break; } const free = E('tthFreeAt')(p), a = S.horse(...S.at(p, 1, 6)), b = S.horse(...S.at(p, -1, 6)), H = [a, b].slice(0, free.length); H.forEach((m, i) => E('tthDo')('tie', m, E('MY_ID'), p, free[i])); H.forEach(m => S.held(m, 30)); out.n = H.length; S.wait(2);
    const iron = p.g && p.g.children[0].geometry, A = iron && iron.attributes, g = p.g; out.drawn = !!iron;
    for (let k = 0; k < 40; k++) { R.step(9, 1 / 30); for (const m of H) { const r = E('TTHR').L.indexOf(m); if (r < 0) { out.ends.push(['none']); continue; } const c = E('tthChin')(m, [0, 0, 0]), s = S.ring(r, 0), e = S.ring(r, 15);
      // the ring's own metal: its lowest point at this place
      const B = m.rig.beast, i = m.tth.i, x = E('tthAt')(p, i); let lo = 9, at = null; for (let v = 0; v < A.surf.count; v++) { if (Math.abs(A.surf.getX(v) - 0.32) > 0.01 || Math.abs(A.position.getX(v) - x) > 0.07) continue; const y = A.position.getY(v); if (y < lo) { lo = y; at = [A.position.getX(v), y, A.position.getZ(v)]; } } const w = at && new THREE.Vector3(...at).applyMatrix4(g.matrixWorld);
      out.ends.push([+Math.hypot(c[0] - s[0], c[1] - s[1], c[2] - s[2]).toFixed(3), w ? +Math.hypot(w.x - e[0], w.y - e[1], w.z - e[2]).toFixed(3) : 9, !!B]); for (let j = 0; j < 22; j++) { const q = S.ring(r, j); out.low = Math.min(out.low, q[1] - R.groundAt(q[0], q[2])); } let l = 0; for (let j = 1; j < 16; j++) { const u = S.ring(r, j - 1), v = S.ring(r, j); l += Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]); } out.L.push(+l.toFixed(2)); } }
    out.gap = H.length > 1 ? +Math.hypot(a.x - b.x, a.z - b.z).toFixed(2) : 9; return out; });
  assert.ok(r.n >= 1 && r.drawn, 'horses tied at the tavern’s rail: ' + J({ n: r.n, drawn: r.drawn }));
  assert.ok(r.ends.every(e => e[0] <= 0.03 && e[1] <= 0.03), 'from collar to ring: ' + J(r.ends.filter(e => !(e[0] <= 0.03 && e[1] <= 0.03)).slice(0, 5)));
  assert.ok(r.low > 0.005, 'never in the ground: ' + r.low); assert.ok(Math.max(...r.L) < 1.4 && Math.min(...r.L) > 1.1, 'one length whatever the head does: ' + Math.min(...r.L) + ' to ' + Math.max(...r.L)); assert.ok(r.gap > 1.1, 'each its own place: ' + r.gap);
});

test('a second horse on the rope keeps with you over three hundred metres of rough land, and is never in you', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, out = { far: 0, near: 99, d: [] }; S.clear();
    // open country with some slope to it, three hundred metres of it in a line
    let best = null; const g = R.groundAt; for (let k = 0; k < 700 && !best; k++) { const a = k * 2.399, d = 160 + k * 1.6, x = R.spawn.x + Math.cos(a) * d, z = R.spawn.z + Math.sin(a) * d, b = k * 0.7, ux = Math.sin(b), uz = Math.cos(b); let ok = true, up = 0; for (let s = 0; s <= 330 && ok; s += 4) { const h = g(x + ux * s, z + uz * s), n = g(x + ux * (s + 4), z + uz * (s + 4)); up += Math.abs(n - h); if (h < 1 || Math.abs(n - h) / 4 > 0.42 || R.cityOf(x + ux * s, z + uz * s, 12) || R.structs.some(q => Math.hypot(q.x - x - ux * s, q.z - z - uz * s) < 14) || E('featAt')(x + ux * s, z + uz * s)) ok = false; } if (ok && up > 22) best = { x, z, b, up }; }
    if (!best) return { none: 1 }; S.go(best.x, best.z); R.step(6, 1 / 30); const a = S.horse(P.x + 1.3, P.z, [2, 2, 1, 0, 0, 2]), b = S.horse(P.x - 1.6, P.z - 0.5, [2, 2, 0, 0, 0, 0]); out.led = (E('tthAsk')('lead', b), b.tth && b.tth.l === E('MY_ID')); E('mountHorse')(a); R.step(2, 1 / 30); out.up = P.riding === a;
    let at = 0, blocked = 0, side = 0; const x0 = P.x, z0 = P.z, K = R.keys, ux = Math.sin(best.b), uz = Math.cos(best.b); R.cam.yaw = best.b; K.KeyW = true; out.t = 0;
    for (let i = 0; i < 900; i++) { const px = P.x, pz = P.z; R.step(3, 1 / 30); S.fit(); out.t += 0.1; at = (P.x - x0) * ux + (P.z - z0) * uz; const off = (P.x - x0) * uz - (P.z - z0) * ux; if (Math.hypot(P.x - px, P.z - pz) < 0.35) blocked++; else blocked = Math.max(0, blocked - 1); side = blocked > 3 ? (side || (i & 1 ? 1.1 : -1.1)) : blocked ? side : 0; R.cam.yaw = best.b + (side || Math.max(-0.5, Math.min(0.5, -off * 0.06)));
      const d = Math.hypot(b.x - P.x, b.z - P.z); out.far = Math.max(out.far, d); out.near = Math.min(out.near, d); if (!(b.tth && b.tth.l)) { out.lost = +at.toFixed(0); break; } if (i % 20 === 0) out.d.push(+d.toFixed(1)); if (at > 300) break; }
    K.KeyW = false; R.step(30, 1 / 30); out.at = +at.toFixed(0); out.up2 = +best.up.toFixed(0); out.end = +Math.hypot(b.x - P.x, b.z - P.z).toFixed(2); out.near = +out.near.toFixed(2); out.far = +out.far.toFixed(2); out.riding = P.riding === a;
    // you get down, turn round and walk straight at it: it gives ground
    E('dismount')(); R.step(20, 1 / 30); out.foot = 9; for (let i = 0; i < 90; i++) { R.cam.yaw = Math.atan2(b.x - P.x, b.z - P.z); K.KeyW = i < 60; R.step(1, 1 / 30); out.foot = Math.min(out.foot, Math.hypot(b.x - P.x, b.z - P.z)); } K.KeyW = false; out.foot = +out.foot.toFixed(2); out.go = S.run(/^Let go/) && !b.tth; return out; });
  assert.ok(!r.none && r.led && r.up, 'a line of open country, one horse ridden, one led: ' + J(r));
  assert.ok(r.at >= 300 && !r.lost && r.riding, 'three hundred metres ridden: ' + J(r));
  assert.ok(r.end < 5 && r.far < 9, 'it is with you at the end, and never far on the way: ' + J(r)); assert.ok(r.near > 1.5, 'never in you: ' + J(r)); assert.ok(r.foot > 0.95 && r.go, 'walked at, it steps back; let go, it is free: ' + J(r));
});

test('what you leap on horseback the led one leaps behind you, clear of it; what is too high for it, it goes round', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, K = R.keys, g = R.groundAt, out = {}; S.clear();
    // the most level open ground near the start, eighty metres long and ten wide
    let L = null; for (let k = 0; k < 1200; k++) { const d = 40 + k * 0.5, x = R.spawn.x + Math.cos(k * 2.4) * d, z = R.spawn.z + Math.sin(k * 2.4) * d, a = k * 0.7, ux = Math.sin(a), uz = Math.cos(a); let w = 0; for (let f = -4; f <= 80 && w < 9; f += 4) for (const u of [-5, 0, 5]) { const X = x + ux * f + uz * u, Z = z + uz * f - ux * u; w = Math.max(w, g(X, Z) < 1 || R.cityOf(X, Z, 14) || R.structs.some(q => Math.hypot(q.x - X, q.z - Z) < 9) || E('objsNear')(X, Z, 3.6).some(o => E('OBJ')[o.t].col > 0) ? 9 : R.slopeAt(X, Z)); } if (!L || w < L.w) L = { x, z, a, w }; }
    out.level = +L.w.toFixed(2); if (L.w > 1) return out; const ux = Math.sin(L.a), uz = Math.cos(L.a), at = (f, u) => [L.x + ux * f + uz * u, L.z + uz * f - ux * u], along = q => (q.x - L.x) * ux + (q.z - L.z) * uz;
    const F = [-2, -1, 0, 1, 2].map(i => { const [x, z] = at(38 + E('TTHS'), i * 2.7); return E('buildFor')(E('MY_ID'), P.fac, { type: 'hitch', x, z, face: L.a }); }); out.rails = F.filter(Boolean).length; R.step(3, 1 / 30); const top = Math.max(...F.map(s => Math.max(...s.cols.map(w => w.hi))));
    const ride = (lv, stop) => { S.clear(); S.go(...at(0, 0)); R.step(2, 1 / 30); const a = S.horse(...at(0, 1.2), [0, 3, 1, 0, 0, 2]), b = S.horse(...at(-3, -1), lv); a.face = b.face = L.a; E('tthAsk')('lead', b); E('mountHorse')(a); const o = { up: P.riding === a, over: null, clear: 9, d: [], hops: 0, in: 0 }; let was = along(b), hop = null, mine = 0;
      R.cam.yaw = L.a; K.KeyW = K.ShiftLeft = true; for (let i = 0; i < 420; i++) { const f = along(P); if (!mine && f > 38 - 6.5) { K.Space = true; mine = 1; } else if (mine && mine++ > 3) K.Space = false; if (f > stop) K.KeyW = K.ShiftLeft = false; const off = (P.x - L.x) * uz - (P.z - L.z) * ux; R.cam.yaw = L.a - Math.max(-0.4, Math.min(0.4, off * 0.1)); R.step(1, 1 / 30); S.fit(); if (!P.riding) { o.fell = +f.toFixed(1); break; }
        if (b.hop && b.hop !== hop) { hop = b.hop; o.hops++; o.T = +hop.T.toFixed(2); o.len = +Math.hypot(hop.b[0] - hop.a[0], hop.b[1] - hop.a[1]).toFixed(1); } const q = along(b), y = E('mobY')(b), side = Math.abs((b.x - L.x) * uz - (b.z - L.z) * ux); if (Math.abs(q - 38) < 0.55 && side < 6.7) { o.clear = Math.min(o.clear, y - top); if (y < top) o.in++; } if (was < 38 && q >= 38 && !o.over) o.over = side < 6.7 ? 'over' : 'round'; was = q; if (i % 60 === 0) o.d.push(+Math.hypot(b.x - P.x, b.z - P.z).toFixed(1)); }
      K.KeyW = K.ShiftLeft = K.Space = false; for (let i = 0; i < 24 && (along(b) < 38 || Math.hypot(b.x - P.x, b.z - P.z) > 4.6); i++) { const q0 = along(b); S.wait(0.5); if (q0 < 38 && along(b) >= 38 && !o.over) o.over = 'round'; } o.end = +Math.hypot(b.x - P.x, b.z - P.z).toFixed(1); o.past = along(b) > 38; o.led = !!(b.tth && b.tth.l); o.mine = +along(P).toFixed(0); o.clear = +o.clear.toFixed(2); return o; };
    out.can = ride([0, 1, 1, 0, 0, 0], 62); for (const s of F) for (const w of s.cols) w.hi += 0.4; out.cannot = ride([0, 0, 1, 0, 0, 0], 39); S.clear(); for (const s of F) { const i = R.structs.indexOf(s); if (i >= 0) R.structs.splice(i, 1); if (s.group) E('scene').remove(s.group); } E('tthScan')(); return out; });
  assert.ok(r.rails === 5 && r.can.up && r.can.mine > 50, 'a fence of five rails, and you over it: ' + J(r));
  assert.ok(r.can.hops === 1 && r.can.over === 'over' && r.can.clear > 0.05 && r.can.in === 0, 'it leaps too, its feet above the rail: ' + J(r.can)); assert.ok(r.can.T > 0.4 && r.can.T < 1.1 && r.can.len < 14, 'a leap of a horse’s length and time: ' + J(r.can)); assert.ok(r.can.led && r.can.past && r.can.end < 6, 'and is with you again: ' + J(r.can));
  assert.ok(r.cannot.hops === 0 && r.cannot.in === 0 && r.cannot.past && r.cannot.led && r.cannot.end < 6, 'too high for it: it comes round the end: ' + J(r.cannot));
});

test('through deep water the led one swims behind you if it has learnt to; else it stays on the bank and the rope slips', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, K = R.keys, g = R.groundAt, out = {}; S.clear();
    // deep water and the bank it is entered from, with twelve metres of it ahead
    let W = null; for (let r = 60; r < 420 && !W; r += 5) for (let a = 0; a < 6.28 && !W; a += 0.03) { const x = R.spawn.x + Math.cos(a) * r, z = R.spawn.z + Math.sin(a) * r; if (g(x, z) > -2) continue; for (let b = 0; b < 6.28; b += 0.5) { let d = 0; while (d < 40 && g(x - Math.sin(b) * d, z - Math.cos(b) * d) < 0.4) d++; let deep = 0; while (deep < 12 && g(x + Math.sin(b) * deep, z + Math.cos(b) * deep) < -1.9) deep++; const bx = x - Math.sin(b) * (d + 3), bz = z - Math.cos(b) * (d + 3); if (d < 30 && deep >= 8 && g(bx, bz) > 0.3 && g(bx, bz) < 3 && R.slopeAt(bx, bz) < 0.5) { W = { x: bx, z: bz, a: b }; break; } } }
    out.water = !!W; if (!W) return out;
    const ride = n => { S.clear(); S.go(W.x, W.z); R.step(2, 1 / 30); const a = S.horse(W.x + 1, W.z, [3, 0, 0, 0, 0, 2]), b = S.horse(W.x - Math.sin(W.a) * 2.6, W.z - Math.cos(W.a) * 2.6, [n, 0, 0, 0, 0, 0]); E('tthAsk')('lead', b); E('mountHorse')(a); S.go(W.x, W.z); R.cam.yaw = W.a; K.KeyW = true; const o = { you: 0, it: 0, low: 9, far: 0 }; let wet = 0;
      for (let i = 0; i < 900 && wet < 150; i++) { R.step(1, 1 / 30); S.fit(); const d = -g(P.x, P.z), e = -g(b.x, b.z); if (d > 1.5) wet++; if (wet) o.far = Math.max(o.far, Math.hypot(P.x - b.x, P.z - b.z)); o.you = Math.max(o.you, d); o.it = Math.max(o.it, e); if (e > 1.5) o.low = Math.min(o.low, E('mobY')(b)); if (!b.tth && wet > 90) break; }
      K.KeyW = false; o.led = !!(b.tth && b.tth.l); o.up = !!P.riding; o.dead = !!b.dead; for (const k of ['you', 'it', 'low', 'far']) o[k] = +o[k].toFixed(2); return o; };
    out.can = ride(3); out.cannot = ride(0); S.clear(); return out; });
  assert.ok(r.water, 'a river near the start'); assert.ok(r.can.up && r.can.you > 1.5 && r.can.it > 1.5 && r.can.led && r.can.far < 9, 'it swims behind you: ' + J(r.can)); assert.ok(r.can.low > -1.5, 'its back at the water’s face, not on the bed: ' + J(r.can));
  assert.ok(r.cannot.you > 1.5 && r.cannot.it < 0.6 && !r.cannot.led && !r.cannot.dead, 'untaught it stays on the bank: ' + J(r.cannot));
});

test('a pack saddle is bought where horses are kept; goods go in and out by the card, are kept in a save, go with a thief and come back', { timeout: 240000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, S = __S, P = R.player, out = {}; S.clear(); const c = S.towns()[0], q = E('townSpots')(c).find(s => s.kind === 'coach'), inn = S.inn(), st = inn.stations.find(s => s.kind === 'stable'); E('inv').coins = 200; E('inv').wood = 50; E('inv').grain = 40; E('inv').packsaddle = 0; S.go(st.x, st.z); S.wait(1); P.riding = null; const m = S.horse(P.x + 2, P.z + 1, [1, 1, 0, 0, 0, 0]);
    const a = S.act(/Pack saddle/), c0 = E('inv').coins; out.label = a && a.label; E('inv').coins = 200; if (a) a.run(); out.on = !!m.tpk; out.coins = 200 - E('inv').coins; out.c0 = c0; S.go(m.x + 1.2, m.z); R.step(2, 1 / 30); out.acts = S.acts().filter(l => /Pack|Lead|Ride|Take off/.test(l)); E('mountHorse')(m); out.up = [!P.riding, !!(m.tth && m.tth.l === E('MY_ID'))]; E('tthDo')('free', m); S.run(/^Pack /); const el = document.getElementById('shop'), B = () => [...document.querySelectorAll('#shop-body [data-shop]')]; out.open = !el.hidden; out.words = document.getElementById('shop-body').innerText.split(/\s+/).filter(w => /[a-z]/i.test(w)).length;
    const click = k => { const b = B().find(b => b.dataset.shop === k); if (b) b.click(); return !!b; }; out.in = click('in-wood'); out.wood = [E('inv').wood | 0, m.tpk.g.wood]; click('in-grain'); out.full = E('tthCount')(m); out.grain = [E('inv').grain | 0, m.tpk.g.grain]; click('out-wood'); out.back = [E('inv').wood | 0, m.tpk.g.wood || 0]; out.none = !m.tpk.g.wood; E('hideOverlay')('shop'); out.look = [E('tthFull')(m)]; R.step(4, 1 / 30); out.drawn = !!m.rig.pk;
    // kept in a save, tied as it was
    const p = E('tthInn')(inn); E('tthOn')(p); const F = E('tthFreeAt')(p); E('tthDo')('tie', m, E('MY_ID'), p, F[0]); S.held(m, 30); const was = [+m.x.toFixed(1), +m.z.toFixed(1)], g = JSON.stringify(m.tpk.g), d = JSON.parse(JSON.stringify(R.serialize())); R.loadGame(d); R.INTRO.on = false; S.wait(2); const n = E('horsesOf')(E('MY_ID'))[0]; out.saved = [!!n, n && n.tpk && JSON.stringify(n.tpk.g) === g, n && n.tth && n.tth.k === p.k, n && Math.hypot(n.x - was[0], n.z - was[1]) < 0.3]; if (!n) return out;
    // an older save, which knows nothing of all this
    const o = JSON.parse(JSON.stringify(d)); delete o.tth; for (const q of o.mobs) delete q.tth; R.loadGame(o); R.INTRO.on = false; S.wait(1); const v = E('horsesOf')(E('MY_ID'))[0]; out.old = [!!v, v && !v.tth && !v.tpk]; R.loadGame(d); R.INTRO.on = false; S.wait(1);
    // by night a thief: you are away, he has it with all it carries; you follow, he lets go
    const h = E('horsesOf')(E('MY_ID'))[0]; S.go(h.x + 420, h.z); S.wait(1); E('HTHIEF').every = 6000; out.rob = E('tthRob')(h); out.stolen = [!!h.stl, !h.tth, JSON.stringify(h.tpk && h.tpk.g) === g, Math.round(Math.hypot(h.stl.b[0] - h.stl.a[0], h.stl.b[1] - h.stl.a[1]))]; S.go(h.x + 60, h.z); S.wait(2); out.led = !!h.thf; for (let k = 0; k < 40 && h.thf; k++) { S.go(h.x + 5, h.z); S.wait(0.5); } out.again = [!h.thf, !h.stl, !h.dead, h.owner === E('MY_ID'), JSON.stringify(h.tpk && h.tpk.g) === g];
    S.go(h.x + 500, h.z); E('tthDo')('tie', h, E('MY_ID'), p, F[0]); h.tth.go = 0; S.wait(1); E('tthRob')(h); E('time=time+2.2'); S.go(h.x + 400, h.z); S.wait(3); out.lost = [!!h.dead, E('horsesOf')(E('MY_ID')).length]; E('HTHIEF').every = 1e12; return out; });
  assert.ok(/Pack saddle · 25/.test(r.label || '') && r.on && r.coins === 25, 'bought for 25, on your horse at once: ' + J(r));
  assert.ok(r.acts.some(l => /^Pack /.test(l)) && r.acts.some(l => /^Lead /.test(l)) && r.open && r.words < 45, 'its one panel: ' + J(r)); assert.ok(!r.acts.some(l => /^Ride/.test(l)) && r.up[0] && r.up[1], 'under a pack it is led, not ridden: ' + J([r.acts, r.up]));
  assert.deepEqual([r.wood, r.full, r.grain, r.back, r.none, r.drawn], [[0, 50], 60, [30, 10], [50, 0], true, true], 'sixty pieces and no more, in and out: ' + J(r));
  assert.deepEqual([r.saved, r.old], [[true, true, true, true], [true, true]], 'saved with what it holds and where it is tied; an old save loads: ' + J(r));
  assert.ok(r.rob && r.stolen[0] && r.stolen[1] && r.stolen[2] && r.stolen[3] > 200, 'stolen by night with all it carries: ' + J(r)); assert.deepEqual([r.led, r.again], [true, [true, true, true, true, true]], 'caught up with, he lets go: ' + J(r)); assert.deepEqual(r.lost, [true, 0], 'not followed, it is gone with its goods: ' + J(r));
});

test('other people’s horses stand in town; one untied unseen is yours, seen it is a theft', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, out = { per: [] }; S.clear(); const F0 = E('stablesOf')(E('MY_ID')).length;
    for (const c of S.towns().slice(0, 6)) { const L = S.town(c), v = L.find(p => p.t === 'tavern') || L[0]; S.go(...S.at(v, 0, 6)); S.wait(1); const n = E('TTH').HL.length, d = E('TTH').HL.every(h => { const p = h.p; return p.one || E('tthFreeAt')(p).length > 0; }); out.per.push([c.kind, n, d]); }
    const T = E('TTH'), H = () => T.HL.filter(h => h.rig && h.p.c && E('tthRealm')(h.p)); let c = null; for (const q of S.towns()) { S.go(q.x, q.z); S.wait(2); for (let k = 0; k < 20 && T.HL.some(h => !h.rig); k++) S.wait(0.3); if (H().length > 1) { c = q; break; } } if (!c) return Object.assign(out, { none: 1 });
    const take = seen => { const h = H()[0], q = E('rotL')(h.x, h.z, h.face, 1.1, 0.3); S.go(...q); R.step(2, 1 / 30); const real = E('watchers'); E('window.__w=watchers'); const w = E('mobs').find(m => m.fac === c.t.fac && !m.dead && (m.kind === 'citizen' || m.kind === 'soldier')); E('watchers=()=>window.__seen?[window.__seen]:[]'); window.__seen = seen ? w : null; const F = E('facById')[c.t.fac], law0 = JSON.stringify(E('lawOf')(F, E('MY_ID')) || {}); const a = S.act(/not yours/); const o = { offer: !!a && !!a.bad, w: !!w }; if (a) a.run(); R.step(6, 1 / 30); const m = E('tthMine')(); o.mine = !!m && m.owner === E('MY_ID') && !!m.tth.l; o.there = T.HL.includes(h); o.law = JSON.stringify(E('lawOf')(F, E('MY_ID')) || {}) !== law0; E('watchers=window.__w'); return [o, m]; };
    const [u, m] = take(false); out.unseen = u; out.known = !!(m && m.tht && m.tht.f === c.t.fac); S.clear(); out.stay = (S.wait(2), T.HL.length); const [v] = take(true); out.seen = v; S.clear(); E('heatOff')(); const F = E('facById')[c.t.fac]; F.law = null; return out; });
  assert.ok(!r.none && r.per.every(q => q[1] >= 1 && q[1] <= 6 && q[2]) && r.per.some(q => q[1] >= 2), 'two to six in a town, a place free at every rail: ' + J(r.per));
  assert.ok(r.unseen.offer && r.unseen.mine && !r.unseen.there && !r.unseen.law && r.known, 'unseen: on your rope, no crime, but known for a day: ' + J(r));
  assert.ok(r.seen.w && r.seen.mine && r.seen.law, 'seen: a theft like any other: ' + J(r));
});

test('a rail of your own is built from the wheel and holds two', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, out = {}; S.clear(); let at = null; for (let k = 0; k < 400 && !at; k++) { const a = k * 2.399, d = 60 + k * 1.3, x = R.spawn.x + Math.cos(a) * d, z = R.spawn.z + Math.sin(a) * d; let w = 0; for (let b = 0; b < 6.28; b += 0.5) for (const r of [2, 5]) w = Math.max(w, Math.abs(R.groundAt(x + Math.cos(b) * r, z + Math.sin(b) * r) - R.groundAt(x, z))); if (R.groundAt(x, z) > 1.5 && w < 0.35 && !R.cityOf(x, z, 40) && !E('ownerAt')(x, z) && !R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 16) && !E('objsNear')(x, z, 9).length) at = [x, z]; } if (!at) return { none: 1 };
    out.wheel = E('WSEC').land.some(q => q[1].includes('hitch')) && !!E('ICONS').hitch; E('inv').wood = 20; S.go(...at); R.step(3, 1 / 30); let s = null; for (let k = 0; k < 16 && !s; k++) { R.cam.yaw = k * 0.4; P.build = 'hitch'; R.step(1, 1 / 30); const q = R.placementSpot('hitch'); out.why = q.why; if (!q.ok) continue; R.tryPlace('hitch'); s = R.structs.find(q => q.type === 'hitch') || null; } P.build = null; if (!s) return out; out.built = true; out.wood = E('inv').wood; S.wait(1); const p = E('TTH').by.get('s' + s.id); out.post = !!p && p.n; if (!p) return out; out.free = E('tthFreeAt')(p).length;
    const a = S.horse(...S.at(p, 0.5, 5), [0, 0, 0, 0, 0, 0]), b = S.horse(...S.at(p, -1, 5), [0, 0, 0, 0, 0, 0]); S.go(...S.at(p, 0.5, 4.2)); E('tthAsk')('lead', b); E('mountHorse')(a); S.go(...S.at(p, 0.5, 3.6)); R.step(3, 1 / 30); out.tie = S.run(/^Tie/); S.held(a, 30); S.held(b, 30); out.both = [a, b].map(m => !!(m.tth && m.tth.k === p.k && !m.tth.go)); out.gap = +Math.hypot(a.x - b.x, a.z - b.z).toFixed(2); out.full = E('tthFreeAt')(p).length;
    // it holds you, and so do they
    const e = { x: p.x, z: p.z, y: p.y, r: 0.35 }; R.pushOut(e, true); out.holds = +Math.hypot(e.x - p.x, e.z - p.z).toFixed(2); const h = { x: a.x, z: a.z, y: a.y, r: 0.35 }; R.pushOut(h, true); out.solid = +Math.hypot(h.x - a.x, h.z - a.z).toFixed(2);
    // torn down, it holds nobody any more
    E('removeStruct')(s); S.wait(1.5); out.down = [!E('TTH').by.has(p.k), !a.tth, !b.tth, !a.dead && !b.dead];
    // a post by the way that another road has struck off the list stays while a horse is tied to it
    S.clear(); S.lay(); E('tthRoads')(); const T = E('TTH'); let w = null; for (const o of [...T.R.values()].slice(0, 12)) { S.go(o.x + 6, o.z + 6); S.wait(1.5); if (o.p) { w = o; break; } } if (!w) return out; const q = w.p, m = S.horse(...S.at(q, 0.4, 4)); S.go(...S.at(q, 0.5, 5)); E('tthDo')('tie', m, E('MY_ID'), q, q.n - 1); out.roadHeld = S.held(m, 30); T.R.delete(q.k); E('tthOff')(q); S.wait(1.5); const n = T.by.get(q.k); out.road = n ? [+Math.hypot(n.x - q.x, n.z - q.z).toFixed(3), +Math.abs(Math.sin((n.ry - q.ry) / 2)).toFixed(3), n.n >= 1, !!(m.tth && m.tth.k === q.k)] : 'gone'; return out; });
  assert.ok(!r.none && r.wheel && r.built && r.wood === 14, 'on the wheel, six wood: ' + J(r)); assert.ok(r.post === 2 && r.free === 2 && r.tie && r.both[0] && r.both[1] && r.full === 0 && r.gap > 1.1, 'the ridden and the led one side by side: ' + J(r)); assert.ok(r.holds > 0.3 && r.solid > 0.3, 'rail and horses hold you: ' + J(r)); assert.deepEqual(r.down, [true, true, true, true], 'torn down, both are loose: ' + J(r));
  assert.ok(r.roadHeld && Array.isArray(r.road) && r.road[0] < 0.05 && r.road[1] < 0.02 && r.road[2] && r.road[3], 'a post by the way stays while a horse is tied to it: ' + J(r));
});

test('your rail stands where you look, turned as you like, at once: close before a tavern or a shop, never before its door or its counter', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, P = R.player, A = E('AIM'), C = E('CAMV'), g = R.groundAt, out = {}, r2 = v => +v.toFixed(2); S.clear();
    let at = null; for (let k = 0; k < 900 && !at; k++) { const a = k * 2.399, d = 70 + k * 1.1, x = R.spawn.x + Math.cos(a) * d, z = R.spawn.z + Math.sin(a) * d; let w = 0; for (let b = 0; b < 6.28; b += 0.4) for (const q of [4, 9, 15]) { const X = x + Math.cos(b) * q, Z = z + Math.sin(b) * q; w = Math.max(w, g(X, Z) < 1.2 || E('onRoad')(X, Z, 2) || E('ownerAt')(X, Z) ? 9 : Math.abs(g(X, Z) - g(x, z)) / (q < 5 ? 1 : 2)); } if (w < 0.4 && !R.cityOf(x, z, 60) && !E('innAt')(x, z) && !R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 40)) at = [x, z]; } if (!at) return { none: 1 };
    const keep = [A.near, C.fp, C.always, R.cam.dist]; A.near = false; C.fp = true; C.always = false; R.cam.dist = 0.01; E('inv').wood = 20;
    // a tavern facing south (+z), its front at z = 4.8, its door at x = 3.1; you stand before it and look at a point of the ground
    const T = E('buildFor')(E('MY_ID'), P.fac, { type: 's_tavern', x: at[0], z: at[1], face: 0 }, true), W = [T.x, T.z], F = 4.8; S.go(W[0] + 3.1, W[1] + F + 15); __pump(40, 16.7);
    const look = (x, z) => { S.go(W[0] + x, W[1] + F + 15); P.build = 'hitch'; const X = W[0] + x, Z = W[1] + F + z, d = Math.hypot(X - P.x, Z - P.z); R.cam.yaw = Math.atan2(X - P.x, Z - P.z); R.cam.pitch = Math.atan2(P.y + 1.82 - g(X, Z), d) + 0.35; const q = R.placementSpot('hitch'); return { ok: q.ok, why: q.why, off: r2(Math.hypot(q.x - X, q.z - Z)), face: r2(q.face), q }; };
    out.way = E('setWay')('hitch'); const door = look(3.1, 2.4), sill = look(0.9, 2.6), good = look(3.1, 3.75); for (const [k, q] of Object.entries({ door, sill, good })) out[k] = [q.ok, q.why, q.off, q.face];
    // how near the wall its rail may come where there is neither door nor counter
    out.near = null; for (let z = 0.5; z < 4 && out.near === null; z += 0.05) if (!E('setBad')('hitch', W[0] - 1.9, W[1] + F + z, 0)) out.near = r2(z - 1.4);
    // the mouse wheel turns it; what you see is the rail itself, there
    P.build = 'hitch'; for (let i = 0; i < 6; i++) E('setTurn')({ deltaY: 100, deltaMode: 0 }); out.turned = r2(Math.abs(Math.sin(R.placementSpot('hitch').face - good.q.face))); for (let i = 0; i < 6; i++) E('setTurn')({ deltaY: -100, deltaMode: 0 }); const q = R.placementSpot('hitch'); out.back = r2(q.face); for (let i = 0; i < 60; i++) E('setDraw')(1 / 30); const G = E('SDN').g; out.ghost = G ? [r2(Math.hypot(G.position.x - q.x, G.position.z - q.z)), Math.round(G.children[1].geometry.index.count / 3)] : null;
    const n0 = R.structs.length; R.tryPlace('hitch'); P.build = null; const s = R.structs.find(q => q.type === 'hitch'); out.n = R.structs.length - n0; out.site = R.structs.some(q => q.type === '~hitch'); out.wood = E('inv').wood; if (!s) return out; out.there = [r2(Math.hypot(s.x - q.x, s.z - q.z)), r2(s.face - q.face)]; S.wait(1.5); const p = E('TTH').by.get('s' + s.id); if (!p) return out; out.gap = r2(p.z - (W[1] + F));
    // two horses at it, neither in the tavern's things; the way to its door stays free
    const H = [S.horse(p.x + 0.5, p.z + 5, [0, 0, 0, 0, 0, 0]), S.horse(p.x - 1, p.z + 5, [0, 0, 0, 0, 0, 0])]; H.forEach((h, i) => E('tthDo')('tie', h, E('MY_ID'), p, i)); out.held = H.map(h => S.held(h, 30)); out.in = H.filter(h => [-1.2, -0.6, 0, 0.6, 1.2].some(u => T.cols.some(w => !w.off && E('colHit')(w, h.x + Math.sin(h.face) * u, h.z + Math.cos(h.face) * u, 0.3)))).length;
    out.way2 = 0; for (let t = 0.5; t < 1.75; t += 0.25) { const X = W[0] + 3.1, Z = W[1] + F + t, e = { x: X, z: Z, y: Math.max(g(X, Z), T.y), r: 0.34 }; for (const w of [...E('TTH').g.values()].flat()) E('collideW')(e, w); for (const w of s.cols) E('collideW')(e, w); out.way2 = Math.max(out.way2, r2(Math.hypot(e.x - X, e.z - Z))); }
    // a shop set down with its door on the rail is refused, with its back to it it is not
    const bad = f => E('tthSetBad')('s_butcher', s.x, s.z + 1.7 + 0.7 + 4.3, f); out.shop = [bad(Math.PI), bad(0)];
    const at0 = [p.x, p.z, p.ry], d = JSON.parse(JSON.stringify(R.serialize())); R.loadGame(d); S.wait(1.5); const s2 = R.structs.find(q => q.type === 'hitch'), p2 = s2 && E('TTH').by.get('s' + s2.id); out.kept = p2 ? [r2(Math.hypot(p2.x - at0[0], p2.z - at0[1])), r2(p2.ry - at0[2]), E('mobs').filter(m => m.tth && m.tth.k === p2.k).length] : null;
    S.clear(); for (const q of R.structs.filter(q => q.type === 'hitch' || q.type === 's_tavern')) E('removeStruct')(q); [A.near, C.fp, C.always, R.cam.dist] = keep; __pump(40, 16.7); return out; });
  assert.ok(!r.none && r.way, 'set down like a building: ' + J(r)); assert.ok(!r.door[0] && /door/.test(r.door[1]) && !r.sill[0] && /door|sign/.test(r.sill[1]), 'not before the door, nor the counter (its trade sign hangs there too): ' + J(r)); assert.ok(r.good[0] && r.good[2] < 0.5 && Math.abs(r.good[3]) < 0.01, 'two metres before the front, where you look, in line with it: ' + J(r)); assert.ok(r.near !== null && r.near < 1.3, 'close to the wall beside them: ' + J(r));
  assert.ok(r.turned > 0.99 && Math.abs(r.back) < 0.01, 'the mouse wheel turns it: ' + J(r)); assert.ok(r.ghost && r.ghost[0] < 0.05 && r.ghost[1] > 500, 'you see the rail itself there first: ' + J(r)); assert.ok(r.n === 1 && !r.site && r.wood === 14 && r.there[0] < 0.02 && Math.abs(r.there[1]) < 0.01, 'it stands at once, for six wood: ' + J(r));
  assert.ok(r.gap > 1.7 && r.gap < 2.6 && r.held.every(v => v) && r.in === 0 && r.way2 < 0.02, 'two horses at it, the door’s way free: ' + J(r)); assert.ok(r.shop[0] && !r.shop[1], 'no shop’s door on a rail: ' + J(r)); assert.ok(r.kept && r.kept[0] < 0.02 && Math.abs(r.kept[1]) < 0.01 && r.kept[2] === 2, 'saved and loaded it stands as it stood, both horses at it: ' + J(r));
});

test('twenty tied horses in a town cost next to nothing a frame', { timeout: 240000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, S = __S, out = {}; S.clear(); const p = S.rail(), T = E('TTH'); S.go(...S.at(p, 0, 7)); S.wait(3); const base = T.HL[0]; if (!base) return { none: 1 };
    // the town's own, and more of the same put beside them: twenty in all
    E('window.__st=tthStock; tthStock=()=>0'); let k = 0; while (T.HL.length < 20) { const a = k++ * 0.7, q = [p.x + Math.cos(a) * (6 + k * 1.6), p.z + Math.sin(a) * (6 + k * 1.6)], h = Object.assign({}, base, { key: 'x' + k, rig: null, acc: 0, x: q[0], z: q[1], y: R.groundAt(...q), tth: Object.assign({}, base.tth, { x: q[0], z: q[1] }), _tc: null }); T.HL.push(h); }
    for (let i = 0; i < 400 && T.HL.some(h => !h.rig); i++) R.step(1, 1 / 30); out.n = T.HL.filter(h => h.rig).length; const t = []; for (let i = 0; i < 400; i++) { const a = performance.now(); E('tthShow')(1 / 60); E('tthTick')(1 / 60); t.push(performance.now() - a); } E('tthStock=window.__st'); t.sort((a, b) => a - b); out.mid = +t[200].toFixed(3); out.mean = +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(3); out.p95 = +t[380].toFixed(3); for (const h of T.HL.filter(h => /^x/.test(h.key))) { E('tthUnrig')(h); T.HL.splice(T.HL.indexOf(h), 1); } return out; });
  assert.ok(!r.none && r.n === 20, 'twenty stand there: ' + J(r)); assert.ok(r.mid < 0.9, 'their share of a frame (on a loaded machine; the bench has the real number): ' + J(r));
});

test('no errors', () => { assert.deepEqual(errors, []); });
