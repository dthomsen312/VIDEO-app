// First person. The owner, playing on 20 December: "I also think that you should be able to scroll your wheel on your
// mouse into being first person, or you can zoom it out and view the character from a third person view, period. But I
// do want somebody to have the option to play the game in first person all the time."
// The wheel turned in past the closest view puts the camera in your eyes (your own figure hidden, as indoors); turned
// out, it is behind you again, and on out as before. In the pause menu, "First person: always" keeps you in your eyes
// whatever the wheel does, and is kept for the next visit. In your eyes you look up further than the camera behind you
// can (up to the sky), and back behind you the camera keeps its own limit.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/firstperson.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// the wheel turned n notches on the picture (in: dy < 0), then a moment of play (drawn: each frame is slow here)
const wheel = (dy, n) => page.evaluate(([dy, n]) => { const c = document.getElementById('game');
  for (let i = 0; i < n; i++) c.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true, cancelable: true })); __pump(14); }, [dy, n]);
// where the camera is from your eyes, the wheel's distance, whether your figure is drawn, and how far up the camera looks
const VIEW = () => { const R = realmstead, P = R.player, C = __E('camera'), d = new THREE.Vector3(); C.getWorldDirection(d);
  return { dist: +R.cam.dist.toFixed(2), eye: +Math.hypot(C.position.x - P.x, C.position.y - P.y - 1.82, C.position.z - P.z).toFixed(2),
    shown: !!(P.rig && P.rig.g.visible), up: +d.y.toFixed(3), pitch: +R.cam.pitch.toFixed(3), indoors: !!P.indoors }; };
const view = () => page.evaluate(VIEW);

async function start() {
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000);
  // out in the open, the way the camera came down at the start
  await page.evaluate(() => { const R = realmstead, P = R.player; R.INTRO.on = false; __pump(5); P.hp = 100; R.cam.pitch = 0.32; __pump(30); });
}

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await start();
});
after(async () => { await browser?.close(); });

test('the wheel turned in past the closest view puts the camera in your eyes; turned out, it is behind you again', { timeout: 300000 }, async () => {
  const was = await view();
  assert.equal(was.indoors, false, 'out in the open');
  assert.ok(was.eye > 2.5 && was.shown, 'behind you to begin with: ' + JSON.stringify(was));
  await page.evaluate(() => { realmstead.cam.dist = 3.8; __pump(24); });
  await wheel(-100, 1);
  const close = await view();
  assert.ok(close.dist <= 3.01 && close.eye > 1.2 && close.shown, 'at the closest, still behind you: ' + JSON.stringify(close));
  await wheel(-100, 1);
  const fp = await view();
  assert.ok(fp.eye < 0.3, 'one notch more: the camera in your eyes: ' + JSON.stringify(fp));
  assert.equal(fp.shown, false, 'your own figure hidden');
  await wheel(-100, 3);
  assert.ok((await view()).eye < 0.3, 'further in, still in your eyes');
  await wheel(100, 1);
  const out = await view();
  assert.ok(out.eye > 1.2 && out.shown && out.dist <= 3.01, 'one notch out: behind you, at the closest: ' + JSON.stringify(out));
  await wheel(100, 3);
  const far = await view();
  assert.ok(far.dist > 5 && far.eye > out.eye, 'and on out as before: ' + JSON.stringify(far));
  assert.deepEqual(errors, []);
});

test('"First person: always" in the pause menu keeps you in your eyes whatever the wheel does', { timeout: 300000 }, async () => {
  const label = () => page.evaluate(() => { const b = document.getElementById('fp-toggle'); return b ? b.textContent : null; });
  const l0 = await label();
  assert.ok(l0 && /First person/.test(l0) && !/always/.test(l0), 'a first person setting in the pause menu: ' + l0);
  await page.evaluate(() => { document.getElementById('fp-toggle').click(); __pump(24); });
  const l1 = await label();
  assert.match(l1, /always/, 'it says always: ' + l1);
  assert.equal(await page.evaluate(() => localStorage.getItem('realmstead.fp')), 'always', 'kept for the next visit');
  const on = await view();
  assert.ok(on.eye < 0.3 && !on.shown, 'in your eyes at once: ' + JSON.stringify(on));
  await wheel(100, 5);
  const still = await view();
  assert.ok(still.eye < 0.3 && !still.shown, 'the wheel turned out: still in your eyes: ' + JSON.stringify(still));
  assert.deepEqual(errors, []);
});

test('in your eyes you look up further than the camera behind you can; behind you, the camera keeps its own limit', { timeout: 300000 }, async () => {
  const look = dy => page.evaluate(dy => { __E('dragging=true'); document.getElementById('game').dispatchEvent(new MouseEvent('mousemove', { movementY: dy, bubbles: true })); __E('dragging=false'); __pump(30); }, dy);
  await look(-2000);
  const up = await view();
  assert.ok(up.eye < 0.3, 'in your eyes (always): ' + JSON.stringify(up));
  assert.ok(up.up > 0.7, 'you look up to the sky: ' + JSON.stringify(up));
  // back behind you (the setting off), the camera's own limit holds
  await page.evaluate(() => { document.getElementById('fp-toggle').click(); __pump(30); });
  const back = await view();
  assert.ok(back.eye > 1.2 && back.shown, 'behind you again: ' + JSON.stringify(back));
  assert.ok(back.pitch >= -0.2501, 'the camera behind you keeps its limit: ' + JSON.stringify(back));
  await look(-2000);
  assert.ok((await view()).pitch >= -0.2501, 'and the mouse cannot take it past it');
  assert.equal(await page.evaluate(() => localStorage.getItem('realmstead.fp')), 'wheel', 'the choice kept');
  assert.deepEqual(errors, []);
});

test('in your eyes whoever stands close before you is as solid as anybody; behind you, one who comes between you and the camera makes way', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const E = __E, R = realmstead, P = R.player, F = Object.keys(R.factions).find(f => f !== P.fac && !R.atWar(P.fac, f)), out = {};
    const m = R.spawnUnit('villager', F, P.x + 3, P.z, 'idle'); R.cam.pitch = 0.32; R.cam.yaw = 1.2; const x0 = P.x, z0 = P.z;
    // where they stand: n metres along the way you look, from the lens; drawn frames until they wear their figure and nothing changes
    const at = (n, k) => { for (let i = 0; i < k; i++) { const C = E('camera').position; Object.assign(P, { x: x0, z: z0, vx: 0, vz: 0, hp: 100 }); m.x = C.x + Math.sin(R.cam.yaw) * n; m.z = C.z + Math.cos(R.cam.yaw) * n; m.y = R.groundAt(m.x, m.z); m.moving = false; m.vx = m.vz = 0; m.face = m.faceS = R.cam.yaw + Math.PI; __pump(1); } const f = m.ppl; return { figure: !!f, solid: !!f && f.g.visible && f.mesh.visible && f.mesh.material.every(x => !x.transparent && x.opacity === 1), k: m.nearK === undefined ? 1 : +m.nearK.toFixed(2), lens: +Math.hypot(m.x - E('camera').position.x, m.z - E('camera').position.z).toFixed(2) }; };
    R.cam.dist = 6; R.cam.pitch = 0.02; at(1.1, 40); out.behind = at(1.1, 4); R.cam.pitch = 0.32;
    document.getElementById('fp-toggle').click(); at(1.6, 40); for (const n of [1.6, 1.2, 0.9]) out['eyes ' + n] = at(n, 6);
    document.getElementById('fp-toggle').click(); __pump(30); m.dead = true; R.scene.remove(m.rig.g); __pump(4); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.behind.figure && r.behind.k < 0.9, 'behind you, before the lens they fade: ' + JSON.stringify(r.behind));
  for (const n of ['1.6', '1.2', '0.9']) assert.ok(r['eyes ' + n].solid, 'in your eyes, ' + n + ' m off: ' + JSON.stringify(r['eyes ' + n]));
  assert.deepEqual(errors, []);
});

// (the owner, 29 December: "I want you to increase the field of vision period. Right now it feels a little bit small. Don't make it insane, but just frame it
// out a little bit more")
test('you see a little more than you did, behind you and in your eyes; "View" in the pause menu makes it wider or narrower', { timeout: 240000 }, async () => {
  const fov = () => page.evaluate(() => { __pump(40); return +__E('camera').fov.toFixed(2); }), more = (a, b) => Math.tan(a * Math.PI / 360) / Math.tan(b * Math.PI / 360), set = v => page.evaluate(v => { const e = document.getElementById('fov'); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } return !!e; }, v);
  const third = await fov(); await page.evaluate(() => document.getElementById('fp-toggle').click()); const eyes = await fov(); console.log('degrees up and down, behind you and in your eyes:', third, eyes);
  for (const [a, b] of [[third, 62], [eyes, 72]]) assert.ok(more(a, b) > 1.1 && more(a, b) < 1.22, 'a tenth to a fifth more each way: ' + a + ' against ' + b);
  assert.ok(await set(90), 'a slider in the pause menu'); const wide = await fov(); assert.ok(Math.abs(wide - 90) < 0.1, 'as wide as chosen, in your eyes: ' + wide); assert.equal(await page.evaluate(() => localStorage.getItem('realmstead.fov')), '90', 'kept for the next visit');
  await set(80); assert.ok(Math.abs(await fov() - eyes) < 0.1, 'and back'); await page.evaluate(() => document.getElementById('fp-toggle').click()); assert.ok(Math.abs(await fov() - third) < 0.1); assert.deepEqual(errors, []);
});

test('in a house your eyes stay in the room: a jump from the floor, from a table or upstairs ends at the ceiling, in a workshop’s wing at its roof', { timeout: 240000 }, async () => {
  // (the owner, 29 December: "when I jump on top of a table, I'm able to see through the roof and the ceiling, which I don't like")
  const r = await page.evaluate(() => { const nd = window.__noDraw; window.__noDraw = true; const R = realmstead, E = __E, P = R.player, U = [2.88, 5.68, 8.48, 11.28], H = R.cities.flatMap(c => c.houses.filter(h => h.kind === 'house')), out = [], T = {};
    const top = (h, lx, lz, k) => { const q = E('roofIn')(h); return q && k === (h.fl || 1) - 1 ? q.top + E('loftHead')(q, lx, lz) : U[k]; };   // (edits184: a top room is open to its roof)
    const pick = f => H.filter(f).slice(0, 3), at = (h, x, z) => { const c = Math.cos(h.ry), s = Math.sin(h.ry); return [h.x + x * c + z * s, h.z - x * s + z * c]; };
    const jump = (name, h, lx, lz, y, under) => { const [x, z] = at(h, lx, lz); Object.assign(P, { x, z, y: h.y + y, vx: 0, vy: 0, vz: 0, peakY: h.y + y, lpx: undefined, grounded: true, jumped: false, hp: 100, food: 100, sit: null }); for (const k in R.keys) R.keys[k] = false; __pump(50, 16.7); const y0 = P.y - h.y; let hi = -99, up = -99; R.keys.Space = true; for (let i = 0; i < 45; i++) { __pump(1, 16.7); if (i === 3) R.keys.Space = false; hi = Math.max(hi, R.camera.position.y - h.y); up = Math.max(up, P.y - h.y); } const q = T[name] || (T[name] = { n: 0, over: -99, rose: 0, from: 0 }); q.n++; q.over = +Math.max(q.over, hi - under).toFixed(2); q.rose = +Math.max(q.rose, up - y0).toFixed(2); q.from = +Math.max(q.from, y0).toFixed(2); };
    for (const h of pick(h => !(h.fl > 1) && !h.shop && !h.hall)) { const t = E('homeFurn')(h).find(p => p.k === 'table' || p.k === 'rtable'); jump('floor', h, 0, h.d / 2 - 1.5, 0.13, top(h, 0, h.d / 2 - 1.5, 0)); if (t) jump('table', h, t.x, t.z, 0.13 + t.s[1] + 0.02, top(h, t.x, t.z, 0)); }
    for (const h of pick(h => h.fl === 2 && !h.shop && !h.hall)) { jump('below', h, 0.4, h.d / 2 - 1.5, 0.13, U[0]); jump('upstairs', h, 0.6, h.d / 2 - 1.4, 3.02, top(h, 0.6, h.d / 2 - 1.4, 1)); }
    for (const h of pick(h => h.shop === 'tavern')) { const p = E('tavPlan')(h); jump('bar', h, (p.bar.x0 + p.bar.x1) / 2, p.bar.z1 - 0.3, 1.3, U[0]); }
    for (const h of pick(h => h.wing)) { const W = E('wingOf')(h), x = W.x0 + 1.3; jump('wing', h, x, W.z1 - 0.8, 0.02, E('wingY')(W, x) - 0.115); }
    window.__noDraw = nd; return T; });
  console.log(JSON.stringify(r));
  for (const k of ['floor', 'table', 'below', 'upstairs', 'bar', 'wing']) { assert.ok(r[k] && r[k].n, k + ' tried'); assert.ok(r[k].over < -0.12, k + ': the eyes stay under it: ' + JSON.stringify(r[k])); }
  assert.ok(r.table.from > 0.6, 'on the table: ' + r.table.from); assert.ok(r.floor.rose > 0.5, 'and still you jump: ' + r.floor.rose); assert.deepEqual(errors, []);
});

test('"always", chosen on a visit, holds on the next', { timeout: 240000 }, async () => {
  await page.evaluate(() => localStorage.setItem('realmstead.fp', 'always'));
  await start();
  const v = await view();
  assert.match(await page.evaluate(() => document.getElementById('fp-toggle').textContent), /always/);
  assert.ok(v.eye < 0.3 && !v.shown, 'in your eyes from the start: ' + JSON.stringify(v));
  await page.evaluate(() => localStorage.setItem('realmstead.fp', 'wheel'));
  assert.deepEqual(errors, []);
});
