// Songs: easy versions built in, a request to Claude for anything else, and the
// play-along clock. Chords and strum patterns only, never lyrics.
//
// strum: one character per slot. D = down, U = up, - = keep the hand moving but
// miss the strings. Slots are eighth notes, so 4 beats = 8 slots. The hand keeps
// swinging, so D only fits the even slots (on the beat) and U the odd ones.
// bars:  one entry per bar; "G D" means the bar is shared by two chords.
(function (root) {
  const C = root.Chords || (typeof require !== 'undefined' ? require('./chords.js') : null);
  const b = (s) => s.split('|').map((x) => x.trim());

  const SONGS = [
    { title: "Knockin' on Heaven's Door", artist: 'Bob Dylan', bpm: 68, beats: 4, strum: 'D-DU-UDU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('G D | Am | G D | C') }] },
    { title: 'Three Little Birds', artist: 'Bob Marley', bpm: 74, beats: 4, strum: '-U-U-U-U', capo: 0,
      note: 'Swing down past the strings and only catch them on the way up. That gap is the reggae feel.',
      sections: [{ name: 'Chorus', bars: b('A | A | D | A') }, { name: 'Verse', bars: b('A | E | A | D | A | E | D | A') }] },
    { title: 'Stand by Me', artist: 'Ben E. King', bpm: 116, beats: 4, strum: 'D-D-D-DU', capo: 2,
      note: 'The capo puts it in the key of the record. Leave it off if you have none.',
      sections: [{ name: 'All the way through', bars: b('G | G | Em | Em | C | D | G | G') }] },
    { title: 'Sweet Home Alabama', artist: 'Lynyrd Skynyrd', bpm: 98, beats: 4, strum: 'D-DU-UDU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('D C | G') }] },
    { title: 'Zombie', artist: 'The Cranberries', bpm: 84, beats: 4, strum: 'D-DU-UDU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('Em | C | G | D') }] },
    { title: 'Riptide', artist: 'Vance Joy', bpm: 102, beats: 4, strum: 'D-D--UDU', capo: 1,
      sections: [{ name: 'Verse and chorus', bars: b('Am | G | C | C') }] },
    { title: 'Let It Be', artist: 'The Beatles', bpm: 72, beats: 4, strum: 'D-D-D-DU', capo: 0,
      note: 'Fmaj7 stands in for F until barre chords feel good.',
      sections: [{ name: 'Verse', bars: b('C G | Am Fmaj7 | C G | Fmaj7 C') }, { name: 'Chorus', bars: b('Am G | Fmaj7 C | C G | Fmaj7 C') }] },
    { title: 'House of the Rising Sun', artist: 'Traditional', bpm: 76, beats: 3, strum: 'D-DUDU', capo: 0,
      note: 'Count in threes. Fmaj7 works in place of F.',
      sections: [{ name: 'Verse', bars: b('Am | C | D | F | Am | C | E | E | Am | C | D | F | Am | E | Am | E') }] },
    { title: 'Happy Birthday', artist: 'Traditional', bpm: 90, beats: 3, strum: 'D-D-D-', capo: 0,
      note: 'The singing starts one beat before the first strum.',
      sections: [{ name: 'All the way through', bars: b('G | D | D | G | G | C | G D | G') }] },
  ];

  const swings = (strum) => [...strum].every((ch, i) => ch === '-' || ch === (i % 2 ? 'U' : 'D'));
  const FALLBACK = { 3: 'D-DUDU', 4: 'D-DU-UDU' };
  const chordsIn = (song) => [...new Set(song.sections.flatMap((s) => s.bars).flatMap((x) => x.split(' ')))];
  const flat = (song) => song.sections.flatMap((s, i) => s.bars.map((bar) => ({ chords: bar.split(' '), section: i })));
  const slug = (song) => `${song.title} ${song.artist}`.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'song';

  function prompt(request) {
    return `A beginner with an acoustic guitar in standard tuning wants an easy way to strum this song: ${JSON.stringify(String(request).slice(0, 160))}

Work out the song they mean and give its real chord progression and a strum pattern that suits its groove.
Use ONLY these chord names, because the app can draw and listen for just these: ${Object.keys(C.CHORDS).join(', ')}.
If the original key needs other chords, transpose to a key where these fit and set "capo" (0 to 7) so it matches the recording. Prefer open chords. Replace rarer chords with the nearest one on the list.
Do not include any lyrics.

Answer with JSON only:
{"found":true,"title":"","artist":"","bpm":90,"beats":4,"capo":0,"strum":"D-DU-UDU","note":"","sections":[{"name":"Verse","bars":["G","D","Em","C D"]}],"sources":["https://..."]}
- "strum": one character per eighth note, exactly beats x 2 characters: D down, U up, - miss. Downs fall on the beat and ups between beats.
- "bars": one string per bar. Two chords sharing a bar are separated by one space.
- "sections": 1 to 5 sections, each 2 to 16 bars, in playing order, with no repeated sections.
- "note": one short plain tip about playing it, or "".
- "sources": pages you used, or [].
If you do not know the song or cannot tell which one is meant, answer {"found":false,"note":"what you need to know"}.`;
  }

  // Never trust the shape of an answer: check everything the player relies on.
  function clean(raw) {
    if (!raw || typeof raw !== 'object') return { error: "I couldn't read that answer. Try again." };
    const text = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
    if (raw.found === false) return { error: text(raw.note, 200) || "I don't know that one. Try adding the artist." };
    const num = (v, lo, hi, d) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(hi, Math.max(lo, Math.round(+v))) : d);
    const beats = [3, 4].includes(+raw.beats) ? +raw.beats : +raw.beats === 6 ? 3 : 4, unknown = new Set();
    const fix = (name) => {
      const n = name.replace('♯', '#').replace('♭', 'b').replace(/\/.*$/, '').replace(/^(.+?)(maj|M)$/, '$1');
      const id = { 'A#': 'Bb', Gbm: 'F#m' }[n] || n;
      if (!C.CHORDS[id]) unknown.add(name);
      return id;
    };
    const sections = (Array.isArray(raw.sections) ? raw.sections : []).slice(0, 6).map((s) => ({
      name: text(s && s.name, 40) || 'Part',
      bars: (Array.isArray(s && s.bars) ? s.bars : []).slice(0, 24).filter((x) => typeof x === 'string' && x.trim())
        .map((x) => x.trim().split(/\s+/).slice(0, beats === 3 ? 3 : 4).map(fix).join(' ')),
    })).filter((s) => s.bars.length);
    if (!sections.length) return { error: "I couldn't work out the chords for that one. Try adding the artist." };
    if (unknown.size) return { error: `That version needs ${[...unknown].slice(0, 3).join(', ')}, which I can't show yet.`, unknown: [...unknown] };
    let strum = text(raw.strum, 32).toUpperCase().replace(/[^DU-]/g, '');
    if (strum.length !== beats * 2 || !/[DU]/.test(strum) || !swings(strum)) strum = FALLBACK[beats];
    return { song: {
      title: text(raw.title, 80) || 'Your song', artist: text(raw.artist, 80), bpm: num(raw.bpm, 40, 200, 90), beats,
      capo: num(raw.capo, 0, 7, 0), strum, note: text(raw.note, 180), sections, asked: true,
      sources: (Array.isArray(raw.sources) ? raw.sources : []).filter((u) => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u)).slice(0, 3),
    } };
  }

  // Keeps time. With `hold` on, a bar repeats until its chords have been heard.
  class Player {
    constructor(song, { speed = 1, hold = true } = {}) { this.song = song; this.bars = flat(song); this.speed = speed; this.hold = hold; this.stop(); }
    get barMs() { return (this.song.beats * 60000) / (this.song.bpm * this.speed); }
    get slotMs() { return this.barMs / this.song.strum.length; }
    stop() { this.on = false; this.bar = 0; this.heard = []; this.done = this.bars.map(() => false); this.slot = -1; this.repeats = 0; }
    start(t, bar = 0) { this.stop(); this.on = true; this.bar = bar; this.t0 = t + this.barMs; }   // one bar of count-in
    setSpeed(v, t) { const part = this.on ? (t - this.t0) / this.barMs : 0; this.speed = v; if (this.on) this.t0 = t - part * this.barMs; }

    // Where the song is at time t. `slot` is negative while counting in.
    at(t) {
      const part = (t - this.t0) / this.barMs, list = this.bars[this.bar].chords;
      const slot = Math.floor(part * this.song.strum.length), seg = Math.max(0, Math.min(list.length - 1, Math.floor(part * list.length)));
      return { part, slot, seg, chord: list[seg], next: list[seg + 1] || this.bars[(this.bar + 1) % this.bars.length].chords[0] };
    }

    // Which chord should be ringing in the third of a second just gone?
    expecting(t) { const list = this.bars[this.bar].chords; const p = (t - 330 - this.t0) / this.barMs; return p < 0 ? -1 : Math.min(list.length - 1, Math.floor(p * list.length)); }
    mark(seg) { if (seg >= 0) this.heard[seg] = true; }

    tick(t) {
      if (!this.on) return null;
      const now = this.at(t);
      let event = now.slot !== this.slot ? 'slot' : null;
      this.slot = now.slot;
      if (now.part >= 1) {
        const all = this.bars[this.bar].chords.every((_, i) => this.heard[i]);
        this.t0 += this.barMs; this.slot = -1;
        if (all || !this.hold) { this.done[this.bar] = all; this.bar++; this.repeats = 0; event = 'bar'; } else { this.repeats++; event = 'repeat'; }
        this.heard = [];
        if (this.bar >= this.bars.length) { this.bar = this.bars.length - 1; this.on = false; return 'end'; }
      }
      return event;
    }
  }

  root.Songs = { swings, SONGS, chordsIn, flat, slug, prompt, clean, Player };
  if (typeof module !== 'undefined') module.exports = root.Songs;
})(typeof globalThis !== 'undefined' ? globalThis : this);
