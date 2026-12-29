// art-seahouse.js — the underwater house: outside (three shapes), walls with round or wide windows, the view of the sea behind them, floor and door.
// Shapes (G.state.colors.form while G.state.house === 'sea'): 0 glass dome, 1 shell house, 2 submarine. Colours and words: js/paint.js.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded, fillPath, gradient } = G.art;
  const TAU = Math.PI * 2, W = 380, H = 250;
  const form = () => { const f = G.state.colors.form | 0; return f >= 0 && f < 3 ? f : 0; };
  const up = () => G.CONFIG.INSIDE_UP * G.home.size();
  const MID = [400, 1000], WY = 313, WIN = f => (f === 0 ? MID : MID.flatMap(x => [x - 100, x + 100]));   // windows in one wall tile (1200 wide): one wide or two round ones around world x 400, 1000, 1600 ...; the door and the lantern (x 700) have the wall for themselves
  const hole = (f, x, y, k = 0) => q => { if (f === 0) q.roundRect(x - 165 - k, y - 88 - k, 330 + 2 * k, 176 + 2 * k, 60 + k); else q.arc(x, y, 80 + k, 0, TAU); };

  // ---------- outside ----------
  function glass(g, fn, y0, y1) { soft(g, [fn], P.iceDark, 2.5); g.save(); g.beginPath(); fn(g); g.clip(); const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#a9ced2'); gr.addColorStop(.55, '#d9cfa6'); gr.addColorStop(1, '#f0c98a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
  function porthole(g, x, y, r, col) { soft(g, [q => q.arc(x, y, r + 7, 0, TAU)], col, 2.5); soft(g, [q => q.arc(x, y, r, 0, TAU)], P.windowLit, 2); }
  function door(g, cx, base, frame) {
    const DC = G.paint.get('door'), arch = (a, h) => q => { q.moveTo(cx - a, base + 2); q.lineTo(cx - a, base - h + a); q.arc(cx, base - h + a, a, Math.PI, 0); q.lineTo(cx + a, base + 2); q.closePath(); };
    shaded(g, arch(48, 98), frame[0], frame[1], frame[2], cx - 48, cx + 48);
    soft(g, [arch(35, 82)], P.iceDark, 2.5);
    g.save(); g.beginPath(); arch(35, 82)(g); g.clip(); const gl = g.createRadialGradient(cx, base - 14, 4, cx, base - 14, 74); gl.addColorStop(0, DC); gl.addColorStop(.45, G.paint.mix(DC, '#3f6f89', .45)); gl.addColorStop(1, P.iceDark); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.restore();
  }
  function outside(g) {
    const cx = W / 2, base = H - 14, f = form(), c = G.paint.get('outer'), mx = G.paint.mix, col = [c, mx(c, '#ffffff', .3), mx(c, '#1f3d55', .35)], body = (fn, a, b) => shaded(g, fn, col[0], col[1], col[2], a, b);
    g.fillStyle = 'rgba(60,60,50,.25)'; g.beginPath(); g.ellipse(cx, base + 4, 176, 9, 0, 0, TAU); g.fill();
    if (f === 0) {                                                // glass dome on a coloured ring
      const top = base - 40, dome = q => { q.moveTo(cx - 156, top); q.ellipse(cx, top, 156, 170, 0, Math.PI, TAU); q.closePath(); };
      glass(g, dome, top - 170, top);
      g.save(); g.beginPath(); dome(g); g.clip(); g.strokeStyle = col[0]; g.lineWidth = 7;
      [52, 108].forEach(rx => { g.beginPath(); g.ellipse(cx, top, rx, 170, 0, Math.PI, TAU); g.stroke(); });
      g.beginPath(); g.moveTo(0, top - 88); g.quadraticCurveTo(cx, top - 104, W, top - 88); g.stroke(); g.restore();
      g.strokeStyle = col[0]; g.lineWidth = 8; g.beginPath(); g.ellipse(cx, top, 156, 170, 0, Math.PI, TAU); g.stroke();
      body(q => q.roundRect(cx - 168, top - 6, 336, 48, 10), cx - 168, cx + 168);
      body(q => q.roundRect(cx - 20, top - 184, 40, 20, 8), cx - 20, cx + 20);
    } else if (f === 1) {                                         // a big scallop shell
      const n = 9, ox = cx, oy = base + 6, R = 196, a = i => Math.PI * (1.04 + .92 * i / n), pt = (i, r) => [ox + Math.cos(a(i)) * r * .88, oy + Math.sin(a(i)) * r];
      const shell = q => { q.moveTo(...pt(0, R * .84)); for (let i = 0; i < n; i++) { const [x, y] = pt(i + 1, R * (.84 + .1 * Math.sin((i + 1) / n * Math.PI))), [mx1, my1] = pt(i + .5, R * (1.04 + .12 * Math.sin((i + .5) / n * Math.PI))); q.quadraticCurveTo(mx1, my1, x, y); } q.lineTo(cx + 150, base); q.lineTo(cx - 150, base); q.closePath(); };
      body(shell, cx - 165, cx + 165);
      g.save(); g.beginPath(); shell(g); g.clip(); g.lineWidth = 4; g.strokeStyle = 'rgba(80,50,45,.24)';
      for (let i = 1; i < n; i++) { const [x, y] = pt(i, R * 1.05); g.beginPath(); g.moveTo(ox, oy - 10); g.lineTo(x, y); g.stroke(); }
      g.strokeStyle = 'rgba(255,246,232,.3)'; g.lineWidth = 7; [.55, .76].forEach(k => { g.beginPath(); g.ellipse(ox, oy, R * .88 * k, R * k, 0, Math.PI, TAU); g.stroke(); }); g.restore();
      [-98, 98].forEach(d => porthole(g, cx + d, base - 84, 20, col[1]));
    } else {                                                      // a parked submarine
      const y0 = base - 146, y1 = base - 14;
      [-104, 104].forEach(d => body(q => q.roundRect(cx + d - 20, y1 - 12, 40, 28, 5), cx + d - 20, cx + d + 20));
      body(q => { q.moveTo(cx - 146, y0 + 50); q.lineTo(cx - 184, y0 + 18); q.lineTo(cx - 184, y1 - 18); q.lineTo(cx - 146, y1 - 50); q.closePath(); }, cx - 184, cx - 146);   // tail fin
      g.strokeStyle = P.lamp; g.lineWidth = 8; g.beginPath(); g.moveTo(cx + 24, y0 - 40); g.lineTo(cx + 24, y0 - 72); g.lineTo(cx + 46, y0 - 72); g.stroke();               // periscope
      body(q => q.roundRect(cx - 46, y0 - 44, 92, 60, 14), cx - 46, cx + 46);
      body(q => q.roundRect(cx - 160, y0, 330, y1 - y0, 66), cx - 160, cx + 170);
      g.strokeStyle = 'rgba(60,50,40,.28)'; g.lineWidth = 2.5; [-62, 66].forEach(d => { g.beginPath(); g.moveTo(cx + d, y0 + 2); g.lineTo(cx + d, y1 - 2); g.stroke(); });
      [-112, 112].forEach(d => porthole(g, cx + d, y0 + 58, 24, col[1])); porthole(g, cx, y0 - 18, 9, col[1]);
    }
    door(g, cx, base, col);
    soft(g, [q => q.ellipse(cx, base + 4, 150, 8, 0, 0, TAU)], P.sand, 2);
  }

  // ---------- inside ----------
  const tone = () => G.paint.wall()[1], dark = k => G.paint.mix(tone(), '#132c40', k);
  function wall(g, w, h) {
    const f = form(), c = tone(), cy = h - 340 - up(), mx = G.paint.mix, line = 'rgba(30,50,65,.2)';
    g.fillStyle = gradient(g, h, [[0, dark(.45)], [.5, c], [1, mx(c, '#ffffff', .22)]]); g.fillRect(0, 0, w, h);
    g.strokeStyle = line; g.lineWidth = 2.5;
    if (f === 0) { for (let x = 0; x < w; x += 100) { g.beginPath(); g.moveTo(x, cy); g.lineTo(x, h); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, h - 96, w, 96); g.beginPath(); g.moveTo(0, h - 96); g.lineTo(w, h - 96); g.stroke(); }
    if (f === 1) for (let r = 0; r < 14; r++) for (let x = (r % 2) * 30; x <= w; x += 60) { const y = h - r * 40; g.beginPath(); g.arc(x, y, 30, Math.PI, 0); g.stroke(); }        // little scales like mother-of-pearl
    if (f === 2) {
      for (let x = 100; x < w; x += 600) { g.beginPath(); g.moveTo(x, cy); g.lineTo(x, h); g.stroke(); g.fillStyle = 'rgba(30,50,65,.3)'; for (let y = cy + 22; y < h; y += 34) [-9, 9].forEach(d => { g.beginPath(); g.arc(x + d, y, 2.6, 0, TAU); g.fill(); }); }
      fillPath(g, q => q.rect(0, cy + 6, w, 11), '#b98f5e'); fillPath(g, q => q.rect(0, cy + 6, w, 4), '#d6b27f');                                                              // a brass pipe under the ceiling
    }
    // ceiling: a darker band, a little arched over every window
    g.fillStyle = gradient(g, Math.max(cy, 1), [[0, dark(.62)], [1, dark(.45)]]); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); for (let x = w; x >= 0; x -= 10) g.lineTo(x, cy - (f === 2 ? 0 : 9 - 9 * Math.cos((x - 400) / 600 * TAU + Math.PI))); g.closePath(); g.fill();
    // windows: frame, then the glass is cut out; behind it is the sea (layer 'clouds') with the fish
    const fr = f === 2 ? ['#b98f5e', '#d6b27f', '#8a6640'] : f === 1 ? [mx(c, '#ffffff', .45), '#f6ebdc', mx(c, '#5a4636', .3)] : [mx(c, '#ffffff', .4), mx(c, '#ffffff', .65), mx(c, '#132c40', .2)];
    WIN(f).forEach(x => {
      shaded(g, hole(f, x, WY, 13), fr[0], fr[1], fr[2], x - (f ? 93 : 178), x + (f ? 93 : 178));
      if (f === 2) { g.fillStyle = 'rgba(70,48,30,.6)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(x + Math.cos(i * TAU / 12) * 86.5, WY + Math.sin(i * TAU / 12) * 86.5, 2.8, 0, TAU); g.fill(); } }
      g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); hole(f, x, WY)(g); g.fill(); g.restore();
      g.save(); g.beginPath(); hole(f, x, WY)(g); g.clip(); g.fillStyle = 'rgba(225,240,240,.09)'; g.beginPath(); g.moveTo(x - 60, WY - 100); g.lineTo(x - 5, WY - 100); g.lineTo(x - 75, WY + 100); g.lineTo(x - 130, WY + 100); g.fill();
      g.strokeStyle = 'rgba(20,40,55,.35)'; g.lineWidth = 5; g.beginPath(); hole(f, x, WY)(g); g.stroke(); g.restore();
    });
  }
  function view(g, w, h) {                                       // the reef in front of the windows (seen between y 225 and 401 of this layer)
    const S = G.art.sea, base = 392;
    g.fillStyle = gradient(g, h, [[0, '#7fb0c4'], [.35, '#6fa3b8'], [.75, '#3f6f89'], [1, '#2f5a72']]); g.fillRect(0, 0, w, h);
    const part = (fn, lh) => { const t = makeTexture(w, lh, fn, true); g.drawImage(t.image, 0, base - lh, w, lh); t.dispose(); };
    part(S.mountains, 260); part(S.hills, 230); part(S.trees, 200);
    g.save(); g.translate(0, base - 8); S.ground(g, w, h - base + 8); g.restore();
  }
  function floor(g, w, h) {
    const f = form(), c = G.paint.floor(); g.fillStyle = gradient(g, h, [[0, c[0]], [1, c[1]]]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(25,40,50,.26)'; g.fillRect(0, 0, w, 6); g.strokeStyle = 'rgba(40,50,55,.28)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 62); g.lineTo(w, 62); g.stroke();
    if (f === 1) { const r = G.art.rng(21); for (let i = 0; i < 60; i++) { const x = 8 + r() * (w - 16), y = 14 + r() * (h - 24); fillPath(g, q => q.ellipse(x, y, 3 + r() * 4, 2 + r() * 2, 0, 0, TAU), r() > .5 ? 'rgba(255,250,236,.45)' : 'rgba(90,70,50,.2)'); } return; }
    for (let x = 0; x < w; x += f === 2 ? 150 : 100) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 26, h); g.stroke(); }
  }
  function doorTexture() {                                       // the round lock: behind the opening is the sea
    const w = 190, h = 230;
    return makeTexture(w, h, g => {
      const cx = w / 2, c = tone(), mx = G.paint.mix, arch = (a, top) => q => { q.moveTo(cx - a, h - 8); q.lineTo(cx - a, top + a); q.arc(cx, top + a, a, Math.PI, 0); q.lineTo(cx + a, h - 8); q.closePath(); };
      shaded(g, arch(84, 14), mx(c, '#ffffff', .4), mx(c, '#ffffff', .65), mx(c, '#132c40', .2), cx - 84, cx + 84);
      const o = arch(58, 42); soft(g, [o], '#3f6f89', 2.5);
      g.save(); g.beginPath(); o(g); g.clip(); g.fillStyle = gradient(g, h, [[0, '#a5cfd8'], [.55, '#6b9fb5'], [1, '#4a7d95']]); g.fillRect(0, 0, w, h);
      fillPath(g, q => { q.moveTo(0, h); q.lineTo(0, h - 34); q.quadraticCurveTo(cx, h - 48, w, h - 32); q.lineTo(w, h); q.closePath(); }, P.sand);
      g.strokeStyle = 'rgba(235,246,248,.8)'; g.lineWidth = 2; [[76, 150, 6], [88, 122, 4], [112, 100, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }); g.restore();
    });
  }
  // the wall in the small picture of the build window
  function room(g, w, fl) {
    [96, w / 2, w - 96].forEach((x, i) => {
      const y = i === 1 ? fl - 132 : fl - 116, r = 34, f = G.art.fishTexture(['#c98b6b', '#7fa6b2', '#d8c37a'][i], '#f0e2c4');
      soft(g, [q => q.arc(x, y, r + 6, 0, TAU)], G.paint.mix(tone(), '#ffffff', .5), 2.5); soft(g, [q => q.arc(x, y, r, 0, TAU)], '#5f93ab', 2);
      g.drawImage(f.image, x - 20, y - 11, 40, 23); f.dispose();
    });
  }

  G.art.seahouse = { W, H, wall, view, floor, room, doorTexture, none() {}, ceiling(g, w, h) { g.fillStyle = dark(.62); g.fillRect(0, 0, w, h); }, outsideTexture: () => makeTexture(W, H, outside) };
})(window.G);
