// art-magic.js — the magic school in the snow: evening sky, the castle "Schloss Sternfrost", its hall, and our own characters:
// Zwirbel (the talking hat), Zottel (the yeti who sells wands), Kessi (the little dragon at the cauldron) and Flitz (the golden winged ball). All names, shapes and emblems are our own inventions.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, gradient, fillPath, rng, makeTexture, shaded, soft, ridge, fitText } = G.art, K = G.art.critters;
  const TAU = Math.PI * 2, wrap = (W, fn) => [-W, 0, W].forEach(o => fn(o));
  const ST = ['#8c9fb2', '#b7c6d2', '#5f7389'], ROOF = ['#4b5f8a', '#7086b0', '#33476b'], ROOF2 = ['#776d98', '#9d94ba', '#544c74'];
  const S = {};
  // the four houses (index 1 … 4 everywhere): name, what they are like, colour [base, lit, shade]
  S.HOUSES = [null,
    { name: 'Morgenrot', like: 'fröhlich und voller Ideen', col: ['#c98b7b', '#e3b0a2', '#96594c'] },
    { name: 'Nordlicht', like: 'neugierig und immer auf Entdeckungsreise', col: ['#7fae93', '#a8cdb6', '#527d66'] },
    { name: 'Schneestern', like: 'hilfsbereit und ruhig', col: ['#7fb0c4', '#aed0dc', '#4f8099'] },
    { name: 'Mondschein', like: 'verträumt und voller Fantasie', col: ['#8f86a8', '#b7afcb', '#675f82'] }];
  const star = (x, y, r, n = 5, inner = .45, rot = -Math.PI / 2) => q => { for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, d = i % 2 ? r * inner : r; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } q.closePath(); };
  // emblems of the houses: rising sun, waving light, snow star, moon
  function emblem(g, i, x, y, r, col = P.cream) {
    g.save(); g.fillStyle = g.strokeStyle = col; g.lineWidth = r * .22; g.lineCap = 'round';
    if (i === 1) { g.beginPath(); g.arc(x, y + r * .3, r * .5, Math.PI, 0); g.fill(); for (let k = 0; k < 5; k++) { const a = Math.PI + (k + .5) * Math.PI / 5; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .72, y + r * .3 + Math.sin(a) * r * .72); g.lineTo(x + Math.cos(a) * r, y + r * .3 + Math.sin(a) * r); g.stroke(); } g.beginPath(); g.moveTo(x - r * .9, y + r * .55); g.lineTo(x + r * .9, y + r * .55); g.stroke(); }
    if (i === 2) [-.55, 0, .55].forEach((d, k) => { g.beginPath(); g.moveTo(x + d * r, y + r * .7); g.bezierCurveTo(x + d * r - r * .4, y + r * .2, x + d * r + r * .4, y - r * .2, x + d * r, y - r * (k === 1 ? .9 : .6)); g.stroke(); });
    if (i === 3) for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + Math.PI / 2, c = Math.cos(a) * r * .9, s = Math.sin(a) * r * .9; g.beginPath(); g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); g.stroke(); [1, -1].forEach(m => { const px = x + c * .6 * m, py = y + s * .6 * m; [-.6, .6].forEach(d => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + d) * r * .34 * m, py + Math.sin(a + d) * r * .34 * m); g.stroke(); }); }); }
    if (i === 4) { g.beginPath(); g.arc(x, y, r * .85, .7, TAU - .7); g.quadraticCurveTo(x - r * .1, y, x + Math.cos(.7) * r * .85, y + Math.sin(.7) * r * .85); g.fill(); g.beginPath(); star(x + r * .45, y, r * .3)(g); g.fill(); }
    g.restore();
  }
  S.emblem = emblem;

  // ---------- outside: a violet evening that never ends ----------
  S.sky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, '#2f3f68'], [.4, '#5c6494'], [.72, '#a58fae'], [1, '#dfc0b4']]); g.fillRect(0, 0, w, h); };
  S.moon = (g, w, h) => {
    const x = w / 2, y = h / 2, a = g.createRadialGradient(x, y, 40, x, y, w / 2); a.addColorStop(0, 'rgba(241,232,211,.4)'); a.addColorStop(1, 'rgba(241,232,211,0)'); g.fillStyle = a; g.fillRect(0, 0, w, h);
    const b = g.createRadialGradient(x + 14, y - 14, 6, x, y, 50); b.addColorStop(0, '#f8f2e2'); b.addColorStop(1, '#d9d3c6'); fillPath(g, q => q.arc(x, y, 46, 0, TAU), b);
    [[-16, -12, 9], [14, 14, 11], [18, -18, 6], [-14, 18, 6]].forEach(([dx, dy, r]) => fillPath(g, q => q.ellipse(x + dx, y + dy, r, r * .86, 0, 0, TAU), 'rgba(130,125,145,.25)'));
  };
  const CLOUD = { lit: '#eadbe2', body: '#c5b7d0', shade: '#9390b4', belly: '#7c7fa8' };
  S.clouds = (g, w, h) => {
    const r = rng(81);
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h * .8, s = .8 + r() * r() * 2; wrap(w, o => fillPath(g, q => q.arc(o + x, y, s, 0, TAU), `rgba(250,240,220,${.35 + r() * .45})`)); }
    G.art.cloudSky(g, w, h, 23, CLOUD, { alpha: .75, big: [[250, 230, 220], [860, 200, 250]], small: [[520, 150, 90], [1100, 240, 100]] });
  };
  function range(g, w, h, f, base, amp, top, bot, shadeA) {
    fillPath(g, q => { q.moveTo(-10, h + 5); for (let x = -10; x <= w + 10; x += 10) q.lineTo(x, h - base - f(x) * amp); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[0, top], [1, bot]]));
    for (let x = 0; x < w; x += 10) { const y = h - base - f(x) * amp, y2 = h - base - f(x + 10) * amp; if (y2 < y - 1.5) { const v = g.createLinearGradient(0, y2, 0, y2 + 95); v.addColorStop(0, `rgba(52,58,104,${shadeA})`); v.addColorStop(1, 'rgba(52,58,104,0)'); g.fillStyle = v; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y2); g.lineTo(x + 10, y2 + 95); g.lineTo(x, y2 + 95); g.fill(); } }
  }
  S.mountains = (g, w, h) => { range(g, w, h, ridge(w, 13, 47, [[2, .2], [5, .08]]), 130, 180, '#b9b6d2', '#8f91b8', .22); G.art.haze(g, w, h, '196,170,190', 0, .5); };
  S.hills = (g, w, h) => {
    range(g, w, h, ridge(w, 9, 63, [[3, .12]]), 90, 110, '#a9b0cf', '#7f89b0', .16);
    [[150, 1], [560, .8], [940, 1.1]].forEach(([x, s]) => wrap(w, o => {                  // tiny far towers with lights
      [[-16, 74, 14], [0, 104, 18], [20, 62, 13]].forEach(([dx, t, b]) => { const X = o + x + dx * s, Y = h - 100, W = b * s; fillPath(g, q => q.rect(X - W / 2, Y - t * s, W, t * s + 20), '#7d86ac'); fillPath(g, q => { q.moveTo(X - W * .7, Y - t * s); q.lineTo(X, Y - t * s - W * 1.7); q.lineTo(X + W * .7, Y - t * s); q.closePath(); }, '#5f6896'); fillPath(g, q => q.roundRect(X - 2, Y - t * s + 9, 4, 7, 2), '#efcf9c'); });
    }));
    G.art.haze(g, w, h, '190,172,196', .08, .35);
  };
  S.trees = (g, w, h) => {                                                                // closed snow hills: they also fill the picture when the penguin flies high
    const hill = (f, base, amp, a, b) => fillPath(g, q => { q.moveTo(-10, h + 5); for (let x = -10; x <= w + 10; x += 10) q.lineTo(x, h - base - f(x) * amp); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[.3, a], [1, b]]));
    hill(ridge(w, 5, 19, [[2, .1]]), 348, 62, '#c9cfe2', '#a3aecb'); hill(ridge(w, 6, 88, [[3, .08]]), 282, 58, '#dbe0ec', '#b6c0d8');
    const r = rng(9); for (let i = 0; i < 12; i++) { const x = r() * w, y = h - 250 - r() * 60, l = 40 + r() * 70; wrap(w, o => { g.strokeStyle = 'rgba(244,240,246,.6)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(o + x, y); g.quadraticCurveTo(o + x + l / 2, y - 7, o + x + l, y); g.stroke(); }); }
  };

  // ---------- the castle ----------
  const W = 900, H = 820; S.CASTLE = [W, H];
  function tower(g, x, base, w, h, rh, roof, o = {}) {                                    // x = middle, base = lower edge
    const top = base - h;
    shaded(g, q => { q.moveTo(x - w / 2 - 3, base); q.lineTo(x - w / 2, top); q.lineTo(x + w / 2, top); q.lineTo(x + w / 2 + 3, base); q.closePath(); }, ...ST, x - w / 2, x + w / 2);
    const r = rng((x * 7 + h) | 0); g.fillStyle = 'rgba(66,82,104,.2)';
    for (let i = 0; i < h * w / 700; i++) { const bx = x - w / 2 + 6 + r() * (w - 28), by = top + 16 + r() * (h - 30); g.beginPath(); g.roundRect(bx, by, 10 + r() * 8, 5, 2); g.fill(); }
    soft(g, [q => q.roundRect(x - w / 2 - 7, top - 8, w + 14, 15, 4)], ST[1], 2.5);
    shaded(g, q => { q.moveTo(x - w / 2 - 14, top - 6); q.quadraticCurveTo(x - w * .16, top - rh * .42, x, top - rh); q.quadraticCurveTo(x + w * .16, top - rh * .42, x + w / 2 + 14, top - 6); q.closePath(); }, ...roof, x - w / 2, x + w / 2);
    fillPath(g, q => { q.moveTo(x, top - rh); q.quadraticCurveTo(x + w * .13, top - rh * .5, x + w * .3, top - rh * .24); q.quadraticCurveTo(x + w * .16, top - rh * .34, x + w * .1, top - rh * .22); q.quadraticCurveTo(x, top - rh * .42, x - w * .1, top - rh * .3); q.quadraticCurveTo(x - w * .1, top - rh * .52, x, top - rh); q.closePath(); }, P.snow);
    fillPath(g, q => q.roundRect(x - w / 2 - 14, top - 10, w + 28, 7, 4), P.snow);
    if (o.flag) { g.strokeStyle = P.woodShade; g.lineWidth = 3; g.beginPath(); g.moveTo(x, top - rh + 4); g.lineTo(x, top - rh - 34); g.stroke(); const c = S.HOUSES[o.flag].col; shaded(g, q => { q.moveTo(x + 1, top - rh - 33); q.quadraticCurveTo(x + 18, top - rh - 38, x + 38, top - rh - 24); q.quadraticCurveTo(x + 18, top - rh - 20, x + 1, top - rh - 13); q.closePath(); }, c[0], c[1], c[2], x, x + 38); }
    if (o.star) { g.strokeStyle = P.woodShade; g.lineWidth = 4; g.beginPath(); g.moveTo(x, top - rh + 6); g.lineTo(x, top - rh - 12); g.stroke(); soft(g, [star(x, top - rh - 28, 22)], P.gold, 2.5); }
    (o.win || []).forEach(([dx, dy, s = 1]) => window_(g, x + dx, top + dy, 18 * s, 34 * s));
  }
  function window_(g, x, y, w, h) {                                                       // lit pointed window with a snowy sill
    soft(g, [q => { q.moveTo(x - w / 2, y + h); q.lineTo(x - w / 2, y + w * .5); q.quadraticCurveTo(x - w / 2, y + w * .1, x, y - w * .2); q.quadraticCurveTo(x + w / 2, y + w * .1, x + w / 2, y + w * .5); q.lineTo(x + w / 2, y + h); q.closePath(); }], P.windowLit, 3);
    g.strokeStyle = 'rgba(90,70,54,.6)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.moveTo(x - w / 2, y + h * .55); g.lineTo(x + w / 2, y + h * .55); g.stroke();
    fillPath(g, q => q.roundRect(x - w / 2 - 4, y + h - 1, w + 8, 5, 2.5), P.snow);
  }
  const battle = (g, x0, x1, y) => { for (let x = x0; x < x1 - 6; x += 30) { soft(g, [q => q.rect(x, y - 16, 18, 18)], ST[0], 2.5); fillPath(g, q => q.roundRect(x - 2, y - 20, 22, 7, 3), P.snow); } };
  S.castleTexture = () => makeTexture(W, H, (g, w, h) => {
    const b = h - 14;
    tower(g, 330, b, 92, 470, 130, ROOF2, { flag: 4, win: [[0, 50], [0, 130, .9]] });
    tower(g, 590, b, 88, 420, 124, ROOF, { flag: 2, win: [[0, 46], [0, 124, .9]] });
    tower(g, 455, b, 124, 540, 170, ROOF, { star: true, win: [[0, 54, 1.5], [-28, 160], [28, 160]] });
    // main house
    shaded(g, q => q.rect(196, b - 300, 508, 300), ...ST, 196, 704); battle(g, 198, 704, b - 300);
    const r = rng(5); g.fillStyle = 'rgba(66,82,104,.17)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.roundRect(206 + r() * 460, b - 284 + r() * 270, 14 + r() * 12, 6, 2); g.fill(); }
    [270, 340, 560, 630].forEach(x => window_(g, x, b - 236, 28, 60)); [270, 630].forEach(x => window_(g, x, b - 118, 24, 48));
    soft(g, [q => q.arc(450, b - 222, 34, 0, TAU)], ST[2], 3); soft(g, [q => q.arc(450, b - 222, 27, 0, TAU)], P.windowLit, 2.5); fillPath(g, star(450, b - 222, 22, 6, .5), 'rgba(90,70,54,.55)');
    // side towers in front
    tower(g, 160, b, 118, 330, 130, ROOF, { flag: 1, win: [[0, 50, 1.2], [0, 170, 1.1]] });
    tower(g, 742, b, 118, 370, 136, ROOF2, { flag: 3, win: [[0, 54, 1.2], [0, 190, 1.1]] });
    tower(g, 60, b, 74, 180, 84, ROOF2, { win: [[0, 44]] }); tower(g, 846, b, 74, 200, 88, ROOF, { win: [[0, 48]] });
    [[110, 90, 22], [210, 60, 16], [330, 60, 14], [560, 64, 14], [690, 66, 18], [800, 80, 22]].forEach(([x, rx, ry]) => { fillPath(g, q => q.ellipse(x, h, rx, ry + 12, 0, Math.PI, 0), P.snowMid); fillPath(g, q => q.ellipse(x + rx * .2, h, rx * .76, ry + 7, 0, Math.PI, 0), P.snow); });
  });
  S.gateTexture = () => makeTexture(150, 180, g => {                                       // the open gate in the middle of the castle
    const arch = (a, t) => q => { q.moveTo(75 - a, 176); q.lineTo(75 - a, t + a); q.quadraticCurveTo(75 - a, t + a * .3, 75, t); q.quadraticCurveTo(75 + a, t + a * .3, 75 + a, t + a); q.lineTo(75 + a, 176); q.closePath(); };
    shaded(g, arch(66, 6), ST[1], '#d2dce4', ST[0], 9, 141);
    const lg = g.createLinearGradient(0, 40, 0, 176); lg.addColorStop(0, '#e9b978'); lg.addColorStop(1, '#f6dca6'); soft(g, [arch(48, 28)], P.windowLit, 3); g.save(); g.beginPath(); arch(48, 28)(g); g.clip(); g.fillStyle = lg; g.fillRect(0, 0, 150, 180);
    [[20, 46], [130, 104]].forEach(([x0, x1], i) => shaded(g, q => q.rect(i ? 104 : 20, 20, 26, 160), P.wood, P.woodLit, P.woodShade, x0, x1)); g.restore();
    soft(g, [star(75, 20, 12)], P.gold, 2.2);
  });
  S.doorTexture = () => makeTexture(170, 230, g => {                                        // the way out of the hall: evening and snow behind the arch
    const arch = (a, t) => q => { q.moveTo(85 - a, 224); q.lineTo(85 - a, t + a); q.quadraticCurveTo(85 - a, t + a * .3, 85, t); q.quadraticCurveTo(85 + a, t + a * .3, 85 + a, t + a); q.lineTo(85 + a, 224); q.closePath(); };
    shaded(g, arch(80, 6), ST[1], '#d2dce4', ST[0], 5, 165); soft(g, [arch(58, 34)], '#5c6494', 3); g.save(); g.beginPath(); arch(58, 34)(g); g.clip();
    const s = g.createLinearGradient(0, 34, 0, 190); s.addColorStop(0, '#3a4973'); s.addColorStop(1, '#dcbfb6'); g.fillStyle = s; g.fillRect(0, 0, 170, 230);
    [[60, 78], [104, 66], [88, 100], [118, 104], [48, 118]].forEach(([x, y]) => fillPath(g, q => q.arc(x, y, 1.6, 0, TAU), 'rgba(250,240,220,.85)'));
    fillPath(g, q => q.ellipse(50, 226, 74, 56, 0, 0, TAU), '#c3cbe0'); fillPath(g, q => q.ellipse(120, 232, 80, 44, 0, 0, TAU), P.snowMid); g.restore(); soft(g, [star(85, 21, 11)], P.gold, 2.2);
  });
  S.crystalTexture = () => makeTexture(170, 140, g => {
    const c = (pts, a) => shaded(g, G.art.poly(pts), a[0], a[1], a[2], Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0]))), B = ['#a9cad8', '#dfeef2', '#7a9fb4'], V = ['#b2aacb', '#dcd6e8', '#837aa2'];
    c([[18, 134], [10, 84], [26, 60], [44, 82], [48, 134]], V); c([[120, 134], [122, 70], [142, 44], [160, 74], [152, 134]], V); c([[78, 134], [84, 50], [106, 26], [124, 56], [124, 134]], B); c([[38, 134], [40, 40], [62, 8], [84, 42], [86, 134]], B);
    [[40, 26], [120, 32], [84, 40]].forEach(([x, rx]) => fillPath(g, q => q.ellipse(x, 139, rx + 14, 10, 0, Math.PI, 0), P.snow));
  });
  S.barrelTexture = () => makeTexture(110, 100, g => {
    shaded(g, q => { q.moveTo(18, 16); q.quadraticCurveTo(4, 54, 18, 94); q.lineTo(92, 94); q.quadraticCurveTo(106, 54, 92, 16); q.closePath(); }, P.wood, P.woodLit, P.woodShade, 10, 100);
    g.strokeStyle = 'rgba(60,40,28,.35)'; g.lineWidth = 2; [36, 55, 74].forEach(x => { g.beginPath(); g.moveTo(x, 18); g.quadraticCurveTo(x + (x - 55) * .28, 55, x, 93); g.stroke(); });
    [30, 74].forEach(y => soft(g, [q => q.roundRect(8, y, 94, 7, 3)], '#7c8a96', 2)); soft(g, [q => q.ellipse(55, 16, 38, 9, 0, 0, TAU)], P.waterMid, 3); fillPath(g, q => q.ellipse(60, 14, 22, 3.5, 0, 0, TAU), 'rgba(220,238,244,.5)');
  });
  S.snowballTexture = () => makeTexture(44, 44, g => { shaded(g, q => q.arc(22, 22, 18, 0, TAU), P.snowMid, P.snow, P.snowShade, 4, 40); });
  S.starTexture = () => makeTexture(28, 28, g => { const a = g.createRadialGradient(14, 14, 0, 14, 14, 14); a.addColorStop(0, 'rgba(246,222,164,.8)'); a.addColorStop(1, 'rgba(246,222,164,0)'); g.fillStyle = a; g.fillRect(0, 0, 28, 28); fillPath(g, star(14, 14, 10, 4, .3), '#f6e6bd'); });
  S.glowTexture = () => makeTexture(200, 200, g => { const r = g.createRadialGradient(100, 100, 0, 100, 100, 100); r.addColorStop(0, 'rgba(255,255,255,.6)'); r.addColorStop(.5, 'rgba(255,255,255,.2)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 200, 200); });

  // ---------- broom and golden ball ----------
  S.drawBroom = g => {                                                                      // 190 x 44, the brush on the left
    shaded(g, q => { q.moveTo(58, 19); q.quadraticCurveTo(120, 13, 184, 17); q.quadraticCurveTo(189, 21, 184, 25); q.quadraticCurveTo(120, 23, 58, 27); q.closePath(); }, P.wood, P.woodLit, P.woodShade, 58, 186);
    shaded(g, q => { q.moveTo(66, 15); q.quadraticCurveTo(36, 2, 6, 7); q.lineTo(12, 14); q.lineTo(3, 18); q.lineTo(11, 23); q.lineTo(2, 28); q.lineTo(11, 32); q.lineTo(6, 39); q.quadraticCurveTo(36, 42, 66, 31); q.closePath(); }, '#7fa6b8', '#a9c8d4', '#547b8f', 4, 66);
    g.strokeStyle = 'rgba(50,80,100,.4)'; g.lineWidth = 1.6; [[12, 14], [16, 22], [12, 32]].forEach(([x, y]) => { g.beginPath(); g.moveTo(60, 23); g.quadraticCurveTo(36, y, x, y); g.stroke(); });
    soft(g, [q => q.roundRect(56, 13, 13, 20, 5)], P.gold, 2.4); soft(g, [star(178, 21, 9)], P.gold, 2);
  };
  S.broomTexture = () => makeTexture(190, 44, S.drawBroom);
  S.rackTexture = () => makeTexture(220, 130, g => {                                         // broom stand: two forked posts and a board
    [44, 176].forEach(x => { shaded(g, q => { q.moveTo(x - 7, 126); q.lineTo(x - 7, 58); q.lineTo(x - 17, 38); q.lineTo(x - 9, 34); q.lineTo(x, 50); q.lineTo(x + 9, 34); q.lineTo(x + 17, 38); q.lineTo(x + 7, 58); q.lineTo(x + 7, 126); q.closePath(); }, P.wood, P.woodLit, P.woodShade, x - 12, x + 12); fillPath(g, q => q.ellipse(x, 130, 28, 11, 0, Math.PI, 0), P.snow); });
    shaded(g, q => q.roundRect(38, 70, 144, 32, 6), P.wood, P.woodLit, P.woodShade, 38, 182); g.fillStyle = P.cream; g.font = '24px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px'; fitText(g, 'BESEN', 110, 87, 120);
  });
  S.ballTexture = () => K.pair(64, 64, (g, c) => {                                            // Flitz: a cheeky golden ball with a star curl
    soft(g, [star(40, 9, 8)], P.gold, 2);
    K.body(g, q => q.arc(32, 36, 23, 0, TAU), ['#e3b461', '#f5dc9e', '#b07f35'], 12, 16, 52, 60, 3);
    K.eye(g, 25, 33, 5.2, c); K.eye(g, 41, 33, 5, c); K.cheek(g, 18, 42, 4, 2.6); K.cheek(g, 47, 42, 4, 2.6); K.grin(g, 33, 45, 6, 1.8);
  });
  S.wingTexture = () => makeTexture(60, 56, g => {                                            // a butterfly-like wing, pivot at the left edge
    shaded(g, q => { q.moveTo(2, 34); q.bezierCurveTo(8, 6, 44, -4, 57, 10); q.bezierCurveTo(60, 26, 44, 34, 30, 35); q.bezierCurveTo(44, 38, 42, 54, 28, 53); q.bezierCurveTo(14, 52, 6, 44, 2, 34); q.closePath(); }, '#c5dfd6', '#eef4ea', '#93b9ae', 2, 58);
    g.fillStyle = 'rgba(232,182,109,.75)'; [[44, 15, 4.5], [32, 20, 3], [30, 45, 3.4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
  });

  // ---------- the hall ----------
  S.none = () => {};
  S.hallSky = (g, w, h) => { g.fillStyle = '#4f6078'; g.fillRect(0, 0, w, h); };
  S.hallWall = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#5a6c86'], [.6, '#7488a0'], [1, '#8b9db2']]); g.fillRect(0, 0, w, h);
    const r = rng(33), bh = 36;
    for (let y = 0, k = 0; y < h; y += bh, k++) for (let i = 0; i < 12; i++) { const x = i * 100 + (k % 2) * 50; wrap(w, o => { g.fillStyle = r() > .5 ? 'rgba(220,230,238,.05)' : 'rgba(40,54,74,.06)'; g.fillRect(o + x + 2, y + 2, 96, bh - 4); g.strokeStyle = 'rgba(48,62,84,.24)'; g.lineWidth = 1.6; g.strokeRect(o + x, y, 100, bh); }); }
    [150, 450, 750, 1050].forEach((x, i) => {                                                 // tall windows with the evening sky
      const f = (a, t, b) => q => { q.moveTo(x - a, b); q.lineTo(x - a, t + a); q.quadraticCurveTo(x - a, t + a * .25, x, t); q.quadraticCurveTo(x + a, t + a * .25, x + a, t + a); q.lineTo(x + a, b); q.closePath(); };
      shaded(g, f(62, 24, 262), ST[1], '#ccd7e0', ST[0], x - 62, x + 62); soft(g, [f(48, 42, 254)], '#5c6494', 3);
      g.save(); g.beginPath(); f(48, 42, 254)(g); g.clip(); const s = g.createLinearGradient(0, 42, 0, 254); s.addColorStop(0, '#3a4973'); s.addColorStop(.6, '#8f86ad'); s.addColorStop(1, '#dcbfb6'); g.fillStyle = s; g.fillRect(x - 60, 30, 120, 230);
      for (let k = 0; k < 9; k++) fillPath(g, q => q.arc(x - 42 + r() * 84, 60 + r() * 90, 1 + r() * 1.4, 0, TAU), 'rgba(250,240,220,.8)');
      fillPath(g, q => { q.moveTo(x - 60, 262); q.lineTo(x - 60, 220 - i % 2 * 10); q.lineTo(x - 20, 196 + i * 4); q.lineTo(x + 14, 222); q.lineTo(x + 40, 206); q.lineTo(x + 60, 224); q.lineTo(x + 60, 262); q.closePath(); }, '#aab2d0'); g.restore();
      g.strokeStyle = ST[2]; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 44); g.lineTo(x, 254); [116, 186].forEach(y => { g.moveTo(x - 48, y); g.lineTo(x + 48, y); }); g.stroke();
      soft(g, [q => q.roundRect(x - 70, 256, 140, 12, 4)], ST[1], 2.5);
    });
    [300, 600, 900, 1200].forEach((X, i) => [X, X - w].forEach(x => {                         // a banner for every house
      const c = S.HOUSES[i + 1].col; soft(g, [q => q.roundRect(x - 42, 34, 84, 8, 4)], P.wood, 2.5);
      shaded(g, q => { q.moveTo(x - 34, 42); q.lineTo(x + 34, 42); q.lineTo(x + 34, 196); q.lineTo(x, 224); q.lineTo(x - 34, 196); q.closePath(); }, c[0], c[1], c[2], x - 34, x + 34);
      g.strokeStyle = 'rgba(241,232,211,.6)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 27, 44); g.lineTo(x - 27, 192); g.lineTo(x, 214); g.lineTo(x + 27, 192); g.lineTo(x + 27, 44); g.stroke(); emblem(g, i + 1, x, 118, 21);
    }));
    g.fillStyle = 'rgba(48,62,84,.3)'; g.fillRect(0, h - 26, w, 26); g.fillStyle = 'rgba(220,230,238,.2)'; g.fillRect(0, h - 29, w, 3);
  };
  S.hallFloor = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#a7b4c2'], [1, '#76879b']]); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,76,98,.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 56); g.lineTo(w, 56); g.stroke(); for (let x = 0; x < w; x += 120) { g.beginPath(); g.moveTo(x + 60, 0); g.lineTo(x + 46, 56); g.moveTo(x, 56); g.lineTo(x - 22, h); g.stroke(); }
    wrap(w, o => { g.beginPath(); g.moveTo(o, 56); g.lineTo(o - 22, h); g.stroke(); });
  };
  S.pedestalTexture = () => makeTexture(150, 120, g => {
    shaded(g, q => { q.moveTo(36, 34); q.lineTo(114, 34); q.lineTo(108, 108); q.lineTo(42, 108); q.closePath(); }, ...ST, 36, 114); soft(g, [q => q.roundRect(22, 104, 106, 14, 4), q => q.roundRect(28, 24, 94, 13, 4)], ST[1], 2.5);
    shaded(g, q => q.roundRect(32, 9, 86, 18, 9), ...ROOF2, 32, 118); [32, 118].forEach(x => soft(g, [q => q.arc(x, 18, 4.5, 0, TAU)], P.gold, 2)); emblem(g, 3, 75, 72, 18);
  });
  // Zwirbel, the talking hat: soft night-blue felt, the tip curled like a snail, a star on it and a gold ribbon
  S.hatTexture = () => K.pair(150, 140, (g, c) => {
    const B = ['#4f6494', '#7b90bd', '#364a74'];
    K.body(g, q => { q.moveTo(30, 116); q.bezierCurveTo(34, 70, 48, 30, 84, 20); q.bezierCurveTo(112, 14, 134, 26, 132, 44); q.bezierCurveTo(130, 58, 110, 58, 110, 46); q.bezierCurveTo(100, 50, 112, 82, 120, 116); q.closePath(); }, B, 34, 20, 122, 116);
    g.strokeStyle = 'rgba(40,54,88,.4)'; g.lineWidth = 2; [[64, 40, 78, 46, 92, 38], [50, 62, 60, 68, 72, 66]].forEach(([a, b, x, y, d, e]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(x, y, d, e); g.stroke(); });
    soft(g, [star(118, 56, 11)], P.gold, 2.2);
    K.body(g, q => q.ellipse(75, 119, 66, 15, 0, 0, TAU), B, 10, 104, 140, 134); K.flat(g, q => { q.moveTo(31, 108); q.quadraticCurveTo(75, 122, 119, 108); q.lineTo(117, 98); q.quadraticCurveTo(75, 111, 33, 98); q.closePath(); }, P.gold, 2.5);
    K.eye(g, 62, 74, 8, c); K.eye(g, 90, 74, 7.6, c); K.cheek(g, 50, 87); K.cheek(g, 103, 87); K.grin(g, 77, 92, 8, 2.2);
  });
  S.shelfTexture = () => makeTexture(230, 210, g => {
    shaded(g, q => q.roundRect(6, 8, 218, 198, 6), P.wood, P.woodLit, P.woodShade, 6, 224); const r = rng(14), C = ['#b9705f', '#6f93a8', '#c9a35b', '#8f86a8', '#8f9f7a'];
    [20, 82, 144].forEach(y => { fillPath(g, q => q.rect(18, y, 194, 50), '#4d3a2d'); for (let x = 22; x < 200;) { const w = 9 + r() * 9, h = 30 + r() * 15; if (r() > .14) { const X = x; soft(g, [q => q.roundRect(X, y + 50 - h, w, h, 2)], C[(r() * 5) | 0], 2); g.fillStyle = 'rgba(241,232,211,.55)'; g.fillRect(X + 2, y + 50 - h * .7, w - 4, 2.5); } x += w + 1; } soft(g, [q => q.rect(14, y + 50, 202, 7)], P.woodLit, 2.2); });
  });
  S.bookTexture = i => makeTexture(46, 34, g => { const c = S.HOUSES[1 + i % 4].col; soft(g, [q => { q.moveTo(4, 8); q.quadraticCurveTo(14, 3, 23, 9); q.quadraticCurveTo(32, 3, 42, 8); q.lineTo(42, 28); q.quadraticCurveTo(32, 24, 23, 30); q.quadraticCurveTo(14, 24, 4, 28); q.closePath(); }], c[0], 4); fillPath(g, q => { q.moveTo(7, 7); q.quadraticCurveTo(15, 4, 22, 9); q.lineTo(22, 26); q.quadraticCurveTo(15, 21, 7, 24); q.closePath(); q.moveTo(39, 7); q.quadraticCurveTo(31, 4, 24, 9); q.lineTo(24, 26); q.quadraticCurveTo(31, 21, 39, 24); q.closePath(); }, P.cream); g.fillStyle = 'rgba(90,70,54,.45)'; [11, 15, 19].forEach(y => { g.fillRect(10, y, 9, 1.4); g.fillRect(27, y, 9, 1.4); }); });
  // the wand shop: Zottel, a friendly snow yeti, behind the counter
  S.yetiTexture = () => K.pair(150, 150, (g, c) => {
    const F = ['#cbdce6', '#edf4f7', '#94afc0'], fur = (cx, cy, rx, ry, n) => q => { for (let i = 0; i <= n * 2; i++) { const a = i * Math.PI / n, d = i % 2 ? .93 : 1.05; q[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d); } q.closePath(); };
    K.body(g, fur(75, 126, 56, 40, 22), F, 20, 90, 130, 160); K.body(g, fur(75, 60, 46, 44, 24), F, 30, 16, 120, 104);
    [[-1, 54], [1, 96]].forEach(([s, x]) => K.body(g, q => { q.moveTo(x - 7, 24); q.quadraticCurveTo(x + s * 4, 14, x + s * 10, 6); q.quadraticCurveTo(x + s * 16, 18, x + 8, 26); q.closePath(); }, ['#a9886a', '#c9ab8c', '#7a5f48'], x - 10, 6, x + 12, 26, 2.4));
    K.flat(g, q => { q.ellipse(75, 66, 31, 27, 0, 0, TAU); }, '#8fa9bd', 0); K.flat(g, q => q.ellipse(75, 77, 17, 12, 0, 0, TAU), '#b9cdd9', 0);
    K.nose(g, 75, 70, 6, 4.4); K.smile(g, 75, 78, 8); K.eye(g, 60, 58, 7.6, c); K.eye(g, 90, 58, 7.3, c); K.cheek(g, 51, 73); K.cheek(g, 99, 73);
    K.scarf(g, 98, 32, 118, 10, '#776d98', '#544c74');
  });
  S.wandShopTexture = () => makeTexture(260, 200, g => {
    [12, 238].forEach(a => shaded(g, q => q.roundRect(a, 46, 10, 148, 3), P.wood, P.woodLit, P.woodShade, a, a + 10));
    shaded(g, q => q.roundRect(6, 122, 248, 72, 6), P.wood, P.woodLit, P.woodShade, 6, 254); soft(g, [q => q.roundRect(2, 115, 256, 12, 5)], P.woodLit, 2.5);
    [[40, 0], [54, 1], [68, 2], [206, 3], [220, 0]].forEach(([x, i]) => { const c = S.HOUSES[i + 1].col[0]; g.save(); g.translate(x, 116); g.rotate((x % 3 - 1) * .1); soft(g, [q => q.roundRect(-2, -34, 4, 34, 2)], P.woodShade, 1.8); soft(g, [star(0, -38, 7)], i % 2 ? c : P.gold, 1.8); g.restore(); }); [54, 213].forEach(x => soft(g, [q => q.roundRect(x - 24, 98, 48, 20, 5)], '#7c8a96', 2.4));
    soft(g, [q => q.roundRect(32, 140, 196, 36, 6)], '#2f3a40', 2.5); g.fillStyle = P.cream; g.font = '24px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '2px'; fitText(g, 'ZOTTELS ZAUBERLADEN', 130, 159, 178);
    for (let i = 0; i < 8; i++) { const x = 6 + i * 31; soft(g, [q => { q.moveTo(x, 10); q.lineTo(x + 31, 10); q.lineTo(x + 31, 32); q.arc(x + 15.5, 32, 15.5, 0, Math.PI); q.closePath(); }], i % 2 ? P.cream : ROOF2[0], 2.5); }
    soft(g, [q => q.roundRect(0, 2, 260, 13, 6)], P.woodLit, 2.5);
  });
  // Kessi, the little dragon who keeps the cauldron warm
  S.dragonTexture = () => K.pair(150, 150, (g, c) => {
    const F = ['#8fb59b', '#bcd6be', '#5f8a73'], V = ['#a79fc0', '#cfc9de', '#766d95'];
    K.body(g, q => { q.moveTo(96, 134); q.quadraticCurveTo(140, 140, 142, 108); q.lineTo(148, 96); q.lineTo(132, 98); q.quadraticCurveTo(128, 120, 98, 114); q.closePath(); }, F, 96, 96, 146, 140);
    K.body(g, q => { q.moveTo(98, 92); q.quadraticCurveTo(116, 58, 140, 62); q.quadraticCurveTo(132, 72, 134, 82); q.quadraticCurveTo(122, 80, 118, 92); q.quadraticCurveTo(110, 90, 100, 104); q.closePath(); }, V, 98, 60, 140, 104, 2.5);
    K.body(g, q => q.ellipse(74, 112, 34, 34, 0, 0, TAU), F, 40, 78, 108, 146); K.flat(g, q => q.ellipse(66, 116, 21, 26, 0, 0, TAU), '#ece3c8', 0);
    [[54, 143], [90, 143]].forEach(([x, y]) => K.body(g, q => q.ellipse(x, y, 13, 6, 0, 0, TAU), F, x - 13, y - 6, x + 13, y + 6, 2.4));
    [[78, 12], [92, 22], [102, 38]].forEach(([x, y]) => K.body(g, q => { q.moveTo(x - 9, y + 10); q.lineTo(x + 5, y - 7); q.lineTo(x + 9, y + 14); q.closePath(); }, V, x - 9, y - 7, x + 9, y + 14, 2.2));
    K.body(g, q => { q.moveTo(70, 18); q.bezierCurveTo(104, 16, 112, 48, 104, 68); q.bezierCurveTo(96, 88, 44, 90, 28, 76); q.bezierCurveTo(16, 64, 30, 52, 40, 48); q.bezierCurveTo(42, 30, 52, 18, 70, 18); q.closePath(); }, F, 26, 18, 108, 88);
    [[33, 60], [43, 59]].forEach(([x, y]) => fillPath(g, q => q.ellipse(x, y, 2, 1.5, 0, 0, TAU), '#4a6b59')); K.eye(g, 57, 46, 7.4, c); K.eye(g, 83, 46, 7.6, c); K.cheek(g, 56, 64); K.cheek(g, 94, 62); K.grin(g, 48, 73, 9, 2);
    K.scarf(g, 80, 44, 104, 9, P.coral, '#96594c');
  });
  S.cauldronTexture = () => makeTexture(190, 170, g => {
    const f = g.createRadialGradient(95, 150, 4, 95, 150, 70); f.addColorStop(0, 'rgba(255,196,110,.6)'); f.addColorStop(1, 'rgba(255,196,110,0)'); g.fillStyle = f; g.fillRect(10, 90, 170, 80);
    [[60, 162, .12], [128, 162, -.12]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); shaded(g, q => q.roundRect(-40, -6, 80, 12, 6), P.wood, P.woodLit, P.woodShade, -40, 40); g.restore(); });
    [[74, 1], [95, 1.35], [117, 1]].forEach(([x, s]) => { fillPath(g, q => { q.moveTo(x - 11 * s, 158); q.quadraticCurveTo(x - 12 * s, 144, x, 158 - 32 * s); q.quadraticCurveTo(x + 13 * s, 144, x + 11 * s, 158); q.closePath(); }, '#d98a55'); fillPath(g, q => { q.moveTo(x - 6 * s, 158); q.quadraticCurveTo(x - 6 * s, 150, x, 158 - 18 * s); q.quadraticCurveTo(x + 7 * s, 150, x + 6 * s, 158); q.closePath(); }, '#f2c27a'); });
    [48, 142].forEach(x => soft(g, [q => q.roundRect(x - 5, 118, 10, 46, 4)], '#3b4756', 2.5));
    shaded(g, q => { q.moveTo(28, 42); q.bezierCurveTo(4, 90, 34, 138, 95, 138); q.bezierCurveTo(156, 138, 186, 90, 162, 42); q.closePath(); }, '#4d5a6a', '#75869a', '#323d4b', 14, 176); soft(g, [q => q.ellipse(95, 40, 76, 17, 0, 0, TAU)], '#66768a', 3); soft(g, [star(95, 90, 16)], P.gold, 2.2);
  });
  S.brewTexture = () => makeTexture(132, 26, g => { fillPath(g, q => q.ellipse(66, 13, 62, 11, 0, 0, TAU), '#d9d9d9'); fillPath(g, q => q.ellipse(76, 10, 34, 4, 0, 0, TAU), 'rgba(255,255,255,.7)'); [[30, 12, 6], [94, 15, 7], [58, 16, 4]].forEach(([x, y, r]) => { g.strokeStyle = 'rgba(120,120,130,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }); });
  // ingredients for the potions (window)
  const ING = {
    dust: g => { soft(g, [q => { q.moveTo(16, 56); q.quadraticCurveTo(6, 32, 24, 24); q.lineTo(40, 24); q.quadraticCurveTo(58, 32, 48, 56); q.closePath(); }], '#7f8fb8', 2.5); soft(g, [q => q.roundRect(20, 18, 24, 9, 4)], P.gold, 2); [[32, 40, 9], [14, 12, 5], [50, 10, 6]].forEach(([x, y, r]) => soft(g, [star(x, y, r)], P.gold, 1.6)); },
    berry: g => { [[22, 38], [42, 38], [32, 24]].forEach(([x, y]) => shaded(g, q => q.arc(x, y, 12, 0, TAU), '#dce6ec', '#f1f5f6', '#9fb8c8', x - 12, x + 12)); soft(g, [q => q.ellipse(26, 10, 11, 5, .4, 0, TAU), q => q.ellipse(42, 10, 10, 5, -.4, 0, TAU)], '#7fae93', 2); },
    drop: g => { shaded(g, q => { q.moveTo(32, 5); q.quadraticCurveTo(54, 32, 50, 44); q.arc(32, 42, 18, .1, Math.PI - .1); q.quadraticCurveTo(10, 32, 32, 5); q.closePath(); }, '#8f86a8', '#c9c2dc', '#675f82', 12, 52); emblem(g, 4, 32, 42, 11); },
    moss: g => { ['#c98b7b', '#d9b673', '#7fae93', '#7fb0c4', '#8f86a8'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); g.moveTo(32 + (i - 2) * 3, 56); g.quadraticCurveTo(32 + (i - 2) * 9, 34, 32 + (i - 2) * 12, 16 + Math.abs(i - 2) * 6); g.stroke(); soft(g, [q => q.arc(32 + (i - 2) * 12, 14 + Math.abs(i - 2) * 6, 5, 0, TAU)], c, 1.8); }); },
  };
  S.ingredientTexture = k => makeTexture(64, 60, ING[k]);
  // things the penguin wears: wand, neckerchief of a house (used by art-items.js via G.art.itemTexture)
  S.drawWand = g => { soft(g, [q => { q.moveTo(12.4, 60); q.lineTo(11.6, 18); q.lineTo(14.4, 18); q.lineTo(15.6, 60); q.closePath(); }], P.woodLit, 2.2); soft(g, [q => q.roundRect(11, 46, 6, 9, 2)], P.gold, 1.8); soft(g, [star(13, 13, 11)], P.gold, 2.4); };
  S.drawKerchief = (g, i) => { const c = S.HOUSES[i].col; shaded(g, q => { q.moveTo(6, 8); q.quadraticCurveTo(48, 20, 90, 8); q.quadraticCurveTo(80, 30, 58, 45); q.quadraticCurveTo(28, 34, 6, 8); q.closePath(); }, c[0], c[1], c[2], 6, 90); emblem(g, i, 56, 28, 9); };
  G.art.magic = S;
})(window.G);
