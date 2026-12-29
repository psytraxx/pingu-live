// scene-forest.js — the northern forest: a calm outing spot (no tasks). Spruce and pine woods, snow, mist, a campfire, a bench and a few animals. The sign on the left leads back to the town.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, L = C.FOREST_LENGTH, FX = G.art.forest;
  const BACK_X = 200;
  let heroX = 0, lastCam = 0, items = [], spots = [], anim = [], iceV = 0, onIce = false, iceToast = 0;
  const mesh = (world, w, h, tex) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })));
  G.scenes.register({
    id: 'forest', theme: G.themes.forest, hud: true,
    hint: 'Ein Ausflug in den Wald: Pfeiltasten oder A / D zum Laufen, Leertaste oder W zum Springen',
    enter(ctx, opts) {
      const { world } = ctx; items = []; anim = [];
      const ms = (w, h, tex, x, y, flip) => { const m = mesh(world, w, h, tex); if (flip) m.scale.x = -1; items.push({ m, x, y, flip }); return m; };
      const spruces = [[90, 0], [1345, 0], [3010, 2], [3450, 0], [3715, 1]];
      const pines = [285, 1150, 2400, 3135, 3585]             // nothing stands behind the station, the pond or the animals;
      spruces.forEach(([x, k], i) => ms(200 - k * 10, 340 - k * 30, FX.spruceTexture(k), x, (340 - k * 30) / 2 - 8, i % 2));
      pines.forEach((x, i) => ms(220, 360, FX.pineTexture(), x, 172, i % 2));
      [1052, 3335].forEach(x => ms(90, 70, FX.stumpTexture(), x, 28));
      [[185, 0], [1245, 1], [2335, 0], [3245, 1]].forEach(([x, k]) => ms(130, 90, FX.rockTexture(k), x, 36, k));
      ms(150, 80, FX.benchTexture(), 1475, 34);
      const glow = ms(220, 220, FX.glowTexture(), 1595, 48), fire = ms(90, 80, FX.fireTexture(), 1595, 36);
      anim.push(t => { glow.material.opacity = 0.75 + Math.sin(t * 7) * 0.2 + Math.sin(t * 13) * 0.05; fire.scale.y = 1 + Math.sin(t * 9) * 0.05; });
      ms(560, 110, FX.pondTexture(), C.POND_X, 40);                                                // the frozen pond (walking over it is fast and slippery)
      const elk = ms(190, 190, FX.elkTexture(), 2520, 88), fox = ms(110, 100, FX.foxTexture(), 1690, 42, true);
      anim.push(t => { elk.rotation.z = Math.sin(t * 0.8) * 0.012; elk.scale.y = 1 + Math.sin(t * 1.6) * 0.01; fox.rotation.z = Math.sin(t * 1.3) * 0.02; });
      const obs = ms(300, 330, FX.observatoryTexture(), C.OBS_X, 161);
      const mtnSign = ms(152, 128, G.art.signTexture('BERG'), C.WOODMTN_X, 64);
      const station = ms(616, 322, G.station.texture(), C.STATION_X.forest, 153);
      const sign = ms(152, 128, G.art.signTexture('STADT'), BACK_X, 64);
      spots = [{ sickOk: true, cx: BACK_X, halfW: 90, reach: C.HOLE_REACH, text: '', farText: '', go: c => { G.scenes.prompt(''); c.transition('city', { spawn: 'forest' }); }, mesh: sign },
        { cx: C.OBS_X, halfW: 150, yMax: 320, reach: 230, text: 'Sternwarte (E)', farText: 'Geh näher zur Sternwarte', go: c => { G.scenes.prompt(''); c.transition('observatory', {}); }, mesh: obs },
        { cx: C.WOODMTN_X, halfW: 90, reach: C.HOLE_REACH, text: '', farText: '', go: c => { G.scenes.prompt(''); c.transition('woodmtn', {}); }, mesh: mtnSign }];
      spots.push(G.station.spot(station, 'forest')); G.treasure.place(world, 'forest', spots); G.quests.place('forest', spots);
      heroX = opts && opts.spawn === 'station' ? G.station.spawnX('forest') : opts && opts.spawn === 'obs' ? C.OBS_X - 200 : opts && opts.spawn === 'mtn' ? C.WOODMTN_X - 190 : Math.max(C.HERO_MARGIN, BACK_X + 190); iceV = 0; onIce = false;
      G.forestDebug = { setX(x) { heroX = x; } };
    },
    exit({ world }) { G.scenes.prompt(''); items.forEach(i => world.removeProp(i.m)); items = []; spots = []; anim = []; },
    pointer(sx, sy, ctx) {
      const spot = G.hotspots.tapped(spots, sx, sy, lastCam, ctx.world.groundY);
      if (!spot) return false;
      if (G.hotspots.active([spot], heroX)) spot.go(ctx);
      else { G.scenes.prompt(spot.farText); setTimeout(() => { if (G.scenes.current.id === 'forest') { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE;
      const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      const onPond = hero.state.grounded && Math.abs(heroX - C.POND_X) < C.POND_HW - 20;
      let vx = input * C.WALK_SPEED;
      if (onPond) { iceV += (input * C.WALK_SPEED * 1.9 - iceV) * Math.min(1, dt * 2.4); vx = iceV;                 // frozen pond: faster, and you keep sliding a little
        if (!onIce) { onIce = true; if (performance.now() > iceToast) { iceToast = performance.now() + 20000; G.scenes.toast('Eis! Hier rutschst du schneller'); } } }
      else { onIce = false; iceV = input * C.WALK_SPEED; }
      const nx = Math.min(L - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, heroX + vx * dt));
      const move = nx !== heroX ? (vx > 0 ? 1 : -1) : input * 0.04; heroX = nx;
      const camX = G.cameraFor(heroX, L, world.viewW), sx = (heroX - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
      hero.update(dt, move, jump, 0);
      world.setCamera(camX, dt); lastCam = camX;
      items.forEach(i => i.m.position.set(i.x - camX, world.groundY - 8 + i.y, 0));
      const t = performance.now() / 1000; anim.forEach(f => f(t));
      const act = G.hotspots.active(spots, heroX);
      G.scenes.prompt(act ? G.scenes.label(act) : '');
      spots.forEach(sp => sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.04 : 1));
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });
})(window.G);
