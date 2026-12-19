// menu-ui.js — the fish restaurant: three fish menus, each MENU_PRICE coins, each refills one heart.
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false;
  function render() {
    $('menuHave').textContent = `Münzen: ${G.state.coins}   Herzen: ${G.state.hearts} von 5`;
    document.querySelectorAll('#menu [data-m]').forEach(b => { b.disabled = G.state.coins < G.CONFIG.MENU_PRICE; });
  }
  function show() { open = true; G.ui.modal = true; G.scenes.prompt(''); $('menu').hidden = false; render(); $('menu').querySelector('[data-m]').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('menu').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  document.querySelectorAll('#menu [data-m]').forEach(b => b.addEventListener('click', () => {
    if (G.state.hearts >= 5) { G.scenes.toast('Du bist satt: alle Herzen sind voll'); return; }          // not charged
    if (G.state.coins < G.CONFIG.MENU_PRICE) { G.scenes.toast('Zu wenig Münzen'); return; }
    G.state.add('coins', -G.CONFIG.MENU_PRICE); G.state.eat(); G.scenes.toast(b.dataset.m + ' gegessen: +1 Herz'); render();
  }));
  $('menuClose').addEventListener('click', hide);
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); hide(); } });
  G.state.on(() => { if (open) render(); });
  G.menu = { open: show };
})(window.G);
