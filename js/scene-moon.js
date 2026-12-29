// scene-moon.js — on the moon: reached by the trampoline in the ice world (see scene-ice.js). Little gravity: high, slow jumps. The rocket flies back to the earth.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, A = G.art.moon, L = C.MOON_LENGTH, ROCKET = C.MOON_ROCKET_X;
  const V = { x: 0, cam: 0, items: [], spots: [], dust: null, dustT: 9, wasAir: false, stone: null, glow: null };
  function placeStone() { let x; do x = 750 + Math.random() * (L - 850); while (Math.abs(x - V.x) < 250); V.items.forEach(i => { if (i.m === V.stone || i.m === V.glow) i.x = x; }); V.stoneX = x; }      // somewhere on the moon, not right next to the penguin
  function takeStone() {
    if (G.state.sick) { G.scenes.toast('Du bist krank: erst zum Arzt'); V.sickSaid = true; return; }
    if (G.state.takeMoonstone()) G.scenes.toast('+1 Mondstein!');
  }
  G.scenes.register({
    id: 'moon', theme: G.themes.moon, hud: true,
    hint: 'Auf dem Mond springst du ganz hoch: Pfeiltasten oder A / D zum Laufen, Leertaste oder W zum Springen, E an der Rakete',
    enter({ world, hero }) {
      V.items = [];
      const ms = (w, h, tex, x, y) => { const m = world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }))); V.items.push({ m, x, y }); return m; };
      ms(360, 50, A.craterTexture(360, 50), 1180, -22); ms(260, 40, A.craterTexture(260, 40), 1960, -26);
      ms(150, 104, A.boulderTexture(150, 104, 3), 150, 46); ms(96, 66, A.boulderTexture(96, 66, 8), 800, 28); ms(170, 118, A.boulderTexture(170, 118, 5), 1560, 52); ms(110, 76, A.boulderTexture(110, 76, 12), 2310, 33);
      const rocket = ms(150, 230, A.rocketTexture(), ROCKET, 109);
      V.glow = ms(150, 150, A.stoneGlowTexture(), 0, 28); V.stone = ms(54, 48, G.art.itemTexture('moonstone'), 0, 26); V.stone.visible = V.glow.visible = false; V.sickSaid = false;
      V.dust = ms(200, 44, A.dustTexture(), 0, 8); V.dust.visible = false; V.dustT = 9;
      V.spots = [{ sickOk: true, cx: ROCKET, halfW: 90, yMax: 240, reach: 150, text: 'Zurück zur Erde (E)', farText: 'Geh näher zur Rakete', go: c => { G.scenes.prompt(''); c.transition('ice', { spawn: 'space' }); }, mesh: rocket }];
      V.x = C.MOON_START_X; V.cam = G.cameraFor(V.x, L, world.viewW); hero.setX((V.x - V.cam) / C.HERO_SCALE);
      const st = hero.state; st.grav = C.MOON_GRAVITY; st.jumpV = C.MOON_JUMP; st.grounded = false; st.y = 760; st.vy = -120; V.wasAir = true;      // floating down from space
      G.scenes.toast('Du bist auf dem Mond!', 3000);
      if (G.state.moonstoneWait() <= 0) { placeStone(); V.stone.visible = V.glow.visible = true; }
      G.moonDebug = { stoneX: () => V.stone.visible ? V.stoneX : null, setX(x) { V.x = x; }, x: () => V.x };
    },
    exit({ world }) { G.scenes.prompt(''); V.items.forEach(i => world.removeProp(i.m)); V.items = []; V.spots = []; V.dust = V.stone = V.glow = null; },
    pointer(sx, sy, ctx) {
      if (V.stone.visible && Math.abs(sx - (V.stoneX - V.cam)) < 45 && Math.abs(sy - ctx.world.groundY - 18) < 45) {      // tapped the moonstone
        if (Math.abs(V.x - V.stoneX) < 130) takeStone(); else G.scenes.toast('Lauf näher zum Mondstein');
        return true;
      }
      const spot = G.hotspots.tapped(V.spots, sx, sy, V.cam, ctx.world.groundY); if (!spot) return false;
      if (G.hotspots.active([spot], V.x)) spot.go(ctx);
      else { G.scenes.prompt(spot.farText); V.sayUntil = performance.now() + 1400; }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE, st = hero.state;
      const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      const nx = Math.min(L - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, V.x + input * C.WALK_SPEED * dt));
      const move = nx !== V.x ? input : input * 0.04; V.x = nx;
      const camX = G.cameraFor(V.x, L, world.viewW), sx = (V.x - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14)); hero.update(dt, move, jump, 0);
      world.setCamera(camX, dt); V.cam = camX;
      if (V.wasAir && st.grounded) { V.dustT = 0; V.items.find(i => i.m === V.dust).x = V.x; }      // landing: a little cloud of moon dust
      const there = G.state.moonstoneWait() <= 0;
      if (there && !V.stone.visible) placeStone();                       // no message: the player finds it
      V.stone.visible = V.glow.visible = there; V.glow.material.opacity = 0.7 + Math.sin(performance.now() / 500) * 0.3;
      const near = there && Math.abs(V.x - V.stoneX) < 40 && st.y < 60;
      if (!near) V.sickSaid = false; else if (!V.sickSaid) takeStone();
      V.wasAir = !st.grounded; V.dustT += dt;
      V.dust.visible = V.dustT < 0.9; V.dust.material.opacity = Math.max(0, 1 - V.dustT / 0.9); V.dust.scale.set(0.5 + V.dustT * 0.9, 0.7 + V.dustT * 0.5, 1);
      V.items.forEach(i => i.m.position.set(i.x - camX, world.groundY - 8 + i.y, 0));
      const act = G.hotspots.active(V.spots, V.x);
      if (act || !(performance.now() < V.sayUntil)) G.scenes.prompt(act ? G.scenes.label(act) : '');
      V.spots.forEach(sp => sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.03 : 1));
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });
})(window.G);
