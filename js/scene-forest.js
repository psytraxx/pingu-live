// scene-forest.js — the northern forest: a calm outing spot (no tasks). Spruce and pine woods, snow, mist, a campfire, a bench and a few animals. The sign on the left leads back to the town.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, L = C.FOREST_LENGTH, FX = G.art.forest;
  const BACK_X = 200;
  let heroX = 0, lastCam = 0, items = [], spots = [], anim = [];
  const mesh = (world, w, h, tex) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })));
  G.scenes.register({
    id: 'forest', theme: G.themes.forest, hud: true,
    hint: 'Ein Ausflug in den Wald: Pfeiltasten oder A / D zum Laufen, Leertaste oder W zum Springen, E am Schild',
    enter(ctx, opts) {
      const { world } = ctx; items = []; anim = [];
      const ms = (w, h, tex, x, y, flip) => { const m = mesh(world, w, h, tex); if (flip) m.scale.x = -1; items.push({ m, x, y, flip }); return m; };
      const spruces = [[420, 0], [640, 1], [900, 2], [1260, 0], [1480, 1], [1760, 2], [2050, 0], [2420, 1], [2700, 0], [2980, 2]];
      const pines = [330, 780, 1130, 1620, 1900, 2260, 2560, 2860];
      spruces.forEach(([x, k], i) => ms(200 - k * 10, 340 - k * 30, FX.spruceTexture(k), x, (340 - k * 30) / 2 - 8, i % 2));
      pines.forEach((x, i) => ms(220, 360, FX.pineTexture(), x, 172, i % 2));
      [[560, 0], [1040, 1], [1700, 0], [2330, 1], [2800, 0]].forEach(([x, k]) => ms(90, 70, FX.stumpTexture(), x, 28));
      [[260, 0], [1180, 1], [1980, 0], [2620, 1], [3080, 0]].forEach(([x, k]) => ms(130, 90, FX.rockTexture(k), x, 36, k));
      ms(150, 80, FX.benchTexture(), 1380, 34);
      const glow = ms(220, 220, FX.glowTexture(), 1520, 48), fire = ms(90, 80, FX.fireTexture(), 1520, 36);
      anim.push(t => { glow.material.opacity = 0.75 + Math.sin(t * 7) * 0.2 + Math.sin(t * 13) * 0.05; fire.scale.y = 1 + Math.sin(t * 9) * 0.05; });
      const elk = ms(190, 190, FX.elkTexture(), 2150, 88), fox = ms(110, 100, FX.foxTexture(), 940, 42, true);
      const elkItem = items.find(i => i.m === elk);
      anim.push(t => { elk.rotation.z = Math.sin(t * 0.8) * 0.012; elk.scale.y = 1 + Math.sin(t * 1.6) * 0.01; fox.rotation.z = Math.sin(t * 1.3) * 0.02; });
      const sign = ms(152, 128, G.art.signTexture('STADT'), BACK_X, 64);
      spots = [{ cx: BACK_X, halfW: 90, reach: C.HOLE_REACH, text: 'Stadt antippen oder E drücken', farText: 'Geh näher ans Schild', go: c => { G.scenes.prompt(''); c.transition('city', { spawn: 'forest' }); }, mesh: sign }];
      heroX = Math.max(C.HERO_MARGIN, BACK_X + 190);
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
      const nx = Math.min(L - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, heroX + input * C.WALK_SPEED * dt));
      const move = nx !== heroX ? input : input * 0.04; heroX = nx;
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
