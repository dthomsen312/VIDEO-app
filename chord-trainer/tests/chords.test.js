const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../chords.js'), Songs = require('../songs.js'), K = C.CHORDS;

test('finger moves between chords match the shapes', () => {
  const m = (a, b) => C.moves(K[a], K[b]);
  assert.deepEqual(m('C', 'Am'), { stay: [1, 2], slide: [], block: null });
  assert.deepEqual(m('A', 'D').slide, [3]); assert.deepEqual(m('D', 'E').slide, [1]);
  assert.deepEqual(m('E', 'Am').block, { fingers: [1, 2, 3], by: 1 });
  assert.deepEqual(m('A', 'E').block, { fingers: [2, 3], by: -2 });
  assert.deepEqual(m('G', 'D'), { stay: [], slide: [], block: null });
});

test('a barre that has to lift is never called planted', () => {
  for (const [a, b] of [['F', 'Am'], ['Bm', 'G'], ['F', 'Fmaj7']]) assert.ok(!C.anchors(K[a], K[b]).includes(1), `${a} to ${b}`);
  assert.deepEqual(C.anchors(K.F, K.C), [3]);
});

test('family likeness is only claimed where it holds', () => {
  const known = [], got = {};
  for (const l of C.LEVELS) for (const id of l.chords) { const k = C.kin(id, known); if (k) got[id] = `${k.from} ${k.like}`; known.push(id); }
  assert.deepEqual(got, { E: 'Em dot', Am: 'E over', A: 'Am dot', C: 'Am finger', Dm: 'D dot', A7: 'A dot', E7: 'E dot', D7: 'D dot', G7: 'G dot', F: 'E nut', Bm: 'Am nut', 'F#m': 'Em nut' });
});

test('strums fit a hand that keeps swinging: down on the beat, up between', () => {
  for (const s of Songs.SONGS) assert.ok(Songs.swings(s.strum), s.title);
  const { song } = Songs.clean({ found: true, title: 'X', beats: 4, strum: '-D-D-D-D', sections: [{ name: 'A', bars: ['G'] }] });
  assert.ok(Songs.swings(song.strum));
});
