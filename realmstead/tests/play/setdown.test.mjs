// Buy a shop, set it down where you look, turn it as you like; it sells and earns (edits221, parts/setdown.js). The owner, 31 December: "They should
// be things that somebody can buy that will be added to their land wherever they place them ... a player should be able to add or construct their city
// or town or buildings however they want." The build wheel has a page for your town; what you choose stands before you as the building it will be, its
// door toward you, where you look; the mouse wheel turns it; one click sets it down. It is a home like the towns' with the trade's front, sign, goods
// and tools, somebody at its counter by day, a till that fills, and it is yours: no limit but your land and purse, though a second of the same trade
// in one place takes half. Saved with the world; lost with it, its till and stock come back.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/setdown.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openOwn } from './ownhelp.mjs';

const J = v => JSON.stringify(v);
let browser, page, T, ev; const errors = [];
const near = (a, b, d, m) => assert.ok(Math.abs(a - b) <= d, m + ': ' + a + ' against ' + b);

before(async () => { const o = await openOwn(); browser = o.browser; page = o.page; T = o.T; ev = o.ev; o.errors.length && errors.push(...o.errors); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400))); }, { timeout: 480000 });
after(async () => { if (browser) await browser.close(); });

test('the wheel has a page for your town, with the shops to buy; one your fire does not allow yet stands there as a question', { timeout: 90000 }, async () => {
  assert.ok(T && T.tier === 2 && T.lots > 3, 'a realm at the Hearth with open land: ' + J(T));
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, out = {}, body = document.getElementById('w-items'), tab = () => document.getElementById('tab-town'), names = () => [...body.querySelectorAll('.tc')].map(e => e.innerText.replace(/\s+/g, ' ').trim());
    S.put(__fire.x + 6, __fire.z + 6); __pump(2, 16.7); S.key('KeyB'); __pump(1, 16.7); out.open = !document.getElementById('wheel').hidden; if (!tab()) return out; tab().click(); out.on = tab().classList.contains('on'); out.heads = [...body.querySelectorAll('h3,h4,.tch,.hd')].map(e => e.innerText.trim()).filter(Boolean);
    out.can = [...body.querySelectorAll('[data-w]')].filter(e => !e.disabled).map(e => e.dataset.w); out.cards = names(); out.dear = [...body.querySelectorAll('.tc')].filter(e => e.querySelector('.q') || /\?/.test(e.innerText)).length;
    // at the Town Square more of them may be bought
    __fire.tier = 3; R.setTime(R.time); E('renderWheel')(); out.can3 = [...body.querySelectorAll('[data-w]')].filter(e => !e.disabled).map(e => e.dataset.w); __fire.tier = 2; E('renderWheel')();
    const b = body.querySelector('[data-w="s_butcher"]'); out.info = b && b.innerText.replace(/\s+/g, ' ').trim(); out.pics = [...body.querySelectorAll('[data-w^="s_"]')].filter(e => !e.disabled).map(e => (e.querySelector('.pic .in') || { innerHTML: '' }).innerHTML); out.pics = [out.pics.length, new Set(out.pics.filter(Boolean)).size]; if (b) b.click(); __pump(2, 16.7); out.build = R.player.build; out.shut = document.getElementById('wheel').hidden; R.player.build = null; return out; });
  console.log(J(r));
  assert.ok(r.open && r.on, 'the page "Town" in the wheel ' + J(r)); assert.ok(r.can.length >= 6 && r.can.every(k => /^s_/.test(k)), 'shops to buy at the Hearth: ' + J(r.can)); assert.ok(r.can.includes('s_butcher') && !r.can.includes('s_tavern') && !r.can.includes('s_jeweller'), 'the greater trades later: ' + J(r.can));
  assert.ok(r.dear >= 1, 'what comes next stands there as a question ' + J(r)); assert.ok(r.can3.length > r.can.length, 'a Town Square allows more ' + J([r.can, r.can3])); assert.ok(r.info && /55/.test(r.info), 'with its price ' + r.info); assert.ok(r.pics[0] > 9 && r.pics[1] === r.pics[0], 'each card shows its own trade ' + J(r.pics)); assert.ok(r.build === 's_butcher' && r.shut, 'chosen, it is in your hand ' + J(r));
});

test('it stands before you as the building it will be, where you look, its door toward you; a turn of the mouse wheel turns it, and it keeps its heading as you walk', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player; if (!S.get('SETD')) return { none: 1 }; const L = S.lots(8)[0], out = {}, spot = () => { const p = E('placementSpot')('s_butcher'); return [+p.x.toFixed(2), +p.z.toFixed(2), +p.face.toFixed(3), p.ok, p.why]; };
    S.put(L.x, L.z + 14); S.fp(true); P.build = 's_butcher'; S.look(L.x, L.z); __pump(9, 16.7); out.L = [L.x, L.z]; out.a = spot(); out.say = document.getElementById('target').innerText;
    // looked elsewhere, it goes along; close by it stays a stride before you; at the sky it is not lost
    S.look(L.x + 3, L.z + 2); __pump(2, 16.7); out.b = spot(); out.B = [L.x + 3, L.z + 2]; S.look(P.x, P.z - 1); __pump(2, 16.7); out.c = spot(); out.me = [P.x, P.z]; R.cam.pitch = -0.4; __pump(2, 16.7); out.d = spot();
    // what is seen there: the drawn ghost, as large as the building
    S.look(L.x, L.z); __pump(60, 16.7); const G = E('SDN').g, b = G && new THREE.Box3().setFromObject(G); out.g = G && { shown: G.visible && !!G.parent, at: [G.position.x, G.position.z], size: b && [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], tris: G.children.length ? (g => (g.index ? g.index.count : g.attributes.position.count) / 3)(G.children[0].geometry) : 0 };
    // the wheel: a notch is fifteen degrees, and the view does not come nearer or go farther meanwhile
    const d0 = R.cam.dist, a0 = spot()[2]; S.wheel(100); __pump(1, 16.7); out.t1 = spot()[2] - a0; for (let i = 0; i < 10; i++) S.wheel(10); __pump(1, 16.7); out.t2 = spot()[2] - a0; S.wheel(-200); __pump(1, 16.7); out.t3 = spot()[2] - a0; out.zoom = R.cam.dist - d0; S.wheel(100); __pump(1, 16.7);
    const h = spot()[2]; S.put(L.x + 13, L.z); S.look(L.x, L.z); __pump(2, 16.7); out.kept = spot()[2] - h; out.zoomed = R.cam.dist - d0; P.build = null; __pump(3, 16.7); out.gone = !E('SDN').g || !E('SDN').g.visible; const z0 = R.cam.dist; S.fp(false); return out; });
  console.log(J(r)); assert.ok(!r.none, 'shops one can set down');
  near(r.a[0], r.L[0], 0.4, 'where you look, x'); near(r.a[1], r.L[1], 0.4, 'where you look, z'); near(Math.abs(Math.sin(r.a[2] / 2)), 0, 0.02, 'its door toward you (you stand to the south): ' + r.a[2]); assert.ok(r.a[3], 'it may stand there: ' + r.a[4]); assert.match(r.say, /Click to place Butcher[\s\S]*turn/i, 'the line says how');
  near(r.b[0], r.B[0], 0.4, 'it follows the look, x'); near(r.b[1], r.B[1], 0.4, 'z'); const dc = Math.hypot(r.c[0] - r.me[0], r.c[1] - r.me[1]), dd = Math.hypot(r.d[0] - r.me[0], r.d[1] - r.me[1]); assert.ok(dc > 7 && dc < 11.5, 'not on top of you: ' + dc); assert.ok(dd > 9 && dd < 30, 'looking up, it is still before you: ' + dd);
  assert.ok(r.g && r.g.shown && r.g.tris > 1000, 'the building itself ' + J(r.g)); near(r.g.at[0], r.L[0], 0.4, 'drawn there'); assert.ok(r.g.size[1] > 5 && Math.max(r.g.size[0], r.g.size[2]) > 7.5, 'of its own size ' + J(r.g.size));
  const D = Math.PI / 180; near(Math.abs(r.t1), 15 * D, 0.01, 'a notch'); near(r.t2, 2 * r.t1, 0.01, 'the same by small steps'); near(r.t3, 0, 0.01, 'and back'); assert.equal(r.zoom, 0, 'the view stays'); near(r.kept, 0, 0.001, 'its heading is the world’s, not yours'); assert.ok(r.gone, 'put away');
});

test('one click pays for it and it stands there with that heading; two never overlap, and side by side their fronts make a street', { timeout: 120000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player; if (!S.get('SETD')) return { none: 1 }; const out = {}, L = S.lots(13)[0] || S.lots(10)[0], I = E('inv'), c0 = I.coins, w0 = I.wood; S.fp(true); out.lot = L && L.w;
    const a = S.set('s_butcher', L.x, L.z, 30); window.__a = a.s; out.p = a.p; out.say = a.say; out.s = a.s && [a.s.type, a.s.x, a.s.z, a.s.face, a.s.owner, a.s.fac === P.fac]; out.paid = [c0 - I.coins, w0 - I.wood]; out.build = P.build; if (!a.s) return out;
    const h = a.s.mini && a.s.mini.houses && a.s.mini.houses[0]; out.h = h && [h.kind, h.shop, h.w, h.d, h.ry - a.s.face, h.x - a.s.x, h.z - a.s.z];
    // where it stands no second may: laid over it, and half over it; beside it one may
    const c = Math.cos(a.s.face), n = Math.sin(a.s.face), at = (u, v) => [a.s.x + u * c + v * n, a.s.z - u * n + v * c]; P.build = 's_grocer'; E('SDN').ry = a.s.face; const why = (u, v) => { const q = at(u, v), m = at(u, v + 12); S.put(m[0], m[1]); S.look(q[0], q[1]); __pump(2, 16.7); const p = E('placementSpot')('s_grocer'); return [p.ok, p.why, +Math.hypot(p.x - q[0], p.z - q[1]).toFixed(2)]; };
    out.over = [why(0, 0), why(h.w * 0.7, 0), why(0, -h.d * 0.75)]; const fd = u => { const q = at(u, 0); return Math.hypot(q[0] - window.__fire.x, q[1] - window.__fire.z); }, by = (fd(9) >= fd(-9) ? 1 : -1) * (h.w / 2 + 4.6); out.side = why(by, 0.3);
    // almost in line, almost the same heading: it takes the neighbour's line and heading
    const q = at(by, 0.3), m = at(by, 12); E('SDN').ry = null; S.put(m[0], m[1]); S.look(q[0], q[1]); __pump(2, 16.7); const b = E('placementSpot')('s_grocer'); out.line = [Math.sin(b.face - a.s.face), (b.x - a.s.x) * n + (b.z - a.s.z) * c + E('SETD').s_grocer.d / 2 - h.d / 2, b.ok, b.why]; S.click(); const g = E('structs')[E('structs').length - 1]; out.two = g.type; window.__b = g;
    P.build = null; return out; });
  console.log(J(r)); assert.ok(!r.none, 'shops one can set down'); assert.ok(r.p.ok, 'it may stand there: ' + r.p.why); assert.ok(r.s && r.s[0] === 's_butcher' && r.s[5], 'set down ' + J(r.s)); near(r.s[1], r.p.x, 0.02, 'there'); near(r.s[2], r.p.z, 0.02, 'there'); near(Math.sin((r.s[3] - r.p.face) / 2), 0, 0.01, 'with that heading'); near(Math.abs(Math.sin(r.s[3])), 0.5, 0.05, 'thirty degrees'); assert.equal(r.paid[0], 55, 'its price in coins'); assert.ok(r.paid[1] >= 20, 'and timber ' + J(r.paid)); assert.equal(r.build, null, 'the hand is free again');
  assert.ok(r.h && r.h[0] === 'house' && r.h[1] === 'butcher' && r.h[2] >= 6 && r.h[3] >= 7, 'a home of the towns’ kind with the trade in it ' + J(r.h)); near(r.h[4], 0, 0.001, 'its own way'); near(Math.hypot(r.h[5], r.h[6]), 0, 0.02, 'in the middle');
  for (const o of r.over) assert.equal(o[0], false, 'not over another: ' + J(r.over)); assert.ok(r.side[0], 'beside it there is room: ' + J(r.side)); near(r.line[0], 0, 0.002, 'the same heading as its neighbour'); near(r.line[1], 0, 0.03, 'fronts in one line'); assert.ok(r.line[2], r.line[3]); assert.equal(r.two, 's_grocer');
});

test('it sells over its counter, its trader stands there by day, its till fills and is yours to empty; a second of the same trade beside it takes half', { timeout: 200000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player; if (!S.get('SETD') || !window.__a) return { none: 1 }; const out = {}, a = window.__a, s = E('shopBy')(E('shopKey')(a.x, a.z)); if (!s) return { none: 2 }; out.k = s.k; out.kind = s.kind; out.own = (E('SHOPS')[s.k] || {}).o === E('MY_ID'); out.mine = E('shopsMine')().length; S.noon();
    // where you stand before it, one line; behind it the till, the stock, a bigger shop, and what the trade sells
    S.put(s.cx, s.cz); S.look(s.x, s.z); R.cam.pitch = 0.45; __pump(12, 16.7); const A = S.acts(); out.acts = A.map(x => x.key + ' ' + x.label); out.day = E('shopTake')(s, 1); out.worth = E('shopWorth')(s);
    E('shopTick(9)'); S.days(0.5); out.half = S.rec(s.k).t; S.noon(); E('shopTick(9)'); const I = E('inv'); I.meat = 30; const L = E('counterList')(E('shopStn')(s)).filter(q => q.c); out.list = L.map(q => q.k); const st = L.find(q => q.k === 'stow'); st.run(); out.stock = S.rec(s.k).st; const c0 = I.coins; L.find(q => q.k === 'till').run(); out.took = I.coins - c0;
    // bigger, and seen from the street
    const g = E('counterList')(E('shopStn')(s)).find(q => q.k === 'grow'); g.run(); out.lv = E('SHOPS')[s.k].lv; for (let i = 0; i < 6; i++) E('shopTick(9)'); const M = E('SHOPM').get(s.k); out.dress = !!(M && M.g && M.g.parent);
    // somebody of the trade behind the counter by day
    S.put(s.cx + Math.sin(s.face) * 5, s.cz + Math.cos(s.face) * 5); let K = null; for (let i = 0; i < 40 && !K; i++) { S.noon(); __pump(15, 33); K = R.mobs.find(m => !m.dead && m.kind === 'citizen' && Math.hypot(m.x - s.x, m.z - s.z) < s.d); } out.trader = K && [K.job, +(Math.hypot(K.x - s.x, K.z - s.z)).toFixed(1)];
    // a second butcher in the same place
    const L2 = S.lots(8, 1)[0]; S.fp(true); const b = S.set('s_butcher', L2.x, L2.z); out.b = b.p; if (b.s) { const q = E('shopBy')(E('shopKey')(b.s.x, b.s.z)); out.second = [E('shopTake')(s, 1), E('shopTake')(q, 1)]; window.__b2 = b.s; } return out; });
  console.log(J(r)); assert.ok(!r.none, 'a shop set down is a shop'); assert.ok(r.own && r.kind === 'butcher', 'it is yours'); assert.ok(r.acts.some(a => /^E Your shop/.test(a)), 'one line at its counter: ' + J(r.acts)); near(r.worth, 55, 0.5, 'its worth'); near(r.half, r.day / 2, 0.1, 'half a day’s takings'); near(r.day, 3.2 * Math.pow(55, 0.6), 0.05, 'a day');
  for (const k of ['till', 'stow', 'grow']) assert.ok(r.list.includes(k), k + ': ' + J(r.list)); assert.ok(r.list.some(k => /^t\d/.test(k)), 'and it sells: ' + J(r.list)); assert.equal(r.stock.meat, 20, 'stock from your own farm'); assert.equal(r.took, Math.floor(r.half), 'the till in your purse'); assert.equal(r.lv, 2, 'bigger'); assert.ok(r.dress, 'its colours over the counter');
  assert.ok(r.trader && r.trader[1] < 6, 'its trader is there ' + J(r.trader)); assert.ok(r.b.ok, r.b.why); near(r.second[1] / r.second[0], 0.5, 0.01, 'a second of the same trade ' + J(r.second));
});

test('no rank limits what you set down on your own land, and what you hold in the realms’ towns is counted apart', { timeout: 60000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E; if (!S.get('SETD') || !window.__a) return { none: 1 }; const own = S.mine().length, out = { own }; S.rank(0); const c = E('CITIES').filter(c => c.t && c.t.fac && !E('atWar')(realmstead.player.fac, c.t.fac) && E('shopList')(c).some(s => s.stall))[0], s = E('shopList')(c).find(s => s.stall && !E('SHOPS')[s.k]); out.lim = E('shopLimit')(); out.buy = E('shopBuy')(s); out.n = E('shopsMine')().length; const s2 = E('shopList')(c).find(q => q.stall && !E('SHOPS')[q.k]); out.no = E('shopBuy')(s2); E('shopSell')(s); S.rank(100); return out; });
  console.log(J(r)); assert.ok(!r.none, 'shops one can set down'); assert.ok(r.own >= 3, 'three stand on your land'); assert.equal(r.lim, 1); assert.equal(r.buy, true, 'a Stranger may still buy one stall in a town'); assert.equal(r.n, r.own + 1); assert.equal(r.no, false, 'and no second there');
});

test('your houses, bakery, school and whatever else asks only for room stand where you look, too, and turn the same way; what belongs by rock, wood or a river finds its place as before', { timeout: 200000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead, P = R.player; if (!S.get('setWay')) return { none: 1 }; const out = { bad: [], n: 0 }, B = E('BSIZE'), I = E('inv'), D = Math.PI / 180; S.rich(); __fire.tier = 3; S.fp(true);
    // (what is shown before you set it down is the whole building: as wide, deep and tall as what then stands there)
    const box = L => { const b = E('new THREE.Box3()'); for (const m of L) if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.color && !m.geometry.attributes.pave) { m.updateMatrix(); m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); } const v = b.getSize(E('new THREE.Vector3()')); return [v.x, v.z, v.y].map(k => +k.toFixed(1)); };
    const whole = (id, s) => { const a = box(E('setGhost')(id).children), b = box(s.group.children); if (Math.abs(a[0] - b[0]) > 0.8 || Math.abs(a[1] - b[1]) > 0.8 || Math.abs(a[2] - b[2]) > 2.6) (out.small = out.small || []).push([id, a, b]); };
    for (const id of ['hut', 'bakery', 'florist', 'market', 'school', 'library', 'chapel', 'healer', 'barracks', 'statue', 'yard', 'farm', 'pasture', 'stable']) { const half = Math.hypot(B[id][0], B[id][1]) / 2, d = Math.max(11, B[id][1] / 2 + 6), L = S.lots(Math.min(half, 9), 2, Math.max(14, half + 8)); let q = null, why = []; S.rich();
      for (let i = 0, n = Math.max(1, L.length / 20); i < L.length && !(q && q.s); i += n) for (const from of [0, 2, 4]) { const l = L[Math.floor(i)]; q = S.set(id, l.x, l.z, 40, from, d); if (q.s) break; P.build = null; __pump(1, 16.7); why.push(q.p.why); }
      if (!q || !q.s) { out.bad.push(id + ' found no place: ' + [...new Set(why)].join(', ') + ' (' + L.length + ' lots)'); continue; }
      // it stands there, turned as it was shown (or in its neighbour's line), and not on the two-metre grid
      const s = q.s; out.n++; whole(id, s); if (s.type !== id || Math.hypot(s.x - q.p.x, s.z - q.p.z) > 0.02 || Math.abs(Math.sin(((s.ry === undefined ? s.face : s.ry) - q.p.face) / 2)) > 0.01) out.bad.push(id + ' stands otherwise than shown: ' + JSON.stringify([q.p, s.x, s.z, s.face, s.ry])); if (!/turn/i.test(q.say)) out.bad.push(id + ' does not say it can be turned: ' + q.say); (out.at = out.at || []).push([id, s.x, s.z, +(+q.p.face).toFixed(2)]);
      // no other one over it
      P.build = 's_butcher'; S.put(s.x + Math.sin(1) * (half + 8), s.z + Math.cos(1) * (half + 8)); S.look(s.x, s.z); __pump(2, 16.7); const o = E('placementSpot')('s_butcher'); if (o.ok) out.bad.push('a shop may stand over ' + id); P.build = null; E('removeStruct')(s); __pump(2, 16.7); }
    { const l = S.lots(7, 2, 16)[0], w = E('addStruct')('warroom', l.x, l.z, { fac: P.fac, owner: P.uid }); whole('warroom', w); E('removeStruct')(w); }
    out.grid = ['lumber', 'mine', 'claypit', 'wall', 'campfire', 'woodstore'].filter(id => E('setWay')(id)); __fire.tier = 2; S.fp(false); return out; });
  console.log(J(r)); assert.ok(!r.none, 'buildings one can turn'); assert.deepEqual(r.bad, []); assert.equal(r.n, 14); assert.equal(r.small, undefined, 'shown as big as they are'); assert.ok(r.at.some(a => a[1] % 2 || a[2] % 2), 'where you look, not on a grid ' + J(r.at)); assert.deepEqual(r.grid, [], 'these keep their own way');
});

test('saved and loaded: it stands as it stood, with its size, till and stock', { timeout: 200000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E, R = realmstead; if (!S.get('SETD') || !window.__a) return { none: 1 }; const a = window.__a, k = E('shopKey')(a.x, a.z); S.days(0.4); const was = [a.type, a.x, a.z, a.face], q = S.rec(k), o = JSON.parse(JSON.stringify(E('SHOPS')[k])), n = S.mine().length, d = JSON.parse(JSON.stringify(E('serialize')())); E('loadGame')(d); __pump(20, 33); const s = E('structs').find(s => s.type === a.type && Math.hypot(s.x - was[1], s.z - was[2]) < 0.05), w = s && E('shopBy')(k); for (let i = 0; i < 3; i++) E('shopTick(9)'); const t = R.towers.find(t => t.fac === R.player.fac); window.__fire = t; window.__a = s; S.rich(); S.rank(100);
    return { was, s: s && [s.type, s.x, s.z, s.face], q, q2: S.rec(k), o, o2: E('SHOPS')[k], n, n2: S.mine().length, back: !!w, h: s && s.mini && s.mini.houses && s.mini.houses[0].shop }; });
  console.log(J(r)); assert.ok(!r.none, 'shops one can set down'); assert.ok(r.s, 'it stands again'); for (let i = 1; i < 4; i++) near(r.s[i], r.was[i], 0.02, 'as it stood ' + i); assert.equal(r.n2, r.n, 'all of them'); assert.ok(r.back && r.h === 'butcher'); assert.deepEqual(r.o2, r.o, 'yours, at its size'); near(r.q2.t, r.q.t, 0.2, 'its till'); assert.deepEqual(Object.keys(r.q2.st), Object.keys(r.q.st), 'its stock');
});

test('beaten down, its till and stock come back to you, and half of what it cost', { timeout: 60000 }, async () => {
  const r = await ev(() => { const S = __S, E = __E; if (!S.get('SETD') || !window.__a) return { none: 1 }; const a = window.__a, k = E('shopKey')(a.x, a.z), I = E('inv'); S.days(0.3); E('shopRecs')()[k].st = { meat: 7 }; const t = Math.floor(S.rec(k).t), c0 = I.coins, m0 = I.meat || 0, w0 = I.wood; for (let i = 0; i < 200 && E('structs').includes(a); i++) E('damageStruct')(a, 30, null); for (let i = 0; i < 8; i++) { __pump(4, 33); E('shopTick(9)'); } return { t, coins: I.coins - c0, meat: (I.meat || 0) - m0, wood: I.wood - w0, rec: S.rec(k), list: E('SHOPS')[k] || null, feed: [...document.querySelectorAll('#feed *, #notes *')].map(e => e.textContent).join('|').slice(0, 400) }; });
  console.log(J(r)); assert.ok(!r.none, 'shops one can set down'); assert.equal(r.rec, null, 'no longer yours to keep'); assert.equal(r.list, null); assert.equal(r.meat, 7, 'its stock'); assert.ok(r.t > 0 && r.coins >= r.t + 27 && r.coins <= r.t + 28, 'its till and half its price: ' + J(r)); assert.ok(r.wood > 5, 'and half its timber');
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
