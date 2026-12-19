// chest-ui.js — the chest in the igloo: every teddy bought in the shop lives here (balls do not).
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false, img = null;
  function render() {
    const n = G.state.items.teddy;
    $('chestInfo').textContent = n ? `In der Kiste: ${n} Kuscheltier${n > 1 ? 'e' : ''}` : 'Die Kiste ist noch leer. Kuscheltiere gibt es beim Laden der Robbe.';
    img = img || G.art.itemTexture('teddy').image.toDataURL();
    $('chestRow').innerHTML = Array.from({ length: Math.min(n, 24) }, () => `<img alt="" src="${img}">`).join('');
  }
  function show() { open = true; G.ui.modal = true; G.scenes.prompt(''); $('chest').hidden = false; render(); $('chestClose').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('chest').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  $('chestClose').addEventListener('click', hide);
  addEventListener('keydown', e => { if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); hide(); } });
  G.state.on(() => { if (open) render(); });
  G.chest = { open: show };
})(window.G);
