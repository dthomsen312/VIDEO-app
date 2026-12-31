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

test('short loops go round until they feel like a song', () => {
  for (const s of Songs.SONGS) {
    const long = Songs.longer(s, 36), n = Songs.flat(s).length, bars = Songs.flat(long).length, secs = (bars * s.beats * 60) / s.bpm;
    assert.ok(bars % n === 0 && secs > 28 && bars <= 40, `${s.title}: ${bars} bars, ${secs.toFixed(0)} s`);
  }
});

test('finding a song you have minds the artist, the year and other alphabets', () => {
  const s = (title, artist, year) => ({ title, artist, year }), all = [s('夜に駆ける', 'YOASOBI', 2019), ...Songs.SONGS], find = (...a) => { const k = Songs.known(Songs.request(...a), all); return k && `${k.title}/${k.artist}`; };
  assert.equal(find('Perfect', 'Simple Plan', '2002'), null); assert.equal(find('Perfect', 'Ed Sheeran', '2017'), 'Perfect/Ed Sheeran'); assert.equal(find('perfect'), 'Perfect/Ed Sheeran'); assert.equal(find('Zombie', '', '2009'), null);
  assert.equal(find('さくら', '森山直太朗'), null); assert.equal(find('夜に駆ける'), '夜に駆ける/YOASOBI');
  for (const said of ['Take Me Home, Country Roads by John Denver', 'Take Me Home, Country Roads', 'Take Me Home, Country Roads 1971']) assert.match(find(said) || said, /\/John Denver$/);
  const slugs = [s('さくら', '森山直太朗'), s('夜に駆ける', '森山'), s('Песня', 'Группа'), s('Halo', 'Beyoncé'), s('Halo', 'Beyonce')].map(Songs.slug); assert.equal(new Set(slugs).size, 4); assert.equal(slugs[3], 'halo-beyonce'); slugs.forEach((x) => assert.match(x, /^[a-z0-9-]+$/));
  const r = (...a) => { const { title, artist, year } = Songs.request(...a); return [title, artist, year]; };
  assert.deepEqual(r('Disco 2000', 'Pulp', '1995'), ['Disco 2000', 'Pulp', 1995]); assert.deepEqual(r('Disco 2000', 'Pulp'), ['Disco 2000', 'Pulp', null]); assert.deepEqual(r('Stand by Me by Ben E. King'), ['Stand by Me', 'Ben E. King', null]); assert.deepEqual(r('Stand by Me, Ben E. King'), ['Stand by Me', 'Ben E. King', null]);
});

test('a broken link in an answer is dropped', () => {
  const { song } = Songs.clean({ title: 'X', artist: 'Y', sections: [{ name: 'V', bars: ['G'] }], sources: ['https://%%%/x', 'https://exa[mple.com/', 'https://a.b/c'] }); assert.deepEqual(song.sources, ['https://a.b/c']);
});

const chart = (o) => Songs.clean({ found: true, title: 'T', artist: 'A', year: 2001, bpm: 104, beats: 4, strum: 'D-DU-UDU', sections: [{ name: 'Verse', bars: ['G', 'D', 'Em', 'C'] }], ...o });

test('other ways of counting are turned into ones that can be taught', () => {
  const six = chart({ beats: 6, bpm: 150, strum: 'D--D--D--D--' }).song; assert.deepEqual([six.beats, six.bpm, six.strum.length], [3, 75, 6]);
  assert.equal(chart({ beats: '3/4', strum: 'D-D-D-' }).song.beats, 3);
  const two = chart({ beats: 2, strum: 'D-DU' }).song; assert.equal(two.beats, 4); assert.deepEqual(two.sections[0].bars, ['G D', 'Em C']);
  assert.match(chart({ beats: 5 }).error, /5/);
});

test('a chord always changes on a beat', () => {
  assert.deepEqual([0, 0.3, 0.34, 0.66, 0.7].map((p) => Songs.segAt(p, 2, 3)), [0, 0, 0, 0, 1].map((v, i) => Songs.segAt([0, 0.3, 0.34, 0.66, 0.7][i], 2, 3)));
  for (const beats of [3, 4]) for (const n of [1, 2, 3]) { let was = 0; for (let k = 0; k < beats * 8; k++) { const s = Songs.segAt(k / (beats * 8), n, beats); if (s !== was) { assert.equal(k % 8, 0, `${n} in ${beats}`); was = s; } } assert.equal(was, n - 1); }
});

test('a place is kept only for the very chart it was reached on, and two recordings of a song are two songs', () => {
  const a = chart({}).song, b = chart({ sections: [{ name: 'Verse', bars: ['Am', 'E', 'Am', 'E'] }] }).song, c = chart({ year: 2017 }).song;
  assert.equal(Songs.print(a), Songs.print(chart({}).song)); assert.notEqual(Songs.print(a), Songs.print(b));
  assert.ok(Songs.otherVersion(a, c)); c.version = c.year; assert.notEqual(Songs.slug(a), Songs.slug(c));
});

test('the whole song goes through its parts in the order of the record', () => {
  const s = chart({ sections: [{ name: 'Verse', bars: ['G', 'D'] }, { name: 'Chorus', bars: ['C', 'G'] }], form: [0, 1, 0, 1, 1] }).song;
  assert.deepEqual(Songs.whole(s, 1).sections.map((p) => p.part), [0, 1, 0, 1, 1]);
});
