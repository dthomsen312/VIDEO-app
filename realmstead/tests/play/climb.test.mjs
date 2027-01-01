// Your place in the world (edits143; the owner, 26 December: "a tycoon that genuinely feels like there is a lot of social
// mobility and upward mobility for the player to navigate ... even if you're starting at the bottom with nothing"): seven
// steps from Stranger to Sovereign, worked out from what you have done and hold, each way of life adding to one measure; and
// people treat you by it: nobody greets a Stranger, a Notable's passers-by stop and dip their heads, a Sovereign's bow.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/climb.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, ARGS, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const URL = process.env.URL || 'http://127.0.0.1:8125/';
const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page;
const errors = [];
const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };

const HELP = () => {
  const R = realmstead;
  window.__get = n => { try { return __E(n); } catch (e) { return undefined; } };
  // the ways of life pinned for a test: f() is what standWays gives while it looks (null: the game's own again)
  const own = __get('standWays');
  window.__ways = f => { window.__sw = f || own; __E('standWays=window.__sw'); __E('STAND.at=-1e9'); };
  window.__pts = n => __ways(() => ({ work: n, trade: 0, land: 0, service: 0, war: 0, renown: 0 }));
  window.__run = async (n, each) => { for (let i = 0; i < n; i++) { R.player.hp = 100; R.player.food = 90; R.player.warm = 90; __pump(1, 16.7); if (each) each(i); if (i % 30 === 0) await new Promise(r => setTimeout(r, 0)); } };
  window.__put = (x, z) => { const P = R.player; P.x = x; P.z = z; P.y = R.groundAt(x, z); P.vx = P.vz = P.vy = 0; };
  window.__noon = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  // how far a lent figure leans toward you (radians): from its hips to its head, against straight up
  window.__lean = m => { const F = m.ppl; if (!F) return null; F.g.updateMatrixWorld(true); const B = F.model.bones, a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion();
    B.find(o => o.name === 'pelvis').getWorldPosition(a); B.find(o => o.name === 'Head').getWorldPosition(b); const f = Math.atan2(R.player.x - m.x, R.player.z - m.z), dx = b.x - a.x, dz = b.z - a.z;
    return Math.atan2(dx * Math.sin(f) + dz * Math.cos(f), b.y - a.y); };
  window.__says = () => [...document.querySelectorAll('.say23')].map(e => e.textContent);
};

before(async () => {
  browser = await chromium.launch({ args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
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
  for (let i = 0; i < 160; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden))) break; await sleep(500); }
  await sleep(800); await page.evaluate(() => { realmstead.INTRO.on = false; __pump(5); });
  await page.evaluate(HELP);
});
after(async () => { if (browser) await browser.close(); });

test('a newcomer is a Stranger; each way of life adds to one measure, each up to its own most; seven steps in order', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const S = __get('STEPS'), W = __get('standWays'), my = __get('myStep'); if (!S || !W || !my) return { none: true };
    const c = __E('pth')().c, p = __E('pth')(), was = JSON.stringify(c), l0 = p.l, out = { steps: S.map(s => [s.n, s.at]) };
    try {
      for (const k in c) delete c[k]; p.l = 1; out.zero = W(); out.first = my(1).i;
      c.jobdone = 2; out.two = W().work; c.jobdone = 500; out.most = W().work;
      c.won = 1; out.won = W().war; c.won = 99; out.wonMost = W().war;
      p.l = 6; out.l6 = W().renown; p.l = 99; out.l99 = W().renown;
      for (const k in c) delete c[k]; p.l = 1;
      // a rank in a realm, while someone else rules it
      const P = realmstead.player, f0 = P.fac, F = realmstead.factions.find(f => f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws'), st = F.standing; P.fac = F.id;
      out.ranks = [0, 60, 220, 520, 1000].map(v => { F.standing = v; return W().service; }); out.serveLand = W().land; F.standing = st; P.fac = f0;
      // the steps at their thresholds
      out.at = S.map(s => { __pts(s.at); return my(1).i; }); out.under = S.slice(1).map(s => { __pts(s.at - 0.5); return my(1).i; });
      __pts(11); const m = my(1); out.mid = [m.i, m.pts, m.next, +m.frac.toFixed(2)]; __ways(null);
    } finally { for (const k in c) delete c[k]; Object.assign(c, JSON.parse(was)); p.l = l0; __ways(null); }
    return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'STEPS, standWays and myStep');
  assert.deepEqual(r.steps, [['Stranger', 0], ['Hand', 3], ['Freeholder', 8], ['Burgher', 18], ['Notable', 34], ['Noble', 58], ['Sovereign', 100]]);
  assert.deepEqual(r.zero, { work: 0, trade: 0, land: 0, service: 0, war: 0, renown: 0 }, 'nothing done, nothing held: nothing'); assert.equal(r.first, 0);
  assert.deepEqual([r.two, r.most, r.won, r.wonMost, r.l6, r.l99], [3, 30, 8, 40, 5, 20]);
  assert.deepEqual(r.ranks, [0, 4, 14, 28, 45]); assert.equal(r.serveLand, 0, 'the land is its ruler\'s, not yours');
  assert.deepEqual(r.at, [0, 1, 2, 3, 4, 5, 6]); assert.deepEqual(r.under, [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(r.mid, [2, 11, 18, 0.3], 'eleven points: a Freeholder, three of the ten to the next step');
});

test('land counts for its ruler: a torch, a hearth, a square, and each fire more', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, W = __get('standWays'), P = R.player, T = [], f0 = P.fac, out = {}; if (!W) return { none: true };
    const F = R.factions.find(f => f.ruler === 'ai' && !f.fallen && f.id !== 'outlaws' && R.towers.filter(t => t.fac === f.id).length > 1), L = R.towers.filter(t => t.fac === F.id), tiers = L.map(t => t.tier), ru = F.ruler;
    try { P.fac = F.id; F.ruler = __E('MY_ID'); L.forEach((t, i) => { if (i) t.fac = null; });
      out.one = [0, 1, 2, 3, 4, 5, 7].map(k => { L[0].tier = k; return W().land; }); L[0].tier = 3; L[1].fac = F.id; out.two = W().land; L.forEach(t => { t.fac = F.id; }); out.n = L.length; out.all = W().land; L[0].tier = 19; out.great = W().land;
    } finally { L.forEach((t, i) => { t.fac = F.id; t.tier = tiers[i]; }); F.ruler = ru; P.fac = f0; }
    return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none); assert.deepEqual(r.one, [1, 3, 6, 14, 24, 34, 38]); assert.equal(r.two, 17);
  assert.equal(r.all, 14 + Math.min(20, (r.n - 1) * 3)); assert.ok(r.great <= 60);
});

test('a step up is told once, large, and shows beside your level; a step lost is not told', { timeout: 120000 }, async () => {
  const r = await ev(async () => {
    const p = __E('pth')(), told = [], bn = __get('banner'); if (!__get('STEPS')) return { none: true };
    const names = __get('STEPS').map(s => s.n); window.__sw = (a, b, k) => { if (names.includes(a)) told.push(a); }; __E('banner=window.__sw'); const chip = () => { const e = document.getElementById('stchip'); return e && !e.hidden ? e.textContent.trim() : null; };
    const out = {}; delete p.st;
    try {
      __pts(0); await __run(90); out.c0 = chip(); out.t0 = told.splice(0);
      __pts(3); await __run(90); out.c1 = chip(); out.t1 = told.splice(0); await __run(90); out.again = told.splice(0);
      __pts(0); await __run(90); out.lost = told.splice(0); out.cl = chip(); __pts(3); await __run(90); out.back = told.splice(0);
      __pts(60); await __run(90); out.jump = told.splice(0); out.c5 = chip(); out.st = p.st;
    } finally { window.__sw = bn; __E('banner=window.__sw'); __ways(null); }
    return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none); assert.equal(r.c0, 'Stranger'); assert.deepEqual(r.t0, []);
  assert.equal(r.c1, 'Hand'); assert.deepEqual(r.t1, ['Hand']); assert.deepEqual(r.again, []);
  assert.deepEqual(r.lost, []); assert.equal(r.cl, 'Stranger'); assert.deepEqual(r.back, [], 'the same step is not told again');
  assert.deepEqual(r.jump, ['Noble'], 'one banner for the step you stand on'); assert.equal(r.c5, 'Noble'); assert.equal(r.st, 5);
});

test('a higher step buys and sells nearer the true price, and may borrow more', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const c = realmstead.cities[0], out = {}, V = __E('priceOf'); window.__sw = () => 100; __E('priceOf=window.__sw');
    try { for (const [k, n] of [['low', 0], ['mid', 18], ['top', 100]]) { __pts(n); __E('myStep(1)'); out[k] = [__E('buyPrice')(c, 'wood'), __E('sellPrice')(c, 'wood'), __E('loanLimit')()]; } } finally { window.__sw = V; __E('priceOf=window.__sw'); __ways(null); }
    return out;
  });
  console.log(JSON.stringify(r));
  assert.deepEqual(r.low, [113, 88, 50].map((v, i) => i ? v : r.low[0]), 'a Stranger pays as before'); assert.ok(r.low[0] === 112 || r.low[0] === 113);
  assert.ok(r.mid[0] < r.low[0] && r.mid[1] > r.low[1] && r.mid[2] > r.low[2], 'a Burgher does better: ' + JSON.stringify(r));
  assert.ok(r.top[0] < r.mid[0] && r.top[1] > r.mid[1] && r.top[2] > r.mid[2] && r.top[0] > r.top[1], 'a Sovereign better still, never buying under what they sell for: ' + JSON.stringify(r));
});

test('people treat you by it: a Stranger goes ungreeted and is moved along by a guard; a Burgher gets a nod; before a Noble they stop and bow, before a Sovereign deeply; never at war with you', { timeout: 600000 }, async () => {
  const r = await ev(async () => {
    const R = realmstead, P = R.player, c = R.cities.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).find(c => c.t && c.t.fac && c.kind !== 'village') || R.cities[0], out = { town: c.kind };
    if (!__get('STEPS')) return { none: true };
    __noon(); __put(c.anchor.x, c.anchor.z); R.cam.dist = 6; R.cam.pitch = 0.25; await __run(420);
    // (passers-by are asked here: nobody behind a counter)
    try { __E('KPR.on=false'); for (const m of __E('mobs')) if (m.kp) { m.dead = true; R.scene.remove(m.rig.g); } } catch (e) { /* no traders in this build */ }
    const mobs = () => __E('mobs'), day = () => Math.floor(R.time);
    // one of the town's people before you, on their feet by day, wearing a lent figure, set walking your way each time
    const one = kind => mobs().filter(m => m.kind === kind && !m.dead && !m.hidden && !m.pose && !m.kp && !m.tk && m.ppl && m.job !== 'child' && m.job !== 'guard' && m.fac === c.t.fac).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    const meet = async (kind, pts, at) => { __noon(); __pts(pts); __E('myStep(1)'); let m = one(kind);
      // (at noon the town sits and talks: till somebody is on their way)
      for (let i = 0; i < 20 && !m && kind === 'citizen'; i++) { await __run(60); __noon(); m = one(kind); }
      if (!m && kind === 'soldier') { const n = R.spawnUnit('soldier', c.t.fac, P.x + 3, P.z + 3, 'patrol'); await __run(90); m = n && n.ppl ? n : one(kind); }
      if (!m) return { nobody: true };
      for (const o of mobs()) { o.greetD = o === m ? -1 : day(); o.greet = null; } document.querySelectorAll('.say23').forEach(e => { e.remove(); }); __E('SAY23.length=0'); const G = __get('GREET'); if (G) { G.t = 0; G.say = -1e9; G.eye = -1e9; }   // (a guard who spoke while the Stranger was met would keep this one silent)
     
      // three metres before them, on ground they can see you over
      let best = null; const why = []; for (let a = 0; a < 6.28; a += 0.3) { const x = m.x + Math.sin(a) * 3, z = m.z + Math.cos(a) * 3; why.push([+(R.groundAt(x, z) - (m.y || 0)).toFixed(2), !!__E('wallBetween')(m.x, m.y + 1.5, m.z, x, m.y + 1.2, z)]); if (Math.abs(R.groundAt(x, z) - (m.y || 0)) > 0.5 || __E('wallBetween')(m.x, m.y + 1.5, m.z, x, m.y + 1.2, z)) continue; best = { x, z, a }; break; }
      if (!best) return { nospot: true, why: why.slice(0, 4) }; __put(best.x, best.z); m.face = m.faceS = best.a; if (m.rig) m.rig.g.rotation.y = best.a; m.path = null; m.waitT = 30;
      const base = []; let max = -9, off = 0, kinds = new Set(), says = new Set(), at0 = null, moved = 0;
      await __run(at || 240, i => { const l = __lean(m); if (l !== null && i > 3) { max = Math.max(max, l); if (!m.greet) base.push(l); const q = m.ppl.g.position; off = Math.max(off, Math.hypot(q.x - m.x, q.z - m.z, q.y - m.y)); } if (m.greet) { kinds.add(m.greet.k); if (!at0) at0 = [m.x, m.z]; moved = Math.max(moved, Math.hypot(m.x - at0[0], m.z - at0[1])); } __says().forEach(s => says.add(s)); });
      base.sort((a, b) => a - b); return { off: +off.toFixed(2), lean: +max.toFixed(2), rest: base.length ? +base[base.length >> 1].toFixed(2) : null, kinds: [...kinds], says: [...says], moved: +moved.toFixed(2), again: m.greetD === day() }; };
    out.stranger = await meet('citizen', 0); out.guard = await meet('soldier', 0); out.burgher = await meet('citizen', 18); out.notable = await meet('citizen', 34); out.noble = await meet('citizen', 58); out.sovereign = await meet('citizen', 100);
    // met again the same day: no second bow
    { const m = one('citizen'); let n = 0; if (m) await __run(120, () => { if (m.greet) n++; }); out.twice = n; }
    // at war with their realm: nobody bows
    const F = c.t.fac, f0 = P.fac; if (!P.fac) { P.fac = R.factions.find(f => f.id !== F && f.id !== 'outlaws' && !f.fallen).id; } const wars = JSON.stringify(__E('rel')); R.setWar(P.fac, F, true, true); { let n = 0; __pts(100); for (const o of mobs()) o.greetD = -1; await __run(150, () => { if (mobs().some(o => o.greet && o.fac === F)) n++; }); out.war = n; } R.setWar(P.fac, F, false, true); P.fac = f0;
    try { __E('KPR.on=true'); } catch (e) { /* no traders in this build */ }
    __ways(null); return out;
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none, 'the steps are in the game');
  for (const k of ['stranger', 'guard', 'burgher', 'notable', 'noble', 'sovereign']) assert.ok(!r[k].nobody && !r[k].nospot, k + ': someone to meet: ' + JSON.stringify(r[k]));
  assert.ok(!r.stranger.kinds.length && !r.stranger.says.length && r.stranger.lean < 0.28, 'nobody greets a Stranger (one who waits with folded arms leans back, and stood upright before): ' + JSON.stringify(r.stranger));
  assert.ok(r.guard.says.includes('Move along.'), 'a guard moves a Stranger along: ' + JSON.stringify(r.guard));
  for (const k of ['stranger', 'guard', 'burgher', 'notable', 'noble', 'sovereign']) assert.ok(r[k].off < 0.5, k + ': the figure stands where the person does: ' + JSON.stringify(r[k]));
  assert.deepEqual(r.burgher.kinds, ['nod']); assert.deepEqual(r.notable.kinds, ['dip']); assert.deepEqual(r.noble.kinds, ['bow']); assert.deepEqual(r.sovereign.kinds, ['deep']);
  assert.ok(r.noble.lean - r.noble.rest > 0.4, 'a bow from the waist: ' + JSON.stringify(r.noble)); assert.ok(r.sovereign.lean > r.noble.lean + 0.15, 'a deeper one for a Sovereign: ' + JSON.stringify([r.noble, r.sovereign]));
  assert.ok(r.noble.moved < 0.3, 'they stand still for it'); assert.equal(r.twice, 0, 'once a day a person'); assert.equal(r.war, 0, 'not at war with you');
});

test('walking down a street as a Sovereign, one bows after another, never a crowd at once', { timeout: 600000 }, async () => {
  const r = await ev(async () => {
    const R = realmstead, P = R.player, c = R.cities.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).find(c => c.t && c.t.fac && c.kind !== 'village') || R.cities[0];
    if (!__get('STEPS')) return { none: true };
    __noon(); __put(c.anchor.x, c.anchor.z); __pts(100); __E('myStep(1)'); await __run(200); const mobs = __E('mobs'); for (const o of mobs) { o.greetD = -1; o.greet = null; }
    // eight of them stood round you, five metres off
    const L = mobs.filter(m => m.kind === 'citizen' && !m.dead && !m.kp && m.job !== 'child' && m.job !== 'guard').sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 8);
    L.forEach((m, i) => { const a = i / 8 * 6.283; if (m.pose) __E('unpose')(m); m.hidden = false; m.rig.g.visible = true; m.x = P.x + Math.sin(a) * 4.2; m.z = P.z + Math.cos(a) * 4.2; m.path = null; m.waitT = 60; m.face = m.faceS = a + Math.PI; m.goal = 'market'; });
    const seen = new Set(), starts = []; let most = 0;
    await __run(700, i => { __noon(); let n = 0; for (const m of L) if (m.greet) { n++; if (!seen.has(m)) { seen.add(m); starts.push(i); } } most = Math.max(most, n); });
    __ways(null); return { n: L.length, bowed: seen.size, most, starts };
  });
  console.log(JSON.stringify(r));
  assert.ok(!r.none); assert.ok(r.n >= 5, 'people about'); assert.ok(r.bowed >= Math.min(5, r.n - 1), 'most of those round you bow in twelve seconds: ' + JSON.stringify(r)); assert.ok(r.most <= 3, 'not all at once: ' + JSON.stringify(r));
  assert.ok(new Set(r.starts).size >= Math.min(4, r.bowed), 'one after another: ' + JSON.stringify(r));
});

test('L opens your place: the seven steps, the one you stand on, the ways up; it fits a small laptop\'s window; L closes it', { timeout: 120000 }, async () => {
  const open = async () => ev(() => { const e = document.getElementById('place'); if (!e) return null; if (e.hidden) return { hidden: true }; const S = [...e.querySelectorAll('.pst')], b = e.querySelector('.sheet').getBoundingClientRect(); return { steps: S.map(s => s.dataset.n), on: S.filter(s => s.classList.contains('on')).map(s => s.dataset.n), ways: [...e.querySelectorAll('.pw')].map(w => w.dataset.w), box: [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], wide: document.documentElement.scrollWidth, over: [...e.querySelectorAll('*')].filter(q => q.scrollWidth > q.clientWidth + 1 && getComputedStyle(q).overflowX === 'visible' && q.clientWidth > 0 && getComputedStyle(q).display !== 'inline').map(q => q.className).slice(0, 5) }; });
  await ev(() => { __pts(20); __E('myStep(1)'); }); await page.keyboard.press('l'); await ev(() => __pump(3)); const a = await open(); console.log(JSON.stringify(a));
  assert.ok(a && !a.hidden, 'L opens it'); assert.deepEqual(a.steps, ['Stranger', 'Hand', 'Freeholder', 'Burgher', 'Notable', 'Noble', 'Sovereign']); assert.deepEqual(a.on, ['Burgher']);
  assert.deepEqual(a.ways.slice().sort(), ['land', 'renown', 'service', 'trade', 'war', 'work']); assert.deepEqual(a.over, [], 'nothing runs past its box');
  await page.setViewportSize({ width: 1024, height: 600 }); await ev(() => __pump(3)); const b = await open(); await page.setViewportSize({ width: 1280, height: 720 });
  assert.ok(b.box[0] >= 0 && b.box[2] <= 1024 && b.wide <= 1024, 'inside a small window: ' + JSON.stringify(b)); assert.deepEqual(b.over, []);
  await page.keyboard.press('l'); await ev(() => { __pump(3); __ways(null); }); assert.ok((await open()).hidden, 'L closes it');
  assert.deepEqual(errors, []);
});
