// art-treasure.js — the treasure hunt: the polar bear with the map (next to the train in the ice world), the faint glow on the ground at the hiding place and the open chest that pops up when it is found.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded, fillPath } = G.art, K = G.art.critters;
  const TAU = Math.PI * 2, FUR = ['#eef0ea', '#ffffff', '#c4cdd1'];
  const A = G.art.treasure = {};
  A.bearTexture = () => K.pair(130, 158, (g, closed) => {
    fillPath(g, q => q.ellipse(65, 151, 56, 6, 0, 0, TAU), 'rgba(70,100,130,.22)');
    K.bear(g, closed);
    [[42, 146], [88, 146]].forEach(([x, y]) => K.body(g, q => q.ellipse(x, y, 19, 9, 0, 0, TAU), FUR, x - 19, y - 9, x + 19, y + 9));                    // feet
    K.body(g, q => { q.moveTo(38, 108); q.quadraticCurveTo(65, 101, 92, 108); q.lineTo(90, 137); q.quadraticCurveTo(65, 131, 40, 137); q.closePath(); }, [P.sand, P.cream, P.ochre], 38, 104, 92, 137, 2.2);      // the map
    g.strokeStyle = P.wood; g.lineWidth = 2.4; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(49, 127); g.quadraticCurveTo(55, 112, 64, 121); g.stroke(); g.setLineDash([]);
    g.strokeStyle = P.houseRed; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 113); g.lineTo(79, 122); g.moveTo(79, 113); g.lineTo(70, 122); g.stroke();
    [[34, 119, .4], [96, 119, -.4]].forEach(([x, y, r]) => K.body(g, q => q.ellipse(x, y, 10, 13, r, 0, TAU), FUR, x - 10, y - 13, x + 10, y + 13));        // paws hold it
  });
  A.glowTexture = () => makeTexture(170, 90, g => {               // soft warm light on the ground with a few tiny sparks
    g.save(); g.translate(85, 72); g.scale(1, .34); const f = g.createRadialGradient(0, 0, 4, 0, 0, 80); f.addColorStop(0, 'rgba(240,190,105,.95)'); f.addColorStop(.45, 'rgba(240,190,105,.45)'); f.addColorStop(1, 'rgba(240,190,105,0)'); g.fillStyle = f; g.fillRect(-85, -85, 170, 170); g.restore();
    const u = g.createLinearGradient(0, 72, 0, 14); u.addColorStop(0, 'rgba(242,200,125,.45)'); u.addColorStop(1, 'rgba(242,200,125,0)'); fillPath(g, q => { q.moveTo(50, 72); q.quadraticCurveTo(46, 40, 34, 12); q.lineTo(136, 12); q.quadraticCurveTo(124, 40, 120, 72); q.closePath(); }, u);
    [[62, 44, 2], [84, 28, 2.4], [104, 48, 1.8], [94, 58, 1.6], [73, 60, 1.6]].forEach(([x, y, r]) => fillPath(g, q => q.arc(x, y, r, 0, TAU), 'rgba(250,226,170,.9)'));
  });
  A.W = 92; A.H = 84;
  A.chestTexture = open => makeTexture(A.W, A.H, g => {
    const wood = [P.wood, P.woodLit, P.woodShade];
    if (open) {
      const gl = g.createRadialGradient(46, 36, 4, 46, 36, 42); gl.addColorStop(0, 'rgba(242,194,122,.75)'); gl.addColorStop(1, 'rgba(242,194,122,0)'); g.fillStyle = gl; g.fillRect(0, 0, A.W, A.H);
      shaded(g, q => { q.moveTo(15, 40); q.lineTo(18, 24); q.quadraticCurveTo(46, 8, 74, 24); q.lineTo(77, 40); q.closePath(); }, P.woodShade, P.wood, '#523c2d', 15, 77);         // lid, tipped back
      [[30, 38], [46, 34], [62, 38], [38, 42], [55, 42]].forEach(([x, y]) => soft(g, [q => q.arc(x, y, 7, 0, TAU)], P.gold, 1.8));
      soft(g, [q => { q.moveTo(46, 36); q.bezierCurveTo(28, 23, 38, 12, 46, 20); q.bezierCurveTo(54, 12, 64, 23, 46, 36); q.closePath(); }], P.houseRed, 2);                       // a heart on the gold
    } else {
      shaded(g, q => { q.moveTo(13, 44); q.lineTo(13, 34); q.quadraticCurveTo(15, 19, 32, 18); q.lineTo(60, 18); q.quadraticCurveTo(77, 19, 79, 34); q.lineTo(79, 44); q.closePath(); }, ...wood, 13, 79);
      [26, 60].forEach(x => soft(g, [q => q.rect(x, 18, 6, 26)], P.gold, 1.6));
    }
    shaded(g, q => q.roundRect(12, 42, 68, 34, 4), ...wood, 12, 80);
    g.strokeStyle = 'rgba(60,40,28,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 56); g.lineTo(78, 56); g.stroke();
    [26, 60].forEach(x => soft(g, [q => q.rect(x, 43, 6, 32)], P.gold, 1.6));
    soft(g, [q => q.roundRect(39, 38, 14, 15, 3)], P.gold, 1.8); fillPath(g, q => q.arc(46, 46, 2.4, 0, TAU), P.woodShade);
    shaded(g, q => { q.moveTo(1, 83); q.quadraticCurveTo(6, 64, 24, 60); q.quadraticCurveTo(38, 57, 50, 65); q.quadraticCurveTo(68, 54, 82, 66); q.quadraticCurveTo(90, 72, 91, 83); q.closePath(); }, P.snowMid, P.snow, P.snowMid, 1, 91);     // snow drift in front
  });
})(window.G);
