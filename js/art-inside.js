// art-inside.js — artwork for the inside of the igloo: snow-block walls, floor, door arches, rug, lantern and workbench.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded, fillPath, gradient } = G.art;
  const TAU = Math.PI * 2;

  const wallGrad = (g, h) => { const w = G.paint.wall(); return gradient(g, h, [[0, w[0]], [.4, w[1]], [1, w[2]]]); };
  G.art.inside = {
    sky(g, w, h) { g.fillStyle = wallGrad(g, h); g.fillRect(0, 0, w, h); },
    glow(g, w, h) { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,226,170,.38)'); r.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); },
    none() {},
    wall(g, w, h) {            // snow-block courses (tile width 1200 = 12 blocks, so it repeats cleanly)
      g.fillStyle = wallGrad(g, h); g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(40,80,125,.38)'; g.lineWidth = 2.5; g.lineCap = 'round';
      const bh = 52, bw = 100;
      for (let r = 0; r * bh < h + bh; r++) {
        const y = h - r * bh; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        for (let x = (r % 2) * bw / 2; x <= w; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - bh); g.stroke(); }
      }
      const sh = gradient(g, h, [[0, 'rgba(40,80,125,.25)'], [.5, 'rgba(40,80,125,0)']]); g.fillStyle = sh; g.fillRect(0, 0, w, h);
      // low ice ceiling: darker blue blocks with a curved lower edge (screen y 440 and up)
      const cy = h - 340;
      g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, cy); for (let x = w; x >= 0; x -= 10) g.lineTo(x, cy - 12 + 12 * Math.cos(x / w * Math.PI * 2 * 3)); g.closePath(); g.clip();
      g.fillStyle = gradient(g, cy, [[0, '#27496b'], [1, '#3f6d99']]); g.fillRect(0, 0, w, cy + 4);
      g.strokeStyle = 'rgba(15,40,70,.4)'; g.lineWidth = 2.5; for (let r = 0; r * 44 < cy + 44; r++) { const y = cy - r * 44; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (r % 2) * 50; x <= w; x += 100) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 44); g.stroke(); } }
      g.restore();
      g.strokeStyle = 'rgba(15,40,70,.55)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 10) { const yy = cy - 12 + 12 * Math.cos(x / w * Math.PI * 2 * 3); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
    },
    floor(g, w, h) {
      { const f = G.paint.floor(); g.fillStyle = gradient(g, h, [[0, f[0]], [1, f[1]]]); g.fillRect(0, 0, w, h); }
      g.fillStyle = 'rgba(40,80,125,.28)'; g.fillRect(0, 0, w, 6);                       // shadow where the wall meets the floor
      g.strokeStyle = 'rgba(60,100,140,.35)'; g.lineWidth = 2;
      for (let x = 0; x < w; x += 150) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 30, h); g.stroke(); }
      g.beginPath(); g.moveTo(0, 62); g.lineTo(w, 62); g.stroke();
    },
  };
  // door arch: bright snowy daylight seen through the opening
  G.art.inside.doorTexture = function (daylight) {
    const W = 190, H = 230;
    return makeTexture(W, H, g => {
      const cx = W / 2, arch = (a, top) => q => { q.moveTo(cx - a, H - 8); q.lineTo(cx - a, top + a); q.arc(cx, top + a, a, Math.PI, 0); q.lineTo(cx + a, H - 8); q.closePath(); };
      shaded(g, arch(88, 8), P.snowMid, '#f6fafb', P.bellyShade, cx - 88, cx + 88);
      const o = arch(58, 40);
      soft(g, [o], daylight ? '#eef6fa' : '#6d5a48', 2.5);
      g.save(); g.beginPath(); o(g); g.clip();
      g.fillStyle = daylight ? gradient(g, H, [[0, '#cfe3ee'], [.7, '#f4fafc'], [1, '#e4eef3']]) : gradient(g, H, [[0, '#8a7058'], [1, '#c79b68']]);
      g.fillRect(0, 0, W, H); g.restore();
    });
  };
  G.art.inside.rugTexture = function () {
    return makeTexture(520, 40, g => { const r = G.paint.rug(); fillPath(g, q => q.ellipse(260, 20, 250, 16, 0, 0, TAU), r[0]); fillPath(g, q => q.ellipse(260, 20, 205, 11, 0, 0, TAU), r[1]); });
  };
  G.art.inside.lanternTexture = function () {
    return makeTexture(80, 150, g => {
      g.strokeStyle = P.lamp; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 0); g.lineTo(40, 76); g.stroke();
      const lg = g.createRadialGradient(40, 96, 2, 40, 96, 40); lg.addColorStop(0, 'rgba(255,226,160,.85)'); lg.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lg; g.fillRect(0, 56, 80, 94);
      soft(g, [q => q.roundRect(30, 76, 20, 26, 5)], P.windowLit, 2.5);
    });
  };
  // wooden chest with the lid open and teddies' heads peeking out (n = how many teddies, shown up to 3)
  G.art.inside.chestTexture = function (n) {
    return makeTexture(90, 80, g => {
      fillPath(g, q => q.ellipse(45, 74, 40, 5, 0, 0, TAU), 'rgba(70,100,130,.22)');
      for (let i = 0; i < Math.min(n, 3); i++) { const tx = G.art.itemTexture('teddy'); g.drawImage(tx.image, 14 + i * 22, 2 - (i === 1 ? 4 : 0), 34, 36); }
      shaded(g, q => q.roundRect(6, 32, 78, 40, 5), P.wood, P.woodLit, P.woodShade, 6, 84);
      g.strokeStyle = 'rgba(60,40,28,.35)'; g.lineWidth = 2; [46, 58].forEach(y => { g.beginPath(); g.moveTo(10, y); g.lineTo(80, y); g.stroke(); });
      soft(g, [q => q.roundRect(4, 30, 82, 10, 4)], P.woodLit, 2.2); soft(g, [q => q.roundRect(38, 36, 14, 14, 3)], P.gold, 1.8);
    });
  };
  // workbench: a table with a log and a saw on it (opens the build panel)
  G.art.inside.benchTexture = function () {
    return makeTexture(170, 110, g => {
      fillPath(g, q => q.ellipse(85, 102, 78, 6, 0, 0, TAU), 'rgba(70,100,130,.22)');
      const w = (fn, a, b) => shaded(g, fn, P.wood, P.woodLit, P.woodShade, a, b);
      w(q => q.roundRect(14, 50, 12, 52, 2), 14, 26); w(q => q.roundRect(144, 50, 12, 52, 2), 144, 156); w(q => q.roundRect(6, 38, 158, 16, 4), 6, 164);
      w(q => q.roundRect(26, 16, 66, 22, 9), 26, 92); soft(g, [q => q.ellipse(92, 27, 7, 11, 0, 0, TAU)], '#d6b88c', 2.5);
      w(q => q.roundRect(100, 24, 22, 14, 5), 100, 122);
      soft(g, [q => { q.moveTo(126, 34); q.lineTo(154, 20); q.lineTo(158, 28); q.lineTo(130, 38); q.closePath(); }], '#c7d0d6', 2.5);
    });
  };
})(window.G);
