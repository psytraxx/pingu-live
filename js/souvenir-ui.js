// souvenir-ui.js — the souvenir stand on the summit of the wooded mountain: snow globe, mountain pennant and pin (5 coins each; shown in the Rucksack).
window.G = window.G || {};
(function (G) {
  const NAMES = { snowglobe: 'Schneekugel', pennant: 'Berg-Wimpel', pin: 'Anstecker' };
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false, openedAt = 0;
  function render() {
    const c = G.state.coins, price = G.CONFIG.SHOP_PRICE;
    $('souvenirHave').textContent = `Münzen: ${c}`;
    document.querySelectorAll('#souvenir [data-s]').forEach(b => { const k = b.dataset.s, n = G.state.items[k]; b.disabled = c < price || n > 0; $('s-' + k).textContent = n ? 'schon gekauft' : `${price} Münzen`; });
  }
  function show() { open = true; openedAt = performance.now(); G.ui.modal = true; G.scenes.prompt(''); $('souvenir').hidden = false; render(); $('souvenir').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('souvenir').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  document.querySelectorAll('#souvenir [data-s]').forEach(b => b.addEventListener('click', () => { if (performance.now() - openedAt < 400) return; if (G.state.buy(b.dataset.s)) { G.scenes.toast(NAMES[b.dataset.s] + ' gekauft'); render(); } else G.scenes.toast(G.state.items[b.dataset.s] > 0 ? 'Das hast du schon' : 'Zu wenig Münzen'); }));
  $('souvenirClose').addEventListener('click', hide);
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || (e.code === 'KeyE' && performance.now() - openedAt > 400))) { e.preventDefault(); hide(); } });
  G.state.on(() => { if (open) render(); });
  G.souvenir = { open: show };
})(window.G);
