// Turns strums whose direction is known into the numbers sweep.js looks at, for train-sweep.py.
//   node tools/sweep-features.js real <folder> <out>            recordings: <name>.f32 (mono) beside <name>.json
//        { sr, notes: [[onset seconds, string 0-5 (0 = low E), midi], ...] }, made from GuitarSet's annotations
//        (https://guitarset.weebly.com, CC BY 4.0; its first characters are the player)
//   node tools/sweep-features.js made <samples> <out> <n> <seed>   strums built from single notes (see tests/guitar-sim.js)
const fs = require('fs'), path = require('path'), Sweep = require('../sweep.js'), Sim = require('../tests/guitar-sim.js'), C = require('../chords.js');
const [, , mode, src, out, count = 1000, seed = 1] = process.argv, rows = [], who = [], push = (f, y, w) => { if (f) { rows.push(Float32Array.from(f)); who.push([y, w]); } };
if (mode === 'real') {
  for (const f of fs.readdirSync(src).filter((n) => n.endsWith('.json')).sort()) {
    const j = JSON.parse(fs.readFileSync(path.join(src, f))), b = fs.readFileSync(path.join(src, f.slice(0, -5) + '.f32')), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), strums = [], r = Sim.rng(rows.length + 1);
    for (const n of [...j.notes].sort((p, q) => p[0] - q[0])) { const l = strums[strums.length - 1]; if (l && n[0] - l[l.length - 1][0] < 0.045 && l.every((q) => q[1] !== n[1])) l.push(n); else strums.push([n]); }
    strums.forEach((q, i) => {
      if (q.length < 3) return; const t0 = q[0][0], end = q[q.length - 1][0], mt = q.reduce((s, n) => s + n[0], 0) / q.length, ms = q.reduce((s, n) => s + n[1], 0) / q.length;
      let a = 0, b2 = 1e-12, c = 1e-12; for (const [t, s] of q) { a += (t - mt) * (s - ms); b2 += (t - mt) ** 2; c += (s - ms) ** 2; }
      const clear = a / Math.sqrt(b2 * c); if (Math.abs(clear) < 0.8 || end - t0 < 0.008 || (strums[i + 1] && strums[i + 1][0][0] - end < 0.03)) return;      // only strums that plainly go one way
      const notes = Array(6).fill(null); for (let k = i; k >= 0 && t0 - strums[k][0][0] < 2.5; k--) for (const n of strums[k]) if (notes[n[1]] === null) notes[n[1]] = Math.round(n[2]);
      if (notes.filter((v) => v !== null).length > 2) push(Sweep.features(x, j.sr, Math.round((t0 + (r() * 2 - 1) * 0.012) * j.sr), notes), clear > 0 ? 1 : 0, f.slice(0, 2));
    });
  }
} else {
  const bank = Sim.loadBank(src), SR = Sim.SR, r = Sim.rng(+seed), ids = Object.keys(C.CHORDS), pick = () => C.CHORDS[ids[Math.floor(r() * ids.length)]];
  const strum = (x, frets, t, down, gap, uneven, less) => {
    let on = [0, 1, 2, 3, 4, 5].filter((s) => frets[s] !== 'x'); if (!down) { on.reverse(); on = on.slice(0, Math.max(3, on.length - less)); } else if (less && on.length > 4 && r() < 0.4) on = on.slice(1);
    for (const s of on) { const y = Sim.note(bank, C.OPEN_MIDI[s] + frets[s], (r() * 2 - 1) * 8), g = (1 - uneven * r()) * (down || s > 2 ? 1 : 0.55 + 0.45 * r()), i0 = Math.round(t * SR); for (let i = 0; i < y.length && i0 + i < x.length; i++) x[i0 + i] += y[i] * g; t += gap * (0.5 + r()); }
  };
  for (let k = 0; k < +count; k++) {
    const c = pick(), x = new Float32Array(Math.round(SR * 1.6)), down = r() < 0.5, gap = 0.003 + 0.03 * r() ** 1.5, old = r();       // slow hands too: up to a sixth of a second for one strum
    if (old < 0.75) { const y = new Float32Array(x.length); strum(y, (old < 0.6 ? c : pick()).frets, 1.2 - Math.min(1.1, 0.2 + r()), r() < 0.5, 0.008, 0.5, 0); const cut = Math.round((1.2 - 0.06 * r()) * SR), damp = r() < 0.6; for (let i = 0; i < x.length; i++) x[i] += y[i] * (damp && i > cut ? Math.exp(-(i - cut) / (SR * 0.02)) : 1) * 0.7; }
    strum(x, c.frets, 1.2, down, gap, 0.6, Math.floor(r() * 4));
    const a = Math.exp((-2 * Math.PI * (60 + 200 * r())) / SR); let px = 0, py = 0, e = 0, brown = 0; for (let i = 0; i < x.length; i++) { const v = a * (py + x[i] - px); px = x[i]; py = v; x[i] = v; }      // a phone's microphone
    if (r() < 0.5) { const lp = Math.exp((-2 * Math.PI * (3000 + 6000 * r())) / SR); let z = 0; for (let i = 0; i < x.length; i++) { z = x[i] + (z - x[i]) * lp; x[i] = z; } }
    for (let i = Math.round(1.2 * SR); i < x.length; i++) e += x[i] ** 2; const hiss = Math.sqrt(e / (0.4 * SR)) * 10 ** (-(14 + 26 * r()) / 20); for (let i = 0; i < x.length; i++) { brown = 0.97 * brown + 0.25 * (r() * 2 - 1); x[i] += hiss * (0.8 * (r() * 2 - 1) + brown); }
    push(Sweep.features(x, SR, Math.round((1.2 + (r() * 2 - 1) * 0.012) * SR), c.frets.map((f, s) => (f === 'x' ? null : C.OPEN_MIDI[s] + f))), down ? 1 : 0, 'made');
  }
}
const w = rows[0].length, all = new Float32Array(rows.length * w); rows.forEach((f, i) => all.set(f, i * w)); fs.writeFileSync(`${out}.f32`, Buffer.from(all.buffer)); fs.writeFileSync(`${out}.json`, JSON.stringify({ w, rows: who })); console.log(rows.length, 'strums');
