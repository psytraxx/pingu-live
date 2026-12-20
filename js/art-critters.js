// art-critters.js — every animal character (except the player's penguin, built in hero.js) drawn in the penguin's style:
// one soft rounded shape per body part, a gentle light-to-shade gradient, thin warm outline, big glossy eyes with two highlights,
// rosy cheeks. Each character texture comes as a pair (eyes open / eyes closed) so the animals can blink (see G.blinkTick).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, INK, makeTexture } = G.art;
  const TAU = Math.PI * 2;
  const K = {};

  // ---------- the shared kit ----------
  K.body = (g, path, cols, x0, y0, x1, y1, lw = 3) => {           // cols = [base, lit, shade]; light from top-left
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, cols[1]); gr.addColorStop(.5, cols[0]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; g.beginPath(); path(g); g.fill();
    if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); path(g); g.stroke(); }
  };
  K.flat = (g, path, col, lw = 2.5) => { g.fillStyle = col; g.beginPath(); path(g); g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); path(g); g.stroke(); } };
  K.clip = (g, path, fn) => { g.save(); g.beginPath(); path(g); g.clip(); fn(); g.restore(); };
  K.eye = (g, x, y, r, closed) => {                                // the penguin's eye: dark oval, big highlight top-right, small one bottom-left
    g.lineCap = 'round';
    if (closed) { g.strokeStyle = P.eye; g.lineWidth = Math.max(1.4, r * .36); g.beginPath(); g.arc(x, y - r * .45, r * .85, .18 * Math.PI, .82 * Math.PI); g.stroke(); return; }
    g.fillStyle = P.eye; g.beginPath(); g.ellipse(x, y, r * .9, r * 1.08, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + r * .3, y - r * .42, r * .34, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - r * .3, y + r * .45, r * .15, 0, TAU); g.fill();
  };
  K.cheek = (g, x, y, rx = 6, ry = 4) => { g.fillStyle = P.cheek; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
  K.nose = (g, x, y, rx, ry) => { g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - rx * .3, y - ry * .35, rx * .35, ry * .25, 0, 0, TAU); g.fill(); };
  K.smile = (g, x, y, w, lw = 2) => { g.strokeStyle = P.eye; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(x - w / 2, y, w / 2, .15 * Math.PI, .85 * Math.PI); g.arc(x + w / 2, y, w / 2, .15 * Math.PI, .85 * Math.PI); g.stroke(); };
  K.grin = (g, x, y, w, lw = 2) => { g.strokeStyle = P.eye; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - w * .5, w * .7, .25 * Math.PI, .75 * Math.PI); g.stroke(); };
  K.scarf = (g, y, x0, x1, sag, col, dark) => {                  // a soft scarf around the neck with a hanging end
    const path = q => { q.moveTo(x0, y); q.quadraticCurveTo((x0 + x1) / 2, y + sag, x1, y); q.lineTo(x1 - 2, y + 11); q.quadraticCurveTo((x0 + x1) / 2, y + sag + 12, x0 + 2, y + 11); q.closePath(); };
    K.body(g, path, [col, '#ffffff55', dark], x0, y, x1, y + 20, 2.5);
    const ex = x0 + (x1 - x0) * .68, ey = y + sag * .8;
    K.body(g, q => { q.moveTo(ex, ey); q.lineTo(ex + 12, ey); q.lineTo(ex + 14, ey + 24); q.quadraticCurveTo(ex + 7, ey + 28, ex + 2, ey + 24); q.closePath(); }, [col, col, dark], ex, ey, ex + 14, ey + 28, 2.2);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; [8, 16].forEach(d => { g.beginPath(); g.moveTo(ex + 1.5, ey + d); g.lineTo(ex + 13, ey + d); g.stroke(); });
  };
  K.pair = (w, h, draw) => { const open = makeTexture(w, h, g => { g.lineJoin = 'round'; draw(g, false); }); open.userData.closed = makeTexture(w, h, g => { g.lineJoin = 'round'; draw(g, true); }); return open; };

  // ---------- polar bear (fish market) ----------
  const FURW = ['#eef0ea', '#ffffff', '#c4cdd1'];
  K.bear = (g, c) => {
    K.body(g, q => q.ellipse(65, 108, 50, 40, 0, 0, TAU), FURW, 20, 70, 115, 140);
    [[36, 24], [94, 24]].forEach(([x, y]) => { K.body(g, q => q.arc(x, y, 12, 0, TAU), FURW, x - 12, y - 12, x + 12, y + 12); K.flat(g, q => q.arc(x, y + 1, 6, 0, TAU), '#dcc2bd', 0); });
    K.body(g, q => q.ellipse(65, 54, 39, 34, 0, 0, TAU), FURW, 26, 20, 104, 90);
    K.flat(g, q => q.ellipse(67, 70, 17, 12, 0, 0, TAU), '#f4ead8', 2.2);
    K.nose(g, 67, 63, 7, 5); K.smile(g, 67, 70, 7);
    K.eye(g, 49, 50, 7.5, c); K.eye(g, 85, 50, 7.2, c);
    K.cheek(g, 40, 66); K.cheek(g, 94, 66);
    K.scarf(g, 84, 26, 104, 10, '#c9776b', '#97473c');
  };
  // ---------- seals: the toy shop seal and the spotted twin brothers at the airport ----------
  const SEAL = q => { q.moveTo(65, 16); q.bezierCurveTo(104, 16, 114, 66, 112, 98); q.bezierCurveTo(110, 130, 20, 130, 18, 98); q.bezierCurveTo(16, 66, 26, 16, 65, 16); q.closePath(); };
  K.seal = (g, c, o) => {
    const F = o.fur;
    K.body(g, q => q.ellipse(22, 104, 9, 20, .5, 0, TAU), [F[2], F[0], F[2]], 10, 86, 34, 124);
    K.body(g, q => q.ellipse(108, 104, 9, 20, -.5, 0, TAU), [F[2], F[0], F[2]], 96, 86, 120, 124);
    K.body(g, SEAL, F, 20, 16, 112, 128);
    K.clip(g, SEAL, () => {
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(66, 104, 32, 26, 0, 0, TAU); g.fill();
      if (o.spots) { g.fillStyle = 'rgba(70,84,94,.45)'; [[30, 36, 8, 5, .4], [96, 30, 9, 6, -.3], [104, 62, 6, 8, .2], [24, 72, 7, 9, .3], [40, 112, 10, 6, .1], [94, 112, 8, 6, 0], [62, 22, 6, 4, 0]].forEach(([x, y, rx, ry, r]) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fill(); }); }
    });
    K.flat(g, q => { q.ellipse(57, 70, 11, 8.5, 0, 0, TAU); }, o.muzzle, 2); K.flat(g, q => { q.ellipse(75, 70, 11, 8.5, 0, 0, TAU); }, o.muzzle, 2);
    g.fillStyle = 'rgba(60,60,70,.55)'; [[52, 69], [56, 73], [60, 69], [72, 69], [76, 73], [80, 69]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); });
    g.strokeStyle = 'rgba(245,248,248,.85)'; g.lineWidth = 1.2; [[-1, 68], [-1, 72], [1, 68], [1, 72]].forEach(([s, y]) => { g.beginPath(); g.moveTo(66 + s * 18, y); g.lineTo(66 + s * 32, y + (y - 70) * 1.8); g.stroke(); });
    K.nose(g, 66, 63, 6.5, 4.6);
    K.eye(g, 50, 50, 8, c); K.eye(g, 82, 50, 7.6, c);
    K.cheek(g, 40, 64); K.cheek(g, 92, 64);
    K.scarf(g, 84, 26, 106, 9, o.scarf[0], o.scarf[1]);
  };
  // ---------- walrus (pet shop) ----------
  const WAL = q => { q.moveTo(70, 20); q.bezierCurveTo(118, 20, 134, 80, 128, 110); q.bezierCurveTo(124, 140, 16, 140, 12, 110); q.bezierCurveTo(6, 80, 22, 20, 70, 20); q.closePath(); };
  K.walrus = (g, c) => {
    const F = ['#a98a6e', '#cdb294', '#76604c'];
    K.body(g, q => q.ellipse(16, 112, 10, 20, .5, 0, TAU), [F[2], F[0], F[2]], 4, 92, 28, 132); K.body(g, q => q.ellipse(124, 112, 10, 20, -.5, 0, TAU), [F[2], F[0], F[2]], 112, 92, 136, 132);
    K.body(g, WAL, F, 14, 20, 128, 136);
    K.clip(g, WAL, () => { K.body(g, q => { q.moveTo(40, 100); q.lineTo(100, 100); q.quadraticCurveTo(104, 140, 70, 142); q.quadraticCurveTo(36, 140, 40, 100); q.closePath(); }, ['#6f9a63', '#8fb87f', '#4f7446'], 40, 100, 100, 140, 2.5);
      K.flat(g, q => q.roundRect(58, 114, 24, 14, 4), '#5f8a55', 2); });
    g.strokeStyle = '#4f7446'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, 102); g.lineTo(36, 86); g.moveTo(96, 102); g.lineTo(104, 86); g.stroke();
    [[61, 84], [79, 84]].forEach(([x, y], i) => K.body(g, q => { q.moveTo(x - 4, y); q.quadraticCurveTo(x - 5 + i * 0, y + 16, x - 2 + (i ? 2 : -2), y + 26); q.quadraticCurveTo(x + 2 + (i ? 2 : -2), y + 26, x + 4, y); q.closePath(); }, ['#f6f1e0', '#ffffff', '#d8d0b8'], x - 5, y, x + 5, y + 26, 2));
    K.flat(g, q => q.ellipse(58, 74, 15, 11.5, 0, 0, TAU), '#dcc7a8', 2.2); K.flat(g, q => q.ellipse(82, 74, 15, 11.5, 0, 0, TAU), '#dcc7a8', 2.2);
    g.fillStyle = 'rgba(90,70,50,.6)'; [[50, 72], [55, 77], [60, 72], [80, 72], [85, 77], [90, 72]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.2, 0, TAU); g.fill(); });
    K.nose(g, 70, 64, 7, 5);
    K.eye(g, 53, 48, 7.6, c); K.eye(g, 87, 48, 7.3, c);
    K.cheek(g, 40, 64); K.cheek(g, 100, 64);
  };
  // ---------- crab (beach: shell buyer and party guests) ----------
  K.crab = (g, c) => {
    g.lineCap = 'round';
    const C1 = ['#dc8a76', '#f2b6a6', '#a95f4e'];
    g.strokeStyle = '#a95f4e'; g.lineWidth = 4; [[-1, 0], [-1, 1], [-1, 2], [1, 0], [1, 1], [1, 2]].forEach(([d, k]) => { g.beginPath(); g.moveTo(50 + d * 20, 46 + k * 2); g.quadraticCurveTo(50 + d * (34 + k * 4), 46 + k * 3, 50 + d * (36 + k * 5), 60); g.stroke(); });
    [-1, 1].forEach(d => { g.strokeStyle = '#a95f4e'; g.lineWidth = 5; g.beginPath(); g.moveTo(50 + d * 24, 40); g.quadraticCurveTo(50 + d * 38, 36, 50 + d * 38, 24); g.stroke();
      const cx = 50 + d * 39, cy = 16; K.body(g, q => { q.moveTo(cx, cy + 10); q.bezierCurveTo(cx - 12 * d, cy + 8, cx - 12 * d, cy - 10, cx - 2 * d, cy - 12); q.lineTo(cx + 1 * d, cy - 2); q.lineTo(cx + 8 * d, cy - 10); q.bezierCurveTo(cx + 13 * d, cy - 2, cx + 10 * d, cy + 10, cx, cy + 10); q.closePath(); }, C1, cx - 12, cy - 12, cx + 12, cy + 10, 2.2); });
    g.strokeStyle = '#a95f4e'; g.lineWidth = 3; [[42, 22], [58, 22]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x + (x < 50 ? 2 : -2), 34); g.lineTo(x, y); g.stroke(); });
    K.body(g, q => { q.moveTo(20, 46); q.bezierCurveTo(20, 24, 80, 24, 80, 46); q.bezierCurveTo(80, 58, 20, 58, 20, 46); q.closePath(); }, C1, 20, 28, 80, 58);
    g.fillStyle = 'rgba(255,240,230,.45)'; [[36, 36, 3], [62, 34, 2.4], [50, 32, 2]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
    [[42, 17], [58, 17]].forEach(([x, y]) => { K.flat(g, q => q.arc(x, y, 7.5, 0, TAU), '#ffffff', 2); K.eye(g, x + .5, y + .5, 4.6, c); });
    K.grin(g, 50, 48, 6); K.cheek(g, 34, 46, 5, 3.2); K.cheek(g, 66, 46, 5, 3.2);
  };
  // ---------- fish (sea) ----------
  K.fish = (g, body, belly, dark) => {
    const B = [body, '#ffffff88', dark];
    K.body(g, q => { q.moveTo(42, 17); q.quadraticCurveTo(52, 6, 58, 4); q.quadraticCurveTo(54, 17, 58, 30); q.quadraticCurveTo(52, 28, 42, 17); q.closePath(); }, B, 42, 4, 58, 30, 2.2);
    K.body(g, q => { q.moveTo(18, 7); q.quadraticCurveTo(26, -1, 34, 7); q.closePath(); }, B, 18, 0, 34, 8, 2);
    const BD = q => q.ellipse(26, 17, 22, 13, 0, 0, TAU);
    K.body(g, BD, B, 6, 4, 46, 30, 2.5);
    K.clip(g, BD, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(26, 27, 24, 9, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; [30, 37].forEach(x => { g.beginPath(); g.arc(x - 14, 17, 14, -.5, .5); g.stroke(); }); });
    K.body(g, q => q.ellipse(30, 20, 6, 3.5, .5, 0, TAU), B, 24, 16, 36, 24, 1.6);
    K.eye(g, 13, 14, 4.4, false); K.cheek(g, 16, 21, 3, 2); K.grin(g, 8, 21, 2.2, 1.3);
  };
  // ---------- forest: elk and red fox (calm, decorative) ----------
  K.elk = (g, c) => {
    g.lineCap = 'round';
    const F = ['#8a674e', '#b08d70', '#5c4433'];
    [[62, 1], [80, 0], [114, 1], [132, 0]].forEach(([x, far]) => { K.body(g, q => q.roundRect(x - 6, 128, 12, 48, 6), far ? [F[2], F[0], F[2]] : F, x - 6, 128, x + 6, 176, 2.2); K.flat(g, q => q.roundRect(x - 7, 168, 14, 10, 4), '#4a3a30', 2); });
    K.body(g, q => q.ellipse(96, 122, 54, 34, 0, 0, TAU), F, 44, 90, 150, 156);
    K.clip(g, q => q.ellipse(96, 122, 54, 34, 0, 0, TAU), () => { g.fillStyle = 'rgba(240,226,204,.5)'; g.beginPath(); g.ellipse(96, 150, 44, 14, 0, 0, TAU); g.fill(); });
    K.body(g, q => { q.moveTo(130, 110); q.quadraticCurveTo(140, 84, 146, 70); q.lineTo(170, 80); q.quadraticCurveTo(160, 104, 150, 128); q.closePath(); }, F, 130, 70, 170, 128);
    const AN = '#e6d6b8', ANS = '#b9a27e';
    [[140, 40, -1], [164, 40, 1]].forEach(([x, y, d]) => { K.body(g, q => { q.moveTo(x, y + 8); q.quadraticCurveTo(x + d * 6, y - 4, x + d * 4, y - 18); q.quadraticCurveTo(x + d * 12, y - 10, x + d * 16, y - 22); q.quadraticCurveTo(x + d * 22, y - 8, x + d * 12, y + 4); q.quadraticCurveTo(x + d * 6, y + 10, x, y + 8); q.closePath(); }, [AN, '#fff8ea', ANS], x - 16, y - 22, x + 16, y + 10, 2); });
    [[136, 52, -1], [168, 52, 1]].forEach(([x, y, d]) => K.body(g, q => q.ellipse(x, y, 11, 6, d * .5, 0, TAU), F, x - 11, y - 6, x + 11, y + 6, 2));
    K.body(g, q => q.ellipse(154, 66, 22, 21, 0, 0, TAU), F, 132, 45, 176, 87);
    K.body(g, q => q.ellipse(164, 82, 15, 12, 0, 0, TAU), ['#a98670', '#c9a88e', '#7c5d48'], 149, 70, 179, 94, 2.2);
    K.nose(g, 172, 80, 4, 3); K.grin(g, 164, 88, 4, 1.6);
    K.eye(g, 146, 62, 6, c); K.eye(g, 163, 63, 5.6, c);
    K.cheek(g, 141, 74, 5, 3.2);
    K.body(g, q => q.ellipse(44, 108, 6, 8, -.4, 0, TAU), F, 38, 100, 50, 116, 2);
  };
  K.fox = (g, c, o = {}) => {                                       // sitting fox, three-quarter view facing right
    g.lineCap = 'round';
    const F = o.fur || ['#d9803f', '#f0a467', '#a65a2a'], W = '#f7f3ea', IN = o.inner || '#5a3a2a';
    K.body(g, q => { q.moveTo(36, 90); q.bezierCurveTo(-2, 92, 0, 50, 22, 44); q.bezierCurveTo(30, 52, 22, 72, 44, 86); q.closePath(); }, F, 0, 44, 44, 92);
    K.clip(g, q => { q.moveTo(36, 90); q.bezierCurveTo(-2, 92, 0, 50, 22, 44); q.bezierCurveTo(30, 52, 22, 72, 44, 86); q.closePath(); }, () => { g.fillStyle = W; g.beginPath(); g.ellipse(8, 58, 12, 14, .3, 0, TAU); g.fill(); });
    K.body(g, q => { q.moveTo(36, 92); q.bezierCurveTo(30, 60, 40, 48, 56, 48); q.bezierCurveTo(74, 48, 82, 64, 78, 92); q.closePath(); }, F, 30, 48, 82, 92);
    K.clip(g, q => { q.moveTo(36, 92); q.bezierCurveTo(30, 60, 40, 48, 56, 48); q.bezierCurveTo(74, 48, 82, 64, 78, 92); q.closePath(); }, () => { g.fillStyle = W; g.beginPath(); g.ellipse(64, 74, 12, 20, 0, 0, TAU); g.fill(); });
    [[50, 92], [68, 92]].forEach(([x, y]) => K.flat(g, q => q.ellipse(x, y - 3, 7, 4.5, 0, 0, TAU), IN, 2));
    [[50, 22, 46, 0, 62, 14], [74, 16, 84, 0, 86, 24]].forEach(([a, b, cx, cy, d, e]) => { K.body(g, q => { q.moveTo(a, b + 6); q.lineTo(cx, cy); q.lineTo(d, e + 4); q.closePath(); }, F, a, cy, d, b + 6, 2.2); K.flat(g, q => { q.moveTo(a + (cx - a) * .3 + 3, b); q.lineTo(cx + (a < 60 ? 2 : -1), cy + 6); q.lineTo(d - (d - cx) * .3, e + 2); q.closePath(); }, IN, 0); });
    const HEAD = q => q.ellipse(66, 36, 23, 20, 0, 0, TAU);
    K.body(g, HEAD, F, 43, 16, 89, 56);
    K.clip(g, HEAD, () => { g.fillStyle = W; g.beginPath(); g.moveTo(58, 56); g.quadraticCurveTo(66, 38, 92, 40); g.lineTo(92, 60); g.closePath(); g.fill(); });
    K.flat(g, q => { q.moveTo(76, 38); q.quadraticCurveTo(92, 38, 98, 46); q.quadraticCurveTo(90, 52, 76, 50); q.closePath(); }, W, 2);
    K.nose(g, 97, 45, 3.4, 2.8);
    K.eye(g, 60, 34, 5.6, c); K.eye(g, 77, 34, 5.2, c);
    K.cheek(g, 56, 46, 4.5, 3); K.grin(g, 86, 51, 3.4, 1.5);
  };
  // ---------- arctic fox doctor (at the practice window): front view, white coat, stethoscope ----------
  K.foxDoctor = (g, c) => {
    g.lineCap = 'round';
    const F = ['#f5f4ef', '#ffffff', '#cfd3d0'];
    K.body(g, q => q.ellipse(90, 200, 38, 30, 0, 0, TAU), ['#fbfbf8', '#ffffff', '#d7dcda'], 52, 170, 128, 230);
    K.flat(g, q => { q.moveTo(76, 176); q.lineTo(90, 196); q.lineTo(104, 176); q.lineTo(98, 174); q.lineTo(90, 186); q.lineTo(82, 174); q.closePath(); }, '#e3e8e6', 1.8);
    g.strokeStyle = '#7c8a92'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(74, 176); g.quadraticCurveTo(70, 196, 84, 200); g.moveTo(106, 176); g.quadraticCurveTo(110, 194, 96, 200); g.stroke();
    K.body(g, q => q.arc(90, 202, 5, 0, TAU), ['#c9d3d8', '#eef3f5', '#8d9aa2'], 85, 197, 95, 207, 1.6);
    [[68, 152, 62, 124, 82, 142], [112, 152, 118, 124, 98, 142]].forEach(([a, b, cx, cy, d, e]) => { K.body(g, q => { q.moveTo(a, b); q.lineTo(cx, cy); q.lineTo(d, e); q.closePath(); }, F, Math.min(a, cx), cy, Math.max(a, d), b, 2.2); K.flat(g, q => { q.moveTo(a + (cx - a) * .25 + (a < 90 ? 3 : -3), b - 6); q.lineTo(cx + (a < 90 ? 2 : -2), cy + 6); q.lineTo(d + (a < 90 ? -3 : 3), e + 2); q.closePath(); }, '#e9c9c4', 0); });
    K.body(g, q => q.ellipse(90, 162, 27, 23, 0, 0, TAU), F, 63, 139, 117, 185);
    K.flat(g, q => { q.moveTo(80, 166); q.quadraticCurveTo(90, 160, 100, 166); q.quadraticCurveTo(97, 182, 90, 184); q.quadraticCurveTo(83, 182, 80, 166); q.closePath(); }, '#ffffff', 1.8);
    K.nose(g, 90, 178, 3.6, 2.8);
    K.eye(g, 79, 159, 6, c); K.eye(g, 101, 159, 6, c);
    K.cheek(g, 72, 170, 4.5, 3); K.cheek(g, 108, 170, 4.5, 3);
    K.body(g, q => q.arc(90, 143, 6.5, 0, TAU), ['#c9d6dc', '#f2f7f9', '#94a4ac'], 84, 137, 96, 149, 1.6);
  };
  // ---------- sea turtle (beach bar, behind the counter) ----------
  K.turtle = (g, c) => {
    const SH = ['#7c9a5a', '#a6c47e', '#56703e'], SK = ['#9cbf78', '#c3dd9f', '#6f9152'];
    K.body(g, q => q.ellipse(128, 152, 12, 7, -.6, 0, TAU), SK, 116, 144, 140, 160, 2);
    K.body(g, q => q.ellipse(160, 156, 50, 36, 0, Math.PI, 0), SH, 110, 120, 210, 160);
    g.strokeStyle = 'rgba(70,95,50,.55)'; g.lineWidth = 2; [[138, 146], [160, 136], [182, 146]].forEach(([x, y]) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 9); } g.closePath(); g.stroke(); });
    K.body(g, q => q.ellipse(160, 116, 24, 22, 0, 0, TAU), SK, 136, 94, 184, 138);
    K.eye(g, 151, 112, 6.5, c); K.eye(g, 170, 112, 6.2, c);
    K.cheek(g, 144, 124, 4.6, 3); K.cheek(g, 176, 124, 4.6, 3); K.grin(g, 160, 126, 5, 2);
    K.body(g, q => q.ellipse(196, 150, 13, 7, .7, 0, TAU), SK, 184, 142, 208, 158, 2);
    K.flat(g, q => { q.arc(150, 95, 5, 0, TAU); }, '#f4a9b8', 1.5); K.flat(g, q => q.arc(150, 95, 2.2, 0, TAU), P.gold, 0);
  };
  // ---------- parrot DJ (party booth) ----------
  K.parrot = (g, c) => {
    g.lineCap = 'round';
    const R = ['#cf6a5a', '#ec9a8a', '#94443a'];
    g.strokeStyle = '#94443a'; g.lineWidth = 6; [[106, 158], [132, 158]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 20); g.stroke(); });
    const BODY = q => { q.moveTo(120, 34); q.bezierCurveTo(156, 34, 160, 90, 152, 130); q.bezierCurveTo(146, 166, 94, 166, 88, 130); q.bezierCurveTo(80, 90, 84, 34, 120, 34); q.closePath(); };
    K.body(g, q => { q.moveTo(108, 150); q.lineTo(100, 186); q.lineTo(120, 186); q.lineTo(128, 150); q.closePath(); }, ['#5f86a0', '#86a9c0', '#43667d'], 100, 150, 128, 186, 2);
    K.body(g, BODY, R, 84, 34, 158, 164);
    K.clip(g, BODY, () => { g.fillStyle = 'rgba(255,230,200,.3)'; g.beginPath(); g.ellipse(124, 120, 20, 30, 0, 0, TAU); g.fill(); });
    K.body(g, q => { q.moveTo(96, 84); q.bezierCurveTo(84, 110, 92, 140, 110, 150); q.bezierCurveTo(116, 126, 112, 98, 96, 84); q.closePath(); }, ['#5f86a0', '#8db0c6', '#43667d'], 86, 84, 116, 150, 2.2);
    K.flat(g, q => { q.moveTo(100, 126); q.bezierCurveTo(98, 138, 104, 146, 110, 150); q.bezierCurveTo(112, 140, 108, 130, 100, 126); q.closePath(); }, '#e8b66d', 1.6);
    [[112, 36, 104, 16], [120, 34, 118, 12], [128, 36, 132, 16]].forEach(([a, b, d, e]) => K.body(g, q => { q.moveTo(a - 4, b); q.quadraticCurveTo(d - 4, e + 6, d, e); q.quadraticCurveTo(d + 4, e + 8, a + 4, b); q.closePath(); }, R, d - 6, e, a + 6, b, 2));
    K.flat(g, q => q.ellipse(130, 60, 17, 15, 0, 0, TAU), '#f6f1e6', 2);
    K.eye(g, 124, 56, 6.5, c); K.eye(g, 140, 57, 5.6, c);
    K.body(g, q => { q.moveTo(142, 62); q.quadraticCurveTo(164, 56, 162, 78); q.quadraticCurveTo(156, 74, 148, 78); q.quadraticCurveTo(140, 72, 142, 62); q.closePath(); }, ['#e8c46d', '#f8e2a6', '#b8913f'], 142, 56, 164, 80, 2);
    K.flat(g, q => { q.moveTo(146, 76); q.quadraticCurveTo(152, 84, 158, 78); q.closePath(); }, '#5a4636', 0);
    K.cheek(g, 120, 68, 5, 3.4);
    g.strokeStyle = '#2e3740'; g.lineWidth = 5; g.beginPath(); g.arc(122, 56, 30, Math.PI * 1.08, Math.PI * 1.95); g.stroke();
    [[94, 60], [150, 54]].forEach(([x, y]) => K.body(g, q => q.ellipse(x, y, 8, 12, 0, 0, TAU), ['#2e3740', '#4a5866', '#1c232a'], x - 8, y - 12, x + 8, y + 12, 2));
  };
  // ---------- the chick icon (bag / pet shop): a tiny penguin like the hero ----------
  K.chick = g => {
    g.lineCap = g.lineJoin = 'round';
    [[19, 57], [36, 57]].forEach(([x, y]) => K.flat(g, q => q.ellipse(x, y, 8, 3.6, 0, 0, TAU), P.foot, 1.6));
    K.body(g, q => q.ellipse(9, 38, 5, 11, .35, 0, TAU), [P.flipper, P.backLight, P.flipper], 4, 27, 14, 49, 1.6);
    const EGG = q => { q.moveTo(28, 6); q.bezierCurveTo(44, 6, 50, 26, 50, 38); q.bezierCurveTo(50, 50, 40, 58, 28, 58); q.bezierCurveTo(16, 58, 6, 50, 6, 38); q.bezierCurveTo(6, 26, 12, 6, 28, 6); q.closePath(); };
    K.body(g, EGG, [P.back, P.backLight, P.back], 6, 6, 50, 40, 2);
    K.clip(g, EGG, () => { g.fillStyle = P.belly; g.beginPath(); g.arc(24, 24, 9, 0, TAU); g.arc(36, 24, 8.5, 0, TAU); g.ellipse(30, 42, 16, 15, 0, 0, TAU); g.fill(); g.fillRect(17, 26, 26, 12); });
    K.cheek(g, 18, 32, 3.6, 2.4); K.cheek(g, 42, 32, 3.2, 2.2);
    K.flat(g, q => { q.moveTo(26, 30); q.quadraticCurveTo(32, 27, 38, 31); q.quadraticCurveTo(32, 35, 26, 32); q.closePath(); }, P.foot, 1.4);
    K.eye(g, 23, 23, 4.2, false); K.eye(g, 36, 23, 4, false);
  };

  // ---------- film characters (cinema; drawn live each frame, so no texture) ----------
  K.filmPenguin = (g, x, y, s, wave) => {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    K.body(g, q => q.ellipse(-21, 6 + wave, 6, 14, .4, 0, TAU), [P.flipper, P.backLight, P.flipper], -27, -8, -15, 20, 1.4);
    K.body(g, q => q.ellipse(21, 6 - wave, 6, 14, -.4, 0, TAU), [P.flipper, P.backLight, P.flipper], 15, -8, 27, 20, 1.4);
    const EGG = q => q.ellipse(0, 0, 22, 28, 0, 0, TAU);
    K.body(g, EGG, [P.back, P.backLight, P.back], -22, -28, 22, 10, 1.4);
    K.clip(g, EGG, () => { g.fillStyle = P.belly; g.beginPath(); g.arc(-4, -12, 8, 0, TAU); g.arc(9, -12, 7.5, 0, TAU); g.ellipse(3, 8, 16, 18, 0, 0, TAU); g.fill(); g.fillRect(-10, -12, 24, 14); });
    K.flat(g, q => { q.moveTo(0, -5); q.quadraticCurveTo(8, -9, 16, -4); q.quadraticCurveTo(8, 0, 0, -3); q.closePath(); }, P.foot, 1.2);
    K.eye(g, -4, -13, 3.6, false); K.eye(g, 9, -13, 3.4, false); K.cheek(g, -10, -4, 3, 2); K.cheek(g, 16, -5, 2.6, 1.8);
    g.restore();
  };
  K.filmBear = (g, x, y, laugh) => {
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    K.body(g, q => q.ellipse(0, 40, 44, 40, 0, 0, TAU), FURW, -44, 0, 44, 80, 1.4);
    [[-22, -28], [22, -28]].forEach(([a, b]) => { K.body(g, q => q.arc(a, b, 10, 0, TAU), FURW, a - 10, b - 10, a + 10, b + 10, 1.4); K.flat(g, q => q.arc(a, b + 1, 5, 0, TAU), '#dcc2bd', 0); });
    K.body(g, q => q.ellipse(0, 0, 32, 28, 0, 0, TAU), FURW, -32, -28, 32, 28, 1.4);
    K.flat(g, q => q.ellipse(2, 12, 13, 9, 0, 0, TAU), '#f4ead8', 1.2);
    K.nose(g, 2, 6, 5.5, 4);
    if (laugh) { K.flat(g, q => { q.moveTo(-6, 13); q.quadraticCurveTo(2, 26, 10, 13); q.closePath(); }, '#8a3f3a', 1.2); K.eye(g, -10, -6, 5, true); K.eye(g, 13, -6, 5, true); }
    else { K.smile(g, 2, 12, 5, 1.4); K.eye(g, -10, -6, 5.2, false); K.eye(g, 13, -6, 5, false); }
    K.cheek(g, -18, 8, 5, 3.4); K.cheek(g, 22, 8, 5, 3.4);
    g.restore();
  };
  K.filmSeal = (g) => {                                             // drawn around (0, 0), facing right, lying on its belly
    g.lineJoin = 'round';
    const F = ['#9aa7ae', '#c9d3d7', '#6c7b85'];
    K.body(g, q => { q.moveTo(-44, 6); q.lineTo(-60, -4); q.lineTo(-58, 16); q.closePath(); }, F, -60, -4, -44, 16, 1.4);
    const BD = q => { q.moveTo(-46, 8); q.bezierCurveTo(-40, -22, 30, -30, 50, -8); q.bezierCurveTo(60, 6, 48, 24, 20, 24); q.lineTo(-30, 24); q.bezierCurveTo(-44, 24, -48, 16, -46, 8); q.closePath(); };
    K.body(g, BD, F, -46, -28, 56, 24, 1.4);
    K.clip(g, BD, () => { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(0, 24, 44, 12, 0, 0, TAU); g.fill(); });
    K.body(g, q => q.ellipse(6, 16, 8, 14, -1, 0, TAU), [F[2], F[0], F[2]], -6, 6, 18, 26, 1.2);
    K.flat(g, q => q.ellipse(46, -2, 8, 6, 0, 0, TAU), '#e4eaec', 1.2);
    K.nose(g, 52, -6, 3.4, 2.6); K.eye(g, 34, -12, 4.2, false); K.cheek(g, 30, -2, 3.4, 2.2);
  };

  // ---------- marmot (souvenir stand on the summit) ----------
  K.marmot = (g, c) => {
    const F = ['#b08a66', '#d1ae8a', '#7a5c42'];
        K.body(g, q => q.ellipse(80, 130, 40, 36, 0, 0, TAU), F, 40, 96, 120, 166);
    K.flat(g, q => q.ellipse(80, 138, 24, 24, 0, 0, TAU), '#ead9bb', 0);
    [[52, 58], [108, 58]].forEach(([x, y]) => K.body(g, q => q.arc(x, y, 10, 0, TAU), F, x - 10, y - 10, x + 10, y + 10, 2.4));
    K.body(g, q => q.ellipse(80, 76, 36, 32, 0, 0, TAU), F, 44, 44, 116, 108);
    K.flat(g, q => q.ellipse(80, 90, 18, 13, 0, 0, TAU), '#ead9bb', 2);
    K.nose(g, 80, 83, 5.5, 4);
    K.flat(g, q => q.roundRect(74, 92, 6, 10, 2), '#fffdf4', 1.4); K.flat(g, q => q.roundRect(80, 92, 6, 10, 2), '#fffdf4', 1.4);
    K.eye(g, 64, 70, 6.5, c); K.eye(g, 96, 70, 6.2, c); K.cheek(g, 54, 86); K.cheek(g, 106, 86);
    K.scarf(g, 106, 52, 108, 8, '#c9776b', '#97473c');
  };
  // ---------- textures ----------
  const A = G.art;
  const sealTex = o => K.pair(130, 130, (g, c) => K.seal(g, c, o));
  A.critters = K;
  A.city.bearTexture = () => K.pair(130, 130, K.bear);
  A.city.sealTexture = () => sealTex({ fur: ['#9aa7ae', '#c9d3d7', '#6c7b85'], muzzle: '#e4eaec', scarf: ['#e8b66d', '#b58f4c'] });
  A.airport.sealTexture = () => sealTex({ fur: ['#aab5ba', '#d3dbde', '#78878f'], muzzle: '#eef2f2', spots: true, scarf: [P.coral, '#a96e60'] });
  A.airport.walrusTexture = () => K.pair(140, 140, K.walrus);
  A.beach.crabTexture = () => K.pair(100, 64, K.crab);
  A.forest.elkTexture = () => K.pair(190, 190, K.elk);
  A.forest.foxTexture = () => K.pair(110, 100, K.fox);
  const darker = { '#c98b6b': '#9a6248', '#7fa6b2': '#557e8b', '#d8c37a': '#a8914a' };
  A.fishTexture = (body, belly) => makeTexture(60, 34, g => { g.lineJoin = 'round'; K.fish(g, body, belly, darker[body] || '#55606a'); });
  // composite textures (house / bar / DJ booth) get the character drawn in by their own art file: they call K.foxDoctor / K.turtle / K.parrot
  // and are wrapped as pairs there.

  // ---------- blinking: any prop whose texture has a "closed eyes" twin blinks now and then ----------
  const live = [];
  G.blinkWatch = mesh => { const m = mesh.material && mesh.material.map; if (!m || !m.userData || !m.userData.closed) return; live.push({ mesh, open: m, closed: m.userData.closed, t: 1 + Math.random() * 4, shut: 0 }); };
  G.blinkTick = dt => {
    for (let i = live.length - 1; i >= 0; i--) {
      const b = live[i];
      if (!b.mesh.parent) { live.splice(i, 1); continue; }
      if (b.shut > 0) { b.shut -= dt; if (b.shut <= 0) { b.mesh.material.map = b.open; b.t = 2.2 + Math.random() * 4; } continue; }
      b.t -= dt; if (b.t <= 0) { b.mesh.material.map = b.closed; b.shut = 0.13; }
    }
  };
})(window.G);
