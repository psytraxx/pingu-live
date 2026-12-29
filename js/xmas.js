// xmas.js — "Weihnachten" switch in the settings: the whole world is decorated (string lights, garland, baubles, red tint, falling snow, Santa hat on the penguin). Overlay only, works in every world.
(() => {
  const KEY = 'pingu-xmas'; let on = localStorage.getItem(KEY) === '1';
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;display:none';
  document.body.appendChild(cv); const g = cv.getContext('2d');
  const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3, v: .04 + Math.random() * .08, p: Math.random() * 6 }));
  const COL = ['#ff4d4d', '#ffd24d', '#4dd96a', '#4da6ff', '#ff7ad9'];
  let t = 0, last = 0;
  function frame(now) {
    if (!on) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt;
    const W = cv.width = innerWidth, H = cv.height = innerHeight; g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,40,40,.06)'; g.fillRect(0, 0, W, H);
    // garland: two sagging swags with pine needles, lights and baubles
    const sw = Math.max(160, W / 6);
    g.lineCap = 'round';
    g.strokeStyle = '#1f7a3a'; g.lineWidth = 9; g.beginPath();
    const yAt = x => 6 + 22 * Math.abs(Math.sin(x / sw * Math.PI));
    for (let x = 0; x <= W; x += 6) g.lineTo(x, yAt(x)); g.stroke();
    g.strokeStyle = '#2fae57'; g.lineWidth = 4; g.setLineDash([2, 7]); g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, yAt(x) + 3); g.stroke(); g.setLineDash([]);
    for (let i = 0, x = sw / 8; x < W; i++, x += sw / 4) {
      const y = yAt(x) + 8, c = COL[i % COL.length], on1 = Math.sin(t * 4 + i * 1.7) > -.3;
      g.fillStyle = 'rgba(40,40,40,.6)'; g.fillRect(x - 1, y - 8, 3, 8);
      g.save(); g.shadowColor = c; g.shadowBlur = on1 ? 16 : 0; g.fillStyle = on1 ? c : '#555'; g.beginPath(); g.ellipse(x, y + 5, 5, 8, 0, 0, 7); g.fill(); g.restore();
    }
    for (let k = 0; k * sw + sw / 2 < W + sw; k++) { const x = k * sw + sw / 2, y = yAt(x) + 12; g.fillStyle = k % 2 ? '#d62828' : '#f4c430'; g.beginPath(); g.arc(x, y + 14, 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - 4, y + 10, 3.5, 0, 7); g.fill(); g.fillStyle = '#c9a227'; g.fillRect(x - 3, y, 6, 5); }
    // corner stars
    for (const [x, y] of [[W - 28, H * .3], [26, H * .32]]) { g.save(); g.translate(x, y); g.rotate(Math.sin(t) * .1); g.fillStyle = '#ffe066'; g.shadowColor = '#ffe066'; g.shadowBlur = 14; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 7 : 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); }
    // snow
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (const f of flakes) { f.y += f.v * dt; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } g.beginPath(); g.arc(f.x * W + Math.sin(t + f.p) * 14, f.y * H, f.r, 0, 7); g.fill(); }
  }
  function apply() {
    cv.style.display = on ? 'block' : 'none'; document.body.classList.toggle('xmas', on);
    const b = document.getElementById('xmasBtn'); if (b) { b.setAttribute('aria-pressed', on); b.lastElementChild.textContent = on ? 'Weihnachten an' : 'Weihnachten aus'; }
    if (on) requestAnimationFrame(frame);
  }
  window.G = window.G || {}; G.xmas = { get on() { return on; }, set(v) { on = !!v; localStorage.setItem(KEY, on ? '1' : '0'); apply(); } };
  document.getElementById('xmasBtn').addEventListener('click', () => G.xmas.set(!on)); apply();
})();
