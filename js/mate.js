// mate.js — the other player: a second penguin that moves like the one on the other device, with a name above it, plus the "Zu zweit" chip that says where they are.
// Positions are sent in world coordinates about 15 times a second and shown ~0.13 s late, so that the movement is smooth. Works in every scene (hook: world.camX).
// Everything that arrives is checked here before it is used (numbers, lengths, known places) and only ever shown as text.
window.G = window.G || {};
(function (G) {
  const PLACES = { ice: 'Eiswelt', sea: 'Meer', city: 'Stadt', igloo: 'Haus', seahouse: 'Unterwasserhaus', foyer: 'Kino', saal: 'Kino', airport: 'Flugplatz', terminal: 'Flughafen', flight: 'Flugzeug', petshop: 'Haustierladen',
    beach: 'Südsee', forest: 'Wald', observatory: 'Sternwarte', woodmtn: 'Waldberg', trainride: 'Zug', moon: 'Mond', magic: 'Zauberschule', school: 'Grosse Halle', stairs: 'Treppenhaus', library: 'Bibliothek', classroom: 'Klassenzimmer', cellar: 'Tränkekeller', common: 'Gemeinschaftsraum', welcome: 'Startbild' };
  const CLOTHES = ['hat', 'scarf', 'boots', 'pack1', 'pack2', 'case1', 'case2', 'wand', 'tuch1', 'tuch2', 'tuch3', 'tuch4'];
  const SEND_MS = 66, DELAY = 130, AWAY_MS = 60000;
  const $ = id => document.getElementById(id), tag = $('mateTag'), chip = $('duoBtn'), chipText = $('duoText');
  const num = (v, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };

  G.Mate = function (world, hero) {
    const SC = G.CONFIG.HERO_SCALE;
    let h = null, g = null, look = null, buf = [], clockOff = null, place = null, away = false, paused = false;
    let shown = null, sentAt = 0, sentLook = '', awaySince = 0, wasAir = false, px = 0;

    // ---------- sending ----------
    const room = () => { const c = G.scenes.current; return c ? { s: c.id, b: c.sub ? c.sub() : 0 } : { s: 'welcome', b: 0 }; };
    function sendLook() {
      const m = { k: 'look', n: G.state.name, g: G.state.gender, w: CLOTHES.filter(k => G.state.wears(k)), s: !!G.state.sick, p: !!G.state.popcorn, e: G.magic.effect }, j = JSON.stringify(m);
      if (j !== sentLook) { sentLook = j; G.net.send(m); }
    }
    function sendPose(now) {
      if (now - sentAt < SEND_MS) return; sentAt = now;
      const st = hero.state, r = room(), rd = v => Math.round(v * 100) / 100;
      G.net.send({ k: 'p', t: Math.round(now), s: r.s, b: r.b, x: rd(hero.rig.position.x * SC + world.camX), y: rd(hero.rig.position.y * SC), r: rd(hero.rig.rotation.z), f: hero.rig.scale.x >= 0 ? 1 : -1,
        m: r.s === 'sea' ? 1 : r.s === 'magic' && G.magic.flying ? 3 : st.slide != null ? 2 : 0, a: st.grounded ? 0 : 1, v: Math.round(st.vy), d: st.dance ? 1 : 0, z: G.paused ? 1 : 0, gr: Math.round(st.ground || 0), hy: Math.round(st.y) });
    }
    G.state.on(() => { if (G.net.status === 'on') sendLook(); });

    // ---------- receiving ----------
    function takeLook(d) {
      const first = !look;
      look = { name: String(d.n || '').trim().slice(0, 12) || 'Pinguin', gender: d.g === 'girl' ? 'girl' : 'boy', wear: CLOTHES.filter(k => Array.isArray(d.w) && d.w.includes(k)), sick: !!d.s, pop: !!d.p, effect: ['big', 'small', 'rainbow'].includes(d.e) ? d.e : '' };
      G.mateName = look.name; tag.textContent = look.name; if (h) dress();
      if (first) { G.scenes.toast(look.name + ' ist da!'); G.duo && G.duo.arrived(); }
    }
    function takePose(d, now) {
      if (!Object.prototype.hasOwnProperty.call(PLACES, d.s)) return;
      const p = { t: num(d.t, 0, 1e13), x: num(d.x, -2000, 20000), y: num(d.y, -500, 5000), r: num(d.r, -7, 7), f: d.f < 0 ? -1 : 1, m: num(d.m, 0, 3) | 0, a: !!d.a, v: num(d.v, -5000, 5000), d: !!d.d, gr: num(d.gr, -500, 1000), hy: num(d.hy, -2000, 3000) }, key = d.s + '/' + (num(d.b, 0, 99) | 0);
      paused = !!d.z;
      if (!place || place.key !== key) { place = { id: d.s, key }; buf = []; }          // they went somewhere else: no gliding from the old spot
      const o = now - p.t; clockOff = clockOff === null || o < clockOff ? o : clockOff + (o - clockOff) * 0.01;   // the two clocks differ: take the fastest message as the reference
      if (buf.length && p.t <= buf[buf.length - 1].t) return;
      buf.push(p); if (buf.length > 40) buf.shift();
    }
    function forget() { look = place = null; buf = []; clockOff = null; away = paused = false; sentLook = ''; where = ''; if (g) g.visible = false; tag.hidden = true; }
    G.net.on((type, d) => {
      if (type === 'hello') { forget(); sentAt = 0; sendLook(); }
      else if (type === 'gone') { if (look) G.scenes.toast(look.name + ' ist weg'); forget(); }
      else if (type === 'data' && d.k === 'look') takeLook(d);
      else if (type === 'data' && d.k === 'p') takePose(d, performance.now());
      showChip();
    });

    // ---------- drawing ----------
    function dress() { h.dress(k => look.wear.includes(k), look.gender, look.sick, look.pop); h.setRainbow(look.effect === 'rainbow'); }
    function build() {                                    // the same puppet as the own penguin, drawn just behind it (and behind the chicks)
      g = new THREE.Group(); world.heroSlot.add(g);
      h = G.Hero(g, { look: true, base: world.heroSlot.renderOrder - 0.45, zs: 0.004 }); dress();
    }
    function sample(at) {
      let i = buf.length - 1; while (i > 0 && buf[i].t > at) i--;
      const a = buf[i], b = buf[i + 1]; if (!b || at <= a.t) return a;
      const k = Math.min(1, (at - a.t) / (b.t - a.t));
      if (Math.abs(b.x - a.x) > 300 || (a.m === 1 && a.f !== b.f)) return a;                 // jumped or turned round while swimming: switch, do not glide
      return { ...a, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: Math.abs(b.r - a.r) < 1.2 ? a.r + (b.r - a.r) * k : a.r };
    }
    function draw(dt, now) {
      let p = sample(now - clockOff - DELAY); if (away) p = { ...p, a: false, d: false };          // nothing new arrives: stand still where they were
      h.state.size += (G.magic.sizeOf(look.effect) - h.state.size) * Math.min(1, dt * 3);
      const st = h.state, v = (p.x - px) / Math.max(dt, 1e-3); px = p.x;
      const moving = Math.abs(v) > 25 && Math.abs(v) < 4000;
      if (p.m === 1) { h.setSlide(null); h.updateSwim(dt, v, 0, 0, 0); }
      else if (p.m === 3) { st.face = p.f; h.updateFly(dt, v, 0, 0, 0); }
      else if (p.m === 2) { h.setSlide(0.5); h.update(dt, 0.04, false, 0); }
      else {
        h.setSlide(null); h.setDance(p.d); st.face = p.f;
        if (p.a) { st.grounded = false; st.y = 1000; st.vy = p.v; } else { if (wasAir) st.squash = 0.22; st.grounded = true; st.y = 0; st.vy = 0; }
        wasAir = p.a; h.update(dt, moving && !p.a ? p.f : 0, false, 0);
      }
      h.rig.position.set(0, 0, 0); h.rig.rotation.z = p.r; h.rig.scale.x = Math.abs(h.rig.scale.x) * p.f;
      // shown exactly where they are: the two penguins may stand in front of each other, the name tag stays visible
      const x = p.x - world.camX;
      // the water surface depends on the screen height: on a flat screen the friend may be higher than the picture, keep them visible
      const y = p.m === 1 ? Math.min(p.y, world.viewH - 110) : p.y;
      g.position.set(x / SC, y / SC, 0);
      return { x, y, p };
    }
    // the name stays on the screen: if the friend is outside the picture it waits at the edge and points to them
    function label(at) {
      const half = world.viewW / 2, left = at.x < -half, right = at.x > half;
      const text = (left ? '← ' : '') + look.name + (away || paused ? ' · Pause' : '') + (right ? ' →' : '');
      if (tag.textContent !== text) tag.textContent = text;
      const w = tag.offsetWidth / 2 + 8, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      tag.style.left = clamp((at.x / world.viewW + 0.5) * innerWidth, w, innerWidth - w) + 'px';
      tag.style.top = clamp((1 - (at.y - world.camY + 108) / world.viewH) * G.stageH(), 180, innerHeight - 130) + 'px';
    }
    let chipNow = '', where = '';
    function showChip() {
      const s = G.net.status, n = look && look.name;
      const t = s === 'waiting' ? 'Code ' + G.net.code : s === 'opening' || s === 'joining' || s === 'retry' ? 'Verbinde …' : s === 'on' && n ? where || n : 'Zu zweit';
      if (t !== chipNow) { chipNow = t; chipText.textContent = t; chip.setAttribute('aria-label', 'Zu zweit spielen (Taste G): ' + t); }
      chip.classList.toggle('live', s === 'on' && !!n && !away);
    }
    // the friend's chicks follow the friend's penguin (same code as the own ones)
    const rig = { position: { x: 0, y: 0 }, rotation: { z: 0 }, scale: { x: 1 } }, state = { y: 0, ground: 0, grounded: true, slide: null, dance: false };
    const chicks = G.Followers(world, { rig, state }, {
      get here() { return !!shown; },
      get n() { const f = G.home.friend; return f ? f.chicks.length : 0; }, get list() { const f = G.home.friend; return f ? f.chicks : []; },
      get stay() { const f = G.home.friend; return !!(f && f.stay); }, miniX: i => G.home.miniX(i, true),
    });
    function frame(dt) {                                  // called every frame, also while a window is open or the game is paused
      shown = null; update(dt);
      if (shown) {
        rig.position.x = g.position.x; rig.position.y = g.position.y; rig.rotation.z = h.rig.rotation.z; rig.scale.x = h.rig.scale.x;
        Object.assign(state, { y: shown.hy, ground: shown.gr, grounded: !shown.a, slide: shown.m === 2 ? 0.5 : null, dance: shown.d });
      }
      if (!G.paused) chicks.update(dt);
    }
    function update(dt) {
      if (G.net.status !== 'on') { if (g) g.visible = false; return; }
      const now = performance.now(); sendLook(); sendPose(now);
      if (!look || !place) return;
      away = G.net.silent;                                // tab hidden or device asleep: the line is still there but nothing arrives
      awaySince = away ? awaySince || now : 0; const longAway = away && now - awaySince > AWAY_MS;     // after a minute they are no longer shown standing around
      const r = room(), cur = G.scenes.current, here = !longAway && cur && cur.hud && place.key === r.s + '/' + r.b && buf.length > 0;
      if (here && !g) build();
      if (g) g.visible = !!here; tag.hidden = !here;
      where = look.name + ': ' + PLACES[place.id];
      if (here) { const at = draw(dt, now); shown = at.p; label(at); const x = at.x, edge = world.viewW / 2; where = x < -edge ? '← ' + look.name : x > edge ? look.name + ' →' : look.name + ' ist hier'; }
      if (away || paused) where = look.name + ': Pause';
      showChip();
    }
    return { frame, get debug() { return { look, place, away, buf, visible: !!(g && g.visible), g }; } };
  };
})(window.G);
