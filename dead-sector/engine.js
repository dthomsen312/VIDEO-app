// Canon CR2 lossless-JPEG codec (ITU T.81 process 14, predictor 1), written to
// behave exactly like the decoder in dcraw/LibRaw, including what it does with
// damaged data. Verified bit-exact against dcraw on a real damaged T6 file.
(function (root) {
  'use strict';

  // Huffman table stored in the Canon EOS Rebel T6 file: DHT counts for code
  // lengths 1..16, then the symbols (difference categories).
  const CANON_COUNTS = [0, 1, 4, 2, 3, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0];
  const CANON_SYMBOLS = [6, 4, 8, 5, 7, 3, 9, 0, 10, 2, 1, 12, 11, 13, 14];
  const BITS = 14;   // sample precision
  const CLRS = 4;    // interleaved components per JPEG row
  const CK = 4096;   // samples between decoder checkpoints

  function buildEncoderTable(counts, symbols) {
    const code = new Uint32Array(17), size = new Uint8Array(17);
    let c = 0, k = 0;
    for (let len = 1; len <= 16; len++) {
      for (let i = 0; i < counts[len - 1]; i++) { code[symbols[k]] = c; size[symbols[k]] = len; c++; k++; }
      c <<= 1;
    }
    return { code, size };
  }

  // Same table as dcraw's make_decoder(): index by the next `max` bits,
  // entry = (length << 8) | symbol; unassigned codes are 0 (length 0).
  function buildDecoderTable(counts, symbols) {
    let max = 16;
    while (max && !counts[max - 1]) max--;
    const huff = new Uint16Array(1 + (1 << max));
    huff[0] = max;
    let h = 1, k = 0;
    for (let len = 1; len <= max; len++) {
      for (let i = 0; i < counts[len - 1]; i++, k++) {
        for (let j = 0; j < 1 << (max - len); j++) if (h <= 1 << max) huff[h++] = (len << 8) | symbols[k];
      }
    }
    return huff;
  }

  const ENC = buildEncoderTable(CANON_COUNTS, CANON_SYMBOLS);
  const DEC = buildDecoderTable(CANON_COUNTS, CANON_SYMBOLS);

  // CR2 slices [count, width, lastWidth] (tag 0xC640). The stream fills slice
  // 0 top to bottom, then slice 1, ... [0, 0, 0] means plain raster order.
  function normSlices(width, slices) {
    return (!slices || !slices[0]) ? [0, 0, width] : slices;
  }
  // stream index <-> raster index
  function rasterOf(i, width, height, slices) {
    const [n, sw, lw] = normSlices(width, slices);
    const per = sw * height;
    const s = n ? Math.min(n, Math.floor(i / per)) : 0;
    const j = i - s * per, w = s < n ? sw : lw;
    return Math.floor(j / w) * width + s * sw + (j % w);
  }
  function streamOf(r, width, height, slices) {
    const [n, sw, lw] = normSlices(width, slices);
    const y = Math.floor(r / width), x = r % width;
    const s = n ? Math.min(n, Math.floor(x / sw)) : 0;
    const w = s < n ? sw : lw;
    return s * sw * height + y * w + (x - s * sw);
  }

  // Encode a Bayer mosaic (Uint16Array, raster order, values < 2^14).
  // Also records decoder checkpoints every CK samples so a damaged stream can
  // be decoded from just before the damage instead of from the start.
  function encode(mosaic, width, height, slices) {
    if (width % CLRS) throw new Error('width must be a multiple of 4');
    const [n, sw, lw] = normSlices(width, slices);
    const wide = width / CLRS, total = width * height;
    let out = new Uint8Array(Math.max(1 << 16, Math.ceil(total * 1.6)));
    let pos = 0, acc = 0, nacc = 0;
    const nck = Math.ceil(total / CK) + 1;
    const ck = { pos: new Uint32Array(nck), used: new Uint8Array(nck), pred: new Int32Array(nck * 8) };
    const vpred = new Int32Array(CLRS).fill(1 << (BITS - 1));
    const prev = new Int32Array(CLRS);
    const code = ENC.code, size = ENC.size;
    let s = 0, w = n ? sw : lw, sx = 0, sy = 0, r = 0; // slice cursor
    let i = 0;
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < wide; col++) {
        for (let c = 0; c < CLRS; c++, i++) {
          if ((i & (CK - 1)) === 0) {
            const k = i / CK; ck.pos[k] = pos; ck.used[k] = nacc;
            for (let q = 0; q < 4; q++) { ck.pred[k * 8 + q] = vpred[q]; ck.pred[k * 8 + 4 + q] = prev[q]; }
          }
          const v = mosaic[r];
          if (++sx === w) { sx = 0; if (++sy === height) { sy = 0; s++; w = s < n ? sw : lw; } r = sy * width + s * sw; } else r++;
          let pred;
          if (col === 0) { pred = vpred[c]; vpred[c] = v; } else pred = prev[c];
          prev[c] = v;
          let diff = v - pred;
          let a = diff < 0 ? -diff : diff, cat = 0;
          while (a) { cat++; a >>= 1; }
          if (diff < 0) diff += (1 << cat) - 1;
          // huffman code (<=10 bits) then cat extra bits (<=14): emit separately
          for (let part = 0; part < 2; part++) {
            const len = part ? cat : size[cat];
            if (!len) continue;
            acc = (acc << len) | (part ? (diff & ((1 << len) - 1)) : code[cat]);
            nacc += len;
            while (nacc >= 8) {
              nacc -= 8;
              const b = (acc >>> nacc) & 0xff;
              if (pos + 2 >= out.length) { const t = new Uint8Array(out.length * 2); t.set(out); out = t; }
              out[pos++] = b;
              if (b === 0xff) out[pos++] = 0x00; // byte stuffing
            }
            acc &= (1 << nacc) - 1;
          }
        }
      }
    }
    if (pos + 4 >= out.length) { const t = new Uint8Array(out.length + 16); t.set(out); out = t; }
    if (nacc) { // pad with 1 bits
      const b = ((acc << (8 - nacc)) | ((1 << (8 - nacc)) - 1)) & 0xff;
      out[pos++] = b;
      if (b === 0xff) out[pos++] = 0x00;
    }
    out[pos++] = 0xff; out[pos++] = 0xd9; // EOI
    return { bytes: out.subarray(0, pos), ck };
  }

  // Decode like dcraw's ljpeg_row()/getbithuff(): sums wrap at 16 bits, a
  // 0xFF followed by a non-zero byte ends input, errors never stop it.
  // out: Uint16Array to write into (keeps its values before `from`).
  // from: checkpoint index to resume at (needs the encoder's ck), default 0.
  function decode(bytes, width, height, slices, out, ck, from) {
    const [n, sw, lw] = normSlices(width, slices);
    const wide = width / CLRS, total = width * height;
    out = out || new Uint16Array(total);
    const huff = DEC, max = huff[0];
    const end = bytes.length;
    let v0 = 1 << (BITS - 1), v1 = v0, v2 = v0, v3 = v0; // vpred
    let p0 = 0, p1 = 0, p2 = 0, p3 = 0;                   // prev
    let pos = 0, bitbuf = 0, vbits = 0, reset = false;
    let i = 0;
    if (ck && from > 0) {
      i = from * CK;
      const P = ck.pred, b = from * 8;
      v0 = P[b]; v1 = P[b + 1]; v2 = P[b + 2]; v3 = P[b + 3];
      p0 = P[b + 4]; p1 = P[b + 5]; p2 = P[b + 6]; p3 = P[b + 7];
      pos = ck.pos[from];
      const used = ck.used[from];
      if (used) {               // part of this byte belongs to earlier samples
        const c = bytes[pos++];
        if (c === 0xff) pos++;  // skip its stuffing byte
        vbits = 8 - used; bitbuf = c & ((1 << vbits) - 1);
      }
    }
    // slice cursor for stream index i
    const per = sw * height;
    let s = n ? Math.min(n, Math.floor(i / per)) : 0;
    let w = s < n ? sw : lw;
    let sy = Math.floor((i - s * per) / w), sx = (i - s * per) % w;
    let r = sy * width + s * sw + sx;
    const startRow = Math.floor(i / width);
    let col = Math.floor((i % width) / CLRS);

    for (let row = startRow; row < height; row++, col = 0) {
      for (; col < wide; col++) {
        for (let c = 0; c < CLRS; c++, i++) {
          // ---- huffman length (peek `max` bits) ----
          let len, diff;
          if (vbits < 0) { len = 0; diff = 0; }
          else {
            while (!reset && vbits < max && pos < end) {
              const ch = bytes[pos++];
              if (ch === 0xff && (pos >= end || bytes[pos++] !== 0)) { reset = true; break; }
              bitbuf = ((bitbuf << 8) | ch) & 0xffffff; vbits += 8;
            }
            const peek = vbits >= max ? (bitbuf >>> (vbits - max)) & ((1 << max) - 1) : (bitbuf << (max - vbits)) & ((1 << max) - 1);
            const e = huff[1 + peek];
            vbits -= e >> 8; len = e & 0xff;
            // ---- extra bits (dcraw: a read after running dry returns 0) ----
            if (len === 16) diff = -32768;
            else if (len === 0) diff = 0;
            else {
              if (vbits < 0) diff = 0;
              else {
                while (!reset && vbits < len && pos < end) {
                  const ch = bytes[pos++];
                  if (ch === 0xff && (pos >= end || bytes[pos++] !== 0)) { reset = true; break; }
                  bitbuf = ((bitbuf << 8) | ch) & 0xffffff; vbits += 8;
                }
                diff = vbits >= len ? (bitbuf >>> (vbits - len)) & ((1 << len) - 1) : (bitbuf << (len - vbits)) & ((1 << len) - 1);
                vbits -= len;
              }
              if ((diff & (1 << (len - 1))) === 0) diff -= (1 << len) - 1;
            }
          }
          // ---- predict ----
          let v;
          if (c === 0) { if (col === 0) { v = v0 + diff; v0 = v; } else v = p0 + diff; v &= 0xffff; p0 = v; }
          else if (c === 1) { if (col === 0) { v = v1 + diff; v1 = v; } else v = p1 + diff; v &= 0xffff; p1 = v; }
          else if (c === 2) { if (col === 0) { v = v2 + diff; v2 = v; } else v = p2 + diff; v &= 0xffff; p2 = v; }
          else { if (col === 0) { v = v3 + diff; v3 = v; } else v = p3 + diff; v &= 0xffff; p3 = v; }
          out[r] = v;
          if (++sx === w) { sx = 0; if (++sy === height) { sy = 0; s++; w = s < n ? sw : lw; } r = sy * width + s * sw; } else r++;
        }
      }
    }
    return out;
  }

  const api = { encode, decode, rasterOf, streamOf, normSlices, CK, BITS, CANON_COUNTS, CANON_SYMBOLS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CR2Codec = api;
})(typeof self !== 'undefined' ? self : this);
// Photo -> fake Canon EOS Rebel T6 raw -> real CR2 compression -> damage ->
// decode exactly like a raw converter does -> image.
(function (root) {
  'use strict';
  const codec = (typeof module !== 'undefined' && module.exports) ? require('./codec.js') : root.CR2Codec;

  // Canon EOS Rebel T6 numbers, measured from a real CR2
  const T6 = {
    rawW: 5344, rawH: 3516,          // full sensor readout
    left: 152, top: 56,              // masked (optical black) borders
    picW: 5184, picH: 3456,          // visible picture
    slice: 1728,                     // CR2 slices: 1728, 1728, 1888
    black: 2048, white: 13584,
    readNoise: 16.9,                 // std of the masked pixels at ISO 1250
    wb: [2.003906, 1.0, 1.615234],   // as-shot R, G, B multipliers
  };

  // The T6's own tone curve, measured pixel by pixel from the same file: for
  // each 8-bit value in the camera's JPEG, the green raw signal as a share of
  // the sensor's range. Red and blue follow it divided by the white balance.
  const T6_CURVE = new Float32Array([0,0.00065,0.00113,0.00171,0.00223,0.00274,0.00321,0.00368,0.00417,0.00468,0.00521,0.00575,0.00631,0.00688,0.00745,0.00803,0.00861,0.0092,0.00979,0.01036,0.01091,0.01144,0.01197,0.01251,0.01307,0.01363,0.0142,0.01477,0.01534,0.01592,0.0165,0.01708,0.01765,0.01822,0.01878,0.01933,0.01988,0.02043,0.02098,0.02153,0.02208,0.02262,0.02314,0.02366,0.02415,0.02461,0.02506,0.02552,0.02602,0.02653,0.02705,0.02757,0.02809,0.02862,0.02916,0.02974,0.03034,0.03095,0.03155,0.03216,0.03277,0.03338,0.03401,0.03464,0.03525,0.03586,0.03648,0.03711,0.03777,0.03844,0.0391,0.03973,0.04033,0.04093,0.04152,0.04214,0.04277,0.04344,0.04413,0.04484,0.04556,0.04629,0.04706,0.04785,0.04868,0.04954,0.05042,0.05132,0.05222,0.05316,0.05412,0.0551,0.05608,0.05704,0.05799,0.05896,0.05992,0.06087,0.0618,0.06271,0.06363,0.06455,0.06547,0.06638,0.0673,0.06824,0.0692,0.07019,0.07116,0.07212,0.0731,0.07412,0.07517,0.07623,0.0773,0.07839,0.07951,0.08064,0.0817,0.0827,0.08361,0.0845,0.08532,0.08613,0.08691,0.08772,0.08853,0.08939,0.09028,0.09122,0.09221,0.09329,0.09445,0.09571,0.09702,0.09838,0.09976,0.1012,0.10267,0.10415,0.10562,0.10706,0.10848,0.1099,0.11134,0.11281,0.11429,0.1158,0.11735,0.11899,0.1207,0.12252,0.12432,0.12609,0.12785,0.12966,0.13152,0.13342,0.13537,0.13739,0.13938,0.14138,0.14336,0.14548,0.14761,0.14977,0.15182,0.15393,0.15615,0.15857,0.16105,0.1635,0.1659,0.16827,0.17067,0.17312,0.17567,0.17841,0.1812,0.18403,0.18672,0.1894,0.19209,0.19499,0.19796,0.20094,0.20374,0.20653,0.20921,0.21198,0.21478,0.21767,0.22058,0.22342,0.22637,0.22935,0.23257,0.23581,0.23916,0.24248,0.24587,0.24925,0.25259,0.25578,0.25887,0.26196,0.26502,0.26816,0.27128,0.27454,0.27788,0.28134,0.28475,0.28826,0.29175,0.29559,0.29967,0.30433,0.30929,0.31457,0.31983,0.32513,0.33042,0.33601,0.34188,0.34791,0.3539,0.35976,0.36563,0.37133,0.37752,0.38438,0.39243,0.4009,0.41031,0.42074,0.433,0.44621,0.46009,0.47426,0.48886,0.50392,0.51907,0.53566,0.55246,0.57054,0.58691,0.60359,0.61865,0.63529,0.65075,0.67324,0.71238,0.76647,0.84336,1]);
  // inverse: raw signal (0..1 in 4096 steps) -> 8-bit picture value
  const RAW_TO_PIC = new Uint8Array(4097);
  for (let i = 0, v = 0; i <= 4096; i++) {
    const f = i / 4096;
    while (v < 255 && T6_CURVE[v + 1] <= f) v++;
    const lo = T6_CURVE[v], hi = v < 255 ? T6_CURVE[v + 1] : 1;
    RAW_TO_PIC[i] = Math.min(255, Math.round(v + (hi > lo ? (f - lo) / (hi - lo) : 0)));
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Colour filter at full-sensor (x, y). The T6 reads out G B / R G.
  // 0 = R, 1 = G, 2 = B
  function cfa(x, y) { return (y & 1) ? ((x & 1) ? 1 : 0) : ((x & 1) ? 2 : 1); }

  // Sensor layout for a w x h picture, scaled from the T6's proportions.
  function geometry(w, h, layout) {
    const even = (v) => Math.max(0, Math.round(v / 2) * 2);
    const left = even(T6.left * w / T6.picW);
    const top = even(T6.top * h / T6.picH);
    const rawW = Math.ceil((left + w + (T6.rawW - T6.left - T6.picW) * w / T6.picW) / 4) * 4;
    const rawH = Math.max(top + h, even(top + h + (T6.rawH - T6.top - T6.picH) * h / T6.picH));
    let slices = [0, 0, rawW];
    if (layout !== 'none') {
      const sw = Math.max(4, Math.round(rawW * T6.slice / T6.rawW / 4) * 4);
      slices = [2, sw, rawW - 2 * sw];
    }
    return { w, h, left, top, rawW, rawH, slices };
  }

  // a million standard normal numbers, made once; each sensor row reads them
  // from its own random starting point
  let NORMALS = null;
  function normals() {
    if (NORMALS) return NORMALS;
    const n = 1 << 20, t = new Float32Array(n), rnd = mulberry32(90210);
    for (let i = 0; i < n; i += 2) {
      let u, v, q;
      do { u = rnd() * 2 - 1; v = rnd() * 2 - 1; q = u * u + v * v; } while (q >= 1 || q === 0);
      const m = Math.sqrt(-2 * Math.log(q) / q);
      t[i] = u * m; t[i + 1] = v * m;
    }
    return (NORMALS = t);
  }

  // ---------- 1. photo -> raw mosaic ----------
  // exposure 1 = the T6's own JPEG rendering; noise 1 = ISO 1250 on a T6.
  function makeMosaic(rgba, g, opts) {
    const o = Object.assign({ exposure: 1, noise: 1, seed: 1 }, opts);
    const range = T6.white - T6.black;
    const rnd = mulberry32(o.seed * 7919 + 17);
    const out = new Uint16Array(g.rawW * g.rawH);
    const scale = [0, 1, 2].map((c) => range * o.exposure / T6.wb[c]);
    const read2 = (T6.readNoise * o.noise) ** 2, shot = 2.0 * o.noise;
    const N = normals(), MASK = N.length - 1;
    for (let y = 0; y < g.rawH; y++) {
      const py = y - g.top, inY = py >= 0 && py < g.h;
      let ni = (rnd() * N.length) | 0;
      for (let x = 0; x < g.rawW; x++) {
        const px = x - g.left;
        let sig = 0;
        if (inY && px >= 0 && px < g.w) {
          const c = cfa(x, y);
          sig = T6_CURVE[rgba[(py * g.w + px) * 4 + c]] * scale[c];
        }
        if (o.noise > 0) sig += N[ni++ & MASK] * Math.sqrt(read2 + shot * sig);
        const v = Math.round(T6.black + sig);
        out[y * g.rawW + x] = v < 0 ? 0 : v > T6.white ? T6.white : v;
      }
    }
    return out;
  }

  // ---------- 2. damage the compressed stream ----------
  // hits: [{ sample, bytes, mode }]; sample = stream position of the damage.
  // mode 'zero': sectors that read back blank (what happened to the real
  // file), 'random': sectors full of junk, 'flip': one flipped bit.
  // Returns the damaged copy and the first damaged byte.
  function damage(bytes, ck, hits, seed) {
    const out = new Uint8Array(bytes);
    const rnd = mulberry32(seed * 104729 + 3);
    const end = bytes.length - 2; // keep the end-of-image marker
    let first = end;
    for (const h of hits) {
      const k = Math.min(ck.pos.length - 2, Math.floor(h.sample / codec.CK));
      const f = (h.sample - k * codec.CK) / codec.CK;
      const base = ck.pos[k] + f * ((ck.pos[k + 1] || end) - ck.pos[k]);
      let at = Math.max(1, Math.min(end - 1, Math.floor(base + (h.exact ? 0 : rnd() * 256))));
      if (h.mode === 'flip') {
        if (out[at - 1] === 0xff) at++;           // don't hit a stuffing byte
        let b = out[at] ^ (1 << Math.floor(rnd() * 8));
        if (b === 0xff) b = 0xfe;                  // never forge a marker
        out[at] = b;
      } else {
        const len = Math.max(1, Math.min(h.bytes, end - at));
        if (h.mode === 'random') {
          for (let i = at; i < at + len; i++) out[i] = out[i - 1] === 0xff ? 0 : Math.floor(rnd() * 256);
          if (out[at + len - 1] === 0xff) out[at + len - 1] = 0xfe;
        } else out.fill(0, at, at + len);
      }
      first = Math.min(first, at);
    }
    return { bytes: out, first };
  }

  // ---------- 3. raw -> picture, like a raw converter ----------
  // look 'black': the converter reads raw words as signed, so values that
  // wrapped below zero render black. 'white': unsigned, so they wrap to huge
  // numbers and clip white (what dcraw does).
  // Pixels whose raw data survived keep the source photo exactly.
  // raw value -> 0..1 per colour, after black level and white balance; 'black' reads
  // values that wrapped below zero as negative, 'white' as huge
  const LEVELS = {};
  function levels(look) {
    if (LEVELS[look]) return LEVELS[look];
    const range = T6.white - T6.black, signed = look === 'black';
    return (LEVELS[look] = [0, 1, 2].map((c) => {
      const t = new Float32Array(65536), k = T6.wb[c] / range;
      for (let v = 0; v < 65536; v++) {
        const raw = signed && v >= 32768 ? v - 65536 : v;
        const f = (raw - T6.black) * k; t[v] = f < 0 ? 0 : f > 1 ? 1 : f;
      }
      return t;
    }));
  }

  function render(decoded, clean, src, g, opts) {
    const o = Object.assign({ look: 'black', keep: 0 }, opts);
    const keep = o.keep;
    const L = levels(o.look);
    const L0 = L[0], L1 = L[1], L2 = L[2];
    const RW = g.rawW, RH = g.rawH, d = decoded;
    const out = new Uint8ClampedArray(src);
    const hit = new Uint8Array(g.w * g.h);
    const rowBad = new Uint8Array(RH);
    for (let y = 0; y < RH; y++) {
      for (let i = y * RW, e = i + RW; i < e; i++) if (d[i] !== clean[i]) { rowBad[y] = 1; break; }
    }
    for (let py = 0; py < g.h; py++) {
      const y = py + g.top;
      const y0 = y > 0 ? y - 1 : y + 1, y1 = y < RH - 1 ? y + 1 : y - 1;
      if (!(rowBad[y] | rowBad[y0] | rowBad[y1])) continue;
      const rN = y0 * RW, rC = y * RW, rS = y1 * RW;
      for (let px = 0; px < g.w; px++) {
        const x = px + g.left;
        const x0 = x > 0 ? x - 1 : x + 1, x1 = x < RW - 1 ? x + 1 : x - 1;
        if (d[rC + x] === clean[rC + x] && d[rC + x0] === clean[rC + x0] && d[rC + x1] === clean[rC + x1] &&
            d[rN + x] === clean[rN + x] && d[rS + x] === clean[rS + x]) continue;
        let r, gg, b;
        if (y & 1) {
          if (x & 1) { // G on an R row
            gg = L1[d[rC + x]]; r = (L0[d[rC + x0]] + L0[d[rC + x1]]) / 2; b = (L2[d[rN + x]] + L2[d[rS + x]]) / 2;
          } else {     // R
            r = L0[d[rC + x]];
            gg = (L1[d[rN + x]] + L1[d[rS + x]] + L1[d[rC + x0]] + L1[d[rC + x1]]) / 4;
            b = (L2[d[rN + x0]] + L2[d[rN + x1]] + L2[d[rS + x0]] + L2[d[rS + x1]]) / 4;
          }
        } else {
          if (x & 1) { // B
            b = L2[d[rC + x]];
            gg = (L1[d[rN + x]] + L1[d[rS + x]] + L1[d[rC + x0]] + L1[d[rC + x1]]) / 4;
            r = (L0[d[rN + x0]] + L0[d[rN + x1]] + L0[d[rS + x0]] + L0[d[rS + x1]]) / 4;
          } else {     // G on a B row
            gg = L1[d[rC + x]]; b = (L2[d[rC + x0]] + L2[d[rC + x1]]) / 2; r = (L0[d[rN + x]] + L0[d[rS + x]]) / 2;
          }
        }
        const p = (py * g.w + px) * 4;
        out[p] = RAW_TO_PIC[(r * 4096) | 0]; out[p + 1] = RAW_TO_PIC[(gg * 4096) | 0]; out[p + 2] = RAW_TO_PIC[(b * 4096) | 0];
        out[p + 3] = 255;
        hit[py * g.w + px] = 1;
      }
    }
    // The four interleaved components of a CR2 row each carry their own error, which
    // shows as vertical pinstripes four (and two) sensor columns apart. Smoothing along
    // the row with [1 2 2 2 1] / 8 cancels exactly those and leaves the horizontal
    // streaks sharp; then the picture's own light and shade go back in (keep).
    const W = g.w, row = new Float32Array(W * 3);
    for (let py = 0; py < g.h; py++) {
      const y = py + g.top;
      if (!(rowBad[y] | rowBad[y > 0 ? y - 1 : y + 1] | rowBad[y < RH - 1 ? y + 1 : y - 1])) continue;
      const o0 = py * W * 4;
      for (let x = 0; x < W; x++) { const q = o0 + x * 4; row[x * 3] = out[q]; row[x * 3 + 1] = out[q + 1]; row[x * 3 + 2] = out[q + 2]; }
      for (let x = 0; x < W; x++) {
        if (!hit[py * W + x]) continue;
        const a = x > 1 ? x - 2 : 2 - x, b2 = x > 0 ? x - 1 : 1, c = x < W - 1 ? x + 1 : W - 2, e = x < W - 2 ? x + 2 : 2 * W - 4 - x;
        const q = o0 + x * 4;
        let R = (row[a * 3] + 2 * (row[b2 * 3] + row[x * 3] + row[c * 3]) + row[e * 3]) / 8;
        let Gc = (row[a * 3 + 1] + 2 * (row[b2 * 3 + 1] + row[x * 3 + 1] + row[c * 3 + 1]) + row[e * 3 + 1]) / 8;
        let B = (row[a * 3 + 2] + 2 * (row[b2 * 3 + 2] + row[x * 3 + 2] + row[c * 3 + 2]) + row[e * 3 + 2]) / 8;
        if (keep > 0) {
          const d = keep * ((0.2126 * src[q] + 0.7152 * src[q + 1] + 0.0722 * src[q + 2]) - (0.2126 * R + 0.7152 * Gc + 0.0722 * B));
          R += d; Gc += d; B += d;
        }
        out[q] = R; out[q + 1] = Gc; out[q + 2] = B;
      }
    }
    return out;
  }

  // ---------- whole pipeline ----------
  // prepare() once per photo (the encode is the slow part); apply() for every
  // change of where and how the damage lands.
  function prepare(rgba, w, h, opts) {
    const o = Object.assign({ layout: 'canon', exposure: 1, noise: 1, seed: 1 }, opts);
    const g = geometry(w, h, o.layout);
    const mosaic = makeMosaic(rgba, g, o);
    const enc = codec.encode(mosaic, g.rawW, g.rawH, g.slices);
    return { g, mosaic, enc, src: rgba };
  }

  function decodeWith(prep, hits, seed) {
    const { g, mosaic, enc } = prep;
    const dmg = damage(enc.bytes, enc.ck, hits, seed);
    // resume decoding at the last checkpoint whose bytes are untouched
    const total = g.rawW * g.rawH;
    let k = enc.ck.pos.length - 1;
    while (k > 0 && (k * codec.CK >= total || enc.ck.pos[k] + 2 > dmg.first)) k--;
    const decoded = new Uint16Array(mosaic);
    codec.decode(dmg.bytes, g.rawW, g.rawH, g.slices, decoded, enc.ck, k);
    return { decoded, first: dmg.first, from: k };
  }
  function apply(prep, hits, opts) {
    const o = Object.assign({ seed: 1, look: 'black' }, opts);
    const r = decodeWith(prep, hits, o.seed);
    return { rgba: render(r.decoded, prep.mosaic, prep.src, prep.g, o), first: r.first, from: r.from, decoded: r.decoded };
  }

  // How coloured the banding is: on every 8th row, the average change of red, green
  // and blue against the photo, read from a sparse grid of sensor quads; the spread
  // between the three, averaged over the rows. Light and shade put back by "keep"
  // change all three alike, so they do not move it.
  function colourScore(decoded, src, g, look) {
    const L = levels(look), RW = g.rawW;
    let tot = 0, rows = 0;
    for (let py = 0; py + 1 < g.h; py += 8) {
      const y = py + g.top;
      let r = 0, gg = 0, b = 0, n = 0;
      // two quads side by side cover all four interleaved components of a row,
      // each of which can carry its own error
      for (let px = 0; px + 3 < g.w; px += 8) {
        const p = (py * g.w + px) * 4;
        for (let q = 0; q < 4; q += 2) {
          const i = y * RW + px + q + g.left;
          r += RAW_TO_PIC[(L[0][decoded[i + RW]] * 4096) | 0] - src[p];
          gg += RAW_TO_PIC[(((L[1][decoded[i]] + L[1][decoded[i + RW + 1]]) / 2) * 4096) | 0] - src[p + 1];
          b += RAW_TO_PIC[(L[2][decoded[i + 1]] * 4096) | 0] - src[p + 2];
          n++;
        }
      }
      if (n) { tot += (Math.max(r, gg, b) - Math.min(r, gg, b)) / n; rows++; }
    }
    return rows ? tot / rows : 0;
  }
  // About half of all damage patterns come out nearly grey. Try up to `tries`
  // patterns (each from its own seed, all fixed by the first) and keep the first
  // colourful one, or the most colourful.
  const LIVELY = 30;
  function pick(prep, o, tries) {
    let best = null;
    for (let t = 0; t < tries; t++) {
      const seed = o.seed + 7919 * t, hits = hitsFor(prep.g, Object.assign({}, o, { seed }));
      const r = decodeWith(prep, hits, seed);
      r.hits = hits; r.seed = seed; r.score = colourScore(r.decoded, prep.src, prep.g, o.look || 'black');
      if (!best || r.score > best.score) best = r;
      if (r.score >= LIVELY) break;
    }
    return best;
  }

  // Breaks spread through the whole file: the first at its very first byte, so
  // nothing survives, the rest evenly spaced with a little randomness.
  function hitsFor(g, o) {
    const total = g.rawW * g.rawH, rnd = mulberry32(o.seed * 31 + 7);
    const hits = [{ sample: 0, bytes: o.bytes, mode: o.mode, exact: true }];
    for (let k = 1; k < o.count; k++) {
      hits.push({ sample: Math.min(total - 1, Math.floor((k + rnd() * 0.8) / o.count * total)), bytes: o.bytes, mode: o.mode });
    }
    return hits;
  }

  // average 2 x 2 blocks: the picture is worked on at twice the size it is
  // shown, so single-pixel sensor stripes blend the way a full camera file does
  function shrink2(rgba, w, h) {
    const W = w >> 1, H = h >> 1, out = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
      let i = (2 * y) * w * 4, j = i + w * 4, q = y * W * 4;
      for (let x = 0; x < W; x++, i += 8, j += 8, q += 4) {
        out[q] = (rgba[i] + rgba[i + 4] + rgba[j] + rgba[j + 4] + 2) >> 2;
        out[q + 1] = (rgba[i + 1] + rgba[i + 5] + rgba[j + 1] + rgba[j + 5] + 2) >> 2;
        out[q + 2] = (rgba[i + 2] + rgba[i + 6] + rgba[j + 2] + rgba[j + 6] + 2) >> 2;
        out[q + 3] = 255;
      }
    }
    return { rgba: out, w: W, h: H };
  }

  // One colour over the whole picture. Each pixel's brightness picks a shade on a
  // ramp from near black through the full colour to a pale tint. Where the damage
  // was coloured, the pixel is lifted or sunk by how close that colour was to the
  // chosen one and made more vivid, so the bands still read as bands.
  const RAMPS = {};
  function ramp(hue) {
    if (RAMPS[hue]) return RAMPS[hue];
    const hsl = (s, l) => {
      const a = s * Math.min(l, 1 - l), k = (n) => (n + hue / 30) % 12;
      return [0, 8, 4].map((n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))));
    };
    const dark = hsl(0.9, 0.035), full = hsl(1, 0.5), pale = hsl(1, 0.94), t = new Float32Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const v = i / 255, [A, B, u] = v < 0.5 ? [dark, full, v / 0.5] : [full, pale, (v - 0.5) / 0.5];
      for (let c = 0; c < 3; c++) t[i * 3 + c] = A[c] + (B[c] - A[c]) * u;
    }
    return (RAMPS[hue] = t);
  }
  function tint(rgba, hue) {
    const T = ramp(hue), ca = Math.cos(hue * Math.PI / 180), sa = Math.sin(hue * Math.PI / 180);
    for (let p = 0; p < rgba.length; p += 4) {
      const R = rgba[p] / 255, G = rgba[p + 1] / 255, B = rgba[p + 2] / 255;
      const mx = R > G ? (R > B ? R : B) : (G > B ? G : B), mn = R < G ? (R < B ? R : B) : (G < B ? G : B);
      let l = 0.2126 * R + 0.7152 * G + 0.0722 * B + 0.55 * ((R - (G + B) / 2) * ca + 0.8660254 * (G - B) * sa);
      l = l < 0 ? 0 : l > 1 ? 1 : l;
      let s = 0.5 + (mx - mn); if (s > 1) s = 1;
      const i = ((l * 255 + 0.5) | 0) * 3;
      rgba[p] = 255 * (l + s * (T[i] - l)); rgba[p + 1] = 255 * (l + s * (T[i + 1] - l)); rgba[p + 2] = 255 * (l + s * (T[i + 2] - l));
    }
    return rgba;
  }

  // stream position of a point in the picture
  function sampleAt(prep, px, py) {
    const g = prep.g;
    const x = Math.max(0, Math.min(g.w - 1, Math.round(px))) + g.left;
    const y = Math.max(0, Math.min(g.h - 1, Math.round(py))) + g.top;
    return codec.streamOf(y * g.rawW + x, g.rawW, g.rawH, g.slices);
  }

  const api = { T6, T6_CURVE, cfa, geometry, makeMosaic, damage, render, prepare, apply, sampleAt, hitsFor, shrink2, tint, mulberry32, decodeWith, colourScore, pick };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CR2Glitch = api;
})(typeof self !== 'undefined' ? self : this);
// Steady damage for video. A real decode of one frame shows where the decoder
// lost its place after each break and by how many samples it slipped. Later
// frames replay that same slip, with the same per-row errors, on their own
// clean data: the picture moves underneath a damage pattern that holds still,
// instead of every frame landing differently.
(function (root) {
  'use strict';
  const codec = (typeof module !== 'undefined' && module.exports) ? require('./codec.js') : root.CR2Codec;

  // stream index -> raster index, for a sensor geometry
  function streamMap(g) {
    const n = g.rawW * g.rawH, map = new Uint32Array(n);
    const [ns, sw, lw] = codec.normSlices(g.rawW, g.slices);
    let j = 0;
    for (let s = 0; s <= ns; s++) {
      const w = s < ns ? sw : lw, x0 = s * sw;
      if (!w) continue;
      for (let y = 0; y < g.rawH; y++) for (let x = 0; x < w; x++) map[j++] = y * g.rawW + x0 + x;
    }
    return map;
  }

  // Learn the slip after each break from a real damaged decode.
  // starts: stream positions of the breaks, ascending. zbytes: bytes lost per break.
  function learn(clean, decoded, g, map, starts, zbytes) {
    const n = map.length, rowLen = g.rawW;
    const S = new Uint16Array(n), D = new Uint16Array(n);
    for (let j = 0; j < n; j++) { S[j] = clean[map[j]]; D[j] = decoded[map[j]]; }
    let first = 0;
    while (first < n && S[first] === D[first]) first++;
    if (first >= n) return null;
    const regions = [];
    let k = 0;
    const WIN = 768;
    for (let b = 0; b < starts.length; b++) {
      // the decoder reaches break b at about original sample starts[b] + k
      const begin = b === 0 ? first : Math.max(first, Math.min(n - 1, starts[b] + k));
      const end = b + 1 < starts.length ? Math.min(n, starts[b + 1] + k) : n;
      if (end <= begin) continue;
      // look for the resync a little past the lost bytes
      const z = zbytes;
      const lo = k - 4 * z - 96, hi = k + z + 96;
      let j0 = begin + Math.min(Math.floor((end - begin) / 3), 512 + 2 * z), best = null, bestBad = Infinity;
      if (j0 + WIN > end) j0 = Math.max(begin, end - WIN);
      const j1 = Math.min(end, j0 + WIN);
      for (let kk = lo; kk <= hi; kk++) {
        let bad = 0, cnt = 0;
        for (let j = j0; j < j1; j++) {
          const o = j - kk;
          if (o < 4 || o >= n || (j % rowLen) < 4 || (o % rowLen) < 4) continue;
          cnt++;
          if (((D[j] - D[j - 4]) & 0xffff) !== ((S[o] - S[o - 4]) & 0xffff)) { if (++bad >= bestBad) break; }
        }
        if (cnt > 32 && bad < bestBad) { bestBad = bad; best = kk; if (!bad) break; }
      }
      const ok = best !== null && bestBad <= (j1 - j0) * 0.08;
      if (ok) k = best;
      regions.push({ start: begin, k: ok ? k : 0, frozen: !ok });
      if (!ok) break; // the decoder never found its place again: the rest holds still
    }
    // per-sample error against the slipped clean data
    const E = new Uint16Array(n - first);
    let r = 0;
    for (let j = first; j < n; j++) {
      while (r + 1 < regions.length && j >= regions[r + 1].start) r++;
      const R = regions[r];
      if (R.frozen) E[j - first] = D[j];
      else { const o = Math.min(n - 1, Math.max(0, j - R.k)); E[j - first] = (D[j] - S[o]) & 0xffff; }
    }
    return { first, regions, E };
  }

  // Decode a later frame with the learned damage: out[raster] for that frame.
  function replay(clean, map, L, out) {
    out.set(clean);
    if (!L) return out;
    const n = map.length, { first, regions, E } = L;
    let r = 0;
    for (let j = first; j < n; j++) {
      while (r + 1 < regions.length && j >= regions[r + 1].start) r++;
      const R = regions[r];
      if (R.frozen) out[map[j]] = E[j - first];
      else { const o = Math.min(n - 1, Math.max(0, j - R.k)); out[map[j]] = (clean[map[o]] + E[j - first]) & 0xffff; }
    }
    return out;
  }

  const api = { streamMap, learn, replay };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CR2Steady = api;
})(typeof self !== 'undefined' ? self : this);
// Message handler: runs in a Web Worker (or on the page as a fallback).
// Photos: 'load' once, then 'apply' for every change of settings.
// Video: 'vframe' jobs, each one frame; the damage is read for real once from a
// key frame and replayed on the others (or read for real on every frame).
(function (root) {
  'use strict';
  const G = root.CR2Glitch, St = root.CR2Steady;

  // rotate an RGBA image by q clockwise quarter turns
  function rotate(img, q) {
    q = ((q % 4) + 4) % 4;
    if (!q) return img;
    const { w, h } = img, src = new Uint32Array(img.rgba.buffer, img.rgba.byteOffset, w * h);
    const W = q % 2 ? h : w, H = q % 2 ? w : h;
    const out = new Uint8ClampedArray(w * h * 4), dst = new Uint32Array(out.buffer);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = src[y * w + x];
      if (q === 1) dst[x * W + (h - 1 - y)] = v;
      else if (q === 2) dst[(h - 1 - y) * W + (w - 1 - x)] = v;
      else dst[(w - 1 - x) * W + y] = v;
    }
    return { rgba: out, w: W, h: H };
  }
  // streaks run along the file's rows: 'across' keeps them horizontal,
  // 'down' turns the picture a quarter before it becomes a raw file
  const turnsOf = (dir) => (dir === 'down' ? 1 : 0);
  // back to the picture's own orientation, at the size it is shown
  function finish(rgba, g, turns, scale) {
    let img = rotate({ rgba, w: g.w, h: g.h }, 4 - turns);
    if (scale === 2) img = G.shrink2(img.rgba, img.w, img.h);
    return img;
  }
  const damageOf = (o) => ({ seed: o.seed, count: o.count, bytes: o.bytes, mode: o.mode });

  // ---------- photos ----------
  let photo = null;   // { rgba, w, h, scale } at working size
  let prep = null, turns = 0;
  // the last result before its colour, so picking another colour needs no new decode
  let cache = null;

  function configure(msg, post) {
    turns = turnsOf(msg.dir);
    post({ type: 'stage', text: 'Turning it into a raw file' });
    const p = rotate(photo, turns);
    const t = Date.now();
    prep = G.prepare(p.rgba, p.w, p.h, { layout: msg.layout, seed: 1 });
    cache = null;
    post({ type: 'ready', ms: Date.now() - t, bytes: prep.enc.bytes.length });
  }

  function apply(msg, post) {
    const t = Date.now(), k = [msg.seed, msg.count, msg.bytes, msg.mode, msg.look, msg.keep].join();
    if (!cache || cache.k !== k) {
      const hits = G.hitsFor(prep.g, damageOf(msg));
      const r = G.apply(prep, hits, { seed: msg.seed, look: msg.look, keep: msg.keep });
      cache = Object.assign({ k }, finish(r.rgba, prep.g, turns, photo.scale));
    }
    const rgba = new Uint8ClampedArray(cache.rgba);
    if (msg.tint != null) G.tint(rgba, msg.tint);
    post({ type: 'image', id: msg.id, buffer: rgba.buffer, w: cache.w, h: cache.h, ms: Date.now() - t,
      bytes: prep.enc.bytes.length }, [rgba.buffer]);
  }

  // ---------- video frames ----------
  // key: { id, g, map, L } learned from a key frame and replayed on the rest
  let key = null, mapCache = null;
  function streamMap(g) {
    if (mapCache && mapCache.w === g.rawW && mapCache.h === g.rawH && mapCache.s === g.slices.join()) return mapCache.map;
    mapCache = { w: g.rawW, h: g.rawH, s: g.slices.join(), map: St.streamMap(g) };
    return mapCache.map;
  }
  function learnKey(id, buffer, w, h, o) {
    const img = rotate({ rgba: new Uint8ClampedArray(buffer), w, h }, turnsOf(o.dir));
    const p = G.prepare(img.rgba, img.w, img.h, { layout: o.layout, seed: 1 });
    const hits = G.hitsFor(p.g, damageOf(o));
    const r = G.apply(p, hits, { seed: o.seed, look: o.look, keep: o.keep });
    const map = streamMap(p.g);
    const L = St.learn(p.mosaic, r.decoded, p.g, map, hits.map((x) => x.sample), o.mode === 'flip' ? 0 : o.bytes);
    key = { id, g: p.g, map, L };
  }
  function vframe(msg, post) {
    const o = msg.opts, t = Date.now(), q = turnsOf(o.dir);
    const img = rotate({ rgba: new Uint8ClampedArray(msg.buffer), w: msg.w, h: msg.h }, q);
    let rgba, g;
    if (o.live) {
      // every frame read for real: the damage lands differently each time
      const p = G.prepare(img.rgba, img.w, img.h, { layout: o.layout, seed: msg.idx + 1 });
      const r = G.apply(p, G.hitsFor(p.g, damageOf(o)), { seed: o.seed, look: o.look, keep: o.keep });
      rgba = r.rgba; g = p.g;
    } else {
      if (msg.key) learnKey(msg.keyId, msg.key, msg.w, msg.h, Object.assign({}, o, { seed: msg.keySeed }));
      if (!key || key.id !== msg.keyId) throw new Error('missing key frame');
      g = key.g;
      const mosaic = G.makeMosaic(img.rgba, g, { seed: msg.idx + 1 });
      const decoded = St.replay(mosaic, key.map, key.L, new Uint16Array(mosaic.length));
      rgba = G.render(decoded, mosaic, img.rgba, g, { look: o.look, keep: o.keep });
    }
    const out = finish(rgba, g, q, o.scale);
    if (o.tint != null) G.tint(out.rgba, o.tint);
    post({ type: 'vframe', idx: msg.idx, buffer: out.rgba.buffer, w: out.w, h: out.h, ms: Date.now() - t }, [out.rgba.buffer]);
  }

  function handle(msg, post) {
    try {
      if (msg.type === 'load') {
        photo = { rgba: new Uint8ClampedArray(msg.buffer), w: msg.w, h: msg.h, scale: msg.scale || 1 };
        prep = null;
        configure(msg, post);
      } else if (msg.type === 'config') configure(msg, post);
      else if (msg.type === 'apply' && prep) apply(msg, post);
      else if (msg.type === 'vframe') vframe(msg, post);
    } catch (e) {
      post({ type: 'error', idx: msg.idx, text: String(e && e.message || e) });
    }
  }

  root.DeadSector = { handle };
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
    root.onmessage = (e) => handle(e.data, (m, t) => root.postMessage(m, t || []));
  }
})(self);
