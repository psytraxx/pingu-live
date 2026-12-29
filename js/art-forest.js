// art-forest.js — the northern forest (an outing spot): misty spruce and pine woods, snow, moss, rocks, stumps, a few calm animals.
// Same soft chalky look as the ice world; layers must tile seamlessly (wrap), colours stay muted blue-green.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, gradient, fillPath, rng, makeTexture, shaded, soft, INK } = G.art; const INK_ = INK;
  const TAU = Math.PI * 2;
  const wrap = (W, fn) => [-W, 0, W].forEach(o => fn(o));
  const F = {};
  F.sky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, '#7d9fb3'], [.4, '#b5cdd0'], [.8, '#dde8e2'], [1, '#eef1e6']]); g.fillRect(0, 0, w, h); };
  F.sun = (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); [[0, 'rgba(255,248,222,.95)'], [.12, 'rgba(255,243,205,.8)'], [.3, 'rgba(250,236,190,.25)'], [1, 'rgba(250,236,190,0)']].forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, w, h); };
  F.clouds = (g, w, h) => {                 // long, low mist banks
    const r = rng(41);
    for (let i = 0; i < 5; i++) { const x = (i + r() * .6) * w / 5, y = 60 + r() * 140; wrap(w, o => { for (let k = 0; k < 4; k++) fillPath(g, q => q.ellipse(o + x + k * 40 - 60, y + (r() - .5) * 8, 70 + r() * 40, 12 + r() * 7, 0, 0, TAU), 'rgba(246,250,246,.55)'); }); }
  };
  // a row of spruce silhouettes along a ridge
  function ridge(g, w, h, seed, base, ht, col, fog) {
    const r = rng(seed);
    fillPath(g, q => q.rect(-10, h - base, w + 20, base + 20), col);
    for (let i = 0; i < w / 18; i++) { const x = i * 18 + r() * 8, th = ht * (.5 + r() * .7), tw = 12 + r() * 8; wrap(w, o => fillPath(g, q => { q.moveTo(o + x - tw, h - base + 2); q.lineTo(o + x, h - base - th); q.lineTo(o + x + tw, h - base + 2); q.closePath(); }, col)); }
    g.fillStyle = gradient(g, h, [[0, 'rgba(235,243,240,' + fog + ')'], [1, 'rgba(235,243,240,0)']]); g.fillRect(0, 0, w, h);
  }
  F.mountains = (g, w, h) => { ridge(g, w, h, 5, 60, 90, '#a9bfc3', .0); ridge(g, w, h, 9, 36, 70, '#93adb1', .0); };
  F.hills = (g, w, h) => { ridge(g, w, h, 14, 120, 150, '#7b9a98', .35); };
  F.trees = (g, w, h) => {
    const r = rng(77);
    fillPath(g, q => q.rect(-10, h - 40, w + 20, 60), '#58807a');
    for (let i = 0; i < 9; i++) {
      const x = (i + .2 + r() * .6) * w / 9, ht = 150 + r() * 90, tw = 36 + r() * 16;
      wrap(w, o => { for (let k = 0; k < 4; k++) { const by = h - 30 - k * ht * .2, ww = tw * (1 - k * .2), th = ht * .34; fillPath(g, q => { q.moveTo(o + x - ww, by); q.lineTo(o + x, by - th); q.lineTo(o + x + ww, by); q.closePath(); }, k % 2 ? '#4f766f' : '#46695f'); fillPath(g, q => { q.moveTo(o + x - ww * .35, by - th * .62); q.lineTo(o + x, by - th); q.lineTo(o + x + ww * .35, by - th * .62); q.quadraticCurveTo(o + x, by - th * .5, o + x - ww * .35, by - th * .62); }, 'rgba(246,250,248,.85)'); } });
    }
    g.fillStyle = gradient(g, h, [[0, 'rgba(235,243,240,.3)'], [1, 'rgba(235,243,240,0)']]); g.fillRect(0, 0, w, h);
  };
  F.ground = (g, w, h) => {                 // snow with mossy patches, needles and little stones
    const r = rng(53);
    g.fillStyle = gradient(g, h, [[0, '#eef3f0'], [.4, '#dde7e4'], [1, '#bccdca']]); g.fillRect(0, 6, w, h);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 6, w, 3);
    for (let i = 0; i < 12; i++) { const x = r() * w, y = 24 + r() * (h - 40), rx = 24 + r() * 40; wrap(w, o => fillPath(g, q => q.ellipse(o + x, y, rx, 5 + r() * 4, 0, 0, TAU), r() > .4 ? 'rgba(128,160,112,.55)' : 'rgba(168,190,150,.5)')); }
    for (let i = 0; i < 26; i++) { const x = r() * w, y = 18 + r() * (h - 30); wrap(w, o => { g.strokeStyle = 'rgba(110,88,64,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(o + x, y); g.lineTo(o + x + 8 + r() * 6, y + (r() - .5) * 4); g.stroke(); }); }
    for (let i = 0; i < 8; i++) { const x = r() * w, y = 30 + r() * (h - 44); wrap(w, o => fillPath(g, q => q.ellipse(o + x, y, 5 + r() * 5, 3 + r() * 2, 0, 0, TAU), '#a3b2b2')); }
  };
  F.front = (g, w, h) => {                  // ferns and snowy grass in front
    const r = rng(88);
    for (let c = 0; c < 7; c++) { const cx = (c + r()) * w / 7; wrap(w, o => { for (let k = 0; k < 7; k++) { const ht = 24 + r() * 44, lean = (r() - .5) * 40; g.strokeStyle = k % 2 ? '#5f8466' : '#476b52'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(o + cx + k * 5, h); g.quadraticCurveTo(o + cx + k * 5 + lean * .3, h - ht * .6, o + cx + k * 5 + lean, h - ht); g.stroke(); } fillPath(g, q => q.ellipse(o + cx + 14, h - 4, 30, 6, 0, 0, TAU), 'rgba(246,250,248,.9)'); }); }
  };

  // ---------- props ----------
  function tiers(g, cx, base, ht, tw, n, c1, c2, c3) {
    for (let k = 0; k < n; k++) {
      const by = base - k * ht * .17, ww = tw * (1 - k * .13), th = ht * (.3 + 0.02 * (n - k));
      shaded(g, q => { q.moveTo(cx - ww, by); q.lineTo(cx, by - th); q.lineTo(cx + ww, by); q.quadraticCurveTo(cx, by + 8, cx - ww, by); q.closePath(); }, c1, c2, c3, cx - ww, cx + ww);
      soft(g, [q => { q.moveTo(cx - ww * .62, by - th * .38); q.lineTo(cx, by - th); q.lineTo(cx + ww * .62, by - th * .38); q.quadraticCurveTo(cx - ww * .1, by - th * .3, cx - ww * .3, by - th * .4); q.quadraticCurveTo(cx - ww * .5, by - th * .26, cx - ww * .62, by - th * .38); q.closePath(); }], '#f4f8f7', 1.6);
    }
  }
  F.spruceTexture = (k = 0) => makeTexture(200, 340, g => {
    g.lineCap = g.lineJoin = 'round';
    shaded(g, q => q.rect(92, 296, 16, 40), P.wood, P.woodLit, P.woodShade, 92, 108);
    tiers(g, 100, 300, 236 - k * 26, 74 - k * 6, 6, '#46695f', '#5f8b7e', '#2f4a44');
  });
  F.pineTexture = () => makeTexture(220, 360, g => {
    g.lineCap = g.lineJoin = 'round';
    shaded(g, q => { q.moveTo(100, 356); q.lineTo(106, 100); q.lineTo(120, 100); q.lineTo(126, 356); q.closePath(); }, '#8a6048', '#b2866a', '#5e3f2e', 100, 126);
    g.strokeStyle = '#6f4c38'; g.lineWidth = 5; [[112, 190, 70, 160], [114, 230, 160, 200], [112, 150, 150, 130]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
    [[110, 90, 62, 40], [64, 150, 44, 28], [158, 130, 40, 26], [150, 196, 34, 22], [70, 164, 34, 22]].forEach(([x, y, rx, ry]) => { shaded(g, q => q.ellipse(x, y, rx, ry, 0, 0, TAU), '#4f7a64', '#6f9c83', '#35574a', x - rx, x + rx); soft(g, [q => q.ellipse(x, y - ry * .62, rx * .7, ry * .3, 0, 0, TAU)], '#f4f8f7', 1.5); });
  });
  F.stumpTexture = () => makeTexture(90, 70, g => {
    shaded(g, q => { q.moveTo(8, 62); q.quadraticCurveTo(6, 30, 14, 22); q.lineTo(76, 22); q.quadraticCurveTo(84, 30, 82, 62); q.closePath(); }, P.wood, P.woodLit, P.woodShade, 6, 84);
    soft(g, [q => q.ellipse(45, 22, 33, 10, 0, 0, TAU)], '#d8b68e', 2); g.strokeStyle = '#a98560'; g.lineWidth = 1.5; [[22, 6], [12, 3.5]].forEach(([a, b]) => { g.beginPath(); g.ellipse(45, 22, a, b, 0, 0, TAU); g.stroke(); });
    soft(g, [q => q.ellipse(45, 14, 30, 6, 0, 0, TAU)], '#f4f8f7', 1.6);
  });
  F.rockTexture = (k = 0) => makeTexture(130, 90, g => {
    shaded(g, q => { q.moveTo(6, 84); q.quadraticCurveTo(4, 40, 36, 24); q.quadraticCurveTo(70, 8, 100, 28); q.quadraticCurveTo(128, 46, 124, 84); q.closePath(); }, '#8d9a9c', '#b3bfc0', '#5f6d70', 4, 126);
    fillPath(g, q => { q.moveTo(20, 40); q.quadraticCurveTo(70, 8, 110, 38); q.quadraticCurveTo(80, 28, 20, 40); }, '#7fa271');
    soft(g, [q => { q.moveTo(34, 24); q.quadraticCurveTo(70, 6, 98, 26); q.quadraticCurveTo(70, 22, 34, 24); }], '#f4f8f7', 1.5);
  });
  F.benchTexture = (snow = true) => makeTexture(150, 80, g => {
    shaded(g, q => q.rect(14, 28, 122, 10), P.wood, P.woodLit, P.woodShade, 14, 136); shaded(g, q => q.rect(10, 8, 130, 8), P.wood, P.woodLit, P.woodShade, 10, 140);
    shaded(g, q => q.rect(24, 36, 10, 38), P.woodShade, P.wood, P.woodShade, 24, 34); shaded(g, q => q.rect(116, 36, 10, 38), P.woodShade, P.wood, P.woodShade, 116, 126);
    shaded(g, q => q.rect(26, 8, 8, 24), P.woodShade, P.wood, P.woodShade, 26, 34); shaded(g, q => q.rect(116, 8, 8, 24), P.woodShade, P.wood, P.woodShade, 116, 124);
    if (snow) soft(g, [q => q.ellipse(75, 27, 52, 5, 0, 0, TAU)], '#f4f8f7', 1.4);
  });
  F.fireTexture = () => makeTexture(90, 80, g => {
    shaded(g, q => q.roundRect ? q.roundRect(8, 62, 74, 12, 6) : q.rect(8, 62, 74, 12), P.woodShade, P.wood, '#3a2a20', 8, 82);
    g.save(); g.translate(45, 66); g.rotate(.5); shaded(g, q => q.rect(-34, -6, 68, 11), P.wood, P.woodLit, P.woodShade, -34, 34); g.restore();
    g.save(); g.translate(45, 66); g.rotate(-.5); shaded(g, q => q.rect(-34, -6, 68, 11), P.wood, P.woodLit, P.woodShade, -34, 34); g.restore();
    soft(g, [q => { q.moveTo(45, 6); q.bezierCurveTo(70, 30, 72, 54, 45, 62); q.bezierCurveTo(18, 54, 20, 30, 45, 6); q.closePath(); }], '#e98b45', 2);
    soft(g, [q => { q.moveTo(45, 26); q.bezierCurveTo(58, 40, 58, 54, 45, 60); q.bezierCurveTo(32, 54, 32, 40, 45, 26); q.closePath(); }], '#f6d06a', 1.6);
  });
  F.glowTexture = () => makeTexture(220, 220, g => { const r = g.createRadialGradient(110, 110, 0, 110, 110, 110); [[0, 'rgba(255,196,110,.5)'], [.5, 'rgba(255,170,90,.18)'], [1, 'rgba(255,170,90,0)']].forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, 220, 220); });
  F.elkTexture = () => makeTexture(190, 190, g => {
    g.lineCap = g.lineJoin = 'round';
    const BR = '#8a674e', LI = '#ad8a6e', DK = '#5f4635';
    [[58, 120], [76, 124], [118, 120], [136, 124]].forEach(([x, y], i) => shaded(g, q => q.rect(x - 4, y, 9, 64), i % 2 ? DK : BR, LI, DK, x - 4, x + 5));
    shaded(g, q => q.ellipse(98, 108, 54, 32, 0, 0, TAU), BR, LI, DK, 44, 152);
    shaded(g, q => { q.moveTo(142, 98); q.quadraticCurveTo(160, 74, 158, 52); q.lineTo(176, 54); q.quadraticCurveTo(170, 90, 150, 122); q.closePath(); }, BR, LI, DK, 142, 176);
    shaded(g, q => q.ellipse(170, 50, 18, 13, -0.25, 0, TAU), BR, LI, DK, 152, 188);
    soft(g, [q => q.ellipse(184, 56, 7, 6, 0, 0, TAU)], '#3f3128', 1.5);
    g.fillStyle = P.eye; g.beginPath(); g.arc(168, 46, 3, 0, TAU); g.fill();
    soft(g, [q => q.ellipse(156, 36, 5, 10, .5, 0, TAU)], BR, 1.8);
    g.strokeStyle = '#cdbfa6'; g.lineWidth = 4; [[162, 38, 150, 8, 136, 4], [162, 38, 168, 6, 176, 2]].forEach(([a, b, c, d, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); });
    g.beginPath(); g.moveTo(150, 22); g.lineTo(144, 4); g.moveTo(158, 20); g.lineTo(160, 0); g.stroke();
    soft(g, [q => q.ellipse(98, 134, 36, 10, 0, 0, TAU)], '#e9dfcb', 1.5);
  });
  F.foxTexture = () => makeTexture(110, 100, g => {
    g.lineCap = g.lineJoin = 'round';
    const OR = '#d9803f', LI = '#ef9d5f', DK = '#a85b2a';
    shaded(g, q => { q.moveTo(14, 90); q.quadraticCurveTo(0, 56, 22, 44); q.quadraticCurveTo(42, 50, 40, 90); q.closePath(); }, OR, LI, DK, 0, 44);
    soft(g, [q => q.ellipse(14, 72, 10, 12, .4, 0, TAU)], '#f4f8f7', 1.6);
    shaded(g, q => q.ellipse(56, 72, 24, 26, 0, 0, TAU), OR, LI, DK, 32, 80);
    soft(g, [q => q.ellipse(62, 78, 12, 16, 0, 0, TAU)], '#f4efe6', 1.6);
    shaded(g, q => q.ellipse(66, 38, 20, 17, 0, 0, TAU), OR, LI, DK, 46, 86);
    soft(g, [q => { q.moveTo(52, 26); q.lineTo(50, 4); q.lineTo(64, 20); q.closePath(); }, q => { q.moveTo(70, 20); q.lineTo(80, 2); q.lineTo(84, 28); q.closePath(); }], OR, 1.8);
    soft(g, [q => { q.moveTo(66, 44); q.lineTo(92, 48); q.lineTo(70, 56); q.closePath(); }], '#f4efe6', 1.6);
    g.fillStyle = '#3f3128'; g.beginPath(); g.arc(92, 48, 2.6, 0, TAU); g.fill();
    g.fillStyle = P.eye; g.beginPath(); g.arc(72, 36, 2.8, 0, TAU); g.fill();
  });

  // ---------- frozen pond ----------
  F.pondTexture = () => makeTexture(560, 110, g => {
    g.lineCap = g.lineJoin = 'round';
    const cx = 280, cy = 66, rng_ = rng(5);
    const ell = (rx, ry, dy = 0) => q => q.ellipse(cx, cy + dy, rx, ry, 0, 0, TAU);
    // snowy bank (thick white rim) and a thin dark edge where the ice meets the bank
    soft(g, [ell(272, 40, 6)], '#eef4f3', 2.5);
    g.fillStyle = 'rgba(150,185,200,.55)'; g.beginPath(); g.ellipse(cx, cy + 3, 252, 33, 0, 0, TAU); g.fill();
    // the ice: deep blue-green in the middle, pale near the edge
    const ice = ell(246, 31);
    g.save(); g.beginPath(); ice(g); g.clip();
    const gr = g.createRadialGradient(cx - 40, cy - 8, 10, cx, cy, 250); [[0, '#7fb8c8'], [.55, '#a9d4de'], [1, '#d8eef2']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 560, 110);
    // frozen reflections of the trees (soft vertical streaks) and snow-white streaks
    for (let i = 0; i < 11; i++) { const x = 60 + i * 44 + rng_() * 14; g.fillStyle = 'rgba(40,90,92,.16)'; g.beginPath(); g.moveTo(x, cy - 24); g.lineTo(x - 7 - rng_() * 8, cy + 8); g.lineTo(x + 7 + rng_() * 8, cy + 8); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; [[90, 58, 190, 52], [250, 72, 380, 66], [420, 58, 480, 62], [130, 78, 220, 82]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, b - 6, c, d); g.stroke(); });
    // cracks
    g.strokeStyle = 'rgba(70,120,140,.55)'; g.lineWidth = 1.6; [[300, 46, 316, 60, 304, 72, 322, 84], [170, 52, 186, 64, 178, 78]].forEach(pts => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[i], pts[i + 1]); g.stroke(); });
    // frozen bubbles
    g.fillStyle = 'rgba(255,255,255,.55)'; [[220, 62, 3], [232, 66, 2], [350, 76, 2.6], [120, 66, 2], [455, 70, 2.4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
    // sheen: a bright arc on the upper left
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, 226, 26, 0, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
    g.restore();
    g.strokeStyle = INK_; g.lineWidth = 2.2; g.beginPath(); ice(g); g.stroke();
    // snow drifts on the bank (front) and little stones
    [[70, 94, 40, 9], [160, 100, 52, 8], [300, 103, 60, 7], [440, 98, 48, 8], [510, 86, 30, 8]].forEach(([x, y, rx, ry]) => soft(g, [q => q.ellipse(x, y, rx, ry, 0, 0, TAU)], '#f7fbfa', 1.8));
    [[44, 70, 16, 11], [524, 66, 14, 10], [100, 38, 12, 8], [470, 40, 13, 9]].forEach(([x, y, rx, ry]) => { shaded(g, q => q.ellipse(x, y, rx, ry, 0, 0, TAU), '#8d9a9c', '#b9c4c4', '#5f6d70', x - rx, x + rx); soft(g, [q => q.ellipse(x, y - ry * .55, rx * .7, ry * .35, 0, 0, TAU)], '#f4f8f7', 1.4); });
    // reeds at both ends
    [[34, 78], [50, 82], [520, 74], [538, 80]].forEach(([x, y], i) => { for (let k = 0; k < 4; k++) { const ht = 30 + ((i + k) % 3) * 8, lean = (k - 1.5) * 5; g.strokeStyle = k % 2 ? '#8e9b62' : '#6e7e4c'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + k * 3, y); g.quadraticCurveTo(x + k * 3 + lean * .5, y - ht * .6, x + k * 3 + lean, y - ht); g.stroke(); g.fillStyle = '#7a5a3e'; g.beginPath(); g.ellipse(x + k * 3 + lean, y - ht - 3, 2.4, 6, lean * .03, 0, TAU); g.fill(); } soft(g, [q => q.ellipse(x + 5, y + 2, 12, 4, 0, 0, TAU)], '#f7fbfa', 1.3); });
  });
  // ---------- the observatory (outside): white tower, blue dome with a slit, telescope ----------
  F.observatoryTexture = () => makeTexture(300, 330, g => {
    g.lineCap = g.lineJoin = 'round';
    shaded(g, q => q.rect(50, 150, 200, 176), '#f1ece0', '#fffaf0', '#cbbfa6', 50, 250);
    g.strokeStyle = 'rgba(120,100,80,.3)'; g.lineWidth = 2; [190, 230, 270].forEach(y => { g.beginPath(); g.moveTo(52, y); g.lineTo(248, y); g.stroke(); });
    const dome = q => { q.moveTo(36, 160); q.bezierCurveTo(36, 40, 264, 40, 264, 160); q.closePath(); };
    shaded(g, dome, '#4f6f95', '#7f9fc4', '#31496b', 36, 264);
    g.save(); g.beginPath(); dome(g); g.clip();
    g.fillStyle = '#16233a'; g.beginPath(); g.moveTo(138, 60); g.lineTo(176, 60); g.lineTo(190, 170); g.lineTo(124, 170); g.closePath(); g.fill();
    g.fillStyle = '#fff6c8'; [[150, 82, 2.4], [166, 100, 1.8], [146, 126, 1.6], [168, 134, 2.2], [156, 152, 1.6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
    g.restore();
    g.strokeStyle = INK_; g.lineWidth = 2.5; g.beginPath(); dome(g); g.stroke();
    shaded(g, q => { q.moveTo(160, 120); q.lineTo(226, 70); q.lineTo(238, 84); q.lineTo(172, 136); q.closePath(); }, '#d8b46a', '#f2d792', '#a07f3c', 160, 240);
    soft(g, [q => q.ellipse(232, 78, 12, 8, -.6, 0, TAU)], '#8aa6c4', 2);
    soft(g, [q => q.roundRect(40, 150, 220, 14, 5)], '#e3dccb', 2.5);
    soft(g, [q => q.roundRect(116, 220, 68, 106, [34, 34, 0, 0])], P.wood, 2.5);
    g.fillStyle = P.gold; g.beginPath(); g.arc(170, 276, 3.4, 0, TAU); g.fill();
    [[70, 236], [204, 236]].forEach(([x, y]) => { soft(g, [q => q.roundRect(x, y, 26, 34, 12)], '#f3d79a', 2); });
    shaded(g, q => q.roundRect(80, 184, 140, 26, 6), P.wood, P.woodLit, P.woodShade, 80, 220);
    g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '17px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '2px'; G.art.fitText(g, 'STERNWARTE', 150, 198, 122);
    soft(g, [q => q.ellipse(150, 326, 120, 5, 0, 0, TAU)], '#f4f8f7', 1.5);
  });
  // ---------- inside the observatory: night paneling, floor, round dome window, telescope ----------
  F.nightSky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, '#101c38'], [1, '#26365e']]); g.fillRect(0, 0, w, h); };
  F.nightGlow = (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(160,190,255,.25)'); r.addColorStop(1, 'rgba(160,190,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); };
  F.obsWall = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#1d2c52'], [1, '#3a4f7e']]); g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(210,180,110,.5)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 150) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = 'rgba(210,180,110,.5)'; g.fillRect(0, h - 90, w, 5); g.fillRect(0, 70, w, 4);
    const r = rng(3); g.fillStyle = 'rgba(255,248,210,.7)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * w, 90 + r() * (h - 200), .8 + r() * 1.4, 0, TAU); g.fill(); }
  };
  F.obsFloor = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#4a3a4c'], [1, '#2f2638']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, 6); g.strokeStyle = 'rgba(210,180,110,.22)'; g.lineWidth = 2;
    for (let x = 0; x < w; x += 120) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 30, h); g.stroke(); }
  };
  F.skyWindowTexture = () => makeTexture(400, 400, g => {
    const c = q => q.arc(200, 200, 180, 0, TAU);
    g.save(); g.beginPath(); c(g); g.clip();
    g.fillStyle = gradient(g, 400, [[0, '#070d22'], [1, '#1b2a55']]); g.fillRect(0, 0, 400, 400);
    const r = rng(11); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,250,220,' + (.5 + r() * .5) + ')'; g.beginPath(); g.arc(r() * 400, r() * 400, .8 + r() * 1.8, 0, TAU); g.fill(); }
    g.fillStyle = '#f6efcf'; g.beginPath(); g.arc(280, 120, 28, 0, TAU); g.fill(); g.fillStyle = '#07102a'; g.beginPath(); g.arc(292, 112, 24, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,245,200,.5)'; g.lineWidth = 1.5; const bd = [[90, 250], [130, 220], [170, 240], [200, 200], [240, 215], [250, 260]]; g.beginPath(); bd.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.fillStyle = '#fff6c8'; bd.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); });
    g.restore();
    g.strokeStyle = '#c9a85c'; g.lineWidth = 14; g.beginPath(); c(g); g.stroke(); g.strokeStyle = INK_; g.lineWidth = 2.5; g.beginPath(); g.arc(200, 200, 187, 0, TAU); g.stroke();
  });
  F.telescopeTexture = () => makeTexture(200, 250, g => {
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = P.woodShade; g.lineWidth = 8; [[100, 130, 56, 244], [100, 130, 144, 244], [100, 130, 100, 244]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
    g.save(); g.translate(100, 124); g.rotate(-.72);
    shaded(g, q => q.roundRect(-20, -100, 40, 150, 8), '#d9d2c0', '#fffaf0', '#a79e86', -20, 20);
    shaded(g, q => q.roundRect(-26, -112, 52, 26, 8), '#c9a85c', '#e8cf8c', '#8d7236', -26, 26);
    soft(g, [q => q.ellipse(0, -111, 21, 6, 0, 0, TAU)], '#8fb4d4', 2);                      // lens
    shaded(g, q => q.roundRect(-9, 48, 18, 16, 3), '#c9a85c', '#e8cf8c', '#8d7236', -9, 9);      // eyepiece
    g.restore();
    soft(g, [q => q.ellipse(100, 130, 16, 16, 0, 0, TAU)], '#c9a85c', 2.5);
  });
  F.ledgeTexture = (len, slope) => makeTexture(len, 46, g => {
    const path = q => { q.moveTo(0, 8); q.lineTo(len, 8); q.lineTo(len, 30); q.quadraticCurveTo(len * .5, 52, 0, 30); q.closePath(); };
    shaded(g, path, '#8a8a84', '#b3b3aa', '#5f605d', 0, len);
    g.save(); g.beginPath(); path(g); g.clip(); g.strokeStyle = 'rgba(60,60,60,.3)'; g.lineWidth = 2; for (let x = 30; x < len; x += 70) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x - 10, 46); g.stroke(); } g.restore();
    fillPath(g, q => { q.moveTo(0, 9); q.lineTo(len, 9); q.lineTo(len, 4); q.quadraticCurveTo(len * .5, -2, 0, 4); q.closePath(); }, '#f4f8f7');
    fillPath(g, q => { q.moveTo(0, 12); for (let x = 0; x <= len; x += 24) q.lineTo(x, 12 + (x / 24 % 2 ? 7 : 2)); q.lineTo(len, 9); q.lineTo(0, 9); q.closePath(); }, '#f4f8f7');
    if (slope) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.moveTo(-1, 12); g.lineTo(len + 1, 12 + len * slope); g.lineTo(len + 1, 80 + len); g.lineTo(-1, 80 + len); g.closePath(); g.fill(); }      // the lowest path starts at the ground: cut off what would lie below it
  });
  F.flagTexture = () => makeTexture(80, 130, g => {
    shaded(g, q => q.rect(10, 6, 7, 122), P.wood, P.woodLit, P.woodShade, 10, 17);
    soft(g, [q => { q.moveTo(17, 10); q.quadraticCurveTo(46, 2, 74, 22); q.quadraticCurveTo(46, 36, 17, 40); q.closePath(); }], P.houseRed, 2.2);
  });

  // ---------- the big wooded mountain (body behind the zigzag path) ----------
  const MT = { W: 1340, H: 1060, hw: y => 620 * (1 - y / 1050) + 40 };
  F.mountainGeom = MT;
  F.mountainBodyTexture = () => makeTexture(MT.W, MT.H, g => {
    const r = rng(61), W = MT.W, H = MT.H, cx = W / 2;
    const edge = (sign) => { const pts = []; for (let y = 0; y <= 1060; y += 60) pts.push([cx + sign * (MT.hw(y) + 22 + (y > 0 ? (r() - .3) * 26 : 0)), H - y]); return pts; };
    const L = edge(-1), R = edge(1);
    const path = q => { q.moveTo(L[0][0] - 20, H + 4); L.forEach(([x, y]) => q.lineTo(x, y)); q.lineTo(cx, 2); R.slice().reverse().forEach(([x, y]) => q.lineTo(x, y)); q.lineTo(R[0][0] + 20, H + 4); q.closePath(); };
    g.save(); g.beginPath(); path(g); g.clip();
    g.fillStyle = gradient(g, H, [[0, '#8f9a9a'], [.5, '#9aa2a4'], [1, '#6f7c86']]); g.fillRect(0, 0, W, H);
    // forest band at the foot
    const fg = gradient(g, H, [[.55, 'rgba(70,110,92,0)'], [.72, 'rgba(70,110,92,.85)'], [1, 'rgba(52,88,76,1)']]); g.fillStyle = fg; g.fillRect(0, 0, W, H);
    // rock strata and cracks
    g.strokeStyle = 'rgba(70,76,84,.35)'; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = r() * W, y = 60 + r() * (H - 300), len = 40 + r() * 120; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (r() - .3) * 36); g.stroke(); }
    // light from the left, shade on the right
    g.fillStyle = gradient(g, W, [[0, 'rgba(255,255,255,.22)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(30,40,60,.32)']]); g.fillRect(0, 0, W, H);
    // spruces on the lower slopes
    for (let i = 0; i < 150; i++) { const y = 20 + r() * 380, x = cx + (r() * 2 - 1) * (MT.hw(y) + 10), ht = 40 + r() * 36, wd = 13 + r() * 6, by = H - y;
      for (let k = 0; k < 3; k++) fillPath(g, q => { const yy = by - k * ht * .26; q.moveTo(x - wd * (1 - k * .25), yy); q.lineTo(x, yy - ht * .45); q.lineTo(x + wd * (1 - k * .25), yy); q.closePath(); }, k % 2 ? '#4b7466' : '#3d6458'); }
    // snow cap with a ragged lower edge
    g.fillStyle = '#f4f8f7'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H - 760); for (let x = W; x >= 0; x -= 40) g.lineTo(x, H - 760 + ((x / 40) % 2 ? 56 : 8) + Math.sin(x * .05) * 30); g.closePath(); g.fill();
    g.fillStyle = gradient(g, W, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(150,175,205,.35)']]); g.fillRect(0, 0, W, H - 700);
    g.restore();
    g.strokeStyle = INK_; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); path(g); g.stroke();
    G.art.fadeFoot(g, W, H, 10);
  });
  // ---------- souvenir stand on the summit: wooden stall, striped awning, a marmot behind the counter ----------
  F.souvenirTexture = () => G.art.critters.pair(260, 230, (g, closed) => {
    g.lineCap = g.lineJoin = 'round';
    [[16, 244]].forEach(([a, b]) => { shaded(g, q => q.roundRect(a, 40, 10, 180, 3), P.wood, P.woodLit, P.woodShade, a, a + 10); shaded(g, q => q.roundRect(b, 40, 10, 180, 3), P.wood, P.woodLit, P.woodShade, b, b + 10); });
    g.save(); g.translate(50, 22); g.scale(.8, .8); G.art.critters.marmot(g, closed); g.restore();
    shaded(g, q => q.roundRect(8, 146, 244, 78, 6), P.wood, P.woodLit, P.woodShade, 8, 252);
    g.strokeStyle = 'rgba(60,40,28,.3)'; g.lineWidth = 2; [172, 198].forEach(y => { g.beginPath(); g.moveTo(12, y); g.lineTo(248, y); g.stroke(); });
    soft(g, [q => q.roundRect(2, 140, 256, 12, 5)], P.woodLit, 2.5);
    const it = G.art.itemTexture;
    [['snowglobe', 30, 100, 40, 46], ['pennant', 120, 100, 44, 50], ['pin', 206, 112, 32, 32]].forEach(([k, x, y, w, h]) => g.drawImage(it(k).image, x, y, w, h));
    soft(g, [q => q.roundRect(64, 160, 132, 28, 6)], '#2f3a40', 2.5);
    g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '19px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '2px'; G.art.fitText(g, 'ANDENKEN', 130, 175, 112);
    const n = 8, sw = 260 / n;
    for (let i = 0; i < n; i++) { const x = i * sw; soft(g, [q => { q.moveTo(x, 6); q.lineTo(x + sw, 6); q.lineTo(x + sw, 36); q.arc(x + sw / 2, 36, sw / 2, 0, Math.PI); q.closePath(); }], i % 2 ? P.cream : P.houseRed, 2.2); }
    soft(g, [q => q.roundRect(-2, 0, 264, 12, 6)], '#f4f8f7', 2.2);
  });
  G.art.forest = F;
})(window.G);
