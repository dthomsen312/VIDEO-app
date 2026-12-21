// An animal's figure made once for its kind, coat and variety (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy ... It needs to play smooth as possible"). Each animal that appears (about one every 1.6 s walking on seed
// 4242) built its whole figure afresh (`makeAnimal`, `SkinB.build`: every point of every part placed, turned and coloured, 0.3 to
// 1.1 ms), though a deer is the same deer every time, and none was ever let go: each figure drawn stayed on the graphics card for
// the rest of the visit. A figure's shape is the same for the same kind, coat and variety; its bones, skeleton and mesh are its own.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/animalgeo.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => __pump(3, 33));
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && document.getElementById('title').hidden && document.getElementById('loading').hidden))) break; await sleep(500); }
  await page.evaluate(() => { realmstead.INTRO && (realmstead.INTRO.on = false); });
});
after(async () => { if (browser) await browser.close(); });

// every kind, variety and coat an animal is made in: each kind's varieties, the horses' coats and the cart horses'
const ALL = `() => { const E = __E, V = E('VARIANTS'), out = [];
  for (const k of Object.keys(E('FAUNA'))) { const n = (V[k] || [{}]).length; for (let v = 0; v < n; v++) out.push([k, v, undefined]); }
  for (const c of E('COATS').concat(['#8a8580'])) out.push(['horse', 0, c]);
  return out; }`;
// a figure's shape as arrays, to compare
const SHAPE = `(g) => { const o = {}; for (const n of ['position', 'normal', 'color', 'skinIndex', 'skinWeight']) o[n] = Array.from(g.attributes[n].array); o.index = Array.from(g.index.array); return o; }`;

test('an animal made again in the same kind, coat and variety takes the figure already made; its bones and mesh its own', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, made = [], mk = (...a) => { const x = __E('makeAnimal')(...a); made.push(x); return x; }; window.__noDraw = true;
    const a = mk('deer', undefined, 0), b = mk('deer', undefined, 0), c = mk('deer', undefined, 1), d = mk('deer', undefined, 7), h1 = mk('horse', '#a0603a'), h2 = mk('horse', '#a0603a'), h3 = mk('horse', '#2e2a28');
    const out = { same: a.mesh.geometry === b.mesh.geometry, variety: a.mesh.geometry !== c.mesh.geometry,
      past: d.mesh.geometry === mk('deer', undefined, 2).mesh.geometry, coat: h1.mesh.geometry === h2.mesh.geometry && h1.mesh.geometry !== h3.mesh.geometry,
      own: a.mesh !== b.mesh && a.mesh.skeleton !== b.mesh.skeleton && a.inner !== b.inner && a.g !== b.g && a.mesh.skeleton.bones[0] !== b.mesh.skeleton.bones[0] };
    for (const x of made) R.scene.remove(x.g);
    window.__noDraw = false; return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(r.same, 'a second deer of the same variety takes the first one\'s figure');
  assert.ok(r.variety, 'another variety has a figure of its own');
  assert.ok(r.past, 'a variety past the last is the last, as before');
  assert.ok(r.coat, 'a horse\'s coat has a figure of its own, shared by horses of that coat');
  assert.ok(r.own, 'each animal\'s mesh, skeleton and bones its own');
  assert.deepEqual(errors, []);
});

test('every kind, variety and coat: the figure taken again the same as one built afresh', { timeout: 300000 }, async () => {
  const r = await page.evaluate(([ALL, SHAPE]) => {
    const R = realmstead, E = __E, mk = E('makeAnimal'), all = eval(ALL)(), shape = eval(SHAPE), bad = [], made = [];
    window.__noDraw = true;
    for (const [k, v, c] of all) {
      const a = mk(k, c, v), b = mk(k, c, v); made.push(a, b);
      if (a.mesh.geometry !== b.mesh.geometry) bad.push(k + v + (c || '') + ' not shared');
      if (E('typeof SKINGEO') !== 'undefined') E('SKINGEO.clear()');
      const f = mk(k, c, v); made.push(f);
      const A = shape(b.mesh.geometry), F = shape(f.mesh.geometry);
      for (const n in A) if (A[n].length !== F[n].length || A[n].some((x, i) => x !== F[n][i])) { bad.push(k + v + (c || '') + ' ' + n + ' differs'); break; }
      if (JSON.stringify(a.slots) !== JSON.stringify(f.slots)) bad.push(k + v + (c || '') + ' slots differ');
      if (b.mesh.skeleton.bones.length !== f.mesh.skeleton.bones.length) bad.push(k + v + (c || '') + ' bones differ');
    }
    for (const x of made) R.scene.remove(x.g);
    window.__noDraw = false; return { n: all.length, bad };
  }, [ALL, SHAPE]);
  console.log(JSON.stringify({ n: r.n, bad: r.bad.slice(0, 12) }));
  assert.ok(r.n >= 50, 'kinds, varieties and coats: ' + r.n);
  assert.deepEqual(r.bad, [], 'the same figures');
  assert.deepEqual(errors, []);
});

test('animals appearing and dying a hundred times leave a few figures on the graphics card, not a hundred', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, E = __E, kill = E('killMob');
    const fw = R.camera.getWorldDirection(new THREE.Vector3()); fw.y = 0; fw.normalize();
    // the world's own new drawings meanwhile, as a baseline: settled first, then as many frames with no animal made
    window.__noDraw = false; for (let i = 0; i < 60; i++) __pump(1, 16.7);
    const c0 = R.renderer.info.memory.geometries; for (let i = 0; i < 50; i++) __pump(1, 16.7); const c1 = R.renderer.info.memory.geometries;
    const g0 = R.renderer.info.memory.geometries, geos = new Set(), times = [];
    // kinds the artist made no model of, so their figures are what is drawn near
    const kinds = [['rabbit', 0], ['rabbit', 1], ['chicken', 0], ['snake', 2]];
    for (let round = 0; round < 25; round++) {
      const ms = kinds.map(([k, v], i) => { const t = performance.now(); R.spawnAnimal(k, P.x + fw.x * 7 + (i - 1.5) * 1.2, P.z + fw.z * 7, { v }); times.push(performance.now() - t); return R.mobs[R.mobs.length - 1]; });
      __pump(1, 16.7);
      for (const m of ms) { geos.add(m.rig.mesh.geometry); kill(m, false); }
      __pump(1, 16.7);
    }
    const s = times.slice().sort((a, b) => a - b);
    const g1 = R.renderer.info.memory.geometries;
    return { made: times.length, figures: geos.size, base: c1 - c0, grew: g1 - g0, more: (g1 - g0) - (c1 - c0), median: +s[s.length >> 1].toFixed(3), p90: +s[Math.floor(s.length * 0.9)].toFixed(3) };
  });
  console.log(JSON.stringify(r));
  assert.equal(r.made, 100, 'a hundred animals made');
  assert.ok(r.figures <= 4, 'four figures among them: ' + r.figures);
  assert.ok(r.more <= 10, 'a few more on the graphics card than the world made meanwhile by itself, not a hundred: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('an animal\'s death leaves the figure drawn for the others of its kind', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, kill = __E('killMob');
    const fw = R.camera.getWorldDirection(new THREE.Vector3()); fw.y = 0; fw.normalize();
    R.spawnAnimal('rabbit', P.x + fw.x * 6, P.z + fw.z * 6, { v: 2 }); const a = R.mobs[R.mobs.length - 1];
    R.spawnAnimal('rabbit', P.x + fw.x * 6 + 1, P.z + fw.z * 6, { v: 2 }); const b = R.mobs[R.mobs.length - 1];
    let gone = 0; b.rig.mesh.geometry.addEventListener('dispose', () => gone++);
    __pump(2, 16.7); kill(a, false); for (let i = 0; i < 30; i++) __pump(1, 16.7);
    const g = b.rig.mesh.geometry;
    return { dead: a.dead, alive: !b.dead, disposed: gone, points: g.attributes.position.count, inScene: !!b.rig.g.parent, mat: b.rig.mesh.material.visible !== false };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.dead && r.alive, 'one dead, one alive');
  assert.equal(r.disposed, 0, 'the figure was not let go');
  assert.ok(r.points > 100 && r.inScene && r.mat, 'the living one still drawn with it');
  assert.deepEqual(errors, []);
});
