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

  // Checked against published charts and tempo listings. Where those disagree the
  // commoner answer is used. A stroke always falls where a shared bar changes chord.
  const SONGS = [
    { title: "Knockin' on Heaven's Door", artist: 'Bob Dylan', year: 1973, bpm: 70, beats: 4, strum: 'D-DUD-DU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('G D | Am | G D | C') }] },
    { title: 'Three Little Birds', artist: 'Bob Marley', year: 1977, bpm: 74, beats: 4, strum: '-U-U-U-U', capo: 0,
      note: 'Swing down past the strings and only catch them on the way up. That gap is the reggae feel.',
      sections: [{ name: 'Chorus', bars: b('A | A | D | A') }, { name: 'Verse', bars: b('A | E | A | D | A | E | D | A') }] },
    { title: 'Stand by Me', artist: 'Ben E. King', year: 1961, bpm: 118, beats: 4, strum: 'D-DU-UDU', capo: 2,
      note: 'The capo puts it in the key of the record. Leave it off if you have none.',
      sections: [{ name: 'All the way through', bars: b('G | G | Em | Em | C | D | G | G') }] },
    { title: 'Sweet Home Alabama', artist: 'Lynyrd Skynyrd', year: 1974, bpm: 98, beats: 4, strum: 'D-DUD-DU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('D C | G') }] },
    { title: 'Zombie', artist: 'The Cranberries', year: 1994, bpm: 84, beats: 4, strum: 'D-DU-UDU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('Em | C | G | D') }] },
    { title: 'Riptide', artist: 'Vance Joy', year: 2013, bpm: 204, beats: 4, strum: 'D-D--UDU', capo: 1,
      note: 'The bridge is left out, because it needs F.',
      sections: [{ name: 'Verse and chorus', bars: b('Am | G | C | C') }] },
    { title: 'Let It Be', artist: 'The Beatles', year: 1970, bpm: 72, beats: 4, strum: 'D-DUD-DU', capo: 0,
      note: 'Fmaj7 stands in for F until barre chords feel good.',
      sections: [{ name: 'Verse', bars: b('C G | Am Fmaj7 | C G | Fmaj7 C') }, { name: 'Chorus', bars: b('Am G | Fmaj7 C | C G | Fmaj7 C') }] },
    { title: 'House of the Rising Sun', artist: 'The Animals', year: 1964, bpm: 117, beats: 3, strum: 'D-DUDU', capo: 0,
      note: 'Count in threes. Fmaj7 works in place of F.',
      sections: [{ name: 'Verse', bars: b('Am | C | D | F | Am | C | E | E | Am | C | D | F | Am | E | Am | E') }] },
    { title: 'Happy Birthday', artist: 'Traditional', year: 1912, bpm: 90, beats: 3, strum: 'D-D-D-', capo: 0,
      note: 'The singing starts one beat before the first strum.',
      sections: [{ name: 'All the way through', bars: b('G | D | D | G | G | C | G G D | G') }] },
    { title: 'Jambalaya (On the Bayou)', artist: 'Hank Williams', year: 1952, bpm: 165, beats: 4, strum: 'D-DUD-D-', capo: 0,
      sections: [{ name: 'Verse and chorus', bars: b('C | C | G7 | G7 | G7 | G7 | C | C') }] },
    { title: 'Folsom Prison Blues', artist: 'Johnny Cash', year: 1955, bpm: 107, beats: 4, strum: 'D-D-D-D-', capo: 1,
      note: 'Sources count this one a little differently, so trust your ear on the last bars.',
      sections: [{ name: 'Verse', bars: b('E | E | E | E | A | A | E | E | B7 | B7 | E') }] },
    { title: 'Love Me Do', artist: 'The Beatles', year: 1962, bpm: 148, beats: 4, strum: 'D-DUD-DU', capo: 0,
      sections: [{ name: 'Verse', bars: b('G | C | G | C | G | C | C | C | C | G | C | G | C') }, { name: 'Bridge', bars: b('D | D | C | G | D | D | C | G') }] },
    { title: 'Bad Moon Rising', artist: 'Creedence Clearwater Revival', year: 1969, bpm: 179, beats: 4, strum: 'D-D-D-DU', capo: 0,
      sections: [{ name: 'Verse', bars: b('D | A G | D | D') }, { name: 'Chorus', bars: b('G | G | D | D | A | G | D | D') }] },
    { title: 'Have You Ever Seen the Rain', artist: 'Creedence Clearwater Revival', year: 1971, bpm: 116, beats: 4, strum: 'D-DU-UDU', capo: 5,
      note: 'The capo is there so you never need F.',
      sections: [{ name: 'Intro', bars: b('Em | C | G | D | G | G') }, { name: 'Verse', bars: b('G | G | G | G | D | D | G | G') }, { name: 'Chorus', bars: b('C | D | G | Em | C | D | G | Em | C | D | G | G') }] },
    { title: 'Take Me Home, Country Roads', artist: 'John Denver', year: 1971, bpm: 164, beats: 4, strum: 'D-D-DUDU', capo: 2,
      note: 'The bridge is left out, because it needs F.',
      sections: [{ name: 'Verse', bars: b('G | G | Em | Em | D | D | C | G') }, { name: 'Chorus', bars: b('G | G | D | D | Em | Em | C | C | G | G | D | D | C | C | G | G') }] },
    { title: 'Born in the U.S.A.', artist: 'Bruce Springsteen', year: 1984, bpm: 122, beats: 4, strum: 'D-D-D-DU', capo: 2,
      sections: [{ name: 'All the way through', bars: b('A | A | A | A | D | D | D | D') }] },
    { title: "Don't Worry, Be Happy", artist: 'Bobby McFerrin', year: 1988, bpm: 138, beats: 4, strum: 'D-DU-UDU', capo: 4,
      note: 'The record is all voices, with no guitar on it.',
      sections: [{ name: 'All the way through', bars: b('G | G | Am | Am | C | C | G | G') }] },
    { title: 'Achy Breaky Heart', artist: 'Billy Ray Cyrus', year: 1992, bpm: 122, beats: 4, strum: 'D-DUD-DU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('A | A | A | E | E | E | E | A') }] },
    { title: "What's Up?", artist: '4 Non Blondes', year: 1993, bpm: 134, beats: 4, strum: 'D-DUD-DU', capo: 2,
      sections: [{ name: 'All the way through', bars: b('G | G | Am | Am | C | C | G | G') }] },
    { title: 'Wagon Wheel', artist: 'Old Crow Medicine Show', year: 2004, bpm: 146, beats: 4, strum: 'D-DU-UDU', capo: 2,
      sections: [{ name: 'Verse and chorus', bars: b('G | D | Em | C | G | D | C | C') }] },
    { title: "I'm Yours", artist: 'Jason Mraz', year: 2008, bpm: 75, beats: 4, strum: 'DUDUDUDU', capo: 4,
      note: 'The bridge is left out.',
      sections: [{ name: 'Verse and chorus', bars: b('G | D | Em | C') }] },
    { title: 'Shake It Off', artist: 'Taylor Swift', year: 2014, bpm: 160, beats: 4, strum: 'D-DU--DU', capo: 0,
      sections: [{ name: 'All the way through', bars: b('Am | Am | C | C | G | G | G | G') }] },
    { title: 'Perfect', artist: 'Ed Sheeran', year: 2017, bpm: 95, beats: 3, strum: 'D-DUDU', capo: 1,
      note: 'The strum is a suggestion. Lessons for this one differ.',
      sections: [{ name: 'Verse', bars: b('G | G | Em | Em | C | C | D | D') }, { name: 'Pre-chorus', bars: b('G | G | Em | Em | C | G | D | D | G | G | Em | Em | C | C | D | D') }, { name: 'Chorus', bars: b('Em | C | G | D') }] },
    { title: 'Stick Season', artist: 'Noah Kahan', year: 2022, bpm: 118, beats: 4, strum: 'D-DU-UDU', capo: 2,
      sections: [{ name: 'Verse', bars: b('G | G | D | D | Em | Em | C | C') }, { name: 'Chorus', bars: b('G | G | D | D | Em | Em | C | C | G | G | D | D | Em | Em | C | D') }] },
    { title: 'Flowers', artist: 'Miley Cyrus', year: 2023, bpm: 118, beats: 4, strum: 'D-DU-UDU', capo: 0,
      note: 'Fmaj7 stands in for F. Six shapes, so save it for later.',
      sections: [{ name: 'Verse', bars: b('Am | Dm | G | C | Am | Dm | G | C') }, { name: 'Pre-chorus', bars: b('Am | Dm | E7 | E7') }, { name: 'Chorus', bars: b('Am | Dm | G | C | Am | Dm | G | C | Am | Dm | G | C | Fmaj7 | E7') }, { name: 'After the chorus', bars: b('Am | Dm | G | C') }] },
  ];

  const swings = (strum) => [...strum].every((ch, i) => ch === '-' || ch === (i % 2 ? 'U' : 'D'));
  const FALLBACK = { 3: 'D-DUDU', 4: 'D-DU-UDU' };
  // Chords sharing a bar change on a beat: two in a waltz bar take beats 1 and 3, three in a bar of four take 1, 3 and 4.
  // segAt: which of a bar's n chords is sounding, `part` (0 to 1) of the way through. segEnd: where that chord stops.
  const segAt = (part, n, beats) => Math.max(0, Math.min(n - 1, Math.floor((Math.floor(part * beats + 1e-6) * n) / beats)));
  const segEnd = (seg, n, beats) => Math.ceil(((seg + 1) * beats) / n) / beats;
  const chordsIn = (song) => [...new Set(song.sections.flatMap((s) => s.bars).flatMap((x) => x.split(' ')))];
  const flat = (song) => song.sections.flatMap((s, i) => s.bars.map((bar) => ({ chords: bar.split(' '), section: i })));
  const plain = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');        // accents off, other alphabets kept
  // A short name to save a song under. Letters outside a-z are folded into a number, so two songs in another alphabet stay apart.
  function slug(song) {
    const all = plain(`${song.title} ${song.artist}`), ascii = all.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); let n = 0;
    if (/[^\x00-\x7f]/.test(all.replace(/[^\p{L}\p{N}]/gu, ''))) for (const ch of all) n = (n * 31 + ch.codePointAt(0)) >>> 0;
    return [ascii, n && n.toString(36), song.version].filter(Boolean).join('-') || 'song';
  }
  // The same song by the same artist, but a recording from another year.
  const otherVersion = (a, b) => slug({ ...a, version: null }) === slug({ ...b, version: null }) && !!a.year && !!b.year && Math.abs(a.year - b.year) > 1;
  // Did the answer come back as something else than was asked for?
  function strayed(want, s) { const norm = (x) => plain(x).replace(/^the /, '').replace(/[^\p{L}\p{N}]/gu, ''), a = norm(s.artist), b = norm(want.artist); return !!(a && b && !a.includes(b) && !b.includes(a)) || !!(want.year && s.year && Math.abs(want.year - s.year) > 1); }
  // A short mark for a chart's own chords and strum: a saved place only counts for the chart it was reached on.
  function print(song) { const all = flat(song).map((b) => b.chords.join(' ')).join('|') + song.beats + song.strum; let n = 7; for (let i = 0; i < all.length; i++) n = (n * 31 + all.charCodeAt(i)) >>> 0; return n.toString(36); }
  // The song already here that was asked for. An artist or a year that doesn't match means a different song.
  function known(want, all) {
    const norm = (x) => plain(x).replace(/^the /, '').replace(/[^\p{L}\p{N} ]/gu, '').replace(/ +/g, ' ').trim(), near = (s) => !want.year || !s.year || Math.abs(want.year - s.year) < 2;
    const by = (s) => { const a = norm(s.artist), b = norm(want.artist); return !b || !a || a.includes(b) || b.includes(a); };
    const said = [want.said || '', (want.said || '').replace(/[\s,(]+\d{4}\)?$/, '')].map(norm).filter(Boolean);
    return all.find((s) => said.includes(norm(s.title)) && near(s)) || all.find((s) => norm(s.title) === norm(want.title) && by(s) && near(s)) || null;
  }

  // Title, artist and year, from three boxes or from one spoken line such as
  // "Zombie by the Cranberries 1994 period".
  function request(title, artist = '', year = '') {
    let t = String(title || '').trim().replace(/[\s,.]*\b(period|full stop)\b[\s.]*$/i, '').replace(/[\s,.]+$/, '').slice(0, 160), a = String(artist || '').trim().slice(0, 80), y = (String(year || '').match(/\b(1[89]|20)\d\d\b/) || [''])[0]; const said = a ? '' : t;
    if (!y) { const m = t.match(a ? /[\s]*[,(]\s*((?:19|20)\d\d)\)?\s*$/ : /[\s,(]+((?:19|20)\d\d)\)?\s*$/); if (m && t.length > m[0].length) { y = m[1]; t = t.slice(0, m.index); } }
    if (!a) { const by = t.match(/^(.+)\s+by\s+(.+)$/i), m = by && !/^(me|you|myself|yourself|my side|your side|numbers)(\s*[,\u2013\u2014-].*)?$/i.test(by[2]) ? by : t.match(/^(.+?)(?:\s*,\s*|\s+[-\u2013\u2014]\s+)(.+)$/i); if (m) { t = m[1]; a = m[2]; } }
    const tidy = (s) => s.replace(/^[\s,.]+|[\s,.]+$/g, '');
    return { title: tidy(t), artist: tidy(a), year: y ? +y : null, said };
  }

  // wrong: a chart given earlier that the player says is not right.
  function prompt(want, wrong = null) {
    const w = typeof want === 'string' ? request(want) : want, name = [JSON.stringify(w.said || w.title), !w.said && w.artist && `by ${JSON.stringify(w.artist)}`, w.year && `(${w.year})`].filter(Boolean).join(' ');
    return `A beginner with an acoustic guitar in standard tuning wants an easy way to strum this song: ${name}

Work out which recording they mean${w.year ? ' (the year tells versions and covers apart)' : ''} and give its real chord progression and a strum pattern that suits its groove.
Use ONLY these chord names, because the app can draw and listen for just these: ${Object.keys(C.CHORDS).join(', ')}.
If the original key needs other chords, transpose to a key where these fit and set "capo" (0 to 7) so it matches the recording. Prefer open chords. Replace rarer chords with the nearest one on the list.
Do not include any lyrics.${wrong ? `
An earlier answer gave ${wrong.sections.map((s) => `${s.name}: ${s.bars.join(' | ')}`).join('; ')} at ${wrong.bpm} bpm with capo ${wrong.capo}. The player says that is wrong. Check again from scratch, against more than one source if you can.` : ''}

Answer with JSON only:
{"found":true,"title":"","artist":"","year":1994,"bpm":90,"beats":4,"capo":0,"strum":"D-DU-UDU","note":"","sections":[{"name":"Verse","bars":["G","D","Em","C D"]}],"form":[0,0,1,0,1],"sources":["https://..."]}
- "beats": 4, or 3 for a waltz. Write a bar of 6/8 as 3 beats, so its six eighths fill it, with "bpm" counted the same way.
- "strum": one character per eighth note, exactly beats x 2 characters: D down, U up, - miss. Downs fall on the beat and ups between beats.
- "bars": one string per bar. Two chords sharing a bar are separated by one space. If any bar is shared in 4/4, put a D on beat 3 so the second chord has a downstroke.
- "sections": 1 to 5 sections, each 2 to 16 bars, in playing order, with no repeated sections.
- "bpm": the speed of the recording, counted so that each bar has "beats" beats.
- "form": the order the sections are played in on the recording, as positions in "sections" starting at 0, or [] if you are not sure.
- "note": one short plain tip about playing it, or "".
- "sources": pages you used, or [].
If you do not know the song or cannot tell which one is meant, answer {"found":false,"note":"what you need to know"}.`;
  }

  const site = (u) => { try { return new URL(u).hostname; } catch { return ''; } };

  // Any way of writing a strum, fitted to n strokes. The rhythm is kept; the hand is made to swing down on the beat and up between.
  function fitStrum(raw, n) {
    let s = raw.toUpperCase().replace(/[^DU-]/g, '');
    if (s.length === n * 2 && [...s].every((c, i) => !(i % 2) || c === '-')) s = [...s].filter((_, i) => !(i % 2)).join('');
    if (s.length === n / 2) s = [...s].map((c) => `${c}-`).join('');
    return s.length === n && /[DU]/.test(s) ? [...s].map((c, i) => (c === '-' ? '-' : i % 2 ? 'U' : 'D')).join('') : null;
  }

  // Never trust the shape of an answer: check everything the player relies on.
  function clean(raw) {
    if (!raw || typeof raw !== 'object') return { error: "I couldn't read that answer. Try again." };
    const text = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
    if (raw.found === false) return { error: text(raw.note, 200) || "I don't know that one. Try adding the artist." };
    const num = (v, lo, hi, d) => { const n = typeof v === 'string' ? parseFloat(v) : v; return typeof n === 'number' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d; };
    // A bar here is three or four beats of two strokes each. Other ways of counting are rewritten so a bar still lasts as long as it does on the record.
    const per = parseInt(raw.beats, 10) || 4, said = num(raw.bpm, 20, 400, 0), beats = per === 3 || per === 6 ? 3 : 4, unknown = new Set();
    if (![2, 3, 4, 6, 8, 12].includes(per)) return { error: `That song counts ${per} to a bar, which I can't teach yet.` };
    const bpm = !said ? 90 : per === 6 ? (said < 90 ? said * 1.5 : said / 2) : per === 8 ? said / 2 : per === 12 && said >= 150 ? said / 3 : said;
    const fix = (name) => {
      const n = name.replace('♯', '#').replace('♭', 'b').replace(/\/.*$/, '').replace(/^(.+?)(maj|M)$/, '$1');
      const id = { 'A#': 'Bb', Gbm: 'F#m' }[n] || n;
      if (!C.CHORDS[id]) unknown.add(name);
      return id;
    };
    const pairs = (bars) => (per === 2 ? bars.flatMap((b, i) => (i % 2 ? [] : [[...new Set([b, bars[i + 1] || b])].join(' ')])) : bars);     // two bars of 2/4 make one bar of four
    const places = [], sections = [];                      // places: where each section of the answer ended up
    (Array.isArray(raw.sections) ? raw.sections : []).slice(0, 8).forEach((s, k) => {
      const name = text(s && s.name, 40) || 'Part';
      const bars = pairs((Array.isArray(s && s.bars) ? s.bars : []).filter((x) => typeof x === 'string' && x.trim()).slice(0, 64)
        .map((x) => x.trim().split(/\s+/).slice(0, beats === 3 ? 3 : 4).map(fix).join(' ')));
      places[k] = []; const cut = bars.length > 24 ? 16 : 24;    // a very long part is learned in pieces
      for (let i = 0; i < bars.length && sections.length < 10; i += cut) { places[k].push(sections.length); sections.push({ name: i ? `${name} ${i / cut + 1}` : name, bars: bars.slice(i, i + cut) }); }
    });
    if (!sections.length) return { error: "I couldn't work out the chords for that one. Try adding the artist." };
    if (unknown.size) return { error: `That version needs ${[...unknown].slice(0, 3).join(', ')}, which I can't show yet.`, unknown: [...unknown] };
    const list = fitStrum(text(raw.strum, 32), beats * 2), given = !!list, needs = new Set(sections.flatMap((s) => s.bars.flatMap((x) => { const n = x.split(' ').length; return Array.from({ length: n - 1 }, (_, j) => Math.round(segEnd(j, n, beats) * beats * 2)); })));
    let strum = list || FALLBACK[beats];
    if (beats === 4 && needs.has(4) && strum[4] !== 'D') strum = 'D-DUD-DU';                       // the second chord needs a downstroke to land on
    strum = [...strum].map((c, i) => (needs.has(i) ? 'D' : c)).join('');
    return { song: {
      title: text(raw.title, 80) || 'Your song', artist: text(raw.artist, 80), year: Number.isInteger(+raw.year) && +raw.year > 1000 && +raw.year < 2100 ? +raw.year : null, bpm: num(bpm, 40, 220, 90), beats, version: num(raw.version, 1000, 2100, null), ownStrum: raw.ownStrum === true || !given, shift: num(raw.shift, -6, 6, 0),
      capo: num(raw.capo, 0, 7, 0), strum, note: text(raw.note, 180), sections, asked: raw.asked !== false, byEar: raw.byEar === true,
      form: (Array.isArray(raw.form) ? raw.form : []).flatMap((n) => (Number.isInteger(n) && places[n]) || []).slice(0, 60),
      heard: raw.heard && Number.isFinite(raw.heard.fit) ? { fit: Math.max(0, Math.min(1, raw.heard.fit)) } : null,
      sources: (Array.isArray(raw.sources) ? raw.sources : []).filter((u) => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) && !!site(u)).slice(0, 3),
    } };
  }

  // Keeps time. With `hold` on, a bar repeats until its chords have been heard.
  // Many of these songs are one short loop. To play along, go round it often enough to feel like a song.
  function longer(song, secs) {
    const once = (flat(song).length * song.beats * 60) / song.bpm, times = Math.max(1, Math.min(12, Math.ceil(secs / once - 0.15)));
    return times === 1 ? song : { ...song, sections: Array.from({ length: times }, () => song.sections).flat() };
  }

  // The song from start to end: its parts in the order they come on the record, if that is known.
  function whole(song, secs, most = 260) {
    const form = song.form || [], used = new Set(form); if (form.length < 2 || used.size < song.sections.length) return longer(song, secs);
    const out = []; let t = 0; for (const n of form) { t += (song.sections[n].bars.length * song.beats * 60) / song.bpm; if (out.length && t > most) break; out.push({ ...song.sections[n], part: n }); }
    return { ...song, sections: out };
  }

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
      const slot = Math.floor(part * this.song.strum.length), seg = segAt(part, list.length, this.song.beats);
      return { part, slot, seg, chord: list[seg], next: list[seg + 1] || this.bars[(this.bar + 1) % this.bars.length].chords[0] };
    }

    // Which chord should be ringing in the third of a second just gone?
    expecting(t) { const list = this.bars[this.bar].chords; const p = (t - 330 - this.t0) / this.barMs; return p < 0 ? -1 : segAt(p, list.length, this.song.beats); }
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

  root.Songs = { swings, request, known, SONGS, chordsIn, flat, longer, whole, slug, otherVersion, strayed, print, segAt, segEnd, prompt, clean, Player };
  if (typeof module !== 'undefined') module.exports = root.Songs;
})(typeof globalThis !== 'undefined' ? globalThis : this);
