const test = require('node:test'), assert = require('node:assert');
const C = require('../chords.js'), S = require('./guitar-sim.js'), Songs = require('../songs.js'), T = require('../teach.js');
require('../sweep-trees.js'); const Sweep = require('../sweep.js');
const bank = S.loadBank(process.env.GUITAR_SAMPLES), IDS = ['Em', 'G', 'C', 'D', 'Am', 'E', 'A', 'Dm'];
const read = (id, o) => { const c = C.CHORDS[id]; return Sweep.down(S.strum(bank, c.frets.map((f, s) => (o.up && s < 2 ? 'x' : f)), { lead: 0.4, seconds: 1, snr: 36, ...o }), S.SR, Math.round((0.4 + (o.late || 0)) * S.SR), c.frets.map((f, s) => (f === 'x' ? null : C.OPEN_MIDI[s] + f))); };

test('hears which way a strum went, quick or slow, noticed on time or a little late', () => {
  let right = 0, wrong = 0, n = 0;
  for (const id of IDS) for (const up of [false, true]) for (const [spread, late] of [[0.01, 0], [0.018, 0.01], [0.03, 0.02]]) { const p = read(id, { up, spread, late, seed: n + 1 }), belief = up ? 1 - p : p; n++; if (belief > T.WAY.sure) right++; if (belief < T.WAY.wrong) wrong++; }
  assert.ok(right / n >= 0.85, `${right}/${n} ticked`); assert.ok(wrong <= 1, `${wrong}/${n} blamed`);
});

test('says nothing when there is too little sound around the strum', () => {
  assert.equal(Sweep.down(new Float32Array(4000), 48000, 2000, [40, 47, 52, 55, 59, 64]), null);
});

const at = (kind, up) => { const t = new T.SongCoach(Songs.SONGS.find((s) => s.title === 'Zombie'), () => true); while (t.step.kind !== kind) t.next(); if (t.begin) t.begin(); while (t.stroke.up !== up) t.k++; return t; };
test('asks again only when it is sure, and twice at most', () => {
  const t = at('stroke', false), key = `${t.stroke.bar}/${t.stroke.slot}`;
  assert.equal(t.way(0.5), false); assert.equal(t.ways[key], undefined);               // can't tell: nothing is said and nothing is ticked
  assert.equal(t.way(null), false); assert.equal(t.way(undefined), false);
  assert.equal(t.way(0.02), true); assert.equal(t.ways[key], -1);
  assert.equal(t.way(0.02), true); assert.equal(t.way(0.02), false); assert.equal(t.ways[key], 0);      // the third time it may be the app that's wrong: let through, but not ticked or cheered
  assert.equal(t.way(0.98), false); assert.equal(t.ways[key], 1);
});
test('an upstroke is the other way round', () => { const t = at('stroke', true); assert.equal(t.way(0.02), false); assert.equal(t.ways[`${t.stroke.bar}/${t.stroke.slot}`], 1); assert.equal(t.way(0.98), true); });
test('never stops you in longer parts, or when you have played on', () => {
  const t = at('run', false); assert.equal(t.way(0.02), false); assert.equal(t.ways[`${t.stroke.bar}/${t.stroke.slot}`], -1);
  assert.equal(at('stroke', false).way(0.02, true), false);
});
