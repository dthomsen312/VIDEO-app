// Chord shapes and the level plan. No code here depends on the page.
//
// Strings are numbered 0..5 from the thick low E (nearest you when the guitar
// is in your lap) to the thin high E (furthest away).
// frets:   'x' = don't play, 0 = open, n = press at fret n
// fingers: 0 = none, 1 = index, 2 = middle, 3 = ring, 4 = pinky
(function (root) {
  const OPEN_MIDI = [40, 45, 50, 55, 59, 64];
  const STRING_NAMES = ['low E', 'A', 'D', 'G', 'B', 'high E'];
  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FINGER_NAMES = ['', 'index', 'middle', 'ring', 'pinky'];

  const x = 'x';
  // `order` is the order the fingers go down when a shape is first taught.
  const CHORDS = {
    Em:    { name: 'Em',    say: 'E minor',       frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
    E:     { name: 'E',     say: 'E major',       frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
    Am:    { name: 'Am',    say: 'A minor',       frets: [x, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
    A:     { name: 'A',     say: 'A major',       frets: [x, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
    D:     { name: 'D',     say: 'D major',       frets: [x, x, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
    C:     { name: 'C',     say: 'C major',       frets: [x, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
    G:     { name: 'G',     say: 'G major',       frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
    Dm:    { name: 'Dm',    say: 'D minor',       frets: [x, x, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },
    Fmaj7: { name: 'Fmaj7', say: 'F major seven', frets: [x, x, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0] },
    E7:    { name: 'E7',    say: 'E seven',       frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
    A7:    { name: 'A7',    say: 'A seven',       frets: [x, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] },
    D7:    { name: 'D7',    say: 'D seven',       frets: [x, x, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
    G7:    { name: 'G7',    say: 'G seven',       frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
    B7:    { name: 'B7',    say: 'B seven',       frets: [x, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] },
    F:     { name: 'F',     say: 'F major',       frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1],
             barre: { finger: 1, fret: 1, from: 0, to: 5 } },
    Bm:    { name: 'Bm',    say: 'B minor',       frets: [x, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1],
             barre: { finger: 1, fret: 2, from: 1, to: 5 } },
    'F#m': { name: 'F#m',   say: 'F sharp minor', frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1],
             barre: { finger: 1, fret: 2, from: 0, to: 5 } },
    // Extra shapes that turn up in songs. They aren't part of a level.
    Em7:   { name: 'Em7',   say: 'E minor seven', frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0], extra: true },
    Am7:   { name: 'Am7',   say: 'A minor seven', frets: [x, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], extra: true },
    Cadd9: { name: 'Cadd9', say: 'C add nine',    frets: [x, 3, 2, 0, 3, 3], fingers: [0, 2, 1, 0, 3, 4], extra: true },
    Cmaj7: { name: 'Cmaj7', say: 'C major seven', frets: [x, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0], extra: true },
    C7:    { name: 'C7',    say: 'C seven',       frets: [x, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0], extra: true },
    Dsus4: { name: 'Dsus4', say: 'D suspended four', frets: [x, x, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4], extra: true },
    Dsus2: { name: 'Dsus2', say: 'D suspended two',  frets: [x, x, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], extra: true },
    Asus4: { name: 'Asus4', say: 'A suspended four', frets: [x, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 4, 0], extra: true },
    Asus2: { name: 'Asus2', say: 'A suspended two',  frets: [x, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0], extra: true },
    B:     { name: 'B',     say: 'B major',       frets: [x, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], extra: true,
             barre: { finger: 1, fret: 2, from: 1, to: 5 } },
    Bb:    { name: 'Bb',    say: 'B flat major',  frets: [x, 1, 3, 3, 3, 1], fingers: [0, 1, 2, 3, 4, 1], extra: true,
             barre: { finger: 1, fret: 1, from: 1, to: 5 } },
    Gm:    { name: 'Gm',    say: 'G minor',       frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1], extra: true,
             barre: { finger: 1, fret: 3, from: 0, to: 5 } },
  };
  for (const id in CHORDS) CHORDS[id].id = id;

  // `goal` is the number of clean changes in 60 seconds that finishes the level.
  const LEVELS = [
    { id: 1, title: 'First two shapes', chords: ['Em', 'E'], goal: 12,
      why: 'One finger is the only difference between them.',
      song: { chords: ['Em', 'Em', 'E', 'E'], label: 'Dark to bright' } },
    { id: 2, title: 'Slide it over', chords: ['Am'], goal: 12, pair: ['Am', 'E'],
      why: 'Am is your E shape moved over by one string.',
      song: { chords: ['Am', 'Am', 'E', 'Am'], label: 'A moody minor loop' } },
    { id: 3, title: 'The three-chord trick', chords: ['A', 'D'], goal: 12,
      why: 'A, D and E are enough for hundreds of songs.',
      song: { chords: ['A', 'D', 'E', 'D'], label: 'Same chords as Wild Thing' } },
    { id: 4, title: 'Hello, C', chords: ['C'], goal: 12, pair: ['C', 'Am'],
      why: 'From Am, only your ring finger moves.',
      song: { chords: ['Em', 'C', 'Em', 'C'], label: 'Same chords as Eleanor Rigby' } },
    { id: 5, title: 'The big four', chords: ['G'], goal: 12, pair: ['G', 'D'],
      why: 'G joins D, Em and C to make the most used loop in pop.',
      song: { chords: ['G', 'D', 'Em', 'C'], label: 'The four-chord pop loop' } },
    { id: 6, title: 'Soft and sad', chords: ['Dm', 'Fmaj7'], goal: 14, pair: ['Dm', 'Am'],
      why: 'Fmaj7 is the friendly way in to F.',
      song: { chords: ['C', 'G', 'Am', 'Fmaj7'], label: 'Close to Let It Be' } },
    { id: 7, title: 'Blues colours', chords: ['A7', 'E7', 'D7'], goal: 16, pair: ['A7', 'D7'],
      why: 'Sevens add bite, and most use fewer fingers.',
      song: { chords: ['A7', 'D7', 'A7', 'E7'], label: 'The heart of a blues in A' } },
    { id: 8, title: 'Turnarounds', chords: ['G7', 'B7'], goal: 16, pair: ['G7', 'C'],
      why: 'These two pull your ear back home to C and to Em.',
      song: { chords: ['Em', 'Am', 'B7', 'Em'], label: 'A minor-key turnaround' } },
    { id: 9, title: 'The F barre', chords: ['F'], goal: 16, pair: ['F', 'C'],
      why: 'One finger flat across all six strings. Everyone finds this hard.',
      song: { chords: ['Am', 'C', 'D', 'F'], label: 'Same chords as House of the Rising Sun' } },
    { id: 10, title: 'Barre chords that move', chords: ['Bm', 'F#m'], goal: 18, pair: ['Bm', 'F#m'],
      why: 'Take an open shape, move it up and lay a finger flat behind it. That makes a new chord.',
      song: { chords: ['D', 'A', 'Bm', 'G'], label: 'The pop loop, now in D' } },
  ];

  const midiAt = (chord, s) => (chord.frets[s] === x ? null : OPEN_MIDI[s] + chord.frets[s]);
  const pitchClasses = (chord) =>
    [...new Set(chord.frets.map((f, s) => (f === x ? null : (OPEN_MIDI[s] + f) % 12)).filter((p) => p !== null))];
  const rootOf = (id) => NOTE_NAMES.indexOf({ Bb: 'A#' }[id.slice(0, 2)] || (id[1] === '#' ? id.slice(0, 2) : id[0]));
  const noteName = (midi) => NOTE_NAMES[((midi % 12) + 12) % 12];

  // One entry per finger: which strings it covers and at which fret.
  function placements(chord) {
    const out = [];
    for (let f = 1; f <= 4; f++) {
      const strings = chord.fingers.map((v, s) => (v === f ? s : -1)).filter((s) => s >= 0);
      if (!strings.length) continue;
      const barre = chord.barre && chord.barre.finger === f;
      out.push({ finger: f, fret: chord.frets[strings[0]], strings, barre: !!barre });
    }
    return out;
  }

  // What each finger does between two chords. stay: it never leaves its string
  // and fret. slide: it keeps its string and moves along it. block: fingers
  // that jump across the strings together, keeping their frets and spacing
  // ({ fingers, by } where by is how many strings, thin side positive).
  function moves(a, b) {
    const to = new Map(placements(b).map((p) => [p.finger, p])), stay = [], slide = [], jump = {};
    for (const p of placements(a)) {
      const q = to.get(p.finger);
      if (!q) continue;
      if (p.strings.join() === q.strings.join() && p.barre === q.barre) (p.fret === q.fret ? stay : slide).push(p.finger);
      else if (!p.barre && !q.barre && p.fret === q.fret) { const by = q.strings[0] - p.strings[0]; (jump[by] = jump[by] || []).push(p.finger); }
    }
    const block = Object.entries(jump).map(([by, fingers]) => ({ fingers, by: +by })).filter((m) => m.fingers.length > 1)[0] || null;
    return { stay, slide, block };
  }
  const anchors = (a, b) => moves(a, b).stay;

  // A shape you know that this one grows out of, and how. dot: one fingertip's
  // worth of difference. over: the same shape on other strings. finger: only one
  // finger moves. nut: an open shape pushed up the neck with a barre behind it.
  function likeness(a, b) {
    const differ = a.frets.filter((f, s) => f !== b.frets[s]), pa = placements(a), pb = placements(b), m = moves(a, b);
    if (a.barre) return null;
    if (b.barre) return a.frets.every((f, s) => b.frets[s] === (f === x ? x : f + b.barre.fret)) ? 'nut' : null;
    if (differ.length === 1 && b.frets.every((f, s) => (f === x) === (a.frets[s] === x))) return 'dot';
    if (m.block && m.block.fingers.length === pa.length && pa.length === pb.length) return 'over';
    if (pa.length === pb.length && m.stay.length === pa.length - 1) return 'finger';
    return null;
  }
  function kin(id, known) {
    for (const like of ['dot', 'over', 'finger', 'nut']) { const from = known.find((k) => k !== id && likeness(CHORDS[k], CHORDS[id]) === like); if (from) return { from, to: id, like }; }
    return null;
  }

  const chordsUpTo = (level) => LEVELS.filter((l) => l.id <= level).flatMap((l) => l.chords);

  root.Chords = { OPEN_MIDI, STRING_NAMES, NOTE_NAMES, FINGER_NAMES, CHORDS, LEVELS,
    midiAt, pitchClasses, noteName, rootOf, placements, moves, anchors, kin, chordsUpTo };
  if (typeof module !== 'undefined') module.exports = root.Chords;
})(typeof globalThis !== 'undefined' ? globalThis : this);
