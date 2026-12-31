// Hearing the guitar. Everything here is plain maths on arrays of samples, so
// the tests can run it on recordings without a browser.
(function (root) {
  const C = root.Chords || (typeof require !== 'undefined' ? require('./chords.js') : null);
  const LOW = 36, HIGH = 100;          // semitone range kept from the spectrum (C2..E7)
  const NOTE_LO = 38, NOTE_HI = 80;    // notes a guitar in the first frets can make
  const BINS = HIGH - LOW + 1, NOTES = NOTE_HI - NOTE_LO + 1;
  const plans = new Map();

  function plan(n) {
    if (plans.has(n)) return plans.get(n);
    const win = new Float64Array(n), cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n);
    for (let i = 0; i < n; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos((2 * Math.PI * i) / n); sin[i] = Math.sin((2 * Math.PI * i) / n); }
    const bits = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); rev[i] = r; }
    const p = { win, cos, sin, rev, re: new Float64Array(n), im: new Float64Array(n), mag: new Float64Array(n / 2) };
    plans.set(n, p);
    return p;
  }

  // Magnitude spectrum of the last n samples of x.
  function spectrum(x, n) {
    const { win, cos, sin, rev, re, im, mag } = plan(n), off = x.length - n;
    for (let i = 0; i < n; i++) { re[rev[i]] = x[off + i] * win[i]; im[i] = 0; }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size;
      for (let i = 0; i < n; i += size) {
        for (let j = 0, k = 0; j < half; j++, k += step) {
          const a = i + j, b = a + half;
          const tr = re[b] * cos[k] + im[b] * sin[k], ti = im[b] * cos[k] - re[b] * sin[k];
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
      }
    }
    for (let i = 0; i < n / 2; i++) mag[i] = Math.hypot(re[i], im[i]);
    return mag;
  }

  // Loudness of each semitone, taken from spectral peaks. Reading peaks rather
  // than raw bins keeps neighbouring low notes apart.
  function semitones(x, sr, n, cents) {
    const mag = spectrum(x, n), hz = sr / n, out = new Float64Array(BINS);
    const loBin = Math.max(2, Math.floor(62 / hz)), hiBin = Math.min(n / 2 - 2, Math.ceil(2700 / hz));
    let top = 0;
    let logs = 0, sum = 0;
    for (let i = loBin; i < hiBin; i++) { const m = mag[i]; if (m > top) top = m; logs += Math.log(m * m + 1e-20); sum += m * m; }
    if (!top) return { out, dev: [], top, flat: 1 };
    const flat = Math.exp(logs / (hiBin - loBin)) / (sum / (hiBin - loBin)); // near 0 for notes, towards 1 for hiss
    const floor = top * 0.004, dev = [];
    for (let i = loBin; i < hiBin; i++) {
      const m = mag[i];
      if (m < floor || m < mag[i - 1] || m <= mag[i + 1]) continue;
      const a = Math.log(mag[i - 1] + 1e-12), b = Math.log(m), c = Math.log(mag[i + 1] + 1e-12);
      const f = (i + (0.5 * (a - c)) / (a - 2 * b + c || 1)) * hz;
      const note = 69 + 12 * Math.log2(f / 440) - cents / 100, near = Math.round(note);
      if (near < LOW || near > HIGH) continue;
      const off = note - near;
      dev.push([off, m]);
      const v = Math.sqrt(m / top) * (1 - 0.6 * Math.abs(off) * 2);
      if (v > out[near - LOW]) out[near - LOW] = v;
    }
    return { out, dev, top, flat };
  }

  // How far the whole guitar sits from concert pitch, in cents. A guitar that
  // is in tune with itself should still be understood.
  function tuningOffset(dev) {
    let s = 0, c = 0;
    for (const [off, m] of dev) { const w = Math.sqrt(m); s += w * Math.sin(2 * Math.PI * off); c += w * Math.cos(2 * Math.PI * off); }
    return s || c ? (Math.atan2(s, c) / (2 * Math.PI)) * 100 : 0;
  }

  // Each played note also sounds its overtones. These templates describe that,
  // so an overtone isn't mistaken for a finger in the wrong place.
  const TEMPLATES = (() => {
    const t = [];
    for (let k = 0; k < NOTES; k++) {
      const v = new Float64Array(BINS);
      for (let h = 1; h <= 10; h++) {
        const bin = Math.round(NOTE_LO + k + 12 * Math.log2(h)) - LOW;
        if (bin < BINS) v[bin] = Math.max(v[bin], Math.pow(0.8, h - 1));
      }
      const len = Math.hypot(...v);
      t.push(v.map((q) => q / len));
    }
    return t;
  })();
  const GRAM = TEMPLATES.map((a) => TEMPLATES.map((b) => a.reduce((s, v, i) => s + v * b[i], 0)));

  // Which notes, at which strengths, best explain what was heard?
  // (Non-negative least squares by multiplicative updates.)
  function activations(semi, rounds = 80) {
    const want = TEMPLATES.map((t) => { let s = 0; for (let i = 0; i < BINS; i++) s += t[i] * semi[i]; return s; });
    const a = new Float64Array(NOTES).fill(0.1);
    for (let r = 0; r < rounds; r++) {
      for (let k = 0; k < NOTES; k++) {
        let d = 1e-9 + 0.02;
        const g = GRAM[k];
        for (let j = 0; j < NOTES; j++) d += g[j] * a[j];
        a[k] *= want[k] / d;
      }
    }
    return a;
  }

  function chroma(act) {
    const c = new Float64Array(12);
    for (let k = 0; k < NOTES; k++) c[(NOTE_LO + k) % 12] += act[k];
    const top = Math.max(...c);
    return top ? c.map((v) => v / top) : c;
  }

  // Listen to one window of sound.
  function hear(x, sr, n) {
    let s = semitones(x, sr, n, 0);
    const cents = tuningOffset(s.dev);
    if (Math.abs(cents) > 4) s = semitones(x, sr, n, cents);
    const act = activations(s.out);
    return { act, chroma: chroma(act), semi: s.out, cents, level: s.top, flat: s.flat };
  }

  // Is this the chord we asked for? Returns a verdict plus, when it isn't, the
  // most likely reason in terms of strings and fingers.
  const LEVELS = {
    forgiving: { want: 0.15, extra: 0.55, share: 0.6, slip: 0.27, thick: 0.18, open: 0.3, low: 0.17 },
    normal:    { want: 0.2, extra: 0.42, share: 0.68, slip: 0.24, thick: 0.24, open: 0.28, low: 0.2 },
    strict:    { want: 0.25, extra: 0.34, share: 0.74, slip: 0.18, thick: 0.24, open: 0.25, low: 0.22 },
  };
  function check(chr, chord, strictness = 'normal') {
    const lim = LEVELS[strictness] || LEVELS.normal;
    const wanted = C.pitchClasses(chord);
    let total = 0, inside = 0, extra = 0, extraPc = -1, weak = 1, weakPc = -1;
    for (let p = 0; p < 12; p++) {
      total += chr[p];
      if (wanted.includes(p)) { inside += chr[p]; if (chr[p] < weak) { weak = chr[p]; weakPc = p; } }
      else if (chr[p] > extra) { extra = chr[p]; extraPc = p; }
    }
    const share = total ? inside / total : 0;
    // F next to E, say: a strong neighbour leaks a little, so ask for a bit more.
    const beside = wanted.includes((weakPc + 1) % 12) || wanted.includes((weakPc + 11) % 12);
    const missing = weak < lim.want * (beside ? 1.1 : 1), wrong = extra > lim.extra;
    const ok = !missing && !wrong && share >= lim.share;
    return { ok, share, weak, weakPc, extra, extraPc, missing, wrong, hint: ok ? null : explain(chr, chord, lim, { missing, wrong, weakPc, extraPc }) };
  }

  // Try each easy slip (a finger that isn't pressing, a finger one fret out, a
  // muted string) and keep the one that accounts for what was heard.
  function explain(chr, chord, lim, r) {
    const wanted = C.pitchClasses(chord);
    const makes = (s) => (chord.frets[s] === 'x' ? -1 : (C.OPEN_MIDI[s] + chord.frets[s]) % 12);
    const only = (s) => chord.frets.every((f, t) => t === s || makes(t) !== makes(s));
    if (r.wrong) {
      for (let s = 0; s < 6; s++) {
        const f = chord.frets[s];
        if (f !== 'x' && f > 0 && C.OPEN_MIDI[s] % 12 === r.extraPc && (!r.missing || makes(s) === r.weakPc)) return { kind: 'open', string: s, finger: chord.fingers[s] };
      }
      for (let s = 0; s < 6; s++) if (chord.frets[s] === 'x' && C.OPEN_MIDI[s] % 12 === r.extraPc) return { kind: 'skip', string: s };
      if (r.missing) for (let s = 0; s < 6; s++) {
        const f = chord.frets[s];
        if (f === 'x' || makes(s) !== r.weakPc || !only(s)) continue;
        const d = (r.extraPc - makes(s) + 12) % 12;
        if (f === 0) { if (d >= 1 && d <= 3) return { kind: 'extra', string: s, finger: 0, fret: d }; continue; }
        if (d === 1 || d === 11) return { kind: d === 1 ? 'high' : 'low', string: s, finger: chord.fingers[s] };
      }
      return { kind: 'other' };
    }
    if (r.missing) for (let s = 0; s < 6; s++) if (makes(s) === r.weakPc && only(s)) {
      const open = C.OPEN_MIDI[s] % 12, leak = chord.frets[s] > 0 && !wanted.includes(open) && chr[open] > 0.2;
      const added = chord.frets[s] === 0 && [1, 2, 3].some((d) => !wanted.includes((open + d) % 12) && chr[(open + d) % 12] > 0.2);
      return { kind: leak ? 'open' : added ? 'extra' : 'quiet', string: s, finger: chord.fingers[s] };
    }
    return { kind: 'other' };
  }

  // --- which finger? ---------------------------------------------------------------
  // The names of the notes alone can't tell an open low E from an open high E, and
  // hide a lifted finger behind another string with the same note. So each easy slip
  // is tried in turn: play the shape with that one thing wrong, and see how much
  // better that explains the sound than the shape itself does.
  const likeness = (semi) => { let all = 0; for (let i = 0; i < BINS; i++) all += semi[i] * semi[i]; return { all, on: TEMPLATES.map((t) => { let s = 0; for (let i = 0; i < BINS; i++) s += t[i] * semi[i]; return s; }) }; };
  // How much of the sound these notes leave unexplained, 0 to 1, and how strongly each one sounds.
  function leftover(like, midis, rounds = 40) {
    const ks = midis.map((m) => m - NOTE_LO), a = ks.map(() => 0.3); let e = like.all;
    for (let r = 0; r < rounds; r++) ks.forEach((k, i) => { let d = like.on[k]; for (let j = 0; j < ks.length; j++) if (j !== i) d -= GRAM[k][ks[j]] * a[j]; a[i] = Math.max(0, d); });
    ks.forEach((k, i) => { e -= 2 * a[i] * like.on[k]; for (let j = 0; j < ks.length; j++) e += a[i] * a[j] * GRAM[k][ks[j]]; });
    return { e: Math.max(1e-6, e / (like.all || 1)), a };
  }
  const notesOf = (chord) => chord.frets.map((f, s) => (f === 'x' ? null : C.OPEN_MIDI[s] + f));
  const some = (list) => [...new Set(list.filter((m) => m !== null && m >= NOTE_LO && m <= NOTE_HI))];
  function closest(semi, chord) {
    const like = likeness(semi), want = notesOf(chord), rang = []; let base = leftover(like, some(want)).e;
    const swap = (s, m) => leftover(like, some([...want.map((v, i) => (i === s ? m : v)), ...rang.map((r) => C.OPEN_MIDI[r])])).e;
    const right = base;
    // A string that should have been left out is set aside first, so it isn't blamed on a finger.
    for (let s = 0; s < 6; s++) if (chord.frets[s] === 'x') { const e = swap(s, C.OPEN_MIDI[s]); if (e < base * 0.88) { rang.push(s); base = e; } }
    let slip = null;
    chord.frets.forEach((f, s) => {
      if (f === 'x') return;
      const tries = f > 0 ? [['open', C.OPEN_MIDI[s]], ...(f > 1 ? [['low', want[s] - 1]] : []), ['high', want[s] + 1]] : [['extra', want[s] + 1], ['extra', want[s] + 2], ['extra', want[s] + 3]];
      for (const [kind, m] of tries) { const e = swap(s, m); if (!slip || e < slip.e) slip = { kind, string: s, finger: chord.fingers[s], e }; }
    });
    if (slip) slip.gain = 1 - slip.e / base;
    // How strongly each pressed string sounds, with its open string allowed for as well.
    const list = some([...want, ...C.OPEN_MIDI]), { a } = leftover(like, list), top = Math.max(...a) || 1;
    const thick = want.slice(0, 3).filter((m, s) => m !== null && chord.frets[s] > 0).map((m) => a[list.indexOf(m)] / top);
    return { right, base, rang, slip, thick: thick.length ? Math.max(...thick) : 1 };
  }
  // Two things that show plainly in the pitches themselves. A finger that isn't down leaves its
  // open string sounding, and where no note of the chord makes that pitch (C and its B string,
  // say) nothing else can explain it. And a strum of the whole shape has a thick string in it.
  const PARTIALS = [0, 12, 19, 24, 28, 31, 34, 36];
  function plain(semi, chord) {
    const want = notesOf(chord), top = Math.max(...semi) || 1, at = (m) => (semi[m - LOW] || 0) / top; let open = null;
    chord.frets.forEach((f, s) => { const m = C.OPEN_MIDI[s]; if (f === 'x' || !f || want.some((w) => w !== null && PARTIALS.includes(m - w))) return; const v = at(m);
      if (chord.frets.some((g, j) => g === 'x' && PARTIALS.includes(m - C.OPEN_MIDI[j]) && at(C.OPEN_MIDI[j]) > v * 0.23)) return;         // a low string left ringing from the chord before has it as an overtone
      if (!open || v > open.v) open = { kind: 'open', string: s, finger: chord.fingers[s], v }; });
    return { open, low: Math.max(0, ...want.slice(0, 3).filter((m) => m !== null).map(at)) };
  }
  // The judgement used for a strum: the right notes, and no finger clearly out of place.
  // h: { chroma, semi } as hear() gives it. fret: where a capo is. full: the whole
  // shape was asked for, so the thin strings alone, which may need no finger, won't do.
  function judge(h, chord, strictness = 'normal', fret = 0, full = false) {
    const chroma = fret ? uncapo(h.chroma, fret) : h.chroma, r = { chroma, ...check(chroma, chord, strictness) }; if (!h.semi) return r;
    const semi = fret ? h.semi.map((_, i) => h.semi[i + fret] || 0) : h.semi, lim = LEVELS[strictness] || LEVELS.normal, c = closest(semi, chord), { slip } = c, wanted = C.pitchClasses(chord);
    const as = ({ kind, string, finger, fret }) => ({ kind, string, finger, ...(fret ? { fret } : {}) });
    if (r.ok) {
      if (slip && slip.gain > lim.slip && slip.kind !== 'extra') return { ...r, ok: false, out: true, hint: as(slip) };
      const p = plain(semi, chord); if (p.open && p.open.v > lim.open) return { ...r, ok: false, hint: as(p.open) };
      if (full && (c.thick < lim.thick || p.low < lim.low)) return { ...r, ok: false, hint: { kind: 'part', silent: [0, 1, 2].filter((s) => chord.frets[s] !== 'x') } };
      return r;
    }
    const loud = c.rang.find((s) => !wanted.includes(C.OPEN_MIDI[s] % 12));
    if (slip && slip.gain > 0.2) return { ...r, out: slip.gain > lim.slip, hint: as(slip) };
    if (loud !== undefined) return { ...r, hint: { kind: 'skip', string: loud } };
    return r;
  }

  // The low string left ringing from the chord before isn't a mistake in this strum. If it
  // was sounding about as strongly already, take it out of what was heard and look again.
  function letRing(h, before, chord, string, strictness, fret, full) {
    if (!before || !before.semi || !h.level) return null;
    const open = C.OPEN_MIDI[string] + fret, size = (x, notes) => { const list = some(notes); return leftover(likeness(x.semi), list).a[list.indexOf(open)] * Math.sqrt(x.level); };
    const was = size(before, [...C.OPEN_MIDI.map((m) => m + fret), ...notesOf(chord).map((m) => m && m + fret)]), list = some([open, ...notesOf(chord).map((m) => m && m + fret)]), a = leftover(likeness(h.semi), list).a[0];
    if (a * Math.sqrt(h.level) > was * 1.3) return null;
    const semi = h.semi.map((v, i) => Math.max(0, v - a * TEMPLATES[open - NOTE_LO][i]));
    return judge({ semi, chroma: chroma(activations(semi)) }, chord, strictness, fret, full);
  }

  // What a capo does, undone: the notes as if the shape were played without it.
  const uncapo = (chr, fret) => chr.map((_, p) => chr[(p + fret) % 12]);

  const average = (list) => {
    const out = new Float64Array(12);
    for (const c of list) for (let p = 0; p < 12; p++) out[p] += c[p] / list.length;
    const top = Math.max(...out);
    return top ? out.map((v) => v / top) : out;
  };

  // In a strum that was right: fretted strings that hardly sounded. The chord still counts, but they shouldn't light up as if they had rung.
  function dimOf(h, chord) { const want = notesOf(chord), list = some(want), { a } = leftover(likeness(h.semi), list), top = Math.max(...a); return want.map((m, s) => (m !== null && chord.fingers[s] && a[list.indexOf(m)] < top * LIMIT.dim ? s : -1)).filter((s) => s >= 0); }
  // Only one string was plucked: the others.
  function quietOf(h, chord) { const want = notesOf(chord), list = some(want), { a } = leftover(likeness(h.semi), list), top = list[a.indexOf(Math.max(...a))]; return want.map((m, s) => (m !== null && m !== top ? s : -1)).filter((s) => s >= 0); }
  const blend = (list) => ({ chroma: average(list.map((h) => h.chroma)), semi: list[0].semi.map((_, i) => list.reduce((s, h) => s + h.semi[i], 0) / list.length), level: list.reduce((s, h) => s + h.level, 0) / list.length });

  // One string on its own, possibly with others still ringing: subtract what was
  // sounding just before the pluck and see which note is left.
  function checkNote(now, before, chord, string) {
    const diff = new Float64Array(BINS);
    let top = 0, most = 0;
    for (let i = 0; i < BINS; i++) {
      most = Math.max(most, now.semi[i] * Math.sqrt(now.level));
      const v = now.semi[i] * Math.sqrt(now.level) - (before ? before.semi[i] * Math.sqrt(before.level) : 0);
      diff[i] = Math.max(0, v); if (diff[i] > top) top = diff[i];
    }
    if (top < most * 0.12 || !most) return { ok: false, faint: true, hint: { kind: 'muffled', string } };
    const act = activations(diff.map((v) => v / top)), at = (m) => act[m - NOTE_LO] || 0;
    const target = C.midiAt(chord, string), open = C.OPEN_MIDI[string], fret = chord.frets[string], finger = chord.fingers[string];
    let best = NOTE_LO;
    for (let m = NOTE_LO; m <= NOTE_HI; m++) if (at(m) > at(best)) best = m;
    const near = Math.max(at(target - 1), at(target + 1));
    const ok = (best === target || Math.abs(best - target) === 12 || at(target) > 0.6 * at(best)) &&
      Math.max(at(target), at(target + 12), at(target - 12)) > near * 1.3;
    if (ok) return { ok, heard: best };
    let kind = 'other', other;
    if (fret > 0 && best === open) kind = 'open';
    else if (best === target + 1) kind = 'high';
    else if (best === target - 1) kind = 'low';
    else {
      other = chord.frets.findIndex((f, s) => s !== string && (best === C.OPEN_MIDI[s] || (f !== 'x' && best === C.OPEN_MIDI[s] + f)));
      if (other >= 0) kind = 'string';
    }
    return { ok, heard: best, hint: { kind, string, finger, other } };
  }

  // Pitch of a single string for the tuner (McLeod pitch method).
  function pitch(x, sr, size = 4096) {
    const off = x.length - size, maxLag = Math.min(size >> 1, Math.floor(sr / 60)), minLag = Math.floor(sr / 420);
    let e = 0; for (let i = off; i < x.length; i++) e += x[i] * x[i];
    if (Math.sqrt(e / size) < 0.0008) return null;
    const nsdf = new Float64Array(maxLag + 1);
    let top = 0;
    for (let lag = minLag - 1; lag <= maxLag; lag++) {
      let ac = 0, m = 0;
      for (let i = off, end = x.length - lag; i < end; i++) { ac += x[i] * x[i + lag]; m += x[i] * x[i] + x[i + lag] * x[i + lag]; }
      nsdf[lag] = m ? (2 * ac) / m : 0;
      if (nsdf[lag] > top) top = nsdf[lag];
    }
    if (top < 0.8) return null;
    for (let l = minLag; l < maxLag; l++) {
      if (nsdf[l] > 0.92 * top && nsdf[l] >= nsdf[l - 1] && nsdf[l] > nsdf[l + 1]) {
        const a = nsdf[l - 1], b = nsdf[l], c = nsdf[l + 1];
        const midi = 69 + 12 * Math.log2(sr / (l + (0.5 * (a - c)) / (a - 2 * b + c || 1)) / 440);
        return { midi, clarity: b };
      }
    }
    return null;
  }

  // Loudness with the low hum turned down, so a new pluck stands out even while
  // other strings are still ringing.
  const edge = (x, from, to) => { let e = 0; for (let i = from + 1; i < to; i++) { const d = x[i] - x[i - 1]; e += d * d; } return Math.sqrt(e / (to - from - 1)); };
  // What to say about a pitch while tuning string s. Being told to tighten the
  // wrong string can snap it, so anything that may be another string is 'other'.
  function tuneAdvice(midi, s) {
    const cents = (midi - C.OPEN_MIDI[s]) * 100;
    if (Math.abs(cents) > 350 || C.OPEN_MIDI.some((m, i) => i !== s && Math.abs(midi - m) < 1.2)) return { kind: 'other', cents };
    if (Math.abs(cents) <= 7) return { kind: 'good', cents };
    return { kind: cents < 0 ? (cents < -60 ? 'very-low' : 'low') : cents > 60 ? 'very-high' : 'high', cents };
  }

  const rms = (x, from, to) => { let e = 0; for (let i = from; i < to; i++) e += x[i] * x[i]; return Math.sqrt(e / (to - from)); };

  // Turns a live signal into verdicts. Call tick() many times a second with the
  // newest samples; it answers with an event when something worth saying happens.
  class Ear {
    constructor(sr, strictness = 'normal') {
      this.sr = sr; this.strictness = strictness;
      this.size = sr > 64000 ? 32768 : sr > 30000 ? 16384 : 8192;   // about a third of a second
      this.window = (this.size / sr) * 1000; this.struck = new Struck(sr, this.size);
      this.capo = null;                                                   // in a song with one: decides whether it is on
      this.usual = null; this.sceptic = true; this.quiet = []; this.goal = null; this.deafUntil = 0; this.mask = 0; this.reset();
    }
    reset() { this.onset = null; this.later = null; this.frames = []; this.peak = 0; this.slips = null; }
    expect(goal) {
      const key = goal && goal.chord ? `${goal.chord.id}/${goal.string}` : '';
      if (key !== this.key) { this.key = key; this.nearly = 0; }
      this.goal = goal; this.reset(); this.before = null;
    }
    // Two near misses at the same chord and it listens a little more kindly. A different chord still won't pass.
    get level() { return this.nearly >= 2 ? 'forgiving' : this.strictness; }
    deafen(until) { this.deafUntil = until; this.mask = 0; this.reset(); }
    // The app is about to say something out loud, and the microphone will hear
    // it. If the same chord is wanted again, stop listening until it finishes,
    // or the voice would pass for a new strum of what is still ringing. If a
    // different chord is wanted, keep listening but don't believe a "wrong".
    talkOver(until, changed) { if (changed) { this.mask = until; this.caught = null; } else this.deafen(until); }
    tick(x, t) {
      const began = this.onset, e = this.listen(x, t);
      if (!this.mask) return e;
      const clear = this.mask + this.window + 60;                         // the voice has left the window by now
      if (e.type === 'verdict') {
        if (e.ok) { this.mask = 0; return e; }
        if (began === this.caught) { this.mask = 0; return { type: 'level', level: 0 }; }
        return t > clear ? e : { type: 'level', level: 0 };
      }
      if (t > clear && this.onset === null) {                             // did a strum land under the voice? Look once.
        if (this.caught !== null) this.mask = 0;
        else { this.onset = this.caught = t - this.window - 60; this.later = null; this.frames = []; this.peak = 0; }
      }
      return e;
    }
    // Next to your own playing, music in another room or a string humming along is faint. usual: the level of a strum of yours.
    faint(level, lone = false) { return !!this.usual && level < this.usual * (lone ? LIMIT.faint / 3 : LIMIT.faint); }
    learn(level) { this.usual = !this.usual ? level : level > this.usual ? (this.usual + level) / 2 : this.usual * 0.85 + level * 0.15; }
    listen(x, t) {
      const e = this.weigh(x, t), since = this.from;
      if (e.type !== 'verdict') return e;
      const single = !!this.goal && this.goal.string !== undefined, played = this.top; if (this.faint(played, single)) return { type: 'faint', ok: e.ok, level: played };
      if (!this.sceptic) return e;
      const { chord, string } = this.goal, fret = this.capo ? this.capo.at : 0, all = notesOf(chord).filter((m) => m).map((m) => m + fret);
      const heard = this.lately && this.lately.act, most = heard ? Math.max(...heard) : 0, loud = heard ? [...heard.keys()].filter((k) => heard[k] > most * 0.35).map((k) => k + NOTE_LO) : [];
      const ok = this.struck.hit(since, e.ok ? (string !== undefined ? [C.midiAt(chord, string) + fret] : all) : loud.length ? loud : all);
      if (ok && e.ok && !single) this.learn(played);
      if (ok && !e.ok) this.nearly = (this.nearly || 0) + 1; else if (ok) this.nearly = 0;
      return ok ? e : { type: 'noise', level: 0 };
    }
    weigh(x, t) {
      const n = x.length, s = this.sr / 48000, short = Math.floor(1024 * s), gap = Math.floor(2048 * s);
      const level = rms(x, n - short, n), prior = rms(x, n - short - 2 * gap, n - short - gap);
      this.struck.feed(x, t);
      if (t < this.deafUntil) return { type: 'level', level };
      this.quiet.push(level); if (this.quiet.length > 240) this.quiet.shift();
      if (!(this.quiet.length % 12)) this.floor = [...this.quiet].sort((a, b) => a - b)[Math.floor(this.quiet.length * 0.15)];
      const gate = Math.max(0.0012, Math.min((this.floor || 0) * 3, 0.012));
      const lone = this.goal && this.goal.string !== undefined;
      const hit = level > gate && (level > prior * 1.8 ||
        (level > prior * 1.2 && edge(x, n - short, n) > (lone ? 1.6 : 2.2) * edge(x, n - short - 2 * gap, n - short - gap)));
      if (!this.goal) return { type: 'level', level };
      if (this.onset === null) {
        if (!hit) {
          if ((this.count = (this.count || 0) + 1) % 4 === 0) this.last = rms(x, n - this.size, n) > gate * 0.3 ? hear(x, this.sr, this.size) : null;
          return { type: 'level', level };
        }
        this.onset = t; this.later = null; this.frames = []; this.peak = this.top = level; this.before = this.last || null;
        return { type: 'strum', level };
      }
      const since = t - this.onset; this.from = this.onset;
      this.peak = Math.max(this.peak, level); this.top = this.peak;
      if (hit && since > 260) this.later = t;
      if (since < this.window + 60) return { type: 'level', level };
      if (!this.later && (level < this.peak * 0.04 || level < gate * 0.4)) {   // a knock, a word, a dead thud
        this.reset();
        return lone ? { type: 'verdict', ok: false, soft: true, hint: { kind: 'muffled', string: this.goal.string, finger: this.goal.chord.fingers[this.goal.string] } } : { type: 'noise', level };
      }
      const h = hear(x, this.sr, this.size); this.lately = h;
      if (h.flat > 0.06 && this.later) { this.onset = this.later; this.later = null; this.frames = []; return { type: 'level', level }; }   // the attack of a newer strum
      if (h.flat > 0.06) { this.reset(); return { type: 'noise', level }; }   // hiss or a bang, not strings
      if (lone) {
        const r = checkNote(h, this.before, this.goal.chord, this.goal.string);
        this.frames.push(r.ok);
        if (r.ok && this.frames.filter(Boolean).length > 1) { this.reset(); this.last = h; return { type: 'verdict', ok: true }; }
        if (since > this.window + 260) { this.reset(); this.last = h; return r.faint ? { type: 'noise', level } : { type: 'verdict', ...r }; }
        return { type: 'level', level };
      }
      this.frames.push(h);
      const heard = blend(this.frames.slice(-3)), as = (fret) => { const r = judge(heard, this.goal.chord, this.level, fret, this.goal.full); return (!r.ok && r.hint.kind === 'skip' && letRing(heard, this.before, this.goal.chord, r.hint.string, this.level, fret, this.goal.full)) || r; };
      let r = as(this.capo ? this.capo.at : 0); const recent = r.chroma;
      // A wrong note heard plainly while the strum is fresh settles it, though that string may fade first.
      if (!r.ok && r.out && !this.capo) {
        this.slips = this.slips && this.slips.key === r.hint.kind + r.hint.string ? { key: this.slips.key, n: this.slips.n + 1 } : { key: r.hint.kind + r.hint.string, n: 1 };
        if (this.slips.n >= 4) { this.reset(); return { type: 'verdict', ...r, cents: h.cents, chroma: recent, semi: heard.semi }; }
      }
      if (r.ok && this.frames.length > 2) { if (this.capo) this.capo.judge(this.goal.chord, () => true); this.reset(); return { type: 'verdict', ...r, dim: this.goal.full && !(this.capo && this.capo.at) ? dimOf(heard, this.goal.chord) : [], cents: h.cents, chroma: recent, semi: heard.semi }; }
      if (since > this.window + 420) {
        if (this.later) { this.onset = this.later; this.later = null; this.frames = []; return { type: 'level', level }; }
        this.reset();
        const thin = recent.filter((v) => v > 0.25).length < 2, far = !thin && !r.ok && this.capo ? this.capo.judge(this.goal.chord, (fret) => as(fret).ok) : '';
        if (far === 'yes') return { type: 'verdict', ...as(this.capo.at), cents: h.cents, chroma: heard.chroma, semi: heard.semi, capo: true };
        const slid = far === 'no' ? this.capo.slipped(this.goal.chord, (fret) => as(fret).ok) : null;
        if (far === 'maybe' || slid) r = { ...r, hint: { kind: 'capo', at: slid } };
        return { type: 'verdict', ...r, hint: thin ? { kind: 'single', silent: quietOf(heard, this.goal.chord) } : r.hint, cents: h.cents, chroma: recent, semi: heard.semi };
      }
      return { type: 'level', level };
    }
  }

  // Is the capo on? It starts out believing the song and changes its mind only on
  // good evidence. That matters because with a capo on fret 2 a C sounds just like a
  // D without one: a neighbouring shape must never pass for the right one.
  class Capo {
    constructor(fret, shapes) { this.fret = fret || 0; this.shapes = shapes; this.on = !!fret; this.sure = this.doubt = this.refused = 0; }
    get at() { return this.on ? this.fret : 0; }
    get other() { return this.on ? 0 : this.fret; }
    set(on) { this.on = on && !!this.fret; this.sure = 3; this.doubt = 0; }
    // Would another shape from this song, played the other way round, sound the same?
    twin(want, shift, shapes = this.shapes) {
      const set = (c, by) => new Set(C.pitchClasses(c).map((p) => (p + by + 12) % 12)), mine = set(want, shift);
      return shapes.some((c) => { if (c.id === want.id) return false; const its = set(c, 0), [few, many] = its.size < mine.size ? [its, mine] : [mine, its]; return [...few].every((p) => many.has(p)); });
    }
    // The right shape with the capo on the wrong fret? Answers that fret, or null.
    slipped(want, fits) {
      if (!this.at) return null;
      for (const f of [1, 2, 3, 4, 5, 6, 7]) if (f !== this.at && fits(f) && !this.twin(want, f - this.at, Object.values(C.CHORDS))) return f;
      return null;
    }
    // fits(fret): is this the wanted shape with a capo there? Answers 'yes', 'no', or
    // 'maybe' when it would be right the other way round. `changed` is set when it
    // has just changed its mind.
    judge(want, fits) {
      this.changed = false;
      if (fits(this.at)) { if (!this.twin(want, this.at - this.other)) this.sure = Math.min(3, this.sure + 1); this.doubt = this.refused = 0; return 'yes'; }
      if (!this.fret || !fits(this.other)) return 'no';
      const twin = this.twin(want, this.other - this.at);
      // Far likelier the neighbouring shape. But if it keeps coming, ask: the capo may have been moved.
      if (twin && this.sure) { this.refused = this.asked === want.id ? this.refused + 1 : 1; this.asked = want.id; return this.refused % 3 ? 'no' : 'maybe'; }
      this.doubt += twin ? 1 : 2;
      if (this.doubt < (this.sure ? 4 : twin ? 3 : 2)) return 'maybe';
      this.on = !this.on; this.sure = twin ? 0 : 1; this.doubt = this.refused = 0; this.changed = true; return 'yes';
    }
  }

  // How much of a sound sits on a chord's own notes, 0 to 1. A strum, 200 ms
  // in, scores 0.52 and up; 97 in 100 sounds of talking score under 0.5. Tells a
  // strum from a voice. It doesn't judge whether the chord is right.
  function share(chroma, chord) {
    const own = new Set(chord.frets.map((f, s) => (f === 'x' ? -1 : (C.OPEN_MIDI[s] + f) % 12))); let on = 0, all = 0;
    chroma.forEach((v, i) => { all += v; if (own.has(i)) on += v; });
    return all ? on / all : 0;
  }

  // Hears each strum as it happens, whatever the chord, so a strumming pattern can
  // be followed stroke by stroke. Feed it the newest samples as often as you like.
  // It returns the times (ms) of any strums since the last call. Down and up sound
  // too alike to tell apart, so it doesn't claim to.
  class Strokes {
    constructor(sr) {
      this.sr = sr; this.n = sr > 64000 ? 2048 : 1024; this.hop = this.n / 2; this.gap = 95;
      const hz = sr / this.n, bands = []; for (let f = 90; f < 6000; f *= 1.2) { const a = Math.max(2, Math.round(f / hz)), b = Math.max(a + 1, Math.round((f * 1.2) / hz)); if (!bands.length || a > bands[bands.length - 1][0]) bands.push([a, b]); }
      this.bands = bands; this.reset();
    }
    reset() { this.at = null; this.prev = this.older = null; this.flux = []; this.top = 0.6; this.loud = [0, 0, 0]; this.lastHit = -1e9; }
    tick(x, t) {
      const step = (this.hop / this.sr) * 1000, back = ((x.length - this.n) / this.sr) * 1000, out = [];
      if (this.at === null || t - this.at > back) this.at = t - Math.min(back, step * 3);
      while (this.at + step <= t) {
        this.at += step; const end = Math.min(x.length, x.length - Math.round(((t - this.at) / 1000) * this.sr)), m = spectrum(x.subarray(end - this.n, end), this.n);
        const now = this.bands.map(([a, b]) => { let s = 0; for (let i = a; i < b; i++) s += m[i]; return s / (b - a); }), peak = Math.max(...now);
        this.top = Math.max(this.top * 0.9985, peak, 0.6); this.loud = [this.loud[1], this.loud[2], peak];
        let f = 0, wide = 0; const log = (q) => Math.log1p((q / this.top) * LIMIT.squash), many = now.length;
        if (this.older) now.forEach((q, i) => { const d = log(q) - log(Math.max(this.prev[i], this.older[i])); if (d > 0) { f += d; if (d > 0.12) wide++; } });
        this.older = this.prev; this.prev = now; this.flux.push(f / many); this.wide = [...(this.wide || []).slice(-2), wide / many];
        if (this.flux.length > 48) this.flux.shift();
        const k = this.flux.length - 2; if (k < 3) continue;                       // look one step behind, to be sure it was the peak
        const c = this.flux[k], calm = [...this.flux].sort((a, b) => a - b)[this.flux.length >> 1], when = this.at - step - (this.n / 2 / this.sr) * 1000;
        if (c >= this.flux[k - 1] && c > this.flux[k + 1] && c > Math.max(LIMIT.least, calm * LIMIT.times) && this.wide[this.wide.length - 2] > LIMIT.wide && Math.max(this.loud[1], this.loud[2]) > this.top * LIMIT.loud && when - this.lastHit > this.gap) { this.lastHit = when; out.push(when); }
      }
      return out;
    }
  }
  const LIMIT = { dim: 0.12, faint: 0.13, least: 0.1, times: 2.4, wide: 0.28, loud: 0.05, squash: 150 }   // tuned on real strumming;

  // Were the strings struck, or was it a knock, a voice, a dish? A pick makes a
  // string's overtones flare up again and stay up. Anything else leaves a chord that
  // is still ringing to fade, or puts its sound between the overtones as well as on them.
  class Struck {
    constructor(sampleRate, size) { this.sr = sampleRate; this.n = size >> 1; this.past = []; this.top = Math.ceil(4400 * this.n / sampleRate); this.clear(); }
    clear() { this.past = []; this.at = -1; }
    feed(x, t) {
      if (t === this.at || x.length < this.n) return; this.at = t;
      this.past.push({ t, mag: Float32Array.from(spectrum(x, this.n).subarray(0, this.top)) });
      while (this.past.length > 2 && this.past[0].t < t - 1300) this.past.shift();
    }
    // How it sounds now against just before it was noticed (since). notes: the midi notes that should have been struck.
    look(since, notes) {
      const span = (this.n / this.sr) * 1000, back = [...this.past].reverse(), before = back.find((p) => p.t <= since - 30), afters = [back[0], back.find((p) => p.t <= this.at - 120)].filter((p) => p && p.t > since + span * 0.8);
      if (!afters.length) return { rise: 9, contrast: 9 };
      const bins = [], hz = this.sr / this.n, mid = (list) => list.sort((a, b) => a - b)[list.length >> 1] || 0;
      for (const m of new Set(notes)) for (let h = 2; h <= 10; h++) { const f = 440 * 2 ** ((m - 69) / 12) * h * Math.sqrt(1 + 0.00012 * h * h); if (f > 250 && f < 4200) bins.push(f / hz); }
      const peak = (mag, k) => { let v = 0; for (let i = Math.floor(k - 1.5); i <= Math.ceil(k + 1.5); i++) v = Math.max(v, mag[i]); return v; };
      const looks = afters.map(({ mag }) => {
        const gaps = [], under = []; for (let k = 300 / hz; k < 4200 / hz; k += 4) { const i = Math.round(k); gaps.push(mag[i]); if (before) under.push(before.mag[i]); }
        const hum = under.length ? mid(under) : 0;                         // a steady hiss was there before the strum too
        return { rise: before ? mid(bins.map((k) => peak(mag, k) / (peak(before.mag, k) + 1e-9))) : 9, contrast: mid(bins.map((k) => peak(mag, k))) / (Math.max(mid(gaps) * 0.2, mid(gaps) - hum) + 1e-12) };
      });
      return { rise: Math.min(...looks.map((l) => l.rise)), contrast: Math.min(...looks.map((l) => l.contrast)) };
    }
    // A strum, not one string or the tail of a slow one: most of the strings jump, each judged by the overtones no other string shares.
    // all: every note of the shape. want: the ones this stroke should reach.
    strum(since, want, all, rise = STRUCK.rise) {
      const before = [...this.past].reverse().find((p) => p.t <= since - 30), after = this.past[this.past.length - 1]; if (!before || !after) return true;
      const hz = this.sr / this.n, mid = (list) => list.sort((a, b) => a - b)[list.length >> 1] || 0, tone = (m, h) => 440 * 2 ** ((m - 69) / 12) * h * Math.sqrt(1 + 0.00012 * h * h);
      const peak = (mag, f) => { const k = f / hz; let v = 0; for (let i = Math.floor(k - 1); i <= Math.ceil(k + 1); i++) v = Math.max(v, mag[i] || 0); return v; };
      const gaps = [], under = []; for (let k = 300 / hz; k < 4200 / hz; k += 4) { gaps.push(after.mag[Math.round(k)]); under.push(before.mag[Math.round(k)]); }
      const floor = Math.max(mid(gaps) * 0.2, mid(gaps) - mid(under)) + 1e-12;
      const strings = [...new Set(want)].map((m) => {
        const own = []; for (let h = 1; h <= 14; h++) { const f = tone(m, h); if (f > 240 && f < 4200 && !all.some((w) => { if (w === m) return false; for (let j = 1; j <= 16; j++) if (Math.abs(tone(w, j) - f) < hz * 2) return true; return false; })) own.push(f); }
        return own.length < 2 ? null : { rise: mid(own.map((f) => peak(after.mag, f) / (peak(before.mag, f) + 1e-9))), loud: mid(own.map((f) => peak(after.mag, f))) / floor };
      }).filter(Boolean), best = Math.max(...strings.map((s) => s.loud));
      return strings.filter((s) => s.rise > rise && s.loud > 4 && s.loud > best * 0.05).length >= Math.max(Math.min(2, strings.length), Math.ceil(strings.length * 0.6));
    }
    // The next stroke of a chord that is still ringing. quick: right after the last one, when the strings are still loud.
    again(since, want, all, quick = false) { return this.hit(since, want, quick ? 0.55 : 0.7) && this.strum(since, want, all, quick ? 0.5 : 1); }
    hit(since, notes, rise = STRUCK.rise) { const l = this.look(since, notes); return l.rise > rise && l.contrast > STRUCK.contrast; }
  }
  const STRUCK = { rise: 0.85, contrast: 5 };

  const alike = (a, b) => { let ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) { ab += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; } return ab / Math.sqrt(aa * bb || 1); };
  // Strings keep their notes while they ring; a voice slides about. True while
  // the last half second or so held steady notes.
  class Ringing {
    constructor(sampleRate) { this.sr = sampleRate; this.n = 8192; this.last = null; this.next = 0; this.until = -1; }
    tick(x, t) {
      if (t < this.next) return t < this.until;
      this.next = t + 100;
      const cut = x.subarray(x.length - this.n); let e = 0; for (const v of cut) e += v * v;
      if (Math.sqrt(e / this.n) < 0.0015) { this.last = null; return t < this.until; }
      const h = hear(cut, this.sr, this.n), was = this.last; this.last = h.semi;
      if (was && h.flat < 0.06 && alike(h.semi, was) > 0.9) this.until = t + 450;
      return t < this.until;
    }
  }

  const api = { Struck, STRUCK, Ringing, judge, closest, blend, Strokes, Capo, share, LIMIT, uncapo, check, checkNote, pitch, tuneAdvice, Ear, average, STRICTNESS: LEVELS, spectrum, semitones, activations, chroma, hear, tuningOffset, LOW, HIGH, NOTE_LO, NOTE_HI };
  root.Listen = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
