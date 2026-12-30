// What is behind you costs nothing (the owner's laptop, 30 December, by the live page's own reports: 14 to 24 ms of the game's own
// work in a frame of 16.7; "It needs to play smooth as possible"). In a realm grown for three quarters of an hour, walking about its
// fire, twelve of the thirteen nearest people, who wear the finest figures of 65 joints each, stood behind the camera, and so did
// two dozen animals and seven wagons with their teams, every one of them moved joint by joint in every frame; and whether each
// person about you stands in the sun was asked of every wall of the town in turn, sixteen times over. Now what neither shows nor
// throws a shadow into the picture rests until you turn round, and a wall out of reach is passed over at a glance (edits212).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/behind.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
const GROWN = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'realm-minute46.json');   // the climb played from nothing for 46 minutes
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage(); page.setDefaultTimeout(0); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => { __pump(1, 16.7); return !!(__E('CROWD').ok && __E('BEASTS').ready); })) break; await sleep(250); }
  await page.evaluate(d => {
    const R = realmstead, E = __E, T = THREE; R.INTRO.on = false; R.loadGame(d); R.INTRO.on = false; __pump(60, 16.7);
    const P = () => R.player, own = R.towers.filter(t => t.fac === R.player.fac), f = own.sort((a, b) => Math.hypot(a.x - P().x, a.z - P().z) - Math.hypot(b.x - P().x, b.z - P().z))[0];
    const N = window.__N = { f,
      hour(t) { const w = R.weather; R.setTime(Math.floor(R.time) + t); w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; },
      put(x, z, yaw) { const p = P(); Object.assign(p, { x, z, y: R.floorAt(x, R.groundAt(x, z) + 1, z) + 0.02, vx: 0, vz: 0, vy: 0, hp: 100, food: 90, warm: 90, lpx: undefined }); p.peakY = p.y; if (yaw !== undefined) R.cam.yaw = yaw; R.cam.pitch = 0.12; },
      // can a ball about a point, or its shadow down to `fall` metres of height, reach the picture? (worked out here afresh)
      reach(x, y, z, r, fall) { const F = N.F, L = N.L, len = fall ? Math.min(400, (r + fall) / Math.max(0.05, -L.y)) : 0; for (const p of F.planes) { const n = p.normal, a = n.x * x + n.y * y + n.z * z + p.constant; if (a < -r && a + len * (n.x * L.x + n.y * L.y + n.z * L.z) < -r) return false; } return true; },
      look() { const c = R.camera; N.F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); N.L = new T.Vector3().subVectors(R.sun.target.position, R.sun.position).normalize(); },
      beasts: () => R.mobs.filter(m => !m.dead && m.rig && !m.rig.legL && m.kind !== 'caravan' && m.kind !== 'dragon' && !m.ridden && m.y !== undefined),
      lent: () => R.mobs.filter(m => !m.dead && m.ppl) };
    // folk and animals about you, more than a quiet hour has: so there is something to tell
    N.hour(0.2); N.put(f.x + 16, f.z, 0); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = 7 + (i % 3) * 5; const m = R.spawnAnimal(['cow', 'sheep', 'deer', 'pig'][i % 4], P().x + Math.cos(a) * r, P().z + Math.sin(a) * r, {}); if (m) m.tamed = true; }
    for (let i = 0; i < 40; i++) { N.put(f.x + 16, f.z, 0); __pump(20, 16.7); }
  }, JSON.parse(readFileSync(GROWN, 'utf8')));
});
after(async () => { if (browser) await browser.close(); });

test('who is behind you, people in the finest figures and animals alike, is neither moved joint by joint nor in the scene; who is seen, or whose shadow is, always is', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, out = { people: { in: 0, out: 0 }, beasts: { in: 0, out: 0 }, bad: [], posed: 0, still: 0 };
    for (const t of [0.08, 0.25]) for (let k = 0; k < 16; k++) { N.hour(t); __E('CAMV').fp = k > 7; R.cam.dist = k > 7 ? 0.01 : 6; N.put(N.f.x + 16, N.f.z, k * 0.785); __pump(k === 8 ? 40 : 4, 16.7); N.look();
      const one = (m, g, what) => { const q = m.rig.g.position, y = q.y + 1, flat = [2, 5, 9, 14].every(s => { const k = s / Math.max(0.05, -N.L.y); return R.groundAt(q.x + N.L.x * k, q.z + N.L.z * k) > q.y - 1.5; });
        if (N.reach(q.x, y, q.z, 0.9, 0)) { out[what].in++; if (!g.visible) out.bad.push([what, m.kind, 'seen, yet hidden', t, k]); }
        else if (N.reach(q.x, y, q.z, 0.5, m.rig.sh === false ? 0 : 1)) { if (!g.visible) out.bad.push([what, m.kind, 'its shadow is seen, yet it is hidden', t, k]); }
        else if (flat && !N.reach(q.x, y, q.z, 3.4, 5)) { out[what].out++; if (g.visible) out.bad.push([what, m.kind, 'not seen, yet there', t, k]); return true; } return false; };
      const away = []; for (const m of N.lent()) if (one(m, m.ppl.g, 'people')) away.push([m, m.ppl.model.bones[8], m.ppl]); for (const m of N.beasts()) if (one(m, m.rig.g, 'beasts') && m.rig.beast) away.push([m, m.rig.beast.mesh.skeleton.bones[4], null]);
      const at = away.map(q => q[1].quaternion.toArray().join() + q[1].matrixWorld.elements.join()); __pump(3, 16.7); N.look();
      away.forEach(([m, b, F], i) => { if (m.dead || F && m.ppl !== F || !F && !m.rig.beast) return; const p = m.rig.g.position; if (N.reach(p.x, p.y + 1, p.z, 3.4, 5)) return; if (b.quaternion.toArray().join() + b.matrixWorld.elements.join() === at[i]) out.still++; else out.posed++; }); }
    __E('CAMV').fp = false; R.cam.dist = 6; __pump(40, 16.7); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.people.in >= 20 && r.people.out >= 20 && r.beasts.in >= 20 && r.beasts.out >= 60, 'enough of each to tell: ' + JSON.stringify(r)); assert.deepEqual(r.bad.slice(0, 6), []); assert.equal(r.posed, 0, 'moved though nobody sees it: ' + r.posed); assert.ok(r.still >= 60); assert.deepEqual(errors, []);
});

test('the picture is the same to the dot as with all of them there', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, rd = R.renderer, gl = rd.getContext(), SM = rd.shadowMap, V = E('VCUL'), out = { diff: [], hid: 0, all: [] };
    const shot = () => { E('GEAR').on = false; SM.needsUpdate = true; rd.setRenderTarget(null); rd.render(R.scene, R.camera); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    const cmp = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n; };
    for (const t of [0.06, 0.25, 0.42]) for (const yaw of [0, 1.571, 3.142, 4.712]) { N.hour(t); N.put(N.f.x + 16, N.f.z, yaw); __pump(4, 16.7); const a = shot(), hid = [];
      for (const m of R.mobs) { if (m.dead || !m.rig) continue; const F = m.ppl, g = F ? F.g : m.rig.legL ? null : m.rig.g; if (m.kind === 'caravan') { const w = m.rig.wag; if (w && w.on && !w.g.visible) { V.on = false; E('wagPose')(m, 0); V.on = true; hid.push(...[w.g, w.fg, ...w.H.map(h => h && h.R.g)].filter(q => q && q.visible)); } continue; }
        if (g && !g.visible) { if (F) { g.position.copy(m.rig.g.position); g.rotation.y = m.rig.g.rotation.y; } g.visible = true; hid.push(g); } }
      const b = shot(); out.hid += hid.length; out.diff.push(cmp(a, b)); for (const g of hid) g.visible = false; const every = R.mobs.filter(m => !m.dead && m.rig).map(m => m.ppl ? m.ppl.g : m.rig.g).filter(g => g.visible); for (const g of every) g.visible = false; out.all.push(cmp(a, shot())); for (const g of every) g.visible = true; E('GEAR').on = true; }
    return out; });
  console.log(JSON.stringify(r)); assert.ok(r.hid >= 100, 'enough left out: ' + r.hid); assert.ok(r.all.filter(n => n > 60).length >= 6, 'people and animals do show in the pictures: ' + r.all); assert.deepEqual(r.diff.filter(n => n > 0), []); assert.deepEqual(errors, []);
});

test('an animal that went its way behind you stands as it should in the first frame you see it, and does not start at a run', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, out = []; N.hour(0.2);
    for (const m of N.beasts().filter(m => m.rig.beast && m.kind !== 'horse').slice(0, 30)) { if (out.length >= 6) break; const P = R.player; N.put(N.f.x + 16, N.f.z, 0); const a = Math.atan2(m.x - P.x, m.z - P.z); N.put(P.x, P.z, a + Math.PI); __pump(3, 16.7); if (!m.rig.vo || m.dead || !m.rig.beast) continue;
      // (it walks on by itself, twelve metres in the while)
      for (let i = 0; i < 40; i++) { m.x += Math.sin(a) * 0.3; m.z += Math.cos(a) * 0.3; __pump(1, 16.7); } if (m.dead || !m.rig.beast || Math.hypot(m.x - P.x, m.z - P.z) > 55) continue;
      const B = m.rig.beast, was = B.spd; R.cam.yaw = Math.atan2(m.x - P.x, m.z - P.z); m.enemy = null; __pump(1, 16.7); const seen = m.rig.g.visible, q = m.rig.g.position; out.push({ kind: m.kind, seen, at: +Math.hypot(q.x - m.x, q.z - m.z).toFixed(2), spd: +B.spd.toFixed(2), was: +was.toFixed(2) }); }
    return out; });
  console.log(JSON.stringify(r)); assert.ok(r.length >= 3, 'enough of them: ' + r.length); for (const q of r) assert.ok(q.seen && q.at < 0.3 && q.spd < q.was + 1.5, JSON.stringify(q)); assert.deepEqual(errors, []);
});

test('a wagon behind you rests too; robbed there, it stands where it was when you turn round; its lantern’s light does not go out with it', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, P = R.player, out = {}; N.hour(0.2); N.put(N.f.x + 16, N.f.z, 0);
    const F = R.factions.find(f => f.id !== P.fac && f.id !== 'outlaws'), m = E('spawnCaravan')(F.id, [[P.x + 3, P.z + 14], [P.x + 3, P.z + 60]], 0, { wood: 5 }, null, { size: 'wagon', stay: 1 }); E('caravanAI=(o=>function(m,dt){ if(m.stay){ m.moving=false; return; } return o(m,dt); })(caravanAI)');
    N.put(P.x, P.z, 0); for (let i = 0; i < 60 && !(m.rig.wag && m.rig.wag.on && m.rig.wag.H.length > 1); i++) __pump(10, 16.7); const w = m.rig.wag; out.on = !!(w && w.on); if (!out.on) return out;
    const go = yaw => { N.put(P.x, P.z, yaw); __pump(3, 16.7); }; go(0); out.before = { wagon: w.g.visible, team: w.H.filter(h => h && h.R.g.visible).length }; go(Math.PI); out.behind = { wagon: w.g.visible, team: w.H.filter(h => h && h.R.g.visible).length, lamp: w.shown === undefined ? w.g.visible : w.shown };
    const x = w.g.position.x, z = w.g.position.z; E('killMob')(m, false); __pump(3, 16.7); out.robbed = w.g.visible; go(0); out.after = w.g.visible && !!w.g.parent && Math.hypot(w.g.position.x - x, w.g.position.z - z) < 0.01; return out; });
  console.log(JSON.stringify(r)); assert.ok(r.on, 'a wagon stands there'); assert.deepEqual(r.before, { wagon: true, team: 2 }); assert.deepEqual(r.behind, { wagon: false, team: 0, lamp: true }); assert.equal(r.after, true); assert.deepEqual(errors, []);
});

// what the wall, the ground plan and the sun are asked must be answered as before: here is the plain way of asking, every wall and every building in turn
const PLAIN = `(()=>{ const inBox=(w,x,z)=>{ if(w.rd){ const d=Math.hypot(x-w.x,z-w.z); return d<w.rd.r+0.15&&(w.rd.full||d>w.rd.ri-0.15); } if(w.post) return (x-w.x)**2+(z-w.z)**2<((w.pr||0.55)+0.15)**2; const dx=x-w.x, dz=z-w.z, c=Math.cos(w.rot||0), s=Math.sin(w.rot||0), lx=dx*c-dz*s, lz=dx*s+dz*c; return Math.abs(lx)<(w.hx||1.25)+0.15&&Math.abs(lz)<(w.hz||0.42)+0.15; };
  const tall=(w,x,y,z)=>{ const g=groundAt(x,z); if(w.lo!==undefined&&y<w.lo) return false; return y<(w.hi!==undefined?w.hi:g+(w.wall?12:6.5)); }, near=(x,z)=>(Math.floor(x/WG)+5000)*10007+(Math.floor(z/WG)+5000);
  return { wall(x,y,z,skip){ const L=cityColsAt(x,z); if(L) for(const w of L) if(!w.gate&&!w.animal&&!w.chain&&(!skip||w.own!==skip)&&inBox(w,x,z)&&tall(w,x,y,z)) return true; const I=innGrid.get(near(x,z)); if(I) for(const w of I) if((!skip||w.own!==skip)&&inBox(w,x,z)&&tall(w,x,y,z)) return true;
      for(const s of structs){ if(!s.cols||Math.abs(s.x-x)+Math.abs(s.z-z)>(s.big?Math.sqrt(s.big)+10:16)) continue; const Q=s.cols.length>24?(structGrid(s).get(near(x,z))||{c:[]}).c:s.cols; for(const w of Q) if(inBox(w,x,z)&&tall(w,x,y,z)) return true; } return false; },
    foot(x,z,pad){ for(const s of structs){ const b=BSIZE[s.type]; if(!b) continue; const dx=x-s.x, dz=z-s.z, R=Math.hypot(b[0],b[1])/2+pad+(s.mini||s.bare?2:0); if(dx*dx+dz*dz>R*R) continue; if(s.bare) for(const q of s.bare) if(insideBox(x,z,q[0],q[1],q[4],q[2]+pad,q[3]+pad)) return s; if(s.type==='pasture'&&penFoot(s,x,z,pad)) return s; const r=s.ry||0, lx=dx*Math.cos(r)-dz*Math.sin(r), lz=dx*Math.sin(r)+dz*Math.cos(r);
      if(s.mini&&s.ramps) for(const q of s.ramps){ const u=x-q.x, v=z-q.z, c=Math.cos(q.rot), n=Math.sin(q.rot); if(Math.abs(u*c-v*n)<q.hx+0.45+pad&&Math.abs(u*n+v*c)<q.hz+0.3+pad) return s; } if(s.type==='pasture'||(s.type==='farm'&&!farmBare(lx,lz))) continue; if(Math.abs(lx)<b[0]/2+pad&&Math.abs(lz)<b[1]/2+pad) return s; } return null; } }; })()`;
test('asked where walls and buildings stand, the game answers as if it had gone through them all', { timeout: 300000 }, async () => {
  const r = await page.evaluate(PLAIN => { const R = realmstead, E = __E, Q = E(PLAIN), wall = E('camWall'), foot = E('structFootAt'), out = { wall: [0, 0, 0], foot: [0, 0, 0], ms: 0, plain: 0 }; let sd = 7; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
    const spots = []; for (const c of R.cities.slice(0, 4)) for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * (c.R + 6); spots.push([c.x + Math.cos(a) * d, c.z + Math.sin(a) * d]); } for (const s of R.structs.slice(0, 120)) for (let i = 0; i < 12; i++) spots.push([s.x + (rnd() - 0.5) * 26, s.z + (rnd() - 0.5) * 26]); for (const n of R.INNS.slice(0, 5)) for (let i = 0; i < 80; i++) spots.push([n.x + (rnd() - 0.5) * 24, n.z + (rnd() - 0.5) * 24]);
    const P = spots.map(([x, z]) => [x, R.groundAt(x, z) + rnd() * 9, z]), H = R.cities[1].houses; const A = P.map(p => wall(...p)), B = P.map(p => Q.wall(...p)); A.forEach((a, i) => { out.wall[a === B[i] ? 0 : 1]++; if (a) out.wall[2]++; });
    P.slice(1500, 3000).forEach((p, i) => { const h = H[i % H.length], x = h.x + (rnd() - 0.5) * 12, z = h.z + (rnd() - 0.5) * 12, y = R.groundAt(x, z) + 1.5; if (wall(x, y, z, h) !== Q.wall(x, y, z, h)) out.wall[1]++; });
    for (const pad of [undefined, 0.4, 2.5]) for (const p of P.slice(4500)) { const a = foot(p[0], p[2], pad), b = Q.foot(p[0], p[2], pad || 0); out.foot[a === b ? 0 : 1]++; if (a) out.foot[2]++; }
    let t = performance.now(); for (let k = 0; k < 6; k++) for (const p of P) wall(...p); out.ms = +((performance.now() - t) / 6 / P.length * 1000).toFixed(2); t = performance.now(); for (let k = 0; k < 2; k++) for (const p of P) Q.wall(...p); out.plain = +((performance.now() - t) / 2 / P.length * 1000).toFixed(2); return out; }, PLAIN);
  console.log(JSON.stringify(r) + ' (microseconds a question, the game’s and the plain way)'); assert.ok(r.wall[2] > 250 && r.foot[2] > 120, 'enough walls and buildings among them'); assert.equal(r.wall[1], 0); assert.equal(r.foot[1], 0); assert.ok(r.ms < r.plain * 0.45, 'at a glance: ' + r.ms + ' of ' + r.plain); assert.deepEqual(errors, []);
});

test('whether somebody stands in the sun is asked of four people a frame, of twelve while some have never been asked; of everybody near you within a second and a half', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, P = R.player, out = { most: 0, later: 0, asked: 0 }; N.hour(0.2); N.put(N.f.x + 16, N.f.z, 0); __pump(5, 16.7);
    const L = []; for (let i = 0; i < 90; i++) { const a = i * 2.4, d = 5 + (i % 30); const m = R.spawnUnit('villager', P.fac, P.x + Math.cos(a) * d, P.z + Math.sin(a) * d, 'test', {}); if (m) L.push(m); }
    window.__sun = 0; E('sunHidden=(o=>function(x,y,z){ window.__sun++; return o(x,y,z); })(sunHidden)'); const t0 = performance.now(); let k = 0; while (performance.now() - t0 < 1700) { window.__sun = 0; __pump(1, 16.7); out.most = Math.max(out.most, window.__sun); if (k > 24) out.later = Math.max(out.later, window.__sun); out.asked += window.__sun; k++; const u = performance.now() + 12; while (performance.now() < u); }
    out.frames = k; const near = R.mobs.filter(m => !m.dead && !m.hidden && m.rig && m.kind !== 'bird' && m.kind !== 'fish' && m.kind !== 'caravan' && (m.rig.g.visible || m.rig.far) && !m.pose && Math.abs(m.x - P.x) + Math.abs(m.z - P.z) < 40); out.near = near.length; out.never = near.filter(m => m._sh === undefined).length; for (const m of L) { m.dead = true; R.scene.remove(m.rig.g); } __pump(2, 16.7); return out; });
  console.log(JSON.stringify(r)); assert.ok(r.near >= 60, 'a crowd about you: ' + r.near); assert.ok(r.most <= 12 && r.later <= 4, 'twelve at first, then four: ' + r.most + ', ' + r.later); assert.ok(r.never <= 2, 'never asked: ' + r.never); assert.deepEqual(errors, []);
});

test('whoever walks far behind you comes as far as one you watch', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, E = __E, P = R.player, out = {}; N.hour(0.2);
    // an open place: level ground 60 m each way
    let at = null; for (let k = 0; k < 4000 && !at; k++) { const a = k * 2.399, d = 120 + k * 0.4, x = N.f.x + Math.cos(a) * d, z = N.f.z + Math.sin(a) * d; let ok = true; for (let i = -4; i <= 4 && ok; i++) for (let j = -4; j <= 4 && ok; j++) { const h = R.groundAt(x + i * 12, z + j * 12); if (h < 2 || Math.abs(h - R.groundAt(x, z)) > 5 || R.cityOf(x + i * 12, z + j * 12, 6)) ok = false; } if (ok) at = [x, z]; } if (!at) return { none: 1 };
    window.__sa || (window.__sa = 1, E('soldierAI=(o=>function(m,dt){ if(m.tst){ m.nt=(m.nt||0)+1; moveMob(m,m.x+m.tst[0]*8,m.z+m.tst[1]*8,1.7,dt); return; } return o(m,dt); })(soldierAI)'));
    N.put(at[0], at[1], 0); __pump(30, 16.7); const M = []; for (const s of [1, -1]) for (let i = -2; i <= 2; i++) { const m = R.spawnUnit('soldier', 'outlaws', at[0] + i * 4, at[1] + s * 34, 'patrol', {}); m.tst = [s * (i % 2 ? 0.2 : -0.2), 0]; m.tst = [Math.sign(i || 1), 0]; m.side = s; m.y = R.groundAt(m.x, m.z); M.push(m); }
    __pump(20, 16.7); N.put(at[0], at[1], 0); for (const m of M) { m.x0 = m.x; m.z0 = m.z; m.nt = 0; } for (let i = 0; i < 240; i++) { N.put(at[0], at[1], 0); __pump(1, 16.7); }
    const w = s => M.filter(m => m.side === s && !m.dead).map(m => +Math.hypot(m.x - m.x0, m.z - m.z0).toFixed(2)), n = s => M.filter(m => m.side === s && !m.dead).map(m => m.nt); out.seen = w(1); out.behind = w(-1); out.thinks = [n(1), n(-1)]; for (const m of M) { m.dead = true; R.scene.remove(m.rig.g); } __pump(2, 16.7); return out; });
  console.log(JSON.stringify(r)); assert.ok(!r.none, 'level ground'); const mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1]; assert.ok(Math.abs(mid(r.seen) - mid(r.behind)) < 0.35, 'as far: ' + mid(r.seen) + ' and ' + mid(r.behind)); assert.ok(mid(r.thinks[0]) >= 236, 'one you watch, every frame'); assert.ok(mid(r.thinks[1]) <= 125, 'one behind you, every second: ' + mid(r.thinks[1])); assert.deepEqual(errors, []);
});

test('walking about the realm’s fire, a frame works out where seventeen hundred things stand, not near three thousand', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const N = __N, R = realmstead, O = THREE.Object3D.prototype, was = O.updateMatrix, C = []; N.hour(0.2); let n = 0; O.updateMatrix = function () { n++; return was.call(this); }; window.__noDraw = false; __E('window.__rf0=renderFrame; renderFrame=function(){ scene.updateMatrixWorld(); }');
    try { for (let i = 0; i < 120; i++) { const a = i * 0.05; N.put(N.f.x + Math.cos(a) * 20, N.f.z + Math.sin(a) * 20, Math.atan2(-Math.sin(a), Math.cos(a)) + 0.6 * Math.sin(i / 20)); n = 0; __pump(1, 16.7); if (i > 20) C.push(n); } } finally { O.updateMatrix = was; __E('renderFrame=window.__rf0'); window.__noDraw = true; }
    C.sort((x, y) => x - y); return { mid: C[C.length >> 1], most: C[C.length - 1] }; });
  console.log(JSON.stringify(r)); assert.ok(r.mid < 2050, 'matrices worked out a frame: ' + r.mid); assert.deepEqual(errors, []);
});
