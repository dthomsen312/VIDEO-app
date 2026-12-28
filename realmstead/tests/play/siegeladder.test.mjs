// The siege ladder. The owner, 20 December: "Also, the siege ladder looks fucking terrible and it doesn't even work. I
// need you to fix that." Set against an enemy city's wall, the ladder stands on the ground and leans on the wall's top,
// as long as that wall is high. You climb it, at a climber's pace and facing the wall, over the top and down a rope
// on the inside; and back out the same way. Your soldiers following you climb it too. Beside it the wall is still a
// wall: nobody walks through it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/siegeladder.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, S;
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
  S = await page.evaluate(() => {
    const R = realmstead, P = R.player; R.INTRO.on = false; R.forceRule(); R.step(30, 1 / 30);
    const g = (x, z) => R.groundAt(x, z), cityOf = __E('cityOf');
    // a stretch of an enemy city's wall with level dry open ground a few steps out from it and in from it, away from
    // gates, towers and stairs
    let best = null;
    R.cities.forEach((c, ci) => {
      if (!c.K || !c.K.wallH || !c.t || !c.t.fac || c.t.fac === P.fac || c.t.fac === 'outlaws' || best) return;
      c.segs.forEach((sg, si) => {
        if (best || sg.broken || !sg.par || sg.ring === 'inner') return;
        const nx = Math.sin(sg.ry), nz = Math.cos(sg.ry), tx = Math.cos(sg.ry), tz = -Math.sin(sg.ry), at = (u, v) => [sg.x + nx * u + tx * v, sg.z + nz * u + tz * v];
        if (c.gates.some(q => Math.hypot(q.x - sg.x, q.z - sg.z) < 26) || c.wtowers.some(q => Math.hypot(q.x - sg.x, q.z - sg.z) < 7)) return;
        if ((c.ramps || []).some(q => Math.hypot(q.x - sg.x, q.z - sg.z) < q.hx + 8)) return;
        const gO = g(...at(4, 0)), gI = g(...at(-3.5, 0));
        if (sg.top - gO < c.K.wallH - 1.2 || sg.top - gO > c.K.wallH + 1.5 || sg.top - gI > c.K.wallH + 1.5) return;
        for (const u of [1.4, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, -1.6, -2.4, -3.2, -4, -4.8, -5.6, -6.4, -7.2]) for (const v of [-0.7, 0, 0.7]) {
          const p = at(u, v), h = g(...p); if (h < 0.5 || R.slopeAt(...p) > 0.35 || Math.abs(h - (u > 0 ? gO : gI)) > 0.9 || !R.navStep(p[0], p[1], h)) return; }
        best = { ci, si };
      });
    });
    if (!best) return null;
    const c = R.cities[best.ci], sg = c.segs[best.si], F = c.t.fac;
    R.setWar(P.fac, F, true, true);
    const nx = Math.sin(sg.ry), nz = Math.cos(sg.ry), tx = Math.cos(sg.ry), tz = -Math.sin(sg.ry);
    // set the ladder as a player does: stand before the wall with a ladder in hand, wood in the pack
    P.x = sg.x + nx * 3; P.z = sg.z + nz * 3; P.y = g(P.x, P.z); P.vx = P.vz = P.vy = 0; R.cam.yaw = Math.atan2(-nx, -nz); R.step(3, 1 / 60);
    R.give('wood', 30); P.build = 'ladder'; R.tryPlace('ladder'); P.build = null; R.step(3, 1 / 60);
    const L = R.structs.find(s => s.type === 'ladder' && s.fac === P.fac);
    if (!L) return { ci: best.ci, si: best.si, noLadder: true };
    // where the ladder stands on the wall: its point on the wall's line, and the wall's way out and along
    const v = (L.x - sg.x) * tx + (L.z - sg.z) * tz, wx = sg.x + tx * v, wz = sg.z + tz * v;
    window.__L = {
      c, sg, L, F, n: [nx, nz], t: [tx, tz], W: [wx, wz], top: sg.top,
      uv(x, z) { return [(x - wx) * nx + (z - wz) * nz, (x - wx) * tx + (z - wz) * tz]; },
      at(u, v) { return [wx + nx * u + tx * v, wz + nz * u + tz * v]; },
    };
    // falls that hurt, and everything that hurts you, counted
    window.__hurt = []; __E('hurtPlayer=(o=>function(d,c,info){ window.__hurt.push([+d||0,String(c||""),info&&info.kind||""]); return o.apply(this,arguments); })(hurtPlayer)');
    return { ci: best.ci, si: best.si, F, top: sg.top, wallH: c.K.wallH, kind: c.kind, W: [wx, wz], n: [nx, nz], gO: g(wx + nx * 4, wz + nz * 4), gI: g(wx - nx * 3.5, wz - nz * 3.5) };
  });
});
after(async () => { if (browser) await browser.close(); });

// walk with W held, facing (yaw), for up to secs of game time: where you went, frame by frame, in the wall's terms
const WALK = `(yaw, secs, stopAt) => { const R = realmstead, P = R.player, K = __E('keys'), Lw = window.__L, out = [];
  K.KeyW = true; let t = 0;
  while (t < secs) { R.cam.yaw = yaw; R.step(1, 1 / 60); t += 1 / 60;
    const [u, v] = Lw.uv(P.x, P.z); out.push([+t.toFixed(3), +u.toFixed(3), +v.toFixed(3), +P.y.toFixed(3), P.climbing ? 1 : 0, +(P.face || 0).toFixed(3), +R.groundAt(P.x, P.z).toFixed(3)]);
    if (stopAt && stopAt(u, P.y)) break; }
  K.KeyW = false; R.step(20, 1 / 60); return out; }`;
// a walk's path read for the ways a ladder can fail: through the wall below its top, a frame's leap, how long the climb took
const readPath = (p, top) => {
  let through = null, leap = 0, y0 = p[0][3], yMax = -1e9, tUp = null;
  for (let i = 0; i < p.length; i++) { const [t, u, , y] = p[i];
    if (Math.abs(u) < 0.9 && y < top - 0.2 && !through) through = { t, u, y };
    if (i) leap = Math.max(leap, Math.abs(y - p[i - 1][3]));
    if (y > yMax) yMax = y; if (tUp === null && y >= top - 0.05) tUp = t; }
  return { through, leap, y0, yMax, tUp };
};

test('the setting: an enemy city\'s wall with your ladder set against it', () => {
  assert.ok(S, 'a stretch of an enemy city wall with open ground on both sides');
  assert.ok(!S.noLadder, 'the ladder is set: ' + JSON.stringify(S));
});

// the ladder's drawn parts, read in the wall's terms: its feet, its top, where it meets the wall, its lean, the rope inside
const MEASURE = () => {
    const Lw = window.__L, R = realmstead, grp = Lw.L.group; grp.updateMatrixWorld(true);
    const P = [], V = new THREE.Vector3();
    grp.traverse(o => { if (!o.isMesh || !o.visible) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { V.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); const [u, v] = Lw.uv(V.x, V.z); P.push([u, v, V.y, V.x, V.z]); } });
    if (!P.length) return { none: true };
    let lo = 1e9, hi = -1e9; for (const p of P) { lo = Math.min(lo, p[2]); hi = Math.max(hi, p[2]); }
    // (the ladder itself stands outside the wall's middle line; a rope comes down inside)
    const O = P.filter(p => p[0] > 0.3), I = P.filter(p => p[0] < -0.9); lo = 1e9; hi = -1e9; for (const p of O) { lo = Math.min(lo, p[2]); hi = Math.max(hi, p[2]); }
    // the feet: the lowest points, each on the ground under it
    const feet = O.filter(p => p[2] < lo + 0.06), feetOff = Math.max(...feet.map(p => Math.abs(p[2] - R.groundAt(p[3], p[4]))));
    // where it meets the wall: its parts from half a metre under the breastwork's top up to it, nearest the wall
    const T = Lw.top, band = O.filter(p => p[2] > T + 0.6 && p[2] < T + 1.08), touchU = band.length ? Math.min(...band.map(p => p[0])) : null;
    const footU = Math.max(...feet.map(p => p[0])), topU = Math.min(...O.filter(p => p[2] > hi - 0.3).map(p => p[0]));
    const gI = R.groundAt(...Lw.at(-3, 0)), rope = I.length ? { hi: +Math.max(...I.map(p => p[2])).toFixed(2), lo: +Math.min(...I.map(p => p[2])).toFixed(2), gI: +gI.toFixed(2) } : null;
    return { lo: +lo.toFixed(2), hi: +hi.toFixed(2), top: +T.toFixed(2), feetOff: +feetOff.toFixed(3), touchU: touchU === null ? null : +touchU.toFixed(2),
      lean: +((footU - topU) / (hi - lo)).toFixed(3), n: P.length, rope };
};
test('the ladder stands on the ground and leans on the wall\'s top, as long as that wall is high', async () => {
  const r = await page.evaluate(MEASURE);
  assert.ok(!r.none, 'the ladder is drawn');
  assert.ok(r.feetOff < 0.15, 'its feet on the ground: ' + JSON.stringify(r));
  assert.ok(r.hi >= r.top + 1.1 && r.hi <= r.top + 2.2, 'it reaches over the breastwork\'s top, and no higher than a hand above: ' + JSON.stringify(r));
  assert.ok(r.touchU !== null && r.touchU >= 0.8 && r.touchU <= 1.1, 'it rests on the wall\'s outer face at the top, not in it nor short of it: ' + JSON.stringify(r));
  assert.ok(r.lean >= 0.18 && r.lean <= 0.45, 'it leans as a ladder does (about one out for three or four up): ' + JSON.stringify(r));
  assert.ok(r.rope && r.rope.hi >= r.top + 0.5 && r.rope.lo <= r.rope.gI + 0.6, 'a rope from the top of the inner rail down to the ground inside: ' + JSON.stringify(r));
});

test('you climb it facing the wall, at a climber\'s pace, up over the top and down a rope on the inside, unhurt', { timeout: 240000 }, async () => {
  const p = await page.evaluate(`(() => { const R = realmstead, P = R.player, Lw = window.__L, [x, z] = Lw.at(8, 0);
    P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; P.hp = 100; window.__hurt.length = 0; R.step(10, 1 / 60);
    return (${WALK})(Math.atan2(-Lw.n[0], -Lw.n[1]), 30, (u, y) => u < -2.6 && Math.abs(y - R.groundAt(P.x, P.z)) < 0.1); })()`);
  const top = S.top, r = readPath(p, top);
  const last = p[p.length - 1], hurt = await page.evaluate(() => window.__hurt);
  assert.ok(r.tUp !== null, 'up to the wall\'s top: highest ' + r.yMax.toFixed(2) + ' of ' + top.toFixed(2) + ', ended at u ' + last[1] + ' y ' + last[3]);
  assert.ok(!r.through, 'never through the wall below its top: ' + JSON.stringify(r.through));
  assert.ok(r.leap < 0.25, 'no leaps: at most ' + r.leap.toFixed(2) + ' m in a frame');
  // the climb itself: from a metre up to a metre below the top
  const a = p.find(q => q[3] > r.y0 + 1), b = p.find(q => q[3] > top - 1);
  const vUp = (b[3] - a[3]) / (b[0] - a[0]);
  assert.ok(vUp > 0.9 && vUp < 3.2, 'a climber\'s pace: ' + vUp.toFixed(2) + ' m/s');
  const mid = p.filter(q => q[1] > 0 && q[3] > r.y0 + 1 && q[3] < top - 1), rope = p.filter(q => q[1] < -1 && q[3] > last[3] + 1 && q[3] < top - 1);
  assert.ok(mid.length > 30 && mid.every(q => q[4] === 1), 'climbing all the way up: ' + mid.length + ' frames, ' + mid.filter(q => q[4] !== 1).length + ' not climbing');
  assert.ok(rope.length > 30 && rope.every(q => q[4] === 1), 'climbing down the rope: ' + rope.length + ' frames, ' + rope.filter(q => q[4] !== 1).length + ' not climbing');
  const offBy = (L, f) => Math.max(...L.map(q => Math.abs(Math.atan2(Math.sin(q[5] - f), Math.cos(q[5] - f)))));
  const off = offBy(mid, Math.atan2(-S.n[0], -S.n[1])), offR = offBy(rope, Math.atan2(S.n[0], S.n[1]));
  assert.ok(off < 0.35, 'facing the wall as you climb: off by ' + off.toFixed(2));
  assert.ok(offR < 0.35, 'facing the wall on the rope: off by ' + offR.toFixed(2));
  assert.ok(last[1] < -1.8 && Math.abs(last[3] - last[6]) < 0.15, 'down inside the wall, on the ground: ' + JSON.stringify(last));
  assert.ok(!hurt.some(h => h[2] === 'fall'), 'no fall hurts you: ' + JSON.stringify(hurt));
  // the way down inside: not a drop
  const down = p.filter(q => q[1] < -1.2 && q[3] > last[3] + 0.5);
  assert.ok(down.length > 30, 'let down by the rope, not dropped: ' + down.length + ' frames on the way down');
});

test('and back out the same way: up the rope, over, down the ladder to the ground outside', { timeout: 240000 }, async () => {
  const p = await page.evaluate(`(() => { const R = realmstead, P = R.player, Lw = window.__L, [x, z] = Lw.at(-7, 0);
    P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; P.hp = 100; window.__hurt.length = 0; R.step(10, 1 / 60);
    return (${WALK})(Math.atan2(Lw.n[0], Lw.n[1]), 30, (u, y) => u > 3.2 && Math.abs(y - R.groundAt(P.x, P.z)) < 0.1); })()`);
  const top = S.top, r = readPath(p, top), last = p[p.length - 1], hurt = await page.evaluate(() => window.__hurt);
  assert.ok(r.tUp !== null, 'up to the top from inside: highest ' + r.yMax.toFixed(2) + ' of ' + top.toFixed(2) + ', ended at u ' + last[1] + ' y ' + last[3]);
  assert.ok(!r.through, 'never through the wall below its top: ' + JSON.stringify(r.through));
  assert.ok(r.leap < 0.25, 'no leaps: at most ' + r.leap.toFixed(2) + ' m in a frame');
  assert.ok(last[1] > 2.5 && Math.abs(last[3] - last[6]) < 0.15, 'down outside, on the ground: ' + JSON.stringify(last));
  assert.ok(!hurt.some(h => h[2] === 'fall'), 'no fall hurts you: ' + JSON.stringify(hurt));
});

test('your soldiers following you climb it after you, over the wall and in', { timeout: 360000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, Lw = window.__L, C = R.colony, mine = () => R.mobs.filter(m => m.myTroop && !m.dead && m.kind === 'soldier');
    if (mine().length < 4) { C.army = Math.max(C.army || 0, 4); R.step(240, 1 / 30); }
    const T = mine().slice(0, 4); if (T.length < 4) return { few: T.length };
    // they stand with you before the ladder; you go in, and they follow
    T.forEach((m, i) => { const [x, z] = Lw.at(8 + (i >> 1) * 1.4, (i % 2 ? 1 : -1) * 1.2); m.x = x; m.z = z; m.y = R.groundAt(x, z); m.stuck = 0; m.nav = null; m.via = null; });
    const [ix, iz] = Lw.at(-6, 0); P.x = ix; P.z = iz; P.y = R.groundAt(ix, iz); P.vx = P.vz = P.vy = 0; P.face = Math.atan2(Lw.n[0], Lw.n[1]);
    R.issueOrder('follow', 'all');
    const track = T.map(() => ({ yMax: -1e9, through: null }));
    for (let k = 0; k < 2400; k++) { R.step(1, 1 / 40);
      T.forEach((m, i) => { const [u] = Lw.uv(m.x, m.z), tr = track[i]; tr.yMax = Math.max(tr.yMax, m.y);
        // (the wall's face lies 0.9 m out: jostled by the others at the ladder's foot one may lean a hand into it for a frame; through is past its middle)
        if (Math.abs(u) < 0.5 && m.y < Lw.top - 0.2 && !tr.through) tr.through = [+u.toFixed(2), +m.y.toFixed(2)]; });
      if (T.every(m => Lw.uv(m.x, m.z)[0] < -1.6 && Math.abs(m.y - R.groundAt(m.x, m.z)) < 0.3)) break; }
    return T.map((m, i) => { const [u, v] = Lw.uv(m.x, m.z); return { u: +u.toFixed(2), v: +v.toFixed(2), y: +m.y.toFixed(2), g: +R.groundAt(m.x, m.z).toFixed(2), yMax: +track[i].yMax.toFixed(2), through: track[i].through, dead: !!m.dead }; });
  });
  assert.ok(!r.few, 'four soldiers of your own: ' + JSON.stringify(r));
  const inside = r.filter(m => m.u < -1.6 && Math.abs(m.y - m.g) < 0.3);
  assert.ok(inside.length >= 3, 'at least three of four are in, on the ground: ' + JSON.stringify(r));
  for (const m of inside) assert.ok(m.yMax >= S.top - 0.05, 'each came in over the top: ' + JSON.stringify(m));
  for (const m of r) assert.ok(!m.through, 'nobody through the wall below its top: ' + JSON.stringify(m));
});

// (one who had run along the wall after an archer on it came back to the ladder from the side, was jostled past its foot, and pushed
// at the wall from under it for two minutes)
test('one of yours pushed in under it after their turn has come goes back to its foot, and over', { timeout: 360000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, Lw = window.__L, L = Lw.L.lad, out = [], T = R.mobs.filter(m => m.myTroop && !m.dead && m.kind === 'soldier').slice(0, 4), foot = Lw.uv(L.A[0], L.A[1])[0]; if (T.length < 3) return { few: T.length };
    // nobody of theirs near enough to draw them off
    for (const m of R.mobs) if (!m.dead && !m.myTroop && (m.kind === 'soldier' || m.kind === 'citizen') && Math.hypot(m.x - Lw.W[0], m.z - Lw.W[1]) < 90) { m.dead = true; m.hidden = true; }
    const [ix, iz] = Lw.at(-6, 0); P.x = ix; P.z = iz; P.y = R.groundAt(ix, iz); P.vx = P.vz = P.vy = 0; P.hp = 100;
    for (const [u, v] of [[3, 0.6], [1.4, 0], [foot - 1.2, -0.7]]) { const m = T[out.length], [x, z] = Lw.at(u, v); for (const o of T) if (o !== m) { const [a, b] = Lw.at(-7, (T.indexOf(o) - 1) * 1.5); o.x = a; o.z = b; o.y = R.groundAt(a, b); o.ladR = null; }
      m.x = x; m.z = z; m.y = R.groundAt(x, z); m.stuck = 0; m.nav = null; m.via = null; m.hp = 90; m.ladR = { L, from: 1, st: 1, t: __E('simT') + 120 }; L.q.length = 0; L.q.push(m); let k = 0, yMax = -1e9;
      for (; k < 1600; k++) { R.step(1, 1 / 40); yMax = Math.max(yMax, m.y); if (Lw.uv(m.x, m.z)[0] < -1.6 && Math.abs(m.y - R.groundAt(m.x, m.z)) < 0.3) break; }
      out.push({ from: [+u.toFixed(1), v], s: +(k / 40).toFixed(1), at: Lw.uv(m.x, m.z).map(q => +q.toFixed(2)), over: yMax > Lw.top - 0.05, dead: !!m.dead }); }
    return { out }; });
  console.log(JSON.stringify(r)); assert.ok(!r.few, 'three of your own: ' + r.few);
  for (const q of r.out) assert.ok(q.at[0] < -1.6 && q.over && q.s < 38, 'over the wall and in: ' + JSON.stringify(q));
});

test('beside the ladder the wall is still a wall: walking into it, you and your soldiers stay outside', { timeout: 180000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, Lw = window.__L, K = __E('keys');
    // you, a few steps along the wall from the ladder, walking straight at it
    const [x, z] = Lw.at(2.5, 3.2); P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; R.step(5, 1 / 60);
    K.KeyW = true; let minU = 9; for (let k = 0; k < 240; k++) { R.cam.yaw = Math.atan2(-Lw.n[0], -Lw.n[1]); R.step(1, 1 / 60); minU = Math.min(minU, Lw.uv(P.x, P.z)[0]); } K.KeyW = false; R.step(5, 1 / 60);
    // a soldier of yours told to walk to a point just inside, from beside the ladder
    // (it may go round by the ladder, over the top: never through the wall below it)
    const m = R.mobs.find(q => q.myTroop && !q.dead && q.kind === 'soldier'); let through = null, n = 0;
    if (m) { const [sx, sz] = Lw.at(2.5, -3.2), [gx, gz] = Lw.at(-2, -3.2); m.x = sx; m.z = sz; m.y = R.groundAt(sx, sz); m.nav = null; m.via = null; m.stuck = 0;
      const mm = __E('moveMob'), my = __E('mobY'); for (let k = 0; k < 400; k++) { mm(m, gx, gz, 2.6, 1 / 40); m.y = my(m); n++; const u = Lw.uv(m.x, m.z)[0];
        if (Math.abs(u) < 0.9 && m.y < Lw.top - 0.2 && !through) through = [+u.toFixed(2), +m.y.toFixed(2)]; } }
    return { minU: +minU.toFixed(2), through, n, has: !!m };
  });
  assert.ok(r.minU > 0.9, 'you stay outside the wall: came to u ' + r.minU);
  assert.ok(r.has && r.n > 0, 'a soldier of yours to try it');
  assert.ok(!r.through, 'the soldier never goes through the wall below its top: ' + JSON.stringify(r.through));
});

// (last but one: it loads the world again)
test('saved and loaded, the ladder stands where it stood, on its own stretch of wall, and still takes you up', { timeout: 300000 }, async () => {
  const r0 = await page.evaluate(({ ci, si }) => {
    const R = realmstead, P = R.player, Lw = window.__L; R.saveGame('auto');
    R.loadGame(JSON.parse(localStorage.getItem('realmstead.auto'))); R.step(10, 1 / 60);
    const c = R.cities[ci], sg = c && c.segs[si], L = R.structs.find(s => s.type === 'ladder' && s.fac === P.fac), LADS = __E('LADS');
    if (L) { Lw.c = c; Lw.sg = sg; Lw.L = L; }
    return { has: !!L, seg: L ? L.seg : null, lads: LADS.length, ofCity: LADS.length === 1 && LADS[0].c === c, live: LADS.length === 1 && LADS[0].live, mark: !!(sg && sg.ladder) };
  }, { ci: S.ci, si: S.si });
  assert.ok(r0.has, 'the ladder is there after the load');
  assert.deepEqual(r0.seg, [S.ci, S.si], 'on the same stretch of wall');
  assert.ok(r0.lads === 1 && r0.ofCity && r0.live && r0.mark, 'one way over, on that city\'s wall (none left from before the load): ' + JSON.stringify(r0));
  const m = await page.evaluate(MEASURE);
  assert.ok(!m.none && m.feetOff < 0.15 && m.hi >= m.top + 1.1 && m.hi <= m.top + 2.2 && m.touchU >= 0.8 && m.touchU <= 1.1, 'drawn as before, against the wall: ' + JSON.stringify(m));
  const p = await page.evaluate(`(() => { const R = realmstead, P = R.player, Lw = window.__L, [x, z] = Lw.at(8, 0);
    P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; P.hp = 100; R.step(10, 1 / 60);
    return (${WALK})(Math.atan2(-Lw.n[0], -Lw.n[1]), 30, (u, y) => y >= Lw.top - 0.05); })()`);
  const r = readPath(p, S.top);
  assert.ok(r.yMax >= S.top - 0.05 && !r.through, 'it takes you up to the top: ' + JSON.stringify(r));
});

test('no errors', () => { assert.deepEqual(errors, []); });
