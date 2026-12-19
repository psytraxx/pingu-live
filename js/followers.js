// followers.js — hatched penguin chicks follow the penguin through the worlds (at most 5; each needs a mini house). They trail the hero's path with a small delay.
window.G = window.G || {};
(function (G) {
  const MAX = 5, W = 56, H = 62;
  G.Followers = function (world, hero) {
    const slot = world.heroSlot, tex = G.art.itemTexture('chick');
    const meshes = []; for (let i = 0; i < MAX; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
      m.position.z = -3 - i * 0.1; m.visible = false; slot.add(m); meshes.push({ m, x: 0, y: 0, face: 1, init: false });
    }
    const hist = []; let t = 0, lastX = 0;
    function sample(delay) { const want = t - delay; for (let i = hist.length - 1; i >= 0; i--) if (hist[i].t <= want) return hist[i]; return hist[0]; }
    function update(dt) {
      t += dt;
      const cur = G.scenes.current, n = G.state.activeChicks();
      const show = n > 0 && !G.state.chicksStay && cur && cur.hud && cur.id !== 'sea' && hero.state.slide == null;
      const hx = hero.rig.position.x, hy = hero.rig.position.y;
      if (Math.abs(hx - lastX) > 500) { hist.length = 0; meshes.forEach(c => { c.init = false; }); }      // the hero jumped to another place (new scene)
      lastX = hx; hist.push({ t, x: hx, y: hy }); while (hist.length > 2 && hist[1].t < t - 3) hist.shift();
      const face = hero.state.face >= 0 ? 1 : -1;
      meshes.forEach((c, i) => {
        c.m.visible = show && i < n; if (!c.m.visible) { c.init = false; return; }
        const s = sample(0.32 * (i + 1)), tx = s.x - face * (46 + i * 30), ty = s.y;
        if (!c.init) { c.x = tx; c.y = ty; c.init = true; }
        const ox = c.x; c.x += (tx - c.x) * Math.min(1, dt * 7); c.y += (ty - c.y) * Math.min(1, dt * 10);
        const vx = (c.x - ox) / Math.max(dt, 1e-3);
        if (Math.abs(vx) > 12) c.face = vx > 0 ? 1 : -1; else c.face = face;
        const hop = Math.abs(vx) > 25 ? Math.abs(Math.sin(t * 12 + i * 1.7)) * 7 : 0;
        c.m.scale.x = c.face; c.m.position.set(c.x, c.y + H / 2 - 4 + hop, -3 - i * 0.1);
      });
    }
    return { update };
  };
})(window.G);
