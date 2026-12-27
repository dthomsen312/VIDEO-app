// People of one body and gear share one shape (the owner, 20 December: "It's literally unplayable because it's so choppy and so
// laggy ... It needs to play smooth as possible"). Each person drawn as the old jointed figure (`makeRig`: every townsperson,
// soldier and villager past the nearest few) built its whole shape afresh, every point of every part placed, turned and
// coloured (0.5 to 1 ms, now and then several), and kept it on the graphics card for good, though a body's shape is set by its
// body, gear and helm alone (`pplClay` sets the build, hair and beard; only the colours are a person's own).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/peoplegeo.test.mjs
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
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000);
  await page.evaluate(() => { realmstead.INTRO && (realmstead.INTRO.on = false); __pump(5);
    // every figure made: what it was made from, the figure, and its time
    window.__mr = [];
    __E('makeRig=(f=>function(o){ const t=performance.now(), R=f.apply(this,arguments); window.__mr.push({ o, R, ms: performance.now()-t }); return R; })(makeRig)');
    // a shape's points, hashed bit for bit
    window.__hash = a => { const I = new Int32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let h1 = 2166136261, h2 = 5381; for (let i = 0; i < I.length; i++) { h1 = Math.imul(h1 ^ I[i], 16777619); h2 = (Math.imul(h2, 33) + I[i]) | 0; } return a.length + ':' + (h1 >>> 0) + ':' + (h2 >>> 0); };
    // the people made: 12 soldiers, 2 archers, a captain of a realm; 60 townsfolk of a town of another, every trade by turns
    const R = realmstead, P = R.player, F = R.factions.filter(f => f.id !== P.fac && f.id !== 'outlaws' && !f.fallen);
    const c = R.cities.find(c => c.t && c.t.fac && c.t.fac !== F[0].id && R.factions.find(f => f.id === c.t.fac && !f.fallen) && c.houses.some(h => h.kind === 'house'));
    window.__people = { soldiers: [], folk: [] };
    for (let i = 0; i < 15; i++) window.__people.soldiers.push(R.spawnUnit('soldier', F[0].id, P.x + 30 + i, P.z + 30, 'patrol', { archer: i >= 12 && i < 14, elite: i === 14 }));
    const J = __E('folkJobs')(c).concat(['guard']), homes = c.houses.filter(h => h.kind === 'house');
    for (let i = 0; i < 60; i++) window.__people.folk.push(__E('makeCitizen')(c, J[i % J.length], c.t.fac, P.x + 30 + (i % 10), P.z + 40 + Math.floor(i / 10), J[i % J.length] === 'guard' ? null : homes[i % homes.length]));
  });
});
after(async () => { if (browser) await browser.close(); });

test('people whose shapes are the same point for point share one shape, each with colours of its own', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    const all = window.__people.soldiers.concat(window.__people.folk), byShape = new Map(), cols = new Set();
    for (const m of all) { __E('rigWhole')(m.rig); const g = m.rig.mesh.geometry, k = __hash(g.attributes.position.array) + '|' + __hash(g.attributes.skinIndex.array) + '|' + __hash(g.index.array);
      const s = byShape.get(k) || byShape.set(k, { n: 0, pos: new Set(), nor: new Set(), si: new Set(), sw: new Set(), idx: new Set() }).get(k);
      s.n++; s.pos.add(g.attributes.position); s.nor.add(g.attributes.normal); s.si.add(g.attributes.skinIndex); s.sw.add(g.attributes.skinWeight); s.idx.add(g.index); cols.add(g.attributes.color); }
    const S = [...byShape.values()];
    return { people: all.length, shapes: S.length, inShared: S.filter(s => s.n > 1).reduce((a, s) => a + s.n, 0), unshared: S.filter(s => s.pos.size > 1 || s.nor.size > 1 || s.si.size > 1 || s.sw.size > 1 || s.idx.size > 1).length, buffers: S.reduce((a, s) => a + s.pos.size, 0), ownColours: cols.size };
  });
  console.log(JSON.stringify(r));
  assert.equal(r.ownColours, r.people, 'every person\'s colours their own');
  assert.ok(r.inShared >= r.people / 2, 'most of the people made have a shape someone else has too: ' + JSON.stringify(r));
  assert.equal(r.unshared, 0, 'each shape made once, all who have it sharing its points, normals, bones and triangles: ' + JSON.stringify(r));
});

test('a figure made in a shape already made is the same as made afresh, point for point, its colours too', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => {
    // one of each shape made so far, made twice more from the same look (the second surely in the shape kept), and once afresh
    const seen = new Map(); for (const e of window.__mr) { __E('rigWhole')(e.R); const g = e.R.mesh.geometry, k = __hash(g.attributes.position.array) + '|' + __hash(g.index.array); if (!seen.has(k)) seen.set(k, e.o); }
    const out = { kinds: seen.size, differ: [] }, made = [];
    for (const [k, o] of seen) {
      const A1 = __E('makeRig')(o), A = __E('makeRig')(o);
      let B; try { try { __E('PGEO.off=true'); } catch (e) {} B = __E('makeRig')(o); } finally { try { __E('PGEO.off=false'); } catch (e) {} }
      const ga = A.mesh.geometry, gb = B.mesh.geometry;
      for (const n of ['position', 'normal', 'color', 'skinIndex', 'skinWeight']) { const a = ga.attributes[n].array, b = gb.attributes[n].array; let bad = a.length !== b.length || a.constructor !== b.constructor; for (let i = 0; !bad && i < a.length; i++) if (!Object.is(a[i], b[i])) bad = true; if (bad) out.differ.push(k + ' ' + n); }
      { const a = ga.index.array, b = gb.index.array; let bad = a.length !== b.length || a.constructor !== b.constructor; for (let i = 0; !bad && i < a.length; i++) if (a[i] !== b[i]) bad = true; if (bad) out.differ.push(k + ' index'); }
      if (JSON.stringify(A.slots) !== JSON.stringify(B.slots)) out.differ.push(k + ' slots');
      if (ga.boundingSphere.radius !== gb.boundingSphere.radius || !ga.boundingSphere.center.equals(gb.boundingSphere.center)) out.differ.push(k + ' bounds');
      made.push(A1, A, B);
    }
    for (const R of made) R.g.parent && R.g.parent.remove(R.g);
    return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(r.kinds >= 10, 'shapes tried: ' + r.kinds);
  assert.deepEqual(r.differ, [], 'the same as made afresh');
});

test('repainting one person leaves the others who share their shape as they were', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => {
    const S = window.__people.soldiers.slice(0, 12), a = S[0].rig, b = S[1].rig, before = Float32Array.from(b.mesh.geometry.attributes.color.array);
    const slot = a.slots.tabard ? 'tabard' : 'tunic', s = a.slots[slot];
    __E('rigColor')(a, slot, '#ff0000');
    const ca = a.mesh.geometry.attributes.color.array, cb = b.mesh.geometry.attributes.color.array;
    let changedB = 0; for (let i = 0; i < cb.length; i++) if (cb[i] !== before[i]) changedB++;
    return { slot, red: ca[s[0] * 3] === 1 && ca[s[0] * 3 + 1] === 0 && ca[s[0] * 3 + 2] === 0, changedB };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.red, 'the one repainted is red in its ' + r.slot);
  assert.equal(r.changedB, 0, 'the other is as it was');
});

test('a figure in a shape already made is made in a fraction of the time it takes afresh', { timeout: 120000 }, async () => {   // (the mean of the quickest three quarters: the page's clock steps by a tenth of a millisecond, half of what one takes)
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player, f = R.factions.find(f => f.id !== P.fac && f.id !== 'outlaws' && !f.fallen).id;
    const med = a => { a = a.slice().sort((x, y) => x - y).slice(0, Math.ceil(a.length * 0.75)); return +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(3); }, run = n => { const k = window.__mr.length; for (let i = 0; i < n; i++) R.spawnUnit('soldier', f, P.x + 30 + i * 0.5, P.z + 50, 'patrol'); return window.__mr.slice(k).map(e => { const t = performance.now(); __E('rigWhole')(e.R); return e.ms + performance.now() - t; }); };   // (its body made too: play waits with that until the figure is to be drawn)
    run(10); const kept = run(40);
    let fresh; try { try { __E('PGEO.off=true'); } catch (e) {} fresh = run(40); } finally { try { __E('PGEO.off=false'); } catch (e) {} }
    return { n: kept.length, kept: med(kept), fresh: med(fresh) };
  });
  console.log(JSON.stringify(r));
  assert.equal(r.n, 40);
  assert.ok(r.kept <= r.fresh * 0.5, 'a figure made again in under half the time it takes afresh: ' + JSON.stringify(r));
});

test('no page errors', () => { assert.deepEqual(errors, []); });
