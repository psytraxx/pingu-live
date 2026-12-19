// iglu-ui.js — the igloo panel: look inside (built furniture is shown) and build chairs, tables and beds from wood.
window.G = window.G || {};
(function (G) {
  const COST = 3, NAMES = { chair: 'Stuhl', table: 'Tisch', bed: 'Bett' };
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false, openedAt = 0;
  const fresh = () => performance.now() - openedAt < 500;   // the tap/click that opened the panel must not also press a build button under the finger

  function render() {
    const tex = G.art.interiorTexture(G.state.furniture), cv = $('igluView'), g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height); g.drawImage(tex.image, 0, 0, cv.width, cv.height); tex.dispose();
    const w = G.state.wood, f = G.state.furniture, total = f.chair + f.table + f.bed;
    $('igluInfo').textContent = total ? `Im Iglu: ${f.bed} Bett, ${f.table} Tisch, ${f.chair} Stuhl` : 'Das Iglu ist noch leer.';
    document.querySelectorAll('#iglu [data-k]').forEach(b => { b.disabled = w < COST; b.querySelector('small').textContent = `${COST} Holz`; });
    $('igluHave').textContent = `Holz: ${w}`;
  }
  function show() { open = true; openedAt = performance.now(); G.ui.modal = true; G.scenes.prompt(''); $('iglu').hidden = false; render(); $('iglu').focus({ preventScroll: true }); /* nicht auf einen Bauen-Knopf: sonst baut Leertaste/Enter beim Öffnen automatisch einen Stuhl */ }
  function hide() { open = false; G.ui.modal = false; $('iglu').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }

  document.querySelectorAll('#iglu [data-k]').forEach(b => b.addEventListener('click', () => { if (!fresh() && G.state.build(b.dataset.k)) { G.scenes.toast(NAMES[b.dataset.k] + ' gebaut'); render(); } }));
  $('igluClose').addEventListener('click', hide);
  addEventListener('keydown', e => {
    if (!open) return;
    const k = { Digit1: 'chair', Digit2: 'table', Digit3: 'bed' }[e.code];
    if (k && !e.repeat && !fresh() && G.state.build(k)) { G.scenes.toast(NAMES[k] + ' gebaut'); render(); }
    if ((e.code === 'Escape' || e.code === 'KeyE') && !e.repeat && !fresh()) { e.preventDefault(); hide(); }
  });
  G.state.on(() => { if (open) render(); });
  G.iglu = { open: show, close: hide, get isOpen() { return open; } };
})(window.G);
