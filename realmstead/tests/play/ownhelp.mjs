// A realm of one's own to build in: a fire lit where world 4242 begins, raised to the Hearth, riches and rank enough for everything, and the hands of a
// player (window.__S): look at a point of the ground, turn the mouse wheel, click, set a building down. Used by setdown.test, raise.test and the online
// checks of both. `openOwn()` opens it; near: true is the way older checks play (window.__near, tests/init.js)
import { launch, waitReady, sleep } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'init.js');

export const HELP = () => {
  const R = realmstead, E = __E, S = window.__S = {};
  S.get = n => { try { return E(n); } catch { return undefined; } };
  S.noon = () => { R.setTime(Math.floor(R.time) + 0.27); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; };
  S.put = (x, z) => { const P = R.player, y = R.groundAt(x, z); for (const k in R.keys) R.keys[k] = false; Object.assign(P, { x, z, y, vx: 0, vy: 0, vz: 0, peakY: y, lpx: undefined, hp: 100, food: 100, warm: 100, sit: null }); };
  S.key = c => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true, cancelable: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c, bubbles: true })); };
  S.fp = on => { const C = E('CAMV'); C.fp = !!on; C.always = false; R.cam.dist = on ? 0.01 : 6; __pump(40, 16.7); };
  // out of your own eyes at a point of the ground
  S.look = (x, z) => { const P = R.player, y = R.groundAt(x, z), d = Math.hypot(x - P.x, z - P.z); R.cam.yaw = Math.atan2(x - P.x, z - P.z); R.cam.pitch = Math.atan2(P.y + 1.82 - y, d) + 0.35; P.face = R.cam.yaw; };
  S.wheel = dy => E('cvs').dispatchEvent(new WheelEvent('wheel', { deltaY: dy, bubbles: true, cancelable: true }));
  S.click = () => { E('primary')(); __pump(2, 16.7); };
  S.rank = n => { const own = window.__own || (window.__own = S.get('standWays')); window.__sw = n === null ? own : () => ({ work: n, trade: 0, land: 0, service: 0, war: 0, renown: 0 }); E('standWays=window.__sw'); E('STAND.at=-1e9'); };
  S.rich = () => { const I = E('inv'); for (const k of ['wood', 'stone', 'planks', 'bricks', 'iron', 'clay', 'fiber', 'grain']) I[k] = 900; I.coins = 9000; };
  // the clock put forward by part of a day, with the shops told of it
  S.days = d => { R.setTime(R.time + d); E('shopTick(9)'); };
  S.mine = () => E('structs').filter(s => s.type.slice(0, 2) === 's_');
  S.acts = () => E('getActions')().map(a => ({ key: a.key, label: a.label, ok: a.ok }));
  S.rec = k => JSON.parse(JSON.stringify(E('colony').shops[k] || null));
  // level, dry, open land inside your own, no hollow rock under it, `half` metres clear every way: places for a building, the nearest to the fire first; nothing that is there within `off` metres
  S.lots = (half, off = 0, d0 = 14) => { const t = window.__fire, out = []; for (let d = d0; d < t.r - 4; d += 2) for (let a = 0; a < 6.28; a += 0.2) { const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, h = R.groundAt(x, z); if (Math.hypot(Math.max(0, Math.abs(x - t.x) - 10.4), Math.max(0, Math.abs(z - t.z) - 10.4)) < Math.min(half, 5.6)) continue; if (h < 1.5 || E('onRoad')(x, z, half) || E('ownerAt')(x, z) !== R.player.fac || E('featAt')(x, z)) continue; let w = 0; for (let b = 0; b < 6.28; b += 0.52) for (const q of [0.5, 1]) { const u = x + Math.cos(b) * half * q, v = z + Math.sin(b) * half * q; w = Math.max(w, Math.abs(R.groundAt(u, v) - h), E('featAt')(u, v) ? 9 : 0); } if (w > 0.8 || E('structs').some(s => s !== t && Math.hypot(s.x - x, s.z - z) < half + off)) continue; out.push({ x, z, w }); } return out; };
  // that building set down by hand: chosen in the wheel, looked at from `d` metres to the south, turned by so many degrees, clicked
  S.set = (id, x, z, turn = 0, from = 0, d = 11) => { const P = R.player, n = E('structs').length; S.put(x + Math.sin(from) * d, z + Math.cos(from) * d); P.build = id; __pump(2, 16.7); S.look(x, z); __pump(3, 16.7); if (turn) { S.wheel(turn / 5 * 33.4); } __pump(9, 16.7); const p = E('placementSpot')(id), say = document.getElementById('target').innerText; S.click(); const L = E('structs'); return { p: { x: p.x, z: p.z, face: p.face, ok: p.ok, why: p.why }, say, s: p.ok && L.slice(n).find(s => s.type === id || s.type === '~' + id) || null }; };
};

export async function openOwn({ near = false, raise = false, level = false } = {}) {
  const errors = [], browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript({ path: INIT }); await ctx.addInitScript(v => { window.__nearWant = v; }, near); await ctx.addInitScript(() => { window.__noDraw = true; window.__near = window.__nearWant; });
  await ctx.route(u => u.pathname === '/' || u.pathname === '/index.html', async route => {   // a way in to the game's own functions
    const resp = await route.fetch(); let body = await resp.text(); const at = body.lastIndexOf('requestAnimationFrame(frame);');
    body = body.slice(0, at) + '\n;window.__E=s=>eval(s);\n' + body.slice(at);
    await route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e && e.stack || e).slice(0, 400)));
  await page.goto(process.env.URL || 'http://127.0.0.1:8125/', { waitUntil: 'load', timeout: 180000 }); await waitReady(page);
  await page.evaluate(s => { document.getElementById('seed').value = s; document.getElementById('start').click(); }, 4242);
  for (let i = 0; i < 240; i++) { if (await page.evaluate(() => !!(realmstead.player && realmstead.player.x !== undefined && document.getElementById('title').hidden && __E('ART').ready))) break; await sleep(250); }
  await page.evaluate(HELP); await page.evaluate(([on, lv]) => { if (__S.get('RSE')) __E('RSE').on = on; if (__S.get('LVG')) __E('LVG').on = lv; }, [raise, level]);   // (raise: what is set down is built by builders, edits224; else it stands at once. level: its ground must be stamped level first, edits232)
  // a fire lit where the world began and raised to the Hearth, as a player does
  const ev = async (fn, arg) => { const v = await page.evaluate(fn, arg); return v === undefined ? v : JSON.parse(JSON.stringify(v)); };
  const T = await ev(() => {
    const R = realmstead, P = R.player, S = __S; R.INTRO.on = false; __pump(5); S.put(R.spawn.x, R.spawn.z);
    R.give('wood', 60); R.give('stone', 60); const n0 = R.towers.length; for (let k = 0; k < 16 && R.towers.length === n0; k++) { R.cam.yaw += 0.4; P.build = 'torch'; R.tryPlace('torch'); R.step(4, 1 / 30); }
    P.build = null; const t = P.fac && R.towers.find(t => t.fac === P.fac); if (!t) return null; window.__fire = t;
    while (t.tier < 2) { const N = R.TIERS[t.tier + 1]; for (const k in N.cost) R.give(k, N.cost[k]); t.upPending = 0; R.upgradeTower(t); }
    S.noon(); S.rich(); S.rank(100); R.step(3, 1 / 30); return { tier: t.tier, r: t.r, lots: S.lots(6).length, x: t.x, z: t.z };
  });
  return { browser, page, errors, ev, T };
}
