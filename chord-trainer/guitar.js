// Draws the guitar as you see it looking down at your own lap: headstock on the
// left, body on the right, thin strings by your knees at the top of the picture
// and the thick low E nearest you at the bottom. Left-handed is a mirror image.
(function (root) {
  const C = root.Chords;
  const COLORS = ['', '#ffd447', '#74d3ff', '#ff8f6b', '#d3b0ff'];
  const WIDTH = [4.8, 4, 3.3, 2.7, 1.9, 1.5];
  const f1 = (n) => Math.round(n * 10) / 10;

  class Guitar {
    constructor(svg) {
      this.svg = svg; this.lefty = false;
      this.view = { chord: null, fingers: null, picture: true, pluck: null, ghost: null, pick: null, lift: false };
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
      const H = (this.H = Math.round(Math.max(290, Math.min(500, W * 0.42, (root.innerHeight || 900) * 0.56))));
      this.h = mix(H * 0.25, H * 0.212); this.cy = H * mix(0.43, 0.425);
      this.nut = W * mix(0.118, 0.078); this.end = W * mix(0.6, 0.5); this.joint = W * mix(0.64, 0.545); this.board = W * mix(0.735, 0.69);
      const rx = mix(0.215, 0.148) * W;
      this.hole = { x: this.board + rx * 0.97, y: this.cy + H * 0.025, rx, ry: this.h * 1.13 };
      this.pickX = Math.min(this.hole.x, W * 0.885);                        // over the sound hole, where a pick belongs
      this.r = Math.min(21, this.h * 0.84 * 0.4 * 0.54);
    }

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
        <g class="order"></g>
        <g class="fix"></g>
        <g class="ghost"></g>
        <g class="dots">${[1, 2, 3, 4].map((f) => `<g data-f="${f}"><path class="ringed"/><path class="dot" stroke="${COLORS[f]}"/><text>${f}</text></g>`).join('')}</g>
        <g class="fix"></g>
        <ellipse class="spot"/>
        <g class="pick"><path d="M0,-15 C10,-15 17,-11 15,-4 C12,6 5,15 0,18 C-5,15 -12,6 -15,-4 C-17,-11 -10,-15 0,-15 Z"/></g>`;
      const q = (c) => this.svg.querySelector(c), all = (c) => [...this.svg.querySelectorAll(c)];
      this.el = { strings: all('.strings g'), names: all('.names g'), ghost: q('.ghost'), dots: all('.dots g'), pick: q('.pick'), spot: q('.spot'), order: q('.order'), fix: all('.fix') };
      this.lit = []; this.orderKey = null;
      this.el.strings.forEach((_, s) => this.string(s, 0));
      this.place(true); this.paint();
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
        const a = this.fret(p.fret - 1), w = this.fret(p.fret) - a;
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
        const to = p ? { x: p.x, y: p.y, bar: p.barre ? p.top - p.y : 0, on } : { x: h.x, y: h.y, bar: h.bar, on: 0 };
        if (p && h.on < 0.05) Object.assign(h, { x: to.x, y: to.y, bar: to.bar });   // appear in place
        h.to = to; if (jump || this.still) Object.assign(h, to);
      });
      this.moving = true;
    }

    set(v) {
      const old = this.view; this.view = { ...old, ...v };
      if (['chord', 'fingers', 'picture', 'lift'].some((k) => k in v && v[k] !== old[k])) this.place(!old.chord);
      this.paint();
    }
    setLefty(on) { this.lefty = on; this.build(); }
    // Strings light up one after another, the way a pick reaches them.
    strike(strings, force = 1) { strings.forEach((s, k) => setTimeout(() => { this.ring[s] = Math.max(this.ring[s], force); }, this.still ? 0 : k * 55)); }

    // Show what went wrong on the guitar itself: the string, the finger, and
    // which way to move it. Call with nothing to clear it.
    mend(hint, chord = this.view.chord) {
      if (!hint || hint.string === undefined || !chord) { this.el.fix.forEach((g) => (g.innerHTML = '')); return; }
      const s = hint.kind === 'string' && hint.other >= 0 ? hint.other : hint.string, R = this.r, p = hint.finger && this.spots(chord)[hint.finger];
      this.el.fix[0].innerHTML = `<path class="wrong" stroke-width="${f1(R * 0.9)}" d="${this.path(`M${this.nut},${this.y(s, this.nut)} L${this.W + 6},${this.y(s, this.W)}`)}"/>`;
      let o = '';
      if (p) {
        const x = this.X(p.x), y = f1(p.barre ? this.y(s, p.x) : p.y), way = { high: -1, low: 1 }[hint.kind];
        o += `<circle class="grab" cx="${x}" cy="${y}" r="${f1(R * 1.5)}"/>`;
        if (way) { const a = p.x + way * R * 1.7, b = a + way * R * 1.7, h = R * 0.7; o += `<path class="nudge" d="${this.path(`M${a},${y} L${b},${y} M${b - way * h},${y - h} L${b},${y} L${b - way * h},${y + h}`)}"/>`; }
        else o += `<circle class="press" cx="${x}" cy="${y}" r="${f1(R * 1.5)}"/>`;
      } else if (hint.kind === 'skip' || hint.kind === 'extra' || hint.kind === 'string') {
        const x = hint.kind === 'extra' ? this.fret(1) - R : this.pickX, h = R * 0.75, y = this.y(s, x);
        o += `<path class="nudge" d="${this.path(`M${x - h},${y - h} L${x + h},${y + h} M${x + h},${y - h} L${x - h},${y + h}`)}"/>`;
      }
      this.el.fix[1].innerHTML = o;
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
      }).join('');
    }
    light(on) {                                           // on: which strings the pick has passed
      for (let s = 0; s < 6; s++) if (!!this.lit[s] !== !!on[s]) {
        this.lit[s] = !!on[s]; this.el.strings[s].classList.toggle('lit', !!on[s]);
        const bead = this.el.order.querySelector(`[data-s="${s}"]`); if (bead) bead.classList.toggle('lit', !!on[s]);
      }
    }

    paint() {
      const { chord, pluck, ghost, picture } = this.view;
      this.el.strings.forEach((g, s) => {
        const off = chord && chord.frets[s] === 'x';
        g.setAttribute('class', `${this.lit[s] ? 'lit' : ''} ${off && picture ? 'off' : ''} ${pluck === s ? 'target' : ''} ${pluck !== null && pluck !== s ? 'dim' : ''}`);
        this.el.names[s].setAttribute('class', off && picture ? 'off' : pluck === s ? 'target' : '');
      });
      let out = '';
      if (ghost && chord && picture) {
        const a = this.spots(chord), z = this.spots(ghost);
        for (const f in z) {
          const p = z[f], q = a[f];
          if (q && Math.abs(q.x - p.x) < 1 && Math.abs(q.y - p.y) < 1) continue;
          if (q) out += `<path d="${this.path(`M${q.x},${q.y} L${p.x},${p.y}`)}" stroke="${COLORS[f]}" class="move"/>`;
          out += `<path d="${this.path(`M${p.x},${p.y} L${p.x},${p.top - 0.01}`)}" stroke="${COLORS[f]}" stroke-width="${f1(this.r * 2)}" class="there"/><path d="${this.path(`M${p.x},${p.y} L${p.x},${p.top - 0.01}`)}" stroke="#3a2016" stroke-width="${f1(this.r * 2 - 5)}" class="there"/><text x="${this.X(p.x)}" y="${f1((p.y + p.top) / 2)}" fill="${COLORS[f]}">${f}</text>`;
        }
      }
      this.el.ghost.innerHTML = out;
    }

    frame(t) {
      for (let s = 0; s < 6; s++) if (this.ring[s] > 0.01) {
        this.ring[s] *= 0.95; this.string(s, this.still ? 0 : Math.sin(t / 9 + s) * 11 * this.ring[s]);
        this.el.strings[s].style.setProperty('--ring', f1(this.ring[s] * 10) / 10);
        if (this.ring[s] <= 0.01) { this.ring[s] = 0; this.string(s, 0); this.el.strings[s].style.setProperty('--ring', 0); }
      }
      this.pickFrame(t);
      if (!this.moving) return;
      let far = 0;
      for (const h of this.dots) for (const k in h.to) { const d = h.to[k] - h[k]; h[k] += d * 0.2; far = Math.max(far, Math.abs(d) * (k === 'on' ? 40 : 1)); }
      if (far < 0.3) { this.dots.forEach((h) => Object.assign(h, h.to)); this.moving = false; }
      this.dots.forEach((h, i) => {
        const g = this.el.dots[i], bar = this.path(`M${h.x},${h.y} L${h.x},${h.y + h.bar - 0.01}`);
        g.children[0].setAttribute('d', bar); g.children[1].setAttribute('d', bar);
        g.children[0].setAttribute('stroke-width', f1(this.r * 2 + 5)); g.children[1].setAttribute('stroke-width', f1(this.r * 2));
        g.children[2].setAttribute('x', this.X(h.x)); g.children[2].setAttribute('y', f1(h.y + h.bar / 2));
        g.style.opacity = f1(h.on * 10) / 10;
      });
    }

    // pick: null, 'pluck' (one string, over the sound hole), 'strum' (keeps
    // showing the stroke) or { at: 0..1 across the strings, on: touching them }
    pickFrame(t) {
      const { pick, pluck, chord } = this.view, { pick: el, spot } = this.el, x = this.pickX, size = Math.max(0.8, this.h / 74);
      spot.style.opacity = 0;
      const sweep = pick && chord && pick !== 'pluck';
      this.el.order.style.opacity = sweep ? 1 : 0;
      if (sweep) this.beads(chord, this.view.picture, !!pick.up); else this.light([]);
      if (!pick || !chord) { el.style.opacity = 0; return; }
      const first = chord.frets.findIndex((f) => f !== 'x'), a = this.y(first, x) + 14, z = this.y(5, x) - 14;
      let y, on = 1;
      if (pick === 'pluck') {                            // wait below the string, flick through it, come back
        const p = this.still ? 0 : (t % 1500) / 1500, gap = this.r * 1.15, mid = this.y(pluck, x);
        y = mid + (p < 0.45 ? gap : p < 0.6 ? gap - ((p - 0.45) / 0.15) * gap * 2 : -gap + ((p - 0.6) / 0.4) * gap * 2);
        if (!this.still && p >= 0.45 && p < 0.6 && !this.flick) { this.flick = true; this.ring[pluck] = Math.max(this.ring[pluck], 0.55); } else if (p < 0.45) this.flick = false;
        const grow = p < 0.5 ? 0 : (p - 0.5) * 2;
        spot.setAttribute('cx', this.X(x)); spot.setAttribute('cy', f1(mid)); spot.setAttribute('rx', f1(this.r * (1.5 + grow * 1.6))); spot.setAttribute('ry', f1(this.r * (1.1 + grow * 1.2)));
        spot.style.opacity = this.still ? 0.9 : f1((1 - grow) * 9) / 10;
      } else if (pick === 'strum') {                     // slow enough to see each string take its turn
        const p = this.still ? 0.6 : (t % 2900) / 2900, at = Math.max(0, Math.min(1, (p - 0.08) / 0.46));
        y = a + (z - a) * at; on = p < 0.6 ? 1 : p < 0.7 ? 1 - (p - 0.6) / 0.1 : 0;
        this.light([0, 1, 2, 3, 4, 5].map((s) => chord.frets[s] !== 'x' && p < 0.86 && p > 0.08 && y <= this.y(s, x) + 2));
      } else {
        y = a + (z - a) * pick.at; on = pick.on ? 1 : 0.35;
        const reach = pick.up ? Math.max(first, 2) : first;                      // upstrokes only catch the thin strings
        this.light([0, 1, 2, 3, 4, 5].map((s) => pick.on && s >= reach && chord.frets[s] !== 'x' && (pick.up ? y >= this.y(s, x) - 2 : y <= this.y(s, x) + 2)));
      }
      el.style.opacity = f1(on * 10) / 10;
      el.setAttribute('transform', `translate(${this.X(x)},${f1(y)}) scale(${f1(size * (pick.on === false ? 0.8 : 1) * 100) / 100})`);
    }
  }

  // A small still picture of a shape, facing the same way as the big one.
  function mini(chord, lefty) {
    const W = 132, H = 88, press = chord.frets.filter((f) => f !== 'x' && f > 0), base = Math.max(...press) > 4 ? Math.min(...press) : 1;
    const X = (x) => (lefty ? W - x : x), x0 = 20, fw = 26, y = (s) => 76 - s * 13;
    let o = `<rect x="${lefty ? W - x0 - fw * 4 : x0}" y="5" width="${fw * 4}" height="77" fill="#4a2a1d"/>`;
    for (let n = 0; n <= 4; n++) o += `<path d="M${X(x0 + n * fw)},5V82" stroke="${n || base > 1 ? '#b9ab9a' : '#fff6e8'}" stroke-width="${n || base > 1 ? 1.5 : 5}"/>`;
    for (let s = 0; s < 6; s++) {
      const off = chord.frets[s] === 'x';
      o += `<path d="M${X(x0)},${y(s)}H${X(W)}" stroke="${s < 4 ? '#e39a5f' : '#eef1f3'}" stroke-width="${WIDTH[s] * 0.55}" opacity="${off ? 0.25 : 1}"/>`;
      if (off) o += `<path d="M${X(8) - 4},${y(s) - 4}l8,8m0,-8l-8,8" stroke="currentColor" stroke-width="2"/>`;
    }
    for (const p of C.placements(chord)) {
      const x = X(x0 + (p.fret - base + 0.58) * fw), lo = p.barre ? chord.barre.from : p.strings[0], hi = p.barre ? chord.barre.to : lo;
      o += `<path d="M${x},${y(lo)}V${y(hi) - 0.01}" stroke="${COLORS[p.finger]}" stroke-width="13" stroke-linecap="round"/><text x="${x}" y="${(y(lo) + y(hi)) / 2}">${p.finger}</text>`;
    }
    if (base > 1) o += `<text x="${X(10)}" y="12" style="fill:currentColor">${base}</text>`;
    return `<svg class="mini" viewBox="0 0 ${W} ${H}" role="img" aria-label="${chord.name} finger picture">${o}</svg>`;
  }

  root.Guitar = Guitar; Guitar.mini = mini; Guitar.COLORS = COLORS;
})(globalThis);
