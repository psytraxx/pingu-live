// main.js — boot, game loop, menu buttons. Gameplay lives in the scenes (js/scene-*.js).
(function (G) {
  const startBtn = document.getElementById('startBtn');
  const loading = document.getElementById('loading');
  const C = G.CONFIG;
  let world, hero, followers;

  function init() {
    world = G.World(document.getElementById('stage'));
    world.loadTheme(G.themes.ice);
    G.groundTop = world.groundY;
    world.heroSlot.scale.setScalar(C.HERO_SCALE);
    hero = G.Hero(world.heroSlot); followers = G.Followers(world, hero);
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
    const sx = (e.clientX / innerWidth - 0.5) * world.viewW, sy = (1 - e.clientY / innerHeight) * world.viewH;
    if (cur && cur.pointer && cur.pointer(sx, sy, G.scenes.ctx)) return;
    G.input.jumpQueued = true;
  });

  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, function once() { removeEventListener(ev, once, true); G.music.startBg(); }, true));      // sound may only start after the first tap or key
  let last = performance.now(), lastReal = last;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!G.paused) { G.scenes.update(dt); followers.update(dt); G.blinkTick && G.blinkTick(dt); G.snow.frame(dt); G.scenes.clock((now - lastReal) / 1000); }
    lastReal = now;
    world.render();
    requestAnimationFrame(frame);
  }

  G.debug = { get followers() { return followers; }, get hero() { return hero; }, get world() { return world; } };
  if (!window.THREE) { loading.textContent = 'Grafik konnte nicht geladen werden.'; return; }
  init();
})(window.G);
