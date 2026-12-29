// scene-city.js — the polar town: a short, finite street with houses, lamps and a snowman.
// The "Eiswelt" signpost (tap / click / E) leads back to the ice world.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, L = C.CITY_LENGTH;
  let heroX = 0, lastCam = 0, props = [], spots = [], sign = null, bear = null, stall = null, seal = null, shop = null, practice = null, cinema = null, restaurant = null, airSign = null, forestSign = null, stationM = null, petShop = null, fox = null, moonShop = null, nod = 0, foxNod = 0;

  function mesh(world, w, h, tex) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    return world.addProp(m);
  }
  function sell() {                                      // the polar bear buys all fish: C.COINS_PER_FISH coins each
    const n = G.state.fish;
    if (n === 0) { G.scenes.toast('Du hast noch keine Fische'); return; }
    G.state.add('fish', -n); G.state.add('coins', n * C.COINS_PER_FISH);
    G.scenes.toast('+' + n * C.COINS_PER_FISH + ' Münzen'); nod = 1;
  }
  function changeStones() {                              // the fox changes all moonstones into coins
    if (G.state.sick) { G.scenes.toast('Du bist krank: erst zum Arzt'); return; }
    const got = G.state.sellMoonstones();
    if (!got) { G.scenes.toast('Du hast noch keine Mondsteine'); return; }
    G.scenes.toast('+' + got + ' Münzen'); foxNod = 1;
  }
  function visitDoctor() {
    const p = C.DOCTOR_PRICE;
    if (!G.state.sick) G.scenes.toast('Der Arzt: Dir fehlt nichts');
    else if (G.state.coins < p) G.scenes.toast('Arzt: ' + p + ' Münzen. Fang Fische und verkaufe sie!');
    else if (G.state.heal()) G.scenes.toast('Wieder gesund! −' + p + ' Münzen');
  }
  const goIce = ctx => { G.scenes.prompt(''); ctx.transition('ice', { spawn: 'city' }); };

  G.scenes.register({
    id: 'city', theme: G.themes.city, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, Leertaste oder W zum Springen',
    enter(ctx, opts) {
      const { world } = ctx;
      const lampTex = G.art.lampTexture(), manTex = G.art.snowmanTexture();
      props = [];
      [461, 1125, 1880, 2395, 2905, 3720, 4150].forEach(x => props.push({ x, y: 85 - 6, m: mesh(world, 80, 170, lampTex) }));
      props.push({ x: 1212, y: 60 - 6, m: mesh(world, 90, 120, manTex) });
      bear = mesh(world, 130, 130, G.art.city.bearTexture());          // created first: the stall is drawn over it
      stall = mesh(world, 240, 200, G.art.city.stallTexture());
      fox = mesh(world, 130, 130, G.art.moon.foxTexture()); moonShop = mesh(world, 240, 200, G.art.moon.shopTexture());
      practice = mesh(world, 280, 250, G.art.city.practiceTexture());
      cinema = mesh(world, 320, 260, G.art.cinema.buildingTexture());
      restaurant = mesh(world, 300, 250, G.art.cinema.restaurantTexture());
      seal = mesh(world, 130, 130, G.art.city.sealTexture());
      shop = mesh(world, 260, 210, G.art.city.shopTexture());
      sign = mesh(world, 152, 128, G.art.signTexture('EISWELT'));
      petShop = mesh(world, 310, 260, G.art.airport.petShopTexture());
      airSign = mesh(world, 152, 128, G.art.signTexture('FLUGPLATZ')); forestSign = mesh(world, 152, 128, G.art.signTexture('WALD'));
      stationM = mesh(world, 616, 322, G.station.texture());
      spots = [Object.assign(G.station.spot(stationM, 'city'), {}), { sickOk: true, cx: C.CITY_BACK_X, halfW: 90, reach: C.HOLE_REACH, text: '', farText: '', go: goIce, mesh: sign },
        { sickOk: true, cx: C.STALL_X, halfW: 125, yMax: 220, reach: 220, text: () => G.state.fish > 0 ? 'Fische verkaufen: ' + G.state.fish + ' = ' + G.state.fish * C.COINS_PER_FISH + ' Münzen (E)' : 'Bring Fische aus dem Meer', farText: 'Geh näher zum Marktstand', go: sell, mesh: stall },
        { cx: C.MOONSHOP_X, halfW: 125, yMax: 220, reach: 200, text: () => { const n = G.state.items.moonstone; return n > 0 ? n + (n > 1 ? ' Mondsteine = ' : ' Mondstein = ') + n * C.COINS_PER_MOONSTONE + ' Münzen (E)' : 'Bring Mondsteine vom Mond'; }, farText: 'Geh näher zum Fuchs', go: changeStones, mesh: moonShop },
        { cx: C.SHOP_X, halfW: 135, yMax: 230, reach: 230, text: 'Robbe: Laden (E)', farText: 'Geh näher zum Laden', go: () => G.state.sick ? G.scenes.toast('Du bist krank: erst zum Arzt') : G.shop.open(), mesh: shop },
        { sickOk: true, cx: C.DOCTOR_X, halfW: 140, yMax: 250, reach: 230, text: () => G.state.sick ? 'Zum Arzt (E): ' + C.DOCTOR_PRICE + ' Münzen' : 'Arztpraxis (E)', farText: 'Geh näher zur Arztpraxis', go: visitDoctor, mesh: practice },
        { cx: C.CINEMA_X, halfW: 150, yMax: 260, reach: 240, text: 'Kino (E)', farText: 'Geh näher zum Kino', go: ctx => { if (G.state.sick) { G.scenes.toast('Du bist krank: erst zum Arzt'); return; } G.scenes.prompt(''); ctx.transition('foyer', {}); }, mesh: cinema },
        { cx: C.RESTAURANT_X, halfW: 140, yMax: 250, reach: 240, text: 'Fischrestaurant (E)', farText: 'Geh näher zum Restaurant', go: () => G.menu.open(), mesh: restaurant },
        { cx: C.PETSHOP_X, halfW: 150, yMax: 250, reach: 220, text: 'Haustierladen (E)', farText: 'Geh näher zum Haustierladen', go: ctx => { G.scenes.prompt(''); ctx.transition('petshop', {}); }, mesh: petShop },
        { cx: C.AIRPORT_X, halfW: 90, reach: C.HOLE_REACH, text: '', farText: '', go: ctx => { G.scenes.prompt(''); ctx.transition('airport', {}); }, mesh: airSign },
        { cx: C.FOREST_X, halfW: 90, reach: C.HOLE_REACH, text: '', farText: '', go: ctx => { G.scenes.prompt(''); ctx.transition('forest', {}); }, mesh: forestSign }];
      heroX = opts && opts.spawn === 'station' ? G.station.spawnX('city') : opts && opts.spawn === 'petshop' ? C.PETSHOP_X - 190 : opts && opts.spawn === 'forest' ? C.FOREST_X - 190 : opts && opts.spawn === 'airport' ? C.AIRPORT_X - 190 : opts && opts.spawn === 'cinema' ? C.CINEMA_X - 190 : Math.max(C.HERO_MARGIN, G.cameraFor(0, L, world.viewW) - C.HERO_HOME * world.viewW);
      G.treasure.place(world, 'city', spots); G.quests.place('city', spots);
      G.cityDebug = { setX(x) { heroX = x; } };
    },
    exit({ world }) { G.scenes.prompt(''); props.forEach(p => world.removeProp(p.m)); [stationM, sign, airSign, forestSign, petShop, bear, stall, fox, moonShop, seal, shop, practice, cinema, restaurant].forEach(m => world.removeProp(m)); props = []; stationM = sign = airSign = petShop = bear = stall = fox = moonShop = seal = shop = practice = cinema = restaurant = null; },
    pointer(sx, sy, ctx) {
      const spot = G.hotspots.tapped(spots, sx, sy, lastCam, ctx.world.groundY);
      if (!spot) return false;
      if (G.hotspots.active([spot], heroX)) spot.go(ctx);
      else { G.scenes.prompt(spot.farText); setTimeout(() => { if (G.scenes.current.id === 'city') { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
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
      props.forEach(p => p.m.position.set(p.x - camX, world.groundY + p.y, 0));
      stationM.position.set(C.STATION_X.city - camX, world.groundY - 8 + 161, 0);
      sign.position.set(C.CITY_BACK_X - camX, world.groundY - 8 + 64, 0);
      petShop.position.set(C.PETSHOP_X - camX, world.groundY - 8 + 130, 0);
      airSign.position.set(C.AIRPORT_X - camX, world.groundY - 8 + 64, 0); forestSign.position.set(C.FOREST_X - camX, world.groundY - 8 + 64, 0);
      stall.position.set(C.STALL_X - camX, world.groundY - 8 + 100, 0);
      practice.position.set(C.DOCTOR_X - camX, world.groundY - 8 + 125, 0);
      cinema.position.set(C.CINEMA_X - camX, world.groundY - 8 + 130, 0);
      restaurant.position.set(C.RESTAURANT_X - camX, world.groundY - 8 + 125, 0);
      shop.position.set(C.SHOP_X - camX, world.groundY - 8 + 105, 0);
      seal.position.set(C.SHOP_X - camX, world.groundY - 8 + 106 + Math.sin(performance.now() / 700) * 2, 0);
      nod = Math.max(0, nod - dt * 2.2);
      bear.position.set(C.STALL_X - camX, world.groundY - 8 + 109 + Math.sin(performance.now() / 600) * 2 + Math.sin(nod * 9) * 6 * nod, 0);
      foxNod = Math.max(0, foxNod - dt * 2.2); moonShop.position.set(C.MOONSHOP_X - camX, world.groundY - 8 + 100, 0);
      fox.position.set(C.MOONSHOP_X - camX, world.groundY - 8 + 109 + Math.sin(performance.now() / 650 + 1) * 2 + Math.sin(foxNod * 9) * 6 * foxNod, 0);
      const act = G.hotspots.active(spots, heroX);
      G.scenes.prompt(act ? G.scenes.label(act) : '');
      spots.forEach(sp => sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.03 : 1));
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });
})(window.G);
