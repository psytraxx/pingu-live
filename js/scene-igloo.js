// scene-igloo.js — inside the igloo: a small, cosy room: the one and only door on the left, a workbench (opens the build panel) and the built furniture close together on a rug.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG;
  let heroX = 0, lastCam = 0, chest = null, balls = [], props = [], spots = [], len = C.INSIDE_LENGTH, sig = '';
  const mesh = (world, w, h, tex, front) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })), front);
  const goOut = ctx => { G.scenes.prompt(''); ctx.transition('ice', { spawn: 'igloo' }); };
  const FK = ['bed', 'table', 'chair', 'sofa', 'shelf', 'lamp', 'plant', 'wardrobe', 'fireplace'];
  const signature = () => FK.map(k => G.state.furniture[k]).concat([G.state.colors.wood, G.state.colors.fabric]).concat(['boat'].map(k => Math.min(8, G.state.items[k])).concat([Math.min(3, G.state.items.teddy)])).join(',');

  // place all built furniture in a row in the room (beds, tables, chairs); the world gets longer if there is a lot
  function furnish(world) {
    props.filter(p => p.furn).forEach(p => world.removeProp(p.m)); props = props.filter(p => !p.furn);
    if (chest) { world.removeProp(chest.m); props = props.filter(p => p !== chest); }
    chest = { x: C.INSIDE_ROOM_X + 4, y: 28, m: mesh(world, 90, 80, G.art.inside.chestTexture(G.state.items.teddy)) }; props.push(chest);
    if (spots.length > 2) spots[2].mesh = chest.m; else if (spots.length) spots.push({ cx: chest.x, halfW: 50, yMax: 90, reach: 120, noPulse: true, text: 'Kiste öffnen (E)', farText: 'Geh näher an die Kiste', go: () => G.chest.open(), mesh: chest.m });
    let x = C.INSIDE_ROOM_X + 60;
    FK.forEach(k => {
      for (let i = 0; i < G.state.furniture[k]; i++) {
        const [w, h] = G.art.furnSize(k);
        props.push({ furn: true, x: x + w / 2, y: h / 2 - 12, m: mesh(world, w, h, G.art.furnitureTexture(k)) });
        x += w + 16;
      }
    });
    ['boat'].forEach(k => {                  // toys (teddies live in the chest, balls roll around) from the shop: small, on the rug
      for (let i = 0; i < Math.min(G.state.items[k], 8); i++) {
        const [w, h] = G.art.itemSize[k];
        props.push({ furn: true, x: x + w / 2, y: h / 2 - 6, m: mesh(world, w, h, G.art.itemTexture(k)) });
        x += w + 10;
      }
    });
    len = Math.max(C.INSIDE_LENGTH, x + 120); sig = signature();
  }

  // ---- bought balls are real objects: gravity, bouncing on the floor and walls, rolling out. Kick them by walking into them, tapping them or pressing E next to them ----
  const BALL_R = 22, GRAV = 1500;
  function syncBalls(world) {
    const n = Math.min(3, G.state.items.ball);
    while (balls.length > n) world.removeProp(balls.pop().m);
    while (balls.length < n) balls.push({ x: C.INSIDE_ROOM_X + 80 + balls.length * 120, y: 200, vx: 0, vy: 0, rot: 0, m: mesh(world, 44, 44, G.art.itemTexture('ball')) });
  }
  function kick(b, dir, power = 1) { b.vx = dir * (380 + Math.random() * 90) * power; b.vy = (330 + Math.random() * 100) * power; }
  function stepBalls(dt, world) {
    const minX = 40 + BALL_R, maxX = len - 40 - BALL_R, hs = G.input, move = (hs.right ? 1 : 0) - (hs.left ? 1 : 0);
    balls.forEach(b => {
      b.vy -= GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < minX) { b.x = minX; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > maxX) { b.x = maxX; b.vx = -Math.abs(b.vx) * 0.6; }
      if (b.y < 0) { b.y = 0; if (b.vy < -90) b.vy = -b.vy * 0.55; else b.vy = 0; }
      if (b.y <= 0.5) { b.vx *= Math.exp(-0.9 * dt); if (Math.abs(b.vx) < 6) b.vx = 0; }       // rolls out
      const dx = b.x - heroX;
      if (Math.abs(dx) < 34 && b.y < 52 && (Math.sign(dx) === move || (heroJumping && Math.abs(dx) < 26))) kick(b, Math.sign(dx) || 1, 1);   // walked into it
      b.rot -= b.vx * dt / BALL_R;
    });
  }
  let heroJumping = false;

  G.scenes.register({
    id: 'igloo', theme: G.themes.inside, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, E an Tür und Werkbank',
    enter(ctx) {
      const { world } = ctx, A = G.art.inside;
      props = [];
      const rugW = 520;
      props.push({ x: C.INSIDE_ROOM_X + 170, y: -4, m: mesh(world, rugW, 40, A.rugTexture()) });
      props.push({ x: C.INSIDE_ROOM_X + 170, y: 255, m: mesh(world, 80, 150, A.lanternTexture()) });
      props.push({ x: C.INSIDE_DOOR_X, y: 107, m: mesh(world, 190, 230, A.doorTexture(true)) });
      props.push({ x: C.INSIDE_BENCH_X, y: 47, m: mesh(world, 170, 110, A.benchTexture()) });
      const door = props[2].m, bench = props[3].m;
      spots = [
        { sickOk: true, cx: C.INSIDE_DOOR_X, halfW: 95, yMax: 230, reach: 140, text: 'Nach draußen (E)', farText: 'Geh näher an die Tür', go: goOut, mesh: door },
        { cx: C.INSIDE_BENCH_X, halfW: 90, yMax: 120, reach: 130, noPulse: true, text: () => G.state.wood >= 3 ? 'Möbel bauen (E)' : 'Werkbank (E)', farText: 'Geh näher an die Werkbank', go: () => G.state.sick ? G.scenes.toast('Du bist krank: erst zum Arzt') : G.iglu.open(), mesh: bench },
      ];
      chest = null; balls = []; furnish(world); syncBalls(world);
      G.iglooRefresh = () => { world.loadTheme(G.themes.inside); const m = props[0].m; m.material.map && m.material.map.dispose(); m.material.map = A.rugTexture(); m.material.needsUpdate = true; sig = ''; };
      heroX = C.INSIDE_DOOR_X + 40;   // just inside the door, away from the workbench (no panel opens by itself)
      G.igloDebug = { setX(x) { heroX = x; }, balls: () => balls };
    },
    exit({ world }) { G.iglooRefresh = null; G.scenes.prompt(''); props.forEach(p => world.removeProp(p.m)); balls.forEach(b => world.removeProp(b.m)); props = []; balls = []; spots = []; chest = null; },
    pointer(sx, sy, ctx) {
      const hit = balls.find(b => Math.hypot(sx - (b.x - lastCam), sy - (ctx.world.groundY + b.y + BALL_R)) < 40);
      if (hit) { kick(hit, hit.x >= heroX ? 1 : -1, 1.1); return true; }       // tap the ball: it flies away from the penguin
      const spot = G.hotspots.tapped(spots, sx, sy, lastCam, ctx.world.groundY);
      if (!spot) return false;
      if (G.hotspots.active([spot], heroX)) spot.go(ctx);
      else { G.scenes.prompt(spot.farText); setTimeout(() => { if (G.scenes.current.id === 'igloo') { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE;
      if (signature() !== sig) furnish(world);                 // something was just built
      if (balls.length !== Math.min(3, G.state.items.ball)) syncBalls(world);
      const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      const nx = Math.min(len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, heroX + input * C.WALK_SPEED * dt));
      const move = nx !== heroX ? input : input * 0.04; heroX = nx;
      heroJumping = hero.state.y > 8; stepBalls(dt, world);
      const camX = G.cameraFor(heroX, len, world.viewW), sx = (heroX - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
      hero.update(dt, move, jump, 0);
      world.setCamera(camX, dt); lastCam = camX;
      props.forEach(p => p.m.position.set(p.x - camX, world.groundY + p.y, 0));
      balls.forEach(b => { b.m.position.set(b.x - camX, world.groundY + b.y + BALL_R - 4, 0); b.m.rotation.z = b.rot; });
      const act = G.hotspots.active(spots, heroX);
      G.scenes.prompt(act ? G.scenes.label(act) : '');
      if (G.input.consumeUse()) { const nb = balls.find(b => Math.abs(b.x - heroX) < 90); if (act) act.go(ctx); else if (nb) kick(nb, nb.x >= heroX ? 1 : -1, 1.1); }     // E: kick a ball next to you
    },
  });
})(window.G);
