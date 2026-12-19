// art-forest.js — the northern forest (an outing spot): misty spruce and pine woods, snow, moss, rocks, stumps, a few calm animals.
// Same soft chalky look as the ice world; layers must tile seamlessly (wrap), colours stay muted blue-green.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, gradient, fillPath, rng, makeTexture, shaded, soft } = G.art;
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
  F.benchTexture = () => makeTexture(150, 80, g => {
    shaded(g, q => q.rect(14, 28, 122, 10), P.wood, P.woodLit, P.woodShade, 14, 136); shaded(g, q => q.rect(10, 8, 130, 8), P.wood, P.woodLit, P.woodShade, 10, 140);
    shaded(g, q => q.rect(24, 36, 10, 38), P.woodShade, P.wood, P.woodShade, 24, 34); shaded(g, q => q.rect(116, 36, 10, 38), P.woodShade, P.wood, P.woodShade, 116, 126);
    shaded(g, q => q.rect(26, 8, 8, 24), P.woodShade, P.wood, P.woodShade, 26, 34); shaded(g, q => q.rect(116, 8, 8, 24), P.woodShade, P.wood, P.woodShade, 116, 124);
    soft(g, [q => q.ellipse(75, 27, 52, 5, 0, 0, TAU)], '#f4f8f7', 1.4);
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
  G.art.forest = F;
})(window.G);
