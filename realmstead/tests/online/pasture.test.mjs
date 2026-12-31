// The farmhouse in online play (edits135). The host keeps every herd: a friend's farmhouse, the beasts a friend leads home,
// the young born and the paddock made bigger all happen on the host's page and reach the friend's with the building and
// the beasts. A friend leads a beast by asking the host (op 'lead') and enlarges a farmhouse of theirs so too (op 'penup').
// Run: python3 build.py, then  node --test --test-concurrency=1 realmstead/tests/online/pasture.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, chromium, ARGS, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid, sleep } from './harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let srv, browser, A, B, RB, PEN;
const uA = newUid(), uB = newUid();
const T = { timeout: 300000 };
const ev = (p, fn, arg) => p.evaluate(fn, arg);
const errs = p => p.errors.filter(e => !/WebSocket|ERR_CONNECTION|net::/.test(e));

// a player's page with a door to the game's own lets and functions (window.__E), as the play tests have
async function openDoor(url, { uid, name, path = '/' }) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, { uid, name });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    const headers = { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) }; delete headers['content-encoding']; delete headers['transfer-encoding'];   // (the world server gzips the page; this is its text)
    await route.fulfill({ response: resp, body, headers });
  });
  return openPlayer(browser, url, { context: ctx, path });
}
// (on the friend's page) the friend walks to (x, z) in steps of 4 m, half a second each, as a player would. led: [a beast, whose]: the friend looks
// back and waits while it is more than 14 m behind on the host's page: on a busy machine that page's clock runs at a third of the friend's
async function walkTo(p, to, led) {
  for (let k = 0; k < 40; k++) {
    const d = await ev(p, t => { const P = realmstead.player, dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz), s = Math.min(1, 4 / Math.max(d, 1e-6));
      P.x += dx * s; P.z += dz * s; P.y = realmstead.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; return d; }, to);
    if (d < 0.5) return; await sleep(500);
    if (led) await until(A, ([id, u]) => { const m = __E('mobs').find(m => m.id === id), a = realmstead.mp.avByUid(u); return !m || !m.led || !a || Math.hypot(m.x - a.x, m.z - a.z) < 14; }, { arg: led, timeout: 30000 });
  }
}

before(async () => {
  // (a page served through the test's door is not counted as this machine's own, and Chromium would keep it from the
  // world server on this machine: that check is off for this test)
  srv = await startServer(8803); browser = await chromium.launch({ args: [...ARGS, '--disable-features=LocalNetworkAccessChecks'] });
  A = await openDoor(srv.url, { uid: uA, name: 'Ann' });
  await playWithFriends(A); await inWorld(A);
  const W = await ev(A, () => new URLSearchParams(location.search).get('w'));
  B = await openDoor(srv.url, { uid: uB, name: 'Bea', path: '/?w=' + W });
  await playWithFriends(B); await inWorld(B);
  await until(A, u => !!realmstead.mp.avByUid(u), { arg: uB, timeout: 90000 });
  RB = await ev(B, () => { realmstead.forceRule(); return realmstead.player.fac; });
  await until(A, ([u, rb]) => { const F = realmstead.mp.facById[rb]; return !!F && F.ruler === u; }, { arg: [uB, RB], timeout: 60000 });
});
after(async () => { for (const p of [A, B]) await closePlayer(p); if (browser) await browser.close(); if (srv) srv.stop(); });

test("a friend's farmhouse reaches the friend; a sheep the friend leads follows them into the paddock and joins their herd on both pages", T, async () => {
  // level open ground 24 to 40 m from the friend, clear of every building and town, where the host builds the friend a farmhouse
  const at = await ev(B, () => {
    const R = realmstead, P = R.player, slope = __E('slopeAt'), towns = __E('CITIES'); let best = null;
    for (let k = 0; k < 400; k++) { const a = k * 2.399, d = 24 + (k % 9) * 2, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d;
      if (R.groundAt(x, z) < 1.5 || R.groundAt(x, z - 13) < 1.5 || R.structs.some(s => Math.hypot(s.x - x, s.z - z) < 26) || towns.some(c => Math.hypot(c.x - x, c.z - z) < c.R + 20)) continue;
      let w = 0; for (let i = 0; i < 16; i++) { const b = i / 16 * 6.283; for (const rr of [4, 8, 13]) w = Math.max(w, slope(x + Math.sin(b) * rr, z + Math.cos(b) * rr)); }
      if (!best || w < best.w) best = { x, z, w };
    }
    return best;
  });
  assert.ok(at && at.w < 0.6, 'open ground for a farmhouse: ' + JSON.stringify(at));
  PEN = await ev(A, ([u, rb, p]) => __E('buildFor')(u, rb, { type: 'pasture', x: p.x, z: p.z, face: 0 }).id, [uB, RB, at]);
  await until(B, id => { const s = realmstead.structById.get(id); return !!s && s.type === 'pasture' && !!s.group; }, { arg: PEN, timeout: 30000 });
  const b1 = await ev(B, ([id, rb]) => { const s = realmstead.structById.get(id);
    return { fac: s.fac === rb, lvl: s.lvl, R: __E('pastureR')(s), cap: __E('pastureCap')(s), herd: JSON.stringify(s.herd || {}) }; }, [PEN, RB]);
  assert.deepEqual(b1, { fac: true, lvl: 1, R: 6.5, cap: 8, herd: '{}' }, "the friend has their farmhouse, of the first size, its herd empty");
  // a sheep 4.8 m from the friend (made by the host, who keeps every beast), beyond the 4 m it shies at; the friend, a
  // little nearer if it has wandered, calls it, asking the host
  const sheep = await ev(A, u => { const a = realmstead.mp.avByUid(u); return __E('spawnAnimal')('sheep', a.x + 4.8, a.z).id; }, uB);
  await until(B, id => { const m = realmstead.mp.MP.pups.get(id); return !!m && !m.dead; }, { arg: sheep, timeout: 30000 });
  let led = null;
  for (let k = 0; k < 12 && !(led && led.offered); k++) {
    led = await ev(B, id => { const R = realmstead, P = R.player, m = R.mp.MP.pups.get(id); if (!m || m.dead) return { gone: true };
      const d = Math.hypot(m.x - P.x, m.z - P.z); if (d > 4.9) { const s = (d - 4.5) / d; P.x += (m.x - P.x) * s; P.z += (m.z - P.z) * s; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; }
      const a = __E('getActions')().find(a => /^Lead the sheep/.test(a.label)); if (!a || a.ok === false) return { offered: false, d: +d.toFixed(1) }; a.run(); return { offered: true, d: +d.toFixed(1) }; }, sheep);
    if (!led.offered) await sleep(300);
  }
  assert.equal(led.offered, true, 'near the sheep, before it shies, the friend is offered to lead it: ' + JSON.stringify(led));
  await until(A, ([id, u]) => { const m = __E('mobs').find(m => m.id === id); return !!m && m.led === u; }, { arg: [sheep, uB], timeout: 20000 });
  // (edits171) pressed again on the sheep that follows them, it stays where it is, on the host's page too; and once more, it follows
  const press = re => ev(B, ([id, src]) => { const R = realmstead, P = R.player, m = R.mp.MP.pups.get(id), d = Math.hypot(m.x - P.x, m.z - P.z); if (d > 4.4) { const s = (d - 3.4) / d; P.x += (m.x - P.x) * s; P.z += (m.z - P.z) * s; P.y = R.groundAt(P.x, P.z); P.vx = P.vz = P.vy = 0; } R.cam.yaw = Math.atan2(m.x - P.x, m.z - P.z);
    const a = __E('getActions')().find(a => new RegExp(src).test(a.label)); if (a && a.ok) a.run(); return !!(a && a.ok); }, [sheep, re]);
  const pressed = async re => { for (let k = 0; k < 20; k++) { if (await press(re)) return true; await sleep(300); } return false; };
  assert.ok(await pressed('^Let the sheep stay'), 'the friend can tell the sheep that follows them to stay');
  await until(A, id => { const m = __E('mobs').find(m => m.id === id); return !!m && !m.led; }, { arg: sheep, timeout: 20000 }); await sleep(1500);
  assert.equal(await ev(A, id => !!__E('mobs').find(m => m.id === id).led, sheep), false, "it stays let go on the host's page"); assert.equal(await ev(B, id => !!realmstead.mp.MP.pups.get(id).led, sheep), false, "and on the friend's");
  assert.ok(await pressed('^Lead the sheep'), 'and to follow again'); await until(A, ([id, u]) => { const m = __E('mobs').find(m => m.id === id); return !!m && m.led === u; }, { arg: [sheep, uB], timeout: 20000 });
  // the friend walks into the paddock; the sheep follows on the host's page and joins the friend's herd there
  await walkTo(B, { x: at.x, z: at.z }, [sheep, uB]);
  await until(A, id => { const s = realmstead.structById.get(id); return !!s.herd && s.herd.sheep === 1; }, { arg: PEN, timeout: 60000 }).catch(() => {});
  const a2 = await ev(A, ([id, sid]) => { const s = realmstead.structById.get(id), m = __E('mobs').find(m => m.id === sid);
    return { herd: JSON.stringify(s.herd || {}), pen: m ? m.pen : null, led: m ? !!m.led : null }; }, [PEN, sheep]);
  assert.deepEqual(a2, { herd: '{"sheep":1}', pen: PEN, led: false }, "on the host's page the sheep joins the friend's herd and stays in their paddock");
  await until(B, id => { const s = realmstead.structById.get(id); return !!s.herd && s.herd.sheep === 1; }, { arg: PEN, timeout: 30000 }).catch(() => {});
  const b2 = await ev(B, ([id, sid]) => { const s = realmstead.structById.get(id), m = realmstead.mp.MP.pups.get(sid);
    return { herd: JSON.stringify(s.herd || {}), pen: m ? m.pen : null, told: __E('notesList').some(n => /joins your herd/.test(n.text)) }; }, [PEN, sheep]);
  assert.deepEqual(b2, { herd: '{"sheep":1}', pen: PEN, told: true }, "the friend's page has the herd and the sheep penned, and the friend is told");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test('the friend enlarges their farmhouse at its door: the host makes it bigger, and both pages have the bigger paddock', T, async () => {
  assert.ok(PEN, 'the farmhouse of the first test');
  const door = await ev(B, id => __E('farmhouseDoor')(realmstead.structById.get(id)), PEN);
  await walkTo(B, door);
  const r = await ev(B, id => { const R = realmstead, s = R.structById.get(id), c = __E('pastureUpCost')(s), inv = __E('inv'), had = {};
    for (const k in c) { had[k] = inv[k] || 0; R.give(k, c[k]); }
    const a = __E('getActions')().find(a => /^Enlarge the farmhouse/.test(a.label)); if (!a) return { offered: false };
    a.run(); return { offered: true, ok: a.ok !== false, paid: Object.keys(c).every(k => (inv[k] || 0) === had[k]) }; }, PEN);
  assert.deepEqual(r, { offered: true, ok: true, paid: true }, 'at the door the friend is offered to enlarge it, and pays');
  await until(A, id => realmstead.structById.get(id).lvl === 2, { arg: PEN, timeout: 20000 }).catch(() => {});
  await until(B, id => realmstead.structById.get(id).lvl === 2, { arg: PEN, timeout: 20000 }).catch(() => {});
  const a = await ev(A, id => { const s = realmstead.structById.get(id); return { lvl: s.lvl, R: __E('pastureR')(s) }; }, PEN);
  const b = await ev(B, id => { const s = realmstead.structById.get(id); return { lvl: s.lvl, R: __E('pastureR')(s), cap: __E('pastureCap')(s), model: !!s.group, herd: JSON.stringify(s.herd || {}) }; }, PEN);
  assert.deepEqual(a, { lvl: 2, R: 8 }, "the host's farmhouse is of the second size");
  assert.deepEqual(b, { lvl: 2, R: 8, cap: 14, model: true, herd: '{"sheep":1}' }, "so is the friend's, rebuilt, with its herd");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});

test("young born on the host's page while the friend's herder works reach the friend's page, counted and shown in the paddock", T, async () => {
  assert.ok(PEN, 'the farmhouse of the first test');
  // a pair of pigs, and a herder of the friend's realm at work there (the host keeps the herd, and breeds it)
  const r = await ev(A, ([id, rb]) => { const s = realmstead.structById.get(id); s.herd = { sheep: 1, pig: 2 };
    const v = __E('spawnUnit')('villager', rb, s.x + 1, s.z + 1); s.workers = [v]; v.job = s;
    for (let i = 0; i < 25; i++) { v.working = true; __E('pastureTick')(); }
    return JSON.stringify(s.herd); }, [PEN, RB]);
  assert.equal(r, '{"sheep":1,"pig":3}', "on the host's page a pair of pigs has a third in a day of work");
  await until(B, id => { const s = realmstead.structById.get(id); return !!s.herd && s.herd.pig === 3; }, { arg: PEN, timeout: 30000 }).catch(() => {});
  // the friend stands in the paddock: the host shows the herd there, and the friend's page has the same beasts, penned
  await until(B, id => [...realmstead.mp.MP.pups.values()].filter(m => !m.dead && m.pen === id && m.kind === 'pig').length === 3, { arg: PEN, timeout: 30000 }).catch(() => {});
  const b = await ev(B, id => { const s = realmstead.structById.get(id), R = __E('pastureR')(s), pups = [...realmstead.mp.MP.pups.values()].filter(m => !m.dead && m.pen === id);
    return { herd: JSON.stringify(s.herd || {}), shown: pups.map(m => m.kind).sort().join(','), inside: pups.every(m => Math.hypot(m.x - s.x, m.z - s.z) < R + 0.5) }; }, PEN);
  assert.deepEqual(b, { herd: '{"sheep":1,"pig":3}', shown: 'pig,pig,pig,sheep', inside: true }, "the friend's page counts the young and has the herd in the paddock");
  assert.deepEqual(errs(A), []);
  assert.deepEqual(errs(B), []);
});
