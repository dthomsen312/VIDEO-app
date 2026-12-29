// One E, for what you look straight at (edits187). The owner, 29 December: "I think there's way too many options for buttons that
// show up on the screen ... there should be an E for interact button and you should have to look directly at the thing you want
// to interact with"; "the things that players hover over are highlighted very slightly". The older files play with
// window.__near = 1 (tests/init.js), where everything near you is offered as it was; this one plays as a player does.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, waitReady, sleep } from '../online/harness.mjs';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.AIM_SEED || 4242);
let browser, ctx, page;
const ev = (f, a) => page.evaluate(f, a);

before(async () => {
  browser = await launch();
  ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; window.__near = false; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', String(e.stack || e).slice(0, 300)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await ev(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await ev(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await ev(() => {
    const R = realmstead, P = R.player, E = __E; R.INTRO.on = false; document.getElementById('hud').classList.remove('wait');
    const A = window.A = { R, P, E,
      noon() { R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; },
      pump: n => __pump(n || 1, 16.7),
      put(x, y, z) { for (const k in R.keys) R.keys[k] = false; if (P.riding) E('dismount()'); Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, lpz: undefined, grounded: true, jumped: false, hp: 100, food: 100, warm: 100, sit: null, rung: null, alive: true, build: null, boat: null }); },
      // out of your own eyes, looking at a point; or from behind, turned towards it
      own(on) { const C = E('CAMV'); C.fp = !!on; C.always = false; R.cam.dist = on ? 0.01 : 6; A.pump(50); },
      look(x, y, z) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); R.cam.yaw = Math.atan2(dx, dz); R.cam.pitch = Math.atan2(P.y + (P.sit ? 1.24 : 1.82) - y, d) + 0.35; },
      away() { R.cam.yaw += Math.PI; R.cam.pitch = 0.1; },
      // the one line on the screen, in words
      line() { const e = document.getElementById('aim'); return !e || e.hidden ? '' : e.innerText.replace(/\s+/g, ' ').trim(); },
      rows() { return [...document.querySelectorAll('#aim.list .a')].map(e => e.innerText.replace(/\s+/g, ' ').trim() + (e.classList.contains('on') ? ' *' : '')); },
      down: c => window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true, cancelable: true })), up: c => window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c, bubbles: true })),
      tap(c) { A.down(c); A.pump(1); A.up(c); A.pump(2); }, mouse: dy => window.dispatchEvent(new MouseEvent('mousemove', { movementX: 0, movementY: dy, bubbles: true })),
      box: o => E('aimBoxes')(o).map(b => ({ x: b.x, y: (b.y0 + b.y1) / 2, z: b.z, big: !!b.big })),
      // everyone and every beast near here a long way off, so that nothing stands in the way
      clear() { for (const m of R.mobs) if (Math.hypot(m.x - P.x, m.z - P.z) < 40) { m.x += 300; m.home = null; } },
      fire: null, horse: null };
    // a fire of one's own on open ground
    A.noon(); R.give('wood', 60); R.give('stone', 60); const own = () => R.towers.find(t => t.fac && t.fac === P.fac); for (let k = 0; k < 16 && !own(); k++) { R.cam.yaw += 0.4; P.build = 'torch'; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; A.fire = own(); A.pump(20); A.own(1);
  });
}, { timeout: 420000 });
after(async () => { if (browser) await browser.close(); });

test('a door: looked at, one line and E opens it; looked away from, no line and E leaves it alone', { timeout: 120000 }, async () => {
  const r = await ev(async () => {
    const { R, E, P } = A, c = R.cities[4], out = []; let d = null;
    for (const h of c.houses) { if (h.kind !== 'house' || h.fl < 2 || h.shop) continue; d = E('doorsOf')(h).find(d => d.k === 'front'); if (d) break; }
    const sx = d.sn, sz = d.cs; A.put(d.wx + sx * 1.5, d.wy + 0.05, d.wz + sz * 1.5); A.pump(30); A.clear(); E('doorSet')(d, 0, 1); A.pump(60); A.put(d.wx + sx * 1.5, P.y, d.wz + sz * 1.5);
    A.look(d.wx, d.wy + 1.2, d.wz); A.pump(12); out.push(['shut', A.line(), d.to]); A.tap('KeyE'); A.pump(70); out.push(['opened', d.to, +d.a.toFixed(2)]);
    A.put(d.wx + sx * 1.5, P.y, d.wz + sz * 1.5); A.look(d.wx, d.wy + 1.2, d.wz); A.pump(12); out.push(['open', A.line()]);
    A.away(); A.pump(12); out.push(['away', A.line()]); A.tap('KeyE'); A.pump(40); out.push(['still', d.to]);
    A.look(d.wx, d.wy + 1.2, d.wz); A.pump(12); A.tap('KeyE'); A.pump(70); out.push(['closed', d.to]); return out; });
  assert.deepEqual(r, [['shut', 'E Open', 0], ['opened', 1, 1], ['open', 'E Close'], ['away', ''], ['still', 1], ['closed', 0]], JSON.stringify(r));
});

test('of a fire and a horse side by side, only the one you look at', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const { R, E, P } = A, t = A.fire, out = {}, g = R.groundAt; A.put(t.x + 2.2, g(t.x + 2.2, t.z) + 0.1, t.z); A.clear();
    const m = A.horse = E('spawnAnimal')('horse', t.x + 2.6, t.z + 1.9, { face: 0 }); m.tamed = true; m.owner = E('MY_ID'); const hold = () => { m.x = t.x + 2.6; m.z = t.z + 1.9; m.face = Math.PI / 2; m.tx = m.x; m.tz = m.z; m.moving = false; };
    for (let i = 0; i < 10; i++) { hold(); A.pump(1); } R.inv.wood = 40;
    A.look(t.x, t.y + 1.2, t.z); for (let i = 0; i < 8; i++) { hold(); A.pump(1); } out.fire = A.line(); out.isFire = E('AIM').on === t;
    A.look(m.x, m.y + 1.1, m.z); for (let i = 0; i < 8; i++) { hold(); A.pump(1); } out.horse = A.line(); out.isHorse = E('AIM').on === m; out.near = E('getActions')().map(a => a.key).join('');
    A.look(t.x + 6, t.y + 1, t.z - 3); A.pump(8); out.none = A.line(); return out; });
  assert.match(r.fire, /^E Add wood$/, JSON.stringify(r)); assert.ok(r.isFire && r.isHorse, JSON.stringify(r)); assert.equal(r.horse, 'E Ride', JSON.stringify(r)); assert.equal(r.none, '', JSON.stringify(r));
});

test('a fire: a tap adds wood; E held opens the list, the mouse picks, letting go does it', { timeout: 120000 }, async () => {
  const r = await ev(async () => {
    const { R, E, P } = A, t = A.fire, out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); A.put(t.x + 2.2, R.groundAt(t.x + 2.2, t.z) + 0.1, t.z); A.clear(); t.fuel = 5; R.inv.wood = 60; R.inv.stone = 60;
    A.look(t.x, t.y + 1.2, t.z); A.pump(10); out.dots = !!document.querySelector('#aim u'); A.tap('KeyE'); out.tap = [Math.round(t.fuel), R.inv.wood, t.tier]; A.pump(10);
    A.down('KeyE'); await wait(300); A.pump(3); out.rows = A.rows(); const y0 = R.cam.yaw, p0 = R.cam.pitch; for (let i = 0; i < 6; i++) { A.mouse(30); A.pump(1); if (/^Raise.*\*$/.test(A.rows().find(q => q.endsWith('*')) || '')) break; } out.on = A.rows().find(q => q.endsWith('*')); out.still = R.cam.yaw === y0 && R.cam.pitch === p0;
    A.up('KeyE'); A.pump(4); out.after = [t.tier, A.rows().length];
    // held and let go without a choice: the list stays, Escape shuts it and nothing is done
    t.fuel = 5; const w = R.inv.wood; A.look(t.x, t.y + 1.0, t.z); A.pump(10); A.down('KeyE'); await wait(300); A.pump(2); A.up('KeyE'); A.pump(2); out.stays = A.rows().length; A.down('Escape'); A.up('Escape'); A.pump(3); out.shut = [A.rows().length, R.inv.wood === w, document.getElementById('pause').hidden]; return out; });
  assert.ok(r.dots, 'three dots tell that there is more ' + JSON.stringify(r)); assert.deepEqual(r.tap, [15, 50, 0], JSON.stringify(r)); assert.ok(r.rows.length >= 2 && /^Add wood/.test(r.rows[0]), JSON.stringify(r)); assert.match(r.on || '', /^Raise/, JSON.stringify(r));
  assert.ok(r.still, 'the view stands still while you choose'); assert.deepEqual(r.after, [1, 0], JSON.stringify(r)); assert.ok(r.stays >= 2, JSON.stringify(r)); assert.deepEqual(r.shut, [0, true, true], JSON.stringify(r));
});

test('nothing through a wall or a shut door', { timeout: 120000 }, async () => {
  const r = await ev(async () => {
    const { R, E, P } = A, c = R.cities[4], m = A.horse, out = {}, h = c.houses.find(h => h.kind === 'house' && !h.shop && h.fl >= 2 && !h.wing), W = (lx, lz) => E('rotL')(h.x, h.z, h.ry, lx, lz), z = h.d / 2 - 0.9;
    // you within, by the right wall; your horse without, close to it
    const D = E('houseDoor')(h), zz = -0.3, a = W(h.w / 2 - 0.9, zz), b = W(h.w / 2 + 0.95, zz), hold = q => { m.x = q[0]; m.z = q[1]; m.y = h.y; m.face = h.ry; m.tx = m.x; m.tz = m.z; m.moving = false; }; A.put(a[0], h.y + 0.16, a[1]); A.pump(40); A.clear();
    const at = q => { A.put(a[0], h.y + 0.16, a[1]); A.look(q[0], h.y + 1.2, q[1]); for (let i = 0; i < 10; i++) { hold(q); P.x = a[0]; P.z = a[1]; A.pump(1); } hold(q); E('aimScan')(); E('aimPick')(); return [Math.hypot(m.x - P.x, m.z - P.z) < 3.2, E('AIM').T.some(e => e.o === m), E('AIM').on === m]; };
    out.wall = at(b); out.free = at(W(h.w / 2 - 2.9, zz)); return out; });
  assert.deepEqual(r.wall, [true, true, false], 'a horse beyond the wall is near, and not offered ' + JSON.stringify(r)); assert.deepEqual(r.free, [true, true, true], 'the same horse without a wall between ' + JSON.stringify(r));
});

test('each kind of place in towns, inns, castles and what you build is found by looking at it from where you stand at it', { timeout: 240000 }, async () => {
  const r = await ev(async () => {
    const { R, E, P } = A, bad = [], n = {}, seen = {}; let k = 0; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50); E('innScan')(); E('innGridBuild')(); A.noon();
    const L = []; for (const c of R.cities) for (const s of E('cityStations')(c)) L.push(s); for (const s of R.structs) for (const q of s.stations || []) L.push(q); for (const i of E('INNS')) for (const q of i.stations) if (q.kind !== 'inn') L.push(q); for (const d of E('DOCKS')) for (const q of d.stations) L.push(q);
    const kind = s => s.kind + (s.craft ? ':' + s.craft : s.stall ? ':stall' : s.shop === 'tavern' ? ':bar' : '') + (s.t ? '@castle' : s.s ? '@' + s.s.type : s.in && s.in.kind !== 'house' ? '@' + s.in.kind : '');
    for (const s of L) { if (s.kind === 'sign') continue; const q = kind(s); if ((seen[q] = (seen[q] || 0) + 1) > 3) continue; const bs = E('aimBoxes')(s) || []; if (!bs.length) { bad.push([q, 'no box']); continue; }
      const b = bs[0], y = s.fy !== undefined ? s.fy : s.y; let x = s.x, z = s.z; const d = Math.hypot(b.x - x, b.z - z);
      // (a thing you stand at with its own middle for a place, an anvil or a well, is looked at from a pace and a half off, on whichever side is free)
      let ok = false, why = ''; for (const a of d > 0.45 ? [null] : [0, 1.57, 3.14, 4.71, 0.8, 2.4, 3.9, 5.5]) { if (a !== null) { x = s.x + Math.sin(a) * 1.55; z = s.z + Math.cos(a) * 1.55; } A.put(x, y + 0.2, z); E('FPK=1'); A.look(b.x, (b.y0 + b.y1) / 2, b.z); const e = { x: P.x, y: P.y + 1.82, z: P.z }, t = [b.x - e.x, (b.y0 + b.y1) / 2 - e.y, b.z - e.z], l = Math.hypot(...t);
        E('camera').position.set(e.x, e.y, e.z); E('camera').lookAt(b.x, (b.y0 + b.y1) / 2, b.z); E('camera').updateMatrixWorld(); const m = E('aimOne')([s]); why = m ? 'wall' : 'not met'; if (m === s) { E('aimEye()'); const h = E('aimMeet')(s); if (!E('aimWall')(s, h[0])) { ok = true; break; } } }
      n[q] = (n[q] || 0) + (ok ? 1 : 0); if (!ok) bad.push([q, why, +(s.x).toFixed(1), +(s.z).toFixed(1), +d.toFixed(2)]); }
    return { bad: bad.slice(0, 20), kinds: Object.keys(n).length, n }; });
  assert.ok(r.kinds >= 28, JSON.stringify(r)); assert.deepEqual(r.bad, [], JSON.stringify(r));
});

test('a low thing at your feet, a chest or a hearth, is found with the look the mouse can give', { timeout: 120000 }, async () => {
  const r = await ev(() => { const { R, E, P } = A, bad = []; let n = 0;
    for (const [ci, kind, no] of [[4, 'chest', 5], [4, 'hearth', 3], [3, 'chest', 3], [4, 'bench', 2]]) { const c = R.cities[ci]; for (const s of E('cityStations')(c).filter(s => s.kind === kind && s.h).slice(0, no)) { const b = E('aimBoxes')(s)[0]; if (!b) { bad.push([kind, 'no box']); continue; } n++;
      A.put(s.x, (s.fy || s.y) + 0.2, s.z); A.pump(25); A.clear(); A.put(s.x, P.y, s.z); A.look(b.x, (b.y0 + b.y1) / 2, b.z); const want = R.cam.pitch; R.cam.pitch = Math.max(-0.6, Math.min(1.58, want)); A.pump(14);
      const M = E('AIM'); if (M.on !== s) bad.push([ci, kind, +Math.hypot(b.x - s.x, b.z - s.z).toFixed(2), +want.toFixed(2), M.on && (M.on.kind || M.on.type || String(M.on)), A.line()]); } }
    return { n, bad }; });
  assert.ok(r.n >= 8, JSON.stringify(r)); assert.deepEqual(r.bad, [], JSON.stringify(r));
});

test('on a horse, on a seat: E without looking, and its word goes after a few seconds', { timeout: 120000 }, async () => {
  const r = await ev(async () => {
    const { R, E, P } = A, m = A.horse, t = A.fire, out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), x = t.x + 14, z = t.z + 6; A.put(x, R.groundAt(x, z) + 0.1, z); m.x = x + 1.5; m.z = z; A.pump(3); A.clear(); m.x = P.x + 1.2; m.z = P.z; E('mountHorse')(m); A.look(x + 30, P.y + 8, z + 10); A.pump(8); out.word = A.line();
    const real = performance.now.bind(performance); let add = 0; performance.now = () => real() + add; add = 5000; A.pump(4); out.gone = A.line(); A.tap('KeyE'); out.off = !P.riding; performance.now = real;
    const c = R.cities[4], s = E('cityStations')(c).find(s => s.kind === 'seat' && s.two); A.put(s.x + Math.sin(s.face) * 1.3, s.y + 0.1, s.z + Math.cos(s.face) * 1.3); A.pump(20); A.clear(); A.look(s.x, s.y + 0.4, s.z); A.pump(8); out.seat = A.line(); A.tap('KeyE'); A.pump(4); out.sat = !!P.sit; A.look(s.x + Math.sin(s.face) * 30, s.y + 9, s.z + Math.cos(s.face) * 30); A.pump(6); out.up = A.line(); A.tap('KeyE'); out.stood = !P.sit; return out; });
  assert.equal(r.word, 'E Dismount', JSON.stringify(r)); assert.equal(r.gone, '', JSON.stringify(r)); assert.ok(r.off, JSON.stringify(r)); assert.equal(r.seat, 'E Sit', JSON.stringify(r)); assert.ok(r.sat && r.stood, JSON.stringify(r)); assert.equal(r.up, 'E Stand up', JSON.stringify(r));
});

test('from behind yourself: what you face', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const { R, E, P } = A, t = A.fire, out = {}; A.own(0); A.put(t.x + 2.4, R.groundAt(t.x + 2.4, t.z) + 0.1, t.z); A.clear(); R.cam.pitch = 0.32; R.cam.yaw = Math.atan2(t.x - P.x, t.z - P.z); A.pump(10); out.to = A.line(); out.flat = E('AIM').flat; R.cam.yaw += Math.PI; A.pump(10); out.away = A.line(); R.cam.yaw += Math.PI / 2; A.pump(10); out.side = A.line(); A.own(1); return out; });
  assert.ok(r.flat, JSON.stringify(r)); assert.match(r.to, /^E Add wood$/, JSON.stringify(r)); assert.equal(r.away + r.side, '', JSON.stringify(r));
});

test('a soldier of a land you belong to nobody in: E joins; the old letters work on what you look at and on nothing else', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const { R, E, P } = A, out = {}, t = A.fire; A.put(t.x + 2.2, R.groundAt(t.x + 2.2, t.z) + 0.1, t.z); A.clear(); t.tier = 1; t.upPending = 0; R.inv.wood = 900; R.inv.stone = 900; R.inv.planks = 300; R.inv.iron = 90; R.inv.bricks = 300; A.look(t.x + 8, t.y + 1, t.z - 9); A.pump(8); const n0 = t.tier; A.tap('KeyU'); out.away = t.tier - n0; A.look(t.x, t.y + 1, t.z); A.pump(8); A.tap('KeyU'); out.at = t.tier - n0;
    const was = P.fac; P.fac = null; const F = R.factions.find(f => f.id !== was && f.id !== 'outlaws' && !E('hostileToPlayer')(f.id) && !E('isFounded')(f)), T = E('towers').find(q => q.fac === F.id && q.isCapital) || E('towers').find(q => q.fac === F.id); let x = 0, z = 0; for (let a = 0; a < 6.3; a += 0.3) { x = T.x + Math.cos(a) * 26; z = T.z + Math.sin(a) * 26; if (E('ownerAt')(x, z) === F.id && !E('cityBlocks') || E('ownerAt')(x, z) === F.id && !E('cityBlocks')(x, z, 1)) break; }
    A.put(x, R.groundAt(x, z) + 0.1, z); A.pump(20); A.clear(); const m = E('spawnUnit')('soldier', F.id, x + 1.6, z, 'guard', {}); A.pump(4); const hold = () => { m.x = P.x + 1.6; m.z = P.z; m.y = P.y; }; hold(); A.look(m.x, m.y + 1.3, m.z); for (let i = 0; i < 8; i++) { hold(); A.pump(1); } out.owner = E('ownerAt')(P.x, P.z) === F.id; out.join = A.line(); A.look(m.x, m.y + 9, m.z + 30); for (let i = 0; i < 8; i++) { hold(); A.pump(1); } out.none = A.line(); P.fac = was; return out; });
  assert.equal(r.away, 0, JSON.stringify(r)); assert.equal(r.at, 1, JSON.stringify(r)); assert.ok(r.owner, JSON.stringify(r)); assert.equal(r.join, 'E Join', JSON.stringify(r)); assert.equal(r.none, '', JSON.stringify(r));
});

test('a very soft light lies on the thing looked at, and on nothing else', { timeout: 200000 }, async () => {
  const r = await ev(() => {
    const { R, E, P } = A, t = A.fire, out = {}, rd = E('renderer'), gl = rd.getContext(); x0 = t.x + 14, z0 = t.z + 6; A.put(x0, R.groundAt(x0, z0) + 0.1, z0); A.clear();
    const m = A.horse; const hold = () => { m.x = x0 - 2.4; m.z = z0; m.y = R.groundAt(m.x, m.z); m.face = 0; m.tx = m.x; m.tz = m.z; m.moving = false; }; hold(); A.look(m.x, m.y + 1, m.z); for (let i = 0; i < 20; i++) { hold(); A.pump(1); } out.on = E('AIM').on === m;
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, U = E('postFinal').uniforms, shot = lit => { E('AIM').lit = lit; const O = E('POST'); E('aimGlow')(U); const b = new Uint8Array(w * h * 4); E('fxPass')(E('postFinal'), null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    window.__noDraw = false; hold(); R.renderFrame(1, 0); hold(); E('aimTick')(0.2); const a = shot(0), b = shot(1); window.__noDraw = true; E('AIM').lit = 1;
    // where the horse's box lies in the picture
    const V = E('THREE'), cam = E('camera'), B = E('aimBoxes')(m)[0], c = Math.cos(B.ry), s = Math.sin(B.ry); let ax = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [0, 1]) { const v = new V.Vector3(B.x + i * B.hx * c + j * B.hz * s, k ? B.y1 : B.y0, B.z - i * B.hx * s + j * B.hz * c).project(cam); ax = Math.min(ax, (v.x + 1) / 2 * w); x1 = Math.max(x1, (v.x + 1) / 2 * w); y0 = Math.min(y0, (v.y + 1) / 2 * h); y1 = Math.max(y1, (v.y + 1) / 2 * h); }
    let inn = 0, outn = 0, sum = 0, most = 0, area = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])), q = x >= ax - 2 && x <= x1 + 2 && y >= y0 - 2 && y <= y1 + 2; if (q) area++; if (d > 1) { if (q) { inn++; sum += d; most = Math.max(most, d); } else outn++; } }
    out.size = [w, h]; out.inn = inn; out.outn = outn; out.share = +(inn / area).toFixed(3); out.mean = +(sum / Math.max(1, inn)).toFixed(1); out.most = most; return out; });
  assert.ok(r.on, JSON.stringify(r)); assert.ok(r.inn > 400 && r.share > 0.1, 'the horse is lit ' + JSON.stringify(r)); assert.equal(r.outn, 0, 'nothing beside it is ' + JSON.stringify(r)); assert.ok(r.mean >= 3 && r.mean <= 32, 'very slightly ' + JSON.stringify(r));
});

test('a tree within reach of your hand is lit the same way, with no letter', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const { R, E, P } = A, out = {}; let best = null; for (let i = 0; i < 40 && !best; i++) { const x = R.spawnPt ? 0 : A.fire.x + (i % 8) * 24 - 80, z = A.fire.z + Math.floor(i / 8) * 24 - 60; A.put(x, R.groundAt(x, z) + 0.1, z); A.pump(4); best = E('objsNear')(x, z, 20).find(o => (o.t === 1 || o.t === 2) && o.alive && Math.abs(R.groundAt(o.x + 2, o.z) - o.y) < 0.5); }
    A.put(best.x + 2, R.groundAt(best.x + 2, best.z) + 0.1, best.z); A.pump(5); A.clear(); A.look(best.x, best.y + 1.3, best.z); A.pump(14); const G = E('AIM').glow; out.glow = G.on === best && G.k > 0.5; out.line = A.line(); out.say = document.getElementById('target').innerText; out.hit = [E('AIM').hitK, E('AIM').hitO && E('AIM').hitO.t, best.t, E('curTool')()]; A.away(); A.pump(20); out.off = E('AIM').glow.on === null || E('AIM').glow.k < 0.05 || E('AIM').glow.on !== best; return out; });
  assert.ok(r.glow, JSON.stringify(r)); assert.equal(r.line, '', JSON.stringify(r)); assert.ok(r.off, JSON.stringify(r));
});

test('the screen: one menu button, one line, the tool in your hand; Tab opens everything else, by its letter or a click', { timeout: 120000 }, async () => {
  const r = await ev(async () => {
    const { R, E, P } = A, out = {}, vis = q => [...document.querySelectorAll(q)].filter(e => e.offsetParent !== null || e.getClientRects().length).filter(e => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > 0.05; }).length; const t = A.fire; A.put(t.x + 2.2, R.groundAt(t.x + 2.2, t.z) + 0.1, t.z); A.clear(); R.inv.wood = 30; for (const k of ['hatchet', 'pickaxe', 'sword', 'shovel']) R.inv[k] = 1; E('buildHotbar')(); A.look(t.x, t.y + 1, t.z);
    const real = performance.now.bind(performance); let add = 0; performance.now = () => real() + add; const wait = ms => new Promise(r => setTimeout(r, ms)); A.pump(5); await wait(300); out.all = vis('#hotbar .slot'); add = 6000; A.pump(5); await wait(300); out.one = vis('#hotbar .slot'); A.tap('Digit3'); await wait(300); out.back = vis('#hotbar .slot'); out.tool = P.sel; add = 12000; A.pump(5); await wait(300); out.again = vis('#hotbar .slot'); performance.now = real; A.tap('Digit1');
    out.menu = vis('#menubar button'); out.lines = vis('#aim .a') + vis('#prompt .card'); A.down('Tab'); A.up('Tab'); A.pump(2); out.panel = !document.getElementById('menu').hidden; out.tiles = [...document.querySelectorAll('#menu button')].map(b => b.innerText.replace(/\s+/g, ' ').trim()); A.down('KeyC'); A.up('KeyC'); A.pump(2); out.craft = [document.getElementById('menu').hidden, document.getElementById('wheel').hidden]; A.down('Escape'); A.up('Escape'); A.pump(2);
    A.down('Tab'); A.up('Tab'); A.pump(1); [...document.querySelectorAll('#menu button')].find(b => /Map/.test(b.innerText)).click(); A.pump(1); out.map = [document.getElementById('menu').hidden, document.getElementById('mapview').hidden]; A.down('Escape'); A.up('Escape'); A.pump(2); A.down('Tab'); A.up('Tab'); A.pump(1); A.down('Tab'); A.up('Tab'); A.pump(1); out.shut = document.getElementById('menu').hidden; return out; });
  assert.equal(r.all, 5, JSON.stringify(r)); assert.equal(r.one, 1, JSON.stringify(r)); assert.equal(r.back, 5, JSON.stringify(r)); assert.equal(r.again, 1, JSON.stringify(r)); assert.equal(r.tool, 2); assert.equal(r.menu, 1, JSON.stringify(r)); assert.equal(r.lines, 1, JSON.stringify(r));
  assert.ok(r.panel, JSON.stringify(r)); for (const w of ['Build', 'Craft', 'Realm', 'Kingdoms', 'Map', 'Guide']) assert.ok(r.tiles.some(t => t.includes(w)), w + ' ' + JSON.stringify(r)); assert.deepEqual(r.craft, [true, false], JSON.stringify(r)); assert.deepEqual(r.map, [true, false], JSON.stringify(r)); assert.ok(r.shut, JSON.stringify(r));
});
