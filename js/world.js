// world.js — the orthographic scene and the parallax layers of the current theme (see themes.js).
// Coordinates: x grows right (0 = screen centre), y grows up, y = 0 is the bottom edge of the screen.
window.G = window.G || {};
(function (G) {
  const TILE = 1200;         // width of one repeating background tile, world units
  const REPEATS = 3;         // how many tiles each plane shows
  const GROUND_TOP = 112;    // y of the walking surface

  // phone held upright: the touch buttons and the prompt get their own strip under the picture, so they never cover the penguin
  const strip = () => innerWidth <= 700 && innerWidth / innerHeight < 0.8 && document.getElementById('welcome').classList.contains('hidden') ? 178 : 0;
  G.stageH = () => innerHeight - strip();

  function World(container) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -100, 100);
    camera.position.z = 10;
    const root = new THREE.Group(); scene.add(root);
    const heroSlot = new THREE.Group(); root.add(heroSlot);
    let camX = 0, camY = 0; const FOLLOW = { clouds: .98, mountains: .93, hills: .85, trees: .7 };   // vertical camera: far layers follow it almost fully, ground and front stay in the world
    let theme = null, sky = null, sun = null, layers = [], order = 0, viewW = 1200, viewH = 600;

    const material = tex => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
    const plane = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(tex));
    const addMesh = mesh => { mesh.renderOrder = order++; root.add(mesh); return mesh; };
    const cached = (key, make) => { theme._tex = theme._tex || {}; return theme._tex[key] || (theme._tex[key] = make()); };

    function addLayer(s) {
      const tex = cached(s.name, () => G.art.makeTexture(TILE, s.h, s.draw, true));
      tex.repeat.set(REPEATS, 1);
      layers.push({ ...s, tex, mesh: addMesh(plane(TILE * REPEATS, s.h, tex)), driftPos: 0 });
    }

    // Swap the whole background. Textures are cached per theme, so switching back is instant.
    function loadTheme(t) {
      if (theme && theme !== t && theme.free) freeTheme(theme);
      theme = t;
      root.children.slice().forEach(c => { if (c !== heroSlot) root.remove(c); });
      layers = []; order = 0; camY = 0; camera.bottom = 0; camera.top = viewH; camera.updateProjectionMatrix();
      renderer.setClearColor(t.clear);
      sky = addMesh(plane(1, 1, cached('sky', () => G.art.makeTexture(t.skyW || 8, 512, t.sky))));
      sun = addMesh(plane(t.sun.w, t.sun.h, cached('sun', () => G.art.makeTexture(t.sun.w, t.sun.h, t.sun.draw))));
      t.layers.forEach(addLayer);
      heroSlot.renderOrder = order++;   // the hero sits between the ground and the front layer
      order += 20;                      // hero parts use renderOrder inside this gap
      addLayer(t.front);
      layout();
    }

    // rooms with big pictures (castle) give the memory of their background back when the penguin leaves
    function freeTheme(t) { if (!t || !t._tex) return; Object.values(t._tex).forEach(x => x.dispose()); t._tex = null; }
    function layout() {
      if (!theme) return;
      sky.scale.set(viewW + 4, viewH + 4, 1); sky.position.set(0, viewH / 2 + camY, 0);
      const [sx, sy] = theme.sun.pos(viewW, viewH); sun.position.set(sx, sy + camY, 0);
      layers.forEach(l => { l.mesh.position.set(0, (l.top ? viewH - l.h / 2 - (l.topGap ?? 20) : l.bottom + l.h / 2) + camY * (l.follow ?? FOLLOW[l.name] ?? 0), 0); });
    }
    function resize() {
      const w = innerWidth, h = G.stageH(), aspect = w / h; renderer.domElement.style.height = h + 'px'; document.body.classList.toggle('padStrip', h < innerHeight);
      if (aspect >= 1.17) { viewH = 600; viewW = 600 * aspect; } else { viewW = 700; viewH = 700 / aspect; }
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.left = -viewW / 2; camera.right = viewW / 2; camera.top = viewH + camY; camera.bottom = camY;
      camera.updateProjectionMatrix();
      layout();
    }
    addEventListener('resize', resize); resize(); new MutationObserver(resize).observe(document.getElementById('welcome'), { attributes: true, attributeFilter: ['class'] });

    // The camera sits at world x = camX (screen centre). Each layer scrolls at its own fraction of it,
    // so when the camera stops at the edges of the world, every layer stops with it.
    function setCamY(y) { if (Math.abs(y - camY) < 0.01) return; camY = y; camera.bottom = camY; camera.top = viewH + camY; camera.updateProjectionMatrix(); layout(); }
    function setCamera(x, dt) {
      camX = x;
      layers.forEach(l => {
        l.driftPos += (l.drift || 0) * dt;
        l.tex.offset.x = (((camX * l.speed + l.driftPos) / TILE) % 1 + 1) % 1;
      });
    }
    // props sit between the ground layer and the hero (or in front of everything with front = true)
    function addProp(mesh, front = false) { mesh.renderOrder = heroSlot.renderOrder + (front ? 21.5 : -0.5); root.add(mesh); if (G.blinkWatch) G.blinkWatch(mesh); return mesh; }
    function removeProp(mesh) { root.remove(mesh); }
    function render() { renderer.render(scene, camera); }

    return {
      renderer, scene, camera, heroSlot, loadTheme, setCamera, addProp, removeProp, render, setCamY,
      TILE, get layers() { return layers; }, get sun() { return sun; }, get props() { return root.children; },
      get theme() { return theme; }, get viewW() { return viewW; }, get viewH() { return viewH; }, get camX() { return camX; }, get camY() { return camY; }, groundY: GROUND_TOP,
    };
  }
  G.World = World;
})(window.G);
