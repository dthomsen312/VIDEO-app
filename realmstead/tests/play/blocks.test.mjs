// Timber and stone blocks, built in lines and walls. The owner, 20 December: "when somebody's building with the timber
// block or the stone block, I want them to be able to place multiple at one time or create a line of them in a row, or
// create a wall at any size. Then from that piece, however large it is, the player should have the option to expand on
// that block from any side and then continue placing walls out of the timber blocks or the stone blocks. They basically
// act as individual units that cohesively serve to be the building blocks for any building. I want someone to easily be
// able to break them with their axe or pickaxe, depending on if it's wood or stone, in order to delete them."
// With a block in hand: hold the button and draw along the ground, and a row of blocks follows your aim from where you
// pressed; keep holding and lift your aim, and the row rises into a wall; let go and it is built, all at once. Press on a
// side of something you built and draw outward, and that whole side grows out (a wall's top raises it, its end lengthens
// it). A press without a draw sets one block, as before. A block on the ground stands at the nearest step to the lowest
// ground under it and is drawn reaching down to that ground (never in the air, never sunk to a tile). A hatchet breaks a timber block you aim at (not the tree beside it), a pickaxe a stone one.
// The presses are real mouse events on the game's canvas; the aim is the first-person camera's, turned by the test.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/blocks.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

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
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  const ok = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false; __E('CAMV.always=true; CAMV.fp=true'); R.step(30, 1 / 30);
    const slopeAt = __E('slopeAt'), cityOf = __E('cityOf'), onRoad = __E('onRoad'), ownerAt = __E('ownerAt'), S = R.spawn;
    // a level open spot: no town, road, realm's land or building near, the ground within 12 m nearly flat
    let spot = null;
    for (let rr = 40; rr < 700 && !spot; rr += 7) for (let a = 0; a < 6.28 && !spot; a += 0.13) {
      const x = S.x + Math.cos(a) * rr, z = S.z + Math.sin(a) * rr; if (R.groundAt(x, z) < 2.5 || cityOf(x, z, 30)) continue;
      let ok = true; for (let u = -12; u <= 12 && ok; u += 3) for (let w = -12; w <= 12 && ok; w += 3) { const X = x + u, Z = z + w;
        if (slopeAt(X, Z) > 0.05 || onRoad(X, Z, 2) || (ownerAt(X, Z) && ownerAt(X, Z) !== P.fac) || Math.abs(R.groundAt(X, Z) - R.groundAt(x, z)) > 0.9) ok = false; }
      if (ok && !R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 30)) spot = { x, z };
    }
    if (!spot) return false;
    __E('clearArea')(spot.x, spot.z, 16);
    const B = window.__B = {
      spot,
      // stand at (x, z), on the ground, the hands empty
      stand(x, z) { P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vy = 0; P.sel = 0; R.step(3, 1 / 60); },
      // turn the first-person camera so the aim (as the game casts it) runs through the point (x, y, z)
      aimAt(x, y, z) {
        const yaw = Math.atan2(x - P.x, z - P.z); let lo = -0.62, hi = 1.26; const d = new THREE.Vector3();
        for (let it = 0; it < 16; it++) {
          const mid = (lo + hi) / 2; R.cam.yaw = yaw; R.cam.pitch = mid; R.step(1, 1 / 60);
          R.camera.getWorldDirection(d); d.y -= 0.12 * Math.max(0, Math.min(1, (mid + 0.25) / 0.25)); d.normalize();
          const ox = P.x + d.x * 0.3, oy = P.y + 1.65, oz = P.z + d.z * 0.3;
          const want = Math.atan2(y - oy, Math.hypot(x - ox, z - oz)), have = Math.atan2(d.y, Math.hypot(d.x, d.z));
          if (have > want) lo = mid; else hi = mid;
        }
        R.cam.yaw = yaw; R.cam.pitch = (lo + hi) / 2; R.step(1, 1 / 60);
      },
      hit(reach = 6) { const a = R.aimRay(reach); return a ? { x: a.x, y: a.y, z: a.z, px: a.px, py: a.py, pz: a.pz, blk: a.block ? [a.block.i, a.block.k, a.block.j] : null } : null; },
      down() { __E('cvs').dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true })); R.step(1, 1 / 60); },
      up() { window.dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true })); R.step(3, 1 / 60); },
      list() { return [...__E('blocks').values()].map(b => [b.i, b.k, b.j, b.t]); },
      clear() { __E('blocks').clear(); __E('blocksDirty=true'); },
      // the lowest ground under a block's cell
      minG(i, j) { let m = 1e9; for (const [u, w] of [[0.5, 0.5], [0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]]) m = Math.min(m, R.groundAt(i + u, j + w)); return m; },
      // each block either stands on another block or, as drawn, has its foot at or under the lowest ground beneath it, and
      // shows at least half of itself above that ground (none in the air, none sunk to a tile)
      grounded(L) { R.step(1, 1 / 60); const has = new Set(L.map(b => b[0] + ',' + b[1] + ',' + b[2])), bad = [], foot = new Map();
        const M = __E('blockMesh'), m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
        for (const t in M) { const m = M[t]; for (let n = 0; n < m.count; n++) { m.getMatrixAt(n, m4); m4.decompose(p, q, s); foot.set(Math.floor(p.x) + ',' + Math.round(p.y + s.y / 2 - 1) + ',' + Math.floor(p.z), p.y - s.y / 2); } }
        for (const [i, k, j] of L) { if (has.has(i + ',' + (k - 1) + ',' + j)) continue; const m = B.minG(i, j), f = foot.get(i + ',' + k + ',' + j);
          if (f === undefined || !(f <= m + 0.03 && k + 1 >= m + 0.5)) bad.push([i, k, j, +m.toFixed(2), f === undefined ? 'not drawn' : +f.toFixed(2)]); }
        return bad; },
      columns(L) { const c = new Map(); for (const [i, k, j] of L) { const key = i + ',' + j; if (!c.has(key)) c.set(key, []); c.get(key).push(k); } for (const v of c.values()) v.sort((a, b) => a - b); return c; },
      hold(type, n) { P.build = type; R.inv.stone = n; R.inv.wood = n; },
    };
    B.stand(spot.x - 4, spot.z);
    return true;
  });
  assert.ok(ok, 'a level open spot to build on');
});

after(async () => { if (browser) await browser.close(); });

// a row: the blocks run along one axis, in one line, with no gap
function rowOf(L) {
  const is = new Set(L.map(b => b[0])), js = new Set(L.map(b => b[2]));
  const along = is.size === 1 ? 'z' : js.size === 1 ? 'x' : null;
  if (!along) return null;
  const v = [...new Set(L.map(b => along === 'z' ? b[2] : b[0]))].sort((a, b) => a - b);
  return { along, from: v[0], to: v[v.length - 1], n: v.length, gapless: v.length === v[v.length - 1] - v[0] + 1 };
}

test('a held press drawn along the ground lays a row, all at once when you let go', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const B = window.__B, R = realmstead, P = R.player, s = B.spot; B.clear(); B.hold('block_stone', 100); B.stand(s.x - 4, s.z);
    B.aimAt(s.x, R.groundAt(s.x, s.z), s.z); const A = B.hit(); B.down();
    for (let k = 1; k <= 10; k++) B.aimAt(s.x, R.groundAt(s.x, s.z - k * 0.5), s.z - k * 0.5);
    const E = B.hit(14), before = B.list().length; B.up();
    return { A, E, before, L: B.list(), stone: R.inv.stone };
  });
  assert.ok(r.A && r.E, 'the aim reaches the ground: ' + JSON.stringify([r.A, r.E]));
  assert.equal(r.before, 0, 'nothing is built before you let go');
  const row = rowOf(r.L);
  assert.ok(row && row.gapless && row.n >= 4, 'one straight unbroken row of 4 or more: ' + JSON.stringify(r.L));
  const ai = Math.floor(r.A.px), aj = Math.floor(r.A.pz), ej = Math.floor(r.E.pz);
  assert.ok(r.L.some(b => b[0] === ai && b[2] === aj), 'it begins where you pressed ' + JSON.stringify([ai, aj]) + ': ' + JSON.stringify(r.L));
  assert.ok(Math.abs(row.from - ej) <= 1, 'it ends where you let go (' + ej + '): ' + JSON.stringify(row));
  assert.deepEqual(await page.evaluate(L => window.__B.grounded(L), r.L), [], 'every block on the ground, none in the air');
  assert.equal(r.stone, 100 - r.L.length, 'a stone paid for each block');
  assert.deepEqual(errors, []);
});

test('keep holding and lift your aim: the row rises into a wall', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const B = window.__B, R = realmstead, s = B.spot; B.clear(); B.hold('block_stone', 200); B.stand(s.x - 4, s.z);
    const g = (z) => R.groundAt(s.x, z);
    B.aimAt(s.x, g(s.z), s.z); const A = B.hit(); B.down();
    for (let k = 1; k <= 8; k++) B.aimAt(s.x, g(s.z - k * 0.5), s.z - k * 0.5);
    const fx = Math.floor(A.px);   // the side of the row you look at
    for (let k = 1; k <= 8; k++) B.aimAt(fx, g(s.z - 4) + k * 0.5, s.z - 3.5);
    const before = B.list().length; B.up();
    return { before, L: B.list() };
  });
  assert.equal(r.before, 0, 'nothing is built before you let go');
  const c = await page.evaluate(L => [...window.__B.columns(L).entries()], r.L);
  const is = new Set(r.L.map(b => b[0]));
  assert.equal(is.size, 1, 'the wall stands in one line: ' + JSON.stringify(r.L));
  assert.ok(c.length >= 4 && c.length <= 6, 'four to six columns wide (drawn 3.5 m): ' + JSON.stringify(c));
  const hs = c.map(([, ks]) => ks.length);
  assert.ok(Math.min(...hs) >= 3 && hs.every(h => h === hs[0]), 'every column three or more blocks high, and all as high: ' + JSON.stringify(c));
  assert.ok(c.every(([, ks]) => ks[ks.length - 1] - ks[0] === ks.length - 1), 'no gap up a column: ' + JSON.stringify(c));
  assert.deepEqual(await page.evaluate(L => window.__B.grounded(L), r.L), [], 'every column on the ground, none in the air');
  assert.deepEqual(errors, []);
});

test('press on the end of a wall and draw outward: the wall grows longer, as high as it was', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const B = window.__B, R = realmstead, s = B.spot; B.clear(); B.hold('block_wood', 200);
    // a wall three high along z, at x = i0, from j0 - 3 to j0
    const i0 = Math.floor(s.x), j0 = Math.floor(s.z), set = __E('setBlock');
    for (let j = j0 - 3; j <= j0; j++) { const k0 = Math.round(B.minG(i0, j)); for (let k = k0; k < k0 + 3; k++) set(i0, k, j, 'wood', null); }
    const n0 = B.list().length;
    // stand off the wall's +z end, to one side, and aim at the end's middle block
    B.stand(s.x - 3, s.z + 3);
    const k1 = Math.round(B.minG(i0, j0)) + 1;
    B.aimAt(i0 + 0.5, k1 + 0.5, j0 + 1.0); const A = B.hit(); B.down();
    for (let k = 1; k <= 8; k++) B.aimAt(i0 + 0.5, k1 + 0.5, j0 + 1.0 + k * 0.5);
    B.up();
    return { i0, j0, n0, A, L: B.list() };
  });
  assert.ok(r.A && r.A.blk, 'the aim is on the wall: ' + JSON.stringify(r.A));
  const c = new Map(await page.evaluate(L => [...window.__B.columns(L).entries()], r.L));
  const longer = [...c.keys()].filter(k => +k.split(',')[1] > r.j0);
  assert.ok(longer.length >= 2, 'two or more columns added past the end: ' + JSON.stringify([...c.entries()]));
  assert.ok([...c.entries()].every(([k, ks]) => +k.split(',')[0] === r.i0), 'in the same line as the wall: ' + JSON.stringify([...c.entries()]));
  assert.ok([...c.values()].every(ks => ks.length === 3 && ks[2] - ks[0] === 2), 'every column as high as the wall, three, no gap: ' + JSON.stringify([...c.entries()]));
  assert.deepEqual(await page.evaluate(L => window.__B.grounded(L), r.L), [], 'on the ground, none in the air');
  assert.deepEqual(errors, []);
});

test('press on the top of a low wall and draw upward: the whole wall rises', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const B = window.__B, R = realmstead, s = B.spot; B.clear(); B.hold('block_stone', 200);
    // a wall one block high along z, five long, 3 m in front of you
    const i0 = Math.floor(s.x), j0 = Math.floor(s.z), set = __E('setBlock');
    for (let j = j0 - 2; j <= j0 + 2; j++) set(i0, Math.round(B.minG(i0, j)), j, 'stone', null);
    B.stand(s.x - 3, s.z);
    const kt = Math.round(B.minG(i0, j0)) + 1;
    B.aimAt(i0 + 0.5, kt, j0 + 0.5); const A = B.hit(); B.down();
    for (let k = 1; k <= 8; k++) B.aimAt(i0 + 0.5, kt + k * 0.4, j0 + 0.5);
    B.up();
    return { i0, j0, A, L: B.list() };
  });
  assert.ok(r.A && r.A.blk, 'the aim is on the wall\'s top: ' + JSON.stringify(r.A));
  const c = await page.evaluate(L => [...window.__B.columns(L).entries()], r.L);
  assert.equal(c.length, 5, 'still five columns: ' + JSON.stringify(c));
  const hs = c.map(([, ks]) => ks.length);
  assert.ok(hs[0] >= 3 && hs.every(h => h === hs[0]), 'every column raised alike, to three or more: ' + JSON.stringify(c));
  assert.ok(c.every(([, ks]) => ks[ks.length - 1] - ks[0] === ks.length - 1), 'no gap up a column: ' + JSON.stringify(c));
  assert.deepEqual(errors, []);
});

test('a press without a draw sets one block on the ground, as before', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const B = window.__B, R = realmstead, s = B.spot; B.clear(); B.hold('block_wood', 50); B.stand(s.x - 4, s.z);
    B.aimAt(s.x, R.groundAt(s.x, s.z), s.z); const A = B.hit(); B.down(); B.up();
    return { A, L: B.list(), wood: R.inv.wood };
  });
  assert.equal(r.L.length, 1, 'one block: ' + JSON.stringify(r.L));
  assert.deepEqual([r.L[0][0], r.L[0][2]], [Math.floor(r.A.px), Math.floor(r.A.pz)], 'where you aimed');
  assert.deepEqual(await page.evaluate(L => window.__B.grounded(L), r.L), [], 'on the ground');
  assert.equal(r.wood, 49, 'one timber paid');
  assert.deepEqual(errors, []);
});

test('you build only as many as you can pay for, from where you pressed', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const B = window.__B, R = realmstead, s = B.spot; B.clear(); B.hold('block_stone', 3); B.stand(s.x - 4, s.z);
    B.aimAt(s.x, R.groundAt(s.x, s.z), s.z); const A = B.hit(); B.down();
    for (let k = 1; k <= 10; k++) B.aimAt(s.x, R.groundAt(s.x, s.z - k * 0.5), s.z - k * 0.5);
    B.up();
    return { A, L: B.list(), stone: R.inv.stone };
  });
  assert.equal(r.L.length, 3, 'three blocks for three stone: ' + JSON.stringify(r.L));
  assert.equal(r.stone, 0, 'all three stone spent');
  const row = rowOf(r.L), aj = Math.floor(r.A.pz);
  assert.ok(row && row.gapless && (row.from === aj || row.to === aj), 'the three nearest where you pressed, in a row: ' + JSON.stringify(r.L));
  assert.deepEqual(errors, []);
});

test('a hatchet breaks the timber block you aim at, not the tree behind it; a stone block needs a pickaxe', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const B = window.__B, R = realmstead, P = R.player, OBJ = __E('OBJ'), set = __E('setBlock'), blockAt = __E('blockAt');
    B.clear();
    // a tree with open ground on one side of it
    const S = R.spawn; let tree = null;
    for (const o of __E('objsNear')(S.x, S.z, 300)) { const D = OBJ[o.t]; if (!D || !D.top || o.dead || o.alive === false) continue; tree = o; break; }
    if (!tree) return { none: 1 };
    const ux = 1, uz = 0;   // you stand 2.6 m west of the tree, the block 1 m in front of it
    const px = tree.x - ux * 2.6, pz = tree.z - uz * 2.6, bi = Math.floor(tree.x - ux * 1.2), bj = Math.floor(tree.z);
    __E('clearArea')(px, pz, 1.2);
    const k0 = Math.round(B.minG(bi, bj)); set(bi, k0, bj, 'wood', null);
    B.stand(px, pz); R.give('hatchet', 1); R.give('pickaxe', 1); P.build = null;
    B.aimAt(bi + 0.5, k0 + 0.5, bj + 0.5); const aimed = B.hit();
    const hp0 = tree.hp, wood0 = R.inv.wood || 0;
    P.sel = 1; P.cd = 0; R.primary(); R.step(2, 1 / 60);
    const woodGone = !blockAt(bi, k0, bj), treeHit = tree.hp !== hp0;
    // a stone block in the same place: the hatchet does not break it, the pickaxe does
    set(bi, k0, bj, 'stone', null); B.aimAt(bi + 0.5, k0 + 0.5, bj + 0.5);
    P.sel = 1; P.cd = 0; R.primary(); R.step(2, 1 / 60); const stoneAfterHatchet = !!blockAt(bi, k0, bj);
    P.sel = 2; P.cd = 0; R.primary(); R.step(2, 1 / 60); const stoneAfterPick = !!blockAt(bi, k0, bj);
    P.sel = 0;
    return { aimed, woodGone, treeHit, gotWood: (R.inv.wood || 0) - wood0, stoneAfterHatchet, stoneAfterPick };
  });
  assert.ok(!r.none, 'a tree to stand by');
  assert.ok(r.aimed && r.aimed.blk, 'the aim is on the block: ' + JSON.stringify(r.aimed));
  assert.equal(r.woodGone, true, 'the timber block is broken: ' + JSON.stringify(r));
  assert.equal(r.treeHit, false, 'the tree behind it is not struck');
  assert.ok(r.gotWood >= 1, 'its timber back in your pack');
  assert.equal(r.stoneAfterHatchet, true, 'a hatchet does not break stone');
  assert.equal(r.stoneAfterPick, false, 'a pickaxe breaks a stone block');
  assert.deepEqual(errors, []);
});
