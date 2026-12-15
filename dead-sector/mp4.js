// Just enough MP4 / QuickTime handling for Dead sector:
// probe()   reads a phone video's frame rate and finds its AAC sound track,
// readAudio() pulls the sound out untouched, and
// mux()     writes the finished H.264 frames (plus that sound) as an .mp4.
// Everything stays on the device.
(function (root) {
  'use strict';
  const td = new TextDecoder('latin1');
  const str = (u8, o, n) => td.decode(u8.subarray(o, o + n));

  async function readAt(file, off, len) {
    return new Uint8Array(await file.slice(off, off + len).arrayBuffer());
  }

  // top-level boxes: find moov without reading the (huge) media data
  async function readMoov(file) {
    let off = 0;
    const size = file.size;
    for (let guard = 0; off + 8 <= size && guard < 1000; guard++) {
      const h = await readAt(file, off, 16), dv = new DataView(h.buffer);
      let len = dv.getUint32(0), hdr = 8;
      const type = str(h, 4, 4);
      if (len === 1) { len = Number(dv.getBigUint64(8)); hdr = 16; } else if (len === 0) len = size - off;
      if (len < hdr) return null;
      if (type === 'moov') return len < 64 * 1048576 ? readAt(file, off + hdr, len - hdr) : null;
      off += len;
    }
    return null;
  }

  function* boxes(u8, start, end) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let off = start;
    while (off + 8 <= end) {
      let len = dv.getUint32(off), hdr = 8;
      const type = str(u8, off + 4, 4);
      if (len === 1) { len = Number(dv.getBigUint64(off + 8)); hdr = 16; } else if (len === 0) len = end - off;
      if (len < hdr || off + len > end) return;
      yield { type, start: off + hdr, end: off + len, boxStart: off };
      off += len;
    }
  }
  const CONTAINERS = new Set(['trak', 'mdia', 'minf', 'stbl', 'edts', 'dinf']);
  function collect(u8, start, end, out) {
    for (const b of boxes(u8, start, end)) {
      if (CONTAINERS.has(b.type)) collect(u8, b.start, b.end, out);
      else if (!out[b.type]) out[b.type] = b;
    }
    return out;
  }

  // AAC AudioSpecificConfig from an esds box
  function ascFromEsds(u8, start, end) {
    let p = start + 4; // version + flags
    function desc() {
      if (p >= end) return null;
      const tag = u8[p++];
      let len = 0;
      for (let i = 0; i < 4; i++) { const b = u8[p++]; len = (len << 7) | (b & 0x7f); if (!(b & 0x80)) break; }
      return { tag, start: p, end: Math.min(end, p + len) };
    }
    const es = desc();
    if (!es || es.tag !== 3) return null;
    p = es.start + 2;
    const flags = u8[p++];
    if (flags & 0x80) p += 2;
    if (flags & 0x40) p += 1 + u8[p];
    if (flags & 0x20) p += 2;
    while (p < es.end) {
      const d = desc();
      if (!d) return null;
      if (d.tag === 4) {
        if (u8[d.start] !== 0x40) return null; // not AAC
        p = d.start + 13;
        while (p < d.end) {
          const s = desc();
          if (!s) return null;
          if (s.tag === 5) return u8.slice(s.start, s.end);
          p = s.end;
        }
        return null;
      }
      p = d.end;
    }
    return null;
  }
  const RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
  function ascInfo(asc) {
    const sfi = ((asc[0] & 7) << 1) | (asc[1] >> 7);
    let rate = RATES[sfi], chan = (asc[1] >> 3) & 15;
    if (sfi === 15) { rate = ((asc[1] & 0x7f) << 17) | (asc[2] << 9) | (asc[3] << 1) | (asc[4] >> 7); chan = (asc[4] >> 3) & 15; }
    return { rate, channels: chan || 2 };
  }

  const hex2 = (n) => n.toString(16).padStart(2, '0');
  function avcCodec(c) { return 'avc1.' + hex2(c[1]) + hex2(c[2]) + hex2(c[3]); }
  function hevcCodec(c) {
    const space = c[1] >> 6, tier = (c[1] >> 5) & 1, profile = c[1] & 31;
    let compat = ((c[2] << 24) | (c[3] << 16) | (c[4] << 8) | c[5]) >>> 0, rev = 0;
    for (let i = 0; i < 32; i++) { rev = (rev << 1) | (compat & 1); compat >>>= 1; }
    const cons = [c[6], c[7], c[8], c[9], c[10], c[11]];
    while (cons.length && !cons[cons.length - 1]) cons.pop();
    return 'hvc1.' + (space ? 'ABC'[space - 1] : '') + profile + '.' + (rev >>> 0).toString(16) + '.' + (tier ? 'H' : 'L') + c[12] +
      cons.map((b) => '.' + b.toString(16).toUpperCase()).join('');
  }
  function sampleTable(u8, t) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const stts = [], stsc = [], sizes = [], chunks = [];
    if (t.stts) { const n = dv.getUint32(t.stts.start + 4); for (let i = 0; i < n; i++) stts.push([dv.getUint32(t.stts.start + 8 + i * 8), dv.getUint32(t.stts.start + 12 + i * 8)]); }
    if (t.stsc) { const n = dv.getUint32(t.stsc.start + 4); for (let i = 0; i < n; i++) stsc.push([dv.getUint32(t.stsc.start + 8 + i * 12), dv.getUint32(t.stsc.start + 12 + i * 12)]); }
    if (t.stsz) {
      const fixed = dv.getUint32(t.stsz.start + 4), n = dv.getUint32(t.stsz.start + 8);
      for (let i = 0; i < n; i++) sizes.push(fixed || dv.getUint32(t.stsz.start + 12 + i * 4));
    }
    if (t.stco) { const n = dv.getUint32(t.stco.start + 4); for (let i = 0; i < n; i++) chunks.push(dv.getUint32(t.stco.start + 8 + i * 4)); }
    else if (t.co64) { const n = dv.getUint32(t.co64.start + 4); for (let i = 0; i < n; i++) chunks.push(Number(dv.getBigUint64(t.co64.start + 8 + i * 8))); }
    const ctts = [], sync = new Set();
    if (t.ctts) {
      const v = u8[t.ctts.start], n = dv.getUint32(t.ctts.start + 4);
      for (let i = 0; i < n; i++) ctts.push([dv.getUint32(t.ctts.start + 8 + i * 8), v ? dv.getInt32(t.ctts.start + 12 + i * 8) : dv.getUint32(t.ctts.start + 12 + i * 8)]);
    }
    if (t.stss) { const n = dv.getUint32(t.stss.start + 4); for (let i = 0; i < n; i++) sync.add(dv.getUint32(t.stss.start + 8 + i * 4) - 1); }
    // expand to per-sample offset, size, duration
    const samples = [];
    let s = 0;
    for (let c = 0; c < chunks.length && s < sizes.length; c++) {
      let per = 0;
      for (const e of stsc) if (e[0] <= c + 1) per = e[1];
      let off = chunks[c];
      for (let k = 0; k < per && s < sizes.length; k++, s++) { samples.push({ offset: off, size: sizes[s], dur: 0 }); off += sizes[s]; }
    }
    let i = 0, dts = 0;
    for (const [count, delta] of stts) for (let k = 0; k < count && i < samples.length; k++) { samples[i].dts = dts; samples[i++].dur = delta; dts += delta; }
    i = 0;
    for (const [count, off] of ctts) for (let k = 0; k < count && i < samples.length; k++) samples[i++].cts = off;
    for (let k = 0; k < samples.length; k++) {
      samples[k].cts = samples[k].dts + (samples[k].cts || 0);
      samples[k].key = t.stss ? sync.has(k) : true;
    }
    return { samples, stts, count: sizes.length };
  }

  // what the hardware decoder needs: codec, its setup bytes, rotation, frames
  function videoTrack(moov, dv, t, timescale) {
    const e = t.stsd.start + 8, eLen = dv.getUint32(e), type = str(moov, e + 4, 4);
    const codedWidth = dv.getUint16(e + 32), codedHeight = dv.getUint16(e + 34);
    let codec = null, description = null;
    for (const c of boxes(moov, e + 86, e + eLen)) {
      if ((type === 'avc1' || type === 'avc3') && c.type === 'avcC') { description = moov.slice(c.start, c.end); codec = avcCodec(description); }
      if ((type === 'hvc1' || type === 'hev1') && c.type === 'hvcC') { description = moov.slice(c.start, c.end); codec = hevcCodec(description); }
    }
    if (!codec) return null;
    // display rotation from the track matrix (clockwise degrees)
    let rotation = 0;
    if (t.tkhd) {
      const m = t.tkhd.start + (moov[t.tkhd.start] === 1 ? 52 : 40);
      const a = dv.getInt32(m) / 65536, b = dv.getInt32(m + 4) / 65536;
      rotation = ((Math.round(Math.atan2(b, a) * 180 / Math.PI / 90) * 90) % 360 + 360) % 360;
    }
    const tab = sampleTable(moov, t);
    if (!tab.samples.length) return null;
    return { codec, description, codedWidth, codedHeight, rotation, timescale, samples: tab.samples };
  }

  // { fps, duration, audio, video } — best effort; an empty object if the file can't be read
  async function probe(file) {
    try {
      const moov = await readMoov(file);
      if (!moov) return {};
      const dv = new DataView(moov.buffer);
      const info = {};
      for (const b of boxes(moov, 0, moov.length)) {
        if (b.type !== 'trak') continue;
        const t = collect(moov, b.start, b.end, {});
        if (!t.hdlr || !t.mdhd || !t.stsd) continue;
        const handler = str(moov, t.hdlr.start + 8, 4);
        const v = moov[t.mdhd.start];
        const timescale = dv.getUint32(t.mdhd.start + (v === 1 ? 20 : 12));
        if (handler === 'vide' && !info.fps) {
          let n = 0, d = 0;
          const n0 = dv.getUint32(t.stts.start + 4);
          for (let i = 0; i < n0; i++) { const c = dv.getUint32(t.stts.start + 8 + i * 8); n += c; d += c * dv.getUint32(t.stts.start + 12 + i * 8); }
          if (n > 1 && d > 0) { info.fps = n / (d / timescale); info.frames = n; info.duration = d / timescale; }
          try { info.video = videoTrack(moov, dv, t, timescale); } catch (e) { info.video = null; }
        } else if (handler === 'soun' && !info.audio) {
          // first sample description: mp4a, with esds directly or inside a QuickTime 'wave'
          const e = t.stsd.start + 8, eLen = dv.getUint32(e), eType = str(moov, e + 4, 4);
          if (eType !== 'mp4a') continue;
          const ver = dv.getUint16(e + 16);
          let kids = e + 36 + (ver === 1 ? 16 : ver === 2 ? 36 : 0);
          let asc = null;
          const look = (s, end) => {
            for (const c of boxes(moov, s, end)) {
              if (c.type === 'esds') asc = ascFromEsds(moov, c.start, c.end);
              else if (c.type === 'wave') look(c.start, c.end);
              if (asc) return;
            }
          };
          look(kids, e + eLen);
          if (!asc) continue;
          const tab = sampleTable(moov, t);
          if (!tab.samples.length) continue;
          info.audio = Object.assign({ timescale, asc, samples: tab.samples }, ascInfo(asc));
        }
      }
      return info;
    } catch (e) { return {}; }
  }

  // the sound's AAC frames up to `seconds`, read chunk by chunk
  async function readAudio(file, audio, seconds) {
    const limit = seconds * audio.timescale, out = [];
    let t = 0, i = 0;
    const S = audio.samples;
    while (i < S.length && t < limit) {
      let j = i, end = S[i].offset + S[i].size;
      while (j + 1 < S.length && S[j + 1].offset === end && end - S[i].offset < 4194304) { j++; end += S[j].size; }
      const buf = await readAt(file, S[i].offset, end - S[i].offset);
      for (let k = i; k <= j && t < limit; k++) {
        out.push({ data: buf.subarray(S[k].offset - S[i].offset, S[k].offset - S[i].offset + S[k].size), dur: S[k].dur });
        t += S[k].dur;
      }
      i = j + 1;
    }
    return out;
  }

  // ---------- writing ----------
  const enc = new TextEncoder();
  function u32(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0); return b; }
  function u16(n) { return new Uint8Array([(n >> 8) & 255, n & 255]); }
  function cat(parts) {
    let n = 0; for (const p of parts) n += p.length;
    const out = new Uint8Array(n); let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }
  function box(type, ...parts) {
    const body = cat(parts);
    return cat([u32(body.length + 8), enc.encode(type), body]);
  }
  const full = (type, v, flags, ...parts) => box(type, new Uint8Array([v, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255]), ...parts);
  const zeros = (n) => new Uint8Array(n);
  const MATRIX = cat([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);
  function runs(values) { // run-length [count, value]
    const r = [];
    for (const v of values) { if (r.length && r[r.length - 1][1] === v) r[r.length - 1][0]++; else r.push([1, v]); }
    return r;
  }
  const table = (type, rows, width) => full(type, 0, 0, u32(rows.length), ...rows.map((row) => cat(row.map((x) => u32(x)))));

  function esds(asc) {
    const d = (tag, body) => cat([new Uint8Array([tag, 0x80, 0x80, 0x80, body.length]), body]);
    const dsi = d(5, asc);
    const dcd = d(4, cat([new Uint8Array([0x40, 0x15, 0, 0, 0]), u32(0), u32(0), dsi]));
    const sl = d(6, new Uint8Array([2]));
    return full('esds', 0, 0, d(3, cat([u16(1), new Uint8Array([0]), dcd, sl])));
  }

  function trak(id, kind, o) {
    const { timescale, durations, sizes, chunkOffset, duration, movieDur } = o;
    const tkhd = full('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(movieDur), zeros(8),
      u16(0), u16(0), u16(kind === 'soun' ? 0x0100 : 0), u16(0), MATRIX,
      u32(kind === 'vide' ? o.width << 16 : 0), u32(kind === 'vide' ? o.height << 16 : 0));
    const mdhd = full('mdhd', 0, 0, u32(0), u32(0), u32(timescale), u32(duration), u16(0x55c4), u16(0));
    const hdlr = full('hdlr', 0, 0, u32(0), enc.encode(kind), zeros(12), enc.encode(kind === 'vide' ? 'VideoHandler\0' : 'SoundHandler\0'));
    const xmhd = kind === 'vide' ? full('vmhd', 0, 1, zeros(8)) : full('smhd', 0, 0, zeros(4));
    const dinf = box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1)));
    let entry;
    if (kind === 'vide') {
      entry = box('avc1', zeros(6), u16(1), zeros(16), u16(o.width), u16(o.height), u32(0x480000), u32(0x480000),
        u32(0), u16(1), zeros(32), u16(0x18), u16(0xffff), box('avcC', o.avcC),
        box('colr', enc.encode('nclx'), u16(1), u16(1), u16(1), new Uint8Array([0])), box('pasp', u32(1), u32(1)));
    } else {
      entry = box('mp4a', zeros(6), u16(1), zeros(8), u16(o.channels), u16(16), u16(0), u16(0), u32((o.rate & 0xffff) * 65536), esds(o.asc));
    }
    const parts = [full('stsd', 0, 0, u32(1), entry), table('stts', runs(durations))];
    if (o.ctts) parts.push(table('ctts', runs(o.ctts)));
    if (o.keys) parts.push(table('stss', o.keys.map((k) => [k])));
    parts.push(table('stsc', [[1, sizes.length, 1]]));
    parts.push(full('stsz', 0, 0, u32(0), u32(sizes.length), ...sizes.map(u32)));
    parts.push(table('stco', [[chunkOffset]]));
    const edts = o.mediaTime ? box('edts', full('elst', 0, 0, u32(1), u32(movieDur), u32(o.mediaTime), u32(0x10000))) : new Uint8Array(0);
    return box('trak', tkhd, edts, box('mdia', mdhd, hdlr, box('minf', xmhd, dinf, box('stbl', ...parts))));
  }

  // video: { width, height, fps, avcC, frames: [{ data, pts (us), key }] } in decode order
  // audio: { rate, channels, asc, timescale, samples: [{ data, dur }] } or null
  function mux(video, audio) {
    const VT = 90000, F = video.frames, tick = Math.round(VT / video.fps);
    const pts = F.map((f) => Math.round(f.pts * VT / 1e6));
    const sorted = pts.slice().sort((a, b) => a - b);
    let delay = 0;
    for (let i = 0; i < F.length; i++) delay = Math.max(delay, sorted[i] - pts[i]);
    const ctts = pts.map((p, i) => p + delay - sorted[i]);
    const reordered = ctts.some((c) => c !== 0);
    const vDur = F.length * tick;
    const durations = sorted.map((t, i) => (i + 1 < sorted.length ? sorted[i + 1] - t : tick));
    const vSizes = F.map((f) => f.data.length);
    const vBytes = vSizes.reduce((a, b) => a + b, 0);
    let aDur = 0, aSizes = [], aDurs = [];
    if (audio) {
      const lim = (vDur / VT) * audio.timescale;
      const keep = [];
      for (const s of audio.samples) { if (aDur >= lim) break; keep.push(s); aDur += s.dur; }
      audio = Object.assign({}, audio, { samples: keep });
      aSizes = keep.map((s) => s.data.length); aDurs = keep.map((s) => s.dur);
      if (!keep.length) audio = null;
    }
    const movieDur = Math.round(vDur / VT * 1000);
    const ftyp = box('ftyp', enc.encode('isom'), u32(0x200), enc.encode('isomiso2avc1mp41'));
    const build = (vOff, aOff) => {
      const traks = [trak(1, 'vide', { timescale: VT, durations, sizes: vSizes, chunkOffset: vOff, duration: vDur, movieDur,
        width: video.width, height: video.height, avcC: video.avcC, ctts: reordered ? ctts : null, mediaTime: delay,
        keys: F.map((f, i) => (f.key ? i + 1 : 0)).filter(Boolean) })];
      if (audio) traks.push(trak(2, 'soun', { timescale: audio.timescale, durations: aDurs, sizes: aSizes, chunkOffset: aOff,
        duration: aDur, movieDur, channels: audio.channels, rate: audio.rate, asc: audio.asc }));
      const mvhd = full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(movieDur), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(audio ? 3 : 2));
      return box('moov', mvhd, ...traks);
    };
    const moovSize = build(0, 0).length;
    const dataStart = ftyp.length + moovSize + 8;
    const moov = build(dataStart, dataStart + vBytes);
    const aBytes = aSizes.reduce((a, b) => a + b, 0);
    const parts = [ftyp, moov, u32(8 + vBytes + aBytes), enc.encode('mdat')];
    for (const f of F) parts.push(f.data);
    if (audio) for (const s of audio.samples) parts.push(s.data);
    return new Blob(parts, { type: 'video/mp4' });
  }

  root.DeadMP4 = { probe, readAudio, mux };
})(self);
