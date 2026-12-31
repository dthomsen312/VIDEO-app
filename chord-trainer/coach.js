// The lesson engine: decides what to ask for next, when to show or hide the
// picture, when to help, when to rest and when to move up. No page code here.
(function (root) {
  const C = root.Chords || (typeof require !== 'undefined' ? require('./chords.js') : null);
  const DAY = 864e5, GAP = [0, 1, 3, 7, 14, 30];       // days until a chord comes back for review
  const ECHO = 20000;                                   // the same, when naming a chord by ear
  const REVEAL = 5000;                                  // ms of thinking time before the picture returns
  const HIDDEN = ['recall', 'mix', 'review', 'echo'];   // steps played without the picture

  const fresh = () => ({ v: 1, level: 1, at: 0, done: [], best: {}, chords: {}, songs: {}, last: 0, tuned: 0 });

  // Combine progress saved on two devices, keeping the furthest of each.
  function merge(a, b) {
    if (!b || b.v !== 1) return a;
    const newer = (b.last || 0) > (a.last || 0) ? b : a, out = { ...fresh(), ...newer, best: {}, chords: {}, songs: {} };
    out.done = [...new Set([...(a.done || []), ...(b.done || [])])].sort((x, y) => x - y);
    for (const src of [a, b]) for (const k in src.best || {}) out.best[k] = Math.max(out.best[k] || 0, src.best[k]);
    for (const src of [a, b]) for (const k in src.chords || {}) if (C.CHORDS[k] && (!out.chords[k] || (src.chords[k].t || 0) > (out.chords[k].t || 0))) out.chords[k] = { ...src.chords[k] };
    for (const k in out.chords) if ([a, b].some((src) => ((src.chords || {})[k] || {}).met)) out.chords[k].met = true;
    for (const src of [a, b]) for (const k in src.songs || {}) if (!out.songs[k] || (src.songs[k].t || 0) > (out.songs[k].t || 0)) out.songs[k] = { ...src.songs[k] };   // how far into each song
    for (const k in out.songs) if ([a, b].some((src) => ((src.songs || {})[k] || {}).done)) out.songs[k].done = true;                // a star is kept for good
    out.tuned = Math.max(a.tuned || 0, b.tuned || 0);
    return out;
  }

  // Fingers go down one at a time, lowest string first; open strings are
  // checked last because a finger leaning on one is the usual reason it's dull.
  function buildOrder(chord) {
    const played = [0, 1, 2, 3, 4, 5].filter((s) => chord.frets[s] !== 'x');
    const barre = chord.barre ? played.filter((s) => chord.fingers[s] === chord.barre.finger) : [];
    const pressed = played.filter((s) => chord.frets[s] > 0 && !barre.includes(s));
    return [...barre, ...pressed, ...played.filter((s) => chord.frets[s] === 0)];
  }

  class Coach {
    constructor(saved, { now = Date.now, random = Math.random } = {}) {
      this.now = now; this.random = random;
      this.p = saved && saved.v === 1 ? merge(fresh(), saved) : fresh();
      this.queue = []; this.i = 0; this.mode = 'level';
    }

    get level() { return C.LEVELS[this.p.level - 1]; }
    get step() { return this.queue[this.i]; }

    known(before) { return C.chordsUpTo(before); }
    strength(id) { return (this.p.chords[id] || {}).s || 0; }
    // Can you play it at all? Strength is about remembering it quickly, which comes later.
    knows(id) { const c = this.p.chords[id]; return !!c && (c.met === true || c.s > 0); }
    // Played right in a song. From memory it counts towards strength too.
    played(id, fromMemory = false) { if (fromMemory) this.grade(id, true); this.meet(id); }
    meet(id) { const c = (this.p.chords[id] = this.p.chords[id] || { s: 0, due: this.now(), t: this.now() }); c.met = true; }

    // --- planning -------------------------------------------------------------
    plan(n) {
      const L = C.LEVELS[n - 1], old = this.known(n - 1), q = [];
      const pair = L.pair || L.chords.slice(0, 2);
      L.chords.forEach((id, k) => {
        q.push(...this.family(id, [...old, ...L.chords.slice(0, k)]), { kind: 'meet', chord: id }, { kind: 'strum', chord: id, need: 3 }, { kind: 'recall', chord: id, need: 2 });
        if (k < L.chords.length - 1) q.push({ kind: 'rest', secs: 12 });
      });
      q.push({ kind: 'rest', secs: 12 }, { kind: 'switch', seq: this.alternate(pair, 8) });
      if (L.chords.length > 2) q.push({ kind: 'switch', seq: this.alternate([L.chords[0], L.chords[2 - 1]], 6) });
      else if (L.pair && !(L.chords.every((id) => L.pair.includes(id)))) {
        const left = L.chords.find((id) => !L.pair.includes(id));
        q.push({ kind: 'switch', seq: this.alternate([left, L.pair[0]], 6) });
      }
      q.push({ kind: 'rest', secs: 12 }, { kind: 'mix', seq: this.shuffle(L.chords, old, 10) });
      q.push({ kind: 'rest', secs: 12 }, this.byEar(pair, [...L.chords, ...old]));
      q.push({ kind: 'rest', secs: 12 }, { kind: 'timed', pair, secs: 60, goal: L.goal });
      q.push({ kind: 'rest', secs: 10 }, { kind: 'song', seq: [...L.song.chords, ...L.song.chords, ...L.song.chords], label: L.song.label, pattern: L.song.chords });
      q.push({ kind: 'done', secs: 12 });
      q.forEach((s, k) => (s.mark = k));               // where to pick up again next time
      return q;
    }

    // If a new chord grows out of one you know, show that first.
    family(id, known) { const k = C.kin(id, known); return k ? [{ kind: 'kin', ...k, secs: 13 }] : []; }

    alternate(pair, n) { return Array.from({ length: n }, (_, k) => pair[k % 2]); }

    // A shuffled run with no chord twice in a row. New and shaky chords come up
    // more often than ones you already know.
    shuffle(focus, old, n) {
      const pool = [...new Set([...focus, ...old])];
      if (pool.length < 2) return Array(n).fill(pool[0]);
      const w = (id) => (focus.includes(id) ? 3 : 1) + (3 - Math.min(3, this.strength(id))) * 0.7, out = [];
      while (out.length < n) {
        const can = pool.filter((id) => id !== out[out.length - 1]);
        let r = this.random() * can.reduce((s, id) => s + w(id), 0);
        out.push(can.find((id) => (r -= w(id)) <= 0) || can[can.length - 1]);
      }
      return out;
    }

    // Name that chord: hear one of two or three, then play it back. The order is
    // truly random, so it can't be guessed by alternating.
    byEar(pair, known, n = 4) {
      const other = known.find((id) => !pair.includes(id)), picks = other ? [...pair, other] : [...pair];
      const seq = Array.from({ length: n }, () => picks[Math.floor(this.random() * picks.length)]);
      if (new Set(seq).size === 1) seq[n - 1] = picks.find((id) => id !== seq[0]);
      return { kind: 'echo', seq, picks };
    }

    // Earlier chords that are due, weakest first.
    due(limit = 4) {
      const t = this.now();
      return this.known(this.p.level - 1)
        .filter((id) => !this.p.chords[id] || (this.p.chords[id].due || 0) <= t)
        .sort((a, b) => this.strength(a) - this.strength(b)).slice(0, limit);
    }

    start({ tune = false } = {}) {
      this.mode = 'level'; this.before = null;
      this.queue = this.plan(this.p.level);
      this.i = Math.max(0, Math.min(this.p.at, this.queue.length - 1));
      const lead = [];
      if (tune) lead.push({ kind: 'tune' });
      const due = this.due();
      if (due.length && this.now() - this.p.last > 6 * 36e5) lead.push({ kind: 'review', seq: due });
      this.queue.splice(this.i, 0, ...lead);
      this.enter();
    }

    goTo(n) { this.p.level = Math.max(1, Math.min(C.LEVELS.length, n)); this.p.at = 0; this.mode = 'level'; this.before = null; this.queue = this.plan(this.p.level); this.i = 0; this.enter(); }

    practise(id) {
      this.mode = 'free';
      this.queue = [{ kind: 'meet', chord: id }, { kind: 'strum', chord: id, need: 3 }, { kind: 'recall', chord: id, need: 3 }, { kind: 'back', secs: 6 }];
      this.i = 0; this.enter();
    }

    keepFresh() {
      this.mode = 'free';
      this.queue = [{ kind: 'mix', seq: this.shuffle([], this.known(C.LEVELS.length), 16) }, { kind: 'back', secs: 6 }];
      this.i = 0; this.enter();
    }

    // Just the shapes one part of a song needs.
    learnShapes(ids) {
      this.mode = 'free'; const have = Object.keys(C.CHORDS).filter((id) => this.knows(id) && !ids.includes(id));
      this.queue = [...ids.flatMap((id, k) => [...this.family(id, [...have, ...ids.slice(0, k)]), { kind: 'meet', chord: id }, { kind: 'strum', chord: id, need: 3 }, { kind: 'recall', chord: id, need: 2 }]), { kind: 'back', secs: 3 }];
      this.i = 0; this.enter();
    }

    // Time spent paused shouldn't count against anyone.
    resume(ms) { this.since += ms; if (this.began) this.began += ms; }

    tuneNow() { this.queue.splice(this.i, 0, { kind: 'tune' }); this.enter(); }

    // --- moving through a step -------------------------------------------------
    enter() {
      const s = this.step;
      Object.assign(this, { k: 0, misses: 0, shown: false, hint: null, count: 0, began: null, since: this.now(), skipped: [] });
      if (s.kind === 'meet') this.order = buildOrder(C.CHORDS[s.chord]);
      if (s.kind === 'done') this.finishLevel();
      if (this.mode === 'level' && s.mark !== undefined) this.p.at = s.kind === 'done' ? 0 : s.mark;
    }

    // `last` is when you last practised. Opening the page doesn't count, or a new
    // device would look like the one that knows best.
    next() {
      const s = this.step; this.p.last = this.now();
      this.before = this.k > 0 || this.count > 1 ? s : null;          // what there is to look back on
      if (s.kind === 'done') { if (this.p.level < C.LEVELS.length) this.goTo(this.p.level + 1); else this.keepFresh(); return; }
      if (s.kind === 'back') { this.start(); return; }
      if (s.kind === 'tune') this.p.tuned = this.now();
      if (this.i < this.queue.length - 1) this.i++;
      this.enter();
    }

    finishLevel() { if (!this.p.done.includes(this.p.level)) this.p.done.push(this.p.level); }

    get chordId() {
      const s = this.step;
      if (s.chord) return s.chord;
      if (s.seq) return s.seq[Math.min(this.k, s.seq.length - 1)];
      if (s.pair) return s.pair[this.count % 2];
      return null;
    }
    get nextId() {
      const s = this.step;
      if (s.kind === 'echo') return null;                                 // no spoilers
      if (s.seq) return s.seq[this.k + 1] || null;
      if (s.pair) return s.pair[(this.count + 1) % 2];
      return null;
    }
    get prevId() {
      const s = this.step;
      if (s.seq) return s.seq[this.k - 1] || null;
      if (s.pair) return this.count ? s.pair[(this.count + 1) % 2] : null;
      return null;
    }

    // What the ear should be listening for right now.
    get goal() {
      const s = this.step, id = this.chordId;
      if (s.kind === 'kin') return s.open ? { chord: C.CHORDS[s.to] } : null;
      if (!id) return null;
      return s.kind === 'meet' ? { chord: C.CHORDS[id], string: this.order[this.k] } : { chord: C.CHORDS[id] };
    }

    // While you rest or finish a level: the chords you just played, in order, to
    // hear again. A progression keeps its order so it is heard as a pattern.
    get lookBack() {
      const b = this.before;
      if (!b || !['rest', 'done'].includes(this.step.kind)) return null;
      if (b.pattern) return { pattern: true, chords: b.pattern.filter((id, i, all) => id !== all[i - 1]) };
      const all = b.pair || b.picks || b.seq || [b.chord];
      return { pattern: false, chords: [...new Set(all)].slice(0, 4) };
    }

    // Should the finger picture be visible?
    get picture() {
      const kind = this.step.kind;
      return HIDDEN.includes(kind) ? this.shown : true;
    }

    get progress() {
      const s = this.step;
      if (s.kind === 'meet') return [this.k, this.order.length];
      if (s.need) return [this.k, s.need];
      if (s.seq) return [this.k, s.seq.length];
      return null;
    }

    tick() {
      const s = this.step, gone = this.now() - this.since;
      if (s.secs && s.kind !== 'timed' && gone >= s.secs * 1000) { this.next(); return 'step'; }
      if (s.kind === 'timed' && this.began && this.now() - this.began >= s.secs * 1000) return this.endTimed();
      if (HIDDEN.includes(s.kind) && !this.shown && gone > (s.kind === 'echo' ? ECHO : REVEAL)) { this.shown = true; return 'reveal'; }
      return null;
    }

    // How much of a wait is left, from 1 down to 0: thinking time before the
    // picture comes back, and the length of a timed step.
    get thinking() {
      const kind = this.step.kind;
      return HIDDEN.includes(kind) && !this.shown ? Math.max(0, 1 - (this.now() - this.since) / (kind === 'echo' ? ECHO : REVEAL)) : 0;
    }
    get timeLeft() {
      const s = this.step, from = s.kind === 'timed' ? this.began : this.since;
      return !s.secs ? null : from ? Math.max(0, 1 - (this.now() - from) / (s.secs * 1000)) : 1;
    }

    get secondsLeft() {
      const s = this.step;
      if (!s.secs) return null;
      const from = s.kind === 'timed' ? this.began : this.since;
      return from ? Math.max(0, Math.ceil(s.secs - (this.now() - from) / 1000)) : s.secs;
    }

    endTimed() {
      const s = this.step, n = Math.max(0, this.count - 1), lvl = this.p.level;   // first strum isn't a change
      this.p.best[lvl] = Math.max(this.p.best[lvl] || 0, n);
      const tries = (s.tries || 0) + 1, passed = n >= s.goal;
      this.report = { n, goal: s.goal, passed, last: tries >= 3 };
      if (!passed && tries < 3) {
        this.queue.splice(this.i + 1, 0, { kind: 'rest', secs: 15, report: this.report }, { kind: 'switch', seq: this.alternate(s.pair, 6) },
          { kind: 'rest', secs: 10 }, { ...s, tries });
      } else if (this.queue[this.i + 1].kind === 'rest') this.queue[this.i + 1].report = this.report;
      this.next();
      return 'step';
    }

    // A verdict from the ear, or from the "I played it" button.
    hear(ok, hint = null) {
      const s = this.step, id = this.chordId;
      if (s.kind === 'kin') return ok && s.open ? this.gotIt(s) : null;
      if (!id) return null;
      if (s.kind === 'timed' && !this.began) { if (!ok) { this.hint = hint; return 'miss'; } this.began = this.now(); }
      if (!ok) return this.miss(hint);
      const clean = !this.misses && !this.shown;
      if (['recall', 'mix', 'review'].includes(s.kind)) { this.grade(id, clean); this.meet(id); }
      this.hint = null; this.misses = 0; this.shown = false; this.since = this.now();
      if (s.kind === 'timed') { this.count++; return 'good'; }
      this.k++;
      const [k, of] = this.progress;
      if (k >= of) { this.next(); return 'step'; }
      return 'good';
    }

    // Played the new shape straight from the old one: no need to build it up
    // string by string.
    gotIt(s) {
      const n = this.queue[this.i + 1];
      if (n && n.kind === 'meet' && n.chord === s.to) this.i++;
      this.next();
      return 'step';
    }

    miss(hint) {
      const s = this.step, id = this.chordId;
      this.misses++; this.hint = hint;
      if (s.kind === 'timed') return 'miss';
      if (this.misses >= 2) this.shown = true;
      if (s.kind === 'meet') {
        if (this.misses >= 4) return this.moveOn();
        return 'miss';
      }
      if (s.kind === 'echo') return this.misses >= 5 ? this.moveOn() : 'miss';
      // Stuck: go back to one string at a time, once per chord per step.
      if (this.misses === 4 && !(s.helped || []).includes(id)) {
        s.helped = [...(s.helped || []), id];
        const rest = s.seq ? { ...s, seq: s.seq.slice(this.k) } : { ...s, need: s.need - this.k };
        this.queue.splice(this.i, 1, { kind: 'meet', chord: id, helping: true }, rest);
        this.grade(id, false);
        this.enter();
        return 'help';
      }
      if (this.misses >= 7) return this.moveOn();
      return 'miss';
    }

    // Never leave someone stuck: skip this one without credit.
    moveOn() {
      const id = this.chordId;
      if (id && !['meet', 'echo'].includes(this.step.kind)) this.grade(id, false);
      this.hint = null; this.misses = 0; this.shown = false; this.since = this.now(); this.skipped.push(this.k); this.k++;
      const p = this.progress;
      if (!p || p[0] >= p[1]) { this.next(); return 'step'; }
      return 'moved';
    }

    grade(id, clean) {
      const t = this.now(), c = this.p.chords[id] || { s: 0, due: 0 };
      if (clean && (c.s === 0 || t >= c.due)) { c.s = Math.min(5, c.s + 1); c.due = t + GAP[c.s] * DAY; }
      else if (!clean) { c.s = Math.max(0, c.s - 1); c.due = t; }
      c.t = t;
      this.p.chords[id] = c;
    }
  }

  root.Coach = Coach;
  Coach.merge = merge; Coach.fresh = fresh; Coach.buildOrder = buildOrder; Coach.REVEAL = REVEAL; Coach.HIDDEN = HIDDEN;
  if (typeof module !== 'undefined') module.exports = Coach;
})(typeof globalThis !== 'undefined' ? globalThis : this);
