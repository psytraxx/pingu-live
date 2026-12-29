// treasure.js — the treasure hunt. The polar bear next to the train (ice world) hides a treasure somewhere in the free worlds and gives a riddle that describes the place.
// Nothing is to be seen there but a faint glow on the ground. Jumping twice in a row on it brings up the chest, which fills the hearts; TREASURE_PAUSE_SECONDS later the bear hides the next one. Saved under its own key; playing together, everyone hunts alone.
// A scene takes part with one line in enter(), after its spots are made: G.treasure.place(world, id, spots, { ground(x), floor() }).
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id), KEY = 'pingu-schatz', PAUSE = G.CONFIG.TREASURE_PAUSE_SECONDS * 1000, BEAR_X = G.CONFIG.TREASURE_BEAR_X;
  // s = scene, x = place, h = height above the ground (only for places on the mountain path), r = tilt there
  const PLACES = {
    hole: { s: 'ice', x: 1925, t: 'Ich bin ein rundes Loch in der Eiswelt. Wer hineinspringt, wird nass und trifft Fische. Such rechts von mir!' },
    berg: { s: 'ice', x: 1290, t: 'Ich bin ein Berg ganz aus Eis. Auf der einen Seite gehst du hoch, auf der anderen rutschst du ins Wasser. Such fast ganz oben!' },
    tramp: { s: 'ice', x: 2172, t: 'Ich stehe in der Eiswelt und habe Federn, bin aber kein Vogel. Auf mir hüpfst du ganz hoch. Such links von mir!' },
    slide: { s: 'ice', x: 2762, t: 'Ich stehe in der Eiswelt. Du kletterst die Leiter hoch und saust im Sitzen hinunter. Such unten, wo du ankommst!' },
    doctor: { s: 'city', x: 108, t: 'Ich wohne in der Stadt und trage einen weissen Mantel. Wer krank ist, kommt zu mir. Such links von meinem Haus!' },
    seal: { s: 'city', x: 1980, t: 'Ich habe Flossen und verkaufe in der Stadt Mützen, Schals und Spielzeug. Such links von meinem Laden!' },
    cinema: { s: 'city', x: 2858, t: 'In mein Haus in der Stadt gehst du, wenn du Popcorn essen und einen Film sehen willst. Such rechts von mir!' },
    end: { s: 'city', x: 4410, t: 'Wir stehen in der Stadt an der Strasse und leuchten im Dunkeln. Geh an der letzten von uns vorbei, bis fast ans Ende der Stadt!' },
    stump: { s: 'forest', x: 3394, t: 'Früher war ich ein grosser Baum im Wald, jetzt bin ich nur noch ein kurzer Rest. Links neben mir liegt ein runder Stein. Such rechts von mir!' },
    stars: { s: 'forest', x: 2968, t: 'Ich stehe im Wald und habe ein grosses Fernrohr. Bei mir kannst du Mond und Sterne anschauen. Such rechts von mir!' },
    trees: { s: 'forest', x: 3650, t: 'Im Winter sind wir grün, und im Wald gibt es viele von uns. Such ganz am Ende des Waldes, zwischen den letzten zwei von uns!' },
    engine: { s: 'woodmtn', x: 2215, t: 'Ich fahre auf Schienen und mache Rauch. Such vorne vor meiner Nase, aber in der Welt mit dem hohen Berg!' },
    path: { s: 'woodmtn', x: 845, h: 0, t: 'Ich bin der Weg auf den hohen Berg und gehe immer hin und her. Such auf meinem fünften Stück!' },
    plane: { s: 'airport', x: 1440, t: 'Ich habe zwei Flügel und bringe dich in die Südsee. Such links von mir, hinter meinem Schwanz!' },
  };
  let st = { id: '', last: '', until: 0 };
  try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); st = { id: Object.hasOwn(PLACES, d.id) ? d.id : '', last: String(d.last || ''), until: +d.until || 0 }; } catch (e) { /* no storage: start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } showRiddle(); };
  const wait = () => { st.until = Math.min(st.until, Date.now() + PAUSE); return Math.max(0, st.until - Date.now()); };      // a changed device clock never makes the pause longer
  const mins = () => { const m = Math.ceil(wait() / 60000); return m === 1 ? '1 Minute' : m + ' Minuten'; };
  function showRiddle() { const el = $('bagRiddle'); el.hidden = !st.id; el.textContent = st.id ? 'Schatz-Rätsel: ' + PLACES[st.id].t : ''; }

  // ---------- the bear's window ----------
  G.ui = G.ui || { modal: false };
  let open = false, face = '', openedAt = 0;
  function talk() {
    let text, info, btn = 'Fertig';
    if (!st.id && wait() > 0) { text = 'Gut gemacht! Ich muss zuerst ein neues Versteck suchen.'; info = 'Komm in ' + mins() + ' wieder.'; }
    else {
      const again = !!st.id;
      if (!again) { const ids = Object.keys(PLACES).filter(k => k !== st.last); st.id = ids[Math.floor(Math.random() * ids.length)]; save(); }
      text = PLACES[st.id].t; btn = 'Schatz suchen';
      info = again ? 'Am richtigen Ort leuchtet es ein wenig. Spring dort 2-mal hintereinander!' : 'Am richtigen Ort leuchtet es ein wenig. Spring dort 2-mal hintereinander, dann sind alle deine Herzen voll! Das Rätsel steht auch im Rucksack.';
    }
    face = face || bearTex().image.toDataURL();
    $('treasureBear').src = face; $('treasureText').textContent = text; $('treasureInfo').textContent = info; $('treasureClose').textContent = btn;
    open = true; openedAt = performance.now(); G.ui.modal = true; G.scenes.prompt(''); $('treasure').hidden = false; $('treasureClose').focus({ preventScroll: true });
  }
  function hide() { open = false; G.ui.modal = false; $('treasure').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  $('treasureClose').addEventListener('click', () => { if (performance.now() - openedAt > 400) hide(); });      // the tap on the bear must not close the window that opens under the finger
  addEventListener('keydown', e => { if (open && !e.repeat && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); hide(); } });

  // ---------- in the worlds ----------
  const tex = {}, bearTex = () => tex.bear || (tex.bear = G.art.treasure.bearTexture()), glowTex = () => tex.glow || (tex.glow = G.art.treasure.glowTexture()), chestTex = () => tex.chest || (tex.chest = G.art.treasure.chestTexture(true));
  const NEAR = 70, GAP = 2.2;                                   // so close to the glow the jumps count; seconds from the first jump to the second
  const NONE = { scale: { setScalar() {} } };
  let here = null;                                              // { world, id, opt, bear, glow, chest, at (place id), opened, x (chest), n (jumps so far), since (last jump), vy }
  const heightOf = p => p.h !== undefined ? pathHeight(p) : here.opt.ground ? here.opt.ground(p.x) : 0;
  const pathHeight = p => here.opt.path ? here.opt.path(p.x, 4) : 0;
  const mesh = (w, h, t) => here.world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })));
  function found() {
    const p = PLACES[here.at], x = heroX(); here.opened = true; here.t = 0; here.world.removeProp(here.glow); here.glow = null;
    here.x = x + (x <= p.x ? 58 : -58); here.chest = mesh(G.art.treasure.W, G.art.treasure.H, chestTex());                       // next to the penguin, towards the glow
    st = { id: '', last: st.id, until: Date.now() + PAUSE }; save();
    G.state.heartT = 0; while (G.state.eat()) { /* one heart after the other until the bar is full */ }
    G.scenes.prompt(''); G.scenes.toast('Schatz! Alle Herzen voll', 3500);
  }
  const heroX = () => here.world.camX + G.debug.hero.x * G.CONFIG.HERO_SCALE;
  const live = () => here && here.glow && !here.opened && Math.abs((here.opt.floor ? here.opt.floor() : 0) - heightOf(PLACES[here.at])) < 70;       // on the mountain: only from the same piece of the path
  function countJumps(dt) {                                     // two jumps in a row on the glow; the treasure comes when the penguin lands again
    const h = G.debug.hero.state, off = h.vy > 600 && here.vy <= 600; here.vy = h.vy; here.since += dt;
    if (!live() || Math.abs(heroX() - PLACES[here.at].x) > NEAR) { here.n = 0; return; }
    if (off) { here.n = here.since < GAP ? here.n + 1 : 1; here.since = 0; if (here.n === 1 && !G.state.sick) G.scenes.toast('Noch einmal!', 900); }
    if (h.grounded && here.n >= 2) { here.n = 0; if (G.state.sick) G.scenes.toast('Du bist krank: erst zum Arzt in der Stadt'); else found(); }
    else if (h.grounded && here.since > GAP) here.n = 0;
  }
  G.treasure = {
    place(world, id, spots, opt = {}) {
      here = { world, id, opt, bear: null, glow: null, chest: null, at: '', opened: false, t: 9, x: 0, n: 0, since: 9, vy: 0 };
      // first in the list: a tap on the glow is a jump and never uses the sign or the house next to it
      spots.unshift({ get cx() { return here && here.at ? PLACES[here.at].x : -1e6; }, get halfW() { return live() ? 55 : 0; }, get yMax() { return live() ? heightOf(PLACES[here.at]) + 90 : 0; }, get reach() { return live() ? NEAR : 0; },
        noPulse: true, text: '', farText: '', go: () => { G.input.jumpQueued = true; }, mesh: NONE });
      if (id === 'ice') {
        here.bear = mesh(130, 158, bearTex());
        spots.push({ cx: BEAR_X, halfW: 60, yMax: 165, reach: 130, noPulse: true, farText: 'Geh näher zum Eisbären', go: talk, mesh: here.bear,
          text: () => st.id ? 'Eisbär: Rätsel nochmals lesen (E)' : wait() > 0 ? 'Eisbär: neuer Schatz in ' + mins() : 'Eisbär: Schatz-Rätsel holen (E)' });
      }
    },
    leave() { if (!here) return; [here.bear, here.glow, here.chest].forEach(m => m && here.world.removeProp(m)); here = null; },
    frame(dt) {
      if (!here) return;
      const { world } = here, y0 = world.groundY - 8;
      if (!here.opened && here.at !== (st.id && PLACES[st.id].s === here.id ? st.id : '')) {        // the glow appears (or goes, after "Neustart")
        if (here.glow) world.removeProp(here.glow);
        here.at = st.id && PLACES[st.id].s === here.id ? st.id : ''; here.glow = here.at ? mesh(170, 90, glowTex()) : null; here.n = 0;
      }
      if (here.bear) here.bear.position.set(BEAR_X - world.camX, y0 + 79 + Math.sin(performance.now() / 800) * 1.2, 0);
      countJumps(dt);
      if (here.glow) {
        const p = PLACES[here.at]; here.glow.position.set(p.x - world.camX, y0 + heightOf(p) + 27, 0); here.glow.rotation.z = Math.atan((slopeAt(p, 20) - slopeAt(p, -20)) / 40);
        here.glow.material.opacity = here.n ? 1 : 0.55 + Math.sin(performance.now() / 650) * 0.2;       // brighter after the first jump
      }
      if (here.chest) {
        const p = { ...PLACES[here.at], x: here.x }, h = heightOf(p); here.t += dt;
        here.chest.position.set(p.x - world.camX, y0 + h + G.art.treasure.H / 2 + (here.t < 0.6 ? Math.sin(here.t / 0.6 * Math.PI) * 14 : 0), 0);
        here.chest.rotation.z = Math.atan((slopeAt(p, 20) - slopeAt(p, -20)) / 40);
      }
    },
  };
  const slopeAt = (p, d) => heightOf({ ...p, x: p.x + d });
  G.state.on(kind => { if (kind === 'reset') { st = { id: '', last: '', until: 0 }; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } showRiddle(); } });
  showRiddle();
  G.treasureDebug = { PLACES, get st() { return st; }, set(id) { st.id = id; st.until = 0; save(); }, talk };
})(window.G);
