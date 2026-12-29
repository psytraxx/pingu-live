// scene-sea.js — the underwater world. The penguin swims freely; the way back to the ice is the OBERWELT sign (the surface is only a border).
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG; let L = C.SEA_LENGTH;                 // longer while a friend's house stands there too
  let x = 0, y = 0, vx = 0, vy = 0;
  let fish = [], trash = [], bubbles = [], bubbleTex = null, fishTex = null, sign = null, signTex = null, lastCam = 0, prompt = null;
  const nearSign = () => Math.abs(x - C.SIGN_X) < C.HOLE_REACH && y < 112 + 280;
  // ---- the underwater house (and the friend's when playing together): js/art-seahouse.js, inside: scene 'seahouse' ----
  let homes = [], homeSig = null;                                                  // { m, sign, other }
  const homeText = o => (!o.other && !G.state.sea.own ? 'Haus kaufen: ' + C.SEAHOUSE_PRICE + ' Münzen (E)' : o.other ? 'Haus von ' + G.home.who() + ' besuchen (E)' : G.state.inHouse('sea', () => G.paint.form().ins) + ' gehen (E)');
  const homeX = o => G.home.seaX(o.other);
  const nearHome = () => (y < 112 + 300 ? homes.find(o => Math.abs(x - homeX(o)) < 190) : null);
  function goIn(ctx, o) {
    if (G.state.sick) { G.scenes.toast('Du bist krank: erst zum Arzt in der Stadt'); return; }
    if (!o.other && !G.state.sea.own) {
      if (G.state.buySeaHouse()) G.scenes.toast('Das Unterwasserhaus gehört jetzt dir!', 3000); else G.scenes.toast('Du brauchst ' + C.SEAHOUSE_PRICE + ' Münzen', 2500);
      return;
    }
    showPrompt(''); ctx.transition('seahouse', o.other ? { visit: true } : {});
  }
  function buildHomes(world) {
    const f = G.home.friend, own = G.state.sea.own, sig = own + (f ? f.sig + G.home.who() + G.state.name + G.net.role : ''); if (sig === homeSig) return; dropHomes(world); homeSig = sig; L = C.SEA_LENGTH + (f ? C.SEAHOUSE_NEXT : 0);
    const A = G.art.seahouse, tex = () => A.outsideTexture();
    const add = (other, t) => { const o = { other, m: mesh(world, A.W, A.H, t, false), sign: f || !own ? mesh(world, 260, 56, G.art.nameSign(!other && !own ? 'ZU VERKAUFEN' : other ? G.home.who() : G.state.name || 'Ich'), false) : null }; o.m.renderOrder -= .1; if (o.sign) o.sign.renderOrder += .1; homes.push(o); };        // fish and bottles swim in front of the house, never in front of its name
    G.state.inHouse('sea', () => { add(false, tex()); if (f && f.sea.own) add(true, G.home.as(tex)); });
  }
  function dropHomes(world) { homes.forEach(o => { world.removeProp(o.m); if (o.sign) world.removeProp(o.sign); }); homes = []; homeSig = null; }
  const PROMPT = 'Oberwelt antippen oder E drücken';
  function showPrompt(text) { prompt = prompt || document.getElementById('prompt'); prompt.textContent = text || ''; prompt.classList.toggle('on', !!text); }
  const goUp = ctx => { showPrompt(''); ctx.transition('ice', { spawn: 'pool' }); };

  function mesh(world, w, h, tex, front) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    return world.addProp(m, front);
  }

  const offSign = o => { if (Math.abs(o.x - C.SIGN_X) < 110) o.y = Math.max(o.y, 320); else if (homes.some(h => Math.abs(o.x - homeX(h)) < 210)) o.y = Math.max(o.y, 440); };      // a bottle never hides the signpost
  G.scenes.register({
    id: 'sea', theme: G.themes.sea, hud: true,
    hint: 'Pfeiltasten oder WASD, Leertaste: nach oben, E an Schild und Haus',
    enter(ctx, opts) {
      const { world } = ctx, r = G.art.rng(77); buildHomes(world);
      fishTex = fishTex || [['#c98b6b', '#f0e2c4'], ['#7fa6b2', '#e4eef0'], ['#d8c37a', '#f4eed8']].map(([a, b]) => G.art.fishTexture(a, b));
      bubbleTex = bubbleTex || G.art.bubbleTexture();
      fish = Array.from({ length: 9 }, (_, i) => {
        const s = 0.8 + r() * .7;
        return { m: mesh(world, 60 * s, 34 * s, fishTex[i % 3], false), x: r() * L, y: 220 + r() * 260, v: (r() > .5 ? 1 : -1) * (40 + r() * 70), ph: r() * 6, par: .9 };
      });
      const tints = ['#9fc9b8', '#c9a27a', '#8fb4d4'];       // glass bottles only
      trash = Array.from({ length: C.TRASH_COUNT }, (_, i) => { const [w, h] = G.art.trashSize.bottle; return { m: mesh(world, w, h, G.art.trashTexture('bottle', tints[i % 3]), false), x: 250 + (i + .1 + r() * .6) * (L - 400) / C.TRASH_COUNT, y: 170 + r() * 300, ph: r() * 6, rot: (r() - .5) * .8 }; });
      trash.forEach(offSign);
      bubbles = Array.from({ length: 22 }, () => ({ m: mesh(world, 14, 14, bubbleTex, true), x: r() * 2000, y: r() * 600, v: 30 + r() * 40, ph: r() * 6, s: .5 + r() * 1.2 }));
      signTex = signTex || G.art.signTexture('OBERWELT');
      sign = mesh(world, 152, 128, signTex, false);
      G.magic.seaSpell = () => { const near = fish.filter(f => Math.abs(f.x - x) < world.viewW / 2); near.forEach(f => { f.magic = 9; }); return near.map(f => ({ x: f.x, y: f.m.position.y })); };
      G.seaDebug = { setPos(a, b) { x = a; y = b; vx = vy = 0; }, fish: () => fish, trash: () => trash };
      x = C.SEA_START_X || 420; y = world.viewH - 150; vx = Math.min(opts.vx || 0, 160) * .4; vy = -140;
      if (opts.spawn === 'house' || opts.spawn === 'friend') { x = G.home.seaX(opts.spawn === 'friend') - 215; y = world.groundY + 110; vx = vy = 0; }
    },
    exit({ world }) { dropHomes(world); fish.concat(bubbles, trash).forEach(o => world.removeProp(o.m)); world.removeProp(sign); fish = []; trash = []; bubbles = []; sign = null; showPrompt(''); },
    // tap / click the signpost: go up if close, otherwise say so
    pointer(sx, sy, ctx) {
      const h = homes.find(o => Math.abs(sx - (homeX(o) - lastCam)) < 170 && sy > ctx.world.groundY - 10 && sy < ctx.world.groundY + 225);
      if (h) {
        if (nearHome() === h) goIn(ctx, h); else { showPrompt('Schwimm näher ans Haus'); setTimeout(() => { if (G.scenes.current.id === 'sea') showPrompt(''); }, 1400); }
        return true;
      }
      const cx = C.SIGN_X - lastCam;
      if (Math.abs(sx - cx) > 90 || sy < ctx.world.groundY - 20 || sy > ctx.world.groundY + 150) return false;
      if (nearSign()) goUp(ctx); else { showPrompt('Schwimm näher ans Schild'); setTimeout(() => { if (G.scenes.current.id === 'sea') showPrompt(nearSign() ? PROMPT : ''); }, 1400); }
      return true;
    },
    update(dt, ctx) {
      const { world, hero } = ctx, input = G.input; buildHomes(world);
      const surfaceY = world.viewH - 120, floorY = world.groundY + 36;
      const ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const stroke = input.consumeJump();
      vx += (ix * 240 - vx) * Math.min(1, dt * 3.5);
      if (input.jumpHeld) vy = Math.min(230, vy + 600 * dt);
      else if (input.down) vy = Math.max(-230, vy - 560 * dt);
      else vy += (-80 - vy) * Math.min(1, dt * 1.6);             // gentle sinking
      if (stroke) vy = Math.max(vy, 170);
      x = Math.min(L - 60, Math.max(60, x + vx * dt)); y += vy * dt;
      if (y >= surfaceY) { y = surfaceY; vy = Math.min(vy, 0); }   // the surface is a border: the way back is the OBERWELT sign only
      if (y <= floorY) { y = floorY; vy = Math.max(vy, 0); vx *= 0.92; }
      const camX = G.cameraFor(x, L, world.viewW); lastCam = camX;
      sign.position.set(C.SIGN_X - camX, world.groundY - 8 + 64, 0);
      homes.forEach(o => { o.m.position.set(homeX(o) - camX, world.groundY - 20 + G.art.seahouse.H / 2, 0); if (o.sign) o.sign.position.set(homeX(o) - camX, world.groundY + 258, 0); });
      const near = nearSign(), home = near ? null : nearHome(); showPrompt(near ? PROMPT : home ? homeText(home) : ''); sign.scale.setScalar(near ? 1 + Math.sin(performance.now() / 220) * 0.03 : 1);
      if (input.consumeUse() && (near || home)) { if (near) { goUp(ctx); return; } goIn(ctx, home); }
      hero.updateSwim(dt, vx, vy, x - camX, y);
      world.setCamera(camX, dt);
      const t = performance.now() / 1000;
      fish.forEach(f => {
        f.up = (f.up || 0) + ((f.magic > 0 ? 1 : 0) - (f.up || 0)) * Math.min(1, dt * 2); f.magic = Math.max(0, (f.magic || 0) - dt);      // enchanted with the wand (G.magic.seaSpell): it floats up and hangs there, turning softly
        const fy = f.y + (world.viewH - 215 - f.y) * f.up * .8 + Math.sin(t * 1.3 + f.ph) * 14;
        if (Math.hypot(f.x - x, fy - y) < C.CATCH_RADIUS) {            // swum into it: caught! it reappears far away
          G.state.add('fish', 1); G.scenes.toast('+1 Fisch');
          f.x = (x + (Math.random() > .5 ? 1 : -1) * (650 + Math.random() * 300) + L) % L; f.y = 220 + Math.random() * 260;
        }
        f.x += f.v * dt * (1 - f.up * .92); if (f.x > L + 80) f.x = -80; if (f.x < -80) f.x = L + 80;
        f.m.position.set(f.x - camX, fy, 0); f.m.rotation.z = Math.sin(t * 2 + f.ph) * .3 * f.up; f.m.scale.x = f.v > 0 ? -1 : 1;
      });
      trash.forEach(o => {                                          // floating junk: swim into it to pick it up
        const oy = o.y + Math.sin(t * 1.1 + o.ph) * 10;
        if (!G.state.sick && Math.hypot(o.x - x, oy - y) < C.CATCH_RADIUS) {
          G.state.add('trash', 1); G.scenes.toast(G.state.sick ? 'Dir ist schlecht! Geh zum Arzt in der Stadt' : '+1 Flasche');
          o.x = (x + (Math.random() > .5 ? 1 : -1) * (500 + Math.random() * 300) + L) % L; o.y = 170 + Math.random() * 300; offSign(o);
        }
        o.m.visible = !G.state.sick; o.m.position.set(o.x - camX, oy, 0); o.m.rotation.z = o.rot + Math.sin(t * .8 + o.ph) * .15;
      });
      const span = world.viewW + 200;
      bubbles.forEach(b => {
        b.y += b.v * dt; if (b.y > world.viewH + 20) { b.y = -10; b.x = Math.random() * 2000; }
        const sx = ((((b.x - camX * 1.1) % span) + span) % span) - span / 2;
        b.m.position.set(sx + Math.sin(t * 2 + b.ph) * 8, b.y, 0); b.m.scale.setScalar(b.s);
      });
    },
  });
})(window.G);
