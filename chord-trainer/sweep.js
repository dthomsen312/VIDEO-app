// Which way did a strum go? Down meets the thick strings first, up the thin ones.
// The strings of the chord on show are followed one by one, by overtones no other
// string shares, and a small set of decision trees weighs when each came alive.
// The trees were grown on real strumming with known directions (tools/train-sweep.py).
(function (root) {
  const PAD = 4096, STEPS = 50, BACK = 0.075, HOP = 0.00435, BANDS = [];
  for (let i = 0; i < 27; i++) BANDS.push(80 * 2 ** (i / 4));
  const tone = (f, h) => f * h * Math.sqrt(1 + 0.00012 * h * h), mid = (a) => { const s = [...a].sort((p, q) => p - q), n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  let cos = null, sin = null; const re = new Float64Array(PAD), im = new Float64Array(PAD), hann = {};
  // Magnitudes of a short stretch, finely spaced.
  function look(x, at, n) {
    if (!cos) { cos = new Float64Array(PAD / 2); sin = new Float64Array(PAD / 2); for (let i = 0; i < PAD / 2; i++) { cos[i] = Math.cos((2 * Math.PI * i) / PAD); sin[i] = Math.sin((2 * Math.PI * i) / PAD); } }
    const w = hann[n] || (hann[n] = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1))));
    re.fill(0); im.fill(0); const from = at - (n >> 1);
    for (let i = 0, j = 0; i < PAD; i++) {                                    // in bit-reversed order
      if (i < n) re[j] = (x[from + i] || 0) * w[i];
      let b = PAD >> 1; while (j & b) { j ^= b; b >>= 1; } j |= b;
    }
    for (let len = 2; len <= PAD; len <<= 1) { const h = len >> 1, s = PAD / len;
      for (let i = 0; i < PAD; i += len) for (let k = 0; k < h; k++) { const c = cos[k * s], d = sin[k * s], p = i + k, q = p + h, a = re[q] * c + im[q] * d, b = im[q] * c - re[q] * d; re[q] = re[p] - a; im[q] = im[p] - b; re[p] += a; im[p] += b; } }
    const out = new Float32Array(PAD / 2); for (let i = 0; i < out.length; i++) out[i] = Math.hypot(re[i], im[i]) / n; return out;
  }
  // Each string's own overtones, and the bins to compare them with.
  function owners(notes, hz, near, top = 5200) {
    const f = notes.map((m) => (m === null ? 0 : 440 * 2 ** ((m - 69) / 12))), all = [];
    f.forEach((g, s) => { if (g) for (let k = 1; k < 45 && tone(g, k) < top + 200; k++) all.push([s, tone(g, k)]); });
    return f.map((g, s) => { const own = []; if (g) for (let h = 1; h < 26; h++) { const p = tone(g, h); if (p > top) break; if (!all.some(([o, q]) => o !== s && Math.abs(q - p) < near)) own.push(Math.round(p / hz)); } return own; });
  }
  // The numbers the trees look at. x: sound, at: where the strum was noticed (samples), notes: midi of each string, thick to thin, null if it is left out.
  function features(x, sr, at, notes) {
    const big = sr > 64000 ? 2 : 1, hz = sr / PAD, hop = Math.round(HOP * sr), t0 = Math.round(at - BACK * sr); if (t0 - 1024 * big < 0 || t0 + STEPS * hop + 1024 * big > x.length) return null;
    const A = [], D = []; for (let i = 0; i < STEPS; i++) { A.push(look(x, t0 + i * hop, 1024 * big)); D.push(look(x, t0 + i * hop, 2048 * big)); }
    const B = A.map((m) => BANDS.slice(0, 26).map((a, b) => { const lo = Math.ceil(a / hz), hi = Math.max(lo + 1, Math.floor(BANDS[b + 1] / hz) + 1); let e = 0; for (let i = lo; i < hi; i++) e += m[i] * m[i]; return Math.log(e + 1e-13); }));
    let top = -99; for (let i = 12; i < STEPS; i++) top = Math.max(top, ...B[i]);
    B.forEach((r) => r.forEach((v, b) => { r[b] = Math.max(v - top, -11); }));
    // line everything up on the first pick stroke
    const flux = B.map((r, i) => (i < 2 ? 0 : r.reduce((n, v, b) => n + Math.max(0, v - Math.max(B[i - 1][b], B[i - 2][b])), 0))); let most = 0; for (let i = 11; i < 30; i++) most = Math.max(most, flux[i]);
    let a = 11; while (a < 29 && flux[a] < most * 0.5) a++; while (a < 29 && flux[a + 1] > flux[a]) a++;
    const used = notes.map((m, s) => (m === null ? -1 : s)).filter((s) => s >= 0), rank = [used[0], used[1], used[used.length >> 1], used[used.length - 2], used[used.length - 1]], out = [];
    for (const [M, near] of [[A, 48], [D, 26]]) {
      const own = owners(notes, hz, near), gain = [], rise = [];
      own.forEach((bins, s) => {
        const c = M.map((m) => bins.reduce((n, k) => { const side = []; for (let i = Math.round(90 / hz); i < Math.round(190 / hz); i++) { if (k - i > 0) side.push(m[k - i]); side.push(m[k + i]); } return n + Math.max(0, Math.max(m[k - 1] || 0, m[k], m[k + 1]) - mid(side)); }, 0));
        const base = mid(c.slice(Math.max(0, a - 9), a - 2)), up = c.map((v) => Math.max(0, v - base)); let t = 1e-9, l = 1e-9; for (let i = a - 2; i < Math.min(STEPS, a + 24); i++) { t = Math.max(t, up[i]); l = Math.max(l, c[i]); }
        gain[s] = bins.length ? t : NaN; gain[s + 6] = bins.length ? t / l : NaN; rise[s] = up.map((v) => v / t);
      });
      const best = Math.max(...gain.slice(0, 6).map((g) => g || 0));
      for (const lv of [0.35, 0.5, 0.7, 0.95]) {                              // string by string: how much later is each one than the one below it?
        let W = 1e-9, P = 0, T = 0; const pts = used.filter((s) => own[s].length).map((s) => { let k = a - 2; while (k < Math.min(STEPS - 1, a + 23) && rise[s][k] < lv) k++; const w = Math.min(0.3, gain[s] / best); W += w; P += w * s; T += w * k; return [s, k, w]; });
        P /= W; T /= W; let u = 0, d = 1e-3; pts.forEach(([s, k, w]) => { u += w * (s - P) * (k - T); d += w * (s - P) ** 2; }); out.push(u / d);
      }
      for (const s of rank) { out.push(Math.log((gain[s] || NaN) / best), gain[s + 6]); for (let i = a - 1; i < a + 22; i += 2) out.push(own[s].length && i < STEPS ? rise[s][i] : NaN); }
    }
    for (let i = a - 3; i < a + 21; i += 2) for (let b = 0; b < 26; b++) out.push(i < STEPS ? B[i][b] : NaN, i + 1 < STEPS ? B[i + 1][b] - B[i - 1][b] : NaN);
    return out;
  }
  // 1: surely down. 0: surely up. About a half: can't tell. null: not enough sound around it.
  function down(x, sr, at, notes) {
    const f = features(x, sr, at, notes), m = root.SweepTrees; if (!f || !m) return null;
    let v = m.start; for (const t of m.trees) { let k = 0; while (t[k][0] >= 0) { const q = f[t[k][0]]; k = Number.isNaN(q) ? (t[k][4] ? t[k][2] : t[k][3]) : q <= t[k][1] ? t[k][2] : t[k][3]; } v += t[k][1]; }
    return 1 / (1 + Math.exp(-v));
  }
  root.Sweep = { features, down };
  if (typeof module !== 'undefined') module.exports = root.Sweep;
})(typeof globalThis !== 'undefined' ? globalThis : this);
