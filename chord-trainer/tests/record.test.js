const test = require('node:test'), assert = require('node:assert');
const R = require('../record.js'), C = require('../chords.js'), G = require('./guitar-sim.js');

// A strummed song made from recordings of single notes, a chord a bar.
function play(bars, { bpm = 96, times = 5, beats = 4, up = 0 } = {}) {
  const bank = G.loadBank(), beat = 60 / bpm, out = new Float32Array(Math.floor(G.SR * (bars.length * times * beats * beat + 2)));
  let n = 0;
  for (let k = 0; k < times; k++) for (const id of bars) for (let q = 0; q < beats; q++, n++) {
    const y = G.strum(bank, C.CHORDS[id].frets.map((f) => (f === 'x' ? f : f + up)), { lead: 0, seconds: beat * 0.95, seed: n + 3, snr: 40, phone: false }), at = Math.floor((0.4 + n * beat) * G.SR), g = q ? 0.7 : 1.15;
    for (let i = 0; i < y.length && at + i < out.length; i++) out[at + i] += y[i] * g;
  }
  return out;
}

test('a record is lined up with its chart, in whatever key it is in', async () => {
  const bars = ['G', 'D', 'Em', 'C'], song = { bpm: 92, beats: 4, capo: 0, sections: [{ name: 'All', bars }] };
  const r = await R.study(play(bars, { up: 2 }), G.SR, { song });
  assert.equal(r.fits, true); assert.equal(r.own.up, 2); assert.ok(Math.abs(r.own.bpm - 96) < 3, String(r.own.bpm)); assert.ok(r.own.agree > 0.8);
  const lined = r.own.line.filter((l) => Math.abs((((l.at - 0.4) / (240 / 96)) % 4) - l.bar) < 0.2).length; assert.ok(lined / r.own.line.length > 0.8, `${lined}/${r.own.line.length}`);
});

test('a chart for some other song is turned down, and the record writes its own', async () => {
  const r = await R.study(play(['Am', 'F', 'C', 'G']), G.SR, { song: { bpm: 96, beats: 4, capo: 0, sections: [{ name: 'All', bars: ['E', 'E', 'A', 'B7'] }] } });
  assert.equal(r.fits, false); const heard = new Set(r.made.sections.flatMap((s) => s.bars)); assert.ok(heard.size >= 3 && heard.size <= 5);
  for (const id of heard) assert.ok(id.split(' ').every((c) => C.CHORDS[c]), id);
});

test('silence, hiss and a humming fridge are not songs', async () => {
  const r = G.rng(3), n = G.SR * 20, sound = (f) => R.study(Float32Array.from({ length: n }, (_, i) => f(i / G.SR)), G.SR);
  assert.equal(await sound(() => 0), null); assert.equal(await sound(() => (r() - 0.5) * 0.1), null);
  assert.equal(await sound((t) => 0.1 * Math.sin(t * 377) + 0.03 * Math.sin(t * 1131) + (r() - 0.5) * 0.01), null);
});

test('changing key moves the capo, or the shapes when the capo would be too high', () => {
  const song = { capo: 0, sections: [{ name: 'A', bars: ['G', 'C', 'D'] }] };
  assert.equal(R.refit(song, 3).capo, 3); assert.deepEqual(R.refit(song, 3).sections[0].bars, ['G', 'C', 'D']);
  const high = R.refit(song, 7); assert.ok(high.capo <= 5); high.sections[0].bars.forEach((id, i) => assert.equal(R.plain(id, high.capo), R.plain(song.sections[0].bars[i], 7)));
});
