// art-airport.js — the inside of the airport: bright hall with big panorama windows looking out onto the airfield (theme layers) plus the shop's owl and counter.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, gradient, shaded, soft, makeTexture, fillPath } = G.art;
  const T = {};
  T.sky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, '#cfe0e8'], [1, '#e9eef0']]); g.fillRect(0, 0, w, h); };
  T.glow = (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,240,205,.3)'); r.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); };
  T.none = () => {};
  T.wall = (g, w, h) => {                 // pale wall; tall glass panes show the airfield: sky, far mountains, snow, a runway and a plane
    g.fillStyle = gradient(g, h, [[0, '#d9d2c0'], [1, '#e8e1cf']]); g.fillRect(0, 0, w, h);
    const n = Math.max(1, Math.round(w / 420)), pw = w / n, top = 46, bot = h - 56;
    for (let i = 0; i < n; i++) {
      const x0 = i * pw + 14, x1 = (i + 1) * pw - 14, vw = x1 - x0, vh = bot - top;
      g.save(); g.beginPath(); g.rect(x0, top, vw, vh); g.clip();
      g.fillStyle = gradient(g, bot, [[0, '#8fb4cb'], [top / bot, '#8fb4cb'], [1, '#d6e6ee']]); g.fillRect(x0, top, vw, vh);
      g.fillStyle = '#b9ccd6'; g.beginPath(); g.moveTo(x0, bot - 120); for (let k = 0; k <= 8; k++) g.lineTo(x0 + vw * k / 8, bot - 120 - 40 * Math.abs(Math.sin(k * 1.7 + i * 2.1)) - 20); g.lineTo(x1, bot); g.lineTo(x0, bot); g.fill();   // far mountains
      g.fillStyle = '#f2f6f8'; g.fillRect(x0, bot - 92, vw, 92);                                              // snow
      g.fillStyle = '#7d8a94'; g.fillRect(x0, bot - 58, vw, 22); g.fillStyle = P.cream; for (let k = 0; k < 6; k++) g.fillRect(x0 + 10 + k * (vw / 6), bot - 48, 26, 3);   // runway
      if (i % 2 === 0) {                                                                                       // a little plane out there
        const px = x0 + vw * 0.35, py = bot - 74;
        g.fillStyle = P.cream; g.beginPath(); g.ellipse(px, py, 58, 12, 0, 0, 7); g.fill();
        g.fillStyle = P.coral; g.beginPath(); g.moveTo(px - 46, py - 4); g.lineTo(px - 56, py - 26); g.lineTo(px - 34, py - 4); g.fill(); g.fillRect(px - 50, py + 1, 100, 3);
        g.fillStyle = P.gold; g.beginPath(); g.moveTo(px - 8, py + 2); g.lineTo(px + 16, py + 2); g.lineTo(px + 4, py + 18); g.lineTo(px - 10, py + 18); g.fill();
      }
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 20, bot - 8); g.lineTo(x0 + 80, top + 8); g.stroke();   // glass shine
      g.strokeStyle = P.woodShade; g.lineWidth = 7; g.strokeRect(x0, top, vw, vh);                              // frame
    }
    g.fillStyle = P.woodShade; g.fillRect(0, bot + 14, w, 8); g.fillStyle = P.woodLit; g.fillRect(0, bot + 6, w, 8);   // sill
    g.fillStyle = gradient(g, h, [[0, 'rgba(60,50,40,.18)'], [.2, 'rgba(60,50,40,0)']]); g.fillRect(0, 0, w, h);
  };
  T.floor = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#b5c4cd'], [1, '#98aab5']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.28)'; for (let x = 0; x < w; x += 100) for (let y = 0; y < h; y += 50) if (((x / 100) + (y / 50)) % 2 === 0) g.fillRect(x, y, 100, 50);
    g.fillStyle = 'rgba(60,70,80,.22)'; g.fillRect(0, 0, w, 6);
  };
  T.sealTexture = function () {            // spotted seal (twin brothers: one sells tickets, one runs the shop): grey fur with dark blotches, little coral tie
    return makeTexture(130, 130, g => {
      const FUR = '#a9b4b9', FUR_L = '#d0d8da', FUR_S = '#78878f', SPOT = 'rgba(70,84,94,.55)';
      const blotches = (cx, cy, list) => list.forEach(([dx, dy, rx, ry, r]) => { g.fillStyle = SPOT; g.beginPath(); g.ellipse(cx + dx, cy + dy, rx, ry, r, 0, 7); g.fill(); });
      const clipped = (pathFn, fn) => { g.save(); g.beginPath(); pathFn(g); g.clip(); fn(); g.restore(); };
      const body = q => q.ellipse(65, 100, 44, 36, 0, 0, 7), head = q => q.ellipse(65, 56, 33, 29, 0, 0, 7);
      shaded(g, body, FUR, FUR_L, FUR_S, 21, 109); clipped(body, () => blotches(65, 100, [[-24, -8, 9, 6, .4], [12, -18, 11, 7, -.3], [28, 4, 8, 11, .2], [-8, 14, 12, 7, .1], [-30, 18, 7, 5, 0]]));
      shaded(g, head, FUR, FUR_L, FUR_S, 32, 98); clipped(head, () => blotches(65, 56, [[-20, -14, 9, 6, .3], [16, -20, 10, 6, -.4], [24, -2, 6, 8, 0], [-26, 6, 6, 8, .2], [2, -24, 6, 4, 0]]));
      soft(g, [q => q.ellipse(65, 66, 19, 13, 0, 0, 7)], '#e8eded', 2.5);
      g.fillStyle = P.eye; g.beginPath(); g.ellipse(65, 60, 6, 4.2, 0, 0, 7); g.fill();
      g.strokeStyle = P.eye; g.lineWidth = 2; g.beginPath(); g.moveTo(65, 64); g.lineTo(65, 69); g.moveTo(57, 71); g.quadraticCurveTo(65, 77, 73, 71); g.stroke();
      g.strokeStyle = 'rgba(240,244,244,.9)'; g.lineWidth = 1.4; [[-1, 62], [-1, 66], [1, 62], [1, 66]].forEach(([sg, y]) => { g.beginPath(); g.moveTo(65 + sg * 8, y); g.lineTo(65 + sg * 26, y + (y - 64) * 2); g.stroke(); });
      [[51, 49], [79, 49]].forEach(([x, y]) => { g.fillStyle = P.eye; g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1.4, y - 1.4, 1.5, 0, 7); g.fill(); });
      g.fillStyle = P.cheek; [[44, 65], [86, 65]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, 7); g.fill(); });
      soft(g, [q => q.roundRect(34, 84, 62, 12, 6)], P.coral, 2.5);
    });
  };
  T.counterTexture = function () {         // shop counter with goods on top: suitcases, backpack, cake (the owl stands in the middle behind it)
    const W = 340, H = 170;
    return makeTexture(W, H, g => {
      g.lineCap = g.lineJoin = 'round';
      const case_ = (x, y, w, h, c1, c2) => { shaded(g, q => q.roundRect ? q.roundRect(x, y, w, h, 6) : q.rect(x, y, w, h), c1, c2, '#00000030', x, x + w); g.strokeStyle = P.woodShade; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w * .35, y); g.lineTo(x + w * .35, y - 8); g.lineTo(x + w * .65, y - 8); g.lineTo(x + w * .65, y); g.stroke(); g.fillStyle = P.gold; g.fillRect(x + 8, y + h * .45, 7, 7); g.fillRect(x + w - 15, y + h * .45, 7, 7); };
      case_(14, 78, 56, 46, '#9a7050', '#b98d66'); case_(74, 94, 50, 30, '#5f86a0', '#86a9c0');
      shaded(g, q => q.roundRect ? q.roundRect(262, 74, 42, 52, 12) : q.rect(262, 74, 42, 52), '#b9574a', '#d98b7d', '#8a3f35', 262, 304); g.fillStyle = '#8a3f35'; g.fillRect(270, 100, 26, 16);
      shaded(g, q => q.ellipse(236, 122, 20, 11, 0, 0, 7), P.cream, '#fffaf0', '#cdbf9f', 216, 256); shaded(g, q => q.ellipse(236, 112, 18, 9, 0, 0, 7), P.coral, '#e8b8ac', '#a96e60', 218, 254);   // cake
      shaded(g, q => q.rect(0, 124, W, 42), P.wood, P.woodLit, P.woodShade, 0, W);
      shaded(g, q => q.rect(-4, 118, W + 8, 14), P.woodLit, '#c5a283', P.woodShade, 0, W);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '24px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px'; G.art.fitText(g, 'FLUGHAFEN-LADEN', W / 2, 148, 300);
    });
  };
  // ---- inside the plane: cabin wall with round windows (the sky and fast clouds show through them), carpet aisle, seats ----
  T.cabinSky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, '#4f86b5'], [.6, '#9cc6e0'], [1, '#d8e8f0']]); g.fillRect(0, 0, w, h); };
  T.cabinClouds = (g, w, h) => {
    const r = G.art.rng(5);
    for (let i = 0; i < 7; i++) { const x = (i + r() * .6) * w / 7, y = 40 + r() * 200; [-w, 0, w].forEach(o => { for (let k = 0; k < 4; k++) fillPath(g, q => q.ellipse(o + x + k * 40 - 60, y + (r() - .5) * 14, 70 + r() * 40, 20 + r() * 10, 0, 0, 7), 'rgba(255,255,255,.85)'); }); }
  };
  T.cabinWall = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#c9d3da'], [.5, '#e3e9ec'], [1, '#d5dde2']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(80,100,120,.25)'; g.fillRect(0, h - 60, w, 60);                                                       // darker lower panel
    const n = Math.max(1, Math.round(w / 300)), pw = w / n;
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < n; i++) { const cx = (i + .5) * pw; g.beginPath(); g.roundRect ? g.roundRect(cx - 52, 175, 104, 150, 46) : g.rect(cx - 52, 175, 104, 150); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#9fb0bc'; g.lineWidth = 8; for (let i = 0; i < n; i++) { const cx = (i + .5) * pw; g.beginPath(); g.roundRect ? g.roundRect(cx - 52, 175, 104, 150, 46) : g.rect(cx - 52, 175, 104, 150); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 40, w, 4);
  };
  T.cabinFloor = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#3f6b8a'], [1, '#2f5670']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(232,182,109,.5)'; g.fillRect(0, 22, w, 4); g.fillRect(0, h - 30, w, 4);
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < w; x += 60) g.fillRect(x, 0, 30, h);
  };
  T.seatTexture = () => makeTexture(110, 150, g => {        // aeroplane seat: back rest with a cream head cloth, cushion, arm rests, metal legs on the floor
    g.lineCap = g.lineJoin = 'round';
    const C = ['#4f7fa3', '#7aa5c4', '#37607f'], box = (x, y, w, h, r, c) => shaded(g, q => q.roundRect(x, y, w, h, r), c[0], c[1], c[2], x, x + w), M = ['#8d9aa3', '#b9c4ca', '#66737e'];
    box(30, 122, 8, 22, 2, M); box(72, 122, 8, 22, 2, M); box(20, 141, 70, 7, 3, M);
    box(20, 6, 70, 100, 18, C); soft(g, [q => q.roundRect(29, 6, 52, 28, 12)], P.cream, 2.2);
    g.strokeStyle = 'rgba(30,55,75,.35)'; g.lineWidth = 2; [52, 70].forEach(y => { g.beginPath(); g.moveTo(30, y); g.lineTo(80, y); g.stroke(); });
    box(16, 88, 78, 24, 9, ['#5a8bb0', '#86b0cf', '#3e6a89']); box(18, 108, 74, 18, 6, C);
    box(6, 72, 15, 46, 6, C); box(89, 72, 15, 46, 6, C);
  });
  // ---- the pet shop: outside (house with awning and sign) and the empty room inside ----
  T.petShopTexture = () => makeTexture(310, 260, g => {
    g.lineCap = g.lineJoin = 'round';
    shaded(g, q => q.rect(14, 70, 282, 184), '#8fbdb4', '#b4d8d0', '#6b9a91', 14, 296);                                    // teal walls
    shaded(g, q => { q.moveTo(4, 74); q.lineTo(30, 30); q.lineTo(280, 30); q.lineTo(306, 74); q.closePath(); }, P.roof, '#f4f8fa', '#a9bac2', 4, 306);   // snowy roof
    shaded(g, q => q.roundRect ? q.roundRect(40, 38, 230, 44, 8) : q.rect(40, 38, 230, 44), P.wood, P.woodLit, P.woodShade, 40, 270);                // sign board
    g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '34px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '4px'; G.art.fitText(g, 'HAUSTIERE', 155, 61, 160);
    const paw = (x, y, k) => { g.fillStyle = P.gold; g.beginPath(); g.ellipse(x, y + 4 * k, 6 * k, 5 * k, 0, 0, 7); [[-6, -4], [-2, -8], [2, -8], [6, -4]].forEach(([dx, dy]) => g.ellipse(x + dx * k, y + dy * k, 2.4 * k, 3 * k, 0, 0, 7)); g.fill(); };
    paw(58, 62, 1.3); paw(252, 62, 1.3);
    // striped awning
    for (let i = 0; i < 10; i++) { const x0 = 14 + i * 28.2; shaded(g, q => { q.moveTo(x0, 92); q.lineTo(x0 + 28.2, 92); q.lineTo(x0 + 28.2, 112); q.quadraticCurveTo(x0 + 14, 122, x0, 112); q.closePath(); }, i % 2 ? P.cream : P.coral, '#ffffff66', '#00000026', x0, x0 + 28); }
    // big shop window with a paw print, door on the right
    g.fillStyle = '#bcd7e2'; g.fillRect(32, 132, 128, 96); g.strokeStyle = P.woodShade; g.lineWidth = 6; g.strokeRect(32, 132, 128, 96);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(46, 224); g.lineTo(78, 136); g.lineTo(90, 136); g.lineTo(58, 224); g.fill();
    paw(96, 186, 2.2);
    shaded(g, q => { q.moveTo(190, 254); q.lineTo(190, 160); q.quadraticCurveTo(225, 118, 262, 160); q.lineTo(262, 254); q.closePath(); }, P.wood, P.woodLit, P.woodShade, 190, 262);
    g.fillStyle = '#f3d79a'; g.beginPath(); g.arc(226, 160, 11, 0, 7); g.fill(); g.fillStyle = P.gold; g.beginPath(); g.arc(250, 208, 4, 0, 7); g.fill();
  });
  T.roomWall = (g, w, h) => {              // quiet room: pale teal wall with a cream panel strip
    g.fillStyle = gradient(g, h, [[0, '#b9d6d0'], [1, '#d3e6e0']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.25)'; for (let x = 0; x < w; x += 120) g.fillRect(x + 10, 60, 6, h - 140);
    g.fillStyle = P.cream; g.fillRect(0, h - 80, w, 80); g.fillStyle = 'rgba(90,70,54,.25)'; g.fillRect(0, h - 82, w, 4); g.fillStyle = 'rgba(90,70,54,.1)'; for (let x = 0; x < w; x += 70) g.fillRect(x + 8, h - 70, 54, 56);
  };
  T.roomFloor = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#b98f68'], [1, '#97704d']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,40,28,.22)'; for (let x = 0; x < w; x += 90) g.fillRect(x, 0, 3, h); g.fillRect(0, h / 2, w, 3); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, w, 5);
  };
  T.walrusTexture = () => makeTexture(140, 140, g => {          // walrus shopkeeper: brown body, tusks, whiskers, green apron
    g.lineCap = g.lineJoin = 'round';
    shaded(g, q => q.ellipse(70, 108, 48, 38, 0, 0, 7), '#a98a6e', '#cbb08f', '#7d6450', 22, 118);
    shaded(g, q => q.ellipse(70, 60, 36, 32, 0, 0, 7), '#a98a6e', '#cbb08f', '#7d6450', 34, 106);
    soft(g, [q => q.ellipse(70, 76, 24, 16, 0, 0, 7)], '#d8c3a5', 2.5);
    soft(g, [q => q.roundRect(55, 80, 8, 28, 3), q => q.roundRect(77, 80, 8, 28, 3)], '#f6f1e0', 1.8);                          // tusks
    g.fillStyle = P.eye; g.beginPath(); g.ellipse(70, 68, 6, 4, 0, 0, 7); g.fill();
    [[56, 52], [84, 52]].forEach(([x, y]) => { g.fillStyle = P.eye; g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1.3, y - 1.3, 1.5, 0, 7); g.fill(); });
    g.strokeStyle = 'rgba(240,230,210,.9)'; g.lineWidth = 1.5; [[-1, 72], [-1, 77], [1, 72], [1, 77]].forEach(([sg, y]) => { g.beginPath(); g.moveTo(70 + sg * 10, y); g.lineTo(70 + sg * 30, y + (y - 74) * 2); g.stroke(); });
    g.fillStyle = P.cheek; [[46, 70], [94, 70]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, 7); g.fill(); });
    soft(g, [q => q.roundRect(38, 92, 64, 14, 6)], '#6f9a63', 2.5);                                                          // little green scarf
  });
  T.petCounterTexture = () => makeTexture(340, 170, g => {         // pet-shop counter: eggs in a basket, mini houses on top
    g.lineCap = g.lineJoin = 'round';
    const egg = (x, y, r) => { shaded(g, q => q.ellipse(x, y, 11 * r, 14 * r, 0, 0, 7), '#f1e8d3', '#fffaf0', '#cdbf9f', x - 11 * r, x + 11 * r); g.fillStyle = '#5fb3b0'; [[-4, -3], [3, 2], [-2, 6]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x + dx * r, y + dy * r, 2 * r, 0, 7); g.fill(); }); };
    shaded(g, q => q.ellipse(70, 124, 54, 16, 0, 0, 7), '#b98f68', '#d8b48c', '#8a6446', 16, 124); egg(48, 108, 1.1); egg(72, 104, 1.2); egg(96, 108, 1.1); egg(62, 94, 1); egg(86, 92, 1);
    const house = (x, y, w) => { shaded(g, q => q.rect(x, y + w * .42, w, w * .5), P.wood, P.woodLit, P.woodShade, x, x + w); shaded(g, q => { q.moveTo(x - 4, y + w * .5); q.lineTo(x + w / 2, y); q.lineTo(x + w + 4, y + w * .5); q.closePath(); }, P.coral, '#e3b0a3', '#a96e60', x, x + w); g.fillStyle = '#3a2c22'; g.beginPath(); g.arc(x + w / 2, y + w * .8, w * .14, Math.PI, 0); g.rect(x + w / 2 - w * .14, y + w * .8, w * .28, w * .12); g.fill(); };
    house(222, 84, 40); house(272, 90, 34);
    shaded(g, q => q.rect(0, 124, 340, 42), P.wood, P.woodLit, P.woodShade, 0, 340); shaded(g, q => q.rect(-4, 118, 348, 14), P.woodLit, '#c5a283', P.woodShade, 0, 344);
    g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '24px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px'; G.art.fitText(g, 'EIER & HÄUSER', 170, 148, 300);
  });
  G.art.airport = T;
})(window.G);
