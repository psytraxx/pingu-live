// igloo.js — the igloo (goal at the end of the world), drawn with the shared style kit (see STYLE.md).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, makeTexture, soft, shaded } = G.art;
  const W = 360, H = 210;

  function draw(g) {
    const cx = W / 2, base = H - 14, R = 160;
    const dome = q => { q.moveTo(cx - R, base); q.arc(cx, base, R, Math.PI, 2 * Math.PI); q.closePath(); };
    // ground shadow + snow lump at the base
    g.fillStyle = 'rgba(70,100,130,.22)'; g.beginPath(); g.ellipse(cx, base + 4, R + 16, 10, 0, 0, 7); g.fill();
    shaded(g, dome, P.snowMid, '#f6fafb', P.bellyShade, cx - R, cx + R);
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
    shaded(g, tunnel, P.snowMid, '#f6fafb', P.bellyShade, cx - 62, cx + 62);
    const door = q => { q.moveTo(cx - 36, base + 2); q.lineTo(cx - 36, base - 46); q.quadraticCurveTo(cx - 36, base - 76, cx, base - 76); q.quadraticCurveTo(cx + 36, base - 76, cx + 36, base - 46); q.lineTo(cx + 36, base + 2); q.closePath(); };
    const glow = g.createRadialGradient(cx, base - 10, 4, cx, base - 10, 72);
    glow.addColorStop(0, '#f2c27a'); glow.addColorStop(.45, '#b98a58'); glow.addColorStop(1, P.iceDark);
    soft(g, [door], P.iceDark, 2.5);
    g.save(); g.beginPath(); door(g); g.clip(); g.fillStyle = glow; g.fillRect(0, 0, W, H); g.restore();
    // snow lip at the foot
    soft(g, [q => q.ellipse(cx, base + 3, R * .8, 9, 0, 0, 7)], P.snow, 2.5);
  }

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
