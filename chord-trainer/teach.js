// Teaches one song, smallest piece first: hear a loop, then its strum one stroke
// at a time, then one bar, then bars joined up, then the loop from memory, then
// the whole song. There is no clock: every stroke waits until it has been played.
// Decides what comes next and when it is right. No page code here.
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

  // The app shows things at a share of the record's speed: slow enough to follow with your eyes.
  const slowest = (song) => Math.max(0.35, Math.min(0.7, 70 / song.bpm));
  const WAY = { sure: 0.7, wrong: 0.15, tries: 2 };      // how sure of a strum's direction: enough to tick it, enough to ask again, and how often to ask
  const OUTLINE = 20000, REVEAL = 40000;                // ms of quiet before a hidden shape comes back by itself, first as an outline

  class SongCoach {
    // known(id): can they already play this chord? at: where they got to last time.
    // got: the steps they were heard playing right, so the rest can be shown as only passed by.
    // tries: strums that may go wrong before it shows you. hard: easy keeps every shape up, hard gives no hints by itself.
    constructor(song, { at = 0, got = [], known = () => false, now = Date.now, tries = 1, hard = 'medium' } = {}) {
      this.tries = tries; this.hard = hard;
      this.got = new Set(got); this.right = false; this.song = song; this.now = now; this.known = known; this.steps = this.plan(); this.i = Math.max(0, Math.min(at, this.steps.length - 1)); this.enter();
    }

    plan() {
      const { sections, strum } = this.song, q = [], met = new Set(), learned = new Set(), seen = new Set();
      this.slow = +slowest(this.song).toFixed(2); this.whole = S.whole(this.song, 36);
      sections.forEach((s, part) => {
        const loop = loopOf(s.bars), ids = [...new Set(loop.flatMap((b) => b.split(' ')))], fresh = ids.filter((id) => !met.has(id));
        const label = { part, name: s.name };
        if (seen.has(loop.join('|'))) return; seen.add(loop.join('|'));             // the same bars again under another name
        if (fresh.length) q.push({ kind: 'shapes', ids: fresh, ...label });
        ids.forEach((id) => met.add(id));
        if (loop.every((b) => learned.has(b)) && loop.length === 1) return;
        q.push({ kind: 'listen', bars: loop, ...label });
        if (!part) q.push({ kind: 'stroke', bars: [easiest(ids)], need: 3, ...label });
        const parts = chunks(loop);
        parts.forEach((bars, ci) => {
          bars.forEach((bar, bi) => {
            const isNew = !learned.has(bar); learned.add(bar);
            if (isNew) q.push({ kind: 'bar', bars: [bar], from: bi ? bars[bi - 1] : null, at: ci * 4 + bi, need: 2, ...label });
            if (bi % 2 === 1 && bars.length > 2) q.push({ kind: 'run', bars: bars.slice(bi - 1, bi + 1), at: ci * 4 + bi - 1, need: 1, ...label });
          });
          if (parts.length > 1) q.push({ kind: 'run', bars, at: ci * 4, need: 1, ...label });
        });
        if (parts.length === 1 && loop.length > 1) q.push({ kind: 'run', bars: loop, need: 1, ...label });
        if (loop.length > 1) q.push({ kind: 'run', bars: loop, need: 2, hide: 'some', ...label });      // the pictures go a few at a time
        q.push({ kind: 'run', bars: loop, need: loop.length > 1 ? 1 : 2, hide: 'all', ...label });
      });
      q.push({ kind: 'whole', bars: S.flat(this.whole).map((b) => b.chords.join(' ')), need: 1 });
      return q.map((s, n) => ({ ...s, n, strum }));
    }

    get step() { return this.steps[this.i]; }
    get waiting() { return ['stroke', 'bar', 'run', 'whole'].includes(this.step.kind); }        // moves on stroke by stroke, no clock

    enter() {
      const s = this.step;
      this.passes = 0; this.marks = []; this.misses = 0; this.since = this.now();
      this.list = s.bars ? strokes(s.bars, s.strum) : [];
      this.begin();
    }
    begin() { this.k = 0; this.sure = {}; this.peeked = {}; this.ways = {}; this.turned = 0; }      // sure: chords heard right. peeked: hidden shapes shown again. ways: strokes heard going the right way (1) or the other (-1), or let through after it asked for them (0)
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
      this.misses = this.turned = 0; this.since = this.now(); this.k++;
      if (this.k < this.list.length) return 'good';
      this.passes++; this.marks.push(this.right = this.list.every((q) => this.sure[q.bar + '/' + q.seg]));
      if (this.passes >= this.step.need) return this.next(this.right);
      this.begin(); return 'again';
    }
    // Which way did the strum go? down: from 0, surely up, to 1, surely down, or null when that
    // couldn't be heard. True means: ask for this stroke again. Only while learning the strum or one bar,
    // only when it is sure, never when you are playing on, and only as often as you gave yourself tries (twice at least), in case it is the one that's wrong.
    way(down, playingOn = false) {
      const s = this.stroke; if (!s) return false;
      const key = s.bar + '/' + s.slot, right = typeof down !== 'number' ? 0.5 : s.up ? 1 - down : down; delete this.ways[key];
      if (right > WAY.sure) this.ways[key] = 1;
      if (right >= WAY.wrong) return false;
      if (playingOn || !['stroke', 'bar', this.hard === 'hard' ? 'run' : ''].includes(this.step.kind)) { this.ways[key] = -1; return false; }
      if (this.turned >= Math.max(WAY.tries, this.tries)) { this.ways[key] = 0; return false; }
      this.ways[key] = -1; this.turned++; this.since = this.now(); return true;
    }
    // However many times it takes, it stays on this chord. After as many as you chose, a hidden shape comes back.
    miss() { this.misses++; this.since = this.now(); if (this.clue) this.peek(); return 'miss'; }
    get fails() { return this.misses + this.turned; }
    get clue() { return this.fails >= this.tries; }
    choose(tries, hard) { this.tries = tries; this.hard = hard; if (this.clue) this.peek(); }

    // The bars this step is made of, as a song the app can play. bar: only that one.
    clip(bar = null) { return { ...this.song, sections: [{ name: this.step.name || '', bars: bar === null ? this.step.bars : [this.step.bars[bar]] }] }; }
    get here() { const s = this.stroke; return s ? s.bar + '/' + s.seg : ''; }
    // You asked to see it, or missed it twice, or have been quiet for a good while.
    peek() { if (!this.step.hide || !this.here || this.pictured(...this.here.split('/').map(Number))) return false; this.peeked[this.here] = true; return true; }
    help() { return this.hard !== 'hard' && this.now() - this.since > REVEAL && this.peek(); }
    // Is this bar's shape on show? From memory: every other bar first, then none.
    // A shape comes back as soon as it has been played right.
    pictured(bar, seg = 0) { const key = bar + '/' + seg; return !this.step.hide || this.hard === 'easy' || !!this.sure[key] || !!this.peeked[key] || (this.step.hide === 'some' && (bar + this.passes) % 2 === 0); }
    // Halfway between seeing a shape and not: only its outline. While the pictures are
    // going, after a miss, and after a quiet spell.
    hinted(bar, seg = 0) { const key = bar + '/' + seg; return !this.pictured(bar, seg) && ((this.hard !== 'hard' && (this.step.hide === 'some' || this.now() - this.since > OUTLINE)) || (this.clue && key === this.here)); }
    // How far through the song's path, from 0 to 1.
    get progress() { return this.i / (this.steps.length - 1); }
  }

  root.Teach = { SongCoach, WAY, slowest, OUTLINE, REVEAL, loopOf, chunks, strokes, easiest };
  if (typeof module !== 'undefined') module.exports = root.Teach;
})(typeof globalThis !== 'undefined' ? globalThis : this);
