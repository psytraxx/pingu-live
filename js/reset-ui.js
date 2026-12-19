// reset-ui.js — "Neustart" button with a safety question (kids must not wipe the game by accident). Yes = everything starts again, including the saved game.
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false;
  function show() { open = true; G.ui.modal = true; $('reset').hidden = false; $('resetNo').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('reset').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  $('resetBtn').addEventListener('click', show);
  $('resetNo').addEventListener('click', hide);
  $('resetYes').addEventListener('click', () => { hide(); G.state.reset(); G.scenes.transition('welcome'); G.scenes.toast('Neues Spiel'); });
  addEventListener('keydown', e => { if (open && e.code === 'Escape') { e.preventDefault(); hide(); } });
  G.resetUI = { open: show };
})(window.G);
