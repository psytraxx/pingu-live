// films.js — the four cinema films (two adventures in hall 1, two comedies in hall 2), drawn live on a 480 x 270 canvas.
// A film = { hall, name, kind, still, scenes }. A scene = { d: seconds, draw(g, t), say: [[from, to, text]], fx: [[at, sound]] }.
// The title card, the fades between scenes, the subtitles and the end card are added by the player at the bottom.
window.G = window.G || {};
(function (G) {
  const K = G.art.critters, P = G.art.PALETTE, INK = '#5a4636', TAU = Math.PI * 2, W = 480, H = 270;
  const S = Math.sin, abs = Math.abs;
  const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));            // 0 … 1 between two moments
  const ease = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
  const go = (t, a, b, from, to) => mix(from, to, ease(seg(t, a, b)));
  const FUR = ['#eef0ea', '#fafaf6', '#c4cdd1'], SEALC = ['#9aa7ae', '#c9d3d7', '#6c7b85'];

  // ---------- small helpers ----------
  const at = (g, x, y, rot, s, fn) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (s !== 1) Array.isArray(s) ? g.scale(s[0], s[1]) : g.scale(s, s); fn(); g.restore(); };
  const shape = (g, pts, col, lw = 1.2) => K.flat(g, q => { q.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) q.lineTo(pts[i], pts[i + 1]); q.closePath(); }, col, lw);
  const oval = (g, x, y, rx, ry, col, lw = 0, rot = 0) => K.flat(g, q => q.ellipse(x, y, rx, ry, rot, 0, TAU), col, lw);
  const box = (g, x, y, w, h, r, col, lw = 1.2) => K.flat(g, q => q.roundRect(x, y, w, h, r), col, lw);
  const fillV = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(-60, y0, W + 120, y1 - y0); };
  const glow = (g, x, y, r, rgb, a) => { if (r <= 0 || a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const shadow = (g, x, y, r) => oval(g, x, y, r, r * .16, 'rgba(60,84,104,.25)');
  const bebas = px => px + 'px "Bebas Neue", Impact, sans-serif', baloo = px => '800 ' + px + 'px "Baloo 2", sans-serif';
  const word = (g, text, x, y, px, col, rot = 0) => at(g, x, y, rot, 1, () => { g.font = bebas(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(31,42,46,.85)'; g.lineWidth = px * .16; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); });
  // speech bubble; (x, y) = where the tail points, the bubble sits above it and always stays in the picture
  const bubble = (g, text, x, y, u = 1, dx = 0) => {
    if (u <= 0) return; const lines = text.split('|');
    g.save(); g.font = bebas(21); const w = Math.max(...lines.map(l => g.measureText(l).width)) + 24, h = lines.length * 21 + 13, bx = Math.max(8, Math.min(W - w - 8, x - w / 2 + dx)) , by = y - h - 12;
    g.translate(x, y); g.scale(u, u); g.translate(-x, -y);
    shape(g, [x - 7, by + h - 2, x + 9, by + h - 2, x, y], P.cream); box(g, bx, by, w, h, 11, P.cream); shape(g, [x - 5, by + h - 3, x + 7, by + h - 3, x + 1, by + h + 3], P.cream, 0);
    g.fillStyle = P.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, bx + w / 2, by + 18 + i * 21)); g.restore();
  };
  const rnd = (i, k = 1) => { const v = S(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };      // the same scattered numbers in every frame
  const pop = (t, a, b = 1e9) => t < a || t > b ? 0 : Math.min(1, (t - a) / .16) * (1 + .12 * S(seg(t, a, a + .3) * Math.PI));

  // ---------- actors (origin = between the feet; face -1 = looks left) ----------
  // moods: normal, happy, shock, sad, smug, angry, sleep
  function eyes(g, pts, r, mood, look = 0) {
    pts.forEach(([x, y], i) => {
      const side = i ? 1 : -1; g.lineCap = 'round'; g.strokeStyle = P.eye; g.lineWidth = Math.max(1.3, r * .38);
      if (mood === 'happy') { g.beginPath(); g.arc(x, y + r * .4, r * .85, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); return; }
      if (mood === 'sleep') { K.eye(g, x, y, r, true); return; }
      if (mood === 'shock') { oval(g, x, y, r * 1.35, r * 1.6, '#f7f8f4', 1.1); oval(g, x + look, y, r * .5, r * .55, P.eye); return; }
      K.eye(g, x + look, y, r, false);
      if (mood === 'sad') { g.beginPath(); g.moveTo(x - r * side, y - r * 1.75); g.lineTo(x + r * side, y - r * 1.25); g.stroke(); }
      if (mood === 'angry') { g.beginPath(); g.moveTo(x - r * side * 1.1, y - r * .95); g.lineTo(x + r * side * 1.1, y - r * 1.75); g.stroke(); }
      if (mood === 'smug') { g.beginPath(); g.moveTo(x - r * 1.1, y - r * .55); g.lineTo(x + r * 1.1, y - r * .55); g.stroke(); }
    });
  }
  const flip = (g, x, y, a, len, cols) => at(g, x, y, a, 1, () => K.body(g, q => q.ellipse(0, len * .8, len * .4, len, 0, 0, TAU), cols, -len * .4, 0, len * .4, len * 1.8, 1.2));
  function penguin(g, x, y, o = {}) {
    const m = o.mood || 'normal', w = o.walk, arms = o.arms || 0, sway = w == null ? 0 : S(w) * .09, F = [P.flipper, P.backLight, P.flipper];
    at(g, x, y, 0, [(o.s || 1) * (o.face || 1), (o.s || 1) * (o.squash || 1)], () => {
      g.lineJoin = 'round'; if (o.rot) { g.translate(0, -30); g.rotate(o.rot); g.translate(0, 30); }
      const l = w == null ? 0 : S(w) * 5, r = -l;
      oval(g, -9 + l, -3 - Math.max(0, l) * .7, 9, 4, P.foot, 1.2); oval(g, 10 + r, -3 - Math.max(0, r) * .7, 9, 4, P.foot, 1.2);
      g.rotate(sway);
      const up = arms * 2.5 + (o.flap ? S(o.flap) * .3 : 0);
      if (!o.front) flip(g, 19, -40, -.35 - up, 14, F);
      const EGG = q => q.ellipse(0, -32, 22, 28, 0, 0, TAU);
      K.body(g, EGG, [P.back, P.backLight, P.back], -22, -60, 22, -20, 1.4);
      K.clip(g, EGG, () => { oval(g, -4, -44, 8.5, 9, P.belly); oval(g, 9, -44, 8, 9, P.belly); oval(g, 3, -23, 16.5, 18, P.belly); g.fillRect(-10, -44, 24, 14); });
      K.cheek(g, -10, -35, 3.2, 2.1); K.cheek(g, 16, -36, 2.8, 2);
      eyes(g, [[-4, -45], [9, -45]], 3.8, m, o.look || 0);
      if (o.open || m === 'shock' || m === 'happy') { const d = m === 'shock' ? 8 : 5 + (o.open || 0) * 2; K.flat(g, q => { q.moveTo(0, -36); q.quadraticCurveTo(8, -36 + d * 1.6, 15, -36); q.closePath(); }, '#8a3f3a', 1.1); }
      K.flat(g, q => { q.moveTo(-1, -37); q.quadraticCurveTo(7, -43, 17, -36); q.quadraticCurveTo(8, -32.5, -1, -35); q.closePath(); }, P.foot, 1.2);
      if (o.front) flip(g, 17, -36, -.9 - up, 13, F);
      flip(g, -19, -40, .35 + up, 14, F);
      if (o.scarf) { K.body(g, q => { q.moveTo(-19, -30); q.quadraticCurveTo(2, -20, 21, -30); q.lineTo(20, -23); q.quadraticCurveTo(2, -13, -19, -23); q.closePath(); }, [o.scarf, o.scarf, '#97473c'], -20, -30, 20, -15, 1.2); }
      if (o.hat) o.hat(g);
      if (o.cream) cream(g, 2, -40, 17, o.cream);
    });
  }
  function bear(g, x, y, o = {}) {
    const m = o.mood || 'normal', arms = o.arms || 0, lk = o.look || 0;
    at(g, x, y, 0, [(o.s || 1) * (o.face || 1), (o.s || 1) * (o.squash || 1)], () => {
      g.lineJoin = 'round'; if (o.rot) g.rotate(o.rot);
      oval(g, -20, -5, 15, 7, '#dfe3e0', 1.2); oval(g, 20, -5, 15, 7, '#dfe3e0', 1.2);
      K.body(g, q => q.ellipse(0, -40, 42, 37, 0, 0, TAU), FUR, -42, -76, 42, -4, 1.4);
      [-1, 1].forEach(s => { const a = o.oneArm && s < 0 ? 0 : arms; flip(g, 33 * s, -58, -s * (.35 + a * 2.2), 17, FUR); });
      g.save(); g.translate(0, -88 + (o.nod || 0));
      [-22, 22].forEach(a => { K.body(g, q => q.arc(a, -24, 10, 0, TAU), FUR, a - 10, -34, a + 10, -14, 1.4); oval(g, a, -23, 5, 5, '#dcc2bd'); });
      K.body(g, q => q.ellipse(0, 0, 33, 28, 0, 0, TAU), FUR, -32, -28, 32, 28, 1.4);
      oval(g, 1 + lk, 11, 14, 10, '#f4ead8', 1.2);
      const laugh = o.open || m === 'happy' || m === 'shock';
      if (laugh) K.flat(g, q => { q.moveTo(-7 + lk, 12); q.quadraticCurveTo(1 + lk, 26 + (o.open || 0) * 4, 9 + lk, 12); q.closePath(); }, '#8a3f3a', 1.2);
      else if (m === 'sad' || m === 'angry') { g.strokeStyle = P.eye; g.lineWidth = 1.5; g.beginPath(); g.arc(1 + lk, 20, 6, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
      else K.smile(g, 1 + lk, 12, 5, 1.4);
      if (o.tongue) K.flat(g, q => q.ellipse(1 + lk + S(o.tongue) * 11, 17 - abs(S(o.tongue)) * 9, 5, 7, S(o.tongue) * .9, 0, TAU), '#d98a86', 1.1);
      K.nose(g, 1 + lk, 5, 5.5, 4); eyes(g, [[-12, -6], [13, -6]], 5, m, lk * .7);
      K.cheek(g, -20, 8, 5, 3.4); K.cheek(g, 22, 8, 5, 3.4);
      if (o.hat) o.hat(g);
      if (o.face2) o.face2(g);
      g.restore();
      if (o.cream) cream(g, 6, -52, 26, o.cream);
    });
  }
  function seal(g, x, y, o = {}) {
    const m = o.mood || 'normal', F = o.cols || SEALC;
    at(g, x, y, 0, [(o.s || 1) * (o.face || 1), (o.s || 1) * (o.squash || 1)], () => {
      g.lineJoin = 'round'; if (o.rot) { g.translate(0, -22); g.rotate(o.rot); g.translate(0, 22); }
      const w = o.walk == null ? 0 : S(o.walk) * 4;
      K.body(g, q => { q.moveTo(-40, -14); q.quadraticCurveTo(-52, -34 + w, -64, -26 + w); q.quadraticCurveTo(-58, -18 + w, -62, -6 + w); q.quadraticCurveTo(-52, -2, -40, -8); q.closePath(); }, F, -62, -28, -40, -4, 1.3);
      const BD = q => { q.moveTo(-46, -12); q.bezierCurveTo(-34, -40, 4, -34, 14, -48 - w * .5); q.bezierCurveTo(24, -66 - w * .5, 58, -60 - w * .5, 58, -36); q.bezierCurveTo(58, -14, 44, 0, 20, 0); q.lineTo(-34, 0); q.bezierCurveTo(-44, 0, -48, -4, -46, -12); q.closePath(); };
      K.body(g, BD, F, -30, -50, 30, 4, 1.4);
      K.clip(g, BD, () => oval(g, 14, 0, 40, 13, 'rgba(255,255,255,.3)'));
      K.body(g, q => q.ellipse(12, -6, 7, 14, -1.1 + w * .06, 0, TAU), [F[2], F[0], F[2]], 0, -16, 24, 4, 1.2);
      oval(g, 49, -33, 9.5, 7, '#e4eaec', 1.2);
      if (o.open || m === 'happy' || m === 'shock') K.flat(g, q => { q.moveTo(43, -30); q.quadraticCurveTo(49, -18 + (o.open || 0) * 3, 55, -30); q.closePath(); }, '#8a3f3a', 1.1);
      K.nose(g, 51, -37, 3.6, 2.7); eyes(g, [[31, -45], [45, -46]], 4.2, m, o.look || 0); K.cheek(g, 32, -34, 3.6, 2.3);
      if (!o.plain) { g.strokeStyle = 'rgba(90,70,54,.55)'; g.lineWidth = .9; [[-3, -1], [0, 1]].forEach(([a, b]) => { g.beginPath(); g.moveTo(55, -33 + a * .6); g.lineTo(66, -34 + a + b); g.stroke(); }); }
      if (o.hat) o.hat(g);
      if (o.cream) cream(g, 30, -34, 18, o.cream);
    });
  }
  const chefHat = g => { box(g, -11, -70, 24, 13, 3, '#f4f5f0'); [[-9, -73, 8], [1, -78, 10], [11, -73, 8]].forEach(([x, y, r]) => oval(g, x, y, r, r, '#f4f5f0', 1.1)); g.fillStyle = '#f4f5f0'; g.fillRect(-9, -73, 20, 8); };
  const captainHat = g => { box(g, -15, -64, 32, 9, 3, '#2f3f55'); K.flat(g, q => { q.moveTo(-18, -63); q.quadraticCurveTo(-20, -78, 1, -77); q.quadraticCurveTo(24, -78, 19, -63); q.closePath(); }, P.cream, 1.2); oval(g, 1, -68, 4, 4, P.gold, 1); K.flat(g, q => { q.moveTo(-2, -56); q.quadraticCurveTo(16, -60, 24, -53); q.quadraticCurveTo(10, -52, -2, -54); q.closePath(); }, '#24303f', 1); };
  const partyHat = (x, y, col) => g => { shape(g, [x - 10, y, x + 10, y, x + 2, y - 24], col); oval(g, x + 2, y - 24, 4, 4, P.gold, 1); };
  // whipped cream splat
  const cream = (g, x, y, r, seed = 1) => { g.fillStyle = '#f6efe2'; g.strokeStyle = INK; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = r * (.86 + .09 * S(a * 7 + seed * 2.1) + .08 * S(a * 4 + seed)); g.lineTo(x + Math.cos(a) * k, y + S(a) * k * .85); } g.closePath(); g.fill(); g.stroke(); oval(g, x + r * .3, y - r * .2, r * .22, r * .16, '#e9b7b0'); oval(g, x - r * .35, y + r * .25, r * .16, r * .12, '#e9b7b0'); };
  const fish = (g, x, y, s, rot = 0, col = ['#7fa9b8', '#a9cbd3', '#557f92']) => at(g, x, y, rot, s, () => { K.body(g, q => { q.moveTo(-14, 0); q.lineTo(-26, -8); q.lineTo(-24, 8); q.closePath(); }, col, -26, -8, -14, 8, 1.2); K.body(g, q => { q.moveTo(-17, 0); q.bezierCurveTo(-8, -13, 14, -12, 20, 0); q.bezierCurveTo(14, 11, -8, 12, -17, 0); q.closePath(); }, col, -10, -11, 10, 11, 1.2); K.eye(g, 11, -3, 2.4, false); });
  function cake(g, x, y, s, rot = 0) {
    at(g, x, y, rot, s, () => {
      oval(g, 0, 0, 40, 5, '#dfe6e8', 1.2);
      [[34, 24, 0, '#e3aaa6'], [25, 20, -23, '#f1e8d3'], [16, 17, -42, '#e3aaa6']].forEach(([w, h, dy, c], i) => {
        K.body(g, q => q.roundRect(-w, dy - h, w * 2, h, 4), [c, c, i % 2 ? '#d3c4a2' : '#bb7d7a'], -w, 0, w, 0, 1.2);
        K.flat(g, q => { q.moveTo(-w, dy - h); q.lineTo(w, dy - h); q.lineTo(w, dy - h + 5); for (let k = 0; k < 5; k++) { const a = w - (k + .5) * w * .4, b = w - (k + 1) * w * .4; q.quadraticCurveTo(a, dy - h + 13, b, dy - h + 5); } q.closePath(); }, '#f6efe2', 1);
      });
      oval(g, 0, -64, 5.5, 5.5, '#b4413f', 1.1); g.strokeStyle = '#5f7a52'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, -69); g.quadraticCurveTo(3, -77, 8, -78); g.stroke();
    });
  }
  function star(g, x, y, r, o = {}) {                         // the little star with a face
    glow(g, x, y, r * 4.2, '255,226,150', .5 * (o.light == null ? 1 : o.light));
    at(g, x, y, o.rot || 0, 1, () => {
      K.flat(g, q => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .58 : r; q.lineTo(Math.cos(a) * k, S(a) * k); } q.closePath(); }, '#f2d387', 1.2);
      eyes(g, [[-r * .22, -r * .06], [r * .22, -r * .06]], r * .13, o.mood || 'normal'); g.strokeStyle = P.eye; g.lineWidth = 1.2; g.beginPath();
      if (o.mood === 'sad') g.arc(0, r * .38, r * .14, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(0, r * .14, r * .17, .12 * Math.PI, .88 * Math.PI); g.stroke();
      K.cheek(g, -r * .38, r * .12, r * .1, r * .07); K.cheek(g, r * .38, r * .12, r * .1, r * .07);
    });
  }
  const dizzy = (g, x, y, t) => { for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; word(g, '★', x + Math.cos(a) * 24, y + S(a) * 7, 13, '#f2d387'); } };
  const puff = (g, x, y, u, r = 26) => { if (u <= 0 || u >= 1) return; g.globalAlpha = 1 - u; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; oval(g, x + Math.cos(a) * r * u * 1.4, y + S(a) * r * u * .7, r * .4 * (1 - u * .4), r * .34 * (1 - u * .4), '#e8eff2'); } g.globalAlpha = 1; };

  // ---------- places ----------
  const ridge = (g, base, amp, step, col, off, seed) => { g.fillStyle = col; g.beginPath(); g.moveTo(-60, H); const o = ((off % step) + step) % step, n = Math.floor(off / step); for (let i = -1; i <= W / step + 3; i++) { const k = i + n, hgt = amp * (.45 + .55 * abs(S(k * 2.3 + seed) * S(k * 1.1 + seed * 2))); g.lineTo(i * step - o - step / 2, base - amp * .3); g.lineTo(i * step - o, base - Math.max(hgt, amp * .42)); } g.lineTo(W + 60, H); g.closePath(); g.fill(); };
  function night(g, t, off = 0, stars = 1) {
    fillV(g, 0, H, [[0, '#111b33'], [.7, '#33476b'], [1, '#5a7390']]);
    for (let i = 0; i < 46; i++) { const x = rnd(i) * W, y = rnd(i, 2) * 165; g.globalAlpha = stars * (.45 + .4 * S(t * 1.6 + i * 1.7)); oval(g, x, y, i % 7 ? 1 : 1.7, i % 7 ? 1 : 1.7, '#e9e4cf'); } g.globalAlpha = 1;
    ridge(g, 200, 90, 90, '#2b3d5a', off * .2, 1); ridge(g, 210, 60, 70, '#3b5170', off * .4, 4);
  }
  function day(g, off = 0) {
    fillV(g, 0, H, [[0, '#7fa2b8'], [.55, '#c9d9df'], [1, '#e6eceb']]); glow(g, 400, 40, 90, '255,240,205', .8);
    [[80, 50, 1], [250, 34, .7], [400, 72, .85]].forEach(([x, y, s]) => cloud(g, ((x - off * .1) % 580 + 580) % 580 - 50, y, s));
    ridge(g, 200, 104, 124, '#bccfd9', off * .2, 2); ridge(g, 206, 44, 88, '#aec4d1', off * .4, 5);
  }
  const cloud = (g, x, y, s, col = 'rgba(236,241,241,.9)') => { [[0, 0, 24, 13], [-20, 5, 16, 9], [21, 4, 18, 10]].forEach(([a, b, c, d]) => oval(g, x + a * s, y + b * s, c * s, d * s, col)); };
  const ground = (g, y, a = '#e6eef1', b = '#aebfcc') => { fillV(g, y, H, [[0, a], [1, b]]); };
  const flakes = (g, t, n, wind, a = .8) => { for (let i = 0; i < n; i++) { const v = 30 + (i % 5) * 16, x = (((i * 71.7 + t * wind * (.7 + (i % 3) * .3)) % 520) + 520) % 520 - 20, y = (i * 43.3 + t * v) % 290 - 10; oval(g, x, y, 1.4 + (i % 3) * .6, 1.4 + (i % 3) * .6, `rgba(233,240,243,${a})`); } };
  // one row of rolling waves, filled down to the bottom
  const waves = (g, y, amp, len, ph, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-60, H + 40); for (let x = -60; x <= W + 60; x += 8) g.lineTo(x, y + S(x / len + ph) * amp + S(x / len * 2.3 + ph * 1.6) * amp * .25); g.lineTo(W + 60, H + 40); g.closePath(); g.fill(); };
  function boat(g, x, y, rot, o = {}) {
    at(g, x, y, rot, o.s || 1, () => {
      K.body(g, q => q.rect(-3, -112, 6, 100), [P.wood, P.woodLit, P.woodShade], -3, 0, 3, 0, 1.2);
      const b = 10 + S((o.t || 0) * 3) * 4; K.flat(g, q => { q.moveTo(4, -108); q.quadraticCurveTo(48 + b, -76, 5, -36); q.closePath(); }, P.cream, 1.2); K.flat(g, q => { q.moveTo(7, -84); q.quadraticCurveTo(28 + b, -80, 27 + b * .7, -72); q.quadraticCurveTo(24 + b, -62, 7, -62); q.closePath(); }, P.houseRed, 0);
      shape(g, [-3, -112, -3, -100, -20, -106 + S((o.t || 0) * 6) * 2], P.houseRed);
      if (o.crew) o.crew();
      K.body(g, q => { q.moveTo(-62, -22); q.quadraticCurveTo(0, -8, 66, -26); q.quadraticCurveTo(54, 14, 26, 16); q.lineTo(-30, 16); q.quadraticCurveTo(-54, 12, -62, -22); q.closePath(); }, [P.wood, P.woodLit, P.woodShade], 0, -22, 0, 18, 1.3);
      g.strokeStyle = 'rgba(60,40,28,.4)'; g.lineWidth = 1.4; [-6, 3].forEach(d => { g.beginPath(); g.moveTo(-54, d - 4); g.quadraticCurveTo(0, d + 9, 57, d - 7); g.stroke(); });
    });
  }
  // the friendly giant octopus: head above the water
  const KR = ['#a8788c', '#c79bab', '#775066'];
  function octopus(g, x, y, s, mood, look = 0) {
    at(g, x, y, 0, s, () => {
      K.body(g, q => { q.moveTo(-52, 30); q.bezierCurveTo(-60, -20, -72, -92, 0, -94); q.bezierCurveTo(72, -92, 60, -20, 52, 30); q.closePath(); }, KR, -50, -90, 50, 20, 1.6);
      [[-34, -70, 6], [-20, -80, 4], [36, -64, 7], [24, -78, 4]].forEach(([a, b, r]) => oval(g, a, b, r, r * .8, 'rgba(119,80,102,.45)'));
      eyes(g, [[-20, -36], [20, -36]], 10, mood, look); K.cheek(g, -36, -18, 8, 5); K.cheek(g, 36, -18, 8, 5);
      g.strokeStyle = P.eye; g.lineWidth = 2; g.beginPath(); if (mood === 'sad' || mood === 'angry') g.arc(0, -2, 9, 1.2 * Math.PI, 1.8 * Math.PI); else g.arc(0, -18, 11, .15 * Math.PI, .85 * Math.PI); g.stroke();
    });
  }
  // a tentacle from (x, y) upwards; bend = how it curls
  function tentacle(g, x, y, len, bend, w = 15) {
    const pts = []; let px = x, py = y, a = -Math.PI / 2; for (let i = 0; i <= 18; i++) { pts.push([px, py, w * (1 - i / 21)]); a += bend / 18 * (1 + i / 9); px += Math.cos(a) * len / 18; py += S(a) * len / 18; }
    const line = (extra, col) => { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { g.lineWidth = pts[i][2] * 2 * .7 + extra; g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); } };
    line(2.4, INK); line(0, KR[0]); pts.forEach((p, i) => { if (i % 2 && i < 17) oval(g, p[0], p[1], p[2] * .28, p[2] * .28, '#dcb7c2'); });
    return pts[pts.length - 1];
  }
  function stall(g, x, y, inside, onTop) {                     // the fish stall: roof and posts, who stands inside, counter, fish on it
    K.body(g, q => { q.rect(x - 66, y - 142, 6, 142); q.rect(x + 60, y - 142, 6, 142); }, [P.wood, P.woodLit, P.woodShade], x - 66, 0, x + 66, 0, 1.2);
    inside();
    for (let i = 0; i < 6; i++) K.flat(g, q => { const a = x - 78 + i * 26; q.moveTo(a, y - 156); q.lineTo(a + 26, y - 156); q.lineTo(a + 26, y - 136); q.quadraticCurveTo(a + 13, y - 122, a, y - 136); q.closePath(); }, i % 2 ? P.cream : P.houseRed, 1.1);
    K.body(g, q => q.roundRect(x - 74, y - 46, 148, 46, 4), [P.wood, P.woodLit, P.woodShade], x - 74, 0, x + 74, 0, 1.3); box(g, x - 80, y - 52, 160, 9, 4, P.woodLit);
    box(g, x - 34, y - 36, 68, 26, 5, '#2f3a40'); g.fillStyle = P.cream; g.font = bebas(20); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FISCHE', x, y - 22);
    if (onTop) onTop();
  }
  const pile = (g, x, y) => { [[-46, -3], [-16, -3], [16, -3], [46, -3], [-31, -10], [31, -10]].forEach(([a, b], i) => fish(g, x + a, y + b, .62, i % 2 ? .12 : -.1, i % 3 === 1 ? ['#c98b7b', '#dcaea1', '#97594b'] : undefined)); };
  const moustache = (g, x, y, r = 0) => at(g, x, y, r, 1, () => K.flat(g, q => { q.moveTo(0, -2); q.bezierCurveTo(-8, -9, -18, -2, -22, -7); q.bezierCurveTo(-22, 6, -8, 8, 0, 3); q.bezierCurveTo(8, 8, 22, 6, 22, -7); q.bezierCurveTo(18, -2, 8, -9, 0, -2); q.closePath(); }, '#4b342a', 1));
  const bowler = g => { oval(g, 36, -57, 23, 5, '#3a3436', 1.1); K.flat(g, q => { q.moveTo(20, -58); q.quadraticCurveTo(20, -78, 37, -78); q.quadraticCurveTo(54, -78, 53, -58); q.closePath(); }, '#3a3436', 1.1); box(g, 20, -63, 33, 5, 1, P.houseRed, 0); };

  // =====================================================================================================
  // HALL 1 — adventures
  // =====================================================================================================
  const STAR = { hall: 1, name: 'Der kleine Stern', kind: 'Abenteuer', still: [4, 5], music: 'dream', scenes: [
    { d: 7, say: [[.6, 6.4, 'In einer kalten Nacht fällt ein Stern herab.']], fx: [[2.2, 'fall'], [4.3, 'twinkle']], draw(g, t) {
      night(g, t); ground(g, 200, '#8fa5ba', '#5f7a94');
      const u = seg(t, 2.2, 4.3), x = mix(80, 392, u), y = mix(10, 196, u * u);
      if (u > 0 && u < 1) { for (let i = 1; i < 16; i++) { const v = Math.max(0, u - i * .022); glow(g, mix(80, 392, v), mix(10, 196, v * v), 13 - i * .6, '255,226,150', .4 - i * .022); } star(g, x, y, 11, { rot: t * 6, mood: 'shock' }); }
      if (u >= 1) { glow(g, 392, 198, 60 + S(t * 4) * 6, '255,226,150', .55); puff(g, 392, 198, seg(t, 4.3, 5.2)); }
      oval(g, 392, 214, 60, 16, '#8fa5ba'); shadow(g, 130, 236, 24);
      penguin(g, 130, 236 - abs(S(seg(t, 4.3, 5) * Math.PI)) * 18, { s: 1.15, look: u > 0 ? 1.2 : 0, mood: t > 4.3 && t < 5.6 ? 'shock' : 'normal', arms: t > 4.3 ? .7 : 0, scarf: P.houseRed });
    } },
    { d: 9, say: [[.4, 4, 'Er ist klein, hell und ganz traurig.'], [4.3, 8.6, '«Keine Angst! Ich bringe dich nach Hause!»']], fx: [[1.8, 'pop'], [6.6, 'twinkle']], draw(g, t) {
      night(g, t); ground(g, 190, '#8fa5ba', '#5f7a94'); const hug = seg(t, 5.6, 6.6);
      const px = go(t, 0, 2.6, -40, 190), sx = mix(300, px + 34, ease(hug)), sy = mix(204, 192, ease(hug)) + S(t * 2) * 2;
      oval(g, 300, 218, 46, 12, '#7890a8'); shadow(g, px, 232, 26); penguin(g, px, 232, { s: 1.35, walk: t < 2.6 ? t * 11 : null, scarf: P.houseRed, front: hug > 0, arms: hug * .15, mood: hug >= 1 ? 'happy' : 'normal' });
      star(g, sx, sy, 24, { mood: t < 5.6 ? 'sad' : 'happy', light: .5 + hug * .5, rot: S(t * 2) * .08 });
      if (t < 5.4) { const k = (t * .8) % 1; oval(g, 292, 208 + k * 16, 2, 3, `rgba(160,205,225,${1 - k})`); }
    } },
    { d: 9, say: [[.4, 4.2, 'Der höchste Berg ist weit weg.'], [4.6, 8.6, 'Es stürmt, aber Pingu geht weiter.']], fx: [[.3, 'wind'], [4.4, 'wind']], draw(g, t) {
      night(g, t, t * 50, .3); g.fillStyle = 'rgba(120,144,168,.35)'; g.fillRect(0, 0, W, H);
      const slope = .24; at(g, 0, 262, -slope, 1, () => { K.flat(g, q => { q.moveTo(-60, 0); for (let i = 0; i < 16; i++) q.lineTo(-60 + i * 44, S((i + Math.floor(t * 1.2)) * 3) * 0); q.lineTo(640, 260); q.lineTo(-60, 260); q.closePath(); }, '#9db2c4', 1.2); for (let i = 0; i < 9; i++) { const x = ((i * 74 - t * 62) % 666 + 666) % 666 - 60; shape(g, [x, 0, x + 12, -13 - (i % 3) * 7, x + 27, 0], i % 2 ? '#7e97ad' : '#b9cad6', 1); } });
      const x = 225 + S(t * 1.3) * 10, y = 262 - Math.tan(slope) * x + 2;
      penguin(g, x, y, { s: 1.15, walk: t * 8, rot: .16, front: true, scarf: P.houseRed, mood: t > 4.6 && t < 6.2 ? 'sleep' : 'normal' }); star(g, x + 32, y - 34, 14, { mood: 'normal', rot: S(t * 3) * .1 });
      for (let i = 0; i < 9; i++) { const v = ((t * 1.3 + i * .37) % 1.6) / 1.6; g.strokeStyle = `rgba(225,235,240,${.35 * S(v * Math.PI)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(520 - v * 620, 30 + i * 26); g.quadraticCurveTo(480 - v * 620, 24 + i * 26, 430 - v * 620, 34 + i * 26); g.stroke(); }
      flakes(g, t, 90, -230);
    } },
    { d: 11, say: [[.3, 2.6, 'Knacks! Das Eis bricht!'], [5.2, 10.4, 'Zum Glück ist sein Freund da: der Wal!']], fx: [[1.4, 'crack'], [2.2, 'fall'], [3.7, 'splash'], [5.3, 'whale']], draw(g, t) {
      night(g, t, 40); const fall = seg(t, 2.1, 3.7), rise = ease(seg(t, 5.1, 7)), off = go(t, 8, 11, 0, 210);
      waves(g, 206, 4, 40, t * 1.6, '#3d6480');
      const shake = t > 1.2 && t < 2.2 ? S(t * 60) * 2 : 0;
      at(g, shake, 0, 0, 1, () => { shape(g, [-60, 150, 150, 150, 138, 172, 150, 196, 124, 270, -60, 270], '#b7ccd8'); shape(g, [330, 150, 540, 150, 540, 270, 352, 270, 340, 200, 346, 176], '#b7ccd8'); });
      const br = seg(t, 2, 3.6); [[150, 90, -.5], [240, 92, .6]].forEach(([x, w, r]) => at(g, x + w / 2 + (r > 0 ? 6 : -6) * br * 3, 150 + br * br * 130 + shake, r * br * 1.6, 1, () => shape(g, [-w / 2, 0, w / 2, 0, w / 2 - 8, 16, 0, 12, -w / 2 + 10, 17], '#cbdbe3')));
      if (t > 1.2 && t < 2.2) { g.strokeStyle = '#4c6a80'; g.lineWidth = 2; g.beginPath(); g.moveTo(240, 150); g.lineTo(234, 156); g.lineTo(243, 160); g.lineTo(238, 166); g.stroke(); word(g, 'KNACKS!', 240, 60, 40, P.cream, -.06); }
      const wx = 240 + off, wy = 280 - rise * 80;
      if (rise > 0) { K.body(g, q => { q.moveTo(wx - 104, wy + 20); q.bezierCurveTo(wx - 90, wy - 34, wx + 60, wy - 44, wx + 104, wy - 2); q.bezierCurveTo(wx + 122, wy + 26, wx + 90, wy + 60, wx, wy + 62); q.bezierCurveTo(wx - 70, wy + 60, wx - 110, wy + 50, wx - 104, wy + 20); q.closePath(); }, ['#56779a', '#7f9dba', '#3a5574'], wx - 60, wy - 40, wx + 40, wy + 60, 1.4); eyes(g, [[wx + 80, wy + 4]], 5.5, 'happy'); K.cheek(g, wx + 68, wy + 16, 6, 4);
        if (t > 6.6) for (let i = 0; i < 7; i++) { const v = (t * 1.4 + i / 7) % 1; oval(g, wx + 60 + (i - 3) * 6 * v, wy - 30 - S(v * Math.PI) * 44, 3.4 * (1 - v * .5), 3.4, `rgba(200,224,234,${1 - v})`); } }
      const px = t < 3.7 ? 240 : wx - 14, py = t < 2.1 ? 151 : t < 3.7 ? 151 + fall * fall * 110 : wy - 22;
      if (t < 3.7 || rise > .1) { penguin(g, px, py, { s: 1, scarf: P.houseRed, front: true, mood: t < 1.2 ? 'normal' : rise > .8 ? 'happy' : 'shock', arms: t > 2.1 && t < 7 ? .8 : 0, rot: t > 2.1 && t < 3.7 ? S(t * 14) * .25 : 0 }); star(g, px + 27, py - 30, 12, { mood: rise > .8 ? 'happy' : t > 1.2 ? 'shock' : 'normal' }); }
      if (t > 3.6 && t < 4.6) { const v = seg(t, 3.6, 4.6); for (let i = -4; i <= 4; i++) oval(g, 240 + i * 16 * v * 1.6, 206 - S(v * Math.PI) * (52 - abs(i) * 8), 5 * (1 - v * .5), 7 * (1 - v * .5), 'rgba(190,218,230,.9)'); }
      waves(g, 222, 5, 34, -t * 2, 'rgba(47,82,108,.92)');
    } },
    { d: 10, say: [[.4, 4, 'Endlich oben! Pingu holt tief Luft …'], [4.6, 9.4, '… und wirft den Stern in den Himmel.']], fx: [[4.3, 'rise'], [6.4, 'magic']], draw(g, t) {
      const sh = ease(seg(t, 5.6, 8)); night(g, t);
      for (let b = 0; b < 3; b++) { g.globalAlpha = sh * .42; const gr = g.createLinearGradient(0, 20, 0, 150); gr.addColorStop(0, ['rgba(127,190,170,0)', 'rgba(143,134,168,0)', 'rgba(127,176,196,0)'][b]); gr.addColorStop(.7, ['#7fbeaa', '#8f86a8', '#7fb0c4'][b]); gr.addColorStop(1, 'rgba(127,190,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-20, 0); for (let x = -20; x <= 500; x += 14) g.lineTo(x, 96 + b * 16 + S(x / 60 + t * .7 + b * 2) * 18); g.lineTo(500, 0); g.closePath(); g.fill(); } g.globalAlpha = 1;
      shape(g, [60, 290, 190, 196, 212, 190, 268, 190, 292, 198, 430, 290], '#c3d3dd'); shape(g, [60, 290, 190, 196, 212, 190, 226, 206, 190, 230, 160, 290], '#9db2c4', 0);
      const bend = seg(t, 3.2, 4.1), fly = seg(t, 4.2, 7.6), px = 238;
      const sx = px + 30 * (1 - seg(t, 1, 2)) + ease(fly) * 92, sy = mix(160 - seg(t, 1, 2) * 38 + bend * (1 - seg(t, 4.1, 4.25)) * 16, 48, ease(fly));
      penguin(g, px, 193 - S(seg(t, 4.1, 4.8) * Math.PI) * 14, { s: 1.15, scarf: P.houseRed, squash: 1 - bend * (1 - seg(t, 4.1, 4.25)) * .2, arms: t < 1 ? .1 : 1, front: t < 1.2, mood: t > 5 ? 'happy' : 'normal' });
      if (fly > 0) for (let i = 1; i < 12; i++) { const v = Math.max(0, fly - i * .03); glow(g, px + ease(v) * 92, mix(122, 48, ease(v)), 10 - i * .5, '255,226,150', .3); }
      star(g, sx, sy, 16 - fly * 2, { mood: 'happy', rot: fly * TAU * 2 }); if (sh > 0) glow(g, sx, sy, 120 * sh, '255,226,150', .35);
    } },
    { d: 8, say: [[.4, 7.4, 'Seitdem zwinkert er Pingu jede Nacht zu.']], fx: [[2.6, 'twinkle'], [5, 'twinkle']], draw(g, t) {
      night(g, t); ground(g, 206, '#8fa5ba', '#5f7a94'); const wink = (t > 2.6 && t < 3.2) || (t > 5 && t < 5.6);
      star(g, 330, 66, 22 + (wink ? 3 : 0), { mood: wink ? 'happy' : 'normal', rot: S(t) * .1 }); shadow(g, 150, 238, 28); shadow(g, 88, 240, 16);
      penguin(g, 150, 238, { s: 1.3, scarf: P.houseRed, arms: .75, flap: t * 7, mood: 'happy' }); penguin(g, 88, 240, { s: .7, mood: wink ? 'happy' : 'normal', look: 1 });
    } },
  ] };

  const CAPTAIN = { hall: 1, name: 'Kapitän Pingu', kind: 'Abenteuer', still: [2, 5], focus: 330, music: 'brave', scenes: [
    { d: 8, say: [[.5, 4.6, 'Kapitän Pingu hat eine alte Schatzkarte.'], [4.9, 7.5, 'Leinen los!']], fx: [[.6, 'gull'], [4.6, 'gull']], draw(g, t) {
      day(g, t * 40); waves(g, 196, 4, 40, t, '#7fa6b8'); const x = go(t, 0, 7, 120, 280), y = 218 + S(t * 1.8) * 5;
      [[0, 60], [.8, 84]].forEach(([d, h], i) => { const gx = 420 - ((t + d) * 34) % 520, w = S(t * 7 + i) * 7; g.strokeStyle = '#4a5a6a'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx - 13, h - w); g.quadraticCurveTo(gx - 5, h - 5, gx, h); g.quadraticCurveTo(gx + 5, h - 5, gx + 13, h - w); g.stroke(); });
      boat(g, x, y, S(t * 1.8 + 1) * .05, { t, s: 1.15, crew() { penguin(g, -32, -8, { s: 1, hat: captainHat, front: true, arms: .1, mood: t > 5 ? 'happy' : 'normal' }); at(g, -6, -36, .06, 1, () => { box(g, -15, -11, 32, 23, 2, '#e4cf9f'); g.strokeStyle = '#9a6a4a'; g.lineWidth = 1.4; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(-10, 6); g.quadraticCurveTo(0, -10, 9, -2); g.stroke(); g.setLineDash([]); word(g, 'X', 11, -2, 9, '#b4413f'); }); } });
      waves(g, 226, 6, 46, -t * 1.7, '#527a92'); waves(g, 246, 5, 38, t * 2.2, '#446a82');
    } },
    { d: 8, say: [[.4, 3.8, 'Plötzlich kommt ein wilder Sturm!'], [4.2, 7.6, '«Festhalten!», ruft der Kapitän.']], fx: [[.4, 'thunder'], [4.3, 'thunder']], draw(g, t) {
      fillV(g, 0, H, [[0, '#26344a'], [1, '#5d7488']]); const fl = Math.max(0, S(seg(t, .4, 1.6) * Math.PI), S(seg(t, 4.3, 5.5) * Math.PI)); g.fillStyle = `rgba(214,224,226,${fl * .3})`; g.fillRect(0, 0, W, H);
      if (fl > .3) { const bx = t < 3 ? 380 : 90; g.strokeStyle = `rgba(242,226,170,${fl})`; g.lineWidth = 4; g.beginPath(); g.moveTo(bx, 34); g.lineTo(bx - 16, 74); g.lineTo(bx + 4, 80); g.lineTo(bx - 18, 128); g.stroke(); }
      for (let i = 0; i < 7; i++) cloud(g, i * 84 - 10 + S(t + i) * 6, 22 + (i % 2) * 14, 1.7, i % 2 ? '#3d4e64' : '#46586e');
      waves(g, 180, 20, 62, t * 2, '#456b84'); const y = 206 + S(t * 2.3) * 24;
      boat(g, 240 + S(t) * 20, y, S(t * 2.3 + 1.2) * .3, { t: t * 3, s: 1.1, crew() { penguin(g, -28, -8, { s: 1, hat: captainHat, front: true, arms: .5, flap: t * 16, mood: 'shock' }); } });
      waves(g, 222, 22, 56, -t * 2.6, '#345870'); waves(g, 250, 14, 44, t * 3, '#284a62');
      g.strokeStyle = 'rgba(200,216,224,.4)'; g.lineWidth = 1.4; for (let i = 0; i < 60; i++) { const x = ((i * 59.3 - t * 260) % 540 + 540) % 540 - 20, yy = (i * 37.1 + t * 520) % 300 - 20; g.beginPath(); g.moveTo(x, yy); g.lineTo(x - 7, yy + 15); g.stroke(); }
    } },
    { d: 9, say: [[.4, 2.8, 'Dann ist es still. Viel zu still …'], [3.4, 8.4, 'EIN RIESENKRAKE!']], fx: [[2.8, 'whale'], [3.4, 'drum']], draw(g, t) {
      fillV(g, 0, H, [[0, '#5b7284'], [.7, '#9db0b8'], [1, '#7f98a4']]); const up = ease(seg(t, 2.4, 4.4)), sc = t > 3 ? 'shock' : 'normal', sway = S(t * 2) * .3;
      octopus(g, 330, 320 - up * 118, 1.15, 'angry', -4); waves(g, 206, 4, 44, t, '#5f8397');
      if (up > 0) [[238, -1.1], [424, 1.1], [462, .9]].forEach(([x, b], i) => tentacle(g, x, 330 - up * 100, 150, b + S(t * 2 + i) * .35, 16));
      boat(g, 110 + S(t * 40) * (t > 3 && t < 4 ? 1.5 : 0), 226 + S(t * 1.6) * 3, S(t * 1.6) * .04, { t, crew() { penguin(g, -30, -8, { s: 1.05, hat: captainHat, mood: sc, arms: t > 3 ? .9 : 0, flap: t > 3 ? t * 18 : 0, look: t < 3 ? S(t * 3) * 1.5 : 0 }); } });
      waves(g, 232, 5, 40, -t * 1.4, '#496e84'); if (t < 3.6) { g.fillStyle = `rgba(214,224,226,${.4 * (1 - up)})`; g.fillRect(0, 0, W, H); }
    } },
    { d: 10, say: [[.3, 2.3, 'Aber halt! Er ist gar nicht böse.'], [2.5, 4.6, 'Ihn zwickt ein Angelhaken!'], [4.8, 9.4, 'Pingu zieht … und zieht …']], fx: [[4.8, 'stretch'], [6.6, 'pop'], [7.4, 'magic']], draw(g, t) {
      fillV(g, 0, H, [[0, '#7f9fb0'], [.7, '#c9d9df'], [1, '#a9c0ca']]); const out = t > 6.6, pull = seg(t, 4.8, 6.6), fl = seg(t, 6.6, 7.4);
      octopus(g, 356, 206, 1.1, out ? 'happy' : 'sad', -4); waves(g, 206, 4, 44, t, '#6f93a8');
      const tip = tentacle(g, 268, 262, 138, -1.05 + (out ? S(t * 5) * .15 : S(t * 30) * pull * .02), 16);
      const px = 118 - pull * 16 - S(fl * Math.PI) * 10, hx = out ? mix(tip[0] - 8, 70, fl) : tip[0] - 6, hy = out ? tip[1] - S(fl * Math.PI) * 70 + fl * 90 : tip[1];
      boat(g, 110, 230, -pull * (out ? 0 : .06), { t, crew() { penguin(g, px - 128, -8 - (out ? abs(S(t * 6)) * 6 : 0), { s: 1.05, hat: captainHat, front: !out, arms: out ? .9 : .25, mood: out ? 'happy' : pull > 0 ? 'sleep' : 'normal', rot: out ? 0 : -pull * .4 }); } });
      if (!out && pull > 0) { g.strokeStyle = '#d9c9a2'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 18, 192); g.lineTo(hx, hy); g.stroke(); }
      if (fl < 1) at(g, hx, hy, fl * 9, 1.4, () => { g.strokeStyle = '#3a4a5a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 2); g.arc(-6, 2, 6, 0, Math.PI); g.stroke(); });
      if (!out) { g.strokeStyle = '#b4413f'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { const a = -2.6 + i * .5, r = 17 + S(t * 8) * 2; g.beginPath(); g.moveTo(tip[0] + Math.cos(a) * r, tip[1] + S(a) * r); g.lineTo(tip[0] + Math.cos(a) * (r + 8), tip[1] + S(a) * (r + 8)); g.stroke(); } }
      if (t > 6.6 && t < 8) word(g, 'PLOPP!', 196, 62, 46, '#f2d387', -.08); waves(g, 236, 5, 40, -t * 1.4, '#527a92');
    } },
    { d: 9, say: [[.4, 4.4, 'Zum Dank trägt er Pingu zur Schatzinsel.'], [4.9, 8.6, 'Hier muss es sein!']], fx: [[.4, 'magic'], [5.4, 'thud'], [6.3, 'thud'], [7.2, 'thud']], draw(g, t) {
      fillV(g, 0, H, [[0, '#7fb0c4'], [.7, '#dbe6df'], [1, '#e9dfc4']]); glow(g, 90, 50, 80, '255,240,205', .9); cloud(g, 200, 46, 1); waves(g, 190, 3, 40, t, '#7fb0c4');
      K.flat(g, q => { q.moveTo(236, 280); q.quadraticCurveTo(290, 176, 400, 180); q.quadraticCurveTo(500, 184, 560, 280); q.closePath(); }, P.sand, 1.2);
      at(g, 420, 190, 0, 1, () => { K.body(g, q => { q.moveTo(-7, 0); q.quadraticCurveTo(0, -60, 16, -108); q.lineTo(24, -104); q.quadraticCurveTo(10, -56, 9, 0); q.closePath(); }, [P.wood, P.woodLit, P.woodShade], -7, 0, 18, 0, 1.2); [-2.9, -2.2, -1, -.3, .35].forEach((a, i) => at(g, 20, -106, a + S(t * 1.5 + i) * .05, 1, () => K.flat(g, q => { q.moveTo(0, 0); q.quadraticCurveTo(28, -16, 56, 8); q.quadraticCurveTo(28, 2, 0, 5); q.closePath(); }, i % 2 ? P.kelp : '#5f9f7d', 1))); });
      const go1 = ease(seg(t, 0, 3.6)), ox = mix(-70, 160, go1), dig = t > 5;
      octopus(g, ox, 216, .72, 'happy', 3); if (t < 4.2) penguin(g, ox + 2, 154 + S(t * 3) * 2, { s: .9, hat: captainHat, arms: .8, flap: t * 6, mood: 'happy' });
      waves(g, 220, 4, 36, -t * 1.5, '#5f97ac'); K.flat(g, q => { q.moveTo(236, 290); q.quadraticCurveTo(300, 214, 400, 212); q.quadraticCurveTo(500, 212, 560, 290); q.closePath(); }, '#dfd3b0', 0);
      if (t >= 4.2) { const jump = seg(t, 4.2, 4.9), x = mix(ox, 330, jump), y = mix(154, 222, jump) - S(jump * Math.PI) * 46, k = dig ? S((t - 5) * 7) : 0; oval(g, 368, 226, 24, 7, P.sandShade); penguin(g, x, y, { s: 1, hat: captainHat, front: true, arms: dig ? .1 + k * .12 : .6, rot: dig ? .12 + k * .1 : 0 });
        if (dig) { at(g, x + 28, y - 18, .7 + k * .3, 1, () => { box(g, -2, -24, 4, 34, 1, P.woodLit); K.flat(g, q => q.roundRect(-7, 8, 14, 17, [2, 2, 8, 8]), '#8fa0ac', 1.1); }); for (let i = 0; i < 6; i++) { const v = (t * 1.1 + i / 6) % 1; oval(g, 368 + v * (30 + i * 6), 222 - S(v * Math.PI) * 38, 3.5, 3, P.sandShade); } } }
    } },
    { d: 9, say: [[.4, 4, 'Der Schatz glänzt und funkelt …'], [4.4, 8.6, '… und alle Freunde feiern ein grosses Fest!']], fx: [[1.2, 'magic'], [4.4, 'party']], draw(g, t) {
      const fest = ease(seg(t, 4, 4.6)); fillV(g, 0, H, [[0, '#46597c'], [.7, '#c99a86'], [1, '#e9c79a']]); waves(g, 176, 3, 40, t, '#5f7f98');
      if (fest > 0) octopus(g, 380, 226 - fest * 34, .85, 'happy', -4); ground(g, 206, '#dfcfa6', '#a99a74');
      const op = ease(seg(t, 1, 1.7)); glow(g, 240, 190, 120 * op + S(t * 4) * 4, '255,222,140', .7 * op);
      if (op > 0) { box(g, 197, 200 - op * 27, 86, 34, 3, '#4a3527'); [[-26, 0], [-9, -4], [9, -3], [26, 1], [0, 2]].forEach(([a, b], i) => oval(g, 240 + a, 200 + b, 10, 7, i % 2 ? '#e8b66d' : '#f0cf8a', 1.1)); shape(g, [252, 192, 262, 178, 272, 192, 262, 202], '#7fb0c4'); }
      K.body(g, q => q.roundRect(194, 200, 92, 42, 4), [P.wood, P.woodLit, P.woodShade], 194, 0, 286, 0, 1.3); at(g, 240, 200 - op * 26, 0, [1, 1 - op * .3], () => K.body(g, q => { q.moveTo(-48, 0); q.quadraticCurveTo(-48, -28, 0, -28); q.quadraticCurveTo(48, -28, 48, 0); q.closePath(); }, op > .5 ? [P.woodShade, P.wood, P.woodShade] : [P.wood, P.woodLit, P.woodShade], -48, 0, 48, 0, 1.3)); box(g, 232, 206, 16, 14, 3, P.gold);
      penguin(g, 134, 240 - (fest ? abs(S(t * 6)) * 12 : 0), { s: 1.25, hat: captainHat, mood: t > 1.2 ? 'happy' : 'normal', arms: t > 1.2 ? .8 : 0, flap: t * 6 });
      if (fest > 0) { seal(g, 60 - (1 - fest) * 140, 250, { s: .8, mood: 'happy', walk: t * 7, hat: partyHat(37, -58, P.houseBlue) }); penguin(g, 326 + (1 - fest) * 200, 250 - abs(S(t * 6 + 1)) * 10, { s: .8, face: -1, mood: 'happy', arms: .9, flap: t * 8 }); for (let i = 0; i < 40; i++) at(g, rnd(i) * W, (rnd(i, 2) * 290 + t * (45 + rnd(i, 3) * 40)) % 290 - 10, t * 3 + i, 1, () => { g.fillStyle = ['#e8b66d', '#b9705f', '#7fb0c4', '#8f9f7a', '#e49aa8'][i % 5]; g.fillRect(-3, -2, 6, 4); }); }
    } },
  ] };

  // =====================================================================================================
  // HALL 2 — comedies
  // =====================================================================================================
  const GY = 228;                                             // walking line of the comedies
  const THIEF = { hall: 2, name: 'Der Fischdieb', kind: 'Komödie', still: [1, 3.2], music: 'funny', scenes: [
    { d: 8, say: [[.4, 3.8, 'Bär verkauft die besten Fische der Welt.'], [4.2, 7.6, 'Robbe hat Hunger, aber kein Geld.']], fx: [[4.2, 'pop'], [5.8, 'growl']], draw(g, t) {
      day(g); ground(g, 200); shadow(g, 345, GY + 3, 88);
      stall(g, 345, GY, () => bear(g, 345, GY - 9, { mood: t < 4 ? 'happy' : 'normal', arms: t < 4 ? .35 + S(t * 5) * .08 : 0 }), () => pile(g, 345, GY - 54));
      const pk = ease(seg(t, 4, 4.7)); seal(g, 78 + pk * 24, GY + 4, { mood: t > 5.6 ? 'smug' : 'normal', look: 1.4 });
      K.flat(g, q => { q.moveTo(-10, 262); q.quadraticCurveTo(0, 160, 62, 158); q.quadraticCurveTo(122, 164, 130, 262); q.closePath(); }, '#eaf0f2', 1.2); if (t > 5.6) bubble(g, 'KNURR!', 130, 174 - 6, pop(t, 5.8, 7.6));
    } },
    { d: 11, say: [[.3, 3.4, 'Plan 1: der falsche Schnurrbart.'], [9.2, 10.8, 'Das war wohl nichts.']], fx: [[5.4, 'pop'], [6.4, 'fall'], [7.4, 'thud'], [8.2, 'slide']], draw(g, t) {
      day(g); ground(g, 200); shadow(g, 345, GY + 3, 88); const caught = t > 7.2, out = seg(t, 8.2, 9.2);
      stall(g, 345, GY, () => bear(g, 345, GY - 9, { look: -5, mood: t < 5.2 ? 'normal' : caught ? 'angry' : 'smug', arms: t > 8 && t < 8.5 ? .6 : 0 }), () => pile(g, 345, GY - 54));
      const x = go(t, .2, 2.6, -80, 176) - out * out * 330, m = caught ? 'shock' : t > 5.2 ? 'shock' : 'smug';
      seal(g, x, GY + 4, { mood: m, walk: t < 2.6 ? t * 10 : null, rot: -out * 1.2, hat: bowler }); const dr = seg(t, 6.2, 7.3), sw = t > 5.2 && t < 6.2 ? S(t * 30) * .1 : 0;
      if (out < .02) moustache(g, x + 50, GY - 25 + dr * dr * 26, sw + dr * .5); else if (t < 11) moustache(g, 226, GY + 1, .5);
      bubble(g, 'Guten Tag! Ich bin|Herr Schnurrbart.', 214, GY - 70, pop(t, 3, 5.2)); bubble(g, 'Aha …', 312, 96, pop(t, 5.4, 6.8)); if (t > 7.4 && t < 9) bubble(g, 'ROBBE!!!', 316, 96, pop(t, 7.4, 9));
    } },
    { d: 12, say: [[.3, 3.4, 'Plan 2: der unauffällige Schneemann.'], [10.4, 11.8, 'Oh.']], fx: [[2.2, 'step'], [4.6, 'step'], [7, 'sniff'], [8.6, 'sneeze']], draw(g, t) {
      day(g); ground(g, 200); shadow(g, 345, GY + 3, 88);
      // he slides closer whenever the bear looks away and freezes when the bear looks at him
      const mv = seg(t, 2, 3) * 70 + seg(t, 4.4, 5.4) * 74, x = 38 + mv, watch = (t > 3.1 && t < 4.3) || (t > 5.5 && t < 8.6) || t > 9.4, sn = seg(t, 6.8, 8.6), blow = seg(t, 8.6, 9.3);
      stall(g, 345, GY, () => bear(g, 345, GY - 9, { look: watch ? -6 : t > 8.6 ? -6 : 6, mood: t > 8.4 && t < 9.2 ? 'sleep' : t > 9.6 ? 'angry' : watch && t < 6.8 ? 'smug' : 'normal', open: t > 6.8 && t < 9 ? 1 + sn : 0, nod: t < 8.6 ? -sn * 9 : t < 9.1 ? 9 : 0 }), () => pile(g, 345, GY - 54));
      const w = mv && ((t > 2 && t < 3) || (t > 4.4 && t < 5.4)) ? S(t * 20) * .04 : 0;
      if (blow > 0) seal(g, x + 6, GY + 4, { mood: t > 10.6 ? 'happy' : 'shock' });
      if (blow <= 0) at(g, x, GY + 6, w, 1, () => { oval(g, 0, -30, 34, 31, '#eef2f3', 1.3); oval(g, 0, -78, 24, 23, '#eef2f3', 1.3); eyes(g, [[-3, -82], [12, -82]], 4, t > 5.8 && t < 8.6 && S(t * 9) > 0 ? 'shock' : 'normal', watch ? 0 : 1.4); shape(g, [5, -76, 34, -71, 5, -69], '#d98a4a'); [-44, -30, -17].forEach(y => oval(g, 6, y, 3, 3, '#3a4a5a')); box(g, -18, -106, 34, 8, 2, '#3a3436'); box(g, -11, -128, 21, 24, 2, '#3a3436'); });
      else if (blow < 1) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i % 5) * 7; oval(g, x + Math.cos(a) * r - blow * (120 + i * 9), GY - 50 + S(a) * r * 1.4 - S(blow * Math.PI) * 26, 9 - (i % 4), 8 - (i % 4), '#eef2f3', 1); }
      if (t > 8.5 && t < 9.8) word(g, 'HATSCHI!', 210, 62, 54, P.cream, -.06); if (t > 7 && t < 8.5) bubble(g, 'Ha … haa …', 312, 92, pop(t, 7, 8.5)); if (t > 10.4) bubble(g, 'Hallo Bär …', x + 50, GY - 62, pop(t, 10.4));
    } },
    { d: 13, say: [[.3, 3.6, 'Plan 3: Robbe spielt selber Fisch.']], fx: [[4, 'step'], [6.4, 'ding'], [10, 'scream'], [8.6, 'pop']], draw(g, t) {
      day(g); ground(g, 200); shadow(g, 345, GY + 3, 88); const lift = seg(t, 8.8, 9.8), away = seg(t, 9.8, 13), px = go(t, 3.4, 5.4, -40, 214) - away * 260, lx = mix(345, px - 8, ease(lift)), ly = mix(GY - 53, GY - 70, ease(lift)) - S(lift * Math.PI) * 18;
      const big = () => { at(g, lx, ly, lift >= 1 ? S(t * 12) * .05 : 0, .82, () => { seal(g, 0, 0, { plain: true, cols: ['#7fa9b8', '#a9cbd3', '#557f92'], mood: lift > 0 ? 'shock' : t > 6.4 ? 'sad' : t > 1.6 && t < 3 ? 'smug' : 'normal', look: t > 3.4 && lift <= 0 ? -1.6 : 0 }); shape(g, [-34, -20, -14, -52, 6, -34], '#557f92'); g.strokeStyle = 'rgba(60,90,106,.6)'; g.lineWidth = 1.3; [-24, -10, 4].forEach(a => { g.beginPath(); g.arc(a, -14, 7, -.9, .9); g.stroke(); }); }); };
      stall(g, 345, GY, () => bear(g, 345, GY - 9, { look: lift > 0 ? -5 : 0, mood: t > 8.4 ? 'happy' : 'normal', open: t > 8.4 ? .5 : 0 }), () => { if (lift <= 0) big(); });
      penguin(g, px, GY + 4, { s: 1.1, walk: t < 5.4 || away > 0 ? t * 12 : null, face: away > 0 ? -1 : 1, arms: lift > .4 ? 1 : 0, mood: t > 8.4 ? 'happy' : 'normal' }); if (lift > 0) big();
      bubble(g, 'Den grossen da, bitte!', 226, GY - 66, pop(t, 5.8, 8.2)); bubble(g, 'Gute Wahl!', 318, 94, pop(t, 8.4, 9.9)); if (t > 10) word(g, 'HIIILFE!', Math.max(80, lx), 70, 34, P.cream, -.05);
    } },
    { d: 10, say: [[.3, 3, 'Zu Hause bei Pingu …'], [7.4, 9.6, 'Beide sind gleich erschrocken.']], fx: [[1.2, 'sizzle'], [3.4, 'ding'], [4.8, 'scream']], draw(g, t) {
      fillV(g, 0, H, [[0, '#4a7aa6'], [1, '#a9cde6']]); g.strokeStyle = 'rgba(60,100,140,.3)'; g.lineWidth = 1.6; for (let r = 0; r < 6; r++) { g.beginPath(); g.moveTo(0, r * 36); g.lineTo(W, r * 36); g.stroke(); for (let c = 0; c < 8; c++) { g.beginPath(); g.moveTo(c * 70 + (r % 2) * 35, r * 36); g.lineTo(c * 70 + (r % 2) * 35, r * 36 + 36); g.stroke(); } } ground(g, 210, '#b4d0e4', '#86a9c4');
      const aa = t > 4.8 && t < 7.2, sh = aa ? S(t * 60) * 2.5 : 0; glow(g, 240, 40, 120, '255,222,160', .5); box(g, 236, 0, 3, 24, 0, '#3a4a5a', 0); K.flat(g, q => { q.moveTo(220, 40); q.quadraticCurveTo(238, 8, 256, 40); q.closePath(); }, P.gold, 1.2);
      penguin(g, 108 + sh, GY + 12 - (aa ? abs(S(t * 14)) * 14 : 0), { s: 1.3, hat: chefHat, mood: aa ? 'shock' : t > 7.2 ? 'sad' : 'happy', arms: aa ? 1 : .15, front: !aa, flap: aa ? t * 30 : 0 });
      if (!aa && t < 4.8) { box(g, 143, 172, 4, 42, 1, '#8fa0ac', 1); [139, 144, 149].forEach(x => box(g, x, 158, 2.4, 16, 1, '#8fa0ac', .7)); }
      K.body(g, q => { q.rect(206, 214, 10, 40); q.rect(424, 214, 10, 40); }, [P.wood, P.woodLit, P.woodShade], 200, 0, 440, 0, 1.2);
      seal(g, 306 - sh, (aa ? 196 - abs(S(t * 14 + 1)) * 22 : 202), { s: 1.05, face: -1, plain: true, cols: ['#7fa9b8', '#a9cbd3', '#557f92'], mood: aa ? 'shock' : t > 7.2 ? 'sad' : t > 3.4 ? 'shock' : 'sleep' });
      oval(g, 318, 204, 82, 9, '#eef2f3', 1.2); [[250, 201], [386, 200]].forEach(([x, y]) => { oval(g, x, y, 7, 6, '#7fa56b', 1); oval(g, x + 11, y + 2, 6, 5, '#d98a4a', 1); }); box(g, 192, 210, 254, 11, 4, P.woodLit);
      if (t < 3.2) bubble(g, 'Mmh! Mit Zitrone?', 126, 150, pop(t, 1.6, 3.6)); if (aa) { word(g, 'AAAH!', 118, 64, 46, P.cream, -.08); word(g, 'AAAH!', 342, 90, 46, P.cream, .08); }
    } },
    { d: 14, say: [[.3, 3.6, 'Bär lacht so fest, dass der Stand wackelt.'], [10.2, 13.6, 'Und das war der ganze Trick.']], fx: [[.4, 'laugh'], [6.6, 'pop'], [8.6, 'magic'], [11.4, 'drum']], draw(g, t) {
      day(g); ground(g, 200); shadow(g, 345, GY + 3, 88); const lol = t < 4, given = t > 6.6;
      at(g, lol ? S(t * 34) * 1.6 : 0, 0, 0, 1, () => stall(g, 345, GY, () => bear(g, 345, GY - 9, { look: lol ? 0 : -5, mood: 'happy', open: lol ? 1 + S(t * 16) * .5 : 0, nod: lol ? S(t * 16) * 3 : 0, arms: given ? .15 : 0 }), () => pile(g, 345, GY - 54)));
      if (lol) { word(g, 'HA', 250 + S(t * 9) * 4, 62, 34, P.cream, -.2); word(g, 'HA', 440, 50 + S(t * 9) * 4, 30, P.cream, .2); word(g, 'HA', 226, 108, 26, P.cream, .1); }
      seal(g, 150, GY + 4, { mood: given ? 'happy' : 'sad', walk: given ? t * 8 : null }); penguin(g, 50, GY + 4, { s: 1.05, mood: lol ? 'sad' : 'happy' });
      const f = seg(t, 6.4, 7.2); if (f > 0) fish(g, mix(300, 212, f), mix(GY - 58, GY - 26, f) - S(f * Math.PI) * 40, 1, .1); bubble(g, 'Frag doch einfach!|Für Freunde gratis.', 312, 94, pop(t, 4.2, 9)); bubble(g, 'Echt?!', 196, GY - 66, pop(t, 7.6, 10));
      // last joke: the fish on top of the pile was wearing a disguise too and walks off
      const leg = seg(t, 11, 13.8), fx = 345 - leg * 390, fy = GY - 86 + Math.min(1, leg * 5) * 78; if (t > 10.4) { at(g, fx, fy - 8 - abs(S(t * 13)) * 4, 0, [-1, 1], () => { fish(g, 0, 0, 1, 0, ['#c9a35b', '#e2c58a', '#96773c']); at(g, 18, 3, 0, .7, () => moustache(g, 0, 0)); }); g.strokeStyle = P.foot; g.lineWidth = 3; [-5, 5].forEach((d, i) => { g.beginPath(); g.moveTo(fx + d, fy + 1); g.lineTo(fx + d + S(t * 16 + i * 3) * 6, fy + 14); g.stroke(); }); }
    } },
  ] };

  const CAKE = { hall: 2, name: 'Die Riesentorte', kind: 'Komödie', still: [4, 5.4], music: 'funny', scenes: [
    { d: 9, say: [[.4, 2.6, 'Heute hat Bär Geburtstag.'], [2.8, 4.8, 'Pingu bringt die Torte.'], [5, 8.6, 'Ganz … ganz … vorsichtig.']], fx: [[1, 'step'], [5.2, 'stretch']], draw(g, t) {
      day(g, t * 26); ground(g, 200); const x = 210, tip = S(t * 2.2) * (.05 + seg(t, 4, 8) * .17);
      for (let i = 0; i < 6; i++) { const k = ((i * 110 - t * 60) % 660 + 660) % 660 - 80; oval(g, k, 246 + (i % 2) * 10, 26, 4, 'rgba(110,146,168,.3)'); }
      shadow(g, x, GY + 5, 38); penguin(g, x - tip * 90, GY + 4, { s: 1.3, hat: chefHat, walk: t * 7, arms: 1, mood: t > 5 && abs(tip) > .15 ? 'shock' : 'normal', look: -tip * 8 }); cake(g, x - tip * 40, GY - 98, 1.25, tip);
    } },
    { d: 11, say: [[.3, 2.8, 'Vorsicht, eine Bananenschale!'], [8.4, 10.6, 'Der Schneeball war nicht im Plan.']], fx: [[3.4, 'ding'], [6.7, 'slide'], [7, 'fall']], draw(g, t) {
      day(g, 100); ground(g, 200); const x = t < 2.4 ? go(t, 0, 2.4, 20, 122) : t < 4 ? go(t, 2.6, 3.6, 122, 252) : go(t, 5.6, 6.7, 252, 330), hop = S(seg(t, 2.6, 3.6) * Math.PI) * 26, slip = seg(t, 6.7, 7.5), mv = t < 2.4 || (t > 5.6 && t < 6.7);
      at(g, 186, GY + 4, 0, 1, () => { [[-1, -20], [0, -2], [1, 18]].forEach(([r, a]) => K.flat(g, q => { q.moveTo(0, -11); q.quadraticCurveTo(a, -10, a * 1.2, 2); q.quadraticCurveTo(a * .5, -3, 0, -3); q.closePath(); }, '#e2c25f', 1.1)); });
      oval(g, 348, GY + 1, 8, 8, '#f4f6f5', 1.2);
      penguin(g, x + slip * 24, GY + 4 - hop - S(slip * Math.PI) * 40, { s: 1.2, hat: chefHat, walk: mv ? t * 10 : null, arms: 1, rot: -slip * 1.5, mood: slip > 0 ? 'shock' : t > 3.7 && t < 5.6 ? 'smug' : 'normal' });
      const up = seg(t, 6.75, 8.2); if (up < 1) cake(g, x + up * 30, GY - 88 - hop - up * up * 260 - up * 60, 1.15, up * 5); bubble(g, 'Ha! Nicht mit mir!', x + 36, 192, pop(t, 3.9, 5.7), 52);
      if (t > 8) dizzy(g, x - 12, GY - 48, t);
    } },
    { d: 9, say: [[.3, 3.6, 'So hoch flog noch nie eine Torte!'], [5, 8.6, 'Sogar der Mond schaut zu.']], fx: [[.2, 'rise'], [2.4, 'gull'], [5.4, 'ding'], [7, 'fall']], draw(g, t) {
      const h = seg(t, 0, 5), n = ease(h); fillV(g, 0, H, [[0, `rgb(${mix(110, 17, n)},${mix(150, 27, n)},${mix(180, 51, n)})`], [1, `rgb(${mix(201, 51, n)},${mix(217, 71, n)},${mix(223, 107, n)})`]]);
      if (n > .4) for (let i = 0; i < 40; i++) oval(g, rnd(i) * W, rnd(i, 2) * H, 1.2, 1.2, `rgba(233,228,207,${(n - .4) * 1.2})`);
      for (let i = 0; i < 6; i++) { const y = i * 90 - 460 + h * 760; cloud(g, 50 + (i * 137) % 400, y, 1.2 + (i % 2) * .5); }
      const gy = -70 + t * 88; at(g, 372, gy, 0, 1.25, () => { oval(g, 0, 0, 25, 14, '#eef0ea', 1.2); oval(g, -23, -13, 11, 10, '#eef0ea', 1.2); shape(g, [-33, -14, -46, -10, -33, -8], P.foot); eyes(g, [[-27, -15], [-19, -15]], 2.8, 'shock'); K.flat(g, q => { q.moveTo(-6, -4); q.quadraticCurveTo(12, -34 + S(t * 14) * 22, 26, -6); q.closePath(); }, '#a9b8c2', 1.2); }); bubble(g, 'Eine Torte?!', 356, gy - 36, pop(t, 1.6, 4));
      const my = mix(-120, 118, ease(seg(t, 3.6, 5.2))); glow(g, 108, my, 100, '233,228,207', .35); oval(g, 108, my, 48, 48, '#dcdccf', 1.2); [[84, my - 22, 8], [138, my + 20, 10], [126, my - 30, 5]].forEach(([a, b, r]) => oval(g, a, b, r, r * .8, '#b9bdb8')); eyes(g, [[98, my - 2], [124, my - 2]], 6, t > 7 ? 'shock' : 'normal', 2.4); g.strokeStyle = P.eye; g.lineWidth = 2; g.beginPath(); g.arc(112, my + 12, 8, .15 * Math.PI, .85 * Math.PI); g.stroke(); bubble(g, 'Mmh, Kirsche!', 128, my - 40, pop(t, 5.6, 7));
      const top = seg(t, 5, 7), dn = seg(t, 7, 8.6); at(g, 262, 140 - S(top * Math.PI) * 14 + dn * dn * 260, t < 5 ? t / 5 * TAU * 2 : dn * 2, 1, () => cake(g, 0, 46, 1.4));
    } },
    { d: 14, say: [[.3, 3.2, 'Links! Nein, rechts! Nein, links!'], [5.2, 7.4, 'Gefangen!'], [11.6, 13.6, '…']], fx: [[.3, 'step'], [4.7, 'pop'], [5, 'ding'], [9, 'fall'], [9.7, 'splat']], draw(g, t) {
      day(g, 220); ground(g, 200); const c = t < 4.7, k = t < 4.4 ? 150 + S(t * 3.4) * 78 : 150, tr = seg(t, 8.8, 9.7), px = c ? k : go(t, 7, 8.8, 150, 226);
      K.flat(g, q => { q.moveTo(330, GY + 4); q.lineTo(330, 92); q.quadraticCurveTo(410, 16, 500, 92); q.lineTo(500, GY + 4); q.closePath(); }, '#dbe6ec', 1.3); K.flat(g, q => { q.moveTo(362, GY + 4); q.lineTo(362, 128); q.quadraticCurveTo(405, 82, 448, 128); q.lineTo(448, GY + 4); q.closePath(); }, '#5c4636', 1.3);
      [0, 1, 2, 3, 4].forEach(i => { const x = 336 + i * 34; shape(g, [x, 62 + abs(i - 2) * 4, x + 22, 62 + abs(i - 2) * 4, x + 11, 84 + abs(i - 2) * 4], ['#b9705f', '#e8b66d', '#6f93a8', '#8f9f7a', '#e49aa8'][i]); });
      const hit = t > 9.7, lick = t > 12.4; bear(g, 406, GY + 4, { mood: hit ? 'normal' : t > 7.6 ? 'happy' : 'normal', look: -4, hat: partyHat(0, -24, P.houseBlue), arms: !hit && t > 7.6 ? .5 : 0, face2: hit ? q => { cream(q, 0, 2, 31, 3); eyes(q, [[-12, -6], [13, -6]], 5, S(t * 2.1) > .93 ? 'sleep' : 'normal', -2); oval(q, 2, -26 + 0, 5.5, 5.5, '#b4413f', 1.1); } : null });
      const sh = seg(t, 0, 4.7); if (c) oval(g, 150, GY + 5, 12 + sh * 30, 3 + sh * 4, `rgba(60,84,104,${.1 + sh * .25})`);
      penguin(g, px + tr * 26, GY + 4, { s: 1.15, hat: chefHat, face: c && Math.cos(t * 3.4) < 0 && t < 4.4 ? -1 : 1, walk: (c && t < 4.4) || (t > 7 && t < 8.8) ? t * 14 : null, arms: tr > 0 ? .5 : 1, rot: tr * 1.45, squash: 1 - S(seg(t, 4.7, 5.1) * Math.PI) * .28, mood: hit ? 'shock' : tr > 0 ? 'shock' : c ? 'shock' : t < 7 ? 'happy' : 'normal' });
      if (c) cake(g, 150, mix(-60, GY - 82, seg(t, 3.7, 4.7) ** 2), 1.1, 0); else if (t < 9.7) cake(g, tr > 0 ? mix(226, 392, tr) : px, tr > 0 ? mix(GY - 82, 162, tr) - S(tr * Math.PI) * 26 : GY - 82, 1.1, tr * 1.5);
      if (hit) { const s = seg(t, 9.7, 10.3); if (s < 1) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; oval(g, 404 + Math.cos(a) * s * 90, 140 + S(a) * s * 60, 6 * (1 - s), 5 * (1 - s), '#f6efe2', 1); } if (t < 10.9) word(g, 'PLATSCH!', 226, 60, 52, '#f2d387', -.07); }
      bubble(g, 'Alles Gute, Bär!', px + 36, 192, pop(t, 7.3, 8.8), 46); if (lick) bubble(g, 'Oh, oh …', px + 60, GY - 46, pop(t, 12));
    } },
    { d: 13, say: [[7, 12.6, 'TORTENSCHLACHT!']], fx: [[.8, 'slurp'], [3, 'ding'], [6, 'splat'], [7, 'party'], [8, 'splat'], [9, 'splat'], [10, 'splat'], [11, 'splat']], draw(g, t) {
      if (t < 5.6) {                                            // close-up: he tastes it
        fillV(g, 0, H, [[0, '#6b5140'], [1, '#8a6b52']]); glow(g, 240, 120, 190, '255,226,170', .4); const yum = t > 3;
        bear(g, 240, 380 + (yum ? S(t * 10) * 3 : 0), { s: 2.4, mood: yum ? 'happy' : 'normal', hat: partyHat(0, -24, P.houseBlue), face2: q => { if (!yum) cream(q, 0, 4, 30 - seg(t, 1, 3) * 8, 3); else { cream(q, -20, -14, 9, 2); cream(q, 22, 12, 8, 4); } if (!yum) { eyes(q, [[-12, -6], [13, -6]], 5, 'normal', t > 1 ? S(t * 5) * 2 : 0); if (t > .8) K.flat(q, k => k.ellipse(1 + S(t * 6) * 13, 15 - abs(S(t * 6)) * 5, 5, 8, S(t * 6), 0, TAU), '#d98a86', 1.1); K.nose(q, 1, 5, 5.5, 4); } } });
        if (yum) word(g, 'LECKER!', 240, 46, 60, '#f2d387', S(t * 6) * .04); return; }
      day(g, 220); ground(g, 200); const a = t * 5;
      bear(g, 396, GY + 6, { mood: 'happy', open: .6, arms: .5 + S(a) * .5, look: -4, cream: 2, hat: partyHat(0, -24, P.houseBlue) }); seal(g, 96, GY + 8, { s: 1.05, mood: 'happy', walk: a, cream: t > 8 ? 3 : 0, hat: partyHat(37, -58, P.houseRed) }); penguin(g, 244, GY + 6 - abs(S(a * 1.3)) * 12, { s: 1.2, hat: chefHat, mood: t > 9 && t < 9.7 ? 'shock' : 'happy', arms: .6 + S(a + 2) * .4, cream: t > 9 ? 5 : 0, face: S(t * 1.6) > 0 ? 1 : -1 });
      const paths = [[390, 130, 100, 180, 70], [110, 170, 390, 140, 90], [250, 150, 400, 170, 50], [390, 130, 250, 180, 60], [250, 150, 90, 180, 60]]; paths.forEach(([x0, y0, x1, y1, h], i) => { const u = (t * .95 + i * .29) % 1.4; if (u < 1) { const x = mix(x0, x1, u), y = mix(y0, y1, u) - S(u * Math.PI) * h; at(g, x, y, u * 9, 1, () => { shape(g, [-13, 8, 13, 8, 0, -14], '#e3aaa6'); cream(g, 0, 7, 8, i); }); } });
      [[6, 90, 80, 44], [8, 376, 70, 40], [9, 230, 60, 34], [10, 442, 170, 46], [11, 44, 176, 48]].forEach(([s, x, y, r], i) => { if (t > s) cream(g, x, y + Math.max(0, t - s - .6) * 4, r * Math.min(1, (t - s) / .1), i + 1); });      // pieces that hit the camera
    } },
    { d: 10, say: [], fx: [[1.2, 'pop'], [4.6, 'pop'], [7.4, 'drum']], draw(g, t) {
      day(g, 220); ground(g, 200); [[60, 236, 22], [180, 252, 16], [320, 248, 26], [440, 240, 20]].forEach(([x, y, r], i) => at(g, x, y, 0, [1, .35], () => cream(g, 0, 0, r, i)));
      bear(g, 372, GY + 6, { mood: t > 4.4 ? 'happy' : 'normal', open: t > 7.4 ? .8 : 0, look: -4, cream: 2, hat: partyHat(0, -24, P.houseBlue), arms: t > 4.4 && t < 7 ? .5 : 0, face2: q => cream(q, -18, -16, 9, 3) }); seal(g, 82, GY + 8, { mood: 'happy', cream: 3, hat: partyHat(37, -58, P.houseRed) });
      penguin(g, 222, GY + 6, { s: 1.25, hat: chefHat, cream: 5, mood: t > 7 ? 'shock' : t > 4.4 ? 'normal' : 'smug' }); bubble(g, 'Nächstes Jahr|gibt es Suppe.', 236, 134, pop(t, 1.2, 4.4)); bubble(g, 'Juhu! Eine|Suppenschlacht!', 356, 92, pop(t, 4.6, 9.8));
    } },
  ] };

  // ---------- the player: title card, scenes, end card ----------
  const STRIP = 32, TITLE = 4, END = 4.5;
  const films = [STAR, CAPTAIN, THIEF, CAKE];
  films.forEach(f => { f.length = TITLE + f.scenes.reduce((s, c) => s + c.d, 0) + END; });
  function locate(f, T) { let t = T - TITLE; if (t < 0) return { t: T, i: -1 }; for (let i = 0; i < f.scenes.length; i++) { if (t < f.scenes[i].d) return { t, i }; t -= f.scenes[i].d; } return { t, i: f.scenes.length }; }
  // the subtitles have their own dark strip under the picture, so they never cover anybody: one line, at most about 42 letters
  function subtitle(g, text) { let px = 21; g.font = baloo(px); while (g.measureText(text).width > W - 16) g.font = baloo(--px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = P.cream; g.fillText(text, W / 2, H + 17); }
  function card(g, big, small, u, col) {
    fillV(g, 0, H, [[0, '#2a1a22'], [1, '#4d2631']]); glow(g, 240, 125, 210, '232,182,109', .25); g.strokeStyle = P.gold; g.lineWidth = 2; g.beginPath(); g.roundRect(16, 16, W - 32, H - 32, 12); g.stroke();
    let px = 58; g.font = bebas(px); while (g.measureText(big).width > 400) g.font = bebas(--px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(big, 240, 122 + (1 - ease(seg(u, 0, .7))) * 20); g.font = baloo(20); g.fillStyle = P.cream; g.fillText(small, 240, 168);
  }
  G.films = {
    list: films, W, H: H + STRIP,
    draw(g, n, T) {
      const f = films[n], { t, i } = locate(f, T), s = f.scenes[i], d = i < 0 ? TITLE : s ? s.d : END; g.fillStyle = '#10151a'; g.fillRect(0, 0, W, H + STRIP);
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.lineJoin = 'round'; g.lineCap = 'round';
      if (i < 0) card(g, f.name, f.kind === 'Komödie' ? 'Eine Komödie zum Lachen' : 'Ein grosses Abenteuer', t, P.gold);
      else if (!s) card(g, 'Ende', f.name, t, P.gold);
      else { g.save(); s.draw(g, t); g.restore(); }
      const dark = Math.max(1 - t / .35, 1 - (d - t) / .35); if (dark > 0) { g.fillStyle = `rgba(16,21,26,${Math.min(1, dark)})`; g.fillRect(0, 0, W, H); }
      g.restore(); const say = s && s.say.find(c => t >= c[0] && t < c[1]); if (say) subtitle(g, say[2]);
    },
    sounds(n, from, to) { const f = films[n], a = locate(f, to), s = f.scenes[a.i], prev = a.t - (to - from); return s ? s.fx.filter(c => c[0] > prev && c[0] <= a.t).map(c => c[1]) : []; },
    // a still picture of the film (posters)
    still(g, n, x, y, w, h) { const f = films[n], c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const q = c.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; f.scenes[f.still[0]].draw(q, f.still[1]); const sw = Math.min(W, H * w / h) * 2, sh = sw * h / w; g.drawImage(c, Math.max(0, Math.min(W * 2 - sw, (f.focus || 240) * 2 - sw / 2)), (H * 2 - sh) / 2, sw, sh, x, y, w, h); },
  };
})(window.G);
