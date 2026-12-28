// Who defends a land (the owner, 28 December): "I also want all the soldiers to wear, and only the soldiers of these places to
// wear, the helmet with the color of the land that they're defending. So if someone's attacking, they can also see the color of
// these people's helmets and roughly sort out how many people there are in the garrison by looking at them visually. It's a good
// way to distinguish the citizens from the army/ garrison." Helms were bare steel or brown leather, some realms' soldiers had none,
// every walled town showed the same twenty-two men whatever it kept, on one side of the wall, and only from close by.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/helmets.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 800, height: 450 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(500); }
  await page.evaluate(() => { window.__noDraw = true; __pump(20, 16.7); realmstead.INTRO.on = false; });
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => { __E('CROWD').wait = 0; __E('crowdBegin')(); return __E('CROWD').ok; })) break; await sleep(500); }
  await page.evaluate(() => { const R = realmstead, E = __E, C = new THREE.Color();
    const hsl = c => { const o = {}; (c.isColor ? c : C.set(c)).getHSL(o); return [o.h * 360, o.s, o.l]; }, apart = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
    const H = window.__H = { hsl, apart, made: [],
      land: fid => hsl(E('facById')[fid].color),
      // a colour told for the land's: its hue, and strong enough to be told at all
      own: (c, fid) => { const a = hsl(c), b = H.land(fid); return apart(a[0], b[0]) < 14 && a[1] > 0.4; },
      // the shell of a helm (all of it that is seen, but the mail over the nape) by area: how much is in the land's colour
      share: (g, fid) => { const a = g.attributes, P = a.position, K = a.color, S = a.surf, k = K.normalized ? 1 / 255 : 1, v = [0, 1, 2].map(() => new THREE.Vector3()), n = g.index ? g.index.count : P.count; let all = 0, own = 0;
        for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map(j => g.index ? g.index.getX(i + j) : i + j); if (S && Math.abs(S.getX(q[0]) - 0.4) < 0.03) continue; q.forEach((j, t) => v[t].fromBufferAttribute(P, j)); const mid = v[0].clone().add(v[1]).add(v[2]).divideScalar(3).sub(new THREE.Vector3(0, 0.13, 0.0035)), X = v[1].sub(v[0]).cross(v[2].sub(v[0])), A = X.length() / 2; if (X.dot(mid) <= 0) continue; all += A; if (H.own(new THREE.Color(K.getX(q[0]) * k, K.getY(q[0]) * k, K.getZ(q[0]) * k), fid)) own += A; }
        return all ? own / all : 0; },
      // what someone carries, as the crowd draws it (near: the full shapes, far: the plain ones), of the helms
      helms: (m, far) => { const L = [], was = E('gearAdd'), CW = E('CROWD'); window.__gA = (o, k, at) => { if (at) L.push(o.geometry); }; E('gearAdd=(...a)=>window.__gA(...a)');
        const l = CW.list; for (let i = 0; i < 3; i++) { E('crowdBegin')(); m.rig.g.position.set(m.x, m.y, m.z); E('crowdStep')(m, 1 / 60); } m.cw.L = far ? 2 : 0; CW.list = [m]; try { E('crowdThings')(); } finally { CW.list = l; window.__gW = was; E('gearAdd=window.__gW'); }
        const all = new Set([...E('PPL_HELM').values()]); return L.filter(g => all.has(g)); },
      make: (kind, fid, extra) => { const P = R.player, x = P.x + 30, z = P.z, m = R.spawnUnit(kind, fid, x, z, 'idle', extra || {}); m.x = x; m.z = z; m.y = R.groundAt(x, z); return m; },
      drop: m => { m.dead = true; m.hidden = true; if (m.rig) R.scene.remove(m.rig.g); if (m.ppl) E('pplTake')(m.ppl); const i = R.mobs.indexOf(m); if (i >= 0) R.mobs.splice(i, 1); } };
    window.__pk = E('pplPick'); E('pplPick=()=>{}');   // (nobody is lent a figure of their own meanwhile)
    // two realms founded in play, yours and a friend's
    const by = E('facById'); by.you_t = { id: 'you_t', name: 'Yours', color: '#3f86e0', res: {}, grudges: {} }; by.pal_t = { id: 'pal_t', name: 'A friend\'s', color: '#5a9a3c', res: {}, grudges: {} }; });
});
after(async () => { if (browser) await browser.close(); });

test('every soldier and guard wears a helm painted in the colour of the land they defend, near and from afar', async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, out = [], c = R.cities[0];
    for (const fid of ['dom', 'vael', 'sun', 'hollow', 'you_t', 'pal_t']) for (const [who, extra] of [['soldier', {}], ['archer', { archer: true }], ['elite', { elite: true }], ['king\'s guard', { elite: true, kg: true }], ['town guard', null]]) {
      const m = extra ? __H.make('soldier', fid, extra) : E('makeCitizen')(c, 'guard', fid, R.player.x + 30, R.player.z, null), near = __H.helms(m, false), far = __H.helms(m, true);
      out.push({ fid, who, n: near.length, near: near.length ? +__H.share(near[0], fid).toFixed(2) : 0, far: far.length ? +__H.share(far[0], fid).toFixed(2) : 0, glimpse: __H.own(m.rig.far.top, fid), old: __H.own(m.rig.look.land || '#888888', fid) }); __H.drop(m); }
    return out; });
  for (const q of r.filter(q => q.who === 'soldier' || q.who === 'town guard')) console.log(J(q));
  for (const q of r) { assert.equal(q.n, 1, 'one helm: ' + J(q)); assert.ok(q.near > 0.55, 'most of it in the land\'s colour: ' + J(q)); assert.ok(q.far > 0.6, 'and its plain shape from afar: ' + J(q)); assert.ok(q.glimpse && q.old, 'and the simplest figures: ' + J(q)); }
});

test('nobody else wears one: not the townsfolk, whatever their trade, nor rulers, villagers, outlaws or you', async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, out = [], c = R.cities[0];
    const see = (who, m) => { const near = __H.helms(m, false); out.push({ who, helm: near.length, told: !!(m.rig.pl && m.rig.pl.helm), bare: !(m.rig.pl && (m.rig.pl.helm || m.rig.pl.hood)) }); __H.drop(m); };
    for (const job of ['merchant', 'baker', 'smith', 'farmer', 'priest', 'noble', 'child', 'woodcutter', 'water', 'townsman']) see(job, E('makeCitizen')(c, job, 'dom', R.player.x + 30, R.player.z, null));
    see('villager', __H.make('villager', 'dom')); see('ruler', __H.make('king', 'dom')); E('outlawFac')(); for (let i = 0; i < 3; i++) see('outlaw', __H.make('soldier', 'outlaws', { archer: i === 1, elite: i === 2 }));
    return { out, you: !!(R.player.rig.look && R.player.rig.look.helm) }; });
  console.log(J(r.out.filter(q => q.helm || q.told).map(q => q.who)), 'outlaws hooded:', J(r.out.filter(q => q.who === 'outlaw').map(q => !q.bare)));
  for (const q of r.out) assert.ok(!q.helm && !q.told, q.who + ' goes without: ' + J(q));
  assert.ok(r.out.filter(q => q.who === 'outlaw').every(q => !q.bare), 'an outlaw goes hooded'); assert.ok(!r.you, 'nor you');
});

test('a soldier won over takes the new land\'s colour, helm and all', async () => {
  const r = await page.evaluate(() => { const m = __H.make('soldier', 'dom'), of = f => { const g = __H.helms(m, false); return { n: g.length, share: g.length ? +__H.share(g[0], f).toFixed(2) : 0, glimpse: __H.own(m.rig.far.top, f) }; }, a = of('dom'); __E('setUnitFaction')(m, 'hollow'); const b = of('hollow'); __H.drop(m); return { a, b }; });
  console.log(J(r)); for (const q of [r.a, r.b]) assert.ok(q.n === 1 && q.share > 0.55 && q.glimpse, J(r));
});

test('in the picture too, by sun and in shade, the helm shows its land\'s colour and no bald steel', { timeout: 600000 }, async () => {
  const r = await page.evaluate(async () => { const E = __E, R = realmstead, P = R.player, rd = R.renderer, gl = rd.getContext(), cv = rd.domElement, V = (x, y, z) => new THREE.Vector3(x, y, z), out = [];
    window.__noDraw = false; E('prewarm')(); R.setTime(Math.floor(R.time) + 0.25); const w = R.weather; w.kind = 'clear'; w.until = R.time + 5; w.amt = 0; __pump(10, 16.7);
    const sd = E('TEXU').uSunD.value, c = R.camera, S = E('CROWD').sk[E('CROWD_SK').soldier_m], spot = [P.x + 3, P.z + 3], LN = ['dom', 'vael', 'sun', 'hollow', 'you_t', 'pal_t'];
    for (const fid of LN) for (const side of [1, -1]) { const m = __H.make('soldier', fid), yaw = Math.atan2(sd.x, sd.z) + (side < 0 ? Math.PI : 0) + 0.5; m.nearK = undefined;
      const sc = m.rig.pl.sc, hd = new THREE.Matrix4(), at = v => v.applyMatrix4(hd).multiplyScalar(sc).applyAxisAngle(V(0, 1, 0), yaw).add(V(m.x, m.y, m.z)); window.__noDraw = true; __pump(2, 16.7); window.__noDraw = false; R.POST.reset = true;
      for (let i = 0; i < 6; i++) { m.x = spot[0]; m.z = spot[1]; m.y = R.groundAt(m.x, m.z); m.face = m.faceS = yaw; m.moving = false; m.rig.g.position.set(m.x, m.y, m.z); m.rig.g.rotation.y = yaw; E('crowdBegin')(); E('crowdAdd')(m, 0); E('crowdSend')(); const W = m.cw; hd.copy(E('crowdBone')(S, W.a, W.b, W.k, S.hold.head.b, new THREE.Matrix4())).multiply(S.hold.head.M);
        c.position.copy(at(V(0.5, 0.35, 1.9))); c.up.set(0, 1, 0); c.lookAt(at(V(0, 0.17, 0.02))); c.zoom = 2.4; c.updateProjectionMatrix(); c.updateMatrixWorld(); rd.shadowMap.needsUpdate = true; R.renderFrame(1, 0); }
      // the dome over the band, seen from before it: its dots, each told for the land whose hue it is nearest to (the sun's light is warm: a green leans to olive)
      const px = new Uint8Array(cv.width * cv.height * 4); gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0, own = 0, sr = 0, sg = 0, sb = 0; const C = new THREE.Color();
      for (let i = -6; i <= 6; i++) for (let j = 0; j <= 5; j++) { const a = i / 6 * 1.15, f = 0.2 + j / 5 * 0.75, v = at(V(0.0995 * Math.cos(f) * Math.sin(a), 0.116 + 0.125 * Math.sin(f), 0.0035 + 0.1165 * Math.cos(f) * Math.cos(a))).project(c), x = Math.round((v.x + 1) / 2 * cv.width), y = Math.round((v.y + 1) / 2 * cv.height), k = (y * cv.width + x) * 4; if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) continue; n++; C.setRGB(px[k] / 255, px[k + 1] / 255, px[k + 2] / 255); const h = __H.hsl(C), of = LN.map(f => __H.apart(h[0], __H.land(f)[0])); if (h[1] > 0.22 && LN[of.indexOf(Math.min(...of))] === fid) own++; sr += px[k]; sg += px[k + 1]; sb += px[k + 2]; }
      out.push({ fid, side: side > 0 ? 'sun' : 'shade', n, own: +(own / n).toFixed(2), rgb: [sr, sg, sb].map(q => Math.round(q / n)) }); c.zoom = 1; c.updateProjectionMatrix(); __H.drop(m); }
    window.__noDraw = true; return out; });
  for (const q of r) console.log(J(q));
  for (const q of r) assert.ok(q.n > 60 && q.own > 0.55, 'told by its colour: ' + J(q));
});

test('the more soldiers a town keeps, the more you see of them, all round its wall and none in another\'s place', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, P = R.player, out = { rows: [] }; E('APPEAR').all = true; window.__noDraw = true;
    const c = R.cities.filter(c => c.K.wallH && c.t && c.t.fac && E('facById')[c.t.fac] && !E('facById')[c.t.fac].fallen).sort((a, b) => b.wtowers.length - a.wtowers.length)[0], F = E('facById')[c.t.fac], was = F.garrison; out.town = c.kind + ' of ' + c.wtowers.length + ' towers';
    const a = 0.4, d = c.R + 60, at = [P.x, P.y, P.z]; P.x = c.x + Math.sin(a) * d; P.z = c.z + Math.cos(a) * d; P.y = R.groundAt(P.x, P.z);
    for (const g of [5, 12, 18, 32, 50, 70, 90]) { E('dropGarrison')(c); F.garrison = g; for (let k = 0; k < 4; k++) E('garrisonTick')(); const L = (c.garr || []).filter(m => !m.dead), up = L.filter(m => m.perch !== undefined).map(m => Math.atan2(m.x - c.x, m.z - c.z)).sort((x, y) => x - y); let gap = up.length > 1 ? 0 : 6.3; for (let i = 0; i < up.length; i++) gap = Math.max(gap, i ? up[i] - up[i - 1] : up[0] + 2 * Math.PI - up[up.length - 1]);
      let tight = 9; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (Math.abs(L[i].y - L[j].y) < 1.5 || (L[i].perch === undefined) === (L[j].perch === undefined)) tight = Math.min(tight, Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z)); out.rows.push([g, L.length, up.length, Math.round(gap * 57.3), +tight.toFixed(2)]); }
    // one of them falls: whoever steps in takes the empty place, not one already held
    const L = c.garr.filter(m => !m.dead), one = L[3], p = [one.x, one.z]; one.dead = true; R.scene.remove(one.rig.g); F.garrison = 90;
    const look = (x, z) => { const q = R.camera; q.position.set(P.x, P.y + 2, P.z); q.up.set(0, 1, 0); q.lookAt(x, P.y + 2, z); q.updateMatrixWorld(); }; look(P.x * 2 - c.x, P.z * 2 - c.z); for (let k = 0; k < 4; k++) E('garrisonTick')(); const N = c.garr.filter(m => !m.dead); let t = 9; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if ((N[i].perch === undefined) === (N[j].perch === undefined)) t = Math.min(t, Math.hypot(N[i].x - N[j].x, N[i].z - N[j].z)); out.after = [N.length, +t.toFixed(2), +Math.min(...N.map(m => Math.hypot(m.x - p[0], m.z - p[1]))).toFixed(2)];
    // before your eyes nobody comes out of the air: the nearest of them falls while you look on, and the next steps in elsewhere
    { const M = N.filter(m => m.perch !== undefined).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], q = [M.x, M.z]; look(M.x, M.z); M.dead = true; R.scene.remove(M.rig.g); for (let k = 0; k < 4; k++) E('garrisonTick')(); const O = c.garr.filter(m => !m.dead); out.eyes = [O.length, Math.round(Math.hypot(q[0] - P.x, q[1] - P.z)), Math.round(Math.min(...O.map(m => Math.hypot(m.x - q[0], m.z - q[1]))))]; }
    E('dropGarrison')(c); F.garrison = was; [P.x, P.y, P.z] = at; E('APPEAR').all = false; return out; });
  console.log(J(r));
  for (let i = 0; i < r.rows.length; i++) { const [g, n, up, gap, tight] = r.rows[i]; assert.ok(n <= g, 'never more than there are: ' + J(r.rows[i])); if (g <= 18) assert.equal(n, g, 'a small garrison is all there to see: ' + J(r.rows[i])); if (i) assert.ok(n > r.rows[i - 1][1], 'more soldiers, more to see: ' + J(r.rows)); if (g >= 50) assert.ok(gap < 60, 'on every side of the wall: ' + J(r.rows[i])); assert.ok(tight > 0.8, 'no two in one place: ' + J(r.rows[i])); }
  assert.ok(r.after[1] > 0.8 && r.after[2] < 1, 'the empty place is filled: ' + J(r.after));
  assert.ok(r.eyes[0] === r.after[0] && r.eyes[1] < 120 && r.eyes[2] > 5, 'but not before your eyes: ' + J(r.eyes));
});

test('from outside the wall you see the helms of those on its towers, over and between the merlons', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, P = R.player, V = THREE.Vector3; E('APPEAR').all = true; window.__noDraw = true;
    const c = R.cities.filter(c => c.K.wallH && c.t && c.t.fac && E('facById')[c.t.fac] && !E('facById')[c.t.fac].fallen).sort((a, b) => b.wtowers.length - a.wtowers.length)[0], F = E('facById')[c.t.fac], was = F.garrison, at = [P.x, P.y, P.z];
    P.x = c.x; P.z = c.z + c.R + 60; P.y = R.groundAt(P.x, P.z); E('dropGarrison')(c); F.garrison = 90; for (let k = 0; k < 4; k++) E('garrisonTick')();
    const up = c.garr.filter(m => m.perch !== undefined), rows = [], ray = new THREE.Raycaster(), before = up.map(m => [m.x, m.z]);
    for (const m of up) { const w = c.wtowers.slice().sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0]; if (w.top === undefined) continue; const g = w.corner ? E('bastionShape')() : E('towerShape')(w.r), M = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); M.position.set(w.x, w.top, w.z); M.rotation.y = w.ry || 0; M.updateMatrixWorld();
      const top = m.perch + 1.74 * m.rig.pl.sc, out = Math.atan2(Math.sin(w.ry || 0), Math.cos(w.ry || 0)), seen = [];
      for (const a of [-0.7, 0, 0.7]) { const x = w.x + Math.sin(out + a) * 60, z = w.z + Math.cos(out + a) * 60, eye = new V(x, Math.max(R.groundAt(x, z), 0) + 1.7, z), sx = Math.cos(out + a), sz = -Math.sin(out + a); let n = 0, k = 0; for (const u of [-0.08, 0, 0.08]) for (const v of [0.015, 0.06, 0.11]) { const p = new V(m.x + sx * u, top - v - Math.abs(u) * 0.4, m.z + sz * u), d = p.clone().sub(eye), L = d.length(); ray.set(eye, d.normalize()); ray.near = L - 12; ray.far = L - 0.02; k++; if (!ray.intersectObject(M).length) n++; } seen.push(+(n / k).toFixed(2)); }
      rows.push({ r: w.corner ? 'corner' : w.r, seen, off: +Math.hypot(m.x - w.x, m.z - w.z).toFixed(2) }); }
    // and there they stay
    for (let i = 0; i < 240; i++) R.step(1, 1 / 60); const drift = Math.max(...up.map((m, i) => m.dead ? 0 : Math.hypot(m.x - before[i][0], m.z - before[i][1])));
    E('dropGarrison')(c); F.garrison = was; [P.x, P.y, P.z] = at; E('APPEAR').all = false; return { rows, drift: +drift.toFixed(2) }; });
  const mean = k => +(r.rows.reduce((a, q) => a + q.seen[k], 0) / r.rows.length).toFixed(2); console.log(r.rows.length, 'on towers; of a helm seen from 60 m, from the left, ahead, from the right:', mean(0), mean(1), mean(2), 'moved', r.drift, J(r.rows.slice(0, 4)));
  assert.ok(r.rows.length > 15); for (const k of [0, 1, 2]) assert.ok(mean(k) > 0.6, 'their helms can be seen: ' + J(r.rows)); assert.ok(r.drift < 0.3, 'they stay at the breastwork: ' + r.drift);
});

test('soldiers are to be seen from 150 m, on whatever side you stand', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, P = R.player, out = []; for (const a of [0, 0.4, 0.785, 1.2, 2.356, 3.9]) { const m = __H.make('soldier', 'dom'), folk = E('makeCitizen')(R.cities[0], 'merchant', 'dom', 0, 0, null); for (const q of [m, folk]) { q.x = P.x + Math.sin(a) * 148; q.z = P.z + Math.cos(a) * 148; q.y = R.groundAt(q.x, q.z); q.rig.g.position.set(q.x, q.y, q.z); } E('farFolk')(); out.push([a, m.rig.g.visible, folk.rig.g.visible]); __H.drop(m); __H.drop(folk); } return out; });
  console.log(J(r)); for (const q of r) assert.ok(q[1], 'a soldier 148 m off: ' + J(q));
});

test('nothing went wrong on the way', () => { assert.deepEqual(errors, []); });
