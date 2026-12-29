// igloo.js — the igloo (goal at the end of the world), drawn with the shared style kit (see STYLE.md).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded } = G.art;
  const W = 360, H = 210;

  // other house shapes: 1 log cabin, 2 town house, 3 tent (the same door position, so the hero walks in at the same place)
  function drawHouse(g, form) {
    const { PALETTE: P } = G.art, cx = W / 2, base = H - 14, orig = !(G.state.colors.outer | 0), mx = G.paint.mix;
    const c = orig ? ['#b98f68', '#e3aa9b', '#e8b66d'][form - 1] : G.paint.get('outer'), lit = mx(c, '#ffffff', .3), sh = mx(c, '#000000', .28), DC = G.paint.get('door');
    g.fillStyle = 'rgba(70,100,130,.22)'; g.beginPath(); g.ellipse(cx, base + 4, 170, 10, 0, 0, 7); g.fill();
    if (form === 3) {                                                            // tent
      const tent = q => { q.moveTo(cx - 150, base); q.lineTo(cx, base - 175); q.lineTo(cx + 150, base); q.closePath(); };
      shaded(g, tent, c, lit, sh, cx - 150, cx + 150);
      g.save(); g.beginPath(); tent(g); g.clip(); for (let i = -5; i <= 5; i++) { if (i % 2) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(cx, base - 175); g.lineTo(cx + i * 34 - 17, base); g.lineTo(cx + i * 34 + 17, base); g.closePath(); g.fill(); } } g.restore();
      soft(g, [q => { q.moveTo(cx - 40, base + 2); q.lineTo(cx, base - 110); q.lineTo(cx + 40, base + 2); q.closePath(); }], mx(DC, '#4a2f1f', .5), 2.5);
      soft(g, [q => q.ellipse(cx, base - 170, 14, 8, 0, 0, 7)], P.snow, 2);
      return;
    }
    const w = 130, top = form === 1 ? base - 110 : base - 130;
    shaded(g, q => q.rect(cx - w, top, w * 2, base - top), c, lit, sh, cx - w, cx + w);               // walls
    if (form === 1) { g.strokeStyle = 'rgba(60,40,28,.35)'; g.lineWidth = 2; for (let y = top + 18; y < base; y += 18) { g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx + w, y); g.stroke(); } }
    soft(g, [q => { q.moveTo(cx - w - 14, top + 6); q.lineTo(cx, top - 70); q.lineTo(cx + w + 14, top + 6); q.closePath(); }], '#eef5f8', 2.5);             // snowy roof
    if (form === 2) shaded(g, q => q.rect(cx + 70, top - 66, 22, 40), '#a9705f', '#c98a7a', '#7d4d42', cx + 70, cx + 92);
    soft(g, [q => q.roundRect(cx - 108, top + 28, 44, 40, form === 2 ? [18, 18, 3, 3] : 4), q => q.roundRect(cx + 64, top + 28, 44, 40, form === 2 ? [18, 18, 3, 3] : 4)], '#f3d79a', 2.2);   // windows
    const door = q => { q.moveTo(cx - 32, base + 2); q.lineTo(cx - 32, base - 46); q.quadraticCurveTo(cx - 32, base - 74, cx, base - 74); q.quadraticCurveTo(cx + 32, base - 74, cx + 32, base - 46); q.lineTo(cx + 32, base + 2); q.closePath(); };
    soft(g, [door], P.iceDark, 2.5);
    g.save(); g.beginPath(); door(g); g.clip(); const gl = g.createRadialGradient(cx, base - 10, 4, cx, base - 10, 70); gl.addColorStop(0, DC); gl.addColorStop(.45, mx(DC, '#6a4a30', .4)); gl.addColorStop(1, P.iceDark); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.restore();
    soft(g, [q => q.ellipse(cx, base + 3, 120, 8, 0, 0, 7)], P.snow, 2.5);
  }

  function draw(g) {
    if (G.state.colors.form > 0 && G.state.colors.form <= 3) return drawHouse(g, G.state.colors.form);
    const cx = W / 2, base = H - 14, R = 160;
    const dome = q => { q.moveTo(cx - R, base); q.arc(cx, base, R, Math.PI, 2 * Math.PI); q.closePath(); };
    // ground shadow + snow lump at the base
    g.fillStyle = 'rgba(70,100,130,.22)'; g.beginPath(); g.ellipse(cx, base + 4, R + 16, 10, 0, 0, 7); g.fill();
    const SN = G.paint.snow(), DC = G.paint.get('door');
    shaded(g, dome, SN[0], SN[1], SN[2], cx - R, cx + R);
    // snow-block courses, clipped to the dome (light from the right, so joints are soft)
    g.save(); g.beginPath(); dome(g); g.clip();
    g.strokeStyle = 'rgba(105,135,160,.5)'; g.lineWidth = 2; g.lineCap = 'round';
    const rows = 5, rh = R / (rows + 0.6);
    for (let r = 0; r < rows; r++) {
      const y = base - (r + 1) * rh;
      g.beginPath(); g.moveTo(cx - R, y); g.lineTo(cx + R, y); g.stroke();
      const bw = 62 - r * 6, off = (r % 2) * bw / 2;
      for (let x = cx - R - off; x < cx + R; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + rh); g.stroke(); }
    }
    // soft shade on the left, glow on the right
    const sh = g.createLinearGradient(cx - R, 0, cx + R, 0); sh.addColorStop(0, 'rgba(110,140,170,.22)'); sh.addColorStop(.6, 'rgba(110,140,170,0)'); sh.addColorStop(1, 'rgba(255,245,225,.18)');
    g.fillStyle = sh; g.fillRect(0, 0, W, H);
    g.restore();
    // entrance tunnel in front of the dome
    const tunnel = q => { q.moveTo(cx - 62, base + 2); q.lineTo(cx - 62, base - 52); q.quadraticCurveTo(cx - 62, base - 96, cx, base - 96); q.quadraticCurveTo(cx + 62, base - 96, cx + 62, base - 52); q.lineTo(cx + 62, base + 2); q.closePath(); };
    shaded(g, tunnel, SN[0], SN[1], SN[2], cx - 62, cx + 62);
    const door = q => { q.moveTo(cx - 36, base + 2); q.lineTo(cx - 36, base - 46); q.quadraticCurveTo(cx - 36, base - 76, cx, base - 76); q.quadraticCurveTo(cx + 36, base - 76, cx + 36, base - 46); q.lineTo(cx + 36, base + 2); q.closePath(); };
    const glow = g.createRadialGradient(cx, base - 10, 4, cx, base - 10, 72);
    glow.addColorStop(0, DC); glow.addColorStop(.45, G.paint.mix(DC, '#6a4a30', .4)); glow.addColorStop(1, P.iceDark);
    soft(g, [door], P.iceDark, 2.5);
    g.save(); g.beginPath(); door(g); g.clip(); g.fillStyle = glow; g.fillRect(0, 0, W, H); g.restore();
    // snow lip at the foot
    soft(g, [q => q.ellipse(cx, base + 3, R * .8, 9, 0, 0, 7)], P.snow, 2.5);
  }

  G.houseImage = () => G.state.inHouse('ice', () => makeTexture(W, H, draw).image);     // the current house drawn small (the animals' mini houses look the same)
  G.Igloo = function (world) {
    const tex = makeTexture(W, H, draw);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    world.addProp(mesh);
    return {
      mesh, dispose() { world.removeProp(mesh); },
      // place by world x; the camera x is subtracted so it scrolls with the ground
      update(worldX, camX) { mesh.position.set(worldX - camX, world.groundY - 10 + H / 2 - 10, 0); },
    };
  };
})(window.G);
