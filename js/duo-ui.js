// duo-ui.js — "Zu zweit": the window for opening a game (shows the code) or joining one (type the code). The connection itself is in net.js.
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id), input = $('duoCode');
  let open = false;
  function render() {
    if (!open) return;
    const s = G.net.status, view = s === 'waiting' ? 'wait' : s === 'on' ? 'on' : s === 'off' ? 'menu' : 'busy';
    document.querySelectorAll('#duo [data-view]').forEach(v => { v.hidden = v.dataset.view !== view; });
    $('duoError').textContent = G.net.error; $('duoError').hidden = !G.net.error;
    $('duoShow').textContent = G.net.code; $('duoShow').setAttribute('aria-label', 'Spiel-Code: ' + G.net.code.split('').join(' '));
    $('duoClose').textContent = view === 'menu' ? 'Allein spielen' : 'Losspielen';
  }
  function show() { if (open || G.ui.modal) return; open = true; G.ui.modal = true; G.net.error = ''; G.scenes.prompt(''); $('duo').hidden = false; render(); $('duo').focus({ preventScroll: true }); }
  function hide() { if (!open) return; open = false; G.ui.modal = false; input.blur(); $('duo').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  const join = () => { input.blur(); G.net.join(input.value); };
  $('duoBtn').addEventListener('click', () => { $('duoBtn').blur(); show(); });
  $('duoOpen').addEventListener('click', () => G.net.open());
  $('duoJoin').addEventListener('click', join);
  $('duoCancel').addEventListener('click', () => G.net.leave());
  $('duoStop').addEventListener('click', () => G.net.leave());
  $('duoLeave').addEventListener('click', () => G.net.leave());
  $('duoClose').addEventListener('click', hide);
  input.addEventListener('input', () => { const v = G.net.clean(input.value); if (v !== input.value) input.value = v; });
  input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); join(); } else if (e.key === 'Escape') { e.preventDefault(); hide(); } });
  addEventListener('keydown', e => {
    if (e.repeat || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    if (open && (e.code === 'Escape' || e.code === 'KeyG')) { e.preventDefault(); hide(); }
    else if (!open && e.code === 'KeyG' && !G.ui.modal && G.scenes.current && G.scenes.current.hud) { e.preventDefault(); show(); }
  });
  // start screen: "Zu zweit" goes through name and penguin like "Los geht's!", then opens this window
  const start = $('startDuo');
  start.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') e.stopPropagation(); });      // otherwise Enter would also start a game alone
  start.addEventListener('click', () => { start.blur(); const c = G.scenes.current; if (c && c.id === 'welcome' && !G.choose.isOpen) G.choose.show(() => { G.scenes.go('ice'); show(); }); });
  G.net.on(type => {
    if (type !== 'status') return;
    render();
    if (!open && G.net.status === 'off' && G.net.error) G.scenes.toast(G.net.error);
  });
  G.duo = { open: show, close: hide, arrived: hide };
})(window.G);
