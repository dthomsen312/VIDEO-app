// Says chord names out loud, from the clips in voice-clips.js. Everything is
// timed on the audio clock so a name can land exactly before a chord sounds.
(function (root) {
  const LEAD = 0.03, AFTER_PHRASE = 0.06, BETWEEN = 0.3, TAKE_IN = 1.5;                // seconds

  // When each clip starts and when the last one ends. Phrases start with "_".
  function plan(at, words, from = 0) {
    let t = from;
    const parts = words.filter((w) => at[w]).map((w, i, all) => {
      const part = { word: w, start: t, length: at[w][1] };
      t += at[w][1] + (i === all.length - 1 ? 0 : all[i + 1] === '_next' ? TAKE_IN : w[0] === '_' ? AFTER_PHRASE : BETWEEN);
      return part;
    });
    return { parts, end: t };
  }

  class Speaker {
    constructor(clips = root.VoiceClips) { this.clips = clips; this.sound = null; this.live = []; }
    get ready() { return !!this.sound; }
    load(ctx) {
      if (!this.loading) this.loading = (async () => {
        const raw = atob(this.clips.mp3), bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        this.sound = await ctx.decodeAudioData(bytes.buffer);
      })().catch(() => { this.loading = null; });                          // names stay on screen either way
      return this.loading;
    }
    length(words) { return plan(this.clips.at, words).end; }
    // Speak from audio time `from`, cutting off anything still being said.
    // Returns the time it finishes, or `from` when it can't speak.
    say(ctx, words, from = ctx.currentTime + 0.03) {
      this.stop();
      if (!this.sound) return from;
      const { parts, end } = plan(this.clips.at, words, from);
      for (const p of parts) {
        const src = ctx.createBufferSource(); src.buffer = this.sound; src.connect(ctx.destination);
        src.start(p.start, Math.max(0, this.clips.at[p.word][0] - LEAD), p.length + LEAD + 0.05); this.live.push(src);
      }
      return end;
    }
    stop() { this.live.forEach((s) => { try { s.stop(); } catch { /* finished */ } }); this.live = []; }
  }

  root.Speaker = Speaker; Speaker.plan = plan;
  if (typeof module !== 'undefined') module.exports = Speaker;
})(typeof globalThis !== 'undefined' ? globalThis : this);
