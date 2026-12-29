// scene-woods2.js — the observatory (inside) and the wooded mountain behind the forest (a zigzag path up to the summit).
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, FX = G.art.forest;
  const mesh = (world, w, h, tex) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })));
  const FACTS = ['Der Mond ist der nächste Nachbar der Erde.', 'Saturn hat Ringe aus Eis und Steinen.', 'Der Polarstern zeigt immer nach Norden.', 'Die Sonne ist ein riesiger Stern.', 'Jupiter hat über 90 Monde.', 'Sternschnuppen sind kleine Staubkörner, die verglühen.'];

  // ---------- the observatory inside ----------
  const O = { x: 0, cam: 0, items: [], spots: [], anim: [], fact: 0 };
  G.scenes.register({
    id: 'observatory', theme: G.themes.observatory, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, E am Fernrohr und an der Tür',
    enter(ctx) {
      const { world } = ctx; O.items = []; O.anim = [];
      const ms = (w, h, tex, x, y) => { const m = mesh(world, w, h, tex); O.items.push({ m, x, y }); return m; };
      ms(330, 330, FX.skyWindowTexture(), 540, 270);
      const door = ms(190, 230, G.art.inside.doorTexture(true), 120, 107);
      const scope = ms(200, 250, FX.telescopeTexture(), 560, 120);
      ms(150, 80, FX.benchTexture(false), 930, 34);
      ms(330, 330, FX.skyWindowTexture(), 930, 270).scale.x = -1;
      O.spots = [
        { sickOk: true, cx: 120, halfW: 95, yMax: 230, reach: 140, text: 'Nach draussen (E)', farText: 'Geh näher an die Tür', go: c => { G.scenes.prompt(''); c.transition('forest', { spawn: 'obs' }); }, mesh: door },
        { cx: 560, halfW: 100, yMax: 260, reach: 170, noPulse: true, text: 'Durchs Fernrohr schauen (E)', farText: 'Geh näher ans Fernrohr', go: () => { G.scenes.toast(FACTS[O.fact++ % FACTS.length]); }, mesh: scope },
      ];
      O.x = 300;
    },
    exit({ world }) { G.scenes.prompt(''); O.items.forEach(i => world.removeProp(i.m)); O.items = []; O.spots = []; O.anim = []; },
    pointer(sx, sy, ctx) {
      const spot = G.hotspots.tapped(O.spots, sx, sy, O.cam, ctx.world.groundY); if (!spot) return false;
      if (G.hotspots.active([spot], O.x)) spot.go(ctx); else G.scenes.prompt(spot.farText);
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE, L = C.OBS_LENGTH;
      const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      const nx = Math.min(L - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, O.x + input * C.WALK_SPEED * dt));
      const move = nx !== O.x ? input : input * 0.04; O.x = nx;
      const camX = G.cameraFor(O.x, L, world.viewW), sx = (O.x - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14)); hero.update(dt, move, jump, 0);
      world.setCamera(camX, dt); O.cam = camX;
      O.items.forEach(i => i.m.position.set(i.x - camX, world.groundY - 8 + i.y, 0));
      const t = performance.now() / 1000; O.anim.forEach(f => f(t));
      const act = G.hotspots.active(O.spots, O.x); G.scenes.prompt(act ? G.scenes.label(act) : '');
      O.spots.forEach(sp => sp.mesh.scale.setScalar(sp === act && !sp.noPulse ? 1 + Math.sin(performance.now() / 220) * 0.04 : 1));
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });

  // ---------- the wooded mountain: a real, tall mountain with a zigzag path (switchbacks) up to the summit; the camera follows you up ----------
  const L2 = C.WOODMTN_LENGTH, MG = FX.mountainGeom, CX = 900, LEVELS = [0, 130, 260, 390, 520, 650, 780, 910];
  const hw = MG.hw;
  const LEDGES = [];
  for (let k = 0; k < LEVELS.length - 1; k++) {                      // ramp k climbs from LEVELS[k] to LEVELS[k+1]; even ramps go right, odd ramps go left
    const a = LEVELS[k], b = LEVELS[k + 1], right = k % 2 === 0, m = 40;
    const x0 = right ? CX - hw(a) + m : CX + hw(a) - m, x1 = right ? CX + hw(b) - m : CX - hw(b) + m;
    LEDGES.push([x0, a, x1, b]);
    LEDGES.push(right ? [x1, b, x1 + m, b] : [x1 - m, b, x1, b]);      // little landing out to the rock edge
  }
  LEDGES.push([CX - 150, 910, CX + 150, 910]);                           // summit plateau
  const ledgeAt = (x, absH) => { let best = 0; for (const [x0, y0, x1, y1] of LEDGES) { const a = Math.min(x0, x1), b = Math.max(x0, x1); if (x < a || x > b) continue; const y = x1 === x0 ? y0 : y0 + (y1 - y0) * (x - x0) / (x1 - x0); if (y <= absH + 14 && y > best) best = y; } return best; };
  const W = { x: 0, cam: 0, camY: 0, items: [], spots: [], floor: 0 };
  G.scenes.register({
    id: 'woodmtn', theme: G.themes.forest, hud: true,
    hint: 'Immer im Zickzack bergauf: Pfeiltasten oder A / D, Leertaste oder W zum Springen',
    enter(ctx, opts) {
      const { world } = ctx; const stationSpawn = opts && opts.spawn === 'station'; W.items = []; W.floor = 0; W.camY = 0;
      const ms = (w, h, tex, x, y, rot) => { const m = mesh(world, w, h, tex); if (rot) m.rotation.z = rot; W.items.push({ m, x, y }); return m; };
      ms(MG.W, MG.H, FX.mountainBodyTexture(), CX, MG.H / 2);
      [150].forEach((x, i) => ms(200, 340, FX.spruceTexture(i), x, 162));
      const stationM = ms(616, 322, G.station.texture(), C.STATION_X.woodmtn, 153);
      LEDGES.forEach(([x0, y0, x1, y1], i) => { const len = Math.hypot(x1 - x0, y1 - y0) + 14; ms(Math.round(len), 46, FX.ledgeTexture(Math.round(len), i ? 0 : (y1 - y0) / (x1 - x0)), (x0 + x1) / 2, (y0 + y1) / 2 - 17, x1 === x0 ? 0 : Math.atan((y1 - y0) / (x1 - x0))); });
      // small spruces standing on the path (only below the snow line) and rocks
      LEDGES.forEach(([x0, y0, x1, y1], i) => { if (y1 > 700 || x0 === x1 || y0 === y1) return; const x = x0 + (x1 - x0) * (.35 + (i % 3) * .15), y = y0 + (y1 - y0) * (x - x0) / (x1 - x0); ms(80, 130, FX.spruceTexture(2), x, y + 56); });
      [[0, .78], [2, .8], [6, .22], [8, .8]].forEach(([i, t]) => { const [x0, y0, x1, y1] = LEDGES[i]; ms(90, 62, FX.rockTexture(0), x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 20); });      // rocks lie on the path
      ms(80, 130, FX.flagTexture(), CX + 118, 910 + 60);
      const stand = ms(221, 196, FX.souvenirTexture(), CX - 40, 910 + 95);
      const back = ms(152, 128, G.art.signTexture('WALD'), 150, 64);
      W.spots = [G.station.spot(stationM, 'woodmtn'), { cx: CX - 40, halfW: 130, yMax: 1250, reach: 170, noPulse: true, text: 'Andenken-Stand (E)', farText: 'Geh näher zum Stand', go: () => G.souvenir.open(), mesh: stand },
        { sickOk: true, cx: 150, halfW: 90, reach: C.HOLE_REACH, text: '', farText: '', go: c => { G.scenes.prompt(''); c.transition('forest', { spawn: 'mtn' }); }, mesh: back }];
      const ramp = (x, i) => { const [x0, y0, x1, y1] = LEDGES[i * 2]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); };        // height of zigzag piece i at x
      G.treasure.place(world, 'woodmtn', W.spots, { floor: () => W.floor, path: ramp }); G.quests.place('woodmtn', W.spots);
      W.x = stationSpawn ? G.station.spawnX('woodmtn') : 150 + 190; G.woodDebug = { setX(x) { W.x = x; }, floor: () => W.floor, x: () => W.x, camY: () => W.camY };
    },
    exit({ world }) { G.scenes.prompt(''); world.setCamY(0); W.items.forEach(i => world.removeProp(i.m)); W.items = []; W.spots = []; },
    pointer(sx, sy, ctx) {
      const spot = G.hotspots.tapped(W.spots, sx, sy, W.cam, ctx.world.groundY - W.camY); if (!spot) return false;
      if (G.hotspots.active([spot], W.x)) spot.go(ctx); else G.scenes.prompt(spot.farText);
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE, st = hero.state;
      const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      const nx = Math.min(L2 - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, W.x + input * C.WALK_SPEED * dt));
      const move = nx !== W.x ? input : input * 0.04; W.x = nx;
      const camX = G.cameraFor(W.x, L2, world.viewW), sx = (W.x - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
      const absH = W.floor + st.y * SC, floor = ledgeAt(W.x, absH);
      if (st.grounded && floor < W.floor - 1 && W.floor - floor > 26) { st.grounded = false; st.vy = 0; st.y = (W.floor - floor) / SC; }       // walked off a ledge: fall
      else if (st.grounded) st.y = 0;
      else st.y = (absH - floor) / SC;
      W.floor = floor; hero.update(dt, move, jump, floor);
      const want = Math.max(0, Math.min(800, W.floor + st.y * SC - 210)); W.camY += (want - W.camY) * Math.min(1, dt * 4); world.setCamY(W.camY);
      world.setCamera(camX, dt); W.cam = camX;
      W.items.forEach(i => i.m.position.set(i.x - camX, world.groundY - 8 + i.y, 0));
      const act = G.hotspots.active(W.spots, W.x); G.scenes.prompt(act ? G.scenes.label(act) : (W.floor >= 905 ? 'Gipfel! Du hast den ganzen Berg geschafft!' : ''));
      W.spots.forEach(sp => sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.04 : 1));
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });
})(window.G);
