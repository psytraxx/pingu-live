// easter.js — "Ostern" switch in the settings, the counterpart of xmas.js: the whole world is decorated (spring garland with painted eggs, soft spring tint, falling petals, a bunny peeking in from the edge). Overlay only, works in every world.
// Christmas and Easter are never on together: switching one on switches the other off.
(() => {
  const KEY = 'pingu-easter'; let on = localStorage.getItem(KEY) === '1';
  const LINE = '#5a4636', CREAM = '#f1e8d3', COL = ['#e6b9c4', '#ecd592', '#a9cfe0', '#b5d3a0', '#c5b4dc', '#ecbd9c'];
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;display:none';
  document.body.appendChild(cv); const g = cv.getContext('2d');
  const petals = Array.from({ length: 34 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 3.5 + Math.random() * 3.5, v: .03 + Math.random() * .05, p: Math.random() * 6, c: i % 3 ? '#efc9d2' : '#f4eee2' }));
  const oval = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); };
  const eggPath = c => { c.beginPath(); c.moveTo(0, -17); c.bezierCurveTo(9, -17, 13, -3, 13, 4); c.bezierCurveTo(13, 12, 7, 17, 0, 17); c.bezierCurveTo(-7, 17, -13, 12, -13, 4); c.bezierCurveTo(-13, -3, -9, -17, 0, -17); c.closePath(); };
  function sprite(w, h, draw) {                     // drawn once at 3x, origin in the middle
    const s = document.createElement('canvas'); s.width = w * 3; s.height = h * 3; const c = s.getContext('2d'); c.scale(3, 3); c.translate(w / 2, h / 2); c.lineJoin = c.lineCap = 'round'; draw(c); return s;
  }
  const eggs = COL.map((col, i) => sprite(32, 40, c => {
    const deco = COL[(i + 2) % COL.length];
    c.save(); eggPath(c); c.clip(); c.fillStyle = col; c.fillRect(-16, -20, 32, 40);
    c.strokeStyle = CREAM; c.fillStyle = CREAM; c.lineWidth = 2.4;
    if (i % 3 === 0) { c.beginPath(); for (let x = -14; x <= 14; x += 4) c.lineTo(x, (x / 4 + .5) % 2 === 0 ? -1 : 3); c.stroke(); c.fillStyle = deco; c.fillRect(-14, -9, 28, 3.5); c.fillRect(-14, 8, 28, 3.5); }
    else if (i % 3 === 1) { [[-7, -5], [1, -10], [6, -2], [-2, 2], [-9, 7], [5, 8], [-1, 12]].forEach(([x, y], k) => { c.fillStyle = k % 2 ? deco : CREAM; oval(c, x, y, 2.3, 2.3); c.fill(); }); }
    else { c.fillStyle = CREAM; c.fillRect(-14, -3, 28, 10); c.fillStyle = deco; for (let x = -9; x <= 9; x += 6) { oval(c, x, 2, 2.1, 2.1); c.fill(); } }
    const sh = c.createLinearGradient(-13, 0, 13, 0); sh.addColorStop(0, 'rgba(70,56,72,.26)'); sh.addColorStop(.55, 'rgba(70,56,72,0)'); sh.addColorStop(1, 'rgba(255,250,235,.2)');
    c.fillStyle = sh; c.fillRect(-16, -20, 32, 40); c.restore();
    c.strokeStyle = LINE; c.lineWidth = 1; eggPath(c); c.stroke();
  }));
  const flower = ['#f1e8d3', '#e6b9c4', '#ecd592'].map(col => sprite(24, 24, c => {
    c.fillStyle = col; c.strokeStyle = LINE; c.lineWidth = .8;
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4 - Math.PI / 2; oval(c, Math.cos(a) * 5.4, Math.sin(a) * 5.4, 4.6, 3.6, a); c.fill(); c.stroke(); }
    c.fillStyle = col === '#ecd592' ? '#d1a85b' : '#e8b66d'; oval(c, 0, 0, 3, 3); c.fill(); c.stroke();
  }));
  const bunny = shut => sprite(92, 130, c => {      // same look as the other animals: soft round shapes, big eyes, rosy cheeks
    c.strokeStyle = LINE; c.lineWidth = 1;
    const fur = c.createLinearGradient(30, -20, -30, 50); fur.addColorStop(0, '#efe6d8'); fur.addColorStop(1, '#cdbfae');
    for (const [x, a] of [[-14, -.16], [13, .14]]) { c.save(); c.translate(x, -12); c.rotate(a); c.fillStyle = fur; oval(c, 0, -24, 9, 27); c.fill(); c.stroke(); c.fillStyle = '#dfaeb0'; oval(c, 0, -23, 4.6, 19); c.fill(); c.restore(); }
    c.fillStyle = fur; oval(c, 0, 18, 37, 32); c.fill(); c.stroke();
    c.fillStyle = 'rgba(226,140,130,.45)'; oval(c, -23, 27, 7, 4.5); c.fill(); oval(c, 23, 27, 7, 4.5); c.fill();
    for (const x of [-14, 14]) {
      if (shut) { c.strokeStyle = '#1b2026'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, 13, 6, .3, Math.PI - .3); c.stroke(); continue; }
      c.fillStyle = '#1b2026'; oval(c, x, 14, 6, 7.5); c.fill(); c.fillStyle = '#fff'; oval(c, x + 2, 11, 2, 2); c.fill(); oval(c, x - 2, 17, 1, 1); c.fill();
    }
    c.strokeStyle = LINE; c.lineWidth = 1; c.fillStyle = '#c98b7b'; c.beginPath(); c.moveTo(-4, 24); c.quadraticCurveTo(0, 22, 4, 24); c.quadraticCurveTo(2, 28, 0, 29); c.quadraticCurveTo(-2, 28, -4, 24); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, 29); c.quadraticCurveTo(-1, 34, -6, 33); c.moveTo(0, 29); c.quadraticCurveTo(1, 34, 6, 33); c.stroke();
  });
  const hare = [bunny(false), bunny(true)];
  const put = (s, x, y, a = 0, k = 1) => { const w = s.width / 3 * k, h = s.height / 3 * k; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(s, -w / 2, -h / 2, w, h); g.restore(); };
  let t = 0, last = 0, running = false;
  function frame(now) {
    if (!on) { running = false; return; } requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt;
    const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(244,214,150,.07)'; g.fillRect(0, 0, W, H);
    // bunny: peeks in from the right edge for a few seconds, then hides again
    const c = t % 16, out = Math.max(0, Math.min(1, c - 2, 11 - c)), e = out * out * (3 - 2 * out), k = Math.min(1, H / 520);
    if (e > 0) put(hare[c % 3.4 > 3.25 ? 1 : 0], W + 62 * k - 74 * k * e, (window.G.stageH ? G.stageH() : H) * .47, -.32 + Math.sin(t * 1.6) * .04, k);
    // garland: the same swags as at Christmas, with leaves, flowers and hanging eggs
    const sw = Math.max(160, W / 6), yAt = x => 6 + 22 * Math.abs(Math.sin(x / sw * Math.PI));
    g.lineCap = 'round'; g.strokeStyle = '#6f8f5e'; g.lineWidth = 3.5; g.beginPath(); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, yAt(x)); g.stroke();
    for (let i = 0, x = 0; x <= W + 8; i++, x += 8) { g.fillStyle = i % 3 ? '#8fae78' : '#a9c48f'; oval(g, x, yAt(x) + (i % 2 ? 4 : -3), 7, 3.3, (i % 2 ? .7 : -.7) + Math.sin(i * 2.3) * .3); g.fill(); }
    for (let i = 0, x = sw / 8; x < W + sw / 4; i++, x += sw / 4) {
      const y = yAt(x), a = Math.sin(t * 1.3 + i * 1.7) * .1, len = i % 2 ? 9 : 16;
      g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = CREAM; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len + 2); g.stroke(); put(eggs[i % eggs.length], 0, len + 16, 0, .92); g.restore();
      put(flower[i % 3], x, y + 1, i);
    }
    // falling petals
    for (const f of petals) {
      f.y += f.v * dt; if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); }
      g.save(); g.translate(f.x * W + Math.sin(t * .8 + f.p) * 22, f.y * H); g.rotate(t * .5 + f.p); g.scale(1, .55 + .35 * Math.sin(t * 1.4 + f.p)); g.globalAlpha = .88; g.fillStyle = f.c; oval(g, 0, 0, f.r, f.r * .68); g.fill(); g.restore();
    }
  }
  const btn = document.getElementById('easterBtn');
  function apply() {
    cv.style.display = on ? 'block' : 'none'; document.body.classList.toggle('easter', on);
    btn.setAttribute('aria-pressed', on); btn.lastElementChild.textContent = on ? 'Ostern an' : 'Ostern aus';
    if (on && !running) { running = true; requestAnimationFrame(frame); }
  }
  window.G = window.G || {};
  G.easter = { get on() { return on; }, set(v) { on = !!v; localStorage.setItem(KEY, on ? '1' : '0'); if (on && G.xmas && G.xmas.on) G.xmas.set(false); apply(); } };
  btn.addEventListener('click', () => G.easter.set(!on));
  document.getElementById('xmasBtn').addEventListener('click', () => { if (on && G.xmas.on) G.easter.set(false); });       // runs after the handler in xmas.js
  if (on && G.xmas && G.xmas.on) on = false;
  apply();
})();
