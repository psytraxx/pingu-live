// art-inside.js — artwork for the inside of the igloo: snow-block walls, floor, door arches, rug, lantern and workbench.
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded, fillPath, gradient } = G.art;
  const TAU = Math.PI * 2;

  const up = () => G.CONFIG.INSIDE_UP * G.home.size();        // the ceiling rises while the house grows
  const wallGrad = (g, h) => { const w = G.paint.wall(); return gradient(g, h, [[0, w[0]], [.4, w[1]], [1, w[2]]]); };
  G.art.inside = {
    sky(g, w, h) { g.fillStyle = wallGrad(g, h); g.fillRect(0, 0, w, h); },
    glow(g, w, h) { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,226,170,.38)'); r.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); },
    none() {},
    wall(g, w, h) {
      const form = G.state.colors.form | 0; if (form > 0 && form <= 3) return G.art.inside.houseWall(g, w, h, form);
      G.art.inside.iceWall(g, w, h);
    },
    iceWall(g, w, h) {         // snow-block courses (tile width 1200 = 12 blocks, so it repeats cleanly)
      g.fillStyle = wallGrad(g, h); g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(40,80,125,.38)'; g.lineWidth = 2.5; g.lineCap = 'round';
      const bh = 52, bw = 100;
      for (let r = 0; r * bh < h + bh; r++) {
        const y = h - r * bh; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        for (let x = (r % 2) * bw / 2; x <= w; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - bh); g.stroke(); }
      }
      const sh = gradient(g, h, [[0, 'rgba(40,80,125,.25)'], [.5, 'rgba(40,80,125,0)']]); g.fillStyle = sh; g.fillRect(0, 0, w, h);
      // low ice ceiling: darker blue blocks with a curved lower edge (screen y 440 and up)
      const cy = h - 340 - up();
      g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, cy); for (let x = w; x >= 0; x -= 10) g.lineTo(x, cy - 12 + 12 * Math.cos(x / w * Math.PI * 2 * 3)); g.closePath(); g.clip();
      g.fillStyle = gradient(g, cy, [[0, '#27496b'], [1, '#3f6d99']]); g.fillRect(0, 0, w, cy + 4);
      g.strokeStyle = 'rgba(15,40,70,.4)'; g.lineWidth = 2.5; for (let r = 0; r * 44 < cy + 44; r++) { const y = cy - r * 44; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (r % 2) * 50; x <= w; x += 100) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 44); g.stroke(); } }
      g.restore();
      g.strokeStyle = 'rgba(15,40,70,.55)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 10) { const yy = cy - 12 + 12 * Math.cos(x / w * Math.PI * 2 * 3); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
    },
    floor(g, w, h) {
      const form = G.state.colors.form | 0; if (form > 0 && form <= 3) return G.art.inside.houseFloor(g, w, h, form);
      { const f = G.paint.floor(); g.fillStyle = gradient(g, h, [[0, f[0]], [1, f[1]]]); g.fillRect(0, 0, w, h); }
      g.fillStyle = 'rgba(40,80,125,.28)'; g.fillRect(0, 0, w, 6);                       // shadow where the wall meets the floor
      g.strokeStyle = 'rgba(60,100,140,.35)'; g.lineWidth = 2;
      for (let x = 0; x < w; x += 150) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 30, h); g.stroke(); }
      g.beginPath(); g.moveTo(0, 62); g.lineTo(w, 62); g.stroke();
    },
  };
  // walls and floors that go with the other house shapes: 1 log cabin (planks), 2 town house (wallpaper + panelling), 3 tent (striped canvas)
  G.art.inside.houseWall = function (g, w, h, form) {
    const t = G.paint.wall(), c = t[1], dark = t[0], lite = t[2], cy = h - 340 - up();
    g.fillStyle = gradient(g, h, [[0, dark], [.45, c], [1, lite]]); g.fillRect(0, 0, w, h);
    if (form === 1) { g.strokeStyle = 'rgba(60,40,28,.32)'; g.lineWidth = 3; for (let x = 0; x < w; x += 70) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.strokeStyle = 'rgba(60,40,28,.12)'; g.lineWidth = 2; for (let x = 0; x < w; x += 70) for (let y = 40; y < h; y += 90) { g.beginPath(); g.moveTo(x + 18, y); g.lineTo(x + 52, y + 4); g.stroke(); } }
    if (form === 2) { g.fillStyle = 'rgba(255,255,255,.16)'; for (let x = 0; x < w; x += 80) g.fillRect(x, 0, 36, h);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, h - 190, w, 104); g.strokeStyle = 'rgba(120,80,64,.3)'; g.lineWidth = 3; g.strokeRect(0, h - 190, w, 104); for (let x = 20; x < w; x += 150) g.strokeRect(x, h - 178, 110, 80); }
    if (form === 3) {                       // inside of a tent: canvas stripes fanning out from the peak, like outside
      const ay = -260;
      for (let px = 0; px < w; px += 300) for (let i = -3; i < 3; i++) { const x0 = px + 150 + i * 50, x1 = x0 + 50, f = k => px + 150 + (k - px - 150) * (h - ay) / (0 - ay);
        g.fillStyle = (i + 3) % 2 ? 'rgba(255,255,255,.38)' : 'rgba(0,0,0,.05)'; g.beginPath(); g.moveTo(px + 150, ay); g.lineTo(px + 150 + (x0 - px - 150) * (h - ay) / (0 - ay) * .5, h); g.lineTo(px + 150 + (x1 - px - 150) * (h - ay) / (0 - ay) * .5, h); g.closePath(); g.fill(); }
      g.strokeStyle = 'rgba(90,55,25,.3)'; g.lineWidth = 3; for (let px = 0; px < w; px += 300) for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(px + 150, ay); g.lineTo(px + 150 + i * 50 * (h - ay) / (0 - ay) * .5, h); g.stroke(); }
    }
    if (form === 1 || form === 2) {        // windows with a view that fits the house: forest for the cabin, city skyline for the town house
      for (let x = 100; x < w; x += 400) {
        const wy = cy + 40, ww = 110, wh = 120;
        g.save(); g.beginPath(); g.rect(x, wy, ww, wh); g.clip();
        g.fillStyle = gradient(g, wy + wh, [[0, '#7fb0e0'], [1, '#d6e9f7']]); g.fillRect(x, wy, ww, wh);
        if (form === 1) { g.fillStyle = '#2f6b45'; for (let i = 0; i < 4; i++) { const tx = x + 12 + i * 28, ty = wy + wh; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + 14, ty - 70 - (i % 2) * 18); g.lineTo(tx + 28, ty); g.fill(); } g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, wy + wh - 10, ww, 10); }
        else { g.fillStyle = '#8a8fa8'; [[8, 70], [38, 90], [66, 60], [88, 80]].forEach(([bx, bh]) => { g.fillRect(x + bx, wy + wh - bh, 24, bh); g.fillStyle = '#ffe9a0'; for (let r = 0; r < bh - 16; r += 16) g.fillRect(x + bx + 6, wy + wh - bh + 8 + r, 5, 7), g.fillRect(x + bx + 15, wy + wh - bh + 8 + r, 5, 7); g.fillStyle = '#8a8fa8'; }); }
        g.restore();
        g.strokeStyle = form === 1 ? '#5a3a20' : '#fffaf0'; g.lineWidth = 8; g.strokeRect(x, wy, ww, wh); g.lineWidth = 4; g.beginPath(); g.moveTo(x + ww / 2, wy); g.lineTo(x + ww / 2, wy + wh); g.moveTo(x, wy + wh / 2); g.lineTo(x + ww, wy + wh / 2); g.stroke();
        g.fillStyle = form === 1 ? '#5a3a20' : '#fffaf0'; g.fillRect(x - 8, wy + wh, ww + 16, 8);
        if (form === 2) { g.fillStyle = 'rgba(190,70,80,.85)'; g.beginPath(); g.moveTo(x - 10, wy - 6); g.lineTo(x + 28, wy - 6); g.quadraticCurveTo(x + 14, wy + 50, x + 24, wy + wh); g.lineTo(x - 10, wy + wh); g.fill(); g.beginPath(); g.moveTo(x + ww + 10, wy - 6); g.lineTo(x + ww - 28, wy - 6); g.quadraticCurveTo(x + ww - 14, wy + 50, x + ww - 24, wy + wh); g.lineTo(x + ww + 10, wy + wh); g.fill(); }
      }
    }
    // ceiling: darker band with a wavy lower edge (beams for the cabin, moulding for the house, scallops for the tent)
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, cy); for (let x = w; x >= 0; x -= 10) g.lineTo(x, form === 3 ? cy - 10 + 10 * Math.abs(Math.sin(x / 60)) : cy - 4); g.closePath(); g.clip();
    g.fillStyle = gradient(g, cy, [[0, G.paint.mix(c, '#000000', .45)], [1, G.paint.mix(c, '#000000', .22)]]); g.fillRect(0, 0, w, cy + 4);
    if (form === 1) { g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += 180) g.fillRect(x, 0, 18, cy); }
    g.restore();
    g.strokeStyle = 'rgba(40,25,18,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, cy - 4); g.lineTo(w, cy - 4); g.stroke();
    if (form === 3) { g.fillStyle = '#7a5230'; g.fillRect(0, 10, w, 12); g.strokeStyle = '#4a3220'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 22); g.lineTo(w, 22); g.stroke();   // ridge pole
      const cols = ['#d8514a', '#f2d06b', '#5aa469', '#5b8fd1']; for (let x = 20, i = 0; x < w; x += 60, i++) { g.fillStyle = cols[i % 4]; g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 40, 24); g.lineTo(x + 20, 62); g.closePath(); g.fill(); } }
  };
  G.art.inside.houseFloor = function (g, w, h, form) {
    const f = G.paint.floor();
    g.fillStyle = gradient(g, h, [[0, f[0]], [1, f[1]]]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,25,18,.28)'; g.fillRect(0, 0, w, 6);
    g.strokeStyle = 'rgba(50,32,22,.35)'; g.lineWidth = 2;
    if (form === 3) { g.fillStyle = 'rgba(30,60,40,.38)'; g.fillRect(0, 0, w, h); g.setLineDash([10, 8]); g.strokeStyle = 'rgba(255,240,200,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 40); g.lineTo(w, 40); g.stroke(); g.setLineDash([]); return; }
    g.beginPath(); g.moveTo(0, 62); g.lineTo(w, 62); g.stroke();
    for (let x = 0; x < w; x += form === 1 ? 150 : 100) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 26, h); g.stroke(); }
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
      g.strokeStyle = P.lamp; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 0); g.lineTo(40, 76); g.stroke(); g.fillStyle = P.lamp; g.fillRect(33, 0, 14, 5);      // hook in the ceiling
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
