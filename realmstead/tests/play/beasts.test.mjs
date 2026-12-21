// The first animal near you without a long frame (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy ... It needs to play smooth as possible"). An animal within 62 m is drawn as the artist's model (`beastTake`), and the
// first of each kind made its shape (`beastBase`), its motions (`beastClips`) and each coat's colours (`beastGeo`) in the frame it
// came near: 1.5 to 2.7 ms each kind on seed 4242, 8 ms the first of all; a herd coming near was lent all in one frame. And the
// white of a blow on a figure (`rigFlashMat`) was drawn with a shader made the first time anything was struck: a frame of the
// first fight made it.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/beasts.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser;
const errors = [];

// a page with the game's insides reachable (`__E`), started on seed 4242; hold: the animals' art kept back until let go
async function open({ hold = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  if (hold) await ctx.route(u => u.pathname.endsWith('/beasts.json'), async route => { await hold; await route.continue(); });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  if (!hold) for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(window.__E && __E('BEASTS.ready')))) break; await sleep(500); }
  await page.evaluate(() => __pump(3, 33));
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
  await page.evaluate(() => { realmstead.INTRO && (realmstead.INTRO.on = false); });
  return page;
}

// every shape and coat the animals can wear, as `beastTake` names them: each kind's coats, and the horses' coats
const WANT = `() => { const E = __E, out = [], kinds = E('Object.keys(BCOAT)');
  for (const kind of kinds) { const L = E('BCOAT[' + JSON.stringify(kind) + ']'); for (let v = 0; v < L.length; v++) out.push({ geo: L[v].k + '|' + kind + v, clips: L[v].k }); }
  for (const c of E('COATS')) out.push({ geo: 'horse|horse' + c, clips: 'horse' });
  return out; }`;
const MISSING = `() => { const B = realmstead.BEASTS, miss = new Set();
  for (const w of (${WANT})()) { if (!B.geo.has(w.geo)) miss.add(w.geo); if (!B.clips.has(w.clips)) miss.add('motions ' + w.clips); }
  return [...miss]; }`;

let page;
before(async () => { browser = await launch(); page = await open(); });
after(async () => { if (browser) await browser.close(); });

test('every animal the artist made, in every coat, has its shape, colours and motions made behind the loading card', { timeout: 120000 }, async () => {
  const miss = await page.evaluate(`(${MISSING})()`);
  const n = await page.evaluate(`(${WANT})().length`);
  console.log(JSON.stringify({ wanted: n, missing: miss.length, first: miss.slice(0, 8) }));
  assert.ok(n >= 40, 'the animals and their coats listed: ' + n);
  assert.deepEqual(miss, [], 'made behind the loading card');
});

test('an animal of each kind coming near in play makes no shape, colours or motions of its own', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, B = R.BEASTS, E = __E; window.__noDraw = true;
    const g0 = B.geo.size, c0 = B.clips.size, made = [];
    for (const n of ['beastBase', 'beastClips', 'beastGeo']) E(n + '=(f=>function(k,...a){ const g=BEASTS.geo.size, c=BEASTS.clips.size, r=f.call(this,k,...a); if(BEASTS.geo.size!==g||BEASTS.clips.size!==c) window.__made.push("' + n + ' "+k); return r; })(' + n + ')');
    window.__made = made;
    const kinds = E('Object.keys(BCOAT)'), ms = [];
    kinds.forEach((k, i) => { const a = i / kinds.length * 6.283, x = P.x + Math.cos(a) * 24, z = P.z + Math.sin(a) * 24;
      R.spawnAnimal(k, x, z, k === 'horse' ? { coat: E('COATS[3]'), v: 0 } : { v: i % E('BCOAT[' + JSON.stringify(k) + '].length') }); ms.push(R.mobs[R.mobs.length - 1]); });
    for (let i = 0; i < 90 && ms.some(m => !m.dead && !(m.rig && m.rig.beast)); i++) __pump(1, 16.7);
    window.__noDraw = false;
    return { kinds: kinds.length, lent: ms.filter(m => m.rig && m.rig.beast).length, unlent: ms.filter(m => !(m.rig && m.rig.beast)).map(m => m.kind + (m.dead ? ' (dead)' : '')),
      g0, g1: B.geo.size, c0, c1: B.clips.size, made };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.lent >= r.kinds - 1, `each kind lent its model: ${r.lent} of ${r.kinds} (${r.unlent.join(', ')})`);
  assert.deepEqual(r.made, [], 'nothing made in play');
  assert.equal(r.g1, r.g0, 'no new shape or colours');
  assert.equal(r.c1, r.c0, 'no new motions');
  assert.deepEqual(errors, []);
});

test('a herd coming near is lent its models one a frame', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, B = R.BEASTS; window.__noDraw = true;
    // away from the animals before, so the herd is all that comes near
    P.x += 420; P.z += 160; P.y = R.groundAt(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0;
    for (let i = 0; i < 4; i++) { __pump(30, 33); P.vx = P.vz = 0; }
    const n0 = B.list.size, want = Math.min(6, 29 - n0), ms = [];
    for (let i = 0; i < want; i++) { const a = i / want * 6.283; R.spawnAnimal('sheep', P.x + Math.cos(a) * 20, P.z + Math.sin(a) * 20, { v: i % 3 }); ms.push(R.mobs[R.mobs.length - 1]); }
    const per = []; let last = B.list.size;
    for (let i = 0; i < 40; i++) { __pump(1, 16.7); const n = B.list.size; per.push(n - last); last = n; if (ms.every(m => m.dead || (m.rig && m.rig.beast))) break; }
    window.__noDraw = false;
    return { n0, want, lent: ms.filter(m => m.rig && m.rig.beast).length, per, most: Math.max(...per) };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.want >= 4, 'room for a herd: ' + r.want);
  assert.equal(r.lent, r.want, 'the whole herd lent its models');
  assert.ok(r.most <= 1, 'at most one a frame: ' + JSON.stringify(r.per));
  assert.deepEqual(errors, []);
});

test('the first blow on an animal is drawn with no new shader', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, B = R.BEASTS; window.__noDraw = true;
    const fw = R.camera.getWorldDirection(new THREE.Vector3()); fw.y = 0; fw.normalize();
    R.spawnAnimal('deer', P.x + fw.x * 5, P.z + fw.z * 5, { v: 0 }); const m = R.mobs[R.mobs.length - 1];
    for (let i = 0; i < 20 && !(m.rig && m.rig.beast); i++) __pump(1, 16.7);
    window.__noDraw = false; __pump(2, 16.7);
    const n0 = R.renderer.info.programs.length, old = R.renderer.info.programs.map(p => p.id);
    for (let i = 0; i < 6; i++) { if (i < 3) { m.hurt = 0.5; m.x = P.x + fw.x * 5; m.z = P.z + fw.z * 5; } __pump(1, 16.7); }
    // and a figure of the old kind, struck
    const f = R.mobs.find(o => !o.dead && o !== m && o.rig && o.rig.mesh && !o.rig.beast && o.rig.g && o.rig.g.visible);
    if (f) for (let i = 0; i < 3; i++) { f.hurt = 0.5; __pump(1, 16.7); }
    const fresh = R.renderer.info.programs.filter(p => !old.includes(p.id)).map(p => p.name);
    return { lent: !!(m.rig && m.rig.beast), struck: !!f, n0, n1: R.renderer.info.programs.length, fresh };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.lent, 'the deer was drawn as its model');
  assert.deepEqual(r.fresh, [], 'no shader made for the white of the blow');
  assert.deepEqual(errors, []);
});

test('animals\' art that comes after the loading card is made a little at a time', { timeout: 600000 }, async () => {
  let go; const hold = new Promise(r => { go = r; });
  const late = await open({ hold });
  const before = await late.evaluate(() => realmstead.BEASTS.ready);
  await late.evaluate(() => {
    window.__noDraw = true; window.__fr = { ms: 0 };
    for (const n of ['beastBase', 'beastClips', 'beastGeo', 'makeBeast']) __E(n + '=(f=>function(...a){ const t=performance.now(), r=f.apply(this,a); window.__fr.ms+=performance.now()-t; return r; })(' + n + ')');
  });
  go();
  for (let i = 0; i < 120; i++) { if (await late.evaluate(() => realmstead.BEASTS.ready)) break; await late.evaluate(() => __pump(1, 16.7)); await sleep(250); }
  const r = await late.evaluate(MISS => {
    const per = [], miss = eval(MISS); let i = 0;
    for (; i < 600; i++) { window.__fr.ms = 0; __pump(1, 16.7); per.push(+window.__fr.ms.toFixed(2)); if (!miss().length) break; }
    const s = per.slice().sort((a, b) => b - a);
    return { ready: realmstead.BEASTS.ready, frames: i + 1, missing: miss().length, slowest: s.slice(0, 5), over2: per.filter(x => x > 2).length };
  }, `(${MISSING})`);
  console.log(JSON.stringify({ before, ...r }));
  assert.equal(before, false, 'the art was held past the loading card');
  assert.ok(r.ready, 'the art came');
  assert.equal(r.missing, 0, 'every shape, coat and motion made in play once it came');
  assert.ok(r.slowest[0] < 4, 'no frame of it over 4 ms: ' + JSON.stringify(r.slowest));
  assert.ok(r.over2 <= 2, 'at most two frames of it over 2 ms: ' + r.over2);
  assert.deepEqual(errors, []);
});
