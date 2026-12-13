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

  // ---------- 1. photo -> raw mosaic ----------
  // exposure 1 = the T6's own JPEG rendering; noise 1 = ISO 1250 on a T6.
  function makeMosaic(rgba, g, opts) {
    const o = Object.assign({ exposure: 1, noise: 1, seed: 1 }, opts);
    const range = T6.white - T6.black;
    const rnd = mulberry32(o.seed * 7919 + 17);
    const out = new Uint16Array(g.rawW * g.rawH);
    const scale = [0, 1, 2].map((c) => range * o.exposure / T6.wb[c]);
    const read2 = (T6.readNoise * o.noise) ** 2, shot = 2.0 * o.noise;
    let spare = null;
    function gauss() {
      if (spare !== null) { const s = spare; spare = null; return s; }
      let u, v, s;
      do { u = rnd() * 2 - 1; v = rnd() * 2 - 1; s = u * u + v * v; } while (s >= 1 || s === 0);
      const m = Math.sqrt(-2 * Math.log(s) / s);
      spare = v * m; return u * m;
    }
    for (let y = 0; y < g.rawH; y++) {
      const py = y - g.top, inY = py >= 0 && py < g.h;
      for (let x = 0; x < g.rawW; x++) {
        const px = x - g.left;
        let sig = 0;
        if (inY && px >= 0 && px < g.w) {
          const c = cfa(x, y);
          sig = T6_CURVE[rgba[(py * g.w + px) * 4 + c]] * scale[c];
        }
        if (o.noise > 0) sig += gauss() * Math.sqrt(read2 + shot * sig);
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
      let at = Math.max(1, Math.min(end - 1, Math.floor(base + rnd() * 256)));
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
  function render(decoded, clean, src, g, opts) {
    const o = Object.assign({ look: 'black' }, opts);
    const range = T6.white - T6.black, signed = o.look === 'black';
    const L = [0, 1, 2].map((c) => {
      const t = new Float32Array(65536), k = T6.wb[c] / range;
      for (let v = 0; v < 65536; v++) {
        const raw = signed && v >= 32768 ? v - 65536 : v;
        const f = (raw - T6.black) * k; t[v] = f < 0 ? 0 : f > 1 ? 1 : f;
      }
      return t;
    });
    const L0 = L[0], L1 = L[1], L2 = L[2];
    const RW = g.rawW, RH = g.rawH, d = decoded;
    const out = new Uint8ClampedArray(src);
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
        out[p] = RAW_TO_PIC[(r * 4096) | 0];
        out[p + 1] = RAW_TO_PIC[(gg * 4096) | 0];
        out[p + 2] = RAW_TO_PIC[(b * 4096) | 0];
        out[p + 3] = 255;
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

  function apply(prep, hits, opts) {
    const o = Object.assign({ seed: 1, look: 'black' }, opts);
    const { g, mosaic, enc } = prep;
    const dmg = damage(enc.bytes, enc.ck, hits, o.seed);
    // resume decoding at the last checkpoint whose bytes are untouched
    const total = g.rawW * g.rawH;
    let k = enc.ck.pos.length - 1;
    while (k > 0 && (k * codec.CK >= total || enc.ck.pos[k] + 2 > dmg.first)) k--;
    const decoded = new Uint16Array(mosaic);
    codec.decode(dmg.bytes, g.rawW, g.rawH, g.slices, decoded, enc.ck, k);
    return { rgba: render(decoded, mosaic, prep.src, g, o), first: dmg.first, from: k, decoded };
  }

  // stream position of a point in the picture
  function sampleAt(prep, px, py) {
    const g = prep.g;
    const x = Math.max(0, Math.min(g.w - 1, Math.round(px))) + g.left;
    const y = Math.max(0, Math.min(g.h - 1, Math.round(py))) + g.top;
    return codec.streamOf(y * g.rawW + x, g.rawW, g.rawH, g.slices);
  }

  const api = { T6, T6_CURVE, cfa, geometry, makeMosaic, damage, render, prepare, apply, sampleAt, mulberry32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CR2Glitch = api;
})(typeof self !== 'undefined' ? self : this);
// Message handler: runs in a Web Worker (or on the page as a fallback).
(function (root) {
  'use strict';
  const G = root.CR2Glitch;
  let orig = null;   // { rgba, w, h } as displayed
  let prep = null, turns = 0;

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
  // a point in the displayed picture -> processing frame
  function rotPoint(x, y, w, h, q) {
    for (let i = 0; i < q; i++) { const nx = h - 1 - y; y = x; x = nx; const t = w; w = h; h = t; }
    return [x, y];
  }

  function configure(msg, post) {
    turns = { right: 0, top: 1, left: 2, bottom: 3 }[msg.side] || 0;
    post({ type: 'stage', text: 'Turning your photo into a raw file' });
    const p = rotate(orig, turns);
    const t = Date.now();
    prep = G.prepare(p.rgba, p.w, p.h, { layout: msg.layout, seed: 1 });
    post({ type: 'ready', ms: Date.now() - t, bytes: prep.enc.bytes.length, rawW: prep.g.rawW, rawH: prep.g.rawH });
  }

  function apply(msg, post) {
    const g = prep.g, t = Date.now();
    const [x, y] = rotPoint(msg.u * (orig.w - 1), msg.v * (orig.h - 1), orig.w, orig.h, turns);
    const first = G.sampleAt(prep, x, y), total = g.rawW * g.rawH;
    const rnd = G.mulberry32(msg.seed * 31 + 7);
    const hits = [{ sample: first, bytes: msg.bytes, mode: msg.mode }];
    for (let i = 1; i < msg.count; i++) {
      hits.push({ sample: Math.floor(first + rnd() * (total - first)), bytes: msg.bytes, mode: msg.mode });
    }
    const r = G.apply(prep, hits, { seed: msg.seed, look: msg.look });
    const out = rotate({ rgba: r.rgba, w: g.w, h: g.h }, 4 - turns);
    post({ type: 'image', id: msg.id, buffer: out.rgba.buffer, w: out.w, h: out.h, ms: Date.now() - t,
      first: r.first, bytes: prep.enc.bytes.length }, [out.rgba.buffer]);
  }

  function handle(msg, post) {
    try {
      if (msg.type === 'load') {
        orig = { rgba: new Uint8ClampedArray(msg.buffer), w: msg.w, h: msg.h };
        prep = null;
        configure(msg, post);
      } else if (msg.type === 'config') configure(msg, post);
      else if (msg.type === 'apply' && prep) apply(msg, post);
    } catch (e) {
      post({ type: 'error', text: String(e && e.message || e) });
    }
  }

  root.DeadSector = { handle };
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
    root.onmessage = (e) => handle(e.data, (m, t) => root.postMessage(m, t || []));
  }
})(self);
