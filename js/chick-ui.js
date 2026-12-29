// chick-ui.js — feeding the hatched chicks: the "Küken füttern" button under the counters (or key F) gives the hungriest chick one fish. Single chicks can be fed in the bag.
// The hunger clock itself lives in state.js (tickChicks), the green colour in followers.js.
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id), btn = $('feedBtn'), C = G.CONFIG;
  const mins = s => Math.max(1, Math.ceil(s / 60));
  function mood(c) {
    if (G.state.chickGreen(c)) return 'krank vor Hunger, noch ' + mins(C.CHICK_HUNGER_SECONDS + C.CHICK_GREEN_SECONDS - c.t) + ' Min.';
    return c.t < C.CHICK_FULL_SECONDS ? 'satt' : 'braucht Fisch in ' + mins(C.CHICK_HUNGER_SECONDS - c.t) + ' Min.';
  }
  function feed(i) {
    const r = G.state.feedChick(i);
    G.scenes.toast({ nochick: 'Du hast noch kein Küken', full: i === undefined ? 'Alle Küken sind satt' : 'Dieses Küken ist satt', nofish: 'Du brauchst einen Fisch zum Füttern', saved: 'Gerettet! Das Küken ist wieder gesund', fed: 'Mmh! Das Küken ist satt' }[r]);
  }
  function render() {
    const i = G.state.hungriest(), c = G.state.chickList[i];
    btn.hidden = i < 0; if (i < 0) return;
    const green = G.state.chickGreen(c), full = c.t < C.CHICK_FULL_SECONDS;
    btn.classList.toggle('green', green); btn.classList.toggle('full', full);
    $('feedText').textContent = full ? 'Küken satt' : green ? 'Füttern! Noch ' + mins(C.CHICK_HUNGER_SECONDS + C.CHICK_GREEN_SECONDS - c.t) + ' Min.' : 'Küken füttern';
  }
  btn.addEventListener('click', () => { btn.blur(); feed(); });
  addEventListener('keydown', e => {
    if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || G.ui.modal || $('hud').classList.contains('hidden') || btn.hidden) return;
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    e.preventDefault(); feed();
  });
  G.state.on(render); render();
  G.chickUI = { mood, feed };
})(window.G);
