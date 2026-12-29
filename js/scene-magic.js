// scene-magic.js — the magic school in the snow. 'magic' = outside: the castle, things to enchant, the broom (free flight) and Flitz, the golden winged ball. 'school' = the hall: the talking hat, floating books, the wand shop and the cauldron.
// You get there by train. Rules, windows and spells: magic.js; pictures: art-magic.js.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, A = G.art.magic, M = G.magic, SPELL = 14;                                // SPELL = seconds an enchantment lasts
  const mesh = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  const bump = (sp, act) => sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.03 : 1);
  // an enchantment: things lying still, with the wand they float in a slow ring. o = { x, y (middle of the ring, above the ground), rx, ry, list: [{ m, x, y }], left }
  function floatRing(o, dt, t, camX, base) {
    o.left = Math.max(0, o.left - dt); o.k += ((o.left > 0 ? 1 : 0) - o.k) * Math.min(1, dt * 2.2); const n = o.list.length;
    o.list.forEach((p, i) => { const a = t * .9 + i * Math.PI * 2 / n, X = o.x + Math.cos(a) * o.rx, Y = o.y + Math.sin(a) * o.ry + Math.sin(t * 2 + i * 1.7) * 6, k = o.k; p.m.visible = !(p.hide && k < .03); p.m.position.set(p.x + (X - p.x) * k - camX, base + p.y + (Y - p.y) * k, 0); p.m.rotation.z = Math.sin(t * 1.8 + i) * .3 * k; if (p.fish) p.m.scale.x = Math.sin(a) > 0 ? 1 : -1; });
    if (o.left > 0 && Math.random() < dt * 5) M.sparkle(o.x + (Math.random() - .5) * o.rx * 2, base + o.y, 1, o.ry);
  }
  function enchant(o, base, say) { if (!M.canCast()) return; if (o.left > 1) { G.scenes.toast('Der Zauber wirkt schon'); return; } o.left = SPELL; G.music.fx('magic'); M.sparkle(o.x, base + 50, 16, 60); G.scenes.toast(say); }
  const spellText = what => () => (G.state.items.wand > 0 ? what + ' verzaubern (E)' : what + ': Du brauchst einen Zauberstab');

  // ---------- outside ----------
  const L = C.MAGIC_LENGTH, V = { x: 0, h: 0, vx: 0, vy: 0, cam: 0, camY: 0, items: [], spots: [], rings: [], sayUntil: 0 };
  const B = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, think: 0, tired: 0, away: 0, parts: null };
  const say = text => { G.scenes.prompt(text); V.sayUntil = performance.now() + 1400; };
  function mount(ctx) {
    if (M.flying) { dismount(ctx); return; }
    if (G.state.sick) { G.scenes.toast('Du bist krank: erst zum Arzt'); return; }
    M.flying = true; V.h = Math.max(26, ctx.hero.state.y * C.HERO_SCALE); V.vx = 0; V.vy = 240; G.input.jumpQueued = false; G.music.fx('whoosh'); G.scenes.toast('Du fliegst! Fang den Flügelball Flitz', 3500);
  }
  function dismount(ctx) { M.flying = false; const st = ctx.hero.state; ctx.hero.reset(); st.y = V.h / C.HERO_SCALE; st.vy = 0; st.grounded = false; G.scenes.toast('Der Besen fliegt zurück zu seinem Ständer'); }
  const low = () => !M.flying || V.h < 130;
  function placeBall() { let x; do x = 200 + Math.random() * (L - 400); while (Math.abs(x - V.x) < 500); B.x = B.tx = x; B.y = B.ty = 380 + Math.random() * 300; B.vx = B.vy = 0; B.think = B.tired = B.away = 0; }
  function moveBall(dt, t, world, base) {
    const P = B.parts;
    if (B.away > 0) { B.away -= dt; P.forEach(m => { m.visible = false; }); if (B.away <= 0) placeBall(); return; }
    const dx = B.x - V.x, dy = B.y - (V.h + 50), d = Math.hypot(dx, dy) || 1;
    B.tired -= dt; B.think -= dt; let speed = 150;
    if (M.flying && d < 230 && B.tired < 0) { B.tx = B.x + dx / d * 300 + (Math.random() - .5) * 200; B.ty = B.y + (dy / d) * 200 + (Math.random() - .5) * 240; B.think = 1; if (B.tired < -1.1) B.tired = 1.8; speed = 330; }      // it darts away for a second, then it is out of breath
    else if (B.think < 0) { B.think = 1.4 + Math.random() * 1.4; B.tx = B.x + (Math.random() - .5) * 700; B.ty = 180 + Math.random() * 600; }
    else if (B.tired > 0) speed = 90;
    B.tx = Math.max(120, Math.min(L - 120, B.tx)); B.ty = Math.max(150, Math.min(C.FLY_TOP - 40, B.ty));
    const gx = B.tx - B.x, gy = B.ty - B.y, gd = Math.hypot(gx, gy) || 1, s = Math.min(speed, gd * 2.5), q = Math.min(1, dt * 4);
    B.vx += (gx / gd * s - B.vx) * q; B.vy += (gy / gd * s - B.vy) * q; B.x = Math.max(80, Math.min(L - 80, B.x + B.vx * dt)); B.y += B.vy * dt;
    if (M.flying && !G.state.sick && d < 66) {
      B.away = C.FLITZ_PAUSE; G.music.fx('twinkle'); M.sparkle(B.x, base + B.y, 26, 50); G.state.add('coins', C.FLITZ_COINS); G.scenes.toast('Du hast Flitz gefangen! +' + C.FLITZ_COINS + ' Münzen', 3000); return;
    }
    const X = B.x - V.cam, Y = base + B.y + Math.sin(t * 3) * 5, f = Math.sin(t * 22);
    P.forEach((m, i) => { m.visible = true; m.position.set(X + (i === 2 ? 0 : (i ? 1 : -1) * 38), Y + (i === 2 ? 0 : 8), 0); if (i < 2) { m.scale.x = i ? 1 : -1; m.scale.y = .72 + f * .28; m.rotation.z = (i ? 1 : -1) * (.2 + f * .4); } }); P[2].rotation.z = Math.max(-.3, Math.min(.3, -B.vx / 700));
  }
  function whereBall(world) {
    if (B.away > 0) return 'Flitz versteckt sich kurz'; const X = B.x - V.cam, dy = B.y - V.h - 50, side = X < -world.viewW / 2 ? 'links' : X > world.viewW / 2 ? 'rechts' : '', up = dy > 260 ? 'oben' : dy < -260 ? 'unten' : '';
    return side || up ? 'Flitz ist ' + [side, up].filter(Boolean).join(' ') : '';
  }
  G.scenes.register({
    id: 'magic', theme: G.themes.magic, hud: true,
    hint: 'Pfeiltasten: laufen und fliegen, Leertaste: springen, E: benutzen',
    enter(ctx, opts) {
      const { world } = ctx; V.items = []; V.rings = []; V.camY = 0; V.sayUntil = 0; M.flying = false;
      const ms = (w, h, tex, x, y) => { const m = world.addProp(mesh(w, h, tex)); V.items.push({ m, x, y }); return m; };
      const station = ms(616, 322, G.station.texture(), C.STATION_X.magic, 153), [cw, ch] = A.CASTLE;
      ms(cw, ch, A.castleTexture(), C.CASTLE_X, ch / 2 - 4); const gate = ms(150, 180, A.gateTexture(), C.CASTLE_X, 86);
      const lamp = G.art.lampTexture(); [815, 2290, 2620, 3110].forEach(x => ms(80, 170, lamp, x, 79));
      const rack = ms(220, 130, A.rackTexture(), C.BROOM_X, 61); V.broom = ms(190, 44, A.broomTexture(), C.BROOM_X, 87);
      const glow = ms(320, 320, A.glowTexture(), C.MAGIC_CRYSTAL_X, 60), crystal = ms(170, 140, A.crystalTexture(), C.MAGIC_CRYSTAL_X, 66); glow.material.color.set(0xb9d8ea); V.glow = glow; V.shine = 0; V.note = 0;
      // the barrel: enchanted, its fish float in a ring above it
      const part = (w, h, tex, x, y, o) => { const m = world.addProp(mesh(w, h, tex)); m.visible = false; return { m, x, y, ...o }; };
      const FT = [['#c98b6b', '#f0e2c4'], ['#7fa6b2', '#e4eef0'], ['#d8c37a', '#f4eed8'], ['#c98b6b', '#f0e2c4']].map(([a, b]) => G.art.fishTexture(a, b));
      const fish = { x: C.MAGIC_BARREL_X, y: 200, rx: 95, ry: 42, left: 0, k: 0, list: FT.map((q, i) => part(56, 32, q, C.MAGIC_BARREL_X + (i - 1.5) * 8, 62, { hide: true, fish: true })) };
      const barrel = ms(110, 100, A.barrelTexture(), C.MAGIC_BARREL_X, 46); barrel.renderOrder += .01;
      const BX = C.MAGIC_BALLS_X, balls = { x: BX, y: 175, rx: 105, ry: 70, left: 0, k: 0, list: [[-36, 16], [0, 16], [36, 16], [-18, 46], [18, 46], [0, 76]].map(([a, b]) => part(44, 44, A.snowballTexture(), BX + a, b)) }; balls.list.forEach(p => { p.m.visible = true; });
      V.rings = [fish, balls]; const base = world.groundY - 8;
      B.parts = [A.wingTexture(), A.wingTexture(), A.ballTexture()].map((q, i) => { const m = world.addProp(mesh(i < 2 ? 50 : 54, i < 2 ? 46 : 54, q)); m.renderOrder += i === 2 ? .02 : .01; return m; }); placeBall();
      const need = (t, f) => c => { if (low()) f(c); else say(t); };
      V.spots = [G.station.spot(station, 'magic'),
        { cx: C.MAGIC_BARREL_X, halfW: 60, yMax: 120, reach: 100, text: spellText('Fische'), farText: 'Geh näher zum Fass', go: () => enchant(fish, base, 'Die Fische schweben!'), mesh: barrel },
        { cx: C.MAGIC_CRYSTAL_X, halfW: 80, yMax: 140, reach: 110, text: spellText('Kristalle'), farText: 'Geh näher zu den Kristallen', go: () => { if (!M.canCast()) return; V.shine = SPELL; V.note = 0; G.music.fx('magic'); M.sparkle(C.MAGIC_CRYSTAL_X, base + 70, 16, 70); G.scenes.toast('Die Kristalle leuchten und klingen!'); }, mesh: crystal },
        { cx: C.CASTLE_X, halfW: 75, yMax: 180, reach: 190, text: 'Ins Schloss Sternfrost (E)', farText: 'Geh näher ans Tor', go: c => { G.scenes.prompt(''); c.transition('school', {}); }, mesh: gate },
        { sickOk: true, cx: C.BROOM_X, halfW: 100, yMax: 150, reach: 160, text: () => (M.flying ? 'Besen abstellen (E)' : 'Auf den Besen steigen (E)'), farText: 'Geh näher zum Besen', go: mount, mesh: rack },
        { cx: BX, halfW: 80, yMax: 120, reach: 130, text: spellText('Schneebälle'), farText: 'Geh näher zu den Schneebällen', go: () => enchant(balls, base, 'Die Schneebälle tanzen!'), mesh: { scale: { setScalar() {} } } }];
      V.spots.forEach(s => { const f = s.go; s.go = need('Flieg tiefer', f); });
      V.x = opts && opts.spawn === 'castle' ? C.CASTLE_X - 130 : G.station.spawnX('magic'); V.h = 0;
      G.music.film('magic');
      G.magicDebug = { V, B, setX(x) { V.x = x; }, mount: () => mount(ctx) };
    },
    exit({ world }) { G.scenes.prompt(''); G.music.filmEnd(); M.flying = false; world.setCamY(0); V.items.forEach(i => world.removeProp(i.m)); V.rings.forEach(r => r.list.forEach(p => world.removeProp(p.m))); (B.parts || []).forEach(m => world.removeProp(m)); B.parts = null; V.items = []; V.rings = []; V.spots = []; },
    pointer(sx, sy, ctx) {
      const base = ctx.world.groundY - V.camY;
      if (M.flying && low() && Math.abs(sx - (V.x - V.cam)) < 45 && Math.abs(sy - (base + V.h + 45)) < 60 && Math.abs(V.x - C.BROOM_X) > 160) { dismount(ctx); return true; }      // tapping the flying penguin near the ground: get off
      const spot = G.hotspots.tapped(V.spots, sx, sy, V.cam, base); if (!spot) return false;
      if (!low()) say('Flieg tiefer'); else if (G.hotspots.active([spot], V.x)) G.hotspots.active([spot], V.x).go(ctx); else say(spot.farText);
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE, inp = G.input, t = performance.now() / 1000, dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), jump = inp.consumeJump(), base = world.groundY - 8;
      const lo = C.HERO_MARGIN, hi = L - C.HERO_MARGIN;
      if (M.flying) {
        V.vx += (dir * 340 - V.vx) * Math.min(1, dt * 2.8);
        if (inp.jumpHeld) V.vy = Math.min(270, V.vy + 760 * dt); else if (inp.down) V.vy = Math.max(-270, V.vy - 760 * dt); else V.vy += (-34 - V.vy) * Math.min(1, dt * 2.2);      // without a key it sinks very slowly
        if (jump) V.vy = Math.max(V.vy, 190);
        V.x = Math.max(lo, Math.min(hi, V.x + V.vx * dt)); V.h += V.vy * dt; if (V.h < 26) { V.h = 26; V.vy = Math.max(0, V.vy); } if (V.h > C.FLY_TOP) { V.h = C.FLY_TOP; V.vy = Math.min(0, V.vy); }
      } else V.nx = Math.max(lo, Math.min(hi, V.x + dir * C.WALK_SPEED * dt));
      const move = M.flying ? 0 : V.nx !== V.x ? dir : dir * 0.04; if (!M.flying) V.x = V.nx;
      const camX = G.cameraFor(V.x, L, world.viewW); V.cam = camX;
      if (M.flying) hero.updateFly(dt, V.vx, V.vy, V.x - camX, world.groundY + V.h);
      else { const sx = (V.x - camX) / SC; hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14)); hero.update(dt, move, jump, 0); V.h = hero.state.y * SC; }
      const want = M.flying ? Math.max(0, Math.min(C.FLY_CAM, V.h - 190)) : 0; V.camY += (want - V.camY) * Math.min(1, dt * 4); if (V.camY < .3) V.camY = 0; world.setCamY(V.camY);
      world.setCamera(camX, dt); V.items.forEach(i => i.m.position.set(i.x - camX, base + i.y, 0)); V.broom.visible = !M.flying;
      V.rings.forEach(r => floatRing(r, dt, t, camX, base));
      V.shine = Math.max(0, V.shine - dt); V.glow.material.opacity += ((V.shine > 0 ? .75 + Math.sin(t * 3) * .2 : .12) - V.glow.material.opacity) * Math.min(1, dt * 3); V.glow.material.color.setHSL(V.shine > 0 ? (.5 + Math.sin(t * .8) * .25) : .56, .45, .72);
      if (V.shine > 0 && (V.note -= dt) < 0) { V.note = 1.9; G.music.fx('twinkle'); M.sparkle(C.MAGIC_CRYSTAL_X, base + 90, 3, 60); }
      moveBall(dt, t, world, base);
      const act = low() ? G.hotspots.active(V.spots, V.x) : null;
      if (performance.now() > V.sayUntil) G.scenes.prompt(act ? G.scenes.label(act) : M.flying ? whereBall(world) || (low() ? 'Absteigen (E)' : '') : '');
      V.spots.forEach(sp => { if (!sp.noPulse) bump(sp, act && V.spots.find(s => s.cx === act.cx)); });
      if (inp.consumeUse()) { if (act) act.go(ctx); else if (M.flying) { if (low()) dismount(ctx); else say('Flieg tiefer zum Absteigen'); } }
    },
  });

  // ---------- the hall of the castle ----------
  const H = C.HALL2, S = { x: 0, cam: 0, items: [], spots: [], ring: null, sayUntil: 0 };
  function buyWand() {
    if (G.state.items.wand > 0) { G.scenes.toast('Zottel: Du hast schon einen Zauberstab'); return; }
    if (!G.state.buy('wand')) { G.scenes.toast('Zu wenig Münzen: Ein Zauberstab kostet ' + C.SHOP_PRICE, 2500); return; }
    G.music.fx('magic'); M.sparkle(H.shop, G.groundTop + 90, 20, 80); G.scenes.toast('Du hast einen Zauberstab!', 2500);
  }
  G.scenes.register({
    id: 'school', theme: G.themes.school, hud: true,
    hint: 'Pfeiltasten: laufen, Leertaste: springen, E: benutzen',
    enter(ctx) {
      const { world } = ctx; S.items = []; S.sayUntil = 0; const ms = (w, h, tex, x, y) => { const m = world.addProp(mesh(w, h, tex)); S.items.push({ m, x, y }); return m; };
      const door = ms(170, 230, A.doorTexture(), H.door, 107), ped = ms(150, 120, A.pedestalTexture(), H.hat, 54); S.hat = ms(150, 140, A.hatTexture(), H.hat, 163);
      const shelf = ms(230, 210, A.shelfTexture(), H.books, 97);
      S.ring = { x: H.books, y: 275, rx: 130, ry: 40, left: 0, k: 0, list: [0, 1, 2, 3, 4].map(i => ({ m: world.addProp(mesh(46, 34, A.bookTexture(i))), x: H.books + (i - 2) * 43, y: 214 })) };
      S.yeti = ms(150, 150, A.yetiTexture(), H.shop, 102); const shop = ms(260, 200, A.wandShopTexture(), H.shop, 92);
      S.dragon = ms(150, 150, A.dragonTexture(), H.brew + 165, 67); const pot = ms(190, 170, A.cauldronTexture(), H.brew, 77); S.brew = ms(132, 26, A.brewTexture(), H.brew, 122);
      const bub = G.art.bubbleTexture(); S.bubbles = [0, 1, 2, 3, 4].map(i => ({ m: ms(18, 18, bub, 0, 0), ph: i / 5 }));
      S.spots = [{ sickOk: true, cx: H.door, halfW: 95, yMax: 230, reach: 150, text: 'Nach draussen (E)', farText: 'Geh näher an die Tür', go: c => { G.scenes.prompt(''); c.transition('magic', { spawn: 'castle' }); }, mesh: door },
        { cx: H.hat, halfW: 80, yMax: 240, reach: 150, noPulse: true, text: 'Mit Zwirbel, dem Hut, sprechen (E)', farText: 'Geh näher zum Hut', go: () => M.openHat(), mesh: ped },
        { cx: H.books, halfW: 115, yMax: 240, reach: 170, noPulse: true, text: spellText('Bücher'), farText: 'Geh näher zum Regal', go: () => enchant(S.ring, G.groundTop + 120, 'Die Bücher fliegen!'), mesh: shelf },
        { cx: H.shop, halfW: 130, yMax: 210, reach: 200, text: () => (G.state.items.wand > 0 ? 'Zottels Zauberladen (E)' : 'Zauberstab kaufen: ' + C.SHOP_PRICE + ' Münzen (E)'), farText: 'Geh näher zum Laden', go: buyWand, mesh: shop },
        { cx: H.brew, halfW: 105, yMax: 190, reach: 200, noPulse: true, text: 'Zaubertrank brauen (E)', farText: 'Geh näher zum Kessel', go: () => M.openBrew(), mesh: pot }];
      S.x = H.door + 130; G.music.film('magic'); G.schoolDebug = { S, setX(x) { S.x = x; } };
    },
    exit({ world }) { G.scenes.prompt(''); G.music.filmEnd(); S.items.forEach(i => world.removeProp(i.m)); S.ring.list.forEach(p => world.removeProp(p.m)); S.items = []; S.spots = []; },
    pointer(sx, sy, ctx) {
      const spot = G.hotspots.tapped(S.spots, sx, sy, S.cam, ctx.world.groundY); if (!spot) return false;
      const a = G.hotspots.active([spot], S.x); if (a) a.go(ctx); else { G.scenes.prompt(spot.farText); S.sayUntil = performance.now() + 1400; }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE, LL = C.HALL2_LENGTH, t = performance.now() / 1000, base = world.groundY - 8;
      const jump = G.input.consumeJump(), dir = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0), nx = Math.min(LL - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, S.x + dir * C.WALK_SPEED * dt)), move = nx !== S.x ? dir : dir * 0.04; S.x = nx;
      const camX = G.cameraFor(S.x, LL, world.viewW), sx = (S.x - camX) / SC; hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14)); hero.update(dt, move, jump, 0); world.setCamera(camX, dt); S.cam = camX;
      S.bubbles.forEach((b, i) => { const it = S.items.find(q => q.m === b.m), k = (t * .45 + b.ph) % 1; it.x = H.brew - 40 + ((i * 37) % 80) + Math.sin(t * 2 + i) * 5; it.y = 128 + k * 70; b.m.material.opacity = 1 - k; b.m.scale.setScalar(.6 + k * .7); });
      S.items.forEach(i => i.m.position.set(i.x - camX, base + i.y, 0));
      S.hat.rotation.z = Math.sin(t * 1.5) * .04; S.hat.scale.y = 1 + Math.sin(t * 2.2) * .015; S.yeti.position.y += Math.sin(t * 1.5) * 2; S.dragon.scale.y = 1 + Math.sin(t * 2) * .012; S.brew.material.color.setHSL((t * .05) % 1, .38, .68);
      floatRing(S.ring, dt, t, camX, base);
      const act = G.hotspots.active(S.spots, S.x); if (performance.now() > S.sayUntil) G.scenes.prompt(act ? G.scenes.label(act) : '');
      S.spots.forEach(sp => { if (!sp.noPulse) bump(sp, act); });
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });
})(window.G);
