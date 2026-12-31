const test = require('node:test'), assert = require('node:assert');
const C = require('../chords.js'), Songs = require('../songs.js');

test('built-in songs are playable', () => {
  for (const s of Songs.SONGS) {
    for (const id of Songs.chordsIn(s)) assert.ok(C.CHORDS[id], `${s.title}: ${id}`);
    assert.equal(s.strum.length, s.beats * 2, s.title);
    const { song, error } = Songs.clean({ ...s, found: true }); assert.ok(!error, error); assert.equal(song.strum, s.strum);
  }
});

test('answers from Claude are checked before use', () => {
  const ok = { found: true, title: 'X', artist: 'Y', bpm: '500', beats: 4, capo: 99, strum: 'D-D', sections: [{ name: 'Verse', bars: ['G/B', 'A#', ' C  D '] }], sources: ['javascript:alert(1)', 'https://a.b/c'] };
  const { song } = Songs.clean(ok);
  assert.deepEqual([song.bpm, song.capo, song.strum, song.sections[0].bars, song.sources], [220, 7, 'D-DUD-DU', ['G', 'Bb', 'C D'], ['https://a.b/c']]);
  assert.match(Songs.clean({ found: true, sections: [{ bars: ['C#dim'] }] }).error, /C#dim/);
  assert.equal(Songs.clean({ found: false, note: 'Which one?' }).error, 'Which one?');
  for (const bad of [null, 'hi', {}, { sections: 'x' }, { sections: [null] }]) assert.ok(Songs.clean(bad).error);
});

test('the player waits on a bar until its chords are heard', () => {
  const p = new Songs.Player({ ...Songs.SONGS[0], bpm: 60 }); p.start(0);
  assert.equal(p.at(2000).slot, -4);
  const run = (from, to) => { const ev = []; for (let t = from; t < to; t += 25) { const e = p.tick(t); if (e && e !== 'slot') ev.push(e); } return ev; };
  assert.deepEqual(run(0, 8001 + 25), ['repeat']); assert.equal(p.bar, 0);
  p.mark(0); assert.deepEqual(run(8050, 12050), ['repeat']);
  p.mark(0); p.mark(1); assert.deepEqual(run(12050, 16050), ['bar']); assert.equal(p.bar, 1); assert.equal(p.done[0], true);
});

test('without holding, the song runs to the end in time', () => {
  const p = new Songs.Player(Songs.SONGS[0], { hold: false }); p.start(0); let end = null, slots = 0;
  for (let t = 0; t < 60000 && !end; t += 10) { const e = p.tick(t); if (e === 'slot') slots++; if (e === 'end') end = t; }
  assert.ok(Math.abs(end - p.barMs * 5) < 20); assert.ok(slots >= 32);
});

test('the request to Claude names every chord and refuses lyrics', () => {
  const p = Songs.prompt('Wonderwall "live"'); for (const id in C.CHORDS) assert.ok(p.includes(id)); assert.match(p, /not include any lyrics/);
});

test('a song can be asked for by title, artist and year, or in one spoken line', () => {
  const r = (...a) => { const { title, artist, year } = Songs.request(...a); return [title, artist, year]; };
  assert.deepEqual(r('Zombie by the Cranberries 1994 period'), ['Zombie', 'the Cranberries', 1994]);
  assert.deepEqual(r('Wonderwall, Oasis, 1995.'), ['Wonderwall', 'Oasis', 1995]);
  assert.deepEqual(r('1979', 'The Smashing Pumpkins', '1995'), ['1979', 'The Smashing Pumpkins', 1995]);
  assert.deepEqual(r('Stand By Me'), ['Stand By Me', '', null]);
  assert.match(Songs.prompt(Songs.request('Hurt', 'Johnny Cash', '2002')), /"Hurt" by "Johnny Cash" \(2002\)/);
});

test('a chord that starts halfway through a bar always has a downstroke to land on', () => {
  for (const s of Songs.SONGS) if (s.beats === 4 && s.sections.some((p) => p.bars.some((b) => b.split(' ').length === 2))) assert.equal(s.strum[4], 'D', s.title);
});
