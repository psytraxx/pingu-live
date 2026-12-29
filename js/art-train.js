// art-train.js — the little railway station (one in every world): platform, station house with a clock, red steam train waiting on the track.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, shaded, soft, fillPath } = G.art;
  const TAU = Math.PI * 2;
  G.art.train = {
    stationTexture: () => makeTexture(440, 230, g => {
      g.lineCap = g.lineJoin = 'round';
      // tracks with sleepers, in front
      g.strokeStyle = '#5a4636'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 214); g.lineTo(440, 214); g.moveTo(0, 224); g.lineTo(440, 224); g.stroke();
      g.fillStyle = '#7a5a3e'; for (let x = 6; x < 440; x += 26) g.fillRect(x, 211, 12, 18);
      // platform
      shaded(g, q => q.roundRect(10, 176, 250, 52, 4), '#b9b4a8', '#d8d4c8', '#8e8a7e', 10, 260);                     // stands on the ground
      soft(g, [q => q.roundRect(6, 168, 258, 12, 5)], '#f4f8f7', 2.2);
      // station house
      shaded(g, q => q.rect(24, 76, 150, 100), '#d49a8a', '#ebb9aa', '#a9705f', 24, 174);
      soft(g, [q => { q.moveTo(12, 84); q.lineTo(99, 30); q.lineTo(186, 84); q.closePath(); }], P.roof, 2.5);
      soft(g, [q => { q.moveTo(8, 88); q.lineTo(99, 36); q.lineTo(190, 88); q.lineTo(180, 88); q.lineTo(99, 46); q.lineTo(20, 88); q.closePath(); }], P.woodLit, 2.2);
      soft(g, [q => q.arc(99, 66, 14, 0, TAU)], '#fffaf0', 2.2); g.strokeStyle = '#5a4636'; g.lineWidth = 2; g.beginPath(); g.moveTo(99, 66); g.lineTo(99, 56); g.moveTo(99, 66); g.lineTo(106, 69); g.stroke();
      soft(g, [q => q.roundRect(40, 100, 36, 44, [18, 18, 3, 3]), q => q.roundRect(122, 100, 36, 44, [18, 18, 3, 3])], '#f3d79a', 2.2);
      soft(g, [q => q.roundRect(84, 120, 30, 56, [14, 14, 0, 0])], P.wood, 2.2);
      shaded(g, q => q.roundRect(77, 100, 44, 16, 4), P.wood, P.woodLit, P.woodShade, 77, 121);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '12px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '.5px'; G.art.fitText(g, 'BAHNHOF', 99, 109, 38);
      // the train: a wagon and a steam engine (cab, round boiler, chimney at the front); the wheels stand on the rail
      const RED = ['#c4554c', '#dd7a6c', '#8f3a34'], GOLD = '#d9b24a', DARK = '#454b57';
      const wheel = (x, r) => { soft(g, [q => q.arc(x, 213 - r, r, 0, TAU)], '#33424d', 2.2); g.fillStyle = '#c9a85c'; g.beginPath(); g.arc(x, 213 - r, r * .32, 0, TAU); g.fill(); };
      const pane = (x, y, w, h) => soft(g, [q => q.roundRect(x, y, w, h, 5)], '#bcd7e2', 1.8);
      fillPath(g, q => q.rect(350, 194, 16, 5), DARK);                                                              // coupling
      shaded(g, q => q.roundRect(264, 134, 88, 68, 9), ...RED, 264, 352); fillPath(g, q => q.rect(266, 180, 84, 7), GOLD); fillPath(g, q => q.rect(266, 143, 84, 3), GOLD);
      soft(g, [q => q.roundRect(260, 128, 96, 9, 4)], DARK, 2.2);                                                  // wagon roof
      [272, 298, 324].forEach(x => pane(x, 152, 20, 22)); wheel(284, 11); wheel(332, 11);
      soft(g, [q => q.roundRect(409, 118, 13, 34, 2), q => q.roundRect(405, 112, 21, 9, 3)], DARK, 2.2);           // chimney
      soft(g, [q => q.arc(399, 152, 7, Math.PI, 0)], GOLD, 2);                                                       // steam dome
      shaded(g, q => q.roundRect(386, 150, 46, 42, [4, 14, 14, 4]), ...RED, 386, 432); fillPath(g, q => q.rect(398, 151, 3, 40), GOLD); fillPath(g, q => q.rect(415, 151, 3, 40), GOLD);
      shaded(g, q => q.roundRect(362, 126, 32, 68, 5), ...RED, 362, 394); pane(368, 138, 20, 22); fillPath(g, q => q.rect(364, 176, 28, 6), GOLD);
      soft(g, [q => q.roundRect(357, 119, 42, 9, 4)], DARK, 2.2);                                                  // cab roof
      soft(g, [q => q.roundRect(362, 190, 74, 9, 3)], DARK, 2.2); wheel(377, 13); wheel(402, 9); wheel(423, 9);
      soft(g, [q => q.ellipse(432, 164, 5, 7, 0, 0, TAU)], '#f3d79a', 2);                                            // lamp
      [[414, 100, 8], [402, 83, 11], [384, 64, 14]].forEach(([x, y, r]) => { g.fillStyle = 'rgba(245,248,250,.85)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
    }),
  };
})(window.G);
