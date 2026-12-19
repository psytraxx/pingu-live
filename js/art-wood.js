// art-wood.js — firewood logs (collectable) and the furniture (chair, table, bed) shown inside the igloo.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded, fillPath } = G.art;
  const TAU = Math.PI * 2;

  // a short log lying on the snow, with the end grain showing on the right
  function logTexture() {
    return makeTexture(76, 34, g => {
      fillPath(g, q => q.ellipse(38, 30, 34, 4, 0, 0, TAU), 'rgba(70,100,130,.22)');
      shaded(g, q => q.roundRect(6, 6, 56, 22, 8), P.wood, P.woodLit, P.woodShade, 6, 62);
      g.strokeStyle = 'rgba(60,40,28,.35)'; g.lineWidth = 2; [12, 17, 22].forEach(y => { g.beginPath(); g.moveTo(14, y); g.lineTo(54, y); g.stroke(); });
      soft(g, [q => q.ellipse(62, 17, 8, 11, 0, 0, TAU)], '#d6b88c', 2.5);             // cut end
      g.strokeStyle = 'rgba(138,107,82,.8)'; g.lineWidth = 1.5; [[6, 8], [3, 5]].forEach(([rx, ry]) => { g.beginPath(); g.ellipse(62, 17, rx, ry, 0, 0, TAU); g.stroke(); });
      soft(g, [q => q.ellipse(36, 6, 6, 3, 0, 0, TAU)], P.snow, 2);                     // a bit of snow on top
    });
  }

  // a snow mound (hides a log; only a bit of wood peeks out when `peek` is set)
  function moundTexture(seed) {
    return makeTexture(130, 62, g => {
      fillPath(g, q => q.ellipse(65, 54, 60, 6, 0, 0, TAU), 'rgba(70,100,130,.2)');
      shaded(g, q => { q.moveTo(6, 54); q.bezierCurveTo(14, 18 + seed * 4, 46, 6, 70, 8 + seed * 3); q.bezierCurveTo(100, 10, 120, 30, 124, 54); q.closePath(); }, P.snowMid, '#f6fafb', P.bellyShade, 6, 124);
    });
  }
  // ---- furniture: each draw*(g, x, base) paints one piece standing on y = base, left edge at x ----
  const wood = (g, fn, x0, x1) => shaded(g, fn, P.wood, P.woodLit, P.woodShade, x0, x1);
  const SIZE = { chair: [44, 64], table: [96, 64], bed: [120, 64] };
  const draw = {
    chair(g, x, b) { wood(g, q => q.roundRect(x + 4, b - 64, 8, 64, 2), x + 4, x + 12); wood(g, q => q.roundRect(x + 4, b - 30, 36, 8, 2), x + 4, x + 40); wood(g, q => q.roundRect(x + 32, b - 24, 6, 24, 2), x + 32, x + 38); wood(g, q => q.roundRect(x + 5, b - 24, 6, 24, 2), x + 5, x + 11); },
    table(g, x, b) { wood(g, q => q.roundRect(x + 8, b - 44, 8, 44, 2), x + 8, x + 16); wood(g, q => q.roundRect(x + 80, b - 44, 8, 44, 2), x + 80, x + 88); wood(g, q => q.roundRect(x, b - 54, 96, 12, 4), x, x + 96);
      soft(g, [q => q.ellipse(x + 48, b - 62, 9, 8, 0, 0, TAU)], '#d8dde0', 2);                 // a mug on the table
    },
    bed(g, x, b) { wood(g, q => q.roundRect(x, b - 58, 10, 58, 3), x, x + 10); wood(g, q => q.roundRect(x + 110, b - 40, 10, 40, 3), x + 110, x + 120); wood(g, q => q.roundRect(x, b - 28, 120, 14, 3), x, x + 120);
      soft(g, [q => q.roundRect(x + 8, b - 42, 104, 16, 7)], P.cream, 2.5);                      // mattress
      soft(g, [q => q.roundRect(x + 44, b - 50, 68, 22, 8)], P.houseRed, 2.5);                    // blanket
      g.strokeStyle = 'rgba(241,232,211,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 70, b - 49); g.lineTo(x + 70, b - 29); g.stroke();
      soft(g, [q => q.ellipse(x + 26, b - 46, 15, 8, 0, 0, TAU)], '#f4efe3', 2.5);                // pillow
    },
  };
  // single furniture piece as a sprite (for the interior world): 'chair' | 'table' | 'bed'
  const furnSize = k => [SIZE[k][0] + 16, 90];
  function furnitureTexture(k) { const [w, h] = furnSize(k); return makeTexture(w, h, g => draw[k](g, 8, h - 8)); }
  // paint the inside of the igloo with the owned furniture lined up on the floor
  function interior(g, W, H, counts) {
    const cx = W / 2, R = W / 2 - 6, floor = H - 36;
    const dome = q => { q.moveTo(cx - R, H); q.lineTo(cx - R, floor); q.arc(cx, floor, R, Math.PI, 2 * Math.PI); q.lineTo(cx + R, H); q.closePath(); };
    const glow = g.createRadialGradient(cx, 90, 10, cx, 120, R); glow.addColorStop(0, '#f6e2b6'); glow.addColorStop(.6, '#d9d6c6'); glow.addColorStop(1, '#9fb6c4');
    soft(g, [dome], '#d9d6c6', 3);
    g.save(); g.beginPath(); dome(g); g.clip(); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(105,135,160,.35)'; g.lineWidth = 2;
    for (let r = 1; r < 6; r++) { const y = floor - r * 40; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); const bw = 70; for (let x = (r % 2) * bw / 2; x < W; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 40); g.stroke(); } }
    fillPath(g, q => q.rect(0, floor, W, H - floor), '#b9c7cf');                                  // floor
    fillPath(g, q => q.ellipse(cx, floor + 16, 190, 16, 0, 0, TAU), '#c9776b'); fillPath(g, q => q.ellipse(cx, floor + 16, 150, 11, 0, 0, TAU), '#e0b9a8');   // rug
    g.restore();
    // hanging lantern
    g.strokeStyle = P.lamp; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx, 40); g.stroke();
    const lg = g.createRadialGradient(cx, 52, 2, cx, 52, 46); lg.addColorStop(0, 'rgba(255,226,160,.8)'); lg.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lg; g.fillRect(cx - 50, 6, 100, 100);
    soft(g, [q => q.roundRect(cx - 9, 40, 18, 22, 4)], P.windowLit, 2.5);
    // furniture in a row: beds, tables, chairs (scaled down if there are many)
    const items = []; ['bed', 'table', 'chair'].forEach(k => { for (let i = 0; i < Math.min(counts[k] || 0, 6); i++) items.push(k); });
    const gap = 14, total = items.reduce((a, k) => a + SIZE[k][0] + gap, -gap), sc = Math.min(1, (W - 70) / Math.max(1, total));
    g.save(); g.translate(cx, floor + 24); g.scale(sc, sc);
    let x = -total / 2; items.forEach(k => { draw[k](g, x, 0); x += SIZE[k][0] + gap; });
    g.restore();
  }
  function interiorTexture(counts) { return makeTexture(480, 300, (g, w, h) => interior(g, w, h, counts)); }

  G.art.furnitureTexture = furnitureTexture; G.art.furnSize = furnSize; G.art.logTexture = logTexture; G.art.moundTexture = moundTexture; G.art.interiorTexture = interiorTexture;
})(window.G);
