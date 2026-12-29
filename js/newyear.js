// newyear.js — "Silvester" switch in the settings, the third one next to xmas.js and easter.js: the whole world is decorated (garland with stars, lanterns, clovers and the new year's number, paper streamers, confetti, small soft fireworks in the sky, a lucky pig peeking in). Overlay only, works in every world.
// Only one decoration is on at a time: switching one on switches the others off.
(() => {
  const KEY = 'pingu-silvester'; let on = localStorage.getItem(KEY) === '1';
  const LINE = '#5a4636', CREAM = '#f1e8d3', GOLD = '#e8b66d', NAVY = '#34506b', COL = ['#e8b66d', '#cf8577', '#8fbccd', '#a394c4', '#9dbf95', '#e0a3ae'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;display:none';
  document.body.appendChild(cv); const g = cv.getContext('2d');
  const now0 = new Date(), year = String(now0.getFullYear() + (now0.getMonth() > 5 ? 1 : 0));      // in winter before New Year's Eve: the coming year, afterwards the current one
  const bits = Array.from({ length: 44 }, (_, i) => ({ x: Math.random(), y: Math.random(), w: 5 + Math.random() * 4, v: .035 + Math.random() * .05, p: Math.random() * 6, c: COL[i % COL.length], round: i % 4 === 0 }));
  const oval = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); };
  const starPath = (c, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .52 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  function sprite(w, h, draw) {                     // drawn once at 3x, origin in the middle
    const s = document.createElement('canvas'); s.width = w * 3; s.height = h * 3; const c = s.getContext('2d'); c.scale(3, 3); c.translate(w / 2, h / 2); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = LINE; c.lineWidth = 1; draw(c); return s;
  }
  const clover = (c, r) => {
    c.strokeStyle = '#5f8557'; c.lineWidth = r * .22; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .1, r, r * .5, r * 1.5); c.stroke(); c.strokeStyle = LINE; c.lineWidth = .8;
    for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * Math.PI / 2 + Math.PI / 4); c.fillStyle = k % 2 ? '#8fb581' : '#7aa56e'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 1.1, -r * .5, -r * .7, -r * 1.4, 0, -r * .95); c.bezierCurveTo(r * .7, -r * 1.4, r * 1.1, -r * .5, 0, 0); c.fill(); c.stroke(); c.restore(); }
  };
  const star = sprite(36, 36, c => { const f = c.createLinearGradient(12, -12, -10, 14); f.addColorStop(0, '#f3d49a'); f.addColorStop(1, '#d1a058'); c.fillStyle = f; starPath(c, 15); c.fill(); c.stroke(); });
  const leaf = sprite(38, 42, c => { c.translate(0, -3); clover(c, 11); });
  const lamps = COL.slice(1, 4).map(col => sprite(34, 40, c => {      // paper lantern
    c.save(); oval(c, 0, 0, 14, 14); c.clip(); c.fillStyle = col; c.fillRect(-16, -16, 32, 32);
    const s = c.createLinearGradient(-14, 0, 14, 0); s.addColorStop(0, 'rgba(60,50,72,.28)'); s.addColorStop(.6, 'rgba(60,50,72,0)'); s.addColorStop(1, 'rgba(255,246,222,.28)'); c.fillStyle = s; c.fillRect(-16, -16, 32, 32);
    c.strokeStyle = 'rgba(90,70,54,.4)'; c.lineWidth = .8; for (const r of [4, 9]) { oval(c, 0, 0, r, 14); c.stroke(); } c.restore();
    oval(c, 0, 0, 14, 14); c.stroke(); c.fillStyle = GOLD; for (const y of [-16, 12]) { c.beginPath(); c.rect(-6, y, 12, 4); c.fill(); c.stroke(); }
  }));
  const digits = [...year].map((d, i) => sprite(36, 42, c => {      // the year on four round paper discs
    c.fillStyle = i % 2 ? NAVY : GOLD; oval(c, 0, 0, 16, 16); c.fill(); c.stroke(); c.strokeStyle = i % 2 ? GOLD : CREAM; c.lineWidth = 1.2; oval(c, 0, 0, 13.4, 13.4); c.stroke();
    c.fillStyle = i % 2 ? CREAM : '#2b3540'; c.font = '700 21px "Baloo 2", sans-serif'; c.textAlign = 'center'; const m = c.measureText(d); c.fillText(d, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }));
  const pig = shut => sprite(110, 150, c => {       // same look as the other animals: soft round shapes, big eyes, rosy cheeks
    const skin = c.createLinearGradient(30, -20, -30, 60); skin.addColorStop(0, '#f0cbc4'); skin.addColorStop(1, '#d29d99');
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.fillStyle = skin; c.beginPath(); c.moveTo(12, -6); c.quadraticCurveTo(24, -24, 38, -20); c.quadraticCurveTo(41, -2, 32, 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c98b86'; c.beginPath(); c.moveTo(20, -5); c.quadraticCurveTo(27, -16, 34, -14); c.quadraticCurveTo(36, -4, 31, 5); c.closePath(); c.fill(); c.restore(); }
    c.fillStyle = skin; oval(c, 0, 24, 40, 35); c.fill(); c.stroke();
    c.save(); c.translate(-2, -9); c.rotate(-.06); c.beginPath(); c.moveTo(-17, 2); c.lineTo(0, -46); c.lineTo(17, 2); c.quadraticCurveTo(0, 8, -17, 2); c.closePath(); c.fillStyle = NAVY; c.fill(); c.save(); c.clip();
    c.fillStyle = GOLD; for (const [x, y] of [[-6, -5], [6, -11], [-2, -20], [4, -28], [10, 0]]) { oval(c, x, y, 2.4, 2.4); c.fill(); } c.restore(); c.stroke();
    c.fillStyle = '#cf8577'; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; oval(c, Math.cos(a) * 4.5, -47 + Math.sin(a) * 4.5, 3, 3); c.fill(); } c.restore();
    c.fillStyle = 'rgba(214,110,104,.38)'; oval(c, -27, 34, 7, 4.5); c.fill(); oval(c, 27, 34, 7, 4.5); c.fill();
    for (const x of [-17, 17]) {
      if (shut) { c.strokeStyle = '#1b2026'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, 18, 6, .3, Math.PI - .3); c.stroke(); continue; }
      c.fillStyle = '#1b2026'; oval(c, x, 19, 6, 7.5); c.fill(); c.fillStyle = '#fff'; oval(c, x + 2, 16, 2, 2); c.fill(); oval(c, x - 2, 22, 1, 1); c.fill();
    }
    c.save(); c.translate(-17, 53); c.rotate(-2.3); clover(c, 8); c.restore();       // the lucky clover in its mouth
    c.strokeStyle = LINE; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, 44); c.quadraticCurveTo(0, 51, 9, 44); c.stroke();
    c.fillStyle = '#dda39d'; oval(c, 0, 33, 13, 9); c.fill(); c.stroke(); c.fillStyle = '#8d5a55'; oval(c, -4.5, 33, 2, 3.2); c.fill(); oval(c, 4.5, 33, 2, 3.2); c.fill();
  });
  const pigs = [pig(false), pig(true)];
  const put = (s, x, y, a = 0, k = 1) => { const w = s.width / 3 * k, h = s.height / 3 * k; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(s, -w / 2, -h / 2, w, h); g.restore(); };
  // small matte fireworks high in the sky: they open slowly and fade softly, nothing flashes
  let shows = [], next = 1;
  function sky(W, H) {
    if (calm) return;
    if (t > next) { next = t + 2.2 + Math.random() * 2; shows.push({ t0: t, x: .12 + Math.random() * .76, y: .2 + Math.random() * .16, r: 34 + Math.random() * 30, n: 12 + Math.floor(Math.random() * 5), c: COL[Math.floor(Math.random() * COL.length)], a: Math.random() }); }
    shows = shows.filter(s => t - s.t0 < 2.6);
    g.lineCap = 'round';
    for (const s of shows) {
      const u = (t - s.t0) / 2.6, e = 1 - Math.pow(1 - u, 3), r = s.r * Math.min(1.3, Math.max(.75, H / 620)), al = Math.min(1, u * 8) * Math.min(1, (1 - u) * 1.8) * .85, X = s.x * W, Y = s.y * H + u * u * 16;
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < s.n; i++) {
        const a = s.a + (i + ring / 2) / s.n * 6.283, q = r * e * (ring ? .55 : 1), c = Math.cos(a), b = Math.sin(a);
        g.globalAlpha = al; g.strokeStyle = g.fillStyle = ring ? CREAM : s.c; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X + c * q * .72, Y + b * q * .72); g.lineTo(X + c * q, Y + b * q); g.stroke(); oval(g, X + c * q, Y + b * q, 2.5, 2.5); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  // the year hangs in the middle of the free space: between the settings button and the hearts while playing, in the middle of the screen on the start screen; no room (phone held upright) = not shown
  let slot = 0, slotAt = -1, slotW = 0;
  function yearSlot(W, gap) {
    if (t - slotAt < .5 && slotW === W) return slot; slotAt = t; slotW = W;
    let l = 0, r = W; const hud = document.getElementById('hud');
    if (!hud.classList.contains('hidden')) { l = document.getElementById('settingsBtn').getBoundingClientRect().right; r = hud.querySelector('.hearts').getBoundingClientRect().left; }
    const lo = Math.ceil((l + 20) / gap - .5), hi = Math.floor((r - 20) / gap - .5) - 3; return slot = hi < lo ? -99 : Math.max(lo, Math.min(hi, Math.round((l + r) / 2 / gap - 2)));
  }
  let t = 0, last = 0, running = false;
  function frame(now) {
    if (!on) { running = false; return; } requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!(window.G && G.paused)) t += dt;
    const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2), P = window.G && G.stageH ? G.stageH() : H, step = window.G && G.paused ? 0 : dt;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(232,182,109,.05)'; g.fillRect(0, 0, W, H);
    sky(W, P);
    // lucky pig: peeks in from the right edge for a few seconds, then hides again
    const c = t % 16, out = Math.max(0, Math.min(1, c - 2, 11 - c)), e = out * out * (3 - 2 * out), k = Math.min(1, H / 520);
    if (e > 0) put(pigs[c % 3.4 > 3.25 ? 1 : 0], W + 66 * k - 88 * k * e, P * .47, -.3 + Math.sin(t * 1.6) * .04, k);
    // garland: the same swags as at Christmas and Easter, a dark blue and gold cord with paper streamers
    const sw = Math.max(160, W / 6), yAt = x => 6 + 22 * Math.abs(Math.sin(x / sw * Math.PI)), gap = sw / 4;
    for (let i = 0, x = gap; x < W + gap; i++, x += gap * 2) {      // curled streamers behind the hanging things
      const y0 = yAt(x), L = 40 + (i % 3) * 9; g.strokeStyle = COL[(i * 2 + 1) % COL.length]; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
      for (let q = 0; q <= L; q += 2) g.lineTo(x + Math.sin(q * .3 + t * 1.1 + i) * (2 + q * .09), y0 + q); g.stroke();
    }
    g.lineCap = 'round'; for (const [col, w, dash] of [[NAVY, 6, []], [GOLD, 2.6, [5, 8]]]) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, yAt(x)); g.stroke(); } g.setLineDash([]);
    const n = Math.ceil(W / gap), from = yearSlot(W, gap);
    for (let i = 0; i <= n; i++) {
      const x = gap / 2 + i * gap, y = yAt(x), a = Math.sin(t * 1.3 + i * 1.7) * .09, at = i - from, num = at >= 0 && at < 4, len = num ? 12 : i % 2 ? 8 : 15;
      const s = num ? digits[at] : [star, lamps[Math.floor(i / 3) % 3], leaf][i % 3];
      g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = CREAM; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len + 3); g.stroke(); put(s, 0, len + 16, 0, num ? 1.05 : .92); g.restore();
    }
    // falling confetti
    for (const f of bits) {
      f.y += f.v * step; if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); }
      g.save(); g.translate(f.x * W + Math.sin(t * .8 + f.p) * 20, f.y * H); g.rotate(t * .7 + f.p); g.scale(1, .45 + .5 * Math.abs(Math.sin(t * 1.3 + f.p))); g.globalAlpha = .88; g.fillStyle = f.c;
      if (f.round) { oval(g, 0, 0, f.w * .45, f.w * .45); g.fill(); } else g.fillRect(-f.w / 2, -f.w * .3, f.w, f.w * .6); g.restore();
    }
  }
  const btn = document.getElementById('newyearBtn');
  function apply() {
    cv.style.display = on ? 'block' : 'none'; document.body.classList.toggle('newyear', on);
    btn.setAttribute('aria-pressed', on); btn.lastElementChild.textContent = on ? 'Silvester an' : 'Silvester aus';
    if (on && !running) { running = true; requestAnimationFrame(frame); }
  }
  window.G = window.G || {};
  const others = () => [G.xmas, G.easter].filter(o => o && o.on);
  G.newyear = { get on() { return on; }, set(v) { on = !!v; localStorage.setItem(KEY, on ? '1' : '0'); if (on) others().forEach(o => o.set(false)); apply(); } };
  btn.addEventListener('click', () => G.newyear.set(!on));
  for (const id of ['xmasBtn', 'easterBtn']) document.getElementById(id).addEventListener('click', () => { if (on && others().length) G.newyear.set(false); });       // runs after the handlers in xmas.js and easter.js
  if (on && others().length) on = false;
  apply();
})();
