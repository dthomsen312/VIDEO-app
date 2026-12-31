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
    ear = new Listen.Ear(ctx.sampleRate, prefs.strict);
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
    if (coach.step.kind === 'back' && afterSong) { const s = afterSong; afterSong = null; coach.start(); running = false; setView('songs', s); return; }
    coach.next(); held = null; clearTimeout(liftTimer); guitar.mend(); guitar.set({ lift: false }); say(''); after(); cue();
  }

  // --- songs -------------------------------------------------------------------
  const COUNT = { 6: ['1', '&', '2', '&', '3', '&'], 8: ['1', '&', '2', '&', '3', '&', '4', '&'] };
  const arrow = (d) => `<svg viewBox="0 0 28 44" aria-hidden="true"><path d="${d ? 'M14 5V38M5 29L14 38L23 29' : 'M14 39V6M5 15L14 6L23 15'}"/></svg>`;
  function openSong(s) {
    stopSong(); song = s; player = new Songs.Player(song, { speed: prefs.speed / 100, hold: prefs.hold });
    $('strip').innerHTML = [...s.strum].map((ch, i) => `<div class="${i % 2 ? 'U' : 'D'}${ch === '-' ? ' miss' : ''}" aria-label="${ch === 'D' ? 'Down' : ch === 'U' ? 'Up' : 'Miss'}">${arrow(i % 2 === 1)}<span>${(COUNT[s.strum.length] || [])[i] || ''}</span></div>`).join('');
    let n = 0;
    $('chart').innerHTML = s.sections.map((sec) => `<h3>${esc(sec.name)}</h3><div class="bars">${sec.bars.map((bar) => `<button data-bar="${n++}">${bar.split(' ').map((c) => `<span>${esc(CHORDS[c].name)}</span>`).join('')}</button>`).join('')}</div>`).join('') +
      `<p>${esc([s.note, s.asked ? 'Claude worked this version out, so check it against the recording by ear.' : 'An easy version for learning. The record may differ.'].filter(Boolean).join(' '))}${(s.sources || []).map((u) => ` <a href="${esc(u)}">${esc(new URL(u).hostname)}</a>`).join('')}</p>`;
    songList(); render();
  }
  function songList() {
    const all = [...mySongs, ...Songs.SONGS];
    $('songlist').innerHTML = all.map((s, i) => `<button data-song="${i}" class="${song && Songs.slug(s) === Songs.slug(song) ? 'here' : ''}"><strong>${esc(s.title)}</strong><span>${esc([s.artist, Songs.chordsIn(s).map((c) => CHORDS[c].name).join(', ')].filter(Boolean).join(' · '))}</span></button>`).join('');
  }
  function renderSong() {
    const on = player.on, now = on ? player.at(performance.now()) : { chord: player.bars[player.bar].chords[0], next: null, seg: 0, slot: -1 }, c = CHORDS[now.chord];
    $('name').textContent = c.name; $('name').classList.toggle('wide', c.name.length > 4);
    $('task').textContent = song.artist ? `${song.title}, ${song.artist}` : song.title;
    const counting = on && now.slot < 0;
    $('detail').textContent = [song.capo ? `Capo on fret ${song.capo}.` : '', 'Keep your hand swinging down and up the whole time, even when you miss the strings.'].join(' ').trim();
    guitar.setCapo(song.capo, Math.max(...Songs.chordsIn(song).flatMap((id) => CHORDS[id].frets.filter((f) => f !== 'x'))));
    $('time').hidden = !on; $('time').className = 'song'; $('time').firstElementChild.style.transform = `scaleX(${player.done.filter(Boolean).length / player.bars.length || (demo ? player.bar / player.bars.length : 0)})`;
    const nid = now.next || (player.bars[player.bar + 1] || player.bars[0]).chords[0];
    $('next').hidden = nid === now.chord; if (!$('next').hidden && renderSong.nid !== nid + prefs.lefty) { $('nextpic').innerHTML = Guitar.mini(CHORDS[nid], prefs.lefty); renderSong.nid = nid + prefs.lefty; }
    guitar.set({ chord: c, fingers: null, picture: prefs.hand, pluck: null, from: null, like: null, ask: null, plain: false, talk: on && demo ? 'show' : false, lift: false,
      count: counting ? Math.min(song.beats, song.beats + Math.floor(now.slot / 2) + 1) : null });
    $('lap').classList.remove('rest'); $('nextword').textContent = 'Next';
    if (!on) guitar.set({ pick: 'strum' });
    fingerKey(c); picks(null); $('name').classList.remove('good');
    $('tuner').hidden = $('controls').hidden = true; $('stripnote').hidden = $('strip').hidden = $('chart').hidden = $('songcontrols').hidden = $('songsettings').hidden = false; $('pips').innerHTML = '';
    $('playalong').textContent = on && !demo ? 'Stop' : 'Play along'; $('demo').textContent = on && demo ? 'Stop' : 'Hear it';
    $('ear').classList.toggle('on', on && !demo && mic === 'on');
    document.querySelectorAll('#chart button').forEach((b, i) => {
      b.className = i === player.bar && (on || player.bar) ? 'now' : player.done[i] ? 'got' : '';
      [...b.children].forEach((sp, k) => (sp.className = on && i === player.bar && !player.heard[k] && !demo ? 'wait' : ''));
    });
    paintStrip(now.slot);
  }
  const paintStrip = (slot) => [...$('strip').children].forEach((d, i) => d.classList.toggle('now', i === slot));
  function stopSong() { if (player) player.stop(); demo = false; hush(); speaker.stop(); guitar.set({ pick: 'strum' }); }
  async function play(asDemo, bar = 0) {
    if (player.on) { const same = demo === asDemo && !bar; stopSong(); if (same) { say(''); render(); return; } }
    audio();
    if (!asDemo && mic !== 'on' && !(await openMic())) { /* the clock still works without listening */ }
    await speaker.load(ctx); named = capoUsed = null;
    demo = asDemo; player.hold = !asDemo && prefs.hold && mic === 'on'; player.start(performance.now(), bar);
    if (mic === 'on' || asDemo) say(asDemo ? 'Watch the pick and the arrows.' : prefs.hold ? 'Each bar waits until I hear its chord.' : 'Play in time. Bars light up when I hear them.');
    if (ear) ear.expect(null);
    render(); if (!bar) $('stage').scrollIntoView({ block: 'start' });
  }
  let recent = [], lastFollow = 0, named = null, capoUsed = null;
  // Name a chord in a song, but only if there's time before the next one is due.
  function nameInSong(id, t) {
    if (!prefs.voice || !speaker.ready) return;
    const part = player.barMs / player.bars[player.bar].chords.length, left = part - (Math.max(0, t - player.t0) % part);
    if (speaker.length([id]) * 1000 + 150 < left) speaker.say(ctx, [id]);
  }
  function songTick(t) {
    if (!player || !player.on) return;
    const e = player.tick(t), now = player.on ? player.at(t) : null;
    if (e === 'end') { const played = !demo; demo = false; player.bar = 0; guitar.set({ pick: 'strum' }); if (!played) player.done.fill(false); say(played ? 'You made it to the end.' : ''); render(); return; }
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
    const n = song.strum.length, f = now.part * n, slot = Math.floor(f), frac = f - slot, down = ((slot % 2) + 2) % 2 === 0, sweep = Math.min(1, frac / 0.7);
    guitar.view.pick = { up: !down, at: down ? sweep : 1 - sweep, on: slot >= 0 && song.strum[slot] !== '-' && !!song.strum[slot] };
    if (!demo && mic === 'on' && t - lastFollow > 55) {
      lastFollow = t; analyser.getFloatTimeDomainData(buf); meter(buf);
      const seg = player.expecting(t); if (seg < 0 || player.heard[seg]) { recent = []; return; }
      const h = Listen.hear(buf, ctx.sampleRate, ear.size);
      if (h.flat > 0.06 || meter.level < 0.0015) { recent = []; return; }
      recent.push(h.chroma); recent = recent.slice(-3);
      const want = CHORDS[player.bars[player.bar].chords[seg]];
      if (recent.length < 2) return;
      // With a capo the same shape sounds higher. Work out which way you're
      // playing it from the first chord that fits, and stick to that.
      const heard = Listen.average(recent), fits = (capo) => Listen.check(Listen.uncapo(heard, capo), want, prefs.strict).ok;
      const capo = capoUsed !== null ? (fits(capoUsed) ? capoUsed : null) : fits(song.capo) ? song.capo : song.capo && fits(0) ? 0 : null;
      if (capo !== null) { capoUsed = capo; player.mark(seg); recent = []; guitar.strike([0, 1, 2, 3, 4, 5].filter((s) => want.frets[s] !== 'x'), 1, 'good'); good(`That was ${want.say}.`, now.chord === want.id); nameInSong(want.id, t); render(); }
    }
  }

  async function findSong(q) {
    const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, '').trim(), want = norm(q), tell = (t) => ($('findsay').textContent = t);
    if (!want) return tell('Type a song name first.');
    const have = [...mySongs, ...Songs.SONGS].find((s) => want.startsWith(norm(s.title)) || (want.length > 4 && norm(s.title).includes(want)));
    if (have) { tell(''); openSong(have); $('stage').scrollIntoView({ block: 'start' }); return; }
    const btn = $('find').querySelector('button'); btn.disabled = true; tell('Working out the chords. This can take up to a minute.');
    try {
      const sample = window.claude && window.claude.use ? await window.claude.use('sample') : null;
      if (!sample) return tell("I can't look songs up here. Open this page signed in to Claude, or pick one below.");
      let web = false; try { web = !!(await sample.limits()).webSearch; } catch { /* answer from memory */ }
      const opts = web ? { webSearch: true } : {}, ask = Songs.prompt(q);
      let r = Songs.clean(await sample.json(ask, opts));
      if (r.unknown) r = Songs.clean(await sample.json(`${ask}\n\nYour last answer used ${r.unknown.join(', ')}, which are not on the list. Transpose or simplify so every chord is on the list.`, opts));
      if (r.error) return tell(r.error);
      mySongs = [r.song, ...mySongs.filter((s) => Songs.slug(s) !== Songs.slug(r.song))].slice(0, 40); save();
      if (cloud) cloud.db.doc(`data/users/${cloud.id}/lists/songs/${Songs.slug(r.song)}`).set({ song: r.song, at: Date.now() }).catch(() => {});
      tell(''); openSong(r.song); $('stage').scrollIntoView({ block: 'start' });
    } catch (e) {
      tell(e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a few minutes.' : e && e.code === 'not_granted' ? 'Looking songs up needs your OK to ask Claude. The songs below work without it.' : "That didn't work. Try again, or add the artist.");
    } finally { btn.disabled = false; }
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
    if (view === 'songs') { songTick(t); return; }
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
    $('lessons').hidden = v !== 'lessons'; $('songs').hidden = v !== 'songs'; say(''); held = family = null; guitar.mend(); guitar.setCapo(0); $('time').className = ''; $('time').hidden = true; guitar.set({ pluck: null, from: null, like: null, ask: null, talk: false, plain: false, lift: false });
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
  $('songlist').onclick = (e) => { const b = e.target.closest('[data-song]'); if (!b) return; say(''); openSong([...mySongs, ...Songs.SONGS][+b.dataset.song]); $('stage').scrollIntoView({ block: 'start' }); };
  $('chart').onclick = (e) => { const b = e.target.closest('[data-bar]'); if (b) play(player.on ? demo : false, +b.dataset.bar); };
  $('playalong').onclick = () => play(false);
  $('demo').onclick = () => play(true);
  $('learn').onclick = async () => {
    const s = song, order = Songs.flat(s).flatMap((x) => x.chords).filter((c, i, a) => c !== a[i - 1]).slice(0, 12);
    stopSong(); const withMic = mic === 'on' || (await openMic());
    setView('lessons'); afterSong = s; coach.learnSong(Songs.chordsIn(s), order, s.title); running = true; pausedAt = 0;
    say(withMic ? "I'm listening." : 'Tap "I played it" after each one.'); arm(); render(); lastStep = null; await speaker.load(audio()); cue();
  };
  $('voice').setAttribute('aria-checked', prefs.voice); $('speed').value = prefs.speed; $('hold').checked = prefs.hold; $('click').checked = prefs.click; $('strict').value = prefs.strict; $('speedout').textContent = prefs.speed + '%';
  $('speed').oninput = () => { prefs.speed = +$('speed').value; $('speedout').textContent = prefs.speed + '%'; player.setSpeed(prefs.speed / 100, performance.now()); save(); };
  $('hold').onchange = () => { prefs.hold = $('hold').checked; player.hold = prefs.hold && mic === 'on' && !demo; save(); };
  $('click').onchange = () => { prefs.click = $('click').checked; save(); };
  $('strict').onchange = () => { prefs.strict = $('strict').value; if (ear) ear.strictness = prefs.strict; save(); };
  $('find').onsubmit = (e) => { e.preventDefault(); findSong($('song').value); };
  addEventListener('keydown', (e) => { if (e.key !== ' ' || /INPUT|SELECT|BUTTON|A/.test(e.target.tagName)) return; if (running && view === 'lessons') { e.preventDefault(); verdict(true); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (player && player.on) { stopSong(); render(); } } });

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
