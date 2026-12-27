// Soldiers who appear as someone comes near, made a few a frame (the owner, 20 December: "It's literally unplayable because it's
// so choppy and so laggy ... It needs to play smooth as possible"). An army marching within 170 m of a player is made in sight
// (`armyMaterialize`: up to 30 soldiers), a city's garrison as one comes within its reach and 130 m (`garrisonTick`: up to 22 at a
// walled city), a fire's guards within 110 m (up to 8), and each soldier is a whole jointed figure (`spawnUnit`, `pplRig`,
// `makeRig`): all of them were made in the one frame the army or the city came near.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/appear.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page, T1, F;
const errors = [];

// lights a torch for the player's realm at or near a point; the fire's id and place
const LIGHT = `(at) => { const R = realmstead, P = R.player, mine = () => R.towers.filter(t => t.fac === P.fac);
  for (const [dx, dz] of [[0, 0], [12, 0], [0, 12], [-12, 0], [0, -12], [24, 24], [-24, 24], [24, -24], [-24, -24], [40, 0], [0, 40], [-40, 0], [0, -40]]) {
    const x = at.x + dx, z = at.z + dz; if (R.groundAt(x, z) < 1.5) continue;
    P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.1; R.give('wood', 40);
    const n0 = mine().length;
    for (let a = 0; a < 16; a++) { R.cam.yaw = a * Math.PI / 8; P.build = 'torch'; R.tryPlace('torch'); if (mine().length > n0) { P.build = null; const t = mine().sort((a, b) => b.id - a.id)[0]; return { id: t.id, x: t.x, z: t.z }; } }
  }
  P.build = null; return null; }`;
// the way from a realm's capital to a fire, and a point that far out from the fire along it
const OUT = `([f, t1, far]) => { const R = realmstead, T = R.towers.find(t => t.id === t1), capF = R.towers.find(t => t.fac === f && t.isCapital);
  const ux = T.x - capF.x, uz = T.z - capF.z, L = Math.hypot(ux, uz); return { T: { x: T.x, z: T.z }, u: [ux / L, uz / L], from: { x: T.x - ux / L * far, z: T.z - uz / L * far } }; }`;
// the time spent making soldiers each frame, and where each was asked to stand: `spawnUnit` timed and noted
const WRAP = `() => { if (window.__sp) return; window.__sp = { ms: 0, made: [] };
  __E('spawnUnit=(f=>function(kind,fid,x,z,role,extra){ const t=performance.now(), m=f.apply(this,arguments); window.__sp.ms+=performance.now()-t; window.__sp.made.push({ x, z, role, slot: extra&&extra.slot, archer: !!(extra&&extra.archer), elite: !!(extra&&extra.elite), m }); return m; })(spawnUnit)'); }`;
// pumps frames one at a time until done() or n frames; the ms spent making soldiers in each frame that made any
const FRAMES = `(n, done) => { const per = []; let i = 0; for (; i < n; i++) { window.__sp.ms = 0; const k = window.__sp.made.length; __pump(1, 16.7);
  if (window.__sp.made.length > k) per.push({ i, ms: +window.__sp.ms.toFixed(2), n: window.__sp.made.length - k }); if (done()) break; } return { per, frames: i + 1 }; }`;
const stats = per => { const ms = per.map(p => p.ms).sort((a, b) => b - a); return { slowest: ms.slice(0, 4), median: ms.length ? ms[ms.length >> 1] : 0, making: per.length, first: per.length ? per[0].i : -1, last: per.length ? per[per.length - 1].i : -1 }; };

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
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
  await sleep(1000); await page.evaluate(() => { realmstead.INTRO && (realmstead.INTRO.on = false); __pump(5); __E('armWarm')(); });   // (what a soldier wears and carries, made behind the loading card in play; pictures are off here)
  const s = await page.evaluate(() => { realmstead.forceRule(); return { x: realmstead.spawn.x, z: realmstead.spawn.z }; });
  T1 = await page.evaluate(`(${LIGHT})(${JSON.stringify({ x: s.x + 110, z: s.z + 40 })})`);
  F = await page.evaluate(() => { const R = realmstead, P = R.player;
    const L = R.factions.filter(f => f.id !== P.fac && f.id !== 'outlaws' && !f.fallen && R.towers.some(t => t.fac === f.id && t.isCapital));
    for (const f of L) R.setWar(P.fac, f.id, false, true); return L[0] && L[0].id; });
  await page.evaluate(() => __pump(30, 33));
  await page.evaluate(`(${WRAP})()`);
});
after(async () => { if (browser) await browser.close(); });

test('the setting: a fire of your own and a realm with a capital', () => {
  assert.ok(T1, 'a fire lit');
  assert.ok(F, 'a realm with a capital: ' + F);
});

test('an army of 30 coming into sight is made a few a frame, its column laid out as made at once', { timeout: 240000 }, async () => {
  const o = await page.evaluate(`(${OUT})(${JSON.stringify([F, T1.id, 230])})`);
  await page.evaluate(([f, t1, o]) => { const R = realmstead, P = R.player, T = R.towers.find(t => t.id === t1);
    for (const a of R.armies) a.gone = true; __pump(20, 33);
    R.setWar(P.fac, f, true, true);
    P.x = T.x - o.u[0] * 700; P.z = T.z - o.u[1] * 700; P.y = R.groundAt(P.x, P.z) + 0.2; __pump(5, 33);
    const a = R.raiseArmy(f, o.from, T, 30, 6, { ram: 0, treb: 0 }); a.route = [[o.from.x, o.from.z], [T.x, T.z]]; a.idx = 1; a._rj = null;
    __pump(5, 33); window.__army = a;
    // where the column stands as it comes into sight: noted at the first making of it
    __E('armyMaterialize=(f=>function(a){ if(a===window.__army&&!window.__anchor){ const q=a.route[Math.min(a.idx+1,a.route.length-1)]; window.__anchor={ x:a.x, z:a.z, face:Math.atan2(q[0]-a.x,q[1]-a.z), want:Math.min(30,Math.ceil(a.n)) }; } return f.apply(this,arguments); })(armyMaterialize)');
    window.__anchor = null; window.__sp.made = [];
    P.x = T.x - o.u[0] * 110; P.z = T.z - o.u[1] * 110; P.y = R.groundAt(P.x, P.z) + 0.2; }, [F, T1.id, o]);
  const r = await page.evaluate(`(${FRAMES})(150, () => window.__army.vis.length >= 30)`);
  const out = await page.evaluate(() => { const a = window.__army, A = window.__anchor, mine = window.__sp.made.filter(s => s.role === 'army' && s.m.army === a);
    const off = A ? mine.map(s => { const row = Math.floor(s.slot / 5), col = s.slot % 5 - 2, p = __E('rotL')(A.x, A.z, A.face, col * 1.5, (Math.ceil(A.want / 5) - 1) * 0.8 - row * 1.6); return Math.hypot(p[0] - s.x, p[1] - s.z); }) : [];
    return { vis: a.vis.length, made: mine.length, slots: mine.map(s => s.slot).sort((x, y) => x - y), elite: mine.filter(s => s.elite).map(s => s.slot), archers: mine.filter(s => s.archer).map(s => s.slot).sort((x, y) => x - y), off: off.length ? Math.max(...off) : -1 }; });
  const st = stats(r.per);
  console.log(JSON.stringify({ ...st, ...out, frames: r.frames }));
  assert.equal(out.vis, 30, 'all 30 in sight');
  assert.deepEqual(out.slots, [...Array(30).keys()], 'each place in the column made once');
  assert.deepEqual(out.elite, [0], 'its captain at the head');
  assert.deepEqual(out.archers, [24, 25, 26, 27, 28, 29], 'its six archers in the rear ranks (the War Room\'s ranks: archers at the back, foot in front)');
  assert.ok(out.off >= 0 && out.off < 0.01, 'each set down where the column made at once would set it: ' + out.off);
  assert.ok(st.last - st.first <= 40, 'the whole army made within 40 frames of its first: ' + JSON.stringify(st));
  assert.ok(st.slowest[0] < 4, 'no frame spends 4 ms making soldiers: ' + JSON.stringify(st.slowest));
  assert.ok(st.median <= 2, 'about 2 ms a frame at most: the median frame making them ' + st.median + ' ms');
});

test('a walled city\'s garrison is made a few a frame as you come near, each at its post as made at once', { timeout: 240000 }, async () => {
  const c0 = await page.evaluate(() => { const R = realmstead, P = R.player, E = __E;
    const C = R.cities.filter(c => c.t && c.t.fac && c.t.fac !== P.fac && c.K && c.K.wallH && c.guardPosts && c.guardPosts.length && !R.factions.find(f => f.id === c.t.fac).fallen)
      .sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
    const c = C[0]; if (!c) return null; const F = R.factions.find(f => f.id === c.t.fac); F.garrison = 40;
    P.x = c.x + c.R + 600; P.z = c.z; P.y = R.groundAt(P.x, P.z) + 0.2; __pump(100, 16.7);
    window.__city = c; window.__sp.made = [];
    // just inside the reach it comes at: its walls' reach and 130 m
    const a = Math.atan2(P.z - c.z, P.x - c.x); P.x = c.x + Math.cos(a) * (c.R + 110); P.z = c.z + Math.sin(a) * (c.R + 110); P.y = R.groundAt(P.x, P.z) + 0.2;
    return { name: R.townName(c), R: c.R, posts: c.guardPosts.length, towers: c.wtowers.length, garr: c.garr ? c.garr.length : 0 }; });
  assert.ok(c0, 'a walled city of another realm');
  assert.equal(c0.garr, 0, 'no garrison while no one is near');
  const r = await page.evaluate(`(${FRAMES})(400, () => window.__city.garr && window.__city.garr.length >= 22)`);
  const out = await page.evaluate(() => { const c = window.__city, G = c.garr || [];
    const posts = []; for (const gp of c.guardPosts) posts.push([gp.x, gp.z]);
    for (const w of c.wtowers) { const L = Math.hypot(w.x - c.x, w.z - c.z) || 1, k = Math.min(0.9, w.r * 0.45); posts.push([w.x + (w.x - c.x) / L * k, w.z + (w.z - c.z) / L * k]); }
    if (c.court) for (let i = 0; i < 4; i++) posts.push([c.court.x + (i - 1.5) * 2.2, c.court.z + 2.5]);
    const off = G.map((m, i) => i < posts.length ? Math.hypot(m.post.x - posts[i][0], m.post.z - posts[i][1]) : 0);
    return { garr: G.length, off: off.length ? Math.max(...off) : -1, archers: G.filter(m => m.archer).length, towerPosts: Math.max(0, Math.min(G.length, c.guardPosts.length + c.wtowers.length) - c.guardPosts.length) }; });
  const st = stats(r.per);
  console.log(JSON.stringify({ ...c0, ...st, ...out, frames: r.frames }));
  assert.equal(out.garr, 22, 'the whole garrison of 22 made');
  assert.ok(out.off >= 0 && out.off < 0.01, 'each at its post, in the order made at once: ' + out.off);
  assert.equal(out.archers, out.towerPosts, 'an archer on each wall tower\'s post');
  assert.ok(st.last - st.first <= 40, 'the whole garrison made within 40 frames of its first: ' + JSON.stringify(st));
  assert.ok(st.slowest[0] < 4, 'no frame spends 4 ms making soldiers: ' + JSON.stringify(st.slowest));
  assert.ok(st.median <= 2, 'about 2 ms a frame at most: the median frame making them ' + st.median + ' ms');
});

test('a fire\'s guards are made a few a frame as you come near', { timeout: 240000 }, async () => {
  const t0 = await page.evaluate(() => { const R = realmstead, P = R.player;
    const L = R.towers.filter(t => t.fac && t.fac !== P.fac && !t.isCapital && !R.factions.find(f => f.id === t.fac).fallen && R.groundAt(t.x, t.z) > 1.5)
      .sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
    const t = L[0]; if (!t) return null; t.guard = 8;
    P.x = t.x + 400; P.z = t.z; P.y = R.groundAt(P.x, P.z) + 0.2; __pump(100, 16.7);
    window.__fire = t; window.__sp.made = [];
    P.x = t.x + 90; P.z = t.z; P.y = R.groundAt(P.x, P.z) + 0.2;
    return { id: t.id, gv: t.gv ? t.gv.length : 0 }; });
  assert.ok(t0, 'a fire of another realm');
  assert.equal(t0.gv, 0, 'no guards while no one is near');
  const r = await page.evaluate(`(${FRAMES})(400, () => window.__fire.gv && window.__fire.gv.length >= 8)`);
  const out = await page.evaluate(() => { const G = window.__fire.gv || []; return { gv: G.length, archers: G.map((m, i) => m.archer ? i : -1).filter(i => i >= 0) }; });
  const st = stats(r.per);
  console.log(JSON.stringify({ ...t0, ...st, ...out, frames: r.frames }));
  assert.equal(out.gv, 8, 'all eight guards made');
  assert.deepEqual(out.archers, [2, 5], 'every third an archer, as made at once');
  assert.ok(st.slowest[0] < 4, 'no frame spends 4 ms making soldiers: ' + JSON.stringify(st.slowest));
  assert.ok(st.median <= 2, 'about 2 ms a frame at most: the median frame making them ' + st.median + ' ms');
});

test('no page errors', () => { assert.deepEqual(errors, []); });
