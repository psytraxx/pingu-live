// snow.js — now and then it snows in the ice world and the town: soft chalky flakes in three depth layers on a light overlay canvas (cheap, never blocks taps or hints).
// Timing (see config.js): a snowfall starts every SNOW_GAP_MIN..SNOW_GAP_MAX seconds and lasts SNOW_LEN_MIN..SNOW_LEN_MAX seconds; it fades in and out.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, cv = document.getElementById('snow'), g = cv.getContext('2d');
  const PLACES = { ice: 1, city: 1, forest: 1, magic: 1 };                              // only outdoors in the cold: not in the sea, inside buildings or on the beach
  const LAYERS = [{ n: 56, r: [1.8, 3], v: [34, 52], a: 0.55 }, { n: 36, r: [3.2, 4.8], v: [60, 84], a: 0.7 }, { n: 20, r: [5, 7.2], v: [96, 128], a: 0.8 }];   // far, middle, near
  const rnd = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, flakes = [], sprites = [], intensity = 0, snowing = false, until = 0, nextAt = 0, clock = 0, wind = 0, windT = 0;
  function sprite(r) {                                              // a soft round flake with a slightly chalky edge
    const s = Math.ceil(r * 4), c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d');
    const gr = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(250,252,255,.85)'); gr.addColorStop(1, 'rgba(250,252,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, s, s); return c;
  }
  function resize() { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  function build() {
    flakes = []; sprites = LAYERS.map(l => sprite(l.r[1]));
    LAYERS.forEach((l, li) => { for (let i = 0; i < l.n; i++) flakes.push({ li, x: Math.random() * W, y: Math.random() * H, r: rnd(l.r[0], l.r[1]), v: rnd(l.v[0], l.v[1]), ph: Math.random() * 6.28, sw: rnd(8, 22) }); });
  }
  function schedule() { nextAt = clock + rnd(C.SNOW_GAP_MIN, C.SNOW_GAP_MAX); }
  function frame(dt) {
    const cur = G.scenes.current, here = !!(cur && PLACES[cur.id]);
    if (here) {
      clock += dt;
      if (!snowing && clock >= nextAt) { snowing = true; until = clock + rnd(C.SNOW_LEN_MIN, C.SNOW_LEN_MAX); }
      else if (snowing && clock >= until) { snowing = false; schedule(); }
    }
    const target = snowing && here ? 1 : 0;
    intensity += (target - intensity) * Math.min(1, dt * (target ? 0.6 : 1.2));
    if (intensity < 0.01) { if (cv.style.display !== 'none') { g.clearRect(0, 0, W, H); cv.style.display = 'none'; } return; }
    cv.style.display = 'block'; g.clearRect(0, 0, W, H);
    windT += dt; wind = Math.sin(windT * 0.25) * 14;
    const shown = Math.ceil(flakes.length * intensity);
    for (let i = 0; i < shown; i++) {
      const f = flakes[i], l = LAYERS[f.li];
      f.y += f.v * dt; f.x += (wind * (0.4 + f.li * 0.3) + Math.sin(f.ph + windT * 0.9) * f.sw * 0.35) * dt;
      if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; } if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
      g.globalAlpha = l.a * Math.min(1, intensity * 1.3); const d = f.r * 2.2; g.drawImage(sprites[f.li], f.x - d / 2, f.y - d / 2, d, d);
    }
    g.globalAlpha = 1;
  }
  resize(); build(); nextAt = rnd(C.SNOW_FIRST_MIN, C.SNOW_FIRST_MAX);       // the first snowfall comes soon after arriving, later ones after the long gap
   cv.style.display = 'none';
  addEventListener('resize', () => { resize(); build(); });
  G.snow = { frame, start() { snowing = true; until = clock + 30; }, stop() { snowing = false; schedule(); } };
})(window.G);
