// scene-beach.js — the South Sea beach (reached by plane from the airport gate). The sign on the left leads back to the airport for free.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, L = C.BEACH_LENGTH;
  const X = { back: 200, hammock: 1000, palm1: 560, palm2: 1700, palm3: 2050 };
  const SHELL_X = [380, 720, 1060, 1300, 1620, 1950], SHELL_PRICE = 2, SHELL_RESPAWN = 60, MILK_PRICE = 5;
  X.bar = 1150 + 0; X.crab = 760;
  let dancing = false, speakers = [], bulbs = [], guests = [], floor = null, floorBase = 0;
  let ctx_hero = null;
  let heroX = 0, lastCam = 0, items = [], spots = [], shells = [], crab = null, nod = 0;
  const mesh = (world, w, h, tex) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })));
  G.scenes.register({
    id: 'beach', theme: G.themes.beach, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, Leertaste oder W zum Springen, E am Schild und auf der Tanzfläche, M: Ton',
    enter(ctx) {
      setTimeout(() => { if (G.scenes.current && G.scenes.current.id === 'beach') G.scenes.toast('Muscheln: drüberlaufen oder antippen'); }, 1500);
      const { world } = ctx; ctx_hero = ctx.hero;
      const ms = (w, h, tex, x, y) => { const m = mesh(world, w, h, tex); items.push({ m, x, y }); return m; };
      const B = G.art.beach;
      ms(280, 300, B.palmTexture(), X.palm1, 146); ms(520, 250, B.hammockTexture(), X.hammock, 121);
      ms(280, 300, B.palmTexture(), X.palm2, 146); ms(280, 300, B.palmTexture(), X.palm3, 146);
      const sign = ms(152, 128, G.art.signTexture('FLUGHAFEN'), X.back, 64);
      const bar = ms(320, 250, B.barTexture(), 1350, 121);
      crab = ms(100, 64, B.crabTexture(), X.crab, 34);
      shells = SHELL_X.map((x, i) => ({ x, back: 0, m: mesh(world, 54, 46, B.shellTexture(i)) }));
      const sellShells = () => { const n = G.state.shells; if (!n) { G.scenes.toast('Der Krebs: Bring mir Muscheln!'); return; } G.state.add('shells', -n); G.state.add('coins', n * SHELL_PRICE); G.scenes.toast('+' + n * SHELL_PRICE + ' Münzen'); nod = 1; };
      const milk = () => { if (G.state.hearts >= 5) { G.scenes.toast('Du bist satt: alle Herzen sind voll'); return; } if (G.state.coins < MILK_PRICE) { G.scenes.toast('Kokosmilch kostet ' + MILK_PRICE + ' Münzen'); return; } G.state.add('coins', -MILK_PRICE); G.state.eat(); G.scenes.toast('Kokosmilch getrunken: +1 Herz'); };
      spots = [{ cx: X.crab, halfW: 70, yMax: 90, reach: 150, text: () => G.state.shells > 0 ? 'Muscheln verkaufen: ' + G.state.shells + ' = ' + G.state.shells * SHELL_PRICE + ' Münzen (E)' : 'Der Krebs sammelt Muscheln', farText: 'Geh näher zum Krebs', go: sellShells, mesh: crab },
        { cx: 1350, halfW: 160, yMax: 230, reach: 200, noPulse: true, text: 'Kokosmilch kaufen: ' + MILK_PRICE + ' Münzen (E)', farText: 'Geh näher zur Strandbar', go: milk, mesh: bar },
        { cx: X.back, halfW: 90, reach: 200, text: 'Zurück zum Flughafen: Rückflug (E)', farText: 'Geh näher ans Schild', go: c => { G.scenes.prompt(''); c.transition('flight', { to: 'terminal' }); }, mesh: sign }];
      // beach party: dance floor, DJ parrot, speakers, a string of bulbs, two crab guests
      const PX = C.PARTY_X;
      ms(280, 300, B.palmTexture(), PX - 540, 146); ms(280, 300, B.palmTexture(), PX + 430, 146);
      floor = ms(440, 60, B.danceFloorTexture(), PX + 20, 24); floor.material.color.set(0xffffff);
      const dj = ms(240, 210, B.djTexture(), PX - 310, 100);
      speakers = [PX - 460, PX + 270].map(x => ms(80, 130, B.speakerTexture(), x, 62));
      bulbs = []; for (let i = 0; i < 11; i++) { const t = i / 10, x = PX - 430 + t * 740, y = 250 - Math.sin(t * Math.PI) * 40; const m = ms(30, 30, B.bulbTexture(), x, y); bulbs.push(m); }
      guests = [PX - 60, PX + 150].map((x, i) => { const m = ms(100, 64, B.crabTexture(), x, 34); return { m, x, i }; });
      spots.push({ cx: PX - 310, halfW: 130, yMax: 200, reach: 160, noPulse: true, text: () => 'Musik wechseln: ' + G.music.styleName + ' (E)', farText: 'Geh näher zum DJ-Pult', go: () => { G.music.start(); G.scenes.toast('Musik: ' + G.music.nextStyle()); }, mesh: dj });
      spots.push({ cx: PX + 20, halfW: 240, yMax: 120, reach: 240, noPulse: true, text: () => dancing ? 'Aufhören zu tanzen (E)' : 'Party: tanzen (E)', farText: 'Geh näher zur Tanzfläche', go: c => { dancing = !dancing; c.hero.setDance(dancing); if (dancing) G.music.start(); }, mesh: floor });
      dancing = false;
      heroX = X.back + 190;
      G.beachDebug = { setX(x) { heroX = x; }, x: () => heroX };
    },
    exit({ world }) { G.scenes.prompt(''); items.forEach(i => world.removeProp(i.m)); shells.forEach(sh => world.removeProp(sh.m)); items = []; spots = []; shells = []; crab = null; speakers = []; bulbs = []; guests = []; floor = null; dancing = false; ctx_hero && ctx_hero.setDance(false); G.music.stop(); },
    pointer(sx, sy, ctx) {
      const now = performance.now();   // tapping / clicking a shell picks it up when the penguin is close, otherwise it asks you to walk over
      const tapped = shells.find(sh => now >= sh.back && Math.abs(sh.x - lastCam - sx) < 55 && Math.abs(sy - (ctx.world.groundY + 12)) < 70);
      if (tapped) {
        if (Math.abs(tapped.x - heroX) < 260) { tapped.back = now + SHELL_RESPAWN * 1000; G.state.add('shells', 1); G.scenes.toast('+1 Muschel'); }
        else G.scenes.toast('Lauf näher zur Muschel');
        return true;
      }
      const spot = G.hotspots.tapped(spots, sx, sy, lastCam, ctx.world.groundY);
      if (!spot) return false;
      if (G.hotspots.active([spot], heroX)) spot.go(ctx);
      else { G.scenes.prompt(spot.farText); setTimeout(() => { if (G.scenes.current.id === 'beach') { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE;
      const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      const prevX = heroX;
      const nx = Math.min(L - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, heroX + input * C.WALK_SPEED * dt));
      const move = nx !== heroX ? input : input * 0.04; heroX = nx;
      const camX = G.cameraFor(heroX, L, world.viewW), sx = (heroX - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
      hero.update(dt, move, jump, 0);
      world.setCamera(camX, dt); lastCam = camX;
      items.forEach(i => i.m.position.set(i.x - camX, world.groundY - 8 + i.y, 0));
      // party: music gets louder near the dance floor; lights, speakers and guests move to the beat
      const dPar = Math.abs(heroX - (C.PARTY_X - 100));
      if (dPar < 750 && !G.music.playing) G.music.start();
      G.music.setLevel(1 - Math.max(0, dPar - 250) / 700);
      if (dPar > 1200 && G.music.playing && !dancing) G.music.stop();
      if (dancing && (input !== 0 || hero.state.vy > 0 || jump)) { dancing = false; hero.setDance(false); }
      const bt = G.music.playing ? G.music.beats() : 0, fr = bt - Math.floor(bt), pulse = G.music.playing ? Math.max(0, 1 - fr * 3) : 0;
      speakers.forEach(m => m.scale.setScalar(1 + pulse * 0.07));
      bulbs.forEach((m, i) => { if (G.music.playing) m.material.color.setHSL(((Math.floor(bt * 2) * 0.11) + i * 0.09) % 1, 0.75, 0.6); else m.material.color.set(0xf3dfa0); m.material.opacity = G.music.playing ? 0.8 + pulse * 0.2 : 0.55; m.scale.setScalar(1 + pulse * 0.25); });
      floor.material.color.setHSL(0.1, 0.0, 0.85 + pulse * 0.15);
      guests.forEach(gst => { gst.m.position.y = world.groundY - 8 + 34 + (G.music.playing ? Math.abs(Math.sin(bt * Math.PI + gst.i)) * 12 : 0); });
      nod = Math.max(0, nod - dt * 2.2); const now = performance.now();
      crab.position.y = world.groundY - 8 + 34 + Math.abs(Math.sin(now / 500)) * 3 + Math.sin(nod * 9) * 8 * nod;
      shells.forEach(sh => {                                  // pick up by walking over them; they wash up again after a while
        const here = now >= sh.back; sh.m.visible = here;
        sh.m.position.set(sh.x - camX, world.groundY - 8 + 20 + Math.sin(now / 400 + sh.x) * 2, 0); sh.m.scale.setScalar(1 + Math.sin(now / 300 + sh.x) * 0.06);
        const lo = Math.min(prevX, heroX) - 50, hi = Math.max(prevX, heroX) + 50;           // also catches fast steps between two frames
        if (here && sh.x >= lo - 20 && sh.x <= hi + 20 && hero.state.y < 160) { sh.back = now + SHELL_RESPAWN * 1000; G.state.add('shells', 1); G.scenes.toast('+1 Muschel'); }
      });
      const act = G.hotspots.active(spots, heroX);
      G.scenes.prompt(act ? G.scenes.label(act) : '');
      spots.forEach(sp => sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.03 : 1));
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });
})(window.G);
