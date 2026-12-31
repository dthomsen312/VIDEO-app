// Draws the guitar as you see it looking down at your own lap: headstock on the
// left, body on the right, thin strings by your knees at the top of the picture
// and the thick low E nearest you at the bottom. Left-handed is a mirror image.
(function (root) {
  const C = root.Chords;
  const COLORS = ['', '#ffd447', '#74d3ff', '#ff8f6b', '#d3b0ff'];
  const WIDTH = [4.8, 4, 3.3, 2.7, 1.9, 1.5];
  const OPEN = { frets: [0, 0, 0, 0, 0, 0] };
  const f1 = (n) => Math.round(n * 10) / 10;

  class Guitar {
    constructor(svg) {
      this.svg = svg; this.lefty = false;
      // from: the shape being left, so the change can be shown (like: which kind of
      // family likeness to show instead). ask: a function giving the thinking time
      // left, 0 to 1. talk: the app is making the sound. count: a number to count in.
      this.view = { chord: null, fingers: null, picture: true, pluck: null, from: null, like: null, pick: null, plain: false, ask: null, talk: false, count: null, lift: false, every: 2900, soon: null, blank: false, tuned: 0 };
      this.since = 0; this.trips = []; this.capo = this.up = 0;
      this.dots = [1, 2, 3, 4].map((f) => ({ f, x: 0, y: 0, on: 0, bar: 0 }));
      this.ring = [0, 0, 0, 0, 0, 0];
      this.still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.canvas = root.document.createElement('canvas'); this.canvas.className = 'wood'; svg.before(this.canvas);
      new ResizeObserver(() => { if (this.W !== svg.clientWidth) this.build(); }).observe(svg);
      this.build();
      const loop = (t) => { this.frame(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }

    // --- geometry (written for right-handed, mirrored at the last moment) ----
    X(x) { return f1(this.lefty ? this.W - x : x); }
    half(x) { return this.h * (0.95 + 0.1 * (x / this.W)); }                 // the neck widens towards the body
    far(x) { return this.cy - this.half(x); }
    near(x) { return this.cy + this.half(x); }
    y(s, x) { return this.cy + this.half(x) * 0.84 * ((2.5 - s) / 2.5); }   // string 0 (low E) lowest on screen
    fret(n) { return this.nut + ((this.end - this.nut) * (1 - 2 ** (-n / 12))) / (1 - 2 ** (-5 / 12)); }
    path(d) { return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${this.X(+x)},${f1(+y)}`); }

    // Sizes for this width: a phone gives more of the picture to the neck.
    layout() {
      const W = (this.W = this.svg.clientWidth || 700), wide = Math.max(0, Math.min(1, (W - 390) / 610)), mix = (phone, desk) => phone + (desk - phone) * wide;
      const tall = root.innerHeight || 900, H = (this.H = Math.round(tall < 520 && W > tall ? Math.max(200, tall * 0.6) : Math.max(290, Math.min(500, W * 0.42, tall * 0.56))));   // a phone on its side has little height to give
      this.h = mix(H * 0.25, H * 0.212); this.cy = H * mix(0.43, 0.425);
      this.nut = W * mix(0.118, 0.078); this.end = W * mix(0.6, 0.5); this.joint = W * mix(0.64, 0.545); this.board = W * mix(0.735, 0.69);
      const rx = mix(0.215, 0.148) * W;
      this.hole = { x: this.board + rx * 0.97, y: this.cy + H * 0.025, rx, ry: this.h * 1.13 };
      this.pickX = Math.min(this.hole.x, W * 0.885);                        // over the sound hole, where a pick belongs
      this.r = Math.min(21, this.h * 0.84 * 0.4 * 0.54);
    }

    spot() { const x = Math.min(this.hole.x, this.W * 0.86); return { x: (this.lefty ? this.W - x : x) / this.W * 100, y: this.cy / this.svg.clientHeight * 100 }; }   // the middle of the sound hole, in % of the picture
    // The question mark on the neck, in the same terms and its width in pixels, while it is up.
    wondering() { if (this.el.wonder.style.opacity !== '1') return null; const x = this.aside ? (this.fret(4) + this.fret(5)) / 2 : (this.nut + this.end) / 2; return { x: this.X(x) / this.W * 100, y: this.cy / this.svg.clientHeight * 100, size: this.h * 1.24 * (this.aside ? 0.62 : 1) }; }
    build() {
      this.layout();
      const { W, H, nut } = this, X = (x) => this.X(x);
      root.Art.paint(this.canvas, this);
      this.canvas.style.height = this.svg.style.height = H + 'px'; this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const marks = [1, 2, 3, 4, 5].map((n) => { const mid = (this.fret(n - 1) + this.fret(n)) / 2; return `<text x="${X(mid)}" y="${f1(this.near(mid) + H * 0.1)}" class="fretno">${n}</text>`; }).join('');
      const names = ['E', 'A', 'D', 'G', 'B', 'e'], thin = W < 520 ? 0.72 : 1;
      this.svg.innerHTML = `
        ${marks}
        <g class="strings">${names.map((n, s) => {
          const w = WIDTH[s] * thin, wound = s < 4;
          return `<g data-s="${s}"><path class="halo" stroke-width="${f1(w + 10 * thin)}"/><path class="core" stroke="${wound ? '#b5662f' : '#e6eaee'}" stroke-width="${f1(w)}"/>${wound ? `<path class="wind" stroke="#ffc48d" stroke-width="${f1(w * 0.72)}" stroke-dasharray="1.3 1.5"/>` : ''}</g>`;
        }).join('')}</g>
        <g class="names">${names.map((n, s) => `<g data-s="${s}" transform="translate(${X(nut * 0.46)},${f1(this.y(s, 0))})"><circle r="${f1(Math.min(13, this.r * 0.86))}"/><text>${n}</text><path class="no" d="M-6,-6L6,6M6,-6L-6,6"/></g>`).join('')}</g>
        <g class="waves">${'<ellipse/>'.repeat(3)}</g>
        <g class="order"></g>
        <g class="fix"></g>
        <g class="trail"></g>
        <path class="figure"/>
        <g class="soon"></g>
        <g class="dots">${[1, 2, 3, 4].map((f) => `<g data-f="${f}"><path class="ringed"/><path class="dot" stroke="${COLORS[f]}"/><text>${f}</text></g>`).join('')}</g>
        <g class="fix"></g>
        ${this.clamp()}
        <g class="stay"></g>
        <g class="wonder"><circle class="plate" r="${f1(this.h * 0.62)}"/><text font-size="${f1(this.h * 0.7)}" y="${f1(-this.h * 0.14)}">?</text><g class="eye" transform="translate(0 ${f1(this.h * 0.35)}) scale(${f1(this.h * 1.7) / 100})"><path d="M-10 0Q0-12 10 0Q0 12-10 0Z"/><circle r="3"/></g></g>
        <ellipse class="spot"/>
        <text class="count" x="${X(Math.min(this.hole.x, W * 0.86))}" y="${f1(this.cy)}" font-size="${f1(this.h * 1.5)}"></text>
        <g class="prize" transform="translate(${X(Math.min(this.hole.x, W * 0.86))},${f1(this.hole.y)}) scale(${f1(this.hole.ry / 11)})"><path d="M0,-9.500 2.900,-3.300 9.700,-2.500 4.700,2.200 6,8.900 0,5.600 -6,8.900 -4.700,2.200 -9.700,-2.500 -2.900,-3.300Z"/></g>
        <g class="pick"><path d="M0,-15 C10,-15 17,-11 15,-4 C12,6 5,15 0,18 C-5,15 -12,6 -15,-4 C-17,-11 -10,-15 0,-15 Z"/></g>`;
      const q = (c) => this.svg.querySelector(c), all = (c) => [...this.svg.querySelectorAll(c)];
      this.el = { strings: all('.strings g'), names: all('.names g'), trail: q('.trail'), soon: q('.soon'), stay: q('.stay'), shape: q('.dots'), waves: all('.waves ellipse'), wonder: q('.wonder'), count: q('.count'), dots: all('.dots g'), pick: q('.pick'), spot: q('.spot'), order: q('.order'), fix: all('.fix'), figure: q('.figure') };
      this.lit = []; this.orderKey = this.trailKey = this.soonKey = null;
      this.glow = 0; this.aside = null;
      this.el.waves.forEach((e) => { e.setAttribute('cx', X(this.hole.x)); e.setAttribute('cy', f1(this.hole.y)); });
      this.el.strings.forEach((_, s) => this.string(s, 0));
      this.place(true); this.paint();
    }

    clamp() {
      if (!this.capo) return '';
      const a = this.fret(Math.max(0, this.up - 1)), b = this.fret(this.up), x = this.up ? a + (b - a) * 0.72 : this.nut, w = this.r * 0.95, top = this.far(x) - this.r * 0.5, low = this.near(x) + this.r * 0.5;
      return `<g class="capo"><path d="M${this.X(x)},${f1(top)} V${f1(low)}" stroke-width="${f1(w)}"/><path class="rub" d="M${this.X(x)},${f1(top)} V${f1(low)}" stroke-width="${f1(w * 0.3)}"/><text x="${this.X(x)}" y="${f1(top - this.r * 1.2)}">Capo ${this.capo}</text></g>`;
    }

    // A string runs straight along the neck. Only the part over the body, where
    // you pluck, lights up and shivers.
    string(s, bend) {
      const n = this.nut - 6, e = this.board, w = this.W + 6, y = (x) => this.y(s, x), px = this.pickX;
      const played = `M${e},${y(e)} Q${px},${y(px) + bend} ${w},${y(w)}`;
      const whole = this.path(`M${n},${y(n)} L${e},${y(e)} Q${px},${y(px) + bend} ${w},${y(w)}`) + ' ' + this.path(`M${n},${y(n)} L-4,${this.y(s, 0) + (2.5 - s) * 3}`);
      [...this.el.strings[s].children].forEach((p, i) => p.setAttribute('d', i ? whole : this.path(played)));
    }

    // Where each fingertip goes: just behind the fret wire, spread out a little
    // when several fingers share a fret, as they have to on a real neck.
    spots(chord) {
      const list = C.placements(chord), out = {};
      for (const p of list) {
        const n = p.fret + this.up, a = this.fret(n - 1), w = this.fret(n) - a;
        const mates = list.filter((q) => q.fret === p.fret && !q.barre && !p.barre), k = mates.indexOf(p);
        const x = p.barre ? a + w * 0.66 : a + w * (0.62 + (k - (mates.length - 1) / 2) * (mates.length > 2 ? 0.25 : mates.length > 1 ? 0.22 : 0));
        const lo = p.barre ? chord.barre.from : p.strings[0], hi = p.barre ? chord.barre.to : lo;
        out[p.finger] = { x, y: this.y(lo, x), top: this.y(hi, x), barre: p.barre };
      }
      return out;
    }

    // Dots glide in a straight line from one shape to the next, so you can see
    // which fingers travel and which stay put.
    place(jump) {
      const { chord, fingers, picture, lift } = this.view, spots = chord ? this.spots(chord) : {};
      this.dots.forEach((h) => {
        const p = spots[h.f], on = p && picture && !lift && (!fingers || fingers.includes(h.f)) ? 1 : 0;
        const stays = p && this.view.from && !this.view.like && C.anchors(this.view.from, chord).includes(h.f);
        const to = p ? { x: p.x, y: p.y, bar: p.barre ? p.top - p.y : 0, on } : { x: h.x, y: h.y, bar: h.bar, on: 0 };
        if (p && h.on < 0.05) Object.assign(h, { x: to.x, y: to.y, bar: to.bar });   // appear in place
        h.to = to; if (jump || this.still || stays) Object.assign(h, to);
      });
      this.moving = true;
    }

    set(v) {
      const old = this.view; this.view = { ...old, ...v };
      if (['chord', 'fingers', 'picture', 'lift', 'from'].some((k) => k in v && v[k] !== old[k])) this.place(!old.chord);
      this.paint();
    }
    setLefty(on) { this.lefty = on; this.build(); }
    // Strings light up one after another, the way a pick reaches them. White is
    // the app playing, 'good' (green) is you getting it right, 'bad' is red.
    strike(strings, force = 1, tone = '') {
      if (tone === 'bad') { this.light([]); this.again(1100); }
      strings.forEach((s, k) => setTimeout(() => { this.ring[s] = Math.max(this.ring[s], force); this.el.strings[s].dataset.tone = tone; }, this.still || tone === 'bad' ? 0 : k * 55));
    }
    again(wait = 0) { this.since = performance.now() + wait; }   // replay from the start

    // With a capo every shape moves up with it. If that would run off the neck,
    // the capo is drawn at the nut instead.
    setCapo(fret, reach = 0) {
      const up = fret && fret + reach <= 7 ? fret : 0;
      if (this.capo === fret && this.up === up) return;
      const at = this.dots.map((h) => ({ ...h })); this.capo = fret; this.up = up; this.build();
      this.dots.forEach((h, i) => Object.assign(h, { x: at[i].x, y: at[i].y, bar: at[i].bar, on: at[i].on })); this.slow = performance.now() + 900; this.place(false);   // the shape walks along the neck with the capo
    }
    // The capo lifts off the neck, so take yours off too.
    capoOff(fret) {
      const was = [this.capo, this.up]; this.capo = this.up = fret; const html = this.clamp(); [this.capo, this.up] = was;
      this.svg.querySelectorAll('.leaving').forEach((g) => g.remove()); this.svg.insertAdjacentHTML('beforeend', html); const g = this.svg.lastElementChild; g.classList.add('leaving'); setTimeout(() => g.remove(), 3400);
    }
    // Is your capo where mine is? If it sounds as if it is on another fret, a copy slides from there to here.
    capoAsk(from = null) {
      const g = this.svg.querySelector('g.capo:not(.leaving)'); if (!g) return;
      g.classList.remove('ask'); void g.getBoundingClientRect(); g.classList.add('ask');
      if (from === null || !this.up) return;
      const mid = (n) => (n ? this.fret(n - 1) + (this.fret(n) - this.fret(n - 1)) * 0.72 : this.nut), copy = g.cloneNode(true); copy.lastChild.remove(); copy.setAttribute('class', 'capo slip');
      copy.style.setProperty('--dx', `${f1((mid(from) - mid(this.up)) * (this.lefty ? -1 : 1))}px`); this.svg.append(copy); setTimeout(() => copy.remove(), 4500);
    }

    // How every dot gets from one shape to the next. A change follows the
    // fingers. A likeness between shapes follows the strings, because two shapes
    // that look alike often use different fingers.
    journeys(a, b, like) {
      const out = [];
      if (like === 'dot' || like === 'nut') {
        const cell = (s, f) => { const l = this.fret(f - 1), x = l + (this.fret(f) - l) * 0.62; return { x, y: this.y(s, x), d: 0 }; };
        b.frets.forEach((f, s) => {
          const was = a.frets[s];
          if (f === 'x' || was === 'x' || (like === 'nut' ? !was : !was && !f)) return;
          out.push({ kind: !was ? 'land' : !f ? 'lift' : f === was ? 'stay' : 'move', f: a.fingers[s] || b.fingers[s], to: b.fingers[s] || a.fingers[s], a: cell(s, was || f), b: cell(s, f || was) });
        });
        if (like === 'nut') {                              // the nut itself becomes your index finger
          const { from: lo, to: hi, fret } = b.barre, x = cell(lo, fret).x, bar = (at) => ({ x: at, y: this.y(lo, at), d: this.y(hi, at) - this.y(lo, at) });
          out.push({ kind: 'move', f: 1, to: 1, a: bar(this.nut), b: bar(x) });
        }
        return out;
      }
      const p = this.spots(a), q = this.spots(b), m = C.moves(a, b), at = (o) => ({ x: o.x, y: o.y, d: o.top - o.y });
      for (let f = 1; f <= 4; f++) if (p[f] || q[f]) {
        const kind = !p[f] ? 'land' : !q[f] ? 'lift' : m.stay.includes(f) ? 'stay' : m.slide.includes(f) ? 'slide' : 'move';
        out.push({ f, to: f, kind, a: at(kind === 'stay' ? q[f] : p[f] || q[f]), b: at(q[f] || p[f]) });
      }
      return out;
    }

    // Draw the change: fingers that stay glow, fingers that slide get a rail,
    // fingers that jump together travel inside one outline.
    trail() {
      const { chord, from, like, picture } = this.view, key = from && chord && picture ? [from.id, chord.id, like].join() : '';
      if (key === this.trailKey) return;
      this.trailKey = key; this.again(); this.trips = []; this.el.trail.innerHTML = this.el.stay.innerHTML = ''; this.el.shape.style.opacity = 1;
      if (!key) return;
      const R = this.r, trips = this.journeys(from, chord, like).map((t) => ({ ...t, color: COLORS[t.f] })), block = like === 'dot' || like === 'nut' ? null : C.moves(from, chord).block, team = block ? trips.filter((t) => block.fingers.includes(t.f)) : [];
      const bar = (p) => this.path(`M${p.x},${p.y} L${p.x},${p.y + p.d - 0.01}`), line = (a, b) => this.path(`M${a.x},${a.y + a.d / 2} L${b.x},${b.y + b.d / 2}`);
      const mid = (k) => ({ x: team.reduce((n, t) => n + t[k].x, 0) / team.length, y: team.reduce((n, t) => n + t[k].y, 0) / team.length, d: 0 });
      let o = '', stay = '';
      for (const t of trips) {
        if (t.kind === 'stay') { if (!like) stay += `<circle cx="${this.X(t.b.x)}" cy="${f1(t.b.y)}" r="${f1(R * 1.36)}"/>`; }
        else if (t.kind === 'slide') o += `<path class="rail" stroke="${t.color}" stroke-width="${f1(R * 0.8)}" d="${line(t.a, t.b)}"/>`;
        else if (t.kind === 'move' && !team.includes(t) && !like) o += `<path class="way" stroke="${t.color}" d="${line(t.a, t.b)}"/>`;
        if (['move', 'slide'].includes(t.kind)) o += `<path class="left" stroke="${t.color}" stroke-width="${f1(R * 2)}" d="${bar(t.a)}"/>`;
      }
      if (team.length) o += `<path class="way" stroke="#fff3e4" d="${line(mid('a'), mid('b'))}"/><path class="team" stroke-width="${f1(R * 2 + 16)}"/>`;
      o += trips.map((t) => (t.kind === 'land' || t.kind === 'lift' ? `<circle class="go tap" stroke="${t.color}"/>` : t.kind === 'stay' && !like ? '<g class="go"></g>' : `<g class="go"><path stroke="${t.color}" stroke-width="${f1(R * 2)}"/>${like ? `<text>${t.f}</text>` : ''}</g>`)).join('');
      this.el.trail.innerHTML = o; this.el.stay.innerHTML = stay;
      const go = this.el.trail.querySelectorAll('.go'), box = this.el.trail.querySelector('.team');
      this.trips = trips.map((t, i) => ({ ...t, el: go[i], bar })); this.team = box && { el: box, team };
    }

    // In time with music there is no room to act out a change. Instead a ring for
    // each finger that has to move closes in on its next place and lands on the
    // beat. soon: { chord, left }, where left runs from 1 to 0.
    soonFrame() {
      const { soon, chord } = this.view, key = soon && chord ? `${chord.id}>${soon.chord.id}` : '', R = this.r;
      if (key !== this.soonKey) {
        this.soonKey = key; const stay = key ? C.anchors(chord, soon.chord) : [];
        this.rings = key ? Object.entries(this.spots(soon.chord)).filter(([f]) => !stay.includes(+f)) : [];
        const now = key ? this.spots(chord) : {}, next = key ? this.spots(soon.chord) : {};
        this.el.soon.innerHTML = this.rings.map(([f]) => `<rect stroke="${COLORS[f]}"/>`).join('') + this.rings.filter(([f]) => now[f]).map(([f, p]) => `<path class="way" stroke="${COLORS[f]}" d="${this.path(`M${now[f].x},${(now[f].y + now[f].top) / 2} L${p.x},${(p.y + p.top) / 2}`)}"/>`).join('') + stay.filter((f) => next[f]).map((f) => `<circle class="keep" cx="${this.X(next[f].x)}" cy="${f1(next[f].y)}" r="${f1(R * 1.36)}"/>`).join('');
      }
      this.rings.forEach(([, p], i) => {
        const r = R * (1.12 + (this.still ? 0 : soon.left * 1.5)), g = this.el.soon.children[i], tall = Math.abs(p.top - p.y);
        g.setAttribute('x', f1(this.X(p.x) - r)); g.setAttribute('y', f1(Math.min(p.y, p.top) - r)); g.setAttribute('width', f1(r * 2)); g.setAttribute('height', f1(tall + r * 2)); g.setAttribute('rx', f1(r));
        g.style.opacity = f1(Math.min(1, 0.35 + (1 - soon.left)) * 10) / 10;
      });
    }

    // One round of showing a change: hold, travel, land, then the strum.
    round(t) { return !this.trips.length ? null : this.still ? 0.05 : (Math.max(0, t - this.since) % 4600) / 4600; }
    trailFrame(t) {
      const q = this.round(t); if (q === null) return;
      if (this.busy) { this.el.trail.style.opacity = 0; this.el.shape.style.opacity = 1; return; }
      const e = Math.max(0, Math.min(1, (q - 0.08) / 0.28)), k = e * e * (3 - 2 * e), fade = q < 0.4 ? 1 : Math.max(0, 1 - (q - 0.4) / 0.06), mix = (a, b) => a + (b - a) * k;
      const now = (j) => ({ x: mix(j.a.x, j.b.x), y: mix(j.a.y, j.b.y), d: mix(j.a.d, j.b.d) });
      this.el.trail.style.opacity = f1(fade * 10) / 10;
      if (this.view.like) this.el.shape.style.opacity = this.still ? 1 : f1((1 - fade) * 10) / 10;
      if (fade <= 0) return;
      for (const j of this.trips) {
        if (j.kind === 'land' || j.kind === 'lift') {
          const u = j.kind === 'land' ? 1 - k : k, big = this.r * (1 + u * 1.1);
          j.el.setAttribute('cx', this.X(j.b.x)); j.el.setAttribute('cy', f1(j.b.y + j.b.d / 2)); j.el.setAttribute('r', f1(big)); j.el.style.opacity = f1((1 - u) * 10) / 10;
        } else if (j.el.firstChild) {
          const p = now(j), [dot, num] = j.el.children, f = k < 0.5 ? j.f : j.to;       // same spot, new finger: the number changes on the way
          dot.setAttribute('d', j.bar(p)); dot.setAttribute('stroke', COLORS[f]);
          if (num) { num.textContent = f; num.setAttribute('x', this.X(p.x)); num.setAttribute('y', f1(p.y + p.d / 2)); }
        }
      }
      if (this.team) this.team.el.setAttribute('d', this.path(this.team.team.map((j, i) => { const p = now(j); return `${i ? 'L' : 'M'}${p.x},${p.y}`; }).join(' ')));
    }

    // Show what went wrong on the guitar itself: the string, the finger, and
    // which way to move it. Call with nothing to clear it.
    mend(hint, chord = this.view.chord) {
      if (hint && hint.kind === 'way') {                   // the strum went the other way: yours in red, crossed out, then the one that's wanted in gold on the same spot
        this.mend(); const R = this.r, x = this.pickX - R * 2.6, low = this.y(0, x) + R * 0.3, high = this.y(5, x) - R * 0.3, h = R * 0.9, c = R * 0.62, m = (low + high) / 2;
        const arrow = (up) => { const [p, q] = up ? [high, low] : [low, high], k = up ? -h : h; return `M${x},${p} L${x},${q} M${x - h},${q + k} L${x},${q} L${x + h},${q + k}`; }, twice = (d) => `<path class="edge" d="${this.path(d)}"/><path class="mark" d="${this.path(d)}"/>`;
        this.el.fix[1].innerHTML = `<g class="went" style="--from:${hint.up ? -R : R}px">${twice(arrow(hint.up))}<circle class="off" cx="${this.X(x)}" cy="${f1(m)}" r="${f1(R * 1.15)}"/><path class="off" d="${this.path(`M${x - c},${m - c} L${x + c},${m + c} M${x + c},${m - c} L${x - c},${m + c}`)}"/></g><g class="want" style="--from:${hint.up ? R : -R}px">${twice(arrow(!hint.up))}</g>`; this.again(1500); return;
      }
      const was = this.busy; this.busy = !!hint && (hint.string !== undefined || hint.kind === 'move' || !!hint.silent) && !!chord; if (was && !this.busy) this.again(900);   // one thing to look at: the change waits until the correction is gone
      if (!this.busy) { this.el.fix.forEach((g) => (g.innerHTML = '')); this.el.stay.style.opacity = ''; return; }
      this.el.stay.style.opacity = hint.kind === 'move' ? 0 : '';
      if (hint.silent) {                                   // the strings that never sounded are drawn broken, and the pick goes across them all again
        this.el.fix[0].innerHTML = hint.silent.map((q) => `<path class="wrong dead" stroke-width="${f1(this.r * 0.4)}" d="${this.path(`M${this.nut},${this.y(q, this.nut)} L${this.W + 6},${this.y(q, this.W)}`)}"/>`).join('');
        this.el.fix[1].innerHTML = ''; this.again(700); return;
      }
      if (hint.kind === 'move') return this.shift(hint.from, chord);
      const s = hint.kind === 'string' && hint.other >= 0 ? hint.other : hint.string, R = this.r, spots = this.spots(chord), p = hint.kind !== 'string' && hint.finger && spots[hint.finger];
      const way = p ? { high: 1, low: -1 }[hint.kind] : 0, dead = hint.kind === 'quiet' && !p;
      // Sliding is shown by the arrow alone. A string that didn't ring is drawn
      // broken, so it can't be mistaken for one to leave out.
      this.el.fix[0].innerHTML = way || hint.kind === 'extra' ? '' : `<path class="wrong${dead ? ' dead' : ''}" stroke-width="${f1(R * (dead ? 0.4 : 0.9))}" d="${this.path(`M${this.nut},${this.y(s, this.nut)} L${this.W + 6},${this.y(s, this.W)}`)}"/>`;
      const twice = (d, cls) => `<path class="edge ${cls}" d="${this.path(d)}"/><path class="mark ${cls}" d="${this.path(d)}"/>`;
      const ring = (x, y) => `<circle class="grab" cx="${this.X(x)}" cy="${f1(y)}" r="${f1(R * 1.5)}"/><circle class="press" cx="${this.X(x)}" cy="${f1(y)}" r="${f1(R * 1.5)}"/>`;
      const rise = (x, y) => `<circle class="was" cx="${this.X(x)}" cy="${f1(y)}" r="${f1(R)}"/><circle class="rise" cx="${this.X(x)}" cy="${f1(y)}" r="${f1(R)}"/>`;
      let o = '';
      if (p) {
        const y = p.barre ? this.y(s, p.x) : p.y;
        if (way) {                                         // from where the finger seems to be, to where it belongs
          const n = chord.frets[s] + this.up + way, from = n > 0 ? this.fret(n - 1) + (this.fret(n) - this.fret(n - 1)) * 0.62 : this.nut - R, end = p.x + way * R * 1.25, h = R * 0.7;
          o += `<circle class="was" cx="${this.X(from)}" cy="${f1(this.y(s, from))}" r="${f1(R)}"/>` + twice(`M${from - way * R},${y} L${end},${y} M${end + way * h},${y - h} L${end},${y} L${end + way * h},${y + h}`, 'nudge');
        } else o += ring(p.x, y);
      } else if (dead) {                                   // the usual culprit is a finger next door leaning on it
        for (const f in spots) if (!spots[f].barre && [s - 1, s + 1].includes(chord.fingers.indexOf(+f))) {
          const { x, y } = spots[f], at = this.y(s, x), d = Math.sign(y - at);                                       // the finger stays where it is; only the edge that touches lets go
          o += `<path class="free" stroke-width="${f1(R * 0.34)}" d="${this.path(`M${this.nut},${this.y(s, this.nut)} L${this.W + 6},${this.y(s, this.W)}`)}"/><circle class="touch" cx="${this.X(x)}" cy="${f1(at + d * R * 0.1)}" r="${f1(R * 0.55)}" style="--off:${f1(d * R * 0.7)}px"/>`;
        }
      } else if (hint.kind === 'extra') {
        const n = this.up + (hint.fret || 1), x = this.fret(n - 1) + (this.fret(n) - this.fret(n - 1)) * 0.62; o += rise(x, this.y(s, x));
      } else if (['skip', 'string'].includes(hint.kind)) {
        const x = this.pickX, h = R * 0.75, y = this.y(s, x);
        o += twice(`M${x - h},${y - h} L${x + h},${y + h} M${x + h},${y - h} L${x - h},${y + h}`, '');
      }
      this.el.fix[1].innerHTML = o;
    }

    // The wrong shape was played. from: the chord it was, if that's known. A ring closes
    // on each finger that still has to go down, and one that has to come off rises and fades.
    shift(from, chord) {
      const R = this.r, to = this.spots(chord), old = from ? this.spots(from) : {}, stay = from ? C.anchors(from, chord) : [];
      this.el.fix[0].innerHTML = '';
      this.el.fix[1].innerHTML = Object.keys(to).filter((f) => !stay.includes(+f)).map((f) => { const p = to[f], end = p.barre ? p.top : p.y; return [...new Set([p.y, end])].map((y) => `<circle class="grab" cx="${this.X(p.x)}" cy="${f1(y)}" r="${f1(R * 1.5)}"/><circle class="press" cx="${this.X(p.x)}" cy="${f1(y)}" r="${f1(R * 1.5)}"/>`).join(''); }).join('')
        + Object.keys(old).filter((f) => !(f in to)).map((f) => { const { x, y } = old[f]; return ['was', 'rise'].map((k) => `<circle class="${k}" cx="${this.X(x)}" cy="${f1(y)}" r="${f1(R)}"/>`).join(''); }).join('');
    }

    // The strings a strum should touch, as a row of beads over the sound hole
    // with an arrow the way the pick travels. Strings to leave out get a cross.
    beads(chord, picture, up) {
      const key = chord.frets.join() + picture + up;
      if (this.orderKey === key) return;
      this.light([]); this.orderKey = key;
      const x = this.pickX, first = chord.frets.findIndex((f) => f !== 'x'), a = this.y(first, x), z = this.y(5, x) - this.r * 1.5, h = this.r * 0.42, tip = up ? this.y(Math.max(first, 2), x) + this.r * 1.5 : z, d = up ? -h : h;
      this.el.order.innerHTML = `<path class="way" d="${this.path(`M${x},${up ? z + this.r * 1.5 : a} L${x},${tip} M${x - h},${tip + d} L${x},${tip} L${x + h},${tip + d}`)}"/>` + [0, 1, 2, 3, 4, 5].map((s) => {
        const y = f1(this.y(s, x)), c = this.r * 0.34;
        if (chord.frets[s] !== 'x') return `<circle data-s="${s}" cx="${this.X(x)}" cy="${y}" r="${f1(this.r * 0.4)}"/>`;
        return picture ? `<path class="leave" d="${this.path(`M${x - c},${y - c} L${x + c},${+y + c} M${x + c},${y - c} L${x - c},${+y + c}`)}"/>` : '';
      }).join('') + this.ends(up);
    }
    // Which end is which: your face is at the bottom of the picture, your feet are past the top. Down goes away from you, up comes back to your face.
    ends(up) {
      const x = this.X(this.pickX), k = f1((this.r * 1.6 / 24) * 100) / 100, at = (y, on, art, dx = 0) => `<g class="end${on ? ' on' : ''}" transform="translate(${f1(x + dx)},${f1(y)}) scale(${k})"><g>${art}</g></g>`;
      return at(this.y(0, this.pickX) + this.r * 2.1, up, '<circle r="11"/><path d="M-4,-3v.01M4,-3v.01M-5,3q5,5 10,0"/>') +
        at(this.y(5, this.pickX) - this.r * 1.5, !up, `<path class="shoe" d="M-11,-9h8q1,7 6,8 8,1 8,8v2h-22z"${this.lefty ? '' : ' transform="scale(-1,1)"'}/>`, this.r * (this.lefty ? -1.9 : 1.9));
    }
    light(on) {                                           // on: which strings the pick has passed
      for (let s = 0; s < 6; s++) if (!!this.lit[s] !== !!on[s]) {
        this.lit[s] = !!on[s]; this.el.strings[s].classList.toggle('lit', !!on[s]);
        const bead = this.el.order.querySelector(`[data-s="${s}"]`); if (bead) bead.classList.toggle('lit', !!on[s]);
      }
    }

    paint() {
      const { chord, pluck, picture } = this.view;
      this.el.strings.forEach((g, s) => {
        const off = chord && chord.frets[s] === 'x';
        g.setAttribute('class', `${this.lit[s] ? 'lit' : ''} ${off && picture ? 'off' : ''} ${pluck === s ? 'target' : ''} ${pluck !== null && pluck !== s ? 'dim' : ''}`);
        this.el.names[s].setAttribute('class', s < this.view.tuned ? 'ok' : off && picture ? 'off' : pluck === s ? 'target' : '');
      });
      this.el.count.textContent = this.view.count || '';
      this.trail();
    }

    frame(t) {
      const fade = 0.95 ** Math.min(6, (t - (this.last || t)) / 16.7); this.last = t;
      for (let s = 0; s < 6; s++) if (this.ring[s] > 0.01) {
        this.ring[s] *= fade; this.string(s, this.still ? 0 : Math.sin(t / 9 + s) * 11 * this.ring[s]);
        this.el.strings[s].style.setProperty('--ring', f1(this.ring[s] * 10) / 10);
        if (this.ring[s] <= 0.01) { this.ring[s] = 0; this.string(s, 0); this.el.strings[s].style.setProperty('--ring', 0); this.el.strings[s].dataset.tone = ''; }
      }
      this.pickFrame(t); this.trailFrame(t); this.soonFrame(); this.figure();
      if (!this.moving) return;
      let far = 0; const glide = t < this.slow ? 0.075 : 0.2;
      for (const h of this.dots) for (const k in h.to) { const d = h.to[k] - h[k]; h[k] += d * glide; far = Math.max(far, Math.abs(d) * (k === 'on' ? 40 : 1)); }
      if (far < 0.3) { this.dots.forEach((h) => Object.assign(h, h.to)); this.moving = false; }
      this.dots.forEach((h, i) => {
        const g = this.el.dots[i], bar = this.path(`M${h.x},${h.y} L${h.x},${h.y + h.bar - 0.01}`);
        g.children[0].setAttribute('d', bar); g.children[1].setAttribute('d', bar);
        g.children[0].setAttribute('stroke-width', f1(this.r * 2 + 5)); g.children[1].setAttribute('stroke-width', f1(this.r * 2));
        g.children[2].setAttribute('x', this.X(h.x)); g.children[2].setAttribute('y', f1(h.y + h.bar / 2));
        g.style.opacity = f1(h.on * 10) / 10;
      });
    }

    // Every chord has a silhouette of its own: one glowing outline round its dots.
    // It moves with them, so a change is one figure turning into another. Halfway
    // through the thinking time it comes back alone, as half a hint.
    figure() {
      const { chord, ask, blank, plain, like, lift } = this.view, hint = !!chord && !plain && (lift || blank === 'half' || (!!ask && !blank && ask() > 0 && ask() < 0.5)), el = this.el.figure;
      const dots = hint ? Object.values(this.spots(chord)).map((p) => ({ x: p.x, y: p.y, bar: p.barre ? p.top - p.y : 0, on: 1 })) : this.dots.filter((h) => h.on > 0.03);
      const want = hint ? 0.55 : dots.length ? 0.3 * Math.min(1, dots.reduce((n, h) => n + h.on, 0) / dots.length) * (like && this.round(performance.now()) < 0.4 ? 0 : 1) : 0;
      this.glow += (want - this.glow) * (hint ? 0.05 : 0.25); if (this.glow < 0.01 && !want) this.glow = 0;
      el.style.opacity = f1(this.glow * 100) / 100; el.classList.toggle('hint', hint);
      if (dots.length) { const d = this.path(outline(dots.flatMap((h) => (h.bar ? [{ x: h.x, y: h.y }, { x: h.x, y: h.y + h.bar }] : [h])))); if (d !== this.drawn) { this.drawn = d; el.setAttribute('d', d); el.setAttribute('stroke-width', f1(this.r * 3.3)); } }
      const side = hint && !lift ? 1 : 0;                           // the question mark steps aside for it
      if (this.aside !== side) { this.aside = side; const x = side ? (this.fret(4) + this.fret(5)) / 2 : (this.nut + this.end) / 2; this.el.wonder.style.transform = `translate(${this.X(x)}px,${f1(this.cy)}px) scale(${side ? 0.62 : 1})`; }
    }

    // pick: null, 'pluck' (one string, over the sound hole), 'strum' (keeps
    // showing the stroke) or { at: 0..1 across the strings, on: touching them }
    pickFrame(t) {
      const { pluck, ask, talk, plain } = this.view, pick = talk === true || this.view.count || this.asleep ? null : this.view.pick, chord = plain ? OPEN : this.view.chord, { pick: el, spot, wonder, waves } = this.el, x = this.pickX, size = Math.max(0.8, this.h / 74);
      spot.style.opacity = 0;
      const left = ask ? ask() : 0;                        // from memory: a question mark for as long as you like
      wonder.style.opacity = left > 0 || this.view.blank ? 1 : 0;
      waves.forEach((w, i) => {                            // sound coming out of the hole: listen, don't play yet
        const p = this.still ? i / 3 : (t / 1500 + i / 3) % 1; w.style.opacity = talk ? f1((1 - p) * 9) / 10 : 0;
        if (talk) { w.setAttribute('rx', f1(this.hole.rx * (0.3 + p * 0.95))); w.setAttribute('ry', f1(this.hole.ry * (0.3 + p * 0.95))); }
      });
      const sweep = pick && chord && pick !== 'pluck', upward = pick === 'up' || !!(pick && pick.up);
      this.el.order.style.opacity = sweep ? 1 : 0;
      if (sweep) this.beads(chord, this.view.picture && !plain, upward); else this.light([]);
      el.classList.toggle('up', upward);
      if (!pick || !chord) { el.style.opacity = 0; return; }
      const first = chord.frets.findIndex((f) => f !== 'x'), a = this.y(first, x) + 14, z = this.y(5, x) - 14;
      let y, on = 1;
      if (pick === 'pluck') {                            // wait below the string, flick through it, come back
        const p = this.still ? 0 : (t % 1500) / 1500, gap = this.r * 1.15, mid = this.y(pluck, x);
        y = mid + (p < 0.45 ? gap : p < 0.6 ? gap - ((p - 0.45) / 0.15) * gap * 2 : -gap + ((p - 0.6) / 0.4) * gap * 2);
        if (!this.still && p >= 0.45 && p < 0.6 && !this.flick) { this.flick = true; this.el.strings[pluck].dataset.tone = ''; this.ring[pluck] = Math.max(this.ring[pluck], 0.55); } else if (p < 0.45) this.flick = false;
        const grow = p < 0.5 ? 0 : (p - 0.5) * 2;
        spot.setAttribute('cx', this.X(x)); spot.setAttribute('cy', f1(mid)); spot.setAttribute('rx', f1(this.r * (1.5 + grow * 1.6))); spot.setAttribute('ry', f1(this.r * (1.1 + grow * 1.2)));
        spot.style.opacity = this.still ? 0.9 : f1((1 - grow) * 9) / 10;
      } else if (pick === 'strum' || pick === 'up') {    // slow enough to see each string take its turn
        const q = this.round(t), p = this.still ? 0.6 : q === null ? (Math.max(0, t - this.since) % this.view.every) / this.view.every : q < 0.46 ? 0 : 0.06 + ((q - 0.46) / 0.54) * 0.94, at = Math.max(0, Math.min(1, (p - 0.08) / 0.46));
        const reach = upward ? Math.max(first, 2) : first, low = this.y(reach, x) + 14; y = upward ? z + (low - z) * at : a + (z - a) * at; on = (t < this.since || (q !== null && q < 0.44)) && !this.still ? 0 : p < 0.6 ? 1 : p < 0.7 ? 1 - (p - 0.6) / 0.1 : 0;
        this.light([0, 1, 2, 3, 4, 5].map((s) => s >= reach && chord.frets[s] !== 'x' && p < 0.86 && p > 0.08 && (upward ? y >= this.y(s, x) - 2 : y <= this.y(s, x) + 2)));
      } else {
        y = a + (z - a) * pick.at; on = pick.on ? 1 : 0.35;
        const reach = pick.up ? Math.max(first, 2) : first;                      // upstrokes only catch the thin strings
        this.light([0, 1, 2, 3, 4, 5].map((s) => pick.on && s >= reach && chord.frets[s] !== 'x' && (pick.up ? y >= this.y(s, x) - 2 : y <= this.y(s, x) + 2)));
      }
      el.style.opacity = f1(on * 10) / 10;
      el.setAttribute('transform', `translate(${this.X(x)},${f1(y)}) scale(${f1(size * (pick.on === false ? 0.8 : 1) * 100) / 100})`);
    }
  }

  // A closed line round a set of points that never crosses itself.
  function outline(points) {
    const cx = points.reduce((n, p) => n + p.x, 0) / points.length, cy = points.reduce((n, p) => n + p.y, 0) / points.length, a = (p) => Math.atan2(p.y - cy, p.x - cx);
    return [...points].sort((p, q) => a(p) - a(q)).map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)},${f1(p.y)}`).join(' ') + (points.length > 1 ? 'Z' : `L${f1(points[0].x)},${f1(points[0].y - 0.1)}`);
  }

  // A small still picture of a shape, facing the same way as the big one. With a
  // capo, its bar is drawn where the nut would be.
  function mini(chord, lefty, capo = 0) {
    const W = 132, H = 88, press = chord.frets.filter((f) => f !== 'x' && f > 0), base = Math.max(...press) > 4 ? Math.min(...press) : 1;
    const X = (x) => (lefty ? W - x : x), x0 = 20, fw = 26, y = (s) => 76 - s * 13;
    let o = `<rect x="${lefty ? W - x0 - fw * 4 : x0}" y="5" width="${fw * 4}" height="77" fill="#4a2a1d"/>`;
    for (let n = 0; n <= 4; n++) o += `<path d="M${X(x0 + n * fw)},5V82" stroke="${n || base > 1 ? '#b9ab9a' : '#fff6e8'}" stroke-width="${n || base > 1 ? 1.5 : 5}"/>`;
    for (let s = 0; s < 6; s++) {
      const off = chord.frets[s] === 'x';
      o += `<path d="M${X(x0)},${y(s)}H${X(W)}" stroke="${s < 4 ? '#e39a5f' : '#eef1f3'}" stroke-width="${WIDTH[s] * 0.55}" opacity="${off ? 0.25 : 1}"/>`;
      if (off) o += `<path d="M${X(8) - 4},${y(s) - 4}l8,8m0,-8l-8,8" stroke="currentColor" stroke-width="2"/>`;
    }
    if (capo) o += `<path d="M${X(x0)},4V83" stroke="#14181d" stroke-width="12" stroke-linecap="round"/><path d="M${X(x0)},4V83" stroke="#7d8a97" stroke-width="3.500" stroke-linecap="round"/>`;
    o += `<path class="figure" stroke-width="22" d="${outline(C.placements(chord).flatMap((p) => { const x = X(x0 + (p.fret - base + 0.58) * fw); return p.barre ? [{ x, y: y(chord.barre.from) }, { x, y: y(chord.barre.to) }] : [{ x, y: y(p.strings[0]) }]; }))}"/>`;
    o += '<g class="spots">';
    for (const p of C.placements(chord)) {
      const x = X(x0 + (p.fret - base + 0.58) * fw), lo = p.barre ? chord.barre.from : p.strings[0], hi = p.barre ? chord.barre.to : lo;
      o += `<path d="M${x},${y(lo)}V${y(hi) - 0.01}" stroke="${COLORS[p.finger]}" stroke-width="13" stroke-linecap="round"/><text x="${x}" y="${(y(lo) + y(hi)) / 2}">${p.finger}</text>`;
    }
    o += '</g>';
    if (base > 1) o += `<text x="${X(10)}" y="12" style="fill:currentColor">${base}</text>`;
    return `<svg class="mini" viewBox="0 0 ${W} ${H}" role="img" aria-label="${chord.name} finger picture">${o}</svg>`;
  }

  root.Guitar = Guitar; Guitar.mini = mini; Guitar.COLORS = COLORS;
})(globalThis);
