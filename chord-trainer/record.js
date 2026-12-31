// Hearing a record: where the beats fall, which chords are sounding, and how
// that lines up with a chord chart. Plain maths on samples, so the tests can run
// it without a browser. Nothing here ever leaves the page.
(function (root) {
  const need = (name, file) => root[name] || (typeof require !== 'undefined' ? require(file) : null);
  const C = need('Chords', './chords.js'), L = need('Listen', './listen.js'), Songs = need('Songs', './songs.js');
  const LO = 28, HI = 96, N = HI - LO + 1;                 // notes looked at, low E of a bass and up
  const KINDS = { maj: [0, 4, 7], min: [0, 3, 7] };
  const TIGHT = 500, BASS = 0.36, JUMP = 1.6, ROOT = 1.5;    // chosen by measuring against recordings with known chords
  const LABELS = [];                                       // 24 plain chords: C..B major, then C..B minor
  for (const kind of ['maj', 'min']) for (let r = 0; r < 12; r++) LABELS.push({ root: r, kind, tones: KINDS[kind].map((i) => (r + i) % 12) });

  // --- sound to features -------------------------------------------------------

  // About 11 kHz is plenty for chords and beats, and four times less work.
  function shrink(x, sr) {
    const k = Math.max(1, Math.round(sr / 11025)); if (k === 1) return { x, sr };
    const half = 8 * k, fir = new Float32Array(half * 2 + 1); let sum = 0;
    for (let i = -half; i <= half; i++) { const a = (Math.PI * i * 0.9) / k; fir[i + half] = (i ? Math.sin(a) / a : 1) * (0.5 + 0.5 * Math.cos((Math.PI * i) / (half + 1))); sum += fir[i + half]; }
    const out = new Float32Array(Math.floor(x.length / k));
    for (let j = 0; j < out.length; j++) { let s = 0; const c = j * k, a = Math.max(-half, -c), b = Math.min(half, x.length - 1 - c); for (let i = a; i <= b; i++) s += x[c + i] * fir[i + half]; out[j] = s / sum; }
    return { x: out, sr: sr / k };
  }

  // How strongly something new starts, 100 times a second.
  function attacks(x, sr) {
    const n = 512, hop = sr / 100, count = Math.max(0, Math.floor((x.length - n) / hop)), hz = sr / n, bands = [];
    for (let f = 60; f < Math.min(5200, sr * 0.41); f *= 1.19) { const a = Math.max(1, Math.round(f / hz)), b = Math.max(a + 1, Math.round((f * 1.19) / hz)); if (!bands.length || a > bands[bands.length - 1][0]) bands.push([a, b]); }
    let top = 0; for (let i = 0; i < x.length; i += 7) top = Math.max(top, Math.abs(x[i]));
    const gain = 300 / (top || 1), env = new Float32Array(count), low = new Float32Array(count); let prev = null;
    for (let i = 0; i < count; i++) {
      const at = Math.round(i * hop), m = L.spectrum(x.subarray(at, at + n), n), now = bands.map(([a, b]) => { let s = 0; for (let q = a; q < b; q++) s += m[q]; return Math.log1p((s / (b - a)) * gain * 0.02); });
      if (prev) for (let b = 0; b < now.length; b++) { const d = Math.max(0, now[b] - prev[b]); env[i] += d; if (b < 5) low[i] += d; }
      prev = now;
    }
    return { env: even(env), low: even(low), fps: 100, lag: n / 2 / sr };
  }
  function even(v) {                                       // take off the slow swell, scale to unit size
    const out = new Float32Array(v.length), w = 40; let s = 0, e = 0;
    for (let i = -w; i < v.length; i++) { if (i + w < v.length) s += v[i + w]; if (i - w - 1 >= 0) s -= v[i - w - 1]; if (i >= 0) { out[i] = Math.max(0, v[i] - s / (2 * w + 1)); e += out[i] * out[i]; } }
    const k = Math.sqrt(e / (v.length || 1)) || 1; return out.map((q) => q / k);
  }

  // Likely tempos, best first. `hint` is the speed a chart claims.
  function tempos(env, fps, hint = 0) {
    const lagOf = (bpm) => (60 * fps) / bpm, max = Math.ceil(lagOf(40)) * 2, ac = new Float64Array(max + 2);
    for (let l = 1; l <= max + 1; l++) { let s = 0; for (let i = l; i < env.length; i++) s += env[i] * env[i - l]; ac[l] = s / Math.max(1, env.length - l); }
    const at = (l) => { const a = Math.floor(l), f = l - a; return a + 1 > max ? 0 : ac[a] * (1 - f) + ac[a + 1] * f; }, list = [];
    for (let bpm = 44; bpm <= 210; bpm *= 1.01) {
      const l = lagOf(bpm), like = hint ? Math.exp(-0.5 * (Math.log2(bpm / hint) / 0.22) ** 2) + 0.05 : Math.exp(-0.5 * (Math.log2(bpm / 105) / 0.75) ** 2);
      list.push({ bpm, v: (at(l) + 0.6 * at(2 * l) + 0.3 * at(l / 2)) * like });
    }
    return list.filter((c, i) => (!i || c.v >= list[i - 1].v) && (i === list.length - 1 || c.v > list[i + 1].v)).sort((a, b) => b.v - a.v).slice(0, 4);
  }

  // Beats: the path that lands on attacks while keeping a steady pulse.
  function beats(env, fps, bpm) {
    const p = (60 * fps) / bpm, n = env.length, score = new Float64Array(n), from = new Int32Array(n).fill(-1), lo = Math.round(p * 0.6), hi = Math.round(p * 1.6), cost = [];
    for (let d = lo; d <= hi; d++) cost[d] = -TIGHT * Math.log(d / p) ** 2;
    const soft = env.map((_, i) => 0.25 * (env[i - 2] || 0) + 0.7 * (env[i - 1] || 0) + env[i] + 0.7 * (env[i + 1] || 0) + 0.25 * (env[i + 2] || 0));
    for (let i = 0; i < n; i++) {
      let best = 0, w = -1;
      for (let d = lo; d <= hi && d <= i; d++) { const v = score[i - d] + cost[d]; if (v > best) { best = v; w = i - d; } }
      score[i] = soft[i] + best; from[i] = w;
    }
    let end = n - 1; for (let i = Math.max(0, n - hi); i < n; i++) if (score[i] > score[end]) end = i;
    const out = []; for (let i = end; i >= 0; i = from[i]) out.push(i);
    out.reverse(); while (out.length && out[0] - p > 0) out.unshift(Math.round(out[0] - p));       // count back to the start
    while (out.length && out[out.length - 1] + p < n) out.push(Math.round(out[out.length - 1] + p));
    return out;
  }

  // How far the record sits from concert pitch, in cents.
  function tuning(x, sr) {
    const n = 4096, dev = [];
    for (let i = 1; i < 60; i++) { const at = Math.floor((i / 60) * (x.length - n)); if (at >= 0) dev.push(...L.semitones(x.subarray(at, at + n), sr, n, 0).dev); }
    return L.tuningOffset(dev);
  }

  // Notes with their overtones, for sorting out what was really played.
  const NOTES = Array.from({ length: N }, (_, k) => { const v = new Float64Array(N); for (let h = 1; h <= 8; h++) { const b = Math.round(k + 12 * Math.log2(h)); if (b < N) v[b] += 0.66 ** (h - 1); } const len = Math.hypot(...v); return v.map((q) => q / len); });
  const GRAM = NOTES.map((a) => NOTES.map((b) => { let s = 0; for (let i = 0; i < N; i++) s += a[i] * b[i]; return s; }));

  // One picture of the harmony per slice of time: treble and bass, 12 notes each.
  function harmony(x, sr, edges, cents) {
    const n = 4096, hop = 512, hz = sr / n, count = Math.max(0, Math.floor((x.length - n) / hop) + 1);
    const span = Array.from({ length: N }, (_, k) => { const f = 440 * 2 ** ((LO + k - 69 + cents / 100) / 12), a = f * 2 ** (-0.45 / 12) / hz, b = f * 2 ** (0.45 / 12) / hz; return [Math.max(1, Math.round(a)), Math.max(Math.round(a), Math.round(b))]; });
    const frames = [];
    for (let i = 0; i < count; i++) { const m = L.spectrum(x.subarray(i * hop, i * hop + n), n), v = new Float32Array(N); for (let k = 0; k < N; k++) { const [a, b] = span[k]; let t = 0; for (let q = a; q <= b && q < m.length; q++) t = Math.max(t, m[q]); v[k] = Math.sqrt(t); } frames.push(v); }
    const mid = (i) => (i * hop + n / 2) / sr, out = [];
    let f = 0;
    for (let e = 0; e + 1 < edges.length; e++) {
      const a = edges[e], b = edges[e + 1]; while (f < count && mid(f) < a) f++;
      const list = []; for (let i = f; i < count && mid(i) < b; i++) list.push(frames[i]);
      if (!list.length) { const c = frames[Math.max(0, Math.min(count - 1, Math.round(((a + b) / 2 * sr - n / 2) / hop)))]; if (c) list.push(c); }
      out.push(notes(list));
    }
    return out;
  }
  // The middle value over a slice ignores drum hits, which come and go.
  function notes(list) {
    const v = new Float64Array(N); if (!list.length) return { treble: new Float64Array(12), bass: new Float64Array(12), loud: 0 };
    for (let k = 0; k < N; k++) { const s = list.map((l) => l[k]).sort((a, b) => a - b); v[k] = s[s.length >> 1]; }
    const loud = Math.max(...v), w = new Float64Array(N);
    for (let k = 0; k < N; k++) {                          // stand out from the neighbours, or don't count
      let m = 0, q = 0, c = 0; for (let j = Math.max(0, k - 9); j <= Math.min(N - 1, k + 9); j++) { m += v[j]; q += v[j] * v[j]; c++; }
      m /= c; const sd = Math.sqrt(Math.max(1e-12, q / c - m * m)); w[k] = Math.max(0, v[k] - m) / (sd + loud * 0.02 + 1e-9);
    }
    const want = NOTES.map((t) => { let s = 0; for (let i = 0; i < N; i++) s += t[i] * w[i]; return s; }), a = new Float64Array(N).fill(0.1);
    for (let r = 0; r < 25; r++) for (let k = 0; k < N; k++) { let d = 0.03; const g = GRAM[k]; for (let j = 0; j < N; j++) d += g[j] * a[j]; a[k] *= want[k] / d; }
    const treble = new Float64Array(12), bass = new Float64Array(12);
    for (let k = 0; k < N; k++) { const m = LO + k, hi = m < 48 ? Math.max(0, (m - 40) / 8) : m > 80 ? Math.max(0, (92 - m) / 12) : 1, lo = m < 50 ? 1 : Math.max(0, (58 - m) / 8); treble[m % 12] += a[k] * hi; bass[m % 12] += a[k] * lo; }
    const unit = (c) => { const len = Math.hypot(...c); return len ? c.map((q) => q / len) : c; };
    return { treble: unit(treble), bass: unit(bass), loud };
  }

  // How well each of the 24 plain chords explains a slice, as chances that add to 1.
  function chances(h, home = null) {
    const s = LABELS.map((l, i) => {
      let hit = 0; for (const t of l.tones) hit += h.treble[t];
      return hit / Math.sqrt(3) + BASS * h.bass[l.root] + 0.1 * h.bass[(l.root + 7) % 12] + (home ? home[i] : 0);
    });
    const top = Math.max(...s), p = s.map((v) => Math.exp((v - top) * 13)), sum = p.reduce((a, b) => a + b, 0);
    return p.map((v) => v / sum);
  }

  // The seven chords of a key are likelier than the other seventeen.
  function keyOf(table) {
    const sum = new Float64Array(24); for (const p of table) for (let i = 0; i < 24; i++) sum[i] += p[i];
    let best = null;
    for (let k = 0; k < 12; k++) {
      const weigh = { [k]: 1, [(k + 5) % 12]: 0.9, [(k + 7) % 12]: 0.9, [12 + ((k + 9) % 12)]: 0.9, [12 + ((k + 2) % 12)]: 0.7, [12 + ((k + 4) % 12)]: 0.6, [(k + 10) % 12]: 0.35 };
      let v = 0; for (const i in weigh) v += sum[i] * weigh[i];
      if (!best || v > best.v) best = { v, key: k, weigh };
    }
    return best;
  }

  // Steadiest run of chords, one per slice.
  function follow(table, stay = 2.2) {
    const n = table.length; if (!n) return [];
    let score = table[0].map((p) => Math.log(p + 1e-4)); const back = [];
    for (let i = 1; i < n; i++) {
      let top = 0; for (let k = 1; k < 24; k++) if (score[k] > score[top]) top = k;
      const from = new Uint8Array(24), next = new Array(24);
      for (let k = 0; k < 24; k++) { const jump = score[top] - stay; from[k] = score[k] >= jump ? k : top; next[k] = Math.max(score[k], jump) + Math.log(table[i][k] + 1e-4); }
      back.push(from); score = next;
    }
    let k = score.indexOf(Math.max(...score)); const out = [k];
    for (let i = n - 2; i >= 0; i--) out.push((k = back[i][k]));
    return out.reverse();
  }

  // Listen to a whole record. `hint` is the tempo a chart claims, if there is one.
  // `tell` is called with 0..1, and the work pauses there so the page stays alive.
  async function hear(raw, rate, { hint = 0, tell = null } = {}) {
    const rest = async (v) => { if (tell) { tell(v); await new Promise((r) => setTimeout(r, 0)); } };
    let loud = 0; for (let i = 0; i < raw.length; i += 11) loud = Math.max(loud, Math.abs(raw[i])); if (loud < 0.002) return null;
    await rest(0.02);
    const { x, sr } = shrink(raw, rate); await rest(0.15);
    const { env, low, fps, lag } = attacks(x, sr); await rest(0.45);
    const list = tempos(env, fps, hint); if (!list.length) return null;
    const cents = tuning(x, sr), grids = [], twice = !hint && list.slice(2).find((c) => c.bpm > 140 && Math.abs(c.bpm / list[0].bpm - 2) < 0.1);   // a quick song is easily taken for one at half its speed
    for (const { bpm } of [...list.slice(0, 2), ...(twice ? [twice] : [])]) {
      if (grids.some((g) => Math.abs(g.bpm / bpm - 1) < 0.04)) continue;
      const at = beats(env, fps, bpm); if (at.length < 8) continue;
      const times = at.map((i) => i / fps + lag), gaps = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b), felt = 60 / gaps[gaps.length >> 1];
      const strong = at.map((i) => Math.max(low[i - 1] || 0, low[i] || 0, low[i + 1] || 0, low[i + 2] || 0)), hits = at.map((i) => Math.max(env[i - 1] || 0, env[i] || 0, env[i + 1] || 0));
      grids.push({ bpm: felt, times, strong, hits, harmony: harmony(x, sr, times, cents) }); await rest(Math.min(0.99, 0.45 + 0.27 * grids.length));
    }
    if (!grids.length) return null;
    for (const g of grids) {
      const first = g.harmony.map((h) => chances(h)), key = keyOf(first), home = new Float64Array(24).fill(-0.05); for (const i in key.weigh) home[i] = 0.05 * key.weigh[i];
      Object.assign(g, { table: g.harmony.map((h) => chances(h, home)), key: key.key }); g.path = follow(g.table);
    }
    await rest(1);
    return { cents, seconds: raw.length / rate, env, fps, lag, grids };
  }

  // --- lining a chart up with a record -----------------------------------------

  // The plain chord behind any shape: Fmaj7 is heard as F, D7 as D.
  const plain = (id, up = 0) => { return (/m(?!aj)/.test(id) ? 12 : 0) + ((C.rootOf(id) + up) % 12); };

  // Chord wanted on every beat of every bar of a song, section by section.
  function beatsOf(song) {
    const out = [];
    song.sections.forEach((s, si) => s.bars.forEach((bar, bi) => { const list = bar.split(' '); for (let q = 0; q < song.beats; q++) out.push({ section: si, bar: bi, beat: q, chord: list[Songs.segAt(q / song.beats, list.length, song.beats)], first: !bi && !q, last: bi === s.bars.length - 1 && q === song.beats - 1 }); }));
    return out;
  }

  // Find the path through the chart that best explains the record. Sections may
  // come in any order and any number of times, and an intro or solo that isn't on
  // the chart is left blank. Tries the chart in every key, which gives the capo.
  function match(song, heard) {
    const want = beatsOf(song), S = want.length, FREE = Math.log(0.07); let best = null;
    const grids = heard.grids.flatMap((g) => {
      const mean = g.strong.reduce((a, b) => a + b, 0) / g.strong.length || 1, kick = g.strong.map((v) => Math.min(2.5, v / mean)), low = g.harmony.map((h) => h.bass), list = [{ times: g.times, table: g.table, strong: kick, low }], join = (a, b) => (b ? a.map((v, i) => Math.sqrt(v * b[i])) : a), scale = (p) => { const t = p.reduce((x, y) => x + y, 0) || 1; return p.map((v) => v / t); };
      if (g.bpm / song.bpm > 1.4) for (const o of [0, 1]) list.push({ times: g.times.filter((_, i) => i % 2 === o), strong: kick.filter((_, i) => i % 2 === o), low: low.filter((_, i) => i % 2 === o), table: g.table.filter((_, i) => i % 2 === o).map((p, i) => scale(join(p, g.table[i * 2 + o + 1]))) });
      if (g.bpm / song.bpm < 0.7) list.push({ times: g.times.flatMap((t, i) => (i + 1 < g.times.length ? [t, (t + g.times[i + 1]) / 2] : [t])), strong: kick.flatMap((v) => [v, 0.4]), low: low.flatMap((v) => [v, v]), table: g.table.flatMap((p) => [p, p]) });
      return list;
    });
    for (const grid of grids) {
      const n = grid.table.length; if (n < song.beats * 2) continue;
      const bpm = (60 * (grid.times.length - 1)) / (grid.times[grid.times.length - 1] - grid.times[0]), off = Math.abs(Math.log2(bpm / song.bpm)), logs = grid.table.map((p) => p.map((v) => Math.log(v + 0.004))), kick = grid.strong, down = (i) => 0.5 * (kick[i] - 1);
      for (let up = 0; up < 12; up++) {
        const lab = want.map((w) => plain(w.chord, up)), back = [];
        let v = want.map((w, s) => logs[0][lab[s]] - (w.beat ? 1 : 0)), free = FREE;
        for (let i = 1; i < n; i++) {
          const from = new Int16Array(S + 1), next = new Float64Array(S); let end = -1e9, endAt = 0, bar = -1e9, barAt = 0, any = -1e9, anyAt = 0;
          for (let s = 0; s < S; s++) { if (want[s].last && v[s] > end) { end = v[s]; endAt = s; } if (want[s].beat === song.beats - 1 && v[s] > bar) { bar = v[s]; barAt = s; } if (v[s] > any) { any = v[s]; anyAt = s; } }
          for (let s = 0; s < S; s++) {
            let b = -1e9, f = 0; const go = (val, at) => { if (val > b) { b = val; f = at; } }, w = want[s];
            if (!w.first) go(v[s - 1], s - 1);
            if (w.first) { go(end - 0.7, endAt); go(bar - 5 * JUMP, barAt); go(free - 2, S); }
            else if (!w.beat) { go(bar - 7 * JUMP, barAt); go(free - 5 * JUMP, S); }
            go(v[s] - 7 * JUMP, s); if (s > 1 && want[s].bar === want[s - 2].bar && want[s].section === want[s - 2].section) go(v[s - 2] - 7 * JUMP, s - 2);   // a beat too many, or one missed
            next[s] = b + logs[i][lab[s]] + (w.beat ? 0 : down(i) + ROOT * (grid.low[i][lab[s] % 12] - 0.4)); from[s] = f;
          }
          const stay = free, leave = Math.max(bar - 4, any - 9); from[S] = stay >= leave ? S : bar - 4 >= any - 9 ? barAt : anyAt; free = Math.max(stay, leave) + FREE;
          back.push(from); v = next;
        }
        let k = v.indexOf(Math.max(...v)); let total = v[k]; if (free > total) { k = S; total = free; }
        const worth = total / n - 0.35 * off;
        if (best && worth <= best.worth) continue;
        const path = [k]; for (let i = n - 2; i >= 0; i--) path.push((k = back[i][k])); path.reverse();
        best = { worth, up, path, grid, bpm, lab };
      }
    }
    if (!best) return null;
    // What came of it: where each bar falls, and how often the record agrees.
    const { path, grid, up, lab, bpm } = best, line = []; let used = 0, right = 0, breaks = 0; const votes = want.map(() => null);
    path.forEach((s, i) => {
      const was = i ? path[i - 1] : S;
      if (was !== S && s !== was + 1 && !(s !== S && want[was].last && want[s].first)) breaks++;
      if (s === S) return; const w = want[s], p = grid.table[i]; used++;
      if (p[lab[s]] >= 0.8 * Math.max(...p)) right++;
      const v = (votes[s] = votes[s] || new Float64Array(24)); for (let c = 0; c < 24; c++) v[c] += Math.log(p[c] + 0.01);
      if (!w.beat || !line.length || line[line.length - 1].section !== w.section || line[line.length - 1].bar !== w.bar) line.push({ at: grid.times[i], section: w.section, bar: w.bar, from: w.beat, beats: [] });
      line[line.length - 1].beats.push(grid.times[i]);
    });
    // Bars where the record keeps saying something else.
    const doubts = [], per = song.beats;
    for (let b = 0; b < S; b += per) for (const chord of new Set(want.slice(b, b + per).map((w) => w.chord))) {
      const sum = new Float64Array(24); let c = 0; for (let s = b; s < b + per; s++) if (want[s].chord === chord && votes[s]) { c++; votes[s].forEach((v, i) => (sum[i] += v)); }
      if (!c) continue; let top = 0; sum.forEach((v, i) => { if (v > sum[top]) top = i; });
      const seen = line.filter((l) => l.section === want[b].section && l.bar === want[b].bar).length, mine = sum[plain(chord, up)];
      if (sum[top] - mine > 1.6 * c * seen) doubts.push({ section: want[b].section, bar: want[b].bar, chord, heard: top, seen });
    }
    line.forEach((l) => (l.end = l.beats[l.beats.length - 1] + 60 / bpm));
    return { up, bpm, line, covered: used / path.length, agree: used ? right / used : 0, breaks: (breaks * song.beats) / path.length, worth: best.worth, doubts };
  }

  // --- writing a chart from the record alone -------------------------------------

  // How hard each shape is for a beginner. Lower is friendlier.
  const EASE = { Em: 0.5, Am: 0.9, E: 0.9, A: 1, D: 1, C: 1.2, G: 1.3, Dm: 1.5, Fmaj7: 2, B7: 2.6, F: 4.5, Bm: 4.5, 'F#m': 5, Gm: 6, Bb: 6, B: 6 };
  const SHAPE = new Map();                                  // plain chord number -> the easiest shape that makes it
  for (const id in EASE) { const k = plain(id); if (!SHAPE.has(k) || EASE[id] < EASE[SHAPE.get(k)]) SHAPE.set(k, id); }
  const shapeOf = (label, capo) => SHAPE.get((label >= 12 ? 12 : 0) + (((label % 12) - capo + 12) % 12));

  // The bars a run of beats falls into, in fours or threes, and how much of the record they explain.
  function barsOf(g) {
    const n = g.table.length, logs = g.table.map((p) => p.map((v) => Math.log(v + 0.004))), mean = g.strong.reduce((a, b) => a + b, 0) / g.strong.length || 1;
    const over = (a, b) => { const t = new Float64Array(24); for (let i = a; i < b; i++) for (let c = 0; c < 24; c++) t[c] += logs[i][c]; let k = 0; t.forEach((v, c) => { if (v > t[k]) k = c; }); return { c: k, v: t[k] }; };
    let best = null;
    for (const per of [4, 3]) for (let phase = 0; phase < per; phase++) {
      const bars = []; let total = 0, count = 0;
      for (let i = phase; i + per <= n; i += per) {
        const one = over(i, i + per), a = over(i, i + (per >> 1)), b = over(i + (per >> 1), i + per), split = per === 4 && a.c !== b.c && a.v + b.v - 3 > one.v;
        const list = split ? [a.c, b.c] : [one.c]; total += (split ? a.v + b.v - 3 : one.v) - 1.2 + 0.5 * (g.strong[i] / mean - 1) + 1.2 * (g.harmony[i].bass[list[0] % 12] - 0.4); count += per; bars.push(list);
      }
      if (bars.length < 4) continue;
      const worth = total / count; if (!best || worth > best.worth) best = { worth, per, phase, bars };
    }
    if (!best) return null;
    let right = 0, all = 0; best.bars.forEach((list, b) => { for (let q = 0; q < best.per; q++) { const p = g.table[best.phase + b * best.per + q]; all++; if (p[list[Songs.segAt(q / best.per, list.length, best.per)]] >= 0.8 * Math.max(...p)) right++; } });
    return { ...best, g, right: right / all };
  }
  function chart(heard, { known = [] } = {}) {
    const slow = barsOf(heard.grids[0]), twice = heard.grids.find((q) => Math.abs(q.bpm / heard.grids[0].bpm - 2) < 0.1), fast = twice && barsOf(twice), best = fast && (!slow || fast.right > slow.right + 0.05) ? fast : slow;
    if (!best) return null;
    const { per, g } = best, n = g.table.length; let { bars } = best, { bpm } = g;
    // A very quick four is written at half speed, two of its bars to one: the same strums, counted at a pace a hand can follow.
    if (bpm > 145 && per === 4) {
      const first = (o) => { let s = 0; for (let i = best.phase + o * 4; i < n; i += 8) s += g.strong[i]; return s / Math.max(1, Math.floor((n - best.phase - o * 4) / 8)); }, o = first(1) > first(0) * 1.08 ? 1 : 0, out = [];
      for (let i = o; i + 1 < bars.length; i += 2) { const a = bars[i][0], b = bars[i + 1][0]; out.push(a === b ? [a] : [a, b]); }
      if (out.length >= 4) { bars = out; bpm /= 2; }
    }

    // Find the loop: cut the song into equal blocks and see which block length
    // needs the fewest different blocks to tell the whole story.
    const same = (x, y) => (x.join() === y.join() ? 1 : x.some((c) => y.includes(c)) ? 0.5 : 0), like = (p, q) => p.reduce((t, x, i) => t + (q[i] ? same(x, q[i]) : 0), 0) / p.length;
    let cut = null;
    for (const len of [4, 8, 12, 16]) for (let from = 0; from < Math.min(len, 8); from++) {
      if (bars.length - from < len * 2) continue;
      const kinds = []; let cost = from * 1.3, blocks = 0;
      for (let i = from; i < bars.length; i += len) {
        const b = bars.slice(i, i + len); let hit = kinds.find((k) => like(b, k.list[0]) >= 0.75) || null;
        if (!hit) { hit = { list: [], n: 0 }; kinds.push(hit); cost += b.length * 1.25 + 1; }
        else cost += (1 - like(b, hit.list[0])) * b.length * 1.2 + 0.5;
        hit.list.push(b); hit.n += b.length; blocks++;
      }
      if (!cut || cost < cut.cost) cut = { cost, len, kinds: kinds.filter((k) => k.list.some((b) => b.length === len)) };
    }
    if (!cut) cut = { len: Math.min(16, bars.length), kinds: [{ list: [bars.slice(0, 16)], n: 1 }] };
    // Every time a part comes round it gets a vote, so one slip doesn't stick.
    let parts = cut.kinds.sort((a, b) => b.n - a.n).slice(0, 4).map((k) => Array.from({ length: cut.len }, (_, i) => { const t = {}; for (const b of k.list) if (b[i]) { const key = b[i].join(); t[key] = (t[key] || 0) + 1; } return Object.entries(t).sort((x, y) => y[1] - x[1])[0][0].split(',').map(Number); }));
    parts = parts.map((p) => { for (const l of [2, 4, 8]) if (p.length > l && p.length % l === 0 && p.every((b, i) => b.join() === p[i % l].join())) return p.slice(0, Math.max(l, 4)); return p; });
    if (parts.length > 1 && cut.kinds[parts.length - 1].n < bars.length * 0.12) parts = parts.filter((_, i) => !i || cut.kinds[i].n >= bars.length * 0.12);

    // Pick the capo that gives the friendliest shapes.
    const use = {}; parts.forEach((p) => p.forEach((b) => b.forEach((c) => (use[c] = (use[c] || 0) + 1 / b.length)))); let pick = null;
    for (let capo = 0; capo <= 7; capo++) {
      let cost = capo * 0.12 * Object.keys(use).length, lost = 0;
      for (const c in use) { const id = shapeOf(+c, capo); if (!id) { lost += use[c]; cost += 9; } else cost += known.includes(id) ? EASE[id] * 0.4 : EASE[id]; }
      if (!pick || cost < pick.cost) pick = { cost, capo, lost };
    }
    const all = Object.values(use).reduce((a, b) => a + b, 0); if (pick.lost > all * 0.2) return null;
    const near = (c) => shapeOf(c, pick.capo) || shapeOf(c < 12 ? 12 + ((c + 9) % 12) : (c + 3) % 12, pick.capo) || shapeOf(c < 12 ? c + 12 : c - 12, pick.capo) || shapeOf(+Object.keys(use).sort((a, b) => use[b] - use[a])[0], pick.capo);   // relative, parallel, or home
    const sections = parts.map((p, i) => ({ name: parts.length > 1 ? `Part ${'ABCD'[i]}` : 'All the way through', bars: p.map((b) => { const l = b.map(near); return l.length > 1 && l[0] !== l[1] ? l.join(' ') : l[0]; }) }));
    return { bpm: Math.round(bpm), beats: per, capo: pick.capo, sections };
  }

  // The same chart moved so that it sounds in the record's key: by capo if that
  // is comfortable, by new shapes if it isn't.
  function refit(song, up, known = []) {
    if (up === song.capo) return song;
    if (up <= 5) return { ...song, capo: up };
    const ids = [...new Set(song.sections.flatMap((s) => s.bars).flatMap((b) => b.split(' ')))]; let pick = null;
    for (let capo = 0; capo <= 5; capo++) {
      const to = {}; let cost = capo * 0.5; for (const id of ids) { to[id] = shapeOf(plain(id, up), capo); cost += to[id] ? EASE[to[id]] * (known.includes(to[id]) ? 0.4 : 1) : 99; }
      if (!pick || cost < pick.cost) pick = { cost, capo, to };
    }
    if (pick.cost > 90) return { ...song, capo: up <= 7 ? up : 0 };
    return { ...song, capo: pick.capo, sections: song.sections.map((s) => ({ ...s, bars: s.bars.map((b) => b.split(' ').map((id) => pick.to[id]).join(' ')) })) };
  }

  // How hard a chart's hardest shape is.
  const effort = (song, known = []) => Math.max(...song.sections.flatMap((s) => s.bars).flatMap((b) => b.split(' ')).map((id) => (EASE[id] || 3) * (known.includes(id) ? 0.4 : 1)));

  // Is this a tune at all? Hiss and talking never settle on a chord, and a hum
  // never leaves one. (Measured: talking and hiss 0.47, real guitar 0.62 and up.)
  function musical(h) {
    const g = h.grids[0], sure = g.table.map((p) => Math.max(...p)).sort((a, b) => a - b)[g.table.length >> 1]; let moves = 0;
    g.path.forEach((c, i) => { if (i && c !== g.path[i - 1]) moves++; });
    return sure > 0.55 && moves > g.path.length * 0.02;
  }

  // Everything the page wants to know about a record: does the chart fit it, and
  // what chart would the record itself suggest?
  async function study(raw, rate, { song = null, known = [], tell = null } = {}) {
    let h = await hear(raw, rate, { hint: song ? song.bpm : 0, tell }); if (!h || !musical(h)) return null;
    let made = chart(h, { known }), fit = made && match(made, h), own = song ? match(song, h) : null;
    const good = (o) => !!o && (!fit || o.worth > fit.worth - 0.45) && o.agree * o.covered > 0.5 && o.breaks < 0.25; let fits = good(own);
    // A chart can have the right chords and the wrong speed. Where the record's own beat
    // says something else, listen again without the chart's word for it.
    const free = song ? tempos(h.env, h.fps)[0] : null, off = free && own ? Math.abs(Math.log2(free.bpm / own.bpm)) : 0;
    if (song && (!fits || Math.abs(off - Math.round(off)) > 0.09)) {
      h = (await hear(raw, rate, { tell })) || h; const made2 = chart(h, { known }), fit2 = made2 && match(made2, h);
      let again = null; for (const g of h.grids) { const o = match({ ...song, bpm: g.bpm }, h); if (o && (!again || o.worth > again.worth)) again = o; }
      const kept = own; if (!fits || (fit2 && fit2.worth > fit.worth)) { made = made2; fit = fit2; }
      if (good(again) && (!fits || again.worth > kept.worth + 0.05)) { own = again; fits = true; } else fits = good(kept);
    }
    return { seconds: h.seconds, cents: h.cents, own, made: made && { ...made, capo: fit.up <= 7 ? fit.up : made.capo }, fit, fits };
  }

  root.Record = { hear, shrink, attacks, tempos, beats, tuning, harmony, chances, follow, keyOf, match, chart, refit, effort, study, shapeOf, plain, LABELS };
  if (typeof module !== 'undefined') module.exports = root.Record;
})(typeof globalThis !== 'undefined' ? globalThis : this);
