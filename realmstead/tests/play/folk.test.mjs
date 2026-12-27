// People who look the same near and far. The owner, playing on 19 December: "there's a weird thing that happens when I
// first see NPCs. They have a different skin than when I load in further." A townsperson is drawn three ways: past 34 m
// as a far glimpse (copies of one simple figure), nearer as the old jointed figure, and the twelve nearest within 32 m
// as the artist's model. Each way chose its own clothes, skin, hair and height: a villager in their realm's red robe and
// hood, pale, 2.2 m tall, far off became a tan peasant of 1.5 m in brown as you came near.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/folk.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

// one person seen three ways from the same place, 12 m off at noon against a blue board: as the artist's model, as the
// old figure (twelve more stand behind the camera, nearer, and have the models), and as the far glimpse (drawn so from
// nearer than it is); the mean colour of their head, body and legs read from the drawn frame, and how tall they stand
const FIG = `async (o) => {
  const R = realmstead, P = R.player, T = THREE, S = R.scene, cam = R.camera;
  const wait = () => new Promise(r => setTimeout(r, 0));
  R.setTime(Math.floor(R.time / 3) * 3 + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 5; w.amt = 0;
  // (the light held still while they are drawn three ways: the clock and the clouds' shadows went on between the shots,
  // the sun turning and a cloud's edge passing over them in one look and not the next, and their colours, compared at a
  // few units in sunlight, came out of it with or without a change in how they are drawn)
  const T0 = R.time, CV = R.PAINTU.cloud.value, CX = CV.x, CY = CV.y, still = () => { R.setTime(T0); CV.x = CX; CV.y = CY; };
  const F0 = window.__fig || (window.__fig = { x: R.spawn.x, z: R.spawn.z });
  const D = 12;
  const ray = new T.Raycaster(); ray.camera = cam;
  // (a clear line to them over dry, level ground)
  const clear = () => { const C = cam.position.clone(), f = new T.Vector3(Math.sin(R.cam.yaw), 0, Math.cos(R.cam.yaw)), sd = new T.Vector3(f.z, 0, -f.x);
    for (const d of [D - 2, D, D + 2, D + 4]) { const x = C.x + f.x * d + sd.x * 2.5, z = C.z + f.z * d + sd.z * 2.5, g = R.groundAt(x, z); if (g < 1 || R.slopeAt(x, z) > 0.3) return false;
      const tgt = new T.Vector3(x, g + 1.1, z), dir = tgt.clone().sub(C), L = dir.length(); ray.set(C, dir.normalize()); ray.far = L + 3;
      const hit = ray.intersectObjects(S.children, true).find(h => h.object.visible && h.distance > 1.5 && !h.object.isSkinnedMesh && !(h.object.isInstancedMesh && h.object.count === 0));
      if (hit && hit.distance < L + 2.5) return false; }
    return true; };
  const put = () => { P.x = F0.x; P.z = F0.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vy = 0; R.cam.dist = 4; R.cam.pitch = 0.1; };
  if (F0.yaw === undefined) {
    for (let tries = 0; tries < 8 && F0.yaw === undefined; tries++) {
      if (tries) { F0.x = R.spawn.x + (tries % 2 ? 1 : -1) * 40 * Math.ceil(tries / 2); F0.z = R.spawn.z + 25 * tries; }
      put(); for (let i = 0; i < 20; i++) __pump(1, 16.7); await wait();
      for (let k = 0; k < 24; k++) { R.cam.yaw = k * Math.PI / 12; for (let i = 0; i < 4; i++) __pump(1, 16.7); if (clear()) { F0.yaw = R.cam.yaw; break; } }
    }
    if (F0.yaw === undefined) return { none: true };
  }
  put(); R.cam.yaw = F0.yaw; for (let i = 0; i < 6; i++) __pump(1, 16.7);
  // (the lens drawn in, so they stand large in the frame: six pixels in is then well inside a head)
  cam.zoom = 2.5; cam.updateProjectionMatrix();
  const C = cam.position.clone(), f = new T.Vector3(Math.sin(F0.yaw), 0, Math.cos(F0.yaw)), sd = new T.Vector3(f.z, 0, -f.x);
  const X = C.x + f.x * D + sd.x * 2.5, Z = C.z + f.z * D + sd.z * 2.5, G = R.groundAt(X, Z);
  // (a blue no one wears: on grey, a helm's grey went unseen)
  const bd = new T.Mesh(new T.PlaneGeometry(5, 4.5), new T.MeshBasicMaterial({ color: 0x2848c8, fog: false }));
  bd.position.set(X + f.x * 2, G + 1.6, Z + f.z * 2); bd.lookAt(C.x, G + 1.6, C.z); S.add(bd);
  const fid = R.factions.find(q => q.id !== P.fac && q.id !== 'outlaws' && (!o.style || R.styleOf(q.id).helm === o.style)).id;
  // (the same person each run: their look is drawn at random, so a run's checks were of whoever came)
  const r0 = Math.random; let rs = (o.seed || 1) * 7919 % 2147483647; Math.random = () => (rs = rs * 16807 % 2147483647) / 2147483647;
  let m; try { m = R.spawnUnit(o.kind, fid, X, Z, 'idle', o.extra || {}); } finally { Math.random = r0; }
  const decoys = [];
  let away = false;
  // (no one else near them or the camera: they are put back before each frame, but think within it, and a beast in sight
  // had an archer loosing an arrow every frame turned to it, his arm up, and a villager running from one, her legs moving
  // between the two frames drawn; taken out as they are at the end)
  const keepOff = () => { for (const q of R.mobs) if (q !== m && !q.dead && !decoys.includes(q) && (Math.hypot(q.x - X, q.z - Z) < 50 || Math.hypot(q.x - C.x, q.z - C.z) < 50)) {
      q.dead = true; q.hp = 0; q.hidden = true; if (q.rig && q.rig.g) S.remove(q.rig.g); } };
  const pin = () => { still(); m.x = away ? C.x - f.x * 150 : X; m.z = away ? C.z - f.z * 150 : Z; m.face = Math.atan2(C.x - X, C.z - Z); m.goal = null; m.moving = false; m.atk = 0;
    for (const q of decoys) { q.goal = null; q.moving = false; } keepOff(); };
  const settle = async n => { for (let i = 0; i < n; i++) { pin(); __pump(1, 16.7); if (i % 10 === 9) await wait(); } pin(); };
  const shot = () => { window.__noDraw = false; R.POST.reset = true; for (let i = 0; i < 2; i++) { pin(); __pump(1, 16.7); } window.__noDraw = true;
    const gl = R.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { W, H, px }; };
  const out = { fac: fid };
  for (const tier of ['model', 'clay', 'glimpse']) {
    R.setFolkFar(tier === 'glimpse' ? D - 6 : 34);
    if (tier === 'clay') for (let i = 0; i < 13; i++) { const a = Math.PI + (i - 6) * 0.14, d = 3 + (i % 3) * 0.8; decoys.push(R.spawnUnit('villager', fid, C.x + Math.sin(F0.yaw + a) * d, C.z + Math.cos(F0.yaw + a) * d, 'idle')); }
    if (tier === 'glimpse') for (const q of decoys) { q.dead = true; q.hidden = true; }
    away = false; await settle(40);
    const got = m.ppl ? 'model' : m.rig.g.visible ? 'clay' : 'glimpse';
    // (the skin and hair each way was given: the model's as its paint and tint show them)
    if (tier === 'model' && m.ppl) { const F = m.ppl, L = m.rig.pl, T0 = R.PPL_TONE[F.key], mats = F.mesh.material.map((x, i) => [F.model.B.groups[i].k, x]);
      const sk = mats.find(([k]) => /Regular_|Superhero_/.test(k)), hr = mats.find(([k]) => /Hair/.test(k)), shown = (x, b) => '#' + new T.Color(b).multiply(x.color).getHexString();
      out.look = { skin: L.skin, hair: L.hair, helm: L.helm, crown: L.crown, model: { skin: sk ? shown(sk[1], T0.head.skin[1]) : null, hair: hr && hr[1].visible ? shown(hr[1], T0.head.hair[1]) : null },
        clay: { skin: m.rig.look.skin, hair: m.rig.look.hair }, far: { skin: m.rig.far.skin, top: m.rig.far.top } }; }
    // (drawn with them, then with them gone: what changed is them)
    const A = shot(); away = true; await settle(30); const B = shot(); away = false;
    const { W, H } = A, scr = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (p.y + 1) / 2 * H]; };
    const feet = scr(new T.Vector3(X, G, Z)), head = scr(new T.Vector3(X, G + 2.5, Z)), mpp = 2.5 / (head[1] - feet[1]), hh = head[1] - feet[1];
    const x0 = Math.max(9, Math.floor(feet[0] - hh * 0.45)), x1 = Math.min(W - 10, Math.ceil(feet[0] + hh * 0.45)), y0 = Math.max(9, Math.floor(feet[1] + hh * 0.1)), y1 = Math.min(H - 10, Math.ceil(head[1]));
    // (what changed between the two frames is them)
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, mk = new Uint8Array(bw * bh);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = (y * W + x) * 4; mk[(y - y0) * bw + x - x0] = Math.abs(A.px[q] - B.px[q]) + Math.abs(A.px[q + 1] - B.px[q + 1]) + Math.abs(A.px[q + 2] - B.px[q + 2]) > 30 ? 1 : 0; }
    const erode = a => { const b = new Uint8Array(a.length); for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) { const i = y * bw + x; b[i] = a[i] && a[i - 1] && a[i + 1] && a[i - bw] && a[i + bw] && a[i - bw - 1] && a[i - bw + 1] && a[i + bw - 1] && a[i + bw + 1] ? 1 : 0; } return b; };
    // (their outline, for how tall they stand; their colours from six pixels in, past what the painted frame brings in
    // from round them: on a red board and a blue one a head reads the same from there)
    const m1 = erode(mk); let core = m1; for (let k = 1; k < 6; k++) core = erode(core);
    // (the crown of the head: the highest row of them 8 cm wide within 15 cm of the line they stand on, not the spear
    // held upright at their side nor a crown's points above it)
    const per = {}, minW = Math.max(4, Math.round(0.08 / mpp)), mid = 0.15 / mpp; let top = -1, px = 0;
    // (the line they stand on as drawn: a camera looking down draws the upright leaning off the middle of the frame, 6
    // degrees where they stand, so a head as slim as a person's stood off a line drawn straight up from their feet)
    const up = y => feet[0] + (head[0] - feet[0]) * (y + y0 - feet[1]) / (head[1] - feet[1]);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (m1[y * bw + x]) { px++; if (Math.abs(x + x0 - up(y)) < mid) per[y] = (per[y] || 0) + 1; }
    for (const y in per) if (per[y] >= minW && +y > top) top = +y;
    top += y0;
    const rows = []; for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (core[y * bw + x]) { const q = ((y + y0) * W + x + x0) * 4; rows.push([x + x0, y + y0, A.px[q], A.px[q + 1], A.px[q + 2]]); }
    // (bands by height above the ground: the legs from 0.25 to 0.45 of their height, the body to 0.75, the head the top 0.12)
    const tall = (top - feet[1]) * mpp, band = (a, b) => { const s = rows.filter(r => (r[1] - feet[1]) * mpp >= a * tall && (r[1] - feet[1]) * mpp <= b * tall); const n = s.length || 1; return { n: s.length, rgb: [0, 1, 2].map(k => Math.round(s.reduce((t, r) => t + r[2 + k], 0) / n)) }; };
    // (their build, in metres: in each row the run of them through the middle of their head (an artist's figure stands
    // with its weight on one foot, its head off the line it stands on); the head's width, the middle of the runs from 0.9
    // to 0.97 of their height)
    let sx = 0, sn = 0; for (let y = Math.max(0, Math.round(top - y0 - 0.1 * tall / mpp)); y <= Math.min(bh - 1, top - y0); y++) for (let x = 0; x < bw; x++) if (m1[y * bw + x]) { sx += x; sn++; }
    const cx = sn ? Math.round(sx / sn) : Math.round(feet[0]) - x0, reach = Math.round(0.1 / mpp), run = y => { const r = y - y0; if (r < 0 || r >= bh) return 0; let c = -1;
      for (let d = 0; d <= reach && c < 0; d++) { if (m1[r * bw + cx + d]) c = cx + d; else if (m1[r * bw + cx - d]) c = cx - d; }
      if (c < 0) return 0; let a = c, b = c; while (a > 0 && m1[r * bw + a - 1]) a--; while (b < bw - 1 && m1[r * bw + b + 1]) b++; return (b - a + 1) * mpp; };
    const at = h => Math.round(feet[1] + h * tall / mpp), runs = (a, b) => { const w = []; for (let y = at(a); y <= at(b); y++) w.push(run(y)); return w.sort((p, q) => p - q); };
    // (the shoulders: across the arms, from the outermost of them to the outermost within 0.35 m of the head's middle,
    // the middle of the rows from 0.74 to 0.82 of their height: the run through the middle took the arms only where
    // they touched the body, 0.40 m one moment and 0.58 m the next for one body)
    const span = y => { const r = y - y0; if (r < 0 || r >= bh) return 0; const w = Math.round(0.35 / mpp); let a = -1, b = -1;
      for (let x = Math.max(0, cx - w); x <= Math.min(bw - 1, cx + w); x++) if (m1[r * bw + x]) { if (a < 0) a = x; b = x; } return a < 0 ? 0 : (b - a + 1) * mpp; };
    const spans = []; for (let y = at(0.74); y <= at(0.82); y++) spans.push(span(y)); spans.sort((p, q) => p - q);
    const hw = runs(0.9, 0.97), shape = { headW: +hw[hw.length >> 1].toFixed(3), shoulderW: +spans[spans.length >> 1].toFixed(3) };
    out[tier] = { got, px, tall: +tall.toFixed(2), head: band(0.88, 1), body: band(0.5, 0.75), legs: band(0.25, 0.45), shape };
  }
  for (const q of [m, ...decoys]) { q.dead = true; q.hp = 0; q.hidden = true; }
  for (let i = 0; i < 3; i++) __pump(1, 16.7);
  for (const q of [m, ...decoys]) { const k = R.mobs.indexOf(q); if (k >= 0) R.mobs.splice(k, 1); if (q.rig && q.rig.g) S.remove(q.rig.g); }
  for (let i = 0; i < 30; i++) __pump(1, 16.7);
  S.remove(bd); R.setFolkFar(34); cam.zoom = 1; cam.updateProjectionMatrix();
  return out;
}`;

// CIE76 colour difference of two sRGB colours (0 to 255)
const lab = ([r, g, b]) => {
  const L = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, R = L(r), G = L(g), B = L(b);
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; };
const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

before(async () => {
  browser = await launch();
  // (a big frame, so a head 12 m off is more than a few pixels across)
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => __pump(5));
});
after(async () => { if (browser) await browser.close(); });

// The twelve nearest are drawn as the artist's models, lent from a pool of sixteen, each made for one body. A pool full
// of townsfolk's bodies had none for a soldier: after a walk through a village the soldiers stayed the old figure close up
test('a soldier close by has the artist model after a crowd of townsfolk', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, C = R.camera.position, wait = () => new Promise(r => setTimeout(r, 0));
    const fid = R.factions.find(q => q.id !== P.fac && q.id !== 'outlaws').id, stay = q => { q.goal = null; q.moving = false; };
    const gone = q => { q.dead = true; q.hp = 0; q.hidden = true; const k = R.mobs.indexOf(q); if (k >= 0) R.mobs.splice(k, 1); if (q.rig && q.rig.g && q.rig.g.parent) q.rig.g.parent.remove(q.rig.g); };
    // (crowds of twelve townsfolk round the camera, one after another, till the pool is full of their bodies)
    for (let round = 0; round < 12 && R.PPL_POOL.length < 16; round++) {
      const crowd = []; for (let i = 0; i < 12; i++) { const a = i * 0.52, d = 4 + (i % 4); crowd.push(R.spawnUnit('villager', fid, C.x + Math.sin(a) * d, C.z + Math.cos(a) * d, 'idle')); }
      for (let i = 0; i < 40; i++) { crowd.forEach(stay); __pump(1, 16.7); if (i % 10 === 9) await wait(); }
      crowd.forEach(gone); for (let i = 0; i < 30; i++) __pump(1, 16.7); await wait();
    }
    const pool = R.PPL_POOL.map(F => F.key).sort().join(',');
    const s = R.spawnUnit('soldier', fid, C.x + 5, C.z + 5, 'idle');
    for (let i = 0; i < 40; i++) { stay(s); __pump(1, 16.7); if (i % 10 === 9) await wait(); }
    const out = { pool, model: !!s.ppl, key: s.ppl && s.ppl.key, size: R.PPL_POOL.length };
    gone(s); for (let i = 0; i < 30; i++) __pump(1, 16.7);
    return out;
  });
  assert.ok(r.model && r.key === 'soldier_m', 'the soldier close by has the soldier model: ' + JSON.stringify(r));
  assert.ok(r.size <= 16, 'the pool keeps to sixteen: ' + JSON.stringify(r));
});

// (seeded: a peasant woman with black hair, a fair peasant man, a pale blonde woman in the other colourway)
for (const [name, o] of [['a villager', { kind: 'villager', seed: 7 }], ['another villager', { kind: 'villager', seed: 14 }], ['a third villager', { kind: 'villager', seed: 5 }],
  ['a soldier', { kind: 'soldier', seed: 3 }], ['an archer', { kind: 'soldier', extra: { archer: true }, seed: 9 }], ['a ruler', { kind: 'king', seed: 2 }]]) {
  test(name + ' wears the same clothes, skin and hair, and stands as tall, near and far', { timeout: 300000 }, async () => {
    const r = await page.evaluate(`(${FIG})(${JSON.stringify(o)})`);
    assert.ok(!r.none, 'a clear place to look from');
    assert.deepEqual([r.model.got, r.clay.got, r.glimpse.got], ['model', 'clay', 'glimpse'], 'seen all three ways: ' + JSON.stringify(r));
    for (const t of ['model', 'clay', 'glimpse']) assert.ok(r[t].px > 150 && r[t].head.n > 8 && r[t].body.n > 20 && r[t].legs.n > 10, t + ' drawn: ' + JSON.stringify(r));
    // given the same skin and hair, near and far
    const L = r.look, hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lk = JSON.stringify(L);
    assert.ok(L && L.model.skin && dE(hx(L.model.skin), hx(L.skin)) < 3 && L.clay.skin === L.skin && L.far.skin === L.skin, 'the same skin: ' + lk);
    assert.ok(L.clay.hair === L.hair && (L.helm || dE(hx(L.model.hair), hx(L.hair)) < 3) && (L.helm || L.crown || L.far.top === L.hair), 'the same hair: ' + lk);
    // and seen the same: their clothes' colours close, and their heads (smaller, and not the same shape each way, so lit
    // a little differently) near enough; the same height
    const why = JSON.stringify({ model: r.model, clay: r.clay, glimpse: r.glimpse });
    for (const t of ['clay', 'glimpse']) {
      assert.ok(Math.abs(r[t].tall / r.model.tall - 1) < 0.1, `${t} stands ${r[t].tall} m against the model's ${r.model.tall} m: ` + why);
      for (const b of ['body', 'legs', 'head']) {
        const d = dE(r.model[b].rgb, r[t][b].rgb), lim = b === 'head' ? 24 : 16;
        assert.ok(d < lim, `${b}: the ${t} differs from the model by ${d.toFixed(1)} (model ${r.model[b].rgb}, ${t} ${r[t][b].rgb}): ` + why);
      }
    }
    // and built as the model is (the owner: "I just want to see the game look more realistic"): the old figure was a big
    // round head with a cartoon face on a chunky body, the far glimpse an egg with a big head: a head the model's size
    // on shoulders as broad (for the unarmed: a spear or a shield at the side widens a soldier's)
    const ms = r.model.shape;
    for (const t of ['clay', 'glimpse']) {
      const sh = r[t].shape;
      assert.ok(Math.abs(sh.headW / ms.headW - 1) < 0.3, `the ${t}'s head is ${sh.headW} m wide against the model's ${ms.headW}: ` + why);
      if (o.kind !== 'soldier') assert.ok(Math.abs(sh.shoulderW / ms.shoulderW - 1) < 0.25, `the ${t}'s shoulders are ${sh.shoulderW} m broad against the model's ${ms.shoulderW}: ` + why);
    }
  });
}

// The ruler's crown near was a gold ring twice the width of their head, its band above their hair, so it hung in the air
// over them (v177 had made it half as big again, to be seen from afar; afar it is now the far glimpse's to show)
test("a ruler's crown sits on their head", { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, C = R.camera.position, T = THREE;
    const fid = R.factions.find(q => q.id !== P.fac && q.id !== 'outlaws').id, m = R.spawnUnit('king', fid, C.x + 4, C.z + 4, 'idle');
    for (let i = 0; i < 40; i++) { m.goal = null; m.moving = false; __pump(1, 16.7); if (i % 10 === 9) await new Promise(r => setTimeout(r, 0)); }
    const F = m.ppl, out = { model: !!F };
    if (F) {
      // (the head as drawn: every point that moves with it, hair and all, in the head's own frame)
      const mesh = F.mesh; F.g.updateMatrixWorld(true); mesh.skeleton.update();
      const geo = mesh.geometry, pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, bones = mesh.skeleton.bones;
      const gc = (a, i, k) => k === 0 ? a.getX(i) : k === 1 ? a.getY(i) : k === 2 ? a.getZ(i) : a.getW(i);
      const desc = new Set(), add = b => { desc.add(bones.indexOf(b)); b.children.forEach(c => { if (c.isBone) add(c); }); }; add(F.head);
      const inv = new T.Matrix4().copy(F.headA.matrixWorld).invert(), v = new T.Vector3(), o = new T.Vector3(), t = new T.Vector3(), M = new T.Matrix4(), head = new T.Box3();
      for (let i = 0; i < pos.count; i++) {
        let wh = 0, ws = 0; for (let k = 0; k < 4; k++) { const w = gc(sw, i, k); ws += w; if (desc.has(gc(si, i, k))) wh += w; }
        if (ws <= 0 || wh / ws < 0.5) continue;
        v.fromBufferAttribute(pos, i); o.set(0, 0, 0);
        for (let k = 0; k < 4; k++) { const w = gc(sw, i, k) / ws; if (!w) continue; const b = gc(si, i, k); M.multiplyMatrices(bones[b].matrixWorld, mesh.skeleton.boneInverses[b]); t.copy(v).applyMatrix4(M).multiplyScalar(w); o.add(t); }
        head.expandByPoint(o.applyMatrix4(inv));
      }
      const q = (m.pplGear || []).find(q => q.bone === 'head');
      if (q) { const g = q.mesh.geometry; g.computeBoundingBox(); q.mesh.updateMatrix(); const c = g.boundingBox.clone().applyMatrix4(q.mesh.matrix);
        out.head = { w: +(head.max.x - head.min.x).toFixed(3), top: +head.max.y.toFixed(3) }; out.crown = { w: +(c.max.x - c.min.x).toFixed(3), lo: +c.min.y.toFixed(3) }; }
    }
    m.dead = true; m.hp = 0; m.hidden = true; const k = R.mobs.indexOf(m); if (k >= 0) R.mobs.splice(k, 1); if (m.rig.g.parent) m.rig.g.parent.remove(m.rig.g);
    for (let i = 0; i < 20; i++) __pump(1, 16.7);
    return out;
  });
  assert.ok(r.model && r.crown, 'the ruler close by has the model and a crown: ' + JSON.stringify(r));
  assert.ok(r.crown.w < r.head.w * 1.5, 'the crown is no wider than a crown on that head: ' + JSON.stringify(r));
  assert.ok(r.crown.lo < r.head.top - 0.04 && r.crown.lo > r.head.top - 0.12, 'the crown sits down on the head, above the eyes: ' + JSON.stringify(r));
});

// A child in town (the old figure two thirds of a grown man's height) was drawn up close by the artist's grown body at a
// grown man's size
test('a child in town is as small up close as from afar', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const R = realmstead, P = R.player, T = THREE;
    const L = [...R.cities].sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
    for (const c of L.slice(0, 6)) {
      // (a town's folk come out as you come near it)
      // (made a few a frame since edits96, and only once the town's own tick comes round: 20 frames were too few most times)
      let kid = null;
      for (let i = 0; i < 150 && !kid; i++) { P.x = c.x + c.R * 0.4; P.z = c.z; P.y = R.groundAt(P.x, P.z) + 0.1; P.vy = 0; __pump(1, 16.7); kid = (c.folk || []).find(m => m.job === 'child' && !m.dead && !m.hidden); }
      if (!kid) continue;
      const out = { city: c.name };
      for (let i = 0; i < 60; i++) { P.x = kid.x + 5; P.z = kid.z + 5; P.y = R.groundAt(P.x, P.z) + 0.1; P.vy = 0; if (i === 55) window.__noDraw = false; __pump(1, 16.7); if (i === 57) window.__noDraw = true; if (i % 10 === 9) await new Promise(r => setTimeout(r, 0)); }
      if (!kid.ppl) return { city: c.name, noModel: true, d: Math.hypot(kid.x - R.camera.position.x, kid.z - R.camera.position.z) };
      const b = new T.Box3().setFromObject(kid.ppl.mesh), h = b.max.y - b.min.y;
      // the old figure's height, as it stands at the same place
      kid.rig.mesh.visible = true; kid.rig.g.updateMatrixWorld(true); const bc = new T.Box3().setFromObject(kid.rig.mesh); kid.rig.mesh.visible = false;
      return Object.assign(out, { model: +h.toFixed(2), clay: +(bc.max.y - bc.min.y).toFixed(2), glimpse: +(kid.rig.far.w * R.PPL_FAR_H).toFixed(2) });
    }
    return { none: true };
  });
  assert.ok(!r.none, 'a child in some town');
  assert.ok(!r.noModel, 'the child up close has the artist model: ' + JSON.stringify(r));
  // (a child is 0.78 of a grown person's height, 0.86 to 0.98 of the model's: at most 1.41 m; the grown are 1.55 m and up,
  // and the grown body drawn at a grown size stood 1.7 m)
  assert.ok(r.model < 1.45, 'the child up close stands ' + r.model + ' m: ' + JSON.stringify(r));
  assert.ok(Math.abs(r.model / r.clay - 1) < 0.12 && Math.abs(r.model / r.glimpse - 1) < 0.12, 'as tall near as far: ' + JSON.stringify(r));
});

// A friend online was drawn as the old figure (2.2 m, a big round head), while each player sees themselves as the
// artist's ranger
test("a friend online is drawn as the artist's figure, as you see yourself", async () => {
  const r = await page.evaluate(() => { const R = realmstead, a = R.makeAvatar('peer-x', 'uid-x');
    const out = { model: !!a.rig.model, hand: !!a.rig.handR, scene: !!a.rig.g.parent };
    if (a.rig.g.parent) a.rig.g.parent.remove(a.rig.g);
    return out; });
  assert.deepEqual(r, { model: true, hand: true, scene: true });
  assert.deepEqual(errors, []);
});
