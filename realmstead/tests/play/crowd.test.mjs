// People out of sight are not posed every frame (the owner, 20 December: "It's literally unplayable because it's so choppy
// and so laggy"). Every jointed figure was posed every frame (animRig: about 3 ms a frame round a town on seed 4242, 300
// people), though past 34 m from the camera a person is drawn as a far glimpse and farther still not at all: only the
// figures drawn need posing. One that comes into sight is posed in its first frame there, as if it had been all along.
// (Since edits154 everyone is drawn by the crowd, whose own checks are in figures.test.mjs; these are of the plain figures,
// which stand in where the graphics card cannot take the crowd: it is switched off here.)
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/crowd.test.mjs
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
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(1000); await page.evaluate(() => { if (realmstead.CROWD) realmstead.CROWD.on = false; __pump(5); realmstead.INTRO.on = false; __pump(300, 33); });
});
after(async () => { if (browser) await browser.close(); });

test('a person out of sight is not posed each frame, and one coming into sight is posed in its first frame there', { timeout: 600000 }, async () => {
  const r = await page.evaluate(() => {
    const R = realmstead, P = R.player;
    const jointed = m => !m.dead && m.rig && m.rig.legL && !m.rig.model;
    __pump(30, 16.7);
    const hid = R.mobs.filter(m => jointed(m) && !m.rig.g.visible && m.moving);
    const a0 = hid.map(m => m.rig.legL.rotation.x + ',' + m.rig.armR.rotation.x);
    __pump(12, 16.7);
    let still = 0, posed = 0;
    hid.forEach((m, i) => { if (m.rig.g.visible) return; if (m.rig.legL.rotation.x + ',' + m.rig.armR.rotation.x === a0[i]) still++; else posed++; });
    // one walking out of sight is brought into sight: set down beside you, it is posed in its first frame there (one wearing
    // an artist's model is drawn as the model, its own figure hidden under it since edits99: not one to bring into sight; one
    // lent a model in the very frame it comes near is drawn so too, and another is brought instead)
    let first = null, tried = [];
    for (let t = 0; t < 4; t++) {
      const m = R.mobs.find(q => jointed(q) && !q.rig.g.visible && q.moving && !q.hidden && !q.pose && !q.ppl && !tried.includes(q));
      if (!m) break; tried.push(m);
      const was = m.rig.legL.rotation.x + ',' + m.rig.armR.rotation.x;
      let before = was, k = 0;
      for (; k < 30 && !m.rig.g.visible && !m.ppl; k++) { before = m.rig.legL.rotation.x + ',' + m.rig.armR.rotation.x; m.x = P.x + 3; m.z = P.z + 3; m.y = R.groundAt(m.x, m.z); m.walk += 0.37; m.moving = true; __pump(1, 16.7); }
      first = { visible: m.rig.g.visible, frames: k, posed: m.rig.legL.rotation.x + ',' + m.rig.armR.rotation.x !== before, kind: m.kind, tries: t + 1 };
      if (!m.ppl) break;
    }
    return { hid: hid.length, still, posed, first };
  });
  console.log('crowd', JSON.stringify(r));
  assert.ok(r.hid >= 10, 'too few walking people out of sight to tell: ' + JSON.stringify(r));
  assert.ok(r.posed <= 1, r.posed + ' people out of sight were posed: ' + JSON.stringify(r));
  assert.ok(r.first && r.first.visible, 'the person brought near was not in sight: ' + JSON.stringify(r));
  assert.ok(r.first.posed, 'the person brought into sight was not posed in its first frame: ' + JSON.stringify(r));
  assert.deepEqual(errors, []);
});
