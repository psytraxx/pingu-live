// art.js — comic-style artwork drawn on 2D canvases and turned into Three.js textures.
// Everything is flat colour + bold ink outline. No image files needed (easy to host anywhere).
window.G = window.G || {};
(function (G) {
  const INK = '#5a4636';       // soft warm brown outline (thin, scaled down by OUTLINE_K)
  const INK_RAW = '#5a4637';   // same colour, but strokes in this colour are NOT thinned (used for limbs drawn as strokes)
  const OUTLINE_K = 0.32;
  const PX = 2; // canvas pixels per world unit (keeps outlines crisp on hi-dpi screens)

  // Deterministic random so tiles look the same every load.
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Chalk / paper grain painted only onto already-drawn pixels, plus a few faint crayon hatch strokes.
  function grain(c, seed) {
    const g = c.getContext('2d'), r = rng(seed | 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
    const n = (c.width * c.height) / 120;
    for (let i = 0; i < n; i++) {
      g.fillStyle = r() > .5 ? 'rgba(255,248,230,.13)' : 'rgba(80,60,40,.07)';
      const s = 1 + r() * 2.2; g.fillRect(r() * c.width, r() * c.height, s, s);
    }
    g.lineCap = 'round';
    const m = (c.width * c.height) / 9000;
    for (let i = 0; i < m; i++) {
      const x = r() * c.width, y = r() * c.height, len = 14 + r() * 30, a = -0.9 + r() * .3;
      g.strokeStyle = r() > .5 ? 'rgba(255,248,230,.10)' : 'rgba(80,60,40,.06)'; g.lineWidth = 1.5 + r() * 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
    }
    g.restore();
  }

  // Create a texture of w×h world units by drawing on a canvas.
  function makeTexture(w, h, draw, repeat) {
    const c = document.createElement('canvas');
    c.width = Math.round(w * PX); c.height = Math.round(h * PX);
    const g = c.getContext('2d');
    g.scale(PX, PX);
    g.lineJoin = 'round'; g.lineCap = 'round';
    // soft look: any stroke in the outline colour is drawn much thinner
    const rawStroke = g.stroke.bind(g);
    g.stroke = function () {
      if (g.strokeStyle === INK) { const lw = g.lineWidth; g.lineWidth = lw * OUTLINE_K; rawStroke(); g.lineWidth = lw; } else rawStroke();
    };
    draw(g, w, h);
    grain(c, w * 7 + h * 13);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  }

  // Draw several shapes as one merged blob with a single outline (the comic look):
  // stroke all thick in ink first, then fill all on top.
  function blob(g, shapes, fill, lw = 6) {
    g.strokeStyle = INK; g.lineWidth = lw * 2;
    shapes.forEach(s => { g.beginPath(); s(g); g.stroke(); });
    g.fillStyle = fill;
    shapes.forEach(s => { g.beginPath(); s(g); g.fill(); });
  }
  const circle = (x, y, r) => g => g.arc(x, y, r, 0, Math.PI * 2);
  const ellipse = (x, y, rx, ry, rot = 0) => g => g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  const poly = pts => g => { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };

  // Call fn at x, x-W and x+W so anything crossing the tile edge wraps seamlessly.
  const wrap = (W, fn) => [-W, 0, W].forEach(o => fn(o));

  // ---------- STYLE KIT (see STYLE.md): colours and helpers every new object must use ----------
  const PALETTE = {
    outline: INK,                                   // thin warm-brown outline (drawn at OUTLINE_K of its nominal width)
    // penguin
    back: '#34404c', backLight: '#4b5a69', belly: '#eef0ea', bellyShade: '#cfd6d6', foot: '#e2994f', flipper: '#2b3540',
    eye: '#1b2026', cheek: 'rgba(226,140,130,.45)', beakLine: 'rgba(150,90,40,.6)',
    // snow & ice
    snow: '#f1f5f6', snowMid: '#dce6ec', snowShade: '#aebfcc', iceLit: '#c3dde4', iceShade: '#6c97a8', bergLit: '#e8f0f4', bergShade: '#a3bbcb',
    iceDark: '#243849', iceDark2: '#31495e', sea: '#6f93a8', seaDeep: '#527a92',
    // sky
    skyTop: '#456a8a', skyMid: '#7fa2b8', skyLow: '#c9d9df', horizon: '#e6eceb', haze: '226,234,238',
    // sea (underwater world)
    waterLight: '#7fb0c4', waterMid: '#4f8099', waterDeep: '#1f3d55', waterFar: '63,111,137',
    sand: '#d6c9a3', sandShade: '#9a8f6e', kelp: '#4f8f6f', kelpDark: '#2f5a4e', kelpFar: '#3a6e60',
    coral: '#c98b7b', ochre: '#c9a35b', violet: '#8f86a8', rock: '#6f8a8c', rockLit: '#9fb8b4', rockShade: '#4a6670',
    bow: '#e49aa8', bowDark: '#c8707f',
    houseRed: '#b9705f', houseOchre: '#d1a85b', houseBlue: '#6f93a8', houseSage: '#8f9f7a', roof: '#4a5a6a', windowLit: '#f2c27a', lamp: '#3a4a5a',
    wood: '#8a6b52', woodLit: '#a78566', woodShade: '#6a4f3c',
    // interface
    gold: '#e8b66d', cream: '#f1e8d3', panel: 'rgba(24,36,42,.72)', ink: '#1f2a2e',
  };
  // soft, matte shape: fill with a very thin outline (the penguin's look). shapes = array of path functions.
  const soft = (g, shapes, fill, lw = 3) => blob(g, shapes, fill, lw);
  // vertical gradient fill helper
  const gradient = (g, h, stops) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  // paint a flat colour with a lighter lit side / darker shaded side inside a clipped path (matte "volume")
  function shaded(g, pathFn, base, lit, shade, x0, x1) {
    soft(g, [pathFn], base, 3);
    g.save(); g.beginPath(); pathFn(g); g.clip();
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, shade); gr.addColorStop(1, lit);
    g.fillStyle = gr; g.fillRect(-500, -500, 2000, 2000); g.restore();
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); pathFn(g); g.stroke();
  }

  // ---------- clouds: one style for every sky ----------
  // A cloud is one clear shape: a heap of round billows on a calm, almost flat base. Light comes from the right: every billow has a lit top right and a cool lower left.
  const CLOUD = {      // lit top, body, shade, belly
    ice: { lit: '#fffdf8', body: '#eef3f6', shade: '#c3d3e0', belly: '#a5bacb' },
    beach: { lit: '#fffbee', body: '#fbf0dd', shade: '#ecd3c0', belly: '#d3bdb6' },
    forest: { lit: '#f8fbf6', body: '#e8efec', shade: '#c3d2d2', belly: '#a9bdc0' },
  };
  const HEAPS = [      // billows [x, height, radius] as parts of the cloud's width; back to front
    [[.56, .27, .2], [.34, .19, .16], [.77, .15, .14], [.14, .07, .1], [.91, .05, .08], [.5, .09, .17], [.7, .05, .12], [.28, .04, .12]],
    [[.4, .24, .19], [.63, .2, .17], [.19, .12, .12], [.83, .09, .11], [.08, .04, .07], [.48, .07, .16], [.72, .04, .11], [.3, .04, .11]],
    [[.66, .25, .18], [.46, .2, .17], [.27, .12, .13], [.86, .1, .12], [.11, .05, .09], [.6, .07, .15], [.38, .05, .13], [.78, .03, .1]],
    [[.5, .19, .18], [.27, .13, .13], [.74, .13, .14], [.1, .05, .08], [.91, .05, .08], [.4, .05, .13], [.62, .05, .14]],
  ];
  function cloud(g, cx, base, cw, seed, c, alpha = 1) {        // cx = middle, base = lower edge, cw = width
    const r = rng(seed), pad = 14, ch = cw * .52, W = cw + pad * 2, H = ch + pad * 2, k = PX;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k);
    const q = cv.getContext('2d'); q.scale(k, k);
    const by = pad + ch, flip = r() > .5, jit = () => .94 + r() * .12;
    const lobes = HEAPS[seed % HEAPS.length].map(([x, y, d]) => [pad + (flip ? 1 - x : x) * cw, by - y * cw * jit(), d * cw * jit()]);
    q.save(); q.beginPath(); q.rect(0, 0, W, by); q.clip();
    q.fillStyle = c.body; lobes.forEach(([x, y, d]) => { q.beginPath(); q.arc(x, y, d, 0, Math.PI * 2); q.fill(); });
    q.beginPath(); q.ellipse(pad + cw / 2, by, cw * .5, cw * .075, 0, Math.PI, 0); q.fill();
    q.restore();
    q.globalCompositeOperation = 'source-atop';
    lobes.forEach(([x, y, d]) => {                               // a few big billows, each softly shaded on its own: that gives the cloud its volume
      const v = q.createRadialGradient(x + d * .4, y - d * .45, d * .1, x + d * .3, y - d * .36, d * 1.46);
      v.addColorStop(0, c.lit); v.addColorStop(.45, c.body); v.addColorStop(1, c.shade);
      q.fillStyle = v; q.beginPath(); q.arc(x, y, d, 0, Math.PI * 2); q.fill();
    });
    const v = q.createLinearGradient(0, by - ch * .5, 0, by); v.addColorStop(0, hexA(c.belly, 0)); v.addColorStop(1, hexA(c.belly, .6)); q.fillStyle = v; q.fillRect(0, 0, W, H);      // cool belly
    q.globalCompositeOperation = 'destination-out';              // the base melts softly into the sky
    const f = q.createLinearGradient(0, by - ch * .12, 0, by); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.75)'); q.fillStyle = f; q.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = alpha; g.drawImage(cv, cx - W / 2, base - by, W, H); g.restore();
  }
  const hexA = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  // fine high streaks, tapered at both ends
  function streak(g, x, y, len, th, color, alpha) {
    const v = g.createLinearGradient(x - len / 2, 0, x + len / 2, 0); v.addColorStop(0, hexA(color, 0)); v.addColorStop(.55, hexA(color, alpha)); v.addColorStop(1, hexA(color, 0));
    g.fillStyle = v; g.beginPath(); g.moveTo(x - len / 2, y + th); g.quadraticCurveTo(x, y - th, x + len / 2, y - th * .6); g.quadraticCurveTo(x + len * .1, y + th * .9, x - len / 2, y + th); g.fill();
  }
  // a whole sky, tiles seamlessly: streaks at the back, small pale clouds far away, a few big ones in front, never on top of each other
  function cloudSky(g, w, h, seed, c, o = {}) {
    const r = rng(seed), K = w / 1200, big = o.big || [[190, 205, 250], [610, 150, 200], [985, 225, 270]], small = o.small || [[400, 95, 96], [800, 80, 120], [1160, 110, 84], [430, 258, 110], [780, 262, 84]], a = o.alpha || 1;
    for (let i = 0; i < 5; i++) { const x = (i + r() * .7) * w / 5, y = 30 + r() * 210, len = 240 + r() * 200, th = 3 + r() * 3; wrap(w, d => { streak(g, d + x, y, len, th, c.lit, .5 * a); streak(g, d + x + len * .22, y + 9, len * .6, th * .7, c.lit, .4 * a); }); }
    small.forEach(([x, y, cw], i) => wrap(w, d => cloud(g, d + x * K, y, cw, seed * 31 + i, c, .62 * a)));
    big.forEach(([x, y, cw], i) => wrap(w, d => cloud(g, d + x * K, y, cw, seed * 57 + i, c, .97 * a)));
  }

  // text on a board: centred on x, and set smaller if it would be wider than maxW (use it for every sign, so that no word sticks out)
  function fitText(g, text, x, y, maxW) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const ls = parseFloat(g.letterSpacing) || 0, w = g.measureText(text).width - ls;
    if (w > maxW) { const k = maxW / w; g.font = g.font.replace(/([\d.]+)px/, (_, n) => (n * k).toFixed(1) + 'px'); if ('letterSpacing' in g) g.letterSpacing = (ls * k).toFixed(2) + 'px'; }
    g.fillText(text, x + (parseFloat(g.letterSpacing) || 0) / 2, y);
  }
  // let the lowest `px` units of a big ground object fade out, so it melts into the snow instead of ending in a hard line
  function fadeFoot(g, w, h, px) {
    g.save(); g.globalCompositeOperation = 'destination-out'; const k = g.createLinearGradient(0, h - px, 0, h); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = k; g.fillRect(-4, h - px, w + 8, px + 1); g.restore();
  }

  // ---------- Parallax layers: painted dusk landscape, atmospheric depth ----------
  const TAU = Math.PI * 2;
  const fillPath = (g, fn, style) => { g.beginPath(); fn(g); g.fillStyle = style; g.fill(); };
  const vgrad = (g, h, stops) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  // Tint what is already drawn with warm horizon haze (far layers fade into the glow).
  function haze(g, w, h, rgb, a0, a1) {
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, h, [[0, `rgba(${rgb},${a0})`], [1, `rgba(${rgb},${a1})`]]); g.fillRect(0, 0, w, h); g.restore();
  }
  // periodic noise so every layer tiles seamlessly: random values at n points, smoothly joined
  function ridge(w, n, seed, amps) {
    const r = rng(seed), v = Array.from({ length: n }, () => r()), ph = amps.map(() => r() * TAU);
    return x => {
      const f = ((x % w) + w) % w / w * n, i = Math.floor(f), t = f - i, a = v[i % n], b = v[(i + 1) % n];
      let y = a + (b - a) * (t * t * (3 - 2 * t));
      amps.forEach(([k, A], j) => { y += A * Math.sin(x / w * TAU * k + ph[j]); });
      return y;
    };
  }
  // Antarctic palette: cold blue-greys, pale snow, a low polar sun. Matte and painterly.
  const shard = (g, x, base, w, ht, lit, shade, lean = 0) => {        // angular ice block / serac
    const top = [x + w * .35 + lean, base - ht], mid = [x + w * .7 + lean * .6, base - ht * .8];
    fillPath(g, q => poly([[x, base], [x + w * .12, base - ht * .55], top, mid, [x + w, base - ht * .3], [x + w, base]])(q), lit);
    fillPath(g, q => poly([[top[0], top[1]], mid, [x + w, base - ht * .3], [x + w, base], [x + w * .5, base], [x + w * .45, base - ht * .5]])(q), shade);
  };

  const layers = {
    sky(g, w, h) {
      g.fillStyle = vgrad(g, h, [[0, '#456a8a'], [.35, '#7fa2b8'], [.7, '#c9d9df'], [1, '#e6eceb']]);
      g.fillRect(0, 0, w, h);
    },

    sun(g, w, h) {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      [[0, 'rgba(255,252,240,1)'], [.12, 'rgba(255,249,228,1)'], [.14, 'rgba(250,240,215,.7)'], [.4, 'rgba(226,236,244,.25)'], [1, 'rgba(226,236,244,0)']]
        .forEach(([o, c]) => gr.addColorStop(o, c));
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    },

    clouds(g, w, h) { cloudSky(g, w, h, 7, CLOUD.ice); },

    mountains(g, w, h) {   // far glaciated peaks, lit from the right
      const far = ridge(w, 14, 11, [[2, .2], [5, .09]]), near = ridge(w, 18, 31, [[3, .17], [7, .08]]);
      const range = (f, base, amp, top, bot, shadeA) => {
        fillPath(g, q => { q.moveTo(-10, h + 5); for (let x = -10; x <= w + 10; x += 10) q.lineTo(x, h - base - f(x) * amp); q.lineTo(w + 10, h + 5); q.closePath(); }, vgrad(g, h, [[0, top], [1, bot]]));
        for (let x = 0; x < w; x += 10) {      // slopes facing away from the sun fall into cold shadow
          const y = h - base - f(x) * amp, y2 = h - base - f(x + 10) * amp;
          if (y2 < y - 1.5) { g.fillStyle = `rgba(52,82,116,${shadeA})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y2); g.lineTo(x + 10, y2 + 70); g.lineTo(x, y + 70); g.fill(); }
        }
      };
      range(far, 120, 200, '#e7eef2', '#b9cad6', .26);
      range(near, 60, 150, '#b9ccd9', '#8ea6b8', .3);
      haze(g, w, h, '226,234,238', .0, .65);
    },

    hills(g, w, h) {       // calm cold sea with tabular icebergs
      const seaTop = h - 64;
      fillPath(g, q => q.rect(-10, seaTop, w + 20, 80), vgrad(g, h, [[0, '#6f93a8'], [.8, '#6f93a8'], [1, '#527a92']]));
      const r = rng(5);
      for (let i = 0; i < 6; i++) {
        const x = (i + r() * .5) * w / 6, bw = 90 + r() * 120, ht = 50 + r() * 100;
        wrap(w, o => {
          fillPath(g, q => q.ellipse(o + x + bw / 2, seaTop + 6, bw * .55, 6, 0, 0, TAU), 'rgba(40,70,90,.25)');     // shadow on the water
          shard(g, o + x, seaTop, bw, ht, '#e8f0f4', '#a3bbcb', (r() - .5) * 14);
          fillPath(g, q => q.rect(o + x, seaTop - 3, bw, 3), 'rgba(255,255,255,.5)');
          // reflection
          fillPath(g, q => q.rect(o + x + bw * .1, seaTop + 8, bw * .8, 18), 'rgba(220,234,242,.14)');
        });
      }
      haze(g, w, h, '218,230,236', .1, .5);
    },

    trees(g, w, h) {       // glacier front: blue seracs and snow drifts
      const r = rng(41), base = h;
      for (let i = 0; i < 6; i++) {
        const x = (i + .15 + r() * .6) * w / 6;
        wrap(w, o => {
          const n = 2 + ((r() * 3) | 0);
          for (let k = 0; k < n; k++) shard(g, o + x + k * (28 + r() * 20) - 20, base, 40 + r() * 50, 70 + r() * 150, '#c3dde4', '#6c97a8', (r() - .5) * 26);
        });
      }
      for (let i = 0; i < 9; i++) { const x = r() * w, rx = 70 + r() * 70, ry = 16 + r() * 18; wrap(w, o => { fillPath(g, q => q.ellipse(o + x, base + 4, rx, ry, 0, Math.PI, TAU), '#e9eff2'); fillPath(g, q => q.ellipse(o + x + rx * .25, base + 4, rx * .75, ry * .7, 0, Math.PI, TAU), 'rgba(150,175,195,.35)'); }); }
      haze(g, w, h, '214,228,236', .05, .22);
    },
    ground(g, w, h) {      // snow surface with wind-carved ripples and thin ice cracks
      const t = ridge(w, 40, 77, [[6, .08]]);
      fillPath(g, q => { q.moveTo(-10, h + 5); q.lineTo(-10, 8); for (let x = -10; x <= w + 10; x += 12) q.lineTo(x, 6 + t(x) * 10); q.lineTo(w + 10, h + 5); q.closePath(); },
        vgrad(g, h, [[0, '#f1f5f6'], [.35, '#dce6ec'], [1, '#aebfcc']]));
      const r = rng(13);
      for (let i = 0; i < 16; i++) {
        const x = r() * w, y = 26 + r() * (h - 36), len = 40 + r() * 90;
        wrap(w, o => { g.strokeStyle = r() > .45 ? 'rgba(255,255,255,.55)' : 'rgba(100,130,160,.28)'; g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(o + x, y); g.quadraticCurveTo(o + x + len / 2, y - 6 - r() * 6, o + x + len, y); g.stroke(); });
      }
      for (let i = 0; i < 5; i++) {
        const x = r() * w, y = 40 + r() * 50; g.strokeStyle = 'rgba(90,130,160,.35)'; g.lineWidth = 1.5;
        wrap(w, o => { g.beginPath(); g.moveTo(o + x, y); g.lineTo(o + x + 18, y + 8); g.lineTo(o + x + 30, y + 3); g.lineTo(o + x + 46, y + 14); g.stroke(); });
      }
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 6, w, 3);
    },

    front(g, w, h) {       // dark blue ice shards and snow lumps in the foreground
      const r = rng(99);
      for (let c = 0; c < 8; c++) {
        const cx = (c + r()) * w / 8, n = 3 + ((r() * 3) | 0);
        wrap(w, o => { for (let k = 0; k < n; k++) { const ht = 28 + r() * 62, wd = 10 + r() * 16; fillPath(g, q => poly([[o + cx + k * 11 - wd / 2, h + 2], [o + cx + k * 11 + (r() - .5) * 8, h - ht], [o + cx + k * 11 + wd / 2, h + 2]])(q), r() > .5 ? '#243849' : '#31495e'); } });
      }
      for (let i = 0; i < 6; i++) { const x = r() * w, rx = 40 + r() * 50, ry = 12 + r() * 12; wrap(w, o => { fillPath(g, q => q.ellipse(o + x, h + 6, rx, ry, 0, Math.PI, TAU), '#dce6ec'); fillPath(g, q => q.ellipse(o + x - rx * .2, h + 6, rx * .8, ry * .6, 0, Math.PI, TAU), 'rgba(140,165,185,.4)'); }); }
    },
  };

  G.art = { PALETTE, CLOUD, cloud, cloudSky, fitText, fadeFoot, soft, gradient, shaded, haze, ridge, fillPath, INK, INK_RAW, rng, makeTexture, blob, circle, ellipse, poly, layers };
})(window.G);
