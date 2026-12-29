// Another player walks smoothly on your screen (the owner, 20 December: "It's literally unplayable because it's so choppy
// and so laggy"). Where a friend is came in every 100 ms or so, was taken up only on a 100 ms timer (the newest kept, the
// rest dropped), and their figure ran after the newest place each frame, fast when far behind and slow when near: a lurch
// with every update. Now each place comes with the moment it was sent, and the figure is drawn where they were a little
// over one update ago, between the two places either side of that moment.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/motion.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, go, sleep } from './harness.mjs';

let srv, browser, A, B;
const uA = newUid(), uB = newUid();
const ev = (p, fn, arg) => p.evaluate(fn, arg);

before(async () => {
  srv = await startServer(8799); browser = await launch();
  A = await openPlayer(browser, srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openPlayer(browser, srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => { const a = realmstead.mp.avByUid(u); return a && a.alive && a.placed; }, { arg: uB, timeout: 90000 });
});
after(async () => { for (const p of [A, B]) { if (p) await ev(p, () => { clearInterval(window.__rt); clearInterval(window.__walk); }).catch(() => {}); await closePlayer(p); } if (browser) await browser.close(); if (srv) srv.stop(); });

test('a friend walking a steady line is drawn walking steadily, close behind where they are', { timeout: 300000 }, async () => {
  await A.auto.stop(); await B.auto.stop();
  // B's game stands still; its line sends a place every 100 ms along a straight line at 5 m/s (as a page that walks does)
  const start = await ev(B, () => { const P = realmstead.player; return { x: P.x, z: P.z, y: P.y }; });
  const T0 = await ev(B, () => performance.timeOrigin + performance.now());
  await go(B, s => { const t0 = s.T0 - performance.timeOrigin, room = realmstead.mp.MP.room;
    window.__walk = setInterval(() => { const t = performance.now(), x = s.x + 5 * (t - t0) / 1000;
      room.presence({ x: Math.round(x * 10) / 10, py: Math.round(s.y * 10) / 10, z: Math.round(s.z * 10) / 10, a: 1, ts: Math.round(t) }).catch(() => {}); }, 100); }, { ...start, T0 });
  // A plays in real time, a frame every 16 ms or so, noting where it draws B and when
  await go(A, u => { window.__seen = []; let last = performance.now();
    window.__rt = setInterval(() => { const t = performance.now(); __pump(1, Math.max(4, Math.min(50, t - last))); last = t;
      const a = realmstead.mp.avByUid(u); if (a) window.__seen.push([t, a.x, a.z, performance.timeOrigin + t]); }, 16); }, uB);
  await sleep(7000);
  await go(A, () => clearInterval(window.__rt)); await go(B, () => clearInterval(window.__walk));
  const seen = await ev(A, () => window.__seen);
  const startT = seen[0][0];
  // the middle 4.5 s: the speed it is drawn at, frame by frame
  const mid = seen.filter(s => s[0] > startT + 1500 && s[0] < startT + 6000), sp = [];
  for (let i = 1; i < mid.length; i++) { const dt = (mid[i][0] - mid[i - 1][0]) / 1000; if (dt > 0.004) sp.push(Math.hypot(mid[i][1] - mid[i - 1][1], mid[i][2] - mid[i - 1][2]) / dt); }
  const sorted = sp.slice().sort((a, b) => a - b), med = sorted[sorted.length >> 1];
  const off = sp.filter(v => Math.abs(v / 5 - 1) > 0.35).length / sp.length;
  const still = sp.filter(v => v < 1).length;
  // how far behind where they are it is drawn, in time: they walk 5 m/s along x from start.x at T0
  const lag = mid.map(m => (start.x + 5 * (m[3] - T0) / 1000 - m[1]) / 5).sort((a, b) => a - b), lagMed = lag[lag.length >> 1];
  const info = JSON.stringify({ lag: +lagMed.toFixed(3), frames: sp.length, med: +med.toFixed(2), p10: +sorted[Math.floor(sp.length * 0.1)].toFixed(2), p90: +sorted[Math.floor(sp.length * 0.9)].toFixed(2), off: +off.toFixed(3), still });
  console.log(info);
  assert.ok(sp.length > 100, 'A drew enough frames: ' + info);
  assert.ok(Math.abs(med - 5) < 0.6, 'drawn at the pace they walk: ' + info);
  assert.ok(lagMed > 0.05 && lagMed < 0.3, 'drawn close behind where they are, under 0.3 s: ' + info);
  assert.ok(off < 0.12, 'no more than one frame in eight drawn over a third faster or slower than they walk: ' + info);
});

test("the host's people and animals walking a steady line are drawn walking steadily on a friend's screen", { timeout: 300000 }, async () => {
  // both games play in real time; on the host one beast or villager near the guest is walked along a line at 3 m/s
  const rt = p => go(p, () => { let last = performance.now(); window.__rt = setInterval(() => { const t = performance.now(); if (window.__pre) window.__pre(t); __pump(1, Math.max(4, Math.min(50, t - last))); last = t; if (window.__post) window.__post(t); }, 16); });
  await rt(A); await rt(B);
  await sleep(3000);
  const id = await ev(B, () => { const P = realmstead.player; let best = null, bd = 1e9;
    for (const [id, m] of realmstead.mp.MP.pups) { if (m.dead || m.kind === 'dragon' || m.kind === 'fish' || m.kind === 'caravan' || m.kind === 'horse' || m.fsat || m.seat) continue;   // (nor whoever drives a wagon: they go where it goes)
      const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; best = id; } }
    return best; });
  assert.ok(id, 'the guest mirrors someone of the host\'s');
  await go(A, id => { const m = realmstead.mobs.find(m => m.id === id); const x0 = m.x, z0 = m.z, t0 = performance.now();
    window.__pre = t => { m.x = x0 + 3 * (t - t0) / 1000; m.z = z0; m.face = Math.PI / 2; m.moving = true; m.goal = null; }; }, id);
  await go(B, id => { window.__seen = []; window.__post = t => { const m = realmstead.mp.MP.pups.get(id); if (m && !m.dead) window.__seen.push([t, m.x, m.z, m.face]); }; }, id);
  await sleep(7000);
  await go(A, () => { clearInterval(window.__rt); window.__pre = null; }); await go(B, () => { clearInterval(window.__rt); window.__post = null; });
  const seen = await ev(B, () => window.__seen);
  assert.ok(seen.length > 100, 'the guest drew it: ' + seen.length);
  const startT = seen[0][0], mid = seen.filter(s => s[0] > startT + 1500 && s[0] < startT + 6000), sp = [];
  for (let i = 1; i < mid.length; i++) { const dt = (mid[i][0] - mid[i - 1][0]) / 1000; if (dt > 0.004) sp.push(Math.hypot(mid[i][1] - mid[i - 1][1], mid[i][2] - mid[i - 1][2]) / dt); }
  const sorted = sp.slice().sort((a, b) => a - b), med = sorted[sorted.length >> 1];
  const off = sp.filter(v => Math.abs(v / 3 - 1) > 0.35).length / sp.length;
  const who = await ev(A, id => { const m = realmstead.mobs.find(m => m.id === id); return m ? [m.kind, m.job || '', m.role || ''].join(' ') : 'gone'; }, id);
  const info = JSON.stringify({ id, who, frames: sp.length, med: +med.toFixed(2), p10: +sorted[Math.floor(sp.length * 0.1)].toFixed(2), p90: +sorted[Math.floor(sp.length * 0.9)].toFixed(2), off: +off.toFixed(3) });
  console.log(info);
  assert.ok(Math.abs(med - 3) < 0.45, 'drawn at the pace it walks: ' + info);
  assert.ok(off < 0.12, 'no more than one frame in eight drawn over a third faster or slower than it walks: ' + info);
});
