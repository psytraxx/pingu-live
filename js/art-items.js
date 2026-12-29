// art-items.js — shop goods: clothes the penguin wears (hat, scarf, boots) and toys that stand in the igloo (ball, boat, teddy).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded } = G.art;
  const TAU = Math.PI * 2;
  const pack = (c, d) => makeTexture(40, 50, g => {                // backpack: rounded body, pocket, top loop
    soft(g, [q => q.roundRect(5, 8, 30, 38, 10)], c, 2.5); soft(g, [q => q.roundRect(10, 28, 20, 14, 5)], d, 2);
    g.strokeStyle = d; g.lineWidth = 3; g.beginPath(); g.arc(20, 8, 6, Math.PI, 0); g.stroke();
  });
  const suitcase = (c, d) => makeTexture(50, 44, g => {            // small suitcase: box, handle, two golden latches
    g.strokeStyle = d; g.lineWidth = 4; g.beginPath(); g.moveTo(18, 12); g.lineTo(18, 5); g.lineTo(32, 5); g.lineTo(32, 12); g.stroke();
    soft(g, [q => q.roundRect(3, 12, 44, 28, 6)], c, 2.5); g.fillStyle = '#e8b66d'; g.fillRect(10, 22, 6, 6); g.fillRect(34, 22, 6, 6);
  });
  const rocket = (c, lit, shade, bands) => makeTexture(30, 72, g => {      // New Year's rocket: paper tube with golden bands and a pointed cap on a wooden stick; the bigger kinds have more bands
    soft(g, [q => q.rect(13.6, 38, 2.8, 32)], P.wood, 1.8);
    shaded(g, q => q.roundRect(8, 18, 14, 30, 2), c, lit, shade, 8, 22);
    for (let i = 0; i < bands; i++) soft(g, [q => q.rect(7.6, 41 - i * 8, 14.8, 3.4)], P.gold, 1.4);
    soft(g, [q => { q.moveTo(5, 20); q.lineTo(15, 3); q.lineTo(25, 20); q.closePath(); }], P.cream, 2.2);
    g.fillStyle = 'rgba(90,70,54,.16)'; g.beginPath(); g.moveTo(5, 20); g.lineTo(15, 3); g.lineTo(13, 20); g.closePath(); g.fill();
  });
  const A = {
    hat() { return makeTexture(64, 56, g => {                      // red beanie with a cream rim and pompom
      soft(g, [q => { q.moveTo(8, 46); q.bezierCurveTo(8, 12, 56, 12, 56, 46); q.closePath(); }], P.houseRed, 2.5);
      soft(g, [q => q.roundRect(5, 40, 54, 12, 6)], P.cream, 2.5); soft(g, [q => q.arc(32, 9, 6, 0, TAU)], P.cream, 2);
    }); },
    bow() { return makeTexture(60, 40, g => {                      // pink bow for the girl penguin (no hair, just a bow)
      soft(g, [q => { q.moveTo(30, 22); q.bezierCurveTo(18, 4, 4, 6, 5, 20); q.bezierCurveTo(6, 34, 20, 34, 30, 22); q.closePath(); }, q => { q.moveTo(30, 22); q.bezierCurveTo(42, 4, 56, 6, 55, 20); q.bezierCurveTo(54, 34, 40, 34, 30, 22); q.closePath(); }], P.bow, 2.5);
      soft(g, [q => q.ellipse(30, 22, 6, 7, 0, 0, TAU)], P.bowDark, 2.2);
    }); },
    scarf() { return makeTexture(96, 50, g => {                    // golden scarf with a hanging end
      soft(g, [q => q.roundRect(6, 8, 84, 14, 7)], '#e8b66d', 2.5);
      soft(g, [q => q.roundRect(56, 16, 14, 30, 5)], '#e8b66d', 2.5);
      g.strokeStyle = P.houseRed; g.lineWidth = 3; [[24, 9, 22], [40, 9, 22], [60, 28, 44]].forEach(([x, a, b]) => { g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); });
    }); },
    boots() { return makeTexture(34, 22, g => { soft(g, [q => { q.moveTo(4, 1); q.lineTo(24, 1); q.lineTo(26, 10); q.quadraticCurveTo(32, 12, 31, 19); q.lineTo(3, 19); q.closePath(); }], P.wood, 2.2); soft(g, [q => q.rect(3, 1, 22, 4)], P.cream, 1.5); }); },
    ball() { return makeTexture(44, 44, g => { soft(g, [q => q.arc(22, 22, 17, 0, TAU)], P.coral, 2.5); g.strokeStyle = P.cream; g.lineWidth = 4; g.beginPath(); g.arc(22, 22, 17, 0.5, 2.7); g.stroke(); g.beginPath(); g.arc(22, 22, 8, 3.6, 5.8); g.stroke(); }); },
    boat() { return makeTexture(70, 56, g => {
      soft(g, [q => { q.moveTo(26, 8); q.lineTo(26, 36); q.lineTo(58, 36); q.closePath(); }], P.cream, 2.2);
      soft(g, [q => { q.moveTo(6, 38); q.lineTo(64, 38); q.lineTo(54, 52); q.lineTo(16, 52); q.closePath(); }], '#5f93ab', 2.5);
      g.strokeStyle = P.woodShade; g.lineWidth = 2.5; g.beginPath(); g.moveTo(26, 6); g.lineTo(26, 38); g.stroke();
    }); },
    pack1() { return pack('#b9574a', '#8a3f35'); },
    pack2() { return pack('#5f86a0', '#43667d'); },
    case1() { return suitcase('#9a7050', '#7a5238'); },
    case2() { return suitcase('#5f86a0', '#43667d'); },
    camera() { return makeTexture(56, 44, g => { soft(g, [q => q.roundRect(18, 5, 18, 10, 3)], '#3a4753', 2.2); shaded(g, q => q.roundRect(5, 11, 46, 29, 6), '#4b5a69', '#6b7c8c', '#34404c', 5, 51); soft(g, [q => q.arc(28, 26, 11, 0, TAU)], P.gold, 2.2); soft(g, [q => q.arc(28, 26, 7.4, 0, TAU)], '#25323d', 1.4); g.fillStyle = 'rgba(195,221,228,.8)'; g.beginPath(); g.arc(31, 23, 2.4, 0, TAU); g.fill(); soft(g, [q => q.roundRect(41, 15, 6, 4, 1)], P.cream, 1.2); }); },      // for the photo hunt
    rocket1() { return rocket(P.houseRed, '#cf8a78', '#8f5145', 1); },
    rocket2() { return rocket('#6f93a8', '#93b4c4', '#4f7186', 2); },
    rocket3() { return rocket('#8f86a8', '#b3abc8', '#675f82', 3); },
    ticket() { return makeTexture(64, 36, g => { soft(g, [q => q.roundRect(3, 4, 58, 28, 5)], P.gold, 2.5); g.strokeStyle = '#a07a3c'; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(44, 6); g.lineTo(44, 30); g.stroke(); g.setLineDash([]); g.fillStyle = '#5a4636'; g.fillRect(9, 12, 28, 3); g.fillRect(9, 19, 20, 3); }); },
    chick() { return makeTexture(56, 62, g => G.art.critters.chick(g)); },          // a tiny penguin like the hero (bag / pet shop icon)
    glasses() { return makeTexture(58, 26, g => {                  // round sunglasses for a chick
      g.strokeStyle = '#3a2c22'; g.lineWidth = 3; g.fillStyle = 'rgba(70,110,140,.55)';
      [[15, 13], [43, 13]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); g.stroke(); });
      g.beginPath(); g.moveTo(25, 12); g.lineTo(33, 12); g.stroke();
    }); },
    crown() { return makeTexture(52, 36, g => {
      soft(g, [q => { q.moveTo(5, 32); q.lineTo(5, 10); q.lineTo(16, 20); q.lineTo(26, 5); q.lineTo(36, 20); q.lineTo(47, 10); q.lineTo(47, 32); q.closePath(); }], P.gold, 2.5);
      g.fillStyle = P.coral; [[16, 26], [26, 26], [36, 26]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); });
    }); },
    flower() { return makeTexture(34, 34, g => {
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; soft(g, [q => q.arc(17 + Math.cos(a) * 8, 17 + Math.sin(a) * 8, 6, 0, TAU)], '#f4a9b8', 2); }
      soft(g, [q => q.arc(17, 17, 5, 0, TAU)], P.gold, 2);
    }); },
    moonstone() { return makeTexture(54, 48, g => {               // moonstone: a small cluster of pale blue and violet crystals
      const c = (pts, a, b, d) => G.art.shaded(g, G.art.poly(pts), a, b, d, Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0])));
      c([[6, 45], [3, 28], [11, 19], [20, 27], [21, 45]], '#8f86a8', '#c3bcd6', '#675f82');
      c([[33, 45], [35, 24], [44, 15], [51, 25], [48, 45]], '#8f86a8', '#c3bcd6', '#675f82');
      c([[14, 46], [14, 14], [26, 3], [38, 14], [39, 46]], '#7fb0c4', '#d3e8ec', '#4f8099');
      G.art.fillPath(g, G.art.poly([[26, 5], [29, 17], [28, 44], [37, 44], [36, 15]]), 'rgba(241,245,246,.35)');
    }); },
    snowglobe() { return makeTexture(40, 46, g => {                // snow globe: glass ball with a tiny mountain and snowflakes on a wooden base
      soft(g, [q => q.roundRect(8, 34, 24, 10, 3)], P.wood, 2.2);
      g.fillStyle = 'rgba(190,225,240,.75)'; g.beginPath(); g.arc(20, 20, 16, 0, TAU); g.fill(); g.strokeStyle = '#5a4636'; g.lineWidth = 1.5; g.beginPath(); g.arc(20, 20, 16, 0, TAU); g.stroke();
      soft(g, [q => { q.moveTo(8, 33); q.lineTo(20, 12); q.lineTo(32, 33); q.closePath(); }], '#8d9a9c', 1.8); soft(g, [q => { q.moveTo(15, 21); q.lineTo(20, 12); q.lineTo(25, 21); q.lineTo(20, 19); q.closePath(); }], '#f4f8f7', 1.2);
      g.fillStyle = '#fff'; [[12, 14], [28, 16], [24, 28], [14, 26]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(13, 12, 3, 5, -.5, 0, TAU); g.fill();
    }); },
    pennant() { return makeTexture(44, 50, g => {                  // mountain pennant on a stick
      g.strokeStyle = P.woodShade; g.lineWidth = 3; g.beginPath(); g.moveTo(8, 4); g.lineTo(8, 48); g.stroke();
      soft(g, [q => { q.moveTo(8, 6); q.lineTo(40, 18); q.lineTo(8, 30); q.closePath(); }], P.houseRed, 2.2);
      soft(g, [q => { q.moveTo(14, 24); q.lineTo(21, 14); q.lineTo(27, 24); q.closePath(); }], '#f4f8f7', 1.4);
    }); },
    pin() { return makeTexture(32, 32, g => {                      // round pin with an edelweiss
      soft(g, [q => q.arc(16, 16, 13, 0, TAU)], P.gold, 2.2);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; soft(g, [q => q.ellipse(16 + Math.cos(a) * 6, 16 + Math.sin(a) * 6, 3.6, 2.2, a, 0, TAU)], '#fffaf0', 1.2); }
      g.fillStyle = '#e8b66d'; g.beginPath(); g.arc(16, 16, 2.6, 0, TAU); g.fill();
    }); },
    wand() { return makeTexture(28, 62, g => G.art.magic.drawWand(g)); },
    tuch1() { return makeTexture(96, 50, g => G.art.magic.drawKerchief(g, 1)); },
    tuch2() { return makeTexture(96, 50, g => G.art.magic.drawKerchief(g, 2)); },
    tuch3() { return makeTexture(96, 50, g => G.art.magic.drawKerchief(g, 3)); },
    tuch4() { return makeTexture(96, 50, g => G.art.magic.drawKerchief(g, 4)); },
    egg() { return makeTexture(40, 50, g => { shaded(g, q => q.ellipse(20, 28, 15, 20, 0, 0, TAU), '#f1e8d3', '#fffaf0', '#cdbf9f', 5, 35); g.fillStyle = '#5fb3b0'; [[14, 22, 3], [26, 30, 3.4], [17, 38, 2.6], [24, 18, 2.4], [20, 29, 2]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); }); },
    home() { const c = G.state.colors; if ((c.form | 0) || (c.outer | 0) || (c.door | 0)) return makeTexture(72, 54, g => { g.drawImage(G.houseImage(), 0, 10, 72, 42); });     // a custom house: the same look as the player's own
      return makeTexture(72, 54, g => {                     // a mini igloo: ice-block dome with a little arched entrance
      shaded(g, q => { q.moveTo(4, 50); q.bezierCurveTo(4, 8, 68, 8, 68, 50); q.closePath(); }, '#e6f0f4', '#fbfdff', '#a9c1cf', 4, 68);
      g.strokeStyle = '#9db6c5'; g.lineWidth = 1.6; g.beginPath();
      [[16, 30, 56, 30], [10, 40, 62, 40], [30, 16, 30, 30], [46, 16, 46, 30], [22, 30, 22, 40], [38, 30, 38, 40], [52, 30, 52, 40]].forEach(([a, b, c, d]) => { g.moveTo(a, b); g.lineTo(c, d); }); g.stroke();
      soft(g, [q => { q.moveTo(24, 51); q.lineTo(24, 40); q.quadraticCurveTo(36, 27, 48, 40); q.lineTo(48, 51); q.closePath(); }], '#4c6b80', 2.2);
    }); },
    teddy() { return makeTexture(54, 58, g => {
      soft(g, [q => q.arc(14, 16, 7, 0, TAU), q => q.arc(40, 16, 7, 0, TAU)], '#c49a6c', 2);
      soft(g, [q => q.ellipse(27, 42, 17, 14, 0, 0, TAU)], '#c49a6c', 2.5); soft(g, [q => q.ellipse(27, 24, 15, 13, 0, 0, TAU)], '#c49a6c', 2.5);
      soft(g, [q => q.ellipse(27, 29, 7, 5, 0, 0, TAU)], '#e8d2b0', 2);
      g.fillStyle = P.eye; [[21, 22], [33, 22], [27, 27]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.9, 0, TAU); g.fill(); });
    }); },
  };
  G.art.itemTexture = k => A[k]();
  G.art.itemSize = { bow: [60, 40], hat: [64, 56], scarf: [96, 50], boots: [34, 22], ball: [44, 44], boat: [70, 56], teddy: [54, 58], pack1: [40, 50], pack2: [40, 50], case1: [50, 44], case2: [50, 44], egg: [40, 50], home: [72, 54], snowglobe: [40, 46], pennant: [44, 50], pin: [32, 32], glasses: [58, 26], crown: [52, 36], flower: [34, 34], chick: [56, 62] };
})(window.G);
