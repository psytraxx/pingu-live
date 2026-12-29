// hero.js — the penguin, built as a cut-out puppet: separate flat sprites on pivots,
// animated with simple maths (idle bob, walk cycle, jump squash & stretch).
window.G = window.G || {};
(function (G) {
  const { PALETTE: P, INK, INK_RAW, makeTexture, blob, circle, ellipse, poly } = G.art;
  // The penguin: round and compact, seen in three-quarter view. Body and head are ONE sprite
  // (no gaps); only feet, flippers and eyes are separate so they can move.
  const BACK = P.back, BACK_L = P.backLight, BELLY = P.belly, BELLY_S = P.bellyShade, FOOT = P.foot, FLIP = P.flipper;

  function part(w, h, draw, px, py) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: makeTexture(w, h, draw), transparent: true, depthTest: false, depthWrite: false }));
    mesh.position.set((0.5 - px) * w, (py - 0.5) * h, 0); // so the group origin is the pivot
    const g = new THREE.Group(); g.add(mesh); g.userData.mesh = mesh;
    return g;
  }

  function Hero(slot, opts) {   // opts (optional) = a mini penguin chick: { gender, acc, base, zs }, or the other player: { look: true, base, zs } (dressed with dress())
    const rig = new THREE.Group(); slot.add(rig);
    const body = new THREE.Group(); rig.add(body);
    const parts = [], tinted = [], eyes = [];
    function add(parent, p, x, y, z) { p.position.set(x, y, 0); p.userData.z = z; parent.add(p); parts.push(p); return p; }

    const foot = () => part(32, 16, g => {
      blob(g, [g2 => { g2.moveTo(4, 2); g2.lineTo(26, 2); g2.quadraticCurveTo(31, 8, 28, 13); g2.quadraticCurveTo(23, 10, 20, 14); g2.quadraticCurveTo(16, 10, 12, 14); g2.quadraticCurveTo(8, 10, 3, 13); g2.quadraticCurveTo(1, 7, 4, 2); g2.closePath(); }], FOOT, 2.5);
    }, .4, .1);
    const flipper = (mirror) => part(26, 52, g => {
      g.save(); if (mirror) { g.translate(26, 0); g.scale(-1, 1); }
      blob(g, [g2 => { g2.moveTo(16, 3); g2.bezierCurveTo(24, 10, 22, 34, 12, 49); g2.bezierCurveTo(6, 44, 3, 22, 8, 6); g2.quadraticCurveTo(11, 2, 16, 3); g2.closePath(); }], FLIP, 2.5);
      g.restore();
    }, .5, .06);

    // far flipper peeks out behind the body (animated as "tail")
    const tail = add(body, flipper(true), 44, 70, 0);
    const farBack = new THREE.Group(), farFront = new THREE.Group(); rig.add(farBack, farFront);
    const nearBack = add(rig, foot(), -12, 14, 3);
    const nearFront = add(rig, foot(), 14, 14, 3);

    const egg = g => { g.moveTo(55, 4); g.bezierCurveTo(88, 4, 104, 40, 104, 76); g.bezierCurveTo(104, 106, 84, 122, 55, 122); g.bezierCurveTo(26, 122, 6, 106, 6, 76); g.bezierCurveTo(6, 40, 22, 4, 55, 4); g.closePath(); };
    const drawBody = rainbow => g => {      // rainbow: the colourful look after the "Bunttrank" (magic school)
      blob(g, [egg], BACK, 3);
      g.save(); g.beginPath(); egg(g); g.clip();
      const bg = g.createLinearGradient(10, 10, 100, 60); bg.addColorStop(0, BACK); bg.addColorStop(1, BACK_L);
      if (rainbow) { const rb = g.createLinearGradient(0, 4, 24, 122); ['#c98b7b', '#dba86a', '#d9c684', '#8fb890', '#7fb0c4', '#8f86a8'].forEach((c, i) => rb.addColorStop(i / 5, c)); g.fillStyle = rb; } else g.fillStyle = bg;
      g.fillRect(0, 0, 110, 126);
      // pale face mask + belly as one shape
      const bl = g.createLinearGradient(24, 0, 100, 0); bl.addColorStop(0, BELLY_S); bl.addColorStop(.3, BELLY); bl.addColorStop(1, '#f7f8f4');
      g.fillStyle = bl; g.beginPath();
      g.arc(50, 48, 20, 0, 7); g.moveTo(96, 48); g.arc(77, 48, 19, 0, 7);
      g.moveTo(100, 86); g.ellipse(63, 86, 37, 38, 0, 0, 7); g.fill();
      g.fillRect(36, 52, 58, 30);
      // soft shadow under the chin
      
      g.restore();
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); egg(g); g.stroke();
      // rosy cheeks + small rounded beak
      g.fillStyle = P.cheek; g.beginPath(); g.ellipse(40, 64, 7, 4.5, 0, 0, 7); g.ellipse(90, 63, 6, 4, 0, 0, 7); g.fill();
      blob(g, [g2 => { g2.moveTo(60, 56); g2.quadraticCurveTo(72, 52, 84, 59); g2.quadraticCurveTo(72, 66, 60, 62); g2.quadraticCurveTo(57, 59, 60, 56); g2.closePath(); }], FOOT, 2.5);
      g.strokeStyle = P.beakLine; g.lineWidth = 1.5; g.beginPath(); g.moveTo(62, 59); g.lineTo(82, 59); g.stroke();
    };
    const bodySprite = add(body, part(110, 126, drawBody(false), .5, .5), 0, 70, 2), plainMap = bodySprite.userData.mesh.material.map; let rainbowMap = null;

    // near flipper in front of the body (animated as "scarfTail")
    const scarfTail = add(body, flipper(false), -44, 72, 4);

    // the head group only carries the eyes (the face itself is painted on the body sprite)
    const head = new THREE.Group(); head.position.set(8, 85, 0); body.add(head);
    function eye(dx, dy, r) {
      const e = part(r * 2, r * 2.3, g => {
        g.fillStyle = P.eye; g.beginPath(); g.ellipse(r, r * 1.15, r * .9, r * 1.08, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(r * 1.3, r * .7, r * .32, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(r * .7, r * 1.55, r * .14, 0, 7); g.fill();
      }, .5, .5);
      add(head, e, dx, dy, 6);
      eyes.push({ pupil: e, cx: dx, cy: dy, r: .8, ph: eyes.length * 2.4 });
    }
    eye(-13, 0, 8.5); eye(14, 0, 8);

    // clothes from the shop (shown when bought)
    const mk = (tex, w, h) => part(w, h, g => g.drawImage(tex.image, 0, 0, w, h), .5, .5);
    const hat = add(head, mk(G.art.itemTexture('hat'), 64, 56), -9, 46, 7);
    const bow = add(head, mk(G.art.itemTexture('bow'), 60, 40), -8, 50, 7);
    const scarf = add(body, mk(G.art.itemTexture('scarf'), 96, 50), 6, 36, 5);
    const bootL = add(nearBack, mk(G.art.itemTexture('boots'), 34, 22), 0, 0, 4), bootR = add(nearFront, mk(G.art.itemTexture('boots'), 34, 22), 0, 0, 4);
    bootL.position.set(1, 1, 0); bootR.position.set(1, 1, 0);
    const pack1 = add(body, mk(G.art.itemTexture('pack1'), 40, 50), -50, 56, -1), pack2 = add(body, mk(G.art.itemTexture('pack2'), 40, 50), -50, 56, -1);   // backpacks sit on the back
    const case1 = add(body, mk(G.art.itemTexture('case1'), 50, 44), -58, 20, 6), case2 = add(body, mk(G.art.itemTexture('case2'), 50, 44), -58, 20, 6);   // a suitcase carried in the hand
    const pop = add(body, mk(G.art.cinema.popcornTexture(), 40, 48), -40, 54, 5);
    const glasses = add(head, mk(G.art.itemTexture('glasses'), 58, 26), 0, 0, 8), crown = add(head, mk(G.art.itemTexture('crown'), 52, 36), -8, 50, 7), flower = add(head, mk(G.art.itemTexture('flower'), 34, 34), 20, 50, 8);
    const wand = add(body, mk(G.art.itemTexture('wand'), 28, 62), 54, 62, 6); wand.rotation.z = -0.35;
    const tuch = add(body, mk(G.art.itemTexture('tuch1'), 90, 47), 6, 36, 5), tuchMaps = [];       // neckerchief of the magic school house
    const showTuch = i => { tuch.visible = i > 0; if (i > 0) tuch.userData.mesh.material.map = tuchMaps[i] || (tuchMaps[i] = makeTexture(90, 47, g => g.drawImage(G.art.itemTexture('tuch' + i).image, 0, 0, 90, 47))); };
    const broom = add(rig, part(190, 44, g => G.art.magic.drawBroom(g), .5, .5), 6, 20, 2.5); broom.visible = false;       // only while flying (updateFly)
    const wearMini = () => { const a = opts.acc;
      hat.visible = a === 'hat'; crown.visible = a === 'crown'; flower.visible = a === 'flower'; glasses.visible = a === 'glasses'; scarf.visible = a === 'scarf';
      bow.visible = opts.gender === 'girl' && a !== 'hat' && a !== 'crown';
      [case1, case2, pack1, pack2, pop, bootL, bootR, wand, tuch].forEach(p => { p.visible = false; }); };
    const dress = (W, gender, sick, popcorn) => { glasses.visible = crown.visible = flower.visible = false; pop.visible = !!popcorn; bodySprite.userData.mesh.material.color.set(sick ? 0xb9d9a0 : 0xffffff);   // a greenish tint when sick
       hat.visible = W('hat'); bow.visible = gender === 'girl' && !W('hat');   // a bought hat replaces the bow
      case1.visible = W('case1'); case2.visible = W('case2') && !W('case1');
      pack1.visible = W('pack1'); pack2.visible = W('pack2') && !W('pack1');
      wand.visible = W('wand'); showTuch([1, 2, 3, 4].find(i => W('tuch' + i)) || 0);
      scarf.visible = W('scarf') && !tuch.visible; bootL.visible = bootR.visible = W('boots'); };
    const wear = () => dress(k => G.state.wears(k), G.state.gender, G.state.sick, G.state.popcorn);
    if (opts && opts.look) dress(() => false, 'boy', false, false); else if (opts) wearMini(); else { wear(); G.state.on(wear); }

    // draw order: assign renderOrder (the world leaves a gap for us)
    const base = opts && opts.base != null ? opts.base : slot.renderOrder + 1, zs = opts && opts.zs || 1;
    parts.forEach(p => { p.userData.mesh.renderOrder = base + p.userData.z * zs; });

    const st = { size: 1, jumpBuf: 0, coyote: 0, phase: 0, t: 0, y: 0, vy: 0, grounded: true, face: 1, squash: 0, blink: 0 };

    // speed: -1..1 walking input, wantJump: boolean
    function update(dt, move, wantJump, ground = 0) {
      broom.visible = false;
      st.t += dt; st.ground = ground;
      if (move !== 0) st.face += (Math.sign(move) - st.face) * Math.min(1, dt * 18);
      rig.scale.x = st.face >= 0 ? 1 : -1; // flip, no squish: sprites snap
      // jump buffer (a press just before landing still counts) + coyote time (a press just after leaving an edge still counts)
      st.jumpBuf = wantJump ? 0.16 : Math.max(0, st.jumpBuf - dt);
      st.coyote = st.grounded ? 0.12 : Math.max(0, st.coyote - dt);
      if (st.jumpBuf > 0 && (st.grounded || st.coyote > 0)) { st.vy = st.jumpV || 1180; st.grounded = false; st.coyote = 0; st.jumpBuf = 0; st.squash = -0.18; if (st.y < 0) st.y = 0; }
      if (!st.grounded) {
        st.vy -= 4200 * (st.grav || 1) * dt; st.y += st.vy * dt;
        if (st.y <= 0) { st.y = 0; st.vy = 0; st.grounded = true; st.squash = 0.22; }
      }
      st.squash *= Math.pow(0.0005, dt);
      const walking = Math.abs(move) > 0.05 && st.grounded;
      if (walking) st.phase += dt * 11;
      const s = Math.sin(st.phase), c = Math.cos(st.phase);
      const air = !st.grounded;

      // legs
      const swing = walking ? 0.3 : 0;
      farBack.rotation.z = air ? 0.7 : s * swing;      nearBack.rotation.z = air ? -0.4 : -s * swing;
      farFront.rotation.z = air ? -0.9 : -s * swing;   nearFront.rotation.z = air ? 0.5 : s * swing;
      // body bob (idle breathing when still)
      const bob = walking ? Math.abs(c) * 6 : Math.sin(st.t * 2.4) * 2;
      body.position.y = bob;
      body.rotation.z = air ? Math.max(-0.2, Math.min(0.25, st.vy / 3000)) : (walking ? s * 0.07 : 0);
      head.rotation.z = 0;
      const flap = 0.12 + Math.sin(st.t * (walking ? 11 : 2.4)) * (walking ? 0.18 : 0.06) + (air ? 0.7 : 0);
      tail.rotation.z = flap;               // far flipper (right side) opens outward
      scarfTail.rotation.z = -flap;         // near flipper (left side) mirrors it
      // dancing (beach party): hop on the beat, sway, flippers up, feet stepping. Any walking or jumping stops it.
      let danceRot = 0, danceHop = 0;
      if (st.dance && st.grounded && !walking) {
        const ph = Math.PI * 2 * (G.music && G.music.playing ? G.music.beats() : st.t * 118 / 60);
        danceHop = Math.abs(Math.sin(ph / 2)) * 16; danceRot = Math.sin(ph / 2) * 0.14;
        tail.rotation.z = 1.25 + Math.sin(ph) * 0.35; scarfTail.rotation.z = -(1.25 + Math.sin(ph + 1.6) * 0.35);
        farBack.rotation.z = Math.sin(ph / 2) * 0.5; nearBack.rotation.z = -Math.sin(ph / 2) * 0.5; farFront.rotation.z = -Math.sin(ph / 2) * 0.4; nearFront.rotation.z = Math.sin(ph / 2) * 0.4;
        head.rotation.z = Math.sin(ph / 2 + 1) * 0.12;
      }
      // squash & stretch on the whole puppet
      const stretch = air ? Math.min(0.15, Math.abs(st.vy) / 5000) : st.squash;
      rig.scale.y = 1 + stretch; rig.scale.x *= (1 - stretch * .6); const Z = st.size; rig.scale.multiplyScalar(Z);      // size: magic potions (giant / tiny)
      // colour change: hue drifts slowly, and hopping gives a burst
      st.hue = (st.hue || 0.3) + dt * 0.04 + (wantJump && st.vy > 0 ? 0.12 : 0);
      const col = new THREE.Color().setHSL(st.hue % 1, 0.34, 0.66);
      tinted.forEach(m => m.color.copy(col));
      // eyes wander independently
      eyes.forEach(e => {
        const ax = Math.sin(st.t * 1.3 + e.ph) * e.r, ay = Math.cos(st.t * 1.9 + e.ph * 1.7) * e.r * .7;
        e.pupil.position.set(e.cx + ax + 1.5, e.cy + ay, 0);
      });
      const SC = G.CONFIG.HERO_SCALE, py = (G.groundTop + ground) / SC + st.y;
      if (st.slide != null) {            // lying belly-down on a slope, head first
        const phi = st.slide, th = -(Math.PI / 2 + phi);
        st.face = 1; rig.scale.set(Z, Z, 1); rig.rotation.z = th;
        rig.position.x += Z * (34 * Math.sin(phi) + 70 * Math.sin(th));
        rig.position.y = py + Z * (34 * Math.cos(phi) - 70 * Math.cos(th));
        farBack.rotation.z = farFront.rotation.z = 0; nearBack.rotation.z = 0.5; nearFront.rotation.z = 0.7;
        tail.rotation.z = 0.9; scarfTail.rotation.z = -0.9;
      } else { rig.rotation.z = danceRot; rig.position.y = py + danceHop; }
    }

    // Swimming: horizontal torpedo pose. (sx, sy) = where the body centre should be, in world units.
    function updateSwim(dt, vx, vy, sx, sy) {
      const SC = G.CONFIG.HERO_SCALE, Z = st.size; broom.visible = false;
      st.t += dt;
      if (Math.abs(vx) > 10) st.face += (Math.sign(vx) - st.face) * Math.min(1, dt * 10);
      const f = st.face >= 0 ? 1 : -1, pitch = Math.max(-0.55, Math.min(0.55, vy / 260)), th = f * (-Math.PI / 2 + pitch);
      rig.scale.set(f * Z, Z, 1); rig.rotation.z = th; body.position.y = 0; body.rotation.z = 0; head.rotation.z = 0;
      rig.position.x = sx / SC + 70 * Z * Math.sin(th);
      rig.position.y = sy / SC - 70 * Z * Math.cos(th);
      const speed = Math.hypot(vx, vy), flap = Math.sin(st.t * (5 + speed / 28));
      tail.rotation.z = 0.7 + flap * 0.45; scarfTail.rotation.z = -(0.7 + flap * 0.45);
      nearBack.rotation.z = 0.25 + Math.sin(st.t * 6) * 0.15; nearFront.rotation.z = 0.35 + Math.sin(st.t * 6 + 1) * 0.15;
      farBack.rotation.z = farFront.rotation.z = 0;
      eyes.forEach(e => e.pupil.position.set(e.cx + Math.sin(st.t * 1.3 + e.ph) * e.r, e.cy + Math.cos(st.t * 1.9 + e.ph * 1.7) * e.r * .7, 0));
    }
    // Flying on the broom: sitting upright, leaning into the wind. (sx, sy) = the point under the feet, in world units.
    function updateFly(dt, vx, vy, sx, sy) {
      const SC = G.CONFIG.HERO_SCALE, Z = st.size; st.t += dt; broom.visible = true; st.grounded = false; st.slide = null;
      if (Math.abs(vx) > 14) st.face += (Math.sign(vx) - st.face) * Math.min(1, dt * 10);
      const f = st.face >= 0 ? 1 : -1, go = Math.min(1, Math.abs(vx) / 300);
      rig.scale.set(f * Z, Z, 1); rig.rotation.z = f * Math.max(-0.35, Math.min(0.35, vy / 700)); rig.position.x = sx / SC; rig.position.y = sy / SC + Math.sin(st.t * 2.6) * 4;
      body.position.y = 2; body.rotation.z = -0.16 * go; head.rotation.z = 0;
      nearBack.rotation.z = -0.5 - go * .3; nearFront.rotation.z = -0.3 - go * .3; farBack.rotation.z = farFront.rotation.z = 0;
      const w = Math.sin(st.t * 9) * .08 * go; tail.rotation.z = 0.5 + w; scarfTail.rotation.z = -(0.35 + go * .35 + w);
      eyes.forEach(e => e.pupil.position.set(e.cx + Math.sin(st.t * 1.3 + e.ph) * e.r + 1.5, e.cy + Math.cos(st.t * 1.9 + e.ph * 1.7) * e.r * .7, 0));
    }
    function setRainbow(on) { if (!!st.rainbow === !!on) return; st.rainbow = !!on; bodySprite.userData.mesh.material.map = on ? rainbowMap || (rainbowMap = makeTexture(110, 126, drawBody(true))) : plainMap; }
    function reset() {
      broom.visible = false;
      st.y = 0; st.vy = 0; st.grounded = true; st.slide = null; st.squash = 0; st.grav = st.jumpV = 0;     // grav / jumpV: only the moon sets its own (0 = normal)
     
      rig.rotation.z = 0; rig.scale.set((st.face >= 0 ? 1 : -1) * st.size, st.size, 1);
    }
    function setSlide(phi) { st.slide = phi; }
    function tint(col) { bodySprite.userData.mesh.material.color.set(col); }      // a chick turns green when it is starving
    function setDance(on) { st.dance = !!on; }

    return { rig, update, updateSwim, updateFly, setRainbow, reset, setSlide, setDance, dress, tint, state: st, setX(x) { rig.position.x = x; }, get x() { return rig.position.x; } };
  }
  G.Hero = Hero;
})(window.G);
