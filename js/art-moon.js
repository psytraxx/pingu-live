// art-moon.js — space and the moon: the starry sky the penguin flies through after the trampoline, and the calm grey moon landscape with the earth in the sky.
// Same matte chalky look as the other worlds; layers must tile seamlessly (wrap). Light comes from the right.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, gradient, fillPath, rng, makeTexture, shaded, soft, ridge } = G.art;
  const TAU = Math.PI * 2, wrap = (W, fn) => [-W, 0, W].forEach(o => fn(o));
  const M = { lit: '#d6d8d6', mid: '#b3b9be', shade: '#828d99', dark: '#56616f', deep: '#39434f', nightTop: '#111b33', nightLow: '#33476b' };
  const S = {};
  S.sky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, M.nightTop], [.6, '#1f2e50'], [1, M.nightLow]]); g.fillRect(0, 0, w, h); };
  function stars(g, w, h, seed, n) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = .7 + r() * r() * 2.2, a = .35 + r() * .5, warm = r() > .7; wrap(w, o => { g.fillStyle = warm ? `rgba(244,222,178,${a})` : `rgba(222,232,242,${a})`; g.beginPath(); g.arc(o + x, y, s, 0, TAU); g.fill(); }); }
    for (let i = 0; i < n / 22; i++) {                         // a few bigger stars with four soft points
      const x = r() * w, y = r() * h, s = 5 + r() * 5;
      wrap(w, o => { g.fillStyle = 'rgba(243,230,200,.8)'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? s * .24 : s; g.lineTo(o + x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); });
    }
  }
  S.stars = (g, w, h) => stars(g, w, h, 23, 260);
  // the earth: sea blue with sage land and cream clouds, its left side in shadow
  S.earth = (g, w, h) => {
    const x = w / 2, y = h / 2, R = w * .33, halo = g.createRadialGradient(x, y, R * .9, x, y, w / 2);
    halo.addColorStop(0, 'rgba(150,196,220,.4)'); halo.addColorStop(1, 'rgba(150,196,220,0)'); g.fillStyle = halo; g.fillRect(0, 0, w, h);
    soft(g, [q => q.arc(x, y, R, 0, TAU)], '#6c9dba', 3);
    g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
    const land = (col, pts) => fillPath(g, q => { pts.forEach(([a, b, rx, ry, t]) => { q.moveTo(x + a * R + rx * R, y + b * R); q.ellipse(x + a * R, y + b * R, rx * R, ry * R, t || 0, 0, TAU); }); }, col);
    land('#8fa57c', [[-.35, -.35, .34, .24, -.4], [-.1, -.5, .24, .16], [-.22, -.08, .14, .22, .3], [.02, .4, .2, .3, .2], [.12, .24, .22, .16], [.62, -.12, .22, .3, .3], [.52, -.36, .2, .14]]);
    land('#c9b88a', [[-.2, -.32, .12, .08, -.4], [.08, .34, .1, .12]]);
    land('#eef0ea', [[0, -1, .5, .16], [0, 1, .56, .17]]);
    g.lineCap = 'round'; g.strokeStyle = 'rgba(246,243,232,.75)';
    [[-.7, .1, .5], [-.1, -.2, .6], [.2, .62, .5], [-.6, .55, .4], [.1, -.68, .45]].forEach(([a, b, l], i) => { g.lineWidth = R * (.07 + (i % 2) * .03); g.beginPath(); g.moveTo(x + a * R, y + b * R); g.quadraticCurveTo(x + (a + l / 2) * R, y + (b - .1) * R, x + (a + l) * R, y + (b + .03) * R); g.stroke(); });
    const sh = g.createRadialGradient(x + R * .5, y - R * .35, R * .3, x + R * .3, y - R * .2, R * 1.55); sh.addColorStop(0, 'rgba(255,248,226,.2)'); sh.addColorStop(.45, 'rgba(30,45,80,0)'); sh.addColorStop(1, 'rgba(18,28,56,.8)');
    g.fillStyle = sh; g.fillRect(0, 0, w, h); g.restore();
  };
  // a crater lying on the ground: soft raised rim, dark hollow, the wall on the left catches the light
  function crater(g, x, y, rx, ry, a = 1) {
    g.save(); g.globalAlpha = a;
    fillPath(g, q => q.ellipse(x, y, rx, ry, 0, 0, TAU), M.lit);
    fillPath(g, q => q.ellipse(x, y + ry * .1, rx * .88, ry * .8, 0, 0, TAU), M.shade);
    g.beginPath(); g.ellipse(x, y + ry * .1, rx * .88, ry * .8, 0, 0, TAU); g.clip();
    fillPath(g, q => q.ellipse(x + rx * .16, y + ry * .3, rx * .84, ry * .78, 0, 0, TAU), M.dark);
    fillPath(g, q => q.ellipse(x + rx * .02, y + ry * .55, rx * .66, ry * .5, 0, 0, TAU), M.shade);
    g.restore();
  }
  function range(g, w, h, f, base, amp, top, bot, shadeA) {
    fillPath(g, q => { q.moveTo(-10, h + 5); for (let x = -10; x <= w + 10; x += 8) q.lineTo(x, h - base - f(x) * amp); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[0, top], [1, bot]]));
    for (let x = 0; x < w; x += 8) { const y = h - base - f(x) * amp, y2 = h - base - f(x + 8) * amp; if (y2 < y - .8) { g.fillStyle = `rgba(45,58,82,${shadeA})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8.4, y2); g.lineTo(x + 8.4, y2 + 60); g.lineTo(x, y + 60); g.fill(); } }
  }
  S.mountains = (g, w, h) => { range(g, w, h, ridge(w, 9, 17, [[2, .22], [5, .06]]), 70, 130, '#8d99ab', '#5d6b84', .22); G.art.haze(g, w, h, '51,71,107', .1, .55); };
  S.hills = (g, w, h) => {
    range(g, w, h, ridge(w, 7, 29, [[3, .16]]), 34, 90, '#a3adb9', '#77849a', .16);
    [[180, 44, 60, 9], [560, 32, 84, 11], [930, 50, 56, 8]].forEach(([x, y, rx, ry]) => crater(g, x, h - y + 14, rx, ry, .55));
    G.art.haze(g, w, h, '60,80,114', .05, .3);
  };
  S.trees = (g, w, h) => {                                    // the rims of big craters and a few boulders
    const rim = (x, rw, ht) => wrap(w, o => { fillPath(g, q => { q.moveTo(o + x - rw, h); q.quadraticCurveTo(o + x - rw * .72, h - ht * .3, o + x - rw * .6, h - ht); q.quadraticCurveTo(o + x, h - ht * .74, o + x + rw * .6, h - ht * .94); q.quadraticCurveTo(o + x + rw * .74, h - ht * .3, o + x + rw, h); q.closePath(); }, M.mid);
      fillPath(g, q => { q.moveTo(o + x - rw, h); q.quadraticCurveTo(o + x - rw * .72, h - ht * .3, o + x - rw * .6, h - ht); q.quadraticCurveTo(o + x - rw * .4, h - ht * .4, o + x - rw * .3, h); q.closePath(); }, 'rgba(86,97,111,.5)');
      fillPath(g, q => { q.moveTo(o + x - rw * .6, h - ht); q.quadraticCurveTo(o + x, h - ht * .74, o + x + rw * .6, h - ht * .94); q.quadraticCurveTo(o + x, h - ht * .56, o + x - rw * .6, h - ht); }, M.dark); });
    rim(230, 190, 74); rim(840, 240, 92);
    [[500, 34, 28], [548, 20, 16], [1130, 30, 24]].forEach(([x, rx, ry]) => wrap(w, o => { fillPath(g, q => q.ellipse(o + x, h, rx, ry, 0, Math.PI, TAU), M.shade); fillPath(g, q => q.ellipse(o + x + rx * .2, h, rx * .7, ry * .82, 0, Math.PI, TAU), M.mid); }));
    G.art.haze(g, w, h, '70,88,120', .05, .22);
  };
  S.ground = (g, w, h) => {                                   // fine grey dust with little craters and pebbles
    const t = ridge(w, 30, 71, [[5, .1]]), r = rng(19);
    fillPath(g, q => { q.moveTo(-10, h + 5); q.lineTo(-10, 8); for (let x = -10; x <= w + 10; x += 12) q.lineTo(x, 6 + t(x) * 6); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[0, M.lit], [.35, M.mid], [1, '#8792a0']]));
    for (let i = 0; i < 9; i++) { const x = (i + r() * .7) * w / 9, y = 40 + r() * (h - 56), rx = 16 + r() * 30; wrap(w, o => crater(g, o + x, y, rx, rx * .24, .8)); }
    for (let i = 0; i < 22; i++) { const x = r() * w, y = 22 + r() * (h - 30), s = 1.6 + r() * 3; wrap(w, o => { fillPath(g, q => q.ellipse(o + x - s * .5, y + s * .4, s * 1.6, s * .7, 0, 0, TAU), 'rgba(70,82,98,.35)'); fillPath(g, q => q.ellipse(o + x, y, s * 1.2, s, 0, 0, TAU), M.shade); }); }
  };
  S.front = (g, w, h) => {
    const r = rng(47);
    for (let i = 0; i < 7; i++) { const x = (i + r()) * w / 7, rx = 34 + r() * 46, ry = 14 + r() * 26; wrap(w, o => { fillPath(g, q => q.ellipse(o + x, h + 4, rx, ry, 0, Math.PI, TAU), M.deep); fillPath(g, q => q.ellipse(o + x + rx * .24, h + 4, rx * .68, ry * .78, 0, Math.PI, TAU), '#4a5563'); }); }
  };

  // ---------- props ----------
  S.craterTexture = (w = 360, h = 50) => makeTexture(w, h, g => crater(g, w / 2, h / 2, w / 2 - 3, h / 2 - 3));
  S.boulderTexture = (w = 130, h = 90, seed = 1) => makeTexture(w, h, g => {
    const body = q => { q.moveTo(4, h - 3); q.quadraticCurveTo(0, h * .42, w * .3, h * .16); q.quadraticCurveTo(w * .56, -h * .02, w * .82, h * .24); q.quadraticCurveTo(w + 1, h * .5, w - 4, h - 3); q.quadraticCurveTo(w / 2, h + 1, 4, h - 3); q.closePath(); };
    shaded(g, body, M.mid, M.lit, M.dark, 4, w - 4);
    g.save(); g.beginPath(); body(g); g.clip(); const r = rng(seed);
    for (let i = 0; i < 4; i++) { const x = w * ([.36, .7, .26, .6][i] + r() * .06), y = h * ([.36, .42, .7, .76][i] + r() * .05), s = w * (.04 + r() * .035); fillPath(g, q => q.ellipse(x, y, s, s * .72, 0, 0, TAU), 'rgba(70,82,98,.55)'); fillPath(g, q => q.ellipse(x - s * .22, y + s * .16, s * .7, s * .48, 0, 0, TAU), 'rgba(214,216,214,.4)'); }
    g.restore();
  });
  S.dustTexture = () => makeTexture(200, 44, g => { [[40, 26, 26, 12], [78, 20, 28, 15], [122, 20, 28, 15], [160, 26, 26, 12]].forEach(([x, y, rx, ry]) => fillPath(g, q => q.ellipse(x, y, rx, ry, 0, 0, TAU), 'rgba(214,216,214,.6)')); });
  S.stoneGlowTexture = () => makeTexture(150, 150, g => { const r = g.createRadialGradient(75, 75, 0, 75, 75, 75); r.addColorStop(0, 'rgba(190,222,236,.6)'); r.addColorStop(.5, 'rgba(170,190,226,.2)'); r.addColorStop(1, 'rgba(170,190,226,0)'); g.fillStyle = r; g.fillRect(0, 0, 150, 150); });
  S.rocketTexture = () => makeTexture(150, 230, g => {        // the little rocket that flies home
    g.lineCap = g.lineJoin = 'round';
    [[52, 168, 20, 222], [98, 168, 130, 222]].forEach(([a, b, c, d]) => { g.strokeStyle = M.dark; g.lineWidth = 6; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); soft(g, [q => q.ellipse(c, d, 14, 5, 0, 0, TAU)], M.shade, 2.5); });
    shaded(g, q => { q.moveTo(46, 122); q.quadraticCurveTo(16, 142, 18, 184); q.lineTo(52, 170); q.closePath(); }, P.houseRed, '#cf8a78', '#8d5145', 16, 52);
    shaded(g, q => { q.moveTo(104, 122); q.quadraticCurveTo(134, 142, 132, 184); q.lineTo(98, 170); q.closePath(); }, P.houseRed, '#cf8a78', '#8d5145', 90, 134);
    shaded(g, q => { q.moveTo(58, 180); q.lineTo(92, 180); q.lineTo(98, 198); q.lineTo(52, 198); q.closePath(); }, M.shade, M.mid, M.dark, 52, 98);
    const body = q => { q.moveTo(75, 6); q.bezierCurveTo(112, 40, 118, 118, 98, 182); q.lineTo(52, 182); q.bezierCurveTo(32, 118, 38, 40, 75, 6); q.closePath(); };
    shaded(g, body, P.cream, '#f7f1e2', '#bfb6a4', 36, 114);
    g.save(); g.beginPath(); body(g); g.clip(); const c = g.createLinearGradient(40, 0, 110, 0); c.addColorStop(0, '#8d5145'); c.addColorStop(1, '#cf8a78'); g.fillStyle = c; g.fillRect(20, 0, 110, 48); g.fillRect(20, 142, 110, 14); g.restore();
    soft(g, [q => q.arc(75, 86, 21, 0, TAU)], P.gold, 3);
    soft(g, [q => q.arc(75, 86, 14, 0, TAU)], '#7fb0c4', 2.5);
    fillPath(g, q => q.ellipse(80, 80, 6, 4, -.5, 0, TAU), 'rgba(238,246,248,.55)');
  });
  // the fox's stall in the town: moonstones on the left, coins on the right, a night-blue awning with stars
  S.shopTexture = () => makeTexture(240, 200, g => {
    [14, 216].forEach(a => shaded(g, q => q.roundRect(a, 50, 10, 144, 3), P.wood, P.woodLit, P.woodShade, a, a + 10));
    shaded(g, q => q.roundRect(6, 122, 228, 72, 6), P.wood, P.woodLit, P.woodShade, 6, 234);
    g.strokeStyle = 'rgba(60,40,28,.3)'; g.lineWidth = 2; [146, 170].forEach(y => { g.beginPath(); g.moveTo(10, y); g.lineTo(230, y); g.stroke(); });
    soft(g, [q => q.roundRect(2, 116, 236, 12, 5)], P.woodLit, 2.5);
    const stone = G.art.itemTexture('moonstone').image; g.drawImage(stone, 24, 92, 30, 27); g.drawImage(stone, 50, 97, 24, 21);
    [[172, 112], [189, 114], [205, 112]].forEach(([x, y], i) => { for (let k = 0; k < 4 + i % 2; k++) soft(g, [q => q.ellipse(x, y - k * 4, 10, 3.6, 0, 0, TAU)], P.gold, 2); });
    soft(g, [q => q.roundRect(26, 140, 188, 34, 6)], '#2f3a40', 2.5);
    g.fillStyle = P.cream; g.font = '19px "Bebas Neue", Impact, "Baloo 2", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '1.5px';
    G.art.fitText(g, '1 MONDSTEIN = ' + G.CONFIG.COINS_PER_MOONSTONE + ' MÜNZEN', 120, 158, 170);
    for (let i = 0; i < 8; i++) {
      const x = i * 30; soft(g, [q => { q.moveTo(x, 12); q.lineTo(x + 30, 12); q.lineTo(x + 30, 50); q.arc(x + 15, 50, 15, 0, Math.PI); q.closePath(); }], i % 2 ? P.cream : '#4b5f8a', 2.5);
      if (i % 2 === 0) { g.fillStyle = P.gold; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? 1.8 : 6; g.lineTo(x + 15 + Math.cos(a) * d, 40 + Math.sin(a) * d); } g.closePath(); g.fill(); }
    }
    soft(g, [q => q.roundRect(-2, 2, 244, 16, 8)], P.snow, 2.5);
  });
  S.foxTexture = () => { const K = G.art.critters, F = ['#d9803f', '#f0a468', '#a85b2a'], W = '#f6eee0';
    return K.pair(130, 130, (g, c) => {
      K.body(g, q => q.ellipse(65, 108, 42, 38, 0, 0, TAU), F, 23, 72, 107, 144);
      K.flat(g, q => q.ellipse(66, 114, 22, 28, 0, 0, TAU), W, 0);
      [[-1, 38], [1, 92]].forEach(([s, x]) => { K.body(g, q => { q.moveTo(x - 15, 36); q.quadraticCurveTo(x + s * 8 - 5, 6, x + s * 9, 3); q.quadraticCurveTo(x + 13, 12, x + 15, 36); q.closePath(); }, F, x - 14, 4, x + 14, 38); K.flat(g, q => { q.moveTo(x - 7, 33); q.quadraticCurveTo(x + s * 5 - 2, 16, x + s * 6, 13); q.quadraticCurveTo(x + 7, 20, x + 8, 33); q.closePath(); }, '#5f4438', 0); });
      const head = q => { q.moveTo(65, 22); q.bezierCurveTo(94, 22, 108, 42, 105, 60); q.bezierCurveTo(100, 78, 82, 90, 65, 90); q.bezierCurveTo(48, 90, 30, 78, 25, 60); q.bezierCurveTo(22, 42, 36, 22, 65, 22); q.closePath(); };
      K.body(g, head, F, 28, 22, 102, 90);
      K.clip(g, head, () => { g.fillStyle = W; g.beginPath(); g.ellipse(36, 78, 24, 17, .35, 0, TAU); g.ellipse(94, 78, 24, 17, -.35, 0, TAU); g.ellipse(65, 82, 18, 15, 0, 0, TAU); g.fill(); });
      g.strokeStyle = G.art.INK; g.lineWidth = 3; g.beginPath(); head(g); g.stroke();
      K.eye(g, 48, 54, 7.4, c); K.eye(g, 82, 54, 7.2, c); K.cheek(g, 37, 67); K.cheek(g, 93, 67);
      K.nose(g, 65, 67, 6, 4.4); K.smile(g, 65, 73, 7);
      K.scarf(g, 87, 30, 100, 9, '#4b5f8a', '#33476b');
    }); };
  // for the flight up: a sky full of stars (laid over the ice world, fading in) and the moon coming closer
  S.spaceTexture = () => makeTexture(1200, 900, (g, w, h) => { S.sky(g, w, h); stars(g, w, h, 61, 240); });
  S.moonTexture = () => makeTexture(420, 420, g => {
    const x = 210, R = 160, halo = g.createRadialGradient(x, x, R * .9, x, x, 210); halo.addColorStop(0, 'rgba(226,230,226,.35)'); halo.addColorStop(1, 'rgba(226,230,226,0)'); g.fillStyle = halo; g.fillRect(0, 0, 420, 420);
    soft(g, [q => q.arc(x, x, R, 0, TAU)], M.mid, 3);
    g.save(); g.beginPath(); g.arc(x, x, R, 0, TAU); g.clip();
    const v = g.createRadialGradient(x + 70, x - 60, 20, x + 40, x - 30, 250); v.addColorStop(0, '#e3e3de'); v.addColorStop(.5, M.mid); v.addColorStop(1, M.dark); g.fillStyle = v; g.fillRect(0, 0, 420, 420);
    [[150, 150, 36], [252, 126, 22], [270, 226, 42], [170, 262, 26], [118, 214, 16], [220, 316, 20], [318, 170, 14], [206, 198, 13]].forEach(([a, b, s]) => { fillPath(g, q => q.arc(a, b, s, 0, TAU), 'rgba(86,97,111,.5)'); fillPath(g, q => q.arc(a - s * .16, b + s * .14, s * .8, 0, TAU), 'rgba(196,200,202,.55)'); });
    g.restore();
  });
  G.art.moon = S;
})(window.G);
