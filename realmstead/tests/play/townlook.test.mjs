// The towns' light, ground and roofs (edits201). The owner, 28 December: "It looks good, but it looks a little fake. It doesn't look realistic
// enough. I do like how peaceful it all looks, though", with pictures of violet shade on floors and streets, blue roofs by night and pale stars
// of grass on the paving. What the sun does not reach is a cool grey, not blue; the open ground between a town's houses is trodden earth, not
// the broken stone of the heights; a roof under a violet flag is slate. (The walls' worn plaster: surfaces.test.mjs.)
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/townlook.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', SEED = +(process.env.SEED || 4242);
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, SEED);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => { const R = realmstead, E = __E; R.INTRO.on = false;
    // go to a town and wait for its ground; then what the ground is marked and coloured at places between the houses
    window.__yard = async (i, n = 260) => { const c = R.cities[i], P = R.player, out = []; const put = (x, z) => { P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vy = P.vz = 0; };
      put(c.x + c.R * 0.45, c.z); const at = (x, z) => { let b = null, bd = 9; R.scene.traverse(m => { const g = m.isMesh && m.geometry, A = g && g.attributes; if (!A || !A.pave || !A.grow || A.position.count < 200) return; const p = A.position, X = x - m.position.x, Z = z - m.position.z; g.computeBoundingBox(); const q = g.boundingBox; if (X < q.min.x || X > q.max.x || Z < q.min.z || Z > q.max.z) return; for (let k = 0; k < p.count; k++) { const d = (p.getX(k) - X) ** 2 + (p.getZ(k) - Z) ** 2; if (d < bd) { bd = d; b = [A.pave.getX(k), A.color.getX(k), A.color.getY(k), A.color.getZ(k)]; } } }); return b; };
      const L = []; for (let k = 0; L.length < 26 && k < 4000; k++) { const a = k * 2.399963, r = c.R * 0.86 * Math.sqrt((k % 400) / 400), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (Math.hypot(x - P.x, z - P.z) > 70 || E('lot27')(c, x, z) || E('cityMapColor')(x, z)) continue; let ok = true; for (const [u, v] of [[2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]]) if (E('paveOne')(c, x + u, z + v)) ok = false; if (ok) L.push([x, z]); }
      for (let k = 0; k < n; k++) { R.step(1, 1 / 30); R.renderFrame(1, 1 / 30); if (k % 8 === 0) await new Promise(s => setTimeout(s, 0)); }
      for (const [x, z] of L) { const v = at(x, z); if (v) out.push({ p: v[0], q: v[3] / v[1], g: v[2] / v[1] }); } return { town: c.kind + ' ' + i, asked: L.length, out }; }; });
});
after(async () => { if (browser) await browser.close(); });
const med = L => L.slice().sort((a, b) => a - b)[L.length >> 1];

test('what the sun does not reach is a cool grey, not blue by day, violet at dusk or ultramarine by night', { timeout: 120000 }, async () => {
  const r = await page.evaluate(() => { const R = realmstead, E = __E, w = R.weather, out = {}; window.__noDraw = false; for (const [k, t] of [['morning', 0.14], ['noon', 0.25], ['six', 0.5], ['dusk', 0.54], ['night', 0.72]]) { R.setTime(Math.floor(R.time) + t); w.kind = 'clear'; w.amt = 0; w.until = R.time + 1; E('render')(0.016); const c = E('hemi').color, s = E('postFinal').uniforms.shadowTint.value; out[k] = { r: c.r * s.r, g: c.g * s.g, b: c.b * s.b, sum: (c.r + c.g + c.b) * E('hemi').intensity }; } window.__noDraw = true; return out; });   // (the light is set as a frame is drawn)
  const say = JSON.stringify(r, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v);
  for (const k of ['morning', 'noon', 'six']) assert.ok(r[k].b / r[k].r < 1.5 && r[k].b / r[k].r > 1.1, k + ': cool, but no blue: ' + say);
  for (const k of ['six', 'dusk', 'night']) assert.ok(r[k].g > 0.78 * (r[k].r + r[k].b) / 2, k + ': no violet: ' + say);
  assert.ok(r.night.b / r.night.r < 2.3, 'night: ' + say); assert.ok(r.noon.sum > 1.6, 'as bright as it was: ' + say);
});

test('the open ground between a town’s houses is trodden earth, in cold country too; a green one keeps its green with worn patches', { timeout: 240000 }, async () => {
  const cold = await page.evaluate(() => __yard(1)), big = await page.evaluate(() => __yard(0));
  for (const t of [cold, big]) { assert.ok(t.out.length >= 10, t.town + ': ' + t.out.length + ' places of ' + t.asked); const q = med(t.out.map(v => v.q)), earth = t.out.filter(v => v.p < -0.2).length / t.out.length; assert.ok(q < 0.68, t.town + ': warm ground, blue to red ' + q.toFixed(2)); assert.ok(earth > 0.45, t.town + ': trodden ' + earth.toFixed(2)); }
});

test('a roof under a violet, blue or green flag is slate with a breath of its colour; under a red one it is clay', async () => {
  const r = await page.evaluate(() => { const c = new THREE.Color(), h = {}, o = {}; for (const [k, f] of [['violet', '#7a3fd0'], ['blue', '#2f62c8'], ['green', '#2f8a4a'], ['red', '#c02a2a']]) { const L = []; for (let i = 0; i < 8; i++) { c.set(__E('realmRoof')(f, i / 8 + 0.01)).getHSL(h); L.push([h.h, h.s]); } o[k] = { s: Math.max(...L.map(v => v[1])), h: L[0][0] }; } return o; });
  for (const k of ['violet', 'blue', 'green']) assert.ok(r[k].s < 0.17, k + ': ' + JSON.stringify(r)); assert.ok(r.red.s > 0.25 && r.red.h < 0.09, 'clay: ' + JSON.stringify(r));
});

test('no errors on the page', () => assert.deepEqual(errors, []));
