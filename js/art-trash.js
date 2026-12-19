// art-trash.js — rubbish in the sea (can, bottle, bag) and the doctor's practice in the town.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded } = G.art;
  const TAU = Math.PI * 2;
  const T = {
    can() { return makeTexture(34, 44, g => {
      shaded(g, q => q.roundRect(6, 8, 22, 30, 4), '#a9b4ba', '#d6dde0', '#7f8c94', 6, 28);
      soft(g, [q => q.ellipse(17, 8, 11, 3.5, 0, 0, TAU), q => q.ellipse(17, 38, 11, 3.5, 0, 0, TAU)], '#c2ccd0', 2);
      soft(g, [q => q.roundRect(7, 18, 20, 11, 2)], P.houseRed, 1.5);
    }); },
    bottle(col = '#9fc9b8') { return makeTexture(30, 60, g => {
      shaded(g, q => q.roundRect(5, 22, 20, 34, 7), col, '#d9efe6', '#6f9a8a', 5, 25);               // glass body
      shaded(g, q => q.roundRect(10, 6, 10, 22, 4), col, '#d9efe6', '#6f9a8a', 10, 20);              // neck
      soft(g, [q => q.roundRect(10, 2, 10, 7, 2)], P.houseRed, 1.5);                                // cap
      soft(g, [q => q.roundRect(7, 36, 16, 10, 2)], P.cream, 1.5);                                   // label
    }); },
    bag() { return makeTexture(50, 50, g => {
      soft(g, [q => { q.moveTo(10, 14); q.bezierCurveTo(2, 30, 6, 46, 20, 46); q.bezierCurveTo(36, 48, 46, 34, 40, 14); q.quadraticCurveTo(30, 22, 10, 14); q.closePath(); }], '#e6edf0', 2.5);
      g.strokeStyle = 'rgba(111,126,136,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(14, 22); g.quadraticCurveTo(18, 34, 16, 42); g.moveTo(28, 24); g.quadraticCurveTo(32, 34, 30, 44); g.stroke();
      soft(g, [q => { q.moveTo(14, 15); q.bezierCurveTo(8, 2, 20, 2, 18, 12); }, q => { q.moveTo(36, 15); q.bezierCurveTo(44, 4, 30, 2, 31, 12); }], '#e6edf0', 2);
    }); },
  };
  G.art.trashTexture = (k, col) => T[k](col);
  G.art.trashSize = { can: [34, 44], bottle: [30, 60], bag: [50, 50] };

  // doctor's practice: a mint-green house with a red cross, and an arctic fox (Polarfuchs) in a white coat at the window
  G.art.city.practiceTexture = function () {
    return makeTexture(280, 250, g => {
      shaded(g, q => q.roundRect(14, 70, 252, 172, 6), '#bcd6cc', '#dcece5', '#8fb3a6', 14, 266);                      // walls
      g.strokeStyle = 'rgba(105,135,125,.35)'; g.lineWidth = 2; [100, 130, 160, 190, 220].forEach(y => { g.beginPath(); g.moveTo(16, y); g.lineTo(264, y); g.stroke(); });
      soft(g, [q => { q.moveTo(2, 78); q.lineTo(140, 6); q.lineTo(278, 78); q.closePath(); }], P.roof, 2.5);               // roof
      soft(g, [q => { q.moveTo(0, 84); q.lineTo(140, 16); q.lineTo(280, 84); q.lineTo(268, 84); q.lineTo(140, 28); q.lineTo(12, 84); q.closePath(); }], P.snow, 2.5);   // snow on the roof
      // red cross board
      soft(g, [q => q.roundRect(104, 40, 72, 62, 8)], '#f6f4ee', 2.5);
      g.fillStyle = P.houseRed; g.fillRect(132, 48, 16, 46); g.fillRect(117, 63, 46, 16);
      // window with the doctor
      soft(g, [q => q.roundRect(34, 118, 112, 84, 8)], '#f2d9a3', 2.5);
      g.save(); g.beginPath(); g.roundRect(40, 124, 100, 72, 5); g.clip(); g.fillStyle = '#f6e2b0'; g.fillRect(40, 124, 100, 72);
      shaded(g, q => q.ellipse(90, 196, 36, 30, 0, 0, TAU), '#fafaf6', '#ffffff', '#dfe3e0', 54, 126);                      // white coat
      soft(g, [q => { q.moveTo(70, 150); q.lineTo(68, 124); q.lineTo(84, 140); q.closePath(); }, q => { q.moveTo(110, 150); q.lineTo(112, 124); q.lineTo(96, 140); q.closePath(); }], '#f1efe8', 2.2);   // small pointed fox ears
      g.fillStyle = '#c9c4bc'; [[71, 140, 70, 131, 77, 141], [109, 140, 110, 131, 103, 141]].forEach(([x1, y1, x2, y2, x3, y3]) => { g.beginPath(); g.moveTo(x1, y1 + 8); g.lineTo(x2, y2 + 4); g.lineTo(x3, y3 + 3); g.closePath(); g.fill(); });
      shaded(g, q => q.ellipse(90, 164, 25, 21, 0, 0, TAU), '#f7f6f1', '#ffffff', '#d9dad5', 65, 115);                     // round fluffy head
      soft(g, [q => { q.moveTo(80, 166); q.quadraticCurveTo(90, 160, 100, 166); q.quadraticCurveTo(96, 184, 90, 186); q.quadraticCurveTo(84, 184, 80, 166); q.closePath(); }], '#efede6', 2);   // pointy snout
      g.fillStyle = P.eye; [[80, 160], [100, 160]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 2.8, 3.2, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + .9, y - 1, 1, 0, TAU); g.fill(); g.fillStyle = P.eye; });
      g.beginPath(); g.ellipse(90, 183, 3.4, 2.6, 0, 0, TAU); g.fill();                                                    // black nose
      g.fillStyle = P.cheek; [[72, 170], [108, 170]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 4.5, 3, 0, 0, TAU); g.fill(); });
      soft(g, [q => q.arc(90, 143, 6, 0, TAU)], '#c9d6dc', 1.6);                                                          // head mirror
      g.restore();
      // door
      soft(g, [q => q.roundRect(176, 130, 64, 112, [28, 28, 0, 0])], P.wood, 2.5);
      g.fillStyle = P.gold; g.beginPath(); g.arc(194, 192, 3.4, 0, TAU); g.fill();
      soft(g, [q => q.roundRect(170, 114, 76, 12, 5)], P.snow, 2.2);
    });
  };
})(window.G);
