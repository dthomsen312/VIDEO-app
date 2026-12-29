// Windows you can see through, both ways (edits157, parts/windows.js). The owner, 27 December: "I want you to also make sure that the windows are
// see-through so that you have a higher chance of people seeing you when you're stealing things in the houses." Every pane was a flat grey-blue
// board; from inside, a painted sky and land. Now near panes are leaded glass: from the street you see the room, what stands in it and who is
// there, from the room the street; and so does whoever stands on the other side.
// Run: serve a build, then URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/windows.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify;
let browser, page; const errors = [];

// on the page, as __V: homes with a front window (`home`), you standing at a point of a home's own frame looking somewhere (`stand`), one straight
// picture (`shot`), how much of it shows the bright ball put at a point of the home's frame (`ball`; looked at through one of the window's quarters, not at its bars)
const HELP = `(() => { const R = realmstead, E = __E, rd = R.renderer, V = {}, wait = ms => new Promise(r => setTimeout(r, ms));
  V.at = (h, lx, lz) => { const c = Math.cos(h.ry || 0), s = Math.sin(h.ry || 0); return [h.x + lx * c + lz * s, h.z - lx * s + lz * c]; };
  V.homes = f => { const o = []; for (const c of R.cities) if (!c.bare) for (const h of c.houses) { if (h.kind !== 'house' || h.shop || h.hall) continue; const w = E('homeWins')(h).front.find(q => !q.door && !q.shop); if (w && (!f || f(h, c, w))) o.push({ h, c, w }); } return o; };
  V.p = null; V.pin = () => { const P = R.player, a = V.p; if (!a) return; Object.assign(P, { x: a.x, z: a.z, y: a.y, vx: 0, vy: 0, vz: 0, hp: 100, food: 85, peakY: a.y, lpx: undefined, face: a.yaw }); R.cam.yaw = a.yaw; R.cam.pitch = a.pitch + 0.35; };
  V.run = async n => { for (let i = 0; i < n; i++) { V.pin(); __pump(1, 16.7); if (i % 10 === 9) await wait(5); } V.pin(); };
  // stand at (lx,lz) of the home's frame, looking at the point (tx,ty,tz) of it; fy: the floor under you over the home's foot (undefined: the ground there)
  V.stand = async (h, lx, lz, tx, ty, tz, fy, n) => { const [x, z] = V.at(h, lx, lz), [a, b] = V.at(h, tx, tz), y = fy === undefined ? R.floorAt(x, h.y + 1, z) + 0.02 : h.y + fy, d = Math.hypot(a - x, b - z); V.p = { x, z, y, yaw: Math.atan2(a - x, b - z), pitch: Math.atan2(y + 1.82 - (h.y + ty), d) - 0 }; E('CAMV').always = true; R.cam.dist = 0.01; await V.run(n || 90); };
  V.shot = () => { rd.shadowMap.needsUpdate = false; rd.setRenderTarget(null); rd.render(R.scene, R.camera); const gl = rd.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return { w, h, px }; };
  V.ball = (h, lx, ly, lz, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshBasicMaterial({ color: 0xff00ff, fog: false })), [x, z] = V.at(h, lx, lz); m.position.set(x, h.y + ly, z); R.scene.add(m); window.__noDraw = false; const S = V.shot(); m.material.depthTest = false; m.renderOrder = 1e6; const O = V.shot(); R.scene.remove(m); window.__noDraw = true;
    const n = S => { let k = 0; for (let i = 0; i < S.px.length; i += 4) if (S.px[i] > 120 && S.px[i + 2] > 120 && S.px[i + 1] < 0.72 * Math.min(S.px[i], S.px[i + 2])) k++; return k; }; const a = n(S), b = n(O); return { seen: a, of: b, share: +(a / Math.max(1, b)).toFixed(3) }; };
  return V; })()`;

before(async () => {
  browser = await launch(); const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } }); await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the game's own lets and functions, inside its block: a door to them for the test)
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => { const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);'); body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at); await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } }); });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(500); } await sleep(1000);
  await page.evaluate(async HELP => { const R = realmstead, P = R.player; __pump(5); R.INTRO.on = false; window.__V = (0, eval)(HELP); R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0;
    const c = [...R.cities].filter(c => c.houses.length > 12).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; window.__c = c; Object.assign(P, { x: c.x + 6, z: c.z + 6, y: R.groundAt(c.x + 6, c.z + 6) + 0.1, peakY: 1e3, lpx: undefined }); __V.p = { x: P.x, z: P.z, y: P.y, yaw: 0, pitch: 0 }; await __V.run(260);
    for (const m of R.mobs) if (m.kind === 'citizen' || m.kind === 'villager' || m.kind === 'soldier') { m.dead = true; R.scene.remove(m.rig.g); } window.__noDraw = false; __E('prewarm')(); window.__noDraw = true;
    // the homes to look into: a front window with open ground before it
    window.__H = __V.homes((h, c, w) => { if (c !== __c) return false; for (const d of [1.2, 2.5, 4]) { const [x, z] = __V.at(h, w.c, h.d / 2 + d); if (__E('cityColsAt')(x, z) && __E('cityColsAt')(x, z).some(k => __E('colHit')(k, x, z, 0.45)) || Math.abs(R.floorAt(x, h.y + 1, z) - h.y) > 0.8) return false; } return true; }); }, HELP);
}, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

test('from the street you see into a home through its window', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const o = []; for (const { h, w } of __H.slice(0, 4)) { const my = w.b + (w.t - w.b) * 0.76, qx = w.c + w.w * 0.26; await __V.stand(h, qx, h.d / 2 + 2.6, qx, my, h.d / 2 - 0.9); const near = __V.ball(h, qx, my, h.d / 2 - 0.9, 0.14), wall = __V.ball(h, w.c + (w.c > 0 ? 1 : -1) * (w.w / 2 + 0.75), my, h.d / 2 - 0.9, 0.14); o.push({ near, wall }); } return { homes: __H.length, o }; });
  console.log(J(r)); assert.ok(r.homes >= 3 && r.o.length >= 3, 'homes to look into: ' + J(r)); for (const q of r.o) { assert.ok(q.near.of > 60 && q.near.share > 0.6, 'what is in the room is seen through the glass: ' + J(q)); assert.ok(q.wall.share < 0.35, 'and not through the wall beside it: ' + J(q)); }
});

test('from inside you see the street, not a painted one', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const o = []; for (const { h, w } of __H.slice(0, 4)) { const my = w.b + (w.t - w.b) * 0.76, qx = w.c + w.w * 0.26; await __V.stand(h, qx, h.d / 2 - 1.5, qx, my, h.d / 2 + 2.5, 0.13); o.push({ mine: realmstead.player.inHouse === h, ...__V.ball(h, qx, my, h.d / 2 + 2.5, 0.2) }); } return o; });
  console.log(J(r)); assert.ok(r.length >= 3, 'homes to look out of'); for (const q of r) { assert.ok(q.mine, 'in the home'); assert.ok(q.of > 60 && q.share > 0.6, 'what stands in the street is seen from the room: ' + J(q)); }
});

test('there is glass in them: leads between small panes, the sky faintly in it, more of it aslant', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const { h, w } = __H.find(q => q.h.fl === 1) || __H[0], my = (w.b + w.t) / 2, o = {}, G = () => { const m = __E("typeof WINS!=='undefined'&&WINS.mesh"); return m ? [m] : []; };
    for (const [k, x, z] of [['ahead', w.c, h.d / 2 + 1.6], ['aslant', w.c + (w.c > 0 ? -2.2 : 2.2), h.d / 2 + 1.3]]) { await __V.stand(h, x, z, w.c, my, h.d / 2 - 0.14); const L = G().filter(m => m.visible); window.__noDraw = false; const A = __V.shot(); for (const m of L) m.visible = false; const B = __V.shot(); for (const m of L) m.visible = true; window.__noDraw = true; let n = 0, d = 0, dark = 0, light = 0; for (let i = 0; i < A.px.length; i += 4) { const e = (A.px[i] + A.px[i + 1] + A.px[i + 2] - B.px[i] - B.px[i + 1] - B.px[i + 2]) / 3; if (Math.abs(e) < 2) continue; n++; d += Math.abs(e); if (e < -14) dark++; if (e > 2) light += e; } o[k] = { meshes: L.length, n, mean: +(d / n).toFixed(1), dark: +(dark / n).toFixed(3), light: +(light / n).toFixed(1) }; } return o; });
  console.log(J(r)); assert.ok(r.ahead.meshes >= 1 && r.ahead.n > 2000, 'glass drawn: ' + J(r)); assert.ok(r.aslant.n > 800, 'and seen from the side: ' + J(r)); assert.ok(r.ahead.mean < 45, 'a thing to see through: ' + J(r)); assert.ok(r.ahead.dark > 0.02 && r.ahead.dark < 0.6, 'leads across it: ' + J(r)); assert.ok(r.aslant.light > r.ahead.light * 1.3, 'more of the sky in it from the side: ' + J(r));
});

test('what a room holds is drawn when you look in at the window, and only what you could see', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const E = __E, o = []; for (const { h, w } of __H.slice(0, 4)) { const my = (w.b + w.t) / 2, F = E('FURN'), all = E('homeFurn')(h).filter(p => p.L === 0), mine = () => { const S = new Set(all); let n = 0; for (const k of F.ids) for (const p of F.q[k]) if (S.has(p)) n++; return n; }; await __V.stand(h, w.c, h.d / 2 + 1.4, w.c, my, 0); const near = mine(); await __V.stand(h, w.c, h.d / 2 + 26, w.c, my, 0); o.push({ all: all.length, near, far: mine() }); } return o; });
  console.log(J(r)); assert.ok(r.length >= 3, 'homes to look into'); for (const q of r) { assert.ok(q.near >= 3, 'its furniture is there: ' + J(q)); assert.equal(q.far, 0, 'and from down the street none of it is drawn: ' + J(q)); } assert.ok(r.some(q => q.near < q.all), 'what the walls hide is left out: ' + J(r));
});

test('a room you look into is dimmer than the street by day, and warm with light at night where someone is home', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, o = { day: [], lit: [], dark: [] }, W = E("typeof WINS!=='undefined'?WINS:{dim:{value:1}}"), winLit = E("typeof winLit==='function'?winLit:()=>false"), lum = S => { const { w, h, px } = S; let s = 0, n = 0, red = 0, blue = 0; for (let y = (h * 0.46) | 0; y < h * 0.54; y++) for (let x = (w * 0.47) | 0; x < w * 0.53; x++) { const i = (y * w + x) * 4; s += px[i] * 0.28 + px[i + 1] * 0.62 + px[i + 2] * 0.1; red += px[i]; blue += px[i + 2]; n++; } return [s / n, red / Math.max(1, blue)]; };
    const look = async ({ h, w }) => { const my = w.b + (w.t - w.b) * 0.76, qx = w.c + w.w * 0.26; await __V.stand(h, qx, h.d / 2 + 1.5, qx, my, h.d / 2 - 0.14, undefined, 70); window.__noDraw = false; R.renderer.shadowMap.needsUpdate = true; R.renderFrame(1 / 60, 0); const a = lum(__V.shot()); W.dim.value = 0; const b = lum(__V.shot()); W.dim.value = 1; window.__noDraw = true; return { in: a, open: b, lit: winLit(h) }; };
    const at = t => { R.setTime(Math.floor(R.time) + t); R.weather.until = R.time + 1; }; at(0.25); for (const q of __H.slice(0, 3)) o.day.push(await look(q)); at(0.75); const L = __H.filter(q => winLit(q.h)), D = __H.filter(q => !winLit(q.h)); for (const q of L.slice(0, 2)) o.lit.push(await look(q)); for (const q of D.slice(0, 2)) o.dark.push(await look(q)); at(0.25); await __V.run(5); return o; });
  console.log(J(r)); for (const q of r.day) assert.ok(q.in[0] < q.open[0] * 0.8, 'dimmer than out of doors: ' + J(q)); assert.ok(r.lit.length && r.dark.length, 'homes with someone up, and without: ' + J(r));
  const m = L => L.reduce((s, q) => s + q.in[0], 0) / L.length; assert.ok(m(r.lit) > m(r.dark) * 1.6, 'a lit room shows: ' + J(r)); for (const q of r.lit) assert.ok(q.in[1] > 1.25, 'its light is warm: ' + J(q));
});

test('someone in the street sees you through the window, and not through the wall; so does someone passing close by', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, o = []; for (const { h, c, w } of __H.slice(0, 4)) { const my = (w.b + w.t) / 2; await __V.stand(h, w.c, h.d / 2 - 1.1, w.c, my, h.d / 2 + 2, 0.13, 30); const f = c.t && c.t.fac || 'dom', D = E('houseDoor')(h);
      const see = (lx, lz, turn) => { const [x, z] = __V.at(h, lx, lz), m = E('makeCitizen')(c, 'townsfolk', f, x, z, h), P = R.player; m.x = x; m.z = z; m.y = R.floorAt(x, h.y + 1, z); m.face = m.faceS = Math.atan2(P.x - x, P.z - z) + (turn || 0); m.pose = null; m.hidden = false; const s = E('sees23')(m); m.dead = true; R.scene.remove(m.rig.g); return s; };
      const s = w.c > D.dx ? 1 : -1; o.push({ inside: R.player.inHouse === h, before: see(w.c, h.d / 2 + 3), passing: see(w.c - s * 0.4, h.d / 2 + 1.6, 1.5), wall: see(-s * -(h.w / 2 + 1.6), 0.4 * h.d / 2), behind: see(w.c, h.d / 2 + 3, 3.1) }); } return o; });
  console.log(J(r)); assert.ok(r.length >= 3, 'homes to be seen in'); for (const q of r) { assert.ok(q.inside, 'in the home'); assert.ok(q.before, 'seen from before the window: ' + J(q)); assert.ok(q.passing, 'and by someone walking by it: ' + J(q)); assert.ok(!q.wall, 'not through the side wall: ' + J(q)); assert.ok(!q.behind, 'nor by someone looking the other way: ' + J(q)); }
});

test('a dark room is as dark whatever home you were in last, and at what hour', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, winLit = __E("typeof winLit==='function'?winLit:()=>false"), D = __H.filter(q => !winLit(q.h)), L = __H.find(q => q !== D[0]), at = t => { R.setTime(Math.floor(R.time) + t); R.weather.until = R.time + 1; };
    const visit = async t => { at(t); await __V.stand(L.h, L.w.c, L.h.d / 2 - 1.5, L.w.c, 1.5, L.h.d / 2 + 2, 0.13, 60); return realmstead.player.inHouse === L.h; };
    const look = async () => { at(0.75); const { h, w } = D[0], my = w.b + (w.t - w.b) * 0.76, qx = w.c + w.w * 0.26; await __V.stand(h, qx, h.d / 2 + 1.5, qx, my, h.d / 2 - 0.14, undefined, 70); window.__noDraw = false; R.renderer.shadowMap.needsUpdate = true; R.renderFrame(1 / 60, 0); const { w: W, h: H, px } = __V.shot(); window.__noDraw = true; let s = 0, n = 0; for (let y = (H * 0.46) | 0; y < H * 0.54; y++) for (let x = (W * 0.47) | 0; x < W * 0.53; x++) { const i = (y * W + x) * 4; s += px[i] * 0.28 + px[i + 1] * 0.62 + px[i + 2] * 0.1; n++; } return +(s / n).toFixed(1); };
    const o = { in: [await visit(0.25)] }; o.afterNoon = await look(); o.in.push(await visit(0.75)); o.afterNight = await look(); at(0.25); await __V.run(5); return o; });
  console.log(J(r)); assert.deepEqual(r.in, [true, true]); assert.ok(Math.abs(r.afterNoon - r.afterNight) < 2, 'the same dark: ' + J(r));
});

test('what stands in a home is reached from inside it, not through its wall', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => { const R = realmstead, E = __E, o = []; for (const { h, c } of __H.slice(0, 5)) { const cs = Math.cos(h.ry || 0), sn = Math.sin(h.ry || 0), L = R.cityStations(c).map(s => ({ s, lx: (s.x - h.x) * cs - (s.z - h.z) * sn, lz: (s.x - h.x) * sn + (s.z - h.z) * cs })).filter(q => q.s.kind !== 'seat' && Math.abs(q.s.y - h.y) < 0.5 && Math.abs(q.lz) < h.d / 2 && Math.abs(q.lx) < h.w / 2 && Math.abs(q.lx) > h.w / 2 - 1.6 && !(h.wing && q.lx > 0));
      for (const q of L.slice(0, 2)) { const S = E('stationsNear'), has = () => S(R.player.x, R.player.z, 2.3).includes(q.s), side = Math.sign(q.lx); await __V.stand(h, side * (h.w / 2 + 0.55), q.lz, q.lx, 1, q.lz, h.y ? 0.1 : 0.1, 20); const out = has(), was = !!R.player.inHouse; await __V.stand(h, q.lx - side * 0.9, q.lz, q.lx, 1, q.lz, 0.13, 20); o.push({ kind: q.s.kind, out, in: has(), mine: R.player.inHouse === h, was }); } } return o; });
  console.log(J(r)); assert.ok(r.length >= 4, 'things to reach for: ' + J(r)); for (const q of r) { assert.ok(q.mine, 'inside: ' + J(q)); assert.ok(q.in, 'there to use inside: ' + J(q)); assert.ok(!q.out, 'not from the street: ' + J(q)); }
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
