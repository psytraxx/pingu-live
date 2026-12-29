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
  const wood = (g, fn, x0, x1) => { const w = G.paint.wood(); shaded(g, fn, w[0], w[1], w[2], x0, x1); };
  const cloth = (g, fn, x0, x1) => { const f = G.paint.fabric(); shaded(g, fn, f[0], f[1], f[2], x0, x1); };
  const SIZE = { chair: [44, 64], table: [96, 64], bed: [120, 64], sofa: [124, 56], shelf: [72, 100], lamp: [34, 100], plant: [44, 70], wardrobe: [70, 96], fireplace: [96, 78] };
  const draw = {
    chair(g, x, b) { wood(g, q => q.roundRect(x + 4, b - 64, 8, 64, 2), x + 4, x + 12); wood(g, q => q.roundRect(x + 4, b - 30, 36, 8, 2), x + 4, x + 40); wood(g, q => q.roundRect(x + 32, b - 24, 6, 24, 2), x + 32, x + 38); wood(g, q => q.roundRect(x + 5, b - 24, 6, 24, 2), x + 5, x + 11); },
    table(g, x, b) { wood(g, q => q.roundRect(x + 8, b - 44, 8, 44, 2), x + 8, x + 16); wood(g, q => q.roundRect(x + 80, b - 44, 8, 44, 2), x + 80, x + 88); wood(g, q => q.roundRect(x, b - 54, 96, 12, 4), x, x + 96);
      soft(g, [q => q.ellipse(x + 48, b - 62, 9, 8, 0, 0, TAU)], '#d8dde0', 2);                 // a mug on the table
    },
    bed(g, x, b) { wood(g, q => q.roundRect(x, b - 58, 10, 58, 3), x, x + 10); wood(g, q => q.roundRect(x + 110, b - 40, 10, 40, 3), x + 110, x + 120); wood(g, q => q.roundRect(x, b - 28, 120, 14, 3), x, x + 120);
      soft(g, [q => q.roundRect(x + 8, b - 42, 104, 16, 7)], P.cream, 2.5);                      // mattress
      cloth(g, q => q.roundRect(x + 44, b - 50, 68, 22, 8), x + 44, x + 112);                    // blanket
      g.strokeStyle = 'rgba(241,232,211,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 70, b - 49); g.lineTo(x + 70, b - 29); g.stroke();
      soft(g, [q => q.ellipse(x + 26, b - 46, 15, 8, 0, 0, TAU)], '#f4efe3', 2.5);                // pillow
    },
    sofa(g, x, b) { wood(g, q => q.roundRect(x + 6, b - 12, 10, 12, 2), x + 6, x + 16); wood(g, q => q.roundRect(x + 108, b - 12, 10, 12, 2), x + 108, x + 118);
      cloth(g, q => q.roundRect(x + 6, b - 52, 112, 38, 12), x + 6, x + 118);                  // back
      cloth(g, q => q.roundRect(x + 14, b - 32, 96, 22, 8), x + 14, x + 110);                  // seat
      cloth(g, q => q.roundRect(x, b - 40, 20, 34, 9), x, x + 20); cloth(g, q => q.roundRect(x + 104, b - 40, 20, 34, 9), x + 104, x + 124);   // arms
      g.strokeStyle = 'rgba(40,30,25,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 62, b - 32); g.lineTo(x + 62, b - 12); g.stroke();
    },
    shelf(g, x, b) { wood(g, q => q.roundRect(x + 2, b - 100, 8, 100, 2), x + 2, x + 10); wood(g, q => q.roundRect(x + 62, b - 100, 8, 100, 2), x + 62, x + 70);
      [96, 66, 36, 6].forEach(y => wood(g, q => q.roundRect(x + 2, b - y - 4, 68, 6, 2), x + 2, x + 70));
      ['#c9776b', '#7fa6b2', '#e8b66d', '#8fb98a', '#b59ad0'].forEach((c, i) => soft(g, [q => q.roundRect(x + 14 + i * 9, b - 90, 8, 26, 2)], c, 1.8));     // books
      soft(g, [q => q.roundRect(x + 14, b - 60, 14, 20, 4)], '#e8e2d2', 1.8); soft(g, [q => q.ellipse(x + 52, b - 46, 9, 10, 0, 0, TAU)], '#d8dde0', 1.8);
      soft(g, [q => q.roundRect(x + 18, b - 30, 12, 24, 3), q => q.roundRect(x + 38, b - 28, 10, 22, 3)], '#a7c7a0', 1.8);
    },
    lamp(g, x, b) { fillPath(g, q => q.ellipse(x + 17, b - 2, 14, 4, 0, 0, TAU), 'rgba(70,100,130,.22)'); wood(g, q => q.roundRect(x + 14, b - 74, 6, 74, 2), x + 14, x + 20); wood(g, q => q.roundRect(x + 5, b - 6, 24, 6, 3), x + 5, x + 29);
      const lg = g.createRadialGradient(x + 17, b - 84, 4, x + 17, b - 84, 36); lg.addColorStop(0, 'rgba(255,226,160,.7)'); lg.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lg; g.fillRect(x - 20, b - 125, 74, 80);
      soft(g, [q => { q.moveTo(x + 2, b - 70); q.lineTo(x + 32, b - 70); q.lineTo(x + 26, b - 98); q.lineTo(x + 8, b - 98); q.closePath(); }], P.windowLit, 2.2);
    },
    plant(g, x, b) { [[-12, -44, -4], [0, -56, 0], [12, -44, 6]].forEach(([dx, dy, r]) => soft(g, [q => q.ellipse(x + 22 + dx, b + dy, 8, 18, r * .12, 0, TAU)], '#7fb27a', 2.2));
      soft(g, [q => q.ellipse(x + 22 - 6, b - 34, 7, 14, -.5, 0, TAU)], '#9fcb92', 2);
      shaded(g, q => { q.moveTo(x + 8, b - 28); q.lineTo(x + 36, b - 28); q.lineTo(x + 32, b); q.lineTo(x + 12, b); q.closePath(); }, '#c9776b', '#e0a595', '#8f4f45', x + 8, x + 36);
      soft(g, [q => q.roundRect(x + 6, b - 32, 32, 8, 3)], '#d98c7d', 2);
    },
    wardrobe(g, x, b) { wood(g, q => q.roundRect(x + 2, b - 96, 66, 92, 4), x + 2, x + 68); wood(g, q => q.roundRect(x, b - 100, 70, 8, 3), x, x + 70); wood(g, q => q.roundRect(x + 6, b - 6, 10, 6, 2), x + 6, x + 16); wood(g, q => q.roundRect(x + 54, b - 6, 10, 6, 2), x + 54, x + 64);
      g.strokeStyle = 'rgba(40,30,25,.4)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 35, b - 90); g.lineTo(x + 35, b - 10); g.stroke();
      g.fillStyle = P.gold; [[28, 52], [42, 52]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x + dx, b - dy, 3.5, 0, TAU); g.fill(); });
    },
    fireplace(g, x, b) { shaded(g, q => q.roundRect(x + 2, b - 74, 92, 74, 5), '#b9b2a6', '#d8d2c6', '#8d877c', x + 2, x + 94); wood(g, q => q.roundRect(x - 4, b - 82, 104, 10, 3), x - 4, x + 100);
      g.strokeStyle = 'rgba(70,64,56,.35)'; g.lineWidth = 2; [-48, -30].forEach(y => { g.beginPath(); g.moveTo(x + 4, b + y); g.lineTo(x + 92, b + y); g.stroke(); });
      soft(g, [q => q.roundRect(x + 24, b - 52, 48, 46, [22, 22, 0, 0])], '#3a2c28', 2.2);
      const f = g.createRadialGradient(x + 48, b - 12, 2, x + 48, b - 12, 30); f.addColorStop(0, '#ffe9a0'); f.addColorStop(.5, '#f2a24a'); f.addColorStop(1, 'rgba(231,100,60,0)'); g.fillStyle = f; g.fillRect(x + 20, b - 56, 56, 52);
      soft(g, [q => { q.moveTo(x + 36, b - 8); q.quadraticCurveTo(x + 32, b - 30, x + 48, b - 44); q.quadraticCurveTo(x + 62, b - 28, x + 60, b - 8); q.closePath(); }], '#f08a3c', 1.8);
    },
  };
  // single furniture piece as a sprite (for the interior world): 'chair' | 'table' | 'bed'
  const furnSize = k => [SIZE[k][0] + 16, SIZE[k][1] + 26];
  function furnitureTexture(k) { const [w, h] = furnSize(k); return makeTexture(w, h, g => draw[k](g, 8, h - 8)); }
  // walls of the other house shapes in the small picture: 1 log cabin (planks), 2 town house (wallpaper), 3 tent (canvas stripes)
  function room(g, W, floor, form, eave) {
    const cx = W / 2;
    if (form === 3) { for (let i = -7; i < 7; i += 2) { g.fillStyle = 'rgba(255,255,255,.34)'; g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx + i * 60, floor); g.lineTo(cx + (i + 1) * 60, floor); g.closePath(); g.fill(); } return; }
    if (form === 1) { g.strokeStyle = 'rgba(60,40,28,.3)'; for (let x = 20; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, floor); g.stroke(); } }
    else { g.fillStyle = 'rgba(255,255,255,.22)'; for (let x = 6; x < W; x += 40) g.fillRect(x, 0, 18, floor); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, floor - 56, W, 56); }
    const c = G.paint.wall()[0]; g.fillStyle = G.paint.mix(c, '#000000', .2); g.fillRect(0, eave - 4, W, 8);               // beam where the roof begins
    const fr = form === 1 ? '#5a3a20' : '#fffaf0';
    [70, W - 130].forEach(x => { g.fillStyle = '#a9cbe6'; g.fillRect(x, eave + 18, 60, 52); g.strokeStyle = fr; g.lineWidth = 5; g.strokeRect(x, eave + 18, 60, 52); g.lineWidth = 3; g.beginPath(); g.moveTo(x + 30, eave + 18); g.lineTo(x + 30, eave + 70); g.moveTo(x, eave + 44); g.lineTo(x + 60, eave + 44); g.stroke(); });
  }
  // paint the inside of the igloo with the owned furniture lined up on the floor
  function interior(g, W, H, counts) {
    const cx = W / 2, R = W / 2 - 6, floor = H - 36;
    const sea = G.state.house === 'sea', form = sea ? 0 : G.state.colors.form | 0, eave = [0, 120, 104, 170][form] || 0;       // the picture shows the room of the chosen house shape: dome, room with a gable roof, or tent
    const dome = q => { q.moveTo(cx - R, H); if (form) { q.lineTo(cx - R, eave); q.lineTo(cx, 6); q.lineTo(cx + R, eave); } else { q.lineTo(cx - R, floor); q.arc(cx, floor, R, Math.PI, 2 * Math.PI); } q.lineTo(cx + R, H); q.closePath(); };
    const glow = g.createRadialGradient(cx, 90, 10, cx, 120, R); { const w = G.paint.wall(); glow.addColorStop(0, '#f6e2b6'); glow.addColorStop(.6, w[2]); glow.addColorStop(1, w[1]); }
    soft(g, [dome], '#d9d6c6', 3);
    g.save(); g.beginPath(); dome(g); g.clip(); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(105,135,160,.35)'; g.lineWidth = 2;
    if (sea) G.art.seahouse.room(g, W, floor); else if (form) room(g, W, floor, form, eave);
    else for (let r = 1; r < 6; r++) { const y = floor - r * 40; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); const bw = 70; for (let x = (r % 2) * bw / 2; x < W; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 40); g.stroke(); } }
    fillPath(g, q => q.rect(0, floor, W, H - floor), form === 3 ? G.paint.first('floor')[1] : G.paint.floor()[0]);                                  // floor
    { const r = G.paint.rug(); fillPath(g, q => q.ellipse(cx, floor + 16, 190, 16, 0, 0, TAU), r[0]); fillPath(g, q => q.ellipse(cx, floor + 16, 150, 11, 0, 0, TAU), r[1]); }   // rug
    g.restore();
    // hanging lantern
    g.strokeStyle = P.lamp; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx, 40); g.stroke();
    const lg = g.createRadialGradient(cx, 52, 2, cx, 52, 46); lg.addColorStop(0, 'rgba(255,226,160,.8)'); lg.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lg; g.fillRect(cx - 50, 6, 100, 100);
    soft(g, [q => q.roundRect(cx - 9, 40, 18, 22, 4)], P.windowLit, 2.5);
    // furniture in a row: beds, tables, chairs (scaled down if there are many)
    const items = []; ['bed', 'sofa', 'wardrobe', 'shelf', 'fireplace', 'table', 'chair', 'lamp', 'plant'].forEach(k => { for (let i = 0; i < Math.min(counts[k] || 0, 6); i++) items.push(k); });
    const gap = 14, total = items.reduce((a, k) => a + SIZE[k][0] + gap, -gap), sc = Math.min(1, (W - 70) / Math.max(1, total));
    g.save(); g.translate(cx, floor + 24); g.scale(sc, sc);
    let x = -total / 2; items.forEach(k => { draw[k](g, x, 0); x += SIZE[k][0] + gap; });
    g.restore();
  }
  function interiorTexture(counts) { return makeTexture(480, 300, (g, w, h) => interior(g, w, h, counts)); }

  G.art.furnitureTexture = furnitureTexture; G.art.furnSize = furnSize; G.art.logTexture = logTexture; G.art.moundTexture = moundTexture; G.art.interiorTexture = interiorTexture;
})(window.G);
