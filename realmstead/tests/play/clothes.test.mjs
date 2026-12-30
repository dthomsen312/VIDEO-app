// What people wear. In the pictures of a full market square everybody had on the same dark trousers and the same dark vest: men,
// women, bakers and priests. (The owner, 27 December: "A vibrant and almost real sense of community"; 28 December: "I want it to
// be realistic assets".) Now a townsperson is dressed for what they do: skirts and tunics, gowns, aprons, hoods, caps, straw hats
// and kerchiefs of real cloth over the artist's figures, dyed in the colours cloth was dyed in, the same near and far.
// They are stood in a row before a plain board at noon and looked at, drawn as the crowd draws them or as one lent a figure.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/clothes.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openClothes } from './clotheshelp.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const J = JSON.stringify;
let browser, page, errors = [];

before(async () => { ({ browser, page, errors } = await openClothes(URL)); });
after(async () => { if (browser) await browser.close(); });

// lightness and hue of a colour as the scene gives it (0 to 1, as drawn before the picture's own finish)
const lab = c => { const [r, g, b] = c.map(v => { v = Math.max(0, Math.min(1, v)); return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  const X = f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), Y = f(r * 0.2126 + g * 0.7152 + b * 0.0722), Z = f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const JOBS = ['merchant', 'farmer', 'townsfolk', 'child', 'water', 'smith', 'woodcutter', 'baker', 'townsfolk', 'farmer', 'priest', 'noble', 'townsfolk', 'k_grocer', 'k_weaver', 'townsfolk'];

test('a street of people wears many colours, and nobody goes in black trousers for want of anything else', { timeout: 300000 }, async () => {
  const L = await page.evaluate(JOBS => { const Z = __Z, out = []; for (let k = 0; k < 3; k++) { const M = JOBS.map((j, i) => Z.make(j, 1000 + k * 50 + i)); for (const a of [0, 8]) { const Q = M.slice(a, a + 8), s = Z.draw(Q, { ppm: 100 }); Q.forEach((m, i) => { const h = m.rig.pl.sc * 1.8; out.push({ job: m.job, key: m.rig.pl.key, wear: Z.wear(m), body: Z.mean(s, i, 0.62 * h, 0.76 * h, 0.16).c, legs: Z.mean(s, i, 0.2 * h, 0.45 * h).c }); }); } } return out; }, JOBS);
  const dark = L.filter(o => lab(o.legs)[0] < 24).length, kinds = []; for (const o of L) for (const c of [o.body, o.legs]) if (!kinds.some(k => dE(k, c) < 11)) kinds.push(c);
  console.log(J({ people: L.length, dark, kinds: kinds.length, legs: L.map(o => Math.round(lab(o.legs)[0])).join(' ') }));
  assert.ok(dark <= L.length * 0.25, `${dark} of ${L.length} are all but black from the hip to the shin`);
  assert.ok(kinds.length >= 12, `${kinds.length} colours tell apart in ${L.length} people's clothes`);
});

test('a woman’s skirt falls to her ankles, a man’s tunic to his knees or his gown to his feet', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const Z = __Z, out = []; const M = []; for (let s = 1; M.length < 24; s++) M.push(Z.make(s % 6 ? 'townsfolk' : 'merchant', 300 + s));
    for (let a = 0; a < 24; a += 8) for (const lvl of [0, 1, 2]) { const Q = M.slice(a, a + 8), s = Z.draw(Q, { ppm: 100, lvl }); Q.forEach((m, i) => { const k = m.rig.pl.sc, R = (p, q, hw) => { const o = []; for (let h = p; h <= q; h += 0.02) o.push(Z.row(s, i, h * k, hw)); return o; }, one = o => o.filter(v => v.runs === 1).length / o.length;
      out.push({ lvl, job: m.job, f: m.rig.pl.key === 'peasant_f', wear: Z.wear(m), shin: one(R(0.3, 0.6)), thigh: one(R(0.68, 0.85, 0.2)), hem: Math.max(...R(0.3, 0.6).map(v => v.w)) / k }); }); } return out; });
  const W = r.filter(o => o.f), G = r.filter(o => !o.f); console.log(J({ women: W.length / 3, men: G.length / 3, shins: W.map(o => +o.shin.toFixed(2)).join(' '), thighs: G.map(o => +o.thigh.toFixed(2)).join(' '), gowns: G.filter(o => o.wear.includes('robe')).length / 3 }));
  assert.ok(W.length >= 12 && G.length >= 12, 'women and men to look at');
  for (const o of W) assert.ok(o.shin > 0.95, 'a skirt, no legs apart to be seen through: ' + J(o));
  for (const o of G.filter(o => !o.wear.includes('robe'))) assert.ok(o.thigh > 0.95, 'a tunic over the thighs: ' + J(o));   // (a gown is asked below the knee: its folds are deep where the hands hang)
  for (const o of G.filter(o => o.wear.includes('robe'))) assert.ok(o.shin > 0.95, 'a gown to the feet: ' + J(o));
  assert.ok(G.some(o => !o.wear.includes('robe') && o.shin < 0.6), 'and under a tunic a man’s two legs');
});

test('their trade shows in what they wear', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const Z = __Z, out = {}; for (const [job, n] of [['farmer', 16], ['baker', 8], ['keeper', 8], ['smith', 8], ['merchant', 8], ['priest', 8], ['noble', 8], ['child', 8], ['k_butcher', 8], ['k_bank', 8]]) { const L = []; for (let i = 0; i < n; i++) L.push(Z.make(job, 5000 + i * 17)); out[job] = [];
      for (let a = 0; a < n; a += 8) { const Q = L.slice(a, a + 8), f = Z.draw(Q, { ppm: 100 }), b = Z.draw(Q, { ppm: 100, ang: Math.PI }); Q.forEach((m, i) => { const k = m.rig.pl.sc; let hat = 0; for (let h = 1.62; h < 1.9; h += 0.01) hat = Math.max(hat, Z.row(f, i, h * k, 0.4).w / k); const p = (s, u, v, w) => Z.mean(s, i, u * k, v * k, w).c;
        out[job].push({ wear: Z.wear(m), hat: +hat.toFixed(2), front: p(f, 0.7, 0.95, 0.1), back: p(b, 0.7, 0.95, 0.1), shin: Z.row(f, i, 0.4 * k).runs }); }); } } return out; });
  const L = c => lab(c)[0], light = q => q.map(o => +(L(o.front) - L(o.back)).toFixed(1)), has = (j, w) => r[j].filter(o => o.wear.some(v => w.includes(v))).length / r[j].length;
  console.log(J({ hats: r.farmer.map(o => o.hat).join(' '), baker: light(r.baker), keeper: light(r.keeper), smith: light(r.smith) }), J(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.slice(0, 3).map(o => o.wear.join('+'))]))));
  assert.ok(r.farmer.filter(o => o.wear.includes('hat') && o.hat > 0.28).length >= 7, 'farmers under broad straw hats: ' + r.farmer.map(o => [o.wear, o.hat]));
  for (const j of ['baker', 'keeper', 'k_butcher']) assert.ok(has(j, ['apron']) === 1 && r[j].filter(o => dE(o.front, o.back) > 9).length >= 6, j + ' with an apron before them, nothing of it behind: ' + J(r[j].map(o => [o.wear, +dE(o.front, o.back).toFixed(1)])));
  assert.equal(has('smith', ['leather']), 1, 'a smith’s apron is of leather');
  for (const j of ['merchant', 'priest', 'noble', 'k_bank']) assert.ok(has(j, ['robe']) === 1 && r[j].every(o => o.shin === 1), j + ' in a gown to the feet: ' + J(r[j].map(o => [o.wear, o.shin])));
  assert.equal(has('child', ['robe']), 0, 'no child in a gown');
  // (a kerchief's ends lie on the breast: beneath a cape they came out through it)
  const both = await page.evaluate(() => { let n = 0, cape = 0; for (let i = 0; i < 400; i++) { const w = __Z.make('townsfolk', 40000 + i).rig.pl.wear; if (w.cape === 'cape') { cape++; if (w.head === 'veil') n++; } } return { cape, n }; }); assert.ok(both.cape > 20 && both.n === 0, 'a kerchief under a cape: ' + J(both));
});

const MOVES = [['Idle_Loop', 0.3], ['Walk_Loop', 0], ['Walk_Loop', 0.27], ['Walk_Loop', 0.53], ['Walk_Loop', 0.8], ['Walk_Carry_Loop', 0.3], ['Jog_Fwd_Loop', 0.17], ['Jog_Fwd_Loop', 0.5], ['Idle_Talking_Loop', 0.7], ['Idle_FoldArms_Loop', 0.4], ['Farm_Harvest', 0.8], ['Farm_Harvest', 1.6], ['TreeChopping_Loop', 0.4], ['PickUp_Table', 0.35], ['Sitting_Idle_Loop', 0.2]];

test('nothing comes through what lies over it, whatever they do: legs, coats beneath an apron or a cape, hair beneath a cap', { timeout: 900000 }, async () => {
  const r = await page.evaluate(MOVES => { const Z = __Z, out = [], outfit = (key, wear) => { let m; for (let s = 1; ; s++) { m = Z.make('townsfolk', 7000 + s); if (m.rig.pl.key === key) break; } m.rig.look.parts = []; m.rig.pl.wear = wear; return Z.white(m); };
    const F = [{ skirt: 'kirtle', head: 'veil' }, { skirt: 'kirtle', apron: 'apron', head: 'coif' }, { skirt: 'kirtle', head: 'hat', cape: 'cape' }, { skirt: 'robe', apron: 'leather', head: 'coif', cape: 'cape' }, { skirt: 'robe', cape: 'hood' }], M = [{ skirt: 'tunic', cape: 'hood' }, { skirt: 'tunic', apron: 'apron', head: 'coif' }, { skirt: 'tunic', apron: 'leather', head: 'hat' }, { skirt: 'robe', head: 'cap', cape: 'cape' }, { skirt: 'robe', cape: 'hood' }];
    const L = [...F.map(w => outfit('peasant_f', w)), ...M.map(w => outfit('peasant_m', w))], S = ['kirtle', 'tunic', 'robe'];
    const LAYERS = [['legs', S, q => !q.of && q.c === 5, w => 1], ['coat under the apron', ['apron', 'leather'], q => S.includes(q.of) || !q.of && q.c === 1, w => w.apron], ['shoulders under the cape', ['cape', 'hood'], q => !q.of && (q.c === 1 || q.c === 4), w => w.cape], ['hair', ['coif', 'hat', 'cap', 'veil', 'hood'], q => q.c === 3, w => w.head || w.cape === 'hood']];
    for (const [name, over, under, who] of LAYERS) Z.signal(over, under, () => { const Q0 = L.filter(m => who(m.rig.pl.wear)); for (const [c, t] of MOVES) if (!(name === 'shoulders under the cape' && c === 'Idle_FoldArms_Loop')) for (const lvl of [-1, 1]) for (let a = 0; a < 5; a++) { for (const m of L) { m.__c = c; m.__t = t; } for (let h = 0; h < Q0.length; h += 5) { const Q = Q0.slice(h, h + 5), s = Z.draw(Q, { lvl, ppm: 150, gap: 1.25, ang: a * 1.257 }); Q.forEach((m, i) => { const q = Z.through(s, i, 0.6); out.push([name, c, t, lvl, a, L.indexOf(m), q.n, q.at]); }); } } });
    return { out, wear: L.map(m => Object.values(m.rig.pl.wear).join('+')) }; }, MOVES);
  // (at 150 dots a metre: 25 of them are 11 square centimetres. Folded arms come out from under a cape and lie across its front: not asked)
  const by = {}; for (const o of r.out) { const k = o[0] + ', ' + r.wear[o[5]] + (o[5] < 5 ? ' (woman)' : ' (man)'), q = by[k] = by[k] || { n: 0, bad: [] }; q.n++; if (o[6] > 25) q.bad.push(o); }
  const bad = Object.values(by).reduce((a, q) => a + q.bad.length, 0); console.log(J({ looked: r.out.length, over: bad }), Object.entries(by).filter(([, q]) => q.bad.length).map(([k, q]) => `\n#   ${k} ${q.bad.length} of ${q.n}: ` + q.bad.sort((a, b) => b[6] - a[6]).slice(0, 4).map(o => `${o[1]} ${o[2]} level ${o[3]} side ${o[4]} ${o[6]} dots at ${o[7]}`).join('; ')).join(''));
  assert.ok(bad <= r.out.length * 0.01, `${bad} of ${r.out.length} looks with something coming through`);
});

test('the same person wears the same clothes whenever they are met, and a town taken by another realm changes only its colours', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const Z = __Z, R = realmstead, E = __E, h = c => '#' + c.getHexString(), look = m => { const L = m.rig.pl; return JSON.stringify([L.wear, Object.fromEntries(Object.entries(L.dye || {}).map(([k, v]) => [k, h(v)]))]); }, jobs = ['noble', 'priest', 'farmer', 'townsfolk', 'merchant', 'smith'], out = [];
    for (let i = 0; i < 24; i++) { const j = jobs[i % 6], a = Z.make(j, 9000 + i), b = Z.make(j, 9000 + i), c = Z.make(j, 9100 + i), o = { j, same: look(a) === look(b), other: look(a) !== look(c), cloth: JSON.stringify(a.rig.pl.wear), dyed: look(a) }; const f = R.factions.find(f => f.id !== a.fac && E('styleOf')(f.id).a !== E('styleOf')(a.fac).a); E('setUnitFaction')(a, f.id); o.kept = JSON.stringify(a.rig.pl.wear) === o.cloth; o.new = look(a) !== o.dyed; out.push(o); } return out; });
  assert.ok(r.every(o => o.same && o.cloth && o.cloth !== '{}'), 'the same clothes the second time: ' + J(r.filter(o => !o.same).slice(0, 3)));
  assert.ok(r.filter(o => o.other).length >= 22, 'and not everyone the same');
  assert.ok(r.every(o => o.kept), 'the same garments under another realm'); assert.ok(r.filter(o => o.j === 'noble').every(o => o.new), 'its courtiers in its colours');
});

test('a settler dresses for the work they are given', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const Z = __Z, E = __E, out = {}, L = []; for (let i = 0; i < 24; i++) L.push(Z.make(null, 15000 + i, 'villager')); const seen = () => { Z.draw(L.slice(0, 8), { ppm: 100 }); L.slice(8).forEach(m => E('wearNow')(m, E('wearLook')(m.rig.pl))); return L.map(m => Object.values(m.rig.pl.wear).join('+')); };
    for (const m of L) m.job = null; out.none = seen(); for (const t of ['farm', 'mine', 'forge', 'chapel']) { for (const m of L) m.job = { type: t }; out[t] = seen(); } for (const m of L) m.job = null; out.after = seen(); return out; });
  const n = (k, w) => r[k].filter(v => v.split('+').some(x => w.includes(x))).length; console.log(J({ farm: n('farm', ['hat']), mine: n('mine', ['hood']), forge: n('forge', ['leather']), chapel: n('chapel', ['robe']), none: r.none.slice(0, 5) }));
  assert.ok(n('farm', ['hat']) >= 12, 'farm hands under straw hats'); assert.ok(n('mine', ['hood']) >= 8, 'miners hooded'); assert.equal(n('forge', ['leather']), 24, 'leather aprons at the forge'); assert.equal(n('chapel', ['robe']), 24, 'a gown in the chapel');
  assert.deepEqual(r.after, r.none, 'and their own clothes again when it is over');
});

test('hoods go up in the rain and down again after it', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const Z = __Z, R = realmstead, E = __E, L = []; for (let s = 1; L.length < 12; s++) { const m = Z.make('townsfolk', 11000 + s); if (m.rig.pl.wear && m.rig.pl.wear.cape === 'cape') L.push(m); } const B = m => E('PEOPLE').bodies[m.rig.pl.key], up = m => { const w = B(m).w, s = E('wearNow')(m, E('wearLook')(m.rig.pl)); return [s >> w.by.hood & 1, s >> w.by.cape & 1, w.hide.hood.some(i => w.parts[i].c === 3 && s >> i & 1) ? 1 : 0].join(''); }, w = R.weather;
    for (const m of L) { m.x = R.player.x; m.z = R.player.z + 60; } const at = [], turn = (k, a) => { w.kind = k; w.amt = a; w.until = R.time + 9; for (let i = 0; i < 8; i++) { E('simT+=1'); L.forEach(up); } at.push(L.map(up).join(' ')); };
    turn('clear', 0); turn('rain', 0.9); turn('clear', 0); const q = L[0]; w.kind = 'rain'; w.amt = 0.9; const C = R.camera.matrixWorld.elements; q.x = C[12] - C[8] * 4; q.z = C[14] - C[10] * 4; for (let i = 0; i < 8; i++) { E('simT+=1'); up(q); } const seen = up(q); w.kind = 'clear'; w.amt = 0; return { at, seen, n: L.length }; });
  console.log(J(r)); const all = v => new Set(r.at[v].split(' '));
  assert.ok(r.at[0].split(' ').every(v => /^01/.test(v)) && all(0).has('011'), 'in fair weather the hood lies on the shoulders, the hair to be seen'); assert.deepEqual([...all(1)], ['100'], 'in the rain it is up, the hair beneath it'); assert.equal(r.at[2], r.at[0], 'and down again');
  assert.equal(r.seen, r.at[0].split(' ')[0], 'nobody’s hood jumps up before your eyes');
});

test('clothes cost no draws: one for a figure of their own, one a body and level in the crowd', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const Z = __Z, M = []; for (let i = 0; i < 8; i++) { const m = Z.make(['townsfolk', 'farmer', 'priest', 'baker'][i % 4], 12000 + i); m.rig.look.parts = []; M.push(m); } const bare = Z.draw([], {}).calls; return { bare, one: Z.draw(M, { lvl: -1, ppm: 100 }).calls - bare, crowd: [0, 1, 2].map(l => Z.draw(M, { lvl: l, ppm: 100 }).calls - bare), bodies: new Set(M.map(m => m.rig.pl.key)).size }; });
  console.log(J(r)); assert.equal(r.one, 8, 'one draw a person: ' + r.one); assert.ok(r.crowd.every(n => n === r.bodies), 'one a body: ' + r.crowd);
});

test('every piece of a figure seen far off lies where it lies on the one close by', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, out = {}; for (const key of ['peasant_m', 'peasant_f']) { const B = E('PEOPLE').bodies[key], P = B.w.parts, g0 = B.lod[0], A = g0.attributes, ix = B.lod[0].index, near = P.map(() => new Map());
      // the corners of each piece as the artist made it, in boxes of eight centimetres
      const cell = (x, y, z) => Math.floor(x / 0.08) + ',' + Math.floor(y / 0.08) + ',' + Math.floor(z / 0.08); for (const i of new Set(ix.array)) { const p = A.ppart.getX(i); if (!P[p] || P[p].of) continue; const v = [A.position.getX(i), A.position.getY(i), A.position.getZ(i)], c = cell(...v); (near[p].get(c) || near[p].set(c, []).get(c)).push(v); }
      out[key] = [1, 2].map(l => { const g = R_far(l, key), a = g.attributes, bad = []; let n = 0; for (let t = 0; t < g.index.count; t += 3) { const k = [0, 1, 2].map(j => g.index.getX(t + j)), p = a.ppart.getX(k[0]); if (P[p].of) continue; n++; const m = [0, 0, 0]; for (const i of k) { m[0] += a.position.getX(i) / 3; m[1] += a.position.getY(i) / 3; m[2] += a.position.getZ(i) / 3; }
          let d = 9; const q = m.map(v => Math.floor(v / 0.08)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const v of near[p].get((q[0] + x) + ',' + (q[1] + y) + ',' + (q[2] + z)) || []) d = Math.min(d, Math.hypot(v[0] - m[0], v[1] - m[1], v[2] - m[2])); if (d > 0.08) bad.push([P[p].n, m.map(v => +v.toFixed(2)), d > 1 ? 'nothing near' : +d.toFixed(3)]); } return { n, bad }; }); }
    function R_far(l, key) { return E('CROWD').set[key].L[l].g; } return out; });
  console.log(J(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.map(o => o.n + ' triangles, strayed ' + o.bad.length)])))); for (const k in r) for (const o of r[k]) { assert.ok(o.n > 150, 'a body'); assert.deepEqual(o.bad.slice(0, 5), [], k + ': ' + o.bad.length + ' triangles lie where that piece is not (a strap at the thigh taken for the coat showed through a skirt)'); }
});

test('the same from near and far: what they wear keeps its colours', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const Z = __Z, out = [], M = ['farmer', 'townsfolk', 'priest', 'noble', 'baker', 'smith', 'merchant', 'townsfolk', 'townsfolk', 'woodcutter', 'k_weaver', 'child', 'water', 'keeper', 'townsfolk', 'farmer'].map((j, i) => Z.make(j, 13000 + i * 3)); for (const m of M) m.rig.look.parts = [];
    for (const a of [0, 8]) for (const ang of [0, Math.PI]) { const Q = M.slice(a, a + 8), D = [-1, 0, 1, 2].map(lvl => Z.draw(Q, { lvl, ppm: 100, ang })); Q.forEach((m, i) => { const k = m.rig.pl.sc, bands = { legs: [0.12, 0.8], body: [0.95, 1.4], head: [1.5, 1.95] }, o = { j: m.job, wear: Z.wear(m).join('+'), ang }; for (const b in bands) o[b] = D.map(s => Z.mean(s, i, bands[b][0] * k, bands[b][1] * k, 0.32).c); out.push(o); }); } return out; });
  const D = { legs: [0, 0, 0], body: [0, 0, 0], head: [0, 0, 0] }, bad = []; for (const o of r) for (const b in D) for (const l of [1, 2, 3]) { const d = dE(o[b][0], o[b][l]); D[b][l - 1] = Math.max(D[b][l - 1], d); if (d > (l === 1 ? (b === 'head' ? 9 : 6) : b === 'head' ? 18 : 10)) bad.push([o.j, o.wear, b, l - 1, +d.toFixed(1)]); }
  console.log(J(Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v.map(x => +x.toFixed(1))])))); assert.deepEqual(bad.slice(0, 6), [], bad.length + ' of ' + r.length * 9 + ' differ in colour from the figure seen close by');
});

test('all of it without an error', () => { assert.deepEqual(errors, []); });
