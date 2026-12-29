// scenes.js — scene manager. A scene is { id, theme, hud, hint, enter(ctx, opts), update(dt, ctx), exit(ctx) }.
// Add a new world: register another scene (see scene-sea.js) and call ctx.transition('<id>') from wherever it is entered.
window.G = window.G || {};
(function (G) {
  const defs = {};
  let ctx = null, cur = null, busy = false;
  const $ = id => document.getElementById(id);

  function applyUI(def) {
    $('welcome').classList.toggle('hidden', !!def.hud);
    $('hud').classList.toggle('hidden', !def.hud);
    const k = document.querySelector('.keys'); if (k) k.textContent = def.hint || '';
    if (!def.hud) $('startBtn').focus({ preventScroll: true });
  }
  function go(id, opts = {}) {                      // instant switch
    const next = defs[id];
    if (G.treasure) G.treasure.leave(); if (G.quests) G.quests.leave(); if (G.fireworks) G.fireworks.leave();
    if (cur && cur.exit) cur.exit(ctx);
    if (G.state.popcorn && id !== 'foyer' && id !== 'saal') G.state.setPopcorn(false);        // popcorn stays in the cinema
    if (!ctx.world.theme || ctx.world.theme !== next.theme) ctx.world.loadTheme(next.theme);
    ctx.hero.reset();
    cur = next; next.enter(ctx, opts); applyUI(next);
  }
  function transition(id, opts = {}) {              // fade to the water colour, switch, fade back
    if (busy) return; busy = true;
    const fade = $('fade'); fade.classList.add('on');
    setTimeout(() => { go(id, opts); setTimeout(() => { fade.classList.remove('on'); busy = false; }, 140); }, 480);
  }
  // tappable things (hole, signposts): { cx, halfW, reach, text, farText, go(ctx), mesh? }
  G.hotspots = {
    active(spots, x) {
      let best = null, bd = 1e9; spots.forEach(s => { const d = Math.abs(x - s.cx); if (d < s.reach && d < bd) { best = s; bd = d; } });
      // when sick you can only fish, sell fish, see the doctor and walk the ways there and back: every other place is closed
      if (best && G.state.sick && !best.sickOk) { const b = best; best = { ...b, noPulse: true, text: 'Du bist krank: erst zum Arzt', go: () => G.scenes.toast('Du bist krank: erst zum Arzt in der Stadt') }; }
      return best;
    },
    tapped(spots, sx, sy, camX, groundY) { return spots.find(s => Math.abs(sx - (s.cx - camX)) < s.halfW && sy > groundY - 50 && sy < groundY + (s.yMax || 160)) || null; },
  };
  // fish / coin counters in the HUD
  const HEART = '<svg viewBox="0 0 24 22"><path d="M12 20 C-3 9 4 -1 12 5 C20 -1 27 9 12 20 Z"/></svg>';
  function showHearts() { const el = $('hearts'); const h = G.state.hearts; el.innerHTML = Array.from({ length: 5 }, (_, i) => HEART.replace('<svg ', i < h ? '<svg ' : '<svg class="off" ')).join(''); }
  function showStats(kind) {
    showHearts(); { const nt = $('nameTag'); if (nt) nt.textContent = G.state.name || ''; }
    $('fishN').textContent = G.state.fish; $('coinN').textContent = G.state.coins;
    $('woodN').textContent = G.state.wood; $('shellN').textContent = G.state.shells; $('trashN').textContent = G.state.trash; $('moonN').textContent = G.state.items.moonstone; $('statTrash').classList.toggle('warn', G.state.sick);
    if (kind && kind !== 'furniture' && kind !== 'items' && kind !== 'gender' && kind !== 'name' && kind !== 'wear') { const el = $({ fish: 'statFish', coins: 'statCoins', wood: 'statWood', shells: 'statShells', trash: 'statTrash', moonstone: 'statMoon' }[kind]); if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }
  }
  G.state.on(showStats); showStats();
  G.scenes = {
    register(def) { defs[def.id] = def; },
    init(c) { ctx = c; ctx.go = go; ctx.transition = transition; },
    go, transition,
    toast(text, ms = 1500) { const el = $('toast'); el.textContent = text; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms); },
    label(spot) { return typeof spot.text === 'function' ? spot.text() : spot.text; },
    prompt(text) { const el = $('prompt'); el.textContent = text || ''; el.classList.toggle('on', !!text); },
    get busy() { return busy; },
    update(dt) { if (cur && !busy && !(G.ui && G.ui.modal)) cur.update(dt, ctx); },
    // the heart clock uses real time (also in menus and while fading); 1 s max per frame so a hidden tab does not drain hearts
    clock(realDt) {
      if (!cur || !cur.hud) return;
      const before = G.state.hearts; G.state.tick(Math.min(realDt, 1));
      if (G.state.hearts < before) G.scenes.toast(G.state.hearts <= 0 ? 'Keine Herzen mehr! Geh zum Arzt' : 'Ein Herz weniger – iss ein Menü');
      const k = G.state.tickChicks(Math.min(realDt, 1));
      if (k.died) G.scenes.toast(k.died > 1 ? k.died + ' Küken sind gestorben' : 'Ein Küken ist gestorben', 4000);
      else if (k.green) G.scenes.toast(k.green > 1 ? k.green + ' Küken sind grün! Gib ihnen Fische' : 'Ein Küken ist grün! Gib ihm einen Fisch', 4000);
    },
    get current() { return cur; },
    get ctx() { return ctx; },
  };
})(window.G);
