// Workstations and shops (the owner, 18 Dec: "label all the stores and different equipment that's inside the houses
// in these places ... the anvil will be the only place where you can make a pickaxe or a sword out of metal or
// iron"): iron tools are forged at an anvil and nowhere else, every anvil one sees can be worked, and shops and
// workstations carry their names where one is near enough to read them, and not from across the town.
// Run: serve a build (python3 -m http.server 8125 -d public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/stations.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { launch, waitReady, sleep } from '../online/harness.mjs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
const SEED = 909;   // (ten towns, a smithy in each, blacksmith's shops in the bigger ones; rock and ore near the start)
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  // a world being played, as from the title's Start
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && realmstead.cities.length))) break; await sleep(500); }
  await sleep(1500); await page.evaluate(() => __pump(5));
  // (the camera's flight down to the player after Start steers it while it lasts: these tests turn it themselves)
  await page.evaluate(() => { if (realmstead.INTRO) realmstead.INTRO.on = false; realmstead.cam.dist = 8; });
});
after(async () => { if (browser) await browser.close(); });

// (in the page) standing somewhere, still; and a point in a home's own frame (x across its front, z out of its front)
const HELPERS = `({
  stand: (P, x, z, y) => { P.x = x; P.z = z; P.y = y; P.vx = P.vz = P.vy = 0; },
  local: (h, lx, lz) => { const cs = Math.cos(h.ry), sn = Math.sin(h.ry); return [h.x + lx * cs + lz * sn, h.z - lx * sn + lz * cs]; },
})`;

test('iron tools are forged at an anvil and nowhere else: an iron pickaxe and an iron sword', { timeout: 300000 }, async () => {
  const r = await page.evaluate(src => {
    const { stand } = eval(src), R = realmstead, P = R.player, inv = R.inv;
    const make = id => { try { R.craftNow(id); } catch (e) { /* (a recipe the game does not have) */ } };
    const anvils = []; for (const c of R.cities) for (const s of R.cityStations(c)) if (s.kind === 'anvil') anvils.push(s);
    // out in the open, well away from every town
    let ox = 0, oz = 0; for (let a = 0; a < 6.3; a += 0.3) { ox = R.spawn.x + Math.cos(a) * 260; oz = R.spawn.z + Math.sin(a) * 260; if (R.cities.every(c => Math.hypot(c.x - ox, c.z - oz) > c.R + 150) && R.groundAt(ox, oz) > 1) break; }
    stand(P, ox, oz, R.groundAt(ox, oz)); inv.wood = 40; inv.iron = 40; inv.pickaxe = 1; inv.sword = 0;
    make('ipick'); make('sword');
    const open = { pick: inv.pickaxe, sword: inv.sword, iron: inv.iron };
    // at a town's anvil (in its smithy)
    const an = anvils[0]; stand(P, an.x + 1, an.z, an.y); inv.wood = 40; inv.iron = 40;
    make('ipick'); const forged = { pick: inv.pickaxe, iron: inv.iron }; make('sword'); forged.sword = inv.sword;
    const acts = R.getActionsX().map(a => a.label).join(' | ');
    return { n: anvils.length, open, forged, acts };
  }, HELPERS);
  assert.ok(r.n > 0, 'no anvil in any town');
  assert.equal(r.open.pick, 1, 'an iron pickaxe was made away from an anvil');
  assert.equal(r.open.sword, 0, 'an iron sword was made away from an anvil');
  assert.equal(r.open.iron, 40, 'iron was spent away from an anvil');
  assert.equal(r.forged.pick, 2, 'no iron pickaxe forged at the anvil');
  assert.ok(r.forged.iron < 40, 'the iron pickaxe cost no iron');
  assert.equal(r.forged.sword, 1, 'no iron sword forged at the anvil');
  assert.match(r.acts, /pickaxe/i, 'standing at the anvil, it does not say it forges a pickaxe: ' + r.acts);
  assert.deepEqual(errors, []);
});

test('an iron pickaxe gets twice what a stone one does from rock and from iron ore', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, inv = R.inv, ROCK = 3, IRON = 4;   // (the game's kinds of things in the world)
    const near = R.objsNear(R.spawn.x, R.spawn.z, 300).filter(o => o.alive);
    const rock = near.find(o => o.t === ROCK), ore = near.find(o => o.t === IRON);
    if (!rock || !ore) return { none: true };
    P.sel = 2;   // (the hotbar's third: the pickaxe)
    const rnd = Math.random; Math.random = () => 0.5;   // (no lucky blows)
    // blow for blow, stone pickaxe and iron, so that the miner's growing skill counts the same for both
    const blows = (o, k) => { const hp = o.hp, got = { stone: 0, iron: 0 };
      for (let i = 0; i < 12; i++) for (const tier of [1, 2]) { inv.pickaxe = tier; o.hp = 50; o.alive = true; const b = inv[k] || 0; R.gather(o); got[tier === 1 ? 'stone' : 'iron'] += (inv[k] || 0) - b; }
      o.hp = hp; return got; };
    const out = { rock: blows(rock, 'stone'), ore: blows(ore, 'iron') };
    Math.random = rnd; inv.pickaxe = 1;
    return out;
  });
  assert.ok(!r.none, 'no rock or iron ore near the start');
  assert.ok(r.rock.stone > 0 && r.ore.stone > 0, 'the stone pickaxe got nothing: ' + JSON.stringify(r));
  assert.ok(r.rock.iron >= 1.8 * r.rock.stone, `rock: stone pickaxe ${r.rock.stone}, iron pickaxe ${r.rock.iron} (twice wanted)`);
  assert.ok(r.ore.iron >= 1.8 * r.ore.stone, `iron ore: stone pickaxe ${r.ore.stone}, iron pickaxe ${r.ore.iron} (twice wanted)`);
  assert.deepEqual(errors, []);
});

test('the anvil in a blacksmith\'s shop can be worked', { timeout: 300000 }, async () => {
  const r = await page.evaluate(src => {
    const { stand, local } = eval(src), R = realmstead, P = R.player, inv = R.inv, out = [];
    for (const c of R.cities) for (const h of c.houses) {
      if (h.shop !== 'smith') continue;
      // the anvil on its stump in the workshop behind the stall (as the shop is furnished)
      const [ax, az] = local(h, -(h.w / 2 - 1.25) + 0.7, h.d / 2 - 1.1);
      const st = R.cityStations(c).filter(s => s.kind === 'anvil').map(s => Math.hypot(s.x - ax, s.z - az));
      stand(P, ax + 0.9, az, h.y); inv.wood = 20; inv.iron = 20; inv.sword = 0; R.craftNow('sword');
      out.push({ d: st.length ? +Math.min(...st).toFixed(2) : null, sword: inv.sword });
    }
    return out;
  }, HELPERS);
  assert.ok(r.length > 0, 'no blacksmith\'s shop in the world');
  for (const s of r) assert.ok(s.d !== null && s.d < 0.6 && s.sword === 1, 'a blacksmith\'s anvil that cannot be worked: ' + JSON.stringify(s));
  assert.deepEqual(errors, []);
});

test('shops and workstations carry their names where one can read them, and not from across the town', { timeout: 300000 }, async () => {
  const r = await page.evaluate(src => {
    const { stand, local } = eval(src), R = realmstead, P = R.player;
    const plates = () => (R.plates ? R.plates() : []);
    // (standing there, turned to face what one reads)
    const look = (x, z, y, tx, tz) => { stand(P, x, z, y); R.cam.yaw = Math.atan2(tx - x, tz - z); R.cam.pitch = 0.2; R.step(12, 1 / 30); return plates(); };
    const out = {};
    // a smithy's anvil: 3 m off, on its floor; then 40 m off
    const c = R.cities.find(c => R.cityStations(c).some(s => s.kind === 'anvil'));
    const an = R.cityStations(c).find(s => s.kind === 'anvil');
    out.anvil = look(an.x + 3, an.z, an.y, an.x, an.z).filter(p => Math.hypot(p.x - an.x, p.z - an.z) < 1.2).map(p => ({ a: p.a, b: p.b, up: +(p.y - an.y).toFixed(2), o: +p.o.toFixed(2) }));
    out.anvilFar = look(an.x + 40, an.z, R.groundAt(an.x + 40, an.z), an.x, an.z).filter(p => Math.hypot(p.x - an.x, p.z - an.z) < 1.2).length;
    // and right up at it, where what it does is said by the prompt: the plate makes way
    out.anvilAt = look(an.x + 1.2, an.z, an.y, an.x, an.z).filter(p => Math.hypot(p.x - an.x, p.z - an.z) < 1.2 && p.o > 0.05).length;
    out.anvilActs = R.getActionsX().map(a => a.label).join(' | ');
    // a shop, 8 m out in front of its counter: its name, under the sign that hangs before it (edits220; it hung over the stall)
    let shop = null; for (const k of R.cities) { const h = k.houses.find(h => h.shop && h.shop !== 'tavern'); if (h) { shop = { c: k, h }; break; } }
    const h = shop.h, [fx, fz] = local(h, -(h.w / 2 - 1.25), h.d / 2 + 8), [sx, sz] = local(h, -(h.w / 2 - 1.25), h.d / 2);
    out.shop = { want: R.SHOP_NAME ? R.SHOP_NAME[h.shop] : h.shop, got: look(fx, fz, R.groundAt(fx, fz), sx, sz).filter(p => { const c = Math.cos(h.ry), n = Math.sin(h.ry), dx = p.x - h.x, dz = p.z - h.z, lx = dx * c - dz * n, lz = dx * n + dz * c; return Math.abs(lx) < h.w / 2 + 1 && lz > h.d / 2 - 0.5 && lz < h.d / 2 + 3 && p.a === R.SHOP_NAME[h.shop]; }).map(p => ({ a: p.a, up: +(p.y - h.y).toFixed(2), off: +Math.hypot(p.x - sx, p.z - sz).toFixed(2) })) };
    // a home's hearth, from across its room (3 m or more off, inside its walls)
    let home = null;
    for (const k of R.cities) { for (const st of R.cityStations(k).filter(s => s.kind === 'hearth')) {
      const hh = k.houses.find(h => { const cs = Math.cos(h.ry), sn = Math.sin(h.ry), dx = st.x - h.x, dz = st.z - h.z; return Math.abs(dx * cs - dz * sn) < h.w / 2 && Math.abs(dx * sn + dz * cs) < h.d / 2; });
      if (!hh) continue;
      // (in the home's own frame: from the hearth through the middle of the room, as far as its walls let one stand)
      const cs = Math.cos(hh.ry), sn = Math.sin(hh.ry), lx = (st.x - hh.x) * cs - (st.z - hh.z) * sn, lz = (st.x - hh.x) * sn + (st.z - hh.z) * cs, L = Math.hypot(lx, lz) || 1;
      let t = 0; while (t < 3.4) { const qx = lx - lx / L * (t + 0.1), qz = lz - lz / L * (t + 0.1); if (Math.abs(qx) > hh.w / 2 - 0.6 || Math.abs(qz) > hh.d / 2 - 0.6) break; t += 0.1; }
      const [qx, qz] = local(hh, lx - lx / L * t, lz - lz / L * t), d = Math.hypot(qx - st.x, qz - st.z);
      if (d >= 3) { home = { st, x: qx, z: qz, d }; break; } }
      if (home) break; }
    out.hearthD = home ? +home.d.toFixed(2) : null;
    out.hearth = home ? look(home.x, home.z, home.st.y, home.st.x, home.st.z).filter(p => Math.hypot(p.x - home.st.x, p.z - home.st.z) < 1.2).map(p => p.a) : null;
    out.most = plates().length;
    return out;
  }, HELPERS);
  assert.ok(r.anvil.length === 1 && r.anvil[0].a === 'Anvil', 'no name over the anvil from 3 m: ' + JSON.stringify(r));
  assert.match(r.anvil[0].b, /pickaxe/i, 'the anvil\'s plate does not say what it forges: ' + JSON.stringify(r.anvil));
  assert.ok(r.anvil[0].up > 1 && r.anvil[0].up < 2.5 && r.anvil[0].o > 0.5, 'the anvil\'s plate is not over it, plain to see: ' + JSON.stringify(r.anvil));
  assert.equal(r.anvilFar, 0, 'the anvil\'s name shows from 40 m off');
  assert.equal(r.anvilAt, 0, 'standing at the anvil, its plate still hangs there over its own prompt');
  assert.match(r.anvilActs, /anvil/i, 'standing at the anvil, no prompt for it: ' + r.anvilActs);
  assert.ok(r.shop.got.length === 1 && r.shop.got[0].a === r.shop.want, 'no shop name before the shop from 8 m: ' + JSON.stringify(r.shop));
  assert.ok(r.shop.got[0].up > 2 && r.shop.got[0].up < 4, 'the shop\'s name is not over one\'s head: ' + JSON.stringify(r.shop));
  assert.ok(r.hearthD !== null, 'no hearth in a room one can stand 3 m from it');
  assert.deepEqual(r.hearth, ['Hearth'], 'no name over a home\'s hearth from across the room (' + r.hearthD + ' m)');
  assert.ok(r.most <= 8, 'too many names at once: ' + r.most);
  assert.deepEqual(errors, []);
});

test('a plate is as big at the side of the view as in the middle', { timeout: 300000 }, async () => {
  const r = await page.evaluate(src => {
    const { stand, local } = eval(src), R = realmstead, P = R.player, cam = R.cam, camera = R.camera, THREE = window.THREE;
    // (measured through the camera's own projection: the plate's top and bottom edges, as drawn, in CSS pixels)
    const sizeOf = a => { const p = (R.plates ? R.plates() : []).find(p => p.a === a); if (!p || !p.sp) return null;
      camera.updateMatrixWorld();   // (nothing is drawn in these tests, so the camera's matrices are brought up to date here)
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), hh = p.sp.scale.y / 2;
      const t = p.sp.position.clone().addScaledVector(up, hh).project(camera), b = p.sp.position.clone().addScaledVector(up, -hh).project(camera), m = p.sp.position.clone().project(camera);
      return { px: +((t.y - b.y) / 2 * innerHeight).toFixed(1), nx: +m.x.toFixed(2) }; };
    let shop = null; for (const k of R.cities) { const h = k.houses.find(h => h.shop && h.shop !== 'tavern'); if (h) { shop = h; break; } }
    const h = shop, a = R.SHOP_NAME[h.shop], [fx, fz] = local(h, -(h.w / 2 - 1.25), h.d / 2 + 8), [sx, sz] = local(h, -(h.w / 2 - 1.25), h.d / 2);
    // (the camera close behind the player, so that turning it carries the plate out to the side of the view)
    cam.dist = 2; stand(P, fx, fz, R.groundAt(fx, fz)); cam.yaw = Math.atan2(sx - fx, sz - fz); cam.pitch = 0.1; R.step(12, 1 / 30);
    const q = R.plates().filter(p => p.a === a).sort((u, v) => Math.hypot(u.x - sx, u.z - sz) - Math.hypot(v.x - sx, v.z - sz))[0]; if (!q) return { a }; const yaw = Math.atan2(q.x - fx, q.z - fz);
    cam.yaw = yaw; cam.pitch = 0.1; R.step(12, 1 / 30); const mid = sizeOf(a);
    cam.yaw = yaw + 0.62; R.step(12, 1 / 30); const side = sizeOf(a);
    cam.yaw = yaw - 0.62; R.step(12, 1 / 30); const other = sizeOf(a);
    cam.dist = 8;
    return { a, mid, side, other };
  }, HELPERS);
  assert.ok(r.mid && r.side && r.other, 'the plate was not in view: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.mid.nx) < 0.2 && Math.abs(r.side.nx) > 0.45 && Math.abs(r.other.nx) > 0.45, 'not seen in the middle and at the sides: ' + JSON.stringify(r));
  for (const s of [r.side, r.other]) assert.ok(Math.abs(s.px / r.mid.px - 1) < 0.06, 'a plate at the side of the view is drawn bigger: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('the ends of an open roof are closed seen from under it: no sky through the village well\'s roof ends', { timeout: 300000 }, async () => {
  // (18 Dec, the visual pass) the triangle closing each end of the storybook roof was drawn from outside only. Under a
  // home's roof there is always a ceiling, but the village well's roof stands open on two posts, and from beside the
  // well, looking up under it, one saw the sky through its far end. Rays from under the well's roof, rising toward each
  // end beside the posts, must meet the end from inside. Rays honour the side a face is drawn from, as the eye does.
  const r = await page.evaluate(src => {
    const { stand } = eval(src), R = realmstead, P = R.player, d0 = c => Math.hypot(c.x - P.x, c.z - P.z);
    const c = R.cities.filter(c => c.well).sort((a, b) => d0(a) - d0(b))[0], W = c.well;
    stand(P, W.x - 3, W.z - 3, R.groundAt(W.x - 3, W.z - 3) + 0.05); R.step(8, 1 / 30); R.scene.updateMatrixWorld(true);
    const town = []; R.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.hid) town.push(o); });
    const cast = (o, d, far) => { const h = new THREE.Raycaster(new THREE.Vector3(W.x + o[0], W.y + o[1], W.z + o[2]), new THREE.Vector3(...d).normalize(), 0, far).intersectObjects(town, false)[0]; return h ? +h.distance.toFixed(2) : null; };
    const ends = [], roof = [];
    for (const z of [-0.35, 0.35]) {
      // (the roof's underside straight above, so the rays do see the well)
      roof.push(cast([0, 1.9, z], [0, 1, 0], 2));
      for (const s of [-1, 1]) ends.push({ z, side: s, hit: cast([0, 1.9, z], [s * 1.25, 0.65, 0], 1.8) });
    }
    return { well: [Math.round(W.x), Math.round(W.z)], ends, roof };
  }, HELPERS);
  assert.ok(r.roof.every(d => d !== null && d < 1.2), 'the rays do not see the well\'s roof above them: ' + JSON.stringify(r));
  const open = r.ends.filter(x => x.hit === null);
  assert.deepEqual(open, [], 'the sky shows through the end of the well\'s roof from under it: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

// (the owner, 19 Dec: "the intractability with the world"): a bench in a town square and the bench by a home's door
// were only to look at. One sits on them as on an inn's bench: facing the square, and facing out from the home.
test('a town\'s benches and the bench by a home\'s door can be sat on, facing the way one came and out from the home', { timeout: 240000 }, async () => {
  const r = await page.evaluate(src => {
    const { stand } = eval(src), R = realmstead, P = R.player;
    const out = { sq: 0, door: 0, bad: [] };
    for (const c of R.cities) for (const o of c.outsk || []) {
      if (o.t !== 'bench' && o.t !== 'dbench') continue;
      if ((o.t === 'bench' ? out.sq : out.door) >= 8) continue;
      if (R.mobs.some(m => !m.dead && m.pose === 'sit' && Math.hypot(m.x - o.x, m.z - o.z) < 0.8)) continue;   // (one of the town's people rests there: it is theirs for now)
      // the way one sits facing: away from the home behind a door bench; on a bench with no back, the side one came
      // from (into the square, coming from the square; on the others from either side in turn)
      let wx, wz;
      if (o.t === 'bench') { const S = c.square, sq = S && Math.abs(Math.hypot(S.x - o.x, S.z - o.z) - (S.r - 2.2)) < 0.3;
        if (sq) { wx = S.x - o.x; wz = S.z - o.z; } else { const k = (out.sq + out.bad.length) % 2 ? 1 : -1; wx = Math.sin(o.ry) * k; wz = Math.cos(o.ry) * k; } }
      else { let hb = null, hd = 1e9; for (const h of c.houses) { const d = Math.hypot(h.x - o.x, h.z - o.z); if (d < hd) { hd = d; hb = h; } } wx = o.x - hb.x; wz = o.z - hb.z; }
      const wl = Math.hypot(wx, wz); wx /= wl; wz /= wl;
      const g = R.groundAt(o.x, o.z);
      stand(P, o.x + wx * 0.9, o.z + wz * 0.9, R.groundAt(o.x + wx * 0.9, o.z + wz * 0.9));
      const sit = R.getActionsX().find(a => /Sit down/.test(a.label));
      const rec = { t: o.t, x: o.x, z: o.z };
      if (!sit) { rec.why = 'no sit: ' + R.getActionsX().map(a => a.label).join(' | '); out.bad.push(rec); continue; }
      sit.run();
      const s = P.sit;
      if (!s) { rec.why = 'not sat'; out.bad.push(rec); continue; }
      const off = Math.hypot(s.x - o.x, s.z - o.z), fd = Math.sin(s.face) * wx + Math.cos(s.face) * wz;
      if (off > 0.3) rec.why = 'sat ' + off.toFixed(2) + ' m from the bench';
      else if (fd < 0.7) rec.why = 'facing the wrong way: ' + fd.toFixed(2);
      else if (Math.abs(s.y - g) > 0.25) rec.why = 'feet at ' + s.y.toFixed(2) + ' over ground ' + g.toFixed(2);
      const up = R.getActionsX().find(a => /Stand up/.test(a.label)); if (up) up.run(); else P.sit = null;
      if (rec.why) out.bad.push(rec); else if (o.t === 'bench') out.sq++; else out.door++;
    }
    return out;
  }, HELPERS);
  console.log('benches sat on', JSON.stringify(r).slice(0, 600));
  assert.ok(r.sq >= 3, 'too few town benches sat on: ' + JSON.stringify(r));
  assert.ok(r.door >= 3, 'too few benches by home doors sat on: ' + JSON.stringify(r));
  assert.deepEqual(r.bad, [], 'benches that cannot be sat on as they should: ' + JSON.stringify(r.bad));
  assert.deepEqual(errors, []);
});
