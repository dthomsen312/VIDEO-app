// The shops you set down yourself (edits221, parts/setdown.js): each of the eighteen is a real house of the towns' own kind. Nothing in it is a bare
// drum, ball, cone or block; nothing cuts through anything else; its counter can be reached from the street, its door walked in by; on a slope no
// floor is under the grass and its door can be stepped into; you never look through the back of anything; it is made in a few milliseconds and
// gives its shapes back when it comes down.
// Run: URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/setshops.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openBuilt } from './builthelp.mjs';

const J = v => JSON.stringify(v);
const KINDS = ['pieshop', 'grocer', 'fishmonger', 'miller', 'butcher', 'tavern', 'cobbler', 'weaver', 'stable', 'tailor', 'cooper', 'potter', 'carpenter', 'chandler', 'smith', 'jeweller', 'barber', 'apothecary'];
let browser, page, errors = [];
before(async () => { ({ page, browser, errors } = await openBuilt({ list: KINDS.map(k => [k, 's_' + k]), lot: 24, nx: 6, nz: 3 })); }, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

test('eighteen trades, each a home of the towns’ kind with its counter, and none of it a bare drum, ball, cone or block', { timeout: 200000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, E = __E, out = { bad: [], plain: B.plain().out, seen: {} }; for (const k in B.s) { const s = B.s[k], h = B.home(s), q = (s.stations || []).find(q => q.kind === 'shop' && q.sk); out.seen[k] = [h && h.shop, h && h.w, h && h.d, B.cap[k].length]; if (!h || h.kind !== 'house' || h.shop !== k) out.bad.push(k + ' is no house of its trade'); if (!q) out.bad.push(k + ' has no counter: ' + JSON.stringify((s.stations || []).map(q => q.kind))); const D = E('SETD')['s_' + k], Z = E('BSIZE')['s_' + k]; if (!D || Math.abs(Z[0] - h.w) > 0.01 || Math.abs(Z[1] - h.d) > 0.01) out.bad.push(k + ' takes another room than its house'); } return out; });
  assert.equal(Object.keys(r.seen).length, 18, J(r.seen)); assert.deepEqual(r.bad, []); assert.deepEqual(r.plain, {}, 'plain shapes');
});

test('nothing cuts through anything else', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __B.cuts()); assert.ok(r.n.homes >= 18 && r.n.pieces > 60, 'looked at ' + J(r.n)); assert.deepEqual(r.out, [], 'cuts (' + r.out.length + ')');
});

test('you walk up to its counter and in at its door', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => { const B = __B, out = { far: [], n: 0 };
    for (const k in B.s) { const s = B.s[k], h = B.home(s), w = B.walk(s, [0, h.d / 2 + 3.4], 9); for (const q of s.stations || []) { const c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0), dx = q.x - s.x, dz = q.z - s.z, d = w.to(dx * c - dz * n, dx * n + dz * c); out.n++; if (Math.abs((q.y === undefined ? s.y : q.y) - s.y) < 1.2 && d > (q.kind === 'seat' ? 0.9 : 0.8)) out.far.push(k + ' ' + q.kind + ' ' + d); }
      const D = __E('houseDoor')(h) || { dx: 0 }, d = w.to(D.dx, h.d / 2 - 1.2); out.n++; if (d > 0.6) out.far.push(k + ' in at the door ' + d); }
    return out; });
  assert.ok(r.n >= 50, 'places looked at ' + J(r)); assert.deepEqual(r.far, [], 'cannot be reached');
});

test('on a slope no floor is under the grass, no post in the air, and the door can be stepped into', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => __B.slope(['butcher', 'smith', 'tavern', 'potter', 'stable', 'jeweller'], 0.14, 0.18));   /* (steeper ground is refused: 2.4 m over the plot) */ assert.ok(r.slopes.length, 'a slope ' + J(r.slopes)); assert.deepEqual(r.air, [], 'posts in the air'); assert.deepEqual(r.under, [], 'floors under the ground'); assert.deepEqual(r.step, [], 'doors one cannot step into');
});

test('in it and under its roof you never look through the back of anything', { timeout: 400000 }, async () => {
  const r = await page.evaluate(() => __B.behind(['butcher', 'smith', 'tavern', 'potter', 'miller', 'weaver'])); console.log(J(r.n)); assert.deepEqual(r.out, []);
});

test('each is made in a few milliseconds, drawn in a few pieces, and gives its shapes back when it comes down', { timeout: 300000 }, async () => {
  const r = await page.evaluate(() => __B.cost()); console.log(J(r.cost)); const slow = Object.keys(r.cost).filter(k => r.cost[k][4] > (k === 'tavern' ? 14 : 7));   /* (the least of five: what it takes, not what else the machine does) */ assert.deepEqual([slow, r.heavy, r.calls], [[], [], []], 'ms, triangles, pieces drawn: ' + J(r.cost)); assert.deepEqual(r.kept, [], 'shapes left on the card');
});

test('nothing went wrong meanwhile', () => { assert.deepEqual(errors, []); });
