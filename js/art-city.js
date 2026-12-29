// art-city.js — the polar town: snowy wooden houses, lamps, a snowman. Same style kit (see STYLE.md).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, rng, makeTexture, soft, shaded, gradient, haze, ridge, fillPath, poly } = G.art;
  const TAU = Math.PI * 2;
  const wrap = (W, fn) => [-W, 0, W].forEach(o => fn(o));
  const WALLS = [P.houseRed, P.houseOchre, P.houseBlue, P.houseSage];
  const lighten = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.min(255, Math.round(c + (255 - c) * k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const darken = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.round(c * (1 - k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

  // one wooden house with a snowy roof, glowing windows, a chimney and a puff of smoke
  function house(g, x, base, w, h, wall, smoke) {
    const roofH = h * .55, ox = w * .12;
    shaded(g, q => q.rect(x, base - h, w, h), wall, lighten(wall, .25), darken(wall, .22), x, x + w);
    g.strokeStyle = 'rgba(40,30,25,.18)'; g.lineWidth = 2;                       // wooden boards
    for (let yy = base - h + 12; yy < base - 4; yy += 12) { g.beginPath(); g.moveTo(x + 2, yy); g.lineTo(x + w - 2, yy); g.stroke(); }
    // chimney + smoke
    const cx = x + w * .72;
    soft(g, [q => q.rect(cx, base - h - roofH * .9, w * .14, roofH * .7)], P.roof, 2.5);
    if (smoke) [[0, 14, 10], [6, 34, 13], [-2, 58, 16]].forEach(([dx, dy, r]) => fillPath(g, q => q.arc(cx + w * .07 + dx, base - h - roofH * .95 - dy, r, 0, TAU), 'rgba(238,243,246,.55)'));
    // roof with a thick layer of snow
    soft(g, [poly([[x - ox, base - h + 4], [x + w / 2, base - h - roofH], [x + w + ox, base - h + 4]])], P.roof, 3);
    soft(g, [poly([[x - ox * .6, base - h - 2], [x + w / 2, base - h - roofH - 5], [x + w + ox * .6, base - h - 2], [x + w * .8, base - h - 8], [x + w * .6, base - h - 2], [x + w * .4, base - h - 9], [x + w * .2, base - h - 2]])], P.snow, 2.5);
    // door + windows (warm light)
    soft(g, [q => q.roundRect(x + w * .42, base - h * .55, w * .17, h * .55, 3)], darken(wall, .45), 2);
    [x + w * .12, x + w * .72].forEach(wx => {
      soft(g, [q => q.rect(wx, base - h * .78, w * .16, h * .3)], P.windowLit, 2);
      g.strokeStyle = 'rgba(60,40,30,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(wx + w * .08, base - h * .78); g.lineTo(wx + w * .08, base - h * .48); g.stroke();
    });
    soft(g, [q => q.ellipse(x + w / 2, base + 2, w * .62, 7, 0, 0, TAU)], P.snow, 2);   // snow bank at the foot
  }
  function fence(g, x, base, n) {
    g.strokeStyle = P.wood; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(x + i * 16, base); g.lineTo(x + i * 16, base - 26); g.stroke(); fillPath(g, q => q.ellipse(x + i * 16, base - 28, 5, 3, 0, 0, TAU), P.snow); }
    g.lineWidth = 3; g.beginPath(); g.moveTo(x, base - 18); g.lineTo(x + (n - 1) * 16, base - 18); g.stroke();
  }

  const city = {
    hills(g, w, h) {          // far away: small houses fading into the haze
      const r = rng(61);
      const f = ridge(w, 8, 23, [[2, .06]]);
      fillPath(g, q => { q.moveTo(-10, h + 5); for (let x = -10; x <= w + 10; x += 10) q.lineTo(x, h - 50 - f(x) * 70); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[0, '#dfe8ee'], [1, '#aebfcc']]));
      for (let i = 0; i < 9; i++) { const x = (i + r() * .6) * w / 9, bw = 50 + r() * 30; wrap(w, o => house(g, o + x, h - 40 - f(x) * 60, bw, 34 + r() * 20, WALLS[(r() * 4) | 0], r() > .5)); }
      haze(g, w, h, '218,230,236', .25, .62);
    },
    trees(g, w, h) {          // mid-ground: the town itself
      const r = rng(41), base = h;
      for (let i = 0; i < 6; i++) {
        const x = (i + .08 + r() * .3) * w / 6, bw = 96 + r() * 44, bh = 72 + r() * 40;
        wrap(w, o => { house(g, o + x, base, bw, bh, WALLS[i % 4], i % 2 === 0); if (r() > .3) fence(g, o + x + bw + 14, base, 3 + ((r() * 3) | 0)); });
      }
      haze(g, w, h, '214,228,236', .0, .14);
    },
  };

  // ---- props: lamp post and snowman ----
  function lampTexture() {
    return makeTexture(80, 170, g => {
      const glow = g.createRadialGradient(40, 36, 2, 40, 36, 38); glow.addColorStop(0, 'rgba(255,226,160,.85)'); glow.addColorStop(1, 'rgba(255,226,160,0)');
      g.fillStyle = glow; g.fillRect(0, 0, 80, 80);
      soft(g, [q => q.roundRect(37, 40, 6, 124, 2)], P.lamp, 2.5);
      soft(g, [q => q.roundRect(26, 20, 28, 26, 5)], P.windowLit, 2.5);
      soft(g, [poly([[22, 22], [40, 8], [58, 22]])], P.roof, 2.5);
      soft(g, [q => q.ellipse(40, 8, 12, 5, 0, 0, TAU)], P.snow, 2);
      soft(g, [q => q.ellipse(40, 164, 18, 5, 0, 0, TAU)], P.snow, 2);
    });
  }
  function snowmanTexture() {
    return makeTexture(90, 120, g => {
      g.strokeStyle = P.wood; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(20, 74); g.lineTo(2, 62); g.moveTo(70, 74); g.lineTo(88, 60); g.stroke();   // arms
      const ball = (cx, cy, r) => shaded(g, q => q.arc(cx, cy, r, 0, TAU), P.snowMid, '#f6fafb', P.snowShade, cx - r, cx + r);
      ball(45, 96, 24); ball(45, 66, 18); ball(45, 40, 13);
      soft(g, [q => q.rect(37, 52, 16, 6)], '#c9776b', 2);                     // scarf
      g.fillStyle = P.eye; [[40, 37], [50, 37], [45, 70], [45, 80]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); });
      soft(g, [poly([[46, 42], [60, 45], [46, 47]])], P.foot, 2);               // carrot nose
      soft(g, [q => q.rect(36, 24, 18, 4)], P.roof, 2); soft(g, [q => q.rect(39, 12, 12, 13)], P.roof, 2);   // hat
    });
  }


  // ---- fish market: polar bear (behind) and the stall (in front) ----
  function bearTexture() {
    return makeTexture(130, 130, g => {
      const FUR = '#eef0ea', FUR_L = '#f8faf6', FUR_S = '#cfd6d6';
      shaded(g, q => q.ellipse(65, 98, 48, 38, 0, 0, TAU), FUR, FUR_L, FUR_S, 17, 113);              // shoulders
      shaded(g, q => q.arc(40, 26, 11, 0, TAU), FUR, FUR_L, FUR_S, 29, 51); shaded(g, q => q.arc(90, 26, 11, 0, TAU), FUR, FUR_L, FUR_S, 79, 101);   // ears
      g.fillStyle = '#b9aca6'; [[40, 27], [90, 27]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); });
      shaded(g, q => q.ellipse(65, 52, 34, 30, 0, 0, TAU), FUR, FUR_L, FUR_S, 31, 99);                 // head
      soft(g, [q => q.ellipse(65, 63, 16, 11, 0, 0, TAU)], '#e6e0d0', 2.5);                            // muzzle
      g.fillStyle = P.eye; g.beginPath(); g.ellipse(65, 57, 6, 4, 0, 0, TAU); g.fill();                  // nose
      g.strokeStyle = P.eye; g.lineWidth = 2; g.beginPath(); g.moveTo(65, 61); g.lineTo(65, 66); g.moveTo(57, 68); g.quadraticCurveTo(65, 74, 73, 68); g.stroke();
      [[52, 46], [78, 46]].forEach(([x, y]) => { g.fillStyle = P.eye; g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1.2, y - 1.2, 1.2, 0, TAU); g.fill(); });
      g.fillStyle = P.cheek; [[45, 62], [85, 62]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, TAU); g.fill(); });
      soft(g, [q => q.roundRect(33, 80, 64, 14, 7)], '#c9776b', 2.5);                                  // scarf
    });
  }
  function stallTexture() {
    return makeTexture(240, 200, g => {
      // posts
      [[14, 216]].forEach(([a, b]) => { shaded(g, q => q.roundRect(a, 50, 10, 144, 3), P.wood, P.woodLit, P.woodShade, a, a + 10); shaded(g, q => q.roundRect(b, 50, 10, 144, 3), P.wood, P.woodLit, P.woodShade, b, b + 10); });
      // counter with plank lines
      shaded(g, q => q.roundRect(6, 122, 228, 72, 6), P.wood, P.woodLit, P.woodShade, 6, 234);
      g.strokeStyle = 'rgba(60,40,28,.3)'; g.lineWidth = 2; [146, 170].forEach(y => { g.beginPath(); g.moveTo(10, y); g.lineTo(230, y); g.stroke(); });
      soft(g, [q => q.roundRect(2, 116, 236, 12, 5)], P.woodLit, 2.5);                                  // counter top
      // fish tray + fish
      soft(g, [q => q.roundRect(18, 100, 78, 18, 5)], P.iceLit, 2.5);
      [[34, 106, P.coral], [54, 104, '#7fa6b2'], [74, 106, P.ochre]].forEach(([x, y, c]) => {
        soft(g, [q => q.ellipse(x, y, 13, 6, 0, 0, TAU), poly([[x + 11, y], [x + 20, y - 6], [x + 20, y + 6]])], c, 2);
        g.fillStyle = P.eye; g.beginPath(); g.arc(x - 6, y - 1, 1.3, 0, TAU); g.fill();
      });
      // coin stacks
      [[170, 112], [186, 114], [202, 112]].forEach(([x, y], i) => { for (let k = 0; k < 3 + i % 2; k++) soft(g, [q => q.ellipse(x, y - k * 4, 10, 3.6, 0, 0, TAU)], P.gold, 2); });
      // price board
      soft(g, [q => q.roundRect(38, 140, 164, 34, 6)], '#2f3a40', 2.5);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '19px "Bebas Neue", Impact, "Baloo 2", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '1.5px';
      G.art.fitText(g, '1 FISCH = 2 MÜNZEN', 120, 158, 146);
      // striped awning with scalloped edge and snow on top
      const n = 8, sw = 240 / n;
      for (let i = 0; i < n; i++) {
        const x = i * sw;
        soft(g, [q => { q.moveTo(x, 12); q.lineTo(x + sw, 12); q.lineTo(x + sw, 50); q.arc(x + sw / 2, 50, sw / 2, 0, Math.PI); q.closePath(); }], i % 2 ? P.cream : P.houseRed, 2.5);
      }
      soft(g, [q => q.roundRect(-2, 2, 244, 16, 8)], P.snow, 2.5);
    });
  }
  // ---- toy & clothes shop: a seal (behind) and the shop counter with shelves (in front) ----
  function sealTexture() {
    return makeTexture(130, 130, g => {
      const FUR = '#9aa7ae', FUR_L = '#c3cdd1', FUR_S = '#6f7e88';
      shaded(g, q => q.ellipse(65, 100, 44, 36, 0, 0, TAU), FUR, FUR_L, FUR_S, 21, 109);            // round body
      shaded(g, q => q.ellipse(65, 56, 33, 29, 0, 0, TAU), FUR, FUR_L, FUR_S, 32, 98);              // head
      soft(g, [q => q.ellipse(65, 66, 19, 13, 0, 0, TAU)], '#dfe5e6', 2.5);                         // muzzle
      g.fillStyle = P.eye; g.beginPath(); g.ellipse(65, 60, 6, 4.2, 0, 0, TAU); g.fill();              // nose
      g.strokeStyle = P.eye; g.lineWidth = 2; g.beginPath(); g.moveTo(65, 64); g.lineTo(65, 69); g.moveTo(57, 71); g.quadraticCurveTo(65, 77, 73, 71); g.stroke();
      g.strokeStyle = 'rgba(240,244,244,.9)'; g.lineWidth = 1.4; [[-1, 62], [-1, 66], [1, 62], [1, 66]].forEach(([s, y]) => { g.beginPath(); g.moveTo(65 + s * 8, y); g.lineTo(65 + s * 26, y + (y - 64) * 2); g.stroke(); });   // whiskers
      [[51, 49], [79, 49]].forEach(([x, y]) => { g.fillStyle = P.eye; g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1.4, y - 1.4, 1.5, 0, TAU); g.fill(); });
      g.fillStyle = P.cheek; [[44, 65], [86, 65]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, TAU); g.fill(); });
      soft(g, [q => q.roundRect(34, 84, 62, 12, 6)], '#e8b66d', 2.5);                               // little golden scarf
    });
  }
  function shopTexture() {
    return makeTexture(260, 210, g => {
      [[12, 238]].forEach(([a, b]) => { shaded(g, q => q.roundRect(a, 50, 10, 154, 3), P.wood, P.woodLit, P.woodShade, a, a + 10); shaded(g, q => q.roundRect(b, 50, 10, 154, 3), P.wood, P.woodLit, P.woodShade, b, b + 10); });
      shaded(g, q => q.roundRect(6, 132, 248, 72, 6), P.wood, P.woodLit, P.woodShade, 6, 254);
      g.strokeStyle = 'rgba(60,40,28,.3)'; g.lineWidth = 2; [156, 180].forEach(y => { g.beginPath(); g.moveTo(10, y); g.lineTo(250, y); g.stroke(); });
      soft(g, [q => q.roundRect(2, 126, 256, 12, 5)], P.woodLit, 2.5);
      // two small shelves left and right (the seal's face stays free between them): clothes left, toys right
      soft(g, [q => q.roundRect(22, 76, 72, 7, 3), q => q.roundRect(168, 76, 70, 7, 3)], P.woodLit, 2);
      soft(g, [q => { q.moveTo(27, 76); q.quadraticCurveTo(40, 48, 55, 76); q.closePath(); }], P.houseRed, 2); soft(g, [q => q.arc(41, 57, 4, 0, TAU)], P.cream, 1.5);       // hat
      soft(g, [q => q.roundRect(62, 58, 28, 8, 4), q => q.roundRect(64, 62, 9, 14, 3)], '#e8b66d', 2);                                                                         // scarf
      soft(g, [q => q.arc(186, 65, 11, 0, TAU)], P.coral, 2); g.strokeStyle = P.cream; g.lineWidth = 2; g.beginPath(); g.arc(186, 65, 11, 0.4, 2.6); g.stroke();             // ball
      soft(g, [q => { q.moveTo(217, 64); q.lineTo(217, 50); q.lineTo(230, 64); q.closePath(); }], P.cream, 1.6); soft(g, [q => { q.moveTo(203, 65); q.lineTo(235, 65); q.lineTo(229, 76); q.lineTo(209, 76); q.closePath(); }], '#7fa6b2', 2);   // boat
      soft(g, [q => q.roundRect(212, 110, 13, 16, 3), q => q.roundRect(228, 110, 13, 16, 3)], P.woodShade, 2);                                                                 // boots
      [[32, 122, P.houseRed], [54, 122, '#7fa6b2'], [76, 122, P.ochre]].forEach(([x, y, c]) => soft(g, [q => q.roundRect(x - 9, y - 18, 18, 22, 5)], c, 2));              // folded clothes
      soft(g, [q => q.ellipse(190, 114, 14, 12, 0, 0, TAU), q => q.arc(181, 102, 5, 0, TAU), q => q.arc(199, 102, 5, 0, TAU)], '#c49a6c', 2); g.fillStyle = P.eye; [[185, 111, 1.6], [195, 111, 1.6], [190, 116, 2]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });                                    // teddy
      // price board
      soft(g, [q => q.roundRect(58, 142, 144, 32, 6)], '#2f3a40', 2.5);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '19px "Bebas Neue", Impact, "Baloo 2", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '1.5px';
      G.art.fitText(g, 'ALLES 5 MÜNZEN', 130, 159, 124);
      // blue striped awning
      const n = 8, sw = 260 / n;
      for (let i = 0; i < n; i++) { const x = i * sw; soft(g, [q => { q.moveTo(x, 10); q.lineTo(x + sw, 10); q.lineTo(x + sw, 26); q.arc(x + sw / 2, 26, sw / 2, 0, Math.PI); q.closePath(); }], i % 2 ? P.cream : '#5f93ab', 2.5); }
      soft(g, [q => q.roundRect(-2, 0, 264, 14, 7)], P.snow, 2.5);
    });
  }
  city.sealTexture = sealTexture; city.shopTexture = shopTexture;
  city.bearTexture = bearTexture; city.stallTexture = stallTexture;

  G.art.city = city; G.art.lampTexture = lampTexture; G.art.snowmanTexture = snowmanTexture;
})(window.G);
