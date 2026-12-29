// scene-cinema.js — the cinema: a foyer (popcorn stand, two hall doors, exit) and the hall where a film plays.
// Hall 1 shows adventures, hall 2 comedies; a small window lets you choose the film (js/films-ui.js). The films themselves are in js/films.js.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, A = G.art.cinema;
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
      const goHall = hall => ctx => G.filmChoice.open(hall, n => ctx.transition('saal', { film: n }));
      F.spots = [
        { sickOk: true, cx: C.FOYER_EXIT_X, halfW: 80, yMax: 240, reach: 130, text: 'Nach draussen (E)', farText: 'Geh näher an die Tür', go: ctx => { G.scenes.prompt(''); ctx.transition('city', { spawn: 'cinema' }); }, mesh: door },
        { cx: C.FOYER_POPCORN_X, halfW: 130, yMax: 190, reach: 170, noPulse: true, text: () => G.state.popcorn ? 'Du hast schon Popcorn' : 'Popcorn kaufen: ' + C.POPCORN_PRICE + ' Münzen (E)', farText: 'Geh näher zum Popcorn-Stand', go: () => {
          if (G.state.popcorn) G.scenes.toast('Du hast schon Popcorn');
          else if (G.state.coins < C.POPCORN_PRICE) G.scenes.toast('Zu wenig Münzen');
          else { G.state.add('coins', -C.POPCORN_PRICE); G.state.setPopcorn(true); G.scenes.toast('Popcorn! −' + C.POPCORN_PRICE + ' Münzen'); } }, mesh: counter },
        { cx: C.FOYER_DOOR1_X, halfW: 80, yMax: 240, reach: 130, text: 'Saal 1: Abenteuer (E)', farText: 'Geh näher an die Tür', go: goHall(1), mesh: d1 },
        { cx: C.FOYER_DOOR2_X, halfW: 80, yMax: 240, reach: 130, text: 'Saal 2: Komödien (E)', farText: 'Geh näher an die Tür', go: goHall(2), mesh: d2 },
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

  // ---------- hall ----------
  const H = { x: 0, len: C.HALL_LENGTH, cam: 0, props: [], spots: [], film: 0, cv: null, tex: null, n: 0, drawn: 0, open: 0, curtains: [] };
  const PX = 2;                                                       // canvas pixels per film unit
  function start(n) { H.film = n; H.n = 0; H.drawn = -1; H.open = 0; G.music.film(G.films.list[n].music); }
  G.scenes.register({
    id: 'saal', theme: G.themes.cinema, hud: true, sub: () => H.film,      // players only meet when they watch the same film
    hint: '',                                                         // no hint line: it would cover the film
    enter(ctx, opts) {
      const { world } = ctx; start(opts.film || 0); const F = G.films, hall = F.list[H.film].hall;
      H.cv = document.createElement('canvas'); H.cv.width = F.W * PX; H.cv.height = F.H * PX;
      H.tex = new THREE.CanvasTexture(H.cv); H.tex.colorSpace = THREE.SRGBColorSpace;
      const frame = mesh(world, 520, 342, A.screenTexture());
      const film = world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(F.W, F.H), new THREE.MeshBasicMaterial({ map: H.tex, transparent: true, depthTest: false, depthWrite: false })));
      const door = mesh(world, 150, 240, G.art.inside.doorTexture(true)), cl = mesh(world, 60, 356, A.curtainTexture()), cr = mesh(world, 60, 356, A.curtainTexture());
      const seats = [0, 1].map(() => mesh(world, 300, 70, A.seatsTexture()));
      H.curtains = [cl, cr];
      H.props = [[frame, 650, 266], [film, 650, 266], [cl, 366, 266], [cr, 934, 266], [door, C.HALL_EXIT_X, 107], [seats[0], 495, 10], [seats[1], 805, 10]];
      H.spots = [{ sickOk: true, cx: C.HALL_EXIT_X, halfW: 80, yMax: 240, reach: 130, text: 'Zurück ins Foyer (E)', farText: 'Geh näher an die Tür', go: ctx => { G.scenes.prompt(''); ctx.transition('foyer', { spawn: 'hall' + hall }); }, mesh: door },
        { sickOk: true, cx: 650, halfW: 300, yMax: 50, reach: 300, noPulse: true, text: 'Anderen Film wählen (E)', farText: 'Geh näher zu den Sitzen', go: () => G.filmChoice.open(hall, start) }];
      H.x = C.HALL_EXIT_X + 190;
      G.hallDebug = { setX(x) { H.x = x; }, film: () => H.film, t: () => H.n, seek(t) { H.n = t; H.drawn = -1; } };
    },
    exit({ world }) { G.scenes.prompt(''); G.music.filmEnd(); H.props.forEach(([m]) => { world.removeProp(m); m.material.dispose(); }); H.tex && H.tex.dispose(); H.props = []; H.spots = []; H.curtains = []; },
    pointer(sx, sy, ctx) { return tapSpot(H.spots, sx, sy, ctx, H.cam, 'saal', H.x); },
    update(dt, ctx) {
      const camX = walk(dt, ctx, H), gy = ctx.world.groundY;
      H.props.forEach(([m, x, dy]) => m.position.set(x - camX, gy + dy, 0));
const f = G.films.list[H.film], was = H.n; H.n += dt * C.FILM_SPEED;
      G.films.sounds(H.film, was, H.n).forEach(G.music.fx);
      if (H.n > f.length) { H.n = 0; H.drawn = -1; }                                  // the film starts again
      if (H.drawn < 0 || H.n - H.drawn > 1 / 40) { H.drawn = H.n; const g = H.cv.getContext('2d'); g.setTransform(PX, 0, 0, PX, 0, 0); G.films.draw(g, H.film, H.n); H.tex.needsUpdate = true; }
      // the curtains open at the start of the film and close after "Ende"
      H.open = Math.min(1, H.n / 1.6, Math.max(0, (f.length - H.n) / 1.4)); const u = 1 - H.open * H.open * (3 - 2 * H.open), w = 60 + u * 226;
      H.curtains.forEach((m, i) => { m.scale.x = w / 60; m.position.x = (i ? 964 - w / 2 : 336 + w / 2) - camX; });
      useSpots(ctx, H.spots, H.x);
    },
  });
})(window.G);
