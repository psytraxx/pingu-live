// fireworks.js — New Year's rockets: bought from the seal (three kinds, see ROCKETS in config.js), lit outdoors with the rocket buttons under the counters or the keys 1 / 2 / 3 (R = the smallest one there is).
// While rockets fly it gently becomes night (a dark blue multiply plane over the whole picture), afterwards day again. All sparks are one THREE.Points mesh; every spark's path is a formula, so its tail is the same formula a moment earlier.
// Playing together: the friend sees the rocket too, if they are in the same place (message { k: 'fw' }).
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, $ = id => document.getElementById(id);
  const PLACES = { ice: 1, city: 1, forest: 1, woodmtn: 1, airport: 1, beach: 1 };       // outdoors on land; not on the moon, in the sea or inside
  const COL = { gold: '#f0b75e', coral: '#e97f66', ice: '#84cbe6', violet: '#ae92e6', mint: '#84d6a2', cream: '#f6e6bd', rose: '#ec8ca6' };
  const rgb = Object.fromEntries(Object.entries(COL).map(([k, h]) => [k, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)]));
  const BRIGHT = ['coral', 'ice', 'violet', 'mint', 'rose', 'gold'];
  const KINDS = [null, { up: 1.2, at: .66, scale: .85 }, { up: 1.4, at: .69, scale: 1 }, { up: 1.7, at: .7, scale: 1.25 }];      // flight time, height of the burst (part of the picture), size of the rocket
  const FUSE = .6, MAX = 5000, NIGHT = [.2, .27, .5], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const texs = {}, tex = k => texs[k] || (texs[k] = G.art.itemTexture('rocket' + k));
  const rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
  let t = 0, night = 0, hold = 0, litAt = -9, glow = 0, glowCol = rgb.cream, rockets = [], sparks = [], later = [];
  let veil = null, pts = null, stars = null, pos, col, siz;

  const shader = () => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 1 }, a: { value: 1 } },
    vertexShader: 'attribute float size; attribute vec4 tint; varying vec4 c; uniform float k; void main() { c = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = size * k; }',
    fragmentShader: 'varying vec4 c; uniform float a; void main() { float d = length(gl_PointCoord - .5) * 2.; float s = smoothstep(1., .0, d); gl_FragColor = vec4(c.rgb, min(1., c.a * a * (s * .35 + smoothstep(.62, .4, d)))); }',
  });
  function points(n) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 4), s = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('tint', new THREE.BufferAttribute(c, 4)); g.setAttribute('size', new THREE.BufferAttribute(s, 1));
    const m = new THREE.Points(g, shader()); m.frustumCulled = false; return { m, g, p, c, s };
  }
  function build() {
    veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthTest: false, depthWrite: false }));
    pts = points(MAX); pos = pts.p; col = pts.c; siz = pts.s;
    stars = points(90); for (let i = 0; i < 90; i++) { stars.p.set([Math.random() - .5, 0.42 + Math.random() * .58, 0], i * 3); stars.c.set([1, 1, 1, rnd(.5, 1)], i * 4); stars.s[i] = rnd(4, 9); }
  }
  function show(w) {                                              // changing the world empties the picture, so the meshes are put in again when they are needed
    if (!veil) build(); if (veil.parent) return;
    [veil, pts.m, stars.m].forEach(m => w.addProp(m)); veil.renderOrder = 500; pts.m.renderOrder = 502; stars.m.renderOrder = 1.5;      // stars: behind clouds and mountains
  }
  function hide(w) { if (veil && veil.parent) [veil, pts.m, stars.m].forEach(m => w.removeProp(m)); }

  // ---------- sparks ----------
  const add = o => { if (sparks.length < 1400) sparks.push({ t0: t, k: 2.2, g: 46, size: 13, tail: 6, gap: .026, ...o }); };
  function ball(x, y, r, n, cols, o = {}) {                       // a round burst: directions spread over a sphere, seen from the side
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, z = Math.random() * 2 - 1, v = r * (o.k || 2.2) * Math.sqrt(1 - z * z * .8) * rnd(.9, 1.06); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(1.3, 1.9), c: rgb[cols[i % cols.length]], ...o }); }
  }
  function ring(x, y, r, n, c, o = {}) { const a0 = Math.random() * 6; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283; add({ x, y, vx: Math.cos(a) * r * 2.2, vy: Math.sin(a) * r * 2.2, life: rnd(1.5, 1.8), c: rgb[c], ...o }); } }
  function burst(kind, x, y) {
    const a = any(BRIGHT), b = any(BRIGHT.filter(c => c !== a));
    glow = 1; glowCol = rgb[kind === 3 ? 'gold' : a]; G.music.fx(kind === 3 ? 'boomBig' : 'boom');
    if (kind === 1) ball(x, y, 95, 60, [a, a, a, 'cream']);
    else if (kind === 2) { ball(x, y, 85, 50, [b, 'cream']); ring(x, y, 150, 46, a, { size: 16, tail: 7 }); }
    else {                                                        // the big one: a golden willow, then five coloured bursts around it
      ball(x, y, 200, 110, ['gold', 'gold', 'cream'], { k: 1.7, g: 62, tail: 16, gap: .034, life: 3, size: 11 });
      const cs = [...BRIGHT].sort(() => Math.random() - .5);
      for (let i = 0; i < 5; i++) later.push({ at: t + .9 + i * .32, x: x + (i - 2) * 82, y: y + [-20, 62, -48, 74, 8][i], c: cs[i] });
    }
  }
  function launch(kind, x, y, w) {
    const K = KINDS[kind], m = w.addProp(new THREE.Mesh(new THREE.PlaneGeometry(30 * K.scale, 72 * K.scale), new THREE.MeshBasicMaterial({ map: tex(kind), transparent: true, depthTest: false, depthWrite: false })));
    m.renderOrder = 501; rockets.push({ kind, m, x, y: y + 30 * K.scale, t0: t, up: K.up, ty: Math.max(y + 230, w.camY + w.viewH * K.at), lean: rnd(-45, 45), hiss: false }); hold = 1.6;
  }
  function drop(w, r) { w.removeProp(r.m); r.m.geometry.dispose(); r.m.material.dispose(); }

  // ---------- lighting one ----------
  const outside = () => { const c = G.scenes.current; return !!(c && PLACES[c.id]); };
  const free = () => !(G.ui && G.ui.modal) && !G.paused && !G.scenes.busy && !$('hud').classList.contains('hidden');
  function light(kind) {
    if (!free()) return;
    if (!G.state.items['rocket' + kind]) return;
    if (G.state.sick) { G.scenes.toast('Du bist krank: erst zum Arzt in der Stadt'); return; }
    if (!outside()) { G.scenes.toast('Raketen zündet man draussen'); return; }
    if (t - litAt < .4 || rockets.length > 7) return;
    if (!G.state.useRocket(kind)) return;
    litAt = t; const w = G.debug.world, h = G.debug.hero, st = h.state;
    const half = w.viewW / 2 - 30, hx = h.x * C.HERO_SCALE, dir = st.face < 0 ? -1 : 1, side = Math.abs(hx + dir * 62) > half ? -dir : dir;       // in front of the penguin, but always in the picture
    const x = w.camX + hx + side * 62, y = w.groundY - 6 + (st.ground || 0);
    launch(kind, x, y, w); G.net.send({ k: 'fw', s: G.scenes.current.id, n: kind, x: Math.round(x), y: Math.round(y) });
  }
  const smallest = () => [1, 2, 3].find(k => G.state.items['rocket' + k] > 0);
  let friendAt = -9;
  G.net.on((type, d) => {                                         // the friend's rocket: only known values, only here, not too many
    if (type !== 'data' || d.k !== 'fw' || ![1, 2, 3].includes(d.n) || !Number.isFinite(d.x) || !Number.isFinite(d.y)) return;
    const c = G.scenes.current; if (!outside() || d.s !== c.id || G.scenes.busy || rockets.length > 7 || t - friendAt < .3) return;
    friendAt = t; launch(d.n, Math.max(-500, Math.min(20000, d.x)), Math.max(0, Math.min(3000, d.y)), G.debug.world);
  });
  const row = $('rocketRow'), btns = [1, 2, 3].map(k => {
    const b = document.createElement('button'), i = document.createElement('img'), n = document.createElement('b'); b.type = 'button'; b.className = 'chip'; b.dataset.k = k; i.alt = ''; b.append(i, n); row.append(b);
    b.addEventListener('click', () => { b.blur(); light(k); }); return { b, i, n };
  });
  function buttons() {
    btns.forEach(({ b, i, n }, j) => { const c = G.state.items['rocket' + (j + 1)]; b.hidden = !c; if (c && !i.src) i.src = G.art.itemTexture('rocket' + (j + 1)).image.toDataURL(); n.textContent = '×' + c; b.setAttribute('aria-label', `${C.ROCKETS[j].name} zünden, noch ${c} (Taste ${j + 1})`); });
  }
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    const m = e.code.match(/^(?:Digit|Numpad)([123])$/), k = m ? +m[1] : e.code === 'KeyR' ? smallest() : 0;
    if (k) light(k);
  });
  G.state.on(buttons); buttons();

  // ---------- every frame ----------
  function frame(dt) {
    const w = G.debug.world; t += dt;
    const vis = outside() && !!smallest(); if (row.hidden === vis) row.hidden = !vis;
    const busy = rockets.length || sparks.length || later.length;
    hold = busy ? 1.6 : Math.max(0, hold - dt);
    const goal = hold > 0 ? 1 : 0; night += Math.sign(goal - night) * Math.min(Math.abs(goal - night), dt / (goal ? 1.3 : 2.6));
    if (!busy && night <= 0) { hide(w); return; }
    show(w);
    let n = 0; const put = (x, y, c, a, s) => { if (n >= MAX) return; pos[n * 3] = x - w.camX; pos[n * 3 + 1] = y; col[n * 4] = c[0]; col[n * 4 + 1] = c[1]; col[n * 4 + 2] = c[2]; col[n * 4 + 3] = a; siz[n++] = s; };
    rockets = rockets.filter(r => {
      const u = (t - r.t0 - FUSE) / r.up, at = q => { q = Math.max(0, Math.min(1, q)); const e = 1 - (1 - q) * (1 - q); return [r.x + r.lean * e + Math.sin(q * 16) * 3 * q, r.y + (r.ty - r.y) * e]; };
      if (u >= 1) { drop(w, r); burst(r.kind, r.x + r.lean, r.ty); return false; }
      if (u > 0 && !r.hiss) { r.hiss = true; G.music.fx('whistle'); }
      const [x, y] = at(u), foot = 33 * KINDS[r.kind].scale; r.m.position.set(x - w.camX, y, 0); r.m.rotation.z = u > 0 ? -Math.atan2(r.lean, r.ty - r.y) : 0;
      if (u <= 0) for (let i = 0; i < 5; i++) put(x + rnd(-7, 7), y - foot * .3 + rnd(-7, 5), rgb.gold, rnd(.4, 1), rnd(5, 11));       // the fuse is burning
      else for (let i = 0; i < 26; i++) { const p = at(u - i * .012); if (u - i * .012 < 0) break; const f = 1 - i / 26; put(p[0] + rnd(-1, 1) * i * .22, p[1] - foot, i < 4 ? rgb.cream : rgb.gold, f * .8, 5 + f * 10); }
      return true;
    });
    later = later.filter(l => { if (t < l.at) return true; ball(l.x, l.y, 78, 42, [l.c, l.c, l.c, 'cream'], { tail: 5 }); glow = Math.max(glow, .5); glowCol = rgb[l.c]; G.music.fx('crackle'); return false; });
    sparks = sparks.filter(s => {
      const age = t - s.t0; if (age >= s.life) return false;
      for (let i = 0; i < s.tail; i++) {
        const q = age - i * s.gap; if (q < 0) break;
        const e = (1 - Math.exp(-s.k * q)) / s.k, left = 1 - age / s.life, f = 1 - i / s.tail;
        put(s.x + s.vx * e, s.y + s.vy * e - s.g * q * q * .5, s.c, Math.min(1, left * 2.2) * f, s.size * (.55 + .45 * f) * (.6 + .4 * left));
      }
      return true;
    });
    const k = w.renderer.domElement.height / w.viewH;
    pts.g.setDrawRange(0, n); ['position', 'tint', 'size'].forEach(a => { pts.g.attributes[a].needsUpdate = true; }); pts.m.material.uniforms.k.value = k;
    stars.m.scale.set(w.viewW, w.viewH, 1); stars.m.position.set(0, w.camY, 0); stars.m.material.uniforms.k.value = k; stars.m.material.uniforms.a.value = night * (1 - G.daynight.dark);
    glow = Math.max(0, glow - dt / 1.1); const soft = calm ? 0 : glow * glow * .13, e = night * night * (3 - 2 * night);      // the burst lights the land a little and fades slowly: no flashing
    veil.scale.set(w.viewW + 4, w.viewH + 4, 1); veil.position.set(0, w.camY + w.viewH / 2, 0);
    veil.material.color.setRGB(...NIGHT.map(c => c + (.85 - c) * G.daynight.dark).map((c, i) => Math.min(1, 1 + (c + soft * glowCol[i] - 1) * e)), THREE.SRGBColorSpace);
  }
  G.fireworks = {
    frame, light, buttons,
    leave() { const w = G.debug && G.debug.world; if (w) { rockets.forEach(r => drop(w, r)); hide(w); } rockets = []; sparks = []; later = []; night = hold = glow = 0; row.hidden = true; },
    get debug() { return { night, rockets: rockets.length, sparks: sparks.length, t }; },
  };
})(window.G);
