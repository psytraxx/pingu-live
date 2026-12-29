// scene-train.js — the railway: a station in every world (E at the station opens the timetable), a short train ride and the arrival at the chosen world.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, RIDE_SECONDS = 5;
  const WORLDS = { ice: 'Eiswelt', city: 'Stadt', airport: 'Flugplatz', forest: 'Wald', woodmtn: 'Berg', magic: 'Zauberschule', beach: 'Südsee', sea: 'Meer' };
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false, from = null, openedAt = 0;
  // little postcards of the worlds, drawn once for the timetable buttons
  const CARDS = {
    ice(g) { const k = g.createLinearGradient(0, 0, 0, 100); k.addColorStop(0, '#8fb4cf'); k.addColorStop(1, '#dce9f0'); g.fillStyle = k; g.fillRect(0, 0, 160, 100);
      g.fillStyle = '#eef5f8'; g.beginPath(); g.moveTo(0, 70); g.lineTo(50, 30); g.lineTo(90, 62); g.lineTo(120, 40); g.lineTo(160, 70); g.lineTo(160, 100); g.lineTo(0, 100); g.fill();
      g.fillStyle = '#a9cfe0'; g.beginPath(); g.moveTo(14, 76); g.lineTo(28, 46); g.lineTo(44, 76); g.fill(); g.fillStyle = '#fff'; g.fillRect(0, 84, 160, 16);
      g.fillStyle = '#2b3138'; g.beginPath(); g.ellipse(112, 80, 9, 13, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(112, 83, 5, 8, 0, 0, 7); g.fill(); },
    city(g) { g.fillStyle = '#9fb7cb'; g.fillRect(0, 0, 160, 100); g.fillStyle = '#f2f6f8'; g.fillRect(0, 82, 160, 18);
      [['#6d8fa8', 8], ['#c0715f', 52], ['#d9b673', 96]].forEach(([c, x]) => { g.fillStyle = c; g.fillRect(x, 48, 44, 36); g.fillStyle = '#f2f6f8'; g.beginPath(); g.moveTo(x - 4, 50); g.lineTo(x + 22, 30); g.lineTo(x + 48, 50); g.fill(); g.fillStyle = '#f3d79a'; g.fillRect(x + 8, 58, 10, 12); g.fillRect(x + 26, 58, 10, 12); }); },
    forest(g) { g.fillStyle = '#6a8aa6'; g.fillRect(0, 0, 160, 100); g.fillStyle = '#eef5f8'; g.fillRect(0, 84, 160, 16);
      [[20, 70], [52, 80], [86, 66], [122, 78], [146, 72]].forEach(([x, y]) => { g.fillStyle = '#2f5a4a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x, y - 40 + i * 14); g.lineTo(x - 16 - i * 4, y - 12 + i * 14 - 2); g.lineTo(x + 16 + i * 4, y - 12 + i * 14 - 2); g.fill(); } g.fillStyle = '#5a4636'; g.fillRect(x - 2, y + 14, 4, 8); });
      g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(130, 20, 8, 0, 7); g.fill(); },
    airport(g) { g.fillStyle = '#8fb4cf'; g.fillRect(0, 0, 160, 100); g.fillStyle = '#e9eff2'; g.fillRect(0, 70, 160, 30); g.fillStyle = '#6a7380'; g.fillRect(0, 78, 160, 14);
      g.fillStyle = '#fff'; for (let x = 8; x < 160; x += 30) g.fillRect(x, 84, 16, 3);
      g.fillStyle = '#f4f7f8'; g.beginPath(); g.ellipse(80, 52, 36, 9, -0.1, 0, 7); g.fill(); g.fillStyle = '#c9776b'; g.beginPath(); g.moveTo(66, 50); g.lineTo(98, 38); g.lineTo(102, 40); g.lineTo(78, 52); g.fill(); g.fillRect(108, 36, 4, 14); },
    woodmtn(g) { g.fillStyle = '#9fbdd2'; g.fillRect(0, 0, 160, 100); g.fillStyle = '#e8eff3'; g.beginPath(); g.moveTo(10, 100); g.lineTo(80, 12); g.lineTo(150, 100); g.fill();
      g.fillStyle = '#2f5a4a'; [[40, 84], [60, 70], [104, 74], [124, 86]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x - 11, y); g.lineTo(x + 11, y); g.fill(); });
      g.fillStyle = '#c9776b'; g.fillRect(80, 4, 2, 14); g.fillRect(82, 4, 10, 6); },
    magic(g) { const k = g.createLinearGradient(0, 0, 0, 100); k.addColorStop(0, '#3f4d78'); k.addColorStop(1, '#d3b3b4'); g.fillStyle = k; g.fillRect(0, 0, 160, 100); g.fillStyle = '#f6e6bd'; [[18, 16], [46, 30], [132, 14], [146, 38], [30, 48]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); });
      [[52, 44, 16, 22], [104, 40, 16, 22], [78, 26, 20, 26]].forEach(([x, y, w, r]) => { g.fillStyle = '#8c9fb2'; g.fillRect(x - w / 2, y, w, 90 - y); g.fillStyle = '#4b5f8a'; g.beginPath(); g.moveTo(x - w / 2 - 4, y); g.lineTo(x, y - r); g.lineTo(x + w / 2 + 4, y); g.fill(); g.fillStyle = '#f2c27a'; g.fillRect(x - 2, y + 10, 5, 9); });
      g.fillStyle = '#8c9fb2'; g.fillRect(48, 62, 60, 26); g.fillStyle = '#f2c27a'; g.beginPath(); g.arc(78, 78, 7, Math.PI, 0); g.fill(); g.fillRect(71, 78, 14, 10); g.fillStyle = '#e9eef4'; g.fillRect(0, 86, 160, 14); },
    beach(g) { const k = g.createLinearGradient(0, 0, 0, 100); k.addColorStop(0, '#8fd0e0'); k.addColorStop(1, '#d8f0f0'); g.fillStyle = k; g.fillRect(0, 0, 160, 100);
      g.fillStyle = '#4fb6c4'; g.fillRect(0, 52, 160, 22); g.fillStyle = '#f2dfae'; g.beginPath(); g.moveTo(0, 72); g.quadraticCurveTo(80, 60, 160, 72); g.lineTo(160, 100); g.lineTo(0, 100); g.fill();
      g.strokeStyle = '#8a6b52'; g.lineWidth = 4; g.beginPath(); g.moveTo(118, 90); g.quadraticCurveTo(124, 60, 112, 36); g.stroke(); g.fillStyle = '#4f9a5a'; [[-22, -2], [-10, -10], [8, -10], [22, -2]].forEach(([dx, dy]) => { g.beginPath(); g.ellipse(112 + dx, 38 + dy, 16, 5, dx * .03, 0, 7); g.fill(); });
      g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(34, 22, 9, 0, 7); g.fill(); },
    sea(g) { const k = g.createLinearGradient(0, 0, 0, 100); k.addColorStop(0, '#4f9bc0'); k.addColorStop(1, '#1f5a86'); g.fillStyle = k; g.fillRect(0, 0, 160, 100);
      g.fillStyle = '#e8d9b0'; g.fillRect(0, 90, 160, 10); g.fillStyle = '#f08a6a'; g.beginPath(); g.ellipse(50, 50, 14, 8, 0, 0, 7); g.moveTo(64, 50); g.lineTo(76, 42); g.lineTo(76, 58); g.fill();
      g.fillStyle = '#f2c14a'; g.beginPath(); g.ellipse(112, 34, 11, 6, 0, 0, 7); g.moveTo(123, 34); g.lineTo(132, 28); g.lineTo(132, 40); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)'; [[30, 20, 4], [92, 70, 3], [60, 78, 5], [136, 64, 3]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); },
  };
  document.querySelectorAll('#train [data-w]').forEach(b => { const c = document.createElement('canvas'); c.width = 160; c.height = 100; c.className = 'card'; const f = CARDS[b.dataset.w]; if (f) { const g = c.getContext('2d'); f(g); g.strokeStyle = '#2f3a40'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 157, 97); } b.insertBefore(c, b.firstChild); });
  function frameTex(k, here, plain) {
    const c = document.createElement('canvas'); c.width = 200; c.height = plain ? 140 : 170; const g = c.getContext('2d');
    g.fillStyle = '#7a5a3e'; g.fillRect(0, 0, 200, 140); g.fillStyle = '#c9a56a'; g.fillRect(6, 6, 188, 128);
    g.save(); g.translate(20, 16); g.scale(1.0, 1.0); g.beginPath(); g.rect(0, 0, 160, 100); g.clip(); CARDS[k](g); g.restore();
    if (k === here) { g.fillStyle = 'rgba(30,36,42,.55)'; g.fillRect(20, 16, 160, 100); }
    if (plain) return new THREE.CanvasTexture(c);
    g.fillStyle = '#f1e8d3'; g.textAlign = 'center'; g.font = '30px "Bebas Neue", Impact, sans-serif'; g.fillStyle = '#1f2a33'; g.fillRect(14, 141, 172, 29); g.fillStyle = '#f1e8d3';
    G.art.fitText(g, k === here ? 'HIER BIST DU' : WORLDS[k].toUpperCase(), 100, 157, 156);
    return new THREE.CanvasTexture(c);
  }
  G.worldCards = { frame: frameTex };
  const DEST = ['ice', 'city', 'airport', 'forest', 'woodmtn', 'magic'];
  function render() { document.querySelectorAll('#train [data-w]').forEach(b => { const k = b.dataset.w; b.disabled = k === from; b.querySelector('small').textContent = k === from ? 'Hier bist du' : 'Gratis'; }); }
  function show(here) { from = here; open = true; openedAt = performance.now(); G.ui.modal = true; G.scenes.prompt(''); $('train').hidden = false; render(); $('train').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('train').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  document.querySelectorAll('#train [data-w]').forEach(b => b.addEventListener('click', () => {
    if (performance.now() - openedAt < 400 || b.dataset.w === from) return;
    const to = b.dataset.w; hide();
    if (G.scenes.current.id === 'trainride') { R.to = to; R.pick = false; R.t = 0; R.shown = -1; } else G.scenes.ctx.transition('trainride', { to });
  }));
  $('trainClose').addEventListener('click', () => { hide(); if (G.scenes.current.id === 'trainride' && R.pick) { R.to = from; R.pick = false; R.t = 99; } });
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || (e.code === 'KeyE' && performance.now() - openedAt > 400))) { e.preventDefault(); $('trainClose').click(); } });
  // a station spot + prop for any scene: returns { spot } (the scene positions the mesh itself)
  G.station = {
    open: show,
    spot(mesh, here) { const cx = C.STATION_X[here]; return { cx, halfW: 308, yMax: 322, reach: 364, noPulse: true, text: 'Bahnhof: Zug fahren (E)', farText: 'Geh näher zum Bahnhof', go: c => { G.scenes.prompt(''); c.transition('trainride', { pick: here }); }, mesh }; },
    spawnX(here) { return C.STATION_X[here] + (here === 'ice' ? 210 : -56); },
    texture: () => G.art.train.stationTexture(),
  };

  // ---------- the ride: seats, round windows with the world rushing by ----------
  const R = { len: 1300, x: 0, t: 0, to: 'city', done: false, shown: -1, items: [], cam: 0 };
  const mesh = (world, w, h, tex) => world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })));
  function arrive(ctx) {
    if (R.done) return; R.done = true; G.scenes.prompt('');
    G.scenes.toast('Angekommen: ' + WORLDS[R.to]); ctx.transition(R.to, { spawn: 'station' });
  }
  G.scenes.register({
    id: 'trainride', theme: G.themes.wagon, hud: true,
    hint: 'Gute Fahrt! E, Leertaste oder Tippen: Fahrt überspringen',
    enter(ctx, opts) {
      const { world } = ctx; R.to = opts && opts.to || 'city'; R.t = 0; R.done = false; R.shown = -1; R.items = [];
      for (let i = 0; i < 6; i++) { const m = mesh(world, 170, 140, G.art.wagon.benchTexture()); R.items.push({ m, x: 200 + i * 200, y: 66 }); }
      R.x = 120; R.pick = !!(opts && opts.pick); R.from = R.pick ? opts.pick : null; R.frames = [];
      if (R.pick) { R.to = opts.pick; DEST.forEach((k, i) => { const m = mesh(world, 118, 100, frameTex(k, R.from)); R.items.push({ m, x: 200 + i * 200, y: 189 }); R.frames.push({ k, x: 200 + i * 200 }); }); }
    },
    exit({ world }) { G.scenes.prompt(''); R.items.forEach(i => world.removeProp(i.m)); R.items = []; },
    pointer(sx, sy, ctx) {
      if (!R.pick) { arrive(ctx); return true; }
      const camX = G.cameraFor(R.x, R.len, ctx.world.viewW);
      let best = null; R.frames.forEach(f => { const d = Math.abs(f.x - camX - sx); if (d < 85 && f.k !== R.from && (!best || d < best.d)) best = { f, d }; });
      if (best) { R.to = best.f.k; R.pick = false; R.t = 0; R.shown = -1; } return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, SC = C.HERO_SCALE;
      const jump = G.input.consumeJump(), input = (G.input.right ? 1 : 0) - (G.input.left ? 1 : 0);
      const nx = Math.min(R.len - C.HERO_MARGIN, Math.max(C.HERO_MARGIN, R.x + input * C.WALK_SPEED * dt));
      const move = nx !== R.x ? input : input * 0.04; R.x = nx;
      const camX = G.cameraFor(R.x, R.len, world.viewW), sx = (R.x - camX) / SC;
      hero.setX(hero.x + (sx - hero.x) * Math.min(1, dt * 14)); hero.update(dt, move, jump, 0); world.setCamera(camX, dt);
      R.items.forEach(i => i.m.position.set(i.x - camX, world.groundY - 8 + i.y, 0));
      if (R.pick) { if (G.scenes.prompt) G.scenes.prompt('Tippe ein Bild an: Wohin soll der Zug fahren? (E: bleiben)'); if (G.input.consumeUse()) { R.to = R.from; R.pick = false; R.t = 99; } return; }
      R.t += dt; const left = Math.max(0, Math.ceil(RIDE_SECONDS - R.t));
      if (left !== R.shown) { R.shown = left; G.scenes.prompt('Zugfahrt nach ' + WORLDS[R.to] + ' … noch ' + left + ' (E: überspringen)'); }
      if (G.input.consumeUse() || R.t >= RIDE_SECONDS) arrive(ctx);
    },
  });
})(window.G);
