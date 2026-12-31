const test = require('node:test'), assert = require('node:assert');
const C = require('../chords.js'), Speaker = require('../speaker.js'); require('../voice-clips.js');
const { at, mp3 } = globalThis.VoiceClips;

test('there is a clip for every chord and every phrase the app says', () => {
  const app = require('node:fs').readFileSync(`${__dirname}/../app.js`, 'utf8'), phrases = new Set(app.match(/'_[a-z]+'/g).map((p) => p.slice(1, -1)));
  assert.ok(phrases.size >= 4);
  for (const id of [...Object.keys(C.CHORDS), ...phrases]) assert.ok(at[id], `no clip for ${id}: run tools/make-voice.py`);
});

test('clips never run into each other', () => {
  const list = Object.values(at).sort((a, b) => a[0] - b[0]);
  list.forEach(([from, len], i) => { assert.ok(len > 0.3 && len < 1.6); if (i) assert.ok(from >= list[i - 1][0] + list[i - 1][1] + 0.1); });
  assert.ok(Buffer.from(mp3, 'base64').length > 1e5);
});

test('words are said one after another, and unknown ones are skipped', () => {
  const { parts, end } = Speaker.plan(at, ['Em', 'nope', '_next', 'E'], 10);
  assert.deepEqual(parts.map((p) => p.word), ['Em', '_next', 'E']); assert.equal(parts[0].start, 10);
  parts.slice(1).forEach((p, i) => assert.ok(p.start > parts[i].start + parts[i].length));
  assert.ok(parts[1].start - parts[0].start - parts[0].length >= 1);                                    // a breath to take in the chord just played, before the next is named
  assert.equal(end, parts[2].start + parts[2].length); assert.equal(Speaker.plan(at, [], 3).end, 3);
});
