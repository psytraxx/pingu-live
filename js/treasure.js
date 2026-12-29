// treasure.js — the treasure hunt. The polar bear next to the train (ice world) hides a chest somewhere in the free worlds and gives a riddle that describes the place.
// Opening the chest fills the hearts; TREASURE_PAUSE_SECONDS later the bear hides the next one. Saved under its own key; playing together, everyone hunts alone.
// A scene takes part with one line in enter(), after its spots are made: G.treasure.place(world, id, spots, { ground(x), floor() }).
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id), KEY = 'pingu-schatz', PAUSE = G.CONFIG.TREASURE_PAUSE_SECONDS * 1000, BEAR_X = G.CONFIG.TREASURE_BEAR_X;
  // s = scene, x = place, h = height above the ground (only for places on the mountain path), r = tilt there
  const PLACES = {
    hole: { s: 'ice', x: 1925, t: 'Ich bin rund und nass, mitten in Eis und Schnee. Wer in mich hineinspringt, trifft Fische. Such zwischen mir und dem Wegweiser!' },
    berg: { s: 'ice', x: 1290, t: 'Hinauf gehst du langsam, hinunter geht es von selbst. Ich bin ganz aus Eis, und an meinem Fuss wartet das Wasser. Such kurz vor meinem höchsten Punkt!' },
    tramp: { s: 'ice', x: 2172, t: 'Ich habe Federn und bin doch kein Vogel. Wer auf mir steht, bleibt nicht lange unten. Such links von mir!' },
    slide: { s: 'ice', x: 2762, t: 'Zu mir hinauf geht es über Sprossen, von mir hinunter im Sitzen. Such dort, wo die Fahrt zu Ende ist!' },
    doctor: { s: 'city', x: 108, t: 'Mein Schwanz ist buschig, mein Mantel ist weiss. Wer keine Herzen mehr hat, kommt zu mir. Such links von meinem Haus!' },
    seal: { s: 'city', x: 1690, t: 'Ich verkaufe Mützen und Stiefel, aber selber trage ich nur Fell und Flossen. Such links von meinem Laden!' },
    cinema: { s: 'city', x: 2568, t: 'Bei mir muss es dunkel sein, damit man etwas sieht. Alle sitzen still, und doch erleben sie ein Abenteuer. Such rechts neben mir!' },
    end: { s: 'city', x: 4120, t: 'Wir leuchten, wenn es dunkel wird, und stehen in der Stadt immer am selben Fleck. Such weit hinter der letzten von uns, dort, wo die Strasse aufhört!' },
    stump: { s: 'forest', x: 3394, t: 'Früher war ich hoch und voller Nadeln. Heute zählt man an mir die Jahre. Links neben mir liegt ein bemooster Stein. Such rechts von mir!' },
    stars: { s: 'forest', x: 2968, t: 'Mein Auge ist aus Glas. Es sieht nichts, was nah ist, aber es kennt den Saturn. Such rechts neben meinem Turm!' },
    trees: { s: 'forest', x: 3650, t: 'Wir sind sehr viele, wir sind im Winter grün, und keiner von uns läuft weg. Such zwischen den letzten zwei von uns, weit weg von der Stadt!' },
    engine: { s: 'woodmtn', x: 2215, t: 'Ich schnaufe und bin nie müde, ich rauche und bin kein Ofen. Such vor meiner Nase, aber dort, wo ein hoher Berg neben mir steht!' },
    path: { s: 'woodmtn', x: 845, h: 0, t: 'Ich laufe hin und her wie ein Schuhband und komme doch immer höher. Such auf meinem fünften Stück!' },
    plane: { s: 'airport', x: 1440, t: 'Ich habe Flügel und bin kein Vogel, ich habe eine Nase und rieche nichts. Such hinter meinem Schwanz!' },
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
      info = again ? 'Du hast diesen Schatz noch nicht gefunden.' : 'Ich habe eine Schatztruhe versteckt. Sie füllt alle deine Herzen. Das Rätsel steht auch im Rucksack.';
    }
    face = face || bearTex().image.toDataURL();
    $('treasureBear').src = face; $('treasureText').textContent = text; $('treasureInfo').textContent = info; $('treasureClose').textContent = btn;
    open = true; openedAt = performance.now(); G.ui.modal = true; G.scenes.prompt(''); $('treasure').hidden = false; $('treasureClose').focus({ preventScroll: true });
  }
  function hide() { open = false; G.ui.modal = false; $('treasure').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  $('treasureClose').addEventListener('click', () => { if (performance.now() - openedAt > 400) hide(); });      // the tap on the bear must not close the window that opens under the finger
  addEventListener('keydown', e => { if (open && !e.repeat && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); hide(); } });

  // ---------- in the worlds ----------
  const tex = {}, bearTex = () => tex.bear || (tex.bear = G.art.treasure.bearTexture()), chestTex = o => tex[o] || (tex[o] = G.art.treasure.chestTexture(o));
  const NONE = { scale: { setScalar() {} } };
  let here = null;                                              // { world, id, opt, bear, chest, at (place id), opened }
  const heightOf = p => p.h !== undefined ? pathHeight(p) : here.opt.ground ? here.opt.ground(p.x) : 0;
  const pathHeight = p => here.opt.path ? here.opt.path(p.x, 4) : 0;
  const mesh = (w, h, t) => here.world.addProp(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })));
  function found() {
    if (!here || !here.chest || here.opened) return;
    here.opened = true; here.chest.material.map = chestTex(true); here.t = 0;
    st = { id: '', last: st.id, until: Date.now() + PAUSE }; save();
    G.state.heartT = 0; while (G.state.eat()) { /* one heart after the other until the bar is full */ }
    G.scenes.prompt(''); G.scenes.toast('Schatz! Alle Herzen voll', 3500);
  }
  G.treasure = {
    place(world, id, spots, opt = {}) {
      here = { world, id, opt, bear: null, chest: null, at: '', opened: false, t: 9 };
      // first in the list: a tap on the chest never uses the sign or the house next to it
      const live = () => here && here.chest && !here.opened && Math.abs((opt.floor ? opt.floor() : 0) - heightOf(PLACES[here.at])) < 70;       // on the mountain: only from the same piece of the path
      spots.unshift({ get cx() { return here && here.at ? PLACES[here.at].x : -1e6; }, get halfW() { return live() ? 55 : 0; }, get yMax() { return live() ? heightOf(PLACES[here.at]) + 90 : 0; }, get reach() { return live() ? 120 : 0; },
        text: 'Schatztruhe öffnen (E)', farText: 'Geh näher zur Truhe', go: found, get mesh() { return here && here.chest || NONE; } });
      if (id === 'ice') {
        here.bear = mesh(130, 158, bearTex());
        spots.push({ cx: BEAR_X, halfW: 60, yMax: 165, reach: 130, noPulse: true, farText: 'Geh näher zum Eisbären', go: talk, mesh: here.bear,
          text: () => st.id ? 'Eisbär: Rätsel nochmals lesen (E)' : wait() > 0 ? 'Eisbär: neuer Schatz in ' + mins() : 'Eisbär: Schatz-Rätsel holen (E)' });
      }
    },
    leave() { if (!here) return; [here.bear, here.chest].forEach(m => m && here.world.removeProp(m)); here = null; },
    frame(dt) {
      if (!here) return;
      const { world } = here, y0 = world.groundY - 8;
      if (!here.opened && here.at !== (st.id && PLACES[st.id].s === here.id ? st.id : '')) {        // the chest appears (or goes, after "Neustart")
        if (here.chest) world.removeProp(here.chest);
        here.at = st.id && PLACES[st.id].s === here.id ? st.id : ''; here.chest = here.at ? mesh(G.art.treasure.W, G.art.treasure.H, chestTex(false)) : null;
      }
      if (here.bear) here.bear.position.set(BEAR_X - world.camX, y0 + 79 + Math.sin(performance.now() / 800) * 1.2, 0);
      if (here.chest) {
        const p = PLACES[here.at], h = heightOf(p); here.t += dt;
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
