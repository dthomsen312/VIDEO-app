// The War Room online (edits139). A guest builds its War Room through the host (it needs a barracks and a Town Square of
// its realm, and a realm keeps one), plans a war there and sends it through the host (op 'warplan': send, go, back): the
// army forms at its War Room, its realm's pool on the host pays, and the realm it marches on sees it coming at peace (the
// war bar's gold border). The war begins as the army reaches the town's edge, on both pages; an army told to wait for the
// guest's word waits at its mark until the guest says go; a guest meets the host's army halfway; the host refuses what a
// guest may not do; and a waiting army waits on when the host leaves and the guest takes the world over.
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/warroom.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep, go } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, W;
const uA = newUid(), uB = newUid();
const T = { timeout: 120000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));
let RA, RB;          // the two realms: A's (the host's) and B's (the guest's)
let fireA;           // A's fire, the one B's armies march on
let HOME;            // where B stands between tests: dry ground 70 m from A (out of reach of each other's soldiers at war)
let SITE;            // where the host raises B's realm: its Town Square, barracks and War Room, and a mark on the way to fireA
let SQ;              // B's Town Square (a tier-3 fire the host raises for it)

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have: __get(name), the
// game's value of that name (undefined where the build has none), and __fn(name), its function of that name (or null)
async function openDoor(url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.addInitScript(() => {
    window.__get = n => { try { return typeof window.__E === 'function' ? window.__E(n) : undefined; } catch (e) { return undefined; } };
    window.__fn = n => { const f = window.__get(n); return typeof f === 'function' ? f : null; };
  });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];   // (the world server gzips the page; this is its text)
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}

before(async () => {
  // (a page served through the test's door is not counted as this machine's own, and Chromium would keep it from the
  // world server on this machine: that check is off for this test)
  srv = await startServer(8805); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await go(A, () => { document.getElementById('seed').value = '4242'; });   // (a fresh shared world is made from the seed box)
  await playWithFriends(A); await inWorld(A);
  W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  // both found a realm; the guest's arrives on the host, and its avatar wears it
  RA = await ev(A, () => { realmstead.forceRule(); return realmstead.player.fac; });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const m = realmstead.mp, F = m.facById[rb]; const a = [...m.MP.avatars.values()].find(a => a.uid === u); return F && F.ruler === u && a && a.fac === rb; }, { arg: [uB, RB], timeout: 60000 });
  // B stands on open ground near A (70 m off: at war, neither's soldiers reach the other)
  HOME = await ev(A, () => { const R = realmstead, P = R.player, slope = __E('slopeAt');
    for (let k = 0; k < 400; k++) { const a = k * 2.39996, r = 70 + (k % 5) * 4, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r;
      if (R.groundAt(x, z) >= 1 && slope(x, z) <= 0.35 && !R.cityOf(x, z, 20) && !R.structs.some(s => s.type !== 'vent' && Math.hypot(s.x - x, s.z - z) < 10)) return { x, z }; }
    return null; });
  assert.ok(HOME, 'dry open ground for B 70 m from A');
  await standAt(B, HOME);
  await until(A, ([u, h]) => { const a = realmstead.mp.avByUid(u); return !!a && Math.hypot(a.x - h.x, a.z - h.z) < 12; }, { arg: [uB, HOME], timeout: 30000 });
  // A relights the unlit fire nearest it (the host asks itself), fuelled to the brim so it burns all through the file
  const spot = await ev(A, () => ({ x: realmstead.player.x, z: realmstead.player.z }));
  fireA = await ev(A, s => { const t = realmstead.towers.filter(t => !t.fac).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0]; return t ? t.id : 0; }, spot);
  assert.ok(fireA, 'an unlit fire in this world');
  await go(A, id => realmstead.mp.hostReq({ op: 'relight', id }, realmstead.mp.MY_ID), fireA);
  await until(A, ([id, ra]) => realmstead.structById.get(id).fac === ra, { arg: [fireA, RA], timeout: 20000 });
  await go(A, id => { const t = realmstead.structById.get(id); t.fuel = realmstead.TIERS[t.tier].cap; }, fireA);
  await until(B, ([id, ra]) => { const t = realmstead.structById.get(id); return !!t && t.fac === ra; }, { arg: [fireA, RA], timeout: 30000 });
  // coin in both purses: neither realm's men go unpaid (and lay down their arms) while the file runs
  for (const p of [A, B]) await go(p, () => { __E('inv').coins = 500; });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

// a page's player stood at p on the ground (raised again first if it has fallen)
function standAt(page, p) {
  return go(page, p => { const R = realmstead, P = R.player; if (!P.alive) document.getElementById('respawn').click();
    P.x = p.x; P.z = p.z; P.y = R.groundAt(p.x, p.z) + 0.5; P.vx = P.vz = P.vy = 0; }, p);
}
// B back where it stands between tests, and the host has it there
async function homeB() {
  await standAt(B, HOME);
  await until(A, ([u, h]) => { const a = realmstead.mp.avByUid(u); return !!a && Math.hypot(a.x - h.x, a.z - h.z) < 12; }, { arg: [uB, HOME], timeout: 20000 }).catch(() => {});
}

// (on the host) where B's realm is raised: open, dry, gentle ground 320..610 m from A's fire, no fire within 220 m, out of
// both players' sight (an army there is reckoned, not walked by its soldiers), with room 20 m round it for its buildings,
// and a mark on dry land on the way to A's fire, well outside its reach, from which the town's edge is out of sight too
async function site() {
  if (SITE) return SITE;
  SITE = await ev(A, ([fa, home]) => {
    const R = realmstead, F = R.structById.get(fa), P = R.player, slope = __E('slopeAt'), owner = __E('ownerAt'), road = __E('onRoad'), reach = __E('armyReach')(F);
    const eyes = [[P.x, P.z], [home.x, home.z]], far = (x, z, d) => eyes.every(e => Math.hypot(e[0] - x, e[1] - z) > d);
    const open = (x, z) => R.groundAt(x, z) >= 1 && slope(x, z) <= 0.3 && !R.cityOf(x, z, 40) && !owner(x, z) && !road(x, z, 6) && !R.structs.some(s => s.type !== 'vent' && Math.hypot(s.x - x, s.z - z) < 16);
    for (let k = 0; k < 6000; k++) {
      const a = k * 2.39996, r = 320 + (k % 30) * 10, x = F.x + Math.sin(a) * r, z = F.z + Math.cos(a) * r;
      if (!far(x, z, 300) || !open(x, z) || R.towers.some(t => Math.hypot(t.x - x, t.z - z) < 220)) continue;
      const ux = (F.x - x) / r, uz = (F.z - z) / r;   // toward A's fire
      const room = { x: x + ux * 20, z: z + uz * 20 }, barracks = { x: x - ux * 20, z: z - uz * 20 }, other = { x: x - uz * 22, z: z + ux * 22 };
      if (![room, barracks, other].every(p => open(p.x, p.z))) continue;
      let mark = null;
      for (const f of [0.5, 0.4, 0.6, 0.3, 0.7]) { const mx = room.x + (F.x - room.x) * f, mz = room.z + (F.z - room.z) * f;
        if (R.groundAt(mx, mz) > 1 && slope(mx, mz) < 0.5 && Math.hypot(F.x - mx, F.z - mz) > reach + 100 && far(mx, mz, 260)) { mark = [Math.round(mx), Math.round(mz)]; break; } }
      if (!mark) continue;
      const L = Math.hypot(mark[0] - F.x, mark[1] - F.z), at = d => [F.x + (mark[0] - F.x) / L * d, F.z + (mark[1] - F.z) / L * d];
      if (!far(...at(reach + 40), 200) || !far(...at(reach - 5), 190)) continue;
      return { sq: { x, z }, room, barracks, other, mark };
    }
    return null;
  }, [fireA, HOME]);
  return SITE;
}
// (on the host) B's realm gets a barracks and a Town Square (a tier-3 fire), once; answers the Town Square's id
async function raise() {
  if (SQ) return SQ;
  const S = await site();
  assert.ok(S, "open ground for B's realm, out of the players' sight");
  SQ = await ev(A, ([f, u, s]) => {
    const R = realmstead, t = R.towers.find(t => t.fac === f && t.tier >= 3); if (t) return t.id;
    if (!R.structs.some(o => o.type === 'barracks' && o.fac === f)) R.mp.addStruct('barracks', s.barracks.x, s.barracks.z, { fac: f });
    return R.mp.addStruct('tower', s.sq.x, s.sq.z, { fac: f, tier: 3, noClear: true, owner: u }).id;
  }, [RB, uB, S]);
  return SQ;
}
// (on the host) a realm's War Room: its id, or 0
const roomOf = f => ev(A, f => { const s = realmstead.structs.find(s => s.type === 'warroom' && s.fac === f); return s ? s.id : 0; }, f);
// (on the host) B's War Room: the one B's request built in the first test, or else one the host builds as B's (buildFor), so a
// test can run alone; 0 where the build has no War Room
async function bRoom() {
  await raise();
  return (await roomOf(RB)) || ev(A, ([f, u, s]) => { const S = __get('STRUCT'), b = __fn('buildFor'); if (!S || !S.warroom || !b) return 0;
    b(u, f, { type: 'warroom', x: s.x, z: s.z, face: 0 }); const r = realmstead.structs.find(o => o.type === 'warroom' && o.fac === f); return r ? r.id : 0; }, [RB, uB, SITE.room]);
}
// (on the host) an army as plain values, or null once it is gone
const armyOn = (p, id) => ev(p, id => { const a = realmstead.armies.find(a => a.id === id && !a.gone); if (!a) return null;
  return { id: a.id, fac: a.fac, n: a.n, arch: a.arch, x: a.x, z: a.z, state: a.state, target: a.target, decl: a.decl == null ? null : a.decl, way: a.way == null ? null : a.way.length,
    hold: !!a.hold, staged: a.staged == null ? null : a.staged, meet: a.meet || 0, rjTo: a._rjTo || null, home: a.home || null, route: a.route ? a.route.length : null, idx: a.idx, searching: !!a._rj }; }, id);
// a realm's pool as a page has it, and the host's pool for a realm set
const poolOn = (p, f) => ev(p, f => { const t = realmstead.mp.troopsOf(f); return { army: Math.floor(t.army || 0), archers: Math.floor(t.archers || 0) }; }, f);
const setPool = (f, army, archers) => go(A, ([f, a, b]) => { realmstead.mp.facById[f].tp = { army: a, archers: b }; }, [f, army, archers]);
// (on the host) the two realms at peace or at war, quietly; and whether a page has them at war
const peace = () => go(A, ([a, b]) => realmstead.setWar(a, b, false, true), [RA, RB]);
const war = () => go(A, ([a, b]) => realmstead.setWar(a, b, true, true), [RA, RB]);
const atWarOn = p => ev(p, ([a, b]) => realmstead.mp.atWar(a, b), [RA, RB]);
// (on the host) every army of the two realms off the field, so each test begins with none out (a realm may have three out)
const clearArmies = () => go(A, fs => { for (const a of realmstead.armies) if (fs.includes(a.fac)) a.gone = true; }, [RA, RB]);
// B asks the host for a war plan (net.req adds B's realm); answers the id of the new army of B's realm on the host, or 0 when
// none comes within ms. The host's once-in-4-s limit on a guest's sends is put back first.
async function plan(d, ms = 10000) {
  const known = await ev(A, f => { realmstead.mp.facById[f]._wrT = 0; return realmstead.armies.map(a => a.id); }, RB);
  await go(B, d => realmstead.mp.net.req(Object.assign({ op: 'warplan' }, d)), d);
  return until(A, ([f, k]) => { const a = realmstead.armies.find(a => a.fac === f && !a.gone && !k.includes(a.id)); return a ? a.id : 0; }, { arg: [RB, known], timeout: ms }).catch(() => 0);
}
// (on the host) an army set down at p with its way walked there (any search for a way dropped); clear: its marks too
const setDown = (id, p, clear) => go(A, ([id, p, clear]) => { const a = realmstead.armies.find(a => a.id === id); if (!a) return;
  a.x = p[0]; a.z = p[1]; a.route = [[p[0], p[1]]]; a.idx = 1; a._rj = null; __E('ARMYJ').delete(a); if (clear) a.way = null; }, [id, p, !!clear]);
// dry ground about 12 m from (x, z), for B to stand by its army
const besideOn = (p, x, z) => ev(p, ([x, z]) => { const R = realmstead; let best = { x: x + 2, z, g: -1e9 };
  for (let k = 0; k < 8; k++) { const px = x + Math.cos(k * 0.785) * 12, pz = z + Math.sin(k * 0.785) * 12, g = R.groundAt(px, pz); if (g > 0.5 && g > best.g) best = { x: px, z: pz, g }; }
  return best; }, [x, z]);

test('a guest builds its War Room through the host: refused before a barracks and a Town Square, then once only', T, async () => {
  const S = await site();
  assert.ok(S, "open ground for B's realm, out of the players' sight");
  const rooms = () => ev(A, f => realmstead.structs.filter(s => s.type === 'warroom' && s.fac === f).map(s => s.id), RB);
  const ask = at => go(B, s => realmstead.mp.net.req({ op: 'build', type: 'warroom', x: s.x, z: s.z, face: 0 }), at);
  // asked before B's realm has a barracks or a Town Square: refused
  await ask(S.room);
  await sleep(3000);
  assert.deepEqual(await rooms(), [], 'no War Room for B before its realm has a barracks and a Town Square');
  // the host raises a barracks and a Town Square for B's realm, and B asks again
  await raise();
  await ask(S.room);
  await until(A, f => realmstead.structs.some(s => s.type === 'warroom' && s.fac === f), { arg: RB, timeout: 10000 }).catch(() => {});
  const built = await rooms();
  assert.equal(built.length, 1, "the host builds B's War Room once its realm has a barracks and a Town Square: " + JSON.stringify(built));
  const seen = await until(B, id => realmstead.structById.has(id), { arg: built[0], timeout: 20000 }).then(() => true, () => false);
  assert.ok(seen, "B's War Room is on B's page within 20 s");
  // asked once more, at another spot: still the one
  await ask(S.other);
  await sleep(3000);
  assert.deepEqual(await rooms(), built, 'still one War Room: a realm keeps one');
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("a guest plans through the host: its army marches at peace from its War Room, its pool pays, the realm it marches on sees it coming", T, async () => {
  const room = await bRoom();
  await clearArmies(); await peace(); await setPool(RB, 40, 8);
  await until(B, f => Math.floor(realmstead.mp.troopsOf(f).army || 0) === 40, { arg: RB, timeout: 20000 });
  const id = await plan({ act: 'send', room, to: fireA, way: [SITE.mark], f: 20, a: 6, w: 0 });
  assert.ok(id, "B's plan makes an army of its realm on the host within 10 s (B's War Room on the host: " + (room || 'none') + ')');
  const a = await ev(A, ([id, r]) => { const R = realmstead, a = R.armies.find(a => a.id === id), s = R.structById.get(r), w = R.armyWire(a); R.warBar();
    return { fac: a.fac, n: a.n, arch: a.arch, decl: a.decl == null ? null : a.decl, way: a.way ? a.way.length : null,
      from: s && a.home ? (mu => Math.round(Math.hypot(a.home.x - mu.x, a.home.z - mu.z) * 10) / 10)(R.wrMuster ? R.wrMuster(s) : window.__fn('wrMuster')(s)) : null, wire: w.length, flags: w[12],
      bar: !!document.querySelector('#warbar .wb.dl[data-army="' + id + '"]') }; }, [id, room]);
  assert.deepEqual({ fac: a.fac, n: a.n, arch: a.arch, decl: a.decl, way: a.way }, { fac: RB, n: 26, arch: 6, decl: RA, way: 1 },
    "on the host: B's army of 20 foot and 6 archers, its one mark to walk, carrying the war on A's realm");
  assert.ok(a.from !== null && a.from < 3, "it set out from B's War Room (from its muster before the door): " + a.from + ' m from it');
  assert.deepEqual(await poolOn(A, RB), { army: 14, archers: 2 }, "B's pool on the host paid for it");
  assert.equal(await atWarOn(A), false, 'no war yet');
  assert.equal(a.wire, 14, 'the host sends the army in 14 fields');
  assert.ok((a.flags | 0) & 2, 'its flags carry the war it will declare: ' + a.flags);
  assert.ok(a.bar, "A's war bar shows it coming, with the gold border (wb dl)");
  const mirrored = await until(B, ([id, ra]) => { const a = realmstead.armies.find(a => a.id === id); return !!a && a.decl === ra; }, { arg: [id, RA], timeout: 10000 }).then(() => true, () => false);
  assert.ok(mirrored, "on B's page the army carries the war on A's realm (decl)");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test('the war begins on arrival, on both pages', T, async () => {
  await peace();
  // B's army marching at peace on A's fire, from the test before (or sent now)
  let id = await ev(A, ([f, ra]) => { const a = realmstead.armies.find(a => a.fac === f && !a.gone && a.decl === ra); return a ? a.id : 0; }, [RB, RA]);
  if (!id) { const room = await bRoom(); await clearArmies(); await setPool(RB, 40, 8); id = await plan({ act: 'send', room, to: fireA, way: [SITE.mark], f: 20, a: 6, w: 0 }); }
  assert.ok(id, "B's army marches at peace on A's fire, carrying the war (decl)");
  // the town's edge (its reach + 40 m) and inside its reach (5 m in), on the army's last leg from its mark
  const pts = await ev(A, ([fa, m]) => { const F = realmstead.structById.get(fa), r = __E('armyReach')(F), d = Math.hypot(m[0] - F.x, m[1] - F.z), ux = (m[0] - F.x) / d, uz = (m[1] - F.z) / d;
    return { edge: [F.x + ux * (r + 40), F.z + uz * (r + 40)], wall: [F.x + ux * (r - 5), F.z + uz * (r - 5)] }; }, [fireA, SITE.mark]);
  const shown = { A: await ev(A, () => realmstead.WAR.shown.length), B: await ev(B, () => realmstead.WAR.shown.length) };
  // (A's fire well guarded meanwhile, so a siege cannot take it before the army is taken off the field)
  const g0 = await ev(A, id => { const t = realmstead.structById.get(id), g = t.guard || 0; t.guard = 200; return g; }, fireA);
  try {
    await setDown(id, pts.edge, true);
    const hostWar = await until(A, ([a, b]) => realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 5000 }).then(() => true, () => false);
    assert.ok(hostWar, "at the town's edge the war begins on the host within 5 s");
    const guestWar = await until(B, ([a, b]) => realmstead.mp.atWar(a, b), { arg: [RA, RB], timeout: 5000 }).then(() => true, () => false);
    assert.ok(guestWar, "and on B's page within 5 s");
    const cardA = await until(A, ([n, f]) => realmstead.WAR.shown.slice(n).some(e => e.fac === f), { arg: [shown.A, RB], timeout: 5000 }).then(() => true, () => false);
    const cardB = await until(B, ([n, f]) => realmstead.WAR.shown.slice(n).some(e => e.fac === f), { arg: [shown.B, RA], timeout: 5000 }).then(() => true, () => false);
    assert.deepEqual({ cardA, cardB }, { cardA: true, cardB: true }, 'the war card on both pages: B\'s realm on A\'s, A\'s on B\'s');
    await setDown(id, pts.wall, true);
    const siege = await until(A, id => { const a = realmstead.armies.find(a => a.id === id && !a.gone); return !!a && a.state === 'siege'; }, { arg: id, timeout: 5000 }).then(() => true, () => false);
    assert.ok(siege, 'inside its reach the army lays siege: ' + JSON.stringify(await armyOn(A, id)));
  } finally {
    await go(A, ([id, fa, g]) => { const a = realmstead.armies.find(a => a.id === id); if (a) a.gone = true; realmstead.structById.get(fa).guard = g; }, [id, fireA, g0]);
  }
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("a guest's word: its army waits at its mark until the guest says go", T, async () => {
  const room = await bRoom();
  await clearArmies(); await peace(); await setPool(RB, 40, 8);
  const M = SITE.mark;
  const id = await plan({ act: 'send', room, to: fireA, way: [M], f: 12, a: 3, w: 1 });
  assert.ok(id, "B's plan to wait for its word makes an army on the host within 10 s (B's War Room on the host: " + (room || 'none') + ')');
  try {
    await setDown(id, M);
    await sleep(5000);
    const h = await armyOn(A, id);
    assert.ok(h, 'the army is still in the field');
    assert.deepEqual({ hold: h.hold, staged: !!h.staged, state: h.state, war: await atWarOn(A) }, { hold: true, staged: true, state: 'march', war: false },
      'on the host, 5 s at its mark: it waits there (hold, staged), still marching, and no war');
    assert.ok(Math.hypot(h.x - M[0], h.z - M[1]) < 3, 'within 3 m of its mark: ' + JSON.stringify([h.x, h.z, M]));
    // B comes to its army, and gives the word by it
    await standAt(B, await besideOn(B, h.x, h.z));
    const ready = await until(B, id => { const a = realmstead.armies.find(a => a.id === id && !a.gone); return !!a && !!a.staged && realmstead.getActions().some(x => x.label === '⚔ Attack'); }, { arg: id, timeout: 15000 }).then(() => true, () => false);
    assert.ok(ready, "on B's page its army waits (staged), and E '⚔ Attack' is offered by it");
    const ran = await ev(B, () => { const x = realmstead.getActions().find(x => x.label === '⚔ Attack'); if (!x) return false; x.run(); return true; });
    assert.ok(ran, "B gives the word ('⚔ Attack')");
    const went = await until(A, ([id, fa, a, b]) => { const R = realmstead, m = R.armies.find(m => m.id === id && !m.gone), F = R.structById.get(fa);
      return !!m && !m.hold && !!m._rjTo && Math.hypot(m._rjTo[0] - F.x, m._rjTo[1] - F.z) < 1 && R.mp.atWar(a, b); }, { arg: [id, fireA, RA, RB], timeout: 5000 }).then(() => true, () => false);
    assert.ok(went, "within 5 s of the word, on the host: it waits no more, makes for A's fire, and the realms are at war: " + JSON.stringify({ army: await armyOn(A, id), war: await atWarOn(A) }));
    assert.deepEqual(errs(A), []);
    assert.deepEqual(errs(B), []);
  } finally { await clearArmies(); await homeB(); }
});

test("a guest meets the host's army halfway", T, async () => {
  const room = await bRoom();
  await clearArmies(); await war(); await setPool(RB, 40, 8);
  // the host's army of 30 marches on B's Town Square, set down 500 m out (out of everyone's sight) on a straight way in
  const X = await ev(A, ([ra, fa, sq, u]) => {
    const R = realmstead, F = R.structById.get(fa), S = R.structById.get(sq), P = R.player, av = R.mp.avByUid(u), base = Math.atan2(F.x - S.x, F.z - S.z);
    const out = (x, z, d) => [P, av].every(h => !h || Math.hypot(h.x - x, h.z - z) > d);
    let at = null;
    for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) { const x = S.x + Math.sin(base + t) * 500, z = S.z + Math.cos(base + t) * 500;
      if (out(x, z, 230) && out(x + (S.x - x) * 0.12, z + (S.z - z) * 0.12, 200)) { at = { x, z }; break; } }
    if (!at) return null;
    R.mp.troopsOf(ra).army = 40;
    const a = __E('marchFor')(ra, F, S, 30); if (!a) return null;
    a.x = at.x; a.z = at.z; a.route = [[at.x, at.z], [S.x, S.z]]; a.idx = 1; a._rj = null; __E('ARMYJ').delete(a);
    return { id: a.id, n: a.n };
  }, [RA, fireA, SQ, uB]);
  assert.ok(X && X.n === 30, "the host's army of 30 marches on B's Town Square from 500 m out: " + JSON.stringify(X));
  // the notes A's page shows, as they are shown
  await go(A, () => { window.__notesA = []; window.__note0 = __E('note');
    window.__noteRec = f => function (t, c, b) { const r = f(t, c, b); window.__notesA.push({ t: String(t), shown: document.getElementById('notes').textContent.includes(String(t)) }); return r; };
    __E('note=window.__noteRec(note)'); });
  try {
    const id = await plan({ act: 'send', room, meet: X.id, f: 16, a: 4 });
    assert.ok(id, "B's plan to meet the host's army makes an army on the host within 10 s (B's War Room on the host: " + (room || 'none') + ')');
    const m = await armyOn(A, id);
    assert.deepEqual({ meet: m.meet, target: m.target }, { meet: X.id, target: SQ }, "B's army goes to meet the host's, its target B's own Town Square");
    const off = await ev(A, ([sq, p]) => { const S = realmstead.structById.get(sq); return { d: p ? Math.hypot(p[0] - S.x, p[1] - S.z) : -1, reach: __E('armyReach')(S) }; }, [SQ, m.rjTo]);
    assert.ok(off.d > off.reach + 40, 'it makes for a point on the way of the host\'s army well out from its Town Square: ' + JSON.stringify(off));
    await sleep(5000);
    const later = await armyOn(A, id);
    assert.equal(later && later.state, 'march', 'not called home after 5 s (it marches on its own fire to meet the foe): ' + JSON.stringify(later));
    const name = await ev(A, f => realmstead.mp.facById[f].name, RB), text = '⚔ ' + name + ' marches out to meet your army.';
    const told = await until(A, t => window.__notesA.find(n => n.t === t), { arg: text, timeout: 5000 }).catch(() => null);
    assert.ok(told && told.shown, "A's page shows the note '" + text + "': " + JSON.stringify(await ev(A, () => window.__notesA)));
    assert.deepEqual(errs(A), []);
    assert.deepEqual(errs(B), []);
  } finally {
    await go(A, () => { if (window.__note0) __E('note=window.__note0'); });
  }
});

test('the host refuses what a guest may not do', T, async () => {
  const room = await bRoom();
  await clearArmies(); await peace(); await setPool(RB, 40, 8);
  // the host's own War Room, on open ground by its fire
  const roomA = await ev(A, ([ra, fa]) => {
    const R = realmstead, S = __get('STRUCT'), build = __fn('buildFor'); if (!S || !S.warroom || !build) return 0;
    const F = R.structById.get(fa), slope = __E('slopeAt'), road = __E('onRoad');
    for (let k = 0; k < 900; k++) { const a = k * 2.39996, r = 25 + (k % 20) * 3, x = F.x + Math.sin(a) * r, z = F.z + Math.cos(a) * r;
      if (R.groundAt(x, z) < 1 || slope(x, z) > 0.35 || R.cityOf(x, z, 20) || road(x, z, 5) || R.structs.some(s => s.type !== 'vent' && Math.hypot(s.x - x, s.z - z) < 14)) continue;
      build(R.mp.MY_ID, ra, { type: 'warroom', x, z, face: 0 }); const s = R.structs.find(o => o.type === 'warroom' && o.fac === ra); return s ? s.id : 0; }
    return 0;
  }, [RA, fireA]);
  assert.ok(roomA, 'the host builds a War Room for its own realm');
  const pool0 = await poolOn(A, RB);
  const good = { act: 'send', room, to: fireA, way: [SITE.mark], f: 10, a: 2, w: 0 };
  const refused = async (d, why) => { const id = await plan(d, 4000); assert.equal(id, 0, why + ': no new army of B\'s realm within 4 s'); };
  await refused({ ...good, room: roomA }, "(a) a plan sent from the host's War Room");
  await refused({ ...good, f: 999 }, '(b) more foot than its pool holds');
  await refused({ ...good, to: SQ }, '(c) a march on its own fire');
  await go(A, ([a, b]) => { realmstead.pacts[__E('relKey')(a, b)] = 1; }, [RA, RB]);
  try { await refused(good, '(d) a march on a realm it is allied to'); }
  finally { await go(A, ([a, b]) => { delete realmstead.pacts[__E('relKey')(a, b)]; }, [RA, RB]); }
  const seven = await ev(A, ([r, fa]) => { const R = realmstead, s = R.structById.get(r), F = R.structById.get(fa);
    return Array.from({ length: 7 }, (_, i) => [Math.round(s.x + (F.x - s.x) * (i + 1) / 9), Math.round(s.z + (F.z - s.z) * (i + 1) / 9)]); }, [room, fireA]);
  await refused({ ...good, way: seven }, '(e) a way of 7 marks');
  // (f) two good sends 1 s apart: the host takes the first only
  const known = await ev(A, f => { realmstead.mp.facById[f]._wrT = 0; return realmstead.armies.map(a => a.id); }, RB);
  await go(B, d => realmstead.mp.net.req(Object.assign({ op: 'warplan' }, d)), good);
  await sleep(1000);
  await go(B, d => realmstead.mp.net.req(Object.assign({ op: 'warplan' }, d)), good);
  await sleep(4000);
  const made = await ev(A, ([f, k]) => realmstead.armies.filter(a => a.fac === f && !a.gone && !k.includes(a.id)).map(a => a.id), [RB, known]);
  assert.equal(made.length, 1, '(f) two good sends 1 s apart make one army: ' + JSON.stringify(made));
  // (g) B calls home an army of the host's realm (one standing by A's fire, marching on B's Town Square at war): it marches on
  await war();
  const ra = await ev(A, ([ra, fa, sq]) => { const R = realmstead, a = R.raiseArmy(ra, R.structById.get(fa), R.structById.get(sq), 10); if (!a) return 0;
    a.route = [[a.x, a.z]]; a.idx = 1; a._rj = null; __E('ARMYJ').delete(a); return a.id; }, [RA, fireA, SQ]);
  assert.ok(ra, "an army of the host's realm in the field");
  await go(B, id => realmstead.mp.net.req({ op: 'warplan', act: 'back', id }), ra);
  await sleep(4000);
  const raNow = await armyOn(A, ra);
  assert.equal(raNow && raNow.state, 'march', "(g) an army of the host's realm is not B's to call home: " + JSON.stringify(raNow));
  assert.deepEqual(await poolOn(A, RB), { army: pool0.army - 12, archers: pool0.archers - 2 }, "B's pool paid for the one good send only (from " + JSON.stringify(pool0) + ')');
  await clearArmies(); await peace();
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

// (last: the host leaves)
test('a waiting army waits on after the host leaves', T, async () => {
  const room = await bRoom();
  await clearArmies(); await peace(); await setPool(RB, 40, 8);
  const M = SITE.mark;
  const id = await plan({ act: 'send', room, to: fireA, way: [M], f: 10, a: 2, w: 1 });
  assert.ok(id, "B's plan to wait for its word makes an army on the host within 10 s (B's War Room on the host: " + (room || 'none') + ')');
  await setDown(id, M);
  const waits = await until(A, id => { const a = realmstead.armies.find(a => a.id === id && !a.gone); return !!a && !!a.hold && !!a.staged; }, { arg: id, timeout: 10000 }).then(() => true, () => false);
  assert.ok(waits, 'on the host the army waits at its mark (hold, staged): ' + JSON.stringify(await armyOn(A, id)));
  const mirrored = await until(B, id => { const a = realmstead.armies.find(a => a.id === id && !a.gone); return !!a && !!a.hold && !!a.staged; }, { arg: id, timeout: 10000 }).then(() => true, () => false);
  assert.ok(mirrored, "B's page has it waiting (hold, staged) before the host goes");
  // the host goes; B takes the world over
  await closePlayer(A);
  const hosting = await until(B, () => realmstead.mp.net.isHost, { timeout: 40000 }).then(() => true, () => false);
  assert.ok(hosting, 'B hosts the world once A has gone');
  const s = await armyOn(B, id);
  assert.ok(s, 'the same army is in the field on B, now the host');
  assert.deepEqual({ hold: s.hold, staged: !!s.staged, state: s.state, route: s.route, standing: s.idx >= s.route, searching: s.searching },
    { hold: true, staged: true, state: 'march', route: 1, standing: true, searching: false },
    'on B, now the host, it waits on at its mark, given no way to walk to A\'s fire: ' + JSON.stringify(s));
  await sleep(5000);
  const s5 = await armyOn(B, id);
  assert.ok(s5 && Math.hypot(s5.x - s.x, s5.z - s.z) < 2, 'it stays where it waits for 5 s: ' + JSON.stringify([s, s5]));
  // B gives the word by it
  await standAt(B, await besideOn(B, s5.x, s5.z));
  const ran = await until(B, () => { const x = realmstead.getActions().find(x => x.label === '⚔ Attack'); if (!x) return false; x.run(); return true; }, { timeout: 10000 }).then(() => true, () => false);
  assert.ok(ran, "B, now the host, gives the word by its army ('⚔ Attack')");
  const went = await until(B, ([id, fa]) => { const R = realmstead, a = R.armies.find(a => a.id === id && !a.gone), F = R.structById.get(fa);
    return !!a && !!a._rjTo && Math.hypot(a._rjTo[0] - F.x, a._rjTo[1] - F.z) < 1; }, { arg: [id, fireA], timeout: 5000 }).then(() => true, () => false);
  assert.ok(went, "after B's word it makes for A's fire: " + JSON.stringify(await armyOn(B, id)));
  assert.deepEqual(errs(B), []);
});
