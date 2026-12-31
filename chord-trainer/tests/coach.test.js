const test = require('node:test'), assert = require('node:assert');
const C = require('../chords.js'), Coach = require('../coach.js'), { rng } = require('./guitar-sim.js');

function make(saved) { const clock = { t: 1e12 }; const c = new Coach(saved, { now: () => clock.t, random: rng(3) }); return { c, clock }; }
// Play a whole step (or level) perfectly.
function play(c, clock, until, max = 4000) {
  while (max-- && !until()) { if (c.goal) { clock.t += 1500; c.tick(); c.hear(true); } else c.next(); }
  assert.ok(max > 0, 'never got there');
}

test('every shape matches its name', () => {
  const pcs = { Em: 'E G B', E: 'E G# B', Am: 'A C E', A: 'A C# E', D: 'D F# A', C: 'C E G', G: 'G B D', Dm: 'D F A', Fmaj7: 'F A C E',
    E7: 'E G# B D', A7: 'A C# E G', D7: 'D F# A C', G7: 'G B D F', B7: 'B D# F# A', F: 'F A C', Bm: 'B D F#', 'F#m': 'F# A C#',
    Em7: 'E G B D', Am7: 'A C E G', Cadd9: 'C E G D', Cmaj7: 'C E G B', C7: 'C E A#', Dsus4: 'D G A', Dsus2: 'D E A', Asus4: 'A D E', Asus2: 'A B E',
    B: 'B D# F#', Bb: 'A# D F', Gm: 'G A# D' };
  for (const id in C.CHORDS) {
    const got = C.pitchClasses(C.CHORDS[id]).map(C.noteName).sort().join(' ');
    assert.equal(got, pcs[id].split(' ').sort().join(' '), id);
    C.CHORDS[id].frets.forEach((f, s) => assert.equal(f !== 'x' && f > 0, C.CHORDS[id].fingers[s] > 0, `${id} string ${s}`));
  }
});

test('levels and songs only use chords already taught', () => {
  for (const L of C.LEVELS) {
    const known = C.chordsUpTo(L.id);
    for (const id of [...L.chords, ...(L.pair || []), ...L.song.chords]) assert.ok(known.includes(id), `level ${L.id} uses ${id}`);
  }
  assert.deepEqual([...new Set(C.chordsUpTo(10))].sort(), Object.keys(C.CHORDS).filter((id) => !C.CHORDS[id].extra).sort());
});

test('playing well carries you from level 1 to the end without a click', () => {
  const { c, clock } = make(); c.start({ tune: true });
  assert.equal(c.step.kind, 'tune'); c.next(); assert.equal(c.step.kind, 'meet');
  play(c, clock, () => c.p.done.length === 10, 9000);
  assert.deepEqual(c.p.done, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  c.next(); assert.equal(c.mode, 'free');
});

test('from memory the outline comes back after a long quiet spell, then the picture, and two misses bring it at once', () => {
  const { c, clock } = make(); c.start(); play(c, clock, () => c.step.kind === 'recall' && c.step.need > 1);
  assert.equal(c.picture, false); assert.equal(c.thinking, 1);
  clock.t += Coach.OUTLINE + 100; assert.equal(c.tick(), null); assert.ok(c.thinking > 0 && c.thinking < 0.5); assert.equal(c.picture, false);
  clock.t += Coach.REVEAL - Coach.OUTLINE; assert.equal(c.tick(), 'reveal'); assert.equal(c.picture, true); assert.equal(c.thinking, 0);
  c.hear(true); assert.equal(c.picture, false);
  c.hear(false); assert.equal(c.picture, false); c.hear(false); assert.equal(c.picture, true);
  play(c, clock, () => c.step.kind === 'mix'); assert.equal(c.peek(), true); assert.equal(c.picture, true); assert.equal(c.peek(), false);          // or just ask to see it
});

const at = (kind) => { const m = make(); m.c.start(); play(m.c, m.clock, () => m.c.step.kind === kind); return m; };
test('you choose how many strums may go wrong before it shows you: one, three or five', () => {
  for (const tries of [1, 3, 5]) {
    const { c } = at('recall'); c.tries = tries;
    for (let n = 1; n <= 7; n++) { c.hear(false); assert.equal(c.clue, n >= tries, `clue ${n}/${tries}`); assert.equal(c.picture, n >= Math.max(2, tries), `picture ${n}/${tries}`); if (n < tries) assert.equal(c.thinking, 1); }
    c.hear(true); assert.equal(c.fails, 0); assert.equal(c.clue, false);
  }
});

test('easy keeps the shape up, hard gives no hints by itself', () => {
  const easy = at('recall').c; easy.hard = 'easy'; const id = easy.chordId, was = easy.strength(id); assert.equal(easy.picture, true); assert.equal(easy.lost, false); easy.hear(true); assert.equal(easy.strength(id), was); assert.ok(easy.knows(id));      // played, but not from memory
  const { c, clock } = at('recall'); c.hard = 'hard'; clock.t += Coach.REVEAL * 5; assert.equal(c.tick(), null); assert.equal(c.thinking, 1); assert.equal(c.picture, false); assert.equal(c.peek(), true); assert.equal(c.picture, true);      // the eye always works
});

test('after four misses one string at a time is offered, never switched to', () => {
  const { c, clock } = make(); c.start(); play(c, clock, () => c.step.kind === 'strum'); c.hear(true); const { step } = c;
  for (let i = 0; i < 3; i++) assert.equal(c.hear(false), 'miss');
  assert.equal(c.offer, false); assert.equal(c.slowly(), false);
  for (let i = 0; i < 9; i++) assert.equal(c.hear(false), 'miss'); assert.equal(c.step, step); assert.equal(c.k, 1);
  assert.equal(c.offer, true); assert.equal(c.slowly(), true); assert.equal(c.step.kind, 'meet'); assert.equal(c.offer, false);
  play(c, clock, () => c.step.kind !== 'meet'); assert.equal(c.step.kind, 'strum'); assert.deepEqual(c.progress, [0, 2]);
});

test('there is no clock: an hour of silence moves nothing on, in any step', () => {
  const { c, clock } = make(); c.start({ tune: true }); const kinds = new Set(); let steps = 0;
  while (c.p.done.length < 3 && steps++ < 900) {
    const { step, k } = c; kinds.add(step.kind);
    for (let n = 0; n < 6; n++) { clock.t += 10 * 60000; assert.notEqual(c.tick(), 'step'); assert.equal(c.step, step); assert.equal(c.k, k); }
    if (c.goal) c.hear(true); else c.next();
  }
  assert.ok(['tune', 'meet', 'strum', 'recall', 'switch', 'mix', 'echo', 'rest', 'kin', 'song', 'done'].every((q) => kinds.has(q)), [...kinds].join());
  for (const L of C.LEVELS) for (const s of c.plan(L.id)) assert.ok(!('secs' in s) && s.kind !== 'timed');
});

test('misses never move you on either: it helps, and stays on the same chord', () => {
  const { c, clock } = make(); c.practise('C'); const el = () => c.order[c.k], first = el();
  for (let i = 0; i < 30; i++) c.hear(false); assert.equal(el(), first);                                               // one string
  play(c, clock, () => c.step.kind === 'recall'); for (let i = 0; i < 30; i++) { if (c.step.kind === 'meet') c.hear(true); else c.hear(false); } assert.equal(c.chordId, 'C'); assert.equal(c.step.kind, 'recall'); assert.equal(c.k, 0);
  const d = make(); d.c.start(); play(d.c, d.clock, () => d.c.step.kind === 'echo'); const id = d.c.chordId; for (let i = 0; i < 30; i++) d.c.hear(false); assert.equal(d.c.step.kind, 'echo'); assert.equal(d.c.chordId, id);
});

test('closing the page half way through a step carries on from there', () => {
  const { c, clock } = make(); c.start(); play(c, clock, () => c.step.kind === 'strum'); c.hear(true); c.hear(true); const { mark } = c.step;
  const again = make(JSON.parse(JSON.stringify(c.p))).c; again.start();
  assert.equal(again.step.mark, mark); assert.equal(again.k, 2);
  c.start(); assert.equal(c.k, 2);                                                                                     // or off to a song and back
  for (let i = 0; i < 4; i++) c.hear(false); c.slowly(); play(c, clock, () => c.step.kind !== 'meet'); assert.equal(c.p.k, 2);
});

test('mixed practice never repeats a chord back to back', () => {
  const { c } = make(); for (let i = 0; i < 50; i++) { const s = c.shuffle(['G'], ['Em', 'E', 'Am', 'A'], 10); s.forEach((id, k) => assert.notEqual(id, s[k - 1])); }
});

test('coming back later resumes the same step after a review of due chords', () => {
  const { c, clock } = make(); c.start(); play(c, clock, () => c.p.level === 3 && c.step.kind === 'switch');
  const saved = JSON.parse(JSON.stringify(c.p)), at = saved.at; clock.t += 3 * 864e5;
  const d = new Coach(saved, { now: () => clock.t, random: rng(5) }); d.start({ tune: true });
  assert.equal(d.step.kind, 'tune'); d.next(); assert.equal(d.step.kind, 'review'); assert.ok(d.step.seq.length);
  play(d, clock, () => d.step.kind !== 'review'); assert.equal(d.step.mark, at); assert.equal(d.step.kind, 'switch');
});

test('practising one chord returns you to where you were', () => {
  const { c, clock } = make(); c.start(); play(c, clock, () => c.step.kind === 'switch'); const at = c.p.at;
  c.practise('G'); play(c, clock, () => c.step.kind === 'back'); c.next(); assert.equal(c.step.mark, at);
});

test('progress from two devices keeps the best of both', () => {
  const a = { v: 1, level: 3, at: 2, done: [1, 2], best: { 1: 20 }, chords: { Em: { s: 2, due: 5, t: 10 } }, last: 50 };
  const b = { v: 1, level: 2, at: 0, done: [1], best: { 1: 25 }, chords: { Em: { s: 1, due: 9, t: 20 }, Zz: { s: 1 } }, last: 40 };
  const m = Coach.merge(a, b); assert.equal(m.level, 3); assert.equal(m.best[1], 25); assert.equal(m.chords.Em.s, 1); assert.ok(!m.chords.Zz);
});

test('naming a chord by ear gives nothing away, and shows the answer after two misses', () => {
  const { c, clock } = make(); c.start(); play(c, clock, () => c.step.kind === 'echo');
  assert.ok(c.step.picks.length >= 2 && c.step.seq.every((id) => c.step.picks.includes(id)) && new Set(c.step.seq).size > 1);
  assert.equal(c.picture, false); assert.equal(c.nextId, null);
  const before = JSON.stringify(c.p.chords), at = c.chordId;
  c.hear(false); assert.equal(c.picture, false); c.hear(false); assert.equal(c.picture, true); assert.equal(c.chordId, at);
  c.hear(true); assert.equal(c.picture, false); assert.equal(JSON.stringify(c.p.chords), before);
  clock.t += 1e7; assert.equal(c.tick(), null); assert.equal(c.picture, false);                                         // waiting never gives the answer away
});

test('by-ear choices are always chords already taught', () => {
  for (const L of C.LEVELS) { const { c } = make(), s = c.plan(L.id).find((x) => x.kind === 'echo'); assert.ok(s.picks.every((id) => C.chordsUpTo(L.id).includes(id))); assert.equal(new Set(s.picks).size, s.picks.length); }
});

test('a rest looks back on what was just played, and a level ends with its pattern', () => {
  const { c, clock } = make(); c.start(); assert.equal(c.lookBack, null);
  play(c, clock, () => c.step.kind === 'rest'); assert.deepEqual([...c.lookBack.chords].sort(), ['E', 'Em']); assert.equal(c.lookBack.pattern, false);
  play(c, clock, () => c.step.kind === 'done'); assert.deepEqual(c.lookBack, { pattern: true, chords: ['Em', 'E'] });
  const at = c.plan(1).findIndex((s) => s.kind === 'rest'), d = make({ v: 1, level: 1, at, untimed: true, done: [], best: {}, chords: {}, last: 1e12 }).c; d.start(); assert.equal(d.step.kind, 'rest'); assert.equal(d.lookBack, null);
});

test('a new chord that grows out of a known one shows that first', () => {
  const { c, clock } = make(); c.goTo(2);
  assert.deepEqual([c.step.kind, c.step.from, c.step.to, c.step.like], ['kin', 'E', 'Am', 'over']);
  assert.equal(c.goal, null); assert.equal(c.hear(true), null);
  c.step.open = true; assert.equal(c.goal.chord, C.CHORDS.Am); assert.equal(c.hear(false), null); assert.equal(c.step.kind, 'kin');
  clock.t += 1e6; assert.equal(c.tick(), null); assert.equal(c.step.kind, 'kin'); c.next(); assert.equal(c.step.kind, 'meet');
  c.goTo(2); c.step.open = true; assert.equal(c.hear(true), 'step'); assert.equal(c.step.kind, 'strum');   // played it at once
});

test('taking your time still counts as knowing the chord, and a star is never lost', () => {
  let t = 1e6; const c = new Coach(null, { now: () => t }); c.learnShapes(['Em']);
  for (let n = 0; n < 40 && c.step.kind !== 'back'; n++) { t += 41000; c.tick(); c.hear(true); }
  assert.equal(c.knows('Em'), true); assert.equal(c.strength('Em'), 0); assert.equal(c.knows('G'), false);
  c.played('G'); assert.equal(c.knows('G'), true); assert.equal(c.strength('G'), 0); c.played('G', true); assert.equal(c.strength('G'), 1); c.played('G', true); assert.equal(c.strength('G'), 1);
  const a = { v: 1, last: 1, songs: { z: { at: 0, done: true, t: 1 } }, chords: { G: { s: 0, met: true, t: 1 } } }, b = { v: 1, last: 2, songs: { z: { at: 5, done: false, t: 2 } }, chords: { G: { s: 1, t: 2 } } };
  for (const m of [Coach.merge(a, b), Coach.merge(b, a)]) { assert.equal(m.songs.z.done, true); assert.equal(m.songs.z.at, 5); assert.equal(m.chords.G.met, true); assert.equal(m.chords.G.s, 1); }
});

test('opening the page does not count as practising, so a new device takes over your level', () => {
  let t = 1e12; const now = () => t, old = new Coach(null, { now }); old.start(); old.goTo(3); old.next(); const saved = JSON.parse(JSON.stringify(old.p)); assert.ok(saved.last >= 1e12);
  t += 9e5; const fresh = new Coach(null, { now }); fresh.start(); assert.equal(fresh.p.last, 0);
  const m = Coach.merge(fresh.p, saved); assert.equal(m.level, 3); assert.equal(m.at, saved.at);
  fresh.next(); assert.equal(fresh.p.last, t);
});

test('a level always brings its new chord round, and drills every change its song needs', () => {
  for (let seed = 1; seed <= 20; seed++) for (const L of C.LEVELS) {
    const c = new Coach(null, { random: rng(seed) }), q = c.plan(L.id), mix = q.filter((s) => s.kind === 'mix').pop();
    if (L.id > 1) for (const id of L.chords) assert.ok(mix.seq.filter((x) => x === id).length >= 2, `${L.id} ${id} ${mix.seq}`);
    mix.seq.forEach((id, k) => assert.notEqual(id, mix.seq[k - 1]));
    const drilled = q.filter((s) => s.kind === 'switch').flatMap((s) => { const l = s.seq; return l.slice(1).map((b, k) => [l[k], b].sort().join()); });
    L.song.chords.forEach((a, k, all) => { const b = all[(k + 1) % all.length]; if (a !== b) assert.ok(drilled.includes([a, b].sort().join()), `level ${L.id}: ${a}-${b}`); });
  }
});

test('chords learned only in songs come back for review too', () => {
  const { c, clock } = make(); c.start(); c.next(); c.played('G', true); clock.t += 3 * 864e5; assert.ok(c.due().includes('G'));
});
