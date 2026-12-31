// What you look at, and the woods about you (edits215). The owner, 31 December, five pictures of tonight and one word: "fix". The soft
// light on an oak lay on a square of forest floor beside it; the oak named was not the one under the crosshair; a tree house was offered at
// every great oak; a trunk near the camera was drawn as a screen of dots, a fern's leaf as rows of holes; a felled tree stood on its stump as a
// thin dark pole. His own words for the light (29 December): "the things that players hover over or highlighted very slightly. Just that
// players can know what they're interacting with". Everything here is measured on the drawn picture and on the shapes that are drawn, not
// against the code that lights them, so that the same file runs on the build before.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/aimlight.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, waitReady, sleep } from '../online/harness.mjs';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
const URL = process.env.URL || 'http://127.0.0.1:8125/', T = { timeout: 300000 }, J = JSON.stringify;
let browser, page; const errors = [];
const ev = (f, a) => page.evaluate(f, a);

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 560, height: 315 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; window.__near = false; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await ev(() => { document.getElementById('seed').value = 2024; document.getElementById('start').click(); });   // (a world that begins in thick woods, as the owner's)
  for (let i = 0; i < 240; i++) { if (await ev(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await ev(() => {
    const R = realmstead, P = R.player, E = __E, OBJ = E('OBJ'), PO = E('POST'), rd = E('renderer'); R.INTRO.on = false; document.getElementById('hud').classList.remove('wait'); R.setTime(Math.floor(R.time) + 0.25); Object.assign(R.weather, { kind: 'clear', until: R.time + 5, amt: 0 });
    const S = window.S = { R, P, E, OBJ, from: [P.x, P.z],
      pump(n) { for (let i = 0; i < (n || 1); i++) { Object.assign(P, { hp: 100, food: 100, warm: 100 }); __pump(1, 16.7); } },
      clear() { for (const m of R.mobs) if (Math.hypot(m.x - P.x, m.z - P.z) < 40) { m.x += 300; m.home = null; } },
      put(x, z, y) { if (y === undefined) y = R.groundAt(x, z) + 0.05; for (const k in R.keys) R.keys[k] = false; Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, grounded: true, jumped: false, sit: null, alive: true, build: null }); },
      own(on) { const C = E('CAMV'); C.fp = !!on; C.always = false; R.cam.dist = on ? 0.01 : 6; S.pump(50); S.eye = !!on; },
      // stand there for n frames, looking at a point (out of your own eyes) or that way (from behind)
      stand(x, z, to, n, hold, y) { const gy = y === undefined ? R.groundAt(x, z) + 0.02 : y; for (let i = 0; i < (n || 20); i++) { Object.assign(P, { x, z, vx: 0, vy: 0, vz: 0 }); if (i < 2) P.y = gy; if (hold) hold(); const dx = to[0] - x, dz = to[2] - z; R.cam.yaw = Math.atan2(dx, dz); P.face = R.cam.yaw; R.cam.pitch = S.eye ? Math.atan2(P.y + 1.82 - to[1], Math.hypot(dx, dz)) + 0.35 : to[3] === undefined ? 0.3 : to[3]; S.pump(1); } if (hold) hold(); },
      woods: r => E('objsNear')(S.from[0], S.from[1], r || 70).filter(o => o.alive && E('hasTrunk')(o) && !o.giant),
      name: o => !o ? null : typeof o === 'string' ? o : o.t !== undefined && OBJ[o.t] ? OBJ[o.t].name + ' ' + Math.hypot(o.x - P.x, o.z - P.z).toFixed(1) : o.kind || o.type || (o.leaf ? 'door' : '?'),
      is() { const A = E('AIM'); return { on: S.name(A.on), glow: S.name(A.glow.on), k: +A.glow.k.toFixed(2), line: document.getElementById('aim').innerText.replace(/\s+/g, ' ').trim(), say: document.getElementById('target').innerText.trim() }; } };
    const el = rd.domElement, w = S.w = el.width, h = S.h = el.height, rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), U = E('postFinal').uniforms;
    const zed = E('qmat')({ tD: { value: null }, P: E('PU') }, E('LZ') + 'varying vec2 vUv; void main(){ float z=clamp(lz(vUv)/P.w,0.0,0.99999); vec4 e=fract(z*vec4(1.0,255.0,65025.0,16581375.0)); gl_FragColor=e-e.yzww*vec4(1.0/255.0,1.0/255.0,1.0/255.0,0.0); }');
    const read = m => { E('fxPass')(m, rt); const b = new Uint8Array(w * h * 4); rd.readRenderTargetPixels(rt, 0, 0, w, h, b); return b; };
    // one picture, always with the same place within a dot and the same breath of wind
    S.wind = null; S.frame = () => { const W = E('windU'); if (S.wind === null) S.wind = W.time.value; W.time.value = S.wind; W.strength.value = 0; PO.n = 40; PO.reset = true; if (R.pplArrBuild) R.pplArrBuild(); window.__noDraw = false; try { R.renderFrame(1, 0); } finally { window.__noDraw = true; } };
    S.pic = lit => { E('AIM').lit = lit; E('aimGlow')(U); const b = read(E('postFinal')); E('AIM').lit = 1; return b; };
    S.depth = () => { zed.uniforms.tD.value = PO.rt.depthTexture; const b = read(zed), far = E('PU').value.w, d = new Float32Array(w * h); for (let i = 0; i < d.length; i++) d[i] = (b[i * 4] / 255 + b[i * 4 + 1] / 65025 + b[i * 4 + 2] / 16581375 + b[i * 4 + 3] / 4228250625) * far; return d; };
    // where in the world a dot of the picture lies
    S.at = (i, z) => { const e = E('camera').matrixWorld.elements, q = E('PU').value, x = (((i % w) + 0.5) / w * 2 - 1) / q.x * z, y = ((Math.floor(i / w) + 0.5) / h * 2 - 1) / q.y * z; return [e[0] * x + e[4] * y - e[8] * z + e[12], e[1] * x + e[5] * y - e[9] * z + e[13], e[2] * x + e[6] * y - e[10] * z + e[14]]; };
    // which dots the light makes brighter; how many of them lie on the ground; and, if the thing can be put away, how many are the thing's own (those that lie farther off once it is gone) and how much of what is seen of it is lit
    S.light = (floor, hide, show) => { for (let i = 0; i < (hide ? 1 : 2); i++) { const G = E('AIM').glow, F = E('FOREST'); if (G.on) G.k = 1; F.dirty = true; F.lastFr = -9; S.frame(); S.pic(1); } const a = S.pic(0), b = S.pic(1), d = S.depth(), L = []; for (let i = 0; i < d.length; i++) if (Math.max(Math.abs(a[i * 4] - b[i * 4]), Math.abs(a[i * 4 + 1] - b[i * 4 + 1]), Math.abs(a[i * 4 + 2] - b[i * 4 + 2])) > 1) L.push(i);
      const o = { n: L.length, ground: 0 }, T = new Uint8Array(d.length); if (hide) { hide(); S.frame(); const c = S.depth(); show(); let own = 0, all = 0; for (let i = 0; i < d.length; i++) if (c[i] > d[i] + 0.004 + 0.001 * d[i]) { T[i] = 1; all++; } for (const i of L) if (T[i]) own++; o.own = +(own / Math.max(1, L.length)).toFixed(3); o.seen = all; }
      for (const i of L) { if (T[i]) continue; const p = S.at(i, d[i]), g = floor === undefined ? R.groundAt(p[0], p[2]) : floor; if (p[1] < g + 0.03) o.ground++; }
      return o; };
    const lay = o => { E('writeObj')(o); const F = E('FOREST'); F.dirty = true; F.lastFr = -9; E('forestSync')(); }; S.gone = o => [() => { o.y -= 70; lay(o); }, () => { o.y += 70; lay(o); }];   // (put away under the land, and back)
    S.unseen = m => { const g = (m.ppl || m.rig).g; return [() => { g.visible = false; }, () => { g.visible = true; }]; };
    S.own(0);
  });
}, { timeout: 480000 });
after(async () => { if (browser) await browser.close(); });

test('the light on a tree lies on the tree: not on the ground, the grass, a fern or another tree', T, async () => {
  const r = await ev(() => { const { R, E, P, OBJ } = S, out = []; for (const o of S.woods(60).filter(o => o.s > 1 && Math.abs(o.y - R.groundAt(o.x + 2, o.z)) < 0.4).sort((a, b) => a.x - b.x)) { if (out.length >= 3) break; const a = o.x * 7 % 6.28, x = o.x - Math.sin(a) * 2.3, z = o.z - Math.cos(a) * 2.3; if (E('objsNear')(x, z, 1).some(q => q.alive && OBJ[q.t].col)) continue; S.put(x, z); S.pump(3); S.clear(); S.stand(x, z, [o.x, 0, o.z], 26); const G = E('AIM').glow; if (!G.on || G.on.t === undefined || !E('hasTrunk')(G.on)) { out.push({ none: S.is() }); continue; } const g = G.on, l = S.light(undefined, ...S.gone(g)); out.push(Object.assign({ on: S.name(g) }, l)); } return out; });
  console.log(J(r)); assert.ok(r.length >= 3 && r.filter(q => q.n > 60).length >= 3, 'trees are lit ' + J(r)); for (const q of r) if (q.n > 60) { assert.ok(q.own > 0.97, 'only the tree ' + J(q)); assert.ok(q.ground <= q.n * 0.01, 'never the ground ' + J(q)); }
});

test('a stone, a bush, a log, a vein of iron: each is lit as itself', T, async () => {
  const r = await ev(() => { const { R, E, P, OBJ } = S, out = {}, all = () => { const L = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const c = R.chunkAt(Math.floor(S.from[0] / 48) + i, Math.floor(S.from[1] / 48) + j); L.push(...c.objs.filter(o => o.alive)); } return L.sort((a, b) => Math.hypot(a.x - S.from[0], a.z - S.from[1]) - Math.hypot(b.x - S.from[0], b.z - S.from[1])); }, L = all(); S.own(1);
    const kinds = { stone: o => o.t === E('ROCK') && o.s > 0.6, boulder: o => o.t === E('BOULDER') && o.s < 2.4, bush: o => o.t === E('BUSH'), log: o => o.t === E('LOG'), iron: o => o.t === E('IRON') }; R.inv.pickaxe = 1; P.sel = E('TOOLS').indexOf('pickaxe');
    for (const k in kinds) { let t = 0; for (const o of L.filter(kinds[k])) { if (t++ > 14 || out[k] && out[k].n > 60) break; const d = k === 'boulder' ? 2 + o.s * 1.3 : 2.2, q = [0, 1.5, 3, 4.5].map(a => [o.x + Math.sin(a) * d, o.z + Math.cos(a) * d]).find(([x, z]) => Math.abs(R.groundAt(x, z) - o.y) < 0.7 && !E('objsNear')(x, z, 2.2).some(p => p !== o && p.alive && OBJ[p.t].col)); if (!q) continue; S.put(...q); S.pump(4); S.clear(); S.stand(q[0], q[1], [o.x, o.y + 0.3, o.z], 16); if (E('AIM').glow.on !== o) { out[k] = { none: S.is() }; continue; } out[k] = S.light(undefined, ...S.gone(o)); } }
    P.sel = 0; S.own(0); return out; });
  console.log(J(r)); for (const k of ['stone', 'boulder', 'bush', 'log', 'iron']) { const q = r[k]; assert.ok(q && q.n > 60, k + ' is lit ' + J(r)); assert.ok(q.own > (k === 'bush' ? 0.9 : 0.95), k + ' and nothing else ' + J(q)); assert.ok(q.n > q.seen * 0.8, 'all of it that is seen ' + J(q)); assert.ok(q.ground <= q.n * 0.03, k + ': not the ground ' + J(q)); }
});

test('a beast, your horse, a person: the light lies on the figure and what it wears, not on the ground under it', T, async () => {
  const r = await ev(() => { const { R, E, P } = S, out = {}; S.own(1); const c = R.cities.slice().sort((a, b) => Math.hypot(a.x - S.from[0], a.z - S.from[1]) - Math.hypot(b.x - S.from[0], b.z - S.from[1]))[0]; let x = 0, z = 0; for (let a = 0; a < 6.3; a += 0.2) { x = c.x + Math.cos(a) * (c.R + 90); z = c.z + Math.sin(a) * (c.R + 90); if (R.groundAt(x, z) > 0.8 && !E('objsNear')(x, z, 5).some(p => p.alive) && Math.abs(R.groundAt(x + 2.4, z) - R.groundAt(x, z)) < 0.3) break; }
    for (const k of ['deer', 'horse', 'person']) { S.put(x, z); S.pump(6); S.clear(); const m = k === 'person' ? E('spawnUnit')('soldier', R.factions[0].id, x + 2.3, z, 'guard', {}) : E('spawnAnimal')(k, x + 2.4, z, { face: 0 }), hold = () => { m.x = x + 2.4; m.z = z; m.y = R.groundAt(m.x, m.z); m.face = k === 'person' ? -1.57 : 1; m.tx = m.x; m.tz = m.z; m.moving = false; m.flee = 0; }; if (k === 'horse') { m.tamed = true; m.owner = E('MY_ID'); } hold(); const to = [x + 2.4, R.groundAt(x + 2.4, z) + 1, z]; S.stand(x, z, to, 30, hold);
      window.__noDraw = false; for (let i = 0; i < 4; i++) { if (R.pplArrBuild) R.pplArrBuild(); S.stand(x, z, to, 1, hold); } window.__noDraw = true; S.stand(x, z, to, 1, hold);   // (its model comes in while it is seen)
      out[k] = E('AIM').glow.on === m ? S.light(undefined, ...S.unseen(m)) : { none: S.is() }; m.dead = true; m.x += 400; m.hidden = true; S.unseen(m)[0](); }
    S.own(0); return out; });
  console.log(J(r)); for (const k of ['deer', 'horse', 'person']) { const q = r[k]; assert.ok(q && q.n > 1000 && q.seen > 1000, k + ' is lit ' + J(r)); assert.ok(q.own > 0.97 && q.n > q.seen * 0.8, k + ', all of it, and nothing else ' + J(q)); assert.ok(q.ground <= q.n * 0.01, k + ': not the ground ' + J(q)); }
});

test('in a town: a chest, a bed, a bench, a stall, a board, a well, a door, a hearth, each without the floor it stands on', T, async () => {
  const r = await ev(() => { const { R, E, P } = S, out = {}; S.own(1); let k = 0; while ((E('roadQueue').length || !E('roadsSmoothed')) && k++ < 6000) E('processRoads')(50); const near = R.cities.slice().sort((a, b) => Math.hypot(a.x - S.from[0], a.z - S.from[1]) - Math.hypot(b.x - S.from[0], b.z - S.from[1]));
    const one = (kind, ok) => { for (const c of near.slice(0, 9)) for (const s of E('cityStations')(c)) if (s.kind === kind && (!ok || ok(s, c))) { const b = (E('aimBoxes')(s) || [])[0]; if (b && Math.hypot(b.x - s.x, b.z - s.z) < 3.2) return [s, b]; } return null; };
    const look = (name, q, mid) => { if (!q) { out[name] = 'no such'; return; } const [s, b] = q, y = s.fy !== undefined ? s.fy : s.y; let x = s.x, z = s.z, d = Math.hypot(b.x - x, b.z - z); if (d < 0.5) { x = b.x + 1.9; z = b.z; } S.put(x, z, y + 0.1); S.pump(30); S.clear(); S.stand(x, z, [b.x, (b.y0 + b.y1) / 2, b.z], 24, null, y + 0.1); window.__noDraw = false; S.stand(x, z, [b.x, (b.y0 + b.y1) / 2, b.z], name === 'seat' ? 8 : 2, null, y + 0.1); window.__noDraw = true;   // (a tavern's own furniture comes in a little at a time while it is seen)
      const G = E('AIM').glow; if (G.on !== s) { out[name] = { none: S.is() }; return; } out[name] = S.light(P.indoors || s.in ? P.y : undefined); };
    look('chest', one('chest', s => s.h)); look('bed', one('bed', s => s.h)); look('hearth', one('hearth', s => s.in && s.in.kind === 'house')); look('bench', one('bench', s => s.h)); look('stall', one('shop', s => s.stall)); look('board', one('board')); look('well', one('well')); look('seat', one('seat', s => s.y > 0));
    const c = near[0]; let d = null; for (const h of c.houses) { if (h.kind !== 'house') continue; d = E('doorsOf')(h).find(d => d.k === 'front'); if (d) break; } if (d) { S.put(d.wx + d.sn * 1.6, d.wz + d.cs * 1.6, d.wy + 0.05); S.pump(30); S.clear(); E('doorSet')(d, 0, 1); S.stand(d.wx + d.sn * 1.6, d.wz + d.cs * 1.6, [d.wx, d.wy + 1.2, d.wz], 40, null, d.wy + 0.05); out.door = E('AIM').glow.on === d ? S.light() : { none: S.is() }; }
    S.own(0); S.put(...S.from); S.pump(20); return out; });
  console.log(J(r)); let n = 0; for (const k in r) { const q = r[k]; if (q === 'no such') continue; assert.ok(q.n > 60, k + ' is lit ' + J(r)); assert.ok(q.ground <= q.n * 0.03, k + ': not the floor ' + J(q)); n++; } assert.ok(n >= 7, J(r));
});

test('from behind you the tree under the dot is the one meant, not the one your chest faces; what is named is what is lit', T, async () => {
  const r = await ev(() => { const { R, E, P, OBJ } = S, out = { n: 0, wrong: [], odd: [] }, W = S.woods(75); R.inv.hatchet = 1; P.sel = E('TOOLS').indexOf('hatchet');
    for (const a of W) { if (out.n >= 14) break; const b = W.find(b => b !== a && Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 2.1) < 1.1); if (!b) continue; const l = Math.hypot(b.x - a.x, b.z - a.z), sx = (b.x - a.x) / l, sz = (b.z - a.z) / l;   // the other tree to the left of the dot
      const fx = -sz, fz = sx; let x = a.x - fx * 2.3, z = a.z - fz * 2.3; const yaw = Math.atan2(fx, fz), left = Math.cos(yaw) * sx - Math.sin(yaw) * sz > 0; if (!left) continue; if (E('objsNear')(x, z, 1.4).some(q => q.alive && OBJ[q.t].col)) continue; S.put(x, z); S.pump(2); S.clear();
      // stand so that the dot in the middle of the picture lies on the trunk at the height of a chest: a step to the side, twice
      let e, w = 0; for (let i = 0; i < 3; i++) { S.stand(x, z, [x + fx * 9, 0, z + fz * 9], i ? 8 : 24); e = E('camera').matrixWorld.elements; const f = Math.hypot(e[8], e[10]), ux = -e[8] / f, uz = -e[10] / f; w = (a.x - e[12]) * uz - (a.z - e[14]) * ux; x += uz * w; z += -ux * w; } S.stand(x, z, [x + fx * 9, 0, z + fz * 9], 12); if (Math.abs(w) > 0.06) continue; const d = Math.hypot(a.x - P.x, a.z - P.z); if (d > 3.4 || E('objsNear')(P.x, P.z, 1.2).some(q => q.alive && OBJ[q.t].col)) continue;
      const A = E('AIM'), i = S.is(); out.n++; if (A.glow.on !== a) out.wrong.push([S.name(a), i.glow]); if (i.say && !i.say.startsWith(OBJ[a.t].name)) out.odd.push(i); }
    P.sel = 0; return out; });
  console.log(J(r)); assert.ok(r.n >= 6, J(r)); assert.ok(r.wrong.length === 0, 'the one under the dot ' + J(r)); assert.equal(r.odd.length, 0, J(r));
});

test('nothing behind a trunk is offered, and a tree has its name only with the axe in hand', T, async () => {
  const r = await ev(() => { const { R, E, P, OBJ } = S, out = { n: 0, behind: 0, free: 0 }; S.own(1); const m = E('spawnAnimal')('horse', S.from[0], S.from[1], { face: 0 }); m.tamed = true; m.owner = E('MY_ID');
    for (const o of S.woods(60).filter(o => o.s > 1.3)) { if (out.n >= 5) break; const q = [0, 1, 2, 3, 4, 5].map(a => [Math.sin(a), Math.cos(a)]).find(([u, v]) => [-1.35, 1.35].every(d => Math.abs(R.groundAt(o.x + u * d, o.z + v * d) - o.y) < 0.35 && !E('objsNear')(o.x + u * d, o.z + v * d, 1).some(p => p !== o && p.alive && OBJ[p.t].col))); if (!q) continue; const [u, v] = q, x = o.x - u * 1.35, z = o.z - v * 1.35; const hold = d => () => { m.x = o.x + u * d; m.z = o.z + v * d; m.y = R.groundAt(m.x, m.z); m.face = Math.atan2(u, v); m.tx = m.x; m.tz = m.z; m.moving = false; };
      S.put(x, z); S.pump(2); for (const k of R.mobs) if (k !== m && Math.hypot(k.x - x, k.z - z) < 30) k.x += 300; hold(1.5)(); S.stand(x, z, [o.x, o.y + 1.3, o.z], 20, hold(1.5)); out.n++; if (E('AIM').on === m) out.behind++; }
    const o = S.woods(60).find(o => o.s > 1 && !E('objsNear')(o.x + 2.2, o.z, 1).some(p => p.alive && OBJ[p.t].col)); m.dead = true; m.x += 400; S.put(o.x + 2.2, o.z); S.clear(); P.sel = 0; S.stand(o.x + 2.2, o.z, [o.x, o.y + 1.3, o.z], 20); out.hand = S.is(); R.inv.hatchet = 1; P.sel = E('TOOLS').indexOf('hatchet'); S.stand(o.x + 2.2, o.z, [o.x, o.y + 1.3, o.z], 12); out.axe = S.is(); P.sel = 0; S.own(0); return out; });
  console.log(J(r)); assert.ok(r.n >= 3 && r.behind === 0, 'a horse behind a trunk ' + J(r)); assert.equal(r.hand.say, '', J(r.hand)); assert.ok(r.axe.say.length > 2, J(r.axe));
});

test('a tree house is built from the wheel, at the giant you stand at, for 40 wood; no oak offers one', T, async () => {
  const r = await ev(() => { const { R, E, P } = S, out = {}; let g = null; for (let q = 0; q < 26 && !g; q++) for (let i = -q; i <= q && !g; i++) for (let j = -q; j <= q; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== q) continue; const c = R.chunkAt(Math.floor(S.from[0] / 48) + i, Math.floor(S.from[1] / 48) + j); g = c.objs.find(o => o.giant && o.alive && R.groundAt(o.x, o.z) > 1 && !E('cityOf')(o.x, o.z, 14) && !R.structs.some(s => Math.hypot(s.x - o.x, s.z - o.z) < 14)); if (g) break; }
    if (!g) return { none: true }; const r0 = S.OBJ[g.t].col * g.s * 1.2 + 1.3, x = g.x + r0, z = g.z; R.inv.wood = 90; S.put(x, z); S.pump(10); S.clear(); S.stand(x, z, [g.x, 0, g.z], 30); out.near = !!E('giantNear')(); out.line = S.is(); out.offers = E('getActions')().filter(a => /tree ?house/i.test(a.label)).length; S.own(1); S.stand(x, z, [g.x, g.y + 1.5, g.z], 12); out.offers += E('getActions')().filter(a => /tree ?house/i.test(a.label)).length; out.line1 = S.is(); S.own(0);
    out.wheel = E('BUILD').some(b => b.id === 'treehouse') && E('WSEC').land.some(s => s[1].includes('treehouse')); if (!out.wheel) return out; E('toggleWheel')('land'); out.card = !!document.querySelector('#wheel [data-w="treehouse"]'); E('hideOverlay')('wheel');
    S.put(S.from[0], S.from[1]); S.pump(6); out.off = E('placementSpot')('treehouse').ok; S.stand(x, z, [g.x, 0, g.z], 10); P.build = 'treehouse'; S.pump(3); out.spot = E('placementSpot')('treehouse').ok; const n = R.structs.length; R.tryPlace('treehouse'); const s = R.structs[R.structs.length - 1]; out.built = R.structs.length === n + 1 && s.type === 'treehouse' && Math.hypot(s.x - g.x, s.z - g.z) < 0.1; out.wood = R.inv.wood; out.again = E('placementSpot')('treehouse').ok; P.build = null; return out; });
  console.log(J(r)); assert.ok(!r.none && r.near, J(r)); assert.equal(r.offers, 0, J(r)); assert.ok(!/house/i.test(r.line.line + r.line1.line), J(r)); assert.ok(r.wheel && r.card && !r.off && r.spot && r.built && !r.again, J(r)); assert.equal(r.wood, 50, J(r));
});

test('a trunk between the camera and you is see-through without a pattern, and the picture of it does not flicker', T, async () => {
  const r = await ev(() => { const { R, E, P, OBJ } = S, out = [], rd = E('renderer'), gl = rd.getContext(), w = S.w, h = S.h; S.own(0); const W = S.woods(75);
    const shown = () => { const b = new Uint8Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); const l = new Float32Array(w * h); for (let i = 0; i < l.length; i++) l[i] = b[i * 4] * 0.3 + b[i * 4 + 1] * 0.6 + b[i * 4 + 2] * 0.1; return l; };
    const still = n => { const W = E('windU'); for (let i = 0; i < n; i++) { W.time.value = S.wind || 5; W.strength.value = 0; window.__noDraw = false; try { R.renderFrame(1, 0); } finally { window.__noDraw = true; } } };
    for (const o of W) { if (out.length >= 2) break; if (o.s < 1.1 || o.s > 2.6) continue; const a = o.z * 5 % 6.28, x = o.x + Math.sin(a) * 2.6 - Math.cos(a) * 0.4, z = o.z + Math.cos(a) * 2.6 + Math.sin(a) * 0.4; if (Math.abs(R.groundAt(x, z) - o.y) > 0.5 || E('objsNear')(x, z, 1.6).some(p => p.alive && OBJ[p.t].col) || E('objsNear')(o.x - Math.sin(a) * 1.5, o.z - Math.cos(a) * 1.5, 1.9).some(p => p !== o && p.alive && OBJ[p.t].col)) continue;
      S.put(x, z); S.pump(3); S.clear(); S.stand(x, z, [x + Math.sin(a) * 9, 0, z + Math.cos(a) * 9], 40); E('POST').reset = true; still(9); const A = shown(); still(1); const A2 = shown(), [hide, back] = S.gone(o); hide(); if (E('updateFade')) E('updateFade')(0.016); E('POST').reset = true; still(10); const B = shown(); back(); E('updateFade')(0.016);
      // in the trunk's place, square by square of eight dots: glass is so much of what is behind it and so much of the trunk, the same share at every dot. What does not fit such a sum, and jumps from a dot to the next, is a pattern (as a share of what the trunk changes); and how much the picture changes from one frame to the next
      let n = 0, sum = 0, pat = 0, fl = 0; const e = new Float32Array(64); for (let y0 = Math.floor(h * 0.12); y0 < h * 0.62; y0 += 8) for (let x0 = 4; x0 < w - 12; x0 += 8) { let c = 0, sa = 0, sb = 0, sbb = 0, sab = 0, sd = 0; for (let y = y0; y < y0 + 8; y++) for (let x = x0; x < x0 + 8; x++) { const i = y * w + x, d = Math.abs(A[i] - B[i]); if (d > 1.5) c++; sd += d; sa += A[i]; sb += B[i]; sbb += B[i] * B[i]; sab += A[i] * B[i]; fl += 0; } if (c < 56) continue;
        const q = 64 * sbb - sb * sb, p = q > 1 ? (64 * sab - sa * sb) / q : 0, r = (sa - p * sb) / 64; for (let k = 0; k < 64; k++) { const i = (y0 + (k >> 3)) * w + x0 + (k & 7); e[k] = A[i] - p * B[i] - r; fl += Math.abs(A2[i] - A[i]); } for (let k = 0; k < 64; k++) { const X = k & 7, Y = k >> 3; if (X < 1 || Y < 1 || X > 6 || Y > 6) continue; pat += Math.abs(e[k] - (e[k - 1] + e[k + 1] + e[k - 8] + e[k + 8]) / 4) * 64 / 36; } n += 64; sum += sd; }
      if (n < 500) continue; out.push({ n, change: +(sum / n).toFixed(1), pattern: +(pat / sum).toFixed(3), flicker: +(fl / n).toFixed(2) }); }
    return out; });
  console.log(J(r)); assert.ok(r.length >= 1, 'a trunk in the way was found ' + J(r)); for (const q of r) { assert.ok(q.pattern < 0.3, 'even, not dotted ' + J(q)); assert.ok(q.flicker < 1.2, 'still ' + J(q)); }
});

test('the leaf of a fern has no rows of holes', T, async () => {
  const r = await ev(() => { const { E } = S, rd = E('renderer'), N = 256, rt = new THREE.WebGLRenderTarget(N, N, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { t: E('TEXU').tL }, depthTest: false, vertexShader: 'out vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.0,1.0); }', fragmentShader: 'precision highp sampler2DArray; uniform sampler2DArray t; in vec2 u; out vec4 o; void main(){ vec4 q=textureLod(t,vec3(u,6.0),1.0); o=vec4(q.a>=0.48?1.0:0.0,q.g,0.0,1.0); }' });
    E('fxPass')(m, rt); const b = new Uint8Array(N * N * 4); rd.readRenderTargetPixels(rt, 0, 0, N, N, b); rd.setRenderTarget(null); const seen = new Uint8Array(N * N); let holes = 0, leaf = 0; for (let i = 0; i < N * N; i++) if (b[i * 4] > 128) leaf++;
    for (let i = 0; i < N * N; i++) { if (seen[i] || b[i * 4] > 128) continue; const st = [i]; seen[i] = 1; let n = 0, edge = false; while (st.length) { const p = st.pop(), x = p % N, y = (p / N) | 0; n++; if (x === 0 || y === 0 || x === N - 1 || y === N - 1) edge = true; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const q = Y * N + X; if (!seen[q] && b[q * 4] <= 128) { seen[q] = 1; st.push(q); } } } if (!edge && n > 1) holes++; } return { holes, leaf: +(leaf / N / N).toFixed(2) }; });
  console.log(J(r)); assert.ok(r.leaf > 0.25 && r.leaf < 0.85, J(r)); assert.ok(r.holes <= 3, 'holes in a fern’s leaf ' + J(r));
});

test('a felled tree fits its stump: as thick at the cut, on its middle, in the same bark, with a pale face under it', T, async () => {
  const r = await ev(() => { const { R, E, P, OBJ } = S, out = [], scene = E('scene'), ray = new THREE.Raycaster(), V = (x, y, z) => new THREE.Vector3(x, y, z); R.inv.hatchet = 1; P.sel = E('TOOLS').indexOf('hatchet'); S.own(0);
    const had = new Set(); for (const o of S.woods(75)) { const key = E('trunkKey')(o); if (had.has(key) || out.length >= 4 || o.s < 0.9) continue; const x = o.x + 1.9, z = o.z; if (Math.abs(R.groundAt(x, z) - o.y) > 0.5 || E('objsNear')(o.x, o.z, 1.7).some(p => p !== o && p.alive && OBJ[p.t].col)) continue; had.add(key); S.put(x, z); S.pump(6); S.clear();
      o.hp = 1; for (let i = 0; i < 4 && o.alive; i++) E('gather')(o); E('STUMP').t = 0; S.pump(2); const q = (E('STUMP').L || []).find(q => q.o === o); if (!q) { out.push({ key, stump: false }); continue; }
      const F = E('FOREST'); F.dirty = true; F.lastFr = -9; E('forestSync')(); scene.updateMatrixWorld(true); const L = []; scene.traverseVisible(m => { if (!m.isMesh || !m.geometry.attributes.position || m.material.isShaderMaterial || m.material.isMeshBasicMaterial) return; const f = m.geometry.attributes.fl; if (m === E('STUMP').m || f && f.array[0] > 9.5) L.push(m); }); for (const m of L) if (m.isInstancedMesh && !m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      // round it at one height: how thick is what stands there, and where is its middle; and of what is its skin
      const round = y => { const p = []; let bark = null; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, dx = Math.sin(a), dz = Math.cos(a); ray.set(V(q.x + dx * 1.5, y, q.z + dz * 1.5), V(-dx, 0, -dz)); ray.near = 0; ray.far = 1.6; const h = ray.intersectObjects(L, false)[0]; if (!h) continue; p.push([h.point.x, h.point.z]); const f = h.object.geometry.attributes.fl; bark = f ? f.array[h.face.a * 4] : 'none'; } if (p.length < 9) return null; const mx = p.reduce((s, q) => s + q[0], 0) / p.length, mz = p.reduce((s, q) => s + q[1], 0) / p.length; return { r: p.reduce((s, q) => s + Math.hypot(q[0] - mx, q[1] - mz), 0) / p.length, x: mx, z: mz, bark }; };
      const y = o.y + q.h, a = round(y + 0.05), b = round(y - 0.05), e = { key, a, b }; if (a && b) { e.thick = +(a.r / b.r).toFixed(2); e.off = +(Math.hypot(a.x - b.x, a.z - b.z) / b.r).toFixed(2); e.bark = [a.bark, b.bark]; }
      // half way down: a sawn face looks at the stump
      for (let i = 0; i < 30; i++) S.pump(1); const D = []; scene.traverseVisible(m => { const f = m.geometry && m.geometry.attributes.fl; if (f && m.isInstancedMesh && m.count > 0 && m !== E('STUMP').m) D.push(m); }); let face = 0; for (let i = 0; i < 16; i++) { ray.set(V(q.x + Math.sin(i) * q.r * 0.6, y + 0.01, q.z + Math.cos(i) * q.r * 0.6), V(0, 1, 0)); ray.far = 1.2; const h = ray.intersectObjects(D, false).find(h => h.object.geometry.attributes.fl.array[h.face.a * 4] === 23); if (h) face++; } e.face = face; for (const k of ['a', 'b']) if (e[k]) e[k] = +e[k].r.toFixed(2); out.push(e); S.pump(80); }
    P.sel = 0; return out; });
  console.log(J(r)); assert.ok(r.length >= 3, J(r)); for (const q of r) { assert.ok(q.thick > 0.88 && q.thick < 1.12, 'as thick as its stump ' + J(q)); assert.ok(q.off < 0.15, 'on its middle ' + J(q)); assert.equal(q.bark[0], q.bark[1], 'the same bark ' + J(q)); assert.ok(q.face > 0, 'its own cut face ' + J(q)); }
});

test('no errors in the page', () => { assert.deepEqual(errors, []); });
