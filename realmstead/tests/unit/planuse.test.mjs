// What stands in a drawn house, and what its rooms are for (parts/planuse.js, docs/blueprint.md part D). No page needed.
// `node --test tests/unit/planuse.test.mjs`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => { try { return fs.readFileSync(new URL('../../parts/' + f + '.js', import.meta.url), 'utf8'); } catch (e) { return ''; } }, props = read('props'), P = props ? props.slice(props.indexOf('const PROPS={'), props.indexOf('// ---- the pack ----')) : '';
const load = withProps => new Function((withProps ? P : '') + ['plan', 'planhand', 'planuse'].map(read).join('\n') + '\nreturn { PLT, pltAll, pltOf, pltShelf, pltSize, pltUse, pltBeds, pltCost, PLN, plnBook, plnNew, plnDo, plnCan, plnWork, plnClean, PLH, plhNew, plhAim, plhDown, plhUp, plhAct, plhTool, plhWheel, plhUndo };')();
const A = load(true), B = load(false), J = JSON.stringify;
const room = (L, { make = 'frame', w = 12, d = 10, open = [['open', 0, 0, 12, 20, 'd', 0]], m } = {}) => { let p = A.plnNew(make, 1); for (const a of [['room', 0, 0, 0, w, d], ...open, ...L.map(([k, x, z, t]) => ['put', 0, k, x, z, t || 0])]) { const no = A.plnCan(p, a); assert.equal(no, null, J([a, no])); p = A.plnDo(p, a); } return p; };
const use = p => [...A.pltUse(p).values()].map(v => v[1]).join(', ');

test('each thing has a name, a shelf, a size and a price; each shelf has something on it, with and without the real objects', () => {
  for (const M of [A, B]) { const all = [...M.pltAll().values()], names = new Set(); for (const t of all) { assert.ok(t.n && !names.has(t.n), 'a name of its own: ' + t.k + ' ' + t.n); names.add(t.n); assert.ok(M.PLT.G.includes(t.g), t.k + ' on a shelf: ' + t.g); assert.ok(t.w > 0.04 && t.w < 6 && t.d > 0.01 && t.d < 4.5 && t.h > 0.01 && t.h < 3, t.k + J([t.w, t.d, t.h])); assert.ok(Object.values(t.c).length && Object.values(t.c).every(v => v > 0 && Number.isInteger(v)), t.k + ' costs ' + J(t.c)); assert.match(t.k, /^[a-z][a-z0-9_]{0,15}$/); if (t.l === 2) assert.ok(t.y >= 0.2 && t.y + t.h <= M.PLT.H, t.k + ' hangs in the room: ' + t.y + ' to ' + (t.y + t.h)); } }
  for (const g of A.PLT.G) assert.ok(A.pltShelf(g).length, 'something on the shelf ' + g); assert.ok(A.pltAll().size > B.pltAll().size + 70, A.pltAll().size + ' and ' + B.pltAll().size); assert.equal(A.pltOf('nothing'), null);
});

test('the room is what stands in it', () => {
  const two = [['bench', 8, 6], ['bench', 8, 12]];
  assert.equal(use(room([])), ''); assert.equal(use(room([['bed', 4, 5]])), 'Bedroom'); assert.equal(use(room([['gbed', 4, 5], ['gbed', 16, 5]])), 'Sleeping hall'); assert.equal(use(room([['hearth', 12, 2], ['table', 8, 9]])), 'Kitchen'); assert.equal(use(room([['table', 8, 9], ...two])), 'Hall'); assert.equal(use(room([['table', 8, 9], ...two], { w: 6, open: [['open', 0, 0, 6, 20, 'd', 0]] })), 'Dining room');
  assert.equal(use(room([['counter', 8, 9], ['shelves', 4, 2]])), 'Shop'); assert.equal(use(room([['counter', 8, 9], ['shelves', 4, 2]], { open: [] })), '', 'no door to the street: no shop'); assert.equal(use(room([['counter', 8, 15], ['cask', 20, 3], ['table', 5, 5], ['table', 14, 5], ...two])), 'Tavern');
  assert.equal(use(room([['anvil', 8, 9]])), 'Smithy'); assert.equal(use(room([['wheel', 8, 9]])), 'Spinning room'); assert.equal(use(room([['chest', 4, 2], ['barrel', 9, 2]])), 'Store room'); assert.equal(use(room([['chest', 4, 2]], { make: 'iron' })), 'Strongroom'); assert.equal(use(room([['desk', 8, 3], ['books', 8, 3]])), 'Study'); assert.equal(use(room([['altarpiece', 12, 2], ...two])), 'Chapel'); assert.equal(use(room([['armstand', 4, 3], ['roundshield', 12, 2]])), 'Armoury'); assert.equal(use(room([['washtub', 4, 3]])), 'Wash house'); assert.equal(use(room([['chair', 4, 9], ['settle', 12, 3]])), 'Parlour'); assert.equal(use(room([['stool', 4, 9]])), '');
});

test('the four ready houses know their rooms, how many sleep in them and what their things cost', () => {
  const B4 = A.plnBook(), U = Object.fromEntries(Object.entries(B4).map(([k, p]) => [k, use(p)])); assert.match(U.cottage, /Kitchen/); assert.match(U.cottage, /Bedroom/); assert.match(U.longhouse, /Kitchen/); assert.match(U.longhouse, /Bedroom/); assert.match(U.shophouse, /Shop/); assert.match(U.shophouse, /Bedroom/); assert.match(U.tavern, /Tavern/); assert.match(U.tavern, /Bedroom/);
  assert.equal(A.pltBeds(B4.cottage), 1); assert.equal(A.pltBeds(B4.tavern), 3); const c = A.pltCost(room([['bed', 4, 5], ['table', 12, 9], ['candle', 12, 9]])); assert.deepEqual(c, { wood: 20, fiber: 9, coins: 24 }); assert.deepEqual(A.pltCost(room([['nothing', 4, 5]])), {});
});
