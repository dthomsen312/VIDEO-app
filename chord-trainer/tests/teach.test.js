const test = require('node:test'), assert = require('node:assert');
const C = require('../chords.js'), Songs = require('../songs.js'), T = require('../teach.js');
const song = (t) => Songs.SONGS.find((s) => s.title === t);
const all = () => true;

test('a loop that repeats is taught once', () => {
  assert.deepEqual(T.loopOf(['G', 'D', 'G', 'D']), ['G', 'D']);
  assert.deepEqual(T.loopOf(['G', 'D', 'G', 'C']), ['G', 'D', 'G', 'C']);
  assert.deepEqual(T.chunks(Array(9).fill('G')).map((c) => c.length), [4, 5]);
});

test('strokes follow the strum, and the first of each chord is marked', () => {
  const s = T.strokes(['G D', 'C'], 'D-DUD-DU');
  assert.equal(s.length, 12);
  assert.deepEqual(s.filter((x) => x.fresh).map((x) => [x.bar, x.slot, x.chord]), [[0, 0, 'G'], [0, 4, 'D'], [1, 0, 'C']]);
  assert.deepEqual(s.slice(0, 4).map((x) => x.up), [false, false, true, false]);
  assert.equal(T.strokes(['G G D'], 'D-D-D-').filter((x) => x.fresh).length, 2);         // the same chord held for two beats is one chord
});

test('every built-in song has a complete path: strum, each new bar, then the loop faster and from memory', () => {
  for (const s of Songs.SONGS) {
    const t = new T.SongCoach(s, { known: all }), kinds = t.steps.map((x) => x.kind);
    assert.equal(kinds.filter((k) => k === 'stroke').length, 1, s.title); assert.equal(kinds[kinds.length - 1], 'whole');
    const taught = new Set(t.steps.filter((x) => x.kind === 'bar').map((x) => x.bars[0]));
    for (const p of s.sections) for (const b of p.bars) assert.ok(taught.has(b), `${s.title}: ${b}`);
    for (const x of t.steps.filter((q) => q.kind === 'time')) assert.ok(x.speed >= 0.35 && x.speed <= 1);
    assert.ok(t.steps.some((x) => x.hide && x.speed === 1)); assert.ok(t.steps.length < 90, `${s.title} ${t.steps.length}`);
  }
});

test('fast songs start slowly and climb in small steps', () => {
  for (const s of Songs.SONGS) {
    const v = [T.slowest(s), ...T.ladder(s, true), 1]; assert.ok(s.bpm * v[0] <= 76, s.title);
    for (let i = 1; i < v.length; i++) assert.ok(v[i] / v[i - 1] < 1.6 && v[i] > v[i - 1], `${s.title} ${v}`);
  }
});

test('one stroke at a time waits for the right chord, then for each strum', () => {
  const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.kind === 'bar'); t.enter();
  assert.equal(t.hit(false), null); assert.equal(t.k, 0);                                  // wrong chord: stay
  const n = t.list.length; for (let i = 0; i < n - 1; i++) assert.equal(t.hit(true), 'good');
  assert.equal(t.hit(true), 'again'); for (let i = 0; i < n - 1; i++) t.hit(true);
  const was = t.i; assert.equal(t.hit(true), 'step'); assert.equal(t.i, was + 1);
});

test('nobody gets stuck: slower, then the shapes come back, then onwards', () => {
  const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.hide); t.enter();
  const from = t.speed; assert.equal(t.picture, false); assert.equal(t.step.hide, 'some'); assert.deepEqual([0, 1, 2, 3].map((b) => t.pictured(b)), [true, false, true, false]);
  assert.equal(t.round(), 'again'); assert.equal(t.round(), 'slower'); assert.ok(t.speed < from); assert.equal(t.picture, true);
  let out; for (let i = 0; i < 9 && out !== 'step'; i++) out = t.round(); assert.equal(out, 'step');
});

test('a round passes on right chords and most of the strokes', () => {
  const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.kind === 'time' && s.bars.length === 4); t.enter();
  t.list.forEach((s, i) => { t.chordHeard(s.bar, s.seg); if (i % 4) t.strokeHeard(s.bar, s.slot); });
  assert.equal(t.round(), 'step'); assert.equal(t.report.sure, 4);
});

test('only shapes you have not met are taught first', () => {
  const t = new T.SongCoach(song('Zombie'), { known: (id) => id !== 'D' });
  assert.equal(t.step.kind, 'shapes'); assert.deepEqual(t.unmet, ['D']);
});

test('from memory the outline goes last: pictures, then outlines, then nothing until a miss', () => {
  const t = new T.SongCoach(song('Zombie'), { known: all }), bars = [0, 1, 2, 3], at = (hide) => { t.i = t.steps.findIndex((s) => s.hide === hide); t.enter(); };
  t.i = t.steps.findIndex((s) => s.kind === 'time' && !s.hide); t.enter(); assert.deepEqual(bars.map((b) => t.hinted(b)), [false, false, false, false]);
  at('some'); assert.deepEqual(bars.map((b) => t.hinted(b)), [false, true, false, true]);
  at('all'); assert.deepEqual(bars.map((b) => t.hinted(b)), [false, false, false, false]);
  assert.equal(t.round(), 'again'); assert.deepEqual(bars.map((b) => t.hinted(b)), [true, true, true, true]);
  t.chordHeard(2, 0); assert.equal(t.hinted(2), false); assert.equal(t.pictured(2), true);
});

test('a step counts as earned only when its chords were heard right', () => {
  const at = (kind) => { const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.kind === kind); t.enter(); return t; };
  const right = at('stroke'), n = right.i; while (right.i === n) right.hit(true);
  assert.ok(right.earned(n));
  const lost = at('stroke'); while (lost.i === n) { if (lost.stroke.fresh) lost.miss(); else lost.hit(false); }        // the chord never came, the strums did
  assert.ok(!lost.earned(n)); assert.ok(!lost.right);
  const deaf = at('stroke'); while (deaf.i === n) deaf.hit(true, false);                                                 // no microphone
  assert.ok(!deaf.earned(n));
  const skipped = at('bar'), b = skipped.i; skipped.next(); assert.ok(!skipped.earned(b));
  assert.ok(new T.SongCoach(song('Zombie'), { known: all, got: [b], at: b + 1 }).earned(b));
});

test('strums that were clearly another chord do not count in a round', () => {
  const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.strumOnly); assert.ok(t.i > 0); t.enter();
  const n = t.i, off = {}; for (const s of t.list) { t.strokeHeard(s.bar, s.slot); off[`${s.bar}/${s.slot}`] = true; }
  t.round({ off }); assert.equal(t.report.ok, false); assert.equal(t.i, n);
  for (const s of t.list) t.strokeHeard(s.bar, s.slot);
  t.round({}); assert.equal(t.report.ok, true);
});
