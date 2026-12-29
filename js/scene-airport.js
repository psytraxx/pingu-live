// scene-airport.js — the airfield: runway, two little planes, a tower, a windsock and a puffin pilot.
// The "Stadt" signpost on the left leads back to the town (tap / click / E).
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, { PALETTE: P, makeTexture, shaded, soft } = G.art, L = C.AIRPORT_LENGTH;
  let heroX = 0, lastCam = 0, items = [], spots = [];
  function walk(dt, ctx, len) {
    const { world, hero } = ctx, SC = C.HERO_SCALE;
    const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
    const nx = Math.min(len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, heroX + input * C.WALK_SPEED * dt));
    const move = nx !== heroX ? input : input * 0.04; heroX = nx;
    const camX = G.cameraFor(heroX, len, world.viewW), sx = (heroX - camX) / SC;
    hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
    hero.update(dt, move, jump, 0);
    world.setCamera(camX, dt); lastCam = camX;
    return camX;
  }
  function useSpots(ctx) {
    const act = G.hotspots.active(spots, heroX);
    G.scenes.prompt(act ? G.scenes.label(act) : '');
    spots.forEach(sp => !sp.noPulse && sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.03 : 1));
    if (G.input.consumeUse() && act) act.go(ctx);
  }
  function tapSpot(sx, sy, ctx, id) {
    const spot = G.hotspots.tapped(spots, sx, sy, lastCam, ctx.world.groundY);
    if (!spot) return false;
    if (G.hotspots.active([spot], heroX)) spot.go(ctx);
    else { G.scenes.prompt(spot.farText); setTimeout(() => { if (G.scenes.current.id === id) { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
    return true;
  }

  function mesh(world, w, h, tex) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    return world.addProp(m);
  }
  // ---------- drawings (same soft chalk look as the rest of the game) ----------
  function airlinerTexture() {            // a nice plane: cream body, coral stripe + tail, row of round windows, no one visible inside
    const W = 400, H = 160;
    return makeTexture(W, H, g => {
      g.lineCap = g.lineJoin = 'round';
      g.fillStyle = '#4b5864'; [[120, 142], [262, 142], [292, 142]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); });
      g.strokeStyle = P.woodShade; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 142); g.lineTo(124, 112); g.moveTo(262, 142); g.lineTo(262, 112); g.moveTo(292, 142); g.lineTo(290, 112); g.stroke();
      shaded(g, q => { q.moveTo(20, 44); q.lineTo(62, 20); q.lineTo(86, 20); q.lineTo(104, 62); q.lineTo(62, 62); q.closePath(); }, P.coral, '#dfb0a3', '#a96e60', 20, 104);        // tail fin
      shaded(g, q => { q.moveTo(16, 66); q.quadraticCurveTo(26, 58, 104, 56); q.lineTo(318, 56); q.quadraticCurveTo(388, 60, 386, 92); q.quadraticCurveTo(380, 118, 320, 118); q.lineTo(100, 118); q.quadraticCurveTo(24, 112, 16, 66); q.closePath(); }, P.cream, '#fffaf0', '#cdbf9f', 16, 386);   // fuselage
      g.save(); g.beginPath(); g.moveTo(16, 66); g.quadraticCurveTo(26, 58, 104, 56); g.lineTo(318, 56); g.quadraticCurveTo(388, 60, 386, 92); g.quadraticCurveTo(380, 118, 320, 118); g.lineTo(100, 118); g.quadraticCurveTo(24, 112, 16, 66); g.clip();
      g.fillStyle = P.coral; g.fillRect(0, 92, 400, 9); g.restore();                                                                                                              // stripe
      g.fillStyle = '#bcd7e2'; for (let i = 0; i < 11; i++) { g.beginPath(); g.arc(128 + i * 18, 78, 5.2, 0, 7); g.fill(); }                                                      // windows
      g.fillStyle = '#9fc2d1'; g.beginPath(); g.moveTo(330, 64); g.quadraticCurveTo(364, 66, 374, 84); g.lineTo(334, 84); g.closePath(); g.fill();                                // cockpit glass
      shaded(g, q => { q.moveTo(160, 96); q.lineTo(268, 98); q.lineTo(236, 134); q.lineTo(206, 134); q.closePath(); }, P.gold, '#f3dcab', '#b58f4c', 160, 268);                    // wing
      shaded(g, q => q.roundRect ? q.roundRect(210, 118, 44, 20, 9) : q.rect(210, 118, 44, 20), P.cream, '#fffaf0', '#b8ac92', 210, 254);                                          // engine
      g.strokeStyle = 'rgba(90,70,54,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 122); g.lineTo(256, 134); g.stroke();
    });
  }
  function terminalTexture() {            // the big airport building: glass front, snowy curved roof, control cabin on top, arched entrance
    const W = 480, H = 340;                // 30 units of air above the hall for the cabin roof and the mast
    return makeTexture(W, H, g => {
      g.translate(0, 30);
      g.lineCap = g.lineJoin = 'round';
      shaded(g, q => { q.moveTo(40, 306); q.lineTo(40, 88); q.quadraticCurveTo(240, 54, 440, 88); q.lineTo(440, 306); q.closePath(); }, P.cream, '#fffaf0', '#cdbf9f', 40, 440);                                                                                     // hall
      shaded(g, q => { q.rect(176, 4, 128, 60); }, P.coral, '#dfb0a3', '#a96e60', 176, 304);                                                                                      // control cabin
      g.fillStyle = '#bcd7e2'; g.fillRect(186, 16, 108, 34); g.strokeStyle = P.cream; g.lineWidth = 3; g.strokeRect(186, 16, 108, 34); g.beginPath(); g.moveTo(240, 16); g.lineTo(240, 50); g.stroke();
      shaded(g, q => { q.moveTo(166, 10); q.lineTo(240, -6); q.lineTo(314, 10); q.lineTo(300, 14); q.lineTo(180, 14); q.closePath(); }, P.roof, '#e5ecef', '#9fb0b8', 166, 314);
      shaded(g, q => { q.moveTo(24, 76); q.quadraticCurveTo(240, 38, 456, 76); q.lineTo(440, 92); q.quadraticCurveTo(240, 58, 40, 92); q.closePath(); }, P.roof, '#f4f8fa', '#a9bac2', 24, 456);   // roof with snow
      g.fillStyle = '#bcd7e2'; [[52, 132], [116, 132], [308, 132], [372, 132]].forEach(([x, y]) => { g.fillRect(x, y, 56, 70); g.strokeStyle = P.cream; g.lineWidth = 3; g.strokeRect(x, y, 56, 70); g.beginPath(); g.moveTo(x + 28, y); g.lineTo(x + 28, y + 70); g.moveTo(x, y + 35); g.lineTo(x + 56, y + 35); g.stroke(); });   // glass windows
      shaded(g, q => { q.moveTo(184, 306); q.lineTo(184, 156); q.quadraticCurveTo(240, 108, 296, 156); q.lineTo(296, 306); q.closePath(); }, '#6a7d8a', '#8fa3af', '#46586a', 184, 296);   // entrance arch
      g.fillStyle = P.windowLit || '#f3d79a'; g.beginPath(); g.moveTo(198, 306); g.lineTo(198, 166); g.quadraticCurveTo(240, 128, 282, 166); g.lineTo(282, 306); g.closePath(); g.fill();
      shaded(g, q => q.roundRect ? q.roundRect(150, 96, 180, 26, 6) : q.rect(150, 96, 180, 26), P.wood, P.woodLit, P.woodShade, 150, 330);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '22px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px'; G.art.fitText(g, 'FLUGHAFEN', 240, 110, 160);
      g.strokeStyle = P.woodShade; g.lineWidth = 3; g.beginPath(); g.moveTo(240, 4); g.lineTo(240, -22); g.stroke();
    });
  }
  function deskTexture() {                // ticket desk with a monitor and a little "TICKETS" board
    const W = 260, H = 190;
    return makeTexture(W, H, g => {
      g.lineCap = g.lineJoin = 'round';
      shaded(g, q => q.rect(24, 92, 212, 92), P.wood, P.woodLit, P.woodShade, 24, 236);
      shaded(g, q => q.rect(14, 80, 232, 16), P.woodLit, '#c5a283', P.woodShade, 14, 246);
      [17, 109].forEach(x => shaded(g, q => q.rect(x, 28, 8, 54), P.wood, P.woodLit, P.woodShade, x, x + 8));      // the board stands on two posts
      shaded(g, q => q.rect(30, 42, 66, 40), '#4a5560', '#6d7b86', '#2e3740', 30, 96); g.fillStyle = '#bcd7e2'; g.fillRect(36, 48, 54, 28);
      shaded(g, q => q.rect(12, 4, 110, 28), P.coral, '#dfb0a3', '#a96e60', 12, 122);
      g.fillStyle = P.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '22px "Bebas Neue", Impact, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px'; G.art.fitText(g, 'TICKETS', 67, 19, 94);
    });
  }

  function runwayTexture() {
    const W = 740, H = 46;
    return makeTexture(W, H, g => {
      soft(g, [q => q.roundRect ? q.roundRect(0, 6, W, 34, 8) : q.rect(0, 6, W, 34)], '#7d8a94', 3);
      g.strokeStyle = P.cream; g.lineWidth = 4; g.setLineDash([34, 26]); g.beginPath(); g.moveTo(16, 23); g.lineTo(W - 16, 23); g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 6, W, 6);
    }, false);
  }

  // ---------- the airfield outside ----------
  const X = { back: 200, plane: 1800, terminal: 1180 };
  G.scenes.register({
    id: 'airport', theme: G.themes.ice, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, Leertaste oder W zum Springen, E am Flughafen',
    enter(ctx, opts) {
      const { world } = ctx;
      const ms = (w, h, tex, x, y) => { const m = mesh(world, w, h, tex); items.push({ m, x, y }); return m; };
      ms(740, 46, runwayTexture(), 1830, 10);
      const sign = ms(152, 128, G.art.signTexture('STADT'), X.back, 64);
      const plane = ms(400, 160, airlinerTexture(), X.plane, 80);
      const term = ms(480, 340, terminalTexture(), X.terminal, 170);
      const stationM = ms(616, 322, G.station.texture(), C.STATION_X.airport, 153);
      spots = [
        G.station.spot(stationM, 'airport'),
        { sickOk: true, cx: X.back, halfW: 90, reach: 200, text: '', farText: '', go: c => { G.scenes.prompt(''); c.transition('city', { spawn: 'airport' }); }, mesh: sign },
        { cx: X.terminal, halfW: 240, yMax: 310, reach: 240, noPulse: true, text: 'Flughafen betreten (E)', farText: 'Geh näher zum Flughafen', go: c => { G.scenes.prompt(''); c.transition('terminal', {}); }, mesh: term },
      ];
      heroX = opts && opts.spawn === 'station' ? G.station.spawnX('airport') : opts && opts.spawn === 'terminal' ? X.terminal : X.back + 190;
      G.treasure.place(world, 'airport', spots);
      G.airDebug = { setX(x) { heroX = x; } };
    },
    exit({ world }) { G.scenes.prompt(''); items.forEach(i => world.removeProp(i.m)); items = []; spots = []; },
    pointer(sx, sy, ctx) { return tapSpot(sx, sy, ctx, 'airport'); },
    update(dt, ctx) { const camX = walk(dt, ctx, L); items.forEach(i => i.m.position.set(i.x - camX, ctx.world.groundY - 8 + i.y, 0)); useSpots(ctx); },
  });

  // ---------- inside the airport building: bright hall with panorama windows, ticket desk, seals's shop, gate ----------
  const T = { len: 1500, exit: 190, desk: 560, shop: 960, gate: 1330 };
  G.scenes.register({
    id: 'terminal', theme: G.themes.terminal, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, E an Tür, Schalter, Laden und Flugsteig',
    enter(ctx, opts) {
      const { world } = ctx;
      const ms = (w, h, tex, x, y) => { const m = mesh(world, w, h, tex); items.push({ m, x, y }); return m; };
      ms(130, 130, G.art.airport.sealTexture(), T.desk + 66, 138);                                 // the twin sells the tickets (drawn before the desk, so the desk hides his lower half)
      const door = ms(150, 240, G.art.cinema.doorTexture('AUSGANG'), T.exit, 107), desk = ms(260, 190, deskTexture(), T.desk, 87);
      ms(130, 130, G.art.airport.sealTexture(), T.shop, 98);                                      // the spotted seal stands behind the counter
      const shop = ms(340, 170, G.art.airport.counterTexture(), T.shop, 80);
      const gate = ms(150, 240, G.art.cinema.doorTexture('FLUGSTEIG'), T.gate, 107);
      spots = [
        { sickOk: true, cx: T.exit, halfW: 80, yMax: 240, reach: 130, text: 'Nach draussen (E)', farText: 'Geh näher an die Tür', go: c => { G.scenes.prompt(''); c.transition('airport', { spawn: 'terminal' }); }, mesh: door },
        { cx: T.desk, halfW: 130, yMax: 190, reach: 170, noPulse: true, text: () => G.state.items.ticket > 0 ? 'Du hast ein Ticket' : 'Ticket in die Südsee: ' + C.TICKET_PRICE + ' Münzen (E)', farText: 'Geh näher zum Schalter', go: () => { if (G.state.items.ticket > 0) G.scenes.toast('Du hast schon ein Ticket: ab zum Flugsteig!'); else if (G.state.coins < C.TICKET_PRICE) G.scenes.toast('Ein Ticket in die Südsee kostet ' + C.TICKET_PRICE + ' Münzen'); else if (G.state.buyTicket()) G.scenes.toast('Ticket gekauft! −' + C.TICKET_PRICE + ' Münzen'); }, mesh: desk },
        { cx: T.shop, halfW: 170, yMax: 200, reach: 200, noPulse: true, text: 'Flughafen-Laden (E)', farText: 'Geh näher zum Laden', go: () => G.goods.open(), mesh: shop },
        { cx: T.gate, halfW: 80, yMax: 240, reach: 130, text: () => G.state.items.ticket > 0 ? 'Einsteigen in die Südsee (E)' : 'Flugsteig: Ticket nötig', farText: 'Geh näher an die Tür', go: c => { if (!G.state.useTicket()) { G.scenes.toast('Du brauchst ein Ticket: kaufe es am Schalter'); return; } G.scenes.prompt(''); G.scenes.toast('Gute Reise!'); c.transition('flight', { to: 'beach' }); }, mesh: gate },
      ];
      heroX = opts && opts.spawn === 'gate' ? T.gate - 190 : T.exit + 190;
      G.quests.place('terminal', spots);
      G.terminalDebug = { setX(x) { heroX = x; } };
    },
    exit({ world }) { G.scenes.prompt(''); items.forEach(i => world.removeProp(i.m)); items = []; spots = []; },
    pointer(sx, sy, ctx) { return tapSpot(sx, sy, ctx, 'terminal'); },
    update(dt, ctx) { const camX = walk(dt, ctx, T.len); items.forEach(i => i.m.position.set(i.x - camX, ctx.world.groundY + i.y, 0)); useSpots(ctx); },
  });

  // ---------- the flight: seats and round windows with clouds rushing by; lands after a few seconds (E, jump or a tap skips it) ----------
  const F = { len: 1100, t: 0, to: 'beach', done: false, shown: -1 };
  G.scenes.register({
    id: 'flight', theme: G.themes.cabin, hud: true, sub: () => F.to === 'terminal' ? 1 : 0,      // two directions: players only meet in the same plane
    hint: 'Anschnallen! E, Leertaste oder Tippen: Flug überspringen',
    enter(ctx, opts) {
      const { world } = ctx;
      F.to = opts && opts.to === 'terminal' ? 'terminal' : 'beach'; F.t = 0; F.done = false; F.shown = -1;
      for (let i = 0; i < 5; i++) { const m = mesh(world, 110, 150, G.art.airport.seatTexture()); items.push({ m, x: 200 + i * 200, y: 70 }); }
      heroX = 120;
    },
    exit({ world }) { G.scenes.prompt(''); items.forEach(i => world.removeProp(i.m)); items = []; spots = []; },
    pointer(sx, sy, ctx) { land(ctx); return true; },
    update(dt, ctx) {
      const camX = walk(dt, ctx, F.len);
      items.forEach(i => i.m.position.set(i.x - camX, ctx.world.groundY - 8 + i.y, 0));
      F.t += dt;
      const left = Math.max(0, Math.ceil(C.FLIGHT_SECONDS - F.t));
      if (left !== F.shown) { F.shown = left; G.scenes.prompt(F.to === 'beach' ? 'Flug in die Südsee … noch ' + left + ' (E: überspringen)' : 'Rückflug … noch ' + left + ' (E: überspringen)'); }
      if (G.input.consumeUse() || F.t >= C.FLIGHT_SECONDS) land(ctx);
    },
  });
  function land(ctx) {
    if (F.done) return; F.done = true; G.scenes.prompt('');
    if (F.to === 'beach') { G.scenes.toast('Willkommen in der Südsee!'); ctx.transition('beach', {}); }
    else { G.scenes.toast('Willkommen zurück!'); ctx.transition('terminal', { spawn: 'gate' }); }
  }

  // ---------- the pet shop inside: a walrus sells eggs (50 coins) and mini houses (5 coins) ----------
  const PS = { len: 1000, exit: 190, shop: 600 };
  G.scenes.register({
    id: 'petshop', theme: G.themes.room, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, E an der Tür',
    enter(ctx) {
      const { world } = ctx;
      const m = mesh(world, 150, 240, G.art.cinema.doorTexture('AUSGANG')); items.push({ m, x: PS.exit, y: 107 });
      const add = (w, h, tex, x, y) => { const mm = mesh(world, w, h, tex); items.push({ m: mm, x, y }); return mm; };
      add(140, 140, G.art.airport.walrusTexture(), PS.shop, 96);                                     // the walrus stands behind the counter
      const counter = add(340, 170, G.art.airport.petCounterTexture(), PS.shop, 80);
      spots = [{ cx: PS.shop, halfW: 170, yMax: 200, reach: 200, noPulse: true, text: 'Haustierladen: Eier & Häuser (E)', farText: 'Geh näher zur Theke', go: () => G.pets.open(), mesh: counter },
        { sickOk: true, cx: PS.exit, halfW: 80, yMax: 240, reach: 130, text: 'Nach draussen (E)', farText: 'Geh näher an die Tür', go: c => { G.scenes.prompt(''); c.transition('city', { spawn: 'petshop' }); }, mesh: m }];
      G.quests.place('petshop', spots);
      heroX = PS.exit + 190;
    },
    exit({ world }) { G.scenes.prompt(''); items.forEach(i => world.removeProp(i.m)); items = []; spots = []; },
    pointer(sx, sy, ctx) { return tapSpot(sx, sy, ctx, 'petshop'); },
    update(dt, ctx) { const camX = walk(dt, ctx, PS.len); items.forEach(i => i.m.position.set(i.x - camX, ctx.world.groundY + i.y, 0)); useSpots(ctx); },
  });
})(window.G);
