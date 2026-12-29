// choose-ui.js — after "Los geht's!": pick the boy or the girl penguin (the live penguin behind the panel changes with it). The choice is saved.
window.G = window.G || {};
(function (G) {
  const $ = id => document.getElementById(id);
  const el = $('choose'), btns = [...el.querySelectorAll('[data-g]')];
  let open = false, onDone = null, idx = 0, step = 'name';
  const namePanel = $('namePanel'), genderPanel = $('genderPanel'), nameInput = $('nameInput');
  function showStep(st) { step = st; namePanel.classList.toggle('hidden', st !== 'name'); genderPanel.classList.toggle('hidden', st !== 'gender'); if (st === 'name') { nameInput.value = G.state.name || ''; $('nameHint').textContent = 'Name tippen, dann Enter'; setTimeout(() => { nameInput.focus(); nameInput.select(); }, 30); } else nameInput.blur(); }
  function nameDone() { const n = nameInput.value.trim(); if (!n) { $('nameHint').textContent = 'Bitte gib einen Namen ein'; nameInput.focus(); return; } G.state.setName(n); showStep('gender'); }
  $('nameOk').addEventListener('click', nameDone);
  nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); nameDone(); } });
  const kinds = btns.map(b => b.dataset.g);
  function select(i) { idx = (i + btns.length) % btns.length; btns.forEach((b, j) => b.classList.toggle('sel', j === idx)); G.state.setGender(kinds[idx]); }
  function show(done) { onDone = done; open = true; el.classList.remove('hidden'); $('welcome').classList.add('hidden'); if (document.activeElement) document.activeElement.blur(); select(Math.max(0, kinds.indexOf(G.state.gender))); showStep('name'); }
  function confirm() { hide(); onDone && onDone(); }
  function hide() { open = false; el.classList.add('hidden'); }
  btns.forEach((b, i) => { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') select(i); }); b.addEventListener('click', () => { select(i); confirm(); }); });
  addEventListener('keydown', e => {
    if (!open || step !== 'gender') return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); select(idx - 1); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); confirm(); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); select(idx + 1); }
  });
  G.choose = { show, hide, get isOpen() { return open; } };
})(window.G);
