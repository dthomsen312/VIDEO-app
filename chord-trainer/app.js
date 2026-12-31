{
  const { CHORDS, LEVELS, STRING_NAMES, FINGER_NAMES, OPEN_MIDI, moves } = Chords;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const KEY = 'chord-trainer-v1';

  // --- saved progress: this browser first, then your Claude account if there is one
  const disk = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const prefs = { lefty: false, strict: 'normal', speed: 70, hold: true, click: false, hand: true, voice: true, ...disk.prefs };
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
  const MODEL = 1.7;                                       // seconds a demonstrated chord rings
  function tell(words, { model = null, only = null, pause = 0.12, changed = false } = {}) {
    if (!ctx || (!model && !(prefs.voice && speaker.ready && words.length))) return;
    hush(); let at = ctx.currentTime + 0.03;
    if (prefs.voice && words.length) at = speaker.say(ctx, words, at) + pause; else speaker.stop();
    if (model) { strumSound(model, { at, only, gap: 0.05, length: MODEL }); at += MODEL; }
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
    if (s.kind === 'kin') { say(''); family = { step: s, on: false }; tell([...words, s.from], prefs.voice ? { model: CHORDS[s.from] } : {}); family.next = Math.max(talkUntil + 150, performance.now() + 2600); return; }
    if (!id) return tell(words);
    const name = () => words.push(...(was ? ['_next'] : []), id);
    let model = null;
    if (s.kind === 'echo') { model = CHORDS[id]; if (fresh) words.push('_which'); }
    else if (s.kind === 'meet') { if (fresh && !s.helping) { if (!met) { name(); if (prefs.voice) model = CHORDS[id]; } } }
    else if (!same && (fresh || ['recall', 'mix', 'review'].includes(s.kind))) name();
    tell(words, { model, pause: s.kind === 'echo' ? 0.5 : 0.12, changed: !same });
  }

  // While your hand rests: each chord you just played, named, shown and heard.
  function listenBack(words, back) {
    const s = coach.step, intro = [...words, back.pattern ? '_pattern' : '_played'], need = Math.ceil(speaker.length(intro) + back.chords.reduce((t, id) => t + speaker.length([id]) + MODEL + 0.5, 0) + 4);
    if (!s.looked) s.secs = Math.max(s.secs, need); else if (coach.secondsLeft < need) return;
    s.looked = true; tell(intro);
    look = { step: s, chords: back.chords, pattern: back.pattern, i: -1, next: talkUntil };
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

  // Keep the chord you just played on screen for as long as its name takes to say.
  function hold(id, tone, picks = null) { held = { id, tone, picks, until: performance.now() + Math.max(1000, prefs.voice ? speaker.length([id]) * 1000 + 200 : 0), show: tone === 'good' }; }

  async function openMic() {
    if (mic === 'on') return true;
    audio();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      mic = 'off';
      say(e && e.name === 'NotFoundError' ? "I can't find a microphone. Plug one in, or practise without it."
        : "The microphone isn't available. If you just allowed it, press Start again. In the Claude phone app it can't be used, so open this page in Safari or Chrome.", 'warn');
      return false;
    }
    ear = new Listen.Ear(ctx.sampleRate, prefs.strict); strokes = new Listen.Strokes(ctx.sampleRate);
    analyser = ctx.createAnalyser(); analyser.fftSize = ear.size; buf = new Float32Array(ear.size);
    ctx.createMediaStreamSource(stream).connect(analyser);
    stream.getAudioTracks()[0].addEventListener('ended', () => { mic = 'off'; running = false; say('The microphone stopped. Press Start to carry on.', 'warn'); render(); });
    mic = 'on';
    return true;
  }

  // --- the page ---------------------------------------------------------------
  const guitar = new Guitar($('guitar'));
  let view = 'lessons', running = false, pausedAt = 0, flash = 0, liftTimer = 0, song = null, player = null, demo = false, afterSong = null, tuner = null, lock = null;

  function say(text, tone = '') { $('msg').textContent = text; $('msg').dataset.tone = tone; }
  const theString = (s) => `${STRING_NAMES[s]} string`;

  function hintText(h, chord) {
    if (!h) return 'Not quite. Try again.';
    const f = h.finger ? `${FINGER_NAMES[h.finger]} finger` : '';
    switch (h.kind) {
      case 'open': return `The ${theString(h.string)} sounds open. Press your ${f} down harder, close to the fret.`;
      case 'high': return `Your ${f} sounds one fret too high. Slide it back towards the headstock.`;
      case 'low': return `Your ${f} sounds one fret too low. Slide it up towards the body.`;
      case 'extra': return `There's an extra finger on the ${theString(h.string)}. Lift it so that string rings open.`;
      case 'skip': return `The ${theString(h.string)} rang too. Leave that one out.`;
      case 'quiet': return h.finger ? `I can't hear the ${theString(h.string)} clearly. Press your ${f} closer to the fret.` : `The ${theString(h.string)} isn't ringing. Check that no finger is leaning on it.`;
      case 'muffled': return h.finger ? 'That was muffled. Press closer to the fret and pluck again.' : 'That was muffled. Check that no finger is leaning on it.';
      case 'string': return `That was the ${theString(h.other)}. Try the ${theString(h.string)}.`;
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
    const s = coach.step, id = coach.chordId, c = id && CHORDS[id], left = coach.secondsLeft;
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
      case 'recall': return [c.name, 'Now from memory', coach.shown ? 'Here it is again. Set it down and strum.' : 'Picture the shape first, then play it. The picture comes back if you need it.'];
      case 'review': return [c.name, 'Quick warm-up', 'Chords you already know. Play this one from memory.'];
      case 'mix': return [c.name, `Play ${c.say}`, coach.shown ? 'Take your time.' : 'Mixed up on purpose. This is the part that makes it stick.'];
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
      case 'timed': return [c.name, coach.began ? `${left} seconds left` : 'One-minute changes', coach.began ? `Goal: ${s.goal} clean changes` : `Swap between ${CHORDS[s.pair[0]].name} and ${CHORDS[s.pair[1]].name}. The clock starts on your first strum. Goal: ${s.goal}.`];
      case 'rest': {
        const r = s.report;
        const note = !r ? 'Shake out your hand. Your brain keeps practising while you rest.' : r.passed ? `${r.n} changes. That beats the goal of ${r.goal}.` : r.last ? `${r.n} changes. Good work, we'll come back to this pair.` : `${r.n} changes, and the goal is ${r.goal}. A little practice, then another go.`;
        return [String(left), r && r.passed ? 'You did it. Rest a moment' : 'Rest a moment', note];
      }
      case 'done': { const n = LEVELS[coach.p.level]; return [String(left), `Level ${coach.p.level} done`, n ? `Next: ${n.title}. ${n.why}` : 'That was the last level. Next up: a mix of everything to keep it fresh.']; }
      case 'back': return [String(left), 'Nice work', afterSong ? 'Back to your song.' : 'Back to your level.'];
    }
  }

  function render() {
    if (view === 'songs') return renderSong();
    if (look && look.step !== coach.step) look = null;
    const s = coach.step, id = coach.chordId, c = id && CHORDS[id], [big, head, detail] = words(), kept = held && held.show ? CHORDS[held.id] : null;
    $('name').textContent = kept ? kept.name : big; $('name').classList.toggle('wide', $('name').textContent.length > 4); $('name').classList.toggle('good', !!kept); $('task').textContent = kept ? `That was ${kept.say}` : head; $('detail').textContent = kept ? '' : detail;
    const meet = s.kind === 'meet', str = meet ? coach.order[coach.k] : null;
    // While building a shape, only the fingers placed so far are down.
    const fingers = meet ? [...new Set(coach.order.slice(0, coach.k + 1).map((q) => c.fingers[q]).filter(Boolean))] : null;
    const nid = coach.nextId, moving = ['switch', 'song'].includes(s.kind), kin = s.kind === 'kin' ? s : null, grown = kin && family && family.on;
    const heard = look && look.i >= 0 ? CHORDS[look.chords[look.i]] : null, secret = s.kind === 'echo' && !coach.shown, asking = running && !kept && coach.thinking > 0;
    const show = kept || heard || (kin && CHORDS[grown ? kin.to : kin.from]) || c || (nid && CHORDS[nid]) || CHORDS[coach.level.chords[0]];
    const change = moving && !kept && coach.prevId && coach.prevId !== id ? CHORDS[coach.prevId] : grown ? CHORDS[kin.from] : null;
    guitar.set({ chord: s.kind === 'tune' ? { frets: [0, 0, 0, 0, 0, 0], fingers: [0, 0, 0, 0, 0, 0] } : show, fingers: kept ? null : fingers, picture: s.kind !== 'tune' && (!!kept || !!heard || !!kin || (!!c && coach.picture)) && prefs.hand,
      from: change, like: grown ? kin.like : null, ask: asking ? () => (running ? coach.thinking : 1) : null, plain: secret, count: null,
      pluck: s.kind === 'tune' ? (tuner ? tuner.s : 0) : kept ? null : str, pick: kept ? null : s.kind === 'tune' || meet ? 'pluck' : c || grown ? 'strum' : null });
    $('lap').classList.toggle('rest', ['rest', 'back'].includes(s.kind) && !look);
    const after = s.kind === 'done' && !look ? LEVELS[coach.p.level] : null, soon = after ? after.chords[0] : !kept && nid && nid !== id && coach.picture ? nid : null;
    $('next').hidden = !soon;
    if (soon) { $('nextword').textContent = after ? 'Next level' : 'Next'; $('nextpic').innerHTML = Guitar.mini(CHORDS[soon], prefs.lefty); }
    fingerKey(!look && !kin && s.kind !== 'echo' && c, meet && c.fingers[str], coach.picture || kept);
    if (held && held.picks) picks(held.picks, held.picks.indexOf(held.id), held.tone);
    else picks(s.kind === 'echo' ? s.picks : look ? look.chords : kin ? [kin.from, kin.to] : null, s.kind === 'echo' ? (coach.shown ? s.picks.indexOf(id) : -1) : look ? look.i : kin ? +!!grown : -1);
    const p = coach.progress;
    const dots = (n, cls) => Array.from({ length: n }, (_, i) => `<i class="${cls(i)}"></i>`).join(''), changes = s.kind === 'timed' ? Math.max(0, coach.count - 1) : s.report ? s.report.n : 0;
    $('pips').innerHTML = s.kind === 'timed' || s.report ? `<b>${changes}</b>${dots(s.goal || s.report.goal, (i) => (i < changes ? 'done' : ''))}`
      : s.kind === 'done' ? dots(LEVELS.length, (i) => (i + 1 === coach.p.level ? 'done pop' : coach.p.done.includes(i + 1) ? 'done' : ''))
      : p && c ? dots(p[1], (i) => (i < p[0] ? (coach.skipped.includes(i) ? 'missed' : 'done') : i === p[0] ? 'now' : '')) : '';
    $('tuner').hidden = s.kind !== 'tune'; $('stripnote').hidden = $('strip').hidden = $('chart').hidden = $('songcontrols').hidden = $('songsettings').hidden = true; $('controls').hidden = false;
    $('go').hidden = running && mic === 'on'; $('go').textContent = mic === 'on' || pausedAt ? 'Carry on' : 'Start listening';
    $('go').className = running ? '' : 'main'; $('manual').hidden = running || mic === 'on'; $('played').hidden = !(running && (c || grown)); $('skip').hidden = $('pause').hidden = !running;
    $('played').className = mic === 'on' ? '' : 'main'; $('played').textContent = mic === 'on' ? 'Count it anyway' : 'I played it';
    $('listen').hidden = !c; $('listen').textContent = s.kind === 'echo' ? 'Hear it again' : 'Hear it'; $('peek').hidden = !c || secret; $('peek').textContent = prefs.hand ? 'Hide fingers' : 'Show fingers';
    $('ear').classList.toggle('on', running && mic === 'on');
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
  function picks(list, on, tone = 'now') {
    $('picks').hidden = !list; if (!list) return;
    const key = list.join() + prefs.lefty;
    if (picks.key !== key) { picks.key = key; $('picks').innerHTML = list.map((id) => `<div>${CHORDS[id].name}${Guitar.mini(CHORDS[id], prefs.lefty)}</div>`).join(''); }
    [...$('picks').children].forEach((d, i) => (d.className = i === on ? tone : ''));
  }

  function levels() {
    const html = LEVELS.map((l) => {
      const here = l.id === coach.p.level && coach.mode === 'level', best = coach.p.best[l.id];
      return `<li><button data-level="${l.id}" class="${here ? 'here' : ''}"${here ? ' aria-current="step"' : ''}><strong>${l.id}. ${l.title}</strong><em>${coach.p.done.includes(l.id) ? 'Done' : here ? 'Now' : ''}</em><span>${l.chords.map((c) => CHORDS[c].name).join(', ')}${best ? ` · best ${best} changes a minute` : ''}</span></button></li>`;
    }).join('');
    if (levels.last !== html) $('levels').innerHTML = levels.last = html;
  }

  const arm = () => { if (ear) ear.expect(view === 'lessons' && running ? coach.goal : null); if (coach.step.kind === 'tune' && !tuner) tuner = { s: 0, ok: 0, seen: 0 }; if (coach.step.kind !== 'tune') tuner = null; };

  function good(text, dots = false) {                    // dots: the shape on screen is the one you just played
    $('stage').classList.toggle('yes', dots); clearTimeout(flash); flash = setTimeout(() => $('stage').classList.remove('yes'), 450);
    say(text);
  }
  const HIDDEN = Coach.HIDDEN;
  function shake() { $('name').classList.remove('no'); void $('name').offsetWidth; $('name').classList.add('no'); }
  const PRAISE = ['Yes, that rang out.', 'Got it.', 'Clean.', "That's the one.", 'Lovely.'];
  let praise = 0;

  function verdict(ok, v = {}) {
    if (!running || view !== 'lessons') return;
    const was = CHORDS[coach.chordId], step = coach.step, kind = step.kind, str = kind === 'meet' ? coach.order[coach.k] : null;
    if (kind === 'kin') {                                  // you're welcome to try the new shape, and there's no wrong here
      const c = CHORDS[step.to];
      if (!ok || !coach.hear(true)) return;
      guitar.strike([0, 1, 2, 3, 4, 5].filter((s) => c.frets[s] !== 'x'), 1, 'good'); good(`${PRAISE[praise++ % PRAISE.length]} That was ${c.say}.`, true); after(); cue(c); guitar.again(900); return;
    }
    if (!was) return;
    if (!ok && kind !== 'echo' && v.chroma && coach.prevId && coach.prevId !== coach.chordId && Listen.check(v.chroma, CHORDS[coach.prevId], prefs.strict).ok) { say(`Still ${CHORDS[coach.prevId].name}. Now change to ${was.name}.`); shake(); guitar.again(); return; }
    const out = coach.hear(ok, v.hint), shown = !ok && out === 'miss' && coach.picture && kind !== 'echo' && v.hint && v.hint.string !== undefined;
    guitar.mend(shown ? v.hint : null, was); held = null;
    if (!ok) { shake(); if (!shown) guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad'); }
    if (out === 'miss' && kind === 'echo') {
      const other = v.chroma && step.picks.find((p) => p !== was.id && Listen.check(v.chroma, CHORDS[p], prefs.strict).ok);
      say(v.hint && v.hint.kind === 'single' ? 'I only heard one note. Strum all the strings.' : coach.shown ? `It's ${was.say}. Here it is again.` : other ? `That was ${CHORDS[other].say}. Listen again.` : 'Not that one. Listen again.');
      if (other) hold(other, 'bad', step.picks);
      after(); tell(coach.shown ? [was.id] : [], { model: was }); return;
    }
    if (ok) {
      guitar.strike(str === null ? [0, 1, 2, 3, 4, 5].filter((s) => was.frets[s] !== 'x') : [str], 1, 'good');
      if (kind !== 'meet' && (HIDDEN.includes(kind) || HIDDEN.includes(coach.step.kind))) hold(was.id, 'good', kind === 'echo' ? step.picks : null);
      good(str === null ? `${PRAISE[praise++ % PRAISE.length]} That was ${was.say}.` : `Good, that's ${Chords.noteName(Chords.midiAt(was, str))}.`, str === null && ((held && held.show) || (coach.chordId === was.id && coach.step.kind === 'strum')));
      if (kind === 'strum' && coach.step === step) guitar.again(1250);       // let the green be seen before showing the strum again
      if (coach.step.kind === 'strum' && coach.k) { clearTimeout(liftTimer); liftTimer = setTimeout(() => { guitar.set({ lift: true }); liftTimer = setTimeout(() => guitar.set({ lift: false }), 800); }, 450); }
    } else say(out === 'help' ? "Let's take it one string at a time." : out === 'moved' || out === 'step' ? "We'll come back to that one." : hintText(v.hint, was));
    after();
    const whole = ok && (kind !== 'meet' || coach.step !== step);          // one string is not a chord yet
    if (whole || coach.step !== step || out === 'moved') cue(whole ? was : null);
  }
  function after() {
    if (coach.step.kind === 'back' && afterSong && !after.quiet) say('');
    arm(); render(); save();
  }
  function nextStep() {
    if (coach.step.kind === 'back' && afterSong) { const { song: s, teach: go } = afterSong; afterSong = null; coach.start(); running = false; setView('songs', s); if (go) teach(); return; }
    coach.next(); held = null; clearTimeout(liftTimer); guitar.mend(); guitar.set({ lift: false }); say(''); after(); cue();
  }

  // --- songs -------------------------------------------------------------------
  const COUNT = { 6: ['1', '&', '2', '&', '3', '&'], 8: ['1', '&', '2', '&', '3', '&', '4', '&'] };
  const arrow = (d) => `<svg viewBox="0 0 28 44" aria-hidden="true"><path d="${d ? 'M14 5V38M5 29L14 38L23 29' : 'M14 39V6M5 15L14 6L23 15'}"/></svg>`;
  function openSong(s) {
    stopSong(); song = s; player = new Songs.Player(song, { speed: prefs.speed / 100, hold: prefs.hold });
    $('strip').innerHTML = [...s.strum].map((ch, i) => `<div class="${i % 2 ? 'U' : 'D'}${ch === '-' ? ' miss' : ''}" aria-label="${ch === 'D' ? 'Down' : ch === 'U' ? 'Up' : 'Miss'}">${arrow(i % 2 === 1)}<span>${(COUNT[s.strum.length] || [])[i] || ''}</span></div>`).join('');
    paintChart(); songList(); render();
  }
  function paintChart() {
    let n = 0; const s = song; delete $('chart').dataset.tape;
    $('chart').innerHTML = s.sections.map((sec) => `<h3>${esc(sec.name)}</h3><div class="bars">${sec.bars.map((bar) => `<button data-bar="${n++}">${bar.split(' ').map((c) => `<span>${esc(CHORDS[c].name)}</span>`).join('')}</button>`).join('')}</div>`).join('') +
      `<p>${esc([s.note, s.byEar ? 'I worked these chords out by listening to your record. The strum is my suggestion, not something I heard.' : s.heard ? 'The chords, key and speed fit the record you played me. The strum is a suggestion.' : s.asked ? 'Claude worked this version out. Match it to the record to check it.' : 'An easy version for learning. The record may differ.'].filter(Boolean).join(' '))}${(s.sources || []).map((u) => ` <a href="${esc(u)}">${esc(new URL(u).hostname)}</a>`).join('')}</p>`;
  }
  // Songs you already have the shapes for come first. Shapes you know are green.
  function songList() {
    const all = [...mySongs, ...Songs.SONGS], has = (id) => coach.strength(id) > 0, short = (s) => Songs.chordsIn(s).filter((id) => !has(id)).length, load = (s) => short(s) * 10 + Songs.chordsIn(s).length;
    const order = [...all.keys()].sort((x, y) => (y < mySongs.length) - (x < mySongs.length) || (x < mySongs.length ? x - y : load(all[x]) - load(all[y]) || x - y));
    $('songlist').innerHTML = order.map((i) => { const s = all[i]; return `<button data-song="${i}" class="${song && Songs.slug(s) === Songs.slug(song) ? 'here' : ''}"><strong>${esc(s.title)}</strong>${(coach.p.songs[Songs.slug(s)] || {}).done ? '<em aria-label="Learned">★</em>' : ''}<span>${esc([s.artist, s.year].filter(Boolean).join(' · '))}</span><span class="needs">${Songs.chordsIn(s).map((id) => `<b class="${has(id) ? 'has' : ''}">${CHORDS[id].name}</b>`).join('')}</span></button>`; }).join('');
  }
  function renderSong() {
    if (teacher) return renderTeach();
    const rolling = tape && tape.on, along = rolling ? tapeAt() : null;
    const on = player.on, now = rolling ? along || { chord: player.bars[0].chords[0], next: null, seg: 0, slot: -1, off: true } : on ? player.at(performance.now()) : { chord: player.bars[player.bar].chords[0], next: null, seg: 0, slot: -1 }, c = CHORDS[now.chord];
    $('name').textContent = c.name; $('name').classList.toggle('wide', c.name.length > 4);
    $('task').textContent = song.artist ? `${song.title}, ${song.artist}` : song.title; if (song.year) $('task').innerHTML += ` <small>${song.year}</small>`;
    const counting = on && !rolling && now.slot < 0;
    $('detail').textContent = [song.capo ? `Capo on fret ${song.capo}.` : '', 'Keep your hand swinging down and up the whole time, even when you miss the strings.'].join(' ').trim();
    guitar.setCapo(song.capo, Math.max(...Songs.chordsIn(song).flatMap((id) => CHORDS[id].frets.filter((f) => f !== 'x'))));
    $('time').hidden = !on; $('time').className = 'song'; $('time').firstElementChild.style.transform = `scaleX(${player.done.filter(Boolean).length / player.bars.length || (demo ? player.bar / player.bars.length : 0)})`;
    const nid = now.next || (player.bars[player.bar + 1] || player.bars[0]).chords[0];
    $('next').hidden = nid === now.chord || on || rolling; if (!$('next').hidden && renderSong.nid !== nid + prefs.lefty) { $('nextpic').innerHTML = Guitar.mini(CHORDS[nid], prefs.lefty); renderSong.nid = nid + prefs.lefty; }
    guitar.set({ chord: c, fingers: null, picture: prefs.hand, pluck: null, from: null, like: null, ask: null, plain: false, talk: rolling || (on && demo) ? 'show' : false, lift: false,
      count: counting ? Math.min(song.beats, song.beats + Math.floor(now.slot / 2) + 1) : null });
    $('lap').classList.remove('rest'); $('nextword').textContent = 'Next';
    if (!on && !rolling) guitar.set({ pick: 'strum' });
    fingerKey(c); picks(null); $('name').classList.remove('good');
    $('tuner').hidden = $('controls').hidden = true; $('stripnote').hidden = $('strip').hidden = $('chart').hidden = $('songcontrols').hidden = $('songsettings').hidden = false; $('pips').innerHTML = '';
    $('playalong').textContent = on && !demo ? 'Stop' : 'Play along'; $('demo').textContent = on && demo ? 'Stop' : 'Hear it';
    $('ear').classList.toggle('on', on && !demo && mic === 'on');
    document.querySelectorAll('#chart button').forEach((b, i) => {
      b.className = i === player.bar && (on || player.bar) ? 'now' : player.done[i] ? 'got' : '';
      [...b.children].forEach((sp, k) => (sp.className = on && i === player.bar && !player.heard[k] && !demo ? 'wait' : ''));
    });
    const withTape = taped(), place = placeOf(song); $('tapecontrols').hidden = !withTape; $('teachcontrols').hidden = $('trail').hidden = $('loop').hidden = true;
    $('learn').textContent = place && place.at ? 'Carry on' : 'Teach me'; $('learn').className = on || rolling ? '' : 'main'; $('match').hidden = on || rolling; $('playalong').className = on && !demo ? 'main' : '';
    $('tapeplay').textContent = rolling ? 'Stop the record' : 'Play with the record';
    if (withTape) { $('tapespeed').textContent = `${Math.round(tape.speed * 100)}%`; const key = tape.url; if (rolling && $('chart').dataset.tape !== key) { $('chart').dataset.tape = key; $('chart').innerHTML = tapeLine(); } }
    if (!rolling && $('chart').dataset.tape) { delete $('chart').dataset.tape; paintChart(); return renderSong(); }
    if (rolling) { document.querySelectorAll('#chart button').forEach((b) => (b.className = !now.off && +b.dataset.line === now.k ? 'now' : '')); lane(tape.url, tape.line.map((l) => song.sections[l.section].bars[l.bar]), now.off ? -1 : now.k, now.seg); $('songsettings').hidden = $('songcontrols').hidden = true; }
    else if (on) lane(Songs.slug(song), player.bars.map((b) => b.chords.join(' ')), counting && !player.bar ? -1 : player.bar, now.seg, demo ? [] : player.done);
    paintStrip(now.slot);
  }
  const paintStrip = (slot) => [...$('strip').children].forEach((d, i) => d.classList.toggle('now', i === slot));
  function stopSong() {
    if (teacher) { teacher = act = null; guitar.view.every = 2900; guitar.mend(); guitar.set({ from: null, talk: false }); if (ear) { ear.expect(null); ear.capos = [0]; } $('loop').hidden = $('trail').hidden = $('teachcontrols').hidden = true; $('strip').classList.remove('steps'); [...$('strip').children].forEach((d) => d.classList.remove('hit')); if (lock) lock.release().catch(() => {}); }
    stopTape(); if (player) player.stop(); demo = false; hush(); speaker.stop(); guitar.set({ pick: 'strum' });
  }
  async function play(asDemo, bar = 0) {
    stopTape();
    if (player.on) { const same = demo === asDemo && !bar; stopSong(); if (same) { say(''); render(); return; } }
    audio();
    if (!asDemo && mic !== 'on' && !(await openMic())) { /* the clock still works without listening */ }
    await speaker.load(ctx); named = capoUsed = null;
    demo = asDemo; player.hold = !asDemo && prefs.hold && mic === 'on'; player.start(performance.now(), bar);
    if (mic === 'on' || asDemo) say(asDemo ? 'Watch the pick and the arrows.' : prefs.hold ? 'Each bar waits until I hear its chord.' : 'Play in time. Bars light up when I hear them.');
    if (ear) ear.expect(null);
    render(); if (!bar) $('stage').scrollIntoView({ block: 'start' });
  }
  let recent = [], named = null, capoUsed = null;
  // Name a chord in a song, but only if there's time before the next one is due.
  function nameInSong(id, t) {
    if (!prefs.voice || !speaker.ready) return;
    const part = player.barMs / player.bars[player.bar].chords.length, left = part - (Math.max(0, t - player.t0) % part);
    if (speaker.length([id]) * 1000 + 150 < left) speaker.say(ctx, [id]);
  }
  function finished() { keepPlace(0, true); guitar.strike([0, 1, 2, 3, 4, 5], 1, 'good'); songList(); }   // a star on the song
  function songTick(t) {
    if (!player || !player.on) return;
    const e = player.tick(t), now = player.on ? player.at(t) : null;
    if (e === 'end') { const played = !demo; demo = false; player.bar = 0; guitar.set({ pick: 'strum' }); if (!played) player.done.fill(false); else if (player.done.every(Boolean)) finished(); say(played ? 'You made it to the end.' : ''); render(); return; }
    if (e === 'repeat' && !demo) capoUsed = null;
    if (e === 'repeat' && !demo) { shake(); guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad'); }
    if (e === 'repeat' && !demo) say(`Again. I'm listening for ${player.bars[player.bar].chords.map((c) => CHORDS[c].name).join(' then ')}.`);
    if (e === 'bar' && !demo && player.done[player.bar - 1]) say(PRAISE[praise++ % PRAISE.length]);
    if (e) {
      const ch = song.strum[now.slot];
      if (demo && now.slot >= 0 && ch !== '-' && ch) strumSound(CHORDS[now.chord], { capo: song.capo, up: ch === 'U', gap: 0.012, gain: now.slot % 2 ? 0.7 : 0.95 });
      if ((demo || mic !== 'on') && now.slot >= 0 && named !== now.chord) { named = now.chord; nameInSong(named, t); }
      if ((prefs.click || now.slot < 0) && ((now.slot % 2) + 2) % 2 === 0) { clickSound(now.slot === 0 || now.slot === -song.strum.length); }
      render();
    }
    swing(now); along(now);
    if (!demo && mic === 'on') {
      analyser.getFloatTimeDomainData(buf); meter(buf);
      const got = heardChord(t, song); if (!got) return;
      player.mark(got.seg); guitar.strike(reach(got.want, false), 1, 'good'); good(`That was ${got.want.say}.`, now.chord === got.want.id); nameInSong(got.want.id, t); render();
    }
  }
  // Is the chord that should be ringing right now the one that is?
  function heardChord(t, s) {
    if (heardChord.at && t - heardChord.at < 55) return null; heardChord.at = t;
    const seg = player.expecting(t); if (seg < 0 || player.heard[seg]) { recent = []; return null; }
    const h = Listen.hear(buf, ctx.sampleRate, ear.size);
    if (h.flat > 0.06 || meter.level < 0.0015) { recent = []; return null; }
    recent.push(h.chroma); recent = recent.slice(-3);
    if (recent.length < 2) return null;
    // With a capo the same shape sounds higher. Work out which way you're
    // playing it from the first chord that fits, and stick to that.
    const want = CHORDS[player.bars[player.bar].chords[seg]], heard = Listen.average(recent), fits = (capo) => Listen.check(Listen.uncapo(heard, capo), want, prefs.strict).ok;
    const capo = capoUsed !== null ? (fits(capoUsed) ? capoUsed : null) : fits(s.capo) ? s.capo : s.capo && fits(0) ? 0 : null;
    if (capo === null) return null;
    capoUsed = capo; recent = []; player.mark(seg); return { seg, want };
  }

  // --- teaching a song, stroke by stroke ------------------------------------------
  // teach.js decides what comes next. Here each step is shown, then listened for.
  // act: what is happening now. 'show' plays it to you, 'turn' is yours, 'wait' is a breath.
  let teacher = null, act = null, strokes = null;
  const reach = (c, up) => [0, 1, 2, 3, 4, 5].filter((s) => c.frets[s] !== 'x' && s >= (up ? 2 : 0));
  const placeOf = (s) => { const p = coach.p.songs[Songs.slug(s)]; return p && p.bars === Songs.flat(s).length + s.strum ? p : null; };
  function keepPlace(at, done = false) {
    const k = Songs.slug(song), was = placeOf(song); coach.p.songs[k] = { at, bars: Songs.flat(song).length + song.strum, done: done || !!(was && was.done), t: Date.now() }; save();
  }
  async function teach(at = null) {
    stopSong(); audio(); await speaker.load(ctx); if (mic !== 'on') await openMic();
    if (view !== 'songs') return;
    const place = placeOf(song);
    teacher = new Teach.SongCoach(song, { at: at !== null ? at : place ? place.at : 0, known: (id) => coach.strength(id) > 0 });
    if (teacher.done) { teacher.i = 0; teacher.enter(); }
    if (ear) ear.capos = song.capo ? [song.capo, 0] : [0];
    capoUsed = null; guitar.view.every = 1700;
    try { lock = await navigator.wakeLock.request('screen'); } catch { /* not offered here */ }
    $('stage').scrollIntoView({ block: 'start' }); teachStep();
  }
  const rest = (ms, then) => { act = { phase: 'wait', until: performance.now() + ms, then }; };

  function teachStep() {
    const s = teacher.step, was = teacher.steps[teacher.i - 1]; guitar.mend(); guitar.again(); teachStep.bad = [];
    keepPlace(teacher.i);
    if (s.kind === 'shapes') { const ids = teacher.unmet; if (ids.length) return shapesFirst(ids); teacher.next(); return teachStep(); }
    if (s.kind === 'whole') return wholeSong();
    if (s.kind === 'listen') show(['_loop'], 0.85, () => { teacher.next(); teachStep(); });
    else if (s.kind === 'stroke') show(['_strum'], teacher.slow, turn);
    else if (s.kind === 'bar') show([s.bars[0].split(' ')[0]], teacher.slow, turn);
    else { tell(s.hide && !(was && was.hide) ? ['_memory'] : was && was.kind === 'time' && was.speed < s.speed ? ['_faster'] : ['_turn']); say(s.hide ? 'Now from memory.' : 'Your turn. Keep it going.'); rest(Math.max(300, talkUntil - performance.now()), turn); }
    render();
  }
  // Shapes you haven't met are learned in the lessons, then you come back here.
  async function shapesFirst(ids) {
    const s = song; keepPlace(teacher.i + 1); setView('lessons'); afterSong = { song: s, teach: true };
    coach.learnShapes(ids); running = true; pausedAt = 0; lastStep = null; arm(); render(); cue();
    say(ids.length > 1 ? `First, the ${ids.length} shapes this song needs.` : 'First, the shape this song needs.');
  }
  function wholeSong() { const s = song; stopSong(); tell(['_whole']); render(); say('You know every part. Now all of it.'); setTimeout(() => { if (view === 'songs' && !teacher && !player.on && song === s) play(false); }, 1500); }

  function show(words, speed, then) {
    tell(words); player = new Songs.Player(teacher.clip, { speed, hold: false });
    act = { phase: 'show', on: false, from: Math.max(performance.now(), talkUntil) + 200, then }; say('Watch and listen first.');
  }
  function swing(now) {                                   // the pick follows the clock
    const strum = song.strum, n = strum.length, f = now.part * n, slot = Math.floor(f), frac = f - slot, down = ((slot % 2) + 2) % 2 === 0, sweep = Math.min(1, frac / 0.7);
    guitar.view.pick = { up: !down, at: down ? sweep : 1 - sweep, on: slot >= 0 && !!strum[slot] && strum[slot] !== '-' };
  }
  function turn() {
    const t = performance.now(); act = { phase: 'turn', pending: [], last: t, began: t };
    if (strokes) strokes.reset();
    if (teacher.timed) { player = new Songs.Player(teacher.clip, { speed: teacher.speed, hold: false }); player.start(t); recent = []; if (ear) ear.expect(null); }
    else cueStroke(true);
    render();
  }
  function cueStroke(first = false) {
    const st = teacher.stroke, words = [];
    act.pending = []; act.last = performance.now(); if (ear) ear.expect(st.fresh ? { chord: CHORDS[st.chord] } : null);
    if (first && !teacher.passes) words.push('_turn');
    if (st.changed) words.push(st.chord); else if (teacher.step.kind === 'stroke' && !teacher.passes) words.push(st.up ? '_up' : '_down');
    guitar.again(); say(first ? 'Your turn.' : ''); if (words.length) tell(words);
    render();
  }

  // One stroke was heard, and it was right.
  function struck() {
    const st = teacher.stroke; if (!st || act.phase !== 'turn') return;
    const c = CHORDS[st.chord], out = teacher.hit(true); guitar.mend(); guitar.strike(reach(c, st.up), 1, 'good');
    if (out === 'good') { good('', true); cueStroke(); return; }
    good(PRAISE[praise++ % PRAISE.length], true); [...$('strip').children].forEach((d) => { d.classList.remove('now'); if (!d.classList.contains('miss')) d.classList.add('hit'); }); guitar.set({ pick: null });
    document.querySelectorAll('#loop .in').forEach((d) => d.classList.add('got'));
    if (ear) ear.expect(null);
    if (out === 'step') { keepPlace(teacher.i); rest(1000, teachStep); } else rest(800, turn);
  }
  function wrong(v) {
    const st = teacher.stroke, c = CHORDS[st.chord], out = teacher.miss(); act.pending = []; shake();
    if (v.hint && v.hint.string !== undefined) guitar.mend(v.hint, c); else guitar.strike([0, 1, 2, 3, 4, 5], 1, 'bad');
    say(out === 'miss' ? hintText(v.hint, c) : "We'll come back to that one.");
    if (out === 'miss' && teacher.misses === 4) { ear.expect(null); rest(1300, () => show([st.chord], teacher.slow, () => { const at = teacher.k; turn(); teacher.k = at; cueStroke(); })); return; }   // stuck: watch it once more
    if (out === 'step') teachStep(); else if (out === 'moved') { guitar.mend(); cueStroke(); }
  }

  function roundOver() {
    const out = teacher.round({ listening: mic === 'on' }), r = teacher.report; hush();
    if (r.ok) { guitar.strike([0, 1, 2, 3, 4, 5], 1, 'good'); good(PRAISE[praise++ % PRAISE.length]); document.querySelectorAll('#loop .in').forEach((d) => d.classList.add('got')); rest(out === 'step' ? 1100 : 700, out === 'step' ? teachStep : turn); return; }
    if (out === 'step') { say("Good work. We'll come back to that one."); rest(1000, teachStep); return; }
    shake(); teachStep.bad = r.wrong; const names = [...new Set(r.wrong.map((b) => teacher.step.bars[b]))].map((b) => b.split(' ').map((id) => CHORDS[id].name).join(' '));
    say(names.length ? `Again. I missed ${names.slice(0, 2).join(' and ')}.` : 'Again. Keep your hand swinging the whole way.');
    if (out === 'slower') tell(['_slower']);
    render(); rest(1600, () => { teachStep.bad = []; turn(); });
  }

  function teachTick(t) {
    $('ear').classList.toggle('talk', t < talkUntil);
    if (mic === 'on') { analyser.getFloatTimeDomainData(buf); meter(buf); }
    if (!act) return;
    if (act.phase === 'wait') { if (t >= act.until) act.then(); return; }
    const marks = strokes && act.phase === 'turn' ? strokes.tick(buf, t).filter((w) => w > talkUntil) : [];
    if (act.phase === 'turn' && teacher.waiting) {
      if (mic !== 'on') return;
      const st = teacher.stroke;
      if (!st.fresh) { const w = marks.find((m) => m > act.last + 90); if (w !== undefined) { struck(); if (act.phase === 'turn') act.last = Math.max(w, t - 120); } return; }
      act.pending.push(...marks); const e = ear.tick(buf, t); if (e.type !== 'verdict') return;
      if (!e.ok) return wrong(e);
      const more = act.pending.filter((w) => w > act.pending[0] + 200);              // you played on while it was still checking
      struck(); while (more.length && act.phase === 'turn' && teacher.stroke && !teacher.stroke.fresh) { more.shift(); struck(); }
      return;
    }
    // Everything else runs on the clock: being shown, or playing in time.
    if (act.phase === 'show' && !act.on) { if (t < act.from) return; act.on = true; player.start(t); player.t0 = t + 450; }
    const e = player.tick(t), now = player.on ? player.at(t) : null, showing = act.phase === 'show';
    if (e === 'end') { guitar.set({ pick: null }); if (!showing) return roundOver(); const then = act.then; talkUntil = Math.max(talkUntil, t + 650); setTimeout(hush, 420); rest(800, then); render(); return; }
    if (e) {
      const ch = song.strum[now.slot];
      if (showing && now.slot >= 0 && ch && ch !== '-') strumSound(CHORDS[now.chord], { capo: song.capo, up: ch === 'U', gap: 0.014, gain: now.slot % 2 ? 0.7 : 0.95 });
      if (!showing && (prefs.click || now.slot < 0) && ((now.slot % 2) + 2) % 2 === 0) clickSound(now.slot === 0 || now.slot === -song.strum.length);
      if (!showing && mic !== 'on' && now.slot >= 0 && named !== player.bar + now.chord) { named = player.bar + now.chord; nameInSong(now.chord, t); }
      render();
    }
    swing(now); runner(now);
    if (showing || mic !== 'on') return;
    const n = song.strum.length;
    for (const w of marks) {                               // which stroke of the pattern was that?
      const pos = player.bar * n + (w - LAG - player.t0) / player.slotMs; let near = null;
      for (const s of teacher.list) { const d = Math.abs(s.bar * n + s.slot - pos); if (d < 0.6 && !teacher.hits[`${s.bar}/${s.slot}`] && (!near || d < near.d)) near = { ...s, d }; }
      if (near) { teacher.strokeHeard(near.bar, near.slot); if (near.bar === player.bar) paintStrokes(now.slot, near.bar); }
    }
    const chord = heardChord(t, song); if (chord) { teacher.chordHeard(player.bar, chord.seg); guitar.strike(reach(chord.want, false), 1, 'good'); good('', now.chord === chord.want.id); render(); }
  }
  const LAG = 45;                                          // ms between a strum and the microphone reporting it

  const ICON = {
    shapes: '<path d="M7 5v14M13 5v14M19 5v14M5 7h16M5 13h16"/><circle cx="10" cy="10" r="2.6" class="f"/><circle cx="16" cy="16" r="2.6" class="f"/>',
    listen: '<path d="M5 10v4h3l5 4V6L8 10zM16 9q3 3 0 6M19 6q6 6 0 12"/>', stroke: '<path d="M12 4v15M6 13l6 6 6-6"/>',
    time: '<path d="M19 12a7 7 0 1 1-3-5.700M17 2v5h-5"/>', hide: '<circle cx="12" cy="12" r="8" stroke-dasharray="2.500 3.780"/>', whole: '<path class="f" d="M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/>',
  };
  const STEPNAME = { shapes: 'Shapes', listen: 'Hear it', stroke: 'The strum', time: 'Keep it going', hide: 'From memory', whole: 'Whole song' };
  // The way through the song: a row of small pictures for this part, one chip for each other part.
  function paintTrail() {
    const here = teacher.step.part ?? -1; let html = '', part = null;
    teacher.steps.forEach((s, n) => {
      const kind = s.hide ? 'hide' : s.kind, cls = n < teacher.i ? 'done' : n === teacher.i ? 'now' : '';
      if (s.kind === 'whole') { html += `<li><button data-step="${n}" class="star ${cls}" aria-label="Whole song"><svg viewBox="0 0 24 24">${ICON.whole}</svg></button></li>`; return; }
      if (s.part !== part) { part = s.part; const last = teacher.steps.filter((x) => x.part === part).pop().n; if (part !== here) html += `<li><button data-step="${n}" class="part ${last < teacher.i ? 'done' : ''}">${esc(s.name)}</button></li>`; else if (song.sections.length > 1) html += `<li class="title">${esc(s.name)}</li>`; }
      if (s.part !== here || s.kind === 'shapes') return;
      html += `<li><button data-step="${n}" class="${cls}" aria-label="${s.kind === 'bar' ? `Bar ${s.at + 1}` : STEPNAME[kind]}">${s.kind === 'bar' ? `<b>${s.at + 1}</b>` : `<svg viewBox="0 0 24 24">${ICON[kind]}</svg>`}</button></li>`;
    });
    if (paintTrail.last !== html) $('trail').innerHTML = paintTrail.last = html;
  }
  // The loop as a row of cards, one for each bar, with a runner along the bottom.
  function paintLoop(bar, seg, picture) {
    const s = teacher.step, all = Teach.loopOf(song.sections[s.part].bars), key = all.join('|') + s.part + prefs.lefty, from = s.at || 0;
    if (paintLoop.key !== key || !$('loop').children.length) { paintLoop.key = key; $('loop').classList.remove('lane'); $('loop').innerHTML = all.map(barCard).join('') + '<em aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-3-5.700M17 2v5h-5"/></svg></em>'; }
    const single = s.kind === 'stroke' || s.strumOnly, learned = new Set(teacher.steps.slice(0, teacher.i).filter((x) => x.kind === 'bar').map((x) => x.bars[0]));
    [...$('loop').children].forEach((d, i) => {
      if (d.tagName === 'EM') return; const k = i - from, inside = !single && k >= 0 && k < s.bars.length;
      d.className = `n${d.querySelectorAll('span').length} ${inside ? 'in' : ''} ${inside && k === bar ? 'now' : ''} ${learned.has(all[i]) ? 'known' : ''} ${picture ? '' : 'blank'} ${teachStep.bad.includes(k) && inside ? 'bad' : ''}`;
      [...d.querySelectorAll('span')].forEach((sp, j) => (sp.className = `${inside && k === bar && j === seg ? 'on' : ''} ${inside && act && act.phase === 'turn' && teacher.sure[`${k}/${j}`] ? 'ok' : ''}`));
      if (!(inside && k === bar)) d.querySelector('i').style.transform = 'scaleX(0)';
    });
    $('loop').hidden = single;
  }
  function runner(now) { const d = $('loop').children[(teacher.step.at || 0) + player.bar]; if (d && d.tagName !== 'EM' && now.part >= 0) d.querySelector('i').style.transform = `scaleX(${Math.min(1, now.part).toFixed(3)})`; }
  function paintStrokes(slot, bar) {
    [...$('strip').children].forEach((d, i) => { d.classList.toggle('now', i === slot); d.classList.toggle('hit', act && act.phase === 'turn' && (teacher.waiting ? teacher.list.some((s, k) => s.bar === bar && s.slot === i && k < teacher.k) : !!teacher.hits[`${bar}/${i}`])); });
  }
  function renderTeach() {
    const s = teacher.step, showing = act && act.phase === 'show', mine = act && act.phase === 'turn', clocked = player && player.on && (showing || teacher.timed), st = mine ? teacher.stroke : null;
    const now = clocked ? player.at(performance.now()) : null, first = s.bars[0].split(' ')[0], id = now ? now.chord : st ? st.chord : first, c = CHORDS[id], slot = now ? now.slot : st ? st.slot : -1, bar = now ? player.bar : st ? st.bar : 0, seg = now ? now.seg : st ? st.seg : 0;
    const picture = teacher.picture || showing, from = st ? teacher.chordBefore : null, speed = `${Math.round((showing ? player.speed : teacher.speed) * 100)}%`;
    $('name').textContent = c.name; $('name').classList.toggle('wide', c.name.length > 4); $('name').classList.remove('good');
    $('task').textContent = s.kind === 'listen' ? 'Hear the loop' : showing ? (s.kind === 'stroke' ? 'Watch the strum' : `Watch ${c.name}`) : st ? (st.up ? 'Up, towards you' : 'Down, to the floor') : s.hide ? 'From memory' : 'Keep it going';
    $('detail').textContent = s.kind === 'stroke' && st ? 'I can hear a strum, but not which way it went. Follow the arrow.' : [song.title, song.sections.length > 1 ? s.name : '', teacher.timed ? speed : ''].filter(Boolean).join(' · ');
    guitar.setCapo(song.capo, Math.max(...Songs.chordsIn(song).flatMap((q) => CHORDS[q].frets.filter((f) => f !== 'x'))));
    const counting = now && slot < 0 && teacher.timed && !showing;
    guitar.set({ chord: c, fingers: null, picture: prefs.hand && picture, pluck: null, from: from ? CHORDS[from] : null, like: null, ask: null, plain: false, talk: showing ? 'show' : false, lift: false, count: counting ? Math.min(song.beats, song.beats + Math.floor(slot / 2) + 1) : null });
    if (st) guitar.set({ pick: st.up ? 'up' : 'strum' }); else if (!now) guitar.set({ pick: null });
    $('next').hidden = true;
    fingerKey(picture && c); picks(null); $('lap').classList.remove('rest'); $('time').hidden = true;
    for (const k of ['tuner', 'controls', 'stripnote', 'chart', 'songcontrols', 'songsettings', 'tapecontrols']) $(k).hidden = true;
    for (const k of ['strip', 'trail', 'teachcontrols']) $(k).hidden = false;
    $('strip').classList.toggle('steps', teacher.waiting && !showing);
    $('tdone').hidden = !st; $('tdone').textContent = mic === 'on' ? 'Count it anyway' : 'I played it'; $('tdone').className = mic === 'on' ? '' : 'main'; $('tshow').hidden = showing || teacher.timed;
    $('pips').innerHTML = s.need ? Array.from({ length: s.need }, (_, i) => `<i class="${i < teacher.passes ? 'done' : i === teacher.passes ? 'now' : ''}"></i>`).join('') : '';
    $('ear').classList.toggle('on', !!mine && mic === 'on');
    paintStrokes(slot, bar); paintLoop(bar, seg, picture); paintTrail();
  }
  function endTeach() { stopSong(); say(''); render(); }

  // --- hearing the record ----------------------------------------------------------
  // The person plays the record near the microphone or opens a file. Either way the
  // sound stays on this page: it is studied here, then can be played along with.
  let rec = null, tape = null;
  const ENOUGH = 45, MOST = 240;                           // seconds
  const titled = (w) => [w.title, w.artist, w.year].filter(Boolean).join(' · ');
  function openRecorder(want, s = null, line = '') {
    if (rec) dropMedia();
    rec = { want, song: s, bars: [], phase: 'choose' }; $('recorder').hidden = false; $('stage').hidden = $('songs').hidden = true; $('recname').textContent = titled(want);
    $('found').innerHTML = s ? loopCards(s) : ''; $('found').hidden = !s; recSay(line || (s ? "Play me the record and I'll match the chords, the key and the speed to it." : "Play it to me and I'll work out the chords by ear."));
    paintRec(); $('finder').scrollIntoView({ block: 'start' });
  }
  const recSay = (text) => ($('recsay').textContent = text);
  function dropMedia() { if (rec && rec.media && rec.media.state !== 'inactive') { rec.media.onstop = null; rec.media.stop(); } if (rec) rec.media = null; }
  function closeRecorder() { dropMedia(); if (rec && rec.worker) rec.worker.terminate(); rec = null; $('recorder').hidden = true; $('stage').hidden = false; $('songs').hidden = view !== 'songs'; }
  function loopCards(s) {                                   // each part of the song as its row of shapes
    return s.sections.map((p) => `<div class="part"><h3>${esc(p.name)}</h3><div class="shapes">${Teach.loopOf(p.bars).slice(0, 8).map((b) => `<div class="n${b.split(' ').length}">${b.split(' ').map((id) => `<span>${CHORDS[id].name}${Guitar.mini(CHORDS[id], prefs.lefty)}</span>`).join('')}</div>`).join('')}</div></div>`).join('') + (s.capo ? `<p class="fact"><b>Capo ${s.capo}</b></p>` : '');
  }
  function paintRec() {
    const p = rec.phase, busy = p === 'hearing' || p === 'thinking';
    $('recmic').hidden = $('recfile').hidden = busy || p === 'done'; $('recstop').hidden = p !== 'hearing';
    $('recuse').hidden = busy || !(rec.next || rec.song); $('recuse').textContent = p === 'done' ? 'Teach me this' : 'Teach me now'; $('recuse').className = p === 'done' ? 'main' : '';
    $('reckeep').hidden = !(p === 'done' && rec.song && rec.other); $('recmic').textContent = p === 'failed' ? 'Try again' : 'Play it near me';
    $('turntable').className = `turntable ${p}`; $('wave').hidden = !rec.bars.length;
    if (!busy && p !== 'done') $('turntable').querySelector('.sofar').setAttribute('stroke-dasharray', '0 1');
  }
  function paintWave(part = 0) {
    const b = rec.bars, n = Math.max(b.length, 120), w = 360 / n, top = Math.max(0.02, ...b);
    $('wave').innerHTML = b.map((v, i) => { const h = Math.max(2, 60 * Math.sqrt(v / top)); return `<rect x="${(i * w).toFixed(1)}" y="${(32 - h / 2).toFixed(1)}" width="${(w * 0.7).toFixed(2)}" height="${h.toFixed(1)}" rx="1"${i / b.length < part ? ' class="read"' : ''}/>`; }).join('');
  }
  async function hearRecord() {
    stopSong(); render(); if (!(await openMic())) { recSay("The microphone isn't available here. Open a music file, or open this page in Safari or Chrome."); return; }
    if (!window.MediaRecorder) return recSay("This browser can't record. Open a music file instead.");
    await speaker.load(ctx); tell(['_listening']);
    const wait = Math.max(0, talkUntil - performance.now()), mine = rec; rec.bars = []; rec.phase = 'hearing'; rec.next = rec.other = null; $('found').hidden = true; recSay('Play the song now, close to this device.'); paintRec();
    setTimeout(() => {
      if (rec !== mine || rec.phase !== 'hearing') return;
      const chunks = [], m = new MediaRecorder(stream); m.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      m.onstop = () => { if (rec === mine) studyBlob(new Blob(chunks, { type: m.mimeType })); };
      m.start(1000); rec.media = m; rec.t0 = performance.now(); rec.loudest = 0; rec.quiet = rec.t0; rec.at = 0; rec.sum = 0;
    }, wait);
  }
  function recTick(t) {
    analyser.getFloatTimeDomainData(buf); meter(buf); if (!rec.media) return;
    const s = (t - rec.t0) / 1000; rec.sum = Math.max(rec.sum, meter.level); $('turntable').style.setProperty('--v', $('ear').style.getPropertyValue('--v'));
    if (t - rec.at > 400) { rec.at = t; rec.bars.push(rec.sum); rec.sum = 0; paintWave(); }
    rec.loudest = Math.max(rec.loudest, meter.level); if (meter.level > Math.max(0.002, rec.loudest * 0.06)) rec.quiet = t;
    $('turntable').querySelector('.sofar').setAttribute('stroke-dasharray', `${Math.min(1, s / ENOUGH)} 1`);
    recSay(rec.loudest < 0.003 && s > 4 ? "I can't hear it yet. Turn it up or move it closer." : s < ENOUGH ? `Listening. ${Math.ceil(ENOUGH - s)} seconds to go.` : "That's enough to go on. Let it play for a fuller picture.");
    $('recstop').disabled = s < 20;
    if (s > MOST || (s > 20 && rec.loudest > 0.003 && t - rec.quiet > 5000)) stopHearing();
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
    const known = Object.keys(CHORDS).filter((id) => coach.strength(id) > 0), part = (v) => { if (rec === mine) { paintWave(v); $('turntable').querySelector('.sofar').setAttribute('stroke-dasharray', `${v} 1`); } };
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
    const w = rec.want, s = rec.song, pack = (chart, m, extra) => { const { song: out } = Songs.clean({ ...chart, title: s ? s.title : w.title, artist: s ? s.artist : w.artist, year: (s && s.year) || w.year, bpm: m.bpm, found: true, heard: { fit: m.agree * m.covered }, ...extra }); return out && { song: out, line: m.line, blob }; };
    const ear = r.made && r.fit && pack(r.made, r.fit, { capo: r.made.capo, asked: false, byEar: true, note: '', strum: s && s.beats === r.made.beats ? s.strum : '' });
    if (s && r.fits) { rec.next = pack(Record.refit(s, r.own.up, known), r.own, { asked: !!s.asked }); rec.other = null; }
    else { rec.next = ear; rec.other = s ? s : null; }
    if (!rec.next) return fail("I couldn't turn that one into shapes you can play yet.");
    const out = rec.next, fit = Math.round(out.song.heard.fit * 100); rec.phase = 'done';
    recSay(s && r.fits ? 'It matches. The chords, key and speed are set to this record.' : s ? "This record doesn't match the chart I found, so here is what I hear." : 'Here is what I hear.');
    $('found').innerHTML = `<div class="facts"><p class="fact ring" style="--p:${fit}"><b>${fit}%</b> of beats fit</p><p class="fact"><b>${out.song.bpm}</b> beats a minute</p></div>` + loopCards(out.song) + (s && r.fits ? doubtCards(r.own.doubts, out.song) : ''); $('found').hidden = false; paintRec(); paintWave(1);
  }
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
  function setTape({ song: s, line, blob }) {
    if (tape) URL.revokeObjectURL(tape.url);
    const beats = line.flatMap((l, k) => l.beats.map((at, q) => ({ at, k, section: l.section, bar: l.bar, beat: l.from + q })));
    tape = { slug: Songs.slug(s), url: URL.createObjectURL(blob), line, beats, shift: 0, on: false, speed: 1 }; $('tape').src = tape.url;
  }
  const taped = () => !!tape && !!song && tape.slug === Songs.slug(song);
  function stopTape() { if (tape && tape.on) { tape.on = false; $('tape').pause(); guitar.set({ talk: false }); } }
  function playTape(from = null) {
    if (tape.on && from === null) { stopTape(); render(); return; }
    if (player && player.on) stopSong();
    const el = $('tape'); if (from !== null) el.currentTime = Math.max(0, from - 0.05); el.playbackRate = tape.speed; el.preservesPitch = true;
    tape.on = true; tape.last = -1; el.play().catch(() => { tape.on = false; say("The record won't play here.", 'warn'); render(); }); say(''); render(); $('stage').scrollIntoView({ block: 'start' });
  }
  function tapeAt() {                                        // which stroke of which bar is sounding now
    const b = tape.beats, pos = $('tape').currentTime; let lo = 0, hi = b.length - 1; if (!b.length || pos < b[0].at) return null;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (b[m].at <= pos) lo = m; else hi = m - 1; }
    const gap = lo + 1 < b.length ? b[lo + 1].at - b[lo].at : 60 / song.bpm, frac = (pos - b[lo].at) / Math.min(gap, 90 / song.bpm), as = b[lo - tape.shift]; if (frac > 1 || !as) return null;
    const list = song.sections[as.section].bars[as.bar].split(' '), part = (as.beat + frac) / song.beats, seg = Math.min(list.length - 1, Math.floor(part * list.length)), after = b.slice(lo - tape.shift, lo - tape.shift + 9).map((q) => song.sections[q.section].bars[q.bar].split(' ')[0]).find((id) => id !== list[seg]);
    return { ...as, part, seg, chord: list[seg], next: list[seg + 1] || after || list[seg], slot: Math.floor(part * song.strum.length) };
  }
  // Every bar as a card, sliding past under the guitar. k: the bar being played, or -1.
  function lane(id, bars, k, seg, done = []) {
    const box = $('loop'), key = id + bars.length + prefs.lefty; box.hidden = false;
    if (paintLoop.key !== key || !box.classList.contains('lane')) { paintLoop.key = key; box.classList.add('lane'); box.innerHTML = `<div class="belt">${bars.map(barCard).join('')}</div>`; }
    const belt = box.firstElementChild, d = belt.children[Math.max(0, k)];
    [...belt.children].forEach((c, i) => { c.className = `n${c.querySelectorAll('span').length} ${i === k ? 'now' : i < k ? 'past' : ''} ${done[i] ? 'known' : ''}`; [...c.querySelectorAll('span')].forEach((sp, j) => (sp.className = i === k && j === seg ? 'on' : '')); if (i !== k) c.querySelector('i').style.transform = ''; });
    if (d) belt.style.transform = `translateX(${Math.min(0, box.clientWidth * 0.24 - d.offsetLeft).toFixed(0)}px)`;
  }
  const barCard = (bar) => { const ids = bar.split(' '); return `<div class="n${ids.length}">${ids.map((id) => `<span>${CHORDS[id].name}${Guitar.mini(CHORDS[id], prefs.lefty)}</span>`).join('')}<i></i></div>`; };
  function along(now) { const d = document.querySelector('#loop .belt .now i'); if (d) d.style.transform = `scaleX(${Math.max(0, Math.min(1, now.part)).toFixed(3)})`; }
  function tapeTick() {
    if ($('tape').ended) { stopTape(); render(); return; }
    const now = tapeAt(), key = now ? now.k * 100 + now.slot : -1;
    if (now) { swing(now); along(now); } else guitar.view.pick = null;
    if (key !== tape.last) { tape.last = key; renderSong(); }
  }
  function tapeLine() {
    let last = null; const s = song;
    return tape.line.map((l, k) => { const head = l.section !== last ? `${last !== null ? '</div>' : ''}<h3>${esc(s.sections[l.section].name)}</h3><div class="bars">` : ''; last = l.section; return `${head}<button data-line="${k}">${s.sections[l.section].bars[l.bar].split(' ').map((c) => `<span>${esc(CHORDS[c].name)}</span>`).join('')}</button>`; }).join('') + '</div>';
  }

  // A song by title, artist and year. The chart comes from Claude, and the
  // recorder is offered either way: to check that chart, or to do without one.
  async function findSong(title, artist, year) {
    const want = Songs.request(title, artist, year), norm = (x) => x.toLowerCase().normalize('NFKD').replace(/^the /, '').replace(/[^a-z0-9 ]/g, '').trim(), tell = (t) => ($('findsay').textContent = t);
    if (!want.title) return tell('Type a song title first.');
    const all = [...mySongs, ...Songs.SONGS], by = (s) => !want.artist || norm(s.artist).includes(norm(want.artist)) || norm(want.artist).includes(norm(s.artist));
    const have = all.find((s) => norm(s.title) === norm(want.said || want.title)) || all.find((s) => norm(s.title) === norm(want.title) && by(s) && (!want.year || !s.year || Math.abs(want.year - s.year) < 2));
    stopSong(); closeRecorder();
    if (have) { tell(''); openSong(have); openRecorder(have, have, `I have this one. Play me the record and I'll match it, or start now.`); return; }
    const btn = $('findgo'); btn.disabled = true; tell('Looking up the chords. This can take up to a minute.'); $('finder').classList.add('looking');
    const byEar = (why) => { tell(''); openRecorder(want, null, `${why} Play it to me and I'll work out the chords by ear.`); };
    try {
      const sample = window.claude && window.claude.use ? await window.claude.use('sample') : null;
      if (!sample) return byEar("I can't look songs up here.");
      let web = false; try { web = !!(await sample.limits()).webSearch; } catch { /* answer from memory */ }
      const opts = web ? { webSearch: true } : {}, ask = Songs.prompt(want);
      let r = Songs.clean(await sample.json(ask, opts));
      if (r.unknown) r = Songs.clean(await sample.json(`${ask}\n\nYour last answer used ${r.unknown.join(', ')}, which are not on the list. Transpose or simplify so every chord is on the list.`, opts));
      if (r.error) return byEar(r.error);
      if (!r.song.year) r.song.year = want.year;
      keepSong(r.song); tell(''); openSong(r.song); openRecorder(r.song, r.song, "Here is the chart I found. Play me the record and I'll check it, or start now.");
    } catch (e) {
      byEar(e && e.code === 'rate_limited' ? 'Claude is busy just now.' : e && e.code === 'not_granted' ? 'Looking songs up needs your OK to ask Claude.' : "I couldn't look that one up.");
    } finally { btn.disabled = false; $('finder').classList.remove('looking'); }
  }

  // --- tuner ------------------------------------------------------------------
  function tuneTick(t) {
    if (!tuner || mic !== 'on' || t < tuner.wait) return;
    const p = Listen.pitch(buf, ctx.sampleRate), needle = $('needle'), a = p && Listen.tuneAdvice(p.midi, tuner.s);
    if (!a || a.kind === 'other') {
      tuner.ok = 0; tuner.avg = undefined;
      if (t - tuner.seen > 900) { needle.style.opacity = 0; $('tunesay').textContent = `Pluck just the ${theString(tuner.s)} and let it ring.`; }
      return;
    }
    tuner.seen = t; tuner.avg = tuner.avg === undefined ? a.cents : tuner.avg * 0.7 + a.cents * 0.3;
    needle.style.opacity = 1; needle.style.left = `${Math.max(3, Math.min(97, 50 + tuner.avg * 0.75))}%`;
    const kind = Listen.tuneAdvice(OPEN_MIDI[tuner.s] + tuner.avg / 100, tuner.s).kind;
    if (kind !== 'good') { tuner.ok = 0; $('tunesay').textContent = { low: 'A little low. Tighten the string slowly.', 'very-low': 'Too low. Check it is the right string, then tighten slowly.', high: 'A little high. Loosen the string slowly.', 'very-high': 'Too high. Loosen the string slowly.' }[kind] || ''; return; }
    $('tunesay').textContent = 'In tune. Hold it there.';
    if (++tuner.ok <= 9) return;
    guitar.strike([tuner.s]); needle.style.opacity = 0;
    if (tuner.s === 5) { tuner = null; say('All in tune.'); nextStep(); return; }
    tuner = { s: tuner.s + 1, ok: 0, seen: t, wait: t + 700 }; $('tunesay').textContent = `Good. Now the ${theString(tuner.s)}.`; render();
  }

  // --- heartbeat --------------------------------------------------------------
  function meter(x) { let e = 0; for (let i = x.length - 2048; i < x.length; i++) e += x[i] * x[i]; const l = Math.sqrt(e / 2048); meter.level = l; $('ear').style.setProperty('--v', Math.min(1, Math.max(0, (20 * Math.log10(l + 1e-6) + 62) / 46)).toFixed(2)); }
  let lastSecond = null, lastTune = 0;
  function timeBar() { const n = coach.timeLeft; $('time').hidden = n === null || !running; if (n !== null) $('time').firstElementChild.style.transform = `scaleX(${n.toFixed(4)})`; }
  setInterval(() => {
    const t = performance.now();
    if (view === 'songs') { if (rec && rec.phase === 'hearing') recTick(t); else if (teacher) teachTick(t); else if (tape && tape.on) tapeTick(); else songTick(t); return; }
    if (!running) return;
    $('ear').classList.toggle('talk', t < talkUntil);
    guitar.view.talk = t < deafUntil && !held;
    if (held && t >= held.until) { held = null; render(); }
    timeBar();
    if (look) lookTick(t);
    else if (family) familyTick(t);
    else if (yourTurn && t >= talkUntil) { yourTurn = false; if (coach.goal) say('Your turn.'); }
    if (mic === 'on') {
      analyser.getFloatTimeDomainData(buf); meter(buf);
      if (coach.step.kind === 'tune') { if (t - lastTune > 70) { lastTune = t; tuneTick(t); } }
      else { const e = ear.tick(buf, t); if (e.type === 'verdict') verdict(e.ok, e); }
    }
    if (coach.step.secs && coach.step.kind !== 'timed' && coach.secondsLeft <= 0) { nextStep(); return; }
    const r = coach.tick();
    if (r === 'step') { say(''); held = null; guitar.mend(); after(); cue(); } else if (r === 'reveal') { render(); if (coach.step.kind === 'echo') tell([coach.chordId], { model: CHORDS[coach.chordId] }); }
    if (coach.secondsLeft !== lastSecond) { lastSecond = coach.secondsLeft; if (lastSecond !== null) render(); }
  }, 25);

  // --- controls ---------------------------------------------------------------
  async function begin(withMic) {
    if (withMic && !(await openMic())) { render(); return; }
    await speaker.load(audio());
    if (pausedAt) { coach.resume(performance.timeOrigin + performance.now() - pausedAt); pausedAt = 0; }
    else coach.start({ tune: withMic && Date.now() - (coach.p.tuned || 0) > 12 * 36e5 });
    running = true; say(withMic ? "I'm listening." : 'Tap "I played it", or press space, after each one.');
    lastStep = null;
    try { lock = await navigator.wakeLock.request('screen'); } catch { /* not offered here */ }
    arm(); render(); cue();
  }
  function pause() { if (!running) return; running = false; guitar.mend(); speaker.stop(); hush(); look = family = held = null; talkUntil = deafUntil = 0; guitar.view.talk = false; $('ear').classList.remove('talk'); pausedAt = performance.timeOrigin + performance.now(); if (ear) ear.expect(null); say('Paused.'); save(); render(); if (lock) lock.release().catch(() => {}); }
  function setView(v, s) {
    if (v === view && !s) return;
    if (view === 'lessons' && running) pause(); else stopSong();
    view = v; $('tab-lessons').setAttribute('aria-pressed', v === 'lessons'); $('tab-songs').setAttribute('aria-pressed', v === 'songs');
    $('lessons').hidden = v !== 'lessons'; $('songs').hidden = $('finder').hidden = v !== 'songs'; if (v !== 'songs') closeRecorder(); $('tapecontrols').hidden = $('trail').hidden = $('loop').hidden = $('teachcontrols').hidden = true; say(''); held = family = null; guitar.mend(); guitar.setCapo(0); $('time').className = ''; $('time').hidden = true; guitar.set({ pluck: null, from: null, like: null, ask: null, talk: false, plain: false, lift: false });
    if (v === 'songs') openSong(s || song || Songs.SONGS[0]); else render();
    history.replaceState(null, '', v === 'songs' ? '#songs' : '#lessons');
  }

  $('go').onclick = () => begin(true);
  $('manual').onclick = () => begin(false);
  $('played').onclick = () => verdict(true);
  $('skip').onclick = nextStep;
  $('pause').onclick = pause;
  $('listen').onclick = async () => {
    await speaker.load(audio()); const c = CHORDS[coach.chordId], one = coach.step.kind === 'meet'; if (!c) return;
    tell(one || (coach.step.kind === 'echo' && !coach.shown) ? [] : [c.id], { model: c, only: one ? coach.order[coach.k] : null });
  };
  $('voice').onclick = () => { prefs.voice = !prefs.voice; if (!prefs.voice) speaker.stop(); $('voice').setAttribute('aria-checked', prefs.voice); save(); };
  $('peek').onclick = () => { prefs.hand = !prefs.hand; save(); render(); };
  $('tune').onclick = async () => { if (view === 'songs') setView('lessons'); if (!(await openMic())) return; if (!running) { if (pausedAt) { coach.resume(performance.timeOrigin + performance.now() - pausedAt); pausedAt = 0; } running = true; } tuner = null; if (coach.step.kind !== 'tune') coach.tuneNow(); say(''); arm(); render(); };
  const paintLefty = () => { $('lefty').setAttribute('aria-checked', prefs.lefty); guitar.setLefty(prefs.lefty); renderSong.nid = null; library(); render(); };
  $('lefty').onclick = () => { prefs.lefty = !prefs.lefty; save(); paintLefty(); };
  $('levels').onclick = (e) => { const b = e.target.closest('[data-level]'); if (!b) return; coach.goTo(+b.dataset.level); held = null; guitar.mend(); pausedAt = 0; say(LEVELS[+b.dataset.level - 1].why); afterSong = null; after(); if (running) cue(); else pausedAt = performance.timeOrigin + performance.now(); $('stage').scrollIntoView({ block: 'start' }); };
  function library() { $('library').innerHTML = Object.values(CHORDS).map((c) => `<button data-chord="${c.id}">${c.name}${Guitar.mini(c, prefs.lefty)}</button>`).join(''); }
  $('library').onclick = (e) => { const b = e.target.closest('[data-chord]'); if (!b) return; coach.practise(b.dataset.chord); held = null; guitar.mend(); say(''); after(); if (running) cue(); else pausedAt = performance.timeOrigin + performance.now(); $('stage').scrollIntoView({ block: 'start' }); };
  $('tab-lessons').onclick = () => setView('lessons');
  $('tab-songs').onclick = () => setView('songs');
  $('songlist').onclick = (e) => { const b = e.target.closest('[data-song]'); if (!b) return; say(''); closeRecorder(); openSong([...mySongs, ...Songs.SONGS][+b.dataset.song]); $('stage').scrollIntoView({ block: 'start' }); };
  $('chart').onclick = (e) => { const l = e.target.closest('[data-line]'); if (l) return playTape(tape.line[+l.dataset.line].at); const b = e.target.closest('[data-bar]'); if (b) play(player.on ? demo : false, +b.dataset.bar); };
  $('playalong').onclick = () => play(false);
  $('demo').onclick = () => play(true);
  $('learn').onclick = () => teach();
  $('match').onclick = () => openRecorder(song, song);
  $('tdone').onclick = () => struck();
  $('tshow').onclick = () => { if (ear) ear.expect(null); teacher.begin(); show([], teacher.slow, turn); render(); };
  $('tskip').onclick = () => { teacher.next(); teachStep(); };
  $('tback').onclick = () => { do teacher.back(); while (teacher.i && teacher.step.kind === 'shapes'); if (teacher.step.kind === 'shapes') teacher.next(); teachStep(); };
  $('tstop').onclick = endTeach;
  $('trail').onclick = (e) => { const b = e.target.closest('[data-step]'); if (!b) return; teacher.i = +b.dataset.step; teacher.enter(); teachStep(); };
  $('recmic').onclick = hearRecord;
  $('recfile').onclick = () => $('recpick').click();
  $('recpick').onchange = () => { const f = $('recpick').files[0]; $('recpick').value = ''; if (f && rec) { stopSong(); render(); studyBlob(f); } };
  $('recstop').onclick = stopHearing;
  $('recuse').onclick = () => useRecord();
  $('reckeep').onclick = () => useRecord({ song: rec.other });
  $('recclose').onclick = closeRecorder;
  $('found').onclick = (e) => { const b = e.target.closest('[data-swap]'); if (!b) return; const [p, bar, id] = b.dataset.swap.split(','), was = rec.next.song; rec.next.song = { ...was, sections: was.sections.map((x, i) => (i === +p ? { ...x, bars: x.bars.map((v, k) => (k === +bar ? id : v)) } : x)) }; b.remove(); $('found').querySelectorAll('.part').forEach((d) => d.remove()); $('found').insertAdjacentHTML('beforeend', loopCards(rec.next.song)); };
  $('tapeplay').onclick = () => playTape();
  $('tapespeed').onclick = () => { tape.speed = { 1: 0.8, 0.8: 0.6, 0.6: 1 }[tape.speed]; $('tape').playbackRate = tape.speed; renderSong(); };
  $('earlier').onclick = () => { tape.shift--; tape.last = -1; };
  $('later').onclick = () => { tape.shift++; tape.last = -1; };
  $('voice').setAttribute('aria-checked', prefs.voice); $('speed').value = prefs.speed; $('hold').checked = prefs.hold; $('click').checked = prefs.click; $('strict').value = prefs.strict; $('speedout').textContent = prefs.speed + '%';
  $('speed').oninput = () => { prefs.speed = +$('speed').value; $('speedout').textContent = prefs.speed + '%'; player.setSpeed(prefs.speed / 100, performance.now()); save(); };
  $('hold').onchange = () => { prefs.hold = $('hold').checked; player.hold = prefs.hold && mic === 'on' && !demo; save(); };
  $('click').onchange = () => { prefs.click = $('click').checked; save(); };
  $('strict').onchange = () => { prefs.strict = $('strict').value; if (ear) ear.strictness = prefs.strict; save(); };
  $('find').onsubmit = (e) => { e.preventDefault(); findSong($('song').value, $('artist').value, $('year').value); };
  addEventListener('keydown', (e) => { if (e.key !== ' ' || /INPUT|SELECT|BUTTON|A/.test(e.target.tagName)) return; if (running && view === 'lessons') { e.preventDefault(); verdict(true); } else if (teacher && teacher.stroke) { e.preventDefault(); struck(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (rec && rec.phase === 'hearing') stopHearing(); if (view === 'songs' && (teacher || (player && player.on))) { stopSong(); say(''); render(); } } });

  // --- begin ------------------------------------------------------------------
  coach.start(); paintLefty(); songList();
  say(coach.p.done.length ? 'Welcome back. Your place is saved.' : 'Prop this up where you can see it with the guitar in your lap.');
  if (location.hash === '#songs') setView('songs');

  // Your progress follows you between devices when you're signed in to Claude.
  (async () => {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const id = db && user && (await user.id()); if (!id) return;
    const snap = await db.doc(`data/users/${id}/progress`).get();
    if (snap.exists) { const m = Coach.merge(coach.p, JSON.parse(JSON.stringify(snap.data().p || {}))); if (running) { m.level = coach.p.level; m.at = coach.p.at; } coach.p = m; if (!running && view === 'lessons' && !pausedAt) coach.start(); }
    const list = await db.collection(`data/users/${id}/lists/songs`).get();
    const extra = list.docs.map((d) => Songs.clean(JSON.parse(JSON.stringify(d.data().song || null))).song).filter(Boolean);
    mySongs = [...mySongs, ...extra.filter((s) => !mySongs.some((m) => Songs.slug(m) === Songs.slug(s)))].slice(0, 40);
    cloud = { db, id }; save(); songList(); render();
  })().catch(() => { /* this device only */ });
}
