// followers.js — hatched penguin chicks. Each chick is a half-size copy of the penguin puppet (own gender and accessory, saved in G.state.chickList).
// They follow the penguin through every world. Every chick has its own place, so no chick ever covers another one:
// on land they walk in one row (fixed distance) that the penguin pulls along; when the penguin turns round it walks past the row first. Under water they keep apart in all directions.
// Chicks that were told to stay wait in front of their mini igloo in the ice world.
window.G = window.G || {};
(function (G) {
  const MAX = 5, MINI = 0.5, STEP = 56, GAP = 66, EDGE = 34, SWIM = 68, SWIM_HERO = 86, BIN = 4;     // world units: chick to chick, penguin to chick, world edge, the same under water, size of a trail cell
  // whose chicks: the own ones (saved game) or the friend's (home.js). here: that penguin is in the same place
  const OWN = { get here() { return true; }, get n() { return G.state.activeChicks(); }, get list() { return G.state.chickList; }, get stay() { return G.state.chicksStay; }, miniX: i => G.home.miniX(i) };
  G.Followers = function (world, hero, src = OWN) {
    const slot = world.heroSlot, SC = G.CONFIG.HERO_SCALE;
    const chicks = [];                                           // { sig, g, h (mini hero), x, y, init, face, mode }
    let hist = [], t = 0, lastX = 0, lastScene = null, row = null, idle = 0;     // row = world x of the left end of the row
    let trail = new Map(), lastG = null, minB = 0, maxB = 0;    // ground height where the penguin has walked (world x cell -> height); the newest visit counts
    const hopAt = delay => { for (let i = hist.length - 1; i >= 0; i--) if (hist[i].t <= t - delay) return hist[i].y; return 0; };
    function note(x, y) {
      const b = Math.round(x / BIN), from = lastG && Math.abs(lastG.b - b) < 20 ? lastG : { b, y }, n = Math.abs(b - from.b), d = Math.sign(b - from.b);
      for (let k = 0; k <= n; k++) trail.set(from.b + k * d, n ? from.y + (y - from.y) * k / n : y);
      if (trail.size <= n + 1) { minB = Math.min(b, from.b); maxB = Math.max(b, from.b); } else { minB = Math.min(minB, b); maxB = Math.max(maxB, b); }
      lastG = { b, y };
    }
    function groundAt(x) {                                      // a place the penguin only jumped over: the lower one of its two neighbours
      if (!trail.size) return 0;
      const b = Math.max(minB, Math.min(maxB, Math.round(x / BIN))); if (trail.has(b)) return trail.get(b);
      let l = b, r = b; while (l > minB && !trail.has(l)) l--; while (r < maxB && !trail.has(r)) r++;
      return Math.min(trail.has(l) ? trail.get(l) : Infinity, trail.has(r) ? trail.get(r) : Infinity);
    }
    function moveRow(X, n, dt, moving) {
      const w = (n - 1) * STEP, left = X - GAP - w, right = X + GAP;       // the row just behind / in front of the penguin
      if (row === null) row = left >= EDGE ? left : right;
      if (row < left) row = left; else if (row > right) row = right;
      idle = moving ? 0 : idle + dt;
      if (idle > 0.35 && row > left && row < right) {           // the penguin stopped in the middle of the row: the row steps aside
        const canL = left >= EDGE, canR = right + w <= maxB * BIN + 10 || !canL, goR = canR && (!canL || right - row < row - left), to = goR ? right : left;
        row += Math.sign(to - row) * Math.min(Math.abs(to - row), 260 * dt);
      }
    }
    function moveSwim(list, X, Y, dt) {
      const k = Math.min(1, dt * 6);
      list.forEach((c, i) => { const px = i ? list[i - 1].x : X, py = i ? list[i - 1].y : Y, max = (i ? SWIM : SWIM_HERO) + 8, dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy) || 1; if (d > max) { c.x += dx / d * (d - max) * k; c.y += dy / d * (d - max) * k; } });
      const lo = G.groundTop + 34, hi = world.viewH - 130;
      for (let it = 0; it < 12; it++) {
        list.forEach((c, i) => {
          for (let j = -1; j < i; j++) {                        // j = -1: the penguin itself, it never gives way
            const o = j < 0 ? { x: X, y: Y } : list[j], min = j < 0 ? SWIM_HERO : SWIM; let dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy);
            if (d >= min) continue; if (d < 0.01) { dx = -1; dy = (i % 2 ? 1 : -1) * 0.5; d = Math.hypot(dx, dy); }
            const p = (min - d) / d * (j < 0 ? 1 : 0.5); c.x += dx * p; c.y += dy * p; if (j >= 0) { o.x -= dx * p; o.y -= dy * p; }
          }
        });
        list.forEach(c => { c.y = Math.max(lo, Math.min(hi, c.y)); });
      }
    }
    function build(i, data) {
      const g = new THREE.Group(); g.scale.setScalar(MINI); g.visible = false; slot.add(g);
      // all chicks are drawn just behind the penguin (and in front of the scenery); the nearer chick in front
      const h = G.Hero(g, { gender: data.g, acc: data.acc, base: slot.renderOrder - (src === OWN ? 0.25 : 0.27) - i * 0.04, zs: 0.004 });
      h.state.phase = i * 1.3; h.state.t = i * 0.7;            // not all in step
      return { sig: data.g + data.acc, g, h, x: 0, y: 0, vx: 0, vy: 0, init: false, face: 1 };
    }
    function update(dt) {
      t += dt;
      const cur = G.scenes.current, n = src.n, list = src.list, waits = src.stay;
      const on = n > 0 && cur && cur.hud && src.here;
      const st = hero.state, swim = !!cur && cur.id === 'sea', slide = st.slide != null, camX = world.camX;
      const X = hero.rig.position.x * SC + camX, Y = hero.rig.position.y * SC;      // the penguin in world units
      if (Math.abs(X - lastX) > 500 || (cur && cur.id) !== lastScene) { hist = []; trail = new Map(); lastG = null; row = null; idle = 0; chicks.forEach(c => { if (c) c.init = false; }); lastScene = cur && cur.id; }   // new place: start again next to the penguin
      const moving = Math.abs(X - lastX) > 20 * dt; lastX = X;
      hist.push({ t, y: st.y || 0 }); while (hist.length > 2 && hist[1].t < t - 2) hist.shift();
      if (!swim) { if (st.grounded || slide) note(X, st.ground || 0); else lastG = null; }
      const stay = waits && cur && cur.id === 'ice' && G.iceCam != null;
      if (on && !waits && !swim) moveRow(X, n, dt, moving);
      const swimmers = [];
      for (let i = 0; i < MAX; i++) {
        let c = chicks[i]; const data = i < n ? list[i] : null;
        if (c && (!data || c.sig !== data.g + data.acc)) { slot.remove(c.g); chicks[i] = c = null; }
        if (!data) continue;
        if (!c) c = chicks[i] = build(i, data);
        const show = waits ? n > 0 && !!stay : on;          // waiting chicks are there whether their penguin is or not
        c.g.visible = show; if (!show) { c.init = false; if (!waits) row = null; continue; }
        const m = c.h.state, rig = c.h.rig;
        if (waits) {                                                           // waiting in front of the mini igloo
          const tx = (src.miniX(i) - G.iceCam) / SC, ty = G.groundTop / SC - 6;
          c.g.position.set(tx, ty, 0); c.h.setDance(false); c.h.update(dt, 0, false, 0); rig.position.set(0, -G.groundTop / SC + rig.position.y); rig.rotation.z = 0; c.init = false; row = null;
          continue;
        }
        if (swim) { if (!c.init) { c.x = X - SWIM_HERO - i * SWIM; c.y = Y; c.vx = c.vy = 0; c.init = true; } c.ox = c.x; c.oy = c.y; swimmers.push(c); continue; }
        const tx = row + (n - 1 - i) * STEP, ty = groundAt(tx);
        if (!c.init) { c.x = tx; c.y = ty; c.init = true; }
        const vx = (tx - c.x) / Math.max(dt, 1e-3); c.x = tx; c.y += (ty - c.y) * Math.min(1, dt * 14);
        c.g.position.set((c.x - camX) / SC, (G.groundTop + c.y) / SC + hopAt(0.09 * (i + 1)) * MINI, -3 - i * 0.1);
        const go = Math.abs(vx) > 25; c.face = go ? (vx > 0 ? 1 : -1) : (X >= c.x ? 1 : -1);          // standing still: look at the penguin
        if (slide) {
          const th = hero.rig.rotation.z;
          c.h.setSlide(0.5); c.h.update(dt, 0.04, false, 0);
          rig.position.set(70 * Math.sin(th), 34 - 70 * Math.cos(th), 0); rig.rotation.z = th; rig.scale.set(1, 1, 1);
        } else {
          c.h.setSlide(null); c.h.setDance(!!st.dance); m.face = c.face;
          c.h.update(dt, go ? c.face : 0, false, 0);
          rig.position.set(0, rig.position.y - G.groundTop / SC, 0);
        }
      }
      if (swimmers.length) {
        const th = hero.rig.rotation.z, bx = X - 70 * SC * Math.sin(th), by = Y + 70 * SC * Math.cos(th);      // middle of the swimming penguin
        moveSwim(swimmers, bx, by, dt);
        swimmers.forEach((c, i) => {
          const q = Math.min(1, dt * 6); c.vx += ((c.x - c.ox) / Math.max(dt, 1e-3) - c.vx) * q; c.vy += ((c.y - c.oy) / Math.max(dt, 1e-3) - c.vy) * q;
          c.g.position.set((c.x - camX) / SC, c.y / SC, -3 - i * 0.1);
          c.h.setSlide(null); c.h.updateSwim(dt, c.vx, c.vy, 0, 0);
        });
      }
    }
    return { update };
  };
})(window.G);
