// One part of a frame that fails does not stop the rest (parts/edits252.py). A garden bed whose town had just been laid out anew threw in each frame, and as the whole frame stood in one try, nothing that
// comes after it was done any more: the picture stood still until one loaded the page anew. Each part runs on its own now, and the half-minute report says which one failed.
// `URL=http://127.0.0.1:8125/ node --test tests/play/steady.test.mjs`
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, waitReady } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
const URL = process.env.URL || 'http://127.0.0.1:8125/', J = JSON.stringify, T = { timeout: 200000 }, INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');
let browser, page; const ev = (f, a) => page.evaluate(f, a);
const WAY = s => { const i = s.lastIndexOf('requestAnimationFrame(frame);'); return s.slice(0, i) + '\n;window.__E=s=>eval(s);\n' + s.slice(i); };
before(async () => {
  browser = await launch(); const ctx = await browser.newContext({ viewport: { width: 1000, height: 600 } }); await ctx.addInitScript({ path: INIT }); page = await ctx.newPage();
  await page.route(u => new globalThis.URL(u).pathname === '/', async r => { const q = await r.fetch(); await r.fulfill({ response: q, body: WAY(await q.text()) }); }); await page.goto(URL, { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await ev(() => { document.getElementById('seed').value = 4242; document.getElementById('start').click(); }); for (let i = 0; i < 240; i++) { if (await ev(() => { __pump(2, 16.7); return !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready); })) break; await new Promise(r => setTimeout(r, 250)); }
  await ev(() => { const R = realmstead, E = __E; window.__noDraw = true; __pump(30, 16.7); R.INTRO.on = false; if (!R.player.fac) R.forceRule(); R.setTime(Math.floor(R.time) + 0.25); window.__drawn = 0; const f = E('renderFrame'); window.__f = f; E('renderFrame=function(a,b){ window.__drawn++; return window.__f(a,b); }'); });
});
after(async () => { if (browser) await browser.close(); });

test('a town’s gardens are laid out anew while the earth of the old ones is being raked: the picture goes on', T, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, P = R.player, D = E('BEDD'), o = {}; const c = R.cities.find(c => E('bedsOf')(c).some(b => !b.fd)), b = E('bedsOf')(c).find(b => !b.fd), put = () => { E('CAMV').fp = true; R.cam.dist = 0.01; Object.assign(P, { x: b.x + 1.5, z: b.z + 1.5, y: R.groundAt(b.x + 1.5, b.z + 1.5), vx: 0, vy: 0, vz: 0, lpx: undefined }); };
    put(); for (let i = 0; i < 400 && !(D.uT.value && D.S.size && D.soil.size); i++) { put(); __pump(1, 16.7); } o.ready = [!!D.uT.value, D.S.size, D.soil.size];
    // the town grows: its gardens lie elsewhere now, and the squares round you are still to be raked
    for (const [k, e] of D.soil) { R.scene.remove(e.m); D.soil.delete(k); } D.sj = null; D.want = true; D.dirty = false; D.t = 5; c.outsk = c.outsk.filter(q => q.t !== 'bed' || Math.hypot(q.x - b.x, q.z - b.z) > 60); o.left = E('bedsOf')(c).filter(q => Math.hypot(q.x - b.x, q.z - b.z) < 20).length; D.dirty = false;
    window.__drawn = 0; for (let i = 0; i < 40; i++){ put(); __pump(1, 16.7); } o.drawn = window.__drawn; o.want = D.want; return o; });
  console.log(J(r)); assert.ok(r.ready[0] && r.ready[1] > 0, J(r)); assert.equal(r.left, 0, 'the beds here are gone: ' + J(r)); assert.equal(r.drawn, 40, 'a picture each frame: ' + J(r));
});

test('a part of the frame that fails keeps none of the others from being done, in the picture and in the world', T, async () => {
  const r = await ev(() => { const E = __E, R = realmstead, o = {}; __pump(3, 16.7); const s0 = E('stumpTick'), v0 = E('villagerAI'), t0 = E('simT'); window.__s0 = s0; window.__v0 = v0; E('stumpTick=function stumpTick(){ throw new Error("a stump that broke"); }'); E('villagerAI=function villagerAI(m){ throw new TypeError("somebody who broke"); }');
    const m = E('spawnUnit')('villager', R.player.fac, R.player.x + 3, R.player.z + 3, 'work'); o.mob = !!m; window.__drawn = 0; const a = [R.time, E('simT')]; __pump(20, 50); o.drawn = window.__drawn; o.time = R.time - a[0]; o.sim = E('simT') - a[1]; E('stumpTick=window.__s0'); E('villagerAI=window.__v0'); window.__drawn = 0; __pump(5, 16.7); o.after = window.__drawn; return o; });
  console.log(J(r)); assert.equal(r.drawn, 20, J(r)); assert.ok(r.time > 0 && r.sim > 0.9, 'the world goes on: ' + J(r)); assert.equal(r.after, 5);
});

test('the half-minute report says which part failed, where, what, and how often, and nothing when all is well', T, async () => {
  const r = await ev(async () => { const E = __E, R = realmstead, o = { got: [] }; const f0 = window.fetch; window.fetch = (u, q) => { if (u === '/perf') { o.got.push(JSON.parse(q.body)); return Promise.resolve(new Response(null, { status: 204 })); } return f0(u, q); }; E('PERF').on = true; const send = () => { E('PERF').next = 1; const t = E('FM').t; E('perfTick')(t[t.length - 1] + 1); };
    __pump(30, 16.7); E('typeof fauSay==="function"&&fauSay()'); send(); window.__s0 = E('stumpTick'); E('stumpTick=function stumpTick(){ const inner=()=>{ throw new Error("a stump that broke"); }; inner(); }'); __pump(7, 16.7); E('stumpTick=window.__s0'); send(); send(); window.fetch = f0; return o; });
  console.log(J(r.got.map(q => q.er))); assert.equal(r.got.length, 3, 'three reports'); assert.equal(r.got[0].er, 0); assert.match(String(r.got[1].er), /^stumpTick(>inner)? a stump that broke x7$/); assert.equal(r.got[2].er, 0, 'counted anew'); assert.ok(J(r.got[1]).length < 2000);
});

test('in every sort of building of every town one stands, by day and by night, and no part of a frame fails', { timeout: 400000 }, async () => {
  const L = await ev(() => { const R = realmstead, E = __E, seen = new Map(), L = []; R.cities.forEach((c, i) => { E('townNamed')(c); for (const h of c.houses) { const k = [h.kind, h.shop || '', h.style || '', h.fl, h.hall ? 'hall' : '', h.wing ? 'wing' : '', h.cold ? 'cold' : '', h.rooms ? 'rooms' : ''].join(), n = seen.get(k) || 0; if (n >= 3) continue; seen.set(k, n + 1); L.push([i, c.houses.indexOf(h), k]); } }); E('INNS').forEach((n, i) => i < 4 && L.push([-1, i, 'inn'])); return L; });
  const bad = []; let n = 0;
  for (let i = 0; i < L.length; i += 12) { const r = await ev(Q => { const R = realmstead, E = __E, P = R.player, out = []; for (const [c, j, k] of Q) { const h = c < 0 ? E('INNS')[j] : R.cities[c].houses[j]; if (!h) { out.push([k, 'gone']); continue; } const y = (h.y || R.groundAt(h.x, h.z)) + 0.2, f0 = E('FAULTS'), go = () => Object.assign(P, { x: h.x + 0.3, y, z: h.z + 0.4, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, lpz: undefined, hp: 100, food: 100, sit: null, riding: null }); for (const t of [0.25, 0.62]) { R.setTime(Math.floor(R.time) + t); go(); __pump(5, 16.7); } if (E('FAULTS') > f0) out.push([k, E('typeof fauSay==="function"?fauSay():FAULTS')]); } return out; }, L.slice(i, i + 12)); bad.push(...r); n += Math.min(12, L.length - i); }
  console.log('looked at ' + n + ', ' + J(bad).slice(0, 900)); assert.ok(n > 60, 'buildings: ' + n); assert.deepEqual(bad, []);
});
