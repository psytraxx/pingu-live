// art-sea.js — the underwater layers and sprites. Same style kit as everything else (see STYLE.md).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, rng, makeTexture, soft, shaded, gradient, haze, ridge, fillPath, poly, ellipse } = G.art;
  const TAU = Math.PI * 2;
  const wrap = (W, fn) => [-W, 0, W].forEach(o => fn(o));
  const blade = (g, x, base, ht, lean, wd, col) => fillPath(g, q => { q.moveTo(x - wd, base + 2); q.quadraticCurveTo(x + lean * .4, base - ht * .55, x + lean, base - ht); q.quadraticCurveTo(x + lean * .4 + wd, base - ht * .5, x + wd, base + 2); q.closePath(); }, col);
  // a swaying kelp stalk made of a tapering wavy ribbon
  function kelp(g, x, base, ht, sway, col) {
    const pts = []; for (let t = 0; t <= 1.001; t += .05) pts.push([x + Math.sin(t * 5 + sway) * 14 * t, base - t * ht]);
    fillPath(g, q => { pts.forEach(([px, py], i) => { const w = 9 * (1 - pts.length ? 1 - i / pts.length * .75 : 1); i ? q.lineTo(px + w, py) : q.moveTo(px + w, py); }); for (let i = pts.length - 1; i >= 0; i--) { const w = 9 * (1 - i / pts.length * .75); q.lineTo(pts[i][0] - w, pts[i][1]); } q.closePath(); }, col);
    pts.forEach(([px, py], i) => { if (i % 3 === 1 && i < pts.length - 2) fillPath(g, q => q.ellipse(px + (i % 2 ? 16 : -16), py, 15, 5, i % 2 ? -.5 : .5, 0, TAU), col); });
  }

  const sea = {
    sky(g, w, h) { g.fillStyle = gradient(g, h, [[0, '#7fb0c4'], [.18, '#5f93ab'], [.55, '#3f6f89'], [1, '#1f3d55']]); g.fillRect(0, 0, w, h); },

    rays(g, w, h) {         // soft light shafts from the surface
      const r = rng(3);
      for (let i = 0; i < 8; i++) {
        const x = (i + .2 + r() * .6) * w / 8, wd = 40 + r() * 70, slant = 90 + r() * 80;
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(235,246,240,.26)'); gr.addColorStop(1, 'rgba(235,246,240,0)');
        fillPath(g, q => poly([[x, 0], [x + wd, 0], [x + wd * 1.6 - slant, h], [x - wd * .4 - slant, h]])(q), gr);
      }
    },

    clouds(g, w, h) {       // the water surface seen from below: a bright, rippling ceiling
      const t = ridge(w, 24, 17, [[6, .1]]);
      fillPath(g, q => { q.moveTo(-10, -5); for (let x = -10; x <= w + 10; x += 10) q.lineTo(x, 70 + t(x) * 34); q.lineTo(w + 10, -5); q.closePath(); },
        gradient(g, h, [[0, 'rgba(205,234,238,.98)'], [.5, 'rgba(160,205,218,.82)'], [1, 'rgba(110,165,186,.55)']]));
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath();
      for (let x = -10; x <= w + 10; x += 10) { const y = 70 + t(x) * 34; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      const r = rng(8); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2.5;
      for (let i = 0; i < 12; i++) { const x = r() * w, y = 20 + r() * 40, l = 40 + r() * 70; wrap(w, o => { g.beginPath(); g.moveTo(o + x, y); g.quadraticCurveTo(o + x + l / 2, y - 6, o + x + l, y); g.stroke(); }); }
    },

    mountains(g, w, h) {    // far reef and rock walls fading into the blue
      const f = ridge(w, 12, 11, [[2, .12], [5, .06]]), f2 = ridge(w, 16, 29, [[3, .12]]);
      fillPath(g, q => { q.moveTo(-10, h + 5); for (let x = -10; x <= w + 10; x += 10) q.lineTo(x, h - 150 - f(x) * 210); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[0, '#4d7c92'], [1, '#356580']]));
      fillPath(g, q => { q.moveTo(-10, h + 5); for (let x = -10; x <= w + 10; x += 10) q.lineTo(x, h - 80 - f2(x) * 160); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[0, '#35657d'], [1, '#274f68']]));
      haze(g, w, h, P.waterFar, .25, .6);
    },

    hills(g, w, h) {        // far kelp forest
      const r = rng(5);
      for (let i = 0; i < 26; i++) { const x = r() * w; wrap(w, o => kelp(g, o + x, h, 110 + r() * 160, r() * 6, P.kelpFar)); }
      haze(g, w, h, P.waterFar, .15, .5);
    },

    trees(g, w, h) {        // rocks, coral and nearer kelp
      const r = rng(41), base = h;
      for (let i = 0; i < 6; i++) {          // rock mounds with a lit side
        const x = (i + r()) * w / 6, rx = 60 + r() * 60, ry = 40 + r() * 70;
        wrap(w, o => {
          fillPath(g, q => q.ellipse(o + x, base + 8, rx, ry, 0, Math.PI, TAU), P.rock);
          fillPath(g, q => { q.ellipse(o + x + rx * .25, base + 8, rx * .75, ry * .85, 0, Math.PI * 1.1, TAU); q.closePath(); }, P.rockLit);
          fillPath(g, q => q.ellipse(o + x - rx * .5, base + 8, rx * .5, ry * .6, 0, Math.PI, TAU), P.rockShade);
        });
      }
      const cols = [P.coral, P.ochre, P.violet];
      for (let i = 0; i < 7; i++) {          // branching coral
        const x = r() * w, col = cols[i % 3], n = 3 + ((r() * 3) | 0);
        wrap(w, o => {
          g.strokeStyle = col; g.lineCap = 'round';
          for (let k = 0; k < n; k++) {
            const ang = -Math.PI / 2 + (k - (n - 1) / 2) * .45, len = 40 + r() * 50;
            g.lineWidth = 9; g.beginPath(); g.moveTo(o + x, base); g.quadraticCurveTo(o + x + Math.cos(ang) * len * .5, base + Math.sin(ang) * len * .5 + 6, o + x + Math.cos(ang) * len, base + Math.sin(ang) * len); g.stroke();
            g.lineWidth = 5; const ex = o + x + Math.cos(ang) * len, ey = base + Math.sin(ang) * len; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + 10, ey - 14); g.moveTo(ex, ey); g.lineTo(ex - 10, ey - 12); g.stroke();
          }
        });
      }
      for (let i = 0; i < 8; i++) { const x = r() * w; wrap(w, o => kelp(g, o + x, base + 4, 120 + r() * 150, r() * 6, i % 2 ? P.kelp : P.kelpDark)); }
      haze(g, w, h, P.waterFar, .0, .2);
    },

    ground(g, w, h) {       // sandy seabed with ripples and shells
      const t = ridge(w, 40, 77, [[6, .06]]);
      fillPath(g, q => { q.moveTo(-10, h + 5); q.lineTo(-10, 8); for (let x = -10; x <= w + 10; x += 12) q.lineTo(x, 6 + t(x) * 12); q.lineTo(w + 10, h + 5); q.closePath(); }, gradient(g, h, [[0, '#dccfa8'], [.4, P.sand], [1, P.sandShade]]));
      const r = rng(13);
      for (let i = 0; i < 18; i++) { const x = r() * w, y = 24 + r() * (h - 34), len = 40 + r() * 90; wrap(w, o => { g.strokeStyle = r() > .5 ? 'rgba(255,248,225,.45)' : 'rgba(110,95,65,.25)'; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(o + x, y); g.quadraticCurveTo(o + x + len / 2, y - 5 - r() * 5, o + x + len, y); g.stroke(); }); }
      for (let i = 0; i < 16; i++) { const x = r() * w, y = 30 + r() * (h - 40); wrap(w, o => { fillPath(g, q => q.ellipse(o + x, y, 4 + r() * 6, 3 + r() * 3, 0, 0, TAU), r() > .5 ? '#bdb089' : '#ece4cc'); }); }
      g.fillStyle = 'rgba(255,248,225,.4)'; g.fillRect(0, 6, w, 3);
    },

    front(g, w, h) {        // dark foreground seaweed
      const r = rng(99);
      for (let c = 0; c < 9; c++) {
        const cx = (c + r()) * w / 9, n = 4 + ((r() * 4) | 0);
        wrap(w, o => { for (let k = 0; k < n; k++) blade(g, o + cx + (k - n / 2) * 8, h, 40 + r() * 70, (r() - .5) * 40, 3 + r() * 2, r() > .5 ? '#143542' : '#1c4553'); });
      }
    },
  };

  // ---- small sprites ----
  function fishTexture(body, belly) {
    return makeTexture(60, 34, g => {
      soft(g, [poly([[44, 17], [58, 5], [58, 29]])], body, 2.5);                       // tail
      soft(g, [ellipse(26, 17, 24, 12)], body, 2.5);                                   // body
      g.save(); g.beginPath(); g.ellipse(26, 17, 24, 12, 0, 0, TAU); g.clip(); g.fillStyle = belly; g.beginPath(); g.ellipse(28, 26, 26, 9, 0, 0, TAU); g.fill(); g.restore();
      soft(g, [poly([[20, 6], [28, 0], [34, 7]])], body, 2);                           // fin
      g.fillStyle = P.eye; g.beginPath(); g.arc(12, 14, 2.2, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(12.8, 13.2, .7, 0, TAU); g.fill();
    });
  }
  function bubbleTexture() {
    return makeTexture(24, 24, g => {
      g.strokeStyle = 'rgba(235,246,248,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(12, 12, 8, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(235,246,248,.18)'; g.beginPath(); g.arc(12, 12, 8, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(9, 9, 2, 0, TAU); g.fill();
    });
  }

  // a wooden signpost with a text board (used for "Oberwelt")
  const KEEP_SIGNS = ['OBERWELT', 'FLUGHAFEN'];                       // only the sea and the beach keep their signs
  function signTexture(text) {
    if (KEEP_SIGNS.indexOf(text) < 0) return makeTexture(2, 2, () => {});
    return makeTexture(190, 160, g => {
      fillPath(g, q => q.ellipse(95, 152, 52, 9, 0, 0, TAU), P.sandShade);
      shaded(g, q => q.roundRect(87, 56, 16, 98, 4), P.wood, P.woodLit, P.woodShade, 87, 103);
      shaded(g, q => q.roundRect(8, 8, 174, 66, 9), P.wood, P.woodLit, P.woodShade, 8, 182);
      g.strokeStyle = 'rgba(60,40,28,.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(14, 41); g.lineTo(176, 41); g.stroke();
      g.fillStyle = 'rgba(60,40,28,.6)'; [[20, 18], [170, 18], [20, 64], [170, 64]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); });
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '40px "Bebas Neue", Impact, "Baloo 2", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px';
      if (g.measureText(text).width > 150) { const k = 150 / g.measureText(text).width; g.font = Math.floor(40 * k) + 'px "Bebas Neue", Impact, "Baloo 2", sans-serif'; }   // long words shrink to fit the board
      g.fillText(text, 95, 43);
      blade(g, 70, 152, 40, -10, 3, P.kelp); blade(g, 124, 152, 30, 8, 3, P.kelpDark);
    });
  }

  G.art.signTexture = signTexture;
  G.art.sea = sea; G.art.fishTexture = fishTexture; G.art.bubbleTexture = bubbleTexture;
})(window.G);
