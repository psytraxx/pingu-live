// main.js — boot, game loop, menu buttons. Gameplay lives in the scenes (js/scene-*.js).
(function (G) {
  const startBtn = document.getElementById('startBtn');
  const loading = document.getElementById('loading');
  const C = G.CONFIG;
  let world, hero, followers, mate;

  function init() {
    world = G.World(document.getElementById('stage'));
    world.loadTheme(G.themes.ice);
    G.groundTop = world.groundY;
    world.heroSlot.scale.setScalar(C.HERO_SCALE);
    hero = G.Hero(world.heroSlot); followers = G.Followers(world, hero); mate = G.Mate(world, hero);
    G.scenes.init({ world, hero, C, input: G.input });
    G.scenes.go('welcome');
    loading.remove();
    requestAnimationFrame(frame);
  }
  const start = () => { const cur = G.scenes.current; if (G.choose.isOpen) return false; if (cur && cur.id === 'welcome') { G.choose.show(() => G.scenes.go('ice')); return true; } return false; };
  startBtn.addEventListener('click', start);
  G.input.onStart = start;                              // Enter / Space on the welcome screen
  document.getElementById('stage').addEventListener('pointerdown', e => {                  // tap the scene: hit a hotspot (hole) or hop / swim up
    const cur = G.scenes.current;
    const sx = (e.clientX / innerWidth - 0.5) * world.viewW, sy = (1 - e.clientY / G.stageH()) * world.viewH;
    if (cur && cur.pointer && cur.pointer(sx, sy, G.scenes.ctx)) return;
    G.input.jumpQueued = true;
  });

  addEventListener('keydown', e => {                    // windows (iglu, shop, bag ...): scroll with the arrow keys, W / S and Page Up / Down (no touchscreen needed; the mouse wheel works too)
    const panel = document.querySelector('.modal:not([hidden]) .panel'); if (!panel || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
    const d = { ArrowDown: 60, KeyS: 60, ArrowUp: -60, KeyW: -60, PageDown: panel.clientHeight * .85, PageUp: -panel.clientHeight * .85, End: 1e5, Home: -1e5 }[e.code];
    if (d === undefined || panel.scrollHeight <= panel.clientHeight + 2) return;
    e.preventDefault(); e.stopImmediatePropagation(); panel.scrollBy({ top: d });
  }, true);
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, function once() { removeEventListener(ev, once, true); G.music.startBg(); }, true));      // sound may only start after the first tap or key
  let last = performance.now(), lastReal = last;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!G.paused) { G.scenes.update(dt); G.treasure.frame(dt); G.quests.frame(dt); G.fireworks.frame(dt); G.magic.frame(dt); G.daynight.frame(Math.min(1, (now - lastReal) / 1000)); followers.update(dt); G.blinkTick && G.blinkTick(dt); G.snow.frame(dt); G.scenes.clock((now - lastReal) / 1000); }
    lastReal = now; mate.frame(dt);
    world.render();
    requestAnimationFrame(frame);
  }

  G.debug = { get followers() { return followers; }, get hero() { return hero; }, get world() { return world; }, get mate() { return mate; } };
  if (!window.THREE) { loading.textContent = 'Grafik konnte nicht geladen werden.'; return; }
  init();
})(window.G);
