// Instanced drawings sent for the copies they draw (the owner, 20 December: "It's literally unplayable because it's so choppy and
// so laggy ... It needs to play smooth as possible"). An instanced drawing keeps room for more copies than it draws, and each frame
// its copies were sent to the graphics card whole, room and all: the realm flags (room for 3,000, 9 drawn at the start of seed
// 4242: 223 KB a frame), the far glimpses of people (five drawings with room for 1,200 each, 89 KB each a frame in a town), the
// soft patches under people. Now only the copies drawn are sent (edits86), and the picture is the same.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/instances.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [], phases = {};

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => {
    // drawing stubbed while __STUB (the graphics here are software): three.js does all it does, sending included
    window.__STUB = true; window.__UPL = null;
    for (const P of [WebGL2RenderingContext.prototype, WebGLRenderingContext.prototype]) {
      for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements', 'clear']) if (P[k]) { const o = P[k]; P[k] = function () { if (window.__STUB) return; return o.apply(this, arguments); }; }
      // every part of a buffer sent to the graphics card: the array it came from and its bytes
      const o = P.bufferSubData; P.bufferSubData = function (t, off, src, so, len) {
        if (window.__UPL && src && src.BYTES_PER_ELEMENT) { const n = arguments.length >= 5 && len > 0 ? len : arguments.length >= 4 ? src.length - (so || 0) : src.length; window.__UPL.push([src, n * src.BYTES_PER_ELEMENT]); }
        return o.apply(this, arguments); };
    }
  });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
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
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.prof.warm > 0 && document.getElementById('loading').hidden))) break; await sleep(500); }
  await page.evaluate(() => {
    // the drawings whose copies are written from the first: what each frame sent of them, against what they draw
    window.__named = () => __E(`(()=>{ const L=[['flags',flagIM]]; for(const m of folkIM) L.push(['far folk',m]); for(const m of BLOBS) L.push(['patches',m]); L.push(['lamp pools',LAMPPOOL.m]);
      if(BIRDS.body){ L.push(['birds',BIRDS.body]); L.push(['birds',BIRDS.wings]); } for(const e of GEAR.sets.values()) L.push(['gear',e.mesh]);
      for(const k in DECO.meshes) L.push(['undergrowth',DECO.meshes[k]]); for(const t in blockMesh) L.push(['blocks',blockMesh[t]]); return L.filter(x=>x[1]); })()`);
    window.__frame = () => {
      window.__UPL = []; __pump(1, 16.7); const U = window.__UPL; window.__UPL = null;
      const map = new Map(), add = (nm, m) => { map.set(m.instanceMatrix.array, [nm, m, m.instanceMatrix]); if (m.instanceColor) map.set(m.instanceColor.array, [nm, m, m.instanceColor]); };
      for (const [nm, m] of __named()) add(nm, m);
      realmstead.scene.traverse(o => { if (o.isInstancedMesh && !map.has(o.instanceMatrix.array)) add('other', o); });
      const CS = realmstead.CROWD ? realmstead.CROWD.set : {}; for (const k in CS) for (const e of [...CS[k].L, CS[k].sh]) map.set(e.a, ['people', { count: e.n }, { itemSize: 24 }]);   // (24 numbers a person)
      const f = {}; for (const [src, bytes] of U) { const e = map.get(src); if (!e) continue; const [nm, m, a] = e, use = m.count * a.itemSize * 4;
        const r = f[nm] || (f[nm] = { sent: 0, use: 0, over: 0, n: 0 }); r.sent += bytes; r.use += use; r.over += Math.max(0, bytes - use); r.n++; }
      return f; };
    window.__phase = (nf, step) => { const T = {}; const per = [];
      for (let i = 0; i < nf; i++) { if (step) step(i); const f = __frame(); let s = 0;
        for (const nm in f) { const r = f[nm], t = T[nm] || (T[nm] = { sent: 0, use: 0, over: 0, n: 0 }); t.sent += r.sent; t.use += r.use; t.over += r.over; t.n += r.n; if (nm !== 'other') s += r.sent; }
        per.push(s); }
      per.sort((a, b) => a - b); for (const nm in T) for (const k of ['sent', 'use', 'over']) T[nm][k] = Math.round(T[nm][k] / 1024);
      return { kbFrame: Math.round(per[per.length >> 1] / 1024), kinds: T }; };
  });
  // standing at the start, once the camera is down
  phases.start = await page.evaluate(() => { window.__noDraw = false; __pump(240, 16.7); return __phase(60); });
  // looking round: the undergrowth in view changes
  phases.turn = await page.evaluate(() => __phase(120, () => { realmstead.cam.yaw += 0.03; }));
  // standing in the nearest town, settled, its people about their day
  phases.town = await page.evaluate(() => { const R = realmstead, P = R.player; window.__noDraw = true; R.INTRO.on = false;
    let best = null, bd = 1e9; for (const c of R.cities) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c; } }
    P.x = best.x + 6; P.z = best.z + 6; Object.assign(R.cam, { dist: 8, pitch: 0.32 });
    for (let k = 0; k < 4; k++) __pump(150, 16.7);
    window.__noDraw = false; __pump(30, 16.7); return __phase(60, i => { if (i % 15 === 0) R.cam.yaw += 0.8; }); });
});

after(async () => { if (browser) await browser.close(); });

test('each instanced drawing sends only the copies it draws, standing, looking round and in a town', { timeout: 900000 }, async () => {
  for (const k in phases) console.log(k, JSON.stringify(phases[k]));
  const over = [];
  for (const k in phases) for (const nm in phases[k].kinds) if (nm !== 'other' && phases[k].kinds[nm].over > 0) over.push(`${k}: ${nm} ${phases[k].kinds[nm].over} KB past what it drew`);
  assert.deepEqual(over, [], 'sent past the copies drawn');
  // still sent: the flags at the start, the people in the town, each frame they are drawn
  const fl = phases.start.kinds.flags, ff = phases.town.kinds.people;
  assert.ok(fl && fl.n >= 50, `the flags sent each frame at the start (${fl ? fl.n : 0} of 60)`);
  assert.ok(ff && ff.n >= 60, `the people sent in the town (${ff ? ff.n : 0} sendings over 60 frames)`);
  assert.ok(phases.start.kbFrame <= 40 && phases.town.kbFrame <= 120, `KB sent a frame: ${phases.start.kbFrame} at the start, ${phases.town.kbFrame} in the town`);
  assert.deepEqual(errors, []);
});

test('the picture drawn from what was sent is the picture drawn from every copy sent whole', { timeout: 900000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, gl = R.renderer.getContext(); window.__STUB = false; window.__noDraw = false;
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, grab = () => { const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    const out = [];
    for (let s = 0; s < 3; s++) {
      __pump(6, 16.7); R.cam.yaw += 0.5; __pump(2, 16.7);
      const fl = __E('flagIM?flagIM.count:0'), ff = R.CROWD.n;
      R.renderer.setRenderTarget(null); R.renderer.render(R.scene, R.camera); const A = grab();
      R.scene.traverse(o => { if (o.isInstancedMesh) for (const a of [o.instanceMatrix, o.instanceColor]) if (a) { a.updateRange.offset = 0; a.updateRange.count = -1; a.needsUpdate = true; } });
      for (const k in R.CROWD.set) for (const e of [...R.CROWD.set[k].L, R.CROWD.set[k].sh]) { e.ib.updateRange.offset = 0; e.ib.updateRange.count = -1; e.ib.needsUpdate = true; }
      R.renderer.render(R.scene, R.camera); const B = grab();
      let diff = 0, lit = 0; for (let i = 0; i < A.length; i += 4) { if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) diff++; if (A[i] + A[i + 1] + A[i + 2] > 30) lit++; }
      out.push({ diff, lit, px: W * H, flags: fl, folk: ff });
    }
    window.__STUB = true; return out; });
  console.log(JSON.stringify(r));
  assert.ok(r.every(s => s.lit > s.px / 4), 'a picture drawn each time: ' + JSON.stringify(r));
  assert.ok(r.some(s => s.flags > 0) && r.some(s => s.folk > 0), 'flags and people among what was drawn: ' + JSON.stringify(r));
  assert.deepEqual(r.map(s => s.diff), r.map(() => 0), 'pixels that differ');
  assert.deepEqual(errors, []);
});
