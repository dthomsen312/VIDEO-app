// The thick grass has the tone of the ground it stands on (edits217; the owner's recording of 31 December: from about six metres on the low tufts
// round a town were dark stars on a light lawn, the tall ones in the cold woods pale plumes on brown earth).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/tufts.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', J = x => JSON.stringify(x), T = { timeout: 280000 };
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(() => {
    const R = realmstead, E = __E, P = R.player, N = window.__N = {}, Q = R.QUAL, cvs = R.renderer.domElement, V = E('THREE'), wait = ms => new Promise(r => setTimeout(r, ms)); R.INTRO.on = false;
    N.pin = l => { if (Q.lvl !== l) { Q.lvl = l; R.applyQuality(); } Q.easy = Q.slow = Q.chk = 0; Q.block = Q.wait = 1e9; }; E('streetTick=()=>{}');
    N.hold = () => { const [x, z, yaw] = N.o, y = N.y; Object.assign(P, { x, y, z, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 90, warm: 100, face: yaw }); E('CAMV').always = true; R.cam.yaw = yaw; R.cam.pitch = 0.2; R.setTime(Math.floor(R.time) + 0.26); const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; };
    // open level ground of one kind, thick with grass, no road, no home
    N.find = (ok, x0, z0, r0, r1) => { let best = [1e9]; for (let i = 0; i < 6000; i++) { const a = i * 2.39996, r = r0 + (r1 - r0) * i / 6000, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, k = (i % 8) * 0.7854; let lo = 1e9, hi = -1e9, bad = 0; for (let d = 0; d <= 24 && !bad; d += 3) for (const s of [-0.3, 0, 0.3]) { const q = x + Math.sin(k + s) * d, w = z + Math.cos(k + s) * d, g = R.groundAt(q, w); if (g < 2.5 || g > 34 || !ok(q, w, g) || E('onRoad')(q, w, 1.5)) { bad = 1; break; } lo = Math.min(lo, g); hi = Math.max(hi, g); } if (!bad && hi - lo < best[0]) { best = [hi - lo, x, z, k]; if (hi - lo < 1) break; } } return best; };
    N.go = async (x, z, yaw, l) => { N.o = [x, z, yaw]; N.y = E('floorAt')(x, R.groundAt(x, z) + 1, z) + 0.02; N.pin(l); for (let i = 0; i < 60; i++) { N.hold(); __pump(10, 16.7); await wait(3); } for (let i = 0; i < 900; i += 10) { N.hold(); __pump(10, 16.7); if (i % 100 === 0) await wait(1); } window.__noDraw = false; for (let i = 0; i < 5; i++) { N.hold(); __pump(1, 16.7); await wait(150); } window.__noDraw = true; };
    // the frame as it stands, with the thick grass and without it
    N.shoot = on => { const nd = window.__noDraw, PO = R.POST, g = PO.gather, M = E('MDW').mesh, v = M.visible; window.__noDraw = false; PO.gather = false; PO.reset = true; M.visible = on && v; R.renderFrame(1, 0); const c = document.createElement('canvas'), W = c.width = cvs.width, H = c.height = cvs.height, q = c.getContext('2d'); q.drawImage(cvs, 0, 0); const d = q.getImageData(0, 0, W, H).data; PO.gather = g; M.visible = v; window.__noDraw = nd; return { W, H, d }; };
    // by distance: how light the grass is against the ground it hides, and how much of the ground it hides
    N.tone = () => { const A = N.shoot(true), B = N.shoot(false), { W, H } = A, o = R.camera.position, q = new V.Vector3(), B9 = [3, 6, 10, 16, 23], S = B9.slice(1).map(() => [0, 0, 0, 0]), lum = (d, i) => 0.2126 * (d[i] / 255) ** 2.2 + 0.7152 * (d[i + 1] / 255) ** 2.2 + 0.0722 * (d[i + 2] / 255) ** 2.2, st = Math.max(3, Math.round(W / 240));
      for (let y = Math.floor(H * 0.4); y < H; y += st) for (let x = 1; x < W; x += st) { q.set((x + 0.5) / W * 2 - 1, 1 - (y + 0.5) / H * 2, 0.5).unproject(R.camera).sub(o).normalize(); let t = 1.5, hit = 0; for (; t < 26; t += 0.4) if (o.y + q.y * t < R.groundAt(o.x + q.x * t, o.z + q.z * t)) { hit = 1; break; } if (!hit) continue; const b = B9.findIndex((v, i) => t >= v && t < B9[i + 1]); if (b < 0) continue; const i = (y * W + x) * 4, e = Math.max(Math.abs(A.d[i] - B.d[i]), Math.abs(A.d[i + 1] - B.d[i + 1]), Math.abs(A.d[i + 2] - B.d[i + 2])); S[b][3]++; if (e > 2) { S[b][0] += lum(A.d, i); S[b][1] += lum(B.d, i); S[b][2]++; } }
      return S.map(([a, b, n, m]) => [+(a / Math.max(b, 1e-6)).toFixed(2), +(n / Math.max(m, 1)).toFixed(2)]); };
  });
});
after(async () => { if (browser) await browser.close(); });

const PLACES = {
  'a meadow': `N.find((x,z,g)=>!R.cityOf(x,z,20)&&E('mdwDensity')(E('biomeAt')(x,z,g,E('moistAt')(x,z),0),g)>0.95,R.player.x,R.player.z,30,900)`,
  'the cold woods': `N.find((x,z,g)=>!R.cityOf(x,z,20)&&E('biomeAt')(x,z,g,E('moistAt')(x,z),0)===E('B_TAIGA'),R.player.x,R.player.z,30,2600)`,
  'a town’s lawn': `(()=>{ const c=R.cities[1]; return N.find((x,z,g)=>{ const d=Math.hypot(x-c.x,z-c.z); return d>40&&d<c.R-1&&!E('cityDecorBlocked')(x,z,1.5); },c.x,c.z,60,c.R-3); })()`,
};
for (const [name, find] of Object.entries(PLACES)) test('the thick grass has the tone of its ground, near and far: ' + name, T, async () => {
  const r = await page.evaluate(async find => { const R = realmstead, E = __E, N = __N, f = new Function('R', 'E', 'N', 'return ' + find)(R, E, N), out = { at: f.map(v => +(+v).toFixed(1)) }; if (f.length < 4) return out; for (const l of [2, 5]) { await N.go(f[1], f[2], f[3], l); out['size' + l] = N.tone(); } return out; }, find);
  console.log(name, J(r)); assert.ok(r.at.length === 4, 'such a place: ' + J(r));
  for (const k of ['size2', 'size5']) { const L = r[k].filter(b => b[1] > 0.025).map(b => b[0]); assert.ok(L.length >= 3, 'grass to look at: ' + J(r)); assert.ok(L.every(v => v > 0.85 && v < 1.95), 'neither pale nor dark beside its ground: ' + J(r)); assert.ok(Math.max(...L) / Math.min(...L) < 1.75, 'and alike from three metres to twenty: ' + J(r)); }
  assert.deepEqual(errors, []);
});
