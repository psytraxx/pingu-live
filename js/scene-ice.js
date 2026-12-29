// scene-ice.js — the welcome screen (gentle endless scroll) and the finite ice world with the igloo,
// a slidable iceberg and a hole in the ice that leads into the sea.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, { PALETTE: P, makeTexture, shaded, soft, ridge } = G.art;
  const L = C.WORLD_LENGTH;
  const cameraFor = (x, len, viewW) => Math.min(len - viewW / 2, Math.max(viewW / 2, x + C.HERO_HOME * viewW));
  G.cameraFor = cameraFor;

  // ---- iceberg: ramp up on the left, crest, steep polished chute on the right (the profile is also the walking surface) ----
  const ICE_W = 940, ICE_PAD = 14;
  const PROFILE = [[0, 0], [300, 64], [540, 138], [610, 160], [700, 118], [820, 44], [920, 0], [ICE_W, 0]];
  const CREST_U = 610;
  function heightAtU(u) {
    if (u <= 0 || u >= ICE_W) return 0;
    for (let i = 1; i < PROFILE.length; i++) if (u <= PROFILE[i][0]) { const [x0, y0] = PROFILE[i - 1], [x1, y1] = PROFILE[i]; return y0 + (y1 - y0) * (u - x0) / (x1 - x0); }
    return 0;
  }
  // the snow mountain behind the igloo: gentle slopes you can walk up and down
  const MT_W = 1160, MT_H = 232;
  // walking surface: gentle ramp up to a pit (60), a steep cliff (blocks walking) up to the plateau (220). Stones (flat tops) are the stairs.
  const MT_PROFILE = [[0, 0], [200, 56], [290, 60], [700, 60], [701, 220], [1140, 220], [MT_W, 0]];
  const STONES = [{ u: 390, hw: 45, top: 100 }, { u: 510, hw: 45, top: 140 }, { u: 630, hw: 45, top: 180 }];      // heights above the ground line
  const mountX = () => C.MOUNTAIN_X + (G.home ? G.home.grow() : 0);           // playing together, a second house stands in front of the mountain
  const stoneTop = wx => { for (const st of STONES) if (Math.abs(wx - mountX() - st.u) < st.hw) return st.top; return -1; };
  function mountAt(u) {
    if (u <= 0 || u >= MT_W) return 0;
    for (let i = 1; i < MT_PROFILE.length; i++) if (u <= MT_PROFILE[i][0]) { const [x0, y0] = MT_PROFILE[i - 1], [x1, y1] = MT_PROFILE[i]; return y0 + (y1 - y0) * (u - x0) / (x1 - x0); }
    return 0;
  }
  // the playground: a ladder (walk up), a platform and a slide (step off the platform towards the right), plus a trampoline
  const SL_X = C.PLAY_X + 190, SL_W = 300, SL_H = 100;                       // slide structure: ladder foot at u 10, platform u 60..130, ramp down to u 290
  const SL_PROFILE = [[10, 0], [60, SL_H], [130, SL_H], [290, 0]];
  const TR_X = C.PLAY_X + 70, TR_HW = 55, TR_TOP = 30;
  function playAt(wx) {
    const u = wx - SL_X;
    if (u <= 10 || u >= 290) return 0;
    for (let i = 1; i < SL_PROFILE.length; i++) if (u <= SL_PROFILE[i][0]) { const [x0, y0] = SL_PROFILE[i - 1], [x1, y1] = SL_PROFILE[i]; return y0 + (y1 - y0) * (u - x0) / (x1 - x0); }
    return 0;
  }
  const trampTop = wx => Math.abs(wx - TR_X) < TR_HW ? TR_TOP : -1;
  // the way to the moon: every bounce with "up" (held, or pressed in the air) is higher than the last one; the third one flies into space
  const T = { n: 0, press: false, fly: -1, h: 0, camY: 0, space: null, moon: null };
  function flyUp(world) {
    const m = (w, h, tex) => { const q = prop(world, w, h, tex); q.material.opacity = 0; return q; };
    T.spaceTex = T.spaceTex || G.art.moon.spaceTexture(); T.moonTex = T.moonTex || G.art.moon.moonTexture();
    T.fly = 0; T.space = m(1200, 900, T.spaceTex); T.moon = m(420, 420, T.moonTex); G.scenes.prompt(''); G.scenes.toast('Ab ins Weltall!', 2200);
  }
  function endFly(world) { [T.space, T.moon].forEach(q => q && world.removeProp(q)); T.space = T.moon = null; T.fly = -1; T.n = 0; T.press = false; T.camY = 0; world.setCamY(0); }
  const terrain = wx => Math.max(heightAtU(wx - C.ICEBERG_X), mountAt(wx - mountX()), playAt(wx));
  const slopeDown = wx => Math.atan2(-(terrain(wx + 4) - terrain(wx - 4)), 8);   // > 0 when descending to the right

  function icebergTexture() {
    const H = 170 + ICE_PAD;
    return makeTexture(ICE_W, H, g => {
      const y = h => H - ICE_PAD - h;
      const body = q => { q.moveTo(0, y(0) + ICE_PAD); PROFILE.forEach(([x, h]) => q.lineTo(x, y(h))); q.lineTo(ICE_W, y(0) + ICE_PAD); q.closePath(); };
      shaded(g, body, P.bergLit, '#f4f8fa', P.bergShade, 0, ICE_W);
      g.save(); g.beginPath(); body(g); g.clip();
      const r = G.art.rng(21);
      g.strokeStyle = 'rgba(108,151,168,.35)'; g.lineWidth = 3;                 // cracks and facets
      for (let i = 0; i < 9; i++) { const x = 60 + r() * 800; g.beginPath(); g.moveTo(x, y(heightAtU(x)) + 8); g.lineTo(x - 40 - r() * 60, H); g.stroke(); }
      g.fillStyle = 'rgba(108,151,168,.22)'; g.beginPath(); g.moveTo(0, H); g.lineTo(200, y(50)); g.lineTo(420, H); g.fill();
      // polished, slippery chute
      g.strokeStyle = 'rgba(190,226,236,.85)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
      PROFILE.filter(([x]) => x >= CREST_U).forEach(([x, h], i) => { i ? g.lineTo(x, y(h) + 7) : g.moveTo(x, y(h) + 7); }); g.stroke();
      g.restore();
      // snow on top of the walkable ramp
      g.strokeStyle = P.snow; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
      PROFILE.filter(([x]) => x <= CREST_U + 10).forEach(([x, h], i) => { i ? g.lineTo(x, y(h) + 3) : g.moveTo(x, y(h) + 3); }); g.stroke();
      G.art.fadeFoot(g, ICE_W, H, ICE_PAD);
    });
  }
  function mountainTexture() {
    const H = MT_H + ICE_PAD;
    return makeTexture(MT_W, H, g => {
      const y = h => H - ICE_PAD - h;
      const body = q => { q.moveTo(0, y(0) + ICE_PAD); MT_PROFILE.forEach(([x, h]) => q.lineTo(x, y(h))); q.lineTo(MT_W, y(0) + ICE_PAD); q.closePath(); };
      shaded(g, body, P.snowMid, '#f8fbfc', P.bellyShade, 0, MT_W);
      g.save(); g.beginPath(); body(g); g.clip();
      const r = G.art.rng(33);
      g.fillStyle = 'rgba(108,151,168,.22)'; g.beginPath(); g.moveTo(740, y(215)); g.lineTo(1000, y(215)); g.lineTo(880, H); g.lineTo(660, H); g.fill();       // shaded flank
      const cl = g.createLinearGradient(610, 0, 702, 0); cl.addColorStop(0, 'rgba(90,110,130,0)'); cl.addColorStop(1, 'rgba(90,110,130,.55)'); g.fillStyle = cl; g.fillRect(610, y(222), 92, H);   // rock face of the cliff
      g.strokeStyle = 'rgba(108,151,168,.3)'; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) { const x = 120 + r() * 900; g.beginPath(); g.moveTo(x, y(mountAt(x)) + 6); g.lineTo(x - 30 - r() * 40, H); g.stroke(); }
      g.restore();
      g.strokeStyle = P.snow; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
      MT_PROFILE.forEach(([x, h], i) => { i ? g.lineTo(x, y(h) + 3) : g.moveTo(x, y(h) + 3); }); g.stroke();                              // fresh snow on the ridge
      G.art.fadeFoot(g, MT_W, H, ICE_PAD);
    });
  }
  function stoneTexture(h) {         // a boulder with a flat top, standing on the pit floor
    const W = 90;
    return makeTexture(W, h, g => {
      const body = q => { q.moveTo(2, h); q.lineTo(4, 24); q.quadraticCurveTo(6, 8, 24, 7); q.lineTo(W - 24, 7); q.quadraticCurveTo(W - 6, 8, W - 4, 24); q.lineTo(W - 2, h); q.closePath(); };
      shaded(g, body, '#8d9aa5', '#c9d3d9', '#66737e', 2, W - 2);
      g.save(); g.beginPath(); body(g); g.clip(); g.strokeStyle = 'rgba(70,85,100,.35)'; g.lineWidth = 2; const r = G.art.rng(h); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(10 + r() * 70, 20 + r() * 20); g.lineTo(10 + r() * 70, h); g.stroke(); } g.restore();
      g.strokeStyle = P.snow; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, 9); g.lineTo(W - 14, 9); g.stroke();            // snow cap on top
      soft(g, [q => q.ellipse(W / 2, h - 5, W / 2 - 1, 5, 0, 0, 7)], '#eef3f5', 1.5);      // drifted snow at the foot
    });
  }
  function slideTexture() {           // ladder, platform with posts and a coral slide; ground line at canvas y = H - PAD
    const PAD = 6, H = SL_H + 40 + PAD;
    return makeTexture(SL_W, H, g => {
      const y = h => H - PAD - h;
      g.lineCap = 'round'; g.lineJoin = 'round';
      // back posts + support under the ramp
      [[70, SL_H - 6], [122, SL_H - 6]].forEach(([x, h]) => shaded(g, q => q.rect(x - 4, y(h), 8, h), P.wood, P.woodLit, P.woodShade, x - 4, x + 4));
      g.strokeStyle = P.woodShade; g.lineWidth = 7; g.beginPath(); g.moveTo(205, y(2)); g.lineTo(205, y(60)); g.stroke();
      // ramp: thick coral band with a cream rim
      const band = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(130, y(SL_H + 4)); g.quadraticCurveTo(212, y(SL_H - 38), 292, y(6)); g.stroke(); };
      band(16, P.woodShade); band(12, P.cream); band(8, P.coral);
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(136, y(SL_H + 2)); g.quadraticCurveTo(214, y(SL_H - 38), 286, y(8)); g.stroke();
      // platform plank + front posts + rail
      shaded(g, q => q.roundRect ? q.roundRect(54, y(SL_H), 82, 9, 3) : q.rect(54, y(SL_H), 82, 9), P.gold, P.cream, P.ochre, 54, 136);
      [[60, SL_H + 36], [128, SL_H + 36]].forEach(([x, h]) => shaded(g, q => q.rect(x - 4, y(h), 8, h - SL_H + 4), P.wood, P.woodLit, P.woodShade, x - 4, x + 4));
      g.strokeStyle = P.woodLit; g.lineWidth = 6; g.beginPath(); g.moveTo(58, y(SL_H + 30)); g.lineTo(130, y(SL_H + 30)); g.stroke();
      // ladder: two rails and rungs, leaning against the platform
      g.strokeStyle = P.woodShade; g.lineWidth = 6; g.beginPath(); g.moveTo(12, y(0)); g.lineTo(58, y(SL_H - 2)); g.moveTo(26, y(0)); g.lineTo(66, y(SL_H - 2)); g.stroke();
      g.strokeStyle = P.woodLit; g.lineWidth = 5; for (let i = 1; i < 5; i++) { const t = i / 5; g.beginPath(); g.moveTo(12 + 46 * t, y((SL_H - 2) * t)); g.lineTo(26 + 40 * t, y((SL_H - 2) * t)); g.stroke(); }
      g.strokeStyle = P.snow; g.lineWidth = 4; g.beginPath(); g.moveTo(58, y(SL_H + 1)); g.lineTo(100, y(SL_H + 1)); g.stroke();      // a little snow on the plank
    });
  }
  function trampolineTexture() {
    const W = TR_HW * 2 + 20, H = 50, PAD = 4;
    return makeTexture(W, H, g => {
      const y = h => H - PAD - h, x0 = 10, x1 = W - 10;
      g.lineCap = 'round';
      [x0 + 8, x1 - 8].forEach(x => shaded(g, q => q.rect(x - 4, y(TR_TOP - 4), 8, TR_TOP - 4), P.wood, P.woodLit, P.woodShade, x - 4, x + 4));       // legs
      g.strokeStyle = P.woodShade; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const x = x0 + 10 + i * (x1 - x0 - 20) / 8; g.beginPath(); g.moveTo(x, y(TR_TOP - 8)); g.lineTo(x + 3, y(TR_TOP - 12)); g.lineTo(x - 3, y(TR_TOP - 16)); g.lineTo(x, y(TR_TOP - 20)); g.stroke(); }   // springs
      shaded(g, q => q.rect(x0 - 2, y(TR_TOP - 3), x1 - x0 + 4, 7), P.coral, '#e3b0a3', '#a96e60', x0, x1);          // coral mat
      g.strokeStyle = P.cream; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y(TR_TOP + 1)); g.lineTo(x1, y(TR_TOP + 1)); g.stroke();
      [x0 - 2, x1 + 2].forEach(x => { g.fillStyle = P.gold; g.beginPath(); g.arc(x, y(TR_TOP), 4, 0, 7); g.fill(); });
    });
  }
  function poolTexture() {
    const W = C.POOL_W + 70;
    return makeTexture(W, 46, g => {
      soft(g, [q => q.ellipse(W / 2, 24, W / 2 - 2, 16, 0, 0, 7)], P.snowMid, 2.5);
      g.save(); g.beginPath(); g.ellipse(W / 2, 25, W / 2 - 14, 11, 0, 0, 7); g.clip();
      g.fillStyle = G.art.gradient(g, 46, [[0, '#5f93ab'], [1, '#1f3d55']]); g.fillRect(0, 0, W, 46);
      g.strokeStyle = 'rgba(235,245,250,.55)'; g.lineWidth = 2; [[.3, 20], [.55, 27], [.72, 21]].forEach(([k, y]) => { g.beginPath(); g.moveTo(W * k - 18, y); g.quadraticCurveTo(W * k, y - 4, W * k + 18, y); g.stroke(); });
      g.restore();
    });
  }
  function prop(world, w, h, tex) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    return world.addProp(m);
  }

  // ---------- welcome ----------
  let welcomeCam = 0, pals = [], palT = 0, collage = [];
  G.scenes.register({
    id: 'welcome', theme: G.themes.ice, hud: false,
    enter({ world, hero }) {                                   // a boy and a girl penguin play together on the start screen
      hero.rig.visible = false; palT = 0; pals = []; collage = [];
      if (G.worldCards) [['ice', -400, 335, .06], ['city', -325, 225, -.05], ['forest', -430, 130, .04], ['sea', -300, 85, .07], ['airport', 400, 335, -.06], ['woodmtn', 325, 225, .05], ['beach', 430, 130, -.04]].forEach(([k, x, y, r]) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 140), new THREE.MeshBasicMaterial({ map: G.worldCards.frame(k, null, true), transparent: true, depthTest: false, depthWrite: false }));
        m.rotation.z = r; world.addProp(m); collage.push({ m, x, y });
      });
      ['boy', 'girl'].forEach((gender, i) => {
        const g = new THREE.Group(); world.heroSlot.add(g);
        const h = G.Hero(g, { gender, acc: i ? null : 'scarf', base: world.heroSlot.renderOrder + 0.3 + i * 0.05, zs: 0.004 });
        pals.push({ g, h, ph: i * 2.1, jumpT: 0.6 + i * 0.8 });
      });
    },
    exit({ world, hero }) { collage.forEach(c => world.removeProp(c.m)); collage = []; hero.rig.visible = true; pals.forEach(p => p.g.parent && p.g.parent.remove(p.g)); pals = []; },
    update(dt, { world, hero }) {                               // a calm still picture: the boy and the girl stand together, the world does not scroll
      palT += dt; G.input.consumeJump();
      hero.update(dt, 0, false, 0);
      pals.forEach((p, i) => { p.h.setX(i ? 75 : -75); p.h.state.face = i ? -1 : 1; p.h.update(dt, 0, false, 0); });
      // the pictures never cover the title, the buttons or the penguins: pushed outwards on wide screens, pulled in on narrow ones, two tidy columns on tall ones
      const half = world.viewW / 2, tall = world.viewW <= 760;
      collage.forEach((c, i) => { const s = Math.sign(c.x), k = i < 4 ? i : i - 4;
        if (tall) c.m.position.set(s * (k % 2 ? 238 : 222), world.groundY + (i < 4 ? 480 : 430) - k * 118, 0);
        else c.m.position.set(s * Math.max(225, Math.min(Math.abs(c.x) + Math.max(0, Math.min(90, half - 545)), half - 106 - (k % 2) * 14)), world.groundY + c.y, 0); });
      world.setCamera(0, dt);
    },
  });

  // ---------- ice world ----------
  // the friend's house and the two name signs (only while playing together)
  let other = null, otherSig = '', otherMinis = [], signs = [], grown = 0;
  function signTexture(name) {
    return makeTexture(260, 56, g => {
      g.font = '34px "Bebas Neue", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = Math.min(250, g.measureText(name).width + 44);
      g.fillStyle = '#1f3440'; g.strokeStyle = '#e8b66d'; g.lineWidth = 3; g.beginPath(); g.roundRect(130 - w / 2, 4, w, 48, 22); g.fill(); g.stroke();
      g.fillStyle = '#f1e8d3'; g.fillText(name, 130, 30, w - 20);
    });
  }
  function neighbours(world, camX) {
    const f = G.home.friend, names = f ? [G.state.name || 'Ich', G.home.who()] : [];
    const sig = f ? f.sig : '';
    if (sig !== otherSig) {
      otherSig = sig; if (other) other.dispose(); otherMinis.forEach(m => world.removeProp(m));
      other = f ? G.home.as(() => G.Igloo(world)) : null;
      otherMinis = f ? G.home.as(() => Array.from({ length: Math.min(5, f.i.home) }, () => prop(world, 72, 54, G.art.itemTexture('home')))) : [];
    }
    otherMinis.forEach((m, i) => m.position.set(G.home.miniX(i, true) - camX, world.groundY - 8 + 27, 0));
    [0, 1].forEach(i => {
      let s = signs[i];
      if (s && s.name !== names[i]) { world.removeProp(s.m); s = signs[i] = null; }
      if (!s && names[i]) s = signs[i] = { name: names[i], m: prop(world, 260, 56, signTexture(names[i])) };
      if (s) s.m.position.set((i ? G.home.theirs() : G.home.mine()) - camX, world.groundY + 232, 0);
    });
    if (other) other.update(G.home.theirs(), camX);
  }
  function dropNeighbours(world) { if (other) other.dispose(); signs.forEach(s => s && world.removeProp(s.m)); otherMinis.forEach(m => world.removeProp(m)); other = null; otherMinis = []; otherSig = ''; signs = []; }
  let stationM = null, heroX = 0, sliding = false, slideKind = 'hole', slideProp = null, trampProp = null, homeProps = [], stayProps = [], slideV = 0, igloo = null, berg = null, mountain = null, hole = null, citySign = null, lastCam = 0, spots = [], logs = [], stoneProps = [], logTex = null, prevFloor = 0;
  const holeCx = C.POOL_X + C.POOL_W / 2;
  function enterHole(ctx) { ctx.hero.setSlide(null); sliding = false; G.scenes.prompt(''); ctx.transition('sea', { vx: 120 }); }
  const goCity = ctx => { G.scenes.prompt(''); ctx.transition('city', {}); };
  G.scenes.register({
    id: 'ice', theme: G.themes.ice, hud: true,
    hint: 'Pfeiltasten oder A / D zum Laufen, Leertaste oder W zum Springen, E an Eisloch und Iglu',
    enter(ctx, opts) {
      const { world } = ctx;
      igloo = G.Igloo(world);
      mountain = prop(world, MT_W, MT_H + ICE_PAD, mountainTexture());
      stoneProps = STONES.map(st => ({ st, m: prop(world, 90, st.top - 60 + 20, stoneTexture(st.top - 60 + 20)) }));
      berg = prop(world, ICE_W, 170 + ICE_PAD, icebergTexture());
      hole = prop(world, C.POOL_W + 70, 46, poolTexture());
      citySign = prop(world, 152, 128, G.art.signTexture('STADT'));
      homeProps = [0, 1, 2, 3, 4].map(() => prop(world, 72, 54, G.art.itemTexture('home')));                  // the mini houses of the animals, next to the igloo
      stayProps = [];                                                                                      // (chicks that stay at their house are drawn by followers.js)
      stationM = prop(world, 616, 322, G.station.texture());
      slideProp = prop(world, SL_W, SL_H + 46, slideTexture());
      trampProp = prop(world, TR_HW * 2 + 20, 50, trampolineTexture());
      spots = [
        { sickOk: true, cx: holeCx, halfW: (C.POOL_W + 70) / 2 + 30, reach: C.HOLE_REACH, text: 'Loch antippen oder E drücken', farText: 'Geh näher ans Loch', go: enterHole, mesh: hole },
        { sickOk: true, cx: C.CITY_SIGN_X, halfW: 90, reach: C.HOLE_REACH, text: '', farText: '', go: goCity, mesh: citySign },
      ];
      spots.push({ get cx() { return G.home.miniMid(); }, halfW: 260, yMax: 100, get reach() { return G.state.items.home > 0 ? 150 : 0; }, noPulse: true,
        text: () => G.state.chicks < 1 ? 'Mini-Häuser der Küken' : G.state.chicksStay ? 'Küken rufen (E)' : 'Küken ins Haus schicken (E)', farText: 'Geh näher zu den Mini-Häusern',
        go: () => { if (G.state.activeChicks() < 1) { G.scenes.toast(G.state.chicks < 1 ? 'Du hast noch kein Küken' : 'Deine Küken brauchen erst ein Mini-Haus'); return; } const stay = !G.state.chicksStay; G.state.setChicksStay(stay); G.scenes.toast(stay ? 'Die Küken bleiben im Haus' : 'Die Küken laufen dir nach'); }, mesh: homeProps[0] });
      spots.push({ get cx() { return G.home.mine(); }, halfW: 180, yMax: 230, reach: 240, noPulse: true, text: () => G.paint.form().ins + ' gehen (E)', farText: 'Geh näher ans Haus', go: ctx => { G.scenes.prompt(''); ctx.transition('igloo', {}); }, mesh: igloo.mesh });
      spots.push({ sickOk: false, get cx() { return G.home.friend ? G.home.theirs() : -1e6; }, halfW: 180, yMax: 230, get reach() { return G.home.friend ? 240 : 0; }, noPulse: true,
        text: () => 'Haus von ' + G.home.who() + ' besuchen (E)', farText: 'Geh näher ans Haus', go: ctx => { G.scenes.prompt(''); ctx.transition('igloo', { visit: true }); } });
      spots.push(G.station.spot(stationM, 'ice')); G.treasure.place(world, 'ice', spots, { ground: terrain, floor: () => prevFloor });
      logTex = logTex || G.art.logTexture();
      logs = C.WOOD_X.map((x, i) => ({ x, back: 0, rot: ((i * 37) % 11 - 5) * 0.012, m: prop(world, 76, 34, logTex) }));
      sliding = false; slideV = 0; prevFloor = 0; grown = G.home.grow();
      const start = Math.max(C.HERO_MARGIN, cameraFor(0, L, world.viewW) - C.HERO_HOME * world.viewW);
      heroX = opts.spawn === 'station' ? G.station.spawnX('ice') : opts.spawn === 'space' ? TR_X : opts.spawn === 'pool' ? C.POOL_X + C.POOL_W + 90 : opts.spawn === 'city' ? C.CITY_SIGN_X - 170 : opts.spawn === 'igloo' ? G.home.mine() - 260 : opts.spawn === 'friend' ? (G.home.theirs() || G.home.mine()) - 260 : start;
      T.n = 0; T.press = false; T.fly = -1; T.camY = 0;
      if (opts.spawn === 'space') { const st = ctx.hero.state; st.grounded = false; st.y = 900; st.vy = 0; ctx.hero.setX((heroX - cameraFor(heroX, L + grown, world.viewW)) / C.HERO_SCALE); }      // back from the moon: falls onto the trampoline
      G.iceDebug = { tramp: T, setX(x) { heroX = x; }, x: () => heroX, floor: () => prevFloor, ahead: dx => Math.max(terrain(heroX + dx), stoneTop(heroX + dx)) };
    },
    exit({ world }) { G.scenes.prompt(''); endFly(world); dropNeighbours(world); igloo && igloo.dispose(); G.iceCam = null; [berg, mountain, hole, citySign, slideProp, trampProp, stationM].concat(homeProps, stayProps).forEach(m => m && world.removeProp(m)); logs.forEach(l => world.removeProp(l.m)); stoneProps.forEach(p => world.removeProp(p.m)); logs = []; stoneProps = []; igloo = berg = mountain = hole = citySign = null; },
    // tap / click on the hole or the signpost: use it if the penguin is close, otherwise say so
    pointer(sx, sy, ctx) {
      if (T.fly >= 0) return true;
      const spot = G.hotspots.tapped(spots, sx, sy, lastCam, ctx.world.groundY - ctx.world.camY);
      if (!spot) return false;
      if (sliding) return true;
      if (G.hotspots.active([spot], heroX)) spot.go(ctx);
      else { G.scenes.prompt(spot.farText); setTimeout(() => { if (G.scenes.current.id === 'ice') { const a = G.hotspots.active(spots, heroX); G.scenes.prompt(a ? G.scenes.label(a) : ''); } }, 1400); }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE, st = hero.state;
      let move = 0, jump = G.input.consumeHop();
      const grow = G.home.grow(), len = L + grow;
      if (grow !== grown) { if (heroX > C.MOUNTAIN_X + grown - 60) heroX += grow - grown; grown = grow; }     // the mountain moves: whoever stands on it moves with it
      if (T.fly >= 0) jump = false;                             // on the way to the moon: no steering
      else if (sliding) {                                       // weeee: no steering, just gravity down the chute
        const phi = slopeDown(heroX);
        if (phi > 0.12) slideV += (560 * Math.sin(phi) + 80) * dt; else slideV -= 500 * dt;
        heroX += slideV * dt;
        hero.setSlide(Math.max(0, phi)); move = 0.04; jump = false;
        if ((slideKind === 'play' ? heroX >= SL_X + 296 : heroX >= holeCx - 10) || slideV < 30) { sliding = false; hero.setSlide(null); }   // comes to rest at the hole
      } else {
        const input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
        let nx = Math.min(len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, heroX + input * C.WALK_SPEED * dt));
        const absH = prevFloor + st.y * SC;
        if (terrain(nx) > absH + 14) nx = heroX;                          // a cliff wall: you have to hop onto the stones
        move = nx !== heroX ? input : input * 0.04;             // at a wall: keep facing, stop the walk cycle
        heroX = nx;
        if (st.grounded && input > 0 && heroX > C.ICEBERG_X + CREST_U + 6 && heroX < C.ICEBERG_X + 905) { sliding = true; slideKind = 'hole'; slideV = 160; }
        if (st.grounded && input > 0 && heroX > SL_X + 134 && heroX < SL_X + 160 && playAt(heroX) > 20) { sliding = true; slideKind = 'play'; slideV = 150; }   // stepped off the platform onto the slide   // only when stepping over the crest towards the hole; walking up the chute from the igloo side is fine
      }
      const camX = cameraFor(heroX, len, world.viewW), sx = (heroX - camX) / SC;
      if (sliding) hero.setX(sx); else hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14));
      // floor under the penguin: the ground, or a stone top if the penguin is above it (stones are one-way platforms)
      let floor = terrain(heroX), onTramp = false;
      if (!sliding) {
        const absH = prevFloor + st.y * SC, sT = stoneTop(heroX);
        if (sT >= 0 && sT > floor && absH >= sT - 4) floor = sT;
        const tT = trampTop(heroX); onTramp = tT >= 0 && tT > floor && absH >= tT - 30; if (onTramp) floor = tT;
        if (st.grounded && floor < prevFloor - 1 && prevFloor - floor > 26) { st.grounded = false; st.vy = 0; st.y = (prevFloor - floor) / SC; }       // walked off an edge: fall
        else if (st.grounded) st.y = 0;     // small drops (walking down a slope) stay glued to the floor
        else st.y = (absH - floor) / SC;                                                                                  // keep the height while the floor changes
      }
      prevFloor = floor;
      if (T.fly >= 0) { T.fly += dt; st.grounded = false; st.vy = 1500 + 1100 * T.fly; }     // faster and faster
      else if (!st.grounded && jump) T.press = true;            // "up" in the air (held, or tapped again) gives the next bounce more speed
      hero.update(dt, move, jump, floor);
      if (!sliding && onTramp && st.grounded) {                 // boing!
        T.n = T.press || G.input.jumpHeld ? T.n + 1 : 0; T.press = false;
        if (T.n >= C.TRAMP_V.length && G.state.sick) { T.n = C.TRAMP_V.length - 1; G.scenes.toast('Du bist krank: erst zum Arzt'); }
        st.grounded = false; st.coyote = st.jumpBuf = 0; st.squash = -0.25;
        if (T.n >= C.TRAMP_V.length) flyUp(world); else { st.vy = C.TRAMP_V[T.n]; if (T.n) G.scenes.toast(T.n === 1 ? 'Höher!' : 'Noch höher!', 900); }
      } else if (st.grounded) { T.n = 0; T.press = false; }
      const high = floor + st.y * SC;                           // high up the camera goes along
      T.camY += (Math.max(0, high - (T.fly >= 0 ? 130 : 290)) - T.camY) * Math.min(1, dt * (T.fly >= 0 ? 9 + 14 * Math.min(1, T.fly) : 9)); if (T.camY < 0.5) T.camY = 0; world.setCamY(T.camY);
      if (T.fly >= 0) {
        const k = T.fly / C.LAUNCH_SECONDS, s = Math.max(world.viewW / 1200, world.viewH / 900) * 1.35;
        T.space.scale.set(s, s, 1); T.space.position.set(0, T.camY + world.viewH / 2 + (0.5 - k) * 900 * s * 0.24, 0); T.space.material.opacity = Math.max(0, Math.min(1, (k - 0.12) / 0.4));
        T.moon.material.opacity = Math.max(0, Math.min(1, (k - 0.4) / 0.2)); T.moon.scale.setScalar(0.5 + k * 0.7); T.moon.position.set(0, T.camY + world.viewH * (1.35 - 0.5 * k), 0);
        if (k >= 1) ctx.transition('moon', {});
      }
      world.setCamera(camX, dt);
      lastCam = camX; igloo.update(G.home.mine(), camX); neighbours(world, camX);
      G.iceCam = camX; stationM.position.set(C.STATION_X.ice - camX, world.groundY - 8 + 161, 0);
      homeProps.forEach((m, i) => { m.visible = i < G.state.items.home; m.position.set(G.home.miniX(i) - camX, world.groundY - 8 + 27, 0); });
      slideProp.position.set(SL_X + SL_W / 2 - camX, world.groundY - 6 + (SL_H + 46) / 2, 0);
      trampProp.position.set(TR_X - camX, world.groundY - 4 + 25, 0);
      berg.position.set(C.ICEBERG_X + ICE_W / 2 - camX, world.groundY - ICE_PAD + (170 + ICE_PAD) / 2, 0);
      mountain.position.set(mountX() + MT_W / 2 - camX, world.groundY - ICE_PAD + (MT_H + ICE_PAD) / 2, 0);
      stoneProps.forEach(p => p.m.position.set(mountX() + p.st.u - camX, world.groundY + 60 - 13 + (p.st.top - 60 + 20) / 2, 0));
      hole.position.set(holeCx - camX, world.groundY - 6, 0);
      citySign.position.set(C.CITY_SIGN_X - camX, world.groundY - 8 + 64, 0);
      // logs: pick up by walking over them (they lie there again after a while)
      const now = performance.now();
      logs.forEach(l => {
        const here = now >= l.back, lx = l.x + grow; l.m.visible = here;
        l.m.position.set(lx - camX - 26, world.groundY + 12 + terrain(lx - 26), 0); l.m.rotation.z = l.rot;
        if (here && !G.state.sick && Math.abs(heroX - (lx - 26)) < C.WOOD_PICKUP && hero.state.y < 40) { l.back = now + C.WOOD_RESPAWN_SEC * 1000; G.state.add('wood', 1); G.scenes.toast('+1 Holz'); }
      });
      // the nearest hotspot: prompt, pulse and keyboard use (E)
      const act = sliding || T.fly >= 0 ? null : G.hotspots.active(spots, heroX);
      G.scenes.prompt((act && G.scenes.label(act)) || (T.fly < 0 && trampTop(heroX) >= 0 ? 'Pfeil nach oben halten: immer höher!' : ''));
      spots.forEach(sp => !sp.noPulse && sp.mesh.scale.setScalar(sp === act ? 1 + Math.sin(performance.now() / 220) * 0.04 : 1));
      if (G.input.consumeUse() && act) act.go(ctx);
    },
  });
})(window.G);
