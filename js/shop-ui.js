// shop-ui.js — the seal's shop panel: buy clothes (worn by the penguin) and toys (placed in the igloo). Everything costs C.SHOP_PRICE coins and can be bought only once.
window.G = window.G || {};
(function (G) {
  const NAMES = { hat: 'Mütze', scarf: 'Schal', boots: 'Stiefel', ball: 'Ball', boat: 'Boot', teddy: 'Kuscheltier' };
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false;
  function render() {
    const c = G.state.coins, price = G.CONFIG.SHOP_PRICE;
    $('shopHave').textContent = `Münzen: ${c}`;
    document.querySelectorAll('#shop [data-i]').forEach(b => { const k = b.dataset.i, n = G.state.items[k]; b.disabled = c < price || n > 0; $('n-' + k).textContent = n ? 'schon gekauft' : `${price} Münzen`; });
  }
  function show() { open = true; G.ui.modal = true; G.scenes.prompt(''); $('shop').hidden = false; render(); $('shop').querySelector('[data-i]').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('shop').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  document.querySelectorAll('#shop [data-i]').forEach(b => b.addEventListener('click', () => { if (G.state.buy(b.dataset.i)) { G.scenes.toast(NAMES[b.dataset.i] + ' gekauft'); render(); } else G.scenes.toast(G.state.items[b.dataset.i] > 0 ? 'Das hast du schon' : 'Zu wenig Münzen'); }));
  $('shopClose').addEventListener('click', hide);
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); hide(); } });
  G.state.on(() => { if (open) render(); });
  G.shop = { open: show, close: hide };
})(window.G);
