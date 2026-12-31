// Builds strummed chords out of recordings of single guitar notes, with the
// things that go wrong in a real room: uneven strums, a thin phone microphone,
// background noise and a guitar that is slightly out of tune.
const fs = require('fs'), path = require('path');
const { OPEN_MIDI } = require('../chords.js');
const SR = 48000, N = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The small set of recordings kept in the repo.
function loadFixture() {
  const b = fs.readFileSync(path.join(__dirname, 'fixtures', 'guitar-notes.ulaw')), nl = b.indexOf(10), bank = {};
  let at = nl + 1;
  for (const [midi, len] of JSON.parse(b.subarray(0, nl))) {
    const y = new Float32Array(len * 6);
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const u = ~b[at + i] & 0xff, mag = (((u & 15) << 3) + 132) << ((u >> 4) & 7), v = ((u & 128 ? 132 - mag : mag - 132) / 32768) * 0.4;
      for (let k = 0; k < 6; k++) y[i * 6 + k] = prev + ((v - prev) * (k + 1)) / 6;
      prev = v;
    }
    bank[midi] = y; at += len;
  }
  return bank;
}

// A folder of full-quality recordings: { midi: Float32Array }.
function loadBank(dir) {
  const bank = {};
  if (!dir) return loadFixture();
  for (const f of fs.readdirSync(dir)) {
    const m = /^([A-G]s?)(\d)\.f32$/.exec(f);
    if (!m) continue;
    const b = fs.readFileSync(path.join(dir, f));
    let x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
    let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
    let start = 0; while (start < x.length && Math.abs(x[start]) < peak * 0.05) start++;
    x = x.slice(Math.max(0, start - 48));
    let e = 0; const len = Math.min(x.length, SR * 0.5); for (let i = 0; i < len; i++) e += x[i] * x[i];
    const g = 0.1 / Math.sqrt(e / len);
    bank[N.indexOf(m[1]) + 12 * (+m[2] + 1)] = x.map((v) => v * g);
  }
  return bank;
}

function note(bank, midi, cents) {
  let best = null;
  for (const k of Object.keys(bank)) if (best === null || Math.abs(k - midi) < Math.abs(best - midi)) best = +k;
  const src = bank[best], ratio = 2 ** ((midi - best + cents / 100) / 12);
  if (Math.abs(ratio - 1) < 1e-6) return src;
  const out = new Float32Array(Math.floor(src.length / ratio) - 1);
  for (let i = 0; i < out.length; i++) { const p = i * ratio, j = Math.floor(p); out[i] = src[j] + (src[j + 1] - src[j]) * (p - j); }
  return out;
}

// frets: like chords.js, plus 'm' for a string that thuds instead of ringing.
function strum(bank, frets, o = {}) {
  const { seed = 1, seconds = 1.4, lead = 0.3, snr = 30, spread = 0.012, detune = 0, wobble = 6, phone = true, uneven = 0.5 } = o;
  const rand = rng(seed), out = new Float32Array(Math.floor(SR * (seconds + lead)));
  let at = Math.floor(lead * SR);
  (o.up ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]).forEach((s) => {                       // up: thin strings first
    const f = frets[s]; if (f === 'x') return;
    const y = note(bank, OPEN_MIDI[s] + (f === 'm' ? 0 : f), detune + (rand() * 2 - 1) * wobble);
    const g = 1 - uneven * rand();
    for (let i = 0; i < y.length && at + i < out.length; i++) out[at + i] += y[i] * g * (f === 'm' ? 0.5 * Math.exp(-i / 700) : 1);
    at += Math.floor(SR * spread * (0.6 + 0.8 * rand()));
  });
  if (phone) { const a = Math.exp((-2 * Math.PI * 140) / SR); let px = 0, py = 0; for (let i = 0; i < out.length; i++) { const v = a * (py + out[i] - px); px = out[i]; py = v; out[i] = v; } }
  let e = 0; for (let i = Math.floor(lead * SR); i < out.length; i++) e += out[i] ** 2;
  const nz = Math.sqrt(e / (out.length - lead * SR)) * 10 ** (-snr / 20);
  let brown = 0;
  for (let i = 0; i < out.length; i++) { brown = 0.97 * brown + 0.25 * (rand() * 2 - 1); out[i] += nz * (0.8 * (rand() * 2 - 1) + brown); }
  return out;
}
module.exports = { SR, rng, loadBank, strum, note };
