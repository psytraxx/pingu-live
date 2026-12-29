// art-wagon.js — inside the old railway carriage: wood panelling, arched windows with brass frames and red curtains, oil lamps,
// plank floor and wooden benches. Through the windows a snowy country with telegraph poles rushes by.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, shaded, soft, gradient, ridge, fillPath } = G.art;
  const TAU = Math.PI * 2, BRASS = '#c9a35b', CURTAIN = '#a4584f';
  const T = G.art.wagon = {};
  T.ceiling = (g, w, h) => { g.fillStyle = '#6a4f3c'; g.fillRect(0, 0, w, h); };      // plain wood above the wall (tall screens)
  T.outside = (g, w, h) => {                                            // the view through the windows: sky, snow hills, poles and wires
    g.fillStyle = gradient(g, h, [[0, '#4f86b5'], [.55, '#9cc6e0'], [1, '#d8e8f0']]); g.fillRect(0, 0, w, h);
    const hill = (base, amp, seed, color) => { const f = ridge(w, 12, seed, [[3, .15]]); g.fillStyle = color; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, base - f(x) * amp); g.lineTo(w, h); g.closePath(); g.fill(); };
    hill(170, 60, 5, '#a9bfcd'); hill(215, 40, 9, '#dce6ec'); hill(255, 24, 13, '#f1f5f6');
    g.strokeStyle = P.woodShade; g.lineWidth = 7;
    for (let x = 100; x < w; x += 200) { g.beginPath(); g.moveTo(x, 250); g.lineTo(x, 80); g.moveTo(x - 18, 94); g.lineTo(x + 18, 94); g.stroke(); }
    g.lineWidth = 2; for (let x = -100; x < w; x += 200) { g.beginPath(); g.moveTo(x, 92); g.quadraticCurveTo(x + 100, 116, x + 200, 92); g.stroke(); }
  };
  const arch = (g, cx, top, hw, bottom) => { g.beginPath(); g.moveTo(cx - hw, bottom); g.lineTo(cx - hw, top + hw * .6); g.quadraticCurveTo(cx - hw, top, cx, top); g.quadraticCurveTo(cx + hw, top, cx + hw, top + hw * .6); g.lineTo(cx + hw, bottom); g.closePath(); };
  T.wall = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#6a4f3c'], [.45, '#8a6b52'], [1, '#7a5d47']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,42,30,.35)'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 3, h);                       // upright planks
    g.fillStyle = '#a78566'; g.fillRect(0, 72, w, 10); g.fillRect(0, h - 190, w, 12);                                    // mouldings
    g.fillStyle = '#6a4f3c'; g.fillRect(0, h - 178, w, 178);
    for (let x = 14; x < w; x += 100) { g.fillStyle = '#7a5d47'; g.fillRect(x, h - 162, 72, 140); g.strokeStyle = '#a78566'; g.lineWidth = 3; g.strokeRect(x, h - 162, 72, 140); }
    const n = Math.max(1, Math.round(w / 300)), pw = w / n;
    for (let i = 0; i < n; i++) {
      const cx = (i + .5) * pw;
      g.globalCompositeOperation = 'destination-out'; arch(g, cx, 100, 70, 290); g.fill(); g.globalCompositeOperation = 'source-over';
      g.strokeStyle = BRASS; g.lineWidth = 9; arch(g, cx, 100, 70, 290); g.stroke();
      g.strokeStyle = P.woodShade; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 70, 172); g.lineTo(cx + 70, 172); g.stroke();                  // window bar
      for (const d of [-1, 1]) soft(g, [q => { q.moveTo(cx + d * 76, 96); q.lineTo(cx + d * 34, 98); q.quadraticCurveTo(cx + d * 46, 160, cx + d * 68, 208); q.quadraticCurveTo(cx + d * 58, 250, cx + d * 64, 292); q.lineTo(cx + d * 84, 292); q.closePath(); }], CURTAIN, 2.5);
      soft(g, [q => q.rect(cx - 90, 88, 180, 10)], BRASS, 2.5);                                                                                   // curtain rail
      soft(g, [q => q.rect(cx - 84, 290, 168, 12)], '#a78566', 2.5);                                                                              // sill
    }
    for (let i = 0; i < n; i++) {                                        // a warm lamp between two windows
      const x = i * pw + 1;
      for (const lx of i ? [x] : [x, w - 1]) { const glow = g.createRadialGradient(lx, 150, 4, lx, 150, 60); glow.addColorStop(0, 'rgba(242,194,122,.75)'); glow.addColorStop(1, 'rgba(242,194,122,0)'); g.fillStyle = glow; g.fillRect(lx - 60, 90, 120, 120);
        soft(g, [q => q.ellipse(lx, 150, 11, 15, 0, 0, TAU)], '#f3d79a', 2.5); soft(g, [q => q.rect(lx - 9, 165, 18, 6)], BRASS, 2.2); }
    }
  };
  T.floor = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#8a6b52'], [1, '#6a4f3c']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,42,30,.45)'; for (let y = 22; y < h; y += 26) g.fillRect(0, y, w, 3); for (let y = 0, k = 0; y < h; y += 26, k++) for (let x = (k % 3) * 70; x < w; x += 200) g.fillRect(x, y, 3, 24);
  };
  T.benchTexture = () => makeTexture(170, 140, g => {                   // a wide, light wooden bench with red cushions: stands out against the dark wall
    g.lineCap = g.lineJoin = 'round';
    const box = (x, y, w, h, base, lit, shade, r = 6) => shaded(g, q => q.roundRect ? q.roundRect(x, y, w, h, r) : q.rect(x, y, w, h), base, lit, shade, x, x + w);
    const wood = (x, y, w, h) => box(x, y, w, h, '#d1a85b', '#e6c583', '#a98542'), red = (x, y, w, h) => box(x, y, w, h, '#b9705f', '#d49a8a', '#8f4f43', 10);
    wood(14, 8, 14, 124); wood(142, 8, 14, 124);                         // posts
    wood(20, 10, 130, 16); red(26, 30, 118, 44);                         // back rest with cushion
    red(8, 78, 154, 22);                                                  // seat cushion
    wood(4, 98, 162, 14); wood(16, 110, 13, 28); wood(141, 110, 13, 28);
    wood(2, 62, 24, 12); wood(144, 62, 24, 12);                           // arm rests
    for (const x of [21, 149]) soft(g, [q => q.arc(x, 9, 8, 0, TAU)], BRASS, 2.5);
  });
})(window.G);
