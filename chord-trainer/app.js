{
  const { CHORDS, LEVELS, STRING_NAMES, FINGER_NAMES, OPEN_MIDI, moves } = Chords;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const KEY = 'chord-trainer-v1';

  // --- saved progress: this browser first, then your Claude account if there is one
  const disk = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const prefs = { lefty: false, hand: true, voice: true, tries: 1, ...disk.prefs };
  if (!prefs.hard) prefs.hard = { forgiving: 'easy', strict: 'hard' }[prefs.strict] || 'medium';      // it used to be a list at the bottom of the page
  const EAR = { easy: 'forgiving', medium: 'normal', hard: 'strict' }, setEar = () => { prefs.strict = EAR[prefs.hard]; if (ear) ear.strictness = prefs.strict; };
  const coach = new Coach(disk.progress);
  let mySongs = (Array.isArray(disk.songs) ? disk.songs : []).map((s) => Songs.clean(s).song).filter(Boolean);
  let cloud = null, saveTimer = 0, saving = false;
  const keepLocal = () => { try { localStorage.setItem(KEY, JSON.stringify({ progress: coach.p, prefs, songs: mySongs.slice(0, 40) })); } catch { /* private window */ } };
  function save() {
    keepLocal(); clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      if (!cloud || saving) { if (saving) save(); return; }
      saving = true;
      try { await cloud.db.doc(`data/users/${cloud.id}/progress`).set({ p: JSON.parse(JSON.stringify(coach.p)) }); } catch { /* stays on this device */ }
      saving = false;
    }, 2500);
  }

  // --- sound -----------------------------------------------------------------
  let ctx = null, analyser = null, stream = null, ear = null, buf = null, mic = 'off', voices = new Map();
  const setMic = (v) => { mic = v; document.body.classList.toggle('deaf', v !== 'on'); }; setMic('off');   // nothing turns green while nobody is listening
  const speaker = new Speaker();
  const audio = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); speaker.load(ctx); if (ctx.state === 'suspended') ctx.resume(); return ctx; };

  function voice(midi) {                                 // a plucked string, made from scratch
    if (voices.has(midi)) return voices.get(midi);
    const sr = ctx.sampleRate, per = sr / (440 * 2 ** ((midi - 69) / 12)) - 0.5, len = Math.floor(per), frac = per - len;
    const out = ctx.createBuffer(1, Math.floor(sr * 2.6), sr), y = out.getChannelData(0), ex = new Float32Array(len), pick = Math.floor(len * 0.17) || 1;
    let soft = 0; for (let i = 0; i < len; i++) ex[i] = (soft += 0.3 * (Math.random() * 2 - 1 - soft)) * 2;
    for (let i = 0; i < y.length; i++) {
      const a = i >= len ? y[i - len] : 0, b = i > len ? y[i - len - 1] : 0, c = i > len + 1 ? y[i - len - 2] : 0;
      y[i] = (i < len ? (ex[i] - (i >= pick ? ex[i - pick] : 0)) * 0.6 : 0) + 0.498 * ((1 - frac) * a + frac * b + (1 - frac) * b + frac * c);
    }
    voices.set(midi, out); return out;
  }
  let bus = null, live = [];
  function strumSound(chord, { up = false, gain = 1, gap = 0.022, only = null, at = ctx.currentTime + 0.02, length = 0, capo = 0 } = {}) {
    if (!bus) { bus = ctx.createGain(); bus.gain.value = 0.32; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; bus.connect(lp); lp.connect(ctx.destination); }
    let strings = [0, 1, 2, 3, 4, 5].filter((s) => chord.frets[s] !== 'x' && (only === null || s === only));
    if (up) strings = strings.reverse().slice(0, 4);
    live.forEach((n) => { try { n.g.gain.setTargetAtTime(0, at, 0.02); n.s.stop(at + 0.15); } catch { /* finished */ } }); live = [];
    strings.forEach((s, k) => {
      const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = voice(Chords.midiAt(chord, s) + capo); g.gain.value = gain * (up ? 0.7 : 1);
      src.connect(g); g.connect(bus); src.start(at + k * gap); live.push({ s: src, g });
      if (length) { g.gain.setTargetAtTime(0, at + length - 0.25, 0.06); src.stop(at + length + 0.1); }
    });
    const secret = view === 'lessons' && coach.step.kind === 'echo' && !coach.shown;       // don't give the shape away
    setTimeout(() => guitar.strike(secret ? [0, 1, 2, 3, 4, 5] : strings, up ? 0.6 : 0.9), Math.max(0, (at - ctx.currentTime) * 1000));
  }
  function hush() { live.forEach((n) => { try { n.s.stop(); } catch { /* finished */ } }); live = []; }
  function clickSound(strong) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.value = strong ? 1900 : 1400; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.04); }

  // --- hearing it back -------------------------------------------------------
  // Whatever a lesson plays through the speaker goes through tell(), so the
  // microphone knows when it is hearing the app and not the guitar.
  let talkUntil = 0, deafUntil = 0, lastStep = null, look = null, yourTurn = false, family = null, held = null;
  const READY = 650;                                       // ms after the app falls silent before a strum can be told from its echo
  const MODEL = 1.7;                                       // seconds a demonstrated chord rings
  function tell(words, { model = null, only = null, pause = 0.12, changed = false, capo: at0 = 0 } = {}) {
    if (!ctx || (!model && !(prefs.voice && speaker.ready && words.length))) return;
    hush(); let at = ctx.currentTime + 0.03;
    if (prefs.voice && words.length) at = speaker.say(ctx, words, at) + pause; else speaker.stop();
    if (model) { strumSound(model, { at, only, gap: 0.05, length: MODEL, capo: at0 }); at += MODEL; }
    talkUntil = performance.now() + (at - ctx.currentTime + (ctx.outputLatency || 0.03) + 0.12) * 1000;   // plus a little echo
    if (ear) ear.talkOver(talkUntil, changed && !model);
    deafUntil = ear && changed && !model ? 0 : talkUntil;
    yourTurn = !!model;                                    // it can't hear you over a demonstration, so say when it's done
  }

  // Say what was just played while it still rings, then name (or play) whatever
  // comes next when you have to produce it from memory.
  function cue(was = null) {
    const s = coach.step, id = coach.chordId, fresh = s !== lastStep, same = !!was && was.id === id, words = was ? [was.id] : [];
    const met = lastStep && lastStep.kind === 'kin'; lastStep = s; look = family = null;
    if (fresh && prefs.voice && speaker.ready && coach.lookBack) return listenBack(words, coach.lookBack);
    if (s.kind === 'kin') { say(''); family = { step: s, on: false }; tell([...words, s.from], prefs.voice ? { model: CHORDS[s.from], pause: was ? 1 : 0.12 } : {}); family.next = Math.max(talkUntil + 150, performance.now() + 2600); return; }
    if (!id) return tell(words);
    const name = () => words.push(...(was ? ['_next'] : []), id);
    let model = null;
    if (s.kind === 'echo') { model = CHORDS[id]; if (fresh) words.push('_which'); }
    else if (s.kind === 'meet') { if (fresh && !s.helping) { if (!met) { name(); if (prefs.voice) model = CHORDS[id]; } } }
    else if (!same && (fresh || ['recall', 'mix', 'review'].includes(s.kind))) name();
    tell(words, { model, pause: s.kind === 'echo' ? (was ? 1.7 : 0.5) : 0.12, changed: !same });
  }

  // While your hand rests: each chord you just played, named, shown and heard.
  function listenBack(words, back) {
    tell([...words, back.pattern ? '_pattern' : '_played']);
    look = { step: coach.step, chords: back.chords, pattern: back.pattern, i: -1, next: talkUntil };
  }
  function lookTick(t) {
    if (look.step !== coach.step) { look = null; return; }
    if (t < look.next) return;
    if (++look.i >= look.chords.length) look = null;
    else { const id = look.chords[look.i]; tell([id], { model: CHORDS[id] }); look.next = talkUntil + 200; }
    render();
  }

  // "You already know this": first the shape you know, then how it turns into
  // the new one.
  function familyTick(t) {
    if (family.step !== coach.step) { family = null; return; }
    if (family.on || t < family.next) return;
    family.on = family.step.open = true; arm(); render(); tell([family.step.to], prefs.voice ? { model: CHORDS[family.step.to] } : {});
  }

  // Keep the chord you just played on screen long enough to take it in. Nobody is kept waiting: playing the next one ends it.
  function hold(id, tone, picks = null) { held = { id, tone, picks, until: performance.now() + Math.max(tone === 'bad' ? 1000 : 2600, prefs.voice ? speaker.length([id]) * 1000 + (tone === 'good' ? 1300 : 200) : 0), show: tone !== 'bad' }; }

  let refused = false;                                     // asked for the microphone and didn't get it
  async function openMic() {
    if (mic === 'on') return true;
    audio();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      setMic('off'); refused = true;
      say(e && e.name === 'NotFoundError' ? "I can't find a microphone. Plug one in, or practise without it."
        : "The microphone isn't available. If you just allowed it, press Start again. In the Claude phone app it can't be used, so open this page in Safari or Chrome.", 'warn');
      return false;
    }
    ear = new Listen.Ear(ctx.sampleRate, prefs.strict); ringing = new Listen.Ringing(ctx.sampleRate); strokes = new Listen.Strokes(ctx.sampleRate);
    analyser = ctx.createAnalyser(); analyser.fftSize = ear.size; buf = new Float32Array(ear.size);
    ctx.createMediaStreamSource(stream).connect(analyser);
    stream.getAudioTracks()[0].addEventListener('ended', () => {
      setMic('off'); pause(); if (rec && rec.phase === 'hearing') { dropMedia(); rec.phase = 'failed'; recSay('The microphone stopped. Plug it back in and try again.'); paintRec(); }
      if (view === 'songs') { const going = !!teacher; if (!tape || !tape.on) stopSong(); render(); if (!going) return; }
      say(`The microphone stopped. Plug it back in, then press ${$(view === 'songs' ? 'learn' : 'go').textContent.trim()}.`, 'warn');
    });
    setMic('on'); refused = false;
    return true;
  }

  // --- the page ---------------------------------------------------------------
  const guitar = new Guitar($('guitar'));
  let view = 'lessons', running = false, pausedAt = 0, flash = 0, liftTimer = 0, song = null, player = null, afterSong = null, tuner = null, tuneFrom = null, tuneGo = null, capo = new Listen.Capo(0, []), turnNo = 0, looking = 0;

  function say(text, tone = '') { $('msg').textContent = text; $('msg').dataset.tone = tone; }
  const theString = (s) => `${STRING_NAMES[s]} string`;

  function hintText(h, chord) {
    if (!h) return 'Not quite. Try again.';
    const f = h.finger ? `${FINGER_NAMES[h.finger]} finger` : '';
    switch (h.kind) {
      case 'open': return `The ${theString(h.string)} sounds open. Press your ${f} down harder, close to the fret.`;
      case 'high': if (!h.finger) return `The ${theString(h.string)} sounds a little high. It may need tuning.`; return `Your ${f} sounds one fret too high. Slide it back towards the headstock.`;
      case 'low': if (!h.finger) return `The ${theString(h.string)} sounds a little low. It may need tuning.`; return `Your ${f} sounds one fret too low. Slide it up towards the body.`;
      case 'extra': return `There's an extra finger on the ${theString(h.string)}. Lift it so that string rings open.`;
      case 'skip': return `The ${theString(h.string)} rang too. Leave that one out.`;
      case 'quiet': return h.finger ? `I can't hear the ${theString(h.string)} clearly. Press your ${f} closer to the fret.` : `The ${theString(h.string)} isn't ringing. Check that no finger is leaning on it.`;
      case 'muffled': return h.finger ? 'That was muffled. Press closer to the fret and pluck again.' : 'That was muffled. Check that no finger is leaning on it.';
      case 'string': return `That was the ${theString(h.other)}. Try the ${theString(h.string)}.`;
      case 'part': return `Only the thin strings sounded. Start at the ${theString(h.silent[0])} and go all the way across.`;
      case 'capo': return h.at ? `That sounds like a capo on fret ${h.at}. This song has it on fret ${capo.fret}.` : `Is the capo on fret ${capo.fret}? Check, then play it again.`;
      case 'single': return `I only heard one note. Strum across all the strings of ${chord.name}.`;
      default: return 'Not quite. Check each finger against the picture and strum again.';
    }
  }

  function strumText(chord) {
    const first = chord.frets.findIndex((f) => f !== 'x');
    return first === 0 ? 'Strum all six strings, thick to thin.' : `Start your strum at the ${theString(first)}. Leave out ${first === 1 ? 'the crossed-out string' : 'the crossed-out strings'}.`;
  }

  // What to put on screen for the current step.
  function words() {
    const s = coach.step, id = coach.chordId, c = id && CHORDS[id];
    if (look && look.i >= 0) return [CHORDS[look.chords[look.i]].name, s.kind === 'done' ? `Level ${coach.p.level} done. Hear your pattern` : 'Listen back', 'Rest your hand. Say each name out loud as you hear it.'];
    switch (s.kind) {
      case 'tune': return ['Tune', tuner ? `Pluck the ${theString(tuner.s)}` : 'Tune up', 'An out-of-tune guitar sounds wrong even when your fingers are right.'];
      case 'kin': {
        const a = CHORDS[s.from], b = CHORDS[s.to];
        return [family && family.on ? b.name : a.name, family && family.on ? `Now it's ${b.name}` : `You know ${a.name}`,
          { dot: `${b.name} is ${a.name} with one small change.`, over: `${b.name} is the same shape on the next strings.`, finger: `Only one finger moves.`, nut: `${b.name} is ${a.name} pushed up the neck, with your index finger flat behind it.` }[s.like]];
      }
      case 'meet': {
        const str = coach.order[coach.k], fr = c.frets[str], f = c.fingers[str], lead = s.helping && !coach.k ? "Let's slow it down. " : '';
        const isBarre = c.barre && f === c.barre.finger;
        if (!fr) return [c.name, `Pluck the open ${theString(str)}`, 'It should ring clearly. If it is dull, a finger is leaning on it.'];
        if (isBarre && coach.k) return [c.name, `Keep the barre down. Pluck the ${theString(str)}`, 'Roll your index finger slightly onto its side if it buzzes.'];
        return [c.name, isBarre ? `${lead}Lay your index finger flat across fret ${fr}` : `${lead}${cap(FINGER_NAMES[f])} finger: ${theString(str)}, fret ${fr}`,
          `Press just behind the metal fret, then pluck ${isBarre ? `the ${theString(str)}` : 'that one string'} over the sound hole.`];
      }
      case 'strum': return [c.name, `Strum ${c.say}`, coach.k ? 'Lift your whole hand off, set it down again, then strum.' : strumText(c)];
      case 'recall': return [c.name, 'Now from memory', coach.shown ? 'Here it is again. Set it down and strum.' : 'Picture the shape first, then play it. Tap the eye whenever you want to see it.'];
      case 'review': return [c.name, 'Quick warm-up', 'Chords you already know. Play this one from memory.'];
      case 'mix': return [c.name, `Play ${c.say}`, coach.shown ? 'Here it is. Set it down and strum.' : 'Mixed up on purpose. Tap the eye whenever you want to see it.'];
      case 'echo': {
        const kinds = new Set(s.picks.map((p) => /m(?!aj)/.test(p)));
        return [coach.shown ? c.name : '?', 'Which chord is this?', coach.shown ? `It's ${c.say}. Play it back.` : `Listen, then play it back.${kinds.size > 1 ? ' Minor chords sound darker. Major chords sound brighter.' : ''}`];
      }
      case 'switch': case 'song': {
        const p = coach.prevId, m = p && moves(CHORDS[p], c), names = (list) => `${list.map((f) => FINGER_NAMES[f]).join(' and ')} finger${list.length > 1 ? 's' : ''}`;
        const tip = !m ? strumText(c) : m.stay.length ? `Keep your ${names(m.stay)} planted. Only the rest move.` : m.slide.length ? `Slide your ${names(m.slide)} along its string without lifting.`
          : m.block ? `Your ${names(m.block.fingers)} hop together, in the same shape.` : 'Move all your fingers together, not one by one.';
        return [c.name, p && p !== id ? `Change to ${c.name}` : `Strum ${c.name}`, s.kind === 'song' ? `${s.label}. ${tip}` : tip];
      }
      case 'rest': return ['', 'Rest your hand', 'Shake it out. Tap the gold button when you feel like carrying on.'];
      case 'done': { const n = LEVELS[coach.p.level]; return ['', `Level ${coach.p.level} done`, n ? `Next: ${n.title}. ${n.why}` : 'That was the last level. Next up: a mix of everything to keep it fresh.']; }
      case 'back': return ['', 'Nice work', afterSong ? 'Back to your song.' : 'Back to your level.'];
    }
  }

  function render() {
    paintTries(); if (view === 'songs') return renderSong();
    if (look && look.step !== coach.step) look = null;
    const s = coach.step, id = coach.chordId, c = id && CHORDS[id], [big, head, detail] = words(), kept = held && held.show ? CHORDS[held.id] : null;
    $('name').textContent = kept ? kept.name : big; $('name').classList.toggle('wide', $('name').textContent.length > 4); $('name').classList.toggle('good', !!kept && held.tone === 'good'); $('task').textContent = kept ? `${held.tone === 'good' ? 'That was' : 'This is'} ${kept.say}` : head; $('detail').textContent = kept ? '' : detail;
    const meet = s.kind === 'meet', str = meet ? coach.order[coach.k] : null;
    // While building a shape, only the fingers placed so far are down.
    const fingers = meet ? [...new Set(coach.order.slice(0, coach.k + 1).map((q) => c.fingers[q]).filter(Boolean))] : null;
    const nid = coach.nextId, moving = ['switch', 'song'].includes(s.kind), kin = s.kind === 'kin' ? s : null, grown = kin && family && family.on;
    const heard = look && look.i >= 0 ? CHORDS[look.chords[look.i]] : null, secret = s.kind === 'echo' && !coach.shown, after = s.kind === 'done' && !look ? LEVELS[coach.p.level] : null, asking = running && !kept && coach.thinking > 0;
    const show = kept || heard || (kin && CHORDS[grown ? kin.to : kin.from]) || c || (nid && CHORDS[nid]) || CHORDS[(after || coach.level).chords[0]];
    const change = moving && !kept && coach.prevId && coach.prevId !== id ? CHORDS[coach.prevId] : grown ? CHORDS[kin.from] : null;
    guitar.set({ chord: s.kind === 'tune' ? { frets: [0, 0, 0, 0, 0, 0], fingers: [0, 0, 0, 0, 0, 0] } : show, fingers: kept ? null : fingers, picture: s.kind !== 'tune' && (!!kept || !!heard || !!kin || !!after || (!!c && coach.picture)) && prefs.hand,
      blank: running && !!c && !coach.picture && !asking && !kept && !secret, tuned: s.kind === 'tune' && tuner ? tuner.s : 0,
      from: change, like: grown ? kin.like : null, ask: asking ? () => (running ? coach.thinking : 1) : null, plain: secret, count: null,
      pluck: s.kind === 'tune' ? (tuner ? tuner.s : 0) : kept ? null : str, pick: kept || !running ? null : s.kind === 'tune' || meet ? 'pluck' : c || grown ? 'strum' : null });
    $('lap').classList.toggle('coming', !!after);
    const then = s.kind === 'rest' && !look ? coach.queue[coach.i + 1] : null, later = then && !HIDDEN.includes(then.kind) ? then.chord || (then.seq || [])[0] : null;
    const soon = after ? after.chords[0] : later ? later : kept && held.tone === 'good' && moving && id !== held.id ? id : !kept && nid && nid !== id && coach.picture ? nid : null;
    $('next').hidden = !soon;
    if (soon) { $('nextword').textContent = after ? 'Next level' : 'Next'; $('nextname').textContent = CHORDS[soon].name; $('nextpic').innerHTML = Guitar.mini(CHORDS[soon], prefs.lefty); }
    fingerKey(!look && !kin && s.kind !== 'echo' && c, meet && c.fingers[str], coach.picture || kept);
    const mine = afterSong ? Songs.chordsIn(afterSong.song) : null;           // the song you came from: its shapes, filling in green as you get them
    if (held && held.picks) picks(held.picks, held.picks.indexOf(held.id), held.tone);
    else if (mine && !look && s.kind !== 'echo') picks(mine, mine.indexOf(kept ? kept.id : kin ? kin.to : id), kept ? 'good' : 'now', { known: mine.filter((q) => coach.knows(q)), blank: !!c && !coach.picture && !kept });
    else if (s.kind === 'song' && !look) picks(s.pattern || s.seq, (coach.k + (kept ? -1 : 0) + s.seq.length) % (s.pattern || s.seq).length, kept ? 'good' : 'now', { round: true });      // the whole pattern, and where you are in it
    else picks(s.kind === 'echo' ? s.picks : look ? look.chords : kin ? [kin.from, kin.to] : null, s.kind === 'echo' ? (coach.shown ? s.picks.indexOf(id) : -1) : look ? look.i : kin ? +!!grown : -1);
    const p = coach.progress;
    const dots = (n, cls) => Array.from({ length: n }, (_, i) => `<i class="${cls(i)}"></i>`).join('');
    $('pips').innerHTML = s.kind === 'done' ? LEVELS.map((l, i) => `<i class="lv ${i + 1 === coach.p.level ? 'done pop' : coach.p.done.includes(i + 1) ? 'done' : i === coach.p.level ? 'now' : ''}">${i + 1}</i>`).join('')
      : p && c ? dots(p[1], (i) => (i < p[0] ? 'done' : i === p[0] ? 'now' : '')) : '';
    $('tuner').hidden = s.kind !== 'tune'; if (s.kind === 'tune') headstock(tuner ? tuner.s : 0); $('stripnote').hidden = $('strip').hidden = $('chart').hidden = $('songcontrols').hidden = true; $('controls').hidden = false;
    $('go').hidden = running && mic === 'on'; label('go', mic === 'on' || pausedAt ? 'Carry on' : 'Start listening');
    $('go').className = running ? '' : refused ? 'denied' : 'main'; $('manual').className = refused ? 'main' : ''; $('manual').hidden = running || mic === 'on'; $('tick').hidden = mic === 'on' || !(running && (c || grown)); $('played').hidden = !(running && (c || grown)); $('skip').hidden = $('pause').hidden = !running; $('slowly').hidden = !(running && coach.offer);
    $('played').className = mic === 'on' ? '' : 'main'; label('played', mic === 'on' ? 'Count it anyway' : 'I played it');
    $('listen').hidden = !c; label('listen', s.kind === 'echo' ? 'Hear it again' : 'Hear it'); const covered = running && coach.lost && !coach.shown; $('peek').hidden = !c; label('peek', covered ? 'Show me' : prefs.hand ? 'Hide fingers' : 'Show fingers'); $('peek').classList.toggle('on', prefs.hand || covered);
    $('ear').classList.toggle('on', running && mic === 'on' && (!!coach.goal || s.kind === 'tune'));
    levels();
  }

  // Which number is which finger: longest finger, tallest bar. The ones this
  // shape needs are lit, and the one to put down now bounces. When you play from
  // memory the bars wait here for you to put them on the neck yourself.
  function fingerKey(chord, now = 0, placed = true) {
    $('key').hidden = !chord || !prefs.hand;
    if (!chord) return;
    const html = [1, 2, 3, 4].map((f) => `<span class="${f === now ? 'now' : chord.fingers.includes(f) ? '' : 'idle'}"><b style="--c:${Guitar.COLORS[f]}">${f}</b>${cap(FINGER_NAMES[f])}</span>`).join('');
    if (fingerKey.last !== html) $('key').innerHTML = fingerKey.last = html;
    $('key').classList.toggle('waiting', !placed);
  }

  // A row of shapes: the choices when naming a chord, or the pattern being replayed.
  function picks(list, on, tone = 'now', { known = [], blank = false, round = false } = {}) {
    $('picks').hidden = !list; $('picks').classList.toggle('round', round); $('picks').style.setProperty('--n', list ? list.length : 0); if (!list) return;
    const key = list.join() + prefs.lefty;
    if (picks.key !== key) { picks.key = key; $('picks').innerHTML = list.map((id) => `<button type="button" data-pick="${id}">${CHORDS[id].name}${Guitar.mini(CHORDS[id], prefs.lefty)}</button>`).join(''); }
    [...$('picks').children].forEach((d, i) => (d.className = `${i === on ? tone : ''} ${known.includes(list[i]) ? 'known' : ''} ${blank && i === on ? 'blank' : ''}`));
  }

  function levels() {
    const html = LEVELS.map((l) => {
      const here = l.id === coach.p.level && coach.mode === 'level';
      return `<li><button data-level="${l.id}" class="${here ? 'here' : ''}"${here ? ' aria-current="step"' : ''}><strong>${l.id}. ${l.title}</strong><em>${coach.p.done.includes(l.id) ? 'Done' : here ? 'Now' : ''}</em><span>${l.chords.map((c) => CHORDS[c].name).join(', ')}</span></button></li>`;
    }).join('');
    if (levels.last !== html) $('levels').innerHTML = levels.last = html;
  }

  const arm = () => { if (ear) ear.expect(view === 'lessons' && running ? coach.goal : null); if (coach.step.kind === 'tune' && !tuner) tuner = { s: 0, ok: 0, seen: 0 }; if (coach.step.kind !== 'tune') tuner = null; };

  // The ring round the badge and the listening dot are cream while listening, and take a colour only when something has been judged.
  function mark(tone) { $('stage').dataset.heard = tone; clearTimeout(mark.timer); mark.timer = setTimeout(() => { $('stage').dataset.heard = ''; }, 650); }
  function good(text, dots = false) {                    // dots: the shape on screen is the one you just played
    mark('good'); $('stage').classList.toggle('yes', dots); clearTimeout(flash); if (!(dots && held && held.show)) flash = setTimeout(() => $('stage').classList.remove('yes'), 450);      // a chord being held stays green all the while
    say(text);
  }
  const HIDDEN = Coach.HIDDEN;
  function shake() { mark('bad'); clearTimeout(shake.timer); for (const id of ['name', 'guitar']) { $(id).classList.remove('no'); void $(id).getBoundingClientRect(); $(id).classList.add('no'); } shake.timer = setTimeout(() => { for (const id of ['name', 'guitar']) $(id).classList.remove('no'); }, 900); }
  const PRAISE = ['Yes, that rang out.', 'Got it.', 'Clean.', "That's the one.", 'Lovely.'];
  let praise = 0;

  // Learning a shape for a song with a capo: does this sound right, but higher by just that much?
  function capoLeftOn(v, chord, string) {
    const n = afterSong.song.capo; if (!capo.on || capoLeftOn.told >= 2) return false;                                 // said twice is enough: then it is a wrong chord
    if (string === null) return !!v.semi && Listen.judge(v, chord, prefs.strict, n).ok;
    if (v.heard !== Chords.midiAt(chord, string) + n) return false;
    return n > 1 || chord.frets[string] === 0 || (capoLeftOn.said = (capoLeftOn.said || 0) + 1) < 3;   // on fret 1 it could be a finger one fret too high instead
  }
  // Was this strum that other chord?
  const isIt = (v, id, fret = 0) => !!v.semi && Listen.judge(v, CHORDS[id], prefs.strict, fret).ok;
  // What to mark on the guitar for a wrong strum: a string, a finger, or which fingers still have to move.
  function markFor(v, id, others = [], fret = 0) {
    const h = v.hint; if (h && h.kind === 'capo') return null;
    const was = others.find((q) => q && q !== id && isIt(v, q, fret)), far = was && CHORDS[was].frets.filter((f, s) => f !== CHORDS[id].frets[s]).length > 1;      // one string apart is a finger that isn't down
    return h && !far && (h.string !== undefined || h.silent) ? h : { kind: 'move', from: was ? CHORDS[was] : null };
  }
  // You asked for a few tries of your own first: that it wasn't right, and nothing about why, unless it couldn't be heard properly.
  const notYet = (h, c) => (h && ['single', 'capo'].includes(h.kind) ? hintText(h, c) : 'Not yet. Try again.');
  // Your tries, as picks on the guitar. Each one that goes wrong turns red, and after the last the eye opens.
  function paintTries() {
    const who = view === 'songs' ? teacher : coach, n = who ? who.tries : 1, used = !who || n === 1 || (view === 'songs' ? !act || act.phase !== 'turn' : !running) ? 0 : Math.min(n, who.fails), key = used ? `${n}/${used}` : '';
    if (paintTries.key === key) return; paintTries.key = key; $('tries').hidden = !used;
    if (used) { $('tries').className = used === n ? 'open' : ''; $('tries').innerHTML = Array.from({ length: n }, (_, i) => `<svg class="i ${i < used ? 'used' : ''} ${i === used - 1 ? 'last' : ''}" viewBox="0 0 24 24"><path class="f" d="${PICK}"/></svg>`).join('') + '<svg class="i eye" viewBox="0 0 24 24"><path d="M2 12q10-13 20 0-10 13-20 0z"/><circle cx="12" cy="12" r="2.8" class="f"/><path class="slash" d="M4 20L20 4"/></svg>'; }
  }
  const PICK = 'M12 3c5 0 8.500 2 7.500 5.500C18 13.500 14.500 18.500 12 21 9.500 18.500 6 13.500 4.500 8.500 3.500 5 7 3 12 3z';
  function verdict(ok, v = {}) {
    if (!running || view !== 'lessons') return;
    const was = CHORDS[coach.chordId], step = coach.step, kind = step.kind, str = kind === 'meet' ? coach.order[coach.k] : null;
    if (kind === 'kin') {                                  // you're welcome to try the new shape, and there's no wrong here
      const c = CHORDS[step.to];
      if (!ok) { if (!step.open) return; const fix = markFor(v, step.to, [step.from]); shake(); if (fix && fix.kind === 'move') guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad'); guitar.mend(fix, c); say(fix && fix.from ? `That's still ${fix.from.name}. Now ${c.name}.` : hintText(v.hint, c)); return; }
      if (!coach.hear(true)) return; guitar.mend();
      guitar.strike([0, 1, 2, 3, 4, 5].filter((s) => c.frets[s] !== 'x'), 1, 'good'); good(`${PRAISE[praise++ % PRAISE.length]} That was ${c.say}.`, true); after(); cue(c); guitar.again(900); return;
    }
    if (!was) return;
    if (!ok && held && held.tone === 'good' && held.id !== was.id && isIt(v, held.id)) { mark('good'); guitar.strike([0, 1, 2, 3, 4, 5].filter((s) => CHORDS[held.id].frets[s] !== 'x'), 1, 'good'); if (!held.again) { held.again = true; held.until = Math.max(held.until, performance.now() + 1800); } return; }   // once more, just because it sounds nice
    if (!ok && kind !== 'echo' && coach.tries === 1 && coach.prevId && coach.prevId !== coach.chordId && isIt(v, coach.prevId)) { say(`Still ${CHORDS[coach.prevId].name}. Now change to ${was.name}.`); shake(); guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad'); if (coach.picture) guitar.mend({ kind: 'move', from: CHORDS[coach.prevId] }, was); return; }
    if (!ok && afterSong && afterSong.song.capo && capoLeftOn(v, was, str)) { capoLeftOn.told++; guitar.capoOff(afterSong.song.capo); guitar.again(1800); say('Take the capo off while you learn this shape.'); return; }
    if (sour(v.hint, ok)) return;
    const out = coach.hear(ok, v.hint), bare = !ok && !coach.clue, spot = !ok && !bare && out === 'miss' && kind !== 'echo' ? markFor(v, was.id, str === null ? Chords.chordsUpTo(coach.p.level) : []) : null, fix = spot && (coach.picture || spot.kind !== 'move') ? spot : null, dim = v.dim || [], shown = !!fix && fix.kind !== 'move';
    guitar.mend(fix, was); if (held) $('stage').classList.remove('yes'); held = null;
    if (!ok) { shake(); if (!shown) guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad'); }
    if (out === 'miss' && kind === 'echo') {
      const other = step.picks.find((p) => p !== was.id && isIt(v, p));
      say(v.hint && v.hint.kind === 'single' ? 'I only heard one note. Strum all the strings.' : coach.shown ? `It's ${was.say}. Here it is again.` : other ? `That was ${CHORDS[other].say}. Listen again.` : 'Not that one. Listen again.');
      if (other) hold(other, 'bad', step.picks);
      after(); tell(coach.shown ? [was.id] : [], { model: was }); return;
    }
    if (ok) {
      guitar.strike(str === null ? [0, 1, 2, 3, 4, 5].filter((s) => was.frets[s] !== 'x' && !dim.includes(s)) : [str], 1, 'good');      // only what was heard lights up
      if (kind !== 'meet' && (HIDDEN.includes(kind) || HIDDEN.includes(coach.step.kind) || coach.chordId !== was.id)) hold(was.id, 'good', kind === 'echo' ? step.picks : null);
      good(str === null ? `${PRAISE[praise++ % PRAISE.length]} That was ${was.say}.${dim.length === 1 ? ` The ${theString(dim[0])} was a bit quiet.` : ''}` : `Good, that's ${Chords.noteName(Chords.midiAt(was, str))}.`, str === null && ((held && held.show) || (coach.chordId === was.id && coach.step.kind === 'strum')));
      if (kind === 'strum' && coach.step === step) guitar.again(1250);       // let the green be seen before showing the strum again
      if (coach.step.kind === 'strum' && coach.k) { clearTimeout(liftTimer); liftTimer = setTimeout(() => { guitar.set({ lift: true }); liftTimer = setTimeout(() => guitar.set({ lift: false }), 800); }, 450); }
    } else say(bare ? notYet(v.hint, was) : hintText(v.hint, was));
    after();
    const whole = ok && (kind !== 'meet' || coach.step !== step);          // one string is not a chord yet
    if (whole || coach.step !== step) cue(whole ? was : null);
  }
  function after() {
    if (coach.step.kind === 'back' && afterSong && !after.quiet) say('');
    if (coach.step.kind === 'done' && after.won !== coach.step) { after.won = coach.step; $('lap').classList.add('won', 'level'); setTimeout(() => $('lap').classList.remove('won', 'level'), 2600); }
    arm(); render(); save();
  }
  function nextStep() {
    if (coach.step.kind === 'back' && afterSong) { const { song: s, teach: go } = afterSong; coach.start(); running = false; setView('songs', s); teach(go); return; }
    if (coach.step.kind === 'tune' && tuneFrom) { const s = tuneFrom, go = tuneGo; coach.next(); running = false; setView('songs', s); if (go) go(); return; }
    coach.next(); held = null; clearTimeout(liftTimer); guitar.mend(); guitar.set({ lift: false }); say(''); after(); cue();
  }

  // --- songs -------------------------------------------------------------------
  const COUNT = { 6: ['1', '&', '2', '&', '3', '&'], 8: ['1', '&', '2', '&', '3', '&', '4', '&'] };
  // Each arrow crosses six small strings, thin to thick, so it can only be read one way. Upstrokes stop at the thin ones.
  const LINES = '<g class="lines"><path d="M1 4.0H27" stroke="#eef1f3" stroke-width="0.8"/><path d="M1 11.2H27" stroke="#eef1f3" stroke-width="1"/><path d="M1 18.4H27" stroke="#e39a5f" stroke-width="1.4"/><path d="M1 25.6H27" stroke="#e39a5f" stroke-width="1.8"/><path d="M1 32.8H27" stroke="#e39a5f" stroke-width="2.2"/><path d="M1 40.0H27" stroke="#e39a5f" stroke-width="2.7"/></g>';
  const arrow = (d) => `<svg viewBox="0 0 28 44" aria-hidden="true">${LINES}<path d="${d ? 'M14 1V30M5.500 21.500L14 30L22.500 21.500' : 'M14 43V4M5.500 12.500L14 4L22.500 12.500'}"/></svg>`;
  const STOP = '<rect x="6" y="6" width="12" height="12" rx="2" class="f"/>', face = {};
  // A button keeps its little picture when its words change, except that Stop is always a square.
  const label = (id, text) => { const [pic, s] = $(id).children; if (s.textContent === text) return; face[id] = face[id] || pic.innerHTML; s.textContent = text; pic.innerHTML = /^Stop/.test(text) ? STOP : face[id]; };
  // What you were last doing, for when the page is opened again.
  function remember(v) { prefs.view = v; if (song) prefs.song = Songs.slug(song); keepLocal(); }
  const lastSong = () => [...mySongs, ...Songs.SONGS].find((s) => Songs.slug(s) === prefs.song);
  function openSong(s) {
    stopSong(); if ($('ready').dataset.song === titled(s)) $('ready').hidden = true; if (song !== s) capo = new Listen.Capo(s.capo, Songs.chordsIn(s).map((id) => CHORDS[id]));
    song = s; const kept = coach.p.songs[Songs.slug(s)]; if (s.capo && kept && kept.capoOf === s.capo && !capo.sure) { capo.set(kept.capo); capo.sure = 0; }   // the way you played it last time, but open to being wrong
    player = new Songs.Player(song, { speed: HEAR, hold: false });
    $('strip').innerHTML = [...s.strum].map((ch, i) => `<div class="${i % 2 ? 'U' : 'D'}${ch === '-' ? ' miss' : ''}" aria-label="${ch === 'D' ? 'Down' : ch === 'U' ? 'Up' : 'Miss'}">${arrow(i % 2 === 1)}<span>${(COUNT[s.strum.length] || [])[i] || ''}</span></div>`).join('');
    paintChart(); songList(); render(); if (capo.at) fresh(); remember('songs');
  }
  const fresh = () => { $('guitar').classList.remove('fresh'); void $('guitar').getBoundingClientRect(); $('guitar').classList.add('fresh'); setTimeout(() => $('guitar').classList.remove('fresh'), 1200); };
  function paintChart() {
    let n = 0; const s = song; delete $('chart').dataset.tape;
    $('chart').innerHTML = s.sections.map((sec) => `<h3>${esc(sec.name)}</h3><div class="bars">${sec.bars.map((bar) => `<button data-bar="${n++}" aria-label="Play from ${esc(bar)}"><svg class="i from" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" class="f"/></svg>${bar.split(' ').map((c) => `<span>${esc(CHORDS[c].name)}${Guitar.mini(CHORDS[c], prefs.lefty)}</span>`).join('')}</button>`).join('')}</div>`).join('') +
      `<p>${esc([s.note, s.byEar ? 'I worked these chords out by listening to your record. The strum is my suggestion, not something I heard.' : s.heard && s.shift ? `The chords and speed fit your record, which sounds ${Math.abs(s.shift)} ${Math.abs(s.shift) > 1 ? 'frets' : 'fret'} ${s.shift < 0 ? 'lower' : 'higher'} than these shapes. The strum is a suggestion.` : s.heard ? 'The chords, key and speed fit the record you played me. The strum is a suggestion.' : s.asked ? `Claude worked this version out. ${s.ownStrum ? 'The strum is a simple one that fits. ' : ''}Match it to the record to check it.` : 'An easy version for learning. The record may differ.'].filter(Boolean).join(' '))}${(s.sources || []).map((u) => ` <a href="${esc(u)}">${esc(new URL(u).hostname)}</a>`).join('')}</p>`;
  }
  // Songs you already have the shapes for come first. Shapes you know are green.
  const paintCapo = (id) => { label(id, capo.at ? `Capo on ${capo.at}` : 'No capo'); $(id).setAttribute('aria-checked', !!capo.at); };
  const DISC = '<svg class="i" viewBox="0 0 24 24" role="img" aria-label="Set to your record"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.500" class="f"/></svg>';
  // The ones you're in the middle of, then yours, then the ones that need the fewest new shapes.
  const started = (s) => { const p = placeOf(s); return p && p.at ? p.t || 1 : 0; };
  function inOrder() {
    const all = [...mySongs, ...Songs.SONGS], has = (id) => coach.knows(id), load = (s) => Songs.chordsIn(s).filter((id) => !has(id)).length * 10 + Songs.chordsIn(s).length;
    return [...all.keys()].sort((x, y) => started(all[y]) - started(all[x]) || (y < mySongs.length) - (x < mySongs.length) || (x < mySongs.length ? x - y : load(all[x]) - load(all[y]) || x - y)).map((i) => all[i]);
  }
  function songList() {
    const all = [...mySongs, ...Songs.SONGS], has = (id) => coach.knows(id);
    $('songlist').innerHTML = inOrder().map((s) => { const i = all.indexOf(s); return `<button data-song="${i}" class="${s === song ? 'here' : ''}"><strong>${esc(s.title)}${s.heard || s.byEar ? DISC : ''}</strong>${(coach.p.songs[Songs.slug(s)] || {}).done ? '<em aria-label="Learned">★</em>' : ''}<span>${esc([s.artist, s.year].filter(Boolean).join(' · '))}</span>${started(s) ? `<i class="way" style="--p:${(placeOf(s).at / (new Teach.SongCoach(s).steps.length - 1)).toFixed(2)}"></i>` : ''}<span class="needs">${Songs.chordsIn(s).map((id) => `<b class="${has(id) ? 'has' : ''}">${CHORDS[id].name}${Guitar.mini(CHORDS[id], prefs.lefty)}</b>`).join('')}</span></button>`; }).join('');
  }
  function renderSong() {
    if (teacher) return renderTeach();
    const rolling = tape && tape.on, along = rolling ? tapeAt() : null;
    const on = player.on, now = rolling ? along || { chord: player.bars[0].chords[0], next: null, seg: 0, slot: -1, off: true } : on ? player.at(performance.now()) : { chord: player.bars[player.bar].chords[0], next: null, seg: 0, slot: -1 }, c = CHORDS[now.chord];
    $('name').textContent = c.name; $('name').classList.toggle('wide', c.name.length > 4);
    $('task').textContent = song.artist ? `${song.title}, ${song.artist}` : song.title; if (song.year) $('task').innerHTML += ` <small>${song.year}</small>`;
    const counting = on && !rolling && now.slot < 0;
    $('stage').className = 'song'; const been = !on && !rolling ? placeOf(song) : null, won = !!been && been.done && !been.at;
    $('path').hidden = !been; if (been) { const c = new Teach.SongCoach(song, past(been)), n = c.steps.length - 1; paintPath(n, won ? n + 1 : been.at, been.done, c); }   // how far you got last time
    $('detail').textContent = on || rolling ? '' : [capo.at ? `Capo on fret ${capo.at}.` : song.capo ? 'Without a capo it sounds lower than the record.' : '', 'Keep your hand swinging down and up the whole time, even when you miss the strings.'].join(' ').trim();
    guitar.setCapo(capo.at, Math.max(...Songs.chordsIn(song).flatMap((id) => CHORDS[id].frets.filter((f) => f !== 'x'))));
    $('capo').hidden = !song.capo || on || rolling; paintCapo('capo');
    const nid = now.next || (player.bars[player.bar + 1] || player.bars[0]).chords[0];
    $('next').hidden = nid === now.chord || on || rolling; if (!$('next').hidden && renderSong.nid !== nid + prefs.lefty + capo.at) { $('nextname').textContent = CHORDS[nid].name; $('nextpic').innerHTML = Guitar.mini(CHORDS[nid], prefs.lefty, capo.at); renderSong.nid = nid + prefs.lefty + capo.at; }
    guitar.set({ chord: c, fingers: null, picture: true, pluck: null, from: null, like: null, ask: null, plain: false, blank: false, tuned: 0, talk: rolling || on ? 'show' : false, lift: false,
      count: counting ? countIn(now.slot) : null });
    $('lap').classList.remove('rest', 'sip'); $('nextword').textContent = 'Next';
    if (!on && !rolling) guitar.set({ pick: 'strum' });
    fingerKey(c); picks(null); $('name').classList.remove('good'); $('tick').hidden = true;
    $('tuner').hidden = $('controls').hidden = true; $('stripnote').hidden = $('strip').hidden = $('chart').hidden = $('songcontrols').hidden = false; $('pips').innerHTML = '';
    if (looking && looking === turnNo) {                    // still finding it: your song's name over an empty neck, not another song
      $('name').textContent = '?'; $('task').textContent = findSong.title; $('detail').textContent = ''; guitar.set({ chord: null, pick: null }); fingerKey(null);
      $('next').hidden = $('path').hidden = $('strip').hidden = $('stripnote').hidden = $('chart').hidden = $('songcontrols').hidden = $('onward').hidden = $('tapecontrols').hidden = $('teachcontrols').hidden = $('trail').hidden = $('loop').hidden = true; return;
    }
    const then = won ? inOrder().find((s) => s !== song && !(coach.p.songs[Songs.slug(s)] || {}).done) : null; $('onward').hidden = !then;
    if (then && $('onward').dataset.song !== Songs.slug(then) + prefs.lefty) { $('onward').dataset.song = Songs.slug(then) + prefs.lefty; $('onward').children[1].textContent = then.title; $('onward').lastElementChild.innerHTML = Songs.chordsIn(then).slice(0, 4).map((id) => Guitar.mini(CHORDS[id], prefs.lefty)).join(''); $('onward').onclick = () => { openSong(then); $('stage').scrollIntoView({ block: 'start' }); }; }
    label('demo', on ? 'Stop' : 'Hear it'); $('ear').classList.remove('on');
    const map = player.map || chartBars(player.song), hereNow = map[player.bar];
    document.querySelectorAll('#chart button').forEach((b, k) => {
      b.className = k === hereNow && on ? 'now' : ''; [...b.children].forEach((sp) => (sp.className = ''));
    });
    if (on) paintForm(player.song.sections, player.bar); else $('form').hidden = true;
    const withTape = taped(), place = placeOf(song); $('tapecontrols').hidden = !withTape; $('teachcontrols').hidden = $('trail').hidden = $('loop').hidden = true;
    label('learn', place && place.at ? 'Carry on' : 'Teach me'); $('learn').hidden = false; $('restart').hidden = !(place && place.at) || on || rolling; $('learn').className = on || rolling || !$('onward').hidden ? '' : 'main'; $('match').hidden = $('playalong').hidden = on || rolling;
    label('tapeplay', rolling ? 'Stop the record' : 'Play with the record');
    if (withTape) { $('tapespeed').textContent = `${Math.round(tape.speed * 100)}%`; const key = tape.url; if (rolling && $('chart').dataset.tape !== key) { $('chart').dataset.tape = key; $('chart').innerHTML = tapeLine(); } }
    if (!rolling && $('chart').dataset.tape) { delete $('chart').dataset.tape; paintChart(); return renderSong(); }
    if (rolling) { document.querySelectorAll('#chart button').forEach((b) => (b.className = !now.off && +b.dataset.line === now.k ? 'now' : '')); lane(tape.url, tape.line.map((l) => song.sections[l.section].bars[l.bar]), now.off ? -1 : now.k, now.seg); $('songcontrols').hidden = true; }
    else if (on) lane(Songs.slug(song), player.bars.map((b) => b.chords.join(' ')), counting && !player.bar ? -1 : player.bar, now.seg);
    paintStrip(now.slot);
  }
  const countIn = (slot) => { const n = Math.min(song.beats, song.beats + Math.floor(slot / 2) + 1); return n > 0 ? n : null; };
  const paintStrip = (slot) => [...$('strip').children].forEach((d, i) => { d.classList.toggle('now', i === slot); d.classList.remove('hit', 'heard'); });
  function stopSong() {
    if (midway()) keepPlace(teacher.i);
    turnNo++; if (teacher) { teacher = act = null; guitar.view.every = 2900; guitar.mend(); guitar.set({ from: null, talk: false }); if (ear) { ear.expect(null); ear.capo = null; } $('loop').hidden = $('trail').hidden = $('teachcontrols').hidden = true; $('path').hidden = true; $('guitar').classList.remove('missed', 'no'); $('strip').classList.remove('steps'); [...$('strip').children].forEach((d) => d.classList.remove('hit', 'heard', 'off')); }
    guitar.view.soon = null; $('lap').classList.remove('won'); $('loop').classList.remove('won');
    stopTape(); if (player) player.stop(); $('form').hidden = true; hush(); speaker.stop(); guitar.set({ pick: 'strum' });
  }
  const HEAR = 0.85;                                       // the share of the record's speed a song is played to you at
  // Which bar of the chart each bar being played is.
  function chartBars(s) { const base = []; let n = 0; song.sections.forEach((p) => { base.push(n); n += p.bars.length; }); return s.sections.flatMap((p, k) => { const from = base[p.part ?? k % song.sections.length]; return p.bars.map((_, b) => from + b); }); }
  // The shape of the whole song along the foot of the guitar: one block for each part, in the order it is played.
  function paintForm(list, bar, done = () => false) {
    const box = $('form'), names = [...new Set(list.map((p) => p.name))]; box.hidden = names.length < 2; if (box.hidden) return;
    const html = list.map((p) => `<b class="p${names.indexOf(p.name) % 5}" style="flex-grow:${p.bars.length}"></b>`).join(''); if (paintForm.html !== html) box.innerHTML = paintForm.html = html;
    let k = 0; list.forEach((p, i) => { const from = k; k += p.bars.length; const c = box.children[i]; c.classList.toggle('now', bar >= from && bar < k); c.classList.toggle('done', k > from && p.bars.every((_, q) => done(from + q))); });
  }
  // The app plays the song to you.
  async function hearSong() {
    if (player.on) { stopSong(); say(''); render(); return; }
    stopSong(); audio(); const mine = turnNo; await speaker.load(ctx); if (mine !== turnNo || view !== 'songs') return;
    named = null; player = new Songs.Player(Songs.longer(song, 16), { speed: HEAR, hold: false }); player.map = chartBars(player.song); player.start(Math.max(performance.now(), talkUntil));
    say('Watch the pick and the arrows.'); if (ear) ear.expect(null); render(); $('stage').scrollIntoView({ block: 'start' });
  }
  let named = null;
  const met = (id) => { if (!coach.knows(id)) { coach.meet(id); save(); } };                // heard you play it right, so you know it
  function songTick(t) {
    if (!player || !player.on) return;
    const e = player.tick(t), now = player.on ? player.at(t) : null;
    if (e === 'end') { player.bar = 0; guitar.view.soon = null; guitar.set({ pick: 'strum' }); say(''); render(); return; }
    if (e) {
      const ch = song.strum[now.slot];
      if (now.slot >= 0 && ch !== '-' && ch) strumSound(CHORDS[now.chord], { capo: capo.at, up: ch === 'U', gap: 0.012, gain: now.slot % 2 ? 0.7 : 0.95 });
      if (now.slot >= 0 && named !== now.chord) {           // name a chord, but only if there's time before the next one is due
        named = now.chord; const at = Math.max(0, t - player.t0) / player.barMs, n = player.bars[player.bar].chords.length, left = (Songs.segEnd(Songs.segAt(at, n, song.beats), n, song.beats) - at) * player.barMs;
        if (prefs.voice && speaker.ready && speaker.length([named]) * 1000 + 150 < left) speaker.say(ctx, [named]);
      }
      if (now.slot < 0 && now.slot >= -song.strum.length && ((now.slot % 2) + 2) % 2 === 0) clickSound(now.slot === -song.strum.length);
      render();
    }
    swing(now); along(now);
  }
  // It has worked out that the capo is on, or isn't. The guitar changes to match yours.
  function capoFound() { fresh(); if (capo.sure) keepCapo(); say(capo.at ? `Capo on fret ${capo.at}.` : 'No capo. That works too.'); }

  // --- teaching a song, stroke by stroke ------------------------------------------
  // teach.js decides what comes next. Here each step is shown, then listened for.
  // act: what is happening now. 'show' plays it to you, 'turn' is yours for as long as you
  // like, 'wait' is a breath, 'ready' waits for the gold button, 'won' is the star.
  let teacher = null, act = null, strokes = null;
  const reach = (c, up) => [0, 1, 2, 3, 4, 5].filter((s) => c.frets[s] !== 'x' && s >= (up ? 2 : 0));
  const PLAN = 2;                                          // the steps changed when the clocks went: an older place is only roughly right
  const placeOf = (s) => { const p = coach.p.songs[Songs.slug(s)]; if (!p || !(p.key ? p.key === Songs.print(s) : p.bars === Songs.flat(s).length + s.strum)) return null; return p.plan === PLAN ? p : { ...p, at: Math.floor(p.at * 0.6), got: [], plan: PLAN }; };   // only on the chart it was reached on
  const midway = () => !!teacher && !teacher.free && !!act && act.phase === 'turn' && !!teacher.stroke && (teacher.k > 0 || teacher.passes > 0);
  function keepPlace(at, done = false) {
    const k = Songs.slug(song), was = coach.p.songs[k], here = placeOf(song), own = song.capo && capo.sure ? { capo: capo.on, capoOf: song.capo } : was && was.capoOf ? { capo: was.capo, capoOf: was.capoOf } : {};
    coach.p.songs[k] = { at, plan: PLAN, ...(!done && midway() ? { mid: { bar: teacher.stroke.bar, sure: Object.keys(teacher.sure), passes: teacher.passes, marks: teacher.marks } } : {}), bars: Songs.flat(song).length + song.strum, key: Songs.print(song), done: done || !!(was && was.done), ...(teacher ? { got: [...teacher.got] } : here && here.got ? { got: here.got } : {}), ...own, t: Date.now() }; save();   // a star stays with the song, whichever chart won it
  }
  const past = (place) => ({ got: !place ? [] : place.got || Array.from({ length: place.at }, (_, n) => n), known: (id) => coach.knows(id) });   // what they were heard playing right in this song
  const keepCapo = () => { const was = placeOf(song); keepPlace(was ? was.at : 0); };
  // bar: only play the song through, from this bar. Your place in the lesson stays where it was.
  async function teach(at = null, bar = null) {
    if (rec) return; stopSong(); audio(); const mine = turnNo; await speaker.load(ctx); if (mic !== 'on') await openMic();
    if (mine !== turnNo || view !== 'songs') return;                      // something else was started meanwhile
    if (untuned()) return tuneUp(() => teach(at, bar));
    const place = placeOf(song);
    teacher = new Teach.SongCoach(song, { tries: prefs.tries, hard: prefs.hard, at: bar !== null ? 1e9 : at !== null ? at : place ? place.at : 0, ...past(place) }); teacher.free = bar !== null; teacher.mid = bar === null && at === null && place && place.mid ? place.mid : null;
    if (ear) ear.capo = song.capo ? capo : null;
    guitar.view.every = 1700;
    $('stage').scrollIntoView({ block: 'start' });
    if (bar === null) return teachStep();
    guitar.mend(); guitar.again(); turn(Math.max(0, teacher.list.findIndex((s) => s.bar === Math.max(0, chartBars(teacher.whole).indexOf(bar)))));
  }
  // Nothing sounds right on a guitar that isn't in tune, so that comes first, before a song as before a lesson.
  const untuned = () => mic === 'on' && Date.now() - (coach.p.tuned || 0) > 12 * 36e5;
  const rest = (ms, then) => { act = { phase: 'wait', until: performance.now() + ms, then }; };

  function teachStep() {
    const s = teacher.step, was = teacher.steps[teacher.i - 1]; guitar.mend(); guitar.again();
    const { mid } = teacher, go = () => { if (!mid) return turn(); teacher.mid = null; mid.sure.forEach((k) => { teacher.sure[k] = true; }); teacher.passes = Math.min(mid.passes || 0, s.need - 1); teacher.marks = mid.marks || []; turn(Math.max(0, teacher.list.findIndex((q) => q.bar === mid.bar))); };      // part way through last time: carry on from that bar
    if (!teacher.free && !mid) keepPlace(teacher.i);
    if (s.kind === 'shapes') { const ids = teacher.unmet; if (ids.length) return shapesFirst(ids); teacher.next(true); return teachStep(); }
    if (s.kind === 'listen') show(['_loop'], HEAR, () => { act = { phase: 'ready', then: () => { teacher.next(); teachStep(); } }; say("Tap the gold button when you're ready."); render(); });
    else if (s.kind === 'stroke') show(['_strum'], teacher.slow, go);
    else if (s.kind === 'bar') show([s.bars[0].split(' ')[0]], teacher.slow, go);
    else { const words = s.kind === 'whole' ? ['_whole'] : s.hide && !(was && was.hide) ? ['_memory'] : []; if (words.length) tell(words); say(s.hide ? 'Now from memory.' : '');
      rest(Math.max(200, words.length ? talkUntil - performance.now() : 0), go); }
    render();
  }
  // Shapes you haven't met are learned in the lessons, then you come back here.
  async function shapesFirst(ids) {
    const s = song, next = teacher.i + 1, lift = capo.at; capoLeftOn.told = capoLeftOn.said = 0; setView('lessons'); afterSong = { song: s, teach: next }; remember('songs'); if (lift) guitar.capoOff(lift);
    coach.learnShapes(ids); running = true; pausedAt = 0; lastStep = null; arm(); render(); cue();
    say(`First, the ${ids.length > 1 ? `${ids.length} shapes` : 'shape'} this song needs${lift ? ', without the capo' : ''}.`); $('stage').scrollIntoView({ block: 'start' });
  }
  function show(words, speed, then, bar = null) {            // bar: only this one
    guitar.mend(); tell(words); player = new Songs.Player(teacher.clip(bar), { speed, hold: false });
    act = { phase: 'show', on: false, bar: bar || 0, from: Math.max(performance.now(), talkUntil) + 200, then }; say('Watch and listen first.');
  }
  // The bar you're on, played to you once more. Then it's yours again, for as long as you need.
  function again(words = []) {
    const { bar } = teacher.stroke, first = teacher.list.findIndex((s) => s.bar === bar); if (ear) ear.expect(null); teacher.peek();
    show(words, teacher.slow, () => turn(first), bar); render();
  }
  // While the app plays: the next shape, for the last beat before a change.
  function ahead(now, n) {
    if (now.part < 0) return null;
    const rolling = !!(tape && tape.on), list = rolling ? song.sections[now.section].bars[now.bar].split(' ') : player.bars[player.bar].chords, inBar = now.seg < list.length - 1;
    if (!rolling && !inBar && player.bar >= player.bars.length - 1) return null;
    if (now.next === now.chord) return null;
    const ms = rolling ? (60000 / song.bpm / tape.speed) * song.beats : player.barMs, left = (Songs.segEnd(now.seg, list.length, song.beats) - now.part) * ms, lead = Math.min(ms / list.length, Math.max(600, (2 * ms) / n));
    return left > lead ? null : { chord: CHORDS[now.next], left: Math.max(0, left / lead) };
  }
  function swing(now) { sway(now.part); guitar.view.soon = ahead(now, song.strum.length); }
  function sway(part) {                                   // the pick follows the clock
    const strum = song.strum, n = strum.length, f = part * n, slot = Math.floor(f), frac = f - slot, down = ((slot % 2) + 2) % 2 === 0, sweep = Math.min(1, frac / 0.7);
    guitar.view.pick = { up: !down, at: down ? sweep : 1 - sweep, on: slot >= 0 && !!strum[slot] && strum[slot] !== '-' };
  }
  function turn(from = 0) {
    act = { phase: 'turn', pending: [], last: performance.now() }; teacher.k = from;
    if (strokes) strokes.reset();
    cueStroke(true); render();
  }
  function cueStroke(first = false) {
    const st = teacher.stroke, words = [];
    act.pending = []; act.last = performance.now(); if (ear) ear.expect(st.fresh ? { chord: CHORDS[st.chord], full: !st.up } : null); act.late = null;
    if (first) cueStroke.said = {}; if (first && !teacher.passes) words.push('_turn');
    if (st.changed) words.push(st.chord); else if (first && teacher.step.kind === 'stroke' && !teacher.passes) { words.push(st.up ? '_up' : '_down'); cueStroke.said[st.up] = true; }
    guitar.again(); say(first ? 'Your turn.' : ''); if (words.length) tell(words, { changed: !first && st.changed });   // a new chord can be heard under its own name
    render();
  }

  // One stroke was heard, and it was right.
  function struck(heard = true, dim = []) {                          // heard: false when you say you played it
    const st = teacher.stroke, last = teacher.done, { ways } = teacher; if (!st || !act || act.phase !== 'turn') return;
    const on = heard && mic === 'on', sure = on && (st.fresh || !!teacher.sure[`${st.bar}/${st.seg}`]);      // was this chord heard right? If you vouched for it yourself, its strums stay cream
    const astray = ways[`${st.bar}/${st.slot}`] <= 0, tone = sure && !astray ? 'good' : 'heard';                  // the right chord, but the strum went the other way: it counts, and it isn't cheered
    if (on && st.fresh) coach.played(st.chord, !!teacher.step.hide && !teacher.pictured(st.bar, st.seg));
    wrong.asked = 0; const c = CHORDS[st.chord], out = teacher.hit(true, on); if (sure) met(st.chord);
    if (last && !teacher.free && out === 'good' && teacher.stroke.bar !== st.bar) keepPlace(teacher.i); guitar.mend(); guitar.strike(reach(c, st.up).filter((s) => !dim.includes(s)), 1, tone);
    if (out === 'good') { if (tone === 'good') good('', true); else { mark('heard'); say(''); } cueStroke(); return; }
    const { right } = teacher; if (right) good(PRAISE[praise++ % PRAISE.length], true); else { mark('heard'); say(mic === 'on' ? "Good strumming. We'll come back to that chord." : ''); }
    [...$('strip').children].forEach((d) => { d.classList.remove('now'); if (!d.classList.contains('miss')) d.classList.add(right ? 'hit' : 'heard'); }); [...$('strip').children].forEach((d, i) => { const w = ways[`${st.bar}/${i}`]; wayMark(d, w); if (w <= 0) { d.classList.remove('hit'); d.classList.add('heard'); } }); guitar.set({ pick: null });
    if (right) document.querySelectorAll('#loop .belt > .in').forEach((d) => d.classList.add('got'));
    if (ear) ear.expect(null);
    if (out === 'step' && last) return songDone(right);
    if (out === 'step') { keepPlace(teacher.i); rest(1100, () => partDone(st)); act.part = true; } else rest(800, () => turn());
  }
  // The strum went the other way. Your chord is fine, so nothing shakes: your stroke is drawn in red, and the pick shows the one that's wanted.
  function turned(up) {
    const st = teacher.stroke; act.pending = []; act.last = performance.now(); cueStroke.said[st.up] = false; mark('bad'); const { clue } = teacher; guitar.mend(clue ? { kind: 'way', up } : null); if (!clue) guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad');
    say(!clue ? 'Right chord. Look at the arrow and try that strum again.' : up ? 'That went up, towards your face. This one goes down, away from you.' : 'That went down, away from you. This one goes up, towards your face.');
    if (st.fresh && ear) ear.expect({ chord: CHORDS[st.chord], full: !st.up }); render();
  }
  // A part learned: it stays up, green, until you strum it once more or tap.
  function partDone(st) {
    document.querySelectorAll('#pips i:not(.done, .seen)').forEach((d) => { d.className = teacher.right ? 'done' : 'seen'; });
    [...$('path').children].forEach((d, i) => { if (i === teacher.i - 1) d.setAttribute('class', teacher.earned(i) ? 'done' : 'seen'); });
    act = { phase: 'ready', part: true, then: teachStep }; $('tdone').hidden = $('tick').hidden = true; $('task').textContent = teacher.right ? 'You have it' : 'Good strumming'; say(mic === 'on' ? "Strum it once more when you're ready to go on, or tap the gold button." : "Tap the gold button when you're ready.");
    guitar.set({ from: null }); if (ear) ear.expect({ chord: CHORDS[st.chord], full: !st.up });
  }
  function wrong(v) {
    if (v.hint && v.hint.kind === 'capo' && (wrong.asked = (wrong.asked || 0) + 1) <= 3) { act.pending = []; guitar.capoAsk(v.hint.at ?? null); say(hintText(v.hint)); return; }   // right shape, if the capo is where the song says: ask before judging
    if (sour(v.hint)) return;
    const st = teacher.stroke, c = CHORDS[st.chord], others = [teacher.chordBefore, ...new Set(teacher.list.map((q) => q.chord))]; act.pending = [];
    missed(() => markFor(v, st.chord, others, capo.at), (fix) => (fix && fix.from ? `That was ${fix.from.name}. Now ${c.name}.` : hintText(v.hint, c)), notYet(v.hint, c));
  }
  // One of your tries is gone. Only when they all are does it look for what to show.
  function missed(find, text, bare = 'Not yet. Try again.') {
    const { chord } = teacher.stroke; teacher.miss(); shake(); const fix = teacher.clue ? find() : null;
    if (!fix || fix.kind === 'move') guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad'); guitar.mend(fix, CHORDS[chord]); say(teacher.clue ? text(fix) : bare);
    if ((teacher.fails - teacher.tries) % 4 === 3) { ear.expect(null); rest(1300, () => again([chord])); return; }                                   // stuck: watch it once more, and stay
    render();
  }
  // The whole song played. The star stays up until you tap it away.
  function songDone(right) {
    const n = teacher.steps.length - 1, was = placeOf(song); if (ear) ear.expect(null);
    if (right) { keepPlace(teacher.free && was ? was.at : 0, true); songList(); }
    act = { phase: 'won', then: endTeach }; guitar.set({ pick: null, talk: false }); guitar.view.soon = null; say(right ? 'You played the whole song.' : 'You made it to the end.');
    if (!right) return;
    paintPath(n, n + 1); guitar.strike([0, 1, 2, 3, 4, 5], 1, 'good'); $('lap').classList.add('won'); $('loop').classList.add('won');
    [...document.querySelectorAll('#loop .belt > div')].forEach((d, i) => { d.style.animationDelay = `${i * 45}ms`; d.classList.remove('past', 'now', 'again'); d.classList.add('known'); });
    const belt = document.querySelector('#loop .belt'); if (belt) belt.style.transform = `translateX(${Math.min(0, $('loop').clientWidth - belt.offsetWidth)}px)`;
  }
  function teachTick(t) {
    if (mic === 'on') { analyser.getFloatTimeDomainData(buf); meter(buf); }
    if (!act) return;
    if (act.phase === 'wait') { if (t >= act.until) act.then(); return; }
    if (act.phase === 'turn') {
      if (teacher.help()) render();                          // a long quiet spell in a step from memory: the shape comes back
      if (mic !== 'on') return;
      const marks = strums(t);
      const st = teacher.stroke;
      if (teacher.step.kind === 'stroke' && !cueStroke.said[st.up] && t - act.last > 3000 && t > talkUntil && !act.pending.length && !(act.due || []).length && !marks.length && !(ear && ear.onset)) { cueStroke.said[st.up] = true; tell([st.up ? '_up' : '_down']); }   // only if you really hesitate, and never over a strum: talking would hide it
      if (!st.fresh) {
        const w = marks.find((m) => m > act.last + 90), key = `${st.bar}/${st.seg}`; if (w !== undefined) { const { down, quick } = act.ways[w]; if (teacher.way(down, quick)) { act.last = w; return turned(down < 0.5); } if (!teacher.sure[key]) act.late = { w, key, id: st.chord }; const { late } = act; struck(); if (act.phase === 'turn') { act.last = w; act.late = act.late || late; } return; }
        if (act.late && t >= act.late.w + 400) { const { key: k, id } = act.late, h = Listen.hear(buf, ctx.sampleRate, ear.size); act.late = null; if (k === key && h.flat < 0.06 && isIt(h, id, capo.at)) { teacher.sure[k] = true; met(id); guitar.strike(reach(CHORDS[id], false), 1, 'good'); good('There it is.', true); render(); return; } }
        const [odd] = strays(t, () => st.chord); if (odd && !odd.id) { say(`That didn't sound like ${CHORDS[st.chord].name}. Check your fingers.`); guitar.again(); } else if (odd) missed(() => ({ kind: 'move', from: CHORDS[odd.id] }), () => `That was ${CHORDS[odd.id].name}. Stay on ${CHORDS[st.chord].name}.`);
        return;
      }
      act.pending.push(...marks); const e = ear.tick(buf, t); if (e.type === 'faint') quietly(e); if (e.type !== 'verdict') return;
      const first = (act.ways || {})[act.pending[0]] || {}, on = act.pending.length > 1 && act.pending[act.pending.length - 1] > act.pending[0] + 200;
      if (!e.ok && !st.up && first.down < Teach.WAY.wrong && (e.hint || {}).kind === 'quiet' && strung(e, t) && teacher.way(first.down, first.quick || on)) return turned(true);      // the thick strings are missing because it was an upstroke
      if (!e.ok) return !strung(e, t) ? undefined : (e.hint || {}).kind === 'single' ? oneNote() : wrong(e);
      if (e.capo) capoFound();
      if (teacher.way(first.down, first.quick || on)) return turned(first.down < 0.5);
      const more = act.pending.filter((w) => w > act.pending[0] + 200);              // you played on while it was still checking
      struck(true, e.dim); while (more.length && act.phase === 'turn' && teacher.stroke && !teacher.stroke.fresh) { teacher.way((act.ways[more.shift()] || {}).down, true); struck(); }
      return;
    }
    if (act.phase === 'ready' && act.part && mic === 'on') { const e = ear.tick(buf, t); if (e.type === 'verdict' && e.ok) { mark('good'); guitar.strike([0, 1, 2, 3, 4, 5].filter((s) => ear.goal.chord.frets[s] !== 'x' && !(e.dim || []).includes(s)), 1, 'good'); ear.expect(null); rest(900, act.then); act.part = true; } return; }
    if (act.phase !== 'show') return;
    if (!act.on) { if (t < act.from) return; act.on = true; player.start(t); player.t0 = t + 450; }
    const e = player.tick(t), now = player.on ? player.at(t) : null;
    if (e === 'end') { guitar.view.soon = null; guitar.set({ pick: null }); const { then } = act; talkUntil = Math.max(talkUntil, t + 650); setTimeout(hush, 420); rest(800, then); render(); return; }
    if (e) {
      const ch = song.strum[now.slot];
      if (now.slot >= 0 && ch && ch !== '-') strumSound(CHORDS[now.chord], { capo: capo.at, up: ch === 'U', gap: 0.014, gain: now.slot % 2 ? 0.7 : 0.95 });
      render();
    }
    swing(now); runner(now);
  }
  // Right, but far quieter than you usually play: it might not be you.
  function quietly(e) { if (!e.ok || performance.now() - (quietly.at || -1e9) < 6000) return; quietly.at = performance.now(); mark('heard'); say('I can only just hear that. Come a bit closer, or strum a little louder.'); }
  // One note is not a wrong chord: a plucked string, or a phone somewhere. Show the strum again.
  function oneNote() { mark('heard'); guitar.again(); say('I only heard one note. Strum all the strings.'); }
  // Only strings can be played wrong: talking near the guitar is not a mistake.
  // One plucked string dies away too fast to be sure, so its own faults still show.
  const strung = (e, t) => ringing.until > t - 250 || (ear.goal && ear.goal.string != null && !['other', 'high', 'extra'].includes((e.hint || {}).kind));
  // Strums heard just now. Each is held for a moment until enough of it has rung to
  // tell it from someone talking: the sound has to sit on the chord's own notes.
  // And the strings must really have been struck again: a knock over a ringing chord isn't a strum.
  const SETTLE = 200;
  const SECOND = 340;
  const APART = 220;
  // The loudest moment in the last ms of sound.
  function top(x, ms) { let best = 0; for (let i = Math.max(0, x.length - Math.floor((ms * ctx.sampleRate) / 1000)); i + 1024 <= x.length; i += 512) { let e = 0; for (let j = i; j < i + 1024; j++) e += x[j] * x[j]; best = Math.max(best, e); } return Math.sqrt(best / 1024); }
  function strums(t) {
    const st = teacher.stroke, out = [], c = CHORDS[st.chord]; if (!st.fresh) ear.struck.feed(buf, t);
    act.due = [...(act.due || []), ...strokes.tick(buf, t).filter((w) => w > talkUntil)];
    while (act.due.length && t >= act.due[0] + SETTLE) {
      if (ear.faint(top(buf, SETTLE + 80))) { act.due.shift(); continue; }                                             // music next door, or strings humming along with a tap
      if (act.due[0] - (act.struck || -1e9) < APART) { act.due.shift(); continue; }                                // a knock right on top of a strum isn't a second one
      // The first look comes before a slow hand has reached the last string, so there is a second one before a strum is let go.
      const w = act.due[0], look = act.look && act.look.w === w ? act.look : (act.look = { w, n: 0 }); if (look.n && t < w + SECOND) break;
      const at = (s) => Chords.midiAt(c, s) + capo.at, went = act.went = (act.went || []).filter((q) => q.w > w - 2000);
      for (const v of act.due) if (v < w + APART && t >= v + SETTLE && !went.some((q) => q.w === v)) went.push({ w: v, down: Sweep.down(buf, ctx.sampleRate, buf.length - ((t - v) / 1000) * ctx.sampleRate, c.frets.map((f, s) => (f === 'x' ? null : at(s)))) });
      // One strum can be noticed twice, string by string. Then the reading that speaks for you is the one that counts.
      const ways = went.filter((q) => q.w >= w && q.w < w + APART && q.down !== null).map((q) => q.down), down = ways.length ? Math[st.up ? 'min' : 'max'](...ways) : null;
      const h = Listen.hear(buf, ctx.sampleRate, ear.size), on = sits(h.chroma, st.chord);
      const quick = w - (act.struck || -1e9) < 550;                        // quick strums build on strings that are still loud
      const struckAgain = [capo.at, capo.other].some((fret) => { const at2 = (s) => Chords.midiAt(c, s) + fret, notes = reach(c, st.up).map(at2); return ear.struck.again(w, notes, reach(c, false).map(at2), quick); });
      // Asked for all the strings and only the thin ones jumped: an upstroke by the sound of it, not a knock.
      const thin = on && !struckAgain && !st.up && down !== null && down < Teach.WAY.wrong && ear.struck.again(w, reach(c, true).map(at), reach(c, false).map(at), quick);
      if (!(on && (struckAgain || thin)) && !look.n++) break;
      act.due.shift();
      if (on && (struckAgain || thin)) { out.push(w); act.struck = w; act.ways = { [w]: { down, quick }, ...(st.fresh ? act.ways : {}) }; } else if (!on) (act.odd = act.odd || []).push(w);
    }
    return out;
  }
  const sits = (chroma, id) => [capo.at, capo.other].some((fret) => { const c = Listen.uncapo(chroma, fret); return Listen.share(c, CHORDS[id]) > 0.5 && Chords.pitchClasses(CHORDS[id]).filter((n) => c[n] > 0.2).length > 1; });
  // Was a strum clearly some other chord? Looked at a little later, once the chord
  // before it has faded from the ear. want(w): the chord wanted then, or null.
  function strays(t, want) {
    const out = [];
    while (act.odd && act.odd.length && t >= act.odd[0] + 380) {
      const w = act.odd.shift(), id = want(w), h = id && Listen.hear(buf, ctx.sampleRate, ear.size); if (!id || h.flat > 0.06) continue;
      const is = (q, fret = capo.at) => isIt(h, q, fret); if (is(id) || is(id, capo.other)) continue;
      if (ringing.until < t - 250) continue;                              // a voice, not strings
      const most = Math.max(...h.act), loud = [...h.act.keys()].filter((k) => h.act[k] > most * 0.35).map((k) => k + Listen.NOTE_LO); if (loud.length < 3 || !ear.struck.strum(w, loud, loud)) continue;      // several strings have to jump, or it is someone talking over the chord
      const near = sits(h.chroma, id), other = near ? null : Object.keys(CHORDS).find((q) => q !== id && is(q)); if (other || !near) out.push({ w, id: other });
    }
    return out;
  }

  // Whose turn is it? A badge on the guitar: gold speaker while the app is making
  // sound, a pick that swells with your own playing when it's you.
  function whose(t) {
    let w = ''; const more = view === 'songs' && !!act && act.phase === 'ready' && !!act.part && mic === 'on' && t >= talkUntil;      // a part is learned: tap, or strum it once more
    if (more) w = 'you'; else if (view === 'songs') w = act ? (act.phase === 'show' || (t < talkUntil && !(act.phase === 'turn' && ear && ear.mask)) ? 'app' : act.phase === 'turn' ? 'you' : '') : tape && tape.on ? 'you' : player && player.on ? 'app' : '';
    else if (running) w = guitar.view.talk || t < talkUntil + (ear && ear.mask ? READY : 0) ? 'app' : coach.goal || (mic === 'on' && coach.step.kind === 'tune') ? 'you' : '';
    if ($('lap').dataset.turn !== w) $('lap').dataset.turn = w;
    const off = !w && (view === 'songs' ? !!song && !teacher && !(player && player.on) && !(tape && tape.on) && !rec && !looking && !$('songcontrols').hidden : !running && !look);
    // Nothing moves on by itself: a rest, the end of a level or a star waits for a tap on the sound hole.
    const pausing = (!w || more) && !off && (view === 'songs' ? !!act && ['ready', 'won'].includes(act.phase) : running && !look && !held && t >= talkUntil && ['rest', 'done', 'back'].includes(coach.step.kind)), gold = off || pausing;
    if ($('lap').classList.contains('off') !== off || $('begin').hidden === gold) {
      guitar.asleep = off; $('lap').classList.toggle('off', off); $('begin').hidden = !gold;
      if (gold) { const at = guitar.spot(); $('begin').style.left = `${at.x}%`; $('begin').style.top = `${at.y}%`; }
    }
    if (gold) { $('begin').className = pausing && act && act.phase === 'won' && $('lap').classList.contains('won') ? 'star' : view === 'songs' || pausing ? 'play' : refused ? 'denied' : ''; $('begin').setAttribute('aria-label', pausing ? 'Carry on' : view === 'songs' ? 'Start this song' : pausedAt ? 'Carry on' : 'Start listening'); }
    // From memory: the question mark on the neck has an eye in it. Tap it to see the shape.
    const resting = pausing && view === 'lessons'; $('lap').classList.toggle('rest', resting); $('lap').classList.toggle('sip', resting && coach.step.kind === 'rest');      // only once the chord and its playback are over
    const eye = guitar.wondering(); if (!eye !== $('eye').hidden) $('eye').hidden = !eye;
    if (eye) { const { style } = $('eye'), x = `${eye.x.toFixed(1)}%`, y = `${eye.y.toFixed(1)}%`, size = `${Math.max(44, eye.size).toFixed(0)}px`; if (style.left !== x) style.left = x; if (style.top !== y) style.top = y; if (style.width !== size) style.width = style.height = size; }
    $('lap').classList.toggle('looking', !!looking && looking === turnNo && view === 'songs');
  }

  const ICON = {
    shapes: '<path d="M7 5v14M13 5v14M19 5v14M5 7h16M5 13h16"/><circle cx="10" cy="10" r="2.6" class="f"/><circle cx="16" cy="16" r="2.6" class="f"/>',
    listen: '<path d="M5 10v4h3l5 4V6L8 10zM16 9q3 3 0 6M19 6q6 6 0 12"/>', stroke: '<path d="M12 20V5M6 11l6-6 6 6"/>',
    run: '<path d="M19 12a7 7 0 1 1-3-5.700M17 2v5h-5"/>', hide: '<circle cx="12" cy="12" r="8" stroke-dasharray="2.500 3.780"/>', whole: '<path class="f" d="M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/>',
  };
  const STEPNAME = { shapes: 'Shapes', listen: 'Hear it', stroke: 'The strum', run: 'Keep it going', hide: 'From memory', whole: 'Whole song' };
  // The way through the song: a row of small pictures for this part, one chip for each other part.
  function paintTrail() {
    const here = teacher.step.part ?? -1; let html = '', part = null;
    teacher.steps.forEach((s, n) => {
      const kind = s.hide ? 'hide' : s.kind, cls = n < teacher.i ? (teacher.earned(n) ? 'done' : 'seen') : n === teacher.i ? 'now' : '';
      if (s.kind === 'whole') { html += `<li><button data-step="${n}" class="star ${cls}" aria-label="Whole song"><svg viewBox="0 0 24 24">${ICON.whole}</svg></button></li>`; return; }
      if (s.part !== part) { part = s.part; const mine = teacher.steps.filter((x) => x.part === part); if (part !== here) html += `<li><button data-step="${n}" class="part ${mine.at(-1).n >= teacher.i ? '' : mine.every((x) => x.kind === 'listen' || teacher.earned(x.n)) ? 'done' : 'seen'}">${esc(s.name)}</button></li>`; else if (song.sections.length > 1) html += `<li class="title">${esc(s.name)}</li>`; }
      if (s.part !== here || s.kind === 'shapes') return;
      html += `<li><button data-step="${n}" class="${cls}" aria-label="${s.kind === 'bar' ? `Bar ${s.at + 1}` : STEPNAME[kind]}">${s.kind === 'bar' ? `<b>${s.at + 1}</b>` : `<svg viewBox="0 0 24 24">${ICON[kind]}</svg>`}</button></li>`;
    });
    if (paintTrail.last !== html) $('trail').innerHTML = paintTrail.last = html;
  }
  // The loop as one row of cards on a track that runs back to the start. Bars being
  // practised are bright, learned ones are green. Long loops slide along, with a small map below.
  function paintLoop(bar, seg) {
    const s = teacher.step; if (s.kind === 'whole') return lane(Songs.slug(song), s.bars, bar, seg, s.bars.map((b, k) => b.split(' ').every((_, j) => teacher.sure[`${k}/${j}`])));
    const all = Teach.loopOf(song.sections[s.part].bars), key = all.join('|') + s.part + prefs.lefty + capo.at, from = s.at || 0, box = $('loop'), single = s.kind === 'stroke';
    box.hidden = single; if (single) return;
    if (paintLoop.key !== key || box.classList.contains('lane') || !box.children.length) { paintLoop.key = key; box.classList.remove('lane'); box.innerHTML = `<div class="belt">${all.map(barCard).join('')}<em aria-hidden="true"></em></div>${all.length > 4 ? `<p class="map" aria-hidden="true">${'<b></b>'.repeat(all.length)}</p>` : ''}`; }
    const belt = box.firstElementChild, map = box.children[1], learned = new Set(teacher.steps.slice(0, teacher.i).filter((x) => x.kind === 'bar' && teacher.earned(x.n)).map((x) => x.bars[0])), playing = act && act.phase === 'turn', showing = act && act.phase === 'show';
    all.forEach((b, i) => {
      const d = belt.children[i], k = i - from, inside = k >= 0 && k < s.bars.length, here = inside && k === bar, right = inside && playing ? b.split(' ').every((_, j) => teacher.sure[`${k}/${j}`]) : learned.has(b), state = `${inside ? 'in' : ''} ${here ? 'now' : ''} ${right ? 'known' : ''} ${here && playing && teacher.misses ? 'bad' : ''}`;   // a bar in play earns its green again
      d.className = `n${b.split(' ').length} ${state}`; if (map) map.children[i].className = state;
      [...d.querySelectorAll('span')].forEach((sp, j) => (sp.className = `${here && j === seg ? 'on' : ''} ${inside && playing && teacher.sure[`${k}/${j}`] ? 'ok' : ''} ${!inside || showing || teacher.pictured(k, j) ? '' : teacher.hinted(k, j) ? 'blank half' : 'blank'}`));
      if (!here) d.querySelector('i').style.transform = 'scaleX(0)';
    });
    slide(box, belt, from, from + s.bars.length - 1, from + bar);
  }
  function slide(box, belt, a, z, k) {
    const c = belt.children, left = c[a].offsetLeft, wide = c[z].offsetLeft + c[z].offsetWidth - left, W = box.clientWidth, full = belt.offsetWidth;
    const x = wide <= W ? (W - wide) / 2 - left : W * 0.24 - c[k].offsetLeft; belt.style.transform = `translateX(${Math.min(0, Math.max(W - full, x)).toFixed(0)}px)`;
  }
  function runner(now) { const d = $('loop').hidden ? null : document.querySelector('#loop .belt').children[(teacher.step.at || 0) + act.bar + player.bar]; if (d && d.tagName !== 'EM' && now.part >= 0) d.querySelector('i').style.transform = `scaleX(${Math.min(1, now.part).toFixed(3)})`; }
  // A stroke that was heard fills in. It only turns green once the bar's chord is known to be right.
  const wayMark = (d, way) => { d.classList.toggle('right', way === 1); d.classList.toggle('turned', way === -1); };      // a green arrow: heard going that way. A red one: it went the other way
  function paintStrokes(slot, bar) {
    const turn = act && act.phase === 'turn';
    [...$('strip').children].forEach((d, i) => {
      const k = teacher.list.findIndex((s) => s.bar === bar && s.slot === i), s = teacher.list[k], past = !!s && turn && k < teacher.k, sure = past && !!teacher.sure[`${bar}/${s.seg}`] && !(teacher.ways[`${bar}/${i}`] <= 0);
      d.classList.toggle('now', i === slot); d.classList.toggle('hit', sure); d.classList.toggle('heard', past && !sure); wayMark(d, turn && k >= 0 && k <= teacher.k ? teacher.ways[`${bar}/${i}`] : 0);
    });
  }
  // How far through the song: one block for each step along the top of the guitar, ending in a star.
  // Green for what was heard played right, cream for what was only passed by.
  function paintPath(n = teacher.steps.length - 1, at = teacher.i, star = false, who = teacher) {
    if (paintPath.n !== n) { paintPath.n = n; $('path').innerHTML = '<i></i>'.repeat(n) + `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON.whole}</svg>`; }
    [...$('path').children].forEach((d, i) => d.setAttribute('class', `${d.tagName === 'I' ? '' : 'i'} ${(i < at && (!who || who.earned(i))) || (star && i === n) ? 'done' : i < at ? 'seen' : i === at ? 'now' : ''}`));
  }
  function renderTeach() {
    const s = teacher.step; if (!s.bars || (act && (act.phase === 'won' || act.part))) return;                        // on its way to the next thing, or done
    const showing = act && act.phase === 'show', mine = act && act.phase === 'turn', st = mine ? teacher.stroke : null, now = showing && player.on ? player.at(performance.now()) : null;
    const at = st || now, id = at ? at.chord : s.bars[(act && act.bar) || 0].split(' ')[0], c = CHORDS[id], slot = now ? now.slot : st ? st.slot : -1, bar = now ? player.bar + act.bar : st ? st.bar : (act && act.bar) || 0, seg = at ? at.seg : 0;
    const picture = showing || (act && act.phase === 'ready') || teacher.pictured(bar, seg), from = st ? teacher.chordBefore : null;
    $('stage').className = 'song teaching';
    $('name').textContent = c.name; $('name').classList.toggle('wide', c.name.length > 4); $('name').classList.remove('good');
    $('task').textContent = s.kind === 'listen' ? 'Hear the loop' : showing ? (s.kind === 'stroke' ? 'Watch the strum' : `Watch ${c.name}`) : st ? (st.up ? 'Up, towards your face' : 'Down, away from you') : s.hide ? 'From memory' : 'Keep it going';
    $('detail').textContent = s.kind === 'stroke' && st ? (mic === 'on' ? "I'm listening for which way you strum." : song.title) : song.sections.length > 1 && s.name ? `${song.title} · ${s.name}` : song.title;
    guitar.setCapo(capo.at, Math.max(...Songs.chordsIn(song).flatMap((q) => CHORDS[q].frets.filter((f) => f !== 'x'))));
    guitar.set({ chord: c, fingers: null, picture, pluck: null, from: from ? CHORDS[from] : null, like: null, ask: null, plain: false, blank: picture ? false : teacher.hinted(bar, seg) ? 'half' : true, tuned: 0, talk: showing ? 'show' : false, lift: false, count: null });
    if (st) guitar.set({ pick: st.up ? 'up' : 'strum' }); else if (!now) guitar.set({ pick: null });
    if (!now) { const n = st && teacher.list[teacher.k + 1]; guitar.view.soon = n && n.chord !== id && picture && teacher.pictured(n.bar, n.seg) ? { chord: CHORDS[n.chord], left: 0.3 } : null; }   // the last strum before a change: where your fingers go next
    $('next').hidden = true;
    fingerKey(picture && c); picks(null); $('lap').classList.remove('rest', 'sip', 'won'); $('loop').classList.remove('won');
    for (const k of ['tuner', 'controls', 'stripnote', 'chart', 'songcontrols', 'tapecontrols']) $(k).hidden = true;
    for (const k of ['strip', 'trail', 'teachcontrols', 'path']) $(k).hidden = false;
    $('strip').classList.toggle('steps', !showing);
    $('tdone').hidden = !st; label('tdone', mic === 'on' ? 'Count it anyway' : 'I played it'); $('tdone').className = mic === 'on' ? '' : 'main'; $('tick').hidden = mic === 'on' || !st; $('tshow').hidden = showing; $('tcapo').hidden = !song.capo; if (song.capo) paintCapo('tcapo');
    $('pips').innerHTML = s.need ? Array.from({ length: s.need }, (_, i) => `<i class="${i < teacher.passes ? (teacher.marks[i] ? 'done' : 'seen') : i === teacher.passes ? 'now' : ''}"></i>`).join('') : '';
    $('ear').classList.toggle('on', !!mine && mic === 'on');
    if (s.kind === 'whole') paintForm(teacher.whole.sections, bar, (b) => s.bars[b].split(' ').every((_, j) => teacher.sure[`${b}/${j}`])); else $('form').hidden = true;
    paintStrokes(slot, bar); paintLoop(bar, seg); paintTrail(); paintPath();
  }
  function endTeach() { stopSong(); songList(); say(''); render(); }

  // --- hearing the record ----------------------------------------------------------
  // The person plays the record near the microphone or opens a file. Either way the
  // sound stays on this page: it is studied here, then can be played along with.
  let rec = null, tape = null;
  const ENOUGH = 45, MOST = 240;                           // seconds
  const titled = (w) => [w.title, w.artist, w.year].filter(Boolean).join(' · ');
  function openRecorder(want, s = null, line = '') {
    stopSong(); $('ready').hidden = true; if (rec) { dropMedia(); if (rec.worker) rec.worker.terminate(); }
    rec = { want, song: s, bars: [], phase: 'choose' }; $('recorder').hidden = false; $('stage').hidden = $('songs').hidden = true; $('recname').textContent = titled(want);
    $('found').innerHTML = s ? strumRow(s) + loopCards(s) : ''; $('found').hidden = !s; recSay(line || (s ? "Play me the record and I'll match the chords, the key and the speed to it." : "Play it to me and I'll work out the chords by ear."));
    paintRec(); $('finder').scrollIntoView({ block: 'start' });
  }
  const recSay = (text) => ($('recsay').textContent = text);
  function dropMedia() { if (rec && rec.media && rec.media.state !== 'inactive') { rec.media.onstop = null; rec.media.stop(); } if (rec) rec.media = null; }
  function closeRecorder() { turnNo++; dropMedia(); [...$('reckeep').children].slice(2).forEach((d) => d.remove()); if (rec && rec.worker) rec.worker.terminate(); rec = null; $('findgo').className = 'main'; $('recorder').hidden = true; $('stage').hidden = false; $('songs').hidden = view !== 'songs'; }
  function loopCards(s) {                                   // each part of the song as its row of shapes
    return s.sections.map((p) => `<div class="part"><h3>${esc(p.name)}</h3><div class="shapes">${Teach.loopOf(p.bars).slice(0, 8).map((b) => `<div class="n${b.split(' ').length}">${b.split(' ').map((id) => `<span>${CHORDS[id].name}${Guitar.mini(CHORDS[id], prefs.lefty, s.capo)}</span>`).join('')}</div>`).join('')}</div></div>`).join('') + (s.capo ? `<p class="fact"><b>Capo ${s.capo}</b></p>` : '');
  }
  // The strum, running at the song's own speed.
  function strumRow(s) { const slot = 30 / s.bpm; return `<div class="beat" aria-hidden="true">${[...s.strum].map((c, i) => `<i class="${i % 2 ? 'U' : 'D'}${c === '-' ? ' miss' : ''}" style="animation-duration:${(slot * s.strum.length).toFixed(3)}s;animation-delay:${(slot * i).toFixed(3)}s">${arrow(i % 2 === 1)}</i>`).join('')}</div>`; }
  function paintRec() {
    const p = rec.phase, busy = p === 'hearing' || p === 'thinking';
    $('recmic').hidden = $('recfile').hidden = busy || p === 'done'; $('recstop').hidden = p !== 'hearing';
    $('recuse').hidden = busy || !(rec.next || rec.song); label('recuse', p === 'done' ? 'Teach me this' : 'Teach me now'); const got = p === 'done' || (p === 'choose' && !!rec.song); $('recuse').className = got ? 'main' : ''; $('recmic').className = got ? '' : 'main'; $('recorder').classList.toggle('has', !busy && !$('found').hidden); $('findgo').className = '';   // one gold button: the thing to do next
    $('reckeep').hidden = !(p === 'done' && rec.song && rec.other); const file = p === 'failed' && rec.via === 'file'; label('recmic', p === 'failed' && !file ? 'Try again' : 'Play it near me'); label('recfile', file ? 'Try another file' : 'Open a music file'); if (file) { $('recmic').className = ''; $('recfile').className = 'main'; } else $('recfile').className = '';
    $('recagain').hidden = !(p === 'choose' && (rec.song ? mySongs.includes(rec.song) : !!rec.want.title));
    if (!$('reckeep').hidden && $('reckeep').children.length < 3) $('reckeep').insertAdjacentHTML('beforeend', `<b class="tiny">${Songs.chordsIn(rec.other).slice(0, 4).map((id) => Guitar.mini(CHORDS[id], prefs.lefty)).join('')}</b>`);
    $('turntable').className = `turntable ${p} ${p === 'done' && rec.other ? 'other' : ''} ${p === 'choose' && !rec.song ? 'unknown' : ''}`; $('wave').hidden = !rec.bars.length;
    if (!busy && p !== 'done') $('turntable').querySelector('.sofar').setAttribute('stroke-dasharray', '0 1');
  }
  function paintWave(part = 0) {
    const b = rec.bars, n = Math.max(b.length, 120), w = 360 / n, top = Math.max(0.02, ...b);
    $('wave').innerHTML = b.map((v, i) => { const h = Math.max(2, 60 * Math.sqrt(v / top)); return `<rect x="${(i * w).toFixed(1)}" y="${(32 - h / 2).toFixed(1)}" width="${(w * 0.7).toFixed(2)}" height="${h.toFixed(1)}" rx="1"${i / b.length < part ? ' class="read"' : ''}/>`; }).join('');
  }
  async function hearRecord() {
    if (rec.phase === 'hearing') return; rec.via = 'mic'; stopSong(); dropMedia(); render(); const mine = rec, no = turnNo, stale = () => rec !== mine || no !== turnNo;
    const allowed = await openMic(); if (stale()) return; if (!allowed) { recSay("The microphone isn't available here. Open a music file, or open this page in Safari or Chrome."); return; }
    if (!window.MediaRecorder) return recSay("This browser can't record. Open a music file instead.");
    await speaker.load(ctx); if (stale()) return; tell(['_listening']);
    const wait = Math.max(0, talkUntil - performance.now()); rec.bars = []; rec.phase = 'hearing'; rec.next = rec.other = null; $('found').hidden = true; recSay('Play the song now, close to this device.'); paintRec();
    setTimeout(() => {
      if (stale() || rec.phase !== 'hearing') return;
      const chunks = [], m = new MediaRecorder(stream); m.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      m.onstop = () => { if (rec === mine) studyBlob(new Blob(chunks, { type: m.mimeType })); };
      m.start(1000); rec.media = m; rec.t0 = performance.now(); rec.loudest = 0; rec.quiet = rec.t0; rec.at = 0; rec.sum = 0; rec.got = 0; rec.was = rec.t0;
    }, wait);
  }
  function recTick(t) {
    analyser.getFloatTimeDomainData(buf); meter(buf); if (!rec.media) return;
    const loud = meter.level > Math.max(0.002, rec.loudest * 0.06); if (loud) rec.got += Math.min(document.hidden ? 1200 : 200, t - rec.was) / 1000; rec.was = t;            // only music fills the ring
    const s = (t - rec.t0) / 1000, got = rec.got; $('turntable').classList.toggle('silent', !loud); rec.sum = Math.max(rec.sum, meter.level); $('turntable').style.setProperty('--v', $('ear').style.getPropertyValue('--v'));
    if (t - rec.at > 400) { rec.at = t; rec.bars.push(rec.sum); rec.sum = 0; paintWave(); }
    rec.loudest = Math.max(rec.loudest, meter.level); if (loud) rec.quiet = t;
    $('turntable').querySelector('.sofar').setAttribute('stroke-dasharray', `${Math.min(1, got / ENOUGH)} 1`);
    recSay(rec.loudest > 0.003 && got < 20 && t - rec.quiet > 5000 ? 'The music stopped. Start it again and I will carry on from here.' : rec.loudest < 0.003 && s > 4 ? "I can't hear it yet. Turn it up or move it closer." : got < ENOUGH ? `Listening. ${Math.ceil(ENOUGH - got)} seconds to go.` : "That's enough to go on. Let it play for a fuller picture.");
    $('recstop').disabled = got < 20;
    if (s > MOST || (got > 20 && rec.loudest > 0.003 && t - rec.quiet > 5000)) stopHearing();
  }
  function stopHearing() { if (rec && rec.media && rec.media.state !== 'inactive') { rec.phase = 'thinking'; rec.media.stop(); rec.media = null; paintRec(); } }

  async function studyBlob(blob) {
    const mine = rec, fail = (text) => { if (rec !== mine) return; rec.phase = 'failed'; recSay(text); paintRec(); };
    rec.phase = 'thinking'; rec.next = rec.other = null; $('found').hidden = true; recSay('Finding the beat and the chords.'); paintRec();
    let sound;
    try { const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 22050); sound = await off.decodeAudioData(await blob.arrayBuffer()); } catch { return fail("I couldn't open that sound. Try an MP3, M4A or WAV file."); }
    if (rec !== mine) return;
    const n = Math.min(sound.length, sound.sampleRate * 360), raw = new Float32Array(n), ch = sound.numberOfChannels; for (let c = 0; c < ch; c++) { const d = sound.getChannelData(c); for (let i = 0; i < n; i++) raw[i] += d[i] / ch; }
    const step = Math.max(1, Math.floor(n / 160)); rec.bars = Array.from({ length: Math.floor(n / step) }, (_, k) => { let top = 0; for (let i = k * step; i < (k + 1) * step; i += 5) top = Math.max(top, Math.abs(raw[i])); return top; }); paintRec(); paintWave();
    if (n < sound.sampleRate * 15) return fail('I need a little more of the song. Play me at least 20 seconds.');
    const known = Object.keys(CHORDS).filter((id) => coach.knows(id)), part = (v) => { if (rec === mine) { paintWave(v); $('turntable').querySelector('.sofar').setAttribute('stroke-dasharray', `${v} 1`); } };
    let r = null; try { r = await studyIn(raw, sound.sampleRate, { song: rec.song, known, tell: part }); } catch { /* reported below */ }
    if (rec !== mine) return;
    decide(r, blob, fail, known);
  }
  // The sums run off the page so the picture keeps moving. Where that isn't
  // allowed, they run here in pieces.
  function studyIn(raw, rate, o) {
    return new Promise((yes, no) => {
      const here = () => Record.study(raw, rate, o).then(yes, no); let w = null, begun = false;
      try { w = new Worker('record-worker.js'); } catch { return here(); }
      const mine = rec; if (mine) mine.worker = w;
      w.onmessage = ({ data }) => { begun = true; if (data.part !== undefined) o.tell(data.part); else { w.terminate(); if (data.error) no(new Error(data.error)); else yes(data.done); } };
      w.onerror = () => { w.terminate(); if (begun) no(new Error('stopped')); else here(); };
      w.postMessage({ raw, rate, song: o.song, known: o.known });
    });
  }
  function decide(r, blob, fail, known) {
    if (!r || (!r.fits && !(r.made && r.fit))) return fail("I couldn't follow that one. It works best with a steady beat, and with the music loud and close.");
    const w = rec.want, s = rec.song, pack = (chart, m, extra) => { const { song: out } = Songs.clean({ ...chart, title: s ? s.title : w.title, artist: s ? s.artist : w.artist, year: (s && s.year) || w.year, bpm: m.bpm, found: true, heard: { fit: m.agree * m.covered }, ...extra }); return out && { song: out, line: m.line, blob, cents: r.cents }; };
    const ear = r.made && r.fit && pack(r.made, r.fit, { capo: r.made.capo, asked: false, byEar: true, note: '', strum: s && s.beats === r.made.beats ? s.strum : '' });
    rec.easy = rec.same = null;
    if (s && r.fits) {
      const to = Record.refit(s, r.own.up, known), ids = Songs.chordsIn(s), kept = Songs.chordsIn(to).every((id) => ids.includes(id)); rec.next = pack(to, r.own, { asked: !!s.asked, version: s.version }); rec.other = null;
      if (rec.next && !kept) {                             // the record's own key needs other shapes: you choose, and the friendlier ones are lit
        rec.same = rec.next; rec.easy = { ...pack(s, r.own, { asked: !!s.asked, version: s.version, shift: ((r.own.up - s.capo + 18) % 12) - 6 }), line: null };
        if (Record.effort(to, known) > Record.effort(s, known)) rec.next = rec.easy;
      }
    }
    else { rec.next = ear; rec.other = s ? s : null; }
    if (!rec.next) return fail("I couldn't turn that one into shapes you can play yet.");
    const out = rec.next, fit = Math.round(out.song.heard.fit * 100); rec.phase = 'done';
    recSay(rec.easy ? 'It matches, but the record is in another key. Which shapes do you want?' : s && r.fits ? 'It matches. The chords, key and speed are set to this record.' : s ? "This record doesn't match the chart I found, so here is what I hear." : 'Here is what I hear.');
    $('found').innerHTML = `<div class="facts"><p class="fact ring" style="--p:${fit}"><b>${fit}%</b> of beats fit</p><p class="fact"><b>${out.song.bpm}</b> beats a minute</p></div>` + strumRow(out.song) + (rec.other ? `<div class="swapped"><div class="old">${loopCards({ ...rec.other, sections: rec.other.sections.slice(0, 1), capo: 0 })}</div><svg class="i" viewBox="0 0 24 24"><path d="M12 4v15M6 13l6 6 6-6"/></svg></div>` : '') + (rec.easy ? twoWays() : loopCards(out.song) + (s && r.fits ? doubtCards(r.own.doubts, out.song) : '')); $('found').hidden = false; paintRec(); paintWave(1);
  }
  // The same song two ways: easier shapes, or the record's own key.
  const twoWays = () => ['easy', 'same'].map((k) => { const s = rec[k].song; return `<button class="way2" data-way="${k}" aria-pressed="${rec.next === rec[k]}"><strong>${k === 'easy' ? 'The shapes you had' : `${DISC} Sounds like the record`}</strong>${loopCards({ ...s, sections: s.sections.slice(0, 1) })}</button>`; }).join('');
  // Where the record keeps saying something else, offer that chord instead.
  function doubtCards(doubts, s) {
    const list = doubts.map((d) => ({ ...d, to: Record.shapeOf(d.heard, s.capo), was: (s.sections[d.section].bars[d.bar] || '').split(' ') })).filter((d) => d.to && !d.was.includes(d.to) && d.was.length === 1).slice(0, 3);
    return list.map((d) => `<button class="swap" data-swap="${d.section},${d.bar},${d.to}"><span>${CHORDS[d.was[0]].name}${Guitar.mini(CHORDS[d.was[0]], prefs.lefty)}</span><svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg><span>${CHORDS[d.to].name}${Guitar.mini(CHORDS[d.to], prefs.lefty)}</span><small>${esc(s.sections[d.section].name)}, bar ${d.bar + 1}: I hear ${CHORDS[d.to].name}. Tap to use it.</small></button>`).join('');
  }
  function useRecord(which) {
    const pick = which || rec.next || { song: rec.song }; keepSong(pick.song);
    if (pick.line) setTape(pick); closeRecorder(); openSong(pick.song); teach();
  }
  function keepSong(s) {
    if (Songs.SONGS.includes(s)) return;
    mySongs = [s, ...mySongs.filter((m) => Songs.slug(m) !== Songs.slug(s))].slice(0, 40); save();
    if (cloud) cloud.db.doc(`data/users/${cloud.id}/lists/songs/${Songs.slug(s)}`).set({ song: JSON.parse(JSON.stringify(s)), at: Date.now() }).catch(() => {});
  }

  // --- playing with the record --------------------------------------------------------
  function setTape({ song: s, line, blob, cents = 0 }) {
    if (tape) URL.revokeObjectURL(tape.url);
    const beats = line.flatMap((l, k) => l.beats.map((at, q) => ({ at, k, section: l.section, bar: l.bar, beat: l.from + q })));
    tape = { chart: chartOf(s), url: URL.createObjectURL(blob), line, beats, shift: 0, on: false, speed: 1, cents }; $('tape').src = tape.url;
  }
  // A record a little sharp or flat of concert pitch is played a touch slower or faster, so it sits in tune with your guitar.
  function tapeRate(el) { const full = tape.speed === 1; el.preservesPitch = !full; el.playbackRate = full ? 2 ** (-tape.cents / 1200) : tape.speed; }
  const chartOf = (s) => JSON.stringify([Songs.slug(s), s.beats, s.sections]);        // a record only goes with the chart that was matched to it
  const taped = () => !!tape && !!song && tape.chart === chartOf(song);
  function stopTape() { if (tape && tape.on) { tape.on = false; $('tape').pause(); guitar.view.soon = null; guitar.set({ talk: false }); } }
  function playTape(from = null) {
    if (tape.on && from === null) { stopTape(); render(); return; }
    stopSong();
    const el = $('tape'); if (from !== null) el.currentTime = Math.max(0, from - 0.05); tapeRate(el);
    tape.on = true; tape.last = -1; el.play().catch(() => { tape.on = false; say("The record won't play here.", 'warn'); render(); }); say(''); render(); $('stage').scrollIntoView({ block: 'start' });
  }
  function tapeAt() {                                        // which stroke of which bar is sounding now
    const b = tape.beats, pos = $('tape').currentTime; let lo = 0, hi = b.length - 1; if (!b.length || pos < b[0].at) return null;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (b[m].at <= pos) lo = m; else hi = m - 1; }
    const gap = lo + 1 < b.length ? b[lo + 1].at - b[lo].at : 60 / song.bpm, frac = (pos - b[lo].at) / Math.min(gap, 90 / song.bpm), as = b[lo - tape.shift]; if (frac > 1 || !as) return null;
    const list = song.sections[as.section].bars[as.bar].split(' '), part = (as.beat + frac) / song.beats, seg = Songs.segAt(part, list.length, song.beats), after = b.slice(lo - tape.shift, lo - tape.shift + 9).map((q) => song.sections[q.section].bars[q.bar].split(' ')[0]).find((id) => id !== list[seg]);
    return { ...as, part, seg, chord: list[seg], next: list[seg + 1] || after || list[seg], slot: Math.floor(part * song.strum.length) };
  }
  // Every bar as a card, sliding past under the guitar. k: the bar being played, or -1.
  function lane(id, bars, k, seg, done = []) {             // done: the bars heard right, when it is you who is playing
    const box = $('loop'), key = id + bars.length + prefs.lefty + capo.at; box.hidden = false;
    if (paintLoop.key !== key || !box.classList.contains('lane')) { paintLoop.key = key; box.classList.add('lane'); box.innerHTML = `<div class="belt">${bars.map(barCard).join('')}</div>`; }
    const belt = box.firstElementChild, d = belt.children[Math.max(0, k)];
    [...belt.children].forEach((c, i) => { c.className = `n${c.querySelectorAll('span').length} ${i === k ? 'now' : i < k ? 'past' : ''} ${done[i] ? 'known' : ''}`; [...c.querySelectorAll('span')].forEach((sp, j) => (sp.className = i === k && j === seg ? 'on' : '')); if (i !== k) c.querySelector('i').style.transform = ''; });
    if (d) belt.style.transform = `translateX(${Math.min(0, box.clientWidth * 0.24 - d.offsetLeft).toFixed(0)}px)`;
  }
  const barCard = (bar) => { const ids = bar.split(' '); return `<div class="n${ids.length}">${ids.map((id) => `<span>${CHORDS[id].name}${Guitar.mini(CHORDS[id], prefs.lefty, capo.at)}</span>`).join('')}<i></i></div>`; };
  function along(now) { const d = document.querySelector('#loop .belt .now i'); if (d) d.style.transform = `scaleX(${Math.max(0, Math.min(1, now.part)).toFixed(3)})`; }
  function tapeTick() {
    if ($('tape').ended) { stopTape(); render(); return; }
    const now = tapeAt(), key = now ? now.k * 100 + now.slot : -1;
    if (now) { swing(now); along(now); } else guitar.view.pick = guitar.view.soon = null;
    if (key !== tape.last) { tape.last = key; renderSong(); }
  }
  function tapeLine() {
    let last = null; const s = song;
    return tape.line.map((l, k) => { const head = l.section !== last ? `${last !== null ? '</div>' : ''}<h3>${esc(s.sections[l.section].name)}</h3><div class="bars">` : ''; last = l.section; return `${head}<button data-line="${k}">${s.sections[l.section].bars[l.bar].split(' ').map((c) => `<span>${esc(CHORDS[c].name)}</span>`).join('')}</button>`; }).join('') + '</div>';
  }

  // A song by title, artist and year. The chart comes from Claude, and the
  // recorder is offered either way: to check that chart, or to do without one.
  let asking = 0;                                          // the newest look-up: an older one still running lands only in your list
  async function findSong(title, artist, year, wrong = null) {      // wrong: the chart you say isn't right
    const want = Songs.request(title, artist, year), tell = (t) => ($('findsay').textContent = t);
    if (!want.title) return tell('Type a song title first.');
    const have = !wrong && Songs.known(want, [...mySongs, ...Songs.SONGS]);
    stopSong(); closeRecorder(); $('ready').hidden = true; say(''); render(); const mine = turnNo, id = ++asking;
    // By the time the answer comes you may be doing something else. Then it waits in a button instead of taking over.
    const land = (then, name) => { tell(''); if (mine === turnNo && view === 'songs' && !rec) return then(); $('ready').hidden = false; $('ready').lastElementChild.textContent = name; $('ready').dataset.song = name; $('ready').onclick = () => { $('ready').hidden = true; if (view !== 'songs') setView('songs'); closeRecorder(); then(); }; };
    if (have) { tell(''); openSong(have); openRecorder(have, have, `I have this one. Play me the record and I'll match it, or start now.`); return; }
    tell('Looking up the chords. This can take up to a minute.'); $('finder').classList.add('looking'); looking = turnNo; findSong.title = titled(want); render();
    const byEar = (why) => id === asking && land(() => openRecorder(want, null, `${why} Play it to me and I'll work out the chords by ear.`), titled(want));
    const soon = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 150000))]);
    try {
      const sample = window.claude && window.claude.use ? await window.claude.use('sample') : null;
      if (!sample) return byEar("I can't look songs up here.");
      let web = false; try { web = !!(await Promise.race([sample.limits(), new Promise((_, no) => setTimeout(no, 8000))])).webSearch; } catch { /* answer from memory */ }
      const opts = web ? { webSearch: true } : {}, ask = Songs.prompt(want, wrong);
      let r = Songs.clean(await soon(sample.json(ask, opts)));
      if (r.unknown) { if (id === asking) tell('Nearly there. Finding shapes you can play.'); r = Songs.clean(await soon(sample.json(`${ask}\n\nYour last answer used ${r.unknown.join(', ')}, which are not on the list. Transpose or simplify so every chord is on the list.`, opts))); }
      if (r.error) return byEar(r.error);
      if (!r.song.year) r.song.year = want.year;
      if (wrong) r.song.version = wrong.version;
      else if ([...mySongs, ...Songs.SONGS].some((s) => Songs.otherVersion(s, r.song))) r.song.version = r.song.year;            // another recording of a song you have: kept beside it, not over it
      const mine = !wrong && mySongs.find((s) => Songs.slug(s) === Songs.slug(r.song) && (s.heard || s.byEar));                // yours is already set to a record: keep that one
      if (wrong) mySongs = mySongs.filter((s) => s !== wrong);
      if (mine) r.song = mine; else keepSong(r.song);
      if (id !== asking) return songList();
      songList(); land(() => { openSong(r.song); openRecorder(r.song, r.song, Songs.strayed(want, r.song) ? `This is the closest I found to ${titled(want)}. Is it the one you mean?` : "Here is the chart I found. Play me the record and I'll check it, or start now."); }, titled(r.song));
    } catch (e) {
      byEar(e && e.code === 'rate_limited' ? 'Claude is busy just now.' : e && e.code === 'not_granted' ? 'Looking songs up needs your OK to ask Claude.' : "I couldn't look that one up.");
    } finally { if (id === asking) { looking = 0; $('finder').classList.remove('looking'); } }
  }

  // --- tuner ------------------------------------------------------------------
  // Which peg turns which string, lying the way it does in your lap: the thick E
  // is at the bottom and its peg is the one nearest the neck.
  function headstock(on) {
    const X = (x) => (prefs.lefty ? 220 - x : x), post = [[150, 82], [100, 86], [50, 88], [50, 32], [100, 34], [150, 38]];
    $('head').innerHTML = `<path class="face" d="M${X(200)},36 L${X(172)},22 H${X(20)} Q${X(8)},60 ${X(20)},98 H${X(172)} L${X(200)},84Z"/>` + post.map(([x, y], s) => {
      const low = s < 3, k = low ? 1 : -1, at = 78 - s * 7.2, cls = s === on ? 'now' : s < on ? 'ok' : '';
      return `<g class="${cls}"><path class="line" d="M${X(218)},${at} H${X(200)} L${X(x)},${y}"/><circle class="post" cx="${X(x)}" cy="${y}" r="5"/><path class="stem" d="M${X(x)},${low ? 98 : 22} v${k * 7}"/><rect class="key" x="${X(x) - 13}" y="${low ? 104 : 2}" width="26" height="14" rx="6"/>${s === on ? `<path class="turn" transform="translate(${X(x)} ${low ? 111 : 9}) scale(1 ${k})" d="M-23,0 Q-20,20 0,20 T23,0 M-31,8 L-23,-1 L-14,7 M31,8 L23,-1 L14,7"/>` : ''}</g>`;
    }).join('');
  }
  const BARE = { frets: [0, 0, 0, 0, 0, 0], fingers: [0, 0, 0, 0, 0, 0] };
  function tuneTick(t) {
    if (!tuner || mic !== 'on' || t < tuner.wait) return;
    const p = Listen.pitch(buf, ctx.sampleRate), needle = $('needle'), a = p && Listen.tuneAdvice(p.midi, tuner.s), clip = tuneFrom ? tuneFrom.capo : 0;
    if (p && clip && Math.abs(p.midi - OPEN_MIDI[tuner.s] - clip) < 0.6) {                // that much too high is a capo, not a loose peg: never say to slacken the strings for it
      tuner.ok = 0; tuner.avg = undefined; tuner.wait = t + 1500; needle.style.opacity = 0; $('dial').className = 'dial'; guitar.capoOff(clip); $('tunesay').textContent = 'Take the capo off to tune.'; return;
    }
    if (!a || a.kind === 'other') {
      tuner.ok = 0; tuner.avg = undefined;
      const other = p && p.clarity > 0.9 ? OPEN_MIDI.findIndex((m, i) => i !== tuner.s && Math.abs(p.midi - m) < 1.2) : -1;
      if (other >= 0 && other === tuner.s - 1 && tuner.fade !== undefined) { if (meter.level < tuner.fade * 1.5) { tuner.fade = Math.min(tuner.fade, meter.level); tuner.odd = null; return; } tuner.fade = undefined; }      // the one just tuned, still ringing
      if (a && p.clarity > 0.94 && (other >= 0 || a.cents < 0)) tuner.odd = tuner.odd && Math.abs(tuner.odd.midi - p.midi) < 0.2 ? { midi: p.midi, n: tuner.odd.n + 1 } : { midi: p.midi, n: 1 };      // one steady note, not a strum or a voice
      if (a && tuner.odd && tuner.odd.n >= 9 && t - tuner.seen > 900 && t - (tuner.told || 0) > 400) {            // the wrong string gets a cross; one that is far off pins the needle
        tuner.told = t;
        if (other >= 0) { guitar.mend({ kind: 'string', string: tuner.s, other }, BARE); needle.style.opacity = 0; $('dial').className = 'dial'; $('tunesay').textContent = `That was the ${theString(other)}. Pluck the ${theString(tuner.s)}.`; }
        else { guitar.mend(); needle.style.opacity = 1; needle.style.left = '3%'; $('dial').className = 'dial up'; $('tunesay').textContent = 'Far too low. Check it is the right string, then tighten slowly.'; }
      }
      if (t - tuner.seen > 900 && t - (tuner.told || 0) > 2600) { guitar.mend(); needle.style.opacity = 0; $('dial').className = 'dial'; $('tunesay').textContent = `Pluck just the ${theString(tuner.s)} and let it ring.`; }
      return;
    }
    guitar.mend(); tuner.loud = Math.max(tuner.loud || 0, top(buf, 300)); tuner.odd = null; tuner.seen = t; tuner.avg = tuner.avg === undefined ? a.cents : tuner.avg * 0.7 + a.cents * 0.3;
    needle.style.opacity = 1; needle.style.left = `${Math.max(3, Math.min(97, 50 + tuner.avg * 0.75))}%`;
    const kind = Listen.tuneAdvice(OPEN_MIDI[tuner.s] + tuner.avg / 100, tuner.s).kind;
    $('dial').className = `dial ${kind === 'good' ? 'good' : /low/.test(kind) ? 'up' : 'down'}`;            // chevrons point the way the needle has to travel
    if (kind !== 'good') { tuner.ok = 0; $('tunesay').textContent = { low: 'A little low. Tighten the string slowly.', 'very-low': 'Too low. Check it is the right string, then tighten slowly.', high: 'A little high. Loosen the string slowly.', 'very-high': 'Too high. Loosen the string slowly.' }[kind] || ''; return; }
    $('tunesay').textContent = 'In tune. Hold it there.';
    if (++tuner.ok <= 9) return;
    ear.learn(tuner.loud * 1.7);                                            // a strum is about that much louder than one string: now it knows you from the neighbours' music
    guitar.strike([tuner.s], 1, 'good'); needle.style.opacity = 0; $('dial').className = 'dial';
    if (tuner.s === 5) { tuner = null; say('All in tune.'); nextStep(); return; }
    tuner = { s: tuner.s + 1, ok: 0, seen: t, wait: t + 700, fade: meter.level }; $('tunesay').textContent = `Good. Now the ${theString(tuner.s)}.`; render();
  }

  // --- heartbeat --------------------------------------------------------------
  let ringing = null;                                      // are those strings? Only strings make the badge swell, not a voice
  function meter(x) { let e = 0; for (let i = x.length - 2048; i < x.length; i++) e += x[i] * x[i]; const l = Math.sqrt(e / 2048); meter.level = l; const v = Math.min(1, Math.max(0, (20 * Math.log10(l + 1e-6) + 62) / 46)).toFixed(2); $('ear').style.setProperty('--v', v); $('lap').style.setProperty('--loud', ringing && ringing.tick(x, performance.now()) ? v : Math.min(v, 0.1)); }
  let lastTune = 0;
  setInterval(() => {
    const t = performance.now(); whose(t); $('ear').classList.toggle('talk', t < talkUntil);
    if (view === 'songs') { if (rec && rec.phase === 'hearing') recTick(t); else if (teacher) teachTick(t); else if (tape && tape.on) tapeTick(); else songTick(t); return; }
    if (!running) return;
    guitar.view.talk = t < deafUntil && !held;
    if (held && t >= held.until) { held = null; $('stage').classList.remove('yes'); render(); }
    if (look) lookTick(t);
    else if (family) familyTick(t);
    else if (yourTurn && t >= talkUntil) { yourTurn = false; if (coach.goal) say('Your turn.'); }
    if (mic === 'on') {
      analyser.getFloatTimeDomainData(buf); meter(buf);
      if (coach.step.kind === 'tune') { if (t - lastTune > 70) { lastTune = t; tuneTick(t); } }
      else { const e = ear.tick(buf, t); if (e.type === 'faint') quietly(e); if (e.type === 'verdict' && !e.ok && ear.goal && ear.goal.string != null && (e.hint || {}).kind === 'other') { if (strung(e, t)) { mark('heard'); say(`Pluck just the ${theString(ear.goal.string)}.`); } }      // no note this string could have made: perhaps not the guitar at all, so nothing is marked wrong
      else if (e.type === 'verdict' && !e.ok && (e.hint || {}).kind === 'single') { if (strung(e, t)) oneNote(); }
      else if (e.type === 'verdict' && (e.ok || strung(e, t))) verdict(e.ok, e); }
    }
    if (coach.tick() === 'reveal') render();
  }, 25);

  // The screen stays on while there is something to play along to.
  let lock = null;
  setInterval(async () => {
    const want = !document.hidden && (running || !!teacher || !!(player && player.on) || !!(tape && tape.on) || !!(rec && rec.phase === 'hearing'));
    if (!want && lock) { const l = lock; lock = null; l.release().catch(() => {}); }
    if (want && !lock && navigator.wakeLock) try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch { /* not offered here */ }
  }, 2000);

  // --- controls ---------------------------------------------------------------
  async function begin(withMic) {
    const mine = ++turnNo; if (withMic && !(await openMic())) { render(); $('manual').scrollIntoView({ block: 'nearest' }); return; }
    await speaker.load(audio()); if (mine !== turnNo || view !== 'lessons') return;
    if (pausedAt) { coach.resume(performance.timeOrigin + performance.now() - pausedAt); pausedAt = 0; }
    else { const tune = withMic && Date.now() - (coach.p.tuned || 0) > 12 * 36e5; if (!running) coach.start({ tune }); else if (tune && coach.step.kind !== 'tune') coach.tuneNow(); }   // turning the mic on keeps your place
    running = true; say(withMic ? "I'm listening." : 'Tap "I played it", or press space, after each one.');
    lastStep = null;
    arm(); render(); cue(); inView();
  }
  // The guitar is what you look at, so never start with it off the screen.
  function inView() { const r = $('lap').getBoundingClientRect(), s = $('stage').getBoundingClientRect(); if (r.top < -8 || r.bottom > innerHeight + 8 || (s.top > 8 && s.bottom > innerHeight)) $('stage').scrollIntoView({ block: 'start' }); }      // on a small screen the guitar goes to the top, so the needle, cards and buttons under it show too
  function pause() { if (!running) return; running = false; guitar.mend(); speaker.stop(); hush(); look = family = held = null; talkUntil = deafUntil = 0; guitar.view.talk = false; $('ear').classList.remove('talk'); pausedAt = performance.timeOrigin + performance.now(); if (ear) ear.expect(null); say('Paused.'); save(); render(); }
  function setView(v, s) {
    if (v === view && !s) return;
    turnNo++; tuneFrom = tuneGo = afterSong = null; if (view === 'lessons' && running) pause(); else stopSong();
    view = v; $('tab-lessons').setAttribute('aria-pressed', v === 'lessons'); $('tab-songs').setAttribute('aria-pressed', v === 'songs');
    $('lessons').hidden = v !== 'lessons'; $('songs').hidden = $('finder').hidden = v !== 'songs'; if (v !== 'songs') closeRecorder(); $('tapecontrols').hidden = $('trail').hidden = $('loop').hidden = $('teachcontrols').hidden = true; say(''); held = family = null; guitar.mend(); guitar.setCapo(0); $('stage').className = ''; $('path').hidden = true; guitar.set({ pluck: null, from: null, like: null, ask: null, talk: false, plain: false, lift: false });
    if (v === 'songs') openSong(s || song || lastSong() || Songs.SONGS[0]); else { remember(v); render(); }
    history.replaceState(null, '', `#view-${v}`);          // not the name of a section, or a reload would scroll past the top
  }

  $('go').onclick = () => begin(true);
  $('begin').onclick = () => {
    if (!$('lap').classList.contains('off')) return view === 'songs' ? act && act.then() : nextStep();          // carry on after a rest, a loop you listened to, or a star
    const main = view === 'songs' && !$('onward').hidden ? $('playalong') : view === 'songs' ? [...$('songcontrols').querySelectorAll('button')].filter((b) => !b.hidden).sort((a, b) => b.classList.contains('main') - a.classList.contains('main'))[0] : $('go'); if (main) main.click();
  };
  $('eye').onclick = () => { if (view === 'songs' ? teacher && teacher.peek() : coach.peek()) render(); };
  $('picks').onclick = (e) => {                             // by ear: tap a shape to hear it and see it. Playing it is still what counts
    const b = e.target.closest('[data-pick]'); if (!b || view !== 'lessons' || !running || coach.step.kind !== 'echo') return;
    hold(b.dataset.pick, 'now', coach.step.picks); tell([], { model: CHORDS[b.dataset.pick] }); render();
  };
  $('manual').onclick = () => begin(false);
  const claim = () => { if (ear) ear.usual = null; document.body.classList.add('deaf'); verdict(true); setTimeout(() => setMic(mic), 1300); };   // your word for it: it counts, but not in green
  $('played').onclick = claim; $('tick').onclick = () => $(view === 'songs' ? 'tdone' : 'played').click();
  $('skip').onclick = nextStep; $('slowly').onclick = () => { if (!coach.slowly()) return; guitar.mend(); say("Let's take it one string at a time."); after(); render(); inView(); };
  $('pause').onclick = pause;
  $('listen').onclick = async () => {
    await speaker.load(audio()); const c = CHORDS[coach.chordId], one = coach.step.kind === 'meet'; if (!c) return;
    tell(one || (coach.step.kind === 'echo' && !coach.shown) ? [] : [c.id], { model: c, only: one ? coach.order[coach.k] : null });
  };
  $('voice').onclick = () => { prefs.voice = !prefs.voice; if (!prefs.voice) speaker.stop(); $('voice').setAttribute('aria-checked', prefs.voice); save(); };
  $('peek').onclick = () => { if (running && coach.peek()) return render(); prefs.hand = !prefs.hand; save(); render(); };
  $('tune').onclick = () => tuneUp();
  async function tuneUp(go = null) { if (view === 'songs') { const s = song; const on = capo.at; setView('lessons'); tuneFrom = s; tuneGo = go; remember('songs'); if (on) guitar.capoOff(on); }
    const mine = ++turnNo, heard = await openMic(); if (mine !== turnNo) return;
    if (!heard) { if (tuneFrom) { const why = $('msg').textContent; setView('songs', tuneFrom); say(why, 'warn'); } return; }                       // no microphone: back to your song
    if (!running) { if (pausedAt) { coach.resume(performance.timeOrigin + performance.now() - pausedAt); pausedAt = 0; } running = true; } tuner = null; if (coach.step.kind !== 'tune') coach.tuneNow(); say(''); arm(); render(); inView(); }
  // The same slip again and again, or an open string that is off, is the tuning and not the finger.
  function sour(h, ok = false) {
    if (ok || !h || !['low', 'high'].includes(h.kind) || capo.at) { if (ok) sour.list = []; return false; }
    sour.list = [...(sour.list || []).filter((x) => x.kind === h.kind), h].slice(-6); const open = sour.list.filter((x) => !x.finger).length, all = sour.list.length, spots = new Set(sour.list.map((x) => x.string)).size;
    if (!(open >= 2 || (all >= 4 && spots >= 2)) || Date.now() - (sour.at || 0) < 6e5) return false;
    sour.list = []; sour.at = Date.now(); const words = `Your strings sound ${h.kind === 'low' ? 'low' : 'high'}. Let's tune first.`;
    if (view === 'songs') tuneUp(() => teach()).then(() => say(words)); else { coach.tuneNow(); tuner = null; held = null; guitar.mend(); after(); say(words); }
    return true;
  }
  const paintLefty = () => { $('begin').hidden = true;                      // it is put back over the sound hole, wherever that is now
    $('lefty').setAttribute('aria-checked', prefs.lefty); guitar.setLefty(prefs.lefty); $('lap').classList.toggle('lefty', prefs.lefty); renderSong.nid = null; library(); render(); };
  $('lefty').onclick = () => { prefs.lefty = !prefs.lefty; save(); paintLefty(); };
  $('levels').onclick = (e) => { const b = e.target.closest('[data-level]'); if (!b) return; coach.goTo(+b.dataset.level); chosen = true; coach.p.last = Date.now(); held = null; guitar.mend(); pausedAt = 0; say(LEVELS[+b.dataset.level - 1].why); afterSong = tuneFrom = null; after(); if (running) cue(); else pausedAt = performance.timeOrigin + performance.now(); $('stage').scrollIntoView({ block: 'start' }); };
  function library() { $('library').innerHTML = Object.values(CHORDS).map((c) => `<button data-chord="${c.id}">${c.name}${Guitar.mini(c, prefs.lefty)}</button>`).join(''); }
  $('library').onclick = (e) => { const b = e.target.closest('[data-chord]'); if (!b) return; coach.practise(b.dataset.chord); afterSong = tuneFrom = null; held = null; guitar.mend(); say(''); after(); if (running) cue(); else pausedAt = performance.timeOrigin + performance.now(); $('stage').scrollIntoView({ block: 'start' }); };
  $('tab-lessons').onclick = () => setView('lessons');
  $('tab-songs').onclick = () => setView('songs');
  $('songlist').onclick = (e) => { const b = e.target.closest('[data-song]'); if (!b) return; say(''); closeRecorder(); openSong([...mySongs, ...Songs.SONGS][+b.dataset.song]); $('stage').scrollIntoView({ block: 'start' }); };
  $('chart').onclick = (e) => { const l = e.target.closest('[data-line]'); if (l) { const i = tape.beats.findIndex((q) => q.k === +l.dataset.line) + tape.shift; return playTape(tape.beats[Math.max(0, Math.min(tape.beats.length - 1, i))].at); } const b = e.target.closest('[data-bar]'); if (b) teach(null, +b.dataset.bar); };
  $('playalong').onclick = () => teach(null, 0);
  $('demo').onclick = hearSong;
  $('learn').onclick = () => teach();
  $('restart').onclick = () => teach(0);
  $('capo').onclick = $('tcapo').onclick = () => { capo.set(!capo.on); capoFound(); render(); };
  $('match').onclick = () => openRecorder(song, song);
  $('tdone').onclick = () => struck(false);
  $('tshow').onclick = () => { if (act && act.phase === 'turn') again(); else if (teacher.step.kind === 'listen') teachStep(); };
  $('tskip').onclick = () => { if (teacher.done) return endTeach(); if (act && act.phase === 'ready') return act.then(); if (!act || act.then !== teachStep) teacher.next(); teachStep(); };   // if this step is already done, the next one is what you're skipping to
  $('tback').onclick = () => { do teacher.back(); while (teacher.i && teacher.step.kind === 'shapes'); if (teacher.step.kind === 'shapes') teacher.next(); teachStep(); };
  $('tstop').onclick = endTeach;
  $('trail').onclick = (e) => { const b = e.target.closest('[data-step]'); if (!b) return; teacher.i = +b.dataset.step; teacher.enter(); teachStep(); };
  $('recmic').onclick = hearRecord;
  $('recfile').onclick = () => $('recpick').click();
  $('recpick').onchange = () => { const f = $('recpick').files[0]; $('recpick').value = ''; if (f && rec) { rec.via = 'file'; stopSong(); render(); studyBlob(f); } };
  $('recstop').onclick = stopHearing;
  $('recuse').onclick = () => useRecord();
  $('reckeep').onclick = () => useRecord({ song: rec.other });
  $('recagain').onclick = () => { const s = rec.song, w = s || rec.want; findSong(w.title, w.artist, w.year, s); };
  $('recclose').onclick = () => { closeRecorder(); render(); };
  $('found').onclick = (e) => { const way = e.target.closest('[data-way]'); if (way) { rec.next = rec[way.dataset.way]; $('found').querySelectorAll('[data-way]').forEach((d) => d.setAttribute('aria-pressed', d === way)); return; } const b = e.target.closest('[data-swap]'); if (!b) return; const [p, bar, id] = b.dataset.swap.split(','), was = rec.next.song; rec.next.song = { ...was, sections: was.sections.map((x, i) => (i === +p ? { ...x, bars: x.bars.map((v, k) => (k === +bar ? id : v)) } : x)) }; b.remove(); $('found').querySelectorAll(':scope > .part, :scope > .fact').forEach((d) => d.remove()); const at = $('found').querySelector('.swap'); if (at) at.insertAdjacentHTML('beforebegin', loopCards(rec.next.song)); else $('found').insertAdjacentHTML('beforeend', loopCards(rec.next.song)); };
  $('tapeplay').onclick = () => playTape();
  $('tapespeed').onclick = () => { tape.speed = { 1: 0.8, 0.8: 0.6, 0.6: 1 }[tape.speed]; tapeRate($('tape')); renderSong(); };
  $('earlier').onclick = () => { tape.shift--; tape.last = -1; };
  $('later').onclick = () => { tape.shift++; tape.last = -1; };
  $('voice').setAttribute('aria-checked', prefs.voice);
  // How hard, and how many tries before it shows you. Both can be changed in the middle of a step.
  function rules(said) {
    for (const who of [coach, teacher]) if (who) who.choose(prefs.tries, prefs.hard);
    setEar(); document.querySelectorAll('#how button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.hard ? b.dataset.hard === prefs.hard : +b.dataset.tries === prefs.tries));
    if (said) { say(said); render(); save(); clearTimeout(rules.back); if (running || teacher) rules.back = setTimeout(inView, 1600); }      // back up to the guitar, once you've finished choosing
  }
  $('how').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.hard) prefs.hard = b.dataset.hard; else prefs.tries = +b.dataset.tries;
    rules(b.dataset.hard ? { easy: 'Easy. The finger picture stays up.', medium: 'Medium. The picture hides once you know a shape.', hard: 'Hard. I listen closely, and only help when your tries are used up.' }[prefs.hard] : prefs.tries === 1 ? "I'll show you as soon as one goes wrong." : `You get ${prefs.tries} tries, then I'll show you.`);
  };
  rules();
  $('find').onsubmit = (e) => { e.preventDefault(); findSong($('song').value, $('artist').value, $('year').value); };
  addEventListener('keydown', (e) => { if (e.key !== ' ' || /INPUT|SELECT|BUTTON|A/.test(e.target.tagName)) return; if (!$('begin').hidden && !$('lap').classList.contains('off')) { e.preventDefault(); $('begin').click(); } else if (running && view === 'lessons') { e.preventDefault(); claim(); } else if (view === 'songs' && (teacher || (player && player.on) || (tape && tape.on))) { e.preventDefault(); if (teacher && teacher.stroke) struck(false); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (rec) rec.gotAt = rec.got; if (view === 'songs' && (teacher || (player && player.on))) { stopSong(); say(''); render(); } }
    else if (rec && rec.phase === 'hearing' && rec.media && rec.got < 20 && rec.got - (rec.gotAt || 0) < 1) { dropMedia(); rec.phase = 'choose'; hearRecord(); }   // you went to start the song and nothing was heard meanwhile: begin afresh
  });

  // Turned the phone round mid-lesson: keep the guitar on screen.
  matchMedia('(orientation: portrait)').addEventListener('change', () => { if (running || teacher || (player && player.on) || (tape && tape.on)) setTimeout(() => $('stage').scrollIntoView({ block: 'start' }), 120); });

  // --- begin ------------------------------------------------------------------
  for (const s of mySongs) {                               // stars once saved with an accent cut out of the name (sen-orita)
    const old = `${s.title} ${s.artist}`.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60), now = Songs.slug(s), all = coach.p.songs;
    if (old !== now && all[old] && !all[now]) { all[now] = all[old]; delete all[old]; }
  }
  const lastTime = coach.p.last; let chosen = false;            // chosen: you picked a level yourself on this visit
  coach.start(); paintLefty(); songList();
  say(coach.p.done.length ? 'Welcome back. Your place is saved.' : 'Prop this up where you can see it with the guitar in your lap.');
  if (/songs$/.test(location.hash) || prefs.view === 'songs') setView('songs');

  // Your progress follows you between devices when you're signed in to Claude.
  (async () => {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const id = db && user && (await user.id()); if (!id) return;
    const snap = await db.doc(`data/users/${id}/progress`).get();
    if (snap.exists) {                                     // whichever device practised last knows your level, not whichever opened last
      const now = coach.p.last, was = `${coach.p.level}/${coach.p.at}`; coach.p = Coach.merge({ ...coach.p, last: chosen ? now : lastTime }, JSON.parse(JSON.stringify(snap.data().p || {}))); coach.p.last = Math.max(coach.p.last, now);
      if (was !== `${coach.p.level}/${coach.p.at}` && coach.mode === 'level' && coach.step.kind !== 'tune') { const going = running && view === 'lessons'; coach.start(); pausedAt = 0; if (going) { after(); cue(); } }
    }
    const list = await db.collection(`data/users/${id}/lists/songs`).get();
    const extra = list.docs.map((d) => Songs.clean(JSON.parse(JSON.stringify(d.data().song || null))).song).filter(Boolean);
    mySongs = [...mySongs, ...extra.filter((s) => !mySongs.some((m) => Songs.slug(m) === Songs.slug(s)))].slice(0, 40);
    cloud = { db, id }; save(); songList(); render();
  })().catch(() => { /* this device only */ });
}
