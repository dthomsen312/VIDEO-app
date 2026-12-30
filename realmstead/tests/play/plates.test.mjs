// Names one can read (the owner's pictures of 28 December: "Bakery", "Notice board", "Potter's wheel" blurred past reading, one of them cut in two by a door's
// leaf). The plates over shops, stands and workstations were drawn into the small picture, gathered and enlarged with it: soft at just the sizes a laptop draws at,
// smeared as one walked. Now they are laid on the finished picture, on the canvas's own dots, and show whole or not at all.
// About two minutes. Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/plates.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/', INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js'), J = JSON.stringify, W = 800, H = 450, DPR = 1.8;
let browser, page;
const errors = [];

before(async () => {
  browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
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
  await page.evaluate(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); });
  for (let i = 0; i < 480; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready && __E('CROWD').ok))) break; await sleep(250); }
  await page.evaluate(async () => { window.__noDraw = true; __pump(5); const R = realmstead, E = __E, Q = R.QUAL, w = R.weather, rd = R.renderer, gl = rd.getContext(), P = R.player; R.INTRO.on = false; E('CAMV').always = true; R.cam.dist = 0.01; document.getElementById('hud').style.display = 'none';
    Q.block = 1e9; Q.wait = 1e9; Q.lvl = 6; Q.easy = Q.slow = Q.chk = 0; R.applyQuality(); w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; E('streetTick=()=>{}'); if (document.fonts) await document.fonts.ready;
    const N = window.__N = { t: 0.3, at: null,
      stand: () => { const [x, z, y, p] = N.at; P.x = x; P.z = z; P.y = R.groundAt(x, z) + 0.05; P.vx = P.vz = P.vy = 0; P.peakY = P.y; P.lpx = undefined; R.cam.yaw = P.face = y; R.cam.pitch = p; R.setTime(Math.floor(R.time) + N.t); },
      run: (n, draw, step) => { window.__noDraw = !draw; for (let i = 0; i < n; i++) { if (step) { N.at[0] += step[0]; N.at[1] += step[1]; } N.stand(); __pump(1, 16.7); } window.__noDraw = true; },
      // d metres before a shop's plate, s to its side, looking at it
      before: (o, d, s) => { const a = o.h.ry, nx = Math.sin(a), nz = Math.cos(a), [px, pz, py] = o.pl, x = px + nx * d + nz * s, z = pz + nz * d - nx * s, y = R.groundAt(x, z) + 1.72; N.at = [x, z, Math.atan2(px - x, pz - z), -Math.atan2(py - y, Math.hypot(px - x, pz - z))]; },
      // where a plate stands on the canvas, in its dots from below: [left, foot, width, height]
      rect: sp => { const c = R.camera, v = sp.position.clone().applyMatrix4(c.matrixWorldInverse), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, e = c.projectionMatrix.elements, k = 1 / -v.z, sx = sp.scale.x * e[0] * k * w / 2, sy = sp.scale.y * e[5] * k * h / 2, x = (v.x * e[0] * k + 1) * w / 2, y = (v.y * e[5] * k + 1) * h / 2; return [x - sx / 2, y - sy / 2, sx, sy]; },
      // the canvas as the last frame left it, inside a rectangle: its brightness, dot by dot
      read: r => { const x = Math.floor(r[0]), y = Math.floor(r[1]), w = Math.ceil(r[2]), h = Math.ceil(r[3]), d = new Uint8Array(w * h * 4), g = new Float32Array(w * h); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); rd.state.bindFramebuffer && rd.state.bindFramebuffer(gl.FRAMEBUFFER, null); for (let i = 0; i < g.length; i++) g[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]; return { w, h, g, x, y }; },
      // the plate's own picture laid out at that place and size, as sharp as those dots can show it
      ideal: (sp, r, s) => { const im = sp.material.map.image, c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#777'; g.fillRect(0, 0, s.w, s.h); g.drawImage(im, r[0] - s.x, s.h - (r[1] - s.y) - r[3], r[2], r[3]); const d = g.getImageData(0, 0, s.w, s.h).data, o = new Float32Array(s.w * s.h); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const q = ((s.h - 1 - j) * s.w + i) * 4; o[j * s.w + i] = 0.3 * d[q] + 0.59 * d[q + 1] + 0.11 * d[q + 2]; } return o; },
      // how alike the two are where the words stand (1: the same but for how light and strong), and how strong the words are
      like: (s, o) => { let n = 0, a = 0, b = 0, aa = 0, bb = 0, ab = 0; for (let j = Math.floor(s.h * 0.12); j < s.h * 0.88; j++) for (let i = Math.floor(s.w * 0.06); i < s.w * 0.94; i++) { const p = s.g[j * s.w + i], q = o[j * s.w + i]; n++; a += p; b += q; aa += p * p; bb += q * q; ab += p * q; } const va = aa / n - a * a / n / n, vb = bb / n - b * b / n / n; return { like: +((ab / n - a * b / n / n) / Math.sqrt(Math.max(1e-9, va * vb))).toFixed(3), strong: +Math.sqrt(va / vb).toFixed(3) }; } };
    // a shop of the second town whose plate hangs free before its front
    const c = R.cities[1]; N.at = [c.x, c.z, 0, 0]; for (let i = 0; i < 900 && !(i > 60 && c.mesh && !c.bare); i++) { N.run(1); if (i % 10 === 0) await new Promise(r => setTimeout(r, 5)); }
    const L = E('cityStations')(c).filter(s => s.kind === 'shop' && s.pl).map(s => ({ ...s, h: c.houses.filter(h => h.shop === s.shop).sort((p, q) => Math.hypot(p.x - s.x, p.z - s.z) - Math.hypot(q.x - s.x, q.z - s.z))[0] })).filter(s => s.h); N.shops = L; N.pick = null;
    for (const o of L) { N.before(o, 7, 0); const [x, z] = N.at; if (E('cityColsAt') && R.houseWalls && E('CITIES[1].houses').some(h => { const cs = Math.cos(h.ry), sn = Math.sin(h.ry), dx = x - h.x, dz = z - h.z; return Math.abs(dx * cs - dz * sn) < h.w / 2 + 1 && Math.abs(dx * sn + dz * cs) < h.d / 2 + 1; })) continue; N.run(30); const p = R.plates().find(p => p.a === (o.name || E('SHOP_NAME')[o.shop])); if (p) { N.pick = o; N.name = p.a; break; } } });
  });
after(async () => { if (browser) await browser.close(); });
const look = (d, s, how) => page.evaluate(async ([d, s, how]) => { const N = __N, R = realmstead, E = __E, P = R.player, o = N.pick; N.before(o, d, s); N.run(40); let add = [];
    const mk = () => R.plates().find(p => p.a === N.name).sp, front = (cover, thick) => { const sp = mk(), C = R.camera.position, v = sp.position.clone().sub(C), l = v.length(), at = C.clone().addScaledVector(v.normalize(), l * 0.6), m = new THREE.Mesh(new THREE.BoxGeometry(sp.scale.x * 0.6 * cover, 9, 0.05), new THREE.MeshBasicMaterial({ color: '#808080' })); m.position.copy(at); m.rotation.y = Math.atan2(C.x - at.x, C.z - at.z); R.scene.add(m); return m; };
    N.run(24, true); if (how.cover) { add.push(front(how.cover)); N.run(24, true); } if (how.walk) { const a = N.at[2]; N.run(14, true, [Math.cos(a) * 0.1, -Math.sin(a) * 0.1]); }
    const p = R.plates().find(p => p.a === N.name), sp = p && p.sp; if (!sp) return { none: 1 }; const r = N.rect(sp), pic = N.read(r), q = N.like(pic, N.ideal(sp, r, pic)); for (const m of add) R.scene.remove(m); return { ...q, w: Math.round(r[2]), op: +sp.material.opacity.toFixed(2), name: N.name, lvl: R.QUAL.lvl, H: R.POST.H, gH: R.POST.gH }; }, [d, s, how]);

test('a shop’s name reads as sharp as the screen can show it, at the smallest picture size, standing and walking', { timeout: 400000 }, async () => {
  assert.ok(await page.evaluate(() => !!__N.pick), 'a shop with a plate'); const a = await look(7, 0, {}), b = await look(10, 2, {}), c = await look(8, 1, { walk: 1 });
  console.log(J([a, b, c])); for (const q of [a, b, c]) { assert.ok(q.like > 0.95, 'like the plate itself: ' + J(q)); assert.ok(q.strong > 0.75, 'and as strong: ' + J(q)); }
});

test('a post before it does not cut it in two, and behind a wall there is none', { timeout: 400000 }, async () => {
  const post = await look(7, 0, { cover: 0.14 }), wall = await look(7, 0, { cover: 2 }), most = await look(7, 0, { cover: 0.85 });
  console.log(J({ post, wall, most })); assert.ok(post.like > 0.95, 'whole behind a post: ' + J(post)); assert.ok(wall.none || Math.abs(wall.like) < 0.25, 'none behind a wall: ' + J(wall)); assert.ok(most.none || Math.abs(most.like) < 0.25, 'nor a sliver of it: ' + J(most));
});

test('no error on the page', () => { assert.deepEqual(errors.filter(e => !/favicon|GL Driver|ERR_/.test(e)), []); });
