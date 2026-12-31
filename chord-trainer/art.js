// Paints the guitar itself (wood, sound hole, neck, your lap) once onto a
// canvas. Everything that moves is drawn over the top by guitar.js.
//
// The shapes are traced from a photo of a real dreadnought in its owner's lap:
// striped edge binding, three-part ring round the sound hole, black pickguard
// on the far side, dark board edge with white dots, mahogany neck and sides.
// Two things are not to scale so the fingers stay readable: the neck is drawn
// larger than the body, and it joins the body sooner than a real one does.
(function (root) {
  // The same "random" grain every time, so the picture never shimmers.
  const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function paint(canvas, g) {
    const { W, H, nut, joint, board, hole } = g, dpr = Math.min(2, root.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const c = canvas.getContext('2d'), rnd = dice(7), k = Math.max(0.62, Math.min(1, W / 1000));   // k scales line weights
    const far = (x) => g.far(x), near = (x) => g.near(x), side = 14 * k;                             // side: edge of the fretboard
    c.setTransform(g.lefty ? -dpr : dpr, 0, 0, dpr, g.lefty ? canvas.width : 0, 0);
    c.lineCap = 'butt'; c.lineJoin = 'round';

    const fade = (x0, y0, x1, y1, ...stops) => { const f = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => (Array.isArray(s) ? f.addColorStop(s[0], s[1]) : f.addColorStop(i / (stops.length - 1), s))); return f; };
    const shape = (fn) => { const p = new Path2D(); fn(p); return p; };
    const within = (p, fn, rule) => { c.save(); c.clip(p, rule || 'nonzero'); fn(); c.restore(); };
    const line = (p, color, width) => { c.strokeStyle = color; c.lineWidth = width; c.stroke(p); };
    // A soft shadow. The shape itself is drawn off-screen, only its shadow lands.
    const shadow = (p, color, blur, dx, dy) => { c.save(); c.shadowColor = color; c.shadowBlur = blur * dpr; c.shadowOffsetX = ((g.lefty ? -dx : dx) + 9000) * dpr; c.shadowOffsetY = dy * dpr; c.translate(g.lefty ? 9000 : -9000, 0); c.fillStyle = '#000'; c.fill(p); c.restore(); };

    lap();

    // --- body outline -------------------------------------------------------
    const top = H * 0.045, low = H * 0.905, nj = near(joint) + side, drop = low - nj, rise = far(joint) - top, u = (W - joint) / 560;
    const outline = shape((p) => {
      p.moveTo(joint + 26 * u, far(joint) + 4);
      p.bezierCurveTo(joint + 34 * u, far(joint) - rise * 0.5, joint + 78 * u, top + rise * 0.06, joint + 168 * u, top);
      p.bezierCurveTo(joint + 270 * u, top - rise * 0.06, joint + 420 * u, top + rise * 0.05, W + 40, top + rise * 0.2);
      p.lineTo(W + 40, low - drop * 0.1);
      p.bezierCurveTo(joint + 440 * u, low - drop * 0.01, joint + 300 * u, low, joint + 190 * u, low);
      p.bezierCurveTo(joint + 88 * u, low, joint + 18 * u, low - drop * 0.06, joint - 14 * u, low - drop * 0.3);
      p.bezierCurveTo(joint - 46 * u, low - drop * 0.56, joint - 28 * u, nj + drop * 0.14, joint + 2, nj - 4);
      p.closePath();
    });

    const heel = shape((p) => {                                  // mahogany underside, curving into the body
      p.moveTo(nut - 6, near(nut) + side - 2); p.lineTo(joint + 40 * u, near(joint) + side - 2); p.lineTo(joint + 40 * u, nj + drop * 0.62); p.lineTo(joint - 26 * u, nj + drop * 0.62);
      p.bezierCurveTo(joint - 40 * u, nj + drop * 0.24, joint - 92 * u, near(joint) + side + 18 * k, joint - 200 * u, near(joint) + side + 13 * k);
      p.lineTo(nut - 6, near(nut) + side + 9 * k); p.closePath();
    });
    shadow(heel, 'rgba(0,0,0,.6)', 20 * k, 0, 12 * k);
    c.fillStyle = fade(0, near(joint) + side, 0, nj + drop * 0.4, '#7a3319', '#551f0f', '#2c0d06'); c.fill(heel);

    // the deep mahogany side, seen because you look over the near edge
    shadow(outline, 'rgba(0,0,0,.75)', 34 * k, -6 * k, 20 * k);
    const deep = H * 0.2, wall = shape((p) => {
      p.moveTo(joint - 34 * u, low - drop * 0.52);
      p.bezierCurveTo(joint - 32 * u, low + deep * 0.1, joint - 8 * u, low + deep * 0.5, joint + 14 * u, low + deep);
      p.lineTo(W + 40, low + deep); p.lineTo(W + 40, low - drop * 0.4); p.closePath();
    });
    c.fillStyle = fade(0, low - drop * 0.4, 0, H, '#2a0d07', '#5e2212', '#3a1209'); c.fill(wall);
    within(wall, () => { for (let i = 0; i < 26; i++) { const y = low - drop * 0.3 + rnd() * deep * 1.6; line(shape((p) => { p.moveTo(joint - 60, y); p.bezierCurveTo(joint + 90 * u, y + 26 * k, W * 0.8, y + 22 * k, W + 40, y + 6 * k); }), `rgba(${rnd() > 0.5 ? '150,70,40' : '20,4,2'},.16)`, 0.8 + rnd() * 2.4); } });

    // spruce top
    c.fillStyle = fade(joint, top, W * 0.96, low, '#c98842', '#e0a55c', '#dda257', '#c98a45'); c.fill(outline);
    within(outline, () => {
      const mid = g.cy + 8 * k;
      for (let y = top - 4; y < low + 6; ) {                    // annual rings: fine and even, tighter in the middle
        const wide = 2.1 + Math.abs(y - mid) / H * 3.4 + rnd() * 1.5, a = 0.07 + rnd() * 0.13, lean = (rnd() - 0.5) * 3;
        line(shape((p) => { p.moveTo(joint - 60, y); p.bezierCurveTo(joint + 120 * u, y + lean, W * 0.85, y - lean, W + 20, y + lean); }), `rgba(122,62,18,${a})`, 0.6 + rnd() * 0.7);
        y += wide * k;
      }
      for (let i = 0; i < W * 0.9; i++) {                       // the silky cross-flecks spruce has
        const x = joint - 40 + rnd() * (W - joint + 60), y = top + rnd() * (low - top), l = 3 + rnd() * 9;
        line(shape((p) => { p.moveTo(x, y); p.lineTo(x + (rnd() - 0.5) * 2, y + l); }), `rgba(255,226,170,${0.03 + rnd() * 0.05})`, 1.2 + rnd() * 1.6);
      }
      const glow = c.createRadialGradient(W * 0.8, low - drop * 0.45, 10, W * 0.8, low - drop * 0.45, W * 0.34);
      glow.addColorStop(0, 'rgba(255,214,140,.34)'); glow.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = glow; c.fillRect(0, 0, W + 40, H);
      c.fillStyle = fade(0, top, 0, top + rise * 0.9, 'rgba(70,28,6,.42)', 'rgba(70,28,6,0)'); c.fillRect(0, 0, W + 40, H);
    });

    // --- sound hole and its rings ------------------------------------------
    const ring = (s) => shape((p) => p.ellipse(hole.x, hole.y, hole.rx * s, hole.ry * s, 0, 0, Math.PI * 2));
    const guard = shape((p) => {                                 // black pickguard, on the thin-string side
      const x = board - 44 * u, y = far(board) + 5;
      p.moveTo(x, y); p.bezierCurveTo(x + 90 * u, y - rise * 0.3, x + 190 * u, top + rise * 0.42, W + 40, top + rise * 0.42);
      p.lineTo(W + 40, hole.y); p.lineTo(board, hole.y); p.closePath();
    }), outside = shape((p) => { p.rect(-20, -20, W + 80, H + 40); p.addPath(ring(1.325)); });
    within(outline, () => within(outside, () => {
      shadow(guard, 'rgba(60,24,0,.6)', 4 * k, 0, 1.5 * k);
      c.fillStyle = fade(board, far(board), W, top, '#0c0908', '#211a18', '#0f0b0a'); c.fill(guard);
      within(guard, () => { c.fillStyle = fade(W * 0.84, top, W * 0.95, top + rise * 1.3, 'rgba(255,255,255,0)', 'rgba(255,255,255,.13)', 'rgba(255,255,255,0)'); c.fillRect(board - 60, 0, W, H); });
    }, 'evenodd'));
    // outside in: a fine double line, the wide striped band, another fine line
    for (const [s, w, color] of [[1.3, 3.2, '#1a0f0a'], [1.3, 1.3, '#efe2c8'], [1.195, 9.6, '#1a0f0a'], [1.195, 7.4, '#f3e8d2'], [1.195, 4.6, '#1a0f0a'], [1.195, 1.7, '#f3e8d2'], [1.085, 3.2, '#1a0f0a'], [1.085, 1.3, '#efe2c8']]) line(ring(s), color, w * k);

    c.fillStyle = '#8a4d1c'; c.fill(ring(1));                    // cut edge of the wood, then the dark inside
    const inside = shape((p) => p.ellipse(hole.x + 1.5 * k, hole.y + 3 * k, hole.rx * 0.982, hole.ry * 0.968, 0, 0, Math.PI * 2));
    c.fillStyle = fade(0, hole.y - hole.ry, 0, hole.y + hole.ry, '#050202', '#0d0503', [0.72, '#1b0a06'], [1, '#4a2413']); c.fill(inside);
    within(inside, () => {
      for (let x = hole.x - hole.rx; x < hole.x + hole.rx; x += 11 * k) line(shape((p) => { p.moveTo(x, hole.y + hole.ry * 0.62); p.lineTo(x + (x - hole.x) * 0.05, hole.y + hole.ry); }), 'rgba(160,96,52,.2)', 2.4 * k);   // the ribbed lining
      c.lineWidth = 16 * k; c.strokeStyle = 'rgba(0,0,0,.55)'; c.stroke(ring(0.99));
    });
    line(shape((p) => p.ellipse(hole.x, hole.y, hole.rx, hole.ry, 0, 0.12 * Math.PI, 0.88 * Math.PI)), 'rgba(255,214,150,.75)', 1.8 * k);

    // striped binding round the edge, outside in
    within(outline, () => { for (const [w, color] of [[27, '#1a0f0a'], [24, '#f3e8d2'], [18, '#1a0f0a'], [15, '#f3e8d2'], [9, '#130b08']]) line(outline, color, w * k); });
    line(outline, '#0c0604', 1.6 * k);

    // --- neck ---------------------------------------------------------------
    const head = shape((p) => {
      const a = far(nut) + 2, b = near(nut) + side + 6 * k, flare = (near(0) - far(0)) * 0.075;
      p.moveTo(nut - 5, a); p.bezierCurveTo(nut * 0.72, a, nut * 0.62, a - flare, nut * 0.3, a - flare); p.lineTo(-20, a - flare);
      p.lineTo(-20, b + flare); p.lineTo(nut * 0.3, b + flare); p.bezierCurveTo(nut * 0.62, b + flare, nut * 0.72, b, nut - 5, b); p.closePath();
    });
    shadow(head, 'rgba(0,0,0,.6)', 20 * k, 0, 12 * k);
    c.fillStyle = fade(0, far(nut), 0, near(nut) + side, '#6b2a15', '#8a3c20', '#6b2a15', '#35110a'); c.fill(head);
    within(head, () => { for (let i = 0; i < 30; i++) { const y = far(0) - 10 + rnd() * (near(0) - far(0) + 40); line(shape((p) => { p.moveTo(-20, y); p.quadraticCurveTo(nut * 0.5, y + (rnd() - 0.5) * 8, nut, y); }), `rgba(30,8,3,${0.1 + rnd() * 0.18})`, 0.6 + rnd() * 1.4); } });

    const face = shape((p) => { p.moveTo(nut, far(nut)); p.lineTo(board, far(board)); p.lineTo(board, near(board)); p.lineTo(nut, near(nut)); p.closePath(); });
    const slab = shape((p) => { p.moveTo(nut, far(nut)); p.lineTo(board, far(board)); p.lineTo(board, near(board) + side); p.lineTo(nut, near(nut) + side); p.closePath(); });
    within(outline, () => shadow(slab, 'rgba(40,12,0,.8)', 12 * k, 5 * k, 9 * k));
    c.fillStyle = '#0f0a08'; c.fill(slab);
    c.fillStyle = fade(0, far(nut), 0, near(nut), '#533023', '#4a2a1e', '#432419', '#4d2b1f'); c.fill(face);
    within(face, () => {                                         // rosewood: long dark and warm streaks, short open pores
      const span = near(board) - far(board);
      for (let i = 0; i < 90; i++) {
        const y = far(board) + rnd() * span, x = nut + (rnd() - 0.3) * (board - nut), l = (0.2 + rnd() * 0.7) * (board - nut), b = (rnd() - 0.5) * 7;
        line(shape((p) => { p.moveTo(x, y); p.bezierCurveTo(x + l * 0.3, y + b, x + l * 0.6, y - b, x + l, y); }), rnd() > 0.45 ? `rgba(24,9,5,${0.1 + rnd() * 0.24})` : `rgba(146,86,58,${0.06 + rnd() * 0.14})`, 0.7 + rnd() * 2.6);
      }
      for (let i = 0; i < 420; i++) { const x = nut + rnd() * (board - nut), y = far(board) + rnd() * span; line(shape((p) => { p.moveTo(x, y); p.lineTo(x + 3 + rnd() * 9, y); }), 'rgba(16,6,3,.42)', 0.8); }
      c.fillStyle = fade(0, far(nut), 0, near(nut), 'rgba(255,220,190,.10)', [0.25, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.22)']); c.fillRect(nut, 0, board, H);
    });
    line(shape((p) => { p.moveTo(nut, near(nut) + 1); p.lineTo(board, near(board) + 1); }), 'rgba(255,225,190,.22)', 1.2);

    for (let n = 1; g.fret(n) < board - 8 * k; n++) {
      const x = g.fret(n), a = far(x) + 1, b = near(x) + 1.5 * k, mid = (g.fret(n - 1) + x) / 2, bar = (dx, color, w, from = a, to = b) => line(shape((p) => { p.moveTo(x + dx, from); p.lineTo(x + dx, to); }), color, w);
      if ([3, 5, 7].includes(n)) {
        const r = g.r * 0.4, pearl = c.createRadialGradient(mid - r * 0.4, g.cy - r * 0.4, 0, mid, g.cy, r); pearl.addColorStop(0, '#fffaf0'); pearl.addColorStop(1, '#cfc3b2');
        c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(mid, g.cy + 0.8, r + 1, 0, 7); c.fill();
        c.fillStyle = pearl; c.beginPath(); c.arc(mid, g.cy, r, 0, 7); c.fill();
        c.fillStyle = '#f4ece0'; c.beginPath(); c.arc(mid, near(mid) + side * 0.55, 2.7 * k, 0, 7); c.fill();
      }
      bar(3.2 * k, 'rgba(8,3,2,.55)', 3.4 * k); bar(0, '#7d766a', 4.4 * k); bar(-0.4 * k, '#c9c1b2', 2.6 * k); bar(-0.7 * k, '#fffdf6', 1 * k);
      c.fillStyle = '#e9dfc8'; c.beginPath(); c.arc(x, b, 2.7 * k, 0, 7); c.fill();                  // rounded end of the wire
    }

    const bone = shape((p) => { p.moveTo(nut - 8 * k, far(nut) - 1); p.lineTo(nut, far(nut) - 1); p.lineTo(nut, near(nut) + side * 0.5); p.lineTo(nut - 8 * k, near(nut) + side * 0.5); p.closePath(); });
    c.fillStyle = fade(nut - 8 * k, 0, nut, 0, '#c9bda6', '#fffaf0', '#e6dcc8'); c.fill(bone);
    line(shape((p) => { p.moveTo(nut + 1.2, far(nut)); p.lineTo(nut + 1.2, near(nut)); }), 'rgba(0,0,0,.6)', 2);

    // the strings' shadows on the board and the top, but not across the open hole
    const solid = shape((p) => { p.rect(-20, -20, W + 80, H + 40); p.addPath(ring(0.985)); });
    within(solid, () => { for (let s = 0; s < 6; s++) { const w = (3.2 - s * 0.36) * k; line(shape((p) => { p.moveTo(nut, g.y(s, nut) + 3 * k); p.lineTo(board, g.y(s, board) + 5 * k); }), 'rgba(0,0,0,.42)', w); line(shape((p) => { p.moveTo(board, g.y(s, board) + 9 * k); p.lineTo(W + 20, g.y(s, W) + 11 * k); }), 'rgba(60,24,0,.34)', w); } }, 'evenodd');

    // Your lap, out of focus: painted tiny, then stretched, which blurs it.
    function lap() {
      const w = 150, h = Math.round((150 * H) / W), t = root.document.createElement('canvas'); t.width = w; t.height = h;
      const b = t.getContext('2d'), px = (v) => v * w, py = (v) => v * h, at = (fn, color) => { b.fillStyle = color; b.beginPath(); fn(b); b.closePath(); b.fill(); };
      const floor = b.createLinearGradient(0, 0, px(0.6), 0); floor.addColorStop(0, '#2c1c12'); floor.addColorStop(1, '#59402a'); b.fillStyle = floor; b.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { b.fillStyle = `rgba(${rnd() > 0.5 ? '20,10,4' : '150,112,76'},.13)`; b.fillRect(0, rnd() * h, w, 0.6 + rnd() * 1.6); }
      at((p) => { p.moveTo(px(0.6), 0); p.lineTo(w, 0); p.lineTo(w, h); p.lineTo(px(0.6), h); }, '#10233f');
      const leg = (x0, x1, y0, tone) => { at((p) => { p.moveTo(px(x0 + 0.05), py(-0.1)); p.bezierCurveTo(px(x0 - 0.01), py(0.3), px(x0 - 0.05), py(0.7), px(x0 - 0.06), py(1.1)); p.lineTo(px(x1 + 0.02), py(1.1)); p.bezierCurveTo(px(x1 + 0.03), py(0.6), px(x1 + 0.02), py(0.2), px(x1), py(-0.1)); }, tone); };
      leg(0.4, 0.67, 0, '#4d6880'); leg(0.8, 1.05, 0, '#47617a');
      b.globalAlpha = 0.35; leg(0.45, 0.58, 0, '#8ba6ba'); leg(0.86, 0.95, 0, '#7d99ae'); b.globalAlpha = 1;
      for (let i = 0; i < 700; i++) { b.fillStyle = `rgba(${rnd() > 0.5 ? '190,210,224' : '16,28,42'},.10)`; b.fillRect(px(0.36 + rnd() * 0.64), rnd() * h, 0.8, 1.8); }
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, W, H);
      c.fillStyle = 'rgba(16,6,3,.34)'; c.fillRect(0, 0, W, H);
    }
  }

  root.Art = { paint };
})(globalThis);
