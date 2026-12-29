// followers.js — hatched penguin chicks. Each chick is a half-size copy of the penguin puppet (own gender and accessory, saved in G.state.chickList).
// They follow the penguin through every world (walking, swimming, sliding) with a small delay; chicks that were told to stay wait in front of their mini igloo in the ice world.
window.G = window.G || {};
(function (G) {
  const MAX = 5, MINI = 0.5;
  G.Followers = function (world, hero) {
    const slot = world.heroSlot, SC = G.CONFIG.HERO_SCALE;
    const chicks = [];                                           // { sig, g, h (mini hero), x, y, init, face, mode }
    const hist = []; let t = 0, lastX = 0, lastScene = null;
    function sample(delay) { const want = t - delay; for (let i = hist.length - 1; i >= 0; i--) if (hist[i].t <= want) return hist[i]; return hist[0]; }
    function build(i, data) {
      const g = new THREE.Group(); g.scale.setScalar(MINI); g.visible = false; slot.add(g);
      // all chicks are drawn just behind the penguin (and in front of the scenery); the nearer chick in front
      const h = G.Hero(g, { gender: data.g, acc: data.acc, base: slot.renderOrder - 0.25 - i * 0.04, zs: 0.004 });
      return { sig: data.g + data.acc, g, h, x: 0, y: 0, init: false, face: 1, mode: 'walk' };
    }
    function update(dt) {
      t += dt;
      const cur = G.scenes.current, n = G.state.activeChicks(), list = G.state.chickList;
      const on = n > 0 && cur && cur.hud;
      const hx = hero.rig.position.x, hy = hero.rig.position.y;
      const mode = cur && cur.id === 'sea' ? 'swim' : hero.state.slide != null ? 'slide' : 'walk';
      if (Math.abs(hx - lastX) > 500 || (cur && cur.id) !== lastScene) { hist.length = 0; chicks.forEach(c => { c.init = false; }); lastScene = cur && cur.id; }   // new place: no old trail
      lastX = hx; hist.push({ t, x: hx, y: hy, rot: hero.rig.rotation.z, sg: hero.rig.scale.x >= 0 ? 1 : -1, mode }); while (hist.length > 2 && hist[1].t < t - 3) hist.shift();
      const face = hero.state.face >= 0 ? 1 : -1, stay = G.state.chicksStay && cur && cur.id === 'ice' && G.iceCam != null;
      for (let i = 0; i < MAX; i++) {
        let c = chicks[i]; const data = i < n ? list[i] : null;
        if (c && (!data || c.sig !== data.g + data.acc)) { slot.remove(c.g); chicks[i] = c = null; }
        if (!data) continue;
        if (!c) c = chicks[i] = build(i, data);
        const show = on && (!G.state.chicksStay || stay);
        c.g.visible = show; if (!show) { c.init = false; continue; }
        const m = c.h.state, rig = c.h.rig;
        if (G.state.chicksStay) {                                              // waiting in front of the mini igloo
          const tx = (G.CONFIG.IGLOO_X + 210 + i * 90 - G.iceCam) / SC, ty = G.groundTop / SC - 6;
          c.g.position.set(tx, ty, 0); c.h.setDance(false); c.h.update(dt, 0, false, 0); rig.position.set(0, -G.groundTop / SC + rig.position.y); rig.rotation.z = 0;
          continue;
        }
        const s = sample(0.32 * (i + 1)), off = s.mode === 'walk' ? (62 + i * 50) / SC * -face : 0, tx = s.x + off, ty = s.y;
        if (!c.init) { c.x = tx; c.y = ty; c.init = true; }
        const ox = c.x, oy = c.y; c.x += (tx - c.x) * Math.min(1, dt * 7); c.y += (ty - c.y) * Math.min(1, dt * 10);
        const vx = (c.x - ox) / Math.max(dt, 1e-3), vy = (c.y - oy) / Math.max(dt, 1e-3);
        c.g.position.set(c.x, c.y, -3 - i * 0.1);
        if (s.mode === 'swim') {
          c.h.setSlide(null); c.h.updateSwim(dt, vx * SC * MINI * 2, vy * SC * MINI * 2, 0, 0);
          rig.position.set(0, 0, 0); rig.rotation.z = s.rot; rig.scale.set(s.sg, 1, 1);
        } else if (s.mode === 'slide') {
          c.h.setSlide(0.5); c.h.update(dt, 0.04, false, 0);
          rig.position.set(0, 0, 0); rig.rotation.z = s.rot; rig.scale.set(s.sg, 1, 1);
        } else {
          c.h.setSlide(null); c.h.setDance(!!hero.state.dance);
          const moving = Math.abs(vx) > 25; if (moving) c.face = vx > 0 ? 1 : -1; else c.face = face;
          m.face = c.face;
          c.h.update(dt, moving ? c.face : 0, false, 0);
          rig.position.set(0, rig.position.y - G.groundTop / SC, 0);
        }
      }
    }
    return { update };
  };
})(window.G);
