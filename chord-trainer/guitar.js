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
      new ResizeObserver(() => { if (this.W !== svg.clientWidth) this.build(); }).observe(svg);
      this.build();
      const loop = (t) => { this.frame(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }

    // --- geometry (written for right-handed, mirrored at the last moment) ----
    X(x) { return f1(this.lefty ? this.W - x : x); }
    half(x) { return this.H * (0.265 + 0.035 * (x / this.W)); }              // the neck widens towards the body
    far(x) { return this.cy - this.half(x); }
    near(x) { return this.cy + this.half(x); }
    y(s, x) { return this.cy + this.half(x) * 0.84 * ((2.5 - s) / 2.5); }   // string 0 (low E) lowest on screen
    fret(n) { return this.nut + ((this.end - this.nut) * (1 - 2 ** (-n / 12))) / (1 - 2 ** (-5 / 12)); }
    path(d) { return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${this.X(+x)},${f1(+y)}`); }

    build() {
      const W = (this.W = this.svg.clientWidth || 700), H = (this.H = Math.max(270, Math.min(420, W * 0.42)));
      this.cy = H * 0.5; this.nut = Math.max(50, W * 0.105); this.end = W * 0.75; this.board = W * 0.8;
      this.pickX = W * 0.915; this.r = Math.min(23, this.half(W * 0.4) * 0.15 + 3);
      const { nut, board, cy } = this, h = this.half(board), P = (d) => this.path(d), X = (x) => this.X(x);
      this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); this.svg.style.height = H + 'px';
      const knee = (x, w) => `<path d="${P(`M${x},-10 C${x - w * 0.1},${H * 0.3} ${x - w * 0.22},${H * 0.7} ${x - w * 0.34},${H + 10} L${x + w * 0.86},${H + 10} C${x + w * 0.98},${H * 0.6} ${x + w * 1.04},${H * 0.3} ${x + w},-10 Z`)}" fill="#6f94b5"/>
        <path d="${P(`M${x + w * 0.62},-10 C${x + w * 0.7},${H * 0.3} ${x + w * 0.62},${H * 0.7} ${x + w * 0.52},${H + 10} L${x + w * 0.86},${H + 10} C${x + w * 0.98},${H * 0.6} ${x + w * 1.04},${H * 0.3} ${x + w},-10 Z`)}" fill="#5a7f9f"/>`;
      const body = (dy) => `M${W * 0.765},${cy + dy} C${W * 0.735},${cy + H * 0.3 + dy} ${W * 0.8},${H * 0.9 + dy} ${W * 1.05},${H * 0.93 + dy} L${W * 1.05},${H * 0.07} C${W * 0.9},${H * 0.07} ${W * 0.8},${H * 0.13} ${W * 0.765},${cy + dy} Z`;
      const hx = W * 0.925, hr = h * 0.95, edge = (x1, x2, fn) => `${x1},${fn.call(this, x1)} L${x2},${fn.call(this, x2)}`;
      let frets = '', marks = '';
      for (let n = 1; n <= 5; n++) {
        const x = this.fret(n), mid = (this.fret(n - 1) + x) / 2;
        frets += `<path d="${P(`M${x + 1.4},${this.far(x)} L${x + 1.4},${this.near(x)}`)}" stroke="#1d110c" stroke-width="4"/><path d="${P(`M${x},${this.far(x)} L${x},${this.near(x) + 3}`)}" stroke="#d6cdbf" stroke-width="3"/>`;
        if (n === 3 || n === 5) marks += `<circle cx="${X(mid)}" cy="${f1(cy)}" r="${f1(this.r * 0.42)}" fill="#efe6d8" opacity=".85"/><circle cx="${X(mid)}" cy="${f1(this.near(mid) + 6)}" r="2.6" fill="#fff"/>`;
        marks += `<text x="${X(mid)}" y="${f1(this.near(mid) + 27)}" class="fretno">${n}</text>`;
      }
      const names = ['E', 'A', 'D', 'G', 'B', 'e'];
      this.svg.innerHTML = `
        <rect width="${W}" height="${H}" fill="#1d466d"/>
        ${knee(W * 0.36, W * 0.24)}${knee(W * 0.74, W * 0.26)}
        <path d="${P(body(13))}" fill="#5b2114"/>
        <path d="${P(body(0))}" fill="#e2a04f" stroke="#fff4e2" stroke-width="6"/>
        <path d="${P(body(0))}" fill="none" stroke="#20130e" stroke-width="2"/>
        <path d="${P(`M${W * 0.8},${cy + H * 0.3} C${W * 0.86},${H * 0.86} ${W * 0.93},${H * 0.87} ${W * 1.02},${H * 0.88} L${W * 1.02},${cy + h * 1.3} C${W * 0.9},${cy + h * 1.55} ${W * 0.84},${cy + h * 1.1} ${W * 0.8},${cy + H * 0.3} Z`)}" fill="#efb768"/>
        <path d="${P(`M${board - 4},${this.far(board) + 6} C${W * 0.88},${H * 0.2} ${W * 0.95},${H * 0.15} ${W * 1.02},${H * 0.13} L${W * 1.02},${cy} L${hx},${cy} Z`)}" fill="#17120f"/>
        <circle cx="${X(hx)}" cy="${f1(cy)}" r="${f1(hr * 1.27)}" fill="none" stroke="#20130e" stroke-width="1.5"/>
        <circle cx="${X(hx)}" cy="${f1(cy)}" r="${f1(hr * 1.17)}" fill="none" stroke="#fff4e2" stroke-width="5"/>
        <circle cx="${X(hx)}" cy="${f1(cy)}" r="${f1(hr * 1.17)}" fill="none" stroke="#20130e" stroke-width="1.6"/>
        <circle cx="${X(hx)}" cy="${f1(cy)}" r="${f1(hr)}" fill="#24110b" stroke="#c98a3f" stroke-width="3"/>
        <path d="${P(`M${nut},${this.far(nut) + 2} C${nut * 0.7},${this.far(0) - 4} ${nut * 0.4},${this.far(0) - 12} -6,${this.far(0) - 12} L-6,${this.near(0) + 12} C${nut * 0.4},${this.near(0) + 12} ${nut * 0.7},${this.near(0) + 4} ${nut},${this.near(nut) - 2} Z`)}" fill="#6d2c18"/>
        <path d="${P(`M${edge(nut, board, this.near)} L${board},${this.near(board) + 13} L${nut},${this.near(nut) + 13} Z`)}" fill="#17100d"/>
        <path d="${P(`M${edge(nut, board, this.far)} L${edge(board, nut, this.near)} Z`)}" fill="#4a2a1d"/>
        <path d="${P(`M${edge(nut, board, this.far)} L${board},${this.far(board) + 5} L${nut},${this.far(nut) + 5} Z`)}" fill="#5e3828"/>
        ${frets}${marks}
        <path d="${P(`M${nut - 7},${this.far(nut) - 1} L${nut},${this.far(nut) - 1} L${nut},${this.near(nut) + 1} L${nut - 7},${this.near(nut) + 1} Z`)}" fill="#fff6e8"/>
        <g class="strings">${names.map((n, s) => {
          const w = WIDTH[s] * (W < 520 ? 0.8 : 1), wound = s < 4;
          return `<g data-s="${s}"><path class="halo" stroke-width="${f1(w + 9)}"/><path class="core" stroke="${wound ? '#b5662f' : '#e6eaee'}" stroke-width="${w}"/>${wound ? `<path class="wind" stroke="#ffc48d" stroke-width="${f1(w * 0.72)}" stroke-dasharray="1.3 1.5"/>` : ''}</g>`;
        }).join('')}</g>
        <g class="names">${names.map((n, s) => `<g data-s="${s}" transform="translate(${X(nut * 0.46)},${f1(this.y(s, 0))})"><circle r="${Math.min(13, this.r * 0.86)}"/><text>${n}</text><path class="no" d="M-6,-6L6,6M6,-6L-6,6"/></g>`).join('')}</g>
        <g class="ghost"></g>
        <g class="dots">${[1, 2, 3, 4].map((f) => `<g data-f="${f}"><path class="ringed"/><path class="dot" stroke="${COLORS[f]}"/><text>${f}</text></g>`).join('')}</g>
        <g class="pick"><path d="M0,-15 C10,-15 17,-11 15,-4 C12,6 5,15 0,18 C-5,15 -12,6 -15,-4 C-17,-11 -10,-15 0,-15 Z"/></g>`;
      const q = (c) => this.svg.querySelector(c), all = (c) => [...this.svg.querySelectorAll(c)];
      this.el = { strings: all('.strings g'), names: all('.names g'), ghost: q('.ghost'), dots: all('.dots g'), pick: q('.pick') };
      this.el.strings.forEach((_, s) => this.string(s, 0));
      this.place(true); this.paint();
    }

    string(s, bend) {
      const n = this.nut - 6, w = this.W + 6, mid = (n + w) / 2, y0 = this.y(s, n), y1 = this.y(s, w);
      const d = this.path(`M${n},${y0} Q${mid},${(y0 + y1) / 2 + bend} ${w},${y1}`) + ' ' + this.path(`M${n},${y0} L-4,${this.y(s, 0) + (2.5 - s) * 3}`);
      for (const p of this.el.strings[s].children) p.setAttribute('d', d);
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
    strike(strings, force = 1) { strings.forEach((s) => (this.ring[s] = Math.max(this.ring[s], force))); }

    paint() {
      const { chord, pluck, ghost, picture } = this.view;
      this.el.strings.forEach((g, s) => {
        const off = chord && chord.frets[s] === 'x';
        g.setAttribute('class', `${off && picture ? 'off' : ''} ${pluck === s ? 'target' : ''} ${pluck !== null && pluck !== s ? 'dim' : ''}`);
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
        this.ring[s] *= 0.95; this.string(s, this.still ? 0 : Math.sin(t / 9 + s) * 5 * this.ring[s]);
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

    // pick: null, 'pluck' (rest on one string), 'strum' (keeps showing the
    // stroke) or { at: 0..1 across the strings, on: touching the strings }
    pickFrame(t) {
      const { pick, pluck, chord } = this.view, el = this.el.pick;
      if (!pick || !chord) { el.style.opacity = 0; return; }
      const first = chord.frets.findIndex((f) => f !== 'x'), x = this.pickX, a = this.y(first, x) + 14, z = this.y(5, x) - 14;
      let y, on = 1;
      if (pick === 'pluck') y = this.y(pluck, x) + (this.still ? 0 : Math.sin(t / 220) * 5);
      else if (pick === 'strum') { const p = this.still ? 0 : (t % 2000) / 2000; y = a + (z - a) * Math.min(1, p / 0.3); on = p < 0.45 ? 1 : p < 0.6 ? 1 - (p - 0.45) / 0.15 : 0; }
      else { y = a + (z - a) * pick.at; on = pick.on ? 1 : 0.35; }
      el.style.opacity = f1(on * 10) / 10;
      el.setAttribute('transform', `translate(${this.X(x)},${f1(y)}) scale(${pick.on === false ? 0.8 : 1})`);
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
