// Nothing one builds has two faces on one level (edits251; the owner on 27 December: "There shouldn't be any textures that sit on the same level,
// period. They should either sit above or below each other"). Every kind there is, at several places: posts, boards and stones differ from place
// to place, and what fits at one may lie flush at the next.
// Run: serve a build (python3 -m http.server 8125 -d realmstead/public), then
//      URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 realmstead/tests/play/flush.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openBuilt } from './builthelp.mjs';

const J = v => JSON.stringify(v), PLACES = +(process.env.PLACES || 3);
let browser, page, errors = [], kinds = [];
before(async () => { ({ page, browser, errors } = await openBuilt({ list: [['one', 'stable', { lvl: 1 }]], lot: 30 })); kinds = await page.evaluate(() => Object.keys(__E('BUILT'))); }, { timeout: 400000 });
after(async () => { if (browser) await browser.close(); });

const look = async list => { const bad = {}, n = {}; for (const k of list) { const r = await page.evaluate(([k, N]) => { const B = __B, E = __E, c = B.s.one, out = []; let n = 0; for (let e = 0; e < N; e++) { const lvl = e % 2 ? 3 : 1, m = B.make(k, c.x + 60 + (e % 4) * 3.7, c.z + 40 + Math.floor(e / 4) * 4.3, { noClear: true, lvl }); B.tris(m.s, () => n++); for (const t of B.level(m.s)) out.push('level ' + lvl + ': ' + t); E('removeStruct')(m.s); } return { n, out }; }, [k, PLACES]); n[k] = r.n; if (r.out.length) bad[k] = r.out.slice(0, 6); } return { bad, n }; };

test('no two faces of a building lie on one level, wherever it stands', { timeout: 400000 }, async () => {
  const r = await look(kinds.filter(k => !/^s_/.test(k))), few = Object.entries(r.n).filter(([, v]) => v < 60).map(([k]) => k); assert.ok(Object.keys(r.n).length > 30, 'every kind: ' + J(Object.keys(r.n)));
  assert.deepEqual(few, [], 'each was made'); assert.deepEqual(r.bad, {}, 'two faces on one level'); assert.deepEqual(errors, []);
});

test('nor of a shop one sets down', { timeout: 400000 }, async () => {
  const r = await look(kinds.filter(k => /^s_/.test(k))); assert.ok(Object.keys(r.n).length > 15, 'every trade: ' + J(Object.keys(r.n))); assert.deepEqual(r.bad, {}, 'two faces on one level'); assert.deepEqual(errors, []);
});
