// Teaches one song, smallest piece first: hear a loop, then its strum one stroke
// at a time, then one bar, then bars joined up, then the loop up to speed, then
// from memory. Decides what comes next and when it is right. No page code here.
(function (root) {
  const need = (name, file) => root[name] || (typeof require !== 'undefined' ? require(file) : null);
  const C = need('Chords', './chords.js'), S = need('Songs', './songs.js');

  // The shortest stretch that repeats: eight bars that say the same four twice
  // are taught as four.
  function loopOf(bars) {
    for (let n = 1; n <= bars.length / 2; n++) if (bars.length % n === 0 && bars.every((b, i) => b === bars[i % n])) return bars.slice(0, n);
    return bars.slice();
  }

  // Long parts are taught four bars at a time.
  function chunks(bars) {
    if (bars.length <= 6) return [bars];
    const out = []; for (let i = 0; i < bars.length; i += 4) out.push(bars.slice(i, i + 4));
    if (out.length > 1 && out[out.length - 1].length === 1) { const last = out.pop(); out[out.length - 1].push(...last); }
    return out;
  }

  // Every stroke of a run of bars, in order. `fresh` marks the first stroke of a chord.
  function strokes(bars, strum) {
    const out = []; let was = null;
    bars.forEach((bar, b) => { const list = bar.split(' '); [...strum].forEach((ch, slot) => {
      if (ch === '-') return; const seg = S.segAt(slot / strum.length, list.length, strum.length / 2), key = b + '/' + list[seg];
      out.push({ bar: b, slot, up: ch === 'U', chord: list[seg], seg, fresh: key !== was, changed: !!out.length && list[seg] !== out[out.length - 1].chord }); was = key;
    }); });
    return out;
  }

  // Easiest chord in a list to hold while the other hand learns the strum.
  const easiest = (ids) => [...ids].sort((a, b) => load(a) - load(b))[0];
  const load = (id) => { const c = C.CHORDS[id]; return new Set(c.fingers.filter(Boolean)).size + (c.barre ? 6 : 0) + c.frets.filter((f) => f === 'x').length * 0.3; };

  // Speeds are shares of the record's own. Start where the hand has time to think,
  // and climb in steps small enough not to notice.
  const slowest = (song) => Math.max(0.35, Math.min(0.7, 70 / song.bpm));
  function ladder(song, many) {
    const from = slowest(song), out = []; for (let v = from * 1.4; v < 0.93; v *= 1.4) out.push(+v.toFixed(2));
    return many ? out : out.slice(-1);
  }

  class SongCoach {
    // known(id): can they already play this chord? at: where they got to last time.
    // got: the steps they were heard playing right, so the rest can be shown as only passed by.
    constructor(song, { at = 0, got = [], known = () => false, now = Date.now } = {}) {
      this.got = new Set(got); this.right = false; this.song = song; this.now = now; this.known = known; this.steps = this.plan(); this.i = Math.max(0, Math.min(at, this.steps.length - 1)); this.enter();
    }

    plan() {
      const { sections, strum } = this.song, SLOW = (this.slow = +slowest(this.song).toFixed(2)), q = [], met = new Set(), learned = new Set();
      sections.forEach((s, part) => {
        const loop = loopOf(s.bars), ids = [...new Set(loop.flatMap((b) => b.split(' ')))], fresh = ids.filter((id) => !met.has(id));
        const label = { part, name: s.name };
        if (fresh.length) q.push({ kind: 'shapes', ids: fresh, ...label });
        ids.forEach((id) => met.add(id));
        if (loop.every((b) => learned.has(b)) && loop.length === 1) return;
        q.push({ kind: 'listen', bars: loop, ...label });
        if (!part) { const chord = easiest(ids); q.push({ kind: 'stroke', bars: [chord], need: 2, ...label }, { kind: 'time', bars: [chord], speed: SLOW, need: 2, strumOnly: true, ...label }); }
        const parts = chunks(loop); let sofar = [];
        parts.forEach((bars, ci) => {
          let run = [];
          bars.forEach((bar, bi) => {
            const isNew = !learned.has(bar); learned.add(bar);
            if (isNew) q.push({ kind: 'bar', bars: [bar], from: bi ? bars[bi - 1] : null, at: ci * 4 + bi, need: 2, ...label });
            run.push(bar);
            if (bi % 2 === 1 && bars.length > 2) q.push({ kind: 'time', bars: bars.slice(bi - 1, bi + 1), at: ci * 4 + bi - 1, speed: SLOW, need: 1, ...label });
          });
          sofar = sofar.concat(run);
          if (parts.length > 1) q.push({ kind: 'time', bars: run, at: ci * 4, speed: SLOW, need: 1, ...label });
        });
        if (parts.length === 1) q.push({ kind: 'time', bars: loop, speed: SLOW, need: 1, ...label });
        const climb = ladder(this.song, !part), same = climb[climb.length - 1] || SLOW;
        for (const speed of climb) q.push({ kind: 'time', bars: loop, speed, need: 1, ...label });
        // The pictures go a few at a time and never on the same step as a jump in speed.
        if (loop.length > 1) q.push({ kind: 'time', bars: loop, speed: same, need: 2, hide: 'some', ...label });
        q.push({ kind: 'time', bars: loop, speed: same, need: 1, hide: 'all', ...label }, { kind: 'time', bars: loop, speed: 1, need: 1, hide: 'all', ...label });
      });
      q.push({ kind: 'whole' });
      return q.map((s, n) => ({ ...s, n, strum }));
    }

    get step() { return this.steps[this.i]; }
    get waiting() { return ['stroke', 'bar'].includes(this.step.kind); }        // moves on stroke by stroke, no clock
    get timed() { return this.step.kind === 'time'; }

    enter() {
      const s = this.step;
      this.k = 0; this.passes = 0; this.marks = []; this.misses = 0; this.tries = 0; this.shown = false; this.speed = s.speed || 1; this.since = this.now();
      this.list = s.bars ? strokes(s.bars, s.strum) : [];
      this.begin();
    }
    begin() { this.k = 0; this.sure = {}; this.hits = {}; this.gone = {}; }              // sure: chords heard. hits: strokes heard. gone: strokes the app played for you.
    next(won = false) { if (won) this.got.add(this.i); if (this.i < this.steps.length - 1) this.i++; this.enter(); return 'step'; }
    earned(n) { const s = this.steps[n]; return s.kind === 'shapes' ? s.ids.every((id) => this.known(id)) : this.got.has(n); }
    back() { if (this.i) this.i--; this.enter(); return 'step'; }
    get done() { return this.step.kind === 'whole'; }

    // Which shapes still need meeting before this part.
    get unmet() { return this.step.kind === 'shapes' ? this.step.ids.filter((id) => !this.known(id)) : []; }

    // --- one stroke at a time ---------------------------------------------------
    get stroke() { return this.waiting ? this.list[this.k] || null : null; }
    get chordBefore() { const s = this.stroke; if (!s || !s.fresh) return null; if (this.k) return this.list[this.k - 1].chord; const f = this.step.from; const id = this.passes ? this.list[this.list.length - 1].chord : f ? f.split(' ').pop() : null; return id && id !== s.chord ? id : null; }

    // A strum was heard where the first stroke of a chord was wanted, and the
    // chord was right. Or any strum, where the chord is already known to be right.
    // Without a microphone (listening: false) it moves on, but nothing counts as right.
    hit(chordOk = false, listening = true) {
      const s = this.stroke; if (!s) return null;
      const key = s.bar + '/' + s.seg;
      if (s.fresh && !chordOk) return null;
      if (s.fresh && listening) this.sure[key] = true;
      this.misses = 0; this.k++;
      if (this.k < this.list.length) return 'good';
      this.passes++; this.marks.push(this.right = this.list.every((q, k) => this.sure[q.bar + '/' + q.seg] && !this.gone[k]));
      if (this.passes >= this.step.need) return this.next(this.right);
      this.begin(); return 'again';
    }
    miss() { this.misses++; if (this.misses < 8) return 'miss'; const r = this.pass(); return r; }
    pass() { this.misses = 0; this.gone[this.k] = true; this.k++; if (this.k < this.list.length) return 'moved'; this.passes++; this.marks.push(this.right = false); if (this.passes >= this.step.need) return this.next(); this.begin(); return 'moved'; }

    // --- in time ----------------------------------------------------------------
    chordHeard(bar, seg) { this.sure[bar + '/' + seg] = true; }
    strokeHeard(bar, slot) { this.hits[bar + '/' + slot] = true; }
    // One time round is over. Right chords matter most, then keeping the strum going.
    // off: strokes that were clearly some other chord. They don't count.
    round({ listening = true, off = {} } = {}) {
      const segs = [...new Set(this.list.map((s) => s.bar + '/' + s.seg))], sure = segs.filter((k) => this.sure[k]).length, got = this.list.filter((s) => this.hits[s.bar + '/' + s.slot] && !off[s.bar + '/' + s.slot]).length;
      const strumOnly = this.step.strumOnly, ok = !listening || ((strumOnly || sure === segs.length || (segs.length > 3 && sure >= segs.length - 1)) && got >= Math.min(this.list.length * (strumOnly ? 0.75 : 0.6), Math.max(1, this.list.length - 1)));
      const lost = strumOnly ? null : this.list.find((s) => !this.sure[s.bar + '/' + s.seg]);
      this.report = { ok, sure, of: segs.length, got, all: this.list.length, missed: ok || !lost ? null : { bar: lost.bar, seg: lost.seg, chord: lost.chord }, wrong: segs.filter((k) => !this.sure[k]).map((k) => +k.split('/')[0]) };
      this.begin(); this.tries++;
      if (ok) { this.passes++; this.marks.push(listening); this.misses = 0; return this.passes >= this.step.need ? this.next(listening) : 'good'; }
      this.misses++;
      if (this.misses >= 2 && this.step.hide) this.shown = true;                                    // the shapes come back
      if (this.misses >= 2 && this.speed > this.slow * 0.75) { this.speed = Math.max(this.slow * 0.7, +(this.speed * 0.8).toFixed(2)); this.misses = 0; return 'slower'; }
      if (this.tries >= 7) return this.next();                                                      // never stuck
      return 'again';
    }

    // The song in miniature that the clock plays for this step.
    get clip() { return { ...this.song, sections: [{ name: this.step.name || '', bars: this.step.bars }] }; }
    get picture() { return !this.step.hide || this.shown; }
    // Is this bar's shape on show? From memory: every other bar first, then none.
    // A shape comes back as soon as it has been played right.
    pictured(bar, seg = 0) { return this.picture || !!this.sure[bar + '/' + seg] || (this.step.hide === 'some' && (bar + this.passes) % 2 === 0); }
    // Halfway between seeing a shape and not: only its outline. While the pictures are
    // going, and again after a miss.
    hinted(bar, seg = 0) { return !this.pictured(bar, seg) && (this.step.hide === 'some' || this.misses > 0); }
    // How far through the song's path, from 0 to 1.
    get progress() { return this.i / (this.steps.length - 1); }
  }

  root.Teach = { SongCoach, slowest, ladder, loopOf, chunks, strokes, easiest };
  if (typeof module !== 'undefined') module.exports = root.Teach;
})(typeof globalThis !== 'undefined' ? globalThis : this);
