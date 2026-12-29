// daynight.js — day and night outdoors: the sun sets behind the mountains, the moon and the stars come up, lamps and windows light up, then the sun rises again (lengths: DAY_SECONDS / NIGHT_SECONDS in config.js).
// How it works: a small light map (dark blue at night, plus a soft round glow for every light) is multiplied over the whole picture. Lights are found by themselves: every patch painted in PALETTE.windowLit on a prop
// (and in the houses of the town's background) glows at night, so new buildings need nothing extra. Lights that have another colour are listed in EXTRA.
// The clock runs like the heart clock (only while playing) and is saved. Playing together both players have the host's time (message { k: 'day' }).
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, KEY = 'pingu-tageszeit', DAY = C.DAY_SECONDS, NIGHT = C.NIGHT_SECONDS, ALL = DAY + NIGHT, HALF = Math.min(20, NIGHT / 5), MORNING = Math.min(40, DAY / 4);
  const PLACES = { ice: 1, city: 1, forest: 1, woodmtn: 1, airport: 1, beach: 1 };      // open sky; in the sea it only gets darker; inside houses, on the moon and on the start screen nothing changes
  const AMB = [.38, .46, .64], AMB_SEA = [.46, .56, .7], DUSK = [1, .89, .82], WARM = [1, .8, .46], COOL = [.7, .82, .95];
  const smooth = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mod = v => ((v % ALL) + ALL) % ALL;
  let t = MORNING, dark = 0, glow = 0, off = 0, amb = [1, 1, 1], savedAt = 0, sentAt = 0;
  try { const v = parseFloat(localStorage.getItem(KEY)); if (Number.isFinite(v)) t = mod(v); } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, t.toFixed(1)); } catch (e) { /* ignore */ } };
  G.state.on(kind => { if (kind === 'reset') { t = MORNING; off = 0; save(); } });

  // 0 = day … 1 = night, for a moment of the cycle (0 = the sun is just up, DAY = sunset, ALL = sunrise)
  const darkAt = s => (s < DAY / 2 ? 1 - smooth(-HALF, HALF, s) : s < DAY + NIGHT / 2 ? smooth(DAY - HALF, DAY + HALF, s) : 1 - smooth(ALL - HALF, ALL + HALF, s));

  // the warm evening / morning sky: strongest just before it gets dark
  const glowAt = s => { const x = s < ALL - NIGHT / 2 && s > DAY / 2 ? s - DAY : -(s < DAY / 2 ? s : s - ALL); return smooth(-HALF * 2.4, -HALF * .7, x) * (1 - smooth(-HALF * .3, HALF * .9, x)); };

  // ---------- pictures ----------
  const MAX = 420;
  let sky = null, stars = null, moon = null, veil = null, map = null, lamps = null, lampScene = null;
  const over = { transparent: true, depthTest: false, depthWrite: false };
  function dots(n, frag, blending) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 4), s = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('tint', new THREE.BufferAttribute(c, 4)); g.setAttribute('size', new THREE.BufferAttribute(s, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ ...over, blending, uniforms: { k: { value: 1 }, a: { value: 1 } },
      vertexShader: 'attribute float size; attribute vec4 tint; varying vec4 c; uniform float k; void main() { c = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = size * k; }',
      fragmentShader: 'varying vec4 c; uniform float a; void main() { float d = length(gl_PointCoord - .5) * 2.; ' + frag + ' }' }));
    m.frustumCulled = false; return { m, g, p, c, s };
  }
  function moonTexture() {
    const P = G.art.PALETTE;
    return G.art.makeTexture(260, 260, g => {
      const h = g.createRadialGradient(130, 130, 36, 130, 130, 128); h.addColorStop(0, 'rgba(241,232,211,.42)'); h.addColorStop(.35, 'rgba(226,234,238,.16)'); h.addColorStop(1, 'rgba(226,234,238,0)'); g.fillStyle = h; g.fillRect(0, 0, 260, 260);
      const b = g.createRadialGradient(144, 116, 6, 130, 130, 46); b.addColorStop(0, '#f6f0df'); b.addColorStop(.6, P.cream); b.addColorStop(1, '#cfd0c8'); g.fillStyle = b; g.beginPath(); g.arc(130, 130, 40, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(130, 130, 40, 0, 7); g.clip();
      [[116, 116, 9], [142, 142, 11], [150, 112, 6], [112, 144, 6], [132, 126, 4], [126, 160, 7]].forEach(([x, y, r]) => { g.fillStyle = 'rgba(130,141,153,.3)'; g.beginPath(); g.ellipse(x, y, r, r * .88, 0, 0, 7); g.fill(); });
      g.restore();
    });
  }
  function build(scene) {
    sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...over, uniforms: { d: { value: 0 }, e: { value: 0 } },
      vertexShader: 'varying float y; void main() { y = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying float y; uniform float d, e; void main() {
        vec3 dusk = mix(mix(vec3(.98, .82, .58), vec3(.92, .64, .52), smoothstep(.3, .62, y)), vec3(.50, .50, .66), smoothstep(.55, 1., y));
        vec3 night = mix(vec3(.60, .68, .74), vec3(.21, .27, .38), smoothstep(.22, .95, y));
        float a = e * .92, k = 1. - (1. - a) * (1. - d); gl_FragColor = vec4((dusk * a * (1. - d) + night * d) / max(k, .001), k); }` }));
    sky.renderOrder = .5;
    stars = dots(110, 'gl_FragColor = vec4(c.rgb, c.a * a * (smoothstep(1., 0., d) * .35 + smoothstep(.62, .4, d)));', THREE.NormalBlending);
    const r = G.art.rng(58);
    for (let i = 0; i < 110; i++) { stars.p.set([r() - .5, .44 + r() * .56, 0], i * 3); stars.c.set([1, .98, .92, .45 + r() * .55], i * 4); stars.s[i] = 3.5 + r() * r() * 5.5; }
    stars.m.renderOrder = 1.5;
    moon = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshBasicMaterial({ ...over, map: moonTexture() })); moon.renderOrder = 1.6;
    map = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false });
    lamps = dots(MAX, 'float s = 1. - smoothstep(.3, 1., d); gl_FragColor = vec4(c.rgb * c.a * s * (.45 + .55 * s), 1.);', THREE.CustomBlending);
    Object.assign(lamps.m.material, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }); lampScene = new THREE.Scene(); lampScene.add(lamps.m);
    veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...over, blending: THREE.MultiplyBlending, premultipliedAlpha: true, uniforms: { m: { value: map.texture } },
      vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 v; uniform sampler2D m; void main() { gl_FragColor = vec4(texture2D(m, v).rgb, 1.); }' }));
    veil.renderOrder = 499;                                       // over everything in the picture, under the rockets
    [sky, stars.m, moon, veil].forEach(m => { m.frustumCulled = false; scene.add(m); });      // in the scene itself, so changing the world does not remove them
  }

  // ---------- where are the lights? ----------
  const found = new WeakMap(); let looks = 0;
  const lit = (r, g, b) => Math.abs(r - 242) + Math.abs(g - 194) + Math.abs(b - 122) < 24 || Math.abs(r - 243) + Math.abs(g - 215) + Math.abs(b - 154) < 20, far = (r, g, b) => r > 228 && g > 170 && r - b > 58;      // windows in the background are paler (haze)
  function lightsOf(tex, w, h, isFar) {                           // patches of window colour in a picture: [x, y from the top, size], once per picture
    const old = found.get(tex); if (old) return old.l; const src = tex.image;
    if (!src || !src.getContext) { found.set(tex, { l: [] }); return []; }
    if (looks <= 0) return []; looks--;                           // only a few pictures per frame
    const W = Math.max(1, Math.round(w / 2)), H = Math.max(1, Math.round(h / 2)), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, on = new Uint8Array(W * H), solid = new Uint8Array(W * H), test = isFar ? far : lit, l = [];
    for (let i = 0; i < W * H; i++) solid[i] = d[i * 4 + 3] > 128 ? 1 : 0;
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 220 && test(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) on[i] = 1;
    for (let i = 0; i < W * H; i++) {
      if (!on[i]) continue; const st = [i]; on[i] = 0; let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
      while (st.length) { const q = st.pop(), x = q % W, y = (q / W) | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && on[Y * W + X]) { on[Y * W + X] = 0; st.push(Y * W + X); } } }
      if (n >= 9) l.push([x0 + x1 + 1, y0 + y1 + 1, Math.max(x1 - x0, y1 - y0) * 2 + 2]);
    }
    found.set(tex, { l, W, H, solid }); return l;
  }
  function covered(m, x, y) {                                     // is there something of this prop at (x, y)?
    const f = found.get(m.material.map), g = m.geometry.parameters; if (!f || !f.solid) return false;
    const a = Math.floor(((x - m.position.x) / g.width + .5) * f.W), b = Math.floor((.5 - (y - m.position.y) / g.height) * f.H);
    return a >= 0 && b >= 0 && a < f.W && b < f.H && !!f.solid[b * f.W + a];
  }
  // lights that are not painted in the window colour: [x in the world, y above the ground, size, strength, colour]
  const EXTRA = {
    city: () => [[C.CINEMA_X, 214, 250, .5], [C.RESTAURANT_X - 54, 92, 220, .55], [C.PETSHOP_X - 52, 78, 220, .5], ...[C.STALL_X, C.MOONSHOP_X, C.SHOP_X].map(x => [x, 112, 290, .55])],      // cinema sign, restaurant and pet shop windows, stalls
    ice: () => [[G.home.mine(), 40, 130, .5], ...(G.home.friend ? [[G.home.theirs(), 40, 130, .5]] : [])],
    forest: () => [[1595, 34, 330 + Math.sin(t * 9) * 10 + Math.sin(t * 5.3) * 12, .85, [1, .74, .38]]],                        // camp fire
    beach: () => [[C.PARTY_X - 95, 150, 620, .4], [C.PARTY_X + 20, 20, 420, .35], [1350, 110, 300, .6]],
    airport: () => [80, 144, 336, 400].map(x => [1180 - 240 + x, 135, 130, .5, COOL]).concat([[1180, 278, 170, .5, COOL], [1800, 74, 330, .4]]),
  };
  function shine(w, cur) {                                        // the light map of this frame
    const { p, c, s } = lamps, half = w.viewW / 2; let n = 0; looks = 3;
    const put = (x, y, size, a, col = WARM) => { if (n >= MAX || Math.abs(x) > half + size / 2) return; p[n * 3] = x; p[n * 3 + 1] = y; c.set(col, n * 4); c[n * 4 + 3] = a * dark; s[n++] = size; };
    if (PLACES[cur.id]) {
      const base = w.groundY - 8;
      const near = w.props.filter(m => { if (m === w.sun || w.layers.some(l => l.mesh === m)) return false; const g = m.geometry && m.geometry.parameters, x = m.material && m.material.map; return x && g && g.width && m.visible && Math.abs(m.position.x) <= half + g.width; });
      near.forEach(m => { const g = m.geometry.parameters;
        lightsOf(m.material.map, g.width, g.height).forEach(([a, b, z]) => put(m.position.x + (a - g.width / 2) * m.scale.x, m.position.y + (g.height / 2 - b) * m.scale.y, z * 2 + 70, .75)); });
      const free = (x, y) => [-16, -8, 0, 8, 16].filter(d => !near.some(m => covered(m, x + d, y))).length / 5;      // a window behind a building does not shine through it
      if (moon.visible) { put(moon.position.x, moon.position.y, 170, .8 * moon.material.opacity * free(moon.position.x, moon.position.y), [1, .95, .85]); put(moon.position.x, moon.position.y, 460, .16 * moon.material.opacity, COOL); }
      if (cur.id === 'city') w.layers.forEach(l => { if (l.name !== 'trees' && l.name !== 'hills') return;
        lightsOf(l.tex, w.TILE, l.h, true).forEach(([x, y, z]) => { for (let k = -2; k < 2; k++) { const X = ((x / w.TILE - l.tex.offset.x + .5 + 2) % 1 + k + .5) * w.TILE, Y = l.mesh.position.y + l.h / 2 - y; if (Math.abs(X) < half + 40) put(X, Y, z * 2 + 26, (l.name === 'trees' ? .7 : .45) * free(X, Y)); } }); });
      (EXTRA[cur.id] ? EXTRA[cur.id]() : []).forEach(([x, y, z, a, col]) => put(x - w.camX, base + y, z, a, col));
    }
    const h = G.debug.hero; put(h.rig.position.x * C.HERO_SCALE, h.rig.position.y * C.HERO_SCALE + 40, 300, .26, [1, .95, .85]);      // the penguin is always easy to see
    lamps.g.setDrawRange(0, n); ['position', 'tint', 'size'].forEach(a => { lamps.g.attributes[a].needsUpdate = true; });
    const R = w.renderer, W = Math.ceil(w.viewW / 3), H = Math.ceil(w.viewH / 3); if (map.width !== W || map.height !== H) map.setSize(W, H);
    lamps.m.material.uniforms.k.value = H / w.viewH;
    const keep = R.getClearColor(new THREE.Color()), ka = R.getClearAlpha();
    R.setRenderTarget(map); R.setClearColor(new THREE.Color().setRGB(...amb, THREE.LinearSRGBColorSpace), 1); R.clear(); const auto = R.autoClear; R.autoClear = false; R.render(lampScene, w.camera); R.autoClear = auto; R.setRenderTarget(null); R.setClearColor(keep, ka);
  }

  // ---------- every frame ----------
  function frame(dt) {
    const w = G.debug.world, cur = G.scenes.current; if (!cur) return; if (!sky) build(w.scene);
    if (cur.hud) { t = mod(t + dt); if ((savedAt += dt) > 5) { savedAt = 0; save(); } }
    if (off) { const s = Math.sign(off) * Math.min(Math.abs(off), dt * 6); off -= s; t = mod(t + s); if (Math.abs(off) < .01) off = 0; }      // glide to the friend's time
    if (G.net.role === 'host' && G.net.status === 'on' && (sentAt += dt) > 4) { sentAt = 0; G.net.send({ k: 'day', t: Math.round(t * 10) / 10 }); }
    const open = !!PLACES[cur.id], sea = cur.id === 'sea';
    const up = cur.id === 'ice' ? 1 - smooth(500, 1100, w.camY) : 1;                      // on the way to the moon the picture is space, not our night
    dark = open || sea ? darkAt(t) * up : 0; glow = open ? glowAt(t) * up : 0;
    amb = [0, 1, 2].map(i => (1 + ((sea ? AMB_SEA : AMB)[i] - 1) * dark) * (1 + (DUSK[i] - 1) * glow));
    const night = dark > .002, clouds = w.layers.find(l => l.name === 'clouds'), [bx, by] = w.theme.sun.pos(w.viewW, w.viewH);
    if (open) {                                                   // the sun wanders a little, sinks behind the mountains at dusk and comes up at dawn
      const day = t < DAY + NIGHT / 2 ? t : t - ALL, h = smooth(-HALF * .8, HALF * 2.4, day) * (1 - smooth(DAY - HALF * 2.4, DAY + HALF * .8, day)), p = Math.max(0, Math.min(1, day / DAY));
      w.sun.position.set(bx + 70 * (.5 - p) * 2, 170 + (by - 170 + 24 * Math.sin(p * Math.PI)) * h + w.camY, 0); w.sun.material.opacity = 1 - smooth(.5, 1, dark); clouds.mesh.material.opacity = 1 - .5 * dark;
    } else { w.sun.position.set(bx, by + w.camY, 0); w.sun.material.opacity = sea ? 1 - .75 * dark : 1; clouds.mesh.material.opacity = 1; }
    sky.visible = open && (night || glow > .002); stars.m.visible = moon.visible = open && night; veil.visible = night || glow > .002;
    const cv = document.getElementById('snow'); if (cv) cv.style.opacity = 1 - .4 * dark;
    if (!veil.visible) return;
    const mid = w.viewH / 2 + w.camY; sky.scale.set(w.viewW + 4, w.viewH + 4, 1); sky.position.set(0, mid, 0); sky.material.uniforms.d.value = dark; sky.material.uniforms.e.value = glow;
    stars.m.scale.set(w.viewW, w.viewH, 1); stars.m.position.set(0, w.camY, 0); stars.m.material.uniforms.k.value = w.renderer.domElement.height / w.viewH; stars.m.material.uniforms.a.value = dark;
    const q = (t - DAY + HALF) / (NIGHT + 2 * HALF), hi = Math.sin(Math.max(0, Math.min(1, q)) * Math.PI);      // the moon draws a wide arc from right to left
    moon.position.set(w.viewW * (.3 - .48 * q), w.viewH * (.62 + .13 * hi) + w.camY, 0); moon.material.opacity = smooth(.3, 1, dark);
    veil.scale.set(w.viewW, w.viewH, 1); veil.position.set(0, mid, 0); shine(w, cur);
  }

  // ---------- playing together: the guest takes the host's time ----------
  let fresh = false;
  G.net.on((type, d) => {
    if (type === 'hello') { fresh = true; sentAt = 99; }
    else if (type === 'data' && d.k === 'day' && G.net.role === 'guest' && Number.isFinite(d.t)) {
      const diff = mod(d.t - t + ALL / 2) - ALL / 2;               // the short way round
      if (fresh) { fresh = false; t = mod(d.t); off = 0; } else off = Math.abs(diff) > .7 ? diff : 0;
    }
  });
  addEventListener('pagehide', save);
  G.daynight = { frame, get dark() { return dark; }, get time() { return t; }, set time(v) { t = mod(v); }, DAY, NIGHT };
})(window.G);
