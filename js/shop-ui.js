// shop-ui.js — the seal's shop panel: buy clothes (worn by the penguin) and toys (placed in the igloo). Everything costs C.SHOP_PRICE coins and can be bought only once; the rockets (fireworks.js) can be bought again and again.
window.G = window.G || {};
(function (G) {
  const NAMES = { hat: 'Mütze', scarf: 'Schal', boots: 'Stiefel', ball: 'Ball', boat: 'Boot', teddy: 'Kuscheltier' };
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false;
  // rockets: three kinds with their own price, as many as you like
  const R = G.CONFIG.ROCKETS.map((r, i) => {
    const b = document.createElement('button'), img = document.createElement('img'), have = document.createElement('small'), k = 'rocket' + (i + 1); b.type = 'button'; b.dataset.r = k; img.alt = ''; b.append(img, r.name, have); $('shopRockets').append(b);
    b.addEventListener('click', () => { G.scenes.toast(G.state.buyPet(k, r.price) ? r.name + ' gekauft' : 'Zu wenig Münzen'); render(); });
    return { b, img, have, k, price: r.price };
  });
  function render() {
    R.forEach(r => { const n = G.state.items[r.k]; if (!r.img.src) r.img.src = G.art.itemTexture(r.k).image.toDataURL(); r.b.disabled = G.state.coins < r.price; r.have.textContent = r.price + ' Münzen' + (n ? ' · du hast ' + n : ''); });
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
