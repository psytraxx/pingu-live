// bag-ui.js — the always-visible "Rucksack" button (or key I): shows everything the player has bought (clothes, toys, backpacks, suitcases, ticket) and built (furniture). No food.
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id);
  G.ui = G.ui || { modal: false };
  let open = false;
  const ITEMS = [['hat', 'Mütze'], ['scarf', 'Schal'], ['boots', 'Stiefel'], ['ball', 'Ball'], ['boat', 'Boot'], ['teddy', 'Kuscheltier'], ['pack1', 'Roter Rucksack'], ['pack2', 'Blauer Rucksack'], ['case1', 'Brauner Koffer'], ['case2', 'Blauer Koffer'], ['ticket', 'Flugticket'], ['egg', 'Ei'], ['home', 'Mini-Haus'], ['snowglobe', 'Schneekugel'], ['pennant', 'Berg-Wimpel'], ['pin', 'Anstecker'], ['moonstone', 'Mondstein'], ['camera', 'Kamera'], ['wand', 'Zauberstab'], ...[1, 2, 3, 4].map(i => ['tuch' + i, 'Halstuch ' + G.art.magic.HOUSES[i].name]), ...G.CONFIG.ROCKETS.map((r, i) => ['rocket' + (i + 1), r.name])];
  const WEAR = ['hat', 'scarf', 'boots', 'pack1', 'pack2', 'case1', 'case2', 'wand', 'tuch1', 'tuch2', 'tuch3', 'tuch4'];     // can be put on / taken off
  const FURN = [['chair', 'Stuhl'], ['table', 'Tisch'], ['bed', 'Bett'], ['sofa', 'Sofa'], ['shelf', 'Regal'], ['lamp', 'Lampe'], ['plant', 'Pflanze'], ['wardrobe', 'Schrank'], ['fireplace', 'Kamin']];
  const src = (kind, k) => { try { return (kind === 'furn' ? G.art.furnitureTexture(k) : G.art.itemTexture(k)).image.toDataURL(); } catch (e) { return ''; } };
  function render() {
    const cells = [];
    ITEMS.forEach(([k, name]) => { const n = G.state.items[k]; if (n > 0) cells.push([src('item', k), name, n, WEAR.includes(k) ? k : null, k === 'egg' ? 'egg' : null]); });
    const live = G.state.activeChicks(), homeless = G.state.chicks - live;
    G.state.chickList.slice(0, live).forEach((c, i) => cells.push([src('item', 'chick'), 'Küken ' + ({ hat: 'mit Mütze', scarf: 'mit Schal', glasses: 'mit Brille', crown: 'mit Krone', flower: 'mit Blume' }[c.acc] || ''), 1, null, null, G.chickUI.mood(c), i, G.state.chickGreen(c)]));       // every chick has its own hunger
    if (homeless > 0) cells.push([src('item', 'chick'), 'Küken', homeless, null, null, 'braucht ein Mini-Haus']);
    FURN.forEach(([k, name]) => { const n = G.state.land.furniture[k] + G.state.sea.furniture[k]; if (n > 0) cells.push([src('furn', k), name, n]); });
    $('bagGrid').innerHTML = cells.map(([img, name, n, w, egg, note, chick, green]) => {
      const inner = `<img alt="" src="${img}">${name}${n > 1 ? ' <b>×' + n + '</b>' : ''}` + (w ? `<small>${G.state.wears(w) ? 'Ausziehen' : 'Anziehen'}</small>` : '') + (egg ? `<small>Füttern (1 Fisch) · ${G.state.eggFeed} von 5</small>` : '') + (note ? `<small>${note}</small>` : '');
      if (chick !== undefined) return `<button type="button" class="bagItem wear chick${green ? ' green' : ''}" data-chick="${chick}">${inner}${note === 'satt' ? '' : '<small>Füttern (1 Fisch)</small>'}</button>`;
      if (egg) return `<button type="button" class="bagItem wear on" data-egg="1">${inner}</button>`;
      return w ? `<button type="button" class="bagItem wear${G.state.wears(w) ? ' on' : ''}" data-w="${w}">${inner}</button>` : `<div class="bagItem">${inner}</div>`;
    }).join('');
    $('bagGrid').querySelectorAll('[data-egg]').forEach(b => b.addEventListener('click', () => {
      const r = G.state.feedEgg();
      if (r === 'nofish') G.scenes.toast('Du brauchst einen Fisch zum Füttern'); else if (r === 'hatched') G.scenes.toast('Ein Küken ist geschlüpft!'); else if (r === 'fed') G.scenes.toast('Mmh! ' + G.state.eggFeed + ' von 5');
    }));
    $('bagGrid').querySelectorAll('[data-chick]').forEach(b => b.addEventListener('click', () => G.chickUI.feed(+b.dataset.chick)));
    $('bagGrid').querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => G.state.toggleWear(b.dataset.w)));
    $('bagEmpty').hidden = cells.length > 0;
  }
  function show() { if (open || (G.ui.modal)) return; open = true; G.ui.modal = true; G.scenes.prompt(''); $('bag').hidden = false; render(); $('bagClose').focus({ preventScroll: true }); }
  function hide() { open = false; G.ui.modal = false; $('bag').hidden = true; G.input.useQueued = false; G.input.jumpQueued = false; }
  $('bagBtn').addEventListener('click', () => { $('bagBtn').blur(); show(); });
  $('bagClose').addEventListener('click', hide);
  addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (open && (e.code === 'Escape' || e.code === 'KeyI')) { e.preventDefault(); hide(); }
    else if (!open && e.code === 'KeyI' && !e.repeat && !$('hud').classList.contains('hidden')) { e.preventDefault(); show(); }
  });
  G.state.on(() => { if (open) render(); });
  G.bag = { open: show };
})(window.G);
