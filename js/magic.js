// magic.js — the rules of the magic school, used by scene-magic.js and everywhere else: potions (giant, tiny, colourful), the talking hat with its four houses, the wand spells and their sparkles.
// A potion works in every world for POTION_SECONDS of play time. The house is saved as the neckerchief the hat gives (items.tuch1 … tuch4), the wand as items.wand.
window.G = window.G || {};
(function (G) {
  const C = G.CONFIG, A = G.art.magic, $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  const HOUSES = A.HOUSES, SIZE = { big: 1.75, small: 0.45 };
  const M = G.magic = { effect: '', left: 0, flying: false, HOUSES, sizeOf: e => SIZE[e] || 1 };
  let openedAt = 0; const ready = () => performance.now() - openedAt > 350;              // the tap that opened a window must not press a button in it
  function win(id, on) { G.ui.modal = on; $(id).hidden = !on; if (on) { openedAt = performance.now(); G.scenes.prompt(''); } else { G.input.useQueued = false; G.input.jumpQueued = false; } }

  // ---------- potions ----------
  const ING = { dust: 'Sternenstaub', berry: 'Schneebeeren', drop: 'Mondtropfen', moss: 'Regenbogenmoos' };
  const POTIONS = [{ id: 'big', name: 'Riesentrank', does: 'macht dich riesig', of: ['dust', 'berry'], say: 'Du bist riesig!' }, { id: 'small', name: 'Zwergentrank', does: 'macht dich winzig', of: ['drop', 'berry'], say: 'Du bist winzig!' }, { id: 'rainbow', name: 'Bunttrank', does: 'macht dich bunt', of: ['dust', 'moss'], say: 'Du bist kunterbunt!' }];
  function setEffect(e) { M.effect = e; M.left = e ? C.POTION_SECONDS : 0; G.debug.hero.setRainbow(e === 'rainbow'); }
  M.drink = id => { const p = POTIONS.find(q => q.id === id); if (!p) return; setEffect(id); G.music.fx('slurp'); setTimeout(() => G.music.fx('magic'), 350); G.scenes.toast(p.say, 2500); };
  G.state.on(kind => { if (kind === 'reset') setEffect(''); });

  let brewOpen = false, pot = [], done = null, timer = 0;
  Object.keys(ING).forEach(k => { const b = document.createElement('button'), img = document.createElement('img'); b.type = 'button'; b.dataset.k = k; img.alt = ''; img.src = A.ingredientTexture(k).image.toDataURL(); b.append(img, ING[k]); b.addEventListener('click', () => put(k)); $('brewIngs').append(b); });
  POTIONS.forEach(p => { const d = document.createElement('div'), n = document.createElement('b'); n.textContent = p.name + ': '; d.append(n, p.of.map(k => ING[k]).join(' + ') + ' (' + p.does + ')'); $('brewBook').append(d); });
  function renderBrew(text) {
    $('brewText').textContent = text; [...$('brewIngs').children].forEach(b => { b.classList.toggle('on', pot.includes(b.dataset.k)); b.disabled = !!done || pot.length > 1; });
    $('brewDrink').hidden = !done; if (done) $('brewDrink').textContent = done.name + ' trinken'; $('brewStop').hidden = !M.effect || !!done;
  }
  const ASK = 'Kessi: Wirf zwei Zutaten in den Kessel!';
  function put(k) {
    if (!ready() || done || pot.length > 1 || pot.includes(k)) return;
    pot.push(k); G.music.fx('bubble'); renderBrew(pot.length > 1 ? 'Es blubbert und brodelt …' : ING[k] + ' ist im Kessel. Was noch?'); if (pot.length < 2) return;
    timer = setTimeout(() => {
      done = POTIONS.find(p => p.of.every(i => pot.includes(i))) || null; pot = [];
      if (done) { G.music.fx('twinkle'); renderBrew(done.name + ' ist fertig!'); $('brewDrink').focus({ preventScroll: true }); } else { G.music.fx('puff'); renderBrew('Puff! Nur Rauch. Schau ins Rezeptbuch und versuch es nochmals.'); $('brewIngs').firstChild.focus({ preventScroll: true }); }
    }, 1100);
  }
  M.openBrew = () => { if (G.ui.modal) return; brewOpen = true; pot = []; done = null; win('brew', true); renderBrew(ASK); $('brewIngs').firstChild.focus({ preventScroll: true }); };
  function closeBrew() { if (!ready()) return; clearTimeout(timer); brewOpen = false; win('brew', false); }
  $('brewDrink').addEventListener('click', () => { const p = done; if (!p || !ready()) return; closeBrew(); M.drink(p.id); });
  $('brewStop').addEventListener('click', () => { if (!ready()) return; setEffect(''); closeBrew(); G.scenes.toast('Du bist wieder wie vorher'); });
  $('brewClose').addEventListener('click', closeBrew);

  // ---------- Zwirbel, the talking hat: three questions, then one of four houses ----------
  const ASKS = [['Was ist dir am wichtigsten?', [['Mutig sein', 2], ['Ganz viel wissen', 4], ['Für andere da sein', 3], ['Meine Ziele erreichen', 1]]],
    ['Eine Tür ist verschlossen. Was tust du?', [['Ich lese nach, wie sie aufgeht', 4], ['Ich finde einen schlauen Trick', 1], ['Ich klettere durchs Fenster', 2], ['Ich probiere geduldig alle Schlüssel', 3]]],
    ['Ein Freund hat Angst im Dunkeln. Und du?', [['Ich bleibe immer bei ihm', 3], ['Ich gehe mutig voraus', 2], ['Ich mache einen guten Plan', 1], ['Ich erkläre die Geräusche', 4]]]];
  let hatPic = '', hatOpen = false, step = 0, votes = [];
  function options(list) { const box = $('hatOpts'); box.textContent = ''; list.forEach(([t, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => { if (ready()) fn(); }); box.append(b); }); (box.firstChild || $('hatClose')).focus({ preventScroll: true }); }
  function ask(n) { step = n; if (!n) { votes = []; $('hatImg').src = hatPic; } const [q, a] = ASKS[n]; $('hatText').textContent = (n ? 'Hmm, hmm! ' : 'Setz mich auf, und ich finde dein Haus. ') + q; options(a.map(([t, h]) => [t, () => { votes.push(h); G.music.fx('ding'); if (n < 2) ask(n + 1); else choose(); }])); }
  function choose() {
    const n = [0, 0, 0, 0, 0]; votes.forEach(v => n[v]++); const h = votes.reduce((b, v) => (n[v] > n[b] ? v : b), votes[0]);
    G.state.setHouse4(h); G.music.fx('magic'); $('hatText').textContent = 'Du bist ' + HOUSES[h].like + '! Dein Haus ist ' + HOUSES[h].name + ', das Haus für ' + HOUSES[h].virtue + '. Dein Wappentier: ' + HOUSES[h].animal + '. Das Halstuch ist für dich, und dein Gemeinschaftsraum ist oben im Turm.'; $('hatImg').src = G.art.school.crestTexture(h).image.toDataURL(); options([]);
  }
  M.openHat = () => { if (G.ui.modal) return; hatOpen = true; win('hat', true); $('hatImg').src = hatPic = hatPic || A.hatTexture().image.toDataURL(); const h = G.state.house4;
    if (h) { $('hatText').textContent = 'Willkommen zurück, Haus ' + HOUSES[h].name + '! Soll ich nochmals nachdenken?'; options([['Ja, frag mich nochmals', () => ask(0)], ['Nein, ich bleibe', closeHat]]); } else ask(0); };
  function closeHat() { if (!ready()) return; hatOpen = false; win('hat', false); }
  $('hatClose').addEventListener('click', closeHat);

  addEventListener('keydown', e => {                                 // both windows: arrows choose, 1 … 4 press directly, Enter confirms, Esc closes
    if (!hatOpen && !brewOpen) return;
    if ((e.code === 'Escape' || e.code === 'KeyE') && !e.repeat) { e.preventDefault(); if (hatOpen) closeHat(); else closeBrew(); return; }
    if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); return; }
    const bs = [...document.querySelectorAll((hatOpen ? '#hat' : '#brew') + ' button')].filter(b => !b.disabled && !b.hidden), opts = [...$(hatOpen ? 'hatOpts' : 'brewIngs').children], d = /^(?:Digit|Numpad)([1-4])$/.exec(e.code), m = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -1, ArrowDown: 1 }[e.code];
    if (d && opts[d[1] - 1]) { e.preventDefault(); opts[d[1] - 1].click(); } else if (m && bs.length) { e.preventDefault(); bs[(bs.indexOf(document.activeElement) + m + bs.length) % bs.length].focus({ preventScroll: true }); }
  });

  // ---------- wand ----------
  M.canCast = () => { if (G.state.items.wand > 0) return true; G.scenes.toast('Kauf zuerst einen Zauberstab bei Zottel im Klassenzimmer', 3000); return false; };
  // little stars that rise and fade: M.sparkle(x, y, how many, spread) in world units
  const live = []; let tex = null;
  M.sparkle = (x, y, n = 12, r = 60) => { const w = G.debug.world; tex = tex || A.starTexture(); for (let i = 0; i < n && live.length < 90; i++) { const m = w.addProp(new THREE.Mesh(new THREE.PlaneGeometry(28, 28), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })), true); live.push({ m, x: x + (Math.random() - .5) * 2 * r, y: y + (Math.random() - .5) * r, v: 20 + Math.random() * 50, t: -Math.random() * .4, s: .5 + Math.random() * .8 }); } };
  let seaReady = 0;
  function castSea() {
    if ($('spellRow').hidden || G.ui.modal || performance.now() < seaReady) return; const hit = M.seaSpell(); if (!hit.length) { G.scenes.toast('Hier ist gerade kein Fisch'); return; }
    seaReady = performance.now() + 2500; G.music.fx('magic'); hit.forEach(f => M.sparkle(f.x, f.y, 5, 34)); G.scenes.toast('Die Fische schweben!');
  }
  $('spellBtn').addEventListener('click', () => { $('spellBtn').blur(); castSea(); });
  addEventListener('keydown', e => { if (e.repeat || !e.key || e.key.toLowerCase() !== 'z' || e.ctrlKey || e.metaKey || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return; castSea(); });

  M.frame = dt => {
    const cur = G.scenes.current, st = G.debug.hero.state, w = G.debug.world;
    if (M.effect && cur && cur.hud && !G.ui.modal) { M.left -= dt; if (M.left <= 0) { setEffect(''); G.scenes.toast('Der Zaubertrank wirkt nicht mehr'); } }
    const to = M.sizeOf(M.effect); st.size = Math.abs(to - st.size) < .004 ? to : st.size + (to - st.size) * Math.min(1, dt * 3);
    const show = !!cur && cur.id === 'sea' && G.state.items.wand > 0 && !G.state.sick; if ($('spellRow').hidden === show) $('spellRow').hidden = !show;
    for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; s.t += dt; if (s.t > 1.1 || !s.m.parent) { w.removeProp(s.m); s.m.geometry.dispose(); s.m.material.dispose(); live.splice(i, 1); continue; } const k = Math.max(0, s.t / 1.1); s.m.visible = s.t > 0; s.m.position.set(s.x - w.camX, s.y + s.v * k, 0); s.m.rotation.z = k * 2; s.m.scale.setScalar(s.s * Math.sin(Math.PI * Math.min(1, k + .08))); }
  };
})(window.G);
