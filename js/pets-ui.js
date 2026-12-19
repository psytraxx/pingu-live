// pets-ui.js — the pet shop panel: an egg (C.EGG_PRICE coins; later fed 5 times until an animal hatches) and a mini house (C.HOME_PRICE coins, one per animal; stands next to the igloo).
window.G = window.G || {};
(function (G) {
  const NAMES = { egg: 'Ei', home: 'Mini-Haus' };
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false;
  const price = k => k === 'egg' ? G.CONFIG.EGG_PRICE : G.CONFIG.HOME_PRICE;
  function render() {
    const c = G.state.coins;
    $('petsHave').textContent = `Münzen: ${c}`;
    document.querySelectorAll('#pets [data-p]').forEach(b => { const k = b.dataset.p, n = G.state.items[k]; b.disabled = c < price(k) || (k === 'home' && n >= 5); $('n-' + k).textContent = k === 'home' && n >= 5 ? 'alle 5 Plätze belegt' : n ? `${price(k)} Münzen · hast ${n}` : `${price(k)} Münzen`; });
  }
  function show() { open = true; G.ui.modal = true; G.scenes.prompt(''); $('pets').hidden = false; render(); $('pets').querySelector('[data-p]').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('pets').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  document.querySelectorAll('#pets [data-p]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.p; if (G.state.buyPet(k, price(k))) { G.scenes.toast(NAMES[k] + ' gekauft'); render(); } else G.scenes.toast('Zu wenig Münzen'); }));
  $('petsClose').addEventListener('click', hide);
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); hide(); } });
  G.state.on(() => { if (open) render(); });
  G.pets = { open: show };
})(window.G);
