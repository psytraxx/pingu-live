// quests.js — two jobs from the animals next to the polar bear (ice world), as often as you like:
//  photo hunt: the reindeer sells a camera once (SHOP_PRICE, items.camera), then wishes for a picture of the penguin at some place. There, the "Foto machen" button (or C) opens the viewfinder: the frame swings to and fro, press when the penguin is in the middle. The picture goes back to the reindeer: coins, and it stays in the album (bag).
//  parcel post: the snowy owl gives a parcel for an animal in another world; hand it over there (E or tap) for coins.
// Saved under its own key; playing together, everyone has jobs of their own. A scene where parcels arrive calls G.quests.place(id, spots) in enter(), after its spots are made.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, $ = id => document.getElementById(id), KEY = 'pingu-auftraege';
  // s = scene, x = where to stand, r = how far off is still fine, h = only this high up, off = stand at least this far beside it (small things would be hidden behind the penguin); t = the wish, n = name in the album
  const PHOTOS = {
    snowman: { s: 'city', x: 1212, r: 150, off: 62, n: 'Schneemann', t: 'neben dem Schneemann in der Stadt' },
    cinema: { s: 'city', x: C.CINEMA_X, r: 160, n: 'Kino', t: 'vor dem Kino in der Stadt' },
    restaurant: { s: 'city', x: C.RESTAURANT_X, r: 150, n: 'Fischrestaurant', t: 'vor dem Fischrestaurant in der Stadt' },
    pond: { s: 'forest', x: C.POND_X, r: 220, n: 'Eisteich', t: 'auf dem zugefrorenen Teich im Wald' },
    fire: { s: 'forest', x: 1595, r: 150, off: 62, n: 'Lagerfeuer', t: 'am Lagerfeuer im Wald' },
    elk: { s: 'forest', x: 2520, r: 140, n: 'Elch', t: 'neben dem Elch im Wald' },
    scope: { s: 'observatory', x: 560, r: 140, n: 'Fernrohr', t: 'vor dem grossen Fernrohr in der Sternwarte' },
    summit: { s: 'woodmtn', x: 985, r: 90, h: 880, n: 'Gipfel', t: 'neben der Fahne ganz oben auf dem Waldberg' },
    plane: { s: 'airport', x: 1800, r: 210, n: 'Flugzeug', t: 'vor dem Flugzeug auf dem Flugplatz' },
    tramp: { s: 'ice', x: C.PLAY_X + 70, r: 80, n: 'Trampolin', t: 'auf dem Trampolin in der Eiswelt' },
    slide: { s: 'ice', x: C.PLAY_X + 340, r: 170, n: 'Rutsche', t: 'bei der Rutsche in der Eiswelt' },
    house: { s: 'ice', get x() { return G.home.mine(); }, r: 220, n: 'Mein Haus', t: 'vor deinem Haus in der Eiswelt' },
  };
  // to = who gets it (the owl's words), w = where, a = short form for the prompt; x = the same place as the animal's own hotspot, if it has one
  const PARCELS = {
    doctor: { s: 'city', x: C.DOCTOR_X, r: 230, to: 'den Arzt', w: 'in der Stadt', a: 'dem Arzt' },
    bear: { s: 'city', x: C.STALL_X, r: 220, to: 'den Eisbären am Fischstand', w: 'in der Stadt', a: 'dem Eisbären' },
    fox: { s: 'city', x: C.MOONSHOP_X, r: 200, to: 'den Fuchs am Mondstein-Stand', w: 'in der Stadt', a: 'dem Fuchs' },
    seal: { s: 'city', x: C.SHOP_X, r: 230, to: 'die Robbe im Laden', w: 'in der Stadt', a: 'der Robbe' },
    walrus: { s: 'petshop', x: 600, r: 200, to: 'das Walross im Haustierladen', w: 'in der Stadt', a: 'dem Walross' },
    elk: { s: 'forest', x: 2520, r: 170, to: 'den Elch', w: 'im Wald', a: 'dem Elch' },
    redfox: { s: 'forest', x: 1690, r: 150, to: 'den Fuchs beim Lagerfeuer', w: 'im Wald', a: 'dem Fuchs' },
    marmot: { s: 'woodmtn', x: 860, r: 170, h: 880, to: 'das Murmeltier am Andenken-Stand', w: 'ganz oben auf dem Waldberg', a: 'dem Murmeltier' },
    airseal: { s: 'terminal', x: 960, r: 200, to: 'die Robbe im Flughafen-Laden', w: 'im Flughafen', a: 'der Robbe' },
  };
  const ALBUM = $('albumGrid'), isPic = s => typeof s === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
  const fresh = () => ({ photo: '', shot: '', lastPhoto: '', parcel: '', lastParcel: '', album: {} });
  let st = fresh();
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (Object.hasOwn(PHOTOS, d.photo)) { st.photo = d.photo; if (isPic(d.shot)) st.shot = d.shot; }
    if (Object.hasOwn(PARCELS, d.parcel)) st.parcel = d.parcel;
    st.lastPhoto = String(d.lastPhoto || ''); st.lastParcel = String(d.lastParcel || '');
    Object.keys(PHOTOS).forEach(k => { if (d.album && isPic(d.album[k])) st.album[k] = d.album[k]; });
  } catch (e) { /* no storage: start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } show(); };
  const pick = (all, last) => { const ids = Object.keys(all).filter(k => k !== last); return ids[Math.floor(Math.random() * ids.length)]; };
  const parcelText = p => p.to + ' ' + p.w;
  function show() {                                               // button in the game, notes and album button in the bag
    $('photoRow').hidden = !st.photo || !!st.shot;
    $('bagPhoto').hidden = !st.photo; $('bagParcel').hidden = !st.parcel; $('albumBtn').hidden = !Object.keys(st.album).length;
    if (st.photo) $('bagPhoto').textContent = st.shot ? 'Foto fertig: Bring es dem Rentier in der Eiswelt.' : 'Foto-Wunsch: Ein Bild von dir ' + PHOTOS[st.photo].t + '.';
    if (st.parcel) $('bagParcel').textContent = 'Paket für ' + parcelText(PARCELS[st.parcel]) + '.';
  }

  // ---------- windows: talking to the two animals, the finished picture, the album ----------
  G.ui = G.ui || { modal: false };
  let win = '', openedAt = 0, touched = false;                     // touched: a finger or the mouse went down inside the window since it opened
  const faces = {}, face = k => faces[k] || (faces[k] = tex(k).image.toDataURL());
  function openWin(id) { win = id; openedAt = performance.now(); touched = false; G.ui.modal = true; G.scenes.prompt(''); $(id).hidden = false; $(id + 'Close').focus({ preventScroll: true }); }
  function closeWin() { if (!win) return; $(win).hidden = true; win = ''; G.ui.modal = false; G.input.useQueued = G.input.jumpQueued = false; }
  function talk(title, img, text, info, btn, photo) {
    $('questBuy').hidden = true;
    $('questTitle').textContent = title; $('questImg').src = img; $('questImg').classList.toggle('photo', !!photo); $('questText').textContent = text; $('questInfo').textContent = info; $('questClose').textContent = btn; openWin('quest');
  }
  // the tap that opened a window must not press the button that appears under the finger (on slow phones its click comes late); keys have detail 0
  const meant = e => performance.now() - openedAt > 400 && (touched || e.detail === 0);
  ['quest', 'album'].forEach(id => { $(id).addEventListener('pointerdown', () => { touched = true; }); $(id + 'Close').addEventListener('click', e => { if (meant(e)) closeWin(); }); });
  addEventListener('keydown', e => { if (win && !e.repeat && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); closeWin(); } });
  $('albumBtn').addEventListener('click', () => {
    $('bagClose').click(); ALBUM.textContent = '';
    Object.keys(PHOTOS).filter(k => st.album[k]).forEach(k => { const f = document.createElement('figure'), i = document.createElement('img'), c = document.createElement('figcaption'); i.src = st.album[k]; i.alt = ''; c.textContent = PHOTOS[k].n; f.append(i, c); ALBUM.append(f); });
    $('albumInfo').textContent = Object.keys(st.album).length + ' von ' + Object.keys(PHOTOS).length + ' Bildern'; openWin('album');
  });
  const hasCam = () => G.state.items.camera > 0;
  function sellCam() {
    const p = C.SHOP_PRICE, rich = G.state.coins >= p;
    talk('Fotojagd', face('deer'), 'Für die Fotojagd brauchst du eine Kamera. Ich verkaufe dir eine für ' + p + ' Münzen.', rich ? 'Du hast ' + G.state.coins + ' Münzen.' : 'Du hast erst ' + G.state.coins + (G.state.coins === 1 ? ' Münze' : ' Münzen') + '. Fische kannst du in der Stadt verkaufen.', 'Fertig');
    if (rich) { $('questBuy').textContent = 'Kamera kaufen'; $('questBuy').hidden = false; $('questBuy').focus({ preventScroll: true }); }
  }
  $('questBuy').addEventListener('click', e => { if (meant(e) && G.state.buy('camera')) { G.scenes.toast('Kamera gekauft! −' + C.SHOP_PRICE + ' Münzen'); deer(); } });
  function deer() {
    if (!hasCam()) { sellCam(); return; }
    let thanks = '';
    if (st.shot) { st.album[st.photo] = st.shot; st.lastPhoto = st.photo; st.photo = st.shot = ''; G.state.add('coins', C.PHOTO_COINS); thanks = 'Danke, das Bild ist wunderschön! '; }
    const again = !!st.photo; if (!again) st.photo = pick(PHOTOS, st.lastPhoto); save();
    talk('Fotojagd', face('deer'), thanks + (thanks ? 'Jetzt wünsche ich mir ein Bild von dir ' : 'Ich wünsche mir ein Bild von dir ') + PHOTOS[st.photo].t + '!',
      thanks ? '+' + C.PHOTO_COINS + ' Münzen. Das Bild ist jetzt im Fotoalbum im Rucksack.' : 'Drück dort auf «Foto machen» und bring mir das Bild. Du bekommst ' + C.PHOTO_COINS + ' Münzen.', 'Los geht’s');
  }
  function owl() {
    const again = !!st.parcel; if (!again) { st.parcel = pick(PARCELS, st.lastParcel); save(); }
    talk('Post', face('owl'), (again ? 'Du hast noch ein Paket für ' : 'Hier ist ein Paket für ') + parcelText(PARCELS[st.parcel]) + '.', 'Gib es dort ab, dann bekommst du ' + C.PARCEL_COINS + ' Münzen.', 'Paket bringen');
  }
  function deliver() {
    const p = PARCELS[st.parcel]; if (!p) return;
    st.lastParcel = st.parcel; st.parcel = ''; save(); G.state.add('coins', C.PARCEL_COINS); G.scenes.toast('Paket abgegeben! +' + C.PARCEL_COINS + ' Münzen', 2500);
  }

  // ---------- the viewfinder ----------
  const W = 420, H = 315, SWING = 230, SPEED = 1.4, HIT = 55;     // size of the frame, how far and how fast it swings, how far off the middle still counts (world units)
  const heroX = () => G.debug.world.camX + G.debug.hero.x * C.HERO_SCALE, heroUp = () => (G.debug.hero.state.ground || 0) + G.debug.hero.state.y * C.HERO_SCALE;
  let finder = null;                                              // { t, x, y, at, done }
  const atPlace = p => { const c = G.scenes.current; return c && c.id === p.s && Math.abs(heroX() - p.x) <= p.r && !(p.h && heroUp() < p.h); };
  function startPhoto() {
    if (!st.photo || !hasCam() || st.shot || finder || G.ui.modal || G.scenes.busy || G.paused || $('hud').classList.contains('hidden')) return;
    if (G.state.sick) { G.scenes.toast('Du bist krank: erst zum Arzt in der Stadt'); return; }
    if (!atPlace(PHOTOS[st.photo])) { G.scenes.toast('Gewünscht: ein Bild ' + PHOTOS[st.photo].t, 3000); return; }
    if (Math.abs(heroX() - PHOTOS[st.photo].x) < (PHOTOS[st.photo].off || 0)) { G.scenes.toast('Geh ein bisschen zur Seite', 2500); return; }
    finder = { t: Math.random() < 0.5 ? -1.1 : 2.1, x: 0, y: 0, at: performance.now(), done: false }; G.ui.modal = true; G.scenes.prompt('');
    $('finderText').textContent = 'Drück ab, wenn der Pinguin in der Mitte ist!'; $('finder').hidden = false; aim(0); $('finderShoot').focus({ preventScroll: true });
  }
  function endPhoto() { finder = null; $('finder').hidden = true; G.ui.modal = false; G.input.useQueued = G.input.jumpQueued = false; }
  function aim(dt) {
    const w = G.debug.world, f = finder, k = innerWidth / w.viewW, s = $('finderFrame').style; f.t += dt;
    f.x = heroX() + Math.sin(f.t * SPEED) * SWING; 
    const st0 = G.debug.hero.state, low = w.groundY + (st0.ground || 0) + Math.max(0, st0.y * C.HERO_SCALE - 190) - 40;      // on the trampoline the frame stays down, so that the trampoline is in the picture
    f.y = Math.min(low, w.camY + w.viewH - H) + H / 2;
    s.width = W * k + 'px'; s.height = H * k + 'px'; s.left = ((f.x - W / 2 - w.camX) / w.viewW + 0.5) * innerWidth + 'px'; s.top = (1 - (f.y + H / 2 - w.camY) / w.viewH) * G.stageH() + 'px';
    $('finderFrame').classList.toggle('hit', Math.abs(f.x - heroX()) <= HIT);
  }
  function snap() {                                               // cut the frame out of the picture that is on the screen now
    const w = G.debug.world, src = w.renderer.domElement, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 360; c.height = 270;
    w.render(); const k = src.width / w.viewW;
    g.fillStyle = '#c9d9df'; g.fillRect(0, 0, 360, 270); g.drawImage(src, (finder.x - W / 2 - w.camX + w.viewW / 2) * k, (w.viewH - (finder.y + H / 2 - w.camY)) * k, W * k, H * k, 0, 0, 360, 270);
    return c.toDataURL('image/jpeg', 0.82);
  }
  function shoot() {
    if (!finder || finder.done || performance.now() - finder.at < 400) return;
    if (Math.abs(finder.x - heroX()) > HIT) { $('finderText').textContent = 'Daneben! Versuch es nochmals.'; return; }
    finder.done = true; st.shot = snap(); save();
    const fl = $('photoFlash'); fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 60);
    setTimeout(() => { const n = PHOTOS[st.photo].n; endPhoto(); talk('Foto gelungen!', st.shot, n, 'Bring das Bild dem Rentier in der Eiswelt.', 'Weiter', true); }, 450);
  }
  $('photoBtn').addEventListener('click', () => { $('photoBtn').blur(); startPhoto(); });
  $('finder').addEventListener('pointerdown', e => { if (e.target.closest('#finderCancel')) return; e.preventDefault(); shoot(); });
  $('finderCancel').addEventListener('click', () => { if (finder && !finder.done) endPhoto(); });
  addEventListener('keydown', e => {
    if (e.repeat || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    if (finder) {
      if (e.code === 'Escape' && !finder.done) { e.preventDefault(); endPhoto(); }
      else if (['KeyE', 'KeyC', 'Space', 'Enter'].includes(e.code)) { if (document.activeElement === $('finderCancel') && (e.code === 'Enter' || e.code === 'Space')) return; e.preventDefault(); shoot(); }
    } else if (e.code === 'KeyC') startPhoto();
  });

  // ---------- in the worlds ----------
  const texs = {}, tex = k => texs[k] || (texs[k] = G.art.quests[k + 'Texture']());
  const mesh = (w, h, t) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }));
  const NONE = { scale: { setScalar() {} } };
  let here = [], carried = null;
  G.quests = {
    place(id, spots) {
      const open = k => st.parcel === k && !(PARCELS[k].h && heroUp() < PARCELS[k].h);
      // first in the list: as long as there is a parcel for this animal, handing it over goes before its shop
      Object.keys(PARCELS).filter(k => PARCELS[k].s === id).forEach(k => { const p = PARCELS[k];
        spots.unshift({ cx: p.x, get halfW() { return open(k) ? 110 : 0; }, get reach() { return open(k) ? p.r : 0; }, yMax: p.h ? p.h + 220 : 230, noPulse: true, text: 'Paket ' + p.a + ' geben (E)', farText: 'Geh näher hin', go: deliver, mesh: NONE }); });
      if (id !== 'ice') return;
      const w = G.debug.world; here = [['deer', C.DEER_X], ['owl', C.OWL_X]].map(([k, x], i) => ({ x, i, m: w.addProp(mesh(130, 158, tex(k))) }));
      const spot = (h, far, text, go) => spots.push({ cx: h.x, halfW: 60, yMax: 165, reach: 130, noPulse: true, farText: far, text, go, mesh: h.m });
      spot(here[0], 'Geh näher zum Rentier', () => !hasCam() ? 'Rentier: Kamera kaufen (E)' : st.shot ? 'Rentier: Foto abgeben (E)' : st.photo ? 'Rentier: Wunsch nochmals lesen (E)' : 'Rentier: Foto-Wunsch holen (E)', deer);
      spot(here[1], 'Geh näher zur Schnee-Eule', () => st.parcel ? 'Schnee-Eule: Adresse nochmals lesen (E)' : 'Schnee-Eule: Paket holen (E)', owl);
    },
    leave() { here.forEach(h => G.debug.world.removeProp(h.m)); here = []; },
    frame(dt) {
      const w = G.debug.world;
      here.forEach(h => h.m.position.set(h.x - w.camX, w.groundY - 8 + 79 + Math.sin(performance.now() / 800 + 1 + h.i * 1.7) * 1.2, 0));
      if (!carried) {                                             // the parcel under the flipper, moves with the body
        carried = mesh(48, 44, tex('parcel')); carried.position.set(42, 40, 0); carried.renderOrder = w.heroSlot.renderOrder + 7; G.debug.hero.rig.children[0].add(carried);
      }
      carried.visible = !!st.parcel;
      if (finder && !finder.done) aim(dt);
    },
  };
  G.state.on(kind => { if (kind === 'reset') { st = fresh(); try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } show(); } });
  show();
  G.questDebug = { PHOTOS, PARCELS, get st() { return st; }, get finder() { return finder; }, set(k, v) { st[k] = v; if (k === 'photo') st.shot = ''; save(); }, heroX };
})(window.G);
