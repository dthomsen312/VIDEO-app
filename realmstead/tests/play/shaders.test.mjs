// No new shaders in play (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy ... It needs to
// play smooth as possible"). A shader the graphics card has not drawn with is made the first time something is drawn with it,
// and the frame waits for it: on a laptop's graphics a twentieth to a seventh of a second each. edits59 made the opening's
// shaders behind the loading card, but the first town one came to still made five or six (the towns' shadows, people's tools,
// the trampled ground, the name plates, a town's details fading in), the land round it more (the far land, flowers, plants
// in rows), and a shader whose every user was thrown away was unmade and made again for the next (the signposts, every 20 s
// while the roads are laid).
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/shaders.test.mjs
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
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own names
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
});
after(async () => { if (browser) await browser.close(); });

// what each new shader is drawn for, to say which thing made it
const USERS = `(old) => { const R = realmstead, P = R.renderer.properties, olds = new Set(old), out = {};
  for (const p of R.renderer.info.programs) if (!olds.has(p.id)) out[p.id] = { name: p.name, users: [] };
  R.scene.traverse(o => { for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) { const pr = P.get(m).programs; if (!pr) continue;
    for (const g of pr.values()) if (out[g.id] && out[g.id].users.length < 2) out[g.id].users.push((o.isInstancedMesh ? 'instanced ' : o.isSprite ? 'sprite ' : '') + m.type + (m === o.customDepthMaterial ? ' (shadow)' : '') + ' on ' + (o.parent && o.parent.name || o.parent && o.parent.type || '?')); } });
  return Object.entries(out).map(([id, v]) => id + ' ' + v.name + ': ' + (v.users.join('; ') || 'no user left')); }`;

// a garden bed is seldom near where one starts: on 29 December the first one near a town asked for a shadow shader in play, once in four runs
test('what grows in garden beds is made ready behind the loading card, though none is near', { timeout: 60000 }, async () => {
  const r = await page.evaluate(() => { const pr = realmstead.renderer.properties, B = __E('BEDD'), has = m => { const p = m && pr.get(m).programs; return p ? p.size : 0; };
    return { look: has(B.mat), shade: has(B.dep), left: !!(B.wk && B.wk.parent) }; });
  console.log(JSON.stringify(r));
  assert.ok(r.look > 0, 'the plants\u2019 own look is ready'); assert.ok(r.shade > 0, 'and their shadow'); assert.equal(r.left, false, 'nothing is left standing in the world');
});

test('a shader made once is kept: a thing drawn again after all its kind were thrown away makes none', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, T = THREE, tex = new T.DataTexture(new Uint8Array([200, 180, 160, 255]), 1, 1); tex.needsUpdate = true;
    const make = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ map: tex, alphaTest: 0.37 }));   // a kind of material nothing else in the game uses
      m.position.copy(R.camera.position).add(R.camera.getWorldDirection(new T.Vector3()).multiplyScalar(3)); m.frustumCulled = false; R.scene.add(m); return m; };
    const prog = m => [...R.renderer.properties.get(m.material).programs.values()][0];
    const a = make(); __pump(1, 16.7); const pa = prog(a), id = pa && pa.id;
    R.scene.remove(a); a.material.dispose(); a.geometry.dispose(); __pump(1, 16.7);   // every user of that shader thrown away
    const n0 = R.renderer.info.programs.length;
    const b = make(); __pump(1, 16.7); const pb = prog(b);
    const n1 = R.renderer.info.programs.length; R.scene.remove(b); b.material.dispose(); b.geometry.dispose();
    return { made: !!pa, same: pa === pb, id, id2: pb && pb.id, n0, n1 };
  });
  console.log(JSON.stringify(r));
  assert.ok(r.made, 'the first one was drawn with a shader');
  assert.ok(r.same, `the second was drawn with the first one's shader (${r.id}), not a new one (${r.id2})`);
  assert.equal(r.n1, r.n0, 'no shader made for the second');
  assert.deepEqual(errors, []);
});

test('the first towns and the land round them make no new shaders: all were made behind the loading card', { timeout: 1500000 }, async () => {
  const start = await page.evaluate(() => realmstead.renderer.info.programs.map(p => p.id));
  const home = await page.evaluate(() => [realmstead.player.x, realmstead.player.z]);
  const made = [];
  const look = async (label, place) => {
    const old = await page.evaluate(() => realmstead.renderer.info.programs.map(p => p.id));
    await page.evaluate(([dx, dz, town]) => {   // go there unseen and let the place come in round you, then look round it, drawn
      const R = realmstead, P = R.player; window.__noDraw = true;
      if (town != null) { const c = R.cities[town]; P.x = c.x + 5; P.z = c.z + 5; } else { P.x = dx; P.z = dz; }
      P.y = R.groundAt(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; R.cam.dist = 8; R.cam.pitch = 0.32;
      for (let i = 0; i < 6; i++) __pump(30, 33);
      window.__noDraw = false; for (let i = 0; i < 24; i++) { __pump(1, 16.7); if (i % 6 === 5) R.cam.yaw += Math.PI / 2; } window.__noDraw = true;
    }, place);
    const fresh = await page.evaluate(`(${USERS})(${JSON.stringify(old)})`);
    console.log(label + ': ' + fresh.length + ' new' + (fresh.length ? '\n   ' + fresh.join('\n   ') : ''));
    for (const f of fresh) made.push(label + ': ' + f);
  };
  const towns = await page.evaluate(() => realmstead.cities.map((c, i) => ({ i, d: Math.hypot(c.x - realmstead.player.x, c.z - realmstead.player.z), R: c.R }))
    .sort((a, b) => a.d - b.d));
  const near = towns[0], big = towns.find(t => t.R > 60 && t.i !== near.i);
  await look(`the nearest town (${near.i})`, [0, 0, near.i]);
  await look(`a bigger town (${big.i})`, [0, 0, big.i]);
  for (const [dx, dz] of [[900, 300], [-300, 900], [0, 1800]]) await look(`open land ${dx}, ${dz} m from the start`, [home[0] + dx, home[1] + dz, null]);   // far land, birds, a tree seen through, a cave's mouth
  const all = await page.evaluate(() => realmstead.renderer.info.programs.map(p => p.id));
  console.log(JSON.stringify({ atStart: start.length, after: all.length }));
  assert.deepEqual(made, [], 'shaders made in play');
  assert.deepEqual(errors, []);
});
