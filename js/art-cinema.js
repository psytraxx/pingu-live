// art-cinema.js — the cinema (foyer + two halls with a short film each) and the fish restaurant, all in the shared style kit.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded, fillPath, gradient } = G.art;
  const TAU = Math.PI * 2;
  const font = (g, px) => { g.font = px + 'px "Bebas Neue", Impact, "Baloo 2", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '1.5px'; };
  const C = {};

  // ---- inside the cinema: velvet wall, carpet (same 5 layers + front as every theme) ----
  C.sky = (g, w, h) => { g.fillStyle = gradient(g, h, [[0, '#4a2530'], [1, '#6e3a42']]); g.fillRect(0, 0, w, h); };
  C.glow = (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,214,150,.28)'); r.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); };
  C.none = () => {};
  C.wall = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#4d2631'], [.5, '#7a3a45'], [1, '#8d4650']]); g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 100) { g.fillStyle = 'rgba(40,10,20,.22)'; g.fillRect(x + 8, 0, 34, h); g.fillStyle = 'rgba(232,182,109,.55)'; g.fillRect(x + 50, 0, 3, h); }   // velvet panels + gold lines
    g.fillStyle = gradient(g, h, [[0, 'rgba(20,6,12,.45)'], [.45, 'rgba(20,6,12,0)']]); g.fillRect(0, 0, w, h);
  };
  C.floor = (g, w, h) => {
    g.fillStyle = gradient(g, h, [[0, '#7c3340'], [1, '#5f2531']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(232,182,109,.4)'; for (let x = 20; x < w; x += 80) { for (let y = 22; y < h; y += 44) { g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 7, y); g.lineTo(x, y + 7); g.lineTo(x - 7, y); g.closePath(); g.fill(); } }
    g.fillStyle = 'rgba(20,6,12,.3)'; g.fillRect(0, 0, w, 6);
  };
  C.doorTexture = function (label) {
    return makeTexture(150, 240, g => {
      shaded(g, q => q.roundRect(8, 40, 134, 196, [60, 60, 0, 0]), '#3a1c28', '#5c2c3a', '#25101a', 8, 142);
      soft(g, [q => q.roundRect(24, 58, 102, 178, [48, 48, 0, 0])], '#1c0d15', 2.5);
      g.fillStyle = P.gold; g.beginPath(); g.arc(112, 160, 4, 0, TAU); g.fill();
      soft(g, [q => q.roundRect(20, 6, 110, 34, 8)], '#2f3a40', 2.5);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, 22); G.art.fitText(g, label, 75, 24, 94);
    });
  };
  C.counterTexture = function () {
    return makeTexture(260, 190, g => {
      fillPath(g, q => q.ellipse(130, 184, 120, 6, 0, 0, TAU), 'rgba(40,10,20,.3)');
      shaded(g, q => q.roundRect(10, 110, 240, 74, 6), P.wood, P.woodLit, P.woodShade, 10, 250);
      soft(g, [q => q.roundRect(4, 104, 252, 12, 5)], P.woodLit, 2.5);
      // popcorn machine: glass box with popcorn
      soft(g, [q => q.roundRect(40, 20, 80, 84, 6)], 'rgba(235,245,250,.55)', 2.5);
      g.fillStyle = '#f6e7b4'; for (let i = 0; i < 34; i++) { const x = 48 + (i * 37) % 64, y = 50 + (i * 23) % 48; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
      soft(g, [q => q.roundRect(34, 10, 92, 14, 5)], P.houseRed, 2.5);
      // sign on a post
      shaded(g, q => q.rect(190, 80, 8, 26), P.wood, P.woodLit, P.woodShade, 190, 198);
      soft(g, [q => q.roundRect(140, 30, 108, 54, 6)], '#2f3a40', 2.5);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, 22); g.fillText('POPCORN', 194, 50); g.fillText('5 MÜNZEN', 194, 70);
    });
  };
  C.popcornTexture = function () {
    return makeTexture(40, 48, g => {
      g.fillStyle = '#f6e7b4'; [[10, 12], [20, 8], [30, 12], [15, 16], [26, 16]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); });
      soft(g, [q => { q.moveTo(6, 16); q.lineTo(34, 16); q.lineTo(30, 46); q.lineTo(10, 46); q.closePath(); }], P.cream, 2.2);
      g.fillStyle = P.houseRed; [[10, 16], [18, 16], [26, 16]].forEach(([x]) => { g.beginPath(); g.moveTo(x, 17); g.lineTo(x + 5, 17); g.lineTo(x + 4, 45); g.lineTo(x - 1, 45); g.closePath(); g.fill(); });
    });
  };
  C.seatsTexture = function () {
    return makeTexture(300, 70, g => {
      for (let i = 0; i < 5; i++) { const x = 6 + i * 58; shaded(g, q => q.roundRect(x, 8, 48, 58, 10), '#a53a49', '#c9606c', '#6f2230', x, x + 48); soft(g, [q => q.roundRect(x + 4, 38, 40, 22, 6)], '#8d2f3e', 2); }
    });
  };
  C.screenTexture = function () {                                // the frame around the film
    return makeTexture(520, 310, g => { shaded(g, q => q.roundRect(0, 0, 520, 310, 10), '#2a1a22', '#3d2530', '#150a10', 0, 520); soft(g, [q => q.rect(20, 20, 480, 270)], '#10151a', 2); });
  };
  // curtain on both sides of the screen
  C.curtainTexture = function () {
    return makeTexture(60, 330, g => { shaded(g, q => q.roundRect(2, 0, 56, 330, 8), '#a5303f', '#c65866', '#6a1824', 2, 58); g.strokeStyle = 'rgba(60,10,20,.4)'; g.lineWidth = 3; [16, 30, 44].forEach(x => { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, 326); g.stroke(); }); });
  };
  // the cinema building in the town
  C.buildingTexture = function () {
    return makeTexture(320, 260, g => {
      shaded(g, q => q.roundRect(14, 70, 292, 184, 6), '#9a5f68', '#c08991', '#6f3b45', 14, 306);
      g.strokeStyle = 'rgba(90,40,50,.3)'; g.lineWidth = 2; [100, 130, 160, 190, 220].forEach(y => { g.beginPath(); g.moveTo(16, y); g.lineTo(304, y); g.stroke(); });
      soft(g, [q => { q.moveTo(2, 78); q.lineTo(160, 14); q.lineTo(318, 78); q.closePath(); }], P.roof, 2.5);
      soft(g, [q => { q.moveTo(0, 84); q.lineTo(160, 22); q.lineTo(320, 84); q.lineTo(306, 84); q.lineTo(160, 34); q.lineTo(14, 84); q.closePath(); }], P.snow, 2.5);
      soft(g, [q => q.roundRect(70, 56, 180, 52, 8)], '#2f3a40', 2.5);                              // marquee
      g.fillStyle = P.gold; [78, 102, 126, 150, 174, 198, 222, 242].forEach(x => { g.beginPath(); g.arc(x, 62, 3, 0, TAU); g.arc(x, 102, 3, 0, TAU); g.fill(); });
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, 40); g.fillText('KINO', 160, 82);
      soft(g, [q => q.roundRect(122, 140, 76, 114, [34, 34, 0, 0])], '#3a1c28', 2.5);                  // door
      soft(g, [q => q.roundRect(32, 140, 70, 70, 6), q => q.roundRect(218, 140, 70, 70, 6)], '#f2d9a3', 2.5);   // posters / windows
      // the two film posters: the iceberg (hall 1) and the seal (hall 2)
      g.fillStyle = '#9cc6dc'; g.fillRect(38, 146, 58, 58); g.fillStyle = '#f4f9fb'; g.beginPath(); g.moveTo(44, 190); g.lineTo(58, 160); g.lineTo(68, 172); g.lineTo(78, 156); g.lineTo(91, 190); g.fill(); g.fillStyle = '#3f7390'; g.fillRect(38, 188, 58, 16);
      g.fillStyle = '#cfe0e8'; g.fillRect(224, 146, 58, 58); g.fillStyle = '#f1f5f6'; g.fillRect(224, 184, 58, 20); g.save(); g.translate(254, 178); g.rotate(-.18); g.scale(.46, .46); G.art.critters.filmSeal(g); g.restore();
    });
  };
  // restaurant building with a walrus chef at the window
  C.restaurantTexture = function () {
    return makeTexture(300, 250, g => {
      shaded(g, q => q.roundRect(14, 70, 272, 176, 6), '#d9b46a', '#ecd08e', '#a98648', 14, 286);
      g.strokeStyle = 'rgba(120,90,40,.3)'; g.lineWidth = 2; [100, 130, 160, 190, 220].forEach(y => { g.beginPath(); g.moveTo(16, y); g.lineTo(284, y); g.stroke(); });
      soft(g, [q => { q.moveTo(2, 78); q.lineTo(150, 12); q.lineTo(298, 78); q.closePath(); }], P.roof, 2.5);
      soft(g, [q => { q.moveTo(0, 84); q.lineTo(150, 20); q.lineTo(300, 84); q.lineTo(286, 84); q.lineTo(150, 32); q.lineTo(14, 84); q.closePath(); }], P.snow, 2.5);
      soft(g, [q => q.roundRect(48, 50, 204, 40, 8)], '#2f3a40', 2.5);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, 28); G.art.fitText(g, 'FISCHRESTAURANT', 150, 71, 184);
      soft(g, [q => q.roundRect(30, 112, 120, 90, 8)], '#f6e2b0', 2.5);
      g.save(); g.beginPath(); g.roundRect(36, 118, 108, 78, 5); g.clip(); g.fillStyle = '#f6e2b0'; g.fillRect(36, 118, 108, 78);
      shaded(g, q => q.ellipse(90, 196, 36, 28, 0, 0, TAU), '#fafaf6', '#ffffff', '#dfe3e0', 54, 126);                 // white apron
      shaded(g, q => q.ellipse(90, 160, 26, 24, 0, 0, TAU), '#a98a6e', '#cbb08f', '#7d6450', 64, 116);                  // walrus head
      soft(g, [q => q.ellipse(90, 172, 17, 11, 0, 0, TAU)], '#cbb08f', 2);
      soft(g, [q => q.roundRect(80, 174, 5, 16, 2), q => q.roundRect(95, 174, 5, 16, 2)], '#f6f1e0', 1.6);              // tusks
      g.fillStyle = P.eye; g.beginPath(); g.ellipse(90, 166, 4, 2.6, 0, 0, TAU); g.fill();
      [[80, 154], [100, 154]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1, y - 1, 1, 0, TAU); g.fill(); g.fillStyle = P.eye; });
      soft(g, [q => q.roundRect(74, 120, 32, 14, 6), q => q.ellipse(90, 118, 16, 12, 0, 0, TAU)], '#fdfdf9', 2);       // chef hat
      g.restore();
      soft(g, [q => q.roundRect(190, 128, 70, 118, [30, 30, 0, 0])], P.wood, 2.5); g.fillStyle = P.gold; g.beginPath(); g.arc(204, 192, 3.4, 0, TAU); g.fill();
      soft(g, [q => q.roundRect(180, 124, 90, 8, 3)], P.roof, 2.2); soft(g, [q => q.roundRect(177, 117, 96, 9, 4)], P.snow, 2.2);      // little snowy porch roof, resting on the door frame
    });
  };
  // fish dishes for the menu buttons are drawn in HTML; this is only the plate sprite for the table
  G.art.cinema = C;
})(window.G);
