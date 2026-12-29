// The rung above a new ruler (edits199; the owner, 23 December: "they should never feel stumped"): the weakest of the game's own
// realms waits for a ruler who is still behind it and grows on once they come near, no other realm of the game swallows it
// meanwhile, the goal "Outgrow …" is always one you can reach and shows what makes a realm strong, and what you invest counts.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/rung.test.mjs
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
  const R = realmstead, P = R.player, E = __E, V = window.__V = {};
  V.pow = f => E('realmPower')(f);
  V.mine = () => E('facById')[R.player.fac];
  V.all = () => R.factions.filter(f => f.id !== 'outlaws' && !f.fallen && f.ruler === 'ai');
  V.cap = f => R.towers.find(t => t.fac === f.id && t.isCapital);
  V.weak = () => V.all().sort((a, b) => V.pow(a) - V.pow(b))[0];
  // my own first fire
  V.fire = () => { R.give('wood', 60); R.give('stone', 60); const own = () => R.towers.find(t => t.fac && t.fac === R.player.fac); for (let k = 0; k < 16 && !own(); k++) { R.cam.yaw += 0.4; R.player.build = 'torch'; R.tryPlace('torch'); R.step(4, 1 / 30); } R.player.build = null; return !!own(); };
  // soldiers of mine, so many that my realm has this much power
  V.men = p => { const F = V.mine(), t = R.towers.find(t => t.fac === F.id); for (const m of R.mobs) if (m.kind === 'soldier' && m.fac === F.id) m.dead = true; let n = 0; while (V.pow(F) < p - 1 && n++ < 400) E('mobs').push({ kind: 'soldier', fac: F.id, x: t.x, z: t.z, y: t.y, dead: false, __made: true, rig: { g: new THREE.Group() } }); const got = V.pow(F); return got; };
  V.unmen = () => { const L = E('mobs'); for (let i = L.length - 1; i >= 0; i--) if (L[i].__made) L.splice(i, 1); };
  // a realm's capital raised or lowered to a power near p (its city left as it is)
  V.set = (f, p) => { const t = V.cap(f); let k = 0; while (V.pow(f) < p && k++ < 60) t.tier++; while (V.pow(f) > p + 12 && t.tier > 0 && k++ < 120) t.tier--; return V.pow(f); };
  V.rich = f => { f.res = 5000; f.hungry = false; f.foodDebt = 0; const s = f.stock || (f.stock = {}); for (const k of ['wood', 'stone', 'grain', 'iron', 'coal', 'clay', 'fiber', 'planks', 'bricks', 'steel']) s[k] = 900; };
  V.goal = () => E('CHAPTERS').flatMap(C => C.g).find(g => g.id === 'outgrow');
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

test('the weakest of the realms waits for a ruler who is still behind it, and grows on once they come near', { timeout: 240000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, V = __V, E = __E, fire = V.fire(), W = V.weak(), c = V.cap(W), other = V.all().filter(f => f !== W), was = { t: c.tier };
    V.set(W, 160); const grow = n => { const a = V.pow(W), t0 = c.tier, b = other.map(f => V.pow(f)); for (let i = 0; i < n; i++) { V.rich(W); E('realmsGrow')(i); for (let k = 0; k < 6; k++) { V.rich(W); E('econTick')(); } } return { from: a, to: V.pow(W), tier: c.tier - t0, others: other.map((f, i) => V.pow(f) - b[i]) }; };
    const out = { fire, name: W.name, mine: V.pow(V.mine()), behind: grow(7) };
    out.near = V.men(Math.ceil(V.pow(W) * 0.9)); out.close = grow(7); V.unmen(); return out;
  });
  assert.ok(r.fire, 'the ruler has a first fire');
  assert.ok(r.behind.to <= r.behind.from, r.name + ' waits for a ruler of ' + r.mine + ' power: ' + JSON.stringify(r.behind));
  assert.ok(r.behind.others.some(d => d > 10), 'the other realms go on growing: ' + JSON.stringify(r.behind.others));
  assert.ok(r.close.to > r.close.from, 'with a ruler of ' + r.near + ' power on its heels it grows again: ' + JSON.stringify(r.close));
});

test('no other realm of the game takes its capital while a ruler is still behind it; with the ruler past it, war takes its course', { timeout: 240000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, V = __V, E = __E, W = V.weak(), c = V.cap(W), lent = [];
    const only = () => { for (const t of R.towers) if (t.fac === W.id && t !== c) { lent.push([t, t.fac]); t.fac = null; } }; only();   // (it may found another fire meanwhile, and armies take the nearer one)
    V.set(W, 160); window.__army = E('raiseArmy'); const seen = window.__seen = []; E('raiseArmy=function(fac,from,to){ window.__seen.push([fac,to&&to.id]); return null; }');
    const war = n => { seen.length = 0; for (let i = 0; i < n; i++) { for (const f of V.all()) if (f !== W) { f.garrison = 220; f.hungry = false; for (const g of V.all()) if (g !== f && g !== W) E('setWar')(f.id, g.id, false); E('setWar')(f.id, W.id, true); f.stock = Object.assign(f.stock || {}, { grain: 500 }); } only(); c.guard = 0; W.garrison = 0; E('econTick')(); } return seen.filter(q => q[1] === c.id).length; };
    const out = { near: Math.min(...R.towers.filter(t => t.fac && t.fac !== W.id && t.fac !== R.player.fac).map(t => Math.round(Math.hypot(t.x - c.x, t.z - c.z)))) };
    out.behind = war(300); out.mine = V.men(V.pow(W) + 60); out.ahead = 0; for (let k = 0; k < 40 && !out.ahead; k++) out.ahead = war(60); V.unmen();   // (whether one marches is a matter of chance each round)
    E('raiseArmy=window.__army'); for (const [t, f] of lent) t.fac = f; for (const f of V.all()) for (const g of V.all()) if (g !== f) E('setWar')(f.id, g.id, false); return out;
  });
  assert.equal(r.behind, 0, 'armies sent at the capital of the weakest realm while a ruler is behind it');
  assert.ok(r.ahead > 0, 'with the ruler past it (' + r.mine + ') the others may march on it (nearest enemy fire ' + r.near + ' m): ' + r.ahead);
});

test('the goal to outgrow a rival is always one that can be reached, and shows what makes a realm strong', { timeout: 120000 }, async () => {
  const r = await ev(() => {
    const R = realmstead, V = __V, E = __E, G = V.goal(), v = x => typeof x === 'function' ? x() : x, W = V.weak(), out = {};
    const look = () => ({ t: v(G.t), n: v(G.n), v: v(G.v), ok: E('goalOk')(G) });
    V.set(W, 170); V.men(120); out.rival = V.pow(W); out.name = W.name; out.within = look(); V.men(out.rival + 6); out.past = look();
    const was = V.all().map(f => [V.cap(f), V.cap(f).tier]); for (const f of V.all()) if (V.pow(f) < 330) V.set(f, 330); V.men(140); out.far = look(); V.men(204); out.grown = look();
    V.men(120); const p = E('pth')(), done = Object.assign({}, p.done), C = E('CHAPTERS').find(C => C.g.includes(G)); E('PT').cur = { C, g: G }; E('PT').hud = ''; E('GOALS').off = false; E('pathHud')();
    out.chips = [...document.querySelectorAll('#goals .gn > *')].map(e => ({ t: e.textContent.trim(), pic: !!e.querySelector('svg,img,i,canvas,.ri') || /background|svg/.test(e.innerHTML), w: e.getBoundingClientRect().width | 0 }));
    for (const [t, k] of was) t.tier = k; V.unmen(); return out;
  });
  assert.equal(r.within.t, 'Outgrow ' + r.name); assert.equal(r.within.n, r.rival); assert.ok(!r.within.ok); assert.ok(r.past.ok, JSON.stringify(r.past));
  assert.ok(r.far.n <= 200 && !r.far.ok, 'every rival far beyond one’s reach: a goal of 200 at most ' + JSON.stringify(r.far)); assert.ok(!/Outgrow/.test(r.far.t), r.far.t); assert.ok(r.grown.ok, JSON.stringify(r.grown));
  assert.deepEqual(r.chips.map(c => c.t), ['+2', '+5', '+6'], 'a soldier, a building, a fire raised'); assert.ok(r.chips.every(c => c.pic), JSON.stringify(r.chips));
});

test('what a ruler invests in a work site counts toward the realm’s power', { timeout: 60000 }, async () => {
  const r = await ev(() => {
    const V = __V, E = __E, F = V.mine(), t = realmstead.towers.find(t => t.fac === F.id), s = { type: 'lumber', fac: F.id, x: t.x + 6, z: t.z, id: -77 };
    const a = V.pow(F); E('structs').push(s); const b = V.pow(F); s.iv = { t: 2, c: 1 }; const c = V.pow(F); s.iv = { t: 5, c: 3, h: 1, f: 1 }; const d = V.pow(F); E('structs').splice(E('structs').indexOf(s), 1); return { site: b - a, three: c - b, all: d - b, back: V.pow(F) - a };
  });
  assert.deepEqual(r, { site: 5, three: 6, all: 20, back: 0 });
});

test('no errors on the page', () => assert.deepEqual(errors, []));
