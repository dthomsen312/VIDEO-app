// Flowers and bushes are picked by hand, never punched; real wild flowers, each where and when it grows; each a card in the bag
// that can be turned into fiber or planted on one's own land (edits246, parts/flowers.js). The owner, 1 January: "Also with flowers,
// I don't want the player to have to punch them to take them out of the ground, period. They should have to pick them. You could punch
// things like stone and trees, but you shouldn't have to punch flowers and bushes to get them in your inventory. There should be
// different types of flowers too that the player can collect. And if they want to, they can turn any of them into fibers. But at a core,
// if they want to as well, they can go into their inventory, choose the flower of their liking, and go around their land and place the
// flowers down to decorate their lands."
// Played by looking at things out of one's own eyes (window.__near off), in world 4242 with a fire of one's own.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/flowers.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openOwn } from './ownhelp.mjs';

const J = v => JSON.stringify(v), T = { timeout: 300000 };
let browser, page, errors, ev;

// how many flowers bloomed within 60 m of these places before (the live page of 31 December, spring, seed 4242)
const MEAD = [-43.6, -655.9], WOOD = [-220, -720], FIELD = [178, -1733], TREES = [-280, -660];   // a meadow, a river's bank, by a town's corn, under trees

before(async () => {
  ({ browser, page, errors, ev } = await openOwn());
  await ev(() => {
    const R = realmstead, P = R.player, E = __E, S = __S, F = window.__F = {};
    F.has = n => S.get(n) !== undefined;
    if (F.has('flwWarm')) E('flwWarm')();   // (the loading card makes their shapes and pictures in play; the tests' pages have none)
    F.line = () => { const e = document.getElementById('aim'); return !e || e.hidden ? '' : e.innerText.replace(/\s+/g, ' ').trim(); };
    F.down = c => window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true, cancelable: true }));
    F.up = c => window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c, bubbles: true }));
    F.tap = c => { F.down(c); __pump(1, 16.7); F.up(c); __pump(1, 16.7); };
    F.mouse = (t, b = 0) => (t === 'mouseup' ? window : E('cvs')).dispatchEvent(new MouseEvent(t, { button: b, bubbles: true, cancelable: true }));
    F.click = () => { F.mouse('mousedown'); __pump(2, 16.7); F.mouse('mouseup'); __pump(1, 16.7); };
    // everyone and every beast a long way off, so that nothing stands in the way
    F.clear = () => { for (const m of R.mobs) if (Math.hypot(m.x - P.x, m.z - P.z) < 40) { m.x += 300; m.home = null; } };
    F.go = (x, z, n = 30) => { S.put(x, z); F.clear(); __pump(n, 16.7); S.put(x, z); };
    // till every square of land round here has its ground cover
    F.grown = (r = 60) => { const C = E('chunks'), ck = E('ck'); for (let i = 0; i < 400; i++) { let all = true; for (let x = P.x - r; x <= P.x + r; x += 24) for (let z = P.z - r; z <= P.z + r; z += 24) { const c = C.get(ck(Math.floor(x / 48), Math.floor(z / 48))); if (!c || !c.decorList && !c.decor) all = false; } if (all) return true; S.put(P.x, P.z); __pump(2, 16.7); } return false; };
    // the flowers that bloom now within r of a place
    F.bloom = (x, z, r) => { const out = []; for (const c of E('chunks').values()) if (c.decorList && c.decorList.flower) for (const it of c.decorList.flower.slice(0, c.decorN.flower)) if (Math.hypot(it.x - x, it.z - z) < r) out.push(it); return out; };
    F.kind = it => F.has('FLWK') && it.k !== undefined ? E('FLWK')[it.k].k : 'one';
    F.tally = L => { const n = {}; for (const it of L) { const k = F.kind(it); n[k] = (n[k] || 0) + 1; } return n; };
    F.season = d => { R.setTime(d); S.noon(); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; __pump(90, 16.7); };
    // the nearest living plant of a kind to where one stands, its square grown
    F.plant = t => { let b = null, bd = 1e9; const cx = Math.floor(P.x / 48), cz = Math.floor(P.z / 48); for (let r = 0; r < 14 && !(b && r * 48 - 48 > bd); r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const c = R.chunkAt(cx + i, cz + j); for (const o of c.objs || []) { const d = Math.hypot(o.x - P.x, o.z - P.z); if (o.t === t && o.alive && !o.cleared && d < bd && E('slopeAt')(o.x, o.z) < 0.5 && R.groundAt(o.x, o.z) > 1 && !E('cityOf')(o.x, o.z, 20)) { b = o; bd = d; } } } return b; };
    // beside a thing (a step and a half off, on open ground), looking at it out of one's own eyes
    F.face = (x, z, d = 1.5, up = 0) => { let a = 0; for (let i = 0; i < 12; i++) { a = i * 0.52; const u = x + Math.sin(a) * d, v = z + Math.cos(a) * d; if (Math.abs(R.groundAt(u, v) - R.groundAt(x, z)) < 0.5 && !E('objsNear')(u, v, 1.1).some(o => o.alive && E('OBJ')[o.t].col > 0) && !E('structFootAt')(u, v)) break; }
      S.put(x + Math.sin(a) * d, z + Math.cos(a) * d); F.clear(); S.look(x, z); R.cam.pitch -= up; __pump(10, 16.7); S.put(x + Math.sin(a) * d, z + Math.cos(a) * d); S.look(x, z); R.cam.pitch -= up; __pump(8, 16.7); };
    // every chip that flies, and every shake of a thing that is struck
    window.__chips = 0; E('(()=>{ const b=burst; burst=function(){ window.__chips++; return b.apply(this,arguments); }; })()'); window.__hits = 0; E('(()=>{ const b=hitObj; hitObj=function(){ window.__hits++; return b.apply(this,arguments); }; })()');
    E('hurtPlayer=function(){}'); S.fp(1);
  });
}, { timeout: 420000 });
after(async () => { if (browser) await browser.close(); });

test('a berry bush, flax, wild wheat and mushrooms: E picks each in one press, the whole of it, without a blow', T, async () => {
  const r = await ev(() => { const R = realmstead, E = __E, F = __F, out = {}; E('player').sel = 0;
    for (const [n, t, k, want] of [['bush', E('BUSH'), 'berries', 3], ['flax', E('FIBER'), 'fiber', 4], ['wheat', E('WHEAT'), 'grain', 4], ['mushrooms', E('SHROOM'), 'mushrooms', 2]]) {
      const o = F.plant(t); if (!o) { out[n] = 'none near'; continue; } F.go(o.x + 2, o.z, 60); F.face(o.x, o.z); const line = F.line(), n0 = E('inv')[k] || 0, hp = o.hp; window.__chips = window.__hits = 0; F.tap('KeyE'); __pump(2, 16.7);
      out[n] = { line, got: (E('inv')[k] || 0) - n0, want, gone: !o.alive, chips: window.__chips, hits: window.__hits, back: +(o.respawnAt - R.time).toFixed(2) }; } return out; });
  console.log(J(r)); for (const n of ['bush', 'flax', 'wheat', 'mushrooms']) { const q = r[n]; assert.ok(q && q.line, n + ': ' + J(q)); assert.match(q.line, /^E Pick$/, n + ' is offered to the hand'); assert.ok(q.gone, n + ' is picked at once'); assert.ok(q.got >= q.want && q.got <= q.want * 2, n + ': the whole yield, ' + J(q)); assert.deepEqual([q.chips, q.hits], [0, 0], n + ': no chips, no shake'); }
  assert.ok(r.bush.back > 0.9 && r.bush.back < 1.1 && r.mushrooms.back > 1.4, 'they grow again as before');
  // the player's guide says so too
  const g = await ev(() => __E('GUIDE').map(q => q.html()).join(' ').replace(/<[^>]+>/g, '')); assert.doesNotMatch(g, /left click on[^.;]*(bush|flax|flower)/i, 'the guide still tells one to strike them'); assert.match(g, /pick[^.]*(berries|bushes)[^.]*with E/i);
});

test('a click of the bare hand picks a bush whole, and what is picked leaves its bare twigs or its stubble', T, async () => {
  const r = await ev(() => { const R = realmstead, E = __E, F = __F, out = {};
    for (const [n, t, k, b] of [['bush', E('BUSH'), 'berries', 'bushb'], ['flax', E('FIBER'), 'fiber', 'fiberb'], ['wheat', E('WHEAT'), 'grain', 'wheatb']]) { const o = F.plant(t); F.go(o.x + 2, o.z, 60); F.face(o.x, o.z); const n0 = E('inv')[k] || 0; window.__chips = window.__hits = 0; E('player').sel = 0;
      // (the click itself goes from primary to flwPick in edits245, the lead's; until that is in, its two calls are made here)
      if (F.has('flwAt') && !/flwPick|flwAt|flwHand/.test(E('primary').toString())) { const q = E('flwAt')(); out[n + 'At'] = q === o; if (q) E('flwPick')(q); } else F.click(); __pump(30, 16.7);
      const c = o.c, L = c.objCnt && c.objCnt[b]; let left = 0; if (L && c.objM[b]) { const M = c.objM[b]; for (let i = 0; i < L; i++) if (Math.hypot(M[i * 16 + 12] - o.x, M[i * 16 + 14] - o.z) < 0.05 && M[i * 16 + 5] > 0) left++; }
      out[n] = { got: (E('inv')[k] || 0) - n0, alive: o.alive, hits: window.__hits, chips: window.__chips, left, high: b !== 'bushb' && F.has('FLORA') && E('FLORA')[b] ? +(() => { const A = E('FLORA')[b][0].attributes.position.array; let m = 0; for (let i = 1; i < A.length; i += 3) m = Math.max(m, A[i]); return m; })().toFixed(2) : 0 }; } return out; });
  console.log(J(r)); for (const n of ['bush', 'flax', 'wheat']) { assert.equal(r[n].alive, false, n + ': one click, ' + J(r[n])); assert.ok(r[n].got >= 3); assert.deepEqual([r[n].hits, r[n].chips], [0, 0]); assert.equal(r[n].left, 1, n + ': what is left of it stands there'); }
  assert.ok(r.flax.high > 0.05 && r.flax.high < 0.35 && r.wheat.high > 0.05 && r.wheat.high < 0.35, 'stubble is short');
});

test('a wild flower under the dot is picked with E: into the bag as its own kind, gone from the ground, the next at once', T, async () => {
  const r = await ev(([x, z]) => { const R = realmstead, E = __E, F = __F; F.season(1.25); F.go(x, z, 60); F.grown(); let best = null, bn = 0; const L = F.bloom(x, z, 45); for (const a of L) { if (E('slopeAt')(a.x, a.z) > 0.4) continue; const n = L.filter(b => b !== a && Math.hypot(a.x - b.x, a.z - b.z) < 1.6 && Math.hypot(a.x - b.x, a.z - b.z) > 0.45).length; if (n > bn) { bn = n; best = a; } } if (!best) return { near: L.length };
    const two = [best, L.filter(b => b !== best && Math.hypot(best.x - b.x, best.z - b.z) < 1.6).sort((a, b) => Math.hypot(best.x - b.x, best.z - b.z) - Math.hypot(best.x - a.x, best.z - a.z))[0]], out = { L: L.length, bn, got: [], t: [] };
    const mx = (two[0].x + two[1].x) / 2, mz = (two[0].z + two[1].z) / 2; F.face(mx, mz, 1.5); window.__chips = window.__hits = 0; let t0 = 0; const shown = F.bloom(x, z, 45).length;
    for (const q of two) { __S.look(q.x, q.z); __pump(6, 16.7); const k = F.kind(q), n0 = E('inv')[k] || 0; out.line = F.line(); F.down('KeyE'); let i = 0; for (; i < 60 && (E('inv')[k] || 0) === n0; i++) __pump(1, 16.7); F.up('KeyE'); __pump(1, 16.7); out.got.push([k, (E('inv')[k] || 0) - n0]); out.t.push(i); }
    // and how soon after a picking the next one can be: the same press held against the clock
    const more = F.bloom(x, z, 45); out.left = [shown, more.length]; out.there = more.some(q => two.some(w => Math.hypot(q.x - w.x, q.z - w.z) < 0.01)); out.chips = window.__chips; out.hits = window.__hits; return out; }, MEAD);
  console.log(J(r)); assert.equal(r.line, 'E Pick', J(r)); assert.ok(r.got.every(g => /^f_/.test(g[0]) && g[1] === 1), 'one of its own kind: ' + J(r.got)); assert.equal(r.left[0] - r.left[1], 2); assert.ok(!r.there, 'gone'); assert.ok(r.t.every(i => i * 16.7 < 350), 'no long wait between two: ' + J(r.t)); assert.deepEqual([r.chips, r.hits], [0, 0]);
});

test('at least ten wild flowers, each with its own shape, name and height, none a tower; cheap to draw', T, async () => {
  const r = await ev(() => { const F = __F, E = __E; if (!F.has('FLWK')) { const g = E('GEO').flower; return { K: [['one', +(g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).radius.toFixed(2)]] }; }
    const K = E('FLWK'), W = E('FLW'), out = [], far = W.far.filter(Boolean).map(m => m.geometry.index.count / 3); for (const [i, k] of K.entries()) { const g = W.geo[i], A = g.attributes.position.array, I = g.index.array; let top = 0, lo = 9, wide = 0, q = 0; for (let j = 0; j < A.length; j += 3) { top = Math.max(top, A[j + 1]); lo = Math.min(lo, A[j + 1]); wide = Math.max(wide, Math.hypot(A[j], A[j + 2])); q += A[j] * 3 + A[j + 1] * 7 + A[j + 2] * 11; } const s = k.h / top; out.push([k.k, k.n, k.h, I.length / 3, +(wide * s).toFixed(2), +(lo * s).toFixed(3), +q.toFixed(1)]); } return { K: out, far, tuft: W.geo[K.length] ? 1 : 0, names: K.map(k => E('RES_NAME')[k.k]), pics: K.map(k => /<image/.test(E('RIC')[k.k] || '')) }; });
  console.log(J(r)); assert.ok(r.K.length >= 10, 'kinds: ' + r.K.length); assert.equal(new Set(r.K.map(k => k[1])).size, r.K.length); assert.equal(new Set(r.K.map(k => k[6])).size, r.K.length, 'each its own shape');
  for (const k of r.K) { assert.ok(k[2] >= 0.1 && k[2] <= 0.62, k[1] + ' is ' + k[2] + ' high'); assert.ok(k[3] <= 220, k[1] + ': ' + k[3] + ' triangles'); assert.ok(k[5] > -0.05, k[1] + ' stands on its foot'); }
  assert.ok(r.K.filter(k => k[2] <= 0.5).length >= 10, 'most of them low'); assert.ok(r.far.length && r.far.every(n => n < 40), 'far: ' + J(r.far)); assert.deepEqual(r.names, r.K.map(k => k[1]), 'each a good of its own'); assert.ok(r.pics.every(Boolean), 'each with its own picture');
});

test('each grows where it belongs and when it blooms: woods, cornfields and meadows, spring, summer and autumn, none through snow', T, async () => {
  const r = await ev(async P3 => { const F = __F, E = __E, out = {}; for (const [n, [x, z]] of Object.entries(P3)) { out[n] = {}; for (const [s, d] of [['spring', 1.25], ['summer', 4.25], ['autumn', 6.9], ['winter', 10.3]]) { F.season(d); F.go(x, z, 40); F.grown(60); __pump(60, 16.7); const L = F.bloom(x, z, 60); out[n][s] = F.tally(L); if (n === 'wood') out[n][s + '*'] = F.tally(L.filter(q => E('objsNear')(q.x, q.z, 7).filter(o => E('isWoody')(o.t) && Math.hypot(o.x - q.x, o.z - q.z) < 7).length > 4)); if (n === 'field') out[n][s + '*'] = F.tally(L.filter(q => [[5, 0], [-5, 0], [0, 5], [0, -5]].some(([a, b]) => { const f = E('fieldAt')(q.x + a, q.z + b); return f && f.B.kind <= 2; }))); } } return out; }, { mead: MEAD, wood: TREES, field: FIELD });
  console.log(J(r)); const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(e => e[0]), sum = o => Object.values(o).reduce((a, b) => a + b, 0), has = (o, L) => L.reduce((a, k) => a + (o[k] || 0), 0) / Math.max(1, sum(o));
  const all = new Set(); for (const p of Object.values(r)) for (const s of Object.values(p)) for (const k in s) if (s[k]) all.add(k); assert.ok(all.size >= 10, 'kinds met: ' + [...all].join(' '));
  assert.ok(sum(r.mead.spring) > 200 && has(r.mead.spring, ['f_cow', 'f_butter', 'f_daisy', 'f_viol']) > 0.8, 'the meadow in spring: ' + J(r.mead.spring)); assert.ok(has(r.mead.summer, ['f_poppy', 'f_daisy', 'f_butter', 'f_hare', 'f_corn']) > 0.6, 'and in summer: ' + J(r.mead.summer)); assert.ok(!r.mead.summer.f_cow && !r.mead.summer.f_viol, 'no cowslips or violets in summer');
  assert.ok(sum(r.wood['spring*']) > 10 && has(r.wood['spring*'], ['f_bell', 'f_viol']) > 0.7, 'bluebells and violets under trees: ' + J(r.wood['spring*'])); assert.ok(!r.wood.summer.f_bell); assert.ok(sum(r.field['summer*']) > 10 && has(r.field['summer*'], ['f_poppy', 'f_corn']) > 0.7, 'poppies and cornflowers by the corn: ' + J(r.field['summer*']));
  for (const p of Object.values(r)) { assert.equal(sum(p.winter), 0, 'nothing blooms through snow'); assert.ok(sum(p.autumn) < sum(p.spring)); }
});

test('in drifts of one or two kinds, and about as many as there were', T, async () => {
  const r = await ev(P3 => { const F = __F, out = {}; F.season(1.25); for (const [n, [x, z]] of Object.entries(P3)) { F.go(x, z, 60); F.grown(60); const L = F.bloom(x, z, 60); let same = 0, pairs = 0; const near = []; for (const a of L) { let m = 0; for (const b of L) if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 2.5) { pairs++; m++; if (F.kind(a) === F.kind(b)) same++; } near.push(m); } near.sort((a, b) => a - b); out[n] = { n: L.length, same: +(same / Math.max(1, pairs)).toFixed(2), lone: +(near.filter(m => !m).length / Math.max(1, near.length)).toFixed(2), thick: near[Math.floor(near.length * 0.9)] || 0, kinds: Object.keys(F.tally(L)).length }; } return out; }, { mead: MEAD, wood: WOOD, field: FIELD });
  console.log(J(r)); const was = { mead: 511, wood: 121, field: 269 }; if (r.mead.kinds < 2) assert.fail('one shape for all of them: ' + J(r)); for (const k in was) assert.ok(r[k].n > was[k] * 0.7 && r[k].n < was[k] * 1.35, 'as many as before, ' + k + ': ' + r[k].n + ' for ' + was[k]); assert.ok(r.mead.same > 0.7, 'a flower’s neighbours are mostly of its kind: ' + r.mead.same); assert.ok(r.mead.thick >= 4, 'they stand together: ' + r.mead.thick);
});

test('their feet are on the ground that is drawn; earth dug or moved takes them out, the planted ones back into the bag', T, async () => {
  const r = await ev(([x, z]) => { const R = realmstead, E = __E, F = __F; F.season(1.25); F.go(x, z, 60); F.grown(60); const ray = new THREE.Raycaster(), out = { off: [], dug: null }; if (!F.has('FLW')) return { one: true }; E('flwSync')();
    // where each is drawn, by the copies themselves: the far ones', then the near ones'
    const at = []; for (const m of E('FLW').far.concat(E('FLW').near)) if (m && m.visible) { const A = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) if (A[i * 16 + 5] > 0) at.push([A[i * 16 + 12], A[i * 16 + 13], A[i * 16 + 14]]); } out.drawn = at.length;
    for (const [u, y, v] of at.filter(a => Math.hypot(a[0] - x, a[2] - z) < 40).slice(0, 120)) { const c = E('chunks').get(E('ck')(Math.floor(u / 48), Math.floor(v / 48))), t = c && c.terrain; if (!t) continue; t.updateMatrixWorld(true); ray.set(new THREE.Vector3(u, y + 3, v), new THREE.Vector3(0, -1, 0)); const h = ray.intersectObject(t)[0]; if (h) out.off.push(+(y - h.point.y).toFixed(3)); }
    const q = F.bloom(x, z, 30).find(f => E('slopeAt')(f.x, f.z) < 0.3), p = E('flwAdd')(4, Math.round((q.x + 0.4) * 100), Math.round(q.z * 100), 30), y0 = q.y, b0 = E('inv').f_lav || 0; E('carve')(q.x, y0, q.z, 1.1, false); __pump(20, 16.7); F.grown(40); const gap = f => E('floorAt')(f.x, f.y + 0.5, f.z) - f.y;
    out.dug = { left: F.bloom(q.x, q.z, 1.6).length, gaps: F.bloom(q.x, q.z, 12).filter(f => !f.pl).map(f => +gap(f).toFixed(2)), up: !E('FLW').by.has(p.id), bag: (E('inv').f_lav || 0) - b0 };
    // the earth moved with a shovel (terra: a point of the ground every two metres): a little, then half a metre, then a year later
    const w = F.bloom(x, z, 34).find(f => !f.pl && E('slopeAt')(f.x, f.z) < 0.3 && Math.hypot(f.x - q.x, f.z - q.z) > 9), i = Math.floor(w.x / 2), j = Math.floor(w.z / 2), mid = [i * 2 + 1, j * 2 + 1], wild = () => F.bloom(...mid, 1.5).filter(f => !f.pl && Math.abs(f.x - mid[0]) < 1 && Math.abs(f.z - mid[1]) < 1).length;
    const move = d => { E('lvgEarth')([[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => [i + a, j + b, +((E('terra').get(E('gk')(i + a, j + b)) || 0) + d).toFixed(2)]), true); __pump(20, 16.7); F.grown(40); };
    const s = E('flwAdd')(4, Math.round(mid[0] * 100) + 7, Math.round(mid[1] * 100) + 3, 30), ys = s.y, b1 = E('inv').f_lav || 0; out.earth = { had: wild() }; move(-0.08); out.earth.low = [+(ys - s.y).toFixed(2), +gap(s).toFixed(2), E('FLW').by.has(s.id)]; move(-0.5); out.earth.left = wild(); out.earth.up = !E('FLW').by.has(s.id); out.earth.bag = (E('inv').f_lav || 0) - b1; if (!out.earth.up) E('flwDel')(s);
    F.season(13.25); F.go(x, z, 60); F.grown(60); out.earth.after = wild(); return out; }, MEAD);
  console.log(J({ drawn: r.drawn, n: r.off && r.off.length, lo: r.off && Math.min(...r.off), hi: r.off && Math.max(...r.off), dug: r.dug, earth: r.earth })); assert.ok(!r.one, 'the old shape, drawn 5 cm deep'); assert.ok(r.off.length > 20); assert.ok(r.off.every(d => d > -0.07 && d < 0.02), 'neither floating nor sunk: ' + J(r.off.filter(d => d <= -0.07 || d >= 0.02))); assert.ok(r.dug.left === 0 && r.dug.gaps.length > 2 && r.dug.gaps.every(g => Math.abs(g) < 0.06), 'none is left in the hole, and those round it stand on the ground: ' + J(r.dug)); assert.ok(r.dug.up && r.dug.bag === 1, 'a planted one whose ground is dug away is in the bag again: ' + J(r.dug));
  const e = r.earth; assert.ok(e.had > 0); assert.ok(Math.abs(e.low[0] - 0.08) < 0.03 && Math.abs(e.low[1]) < 0.04 && e.low[2], 'where the ground sinks a little it goes down with it: ' + J(e)); assert.equal(e.left, 0, 'earth that is moved takes the wild ones out: ' + J(e)); assert.ok(e.up && e.bag === 1, 'and the planted one is in the bag again: ' + J(e)); assert.equal(e.after, 0, 'for good: ' + J(e));
});

test('a few more things to draw in the richest meadow than the one of before, the near ones few', T, async () => {
  const r = await ev(([x, z]) => { const E = __E, F = __F; F.season(1.25); F.go(x, z, 60); F.grown(60); const out = []; for (let a = 0; a < 6.28; a += 0.785) { realmstead.cam.yaw = a; realmstead.cam.pitch = 0.35; __pump(4, 16.7); if (!F.has('FLW')) { const m = E('DECO').meshes.flower; out.push([m && m.visible ? 1 : 0, 0, 0]); continue; } const M = E('FLW').far.concat(E('FLW').near).filter(m => m && m.visible && m.count); out.push([M.length, M.reduce((n, m) => n + m.count * m.geometry.index.count / 3, 0), E('FLW').near.filter(m => m && m.visible).reduce((n, m) => n + m.count, 0)]); } let sent = true; if (F.has('FLW')) { const W = E('FLW'); W.dirty = true; E('flwSync')(); W.c[0] += 5; E('flwSync')(); sent = W.far.every(m => !m || !m.visible || m.instanceMatrix.updateRange.count >= m.count * 16); } return { out, kinds: F.has('FLW'), sent }; }, MEAD);
  console.log(J(r)); assert.ok(r.kinds, 'one shape for all of them'); assert.ok(r.sent, 'all that were laid anew go to the card, not only the near ones'); assert.ok(r.out.every(o => o[0] <= 5), 'draws: ' + J(r.out.map(o => o[0]))); assert.ok(r.out.every(o => o[1] < 40000), 'triangles: ' + J(r.out.map(o => o[1]))); assert.ok(r.out.some(o => o[2] > 0), 'some of them near');
});

test('in the bag: one card for each kind with Plant and Fiber; Fiber makes one of one, with Shift of all', T, async () => {
  const r = await ev(() => { const E = __E, F = __F, I = E('inv'), S = __S; for (const k in I) if (/^f_/.test(k)) I[k] = 0; I.f_poppy = 5; I.f_viol = 2; I.fiber = 10; S.noon(); E('showOverlay')('bag'); E('renderBag')(); __pump(1, 16.7);
    const card = n => [...document.querySelectorAll('#bag-body .tc, #bag-body [data-id]')].find(e => e.innerText.includes(n)) || null, out = { cards: [], res: document.getElementById('res').innerText }; const c = card('Poppy'); if (!c) { E('hideOverlay')('bag'); return { none: document.getElementById('bag-body').innerText.slice(0, 200) }; }
    const btn = (n, w) => [...card(n).querySelectorAll('button')].find(b => b.innerText.trim() === w); out.words = [...c.querySelectorAll('button')].map(b => b.innerText.trim()); out.text = c.innerText.replace(/\s+/g, ' ').trim(); out.pic = !!c.querySelector('image,img'); btn('Poppy', 'Fiber').click(); __pump(1, 16.7); out.one = [I.f_poppy, I.fiber]; btn('Poppy', 'Fiber').dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })); __pump(1, 16.7); out.all = [I.f_poppy, I.fiber, !!card('Poppy'), I.f_viol]; E('hideOverlay')('bag'); return out; });
  console.log(J(r)); assert.ok(!r.none, 'no card for a poppy: ' + J(r.none)); assert.deepEqual(r.words, ['Plant', 'Fiber']); assert.match(r.text, /Poppy/); assert.match(r.text, /5/); assert.ok(r.pic, 'its picture'); assert.deepEqual(r.one, [4, 11]); assert.deepEqual(r.all, [0, 15, false, 2]);
});

test('Plant: the flower stands faintly where one looks, a click sets it, the next is ready; E ends it', T, async () => {
  const r = await ev(() => { const E = __E, F = __F, I = E('inv'), S = __S, P = realmstead.player, R = realmstead; if (!F.has('FLW')) return { none: true }; F.season(1.3); const g = S.lots(4, 3)[0], out = {}; F.go(g.x, g.z + 3, 40); S.fp(1); I.f_daisy = 4; E('showOverlay')('bag'); E('renderBag')(); const c = [...document.querySelectorAll('#bag-body .tc, #bag-body [data-id]')].find(e => e.innerText.includes('Ox-eye daisy')); [...c.querySelectorAll('button')].find(b => b.innerText.trim() === 'Plant').click(); out.shut = document.getElementById('bag').hidden;
    const G = E('FLW'), n0 = G.P.length; window.__lot = [g.x, g.z]; S.look(g.x, g.z); __pump(4, 16.7); const sp = E('flwSpot')(); out.at = +Math.hypot(sp.x - g.x, sp.z - g.z).toFixed(2); out.ok = sp.ok; out.ghost = !!(G.gh && G.gh.visible); const veil = () => [G.gm.depthTest, G.gm.emissive.r > 0.3]; out.veil = [veil()]; F.click(); out.one = [G.P.length - n0, I.f_daisy, G.hold >= 0]; const a = G.P[G.P.length - 1]; out.near = +Math.hypot(a.x - g.x, a.z - g.z).toFixed(2); out.y = +(a.y - R.groundAt(a.x, a.z)).toFixed(3);
    __pump(2, 16.7); out.veil.push(veil()); F.click(); out.same = [G.P.length - n0, I.f_daisy]; __pump(16, 16.7); S.look(g.x + 0.5, g.z); __pump(4, 16.7); F.click(); out.two = [G.P.length - n0, I.f_daisy]; S.look(g.x + 40, g.z + 4); __pump(4, 16.7); const far = E('flwSpot')(); out.reach = +Math.hypot(far.x - P.x, far.z - P.z).toFixed(2);
    F.tap('KeyE'); out.end = [G.hold, !!(G.gh && G.gh.visible), I.f_daisy]; F.click(); __pump(20, 16.7); out.after = G.P.length - n0;
    // again, and ended by another tool, by Escape, by opening a page
    for (const [w, f] of [['tool', () => { I.hatchet = 1; F.tap('Digit2'); }], ['esc', () => F.tap('Escape')], ['page', () => E('showOverlay')('bag')]]) { E('flwHold')(2); __pump(3, 16.7); const on = G.hold >= 0; f(); __pump(3, 16.7); out[w] = [on, G.hold >= 0, document.getElementById('pause').hidden]; E('hideOverlay')('bag'); } E('player').sel = 0; E('buildHotbar')();
    // until there are none left
    I.f_daisy = 1; E('flwHold')(2); S.look(g.x - 0.6, g.z); __pump(20, 16.7); F.click(); out.last = [I.f_daisy, G.hold >= 0]; return out; });
  console.log(J(r)); assert.ok(!r.none, 'a flower cannot be planted'); assert.ok(r.shut, 'the bag shuts'); assert.ok(r.ok && r.ghost && r.at < 0.2, 'where one looks: ' + J(r)); assert.deepEqual(r.one, [1, 3, true]); assert.ok(r.near < 0.2 && Math.abs(r.y) < 0.03); assert.deepEqual(r.same, [1, 3], 'not on top of another'); assert.deepEqual(r.veil, [[false, false], [false, true]], 'seen through the grass, and red where it cannot stand'); assert.deepEqual(r.two, [2, 2]); assert.ok(r.reach <= 4.05, 'within four metres: ' + r.reach); assert.deepEqual(r.end, [-1, false, 2]); assert.equal(r.after, 2);
  for (const w of ['tool', 'esc', 'page']) assert.deepEqual(r[w].slice(0, 2), [true, false], w + ' ends it'); assert.ok(r.esc[2], 'Escape does not open the pause as well'); assert.deepEqual(r.last, [0, false]);
});

test('only on land of one’s own realm; not in water, on a road, in a house or under one', T, async () => {
  const r = await ev(() => { const E = __E, F = __F, R = realmstead, f = window.__fire, out = {}; if (!F.has('flwBad')) return { none: true }; const bad = (x, z) => E('flwBad')(x, z) || '', [x, z] = window.__lot; out.own = bad(x + 1.5, z + 1); for (let d = f.r + 30; d < f.r + 400; d += 10) { const u = f.x + d, v = f.z; if (R.groundAt(u, v) > 1.5 && !E('ownerAt')(u, v)) { out.wild = bad(u, v); break; } }
    const c = R.cities ? R.cities[0] : E('CITIES')[0]; if (c) { out.town = bad(c.x + 20, c.z + 20); } out.fire = bad(f.x, f.z);
    for (let d = 10; d < f.r; d += 3) for (let a = 0; a < 6.28; a += 0.2) { const u = f.x + Math.cos(a) * d, v = f.z + Math.sin(a) * d; if (out.water === undefined && R.groundAt(u, v) < 0) out.water = bad(u, v); }
    const g = __S.lots(7, 2, 20).find(q => Math.hypot(q.x - x, q.z - z) > 12); R.give('wood', 50); const s = E('addStruct')('hut', g.x, g.z, { fac: R.player.fac }); __pump(3, 16.7); out.house = bad(g.x, g.z); return out; });
  console.log(J(r)); assert.ok(!r.none, 'a flower cannot be planted'); assert.equal(r.own, ''); for (const k of ['wild', 'town', 'fire', 'house']) assert.ok(r[k], k + ': ' + J(r)); if (r.water !== undefined) assert.ok(r.water);
});

test('planted flowers stand in a save and after it; picked again they are in the bag; a house set on them gives them back', T, async () => {
  const r = await ev(() => { const E = __E, F = __F, R = realmstead, out = {}; if (!F.has('FLW')) return { none: true }; const key = () => E('FLW').P.map(p => [p.k, Math.round(p.x * 100), Math.round(p.z * 100)].join()).sort().join(';'), rows = window.__rows = [], I = E('inv'); const [x, z] = window.__lot;
    I.f_poppy = 40; for (let i = 0; i < 30; i++) E('flwSet')(0, x - 2 + (i % 6) * 0.4, z + 1 + Math.floor(i / 6) * 0.4); out.n = E('FLW').P.length; out.inv = I.f_poppy; const k0 = key(), d = JSON.parse(JSON.stringify(R.serialize())); out.size = JSON.stringify(d.flw).length; R.loadGame(d); R.INTRO.on = false; window.__fire = R.towers.find(t => t.fac === R.player.fac); __pump(60, 16.7); out.same = key() === k0; out.again = E('FLW').P.length;
    __S.fp(1); E('hurtPlayer=function(){}'); const q = E('FLW').P.find(p => p.k === 0), n0 = E('inv').f_poppy; F.face(q.x, q.z, 1.5); out.line = F.line(); F.tap('KeyE'); __pump(4, 16.7); out.picked = [E('inv').f_poppy - n0, E('FLW').P.length - out.again]; __pump(20, 16.7);
    const n1 = E('inv').f_poppy, m1 = E('FLW').P.length, on = E('FLW').P.filter(p => Math.abs(p.x - x) < 1.6 && Math.abs(p.z - z - 1.6) < 1.6).length; __S.put(x + 9, z + 2); E('addStruct')('hut', x, z + 1.6, { fac: R.player.fac }); __pump(4, 16.7); out.house = { on, gone: m1 - E('FLW').P.length, back: E('inv').f_poppy + (E('inv').f_daisy || 0) - n1 }; return out; });
  console.log(J(r)); assert.ok(!r.none, 'a flower cannot be planted'); assert.ok(r.n >= 30 && r.inv === 10, J(r)); assert.ok(r.size < r.n * 24, 'short in the save: ' + r.size); assert.ok(r.same, 'the same after loading'); assert.equal(r.line, 'E Pick'); assert.deepEqual(r.picked, [1, -1]); assert.ok(r.house.on > 5 && r.house.gone >= r.house.on, 'gone from under the house: ' + J(r.house)); assert.ok(r.house.back >= r.house.on, 'and back in the bag: ' + J(r.house));
});

test('planted ones die back to a green tuft in winter and bloom again in spring; the bees can ask how many bloom near', T, async () => {
  const r = await ev(() => { const E = __E, F = __F, out = {}; if (!F.has('flwNear')) return { none: true }; F.season(13.3); const g = __S.lots(4, 2)[0]; F.go(g.x, g.z + 2, 30); for (let i = 0; i < 9; i++) E('flwAdd')(i % 3, Math.round((g.x + i % 3 * 0.4) * 100), Math.round((g.z + Math.floor(i / 3) * 0.4) * 100), i * 9); const p = E('FLW').P.find(q => Math.hypot(q.x - g.x, q.z - g.z) < 0.02), G = E('FLW'), see = () => { E('flwSync')(); let bloom = 0, tuft = 0; for (const [i, m] of G.near.entries()) if (m && m.visible) { const A = m.instanceMatrix.array; for (let j = 0; j < m.count; j++) if (Math.hypot(A[j * 16 + 12] - p.x, A[j * 16 + 14] - p.z) < 0.02) { if (i === E('FLWK').length) tuft++; else bloom++; } } return [bloom, tuft]; }; for (const [n, d] of [['spring', 13.3], ['winter', 22.3], ['again', 25.3]]) { F.season(d); F.face(p.x, p.z, 2); __pump(20, 16.7); out[n] = [...see(), E('flwNear')(p.x, p.z, 6)]; } return out; });
  console.log(J(r)); assert.ok(!r.none, 'no planted flowers'); assert.deepEqual(r.spring.slice(0, 2), [1, 0]); assert.ok(r.spring[2] > 5); assert.deepEqual(r.winter, [0, 1, 0]); assert.deepEqual(r.again.slice(0, 2), [1, 0]);
});

test('no errors on the page', () => { assert.deepEqual(errors, []); });
