// scene-igloo.js — inside the houses (scene 'igloo', and 'seahouse' = the underwater house with its own furniture and with fish behind the windows): a small, cosy room: the one and only door on the left, a workbench (opens the build panel) and the built furniture close together on a rug.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG;
  let heroX = 0, lastCam = 0, rug = null, chest = null, balls = [], props = [], spots = [], len = C.INSIDE_LENGTH, sig = '', size = 0;
  const mesh = (world, w, h, tex, front) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })), front);
  let visit = false, look = '';          // visit: in the friend's house (home.js): look, but do not touch
  const theirs = fn => (visit ? G.home.as(fn) : fn());
  const sea = () => G.state.house === 'sea', isHere = () => !!G.scenes.current && (G.scenes.current.id === 'igloo' || G.scenes.current.id === 'seahouse');
  const ballCount = () => (sea() ? 0 : Math.min(3, G.state.items.ball));          // toys and the teddy chest are in the igloo
  const goOut = ctx => { G.scenes.prompt(''); if (sea()) { ctx.transition('sea', { spawn: visit ? 'friend' : 'house' }); return; } ctx.transition('ice', { spawn: visit ? 'friend' : 'igloo' }); };
  const FK = ['bed', 'table', 'chair', 'sofa', 'shelf', 'lamp', 'plant', 'wardrobe', 'fireplace'];
  const signature = () => FK.map(k => G.state.furniture[k]).concat([G.state.colors.wood, G.state.colors.fabric]).concat(['boat'].map(k => Math.min(8, G.state.items[k])).concat([Math.min(3, G.state.items.teddy)])).join(',');

  const lkey = () => (sea() ? 'pingu-layout-meer' : 'pingu-layout');
  const layout = () => { if (G.home.layout) return G.home.layout; try { return JSON.parse(localStorage.getItem(lkey()) || '{}'); } catch (e) { return {}; } };
  const saveLayout = o => { const l = layout(); l[o.key] = Math.round(o.x); localStorage.setItem(lkey(), JSON.stringify(l)); };
  // place all built furniture in a row in the room (beds, tables, chairs); the world gets longer if there is a lot
  function furnish(world) {
    props.filter(p => p.furn).forEach(p => world.removeProp(p.m)); props = props.filter(p => !p.furn);
    if (chest) { world.removeProp(chest.m); props = props.filter(p => p !== chest); }
    if (!sea()) {
    chest = { x: C.INSIDE_ROOM_X + 4, y: 28, m: mesh(world, 90, 80, G.art.inside.chestTexture(G.state.items.teddy)) }; props.push(chest);
    if (spots.length > 2) spots[2].mesh = chest.m; else if (spots.length) spots.push({ cx: chest.x, halfW: 50, yMax: 90, reach: 120, noPulse: true, text: 'Kiste öffnen (E)', farText: 'Geh näher an die Kiste', go: () => visit ? G.scenes.toast('Die Kiste gehört ' + G.home.who()) : G.chest.open(), mesh: chest.m });
    }
    // layout: every piece gets a default place (nothing overlaps); the player can rearrange them ("Umstellen") and the places are saved
    let x = C.INSIDE_ROOM_X + 60;
    const cnt = k => G.state.furniture[k], sizes = k => G.art.furnSize(k), list = [];
    const piece = (k, i, kind, px, py) => { const [w, h] = sizes(k); const o = { key: k + '#' + i, k, w, h, kind, x: px, y: py }; list.push(o); return o; };
    ['wardrobe', 'fireplace', 'bed', 'sofa'].forEach(k => { for (let i = 0; i < cnt(k); i++) { const [w, h] = sizes(k); piece(k, i, 'floor', x + w / 2, h / 2 - 12); x += w + 24; } });
    let chairs = cnt('chair'), ci = 0;
    const seat = () => { const [w, h] = sizes('chair'); piece('chair', ci++, 'floor', x + w / 2, h / 2 - 16); x += w + 14; chairs--; };
    for (let i = 0; i < cnt('table'); i++) { const [w, h] = sizes('table'); if (chairs > 0) seat(); piece('table', i, 'floor', x + w / 2, h / 2 - 12); x += w + 14; if (chairs > 0) seat(); x += 10; }
    while (chairs > 0) seat();
    const lay = layout();
    const put = o => { if (lay[o.key] != null) o.x = lay[o.key]; }; list.forEach(put);
    // shelves stand on the floor at the end of the row, behind everything the player has moved. Key 'regal': places saved while they still hung on the wall do not count
    if (cnt('shelf')) list.forEach(o => { x = Math.max(x, o.x + o.w / 2 + 14); });
    for (let i = 0; i < cnt('shelf'); i++) { const [w, h] = sizes('shelf'), o = piece('shelf', i, 'floor', x + w / 2, h / 2 - 12); o.key = 'regal#' + i; put(o); x += w + 24; }
    // free surfaces from the pieces as they stand now
    const topsOf = () => list.filter(o => o.k === 'wardrobe' || o.k === 'fireplace' || o.k === 'table' || o.k === 'shelf').map(o => ({ o, x: o.x, halfW: o.w / 2 - 6, y: o.k === 'shelf' ? o.h - 34 : o.k === 'table' ? o.h - 44 : o.h - 30 }));
    // a lamp is a tall floor lamp: by default it stands on the floor
    const tops = topsOf(), small = [];
    ['lamp', 'plant'].forEach(k => { for (let i = 0; i < cnt(k); i++) { const [w, h] = sizes(k), key = k + '#' + i; let px, t; if (lay[key] != null) { px = lay[key]; t = tops.find(q => Math.abs(q.x - px) < q.halfW); } else { t = k === 'lamp' ? null : tops.find(q => !q.used); if (t) px = t.x - (t.o.k === 'table' ? 26 : 0); else { px = x + w / 2; x += w + 12; } }
      if (t) { t.used = true; px = t.x + Math.max(-t.halfW + w / 2, Math.min(t.halfW - w / 2, px - t.x)); small.push({ key, k, w, h, kind: 'small', x: px, y: t.y + h / 2 - 4, onTop: true }); } else small.push({ key, k, w, h, kind: 'small', x: px, y: h / 2 - 12 }); } });
    list.push(...small);
    list.forEach(o => { o.m = mesh(world, o.w, o.h, G.art.furnitureTexture(o.k)); props.push(Object.assign(o, { furn: true })); x = Math.max(x, o.x + o.w / 2 + 24); });
    if (!sea()) ['boat'].forEach(k => {                  // toys (teddies live in the chest, balls roll around) from the shop: small, on the rug
      for (let i = 0; i < Math.min(G.state.items[k], 8); i++) {
        const [w, h] = G.art.itemSize[k];
        props.push({ furn: true, x: x + w / 2, y: h / 2 - 6, m: mesh(world, w, h, G.art.itemTexture(k)) });
        x += w + 10;
      }
    });
    if (rug) { world.removeProp(rug.m); props = props.filter(p => p !== rug); }
    const rw = Math.max(520, x - C.INSIDE_ROOM_X + 40); rug = { x: C.INSIDE_ROOM_X + rw / 2 - 10, y: -4, m: mesh(world, rw, 40, G.art.inside.rugTexture()) }; rug.m.renderOrder -= 0.2; props.unshift(rug);
    len = Math.max(C.INSIDE_LENGTH + C.INSIDE_GROW * G.home.size(), x + 120); sig = signature();
  }

  // ---- bought balls are real objects: gravity, bouncing on the floor and walls, rolling out. Kick them by walking into them, tapping them or pressing E next to them ----
  const BALL_R = 22, GRAV = 1500;
  function syncBalls(world) {
    const n = ballCount();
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

  // ---- Umstellen: select a piece (tap / jump key), move it (tap a new place / arrow keys), done with the button or E
  let arrange = false, sel = null, dirty = 0, doneBtn = null;
  const selPiece = () => props.find(p => p.furn && p.key === sel);
  function arrangeOn(world) {
    arrange = true; sel = null; dirty = 0;
    const f = props.find(p => p.furn); if (f) sel = f.key;
    if (!doneBtn) { doneBtn = document.createElement('button'); doneBtn.className = 'chip'; doneBtn.id = 'arrangeDone'; doneBtn.type = 'button'; doneBtn.textContent = 'Fertig mit Umstellen'; doneBtn.style.cssText = 'position:fixed;top:auto;right:auto;height:auto;left:50%;bottom:84px;transform:translateX(-50%);z-index:9;padding:12px 22px'; doneBtn.addEventListener('click', () => arrangeOff(world)); document.body.appendChild(doneBtn); }
    doneBtn.hidden = false; G.scenes.toast('Umstellen: Möbel antippen, dann auf den neuen Platz tippen'); G.ui.modal = false;
  }
  function arrangeOff() { arrange = false; sel = null; if (doneBtn) doneBtn.hidden = true; G.input.useQueued = false; props.forEach(p => p.m && p.m.scale.set(1, 1, 1)); }
  G.iglooArrange = () => { if (isHere() && G.iglooWorld) arrangeOn(G.iglooWorld); };
  const movePiece = (o, nx, world) => { o.x = Math.max(60, Math.min(len - 60, nx)); };
  function settle(world) { const o = selPiece(); if (!o) return; saveLayout(o); const k = o.key; furnish(world); sel = k; dirty = 0; }

  function setup(world) {
    const A = G.art.inside;
    props = [];
    rug = null; size = G.home.size();
    props.push({ x: C.INSIDE_ROOM_X + (sea() ? 260 : 170), y: 279 + C.INSIDE_UP * G.home.size(), m: mesh(world, 80, 150, A.lanternTexture()) });
    props.push({ x: C.INSIDE_DOOR_X, y: 107, m: mesh(world, 190, 230, sea() ? G.art.seahouse.doorTexture() : A.doorTexture(true)) });
    props.push({ x: C.INSIDE_BENCH_X, y: 47, m: mesh(world, 170, 110, A.benchTexture()) });
    const door = props[1].m, bench = props[2].m;
    spots = [
      { sickOk: true, cx: C.INSIDE_DOOR_X, halfW: 95, yMax: 230, reach: 140, text: 'Nach draussen (E)', farText: 'Geh näher an die Tür', go: goOut, mesh: door },
      { cx: C.INSIDE_BENCH_X, halfW: 90, yMax: 120, reach: 130, noPulse: true, text: () => !visit && G.state.wood >= 3 ? 'Möbel bauen (E)' : 'Werkbank (E)', farText: 'Geh näher an die Werkbank', go: () => visit ? G.scenes.toast('Die Werkbank gehört ' + G.home.who()) : G.state.sick ? G.scenes.toast('Du bist krank: erst zum Arzt') : G.iglu.open(), mesh: bench },
    ];
    chest = null; balls = []; furnish(world); syncBalls(world);
  }
  // ---- the fish behind the windows of the underwater house: they are drawn between the view of the sea and the wall ----
  let swim = [];
  function makeFish(world) {
    if (!sea()) return;
    const FT = [['#c98b6b', '#f0e2c4'], ['#7fa6b2', '#e4eef0'], ['#d8c37a', '#f4eed8'], ['#8f86a8', '#e6e0ee']].map(([a, b]) => G.art.fishTexture(a, b)), bub = G.art.bubbleTexture();
    const add = (w, h, tex, o) => { o.m = mesh(world, w, h, tex); o.m.renderOrder = 2.5 + swim.length * .001; swim.push(o); };         // 2 = the view (layer 'clouds'), 3 = the wall
    for (let i = 0; i < 16; i++) { const s = .7 + Math.random() * .8; add(60 * s, 34 * s, FT[i % 4], { x: Math.random() * 5000, y: 262 + Math.random() * 128, v: (i % 2 ? 1 : -1) * (26 + Math.random() * 44), ph: Math.random() * 6 }); }
    for (let i = 0; i < 14; i++) add(14, 14, bub, { x: Math.random() * 5000, y: 220 + Math.random() * 200, v: 0, up: 24 + Math.random() * 26, ph: Math.random() * 6 });
  }
  function dropFish(world) { swim.forEach(o => world.removeProp(o.m)); swim = []; }
  function moveFish(dt, world, camX) {
    const t = performance.now() / 1000, span = world.viewW + 240;
    swim.forEach(o => {
      o.x += o.v * dt; if (o.up) { o.y += o.up * dt; if (o.y > 430) o.y = 215; }
      const x = (((o.x - camX * .5) % span) + span) % span - span / 2;
      o.m.position.set(x + (o.up ? Math.sin(t * 2 + o.ph) * 6 : 0), o.y + (o.up ? 0 : Math.sin(t * 1.3 + o.ph) * 9), 0); if (!o.up) o.m.scale.x = o.v > 0 ? -1 : 1;
    });
  }
  const def = {
    id: 'igloo', theme: G.themes.inside, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, E an Tür und Werkbank',
    sub: () => ((visit ? G.home.theirs() : G.home.mine()) === G.home.GUEST_X ? 1 : 0),      // whose house: the other penguin is only seen in the same one
    enter(ctx, opts) {
      const { world } = ctx;
      visit = !!(opts && opts.visit && G.home.friend); look = visit ? G.home.friend.sig : '';
      const draw = () => theirs(() => { const th = sea() ? G.themes.insea : G.themes.inside; dropFish(world); th._tex = null; world.loadTheme(th); setup(world); makeFish(world); });
      draw(); G.iglooWorld = world; arrange = false;
      G.iglooRefresh = draw; ctx.redraw = () => { props.forEach(p => world.removeProp(p.m)); balls.forEach(b => world.removeProp(b.m)); draw(); };
      heroX = C.INSIDE_DOOR_X + 40;   // just inside the door, away from the workbench (no panel opens by itself)
      G.igloDebug = { setX(x) { heroX = x; }, balls: () => balls };
    },
    exit({ world }) { arrangeOff(); dropFish(world); G.iglooRefresh = null; G.scenes.prompt(''); props.forEach(p => world.removeProp(p.m)); balls.forEach(b => world.removeProp(b.m)); props = []; balls = []; spots = []; chest = null; },
    pointer(sx, sy, ctx) {
      if (arrange) {
        const gy = ctx.world.groundY, at = props.filter(p => p.furn && Math.abs(sx - (p.x - lastCam)) < p.w / 2 && Math.abs(sy - (gy + p.y)) < p.h / 2).pop();
        if (at) { if (dirty) settle(ctx.world); sel = at.key; return true; }
        const o = selPiece(); if (o) { movePiece(o, sx + lastCam, ctx.world); settle(ctx.world); }
        return true;
      }
      const hit = balls.find(b => Math.hypot(sx - (b.x - lastCam), sy - (ctx.world.groundY + b.y + BALL_R)) < 40);
      if (hit) { kick(hit, hit.x >= heroX ? 1 : -1, 1.1); return true; }       // tap the ball: it flies away from the penguin
      const spot = G.hotspots.tapped(spots, sx, sy, lastCam, ctx.world.groundY);
      if (!spot) return false;
      if (G.hotspots.active([spot], heroX)) spot.go(ctx);
      else { G.scenes.prompt(spot.farText); setTimeout(() => { if (isHere()) { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE;
      if (visit) {
        if (!G.home.friend) { visit = false; G.scenes.toast('Die Verbindung ist weg'); goOut(ctx); return; }
        if (G.home.friend.sig !== look) { look = G.home.friend.sig; ctx.redraw(); }           // they built or painted something
      } else {
        if (G.home.size() !== size) ctx.redraw();              // the house has grown: longer room, higher ceiling
        else if (signature() !== sig) furnish(world);               // something was just built
        if (balls.length !== ballCount()) syncBalls(world);
      }
      let jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      if (arrange) {
        const o = selPiece(); if (jump) { if (dirty) settle(world); const fl = props.filter(p => p.furn), i = fl.findIndex(p => p.key === sel); if (fl.length) sel = fl[(i + 1) % fl.length].key; }
        if (input && o) { movePiece(o, o.x + input * 260 * dt, world); dirty = 1; } else if (dirty && o) settle(world);
        if (G.input.consumeUse()) arrangeOff(); jump = false; input = 0;
      }
      const nx = Math.min(len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, heroX + input * C.WALK_SPEED * dt));
      const move = nx !== heroX ? input : input * 0.04; heroX = nx;
      heroJumping = hero.state.y > 8; stepBalls(dt, world);
      const camX = G.cameraFor(heroX, len, world.viewW), sx = (heroX - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
      hero.update(dt, move, jump, 0);
      world.setCamera(camX, dt); lastCam = camX; moveFish(dt, world, camX);
      props.forEach(p => { p.m.position.set(p.x - camX, world.groundY + p.y, 0); if (p.furn) p.m.scale.setScalar(arrange && p.key === sel ? 1 + .05 * Math.sin(performance.now() / 120) : 1); });
      balls.forEach(b => { b.m.position.set(b.x - camX, world.groundY + b.y + BALL_R - 4, 0); b.m.rotation.z = b.rot; });
      const act = arrange ? null : G.hotspots.active(spots, heroX);
      G.scenes.prompt(arrange ? 'Umstellen: ←/→ bewegen, Leertaste nächstes Möbel, E fertig' : act ? G.scenes.label(act) : '');
      if (!arrange && G.input.consumeUse()) { const nb = balls.find(b => Math.abs(b.x - heroX) < 90); if (act) act.go(ctx); else if (nb) kick(nb, nb.x >= heroX ? 1 : -1, 1.1); }     // E: kick a ball next to you
    },
  };
  G.scenes.register(def);
  G.scenes.register({ ...def, id: 'seahouse', theme: G.themes.insea,                      // the same rooms with the furniture and colours of the underwater house
    enter(ctx, opts) { G.state.enterHouse('sea'); def.enter(ctx, opts); }, exit(ctx) { def.exit(ctx); G.state.enterHouse('ice'); } });
})(window.G);
