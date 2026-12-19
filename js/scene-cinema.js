// scene-cinema.js — the cinema: a foyer (popcorn stand, two hall doors, exit) and the hall where a short film plays. Two films, one per hall.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, A = G.art.cinema, TAU = Math.PI * 2;
  const mesh = (world, w, h, tex) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })));
  const tapSpot = (spots, sx, sy, ctx, camX, sceneId, heroX) => {
    const spot = G.hotspots.tapped(spots, sx, sy, camX, ctx.world.groundY);
    if (!spot) return false;
    if (G.hotspots.active([spot], heroX)) spot.go(ctx);
    else { G.scenes.prompt(spot.farText); setTimeout(() => { if (G.scenes.current.id === sceneId) { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
    return true;
  };
  // shared walking + prompt logic of both rooms
  function walk(dt, ctx, st) {
    const { world, hero } = ctx, SC = C.HERO_SCALE;
    const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
    const nx = Math.min(st.len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, st.x + input * C.WALK_SPEED * dt));
    const move = nx !== st.x ? input : input * 0.04; st.x = nx;
    const camX = G.cameraFor(st.x, st.len, world.viewW), sx = (st.x - camX) / SC;
    hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
    hero.update(dt, move, jump, 0);
    world.setCamera(camX, dt); st.cam = camX;
    return camX;
  }
  function useSpots(ctx, spots, x) {
    const act = G.hotspots.active(spots, x);
    G.scenes.prompt(act ? G.scenes.label(act) : '');
    spots.forEach(sp => !sp.noPulse && sp.mesh && sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.03 : 1));
    if (G.input.consumeUse() && act) act.go(ctx);
  }

  // ---------- foyer ----------
  const F = { x: 0, len: C.FOYER_LENGTH, cam: 0, props: [], spots: [] };
  G.scenes.register({
    id: 'foyer', theme: G.themes.cinema, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, E an Türen und Popcorn-Stand',
    enter(ctx, opts) {
      const { world } = ctx;
      const door = mesh(world, 150, 240, G.art.inside.doorTexture(true)), d1 = mesh(world, 150, 240, A.doorTexture('SAAL 1')), d2 = mesh(world, 150, 240, A.doorTexture('SAAL 2')), counter = mesh(world, 260, 190, A.counterTexture());
      F.props = [[door, C.FOYER_EXIT_X, 107], [d1, C.FOYER_DOOR1_X, 107], [d2, C.FOYER_DOOR2_X, 107], [counter, C.FOYER_POPCORN_X, 87]];
      const goHall = n => ctx => { G.scenes.prompt(''); ctx.transition('saal', { film: n }); };
      F.spots = [
        { cx: C.FOYER_EXIT_X, halfW: 80, yMax: 240, reach: 130, text: 'Nach draußen (E)', farText: 'Geh näher an die Tür', go: ctx => { G.scenes.prompt(''); ctx.transition('city', { spawn: 'cinema' }); }, mesh: door },
        { cx: C.FOYER_POPCORN_X, halfW: 130, yMax: 190, reach: 170, noPulse: true, text: () => G.state.popcorn ? 'Du hast schon Popcorn' : 'Popcorn kaufen: ' + C.POPCORN_PRICE + ' Münzen (E)', farText: 'Geh näher zum Popcorn-Stand', go: () => {
          if (G.state.popcorn) G.scenes.toast('Du hast schon Popcorn');
          else if (G.state.coins < C.POPCORN_PRICE) G.scenes.toast('Zu wenig Münzen');
          else { G.state.add('coins', -C.POPCORN_PRICE); G.state.setPopcorn(true); G.scenes.toast('Popcorn! −' + C.POPCORN_PRICE + ' Münzen'); } }, mesh: counter },
        { cx: C.FOYER_DOOR1_X, halfW: 80, yMax: 240, reach: 130, text: 'Saal 1: Eisberg-Abenteuer (E)', farText: 'Geh näher an die Tür', go: goHall(0), mesh: d1 },
        { cx: C.FOYER_DOOR2_X, halfW: 80, yMax: 240, reach: 130, text: 'Saal 2: Robbe rutscht aus (E)', farText: 'Geh näher an die Tür', go: goHall(1), mesh: d2 },
      ];
      F.x = opts.spawn === 'hall1' ? C.FOYER_DOOR1_X : opts.spawn === 'hall2' ? C.FOYER_DOOR2_X : C.FOYER_EXIT_X + 190;
      G.foyerDebug = { setX(x) { F.x = x; } };
    },
    exit({ world }) { G.scenes.prompt(''); F.props.forEach(([m]) => world.removeProp(m)); F.props = []; F.spots = []; },
    pointer(sx, sy, ctx) { return tapSpot(F.spots, sx, sy, ctx, F.cam, 'foyer', F.x); },
    update(dt, ctx) {
      const camX = walk(dt, ctx, F), gy = ctx.world.groundY;
      F.props.forEach(([m, x, dy]) => m.position.set(x - camX, gy + dy, 0));
      useSpots(ctx, F.spots, F.x);
    },
  });

  // ---------- the films (drawn live on a canvas, flat colours, thin outlines) ----------
  const INK = '#5a4636';
  const oval = (g, x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); g.stroke(); };
  const title = (g, text, t) => { if (t < 2.6) { g.globalAlpha = Math.min(1, (2.6 - t)); g.fillStyle = 'rgba(16,21,26,.55)'; g.fillRect(0, 100, 480, 70); g.globalAlpha = Math.min(1, (2.6 - t)); g.fillStyle = '#f1e8d3'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '40px "Bebas Neue", Impact, sans-serif'; g.fillText(text, 240, 136); g.globalAlpha = 1; } };
  function penguin(g, x, y, s, wave) {
    g.save(); g.translate(x, y); g.scale(s, s);
    oval(g, 0, 0, 22, 28, '#2f3d4a'); oval(g, 4, 4, 15, 22, '#f4f0e4');
    oval(g, -22, 4 + wave, 6, 14, '#2f3d4a', 0.4 + wave * 0.02); oval(g, 22, 4 - wave, 6, 14, '#2f3d4a', -0.4);
    g.fillStyle = '#e8943a'; g.beginPath(); g.moveTo(6, -10); g.lineTo(22, -6); g.lineTo(6, -2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#1f2a31'; g.beginPath(); g.arc(2, -14, 2.6, 0, TAU); g.arc(14, -14, 2.6, 0, TAU); g.fill();
    g.restore();
  }
  const films = [
    { name: 'EISBERG-ABENTEUER', draw(g, t) {                  // a penguin sails on an iceberg, a whale jumps
      const sky = g.createLinearGradient(0, 0, 0, 270); sky.addColorStop(0, '#9cc6dc'); sky.addColorStop(.55, '#dbe8ea'); sky.addColorStop(.56, '#3f7390'); sky.addColorStop(1, '#1f4560'); g.fillStyle = sky; g.fillRect(0, 0, 480, 270);
      g.fillStyle = '#f7e9b0'; g.beginPath(); g.arc(380, 60, 26, 0, TAU); g.fill();
      g.fillStyle = '#e9f1f3'; [[60, 120, 70], [200, 130, 50], [420, 125, 60]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse((x - t * 8 + 600) % 600 - 60, y, r, 12, 0, 0, TAU); g.fill(); });
      const k = (t % 24) / 24, bx = -40 + k * 560, by = 170 + Math.sin(t * 2) * 4;
      if (t % 24 > 9 && t % 24 < 15) { const u = (t % 24 - 9) / 6, wx = 330, wy = 160 - Math.sin(u * Math.PI) * 110; oval(g, wx, wy, 50, 22, '#46688a', -0.5 + u * 1.2); g.fillStyle = '#46688a'; g.beginPath(); g.moveTo(wx - 40, wy + 20); g.lineTo(wx - 70, wy + 40); g.lineTo(wx - 48, wy + 10); g.fill(); }
      g.fillStyle = '#f4f9fb'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(bx - 60, by + 20); g.lineTo(bx - 36, by - 20); g.lineTo(bx - 4, by - 6); g.lineTo(bx + 24, by - 30); g.lineTo(bx + 62, by + 20); g.closePath(); g.fill(); g.stroke();
      penguin(g, bx + 10, by - 52, 1, Math.sin(t * 6) * 4);
      for (let i = 0; i < 9; i++) { const wx = (i * 64 - t * 40) % 560, wy = 200 + (i % 3) * 22; g.strokeStyle = 'rgba(235,245,250,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(wx, wy + Math.sin(t * 3 + i) * 4, 14, Math.PI, 0); g.stroke(); }
      title(g, this.name, t % 24);
    } },
    { name: 'ROBBE RUTSCHT AUS', draw(g, t) {                  // a seal slips on a fish skin, the polar bear laughs
      const T = t % 20; g.fillStyle = '#cfe0e8'; g.fillRect(0, 0, 480, 270); g.fillStyle = '#e8f1f3'; g.fillRect(0, 190, 480, 80);
      g.strokeStyle = 'rgba(108,151,168,.45)'; g.lineWidth = 2; [[40, 215, 120, 223], [200, 235, 300, 228], [340, 212, 440, 220]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
      const walkU = Math.min(1, T / 6), sx = -60 + walkU * 270, slip = T > 6 && T < 9 ? (T - 6) / 3 : 0, post = T >= 9;
      oval(g, 395, 168 + Math.abs(Math.sin(T * 5)) * (T > 9 ? 8 : 2), 44, 42, '#f4f6f0'); oval(g, 395, 128 + Math.abs(Math.sin(T * 5)) * (T > 9 ? 8 : 2), 30, 28, '#f9faf6');          // polar bear
      g.fillStyle = '#1f2a31'; g.beginPath(); g.arc(384, 124, 3, 0, TAU); g.arc(406, 124, 3, 0, TAU); g.fill(); oval(g, 395, 136, 9, 6, '#1f2a31'); if (T > 8) { g.fillStyle = '#2f3a40'; g.font = '26px "Bebas Neue", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('HA HA HA!', 395 + Math.sin(T * 8) * 3, 80); }
      g.fillStyle = '#e6c27a'; g.beginPath(); g.ellipse(210, 232, 22, 6, 0, 0, TAU); g.fill(); g.stroke();                                                                                         // fish skin on the ice
      const sy = 190 - (slip ? Math.sin(slip * Math.PI) * 90 : 0), rot = slip ? slip * TAU : 0;
      g.save(); g.translate(post ? 230 : sx, post ? 222 : sy); g.rotate(post ? 0.1 : rot);
      oval(g, 0, 0, 40, 26, '#8d9ba5'); oval(g, 34, -6, 18, 15, '#a3b1ba'); g.fillStyle = '#1f2a31'; g.beginPath(); g.arc(42, -10, 2.6, 0, TAU); g.arc(30, -10, 2.6, 0, TAU); g.fill(); oval(g, 48, -2, 4, 3, '#1f2a31'); oval(g, -42, 10, 12, 7, '#7d8b95');
      g.restore();
      title(g, this.name, T);
    } },
  ];
  G.films = films;

  // ---------- hall ----------
  const H = { x: 0, len: C.HALL_LENGTH, cam: 0, props: [], spots: [], film: 0, cv: null, tex: null, screen: null, n: 0 };
  G.scenes.register({
    id: 'saal', theme: G.themes.cinema, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, E an der Tür',
    enter(ctx, opts) {
      const { world } = ctx; H.film = opts.film || 0; H.n = 0;
      H.cv = document.createElement('canvas'); H.cv.width = 480; H.cv.height = 270;
      H.tex = new THREE.CanvasTexture(H.cv); H.tex.colorSpace = THREE.SRGBColorSpace;
      const frame = mesh(world, 520, 310, A.screenTexture());
      const film = world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(480, 270), new THREE.MeshBasicMaterial({ map: H.tex, transparent: true, depthTest: false, depthWrite: false })));
      const door = mesh(world, 150, 240, G.art.inside.doorTexture(true)), cl = mesh(world, 60, 330, A.curtainTexture()), cr = mesh(world, 60, 330, A.curtainTexture());
      const seats = [0, 1].map(() => mesh(world, 300, 70, A.seatsTexture()));
      H.props = [[frame, 650, 330], [film, 650, 330], [cl, 340, 290], [cr, 960, 290], [door, C.HALL_EXIT_X, 107], [seats[0], 495, 10], [seats[1], 805, 10]];
      H.spots = [{ cx: C.HALL_EXIT_X, halfW: 80, yMax: 240, reach: 130, text: 'Zurück ins Foyer (E)', farText: 'Geh näher an die Tür', go: ctx => { G.scenes.prompt(''); ctx.transition('foyer', { spawn: H.film ? 'hall2' : 'hall1' }); }, mesh: door }];
      H.x = C.HALL_EXIT_X + 190;
      G.hallDebug = { setX(x) { H.x = x; }, film: () => H.film, t: () => H.n };
    },
    exit({ world }) { G.scenes.prompt(''); H.props.forEach(([m]) => { world.removeProp(m); m.material.dispose(); }); H.tex && H.tex.dispose(); H.props = []; H.spots = []; },
    pointer(sx, sy, ctx) { return tapSpot(H.spots, sx, sy, ctx, H.cam, 'saal', H.x); },
    update(dt, ctx) {
      const camX = walk(dt, ctx, H), gy = ctx.world.groundY;
      H.props.forEach(([m, x, dy]) => m.position.set(x - camX, gy + dy, 0));
      H.n += dt * C.FILM_SPEED; const g = H.cv.getContext('2d'); g.clearRect(0, 0, 480, 270); g.save(); g.lineJoin = 'round'; films[H.film].draw(g, H.n); g.restore(); H.tex.needsUpdate = true;
      useSpots(ctx, H.spots, H.x);
    },
  });
})(window.G);
