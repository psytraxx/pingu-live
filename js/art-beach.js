// art-beach.js — the South Sea: warm matte sky, turquoise sea, palm groves and sand (same chalky, soft look as the ice world; layers must tile seamlessly).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, gradient, fillPath, rng, makeTexture, shaded, soft } = G.art;
  const TAU = Math.PI * 2;
  const wrap = (W, fn) => [-W, 0, W].forEach(o => fn(o));
  const B = {};
  B.sky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, '#6fa6c2'], [.45, '#a6cfd8'], [.8, '#e9e3c9'], [1, '#f3e6c4']]); g.fillRect(0, 0, w, h); };
  B.sun = (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); [[0, 'rgba(255,250,225,1)'], [.12, 'rgba(255,244,200,1)'], [.14, 'rgba(252,232,175,.7)'], [.4, 'rgba(250,226,170,.25)'], [1, 'rgba(250,226,170,0)']].forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, w, h); };
  B.clouds = (g, w, h) => {
    const r = rng(17);
    for (let i = 0; i < 5; i++) { const x = (i + r() * .6) * w / 5, y = 50 + r() * 120; wrap(w, o => { for (let k = 0; k < 4; k++) fillPath(g, q => q.ellipse(o + x + k * 34 - 50, y + (r() - .5) * 10, 60 + r() * 30, 15 + r() * 8, 0, 0, TAU), 'rgba(255,250,240,.6)'); }); }
  };
  B.mountains = (g, w, h) => {              // far islands, soft blue-green, resting on a pale horizon
    const r = rng(23);
    fillPath(g, q => q.rect(-10, h - 40, w + 20, 60), '#9ccdc9');
    for (let i = 0; i < 5; i++) { const x = (i + .2 + r() * .6) * w / 5, bw = 160 + r() * 140, ht = 40 + r() * 60; wrap(w, o => fillPath(g, q => { q.moveTo(o + x, h - 38); q.quadraticCurveTo(o + x + bw * .3, h - 38 - ht * 1.3, o + x + bw * .55, h - 38 - ht); q.quadraticCurveTo(o + x + bw * .8, h - 38 - ht * .7, o + x + bw, h - 38); q.closePath(); }, gradient(g, h, [[0, '#7fb09f'], [1, '#a9cfc4']]))); }
    g.fillStyle = 'rgba(240,235,215,.35)'; g.fillRect(0, h - 44, w, 8);
  };
  B.hills = (g, w, h) => {                  // turquoise water with soft glints and a white wave line
    const top = h - 90;
    fillPath(g, q => q.rect(-10, top, w + 20, 100), gradient(g, h, [[0, '#7fc4bf'], [.5, '#5fb3b0'], [1, '#3f94a0']]));
    const r = rng(7);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const x = r() * w, y = top + 10 + r() * 66, len = 18 + r() * 34; wrap(w, o => { g.beginPath(); g.moveTo(o + x, y); g.quadraticCurveTo(o + x + len / 2, y - 3, o + x + len, y); g.stroke(); }); }
    fillPath(g, q => q.rect(-10, h - 14, w + 20, 14), 'rgba(250,250,240,.7)');
  };
  B.trees = (g, w, h) => {                  // a grove of palms in the distance
    const r = rng(31), base = h;
    for (let i = 0; i < 7; i++) {
      const x = (i + .2 + r() * .6) * w / 7, ht = 120 + r() * 80, lean = (r() - .5) * 50;
      wrap(w, o => {
        g.strokeStyle = '#6a5340'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(o + x, base); g.quadraticCurveTo(o + x + lean * .3, base - ht * .55, o + x + lean, base - ht); g.stroke();
        for (let k = 0; k < 7; k++) { const a = -Math.PI * (k / 6), len = 52 + r() * 14; fillPath(g, q => { const cx = o + x + lean, cy = base - ht; q.moveTo(cx, cy); q.quadraticCurveTo(cx + Math.cos(a) * len * .6, cy + Math.sin(a) * len * .6 - 18, cx + Math.cos(a) * len, cy + Math.sin(a) * len + 16); q.quadraticCurveTo(cx + Math.cos(a) * len * .6, cy + Math.sin(a) * len * .6 + 2, cx, cy); }, k % 2 ? '#6f9a63' : '#5a8a58'); }
      });
    }
    g.fillStyle = gradient(g, h, [[0, 'rgba(240,235,215,0)'], [1, 'rgba(240,235,215,.25)']]); g.fillRect(0, 0, w, h);
  };
  B.ground = (g, w, h) => {                 // sand with ripples and a few pebbles
    const r = rng(13);
    g.fillStyle = gradient(g, h, [[0, '#f0e1b8'], [.4, '#e8d3a0'], [1, '#cdb581']]); g.fillRect(0, 6, w, h);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 6, w, 3);
    for (let i = 0; i < 16; i++) { const x = r() * w, y = 26 + r() * (h - 36), len = 40 + r() * 90; wrap(w, o => { g.strokeStyle = r() > .5 ? 'rgba(255,248,226,.6)' : 'rgba(170,140,90,.28)'; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(o + x, y); g.quadraticCurveTo(o + x + len / 2, y - 5 - r() * 5, o + x + len, y); g.stroke(); }); }
    for (let i = 0; i < 10; i++) { const x = r() * w, y = 30 + r() * (h - 44); wrap(w, o => fillPath(g, q => q.ellipse(o + x, y, 4 + r() * 4, 3 + r() * 2, 0, 0, TAU), '#bfae8c')); }
  };
  B.front = (g, w, h) => {                  // beach grass tufts in front
    const r = rng(99);
    for (let c = 0; c < 8; c++) { const cx = (c + r()) * w / 8; wrap(w, o => { for (let k = 0; k < 6; k++) { const ht = 22 + r() * 40, lean = (r() - .5) * 24; g.strokeStyle = k % 2 ? '#7c9a5a' : '#657f4a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(o + cx + k * 6, h + 2); g.quadraticCurveTo(o + cx + k * 6 + lean * .3, h - ht * .6, o + cx + k * 6 + lean, h - ht); g.stroke(); } }); }
  };
  // palm tree prop and the hammock between two palms
  function palm(g, x, base, ht, lean, scale) {
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#6a5340'; g.lineWidth = 14 * scale; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + lean * .25, base - ht * .55, x + lean, base - ht); g.stroke();
    g.strokeStyle = '#8a6b52'; g.lineWidth = 9 * scale; g.beginPath(); g.moveTo(x - 2, base); g.quadraticCurveTo(x + lean * .25 - 2, base - ht * .55, x + lean - 2, base - ht); g.stroke();
    const cx = x + lean, cy = base - ht;
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI * (k / 7), len = 78 * scale;
      shaded(g, q => { q.moveTo(cx, cy); q.quadraticCurveTo(cx + Math.cos(a) * len * .55, cy + Math.sin(a) * len * .55 - 26 * scale, cx + Math.cos(a) * len, cy + Math.sin(a) * len + 22 * scale); q.quadraticCurveTo(cx + Math.cos(a) * len * .55, cy + Math.sin(a) * len * .55 + 4, cx, cy); }, k % 2 ? '#6f9a63' : '#5a8a58', '#8bb97a', '#44703f', cx - len, cx + len);
    }
    g.fillStyle = '#7a5a3e'; [[-5, 6], [6, 8]].forEach(([dx, dy]) => { g.beginPath(); g.arc(cx + dx, cy + dy, 6 * scale, 0, TAU); g.fill(); });     // coconuts
  }
  B.palmTexture = () => makeTexture(280, 300, g => palm(g, 100, 296, 220, 40, 1.15));
  B.hammockTexture = () => makeTexture(520, 250, g => {
    g.save(); g.translate(50, 0);
    palm(g, 60, 246, 190, 26, 1); palm(g, 360, 246, 180, -26, 1);
    g.lineCap = 'round';
    g.strokeStyle = '#5a4636'; g.lineWidth = 3; g.beginPath(); g.moveTo(76, 100); g.quadraticCurveTo(210, 190, 344, 98); g.stroke();
    soft(g, [q => { q.moveTo(84, 112); q.quadraticCurveTo(210, 208, 336, 110); q.lineTo(332, 124); q.quadraticCurveTo(210, 222, 90, 128); q.closePath(); }], P.coral, 2.5);
    g.strokeStyle = P.cream; g.lineWidth = 3; for (let i = 1; i < 8; i++) { const t = i / 8, x = 84 + 252 * t; g.beginPath(); g.moveTo(x, 112 + 78 * Math.sin(Math.PI * t) - 6); g.lineTo(x + 2, 126 + 78 * Math.sin(Math.PI * t) + 4); g.stroke(); }
    g.restore();
  });
  B.crabTexture = () => makeTexture(100, 64, g => {            // a friendly coral crab with raised claws
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#a96e60'; g.lineWidth = 4; [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([d, k]) => { g.beginPath(); g.moveTo(50 + d * 20, 44); g.lineTo(50 + d * (34 + k * 6), 52 + k * 4); g.lineTo(50 + d * (38 + k * 6), 60); g.stroke(); });
    [[-1], [1]].forEach(([d]) => { g.strokeStyle = '#a96e60'; g.lineWidth = 5; g.beginPath(); g.moveTo(50 + d * 26, 38); g.lineTo(50 + d * 36, 22); g.stroke(); shaded(g, q => { q.moveTo(50 + d * 36, 22); q.quadraticCurveTo(50 + d * 52, 4, 50 + d * 44, 6); q.quadraticCurveTo(50 + d * 30, 8, 50 + d * 30, 20); q.closePath(); }, P.coral, '#e3b0a3', '#a96e60', 10, 90); });
    shaded(g, q => q.ellipse(50, 42, 28, 17, 0, 0, 7), P.coral, '#e3b0a3', '#a96e60', 22, 78);
    g.strokeStyle = '#a96e60'; g.lineWidth = 3; [[42, 28], [58, 28]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, y); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 2, 5, 0, 7); g.fill(); g.fillStyle = P.eye; g.beginPath(); g.arc(x + 0.5, y - 2, 2.4, 0, 7); g.fill(); });
  });
  B.shellTexture = k => makeTexture(30, 26, g => {              // fan shell (k 0) and spiral shell (k 1)
    if (k % 2 === 0) { shaded(g, q => { q.moveTo(15, 22); q.quadraticCurveTo(0, 14, 4, 6); q.quadraticCurveTo(15, -2, 26, 6); q.quadraticCurveTo(30, 14, 15, 22); q.closePath(); }, '#e9b5a6', '#fbe0d4', '#c98b7b', 4, 26); g.strokeStyle = '#b6786a'; g.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(15, 21); g.lineTo(15 + i * 5, 6); g.stroke(); } }
    else { shaded(g, q => { q.ellipse(15, 14, 11, 9, 0.3, 0, 7); }, '#efe3c8', '#fff7e4', '#cbb98f', 4, 26); g.strokeStyle = '#b09a6e'; g.lineWidth = 1.6; g.beginPath(); g.arc(15, 14, 5, 0, 5); g.stroke(); g.beginPath(); g.arc(15, 14, 2, 0, 5); g.stroke(); }
  });
  B.barTexture = () => makeTexture(320, 250, g => {              // beach bar: palm-leaf roof, wooden counter, a sea turtle serves
    g.lineCap = g.lineJoin = 'round';
    shaded(g, q => q.rect(30, 70, 14, 170), P.wood, P.woodLit, P.woodShade, 30, 44); shaded(g, q => q.rect(276, 70, 14, 170), P.wood, P.woodLit, P.woodShade, 276, 290);
    // turtle behind the counter
    shaded(g, q => q.ellipse(160, 150, 46, 32, 0, Math.PI, 0), '#7c9a5a', '#a3c27c', '#587240', 114, 206);                      // shell dome
    g.strokeStyle = '#587240'; g.lineWidth = 2; [[140, 130], [160, 124], [180, 130]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y + 10, 12, 0, 7); g.stroke(); });
    shaded(g, q => q.ellipse(160, 118, 22, 20, 0, 0, 7), '#8fae6a', '#b4d08c', '#6a8a4c', 138, 182);                             // head
    g.fillStyle = '#fff'; [[152, 114], [168, 114]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }); g.fillStyle = P.eye; [[153, 115], [169, 115]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); });
    g.strokeStyle = '#587240'; g.lineWidth = 2.5; g.beginPath(); g.arc(160, 124, 8, 0.2, Math.PI - 0.2); g.stroke();
    // counter
    shaded(g, q => q.rect(14, 170, 292, 72), P.wood, P.woodLit, P.woodShade, 14, 306); shaded(g, q => q.rect(8, 162, 304, 14), P.woodLit, '#c5a283', P.woodShade, 8, 312);
    // coconut cups on the counter
    [[60, 'a'], [246, 'b']].forEach(([x]) => { g.fillStyle = '#7a5a3e'; g.beginPath(); g.arc(x, 156, 12, 0, Math.PI); g.fill(); g.strokeStyle = P.coral; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 4, 150); g.lineTo(x + 12, 130); g.stroke(); });
    // roof of palm leaves
    shaded(g, q => { q.moveTo(0, 82); q.quadraticCurveTo(160, 6, 320, 82); q.quadraticCurveTo(160, 52, 0, 82); q.closePath(); }, '#6f9a63', '#8bb97a', '#44703f', 0, 320);
    g.strokeStyle = '#44703f'; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const x = 20 + i * 35; g.beginPath(); g.moveTo(x, 74 - Math.sin(i / 8 * Math.PI) * 38); g.lineTo(x - 8, 86 - Math.sin(i / 8 * Math.PI) * 30); g.stroke(); }
    shaded(g, q => q.roundRect ? q.roundRect(100, 178, 120, 24, 6) : q.rect(100, 178, 120, 24), P.coral, '#e3b0a3', '#a96e60', 100, 220);
    g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '20px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillText('STRANDBAR', 160, 191);
  });
  // ---- party: dance floor, DJ booth with a parrot, speakers, bulbs ----
  B.danceFloorTexture = () => makeTexture(440, 60, g => {
    g.lineJoin = 'round';
    const cols = ['#c76f8d', '#e8b66d', '#5fb3b0', '#8f86a8'];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) {
      const x0 = 14 + i * 51 + row * 10, y0 = 10 + row * 22;
      shaded(g, q => { q.moveTo(x0 + 8 - row * 4, y0); q.lineTo(x0 + 51 - 8 + row * 4, y0); q.lineTo(x0 + 51 + row * 4 - 4, y0 + 22); q.lineTo(x0 - 4 - row * 4 + 4, y0 + 22); q.closePath(); }, cols[(i + row) % 4], '#ffffff55', '#00000033', x0, x0 + 51);
    }
  });
  B.djTexture = () => makeTexture(240, 210, g => {
    g.lineCap = g.lineJoin = 'round';
    // parrot behind the table: red body, blue-yellow wing, white face, big beak, headphones
    shaded(g, q => q.ellipse(120, 110, 36, 54, 0, 0, 7), '#c9695a', '#e8978a', '#97473c', 84, 156);
    shaded(g, q => q.ellipse(108, 118, 14, 36, 0.15, 0, 7), '#5f86a0', '#86a9c0', '#43667d', 94, 122); shaded(g, q => q.ellipse(104, 140, 7, 18, 0.15, 0, 7), '#e8b66d', '#f3d28f', '#b58f4c', 97, 111);
    shaded(g, q => q.ellipse(122, 54, 26, 24, 0, 0, 7), '#c9695a', '#e8978a', '#97473c', 96, 148);
    g.fillStyle = '#f4efe3'; g.beginPath(); g.ellipse(128, 56, 16, 14, 0, 0, 7); g.fill();
    g.fillStyle = P.eye; g.beginPath(); g.arc(124, 52, 3.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(125.2, 50.8, 1.2, 0, 7); g.fill();
    shaded(g, q => { q.moveTo(136, 48); q.quadraticCurveTo(160, 46, 158, 66); q.quadraticCurveTo(150, 62, 142, 68); q.quadraticCurveTo(136, 60, 136, 48); q.closePath(); }, '#e8c46d', '#f6dc95', '#b9944a', 136, 160);
    g.strokeStyle = '#2e3740'; g.lineWidth = 5; g.beginPath(); g.arc(120, 52, 28, Math.PI * 1.1, Math.PI * 1.95); g.stroke();                 // headphone band
    g.fillStyle = '#2e3740'; [[93, 58], [147, 58]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 8, 12, 0, 0, 7); g.fill(); });
    g.strokeStyle = '#c9695a'; g.lineWidth = 6; [[104, 160], [132, 160]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke(); });
    // table with two turntables
    shaded(g, q => q.rect(14, 140, 212, 62), P.wood, P.woodLit, P.woodShade, 14, 226); shaded(g, q => q.rect(8, 132, 224, 12), P.woodLit, '#c5a283', P.woodShade, 8, 232);
    [[60], [180]].forEach(([x]) => { g.fillStyle = '#2e3740'; g.beginPath(); g.ellipse(x, 130, 30, 7, 0, 0, 7); g.fill(); g.fillStyle = '#4a5560'; g.beginPath(); g.ellipse(x, 128, 22, 4.5, 0, 0, 7); g.fill(); g.fillStyle = P.coral; g.beginPath(); g.ellipse(x, 128, 5, 1.8, 0, 0, 7); g.fill(); });
    g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '20px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px'; g.fillText('DJ PAPAGEI', 120, 176);
  });
  B.speakerTexture = () => makeTexture(80, 130, g => {
    shaded(g, q => q.roundRect ? q.roundRect(6, 4, 68, 122, 8) : q.rect(6, 4, 68, 122), '#4a5560', '#6d7b86', '#2e3740', 6, 74);
    [[40, 40, 18], [40, 90, 24]].forEach(([x, y, r]) => { g.fillStyle = '#242c33'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#5b6873'; g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); g.strokeStyle = P.gold; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); });
  });
  B.bulbTexture = () => makeTexture(30, 30, g => { const r = g.createRadialGradient(15, 15, 1, 15, 15, 14); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 30, 30); });
  G.art.beach = B;
})(window.G);
