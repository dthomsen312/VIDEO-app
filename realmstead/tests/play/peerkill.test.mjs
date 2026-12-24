// A villager at work killed by a friend in a shared world: the host tells that friend of the kill ({t:'kill'}, so the friend's
// page can say what the kill earned), and the message carried the villager's job. A villager's job is the workplace they work
// at, a building with its mesh in the scene, and a message goes as text (`emit` in parts/online.js: JSON.stringify of the
// frame), so the host's page threw "Converting circular structure to JSON" in the middle of the friend's blow and the friend
// heard nothing. Here the room is a stand-in that writes each message as text as online.js does.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/peerkill.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  // (the kill, the network object and the room are the game's own, inside its block: a door to them for the test)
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
  await page.evaluate(() => { __pump(5); realmstead.INTRO.on = false; });
});
after(async () => { if (browser) await browser.close(); });

test('a villager at work killed by a friend: the host tells the friend of the kill, a message that goes as text', { timeout: 300000 }, async () => {
  const r = await page.evaluate(async () => {
    const wait = () => new Promise(res => setTimeout(res, 0));
    const mobs = realmstead.mobs, structs = __E('structs');
    const atWork = () => mobs.find(m => m.kind === 'villager' && !m.dead && m.job && typeof m.job === 'object');
    let v = atWork(), spawned = false;
    if (!v) {
      // a villager of a realm's own beside one of its workplaces, given a moment to take the work
      const W = new Set(__E('WORK').map(w => w.id)), s = structs.find(q => W.has(q.type) && q.fac && q.fac !== realmstead.player.fac);
      if (!s) return { noWork: true };
      realmstead.spawnUnit('villager', s.fac, s.x + 2, s.z + 2); spawned = true;
      for (let i = 0; i < 240 && !(v = atWork()); i++) { __pump(1, 16.7); if (i % 20 === 19) await wait(); }
    }
    if (!v) return { noVillager: true, spawned };
    const jobType = v.job.type, net = __E('net'), MP = __E('MP'), room0 = MP.room, act0 = net.active, host0 = net.isHost, sent = [];
    // the room as online.js makes it: each message written as text before it goes
    MP.room = { connected: () => true, emit: (topic, data) => { sent.push(JSON.stringify({ t: 'emit', topic, data })); return Promise.resolve(); } };
    net.active = true; net.isHost = true;
    let err = null;
    try { __E('killMob')(v, 'friend-1'); } catch (e) { err = String(e).slice(0, 200); }
    net.active = act0; net.isHost = host0; MP.room = room0;
    return { err, jobType, spawned, dead: !!v.dead, sent: sent.map(s => JSON.parse(s)).filter(f => f.topic === 'p').map(f => f.data) };
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.noWork && !r.noVillager, 'a villager at work on seed 4242: ' + JSON.stringify(r));
  assert.equal(r.err, null, 'the host\'s page does not throw: ' + r.err);
  assert.ok(r.dead, 'the villager is dead');
  const k = r.sent.find(d => d.t === 'kill');
  assert.ok(k, 'the friend is told of the kill: ' + JSON.stringify(r.sent));
  assert.equal(k.to, 'friend-1');
  assert.equal(k.kind, 'villager');
  assert.ok(k.job === undefined || k.job === null || typeof k.job === 'string', 'the job goes as its name, if at all: ' + JSON.stringify(k.job));
  assert.deepEqual(errors, []);
});
