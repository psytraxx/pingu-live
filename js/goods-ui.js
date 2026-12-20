// goods-ui.js — the airport shop: backpacks (worn), suitcases (carried in the hand) and food (refills one heart). Everything costs C.SHOP_PRICE coins.
window.G = window.G || {};
(function (G) {
  const NAMES = { pack1: 'Roter Rucksack', pack2: 'Blauer Rucksack', case1: 'Brauner Koffer', case2: 'Blauer Koffer' };
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false;
  function render() {
    const c = G.state.coins, price = G.CONFIG.SHOP_PRICE;
    $('goodsHave').textContent = `Münzen: ${c}   Herzen: ${G.state.hearts} von 5`;
    document.querySelectorAll('#goods [data-i]').forEach(b => { const k = b.dataset.i, n = G.state.items[k]; b.disabled = c < price || n > 0; $('n-' + k).textContent = n ? 'schon gekauft' : `${price} Münzen`; });
    document.querySelectorAll('#goods [data-f]').forEach(b => { b.disabled = c < price; });
  }
  function show() { open = true; G.ui.modal = true; G.scenes.prompt(''); $('goods').hidden = false; render(); $('goods').querySelector('[data-i]').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('goods').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  document.querySelectorAll('#goods [data-i]').forEach(b => b.addEventListener('click', () => { if (G.state.buy(b.dataset.i)) { G.scenes.toast(NAMES[b.dataset.i] + ' gekauft'); render(); } else G.scenes.toast(G.state.items[b.dataset.i] > 0 ? 'Das hast du schon' : 'Zu wenig Münzen'); }));
  document.querySelectorAll('#goods [data-f]').forEach(b => b.addEventListener('click', () => {
    if (G.state.hearts >= 5) { G.scenes.toast('Du bist satt: alle Herzen sind voll'); return; }          // not charged
    if (G.state.coins < G.CONFIG.SHOP_PRICE) { G.scenes.toast('Zu wenig Münzen'); return; }
    G.state.add('coins', -G.CONFIG.SHOP_PRICE); G.state.eat(); G.scenes.toast(b.dataset.f + ' gegessen: +1 Herz'); render();
  }));
  $('goodsClose').addEventListener('click', hide);
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); hide(); } });
  G.state.on(() => { if (open) render(); });
  G.goods = { open: show };
})(window.G);
