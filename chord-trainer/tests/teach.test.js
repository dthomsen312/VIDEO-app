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

test('every built-in song has a complete path: strum, each new bar, the loop, from memory, then all of it', () => {
  for (const s of Songs.SONGS) {
    const t = new T.SongCoach(s, { known: all }), kinds = t.steps.map((x) => x.kind);
    assert.equal(kinds.filter((k) => k === 'stroke').length, 1, s.title); assert.equal(kinds[kinds.length - 1], 'whole');
    const taught = new Set(t.steps.filter((x) => x.kind === 'bar').map((x) => x.bars[0]));
    for (const p of s.sections) for (const b of p.bars) assert.ok(taught.has(b), `${s.title}: ${b}`);
    assert.ok(t.steps.some((x) => x.hide === 'all')); assert.ok(t.steps.length < 70, `${s.title} ${t.steps.length}`);
    assert.ok(t.steps.every((x) => typeof (x.bars || [''])[0] === 'string')); assert.ok(s.bpm * T.slowest(s) <= 76, s.title);       // shown slowly enough to follow
  }
});

test('one stroke at a time waits for the right chord, then for each strum', () => {
  const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.kind === 'bar'); t.enter();
  assert.equal(t.hit(false), null); assert.equal(t.k, 0);                                  // wrong chord: stay
  const n = t.list.length; for (let i = 0; i < n - 1; i++) assert.equal(t.hit(true), 'good');
  assert.equal(t.hit(true), 'again'); for (let i = 0; i < n - 1; i++) t.hit(true);
  const was = t.i; assert.equal(t.hit(true), 'step'); assert.equal(t.i, was + 1);
});

test('there is no clock: a whole song played at any pace, and an hour of silence changes nothing', () => {
  let now = 0; const t = new T.SongCoach(song('Zombie'), { known: all, now: () => now }); let n = 0;
  while (!t.done && n++ < 5000) {
    if (t.step.kind === 'listen' || t.step.kind === 'shapes') { t.next(true); continue; }
    const { i, k } = t; now += 36e5; t.help(); assert.equal(t.i, i); assert.equal(t.k, k); assert.ok(t.hit(true));
  }
  assert.ok(t.done); const { length } = t.list; for (let k = 0; k < length - 1; k++) { now += 9e4; assert.equal(t.hit(true), 'good'); } assert.equal(t.hit(true), 'step'); assert.equal(t.right, true);
});

test('however often a chord is missed, it stays on that chord, and a hidden shape comes back', () => {
  const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.hide === 'all'); t.enter(); const { i } = t;
  assert.equal(t.pictured(0), false); t.miss(); assert.equal(t.pictured(0), true); assert.equal(t.pictured(1), false); assert.equal(t.hinted(1), false);      // only the one you missed
  for (let n = 0; n < 50; n++) assert.equal(t.miss(), 'miss'); assert.equal(t.i, i); assert.equal(t.k, 0);
  while (t.stroke.bar === 0) t.hit(true); assert.equal(t.pictured(1), false); assert.equal(t.peek(), true); assert.equal(t.pictured(1), true);     // or just ask to see it
});

test('only shapes you have not met are taught first', () => {
  const t = new T.SongCoach(song('Zombie'), { known: (id) => id !== 'D' });
  assert.equal(t.step.kind, 'shapes'); assert.deepEqual(t.unmet, ['D']);
});

test('from memory the pictures go first, then the outlines, and a quiet spell brings them back one at a time', () => {
  let now = 0; const t = new T.SongCoach(song('Zombie'), { known: all, now: () => now }), bars = [0, 1, 2, 3], at = (hide) => { t.i = t.steps.findIndex((s) => s.hide === hide); t.enter(); };
  t.i = t.steps.findIndex((s) => s.kind === 'run' && !s.hide); t.enter(); assert.deepEqual(bars.map((b) => t.hinted(b)), [false, false, false, false]);
  at('some'); assert.deepEqual(bars.map((b) => t.pictured(b)), [true, false, true, false]); assert.deepEqual(bars.map((b) => t.hinted(b)), [false, true, false, true]);
  at('all'); assert.deepEqual(bars.map((b) => t.hinted(b)), [false, false, false, false]);
  now += T.OUTLINE + 1; assert.equal(t.hinted(0), true); assert.equal(t.help(), false); now += T.REVEAL; assert.equal(t.help(), true); assert.equal(t.pictured(0), true); assert.equal(t.pictured(1), false);
  t.hit(true); assert.equal(t.pictured(0), true); assert.equal(t.hinted(1), false);
});

test('a step counts as earned only when its chords were heard right', () => {
  const at = (kind) => { const t = new T.SongCoach(song('Zombie'), { known: all }); t.i = t.steps.findIndex((s) => s.kind === kind); t.enter(); return t; };
  const right = at('stroke'), n = right.i; while (right.i === n) right.hit(true);
  assert.ok(right.earned(n));
  const lost = at('stroke'); while (lost.i === n) lost.hit(true, !lost.stroke.fresh);        // the strums were heard, the chord was only vouched for
  assert.ok(!lost.earned(n)); assert.ok(!lost.right);
  const deaf = at('stroke'); while (deaf.i === n) deaf.hit(true, false);                                                 // no microphone
  assert.ok(!deaf.earned(n));
  const skipped = at('bar'), b = skipped.i; skipped.next(); assert.ok(!skipped.earned(b));
  assert.ok(new T.SongCoach(song('Zombie'), { known: all, got: [b], at: b + 1 }).earned(b));
});

test('in a song too you choose how many strums may go wrong first, and a strum the wrong way is one of them', () => {
  const make = (o) => { const t = new T.SongCoach(song('Zombie'), { known: all, ...o }); while (t.step.hide !== 'all') t.next(); return t; };
  const t = make({ tries: 3 }); t.miss(); t.miss(); assert.equal(t.clue, false); assert.equal(t.hinted(0), false); assert.equal(t.pictured(0), false); t.miss(); assert.equal(t.clue, true); assert.equal(t.pictured(0), true);
  const w = new T.SongCoach(song('Zombie'), { known: all, tries: 3 }); while (w.step.kind !== 'stroke') w.next();
  const wrong = w.stroke.up ? 1 : 0; w.miss(); assert.equal(w.way(wrong), true); assert.equal(w.clue, false); assert.equal(w.way(wrong), true); assert.equal(w.clue, true); assert.equal(w.way(wrong), true); assert.equal(w.way(wrong), false);      // asked as often as you have tries, then let through
  assert.equal(make({ hard: 'easy' }).pictured(0), true);
});
