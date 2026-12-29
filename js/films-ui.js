// films-ui.js — the small window at the cinema halls: choose one of the hall's films (tap / click, arrow keys + Enter, or keys 1 and 2).
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false, openedAt = 0, done = null;
  const ready = () => performance.now() - openedAt > 350;              // the tap that opened the window must not choose a film
  function hide() { open = false; G.ui.modal = false; $('films').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  function pick(n) { if (!open || !ready()) return; hide(); done(n); }
  function show(hall, cb) {
    if (open || G.ui.modal) return; open = true; openedAt = performance.now(); done = cb; G.ui.modal = true; G.scenes.prompt('');
    $('filmsTitle').textContent = hall === 1 ? 'Saal 1: Abenteuer' : 'Saal 2: Komödien';
    const row = $('filmsRow'); row.textContent = '';
    G.films.list.forEach((f, n) => {
      if (f.hall !== hall) return;
      const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; c.width = 480; c.height = 300;
      G.films.still(c.getContext('2d'), n, 0, 0, 480, 300); b.append(c, f.name); b.addEventListener('click', () => pick(n)); row.append(b);
    });
    $('films').hidden = false; row.firstChild.focus({ preventScroll: true });
  }
  $('filmsClose').addEventListener('click', () => { if (ready()) hide(); });
  addEventListener('keydown', e => {
    if (!open) return; const bs = [...$('filmsRow').children], i = bs.indexOf(document.activeElement), d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code], k = { Digit1: 0, Numpad1: 0, Digit2: 1, Numpad2: 1 }[e.code];
    if (e.repeat) { if (e.code === 'Enter' || e.code === 'Space') e.preventDefault(); return; }
    if (e.code === 'Escape' || e.code === 'KeyE') { e.preventDefault(); if (ready()) hide(); }
    else if (d) { e.preventDefault(); bs[(i + d + bs.length) % bs.length].focus(); }
    else if (k !== undefined && bs[k]) { e.preventDefault(); bs[k].click(); }
  });
  G.filmChoice = { open: show, get isOpen() { return open; } };
})(window.G);
