// Runs on the recordings in fixtures/. For full-quality ones, point
// GUITAR_SAMPLES at a folder of raw 48 kHz mono float files named E2.f32 etc.
const test = require('node:test'), assert = require('node:assert');
const C = require('../chords.js'), L = require('../listen.js'), S = require('./guitar-sim.js');
const bank = S.loadBank(process.env.GUITAR_SAMPLES);

function listen(x, goal) {                       // feed a recording the way the page does
  const ear = new L.Ear(S.SR), step = Math.floor(S.SR * 0.025), out = []; ear.expect(goal);
  for (let i = ear.size; i <= x.length; i += step) { const e = ear.tick(x.subarray(i - ear.size, i), (i / S.SR) * 1000); if (e.type === 'verdict') out.push(e); }
  return out;
}
const only = (frets, s) => frets.map((f, i) => (i === s ? f : 'x'));

test('accepts each chord, quickly', () => {
  let ok = 0, n = 0;
  for (const id in C.CHORDS) for (let seed = 1; seed <= 2; seed++) {
    const v = listen(S.strum(bank, C.CHORDS[id].frets, { seed, lead: 1, snr: 24, spread: seed * 0.018 }), { chord: C.CHORDS[id] })[0];
    n++; if (v && v.ok) ok++;
  }
  assert.ok(ok / n >= 0.97, `${ok}/${n}`);
});

test('refuses the wrong chord', () => {
  const ids = Object.keys(C.CHORDS); let bad = 0, n = 0;
  ids.forEach((id, i) => [1, 5].forEach((d) => {
    const want = ids[(i + d) % ids.length], v = listen(S.strum(bank, C.CHORDS[id].frets, { seed: i + 1, lead: 1, snr: 24 }), { chord: C.CHORDS[want] });
    n++; if (v.some((e) => e.ok)) bad++;
  }));
  assert.ok(bad / n <= 0.03, `${bad}/${n}`);
});

test('says which finger is not pressing', () => {
  const v = listen(S.strum(bank, [0, 2, 2, 0, 0, 0], { lead: 1 }), { chord: C.CHORDS.E })[0];
  assert.equal(v.ok, false); assert.deepEqual([v.hint.kind, v.hint.string, v.hint.finger], ['open', 3, 1]);
});

test('says when an extra finger is down', () => {
  const v = listen(S.strum(bank, C.CHORDS.E.frets, { lead: 1 }), { chord: C.CHORDS.Em })[0];
  assert.equal(v.ok, false); assert.deepEqual([v.hint.kind, v.hint.string], ['extra', 3]);
});

test('checks one string at a time', () => {
  for (const id of ['Em', 'C', 'G', 'F']) C.CHORDS[id].frets.forEach((f, s) => {
    if (f === 'x') return;
    const goal = { chord: C.CHORDS[id], string: s };
    assert.equal(listen(S.strum(bank, only(C.CHORDS[id].frets, s), { seed: s + 2, lead: 1 }), goal)[0].ok, true, `${id} ${s}`);
    if (f > 0) { const v = listen(S.strum(bank, only([0, 0, 0, 0, 0, 0], s), { seed: s + 2, lead: 1 }), goal)[0]; assert.equal(v.ok, false); assert.equal(v.hint.kind, 'open'); }
  });
});

test('stays silent for hiss and knocks', () => {
  const r = S.rng(9), n = S.SR * 4;
  const hiss = Float32Array.from({ length: n }, () => 0.02 * (r() - 0.5));
  const knock = Float32Array.from({ length: n }, (_, i) => { const t = i / S.SR; return 0.004 * (r() - 0.5) + (t % 1 < 0.03 && t > 0.9 ? 0.5 * (r() - 0.5) * Math.exp(-(t % 1) * 120) : 0); });
  for (const x of [hiss, knock]) assert.equal(listen(x, { chord: C.CHORDS.G }).length, 0);
});

test('tuner reads each open string', () => {
  for (let s = 0; s < 6; s++) for (const cents of [-35, 0, 20]) {
    const p = L.pitch(S.strum(bank, only([0, 0, 0, 0, 0, 0], s), { wobble: 0, detune: cents }).subarray(0, S.SR * 0.8), S.SR);
    assert.ok(p && Math.abs((p.midi - C.OPEN_MIDI[s]) * 100 - cents) < 15, `string ${s} ${cents}: ${p && p.midi}`);
  }
});

test('tuner never tells you to tighten while the last string is still ringing', () => {
  for (let s = 1; s < 6; s++) assert.equal(L.tuneAdvice(C.OPEN_MIDI[s - 1] + 0.1, s).kind, 'other');
  assert.equal(L.tuneAdvice(45, 1).kind, 'good'); assert.equal(L.tuneAdvice(44.7, 1).kind, 'low'); assert.equal(L.tuneAdvice(45.4, 1).kind, 'high');
  assert.equal(L.tuneAdvice(43, 1).kind, 'very-low'); assert.equal(L.tuneAdvice(52, 1).kind, 'other');
});

// Something voice-like: a buzzy, gliding tone that swells twice, like two syllables.
const spoken = (sec) => Float32Array.from({ length: sec * S.SR }, (_, i) => { const t = i / S.SR, f = 190 - 40 * t; let v = 0; for (let h = 1; h < 16; h++) v += Math.sin(2 * Math.PI * f * h * t) / (1 + Math.abs(h - 4)); return 0.12 * v * Math.abs(Math.sin((2 * Math.PI * t) / (2 * sec))) ** 0.5; });
// Play one chord, have the app speak as soon as it's accepted, then maybe play another.
function withVoice(first, second, after) {
  const x = new Float32Array(S.SR * 5), ear = new L.Ear(S.SR), step = Math.floor(S.SR * 0.025), out = [], add = (y, at) => { for (let i = 0; i < y.length && at + i < x.length; i++) x[at + i] += y[i]; };
  add(S.strum(bank, C.CHORDS[first].frets, { lead: 0, seconds: 3.4, seed: 4 }), S.SR * 0.6); ear.expect({ chord: C.CHORDS[first] });
  for (let i = ear.size; i <= x.length; i += step) {
    const t = (i / S.SR) * 1000, e = ear.tick(x.subarray(i - ear.size, i), t);
    if (e.type !== 'verdict') continue;
    out.push({ ok: e.ok, t });
    if (out.length > 1) continue;
    add(spoken(0.7), i + S.SR * 0.08);
    if (second) { const at = i + Math.floor(S.SR * after); for (let j = at; j < x.length; j++) x[j] *= 0.03; add(S.strum(bank, C.CHORDS[second].frets, { lead: 0, seconds: 2.5, seed: 8 }), at); }
    const next = second || first; ear.expect({ chord: C.CHORDS[next] }); ear.talkOver(t + 950, next !== first);
  }
  return out;
}

test("the app's own voice is never taken for playing", () => {
  for (const id of ['Em', 'E', 'C', 'G', 'D', 'F']) assert.deepEqual(withVoice(id).map((e) => e.ok), [true], id);
});

test('a change played while the app is talking still counts', () => {
  for (const [a, b] of [['Em', 'E'], ['C', 'G'], ['Am', 'D'], ['D', 'A']]) for (const after of [0.7, 1.6]) assert.deepEqual(withVoice(a, b, after).map((e) => e.ok), [true, true], `${a} ${b} ${after}`);
});

test('a capo is undone, so the shape is still recognised', () => {
  for (const id of ['G', 'Em', 'C', 'D', 'Am']) for (const fret of [1, 2, 4]) {
    const x = S.strum(bank, C.CHORDS[id].frets.map((f) => (f === 'x' ? f : f + fret)), { seed: fret, lead: 0.2, snr: 28 });
    const h = Listen.hear(x.subarray(Math.floor(0.3 * S.SR), Math.floor(0.3 * S.SR) + 16384), S.SR, 16384);
    assert.ok(Listen.check(Listen.uncapo(h.chroma, fret), C.CHORDS[id]).ok, `${id} capo ${fret}`);
    assert.ok(!Listen.check(h.chroma, C.CHORDS[id]).ok, `${id} capo ${fret} without undoing it`);
  }
});

test('each strum of a pattern is heard once, and a ringing chord is not taken for more', () => {
  const G = require('./guitar-sim.js'), bank = G.loadBank(), C = require('../chords.js'), beat = 0.7, at = [], x = new Float32Array(G.SR * 7);
  [...'D-DU-UDUD---'].forEach((ch, i) => { if (ch === '-') return; const t = 0.5 + (i * beat) / 2, y = G.strum(bank, C.CHORDS.G.frets.map((f, s) => (ch === 'U' && s < 2 ? 'x' : f)), { lead: 0, seconds: 1.6, seed: i + 1, phone: false, snr: 40 }); at.push(t * 1000);
    for (let k = Math.floor(t * G.SR), n = 0; k < x.length; k++, n++) { x[k] *= Math.max(0.12, 1 - n / 600); if (n < y.length) x[k] += y[n]; } });
  const s = new L.Strokes(G.SR), got = [], size = 16384, pad = new Float32Array(x.length + size); pad.set(x, size);
  const st = new L.Struck(G.SR, size), all = C.CHORDS.G.frets.map((f, k) => C.OPEN_MIDI[k] + f), due = [];         // as a song does: noticed, then checked for strings that jumped
  for (let i = size; i <= pad.length; i += 1200) {
    const t = (i - size) / 48, y = pad.subarray(i - size, i); st.feed(y, t); due.push(...s.tick(y, t));
    while (due.length && t >= due[0] + 200) { const w = due.shift(), last = got.length ? got[got.length - 1] : -1e9; if (w - last > 220 && (!got.length || st.again(w, all, all, w - last < 550))) got.push(w); }
  }
  assert.ok(at.every((t) => got.some((g) => Math.abs(g - t) < 80)), JSON.stringify([at, got])); assert.ok(got.length <= at.length + 1, String(got));
});

test('tells a strum from a voice by the notes in it', () => {
  const size = 16384, share = (x, id) => L.share(L.hear(x, S.SR, size).chroma, C.CHORDS[id]), at = Math.floor(S.SR * 0.2), ids = ['Em', 'G', 'C', 'D', 'Am'];
  for (const id of ids) for (const up of [false, true]) {                     // 200 ms after the pick lands
    const x = new Float32Array(size); x.set(S.strum(bank, C.CHORDS[id].frets.map((f, i) => (up && i < 2 ? 'x' : f)), { lead: 0, seed: 5, snr: 26 }).subarray(0, at), size - at);
    assert.ok(share(x, id) > 0.5, `${id} ${up ? 'up' : 'down'}: ${share(x, id).toFixed(2)}`);
  }
  // A voice on notes outside the chord is not a strum. (Humming one of the chord's own notes can still pass.)
  let took = 0, n = 0;
  for (const id of ids) {
    const own = new Set(C.CHORDS[id].frets.map((f, i) => (f === 'x' ? -1 : (C.OPEN_MIDI[i] + f) % 12)));
    for (let m = 45; m < 57; m++) if (!own.has(m % 12)) {
      const x = new Float32Array(size), hz = 440 * 2 ** ((m - 69) / 12); let ph = 0;
      for (let i = 0; i < size; i++) { ph += (2 * Math.PI * hz * (1 + 0.015 * Math.sin(i / 900))) / S.SR; for (let h = 1; h < 14; h++) x[i] += (0.1 / h) * Math.sin(ph * h); }
      n++; if (share(x, id) > 0.5) took++;
    }
  }
  assert.ok(took / n < 0.1, `${took} of ${n} voice sounds taken for a strum`);
});

test('the capo: believes the song, changes its mind on good evidence, and never takes a neighbour for the right shape', () => {
  const shapes = ['G', 'Em', 'C', 'D'].map((id) => C.CHORDS[id]), real = (id, fret) => { const x = S.strum(bank, C.CHORDS[id].frets.map((f) => (f === 'x' ? 'x' : f + fret)), { seed: 3, lead: 0, snr: 30 }), size = 16384, { chroma } = L.hear(x.subarray(size * 0.2, size * 1.2), S.SR, size); return (want) => (at) => L.check(L.uncapo(chroma, at), C.CHORDS[want]).ok; };
  const play = (capo, played, fret, want) => capo.judge(C.CHORDS[want], real(played, fret)(want));
  // Capo on fret 2, and C played where D was wanted: they sound alike, so it must not pass.
  const on = new L.Capo(2, shapes); assert.equal(play(on, 'G', 2, 'G'), 'yes'); assert.equal(play(on, 'C', 2, 'C'), 'yes');
  assert.deepEqual([1, 2, 3, 4].map(() => play(on, 'C', 2, 'D')), ['no', 'no', 'maybe', 'no']); assert.equal(play(on, 'D', 2, 'D'), 'yes'); assert.equal(on.on, true);
  // No capo at all: it notices on the first G and says so.
  const off = new L.Capo(2, shapes); assert.equal(play(off, 'G', 0, 'G'), 'yes'); assert.equal(off.changed, true); assert.equal(off.at, 0);
  for (const id of ['Em', 'C', 'D', 'G']) assert.equal(play(off, id, 0, id), 'yes');
  assert.equal(play(off, 'D', 0, 'C'), 'no');
  // Capo put on halfway: right shapes are refused at most once before it catches on.
  const late = [1, 2, 3].map(() => play(off, 'G', 2, 'G')); assert.deepEqual(late, ['maybe', 'yes', 'yes']); assert.equal(off.at, 2);
  // Picked up again with the capo as it was last time, but it has been taken off since: asked twice, then believed.
  const again = new L.Capo(2, shapes); again.set(true); again.sure = 0; assert.deepEqual([1, 2, 3].map(() => play(again, 'D', 0, 'D')), ['maybe', 'maybe', 'yes']); assert.equal(again.at, 0);
  // Starting cold on a chord with a neighbour: ask rather than accept.
  const cold = new L.Capo(2, shapes); assert.equal(play(cold, 'D', 0, 'D'), 'maybe'); assert.equal(play(cold, 'D', 2, 'D'), 'yes');
  const none = new L.Capo(0, shapes); assert.equal(play(none, 'G', 0, 'G'), 'yes'); assert.equal(play(none, 'C', 0, 'D'), 'no');
});

test('the right shape with the capo on the wrong fret is noticed, unless it could be another chord', () => {
  const shapes = ['Am', 'G', 'C'].map((id) => C.CHORDS[id]), capo = new L.Capo(2, shapes), at = (n) => (fret) => fret === n;
  assert.equal(capo.slipped(C.CHORDS.B7, at(4)), 4);
  assert.equal(capo.slipped(C.CHORDS.G, at(4)), null);                    // two frets up, a G sounds just like an A
  assert.equal(capo.slipped(C.CHORDS.B7, at(2)), null);
  assert.equal(new L.Capo(0, shapes).slipped(C.CHORDS.B7, at(4)), null);
});

test('a finger that is not down is noticed even when another string has the same note', () => {
  const frets = (id, s, f) => C.CHORDS[id].frets.map((v, i) => (i === s ? f : v));
  for (const [id, s] of [['Em', 1], ['E', 1], ['B7', 1], ['G', 1], ['C', 1], ['C', 4], ['G', 5]]) for (let seed = 1; seed <= 3; seed++) {
    const v = listen(S.strum(bank, frets(id, s, 0), { seed, lead: 1 }), { chord: C.CHORDS[id], full: true })[0];
    assert.equal(v.ok, false, `${id} ${s}`); assert.deepEqual([v.hint.kind, v.hint.string], ['open', s], `${id} ${s}`);
  }
});

test('the low string that should be left out is named, not a finger', () => {
  for (const id of ['D', 'Dm', 'D7']) for (let seed = 1; seed <= 3; seed++) {
    const v = listen(S.strum(bank, [0, ...C.CHORDS[id].frets.slice(1)], { seed, lead: 1 }), { chord: C.CHORDS[id], full: true })[0];
    if (!v.ok) assert.deepEqual([v.hint.kind, v.hint.string], ['skip', 0], id);
  }
});

test('the thin strings alone are not the whole chord, unless only those were asked for', () => {
  for (const id of ['Em', 'E', 'Am', 'A']) {
    const x = S.strum(bank, C.CHORDS[id].frets.map((f, s) => (s < 3 ? 'x' : f)), { lead: 1 }), v = listen(x, { chord: C.CHORDS[id], full: true })[0];
    assert.equal(v.ok, false, id); if (v.hint.kind === 'part') assert.ok(v.hint.silent.includes(2));
  }
  assert.equal(listen(S.strum(bank, ['x', 'x', 'x', 0, 0, 0], { lead: 1 }), { chord: C.CHORDS.Em })[0].ok, true);
});

test('only ringing strings move the badge, not a voice', () => {
  const on = (x) => { const r = new L.Ringing(S.SR); let n = 0, all = 0; for (let i = 16384; i < x.length; i += Math.floor(S.SR * 0.025)) { all++; if (r.tick(x.subarray(i - 16384, i), i / S.SR * 1000)) n++; } return n / all; };
  assert.ok(on(S.strum(bank, C.CHORDS.G.frets, { seed: 4, lead: 0, seconds: 1.8 })) > 0.7);
  const voice = new Float32Array(S.SR * 2); let p = 0;   // a voice: a buzz that keeps sliding
  for (let i = 0; i < voice.length; i++) { const s = i / S.SR; p += (150 + 45 * Math.sin(s * 9) + 20 * Math.sin(s * 23)) / S.SR; for (let k = 1; k < 12; k++) voice[i] += 0.05 / k * Math.sin(2 * Math.PI * p * k); }
  assert.ok(on(voice) < 0.15);
});

test('noise over a chord that is still ringing is not a new strum, and a real one is', () => {
  const c = C.CHORDS.G, r = S.rng(4), base = () => { const x = new Float32Array(16384 + S.SR * 3.4); x.set(S.strum(bank, c.frets, { seed: 3, lead: 0.3, seconds: 3, snr: 60 }).subarray(0, S.SR * 3.3), 16384); return x; };
  const later = (add) => { const x = base(), ear = new L.Ear(S.SR), at = 16384 + Math.floor(S.SR * 1.8), out = []; add(x, at); ear.expect({ chord: c, full: true }); let first = false;
    for (let i = 16384; i <= x.length; i += 1200) { const t = ((i - 16384) / S.SR) * 1000, e = ear.tick(x.subarray(i - 16384, i), t); if (e.type !== 'verdict') continue; if (!first) { assert.equal(e.ok, true); first = true; ear.expect({ chord: c, full: true }); } else out.push(e.ok); } assert.ok(first); return out; };
  const noise = { knock: (i) => (r() - 0.5) * Math.exp(-i / 900), door: (i) => (0.6 * Math.sin((2 * Math.PI * 82 * i) / S.SR) + 0.5 * (r() - 0.5)) * Math.exp(-i / 6000), beep: (i) => 0.3 * Math.sin((2 * Math.PI * 784 * i) / S.SR) * Math.exp(-i / 12000) };
  for (const k in noise) assert.deepEqual(later((x, at) => { for (let i = 0; i < 24000; i++) x[at + i] += 0.5 * noise[k](i); }), [], k);
  assert.deepEqual(later((x, at) => { const y = S.strum(bank, c.frets, { seed: 8, lead: 0, seconds: 1.4, snr: 60 }); for (let i = 0; at + i < x.length; i++) x[at + i] = x[at + i] * 0.15 + (y[i] || 0); }).slice(0, 1), [true]);
});

test('two near misses and it listens a little more kindly, but only for that chord', () => {
  const ear = new L.Ear(S.SR); ear.expect({ chord: C.CHORDS.G, full: true }); assert.equal(ear.level, 'normal'); ear.nearly = 2; assert.equal(ear.level, 'forgiving');
  ear.expect({ chord: C.CHORDS.G, full: true }); assert.equal(ear.level, 'forgiving'); ear.expect({ chord: C.CHORDS.D, full: true }); assert.equal(ear.level, 'normal');
  const ids = ['Em', 'E', 'Am', 'A', 'D', 'G', 'C', 'Dm', 'F', 'Bm'];
  for (const a of ids) { const x = S.strum(bank, C.CHORDS[a].frets, { seed: 5, lead: 0, seconds: 1 }), h = L.blend([0.42, 0.445, 0.47].map((q) => L.hear(x.subarray(0, Math.floor(q * S.SR)), S.SR, 16384))); for (const b of ids) if (a !== b) assert.equal(L.judge(h, C.CHORDS[b], 'forgiving', 0, true).ok, false, `${a} as ${b}`); }
});

test('C needs all three of its fingers, however kindly it is listening', () => {
  const c = C.CHORDS.C, hear = (frets, seed) => { const x = S.strum(bank, frets, { seed, lead: 0, seconds: 1 }); return L.blend([0.42, 0.445, 0.47].map((q) => L.hear(x.subarray(0, Math.floor(q * S.SR)), S.SR, 16384))); };
  for (const seed of [1, 5, 9]) {
    assert.equal(L.judge(hear(c.frets, seed), c, 'normal', 0, true).ok, true);
    [1, 2, 4].forEach((up) => assert.equal(L.judge(hear(c.frets.map((f, s) => (s === up ? 0 : f)), seed), c, 'forgiving', 0, true).ok, false, `string ${up} open`));
    assert.equal(L.judge(hear(c.frets.map((f, s) => (s < 3 ? 'x' : f)), seed), c, 'forgiving', 0, true).ok, false);
  }
});

test('over a chord that is still ringing, one string is hardly ever a strum, and a strum always is', () => {
  let slipped = 0, tries = 0;
  for (const id of ['G', 'C', 'Em']) {
    const c = C.CHORDS[id], all = c.frets.map((f, s) => (f === 'x' ? null : C.OPEN_MIDI[s] + f)).filter((m) => m !== null);
    const again = (frets, damp, seed) => {
      const x = new Float32Array(16384 + S.SR * 2), at = 16384 + Math.floor(S.SR * 1.3), y = S.strum(bank, frets, { seed: seed + 5, lead: 0, seconds: 0.7, snr: 60 }), st = new L.Struck(S.SR, 16384);
      x.set(S.strum(bank, c.frets, { seed, lead: 0.3, seconds: 1.6, snr: 60 }).subarray(0, S.SR * 1.9), 16384); for (let i = 0; at + i < x.length; i++) x[at + i] = x[at + i] * damp + (y[i] || 0);
      for (let i = 16384; i < at + S.SR * 0.245; i += 1200) st.feed(x.subarray(i - 16384, i), ((i - 16384) / S.SR) * 1000);
      return st.again(1345, all, all);
    };
    for (const seed of [3, 8, 12]) { assert.equal(again(c.frets, 0.15, seed), true, id); c.frets.forEach((f, s) => { if (f === 'x') return; tries++; if (again(only(c.frets, s), 1, seed)) slipped++; }); }
  }
  assert.ok(slipped <= tries * 0.2, `${slipped} of ${tries}`);
});

test('next to your own playing, music in the next room is too faint to count', () => {
  const c = C.CHORDS.G, one = (ear, gain, from) => { const x = new Float32Array(16384 + S.SR * 2); x.set(S.strum(bank, c.frets, { seed: 6, lead: 0.3, seconds: 1.6, snr: 60 }).subarray(0, S.SR * 1.9).map((v) => v * gain), 16384); ear.expect({ chord: c, full: true }); const out = []; for (let i = 16384; i <= x.length; i += 1200) { const e = ear.tick(x.subarray(i - 16384, i), from + ((i - 16384) / S.SR) * 1000); if (['verdict', 'faint'].includes(e.type)) out.push(e); } return out[0]; };
  const ear = new L.Ear(S.SR); assert.equal(one(ear, 1, 0).ok, true); assert.ok(ear.usual > 0);
  assert.equal(one(ear, 0.3, 5000).type, 'verdict');                                                                    // a gentle strum of yours
  assert.equal(one(ear, 0.06, 10000).type, 'faint');
});
