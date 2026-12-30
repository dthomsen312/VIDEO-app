// What the checks of people's clothes share (clothes.test.mjs): the game open in a page, somebody of any trade made to order, and a row of
// them stood before a plain board at noon, drawn by the crowd or as one lent a figure of their own, their colours read as the scene gives them.
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');

export async function openClothes(URL) {
  const errors = [];
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(500); }
  await page.evaluate(async () => { const R = realmstead, E = __E, T = THREE; __pump(5); R.INTRO.on = false;
    R.setTime(Math.floor(R.time) + 0.25); { const w = R.weather; w.kind = 'clear'; w.until = R.time + 9; w.amt = 0; } window.__noDraw = false; __pump(3, 16.7); window.__noDraw = true;
    const c = R.cities[1], P = R.player, N = 14, base = { x: P.x, y: P.y + 60, z: P.z };   // (up in the air: nothing near them, nothing before the lens)
    const rt = new T.WebGLRenderTarget(960, 480, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    // (what they do is told them here: which motion, and how far into it)
    window.__want = m => { const o = E('CW_G'); o.c = m.__c || 'Idle_Loop'; o.ts = 0; o.work = null; return o; };
    const Z = window.__Z = { N, base,
      make: (job, seed, kind) => { let m; if (kind) { const r0 = Math.random; let s = (seed * 7919) % 2147483647; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; try { m = R.spawnUnit(kind, c.folkFac || R.factions[1].id, base.x, base.z, 'idle', {}); } finally { Math.random = r0; } }
        else m = E('folkAs')(seed, () => E('makeCitizen')(c, job, c.folkFac || c.fac || R.factions[1].id, base.x, base.z, c.houses.find(h => h.kind === 'house'))); const i = R.mobs.indexOf(m); if (i >= 0) R.mobs.splice(i, 1); m.job = m.job || job; m.moving = false; m.swing = 0; m.working = false; return m; },
      wear: m => { const w = m.rig.pl.wear; return w ? Object.values(w).filter(v => typeof v === 'string') : []; },
      // a row of them, `ang` round from the front, `lvl` 0 to 2 the crowd's shapes, -1 lent a figure of their own; how large: `ppm` dots a metre
      draw: (L, o) => { o = o || {}; const K = R.CROWD, lvl = o.lvl || 0, cam = R.camera, S = R.scene, ppm = o.ppm || 200, gap = o.gap || 1.1, W = rt.width, H = rt.height, w = W / ppm, hgt = H / ppm, yaw = o.ang || 0;
        const was = { q: cam.quaternion.clone(), p: cam.position.clone(), m: cam.projectionMatrix.clone(), px: K.px, want: E('crowdWant'), aim: E('frustum') }, lent = [];
        K.px = lvl === 2 ? [1e9, 1e9] : lvl === 1 ? [1e9, 0] : [0, 0]; E('crowdWant=window.__want');
        try {
          const D = 30, x0 = base.x - gap * (L.length - 1) / 2; cam.position.set(base.x, base.y + (o.y || 0.95), base.z + D); cam.lookAt(base.x, base.y + (o.y || 0.95), base.z); cam.updateMatrixWorld(true);
          const n0 = D - 4; cam.projectionMatrix.makePerspective(-w / 2 / D * n0, w / 2 / D * n0, hgt / 2 / D * n0, -hgt / 2 / D * n0, n0, D + 4);   // (a target's depth has 16 bits: from the lens to 400 m its steps would be wider than a sleeve)
          cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
          E('frustum').setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
          L.forEach((m, i) => { m.x = x0 + i * gap; m.y = base.y; m.z = base.z; m.rig.g.position.set(m.x, m.y, m.z); m.rig.g.rotation.y = yaw + (o.turn ? o.turn(i) : 0); m.rig.g.updateMatrixWorld(true); const q = E('crowdOne')(m); q.clip = m.__c || 'Idle_Loop'; q.t = m.__t || 0; q.prev = null; q.w = 0; q.st = -1; q.sk = 0; q.L = lvl < 0 ? 0 : lvl; });
          const hid = S.children.filter(q => q.visible && !q.isLight); for (const q of hid) q.visible = false;
          const sh = R.renderer.shadowMap, au = sh.autoUpdate, en = sh.needsUpdate; sh.autoUpdate = false; sh.needsUpdate = false;
          if (lvl < 0) for (const m of L) { const F = E('makeModelRig')(m.rig.pl.key, { own: true }); F.key = m.rig.pl.key; F.calm = true; E('pplLend')(F, m); F.model.mixer.stopAllAction(); const a = F.model.mixer.clipAction(E('PEOPLE').clips[m.__c || 'Idle_Loop']); a.play(); a.time = m.__t || 0; F.model.mixer.update(0); F.g.position.copy(m.rig.g.position); F.g.rotation.y = m.rig.g.rotation.y; F.g.updateMatrixWorld(true); lent.push(F); if (o.paint) o.paint(F, m); }
          E('crowdBegin')(); if (lvl >= 0) for (const m of L) E('crowdAdd')(m, 0); E('crowdSend')();
          const rd = R.renderer, bg = S.background, fog = S.fog, cc = new T.Color(), ca = rd.getClearAlpha(); rd.getClearColor(cc); S.background = null; S.fog = null; rd.setClearColor(0x0000ff, 1); rd.setRenderTarget(rt); rd.clear(); const ar = rd.info.autoReset; rd.info.autoReset = false; rd.info.reset(); rd.render(S, cam); const calls = rd.info.render.calls; rd.info.autoReset = ar;
          const px = new Float32Array(W * H * 4); rd.readRenderTargetPixels(rt, 0, 0, W, H, px); rd.setRenderTarget(null); rd.setClearColor(cc, ca); S.background = bg; S.fog = fog; sh.autoUpdate = au; sh.needsUpdate = en;
          for (const q of hid) q.visible = true; return { W, H, px, ppm, x: i => W / 2 + (i - (L.length - 1) / 2) * gap * ppm, y: h => H / 2 + (h - (o.y || 0.95)) * ppm, calls };
        } finally { for (const F of lent) { const m = F.m; E('pplTake')(F); m.pplGear = null; m.ck = null; if (F.g.parent) F.g.parent.remove(F.g); E('SHP').rigs.delete(F); } K.px = was.px; E('crowdWant=window.__w0'); cam.projectionMatrix.copy(was.m); cam.projectionMatrixInverse.copy(was.m).invert(); cam.position.copy(was.p); cam.quaternion.copy(was.q); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); E('frustum').setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); } },
      // is there somebody at this dot (and not the board)?
      on: (s, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= s.W || y >= s.H) return false; const q = (y * s.W + x) * 4; return !(s.px[q] === 0 && s.px[q + 1] === 0 && s.px[q + 2] === 1); },
      // the mean colour of person i between two heights (metres over the ground they stand on), within `hw` of their middle
      mean: (s, i, a, b, hw) => { let n = 0; const c = [0, 0, 0], X = s.x(i), r = (hw || 0.45) * s.ppm; for (let y = Math.ceil(s.y(a)); y <= s.y(b); y++) for (let x = Math.ceil(X - r); x <= X + r; x++) if (Z.on(s, x, y)) { const q = (y * s.W + x) * 4; for (let k = 0; k < 3; k++) c[k] += Math.min(1, s.px[q + k]); n++; } return { n, c: c.map(v => v / (n || 1)) }; },
      // how many stretches of them a row across has, and how broad it is from end to end
      row: (s, i, h, hw) => { const X = s.x(i), r = (hw || 0.5) * s.ppm, y = s.y(h); let runs = 0, was = false, a = null, b = null; for (let x = Math.ceil(X - r); x <= X + r; x++) { const o = Z.on(s, x, y); if (o) { if (a === null) a = x; b = x; } if (o && !was) runs++; was = o; } return { runs, w: a === null ? 0 : (b - a + 1) / s.ppm }; } };
    // painted for a check: what lies over (a list of garments) green, what it lies over (`under`, a test of a part) red, everything else blue,
    // and so lining, bands and leather. `through`: dots of red with that cloth to all four sides of them within a hand's breadth
    Z.signal = (over, under, f) => { const was = []; for (const k of ['peasant_m', 'peasant_f']) { const B = E('PEOPLE').bodies[k]; if (!B.w) continue; const L = R.CROWD.set[k].L; B.w.parts.forEach((q, i) => { const c = over.includes(q.of) ? [0, 1, 0] : under(q) ? [1, 0, 0] : [0, 0, 1]; for (const x of new Set([q.base, ...L.map(e => e.look.base[i])])) was.push([x, x.clone(), c]); }); }
      for (const [x, , c] of was) x.setRGB(...c); try { return f(); } finally { for (const [x, c] of was) x.copy(c); } };
    Z.white = m => { const L = m.rig.pl; for (const k in L.dye) L.dye[k] = k === 'trim' || k === 'leather' ? new T.Color(0, 0, 1) : new T.Color(1, 1, 1); L.skinT = new T.Color(1, 1, 1); L.hairT = new T.Color(1, 1, 1); L.coat = new T.Color(1, 1, 1); L.pk = null; return m; };
    Z.through = (s, i, hw, far) => { const X = s.x(i), r = hw * s.ppm, k = Math.round((far || 0.12) * s.ppm), cls = (x, y) => { x = Math.round(x); if (x < 0 || y < 0 || x >= s.W || y >= s.H) return 0; const q = (y * s.W + x) * 4, [a, b, c] = [s.px[q], s.px[q + 1], s.px[q + 2]]; if (a === 0 && b === 0 && c === 1) return 0; const m = Math.max(a, b, c); return m <= 0 ? 0 : a > 2 * b && a > 2 * c ? 1 : c > 2 * a && c > 2 * b ? 3 : 2; };
      let n = 0, at = null; for (let y = 1; y < s.H - 1; y++) for (let x = Math.ceil(X - r); x <= X + r; x++) if (cls(x, y) === 1) { let ok = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let g = false; for (let j = 1; j <= k && !g; j++) { const c = cls(x + dx * j, y + dy * j); if (c === 2) g = true; else if (c !== 1) break; } if (g) ok++; } if (ok === 4) { n++; at = at || [+((x - X) / s.ppm).toFixed(2), +((y - s.y(0)) / s.ppm).toFixed(2)]; } } return { n, at }; };
    window.__w0 = E('crowdWant'); });
  return { browser, page, errors };
}
