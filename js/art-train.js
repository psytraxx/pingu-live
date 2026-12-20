// art-train.js — the little railway station (one in every world): platform, station house with a clock, blue train waiting on the track.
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
      shaded(g, q => q.roundRect(10, 176, 250, 30, 4), '#b9b4a8', '#d8d4c8', '#8e8a7e', 10, 260);
      soft(g, [q => q.roundRect(6, 168, 258, 12, 5)], '#f4f8f7', 2.2);
      // station house
      shaded(g, q => q.rect(24, 76, 150, 100), '#d49a8a', '#ebb9aa', '#a9705f', 24, 174);
      soft(g, [q => { q.moveTo(12, 84); q.lineTo(99, 30); q.lineTo(186, 84); q.closePath(); }], P.roof, 2.5);
      soft(g, [q => { q.moveTo(8, 88); q.lineTo(99, 36); q.lineTo(190, 88); q.lineTo(180, 88); q.lineTo(99, 46); q.lineTo(20, 88); q.closePath(); }], P.woodLit, 2.2);
      soft(g, [q => q.arc(99, 66, 14, 0, TAU)], '#fffaf0', 2.2); g.strokeStyle = '#5a4636'; g.lineWidth = 2; g.beginPath(); g.moveTo(99, 66); g.lineTo(99, 56); g.moveTo(99, 66); g.lineTo(106, 69); g.stroke();
      soft(g, [q => q.roundRect(40, 100, 36, 44, [18, 18, 3, 3]), q => q.roundRect(122, 100, 36, 44, [18, 18, 3, 3])], '#f3d79a', 2.2);
      soft(g, [q => q.roundRect(84, 120, 30, 56, [14, 14, 0, 0])], P.wood, 2.2);
      shaded(g, q => q.roundRect(34, 148, 130, 22, 5), P.wood, P.woodLit, P.woodShade, 34, 164);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '17px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillText('BAHNHOF', 99, 160);
      // the train: engine and a wagon, soft blue with a red stripe
      const body = (x, w) => { shaded(g, q => q.roundRect(x, 130, w, 66, 10), '#c4554c', '#dd7a6c', '#8f3a34', x, x + w); fillPath(g, q => q.rect(x + 2, 176, w - 4, 8), '#d9b24a'); fillPath(g, q => q.rect(x + 2, 140, w - 4, 3), '#d9b24a'); };
      body(262, 100); body(366, 70);
      soft(g, [q => q.roundRect(342, 96, 34, 40, 6)], '#454b57', 2.2); soft(g, [q => q.roundRect(270, 106, 26, 30, 4)], '#454b57', 2.2);   // cabin and chimney block
      soft(g, [q => q.roundRect(348, 74, 18, 26, 4)], '#3a3f4a', 2.2);                                                                       // chimney
      [[286, 156], [312, 156], [380, 156], [406, 156]].forEach(([x, y]) => soft(g, [q => q.roundRect(x - 10, y - 14, 22, 24, 5)], '#bcd7e2', 1.8));
      [[284, 198], [326, 198], [388, 198], [420, 198]].forEach(([x, y]) => { soft(g, [q => q.arc(x, y, 11, 0, TAU)], '#33424d', 2.2); g.fillStyle = '#c9a85c'; g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); });
      [[360, 64, 10], [372, 46, 13], [388, 28, 15]].forEach(([x, y, r]) => { g.fillStyle = 'rgba(245,248,250,.85)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
      soft(g, [q => q.ellipse(430, 160, 7, 7, 0, 0, TAU)], '#f3d79a', 2);
    }),
  };
})(window.G);
