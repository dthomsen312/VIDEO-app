// What is taken is gone (edits190). The owner, 29 December: "make it so that shelves look stocked with the items that they have and if you
// steal from them. They will be empty afterwards, so the player can actually see the changes that they're making on the world. I want this to
// happen in other ways as well". A loaf bought or stolen leaves the counter until it is laid out again next morning; a home's shelves show what
// its cupboard holds and stand bare for four days once emptied, its chest stays open; every small thing can be taken by looking at it, what lies
// on it first; a felled tree leaves its stump and a broken boulder its bits until they are whole again. All of it is the world's: shared, saved.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/stock.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242), J = JSON.stringify;
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), T = { timeout: 240000 };
let browser, page; const errors = []; const ev = (f, a) => page.evaluate(f, a);

const MINE = `(() => {
  const R = realmstead, P = R.player, E = __E, S = window.__S = {};
  document.getElementById('hud').classList.remove('wait'); R.INTRO.on = false;
  S.noon = () => { R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  S.pump = n => __pump(n || 1, 16.7);
  S.put = (x, y, z) => { for (const k in R.keys) R.keys[k] = false; if (P.riding) E('dismount()'); Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, lpz: undefined, grounded: true, jumped: false, hp: 100, food: 100, warm: 100, sit: null, rung: null, alive: true, build: null, boat: null, dead: false }); };
  S.own = () => { const C = E('CAMV'); C.fp = true; C.always = false; R.cam.dist = 0.01; S.pump(50); };
  S.look = (x, y, z) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); R.cam.yaw = Math.atan2(dx, dz); R.cam.pitch = Math.atan2(P.y + 1.82 - y, d) + 0.35; };
  S.alone = () => { try { E('KPR').on = false; } catch (e) { /* no traders in this build */ } for (const m of R.mobs) if (Math.hypot(m.x - P.x, m.z - P.z) < 60) { m.x += 400; m.z += 400; m.pose = null; m.goal = null; m.path = null; m.waitT = 999; m.home = null; } };
  S.line = () => { const e = document.getElementById('aim'); return !e || e.hidden ? '' : e.innerText.replace(/\\s+/g, ' ').trim(); };
  S.rows = () => [...document.querySelectorAll('#aim.list .a')].map(e => e.innerText.replace(/\\s+/g, ' ').trim() + (e.classList.contains('on') ? ' *' : ''));
  S.down = c => window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true, cancelable: true })); S.up = c => window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c, bubbles: true }));
  S.tap = c => { S.down(c); S.pump(1); S.up(c); S.pump(2); };
  // E held, the mouse moved until the row that says so is the one, E let go
  S.hold = async re => { S.down('KeyE'); await new Promise(r => setTimeout(r, 300)); S.pump(3); const L = S.rows(), on = () => S.rows().find(q => q.endsWith('*')) || ''; for (let i = 0; i < 12 && !re.test(on()); i++) { window.dispatchEvent(new MouseEvent('mousemove', { movementX: 0, movementY: 30, bubbles: true })); S.pump(1); } const ok = re.test(on()); if (!ok) { S.down('Escape'); S.up('Escape'); } S.up('KeyE'); S.pump(3); return { L, ok }; };
  S.list = o => o.shop ? E('wares')(o) : o.kind && !o.w ? E('stallWares')(o) : E('homeAll')(o);
  // where a piece is in the world, its middle
  S.at = (o, p) => { const q = __F.shape(p), x = (q.lo[0] + q.hi[0]) / 2, y = (q.lo[1] + q.hi[1]) / 2, z = (q.lo[2] + q.hi[2]) / 2, c = Math.cos(o.ry || 0), n = Math.sin(o.ry || 0); return [o.x + x * c + z * n, o.y + y, o.z - x * n + z * c]; };
  // (what stands in a town is drawn once the town is: on a page just opened, or as a season turns, that takes a moment)
  S.town = () => { for (let i = 0; i < 400; i++) { const c = E('cityOf')(P.x, P.z, 58); if (!c || c.mesh) return; S.pump(1); } };
  S.drawn = L => { S.town(); const F = E('FURN'); F.dirty = true; E('furnTick')(0); return L.filter(p => F.q[p.k] && F.q[p.k].includes(p)); };
  S.stalls = k => { const L = []; for (const c of R.cities) if (c.t && c.t.fac) { E('townNamed')(c); for (const s of c.stalls || []) if (!k || s.kind === k) L.push({ s, c }); } return L; };
  S.stn = (c, s) => E('cityStations')(c).find(q => q.kind === 'shop' && q.stall && Math.hypot(q.x - s.x, q.z - s.z) < 3 && q.shop === s.kind);
  S.front = (s, d) => { const x = s.x + Math.sin(s.ry) * d, z = s.z + Math.cos(s.ry) * d; S.put(x, R.floorAt(x, s.y + 1, z), z); };
  S.fresh = () => { if (S.has('STK')) E('stkReset')(null); pth().hm = {}; E('heatOff')(); for (const F of R.factions) F.law = 0; for (const e of E('SAY23')) e.e.remove(); E('SAY23').length = 0; for (const k of ['town', 'shop', 'menu']) { const e = document.getElementById(k); if (e) e.hidden = true; } P.hp = 100; P.alive = true; };
  const pth = () => R.pth(); S.has = n => { try { return E(n) !== undefined; } catch { return false; } };
  // (a town that grows lays its stalls out anew: the one that stands there now)
  S.now = s => { const c = E('cityOf')(P.x, P.z, 58); return c && c.stalls.find(q => Math.hypot(q.x - s.x, q.z - s.z) < 0.1) || s; };
  S.wait = h => { for (let i = 0; i < 400 && P.inHouse !== h; i++) S.pump(1); return P.inHouse === h; };
  S.day = d => { R.setTime(d); S.pump(1); if (S.has('stkOld')) E('stkOld')(); };
  // the homes one may walk into, not one's own
  S.homes = () => { const L = []; for (const c of R.cities) if (c.t && c.t.fac) for (const h of c.houses || []) if (h.kind === 'house' && !h.shop && !h.hall) L.push({ h, c }); return L; };
})()`;

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; window.__near = false; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await ev(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await ev(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await ev(h => { for (const q of h) eval(q); __S.noon(); __S.own(); }, [HELP, MINE]);
}, { timeout: 420000 });
after(async () => { if (browser) await browser.close(); });

test('a loaf stolen off a stall is gone from it, for all to see, until the stall is laid out again in the morning', T, async () => {
  const r = await ev(async () => { const S = __S, E = __E, R = realmstead, P = R.player, o = {}; S.fresh(); S.noon(); const { s, c } = S.stalls('baker')[0]; S.front(s, 1.75); S.pump(20); S.alone(); S.front(s, 1.75); const L = S.list(s), n0 = S.drawn(L).length, b0 = R.inv.bread || 0, c0 = R.inv.coins || 0;
    const p = L.filter(p => p.k === 'loaf').sort((a, b) => b.z + b.y - a.z - a.y)[0]; S.look(...S.at(s, p)); S.pump(10); o.line = S.line(); const h = await S.hold(/^Steal/); o.rows = h.L; o.ok = h.ok;
    const D = S.drawn(L); o.n = [L.length, n0, D.length]; o.bread = (R.inv.bread || 0) - b0; o.coins = (R.inv.coins || 0) - c0; o.gone = !D.includes(p) || D.length === n0 - 1; o.open = document.getElementById('shop').hidden;
    S.day(Math.floor(R.time) + 0.9); o.night = S.drawn(S.list(S.now(s))).length; S.day(Math.floor(R.time) + 1.05); S.front(s, 1.75); o.morning = S.drawn(S.list(S.now(s))).length; return o; });
  console.log(J(r)); assert.ok(r.line, 'the stall is what E is for'); assert.ok(r.ok, 'E held offers to steal: ' + J(r.rows)); assert.deepEqual(r.n, [r.n[0], r.n[0], r.n[0] - 1], 'all there, then one fewer'); assert.equal(r.bread, 1); assert.equal(r.coins, 0); assert.ok(r.gone && r.open, J(r)); assert.equal(r.night, r.n[2]); assert.equal(r.morning, r.n[0], 'full again in the morning');
});

test('what lies on the square’s trading post can be stolen too, and is gone from it until morning', T, async () => {
  const r = await ev(async () => { const S = __S, E = __E, R = realmstead, o = {}; S.fresh(); S.noon(); const c = R.cities.find(c => c.t && c.t.fac && E('townSpots')(c).some(s => s.kind === 'market')), s = E('townSpots')(c).find(s => s.kind === 'market'), stand = () => { const x = s.x + Math.sin(s.face) * 1.5, z = s.z + Math.cos(s.face) * 1.5; S.put(x, R.floorAt(x, s.y + 1, z), z); }; stand(); S.pump(40); S.alone(); stand();
    const L = E('stkSet')(s, E('squareSet')), g0 = JSON.stringify(R.inv), here = () => E('stkSet')(s, E('squareSet')).filter(p => !p.off).length, n0 = here(), p = L.find(p => p.k === 'apple' && !L.some(q => E('stkOver')(q, p))) || L.find(p => p.k === 'jug'); o.k = p.k; S.look(...S.at(s, p)); S.pump(10); o.line = S.line(); const h = await S.hold(/^Steal/); o.rows = h.L; o.ok = h.ok; S.pump(2); o.less = n0 - here(); o.shown = S.drawn(L).includes(p); o.got = JSON.stringify(R.inv) !== g0; o.n = n0;
    S.day(Math.floor(R.time) + 1.05); stand(); S.pump(2); o.morning = here(); S.fresh(); return o; });
  console.log(J(r)); assert.ok(/^E /.test(r.line) && r.ok, 'E held offers to steal: ' + J(r)); assert.ok(r.less === 1 && r.got && !r.shown, J(r)); assert.equal(r.morning, r.n, 'full again in the morning');
});

test('what you buy leaves the counter; with the last one the card says it is sold out', T, async () => {
  const r = await ev(async () => { const S = __S, E = __E, R = realmstead, o = { n: [] }; S.fresh(); S.noon(); const { s, c } = S.stalls('baker')[0]; S.front(s, 1.75); S.pump(10); if (E('typeof turnAll') === 'function') E('turnAll')(); /* (a jump to another day sets its turn going, and food spoils at dawn: a loaf went from the bag between two presses) */ S.alone(); S.front(s, 1.75); const L = S.list(s), K = p => p.k === 'loaf' || p.k === 'long'; R.inv.coins = 400; R.inv.bread = 0; o.all = L.filter(K).length;
    S.look(s.x, s.y + 1.15, s.z); S.pump(10); S.tap('KeyE'); o.open = !document.getElementById('shop').hidden; const card = () => { const q = [...document.querySelectorAll('#shop .tc')].find(e => /Bread/.test(e.innerText)); return q ? q.innerText.replace(/\s+/g, ' ').trim() : ''; }; o.card = card();
    for (let i = 0; i < 40 && !/Sold out/.test(card()); i++) { const b0 = R.inv.bread, c0 = R.inv.coins; S.tap('Digit1'); o.bread = (o.bread || 0) + Math.max(0, R.inv.bread - b0); o.coins = (o.coins || 0) + c0 - R.inv.coins; o.n.push(S.drawn(S.list(S.now(s))).filter(K).length); } o.last = card();   /* (counted at each press: the villagers eat from the same bread) */ const b = R.inv.bread, m = R.inv.coins; S.tap('Digit1'); o.more = [R.inv.bread - b, R.inv.coins - m]; S.tap('KeyE'); o.other = S.drawn(S.list(S.now(s))).length; return o; });
  console.log(J(r)); assert.ok(r.open && r.all >= 8, J(r)); assert.deepEqual(r.n, Array.from({ length: r.all }, (_, i) => r.all - 1 - i), 'one fewer with each'); assert.equal(r.bread, r.all); assert.equal(r.coins, r.all * 3); assert.match(r.last, /Sold out/); assert.deepEqual(r.more, [0, 0], 'none to be had');
});

test('in somebody’s home E takes the small thing you look straight at, and it is gone', T, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, o = { tried: 0, said: 0, kinds: {}, miss: [], took: [] }; S.fresh(); S.noon(); const pro = { r: 0.42, fac: null };
    for (const { h, c } of S.homes().filter((q, i) => i % 9 === 0)) { if (o.tried >= 46) break; const L = S.list(h); S.put(h.x, h.y + 0.2, h.z); S.pump(6); S.alone(); let k = 0;
      for (const p of L) { if (!p.sm || p.out || p.L || k > 5 || !['loaf', 'ham', 'cabbage', 'goblet', 'plate', 'candle', 'books', 'jug', 'jar', 'crock', 'bowl', 'boots', 'lantern', 'pot', 'pan', 'bucket', 'hammer', 'mallet', 'fold', 'tapers', 'apple'].includes(p.k) || p.k === 'bowl' && L.some(q => q !== p && q.y > p.y && Math.hypot(q.x - p.x, q.z - p.z) < 0.12)) continue; const q = S.at(h, p); let best = null;
        for (let a = 0; a < 16 && !best; a++) for (const d of [0.8, 1.1, 1.4]) { const x = q[0] + Math.sin(a * 0.3927) * d, z = q[2] + Math.cos(a * 0.3927) * d, X = (x - h.x) * Math.cos(h.ry) - (z - h.z) * Math.sin(h.ry), Z = (x - h.x) * Math.sin(h.ry) + (z - h.z) * Math.cos(h.ry); if (Math.abs(X) > h.w / 2 - 0.6 || Math.abs(Z) > h.d / 2 - 0.6) continue; const e = Object.assign({}, pro, { x, z, y: h.y + 0.13, y0: h.y + 0.13 }); R.pushOut(e, 2); if (Math.hypot(e.x - x, e.z - z) > 0.02) continue; const b = E('sightClear')(x, h.y + 1.95, z, q[0], q[1] + 0.05, q[2]); if (b) { best = [x, z]; break; } }
        if (!best) continue; o.tried++; k++; S.put(best[0], h.y + 0.13, best[1]); S.pump(2); S.look(...q); S.pump(8); const l = S.line(); o.kinds[p.k] = (o.kinds[p.k] || 0) + 1; if (/^E Steal/.test(l)) o.said++; else o.miss.push([p.k, l]);
        if (/^E Steal/.test(l) && o.took.length < 6 && !o.took.some(t => t.k === p.k)) { const n = S.drawn(L), s0 = JSON.stringify(R.inv); S.tap('KeyE'); const D = S.drawn(L); o.took.push({ k: p.k, less: n.length - D.length, got: JSON.stringify(R.inv) !== s0, off: !!p.off, again: S.line() }); } } } S.fresh(); return o; });
  console.log(J(r)); assert.ok(r.tried >= 25, 'things looked at: ' + r.tried); assert.ok(r.said >= r.tried * 0.85, r.said + ' of ' + r.tried + ' small things found by looking at them; else: ' + J(r.miss)); assert.ok(r.took.length >= 4); for (const t of r.took) assert.ok(t.less === 1 && t.got, J(t));
});

test('the shelf shows what the cupboard holds; emptied, it stands bare and the chest open, and four days later both are as they were', T, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, o = { n: 0, bad: [], shelves: [] }; S.fresh(); S.noon(); const G = { bread: ['loaf'], cooked: ['ham'], veg: ['cabbage'], grain: ['sack'], flour: ['sack'] };
    for (const { h, c } of S.homes().filter((q, i) => i % 5 === 0).slice(0, 60)) { const L = S.list(h), cup = L.find(p => p.k === 'shelves'); if (!cup) continue; const stn = E('cityStations')(c).find(s => s.kind === 'cupboard' && s.h === h); if (!stn) continue; const want = [...new Set(Object.keys(E('homeGoods')(stn) || {}).flatMap(k => G[k] || ['?' + k]))].sort(), on = L.filter(p => p.on === cup && ['loaf', 'ham', 'cabbage', 'sack'].includes(p.k)), have = [...new Set(on.map(p => p.k))].sort(); o.n++; if (want.join() !== have.join()) o.bad.push([want, have]); }
    for (const kind of ['cupboard', 'chest']) { let q = null; for (const { h, c } of S.homes()) { const st = E('cityStations')(c).find(s => s.kind === kind && s.h === h && !s.L); if (st && E('homeGoods')(st)) { q = { h, c, st }; break; } } const { h, st } = q, L = S.list(h), cup = kind === 'chest' ? L.find(p => p.lid && Math.abs(p.y + h.y - st.y) < 1.2) : L.find(p => p.k === 'shelves'); S.put(st.x, st.y + 0.1, st.z); S.pump(4); S.wait(h); S.alone(); const things = () => S.drawn(L).filter(p => p.on === cup).length, n0 = things(), g = E('homeGoods')(st);
      E('stealFrom')(st); S.pump(40); const u = { kind, n0, n1: things(), shelf: S.drawn(L).includes(cup), lid: cup.lid ? +cup.lid.open.toFixed(2) : null, goods: E('homeGoods')(st) }; S.put(h.x + 30, R.groundAt(h.x + 30, h.z), h.z); S.pump(40); S.put(st.x, st.y + 0.1, st.z); S.pump(4); S.wait(h); u.lid2 = cup.lid ? +cup.lid.open.toFixed(2) : null; const t = R.time; S.day(Math.floor(t) + 3.4); u.n2 = things(); S.day(Math.floor(t) + 4.3); S.pump(3); S.wait(h); u.n3 = things(); u.lid3 = cup.lid ? +cup.lid.open.toFixed(2) : null; u.same = kind === 'chest' || JSON.stringify(E('homeGoods')(st)) === JSON.stringify(g); o.shelves.push(u); S.fresh(); } return o; });
  console.log(J(r)); assert.ok(r.n >= 30, 'homes looked at: ' + r.n); assert.deepEqual(r.bad, [], 'what lies on the shelves against what the cupboard gives'); const [c, k] = r.shelves;
  assert.ok(c.n0 >= 8 && c.n1 === 0 && c.shelf && c.goods === null && c.n2 === 0 && c.n3 === c.n0 && c.same, 'a cupboard: ' + J(c)); assert.ok(k.lid < -1.5 && k.lid2 < -1.5 && k.lid3 === 0 && k.goods === null, 'a chest: ' + J(k));
});

test('whatever is taken first, nothing is left hanging in the air', T, async () => {
  const r = await ev(() => { const S = __S, E = __E, F = __F, R = realmstead, o = { n: 0, bad: [] }; S.fresh(); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const seen = {}, all = [];
    for (const { s } of S.stalls()) if ((seen['s' + s.kind] = (seen['s' + s.kind] || 0) + 1) <= 1) all.push([s, 'stall of ' + s.kind]); for (const c of R.cities) for (const h of c.houses || []) if (h.kind === 'house' && h.shop && !E('tavOf')(h) && (seen['b' + h.shop] = (seen['b' + h.shop] || 0) + 1) <= 1) all.push([h, 'shop of ' + h.shop, 1]); for (const { h } of S.homes().filter((q, i) => i % 23 === 0).slice(0, 14)) all.push([h, 'home']);
    const rests = (a, b) => { const A = F.shape(a), B = F.shape(b); if ([0, 1, 2].some(k => A.lo[k] - 0.012 > B.hi[k] || B.lo[k] > A.hi[k] + 0.001) || A.lo[1] < B.lo[1] + 0.2 * (B.hi[1] - B.lo[1])) return false; return !!F.cross(F.shape(Object.assign({}, a, { y: a.y - 0.008 })), B, 0); };
    for (const [h, name, board] of all) { const L = board ? E('wares')(h) : S.list(h), left = new Set(L.filter(p => !p.sign)); let n = 0;
      for (let k = 0; k < 400; k++) { const P = [...left].filter(p => E('stkLoot')(p, h.shop || h.kind) && !(p.on && p.on.shelf0)); if (!P.length) break; for (const p of L) p.off = !left.has(p) && !p.sign; const p = E('stkTop')(L, P[Math.floor(rnd() * P.length)]); if (!left.has(p)) { o.bad.push([name, 'again', p.k]); break; } left.delete(p); n++; o.n++; for (const q of left) if (!q.cord && Math.hypot(q.x - p.x, q.z - p.z) < 0.7 && rests(q, p)) o.bad.push([name, q.k + ' over ' + p.k]); }
      for (const p of L) p.off = false; if (n < 1) o.bad.push([name, 'nothing to take']); } E('STK').v++; return o; });
  console.log(J(r).slice(0, 1500)); assert.ok(r.n > 300, 'things taken: ' + r.n); assert.deepEqual(r.bad.slice(0, 12), []);
});

test('seen at it, you are warned, the same as at a chest; nothing to steal on land that is yours', T, async () => {
  const r = await ev(async () => { const S = __S, E = __E, R = realmstead, P = R.player, o = {}; S.fresh(); S.noon(); const { s, c } = S.stalls('baker')[0], F = E('facById')[c.t.fac]; S.front(s, 1.75); S.pump(10); S.alone(); S.front(s, 1.75); S.look(s.x, s.y + 1.1, s.z); S.pump(10);
    const m = E('spawnUnit')('villager', c.t.fac, P.x, P.z, 'patrol'); for (let a = 0; a < 16 && !E('watchers')().length; a++) { const x = P.x + Math.sin(a * 0.3927) * 4, z = P.z + Math.cos(a * 0.3927) * 4; Object.assign(m, { x, z, y: P.y, waitT: 999, goal: null, path: null, pose: null }); m.face = m.faceS = Math.atan2(P.x - x, P.z - z); } o.seen = E('watchers')().length; const a = E('getActions')().find(a => /^Steal/.test(a.label)); o.act = a && a.label; if (a) a.run(); o.law = F.law && Object.values(F.law)[0]; o.said = E('SAY23').length; m.x += 400;
    const was = [F.ruler, P.fac]; S.fresh(); try { F.ruler = E('MY_ID'); P.fac = F.id; S.pump(3); o.mine = E('getActions')().filter(a => /^(Steal|Take)/.test(a.label)).map(a => a.label); } finally { F.ruler = was[0]; P.fac = was[1]; } S.fresh(); return o; });
  console.log(J(r)); assert.ok(r.seen >= 1 && r.act, J(r)); assert.ok(r.law && r.law.w === 1800 && r.said >= 1, J(r)); assert.deepEqual(r.mine, []);
});

test('your own counter shows how much you have put in it', T, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, o = {}; S.fresh(); S.noon(); const c = R.cities[1], b = E('shopList')(c).find(q => q.stall && q.kind === 'baker') || E('shopList')(c).find(q => q.stall && E('SHOP_GOODS')[q.kind].length); R.inv.coins = 5000; o.buy = E('shopBuy')(b); const s = c.stalls.find(s => E('shopKey')(s.x, s.z) === b.k); S.front(s, 1.75); S.pump(3); const L = S.list(s), q = E('shopRecs')()[b.k], g = E('SHOP_GOODS')[b.kind], room = E('SHOP_ROOM')[1], n = () => S.drawn(L).filter(p => E('stkLoot')(p)).length; o.all = L.filter(p => E('stkLoot')(p)).length; const put = v => { for (const k of g) q.st[k] = 0; q.st[g[0]] = v; E('STK').v++; return n(); };
    o.none = put(0); o.half = put(room / 2); o.full = put(room); o.acts = E('getActions')().filter(a => /^Steal/.test(a.label)).length; delete E('SHOPS')[b.k]; delete E('shopRecs')()[b.k]; E('STK').v++; o.after = n(); return o; });
  console.log(J(r)); assert.ok(r.buy && r.all > 4, J(r)); assert.equal(r.none, 0); assert.ok(Math.abs(r.half - r.all / 2) <= 1, J(r)); assert.equal(r.full, r.all); assert.equal(r.acts, 0); assert.equal(r.after, r.all);
});

test('a felled tree leaves its stump until a new one stands there, a broken boulder its bits; none where you have built', T, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, o = {}; S.fresh(); S.noon(); const near = (t, d) => { let b = null, bd = d; for (let cx = -6; cx <= 6; cx++) for (let cz = -6; cz <= 6; cz++) { const c = R.chunkAt(Math.floor(P.x / 48) + cx, Math.floor(P.z / 48) + cz); if (!c || !c.objs) continue; for (const q of c.objs) if (t(q) && q.alive && !q.cleared) { const e = Math.hypot(q.x - P.x, q.z - P.z); if (e < bd) { bd = e; b = q; } } } return b; };
    const s0 = R.spawn || { x: 0, z: 0 }; S.put(s0.x, R.groundAt(s0.x, s0.z), s0.z); S.pump(30); const w = E('isWoody'), t = near(q => w(q.t) && !q.giant && !R.structs.some(s => Math.hypot(s.x - q.x, s.z - q.z) < 8), 400); S.put(t.x + 2, R.groundAt(t.x + 2, t.z), t.z); S.pump(40); const U = E('STUMP'); o.before = (U.L || []).filter(q => q.o === t).length;
    R.inv.hatchet = 1; P.sel = E('TOOLS').indexOf('hatchet'); for (let i = 0; i < 200 && t.alive; i++) E('gather')(t); o.felled = !t.alive; S.pump(40); const q = (U.L || []).find(q => q.o === t); o.stump = !!q; o.shown = !!(U.m && U.m.parent); if (q) { const g = U.m.geometry; g.computeBoundingBox(); o.box = [g.boundingBox.min.y, g.boundingBox.max.y].map(v => +v.toFixed(2)); o.tris = g.index.count / 3 / U.L.length; o.h = +q.h.toFixed(2);
      S.put(t.x, t.y + 1.2, t.z); S.pump(60); o.on = +(P.y - t.y).toFixed(2); const fake = { type: 'campfire', x: t.x, z: t.z, y: t.y, rot: 0 }; R.structs.push(fake); S.pump(40); o.under = (U.L || []).filter(q => q.o === t).length; R.structs.splice(R.structs.indexOf(fake), 1); S.pump(40); o.back = (U.L || []).filter(q => q.o === t).length; S.put(t.x + 6, R.groundAt(t.x + 6, t.z), t.z); t.respawnAt = R.time - 0.01; for (let i = 0; i < 40 && !t.alive; i++) { E('respawnTick')(5); S.pump(20); } o.grown = t.alive; S.pump(40); o.gone = (U.L || []).filter(q => q.o === t).length; }
    const b = near(q => q.t === 8, 900); if (b) { S.put(b.x + b.s * 2 + 1, R.groundAt(b.x + b.s * 2 + 1, b.z), b.z); S.pump(60); R.inv.pickaxe = 1; P.sel = E('TOOLS').indexOf('pickaxe'); for (let i = 0; i < 300 && b.alive; i++) E('gather')(b); S.pump(10); const c = b.c, A = c.objM && c.objM.rubble; o.boulder = { broken: !b.alive, ri: b.ri, size: A && b.ri !== undefined ? +Math.hypot(A[b.ri * 16], A[b.ri * 16 + 1], A[b.ri * 16 + 2]).toFixed(2) : 0, at: A && b.ri !== undefined ? +Math.hypot(A[b.ri * 16 + 12] - b.x, A[b.ri * 16 + 14] - b.z).toFixed(2) : -1 }; } return o; });
  console.log(J(r)); assert.ok(r.felled && r.before === 0 && r.stump && r.shown, J(r)); assert.ok(r.box[1] > 0.1 && r.tris < 260, J(r)); assert.ok(Math.abs(r.on - r.h) < 0.08, 'one stands on it: ' + J([r.on, r.h])); assert.deepEqual([r.under, r.back, r.grown, r.gone], [0, 1, true, 0], J(r)); assert.ok(r.boulder && r.boulder.broken && r.boulder.size > 0.2 && r.boulder.at >= 0 && r.boulder.at < 1, J(r.boulder));
});

test('a bush picked of its berries stays there without them until they are ripe again', T, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player, o = {}; S.fresh(); S.noon(); const w = R.spawn || { x: 0, z: 0 }; S.put(w.x, R.groundAt(w.x, w.z), w.z); S.pump(30); for (let i = 0; i < 30 && E('SB').w > 0.05; i++) { R.setTime(R.time + 1); S.pump(4); } let b = null, bd = 500; for (let cx = -7; cx <= 7; cx++) for (let cz = -7; cz <= 7; cz++) { const c = R.chunkAt(Math.floor(P.x / 48) + cx, Math.floor(P.z / 48) + cz); for (const q of c && c.objs || []) if (q.t === 5 && q.alive && !q.cleared) { const e = Math.hypot(q.x - P.x, q.z - P.z); if (e < bd) { bd = e; b = q; } } }
    S.put(b.x + 2, R.groundAt(b.x + 2, b.z), b.z); S.pump(60); const M = b.c.objM, at = (k, i) => M[k] && i !== undefined ? +Math.hypot(M[k][i * 16], M[k][i * 16 + 1], M[k][i * 16 + 2]).toFixed(2) : -1, say = () => [at('bush', b.mi), at('bushb', b.bi)]; o.full = say(); const n0 = R.inv.berries || 0; for (let i = 0; i < 20 && b.alive; i++) E('gather')(b); S.pump(3); o.got = (R.inv.berries || 0) - n0; o.bare = say(); const L = E('FLORA'), T = k => L[k].map(g => g.index.count / 3); o.tris = [T('bush'), T('bushb')]; b.respawnAt = R.time - 0.01; S.put(b.x + 9, R.groundAt(b.x + 9, b.z), b.z); for (let i = 0; i < 40 && !b.alive; i++) { E('respawnTick')(5); S.pump(5); } o.ripe = say(); return o; });
  console.log(J(r)); assert.ok(r.full[0] > 0.3 && r.full[1] === 0, J(r)); assert.ok(r.got > 0); assert.ok(r.bare[0] === 0 && r.bare[1] === r.full[0], 'as big as it was, without its berries: ' + J(r)); assert.ok(Math.abs(r.ripe[0] - r.full[0]) < 0.03 && r.ripe[1] === 0, J(r)); assert.ok(r.tris[1][0] < r.tris[0][0] && r.tris[1][0] > r.tris[0][0] / 2 && r.tris[1][2] === r.tris[0][2], J(r.tris));
});

test('saved with the world, shared by the host, and nothing but good news is believed', T, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, o = {}; S.fresh(); S.noon(); const { s } = S.stalls('baker')[0], k = E('stkKey')('s', s); S.front(s, 1.75); S.pump(3); E('stkTell')(k, [2, 5]); const L = () => S.list(S.stalls('baker').find(q => E('stkKey')('s', q.s) === k).s), n = () => { const q = S.drawn(L()).length; return L().length - q; }; o.off = n(); const d = JSON.parse(JSON.stringify(E('serialize')())); o.saved = !!d.stk && Object.keys(d.stk[k] || {}); S.fresh(); o.fresh = n(); E('loadGame')(d); S.pump(4); { const q = S.stalls('baker').find(q => E('stkKey')('s', q.s) === k); S.front(q.s, 1.75); } S.pump(3); o.loaded = n(); const old = JSON.parse(JSON.stringify(d)); delete old.stk; E('loadGame')(old); S.pump(3); o.old = Object.keys(E('STK').m).length;
    E('stkTold')({ [k]: { 1: R.time }, 'x9,9': { 1: 1 }, 's1,2': 7, 's3,4': { a: 1, 5: 'x', 6: 1e9 }, __proto__: { 1: 2 } }); o.told = JSON.stringify(Object.keys(E('STK').m).sort()); o.t = E('STK').m['s3,4'] && E('STK').m['s3,4'][6] <= R.time; E('stkTold')({}); o.none = Object.keys(E('STK').m).length; S.fresh(); return o; });
  console.log(J(r)); assert.equal(r.off, 2); assert.deepEqual(r.saved, ['2', '5']); assert.equal(r.fresh, 0); assert.equal(r.loaded, 2); assert.equal(r.old, 0); assert.match(r.told, /^\["s-?\d+,-?\d+","s3,4"\]$|^\["s3,4","s-?\d+,-?\d+"\]$/); assert.ok(r.t); assert.equal(r.none, 0);
  assert.deepEqual(errors, []);
});
