// The War Room (edits139): a Work building (People, after the barracks; stone 60, planks 30, iron 10) that needs a barracks
// and a Town Square of your realm, one a realm. E at its table, inside the hall, opens the world map as the war table: an
// enemy fire clicked is the target, up to six marks are laid on the way in, the foot and archers are chosen, and the war
// begins on arrival or on your word. The army leaves the War Room with the troops who walk with you, walks its marks, and
// declares the war at the town's edge (its reach and 60 m), or waits in ranks at its last mark for your word (E
// '⚔ Attack', which sends every army waiting at that target). A defender meets an army halfway (the AI when its odds in the
// field are 0.6 or better and better than its walls'); every realm's soldiers have arms (armsOf: your Strength and Tactics,
// an AI realm's by its capital's tier), the odds are seeded replays of the out-of-sight fight, both sides of a battle are
// drawn when either is, archers form the rear ranks and an army at a stand holds still about one point; no AI peace while
// either side's army is out against the other. Leaving the table draws the map on the table top (s.mapTop). The tests
// share one world: the War Room built in the first test is the one the later tests plan from (the last, in a world of its
// own, aside).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/warroom.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T;
const errors = [];
// a page evaluation, its answer passed through JSON (a -0 the page works out reads as 0, as on screen)
const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };
const J = o => JSON.stringify(o);
// the actions' words, exactly (no variation selectors)
const MAP_ACT = '\u{1F5FA} War Room', WORD_ACT = '\u2694 Attack';

// (in the page) helpers. The player is read afresh each time: a loaded save makes a new one.
const HELP = `(() => {
  const R = realmstead;
  // a page value by name (a function, a table, a constant), or undefined while the game has none
  window.__get = n => { try { return __E(n); } catch (e) { return undefined; } };
  window.__fn = n => { const f = __get(n); return typeof f === 'function' ? f : null; };
  // a page binding swapped for f (functions declared with function are bindings the test may set); the old value back
  window.__swap = (n, f) => { const o = __get(n); if (o === undefined) return undefined; window.__sw = f; try { __E(n + '=window.__sw'); } catch (e) { return undefined; } return o; };
  window.__play = n => { const P = R.player; for (let i = 0; i < n; i++) { P.hp = 100; P.food = 90; R.step(1, 1 / 30); } P.hp = 100; };
  // the clock at the middle of a game day: no day turn (and its census) falls inside a test's play
  window.__midday = () => __E('time=Math.floor(time)+0.3; lastDay=Math.floor(time); lastEcon=Math.floor(time/0.04);');
  window.__put = (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; };
  window.__kill = (...L) => { for (const m of L.flat()) if (m && !m.dead) { m.dead = true; if (m.rig && m.rig.g) R.scene.remove(m.rig.g); } };
  window.__mine = () => R.towers.find(t => t.fac === R.player.fac && t.tier >= 3) || R.towers.find(t => t.fac === R.player.fac);
  window.__F = id => __E('facById')[id];
  // wars, alliances and closed markets as they stand, and put back
  window.__dipl = () => JSON.stringify([__E('rel'), __E('pacts'), __E('embargo')]);
  window.__undipl = s => { const L = JSON.parse(s), O = [__E('rel'), __E('pacts'), __E('embargo')]; O.forEach((o, i) => { for (const k in o) delete o[k]; Object.assign(o, L[i]); }); };
  // at peace with every realm (the outlaws aside, who are at war with everyone)
  window.__peace = fid => { for (const f of R.factions) if (f.id !== fid && f.id !== 'outlaws') R.setWar(fid, f.id, false, true); };
  // every realm's contentment, record, pay, purse and hunger as they stand, and put back
  window.__facs = () => R.factions.map(f => [f.id, f.md, f.wl ? f.wl.slice() : f.wl, f.up, f.res, f.hungry, f.foodDebt]);
  window.__unfacs = L => { for (const [id, md, wl, up, res, hungry, debt] of L) { const f = __F(id); if (!f) continue; f.md = md; f.wl = wl; f.up = up; f.res = res; f.hungry = hungry; f.foodDebt = debt; } };
  // what you carry as it stands, and put back
  window.__inv = () => JSON.stringify(__E('inv'));
  window.__uninv = j => { const o = __E('inv'), L = JSON.parse(j); for (const k in o) if (!(k in L)) delete o[k]; Object.assign(o, L); };
  // villagers of realm fid round a point
  window.__folk = (fid, x, z, n, r) => { const L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; L.push(R.spawnUnit('villager', fid, x + Math.cos(a) * (r || 1.5), z + Math.sin(a) * (r || 1.5))); } return L; };
  // flat open ground of your realm d0..d1 m from a point: dry, gentle, off the roads, clear of the town's houses and of
  // every building (and of the lots already taken)
  window.__lot = (x, z, d0, d1, taken) => { const P = R.player;
    for (let d = d0; d <= d1; d += 4) for (let a = 0; a < 6.28; a += 0.21) { const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (R.groundAt(px, pz) < 0.8 || __E('slopeAt')(px, pz) > 0.5 || __E('ownerAt')(px, pz) !== P.fac) continue;
      if (__E('cityBlocks')(px, pz, 6.5) || __E('onRoad')(px, pz, 5)) continue;
      if (R.structs.some(s => s.type !== 'vent' && Math.hypot(s.x - px, s.z - pz) < 13)) continue;
      if ((taken || []).some(q => Math.hypot(q.x - px, q.z - pz) < 13)) continue;
      return { x: px, z: pz }; }
    return null; };
  // dry open ground, no realm's land, no fire within 150 m, no one within 60 m, room for you 30 m east of it
  window.__open = (x, z, d0) => {
    for (let k = 0; k < 900; k++) { const a = k * 2.39996, r = d0 + k * 1.5, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      if (R.groundAt(px, pz) < 1 || R.groundAt(px + 30, pz) < 1 || __E('slopeAt')(px, pz) > 0.35) continue;
      if (R.cityOf(px, pz, 50) || __E('ownerAt')(px, pz) || __E('ownerAt')(px + 30, pz)) continue;
      if (R.towers.some(t => Math.hypot(t.x - px, t.z - pz) < 150)) continue;
      if (__E('mobs').some(m => !m.dead && Math.hypot(m.x - px, m.z - pz) < 60)) continue;
      return { x: px, z: pz }; }
    return null; };
  // ---- (this file) the War Room, and what a plan from it needs ----
  // your War Room (the first test builds it)
  window.__wr = () => R.structs.find(s => s.type === 'warroom' && s.fac === R.player.fac) || null;
  // the realms the AI rules whose soldiers fight with a whole will (the odds and every march depend on it)
  window.__W = () => __AI.filter(id => __E('armyWill')(id) === 1);
  // a plan's target from the room s: the nearest fire of a realm the AI rules 400-1500 m away for which seven marks can be
  // laid on the way in, 15% to 75% of the way and 60 m to one side: dry, 40 m from any fire (a fire's spot on the map is
  // 12 px, 18 m at the nearest zoom), and 75 m beyond the town's reach (marks within its reach and 60 m are refused)
  window.__plan = s => {
    const reach = __E('armyReach'), C = [];
    for (const t of R.towers) { if (!t.fac || !__AI.includes(t.fac)) continue; const d = Math.hypot(t.x - s.x, t.z - s.z); if (d >= 400 && d <= 1500) C.push([d, t]); }
    C.sort((a, b) => a[0] - b[0]);
    for (const [D, T] of C) {
      const ux = (T.x - s.x) / D, uz = (T.z - s.z) / D, pts = [];
      for (let k = 0; k < 7; k++) { const f = 0.15 + 0.1 * k; let got = null;
        for (const side of [1, -1]) { const x = Math.round(s.x + (T.x - s.x) * f - uz * 60 * side), z = Math.round(s.z + (T.z - s.z) * f + ux * 60 * side);
          if (R.groundAt(x, z) <= 0.6 || R.towers.some(o => Math.hypot(o.x - x, o.z - z) < 40) || Math.hypot(T.x - x, T.z - z) < reach(T) + 75) continue;
          got = [x, z]; break; }
        if (!got) break; pts.push(got); }
      if (pts.length === 7) return { T, pts, D };
    }
    return null; };
  // a spot 500 m from the room s on the far side from (x, z): out of sight of all a test sets down between them
  window.__away = (s, x, z) => { const d = Math.hypot(s.x - x, s.z - z) || 1; return { x: s.x + (s.x - x) / d * 500, z: s.z + (s.z - z) / d * 500 }; };
  // an army set down at (x, z), its march done (its search for a way dropped)
  window.__at = (a, x, z) => { a.x = x; a.z = z; a.route = [[x, z]]; a.idx = 1; a._rj = null; __E('ARMYJ').delete(a); return a; };
  // armies taken off the field at once, their figures with them
  window.__drop = L => { for (const a of L) { if (!a) continue; a.gone = true; __E('armyHide')(a); __E('ARMYJ').delete(a); const A = __E('armies'), i = A.indexOf(a); if (i >= 0) A.splice(i, 1); } };
  // the troops who walk with you
  window.__troops = () => __E('mobs').filter(m => m.troop && m.lord === __E('MY_ID') && !m.dead);
  // the chronicle since a mark (its last entry when the mark was made)
  window.__chron = () => { const L = __E('chronicle'); return L[L.length - 1] || null; };
  window.__since = m => { const L = __E('chronicle'); return L.slice(m ? L.indexOf(m) + 1 : 0); };
  // a spot on dry ground d m from you (as in fieldbattle.test.mjs)
  window.__spot = d => { const P = R.player; for (let k = 0; k < 36; k++) { const a = k * 0.17, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; if (R.groundAt(x, z) > 0.4) return { x, z }; } return { x: P.x + d, z: P.z }; };
  // the world map drawn until every tile in its view is made and it has stood still twice; the calls it took
  window.__settle = () => { const BM = __E('BIGMAP'), cv = document.getElementById('bigmap'), frame = __E('bigMapFrame'), want = __E('mapWant'), S = __E('MAP_SCALES');
    let q = 0, k = 0; for (; k < 3000 && (q < 2 || want(S[BM.zi], BM.vx, BM.vz, cv.width).length); k++) { const d0 = BM.drawn; frame(cv); q = BM.drawn === d0 ? q + 1 : 0; } return k; };
  // open ground away from the towns with dry, gentle ground round the spots 60 m and 120 to 175 m east of it, for armies
  // set down in sight of you
  window.__field = () => { const t = __mine(), sl = __E('slopeAt'), flat = (x, z) => { for (let dx = -10; dx <= 10; dx += 5) for (let dz = -10; dz <= 10; dz += 5) if (R.groundAt(x + dx, z + dz) < 0.6 || sl(x + dx, z + dz) > 0.45) return false; return true; };
    for (let k = 0; k < 48; k++) { const r = 300 + k * 30, o = __open(t.x + Math.cos(k * 0.7) * r, t.z + Math.sin(k * 0.7) * r, 0); if (!o) continue;
      if ([60, 120, 147, 175].every(d => flat(o.x + d, o.z))) return o; }
    return null; };
  // the wild animals within r m of a point taken away (a boar that picks a fight drags soldiers off their places)
  window.__beasts = (x, z, r) => { const FA = __E('FAUNA'); __kill(__E('mobs').filter(m => !m.dead && FA[m.kind] && !m.ridden && !m.tamed && Math.hypot(m.x - x, m.z - z) < r)); };
})()`;

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
  // a fire lit where the world began, raised to the Town Square (a walled claim, and a town grows round it), its court
  // (mood 62, Fair taxes), and the realms the AI rules that keep a capital
  T = await page.evaluate(h => {
    eval(h);
    const R = realmstead, P = R.player; R.INTRO.on = false;
    P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0;
    R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
    for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null;
    while (t.tier < 3) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
    R.step(3, 1 / 30);
    const K = __E('courtState')(); K.mood = 62; K.tax = 1;
    for (const m of __E('myVillagers')()) __kill(m);
    window.__AI = R.factions.filter(f => f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws' && R.towers.some(o => o.fac === f.id && o.isCapital))
      .sort((a, b) => R.towers.filter(o => o.fac === a.id).length - R.towers.filter(o => o.fac === b.id).length).map(f => f.id);
    __peace(P.fac); __midday();
    return { fac: P.fac, tier: t.tier, r: t.r, town: !!t.city, fires: R.towers.filter(o => o.fac === P.fac).length, ai: window.__AI, mood: K.mood };
  }, HELP);
});
after(async () => { if (browser) await browser.close(); });

// ---- the building ----
test('the War Room: in the build menu after the barracks, gated by a barracks and a Town Square, one a realm, built with its table top apart', { timeout: 120000 }, async () => {
  console.log('setup:', J(T));
  assert.ok(T && T.tier >= 3 && T.ai.length >= 4, 'a Town Square of your own and four realms the AI rules: ' + J(T));
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const WORK = __get('WORK'), W = WORK && WORK.find(w => w.id === 'warroom');
    out.work = W ? { id: W.id, name: W.name, cost: W.cost, slots: W.slots } : null;
    if (!W) return out;
    const STRUCT = __get('STRUCT'), BSIZE = __get('BSIZE'), WSEC = __get('WSEC'), WB = __get('WAR_BUILDS'), DT = __get('DISTRICT_TYPES');
    out.struct = STRUCT && STRUCT.warroom ? STRUCT.warroom.name : null;
    out.bsize = BSIZE ? BSIZE.warroom : null;
    const row = WSEC && WSEC.work.find(([n]) => n === 'People'); out.people = row ? row[1].slice(-2) : null;
    out.sets = { warBuilds: !!(WB && WB.has('warroom')), district: !!(DT && DT.has('warroom')) };
    const lock = __fn('lockReason'), wrNeed = __fn('wrNeed'), buildFor = __fn('buildFor'), t = __mine();
    out.wrNeed = !!wrNeed; if (!wrNeed) return out;
    // no barracks of yours; then a barracks, with your fire below a Town Square and back at it; then the room built
    for (const s of R.structs.filter(s => s.type === 'barracks' && s.fac === me)) __E('removeStruct')(s);
    out.locks = [lock({ id: 'warroom' })];
    const L1 = __lot(t.x, t.z, 16, 88); out.lot1 = !!L1; if (!L1) return out;
    R.mp.addStruct('barracks', L1.x, L1.z, { fac: me });
    const high = R.towers.filter(o => o.fac === me && o.tier >= 3).map(o => [o, o.tier]);
    try { for (const [o] of high) o.tier = 2; out.locks.push(lock({ id: 'warroom' })); } finally { for (const [o, k] of high) o.tier = k; }
    out.locks.push(lock({ id: 'warroom' }));
    const L2 = __lot(t.x, t.z, 16, 88, [L1]); out.lot2 = !!L2; if (!L2) return out;
    const s = buildFor(__E('MY_ID'), me, { type: 'warroom', x: L2.x, z: L2.z, face: 0 });
    out.locks.push(lock({ id: 'warroom' }));
    out.need = wrNeed(me);
    out.built = !!s; if (!s) return out;
    out.fac = s.fac === me;
    out.group = !!(s.group && s.group.parent === R.scene && s.group.children.length > 0);
    const top = s.mapTop, THREE = __E('THREE'); let anc = false;
    for (let o = top && top.parent; o; o = o.parent) if (o === s.group) { anc = true; break; }
    out.top = { mesh: !!(top && top.isMesh), anc, map: !!(top && top.material && top.material.map instanceof THREE.CanvasTexture) };
    return out;
  });
  assert.ok(r.work, 'WORK has a War Room (warroom): ' + J(r));
  assert.deepEqual(r.work, { id: 'warroom', name: 'War Room', cost: { stone: 60, planks: 30, iron: 10 }, slots: 0 }, 'the War Room in WORK: ' + J(r.work));
  assert.equal(r.struct, 'War Room', 'STRUCT.warroom is named War Room: ' + J(r));
  assert.deepEqual(r.bsize, [9.5, 7.2], 'its size in BSIZE: ' + J(r.bsize));
  assert.deepEqual(r.people, ['barracks', 'warroom'], 'the People row of the Work menu ends with the barracks, then the War Room: ' + J(r.people));
  assert.deepEqual(r.sets, { warBuilds: true, district: true }, 'a war building, and a district building: ' + J(r.sets));
  assert.ok(r.wrNeed, 'wrNeed is a page function: ' + J(r));
  assert.ok(r.lot1 && r.lot2, 'two lots of your own by your fire: ' + J(r));
  assert.deepEqual(r.locks, ['Needs a barracks', 'Needs a Town Square', '', 'Only one'], 'gated by a barracks and a Town Square, and one a realm: ' + J(r.locks));
  assert.equal(r.need, 'Only one', 'wrNeed once it is built: ' + J(r));
  assert.ok(r.built && r.fac, 'built, and yours: ' + J(r));
  assert.ok(r.group, 'its model stands in the scene: ' + J(r));
  assert.ok(r.top && r.top.mesh && r.top.anc, 'its table top is a mesh of its own inside the model (s.mapTop): ' + J(r.top));
  assert.ok(r.top.map, "the table top's material has a CanvasTexture for its map: " + J(r.top));
  assert.deepEqual(errors, []);
});

// (in worlds since version 27 your own buildings stand in the ring between your town's wall and your realm's: troops that gathered on
// the town's wall had half their ranks behind it, and those walked round by a gate or got lost among the gardens)
test('troops sent from a War Room gather on open ground: no wall, house or building in their ranks or between them and the hall', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, me = R.player.fac, t = __mine(), muster = __fn('wrMuster'), hit = __fn('colsHit'), wallOn = __fn('wallOn'), out = { rooms: 0, bad: 0, far: 0, worst: [] };
    const free = (x, z, r) => { if (R.groundAt(x, z) <= 0.6 || R.structs.some(o => Math.hypot(o.x - x, o.z - z) < r + 3)) return false; for (let k = 0; k < 12; k++) for (const q of [0.5, 1]) if (hit(x + Math.cos(k * 0.5236) * r * q, z + Math.sin(k * 0.5236) * r * q, 0.4)) return false; return !hit(x, z, 0.4) && !wallOn(x, z, x, z, me, r); };
    for (let a = 0; a < 40; a++) for (let d = 30; d < 90; d += 4) {
      const x = t.x + Math.cos(a * 0.157) * d, z = t.z + Math.sin(a * 0.157) * d; if (!free(x, z, 6)) continue;
      const s = { id: -1, type: 'warroom', fac: me, x, z, ry: (a % 4) * Math.PI / 2, inner: { hx: 4.33, hz: 3.18, ox: 0, oz: 0 } }, p = muster(s); out.rooms++;
      let n = 0; for (let k = 0; k < 8; k++) for (const q of [2.5, 4.6]) if (hit(p.x + Math.cos(k * 0.785) * q, p.z + Math.sin(k * 0.785) * q, 0.4)) n++;
      let w = 0; for (let k = 0; k <= 20; k++) if (hit(x + (p.x - x) * k / 20, z + (p.z - z) * k / 20, 0.4)) w++;
      if (wallOn(x, z, p.x, p.z, me)) w++; if (R.structs.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 6.9)) n++;
      if (n > 2 || w) { out.bad++; if (out.worst.length < 6) out.worst.push([Math.round(x - t.x), Math.round(z - t.z), Math.round(p.x - t.x), Math.round(p.z - t.z), n, w]); }
      if (Math.hypot(p.x - x, p.z - z) > 13) out.far++;
    }
    return out;
  });
  console.log('gathering:', J(r));
  assert.ok(r.rooms >= 60, 'free places for a War Room on your land: ' + J(r));
  assert.ok(r.bad <= r.rooms * 0.03, 'their ranks and the way from the hall clear of walls, houses and buildings: ' + J(r));
  assert.equal(r.far, 0, 'and near the hall: ' + J(r));
  assert.deepEqual(errors, []);
});

// ---- the war table ----
test('E at the table opens the war table on the world map; leaving it draws the map on the table', { timeout: 120000 }, async () => {
  const r = await ev(MAP => {
    const R = realmstead, P = R.player, out = {};
    const wrFrame = __fn('wrFrame'); out.fn = !!wrFrame; if (!wrFrame) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const BM = __E('BIGMAP'), keep = { follow: BM.follow, zi: BM.zi, vx: BM.vx, vz: BM.vz }, p0 = { x: P.x, z: P.z };
    const mv = document.getElementById('mapview'), act = () => R.getActionsX().find(a => a.label === MAP);
    try {
      // inside the hall 2 m from its middle (the room faces 0: its sides run with the world's), then outside it 6 m off
      __put(s.x, s.z + 2); const a2 = act(); out.at2 = a2 ? { key: a2.key } : null;
      __put(s.x, s.z + 6); out.at6 = !!act();
      __put(s.x, s.z + 2); const a = act(); if (!a) return out;
      a.run();
      const disp = id => { const e = document.getElementById(id); return e ? getComputedStyle(e).display : null; }, go = document.getElementById('wr-go');
      out.open = { shown: !mv.hidden, wr: mv.classList.contains('wr'), wrp: disp('wrp'), legend: disp('legend'), goods: disp('map-goods'), follow: BM.follow, dx: Math.abs(BM.vx - s.x), zi: BM.zi, go: go ? go.disabled : null };
      // the map drawn until its tiles are all made
      out.calls = __settle();
      const v0 = s._tt ? s._tt.version : null;
      __E('hideOverlay')('mapview'); wrFrame(0.1);
      out.closed = { wr: mv.classList.contains('wr'), S: __E('WR').s === null };
      const c = s._tc; out.tc = c ? { w: c.width, h: c.height } : null;
      if (c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
        for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 216) + Math.abs(d[i + 1] - 199) + Math.abs(d[i + 2] - 156) > 24) n++;
        out.tc.differ = +(n / (c.width * c.height)).toFixed(3); }
      out.ver = s._tt ? [v0, s._tt.version] : null;
    } finally {
      if (!mv.hidden) __E('hideOverlay')('mapview'); if (__E('WR').s) wrFrame(0.1);
      Object.assign(BM, keep); __put(p0.x, p0.z);
    }
    return out;
  }, MAP_ACT);
  assert.ok(r.fn, 'wrFrame is a page function (the war table): ' + J(r));
  assert.ok(r.wr, 'the War Room from the first test stands: ' + J(r));
  assert.ok(r.at2 && r.at2.key === 'E', `inside the hall 2 m from its middle, E '${MAP_ACT}': ` + J(r));
  assert.equal(r.at6, false, 'outside it, 6 m off: no War Room action: ' + J(r));
  assert.ok(r.open, 'the action ran: ' + J(r));
  assert.ok(r.open.shown && r.open.wr, 'the world map open as the war table (#mapview with class wr): ' + J(r.open));
  assert.ok(r.open.wrp && r.open.wrp !== 'none', 'its panel #wrp shown: ' + J(r.open));
  assert.ok(r.open.legend === 'none' && r.open.goods === 'none', 'the legend and the Goods button hidden: ' + J(r.open));
  assert.ok(r.open.follow === false && r.open.dx < 1 && r.open.zi === 3, 'the map held on the War Room at zoom 3: ' + J(r.open));
  assert.equal(r.open.go, true, 'no target: the march button disabled: ' + J(r.open));
  assert.deepEqual(r.closed, { wr: false, S: true }, 'closed: the war table mode gone with it: ' + J(r));
  assert.ok(r.tc && r.tc.w === 256 && r.tc.h === 170, 'the table top canvas 256 x 170: ' + J(r.tc));
  assert.ok(r.tc.differ > 0.5, 'the map drawn on it (most of it no longer bare parchment): ' + J(r.tc));
  assert.ok(r.ver && r.ver[1] > r.ver[0], 'its texture sent again: ' + J(r.ver));
  assert.deepEqual(errors, []);
});

test('planning on the map: a target, marks on the way in, limits, and the draft kept', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, out = {};
    const wrClick = __fn('wrClick'), wrOpen = __fn('wrOpen'), wrFrame = __fn('wrFrame');
    out.fn = !!(wrClick && wrOpen && wrFrame); if (!out.fn) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const plan = __plan(s); out.plan = !!plan; if (!plan) return out;
    const { T, pts } = plan, C = __E('colony'), keep = [C.army, C.archers], BM = __E('BIGMAP'), view = { follow: BM.follow, zi: BM.zi, vx: BM.vx, vz: BM.vz };
    const WR = __E('WR'), reach = __E('armyReach'), cv = document.getElementById('bigmap'), frame = __E('bigMapFrame'), mv = document.getElementById('mapview');
    out.T = { id: T.id, fac: T.fac, tier: T.tier, D: Math.round(plan.D) };
    __E('discReveal')(T.x, T.z, 2000); __E('discReveal')(s.x, s.z, 2000);
    const D = () => C.wplan || { way: [] }, draft = () => JSON.stringify([D().to, D().meet, D().way]);
    // each click: the map drawn until it stands still, drawn once more (it should not draw), the click, drawn again
    const log = [], click = (x, z) => { __settle(); const d0 = BM.drawn, v0 = WR.v, j0 = draft(); frame(cv); const quiet = BM.drawn === d0;
      wrClick(x, z); const changed = draft() !== j0, d1 = BM.drawn; frame(cv); log.push({ quiet, changed, up: WR.v > v0, redrew: BM.drawn !== d1 }); };
    try {
      // troops to plan with: the time and the odds are shown for an army of 6 or more
      C.army = 30; C.archers = 6;
      wrOpen(s);
      // every click at the nearest zoom (1.5 m a pixel): at the opening zoom (12 m a pixel) a mark's 10 px are 120 m and a
      // fire's 12 px 144 m, more than these marks lie apart
      BM.zi = 0;
      click(T.x, T.z);
      const F = __F(T.fac), to = document.getElementById('wr-to').textContent;
      out.first = { to: D().to === T.id, text: to.includes(F.name) && to.includes(R.TIERS[T.tier].name), shown: to,
        eta: document.getElementById('wr-eta').textContent, odds: document.getElementById('wr-odds').style.width };
      out.counts = []; for (const p of pts) { click(p[0], p[1]); out.counts.push(D().way.length); }
      out.way6 = JSON.parse(JSON.stringify(D().way));
      const S = __E('serialize')(), save = typeof S === 'string' ? JSON.parse(S) : S, wp = save && save.colony && save.colony.wplan;
      out.saved = wp ? JSON.parse(JSON.stringify({ to: wp.to, way: wp.way })) : null;
      // a dry point by the town, inside its reach and 60 m
      let near = null;
      for (let k = 0; k < 72 && !near; k++) { const a = k * 0.0873, x = Math.round(T.x + Math.sin(a) * (reach(T) + 30)), z = Math.round(T.z + Math.cos(a) * (reach(T) + 30));
        if (R.groundAt(x, z) > 0.6 && !R.towers.some(o => o !== T && Math.hypot(o.x - x, o.z - z) < 40) && !D().way.some(w => Math.hypot(w[0] - x, w[1] - z) < 30)) near = [x, z]; }
      out.near = near;
      if (near) { click(near[0], near[1]); out.nearAt6 = D().way.length; }
      // the second mark clicked: taken away
      const m2 = D().way[1]; click(m2[0], m2[1]);
      out.removed = { n: D().way.length, gone: !D().way.some(w => w[0] === m2[0] && w[1] === m2[1]) };
      // by the town again, now with room for a mark
      if (near) { click(near[0], near[1]); out.nearAt5 = D().way.length; }
      out.eta = document.getElementById('wr-eta').textContent; out.odds = document.getElementById('wr-odds').style.width;
      // the target clicked again: no target and no marks
      click(T.x, T.z); out.cleared = { to: D().to, way: D().way.length };
    } finally {
      if (!mv.hidden) __E('hideOverlay')('mapview'); if (WR.s) wrFrame(0.1);
      Object.assign(BM, view); C.army = keep[0]; C.archers = keep[1];
    }
    out.log = log;
    return out;
  });
  assert.ok(r.fn, 'wrClick, wrOpen and wrFrame are page functions (planning on the war table): ' + J(r));
  assert.ok(r.wr, 'the War Room from the first test stands: ' + J(r));
  assert.ok(r.plan, 'a fire of a realm the AI rules 400-1500 m away, with room for seven marks on the way in: ' + J(r));
  console.log('target:', J(r.T));
  assert.ok(r.first.to, 'the first click sets the target (colony.wplan.to): ' + J(r.first));
  assert.ok(r.first.text, '#wr-to names its realm and its tier: ' + J(r.first));
  assert.match(r.first.eta, /^~\d+:\d\d$/, 'the time to arrive: ' + J(r.first));
  assert.match(r.first.odds, /^\d+%$/, 'the odds bar has a width in %: ' + J(r.first));
  assert.deepEqual(r.counts, [1, 2, 3, 4, 5, 6, 6], 'marks laid one by one, six at most: ' + J(r.counts));
  assert.deepEqual(r.saved, { to: r.T.id, way: r.way6 }, 'the draft goes with the save (colony.wplan): ' + J(r.saved));
  assert.ok(r.near, 'a dry point by the town: ' + J(r));
  assert.equal(r.nearAt6, 6, 'a click by the town lays no mark: ' + J(r));
  assert.deepEqual(r.removed, { n: 5, gone: true }, 'a click on a mark takes it away: ' + J(r.removed));
  assert.equal(r.nearAt5, 5, 'by the town still no mark, with room for one: ' + J(r));
  assert.match(r.eta, /^~\d+:\d\d$/, 'the time to arrive, with marks: ' + J(r));
  assert.match(r.odds, /^\d+%$/, 'the odds bar, with marks: ' + J(r));
  assert.deepEqual(r.cleared, { to: 0, way: 0 }, 'the target clicked again: no target, no marks: ' + J(r.cleared));
  assert.ok(r.log.every(c => c.quiet), 'the map standing still is not drawn again: ' + J(r.log));
  assert.ok(r.log.filter(c => c.changed).every(c => c.up && c.redrew), 'every change counted (WR.v) and drawn: ' + J(r.log));
  assert.deepEqual(errors, []);
});

// ---- the march ----
test('sent at peace: the army leaves the War Room, walks its marks, and the war begins when it reaches the town', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'); out.fn = !!warPlanDo; if (!warPlanDo) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const plan = __plan(s); out.plan = !!plan; if (!plan) return out;
    const { T } = plan, M1 = plan.pts[2], C = __E('colony'), keep = [C.army, C.archers], atWar = __E('atWar'), tick = __E('armyTick'), reach = __E('armyReach')(T);
    const dipl = __dipl(), p0 = { x: P.x, z: P.z }, had = new Set(R.armies);
    try {
      __peace(me); C.army = 40; C.archers = 10;
      // you far off: the army is reckoned out of anyone's sight all the way
      const far = __away(s, T.x, T.z); __put(far.x, far.z);
      warPlanDo(__E('MY_ID'), me, { act: 'send', room: s.id, to: T.id, way: [M1], f: 20, a: 6, w: 0 });
      const L = R.armies.filter(a => !had.has(a)), a = L[0] || null;
      out.sent = { k: L.length, a: a && { fac: a.fac === me, n: a.n, arch: a.arch, target: a.target === T.id, d: (mu => Math.hypot(a.x - mu.x, a.z - mu.z))(__fn('wrMuster')(s)), decl: a.decl === T.fac, way: a.way }, army: C.army, archers: C.archers, war: atWar(me, T.fac) };
      if (!a) return out;
      for (let i = 0; i < 10; i++) tick(0.5);
      out.ten = { state: a.state, gone: !!a.gone, war: atWar(me, T.fac) };
      __at(a, M1[0], M1[1]); tick(0.5);
      out.m1 = { way: a.way, to: a._rjTo ? Math.hypot(a._rjTo[0] - T.x, a._rjTo[1] - T.z) : null };
      const dx = T.x - M1[0], dz = T.z - M1[1], d = Math.hypot(dx, dz), m0 = __chron();
      __at(a, T.x - dx / d * (reach + 50), T.z - dz / d * (reach + 50)); tick(0.5);
      const ch = __since(m0), last = ch[ch.length - 1];
      out.ring = { war: atWar(me, T.fac), decl: a.decl, n: ch.length, last: last ? { i: last.i, t: last.t } : null, names: [__F(me).name, __F(T.fac).name] };
      __at(a, T.x - dx / d * (reach - 5), T.z - dz / d * (reach - 5)); tick(0.5);
      out.siege = a.state;
    } finally {
      __drop(R.armies.filter(a => !had.has(a))); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    out.M1 = M1;
    return out;
  });
  assert.ok(r.fn, 'warPlanDo is a page function (plans sent from the War Room): ' + J(r));
  assert.ok(r.wr, 'the War Room from the first test stands: ' + J(r));
  assert.ok(r.plan, 'a target with marks on the way in: ' + J(r));
  const a = r.sent.a;
  assert.ok(r.sent.k === 1 && a, 'one new army: ' + J(r.sent));
  assert.ok(a.fac && a.n === 26 && a.arch === 6 && a.target, 'yours, 26 strong with 6 archers, at the target: ' + J(a));
  assert.ok(a.d < 1, 'it sets out from the War Room, mustered in the open before its door (wrMuster): ' + J(a));
  assert.ok(a.decl, "it carries the war on the target's realm (a.decl): " + J(a));
  assert.deepEqual(a.way, [r.M1], 'its marks (a.way): ' + J(a));
  assert.deepEqual([r.sent.army, r.sent.archers], [14, 4], 'its men and archers from your host: ' + J(r.sent));
  assert.equal(r.sent.war, false, 'no war yet: ' + J(r.sent));
  assert.deepEqual(r.ten, { state: 'march', gone: false, war: false }, 'marching on at peace, not called home: ' + J(r.ten));
  assert.ok(r.m1.way == null, 'at its last mark it has no marks left: ' + J(r.m1));
  assert.ok(r.m1.to !== null && r.m1.to < 1, 'and goes on at the town: ' + J(r.m1));
  assert.ok(r.ring.war, "at the town's reach and 50 m: war: " + J(r.ring));
  assert.ok(r.ring.decl == null, 'the war it carried declared: ' + J(r.ring));
  assert.ok(r.ring.last && r.ring.last.i === '\u2694' && r.ring.names.every(n => r.ring.last.t.includes(n)), 'in the chronicle, naming both realms: ' + J(r.ring));
  assert.equal(r.siege, 'siege', 'inside its reach: the siege: ' + J(r));
  assert.deepEqual(errors, []);
});

test('on my word: armies wait at their marks, and one word sends every waiting army at that target', { timeout: 120000 }, async () => {
  const r = await ev(WORD => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'), wrOut = __fn('wrOut'); out.fn = !!(warPlanDo && wrOut); if (!out.fn) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const plan = __plan(s); out.plan = !!plan; if (!plan) return out;
    const { T } = plan, M1 = plan.pts[2], M2 = plan.pts[4], C = __E('colony'), keep = [C.army, C.archers], atWar = __E('atWar'), tick = __E('armyTick'), ID = __E('MY_ID');
    const dipl = __dipl(), p0 = { x: P.x, z: P.z }, had = new Set(R.armies), mine = [], AP = __E('APPEAR'), all0 = AP.all;
    const send = d => { warPlanDo(ID, me, Object.assign({ act: 'send', room: s.id, to: T.id }, d)); const a = R.armies.find(x => !had.has(x) && !mine.includes(x) && x.fac === me) || null; if (a) mine.push(a); return a; };
    try {
      __peace(me); C.army = 60; C.archers = 10;
      // you far from the room as they set out (none of your troops walk with them)
      const far = __away(s, T.x, T.z); __put(far.x, far.z); __kill(__troops());
      const a1 = send({ way: [M1], f: 15, a: 3, w: 1 }), a2 = send({ way: [M2], f: 15, a: 3, w: 1 });
      out.sent = [!!a1, !!a2]; if (!a1 || !a2) return out;
      __at(a1, M1[0], M1[1]); __at(a2, M2[0], M2[1]);
      // you between them, 40 m to one side: both in sight, each drawn whole as it comes into sight
      const mx = (M1[0] + M2[0]) / 2, mz = (M1[1] + M2[1]) / 2, ux = M2[0] - M1[0], uz = M2[1] - M1[1], ul = Math.hypot(ux, uz) || 1;
      __put(mx - uz / ul * 40, mz + ux / ul * 40); AP.all = true;
      const calm = () => { __beasts(M1[0], M1[1], 120); __beasts(M2[0], M2[1], 120); };
      const cs = []; calm(); for (let i = 0; i < 240; i++) { __play(1); cs.push([a1.x, a1.z, a2.x, a2.z]); if (i % 30 === 29) calm(); }
      AP.all = all0;
      // how far its centre moved once its ranks had formed (from the 150th frame: a column at a stand comes into sight in
      // rows that face one fixed way, +z, and forms again about its still point facing the town)
      const moved = k => Math.max(...cs.slice(150).map(c => Math.hypot(c[k] - cs[150][k], c[k + 1] - cs[150][k + 1])));
      out.stand = [a1, a2].map((a, i) => { const M = i ? M2 : M1; return { staged: a.staged, hold: a.hold, state: a.state, d: +Math.hypot(a.x - M[0], a.z - M[1]).toFixed(2),
        H: a.H ? +Math.hypot(a.H.x - M[0], a.H.z - M[1]).toFixed(2) : null, moved: +moved(i * 2).toFixed(2), vis: a.vis.length }; });
      out.war0 = atWar(me, T.fac);
      // by the first army: your word
      __put(a1.x + 10, a1.z); const m0 = __chron();
      const word = R.getActionsX().find(x => x.label === WORD); out.word = word ? word.key : null; out.acts = R.getActionsX().map(x => x.key + ' ' + x.label);
      if (!word) return out;
      word.run();
      out.go = [a1, a2].map(a => ({ hold: a.hold, way: a.way, to: a._rjTo ? +Math.hypot(a._rjTo[0] - T.x, a._rjTo[1] - T.z).toFixed(2) : null }));
      out.war = atWar(me, T.fac); out.declared = __since(m0).filter(c => c.i === '\u2694').length;
      // a third plan on your word with no marks waits at the War Room; a fourth is one army too many
      __put(far.x, far.z); __kill(__troops());
      const a3 = send({ way: [], f: 15, a: 3, w: 1 }); out.third = !!a3;
      if (a3) { tick(0.5); out.a3 = { staged: a3.staged, d: (mu => +Math.hypot(a3.x - mu.x, a3.z - mu.z).toFixed(2))(__fn('wrMuster')(s)) }; }
      const a4 = send({ way: [], f: 5, a: 1, w: 1 });
      out.fourth = { made: !!a4, out: wrOut(me) };
    } finally {
      AP.all = all0; __drop(R.armies.filter(a => !had.has(a))); __kill(__troops()); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    return out;
  }, WORD_ACT);
  assert.ok(r.fn, 'warPlanDo and wrOut are page functions (plans sent from the War Room): ' + J(r));
  assert.ok(r.wr, 'the War Room from the first test stands: ' + J(r));
  assert.ok(r.plan, 'a target with marks on the way in: ' + J(r));
  assert.deepEqual(r.sent, [true, true], 'two armies sent on your word: ' + J(r));
  console.log('stand:', J(r.stand));
  for (const [i, a] of r.stand.entries()) {
    assert.ok(a.staged === 1 && a.hold === true && a.state === 'march', `army ${i + 1} waits at its mark (staged, holding, on the march): ` + J(a));
    assert.ok(a.H !== null && a.H < 2, `army ${i + 1} stands about a still point (a.H) at its mark: ` + J(a));
    assert.ok(a.d < 4, `army ${i + 1} at its mark (its centre behind its still point by its ranks' depth): ` + J(a));
    assert.ok(a.moved < 1.5, `army ${i + 1} still while it waits: ` + J(a));
  }
  assert.equal(r.war0, false, 'no war while they wait: ' + J(r));
  assert.equal(r.word, 'E', `by the first army, E '${WORD_ACT}': ` + J(r));
  for (const [i, a] of r.go.entries()) assert.ok(a.hold === false && a.way == null && a.to != null && a.to < 1, `army ${i + 1} sent at the target: ` + J(a));
  assert.equal(r.war, true, 'your word is war: ' + J(r));
  assert.equal(r.declared, 1, 'declared once, in the chronicle: ' + J(r));
  assert.ok(r.third && r.a3 && r.a3.staged === 1 && r.a3.d < 1, 'a plan on your word with no marks waits at the War Room, at its muster before the door: ' + J(r));
  assert.deepEqual(r.fourth, { made: false, out: 3 }, 'a fourth army in the field is refused: ' + J(r.fourth));
  assert.deepEqual(errors, []);
});

test('meeting them halfway: your army walks out to stand across theirs, chases it close, and fights it in the field', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'); out.fn = !!warPlanDo; if (!warPlanDo) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const W = __W(); out.W = W.length; if (W.length < 2) return out;
    const Q = __F(W[1]), qT = R.towers.find(t => t.fac === Q.id && t.isCapital), mine = __mine(), C = __E('colony'), keep = [C.army, C.archers];
    const tick = __E('armyTick'), reach = __E('armyReach'), dipl = __dipl(), p0 = { x: P.x, z: P.z }, had = new Set(R.armies), rnd = Math.random;
    let nf0;
    try {
      R.setWar(me, Q.id, true, true);
      // their army 600 m out on the way from their capital to your fire, on a straight road in
      const dx = qT.x - mine.x, dz = qT.z - mine.z, dd = Math.hypot(dx, dz), x = mine.x + dx / dd * 600, z = mine.z + dz / dd * 600;
      const X = R.raiseArmy(Q.id, qT, mine, 30, 6, { ram: 0, treb: 0 }); X.x = x; X.z = z; X.route = [[x, z], [mine.x, mine.z]]; X.idx = 1; X._rj = null; __E('ARMYJ').delete(X);
      // you far off, on the other side of the War Room
      const far = __away(s, x, z); __put(far.x, far.z);
      C.army = 40; C.archers = 8; window.__notes = [];
      nf0 = __swap('noteFac', (f, t, c, b) => { __notes.push(t); });
      warPlanDo(__E('MY_ID'), me, { act: 'send', room: s.id, meet: X.id, f: 24, a: 6 });
      const A = R.armies.find(a => !had.has(a) && a !== X && a.fac === me) || null; out.sent = !!A; if (!A) return out;
      // how far a point lies from their road in
      const line = (px, pz) => { const vx = mine.x - x, vz = mine.z - z, k = Math.max(0, Math.min(1, ((px - x) * vx + (pz - z) * vz) / (vx * vx + vz * vz))); return Math.hypot(x + vx * k - px, z + vz * k - pz); };
      out.A = { meet: A.meet === X.id, target: A.target === mine.id, reach: reach(mine),
        to: A._rjTo ? { fire: +Math.hypot(A._rjTo[0] - mine.x, A._rjTo[1] - mine.z).toFixed(1), line: +line(A._rjTo[0], A._rjTo[1]).toFixed(2) } : null };
      out.notes = __notes.slice();
      Math.random = () => 0.5;
      for (let i = 0; i < 4; i++) tick(0.5);
      out.four = { state: A.state, gone: !!A.gone, siege: [A, X].filter(a => a.state === 'siege').length };
      // set down 120 m from theirs on its road in: straight at it
      const ux = mine.x - X.x, uz = mine.z - X.z, ul = Math.hypot(ux, uz);
      __at(A, X.x + ux / ul * 120, X.z + uz / ul * 120); tick(0.5);
      out.chase = A.route && A.route[1] ? +Math.hypot(A.route[1][0] - X.x, A.route[1][1] - X.z).toFixed(2) : null;
      // and 50 m from it
      const vx = mine.x - X.x, vz = mine.z - X.z, vl = Math.hypot(vx, vz);
      __at(A, X.x + vx / vl * 50, X.z + vz / vl * 50); tick(0.5);
      out.fight = [A.state, X.state];
    } finally {
      Math.random = rnd; if (nf0 !== undefined) __swap('noteFac', nf0);
      __drop(R.armies.filter(a => !had.has(a))); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  assert.ok(r.fn, 'warPlanDo is a page function (plans sent from the War Room): ' + J(r));
  assert.ok(r.wr, 'the War Room from the first test stands: ' + J(r));
  assert.ok(r.W >= 2, 'realms the AI rules whose soldiers fight with a whole will: ' + J(r));
  assert.ok(r.sent, 'your army sent to meet theirs: ' + J(r));
  assert.ok(r.A.meet && r.A.target, 'it meets their army (a.meet), its target your own fire: ' + J(r.A));
  assert.ok(r.A.to && r.A.to.fire > r.A.reach + 40, "it walks out beyond your fire's reach and 40 m: " + J(r.A));
  assert.ok(r.A.to.line < 3, 'to a point on their road in: ' + J(r.A));
  assert.ok(!r.notes.some(t => t.includes('marches on the')), 'sent without the march note: ' + J(r.notes));
  assert.deepEqual(r.four, { state: 'march', gone: false, siege: 0 }, 'marching, not called home though its target is its own fire, and no siege: ' + J(r.four));
  assert.ok(r.chase !== null && r.chase < 1, 'within 150 m it goes straight at them: ' + J(r));
  assert.deepEqual(r.fight, ['battle', 'battle'], 'at 50 m they fight in the field: ' + J(r));
  assert.deepEqual(errors, []);
});

test('an AI realm meets an army it can beat in the field and holds its walls against one it cannot', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const aiMeet = __fn('aiMeet'); out.fn = !!aiMeet; if (!aiMeet) return out;
    // a realm the AI rules with a capital, and a small fire of its own near it (below a Town Square, no militia)
    let F = null, capT = null, T = null; const mil = __E('militiaAt');
    for (const id of __W()) { const c = R.towers.find(t => t.fac === id && t.isCapital); if (!c) continue;
      const t = R.towers.filter(o => o.fac === id && !o.isCapital && o.tier < 3 && mil(o) === 0 && Math.hypot(o.x - c.x, o.z - c.z) < 600).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
      if (t) { F = __F(id); capT = c; T = t; break; } }
    out.pick = !!F; if (!F) return out;
    const reach = __E('armyReach'), dipl = __dipl(), had = new Set(R.armies), g0 = F.garrison, guard0 = T.guard;
    // your army 800 m out beyond their capital, on a straight road to the fire
    const dx = capT.x - T.x, dz = capT.z - T.z, d = Math.hypot(dx, dz), sx = T.x + dx / d * 800, sz = T.z + dz / d * 800;
    const raise = (n, arch) => { const y = R.raiseArmy(me, { x: sx, z: sz }, T, n, arch, { ram: 0, treb: 0 }); y.x = sx; y.z = sz; y.route = [[sx, sz], [T.x, T.z]]; y.idx = 1; y._rj = null; __E('ARMYJ').delete(y); return y; };
    let nf0;
    try {
      R.setWar(me, F.id, true, true); F.garrison = 60; T.guard = 3;
      const Y = raise(12, 2);
      window.__notes = []; nf0 = __swap('noteFac', (f, t, c, b) => { __notes.push(t); });
      aiMeet(F, capT); aiMeet(F, capT);
      const M = R.armies.filter(a => !had.has(a) && a.fac === F.id && !a.gone);
      out.meet = { k: M.filter(a => a.meet === Y.id).length, all: M.length, n: M[0] ? M[0].n : null, g: F.garrison, reach: reach(T),
        to: M[0] && M[0]._rjTo ? +Math.hypot(M[0]._rjTo[0] - T.x, M[0]._rjTo[1] - T.z).toFixed(1) : null, seen: !!Y.aiSeen,
        note: __notes.some(t => t.includes('marches out to meet your army')), notes: __notes.slice() };
      // a garrison of 20 against 80
      F.garrison = 20; const Y2 = raise(80, 20), k0 = R.armies.filter(a => a.fac === F.id && !a.gone).length;
      aiMeet(F, capT);
      out.big = { meet: R.armies.some(a => a.fac === F.id && a.meet === Y2.id && !a.gone), more: R.armies.filter(a => a.fac === F.id && !a.gone).length - k0, g: F.garrison };
    } finally {
      if (nf0 !== undefined) __swap('noteFac', nf0);
      __drop(R.armies.filter(a => !had.has(a))); F.garrison = g0; T.guard = guard0; __undipl(dipl); __midday();
    }
    out.F = F.id;
    return out;
  });
  assert.ok(r.fn, 'aiMeet is a page function (the AI meets an army in the field): ' + J(r));
  assert.ok(r.pick, 'a realm the AI rules with a capital and a small fire near it: ' + J(r));
  assert.ok(r.meet.k === 1 && r.meet.all === 1, 'one army sent out to meet yours, and only one for two looks: ' + J(r.meet));
  assert.equal(r.meet.g, 60 - r.meet.n, 'its men from the garrison: ' + J(r.meet));
  assert.ok(r.meet.to !== null && r.meet.to > r.meet.reach + 40, "it meets yours beyond the fire's reach and 40 m: " + J(r.meet));
  assert.ok(r.meet.seen, 'your army judged once (aiSeen): ' + J(r.meet));
  assert.ok(r.meet.note, 'you are told: ' + J(r.meet));
  assert.deepEqual(r.big, { meet: false, more: 0, g: 20 }, 'against 80 it holds its walls: ' + J(r.big));
  assert.deepEqual(errors, []);
});

// ---- the balance ----
test('the odds are the stats: 30 against 10 is a rout, equal armies a toss-up, arms and rank tip it', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const fieldOdds = __fn('fieldOdds'), siegeOdds = __fn('siegeOdds'), armsOf = __fn('armsOf');
    out.fn = !!(fieldOdds && siegeOdds && armsOf); if (!out.fn) return out;
    const W = __W(); out.W = W.length; if (W.length < 2) return out;
    const A = W[0], B = W[1], will = __E('armyWill'), C = __E('colony'), st0 = C.stats.str, tac0 = C.tech.tactics, born = [], guards = [];
    // arms alike: the numbers alone
    const o = __swap('armsOf', () => ({ hp: 1, dm: 1 }));
    try {
      out.rout = fieldOdds({ n: 30, arch: 0, fac: A }, { n: 10, arch: 0, fac: B });
      out.even = fieldOdds({ n: 50, arch: 20, fac: A }, { n: 50, arch: 20, fac: B });
      out.again = fieldOdds({ n: 50, arch: 20, fac: A }, { n: 50, arch: 20, fac: B });
    } finally { __swap('armsOf', o); }
    // rank: a realm whose capital is at tier 9 or more (a capital lent tier 9 when none is) and one at 5 or less
    const capOf = __E('capitalOf'), caps = __AI.map(id => [id, capOf(id)]).filter(([, c]) => c), mil = __E('militiaAt');
    let R9 = caps.find(([, c]) => c.tier >= 9), lent = null;
    const R3 = caps.find(([id, c]) => c.tier <= 5 && (!R9 || id !== R9[0]));
    // fires of another realm with no militia: one with no guard, one with 200
    const G = R.towers.filter(t => t.fac && t.fac !== A && W.includes(t.fac) && will(t.fac) === 1 && !t.isCapital && t.tier < 3 && mil(t) === 0), G0 = G[0], G200 = G[1] || G[0];
    out.picked = { R3: !!R3, G: G.length };
    if (!R3 || !G0) return out;
    try {
      if (!R9) { const c = caps.find(([id]) => id !== R3[0]); lent = [c[1], c[1].tier]; c[1].tier = 9; R9 = c; }
      C.stats.str = 2; C.tech.tactics = true;
      out.arms = { me: armsOf(me), r9: armsOf(R9[0]), r3: armsOf(R3[0]) };
      const hp = id => { const m = R.spawnUnit('soldier', id, P.x + 40, P.z + 40); born.push(m); return m.maxHp; };
      out.hp = { me: hp(me), r9: hp(R9[0]), r3: hp(R3[0]) };
      out.tip = fieldOdds({ n: 30, arch: 8, fac: me }, { n: 30, arch: 8, fac: R3[0] });
      guards.push([G0, G0.guard]); G0.guard = 0; out.g0 = siegeOdds({ n: 20, arch: 0, fac: A }, G0);
      if (G200 !== G0) guards.push([G200, G200.guard]); G200.guard = 200; out.g200 = siegeOdds({ n: 6, arch: 0, fac: A }, G200);
    } finally {
      C.stats.str = st0; C.tech.tactics = tac0; if (lent) lent[0].tier = lent[1]; for (const [t, g] of guards.reverse()) t.guard = g; __kill(born);
    }
    return out;
  });
  assert.ok(r.fn, 'fieldOdds, siegeOdds and armsOf are page functions (the odds and every realm\'s arms): ' + J(r));
  assert.ok(r.W >= 2, 'realms the AI rules whose soldiers fight with a whole will: ' + J(r));
  assert.ok(r.picked.R3 && r.picked.G > 0, 'realms of two ranks and a small fire to besiege: ' + J(r.picked));
  console.log('odds:', J({ rout: r.rout, even: r.even, tip: r.tip, g0: r.g0, g200: r.g200 }));
  assert.ok(r.rout >= 0.99, '30 against 10: a rout: ' + J(r));
  assert.ok(r.even >= 0.4 && r.even <= 0.6, 'equal armies, archers on both sides: a toss-up: ' + J(r));
  assert.equal(r.again, r.even, 'the same odds asked twice: ' + J(r));
  const near = (got, want, what) => assert.ok(got && Object.keys(want).every(k => Math.abs(got[k] - want[k]) < 1e-9) && Object.keys(got).length === Object.keys(want).length, what + ': ' + J(got));
  near(r.arms.me, { hp: 1.3, dm: 1.5 }, 'your arms with Strength 2 and Tactics');
  near(r.arms.r9, { hp: 1.3, dm: 1.2 }, 'a realm whose capital is at tier 9');
  near(r.arms.r3, { hp: 1, dm: 1 }, 'a realm whose capital is at tier 5 or less');
  assert.deepEqual(r.hp, { me: 117, r9: 117, r3: 90 }, 'soldiers as tough as their arms: ' + J(r.hp));
  assert.ok(r.tip >= 0.85, 'equal numbers, better arms: ' + J(r));
  assert.equal(r.g0, 1, 'an unguarded fire falls: ' + J(r));
  assert.ok(r.g200 < 0.05, '6 against 200 guards: ' + J(r));
  assert.deepEqual(errors, []);
});

test('out of sight arms decide an even fight; in sight both sides of a battle are drawn', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, out = {};
    const armsOf = __fn('armsOf'); out.fn = !!armsOf; if (!armsOf) return out;
    const W = __W(); out.W = W.length; if (W.length < 2) return out;
    const A = __F(W[W.length - 2]), B = __F(W[W.length - 1]), tA = R.towers.find(t => t.fac === A.id && t.isCapital), tB = R.towers.find(t => t.fac === B.id && t.isCapital);
    const tick = __E('armyTick'), dipl = __dipl(), had = new Set(R.armies), p0 = { x: P.x, z: P.z }, AP = __E('APPEAR'), all0 = AP.all, rnd = Math.random;
    const army = (F, from, to, n, arch, x, z) => __at(R.raiseArmy(F.id, from, to, n, arch, { ram: 0, treb: 0 }), x, z);
    try {
      R.setWar(A.id, B.id, true, true);
      // (a) 30 and 8 a side, 700 m from you, every roll the same, A's men better armed
      const s7 = __spot(700), a = army(A, tA, tB, 30, 8, s7.x, s7.z), b = army(B, tB, tA, 30, 8, s7.x + 12, s7.z);
      const sw = __swap('armsOf', f => f === A.id ? { hp: 1.3, dm: 1.2 } : { hp: 1, dm: 1 });
      Math.random = () => 0.5;
      try { for (let i = 0; i < 400; i++) { tick(0.5); if (a.state !== 'battle' && b.state !== 'battle' && i > 2) break; } }
      finally { Math.random = rnd; __swap('armsOf', sw); }
      out.a = { an: +a.n.toFixed(2), bn: +b.n.toFixed(2), as: a.state, bs: b.state };
      __drop([a, b]);
      // (b) 20 a side: A's 120 m from you, B's on the far side 175 m from you, 55 m from A's
      AP.all = true;
      const o = __field(); out.field = !!o; if (!o) return out;
      __put(o.x, o.z);
      const a2 = army(A, tA, tB, 20, 5, o.x + 120, o.z), b2 = army(B, tB, tA, 20, 5, o.x + 175, o.z);
      __beasts(o.x + 147, o.z, 150); tick(0.5); tick(0.5);
      out.drawn = [a2.vis.length, b2.vis.length]; const n0 = [a2.n, b2.n];
      // played until both have lost men in sight (the first fall some 8 s after: they stand 55 m apart)
      let k = 0; for (; k < 900 && !(a2.n < n0[0] && b2.n < n0[1]); k += 30) { __play(30); __beasts(o.x + 147, o.z, 120); }
      out.lost = [+(n0[0] - a2.n).toFixed(2), +(n0[1] - b2.n).toFixed(2)]; out.frames = k;
    } finally {
      Math.random = rnd; AP.all = all0; __drop(R.armies.filter(x => !had.has(x))); __undipl(dipl); __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  assert.ok(r.fn, 'armsOf is a page function (every realm\'s arms): ' + J(r));
  assert.ok(r.W >= 2, 'realms the AI rules whose soldiers fight with a whole will: ' + J(r));
  assert.ok(r.a.an > r.a.bn, 'out of sight, of two equal armies the better armed keeps more men: ' + J(r.a));
  assert.equal(r.a.bs, 'home', 'the worse armed breaks: ' + J(r.a));
  assert.notEqual(r.a.as, 'home', 'the better armed holds: ' + J(r.a));
  assert.ok(r.field, 'open ground for a battle in sight: ' + J(r));
  console.log('in sight:', J({ drawn: r.drawn, lost: r.lost, frames: r.frames }));
  assert.ok(r.drawn[0] > 0 && r.drawn[1] > 0, 'in sight, both sides of the battle drawn (one of them 175 m from you): ' + J(r));
  assert.ok(r.lost[0] > 0 && r.lost[1] > 0, 'and both lose men: ' + J(r));
  assert.deepEqual(errors, []);
});

test('an army keeps its ranks: archers at the back, foot in front, still when it stands', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, out = {};
    // an army of a realm the AI rules at war with another, set down at the end of its march 60 m from you
    const W = __W(); out.W = W.length; if (W.length < 2) return out;
    const F = __F(W[W.length > 2 ? 1 : 0]), G = __F(W[W.length > 2 ? 2 : 1]), tF = R.towers.find(t => t.fac === F.id && t.isCapital), tG = R.towers.find(t => t.fac === G.id && t.isCapital);
    const tick = __E('armyTick'), AP = __E('APPEAR'), all0 = AP.all, dipl = __dipl(), had = new Set(R.armies), p0 = { x: P.x, z: P.z };
    try {
      R.setWar(F.id, G.id, true, true); AP.all = true;
      const o = __field(); out.field = !!o; if (!o) return out;
      __put(o.x, o.z);
      const a = __at(R.raiseArmy(F.id, tF, tG, 30, 8, { ram: 0, treb: 0 }), o.x + 60, o.z);
      __beasts(a.x, a.z, 150); tick(0.5); const cs = [];
      for (let i = 0; i < 270; i++) { __play(1); cs.push([a.x, a.z]); if (i % 30 === 29) __beasts(a.x, a.z, 120); }
      const live = a.vis.filter(m => !m.dead), el = live.find(m => m.slot === 0);
      out.vis = live.length; out.arch = live.filter(m => m.archer).map(m => m.slot).sort((p, q) => p - q);
      out.elite = el ? { elite: !!el.elite, archer: !!el.archer } : null;
      out.H = !!a.H; out.state = a.state;
      // how far its centre moved once its ranks had formed (from the 180th frame: it comes into sight in rows that face one
      // fixed way, +z, and forms again about its still point facing its target), and from the first frame (for the log)
      out.moved = +Math.max(...cs.slice(180).map(c => Math.hypot(c[0] - cs[180][0], c[1] - cs[180][1]))).toFixed(2);
      out.moved0 = +Math.max(...cs.map(c => Math.hypot(c[0] - cs[0][0], c[1] - cs[0][1]))).toFixed(2);
      out.far = a.H ? +Math.max(...live.map(m => Math.hypot(m.x - a.H.x, m.z - a.H.z))).toFixed(2) : null;
    } finally {
      AP.all = all0; __drop(R.armies.filter(x => !had.has(x))); __undipl(dipl); __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  assert.ok(r.W >= 2, 'realms the AI rules whose soldiers fight with a whole will: ' + J(r));
  assert.ok(r.field, 'open ground for an army in sight: ' + J(r));
  console.log('ranks:', J({ arch: r.arch, moved: r.moved, moved0: r.moved0, far: r.far }));
  assert.equal(r.vis, 30, 'the army of 30 drawn: ' + J(r));
  assert.equal(r.arch.length, 8, 'its 8 archers drawn: ' + J(r));
  assert.ok(r.arch.every(s => s >= 22), 'its archers in the rear ranks (slots 22 and up): ' + J(r.arch));
  assert.deepEqual(r.elite, { elite: true, archer: false }, 'the first place is the elite, on foot: ' + J(r));
  assert.ok(r.H, 'at a stand it ranks about one still point (a.H): ' + J(r));
  assert.ok(r.moved < 1.5, 'still while it stands: ' + J(r));
  assert.ok(r.far !== null && r.far <= 12, 'no man more than 12 m from its still point: ' + J(r));
  assert.deepEqual(errors, []);
});

test('your troops walk out with the army: none vanish, none appear behind you', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'); out.fn = !!warPlanDo; if (!warPlanDo) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const plan = __plan(s); out.plan = !!plan; if (!plan) return out;
    const { T } = plan, C = __E('colony'), keep = [C.army, C.archers], tick = __E('armyTick'), ID = __E('MY_ID'), dipl = __dipl(), had = new Set(R.armies), p0 = { x: P.x, z: P.z };
    try {
      __peace(me); __kill(__troops()); C.army = 30; C.archers = 6;
      // by the War Room, outside its walls: your troops come up
      __put(s.x, s.z + 9);
      const near = () => __troops().filter(m => Math.hypot(m.x - P.x, m.z - P.z) < 15);
      let k = 0; for (; k < 900 && near().length < 24; k += 10) { __play(10); if (k % 60 === 0) __beasts(P.x, P.z, 120); }
      const ids = near().map(m => m.id); out.gathered = { n: ids.length, frames: k };
      if (ids.length < 24) return out;
      warPlanDo(ID, me, { act: 'send', room: s.id, to: T.id, way: [], f: 20, a: 6, w: 0 });
      const A = R.armies.find(a => !had.has(a) && a.fac === me) || null; out.sent = !!A; if (!A) return out;
      tick(0.5); __play(30);
      const byId = new Map(__E('mobs').map(m => [m.id, m])), vis = new Set(A.vis.map(m => m.id)), kept = ids.filter(id => vis.has(id));
      out.kept = kept.length;
      out.bad = kept.map(id => byId.get(id)).filter(m => !(m && m.role === 'army' && m.army === A && m.troop === false && m.myTroop === false && !m.dead))
        .map(m => m && { id: m.id, role: m.role, troop: m.troop, myTroop: m.myTroop, dead: !!m.dead, same: m.army === A });
      out.arch = A.vis.filter(m => m.archer).length;
      out.count = C.army + A.n;
      out.left = __E('mobs').filter(m => m.lord === ID && !m.dead).length;
    } finally {
      __drop(R.armies.filter(a => !had.has(a))); __kill(__troops()); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  assert.ok(r.fn, 'warPlanDo is a page function (plans sent from the War Room): ' + J(r));
  assert.ok(r.wr, 'the War Room from the first test stands: ' + J(r));
  assert.ok(r.plan, 'a target: ' + J(r));
  assert.equal(r.gathered.n, 24, 'your 24 troops by you at the War Room: ' + J(r.gathered));
  assert.ok(r.sent, 'the army sent: ' + J(r));
  assert.ok(r.kept >= 20, 'at least 20 of your troops are in its ranks: ' + J(r));
  assert.deepEqual(r.bad, [], 'they are its soldiers now, none fallen: ' + J(r.bad));
  assert.ok(r.arch <= 6, 'with at most the 6 archers sent: ' + J(r));
  assert.equal(r.count, 30, 'every man counted, in your host or in the army: ' + J(r));
  assert.ok(r.left <= 4, 'no new crowd behind you: ' + J(r));
  assert.deepEqual(errors, []);
});

// ---- the AI's peace ----
test("no AI peace while either side's army is out against the other", { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warBusy = __fn('warBusy'); out.fn = !!warBusy; if (!warBusy) return out;
    const W = __W(); out.W = W.length; if (W.length < 2) return out;
    const Q = __F(W[1]), qT = R.towers.find(t => t.fac === Q.id && t.isCapital), mine = __mine(), C = __E('colony'), keep = [C.army, C.archers];
    const tick = __E('armyTick'), atWar = __E('atWar'), dipl = __dipl(), snap = __facs(), had = new Set(R.armies), mobs0 = new Set(__E('mobs')), rnd = Math.random;
    // everything else a day brings put aside: this is the peace roll alone
    const QUIET = ['courtDay', 'contentDay', 'fiefDay', 'farDay', 'raidDay', 'realmsGrow', 'powerDay', 'spoilFood', 'diplomacyDay'], saved = {};
    const caves = R.structs.filter(s => s.type === 'cave').map(s => [s, s.rich]);
    try {
      R.setWar(me, Q.id, true, true);
      out.before = warBusy(Q.id, me);
      C.army = 20; C.archers = 0;
      const a = __E('marchFor')(me, mine, qT, 20); out.sent = !!a; if (!a) return out;
      out.busy = warBusy(Q.id, me);
      // a day's turn with every roll coming up (not day 1, which only starts the first war)
      const day = Math.floor(R.time);
      try { for (const n of QUIET) { const o = __swap(n, () => {}); if (o !== undefined) saved[n] = o; } Math.random = () => 0.001; __E('dailyTick')(day === 1 ? day + 10 : day); }
      finally { Math.random = rnd; for (const n in saved) __swap(n, saved[n]); }
      out.war = atWar(Q.id, me);
      a.gone = true; tick(0.5);
      out.after = warBusy(Q.id, me);
    } finally {
      Math.random = rnd; __drop(R.armies.filter(x => !had.has(x))); for (const [s, v] of caves) s.rich = v;
      __kill(__E('mobs').filter(m => !mobs0.has(m))); __unfacs(snap); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __midday();
    }
    return out;
  });
  assert.ok(r.fn, 'warBusy is a page function (no AI peace while an army is out): ' + J(r));
  assert.ok(r.W >= 2, 'realms the AI rules whose soldiers fight with a whole will: ' + J(r));
  assert.equal(r.before, false, 'no army of either side out against the other before: ' + J(r));
  assert.ok(r.sent, 'your army marches on their fire: ' + J(r));
  assert.equal(r.busy, true, 'busy while your army is out: ' + J(r));
  assert.equal(r.war, true, 'the day turns, every roll comes up, and the war goes on: ' + J(r));
  assert.equal(r.after, false, 'no longer busy once the army is gone: ' + J(r));
  assert.deepEqual(errors, []);
});

// ---- sent from the table while you stand at it ----
// (an army in sight is where its men are, and each man's place is set from it: men made inside the hall, troops behind
// it, a few caught on a rock or at your own realm's wall where no gate was, held every army sent so at the War Room's
// door or at the wall for good)
// ---- the war table's keys, clicks and times (found by the review) ----
test("at the table E opens the war table though a barracks stands by; by a waiting army the word takes no other action's E", { timeout: 120000 }, async () => {
  const r = await ev(([MAP, WORD]) => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'); out.fn = !!warPlanDo; if (!warPlanDo) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const b = R.structs.find(x => x.type === 'barracks' && x.fac === me); out.b = !!b; if (!b) return out;
    const plan = __plan(s); out.plan = !!plan; if (!plan) return out;
    const C = __E('colony'), keep = [C.army, C.archers], dipl = __dipl(), p0 = { x: P.x, z: P.z }, had = new Set(R.armies), b0 = { x: b.x, z: b.z };
    const firstE = () => { const a = R.getActionsX().find(a => a.key === 'E'); return a ? a.label : null; };
    let fake = null;
    try {
      // inside the hall 2 m from its middle, with the middle of a barracks 5 m off (within its 7 m): E is the table's
      __put(s.x, s.z + 2); b.x = P.x + 5; b.z = P.z;
      out.recruit = R.getActionsX().some(a => /^Recruit/.test(a.label)); out.table = firstE();
      b.x = b0.x; b.z = b0.z;
      // a plan on your word with no marks: its army waits at its muster before the door; you 8 m from it, by a fuel store
      __peace(me); C.army = 40; C.archers = 6;
      const far = __away(s, plan.T.x, plan.T.z); __put(far.x, far.z); __kill(__troops());
      warPlanDo(__E('MY_ID'), me, { act: 'send', room: s.id, to: plan.T.id, way: [], f: 15, a: 3, w: 1 });
      const A = R.armies.find(a => !had.has(a) && a.fac === me) || null; out.sent = !!A; if (!A) return out;
      __E('armyTick')(0.5); out.staged = A.staged;
      __put(A.x + 8, A.z);
      fake = { type: 'woodstore', fac: me, x: P.x + 1, z: P.z, store: 0 }; R.structs.push(fake);
      const L = R.getActionsX(), w = L.find(a => a.label === WORD), st = L.find(a => /^Stock the fuel store/.test(a.label));
      out.store = { E: firstE(), word: w ? w.key : null, stock: st ? st.key : null, keys: L.filter(a => a.key).map(a => a.key) };
    } finally {
      if (fake) { const i = R.structs.indexOf(fake); if (i >= 0) R.structs.splice(i, 1); }
      b.x = b0.x; b.z = b0.z;
      __drop(R.armies.filter(a => !had.has(a))); __kill(__troops()); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    return out;
  }, [MAP_ACT, WORD_ACT]);
  assert.ok(r.fn && r.wr && r.b && r.plan, 'warPlanDo, the War Room and the barracks from the first test, a target: ' + J(r));
  assert.ok(r.recruit, 'the barracks within its reach offers its recruits: ' + J(r));
  assert.equal(r.table, MAP_ACT, `at the table, E '${MAP_ACT}' though the barracks is by: ` + J(r));
  assert.equal(r.staged, 1, 'the army waits at its muster: ' + J(r));
  assert.ok(r.store.word && r.store.stock, 'the word and the fuel store both offered: ' + J(r.store));
  assert.notEqual(r.store.word, 'E', "the word takes another key: E stays the fuel store's: " + J(r.store));
  assert.ok(r.store.E && r.store.E !== WORD_ACT, 'E does not give the word: ' + J(r.store));
  assert.equal(new Set(r.store.keys).size, r.store.keys.length, 'no key offered twice: ' + J(r.store));
  assert.deepEqual(errors, []);
});

test('on the war table at its opening zoom: a click by the target lays a mark, another fire keeps the marks it can, and a fire beyond the longest way is no target', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, me = R.player.fac, out = {};
    const wrClick = __fn('wrClick'), wrOpen = __fn('wrOpen'), wrFrame = __fn('wrFrame'); out.fn = !!(wrClick && wrOpen && wrFrame); if (!out.fn) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const C = __E('colony'), keep = [C.army, C.archers, JSON.stringify(C.wplan || null)], BM = __E('BIGMAP'), view = { follow: BM.follow, zi: BM.zi, vx: BM.vx, vz: BM.vz };
    const WR = __E('WR'), reach = __E('armyReach'), mv = document.getElementById('mapview'), dipl = __dipl();
    const D = () => C.wplan, foe = o => o.fac && o.fac !== me && o.fac !== 'outlaws';
    try {
      __peace(me); C.army = 30; C.archers = 6;
      // a fire of a realm the AI rules, not a capital, 400-3000 m off, with a dry spot 100 m from it toward the room and no
      // other realm's fire within 170 m of that spot; and another such fire 400 m or more from the spot
      const L = R.towers.filter(t => t.fac && __AI.includes(t.fac) && !t.isCapital).map(t => [Math.hypot(t.x - s.x, t.z - s.z), t]).filter(p => p[0] > 400 && p[0] < 3000).sort((a, b) => a[0] - b[0]);
      let T = null, M = null;
      for (const [d, t] of L) { const x = Math.round(t.x + (s.x - t.x) / d * 100), z = Math.round(t.z + (s.z - t.z) / d * 100);
        if (R.groundAt(x, z) <= 0.6 || R.towers.some(o => o !== t && foe(o) && Math.hypot(o.x - x, o.z - z) < 170)) continue; T = t; M = [x, z]; break; }
      out.T = !!T; if (!T) return out;
      const U = L.map(p => p[1]).find(t => t !== T && Math.hypot(t.x - M[0], t.z - M[1]) > 400); out.U = !!U; if (!U) return out;
      out.reach = reach(T);
      for (const o of [T, U, s]) __E('discReveal')(o.x, o.z, 2000);
      wrOpen(s); out.zi = BM.zi;
      wrClick(T.x, T.z); out.first = { to: D().to === T.id };
      wrClick(M[0], M[1]); out.mark = { to: D().to === T.id, way: JSON.parse(JSON.stringify(D().way)) };
      wrClick(U.x, U.z); out.other = { to: D().to === U.id, way: JSON.parse(JSON.stringify(D().way)) };
      wrClick(U.x, U.z); out.off = { to: D().to, way: D().way.length };
      // the room 6.2 km from a fire (the longest way is 6 km): clicked, it is no target
      WR.s = Object.assign({}, s, { x: T.x + 6200, z: T.z }); BM.zi = 0;
      wrClick(T.x, T.z); out.far = { to: D().to, go: document.getElementById('wr-go').disabled };
    } finally {
      WR.s = s; if (!mv.hidden) __E('hideOverlay')('mapview'); if (WR.s) wrFrame(0.1);
      Object.assign(BM, view); C.army = keep[0]; C.archers = keep[1]; C.wplan = JSON.parse(keep[2]) || undefined; __undipl(dipl);
    }
    return out;
  });
  assert.ok(r.fn && r.wr, 'the war table and the War Room from the first test: ' + J(r));
  assert.ok(r.T && r.U, 'two fires of realms the AI rules, with a dry spot 100 m from the first: ' + J(r));
  console.log('table clicks:', J({ first: r.first, mark: r.mark, other: r.other, off: r.off, far: r.far }));
  assert.equal(r.zi, 3, 'the table opens at zoom 3 (12 m a pixel: a fire is 144 m across the click): ' + J(r));
  assert.ok(r.first.to, 'the fire clicked is the target: ' + J(r));
  assert.ok(r.mark.to && r.mark.way.length === 1, `a click 100 m from it (beyond its reach ${r.reach} m and 60) lays a mark, the target kept: ` + J(r.mark));
  assert.ok(r.other.to && r.other.way.length === 1, 'another fire clicked is the target, the mark kept: ' + J(r.other));
  assert.deepEqual(r.off, { to: 0, way: 0 }, 'the target clicked again: no target and no marks: ' + J(r.off));
  assert.equal(r.far.to, 0, 'a fire beyond the longest way is no target: ' + J(r.far));
  assert.deepEqual(errors, []);
});

test('ESC closes the war table after a slider is dragged', { timeout: 120000 }, async () => {
  const r0 = await ev(() => {
    const R = realmstead, out = {};
    const wrOpen = __fn('wrOpen'); out.fn = !!wrOpen; if (!wrOpen) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const C = __E('colony'); window.__k = [C.army, C.archers]; C.army = 30; C.archers = 6;
    wrOpen(s);
    // the foot slider dragged: pressed (focused), moved, let go
    const fs = document.getElementById('wr-fs'); fs.focus(); fs.value = String(Math.max(0, +fs.max - 2));
    fs.dispatchEvent(new Event('input', { bubbles: true })); fs.dispatchEvent(new Event('change', { bubbles: true }));
    out.open = !document.getElementById('mapview').hidden; out.f = C.wplan.f;
    return out;
  });
  await page.keyboard.press('Escape');
  const r = await ev(() => {
    const out = { hidden: document.getElementById('mapview').hidden, focus: document.activeElement && document.activeElement.id };
    const C = __E('colony'), mv = document.getElementById('mapview'); if (!mv.hidden) __E('hideOverlay')('mapview'); __fn('wrFrame')(0.1);
    // the ESC took the mouse back for play (requestLock): give it back
    out.locked = !!document.pointerLockElement; if (document.pointerLockElement) document.exitPointerLock();
    if (window.__k) { C.army = __k[0]; C.archers = __k[1]; }
    return out;
  });
  assert.ok(r0.fn && r0.wr && r0.open, 'the war table open: ' + J(r0));
  assert.equal(r.hidden, true, 'ESC closed it: ' + J(r));
  assert.deepEqual(errors, []);
});

test('an army waiting for its word 600 m from your fire is not near on your war bar: its time counts the way to your fire', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, me = R.player.fac, out = {};
    const eta = __fn('armyEta'), warBar = __fn('warBar'); out.fn = !!(eta && warBar); if (!out.fn) return out;
    const W = __W(); out.W = W.length; if (!W.length) return out;
    const Q = __F(W[0]), qT = R.towers.find(t => t.fac === Q.id && t.isCapital), mine = __mine(), WAR = __E('WAR'), reach = __E('armyReach');
    const dipl = __dipl(), had = new Set(R.armies);
    try {
      R.setWar(me, Q.id, true, true);
      const dx = qT.x - mine.x, dz = qT.z - mine.z, dd = Math.hypot(dx, dz), at = k => [mine.x + dx / dd * k, mine.z + dz / dd * k];
      const X = R.raiseArmy(Q.id, qT, mine, 30, 6, { ram: 0, treb: 0 }); __at(X, ...at(600));
      // at its last mark, waiting for its ruler's word (as a friend's army waits)
      X.hold = true; X.staged = 1; X.way = [];
      out.eta = +eta(X).toFixed(1); warBar(); out.near = WAR.near; out.listed = WAR.list.some(o => o.a === X);
      // the same army waiting 30 m beyond your fire's reach: near
      __at(X, ...at(reach(mine) + 30)); out.eta2 = +eta(X).toFixed(1); warBar(); out.near2 = WAR.near;
    } finally {
      __drop(R.armies.filter(a => !had.has(a))); __undipl(dipl); __fn('warBar')();
    }
    return out;
  });
  assert.ok(r.fn && r.W, 'armyEta and warBar are page functions; a realm the AI rules: ' + J(r));
  assert.ok(r.listed, 'the army on your war bar: ' + J(r));
  assert.ok(r.eta > 120, 'its time counts its way to your fire (600 m): ' + J(r));
  assert.equal(r.near, false, 'not near: no battle music for an army waiting 600 m off: ' + J(r));
  assert.ok(r.eta2 < 120 && r.near2 === true, 'waiting by your fire it is near: ' + J(r));
  assert.deepEqual(errors, []);
});

test('an army sent from inside your walls to meet theirs close outside goes out by the gate and fights it', { timeout: 300000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'), wallOn = __fn('wallOn'), muster = __fn('wrMuster'); out.fn = !!(warPlanDo && wallOn && muster); if (!out.fn) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const W = __W(); out.W = W.length; if (!W.length) return out;
    const Q = __F(W[0]), qT = R.towers.find(t => t.fac === Q.id && t.isCapital), mine = __mine(), C = __E('colony'), keep = [C.army, C.archers];
    const dipl = __dipl(), p0 = { x: P.x, z: P.z }, had = new Set(R.armies), AP = __E('APPEAR'), all0 = AP.all;
    try {
      R.setWar(me, Q.id, true, true);
      // your realm's wall standing (it is raised a piece at a time after the fire became a Town Square)
      const walls = () => { let n = 0; for (const L of __E('wallGrid').values()) for (const w of L) if (w.wall && w.fac === me && ++n > 50) return n; return n; };
      for (let k = 0; k < 120 && walls() <= 50; k++) __play(30);
      out.walls = walls();
      // out from your fire through the muster before the War Room's door: your realm's wall, and 40 m beyond it
      const mu = muster(s), ul = Math.hypot(mu.x - mine.x, mu.z - mine.z), ux = (mu.x - mine.x) / ul, uz = (mu.z - mine.z) / ul;
      let dW = 0; for (let k = 1; k < 200 && !dW; k++) if (wallOn(mu.x + ux * (k - 1), mu.z + uz * (k - 1), mu.x + ux * k, mu.z + uz * k, me)) dW = k;
      out.dW = dW; if (!dW) return out;
      const x = mu.x + ux * (dW + 40), z = mu.z + uz * (dW + 40); out.dry = R.groundAt(x, z) > 0.4;
      const X = R.raiseArmy(Q.id, qT, mine, 20, 4, { ram: 0, treb: 0 }); __at(X, x, z);
      C.army = 40; C.archers = 8; __kill(__troops());
      // you inside, 15 m from the muster toward your fire: both armies in sight
      __put(mu.x - ux * 15, mu.z - uz * 15); AP.all = true;
      warPlanDo(__E('MY_ID'), me, { act: 'send', room: s.id, meet: X.id, f: 24, a: 6 });
      const A = R.armies.find(a => !had.has(a) && a !== X && a.fac === me) || null; out.sent = !!A; if (!A) return out;
      out.d0 = +Math.hypot(A.x - X.x, A.z - X.z).toFixed(1);
      let outside = null, battle = null;
      for (let t = 0; t < 240 && battle === null; t++) {
        __play(30); if (X.state !== 'battle') __at(X, x, z);
        if (t % 10 === 9) __beasts(A.x, A.z, 150);
        if (outside === null && !wallOn(A.x, A.z, x, z, me)) outside = t;
        if (A.state === 'battle') battle = t;
      }
      out.outside = outside; out.battle = battle; out.end = { state: A.state, d: +Math.hypot(A.x - X.x, A.z - X.z).toFixed(1), gw: !!(A.route && A.route.gw), idx: A.idx, len: A.route ? A.route.length : 0 };
    } finally {
      AP.all = all0; __drop(R.armies.filter(a => !had.has(a))); __kill(__troops()); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  assert.ok(r.fn && r.wr && r.W, 'warPlanDo, wallOn, wrMuster; the War Room; a realm the AI rules: ' + J(r));
  assert.ok(r.dW > 0 && r.dW + 40 < 150 && r.dry, "your realm's wall out from the muster, their army 40 m beyond it on dry ground, within 150 m: " + J(r));
  assert.ok(r.sent, 'your army sent to meet theirs: ' + J(r));
  console.log('meet from inside:', J({ dW: r.dW, d0: r.d0, outside: r.outside, battle: r.battle, end: r.end }));
  assert.ok(r.outside !== null, 'it gets out past your wall: ' + J(r));
  assert.ok(r.battle !== null, 'and fights theirs in the field: ' + J(r));
  assert.deepEqual(errors, []);
});

// ---- through a gate in sight: the rest of the way taken up at the gate way's end ----
// (your realm's wall standing: it is raised a piece at a time after the fire became a Town Square)
// (and settled: laid again as new trails cross its ring, its gates move, and it is raised again a piece at a time)
const WALLS = `window.__walls = () => { const me = realmstead.player.fac; let n = 0; for (const L of __E('wallGrid').values()) for (const w of L) if (w.wall && w.fac === me && ++n > 50) return n; return n; };
window.__wallsSettled = () => { const me = realmstead.player.fac, count = () => { let n = 0; for (const L of __E('wallGrid').values()) for (const w of L) if (w.wall && w.fac === me) n++; return n; };
  let last = -1, same = 0; for (let k = 0; k < 240 && (same < 5 || last <= 50); k++) { __play(30); const n = count(); if (n === last) same++; else { same = 0; last = n; } } return last; };`;
test('sent from inside your walls with its first mark out past your gate, the army goes out by the gate to that mark and on', { timeout: 300000 }, async () => {
  await page.evaluate(WALLS);
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'), wallOn = __fn('wallOn'), muster = __fn('wrMuster'); out.fn = !!(warPlanDo && wallOn && muster); if (!out.fn) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const plan = __plan(s); out.plan = !!plan; if (!plan) return out;
    const C = __E('colony'), keep = [C.army, C.archers], dipl = __dipl(), p0 = { x: P.x, z: P.z }, had = new Set(R.armies), AP = __E('APPEAR'), all0 = AP.all;
    try {
      __peace(me);
      out.walls = __wallsSettled();
      // a gate of your realm, nearest the muster before the War Room's door first; the first mark 50 m out from it and to
      // one side, the way to it from the muster running through the wall beside the gate (straight out from a gate it runs
      // through the gate's opening, and no way to the gate is wanted; and where a road crosses the ring the wall is open),
      // the second 60 m out and 140 m to the other side (a way from the gate to the second passes the first
      // by more than 40 m)
      const mu = muster(s), gs = __E('gates').filter(g => g.fac === me).sort((p, q) => Math.hypot(p.x - mu.x, p.z - mu.z) - Math.hypot(q.x - mu.x, q.z - mu.z));
      out.gate = gs.length > 0; if (!gs.length) return out;
      let M1 = null, M2 = null, G = null; out.mu = [Math.round(mu.x), Math.round(mu.z)]; out.c = [];
      for (const g of gs) for (const lat of [35, 50, 70]) for (const sg of [1, -1]) { if (M1) break;
        const ux = Math.cos(g.a), uz = Math.sin(g.a), p = [Math.round(g.x + ux * 50 - uz * lat * sg), Math.round(g.z + uz * 50 + ux * lat * sg)], q = [Math.round(g.x + ux * 60 + uz * 140 * sg), Math.round(g.z + uz * 60 - ux * 140 * sg)];
        const dry = R.groundAt(p[0], p[1]) > 0.6 && R.groundAt(q[0], q[1]) > 0.6 && R.groundAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) > 0.6, w = !!wallOn(mu.x, mu.z, p[0], p[1], me);
        if (out.c.length < 12) out.c.push([Math.round(g.x), Math.round(g.z), lat * sg, dry ? 1 : 0, w ? 1 : 0]);
        if (dry && w) { M1 = p; M2 = q; G = g; } }
      out.dry = !!M1; out.crosses = !!M1; if (!M1) return out; out.G = [Math.round(G.x), Math.round(G.z)];
      C.army = 40; C.archers = 8; __kill(__troops());
      // you between the gate and the marks: all of it in sight
      const V = [(G.x + M1[0] + M2[0]) / 3, (G.z + M1[1] + M2[1]) / 3]; __put(V[0], V[1]); AP.all = true;
      warPlanDo(__E('MY_ID'), me, { act: 'send', room: s.id, to: plan.T.id, way: [M1, M2], f: 24, a: 6, w: 0 });
      const A = R.armies.find(a => !had.has(a) && a.fac === me) || null; out.sent = !!A; if (!A) return out;
      let n1 = 1e9, n2 = 1e9, t = 0; const tr = [];
      for (; t < 240; t++) { __put(V[0], V[1]); __play(30); if (t % 10 === 9) __beasts(A.x, A.z, 200);
        n1 = Math.min(n1, Math.hypot(A.x - M1[0], A.z - M1[1])); n2 = Math.min(n2, Math.hypot(A.x - M2[0], A.z - M2[1]));
        if (t % 10 === 0) tr.push([t, A.wpI, A.idx, A.route ? A.route.length : 0, A.route && A.route.gw ? 1 : 0, Math.round(A.x), Math.round(A.z)]);
        if (n2 < 12) break; }
      out.res = { n1: Math.floor(n1), n2: Math.floor(n2), t, state: A.state, tr };   // (floored: the walk ends within 12 m, and 11.6 rounded up failed it)
    } finally {
      AP.all = all0; __drop(R.armies.filter(a => !had.has(a))); __kill(__troops()); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  assert.ok(r.fn && r.wr && r.plan && r.gate, 'the War Room, a target and your realm\'s gate: ' + J(r));
  assert.ok(r.dry && r.crosses, 'two dry marks out from the gate, the way to the first through your wall beside it (it goes by the gate): ' + J(r));
  assert.ok(r.sent, 'the army sent: ' + J(r));
  console.log('marks past the gate:', J(r.res));
  assert.ok(r.res.n1 < 12, 'out by the gate it walks to its first mark: ' + J(r.res));
  assert.ok(r.res.n2 < 12, 'and on to its second: ' + J(r.res));
  assert.deepEqual(errors, []);
});

test('an army of thirty in sight that goes out by your gate toward a target straight out from it walks on beyond the gate', { timeout: 300000 }, async () => {
  await page.evaluate(WALLS);
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const wallOn = __fn('wallOn'); out.fn = !!wallOn; if (!wallOn) return out;
    const mine = __mine(), dipl = __dipl(), p0 = { x: P.x, z: P.z }, had = new Set(R.armies), AP = __E('APPEAR'), all0 = AP.all;
    try {
      __peace(me);
      out.walls = __wallsSettled();
      // of your realm's gates and the fires of other realms 300-4000 m off, the fire nearest straight out from a gate
      let best = null;
      for (const G of __E('gates').filter(g => g.fac === me)) for (const t of R.towers) { if (!t.fac || t.fac === me || t.fac === 'outlaws') continue;
        const d = Math.hypot(t.x - G.x, t.z - G.z); if (d < 300 || d > 4000) continue;
        const da = Math.abs(((Math.atan2(t.z - G.z, t.x - G.x) - G.a) % 6.2832 + 9.4248) % 6.2832 - 3.1416); if (!best || da < best.da) best = { G, t, da }; }
      out.da = best ? +(best.da * 57.3).toFixed(1) : null; if (!best || best.da > 0.35) return out;
      const { G, t: T } = best, ux = Math.cos(G.a), uz = Math.sin(G.a), ring = Math.hypot(G.x - mine.x, G.z - mine.z);
      // thirty men inside the gate and to one side of it, their way straight at the fire through the wall beside the gate
      let x0 = null, z0 = null;
      for (const dep of [25, 35]) for (const lat of [12, 18, 24, 30, -12, -18, -24, -30]) { if (x0 !== null) break;
        const x = G.x - ux * dep - uz * lat, z = G.z - uz * dep + ux * lat;
        if (R.groundAt(x, z) > 0.6 && Math.hypot(x - mine.x, z - mine.z) < ring - 5 && wallOn(x, z, T.x, T.z, me)) { x0 = x; z0 = z; } }
      out.crosses = x0 !== null; if (x0 === null) return out;
      const A = __at(R.raiseArmy(me, mine, T, 30, 0, { ram: 0, treb: 0 }), x0, z0); A.decl = T.fac; A.state = 'march'; A.route = [[x0, z0], [T.x, T.z]]; A.idx = 1;
      // you just outside the gate: all of it in sight
      const V = [G.x + ux * 20, G.z + uz * 20]; __put(V[0], V[1]); AP.all = true;
      let far = -1e9, t = 0, ends = 0; const tr = [];
      for (; t < 150; t++) { __put(V[0], V[1]); __play(30); if (t % 10 === 9) __beasts(A.x, A.z, 200);
        const o = Math.hypot(A.x - mine.x, A.z - mine.z) - ring; far = Math.max(far, o);
        // seconds stood at the end of its way to the gate, the rest of its way not taken up
        if (A.route && A.route.gw && A.idx >= A.route.length) ends++;
        if (t % 10 === 0) tr.push([t, Math.round(o), A.idx, A.route ? A.route.length : 0, A.route && A.route.gw ? 1 : 0, A.H ? 1 : 0, A.vis.length]);
        if (o > 60) break; }
      out.res = { far: +far.toFixed(1), t, ends, state: A.state, tr };
    } finally {
      AP.all = all0; __drop(R.armies.filter(a => !had.has(a))); __undipl(dipl); __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  assert.ok(r.fn, 'wallOn is a page function: ' + J(r));
  assert.ok(r.da !== null && r.da < 20, 'a fire within 20 degrees of straight out from one of your gates: ' + J(r));
  assert.ok(r.crosses, 'the army\'s way runs through your wall beside the gate: ' + J(r));
  console.log('straight out:', J(r.res));
  assert.equal(r.res.ends, 0, 'at the end of its way to the gate it takes up the rest of its way, not standing there a second: ' + J(r.res));
  assert.ok(r.res.far > 60, 'it walks on beyond the gate, 60 m past your wall: ' + J(r.res));
  assert.deepEqual(errors, []);
});

test('sent from the table while you stand at it: the army leaves the hall and your town, and marches on', { timeout: 300000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const warPlanDo = __fn('warPlanDo'), inHall = __fn('inHall'); out.fn = !!(warPlanDo && inHall); if (!out.fn) return out;
    const s = __wr(); out.wr = !!s; if (!s) return out;
    const plan = __plan(s); out.plan = !!plan; if (!plan) return out;
    const { T } = plan, C = __E('colony'), keep = [C.army, C.archers], ID = __E('MY_ID'), dipl = __dipl(), had = new Set(R.armies), p0 = { x: P.x, z: P.z };
    try {
      __peace(me); __kill(__troops()); C.army = 30; C.archers = 6;
      // at the table, inside the hall: your troops come up round it
      const at = __E('rotL')(s.x, s.z, s.ry || 0, 0, 2.3); __put(at[0], at[1]);
      let k = 0; for (; k < 900 && __troops().filter(m => Math.hypot(m.x - P.x, m.z - P.z) < 25).length < 20; k += 10) { __play(10); __put(at[0], at[1]); if (k % 60 === 0) __beasts(P.x, P.z, 120); }
      out.gathered = __troops().length;
      warPlanDo(ID, me, { act: 'send', room: s.id, to: T.id, way: [], f: 20, a: 6, w: 0 });
      const A = R.armies.find(a => !had.has(a) && a.fac === me) || null; out.sent = !!A; if (!A) return out;
      let far = 0, inside = 0, gate = false, t = 0, seen = 0; const tr = []; out.tr = tr;
      for (; t < 200 && far < 150; t++) {
        __put(at[0], at[1]); __play(30); if (t % 20 === 0) __beasts(A.x, A.z, 100);
        if (t % 10 === 0) { let sp = 0; for (const m of A.vis) sp = Math.max(sp, Math.hypot(m.x - A.x, m.z - A.z)); tr.push([t, Math.round(A.x - s.x), Math.round(A.z - s.z), A.idx, A.route ? A.route.length : 0, A.route && A.route.gw ? 1 : 0, A._rj ? 1 : 0, A.vis.length, Math.round(sp)]); }
        if (A.vis.length) seen++;
        for (const m of A.vis) if (inHall(s, m.x, m.z, -0.42)) inside++;
        if (A.route && A.route.gw) gate = true;
        far = Math.hypot(A.x - s.x, A.z - s.z);
      }
      out.res = { far: Math.round(far), t, inside, gate, seen, state: A.state, behind: A.vis.filter(m => Math.hypot(m.x - A.x, m.z - A.z) > 40).length, atHall: A.vis.filter(m => Math.hypot(m.x - s.x, m.z - s.z) < 20).length, of: A.vis.length };
    } finally {
      __drop(R.armies.filter(a => !had.has(a))); __kill(__troops()); __undipl(dipl); C.army = keep[0]; C.archers = keep[1]; __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  console.log('left:', J(r.res), 'trace [t,x,z,idx,len,gw,rj,vis,spread]:', J(r.tr));
  assert.ok(r.fn, 'warPlanDo and inHall are page functions: ' + J(r));
  assert.ok(r.wr && r.plan, 'the War Room from the first test stands, with a target: ' + J(r));
  assert.ok(r.sent, 'the army sent: ' + J(r));
  assert.ok(r.res.seen >= 10, 'you watch it go (it is in sight, walked by its men): ' + J(r.res));
  assert.equal(r.res.inside, 0, 'none of its men in the hall with you: ' + J(r.res));
  assert.ok(r.res.far >= 150, 'it is 150 m off within 200 s, through your town and by its gate if its wall is in the way: ' + J(r.res));
  assert.equal(r.res.state, 'march', 'on the march: ' + J(r.res));
  assert.equal(r.res.atHall, 0, 'none of its men left at the War Room (shut in a house behind it, or at a wall going to and fro from a gate): ' + J(r.res));
  assert.deepEqual(errors, []);
});

// ---- a realm's gate and a town in the way ----
// (an army in sight whose way runs through a realm's wall goes round by its gate, and takes up the rest of its way once
// through: through meant past the gate's line, and a way that ran on round the ring inside the wall never was, so the
// army stood inside the gate for good; through is now beyond the ring. The town and the way across it are chosen so
// the way meets the wall where it starts: a way that goes in by a gate's opening by chance makes for no gate until it
// meets the wall on the far side, where an army's men may stand a long while, a known fault put off)
test('an army in sight whose way runs through a realm\'s wall goes in by its gate and on into the town', { timeout: 300000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, P = R.player, me = P.fac, out = {};
    const atWar = __E('atWar'), C = __E('CITIES'), wallOn = __fn('wallOn'), dipl = __dipl(), had = new Set(R.armies), p0 = { x: P.x, z: P.z };
    // walled towns not at war with you, each with a far target for an army crossing it
    const towns = C.filter(c => !(c.builtFac && atWar(me, c.builtFac)) && c.houses && c.houses.length >= 12 && c.R && c.R <= 110)
      .map(c => [c, R.towers.filter(t => t.fac && t.fac !== me && t.fac !== 'outlaws').map(t => [t, Math.hypot(t.x - c.x, t.z - c.z)]).filter(([t, d]) => d > 600).sort((p, q) => p[1] - q[1])[0]]).filter(([c, T]) => T);
    out.town = out.target = towns.length > 0; if (!towns.length) return out;
    const mine = R.towers.find(t => t.fac === me);
    // the way meets a realm's wall within 45 m of where it starts (a way into the town by a gate's opening makes for no gate)
    const early = A => { let x = A.x, z = A.z, run = 0; for (let k = A.idx; k < A.route.length && run < 45; k++) { const B = A.route[k]; if (wallOn(x, z, B[0], B[1], me)) return true; run += Math.hypot(B[0] - x, B[1] - z); x = B[0]; z = B[1]; } return false; };
    try {
      __peace(me);
      // across a town from dry ground 30 m beyond it on one side to dry ground 30 m beyond it on the other, the way found as
      // for any army (by trails and streets, on a 4 m grid that knows nothing of houses), meeting the town's wall early
      let A = null, a = null, b = null, Cy = null, T = null;
      for (const [c, t] of towns) { if (A) break;
        for (const ang of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4, Math.PI, -Math.PI / 2, 3 * Math.PI / 4, -3 * Math.PI / 4]) { const ux = Math.cos(ang), uz = Math.sin(ang), L = c.R + 30;
          const A0 = [c.x - ux * L, c.z - uz * L], B0 = [c.x + ux * L, c.z + uz * L];
          if (R.groundAt(A0[0], A0[1]) < 0.5 || R.groundAt(B0[0], B0[1]) < 0.5) continue;
          __put(c.x, c.z); __beasts(c.x, c.z, 250);
          const X = __at(R.raiseArmy(me, mine, t[0], 20, 0, { ram: 0, treb: 0 }), A0[0], A0[1]);
          X.decl = t[0].fac; X.state = 'march'; __E('armyRoute')(X, B0[0], B0[1]); for (let k = 0; k < 600 && X._rj; k++) __E('armyJobs')(50);
          if (early(X)) { A = X; a = A0; b = B0; Cy = c; T = t; out.ang = +(ang * 57.3).toFixed(0); break; }
          __drop([X]); } }
      out.way = !!A; if (!A) return out;
      out.len = A.route.length;
      let t = 0, past = false, best = 1e9, gw = null, through = null, heart = 1e9; const tr = [];
      for (; t < 240 && !past; t++) {
        __put(Cy.x, Cy.z); __play(30);
        if (t % 10 === 0) { __beasts(A.x, A.z, 200); __kill(__E('mobs').filter(m => !m.dead && m.fac === 'outlaws' && Math.hypot(m.x - A.x, m.z - A.z) < 250)); __drop(R.armies.filter(x => x !== A && Math.hypot(x.x - A.x, x.z - A.z) < 400)); }   // (only the walk: no fight on the way)
        const d = Math.hypot(A.x - b[0], A.z - b[1]); if (t % 10 === 0) tr.push([t, Math.round(d), A.idx, A.route.length, A.vis.length, A.state[0]]);
        best = Math.min(best, d); past = d < 15;
        // its way to the gate taken (route.gw: the rest of the way kept for beyond it), then the rest taken up beyond the gate
        if (gw === null && A.route && A.route.gw) gw = t; if (gw !== null && through === null && A.route && !A.route.gw) through = t;
        if (through !== null) heart = Math.min(heart, Math.hypot(A.x - Cy.x, A.z - Cy.z));
      }
      out.res = { past, best: Math.round(best), heart: Math.round(heart), t, gw, through, ang: out.ang, len: out.len, tr, R: Math.round(Cy.R), houses: Cy.houses.length, state: A.state };
    } finally {
      __drop(R.armies.filter(a => !had.has(a))); __undipl(dipl); __put(p0.x, p0.z); __midday();
    }
    return out;
  });
  console.log('town:', J(r.res || r));
  assert.ok(r.town && r.target, 'a walled town at peace, and a far target: ' + J(r));
  assert.ok(r.way, 'a way across it that meets its wall within 45 m of its start: ' + J(r));
  // (it goes in by the realm's gate and on into the town; on across it, on a way of a 4 m grid that knows nothing of
  // houses, its men may stand among them or by the far wall a long while: a known fault, put off)
  assert.ok(r.res.gw !== null, 'its way met the wall, and it made for the gate: ' + J(r.res));
  assert.ok(r.res.through !== null, 'through the gate it took up the rest of its way: ' + J(r.res));
  assert.ok(r.res.heart < r.res.R, 'through the gate it goes on into the town, within the town\'s radius of its centre: ' + J(r.res));
  assert.deepEqual(errors, []);
});

// ---- a War Room behind houses ----
// (a town's way out starts at its market square, and an army's way on the open grid knows nothing of houses: sent from a
// War Room with houses between it and its way, the ranks met the houses, each man's place stood just short of them, and
// the army, which stands where its men stand, never moved again while you watched. Held fast, its men now break ranks
// and find their own way on.) A world of its own, made as a player makes it: a fire lit where the world begins, raised to
// the Town Square, a barracks east of it and the War Room west of it with houses between the room and the town's way out.
test('sent from a War Room with houses between it and its way, the army leaves the town', { timeout: 420000 }, async () => {
  const br = await chromium.launch({ args: ARGS }), ctx = await br.newContext({ viewport: { width: 480, height: 270 }, deviceScaleFactor: 1 });   // (a browser of its own)
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e && e.stack || e).slice(0, 400)));
  try {
    await pg.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(pg);
    await pg.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
    for (let i = 0; i < 120; i++) { if (await pg.evaluate(() => !!(realmstead.player && document.getElementById('title').hidden))) break; await sleep(500); }
    await sleep(800);
    const r = await pg.evaluate(() => {
      const R = realmstead, P = R.player; R.INTRO.on = false;
      P.x = R.spawn.x; P.z = R.spawn.z; P.y = R.groundAt(P.x, P.z);
      R.give('wood', 20); const n0 = R.towers.length; P.build = 'torch'; R.cam.pitch = 0.5;
      for (let k = 0; k < 8 && R.towers.length === n0; k++) { R.cam.yaw += 0.8; R.tryPlace('torch'); R.step(4, 1 / 30); }
      P.build = null; const t = R.towers.find(t => t.fac === P.fac), out = {}; out.fire = !!t; if (!t) return out;
      while (t.tier < 3) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); R.upgradeTower(t); }
      __E('buildFor')(__E('MY_ID'), P.fac, { type: 'barracks', x: t.x + 30, z: t.z + 30, face: 0 });
      const s = __E('buildFor')(__E('MY_ID'), P.fac, { type: 'warroom', x: t.x - 30, z: t.z + 30, face: 0 }); out.built = !!(s && s.inner); if (!out.built) return out;
      const C = __E('colony'); C.army = 30; C.archers = 6;
      const atWar = __E('atWar'), rotL = __E('rotL');
      const ai = R.towers.filter(x => x.fac && x.fac !== P.fac && R.factions.find(f => f.id === x.fac).ruler === 'ai' && !x.isCapital).map(x => [x, Math.hypot(x.x - s.x, x.z - s.z)]).filter(([x, d]) => d > 350 && d < 1400).sort((p, q) => p[1] - q[1]);
      out.target = !!ai.length; if (!ai.length) return out;
      const T = ai[0][0]; if (atWar(P.fac, T.fac)) R.setWar(P.fac, T.fac, false);
      const at = rotL(s.x, s.z, s.ry || 0, 0, 2.3); P.x = at[0]; P.z = at[1]; P.y = R.groundAt(P.x, P.z);
      const hold = n => { P.hp = 100; P.food = 90; R.step(n, 1 / 30); };   // (you stand at the table)
      hold(600);   // 20 s: your troops come up
      __E('warPlanDo')(__E('MY_ID'), P.fac, { act: 'send', room: s.id, to: T.id, way: [], f: 20, a: 6, w: 0 });
      const A = __E('armies').find(a => a.fac === P.fac && !a.gone && a.target === T.id); out.sent = !!A; if (!A) return out;
      const tr = []; let far = 0;
      for (let k = 0; k <= 100; k++) { const d = Math.hypot(A.x - s.x, A.z - s.z); far = Math.max(far, d); if (k % 10 === 0) tr.push([k, Math.round(d), A.idx, A.route.length, A.vis.length]); hold(30); }
      out.res = { far: Math.round(far), tr, state: A.state };
      return out;
    });
    console.log('behind houses:', J(r.res || r));
    assert.ok(r.fire && r.built && r.target && r.sent, 'a fire, a War Room behind houses, a target, the army sent: ' + J(r));
    assert.ok(r.res.far >= 60, 'within 100 s the army is 60 m or more from the War Room, out through the houses: ' + J(r.res));
    assert.deepEqual(errs, []);
  } finally { await br.close(); }
});
