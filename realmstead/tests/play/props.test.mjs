// The second pack of real things (the owner: "Do a ton of research, find me as many assets as you can for this age, time range, and period in
// terms of props and decor.", "Players should be able to construct buildings … with lighting, furniture, and anything else that they can afford
// to build in it.", "I need you to find way better assets", "Lights should emit a colored light."). Measured against the shapes that are drawn:
// every kind is there near and slim, as large as its row says, on its foot or with its back to the wall, its flame where its light is; what towns,
// churches and castles were given stands in no wall and in nothing else; what it costs to draw.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/props.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { HELP } from './furnhelp.mjs';
import { TAV } from './tavhelp.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(HELP); await page.evaluate(TAV);
  // the pack is asked for some time into the game and goes to the graphics card a strip a frame
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; window.__up = 0; const g = __E('renderer'), f = g.copyTextureToTexture; g.copyTextureToTexture = function (...a) { window.__up = Math.max(window.__up, a[1].image.width * a[1].image.height); window.__ups = (window.__ups || 0) + 1; return f.apply(this, a); }; });
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => { __pump(10); try { return __E('PROP').ready; } catch (e) { return true; } })) break; await sleep(250); }
  await page.evaluate(() => {
    const E = __E, F = __F, P = window.__P = {};
    try { P.T = E('PROPS'); P.H = E('PROP'); P.K = P.H.ids; } catch (e) { P.T = {}; P.H = { J: {} }; P.K = []; }
    // what a house has of the pack, and whatever else stands on the same storey
    P.of = h => E('propHome')(h);
    P.box = p => { const q = F.shape(p); return [q.lo, q.hi]; };
    // which of these pieces cuts into which of those (its own companions on a hook or a board but for a hair's breadth)
    P.clash = (A, B, deep) => { const out = []; for (const p of A) for (const q of B) { if (p === q || (p.L || 0) !== (q.L || 0)) continue; if (Math.hypot(p.x - q.x, p.z - q.z) > 4) continue; const x = F.cross(F.shape(p), F.shape(q), deep); if (x) out.push(p.k + ' in ' + q.k + ' at ' + x.join()); } return out; };
  });
});
after(async () => { if (browser) await browser.close(); });

test('the pack comes after the start, a strip at a time, and each thing of it is there near and slim', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const P = __P, J = P.H.J || {}, out = { n: P.K.length, ready: P.H.ready, up: window.__up, ups: window.__ups, miss: [], fat: [], thick: [], kind: {} };
    for (const k of P.K) { const j = J[k], t = P.T[k]; out.kind[t.group] = (out.kind[t.group] || 0) + 1; if (!j || !__E('propRead')(k, 0) || !__E('propRead')(k, 1)) { out.miss.push(k); continue; } const a = j.c / 3, b = j.s[3] / 3; if (a > (k === 'harness' ? 4700 : 2700)) out.fat.push(k + ' ' + a); if (b > Math.max(150, a / 3)) out.thick.push(k + ' ' + b + ' of ' + a); } return out; });
  console.log(JSON.stringify(r)); assert.ok(r.ready && r.n >= 55, 'things in the pack: ' + r.n); assert.deepEqual(r.miss, []); assert.deepEqual(r.fat, []); assert.deepEqual(r.thick, []);
  assert.ok(r.ups >= 12 && r.up <= 4096 * 256, 'no more than a strip a frame: ' + r.up); for (const g of ['light', 'sit', 'eat', 'store', 'cook', 'work', 'read', 'pray', 'arms', 'wall', 'floor', 'yard']) assert.ok(r.kind[g] > 0, 'something for ' + g);
});

test('each is as large as its row says, on its foot, and has a name, a place and a price', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const P = __P, F = __F, bad = []; let n = 0; const on = ['floor', 'wall', 'top', 'beam', 'yard'], does = [null, 'sit', 'sleep', 'store', 'read', 'wash', 'cook', 'pray'], goods = ['wood', 'stone', 'iron', 'fiber', 'clay', 'coins'];
    for (const k of P.K) { const t = P.T[k], [lo, hi] = P.box({ k, L: 0, x: 0, y: 0, z: 0, ry: 0, s: [t.w, t.h, t.d] }), S = __E('furnShape')(k).sz; n++; [t.w, t.h, t.d].forEach((v, i) => { if (Math.abs(S[i] - v) > v * 0.1 + 0.002) bad.push(k + ' ' + 'whd'[i] + ' ' + v + ' is ' + S[i]); }); if (Math.abs(lo[1]) > 0.004) bad.push(k + ' foot at ' + lo[1]); for (const i of [0, 2]) if (Math.abs(lo[i] + hi[i]) > 0.01) bad.push(k + ' stands off its middle');
      if (!t.name || !on.includes(t.on) || !does.includes(t.does) || !(t.cost.coins > 0) || Object.keys(t.cost).some(g => !goods.includes(g)) || !(__E('FSZ')[k])) bad.push(k + ': its row'); } return { n, bad }; });
  console.log(r.n, r.bad.join('; ')); assert.ok(r.n >= 55); assert.deepEqual(r.bad, []);
});

test('what burns, burns where its light is: at the wick or in the coals', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const P = __P, bad = [], L = []; for (const k of P.K) { const t = P.T[k], fl = P.H.J[k].fl; if (!t.light) { if (fl && fl.length) bad.push(k + ' burns without a light'); continue; } L.push(k); const g = t.light; if (!fl || !fl.length) { bad.push(k + ' has no flame'); continue; } const y = fl.reduce((a, f) => a + f[1], 0) / fl.length; if (Math.abs(y - g.y) > 0.05) bad.push(k + ' light ' + g.y + ' flame ' + y);
      for (const f of fl) if (Math.abs(f[0]) > t.w / 2 || Math.abs(f[2]) > t.d / 2 || f[1] < 0 || f[1] > t.h + 0.02) bad.push(k + ' flame outside it'); if (!['candle', 'fire'].includes(g.kind) || !/^#[0-9a-f]{6}$/.test(g.colour) || parseInt(g.colour.slice(1, 3), 16) <= parseInt(g.colour.slice(5, 7), 16) || !(g.r > 1)) bad.push(k + ': its light'); }
    const v = __E('propFireM')().M.material.vertexShader; if (!/o=aP\.xyz/.test(v) || /modelMatrix/.test(v)) bad.push('the tongues of fire do not stand at their own places'); return { L, bad }; });
  console.log(r.L.join(' '), r.bad.join('; ')); assert.ok(r.L.length >= 8); assert.deepEqual(r.bad, []);
});

test('in ten towns’ homes, taverns and halls none of it is in a wall, in another thing or before a door', { timeout: 590000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = __P, F = __F, E = __E, out = { towns: 0, homes: 0, taverns: 0, guilds: 0, barracks: 0, things: 0, kinds: {}, bad: [] };
    for (const c of R.cities.slice(0, 10)) { out.towns++; const H = c.houses.filter(h => h.kind === 'house' || h.kind === 'guild'), pick = []; const t = H.filter(h => h.shop === 'tavern'), g = H.filter(h => h.kind === 'guild'), b = H.filter(h => h.hall), o = H.filter(h => h.kind === 'house' && !h.hall && h.shop !== 'tavern' && P.of(h).length); pick.push(...t, ...g, ...b.slice(0, 2), ...o.filter((h, i) => i % Math.max(1, Math.floor(o.length / 14)) === 0)); 
      for (const h of pick) { if (h.shop === 'tavern') { h._lfl = h._lfw = null; E('homeParts')(h, null, () => ({}), '#aa3333'); } else if (h.kind === 'guild') E('guildParts')(h, null, () => ({}), '#aa3333'); const L = P.of(h); if (!L.length) continue; h.kind === 'guild' ? out.guilds++ : h.hall ? out.barracks++ : h.shop === 'tavern' ? out.taverns++ : out.homes++; const all = E('homeAll')(h), who = c.name + ' ' + (h.kind === 'guild' ? 'guild hall' : F.name(h)), D = E('houseDoor')(h), parts = h.kind === 'guild' ? [] : F.parts(h).filter(p => !p.glass);
        for (const p of L) { out.things++; out.kinds[p.k] = (out.kinds[p.k] || 0) + 1; const q = F.shape(p); if (Math.abs(q.lo[0]) > h.w / 2 - 0.2 || Math.abs(q.hi[0]) > h.w / 2 - 0.2 || q.lo[2] < -h.d / 2 + 0.2 || q.hi[2] > h.d / 2 - 0.2) out.bad.push(who + ': ' + p.k + ' in the outer wall'); if (q.lo[1] < 0.1) out.bad.push(who + ': ' + p.k + ' in the floor');
          for (const b of parts) if (F.cuts(q, b, 0.014)) { out.bad.push(who + ': ' + p.k + ' in a part of the house (' + b.col + ' ' + [b.x, b.y, b.z].map(v => v.toFixed(2)) + ')'); break; }
          if (D && !p.L && q.lo[1] < 2 && q.hi[2] > h.d / 2 - 1.4 && q.lo[0] < D.dx + D.dw / 2 + 0.1 && q.hi[0] > D.dx - D.dw / 2 - 0.1) out.bad.push(who + ': ' + p.k + ' before the door'); }
        for (const x of P.clash(L, all, 0.006).concat(P.clash(L, L, 0.012))) out.bad.push(who + ': ' + x); } } return out; });
  console.log(JSON.stringify({ ...r, bad: r.bad.length }), r.bad.slice(0, 12).join('\n')); assert.ok(r.towns >= 10 && r.homes >= 40 && r.taverns >= 4 && r.things >= 150, 'enough of it'); assert.ok(r.kinds.potrack && r.kinds.ironcrown && r.kinds.copperpan); assert.deepEqual(r.bad, []);
});

test('a walled town’s tavern and the guild halls are lit by iron crowns, over the tables and out of reach of a head', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = __P, E = __E, out = { tav: 0, guild: 0, wheel: 0, bad: [] }; for (const c of R.cities) for (const h of c.houses) { if (!(h.shop === 'tavern' || h.kind === 'guild')) continue; if (h.shop === 'tavern') { h._lfl = h._lfw = null; E('homeParts')(h, null, () => ({}), '#aa3333'); } else { E('guildParts')(h, null, () => ({}), '#aa3333'); } const L = P.of(h).filter(p => p.k === 'ironcrown'), hall = h.kind === 'guild'; if (!c.K.wallH) { if (L.length) out.bad.push(c.name + ' is a village'); if ((h._lfl || []).length) out.wheel++; continue; }
      if (L.length !== h._lfw.length || !L.length) { out.bad.push(c.name + ': ' + L.length + ' crowns, ' + h._lfw.length + ' lights'); continue; } hall ? out.guild++ : out.tav++; for (const p of L) { const q = __F.shape(p); if (q.lo[1] < 1.9 + 0.13) out.bad.push(c.name + ' hangs at ' + q.lo[1]); if (q.hi[1] > (hall ? 5.4 : 2.76)) out.bad.push(c.name + ' in the ceiling ' + q.hi[1]); const w = h._lfw.find(w => Math.hypot(w[0] - p.x, w[2] - p.z) < 0.01); if (!w || Math.abs(w[1] - (p.y + P.T.ironcrown.light.y * p.s[1] / P.T.ironcrown.h)) > 0.2) out.bad.push(c.name + ': the light is not at its candles'); } } return out; });
  console.log(JSON.stringify(r)); assert.ok(r.tav >= 3 && r.guild >= 1); assert.deepEqual(r.bad, []);
});

test('chapels and the cathedral have their altar set, rood and song desk, nothing in their walls or in one another', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, P = __P, F = __F, E = __E, out = { chapels: 0, minsters: 0, bad: [], n: [] }; for (const c of R.cities) for (const h of c.houses) { const big = h.kind === 'cathedral'; if (!big && h.kind !== 'chapel') continue; if (!big && out.chapels >= 5) continue; big ? out.minsters++ : out.chapels++; const L = P.of(h), who = c.name + ' ' + h.kind; out.n.push(L.length); for (const k of ['altarfront', 'altarpiece', 'rood', 'chalice', 'songdesk', 'sorrow', 'stmartin'].concat(big ? ['pulpit', 'palmass', 'kingtomb', 'madonna', 'bishop', 'altarstick', 'ironcrown'] : [])) if (!L.some(p => p.k === k)) out.bad.push(who + ' has no ' + k);
        const parts = []; const put = (B, g, x, y, z, ry, sx, sy, sz, col, hid, rx) => { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, C = E('CGEO'); if (g === C.box || g === C.fbox) parts.push({ x, y, z, ry: ry || 0, rx: rx || 0, a: [b.min.x * sx, b.min.y * sy, b.min.z * sz], b: [b.max.x * sx, b.max.y * sy, b.max.z * sz] }); return {}; }; E(big ? 'cathedralParts' : 'chapelParts')(h, null, put, '#aa3333');
        for (const p of L) { const q = F.shape(p), t = big ? 0.58 : E('HT') - 0.004; if (Math.max(-q.lo[0], q.hi[0]) > h.w / 2 - t || q.lo[2] < -h.d / 2 + t || q.hi[2] > h.d / 2 - t) out.bad.push(who + ': ' + p.k + ' in a wall ' + [q.lo[0], q.hi[0], q.lo[2], q.hi[2]].map(v => v.toFixed(2))); for (const b of parts) if (F.cuts(q, b, 0.02)) { out.bad.push(who + ': ' + p.k + ' in a part at ' + [b.x, b.y, b.z].map(v => (+v).toFixed(2))); break; } }
        for (const x of P.clash(L, big ? [] : E('chapelSet')(h).L, 0.008).concat(P.clash(L, L, 0.012))) out.bad.push(who + ': ' + x); } return out; });
  console.log(JSON.stringify({ ...r, bad: r.bad.length }), r.bad.slice(0, 12).join('\n')); assert.ok(r.chapels >= 2 && r.minsters >= 1); assert.deepEqual(r.bad, []);
});

test('castles have cressets in their passages, armour on stands and real tapestries, clear of doors, windows and each other', { timeout: 590000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, P = __P, F = __F, out = { castles: 0, rooms: 0, things: 0, kinds: {}, dark: [], bad: [] };
    for (const t of E('towers')) { const Q = t.plan; if (!Q || out.castles >= 3) continue; out.castles++; const L = E('castleLay')(Q), Fit = E('castleFit')(Q); for (const id in L) { const r = Q.rooms[id], A = L[id].filter(p => P.T[p.k]); if (!A.length) continue; out.rooms++; const who = 'castle ' + out.castles + ' ' + r.use + ' ' + id;
        if (['passage', 'landing', 'lower'].includes(r.use)) { const w = Fit[id].lamps.filter(l => l.wall).length, n = A.filter(p => p.k === 'wallcresset').length; if (w !== n) out.dark.push(who + ' ' + n + ' of ' + w); }
        const S = E('castleSides')(Q, r).filter(s => s.k.length === 1); for (const p of A) { out.things++; out.kinds[p.k] = (out.kinds[p.k] || 0) + 1; const q = F.shape(p); if (!r.round && (q.lo[0] < r.x0 - 0.03 || q.hi[0] > r.x1 + 0.03 || q.lo[2] < r.z0 - 0.03 || q.hi[2] > r.z1 + 0.03 || q.lo[1] < r.y0 - 0.02 || q.hi[1] > r.y1 + 0.02) && !(p.k === 'wallcresset')) out.bad.push(who + ': ' + p.k + ' out of its room');
          for (const s of S) for (const o of s.ops) { if (o.kind === 'void' || r.round) continue; const x = s.ax === 'x', lo = x ? q.lo[2] : q.lo[0], hi = x ? q.hi[2] : q.hi[0], near = x ? (s.sg > 0 ? q.lo[0] - s.at : s.at - q.hi[0]) : (s.sg > 0 ? q.lo[2] - s.at : s.at - q.hi[2]); if (near > (o.kind === 'door' ? 0.7 : 0.12) || lo > o.u + o.a - 0.05 || hi < o.u - o.a + 0.05) continue; if (q.lo[1] < (o.y1 === undefined ? r.y0 + 2 : o.y1) - 0.05 && q.hi[1] > (o.y0 === undefined ? r.y0 : o.y0) + 0.05) out.bad.push(who + ': ' + p.k + ' over a ' + o.kind); } }
        for (const x of P.clash(A, L[id].filter(p => !p.b), 0.012)) out.bad.push(who + ': ' + x); } } return out; });
  console.log(JSON.stringify({ ...r, bad: r.bad.length }), r.bad.slice(0, 16).join('\n')); assert.ok(r.castles >= 2 && r.things >= 60); for (const k of ['wallcresset', 'armstand', 'rood', 'altarpiece']) assert.ok(r.kinds[k] > 0, k); assert.ok(Object.keys(r.kinds).filter(k => /^tap/.test(k)).length >= 4, 'several tapestries'); assert.deepEqual(r.dark, []); assert.deepEqual(r.bad, []);
});

test('by night a crown in the hall gives light and its six candles burn; a cresset burns by day too', { timeout: 200000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, P = __P, T = __T, out = {}, pl = R.player; const { h } = T.all().find(q => q.c.K.wallH); R.setTime(Math.floor(R.time) + 0.7); const at = E('tavPlan')(h).T.find(t => t.k === 'long'), c = Math.cos(h.ry), n = Math.sin(h.ry), x = at.x + 1.1, z = at.z; for (let i = 0; i < 8; i++) { pl.x = h.x + x * c + z * n; pl.z = h.z - x * n + z * c; pl.y = h.y + 0.14; pl.inHouse = h; if (i === 7) E('LMP').sprT = 0; __pump(8); }
    const U = E('LMP').U, own = U.own.value.map(v => v.w), S = E('LSPR'); out.inn = pl.inHouse === h; const p = P.of(h).find(p => p.k === 'ironcrown'), m = E('furnM')(h, p); out.light = Math.max(0, ...U.own.value.filter(v => Math.hypot(v.x - m[12], v.z - m[14]) < 0.6 && v.y > m[13]).map(v => v.w)); out.lights = own.map(v => +v.toFixed(2)); let f = 0; for (let i = 0; i < S.n; i++) if (S.b.array[i * 4] > 0.5 && Math.hypot(S.a.array[i * 4] - m[12], S.a.array[i * 4 + 2] - m[14]) < 0.6 && Math.abs(S.a.array[i * 4 + 1] - m[13] - P.T.ironcrown.light.y * p.s[1] / P.T.ironcrown.h) < 0.12) f++; out.flames = f; out.drawn = !!(P.H.mesh.ironcrown || []).some(m => m && m.visible);
    const w = { k: 'wallcresset', s: E('FSZ').wallcresset, lit: 1 }; out.day = E('propBurns')(w, E('furnM')({ x: 0, y: 0, z: 0, ry: 0 }, Object.assign(w, { x: 0, y: 0, z: 0, ry: 0 }))); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.inn); assert.ok(r.light > 1.5, 'its light ' + r.light); assert.equal(r.flames, 6); assert.ok(r.drawn); assert.ok(r.day);
});

test('they cost few draws: in a tavern, and in the streets of the capital', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, P = __P, H = P.H, pl = R.player, cam = R.cam, look = (x, y, z) => { pl.inHouse = null; pl.x = x; pl.z = z; pl.y = y; let n = 0, t = 0; for (let i = 0; i < 8; i++) { cam.yaw = i * Math.PI / 4; __pump(4); E('FURN').dirty = true; __pump(2); n = Math.max(n, H.n); t = Math.max(t, H.tri); } return [n, t]; };
    const c = R.cities[0], out = { street: [0, 0] }; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, x = c.x + Math.cos(a) * 60, z = c.z + Math.sin(a) * 60, q = look(x, R.groundAt(x, z), z); out.street = [Math.max(out.street[0], q[0]), Math.max(out.street[1], q[1])]; }
    const h = c.houses.find(h => h.shop === 'tavern'), k = Math.cos(h.ry), n = Math.sin(h.ry), x = h.w / 2 - 1.6, z = h.d / 2 - 1.2; out.tavern = look(h.x + x * k + z * n, h.y + 0.15, h.z - x * n + z * k); out.kinds = P.of(h).length; return out; });
  console.log(JSON.stringify(r)); assert.ok(r.tavern[0] >= 1 && r.tavern[0] <= 14, 'draws in a tavern: ' + r.tavern[0]); assert.ok(r.tavern[1] <= 24000, 'triangles in a tavern: ' + r.tavern[1]); assert.ok(r.street[0] <= 14, 'draws in the street: ' + r.street[0]); assert.ok(r.street[1] <= 24000, 'triangles in the street: ' + r.street[1]);
});

test('no errors', () => { assert.deepEqual(errors, []); });
